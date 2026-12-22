import { glass } from '../ui';

export default function Overview({ data }) {
  return (
    <section className={`${glass} overflow-x-auto p-5`}>
      <h2 className="mb-3 text-xl font-bold">Departure board</h2>
      <table className="w-full whitespace-nowrap text-left font-mono">
        <thead><tr className="text-slate-300">{['Time', 'Flight', 'Sector', 'Gate', 'Status'].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
        <tbody>
          {data.Flights.map(([flight, sector, time, gate, status], i) => (
            <tr key={i} className="border-t border-white/15">{[time, flight, sector, gate].map((c, j) => <td key={j} className="p-2">{c}</td>)}<td className="p-2 text-[var(--accent)]">{status}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
