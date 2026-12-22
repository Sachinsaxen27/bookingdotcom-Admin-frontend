import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'react-toastify';
import { field, btn, primary } from '../ui';
import apiCall from '../../../API/AdminAPI';
import DatePicker, { dayKey } from './DatePicker';

// Match these to your backend routes.
const API = {
  buses: 'bus/org-buses',          // GET: only this organisation's buses
  book: 'booking/admin-book',      // POST: counter booking, or Razorpay order for online
  verify: 'booking/verify-payment' // POST: check the Razorpay signature
};

const blank = () => ({ seatNumber: '', name: '', age: '', gender: 'MALE' });
const token = () => sessionStorage.getItem('admin-token');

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
  if (!res?.success) throw new Error(res?.message || 'Request failed');
  return res;
}

export default function BookTicketModal({ tickets, busNo, onClose, onBooked }) {
  const [buses, setBuses] = useState([]);
  const [trip, setTrip] = useState({ busId: '', journeyDate: '', source: '', destination: '', mobile: '' });
  const [people, setPeople] = useState([blank()]);
  const [payment, setPayment] = useState('COUNTER');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    request({ endpoint: API.buses, method: 'GET' })
      .then((res) => setBuses(res.data || []))
      .catch((err) => setError(err.message));
  }, []);

  const bus = buses.find((b) => b._id === trip.busId);
  const taken = tickets
    .filter((t) => bus && busNo(t) === bus.busNumber && dayKey(t.journey.departureDate) === trip.journeyDate && t.bookingStatus === 'CONFIRMED')
    .flatMap((t) => t.passengers.map((p) => String(p.seatNumber).toUpperCase()));

  const set = (key) => (e) => setTrip({ ...trip, [key]: e.target.value });
  const setPerson = (i, key, value) => setPeople(people.map((p, j) => (j === i ? { ...p, [key]: value } : p)));

  const finish = async (res) => {
    const total = res.booking?.pricing?.totalAmount;
    toast.success(payment === 'COUNTER' && total != null ? `Booked. Collect ₹${total} at the counter.` : 'Ticket booked');
    onClose();
    try { await onBooked?.(); } catch { toast.info('Booked, but refresh the page to see it.'); }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const seats = people.map((p) => p.seatNumber.trim().toUpperCase());
    if (!trip.journeyDate) return setError('Choose a journey date.');
    if (new Set(seats).size !== seats.length) return setError('Each passenger needs a different seat.');
    const clash = seats.filter((s) => taken.includes(s));
    if (clash.length) return setError(`Already booked: ${clash.join(', ')}`);

    setSaving(true);
    try {
      if (payment === 'ONLINE') await loadRazorpay();
      const { mobile, ...rest } = trip;
      const res = await request({
        endpoint: API.book, method: 'POST',
        body: { ...rest, contact: { mobile }, paymentMethod: payment, passengers: people.map((p, i) => ({ ...p, seatNumber: seats[i], age: Number(p.age) })) },
      });
      if (payment === 'COUNTER') return await finish(res);

      new window.Razorpay({
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        order_id: res.order.id,
        amount: res.order.amount,
        currency: res.order.currency,
        name: 'MyBooking.com',
        prefill: { contact: mobile },
        handler: async (paid) => {
          try {
            await finish(await request({ endpoint: API.verify, method: 'POST', body: { ...paid, bookingId: res.bookingId } }));
          } catch (err) {
            setError(`${err.message}. If money was deducted, do not charge again. Order: ${res.order.id}`);
            setSaving(false);
          }
        },
        modal: { ondismiss: () => { setError('Payment cancelled. The ticket is not confirmed.'); setSaving(false); } },
      }).open();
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

        <fieldset>
          <legend className="mb-2 font-medium">Choose bus</legend>
          <div className="grid max-h-44 gap-2 overflow-y-auto sm:grid-cols-2">
            {buses.map((b) => (
              <button type="button" key={b._id} aria-pressed={b._id === trip.busId} onClick={() => setTrip({ ...trip, busId: b._id, source: b.source || '', destination: b.destination || '' })} className={`rounded-xl border p-3 text-left ${b._id === trip.busId ? 'border-[var(--accent)] bg-white/15' : 'border-white/20 hover:bg-white/10'}`}>
                <strong>{b.busNumber}</strong> {b.operator}
                <span className="block text-sm text-slate-300">{b.busdeparturetime} {b.busTotalSeat && `(${b.busTotalSeat} seats)`}</span>
              </button>
            ))}
          </div>
          {!buses.length && !error && <p className="text-sm text-slate-300">No buses loaded yet.</p>}
        </fieldset>

        <div className="grid gap-3 sm:grid-cols-2">
          <DatePicker future value={trip.journeyDate} onChange={(d) => setTrip({ ...trip, journeyDate: d })} />
          <label className="text-sm">Mobile number<input required type="tel" pattern="[0-9]{10}" className={`${input} mt-1`} value={trip.mobile} onChange={set('mobile')} /></label>
          <label className="text-sm">From<input required className={`${input} mt-1`} value={trip.source} onChange={set('source')} /></label>
          <label className="text-sm">To<input required className={`${input} mt-1`} value={trip.destination} onChange={set('destination')} /></label>
        </div>

        {taken.length > 0 && <p className="text-sm text-amber-300">Booked seats: {taken.join(', ')}</p>}

        {people.map((p, i) => (
          <div key={i} className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_2fr_1fr_1fr_auto]">
            <input required aria-label="Seat number" placeholder="Seat" className={input} value={p.seatNumber} onChange={(e) => setPerson(i, 'seatNumber', e.target.value)} />
            <input required aria-label="Passenger name" placeholder="Name" className={input} value={p.name} onChange={(e) => setPerson(i, 'name', e.target.value)} />
            <input required aria-label="Age" placeholder="Age" type="number" min="1" max="120" className={input} value={p.age} onChange={(e) => setPerson(i, 'age', e.target.value)} />
            <select aria-label="Gender" className={input} value={p.gender} onChange={(e) => setPerson(i, 'gender', e.target.value)}>
              <option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option>
            </select>
            <button type="button" className={`${btn} col-span-2 sm:col-span-1`} disabled={people.length === 1} onClick={() => setPeople(people.filter((_, j) => j !== i))}>Remove</button>
          </div>
        ))}
        <button type="button" className={btn} onClick={() => setPeople([...people, blank()])}>Add passenger</button>

        <div className="grid grid-cols-2 gap-2">
          {[['COUNTER', 'Pay at counter'], ['ONLINE', 'Pay online']].map(([value, label]) => (
            <button type="button" key={value} aria-pressed={payment === value} onClick={() => setPayment(value)} className={`rounded-xl border p-3 font-medium ${payment === value ? 'border-[var(--accent)] bg-white/15' : 'border-white/20'}`}>{label}</button>
          ))}
        </div>

        {error && <p role="alert" className="text-rose-300">{error}</p>}

        <div className="flex justify-end gap-2">
          <button type="button" className={btn} disabled={saving} onClick={onClose}>Cancel</button>
          <button className={`${primary} disabled:opacity-50`} disabled={saving || !bus}>{saving ? 'Booking…' : payment === 'ONLINE' ? 'Pay and book' : 'Book ticket'}</button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
