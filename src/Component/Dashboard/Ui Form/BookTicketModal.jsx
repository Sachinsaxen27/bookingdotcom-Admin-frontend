import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'react-toastify';
import { field, btn } from '../ui';
import apiCall from '../../../API/AdminAPI';
import DatePicker from './DatePicker';
import SeatPicker from './SeatPicker';

// PREFIX is the path where SeatBookingRoute is mounted, without the server's base URL.
const PREFIX = 'seat-booking/';
const API = {
  seats: `${PREFIX}admin/seats`,
  book: `${PREFIX}admin/book`,        // counter booking: still to be built on the server
  online: `${PREFIX}admin/bookings`,
  verify: `${PREFIX}admin/verify-payment`,
  failed: `${PREFIX}admin/payment-failed`,
};

// Must match the server (Config/pricing.js)
const GST_RATE_AC = 0.05;
const CONVENIENCE_FEE = 5;
// const COUNTER_DISCOUNT = 20; // counter only, online bookings get no automatic discount
const round = (n) => Math.round(n * 100) / 100;

const blank = () => ({ name: '', age: '', gender: 'MALE' });
const token = () => sessionStorage.getItem('admin-token');

const EXTRA_FIELDS = [
  ['pickup', 'Pick-up point'], ['drop', 'Drop point'], ['email', 'Email (optional)'],
  ['address', 'Address'], ['city', 'City'], ['state', 'State'], ['pincode', 'PIN code'],
];

const loadRazorpay = () => new Promise((resolve, reject) => {
  if (window.Razorpay) return resolve();
  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  script.onload = resolve;
  script.onerror = () => { script.remove(); reject(new Error('Could not load Razorpay')); };
  document.body.appendChild(script);
});

async function request(options) {
  const res = await apiCall({ ...options, token: token() });
  // apiCall wraps the server reply as { success, status, data }.
  const body = res?.data?.success !== undefined ? res.data : res;
  if (!res?.success || !body?.success) throw new Error(body?.message || body?.msg || res?.message || 'Request failed');
  return body;
}

export default function BookTicketModal({ onClose, onBooked }) {
  const [trip, setTrip] = useState({ busId: '', journeyDate: '', source: '', destination: '', mobile: '' });
  const [extra, setExtra] = useState({ pickup: '', drop: '', email: '', address: '', city: '', state: '', pincode: '' });
  const [people, setPeople] = useState([]);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [payment, setPayment] = useState('COUNTER');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [found, setFound] = useState(null); // null means not searched yet
  const [finding, setFinding] = useState(false);
  const searchId = useRef(0); // lets us ignore replies to an outdated search
  const [discount, setDiscount] = useState('');
  // Load the seats again whenever the bus or date changes.
  // useEffect(() => {
  //   setSeats([]);
  //   setPeople([]);
  //   setError('');
  //   if (!trip.busId || !trip.journeyDate) return;
  //   let stale = false;
  //   setLoading(true);
  //   request({ endpoint: `${API.seats}?busId=${trip.busId}&journeyDate=${trip.journeyDate}`, method: 'GET' })
  //     .then((res) => !stale && setSeats(res.seats))
  //     .catch((err) => !stale && setError(err.message))
  //     .finally(() => !stale && setLoading(false));
  //   return () => { stale = true; };
  // }, [trip.busId, trip.journeyDate]);
  const startDate = selectedBus?.journeyDate || trip.journeyDate;

  useEffect(() => {
    setSeats([]);
    setPeople([]);
    setError('');
    if (!trip.busId || !startDate) return;
    let stale = false;
    setLoading(true);
    const params = new URLSearchParams({ busId: trip.busId, journeyDate: startDate, source: trip.source, destination: trip.destination });
    request({ endpoint: `${API.seats}?${params}`, method: 'GET' })
      .then((res) => !stale && setSeats(res.seats))
      .catch((err) => !stale && setError(err.message))
      .finally(() => !stale && setLoading(false));
    return () => { stale = true; };
  }, [trip.busId, startDate, trip.source, trip.destination]);
  const selected = people.map((p) => p.seatNumber);
  const toggle = (seatNumber) => setPeople((list) => (list.some((p) => p.seatNumber === seatNumber)
    ? list.filter((p) => p.seatNumber !== seatNumber)
    : [...list, { ...blank(), seatNumber }]));

  // The API gives a per-km rate, so multiply it by the selected bus's route distance.
  const selectedBus = found?.find((b) => b.id === trip.busId);
  const distanceKm = selectedBus?.distanceKm || 0;
  const pricedSeats = seats.map((s) => ({ ...s, price: round(Number(s.price || 0) * distanceKm) }));
  const fare = round(pricedSeats.filter((s) => selected.includes(s.seatNumber)).reduce((sum, s) => sum + s.price, 0));
  // const off = payment === 'COUNTER' ? Math.min(COUNTER_DISCOUNT, fare) : 0;
  const off = round(Math.min(Math.max(Number(discount) || 0, 0), fare));
  const gst = round((fare - off) * (selectedBus?.busAc ? GST_RATE_AC : 0));
  const total = round(fare - off + gst + CONVENIENCE_FEE);

  // Changing a city or the date clears the old result and selected bus.
  const setRoute = (key, value) => {
    searchId.current += 1;
    setTrip((t) => ({ ...t, [key]: value, busId: '' }));
    setFound(null);
    setFinding(false);
  };

  const findBuses = async () => {
    const from = trip.source.trim();
    const to = trip.destination.trim();
    if (!from || !to || !trip.journeyDate) return setError('Enter both cities and choose a date.');
    if (from.toLowerCase() === to.toLowerCase()) return setError('From and To must be different.');
    const id = ++searchId.current;
    setError('');
    setFinding(true);
    try {
      const params = new URLSearchParams({ cityfrom: from, cityto: to, date: trip.journeyDate });
      const res = await request({ endpoint: `bus-route/fetch-bus-route?${params}`, method: 'GET' });
      if (id !== searchId.current) return;
      // Distance is on the route (r); the bus details are on each bus (b).
      const list = (res.busroute || []).flatMap((r) => (r.buses || []).map((b) => ({
        ...b,
        id: String(b.busId?._id || b.busId || b._id),
        distanceKm: Number(r.totaldistancekm ?? r.totalDistanceKm) || 0,
      })));
      setFound([...new Map(list.map((b) => [b.id, b])).values()]);
    } catch (err) {
      if (id === searchId.current) setError(err.message);
    } finally {
      if (id === searchId.current) setFinding(false);
    }
  };

  const onEnter = (e) => { if (e.key === 'Enter') { e.preventDefault(); findBuses(); } };

  const set = (key) => (e) => setTrip({ ...trip, [key]: e.target.value });
  const setPerson = (i, key, value) => setPeople(people.map((p, j) => (j === i ? { ...p, [key]: value } : p)));

  const finish = async (message) => {
    toast.success(message);
    onClose();
    try { await onBooked?.(); } catch { toast.info('Booked, but refresh the page to see it.'); }
  };

  // Same flow as the customer page: create booking, open Razorpay, verify payment.
  const payOnline = async (passengers) => {
    await loadRazorpay();
    const arrival = new Date(`${trip.journeyDate}T00:00:00Z`);
    arrival.setUTCDate(arrival.getUTCDate() + Number(selectedBus?.arrivalDayOffset || 0));
    const mobileno = `+91${trip.mobile}`;

    const { booking, order } = await request({
      endpoint: API.online,
      method: 'POST',
      body: {
        busId: trip.busId,
        journeyDate: trip.journeyDate,
        arrivalTime: selectedBus?.arrivalTime,
        arrivalDate: arrival.toISOString().slice(0, 10),
        source: trip.source.trim(),
        destination: trip.destination.trim(),
        pickupPoint: extra.pickup.trim(),
        dropPoint: extra.drop.trim(),
        selectedSeats: selected,
        passengers: passengers.map((p) => ({ ...p, save: false })),
        ticketDelivery: {
          sendSms: true,
          sendWhatsapp: true,
          sendEmail: Boolean(extra.email),
          mobileno,
          whatsappno: mobileno,
          isWhatsapp: true,
          email: extra.email,
        },
        billingAddress: { address: extra.address, city: extra.city, state: extra.state, pincode: extra.pincode },
        adminDiscount: off,
        totalAmount: total,
      },
    });

    let paid = false;
    const razorpay = new window.Razorpay({
      key: order.razorpayKey,
      amount: order.amount, // paise
      currency: order.currency,
      order_id: order.orderId,
      name: 'MyBooking.com',
      description: 'Bus Ticket Booking',
      prefill: { name: passengers[0].name, email: extra.email, contact: mobileno },
      modal: {
        confirm_close: true,
        // closed without paying: release the seats
        ondismiss: () => {
          if (paid) return;
          setSaving(false);
          setError('Payment cancelled. The ticket is not confirmed.');
          request({ endpoint: API.failed, method: 'POST', body: { bookingId: booking.bookingId, reason: 'USER_CANCELLED' } })
            .catch(() => { });
        },
      },
      handler: async (response) => {
        paid = true;
        try {
          await request({ endpoint: API.verify, method: 'POST', body: response });
          await finish('Payment received. Ticket booked.');
        } catch (err) {
          setError(`Payment received but not confirmed. Do not charge again. Payment ID: ${response.razorpay_payment_id}. (${err.message})`);
          setPeople([]); // disables the Book button, so nobody pays twice
          setSaving(false);
        }
      },
    });
    razorpay.on('payment.failed', (r) => setError(r.error?.description || 'Payment failed. Please try again.'));
    razorpay.open();
  };

  // Cash at the counter: no Razorpay.
  // const bookAtCounter = async (passengers) => {
  //   const { mobile, ...rest } = trip;
  //   const res = await request({
  //     endpoint: API.book,
  //     method: 'POST',
  //     body: { ...rest, contact: { mobile }, paymentMethod: 'COUNTER', passengers , adminDiscount: off},
  //   });
  //   const amount = res.booking?.pricing?.totalAmount;
  //   await finish(amount != null ? `Booked. Collect ₹${amount} at the counter.` : 'Ticket booked');
  // };
  const bookAtCounter = async (passengers) => {
    const arrival = new Date(`${trip.journeyDate}T00:00:00Z`);
    arrival.setUTCDate(arrival.getUTCDate() + Number(selectedBus?.arrivalDayOffset || 0));
    const res = await request({
      endpoint: API.book,
      method: 'POST',
      body: {
        busId: trip.busId, journeyDate: trip.journeyDate,
        source: trip.source.trim(), destination: trip.destination.trim(),
        arrivalTime: selectedBus?.arrivalTime, arrivalDate: arrival.toISOString().slice(0, 10),
        selectedSeats: selected, passengers,
        ticketDelivery: { sendSms: true, mobileno: `+91${trip.mobile}` },
        adminDiscount: off, totalAmount: total,
      },
    });
    await finish(`Booked. Collect ₹${res.booking.pricing.totalAmount} at the counter.`);
  };
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!people.length) return setError('Select at least one seat.');
    // A lone sleeper berth can be limited to one gender.
    const wrong = people.find((p) => {
      const seat = seats.find((s) => s.seatNumber === p.seatNumber);
      const paired = seat?.adjacentSeats?.some((n) => selected.includes(n));
      return !paired && seat?.allowedGenders && !seat.allowedGenders.includes(p.gender);
    });
    if (wrong) return setError(`Seat ${wrong.seatNumber} is not available for this gender.`);

    setSaving(true);
    try {
      const passengers = people.map((p) => ({ ...p, name: p.name.trim(), age: Number(p.age) }));
      if (payment === 'ONLINE') await payOnline(passengers);
      else await bookAtCounter(passengers);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  const input = `${field} w-full`;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3">
      <form onSubmit={submit} role="dialog" aria-modal="true" aria-label="Book ticket" className="max-h-[92dvh] w-full max-w-3xl space-y-4 overflow-y-auto rounded-2xl border border-white/20 bg-slate-900 p-4 text-white sm:p-6">
        <h2 className="text-xl font-semibold">Book ticket</h2>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">From<input required className={`${input} mt-1`} value={trip.source} onChange={(e) => setRoute('source', e.target.value)} onKeyDown={onEnter} /></label>
          <label className="text-sm">To<input required className={`${input} mt-1`} value={trip.destination} onChange={(e) => setRoute('destination', e.target.value)} onKeyDown={onEnter} /></label>
          <DatePicker future value={trip.journeyDate} onChange={(d) => setRoute('journeyDate', d)} />
        </div>
        <button type="button" className={`${btn} w-full`} disabled={finding} onClick={findBuses}>{finding ? 'Finding buses…' : 'Find buses'}</button>

        {found && !found.length && <p className="text-sm text-amber-300">No buses run on this route.</p>}
        {found?.length > 0 && (
          <fieldset>
            <legend className="mb-2 font-medium">Choose bus</legend>
            <div className="grid max-h-44 gap-2 overflow-y-auto sm:grid-cols-2">
              {found.map((b) => (
                <button type="button" key={b.id} aria-pressed={b.id === trip.busId} onClick={() => setTrip({ ...trip, busId: b.id })} className={`rounded-xl border p-3 text-left ${b.id === trip.busId ? 'border-[var(--accent)] bg-white/15' : 'border-white/20 hover:bg-white/10'}`}>
                  <strong>{b.busNumber || 'Bus'}</strong> {b.operator}
                  <span className="block text-sm text-slate-300">
                    {b.departureTime} to {b.arrivalTime}{b.arrivalDayOffset > 0 && ` (+${b.arrivalDayOffset} day)`}
                  </span>
                  <span className="block text-sm text-slate-300">{b.busAc ? 'AC' : 'Non-AC'} {b.busType}{b.busTotalSeat ? `, ${b.busTotalSeat} seats` : ''}</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <label className="block text-sm">Mobile number<input required type="tel" pattern="[0-9]{10}" className={`${input} mt-1`} value={trip.mobile} onChange={set('mobile')} /></label>

        {loading && <p className="text-sm">Loading seats…</p>}
        {seats.length > 0
          ? <SeatPicker seats={pricedSeats} selected={selected} onToggle={toggle} />
          : !loading && <p className="text-sm text-slate-300">Find and choose a bus to see its seats.</p>}

        {people.map((p, i) => (
          <div key={p.seatNumber} className="grid grid-cols-2 items-center gap-2 sm:grid-cols-[auto_2fr_1fr_1fr_auto]">
            <strong>Seat {p.seatNumber}</strong>
            <input required aria-label="Passenger name" placeholder="Name" className={input} value={p.name} onChange={(e) => setPerson(i, 'name', e.target.value)} />
            <input required aria-label="Age" placeholder="Age" type="number" min="1" max="120" className={input} value={p.age} onChange={(e) => setPerson(i, 'age', e.target.value)} />
            <select aria-label="Gender" className={input} value={p.gender} onChange={(e) => setPerson(i, 'gender', e.target.value)}>
              <option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option>
            </select>
            <button type="button" className={btn} onClick={() => toggle(p.seatNumber)}>Remove</button>
          </div>
        ))}
        {seats.length > 0 && !distanceKm && <p className="text-sm text-amber-300">This route has no distance, so prices show as ₹0.</p>}
        {people.length > 0 && (
          <p className="font-medium">
            {distanceKm} km: fare ₹{fare.toFixed(2)}, discount ₹{off.toFixed(2)}, GST ₹{gst.toFixed(2)}, fee ₹{CONVENIENCE_FEE}. Total ₹{total.toFixed(2)}
          </p>
        )}
        <label className="block text-sm">Special discount ₹ (optional)
          <input type="number" min="0" max={fare} step="1" className={`${input} mt-1`}
            value={discount} onChange={(e) => setDiscount(e.target.value)} />
        </label>
        <div className="grid grid-cols-2 gap-2">
          {[['COUNTER', 'Pay at counter'], ['ONLINE', 'Pay online']].map(([value, label]) => (
            <button type="button" key={value} disabled={saving} aria-pressed={payment === value} onClick={() => setPayment(value)} className={`rounded-xl border p-3 font-medium ${payment === value ? 'border-[var(--accent)] bg-white/15' : 'border-white/20'}`}>{label}</button>
          ))}
        </div>

        {payment === 'ONLINE' && (
          <div className="grid gap-3 sm:grid-cols-2">
            {EXTRA_FIELDS.map(([key, label]) => (
              <label key={key} className="text-sm">{label}
                <input
                  className={`${input} mt-1`}
                  required={key !== 'email'}
                  type={key === 'email' ? 'email' : 'text'}
                  pattern={key === 'pincode' ? '[1-9][0-9]{5}' : undefined}
                  value={extra[key]}
                  onChange={(e) => setExtra({ ...extra, [key]: e.target.value })}
                />
              </label>
            ))}
          </div>
        )}

        <div className="sticky -bottom-4 -mx-4 -mb-4 border-t border-white/20 bg-slate-900 p-4 sm:-bottom-6 sm:-mx-6 sm:-mb-6">
          {error && <p role="alert" className="mb-2 text-sm text-rose-300">{error}</p>}
          <div className="flex flex-wrap items-center justify-end gap-2">
            {!people.length && <p className="mr-auto text-sm text-slate-300">Select a seat to book.</p>}
            <button type="button" className={btn} disabled={saving} onClick={onClose}>Cancel</button>
            <button type="submit" className="rounded-xl bg-amber-400 px-6 py-3 font-semibold text-slate-900 hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50" disabled={saving || !people.length}>{saving ? 'Booking…' : payment === 'ONLINE' ? 'Pay and book' : 'Book ticket'}</button>
          </div>
        </div>
      </form>
    </div>,
    document.body,
  );
}