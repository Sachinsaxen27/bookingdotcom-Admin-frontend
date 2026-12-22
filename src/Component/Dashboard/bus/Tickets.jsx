// import CrudPage from '../CrudPage';

// const fields = [['PNR', 'text'], ['Passenger', 'text'], ['Seat', 'text'], ['Fare (₹)', 'number']];

// export default function Page(props) {
//   return <CrudPage {...props} fields={fields} statuses={['Confirmed', 'Cancelled']} addLabel="Book ticket" />;
// }
// import CrudPage from '../CrudPage';

// const fields = [['PNR', 'text'], ['Passenger', 'text'], ['Route', 'text'], ['Seats', 'text'], ['Fare (₹)', 'number']];

// const date = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '');
// const when = (d, time) => [date(d), time].filter(Boolean).join(' · ');
// const nice = (s = '') => s.charAt(0) + s.slice(1).toLowerCase(); // CONFIRMED -> Confirmed
// const money = (n, c = 'INR') => `${c === 'INR' ? '₹' : c + ' '}${Number(n ?? 0).toFixed(2)}`;

// // Admins only view tickets here: no edit or delete, and no Book ticket button.
// const manage = {
//   noun: 'ticket',
//   details: {
//     heading: (b) => ({
//       title: `PNR ${b.bookingId}`,
//       subtitle: `${b.journey.source} → ${b.journey.destination} · ${nice(b.bookingStatus)}`,
//     }),
//     stats: [
//       ['Total paid', (b) => money(b.pricing.totalAmount, b.pricing.currency)],
//       ['Passengers', (b) => b.passengers.length],
//       ['Seats', (b) => b.passengers.map((p) => p.seatNumber).join(', ')],
//       ['Payment', (b) => nice(b.paymentStatus)],
//     ],
//     sections: [
//       {
//         label: 'Journey', kind: 'timeline',
//         source: (b) => [
//           { title: `${b.journey.source} (departure)`, sub: b.journey.pickupPoint && `Pickup: ${b.journey.pickupPoint}`, badge: when(b.journey.departureDate, b.journey.departureTime) },
//           { title: `${b.journey.destination} (arrival)`, sub: b.journey.dropPoint && `Drop: ${b.journey.dropPoint}`, badge: when(b.journey.arrivalDate, b.journey.arrivalTime) },
//         ],
//       },
//       {
//         label: 'Passengers', kind: 'cards',
//         source: (b) => b.passengers.map((p) => ({
//           title: p.name,
//           sub: `Seat ${p.seatNumber}`,
//           lines: [`Age ${p.age}`, nice(p.gender)],
//         })),
//       },
//       {
//         label: 'Fare breakdown', kind: 'cards',
//         source: (b) => [{
//           title: `Total ${money(b.pricing.totalAmount, b.pricing.currency)}`,
//           sub: `Booked on ${date(b.bookingDate)}`,
//           lines: [
//             `Base fare ${money(b.pricing.baseFare, b.pricing.currency)}`,
//             `Tax ${money(b.pricing.tax, b.pricing.currency)}`,
//             `Convenience fee ${money(b.pricing.convenienceFee, b.pricing.currency)}`,
//             `Discount −${money(b.pricing.discount, b.pricing.currency)}`,
//           ],
//         }],
//       },
//     ],
//   },
// };

// export default function Page(props) {
//   return (
//     <CrudPage {...props} fields={fields} statuses={['Confirmed', 'Cancelled']} addLabel="Book ticket"
//       hideAdd readOnlyStatus manage={manage} />
//   );
// }

import { useState } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { glass, field, btn, primary } from '../ui';
import RecordDetailsModal from '../RecordDetailsModal';
import DatePicker, { date, dayKey } from '../Ui Form/DatePicker';
import BookTicketModal from '../Ui Form/BookTicketModal';

// Change these two if your API uses different field names for the bus.
const busNo = (b) => b.bus?.busNumber ?? b.busId?.busNumber ?? b.journey?.busNumber ?? b.busNumber ?? 'Unknown bus';
const operator = (b) => b.bus?.operator ?? b.busId?.operator ?? b.journey?.operator ?? b.operator ?? '';

const when = (d, time) => [date(d), time].filter(Boolean).join(', ');
const nice = (s = '') => s.charAt(0) + s.slice(1).toLowerCase();
const money = (n, c = 'INR') => `${c === 'INR' ? '₹' : c + ' '}${Number(n ?? 0).toFixed(2)}`;
const bySeat = (a, b) => String(a.seat).localeCompare(String(b.seat), 'en', { numeric: true });

const details = {
  heading: (b) => ({ title: `PNR ${b.bookingId}`, subtitle: `${b.journey.source} to ${b.journey.destination}, ${nice(b.bookingStatus)}` }),
  stats: [
    ['Total paid', (b) => money(b.pricing.totalAmount, b.pricing.currency)],
    ['Passengers', (b) => b.passengers.length],
    ['Seats', (b) => b.passengers.map((p) => p.seatNumber).join(', ')],
    ['Payment', (b) => nice(b.paymentStatus)],
  ],
  sections: [
    {
      label: 'Journey', kind: 'timeline',
      source: (b) => [
        { title: `${b.journey.source} (departure)`, sub: b.journey.pickupPoint && `Pickup: ${b.journey.pickupPoint}`, badge: when(b.journey.departureDate, b.journey.departureTime) },
        { title: `${b.journey.destination} (arrival)`, sub: b.journey.dropPoint && `Drop: ${b.journey.dropPoint}`, badge: when(b.journey.arrivalDate, b.journey.arrivalTime) },
      ],
    },
    {
      label: 'Passengers', kind: 'cards',
      source: (b) => b.passengers.map((p) => ({ title: p.name, sub: `Seat ${p.seatNumber}`, lines: [`Age ${p.age}`, nice(p.gender)] })),
    },
    {
      label: 'Fare breakdown', kind: 'cards',
      source: (b) => [{
        title: `Total ${money(b.pricing.totalAmount, b.pricing.currency)}`,
        sub: `Booked on ${date(b.bookingDate)}`,
        lines: ['baseFare:Base fare', 'tax:Tax', 'convenienceFee:Convenience fee', 'discount:Discount'].map((s) => {
          const [key, label] = s.split(':');
          return `${label} ${money(b.pricing[key], b.pricing.currency)}`;
        }),
      }],
    },
  ],
};

// One row per passenger, confirmed tickets only, in seat order.
const manifest = (tickets) => tickets
  .filter((b) => b.bookingStatus === 'CONFIRMED')
  .flatMap((b) => b.passengers.map((p) => ({
    seat: p.seatNumber, name: p.name, age: p.age, gender: nice(p.gender),
    from: b.journey.source, to: b.journey.destination, pnr: b.bookingId,
  })))
  .sort(bySeat);

function downloadPdf(trip) {
  const rows = manifest(trip.tickets);
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(`Passenger list: ${trip.bus} ${trip.operator}`, 14, 16);
  doc.setFontSize(11);
  doc.text(`Journey date: ${date(trip.day)}    Passengers: ${rows.length}`, 14, 23);
  autoTable(doc, {
    startY: 28,
    head: [['Seat', 'Passenger name', 'Age', 'Gender', 'From', 'To', 'PNR']],
    body: rows.map((r) => [r.seat, r.name, r.age, r.gender, r.from, r.to, r.pnr]),
    styles: { fontSize: 9 },
  });
  doc.save(`passengers-${trip.bus}-${trip.day}.pdf`);
}

export default function Page({ rows = [], onRefresh }) {
  const [booking, setBooking] = useState(false);
  const [bus, setBus] = useState('');
  const [day, setDay] = useState('');
  const [query, setQuery] = useState('');
  const [viewing, setViewing] = useState(null);

  const tickets = rows.map((r) => r.raw).filter(Boolean);
  const buses = [...new Set(tickets.map(busNo))].sort();
  const days = [...new Set(tickets.filter((b) => !bus || busNo(b) === bus).map((b) => dayKey(b.journey.departureDate)))].sort().reverse();

  const trips = Object.values(tickets.reduce((all, b) => {
    const n = busNo(b), d = dayKey(b.journey.departureDate);
    if ((bus && n !== bus) || (day && d !== day)) return all;
    const key = `${n}|${d}`;
    all[key] ??= { key, bus: n, day: d, operator: operator(b), tickets: [] };
    all[key].tickets.push(b);
    return all;
  }, {})).sort((a, b) => b.day.localeCompare(a.day) || a.bus.localeCompare(b.bus));

  const q = query.trim().toLowerCase();
  const matches = (b) => !q || [b.bookingId, ...b.passengers.map((p) => p.name)].join(' ').toLowerCase().includes(q);
  const shown = trips.map((t) => ({ ...t, visible: t.tickets.filter(matches) })).filter((t) => t.visible.length);

  return (
    <div className="space-y-4">
      <section className={`${glass} relative z-20 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_2fr_auto] lg:items-end`}>
        <label className="text-sm">Bus
          <select className={`${field} mt-1 w-full`} value={bus} onChange={(e) => { setBus(e.target.value); setDay(''); }}>
            <option value="">All buses</option>
            {buses.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <DatePicker value={day} days={days} onChange={setDay} />
        <label className="text-sm">Search
          <input className={`${field} mt-1 w-full`} placeholder="PNR or passenger name" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <button type="button" className={btn} onClick={() => { setBus(''); setDay(''); setQuery(''); }}>Clear</button>
        <button type="button" className={`${primary} sm:col-span-2 lg:col-span-4`} onClick={() => setBooking(true)}>Book ticket</button>
      </section>

      {!shown.length && <p className={`${glass} p-6 text-center`}>No tickets match. Clear the filters to see all trips.</p>}

      {shown.map((t) => {
        const count = manifest(t.tickets).length;
        return (
          <section key={t.key} className={`${glass} p-4`}>
            <header className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{t.bus} {t.operator}</h2>
                <p className="text-sm text-slate-300">{date(t.day)}, {count} confirmed {count === 1 ? 'passenger' : 'passengers'}</p>
              </div>
              <button type="button" className={`${primary} w-full disabled:opacity-50 sm:w-auto`} disabled={!count} onClick={() => downloadPdf(t)}>Download PDF</button>
            </header>
            <ul className="divide-y divide-white/15">
              {t.visible.map((b) => (
                <li key={b.bookingId} className="grid gap-2 py-3 md:grid-cols-[1fr_1.3fr_2fr_auto] md:items-center">
                  <div>
                    <p className="font-semibold break-all">{b.bookingId}</p>
                    <p className={`text-sm ${b.bookingStatus === 'CONFIRMED' ? 'text-emerald-300' : 'text-rose-300'}`}>{nice(b.bookingStatus)}</p>
                  </div>
                  <p>{b.journey.source} to {b.journey.destination}<span className="block text-sm text-slate-300">{b.journey.departureTime}</span></p>
                  <p className="text-sm">{b.passengers.map((p) => `${p.seatNumber}: ${p.name}`).join(', ')}</p>
                  <button type="button" className={btn} onClick={() => setViewing(b)}>View</button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {booking && <BookTicketModal tickets={tickets} busNo={busNo} onClose={() => setBooking(false)} onBooked={onRefresh} />}

      {viewing && <RecordDetailsModal title="Ticket details" items={[]} details={details} record={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}