import { glass } from '../ui';

export default function Overview({ data }) {
  return (
    <>
      <section className={`${glass} p-5`}>
        <h2 className="mb-3 text-xl font-bold">Live running status</h2>
        <ol className="border-l-4 border-dashed border-[var(--accent)] pl-4">
          {data.Running.map(([train, route, time, platform, status], i) => (
            <li key={i} className="mb-3"><b>{time} {train}</b><br />{route}, platform {platform}: <span className={status === 'On time' ? 'text-emerald-300' : 'text-rose-300'}>{status}</span></li>
          ))}
        </ol>
      </section>
      <section className={`${glass} p-5`}>
        <h2 className="mb-3 text-xl font-bold">Coach line-up</h2>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {data.Coaches.map(([coach, cls, berths], i) => (
            <div key={i} className="min-w-24 rounded-lg border-b-4 border-[var(--accent)] bg-white/10 p-3 text-center"><b>{coach}</b><br />{cls}, {berths}</div>
          ))}
        </div>
      </section>
    </>
  );
}
