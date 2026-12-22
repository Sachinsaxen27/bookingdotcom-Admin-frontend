import { glass } from '../ui';

export default function Overview({ data }) {
  return (
    <section className={`${glass} p-5`}>
      <h2 className="mb-3 text-xl font-bold">Seat occupancy by trip</h2>
      {data.Trips.map(([route, time, sold, total, status], i) => (
        <div key={i} className="mb-4">
          <div className="flex flex-wrap justify-between gap-2"><span>{time} {route} ({status})</span><span>{sold} of {total} seats</span></div>
          <div className="mt-1 h-3 rounded bg-white/15"><div className="h-full rounded bg-[var(--accent)]" style={{ width: `${Math.min(100, (sold / total) * 100) || 0}%` }} /></div>
        </div>
      ))}
    </section>
  );
}
