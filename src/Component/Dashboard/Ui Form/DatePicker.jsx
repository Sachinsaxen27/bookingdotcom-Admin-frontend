import { useEffect, useRef, useState } from 'react';
import { field, btn } from '../ui';

export const dayKey = (d) => (d ? new Date(d).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) : '');
export const date = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) : 'No date');

// Calendar pop-up: only days that have bookings can be picked.
export default function DatePicker({ value, days = [], onChange, label = 'Journey date', future = false }) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState('');
  const box = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (e.key === 'Escape' || (e.type === 'pointerdown' && !box.current.contains(e.target))) setOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, [open]);

  const [y, m] = (month || value || days[0] || dayKey(new Date())).split('-').map(Number);
  const blanks = new Date(y, m - 1, 1).getDay();
  const total = new Date(y, m, 0).getDate();
  const move = (step) => {
    const d = new Date(y, m - 1 + step, 1);
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };
  const pick = (key) => { onChange(key); setOpen(false); };
  const nav = 'h-9 w-9 rounded-full text-xl hover:bg-white/10';

  return (
    <div ref={box} className="relative text-sm">
      {label}
      <button type="button" aria-expanded={open} className={`${field} mt-1 flex w-full items-center justify-between gap-2 text-left`} onClick={() => { setMonth(''); setOpen(!open); }}>
        {value ? date(value) : future ? 'Choose date' : 'All dates'} <span aria-hidden="true">📅</span>
      </button>
      {open && (
        <div className="absolute left-0 top-full z-30 mt-2 w-80 max-w-full rounded-2xl border border-white/20 bg-slate-900 p-3 text-white shadow-2xl">
          <div className="mb-2 flex items-center justify-between">
            <button type="button" className={nav} aria-label="Previous month" onClick={() => move(-1)}>‹</button>
            <strong>{new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</strong>
            <button type="button" className={nav} aria-label="Next month" onClick={() => move(1)}>›</button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <span key={d} className="py-1 text-xs text-slate-400">{d}</span>)}
            {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
            {Array.from({ length: total }, (_, i) => {
              const key = `${y}-${String(m).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
              const booked = future ? key >= dayKey(new Date()) : days.includes(key);
              const tone = key === value ? 'bg-[var(--accent)] font-bold text-slate-900' : booked ? 'bg-white/15 font-semibold hover:bg-white/30' : 'text-slate-600';
              return <button type="button" key={key} disabled={!booked} aria-label={date(key)} aria-pressed={key === value} className={`aspect-square rounded-full ${tone}`} onClick={() => pick(key)}>{i + 1}</button>;
            })}
          </div>
          {!future && <button type="button" className={`${btn} mt-3 w-full`} onClick={() => pick('')}>Show all dates</button>}
        </div>
      )}
    </div>
  );
}
