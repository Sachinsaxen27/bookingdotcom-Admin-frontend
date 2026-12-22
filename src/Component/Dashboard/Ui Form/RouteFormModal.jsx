import { useEffect, useRef, useState } from 'react';
import { field, btn, primary } from '../ui'; // this file lives in the Ui Form folder
import apiCall from '../../../API/AdminAPI';

const BUS_LIST = 'buses/get-bus'; // your route that lists this admin's buses

const pad = (n) => String(n).padStart(2, '0');
// Arrival time and day offset, worked out from departure time and travel time.
const arrival = (dep, minutes) => {
  if (!dep || !minutes) return null;
  const [h, m] = dep.split(':').map(Number);
  const t = h * 60 + m + minutes;
  return { time: `${pad(Math.floor(t / 60) % 24)}:${pad(t % 60)}`, days: Math.floor(t / 1440) };
};

const types = ['City', 'Town', 'Village'];
const blankStop = () => ({ name: '', type: 'City', district: '', distanceFromStartKm: '', offsetMinutes: '' });
const text = (v) => String(v ?? '');

// Turns a saved route (when editing) into the form's values.
function load(initial) {
  const stops = initial?.stops || [];
  const end = (s, offset) => ({ type: s?.type || 'City', district: s?.district || '', offsetMinutes: text(s?.offsetMinutes ?? offset) });
  const d = initial?.durationMinutes;
  return {
    routeCode: initial?.routeCode ?? '',
    from: initial?.from ?? '',
    buses: (initial?.buses || []).map((b) => ({ busId: String(b.busId?._id ?? b.busId ?? ''), departureTime: b.departureTime || '' })),
    to: initial?.to ?? '',
    distance: text(initial?.totaldistancekm),
    hours: d == null ? '' : String(Math.floor(d / 60)),
    minutes: d == null ? '' : String(d % 60),
    start: end(stops[0], 0),
    end: end(stops.at(-1), 0),
    mid: stops.slice(1, -1).map((s) => ({ ...s, distanceFromStartKm: text(s.distanceFromStartKm), offsetMinutes: text(s.offsetMinutes) })),
  };
}

// Render only while open: {open && <RouteFormModal onClose={...} onSave={...} />}
export default function RouteFormModal({ onClose, onSave, initial }) {
  const dialog = useRef(null);
  const [form, setForm] = useState(() => load(initial));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [busOptions, setBusOptions] = useState([]);
  const [busError, setBusError] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const res = await apiCall({ endpoint: BUS_LIST, method: 'GET', token: sessionStorage.getItem('admin-token') });
      if (!alive) return;
      const list = Array.isArray(res.data) ? res.data : res.data?.data;
      if (res.success && Array.isArray(list)) setBusOptions(list);
      else setBusError(true);
    })();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  const set = (key) => (e) => { const v = e.target.value; setForm((f) => ({ ...f, [key]: v })); };
  const setEnd = (which, key) => (e) => { const v = e.target.value; setForm((f) => ({ ...f, [which]: { ...f[which], [key]: v } })); };
  const setMid = (i, key) => (e) => {
    const v = e.target.value;
    setForm((f) => ({ ...f, mid: f.mid.map((s, j) => (j === i ? { ...s, [key]: v } : s)) }));
  };
  const setBus = (i, key) => (e) => {
    const v = e.target.value;
    setForm((f) => ({ ...f, buses: f.buses.map((b, j) => (j === i ? { ...b, [key]: v } : b)) }));
  };
  const addBus = () => setForm((f) => ({ ...f, buses: [...f.buses, { busId: '', departureTime: '' }] }));
  const removeBus = (i) => setForm((f) => ({ ...f, buses: f.buses.filter((_, j) => j !== i) }));
  const addStop = () => setForm((f) => ({ ...f, mid: [...f.mid, blankStop()] }));
  const removeStop = (i) => setForm((f) => ({ ...f, mid: f.mid.filter((_, j) => j !== i) }));

  const total = Number(form.distance);
  const duration = Number(form.hours || 0) * 60 + Number(form.minutes || 0);
  const ordered = [...form.mid].sort((a, b) => Number(a.distanceFromStartKm) - Number(b.distanceFromStartKm));

  const submit = async (e) => {
    e.preventDefault();
    const from = form.from.trim();
    const to = form.to.trim();
    if (from.toLowerCase() === to.toLowerCase()) return setError('Departure and arrival city must be different.');
    if (duration < 1) return setError('Enter the total travel time.');
    if (form.mid.some((s) => Number(s.distanceFromStartKm) <= 0 || Number(s.distanceFromStartKm) >= total)) {
      return setError('Every stop needs a distance greater than 0 and less than the total distance.');
    }
    const build = (s, name, distance) => ({
      name,
      type: s.type,
      district: (s.district || name).trim(),
      distanceFromStartKm: distance,
      offsetMinutes: Number(s.offsetMinutes || 0),
    });
    const stops = [
      build(form.start, from, 0),
      ...ordered.map((s) => build(s, s.name.trim(), Number(s.distanceFromStartKm))),
      build(form.end, to, total),
    ].map((s, i) => ({ seq: i + 1, ...s }));

    setSaving(true);
    setError('');
    try {
      await onSave({
        from,
        to,
        totaldistancekm: total,
        durationMinutes: duration,
        routeCode: form.routeCode.trim().toUpperCase(),
        via: ordered.map((s) => s.name.trim()),
        buses: form.buses.map((b) => {
          const a = arrival(b.departureTime, duration);
          return { busId: b.busId, departureTime: b.departureTime, arrivalTime: a.time, arrivalDayOffset: a.days };
        }),
        stops,
      });
      onClose();
    } catch {
      setError('Could not save the route. Please try again.');
      setSaving(false);
    }
  };

  const input = `${field} mt-1`;
  const dot = 'absolute -left-[1.95rem] top-4 h-4 w-4 rounded-full border-4 border-slate-900 bg-[var(--accent,#fbbf24)]';
  const card = 'relative rounded-xl border border-white/20 bg-white/5 p-3';

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="route-form-title"
      className="m-auto max-h-[92vh] w-[min(52rem,94vw)] overflow-y-auto rounded-2xl border border-white/25 bg-slate-900 p-5 text-left text-white backdrop:bg-black/60 backdrop:backdrop-blur-sm">
      <form onSubmit={submit}>
        <div className="flex items-center justify-between">
          <h2 id="route-form-title" className="text-xl font-bold">{initial ? 'Update route' : 'Add new route'}</h2>
          <button type="button" className={btn} onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label>Route code<input required placeholder="e.g. KNP-HRD-01" className={`${input} uppercase`} value={form.routeCode} onChange={set('routeCode')} /></label>
          <label>Departure city<input required className={input} value={form.from} onChange={set('from')} /></label>
          <label>Arrival city<input required className={input} value={form.to} onChange={set('to')} /></label>
          <label>Total distance (km)<input required type="number" min="1" step="0.1" className={input} value={form.distance} onChange={set('distance')} /></label>
          <div>
            <span>Total travel time</span>
            <div className="flex gap-2">
              <input type="number" min="0" aria-label="Hours" placeholder="Hours" className={input} value={form.hours} onChange={set('hours')} />
              <input type="number" min="0" max="59" aria-label="Minutes" placeholder="Minutes" className={input} value={form.minutes} onChange={set('minutes')} />
            </div>
            <p className="mt-1 text-sm text-slate-300">{duration} minutes in total</p>
          </div>
        </div>

        <h3 className="mb-2 mt-5 font-bold">Stops on the way</h3>
        <ol className="space-y-3 border-l-4 border-dashed border-[var(--accent,#fbbf24)] pl-6">
          <li className={card}>
            <span className={dot} />
            <p className="mb-2 font-semibold">Departure: {form.from || '—'} <span className="font-normal text-slate-300">(0 km)</span></p>
            <div className="grid gap-2 sm:grid-cols-3">
              <select aria-label="Type" className={field} value={form.start.type} onChange={setEnd('start', 'type')}>{types.map((t) => <option key={t}>{t}</option>)}</select>
              <input aria-label="District" placeholder="District" className={field} value={form.start.district} onChange={setEnd('start', 'district')} />
              <input aria-label="Offset minutes" type="number" min="0" placeholder="Offset (min)" className={field} value={form.start.offsetMinutes} onChange={setEnd('start', 'offsetMinutes')} />
            </div>
          </li>

          {form.mid.map((s, i) => (
            <li key={i} className={card}>
              <span className={dot} />
              <div className="mb-2 flex items-center justify-between">
                <p className="font-semibold">Stop {i + 1}</p>
                <button type="button" className={btn} onClick={() => removeStop(i)} aria-label={`Remove stop ${i + 1}`}>Remove</button>
              </div>
              <div className="grid gap-2 sm:grid-cols-5">
                <input required aria-label="Stop name" placeholder="Stop name" className={field} value={s.name} onChange={setMid(i, 'name')} />
                <select aria-label="Type" className={field} value={s.type} onChange={setMid(i, 'type')}>{types.map((t) => <option key={t}>{t}</option>)}</select>
                <input aria-label="District" placeholder="District" className={field} value={s.district} onChange={setMid(i, 'district')} />
                <input required type="number" min="0" step="0.1" aria-label="Distance from start in km" placeholder="Km from start" className={field} value={s.distanceFromStartKm} onChange={setMid(i, 'distanceFromStartKm')} />
                <input type="number" min="0" aria-label="Offset minutes" placeholder="Offset (min)" className={field} value={s.offsetMinutes} onChange={setMid(i, 'offsetMinutes')} />
              </div>
            </li>
          ))}

          <li className={card}>
            <span className={dot} />
            <p className="mb-2 font-semibold">Arrival: {form.to || '—'} <span className="font-normal text-slate-300">({form.distance || 0} km)</span></p>
            <div className="grid gap-2 sm:grid-cols-3">
              <select aria-label="Type" className={field} value={form.end.type} onChange={setEnd('end', 'type')}>{types.map((t) => <option key={t}>{t}</option>)}</select>
              <input aria-label="District" placeholder="District" className={field} value={form.end.district} onChange={setEnd('end', 'district')} />
              <input aria-label="Offset minutes" type="number" min="0" placeholder="Offset (min)" className={field} value={form.end.offsetMinutes} onChange={setEnd('end', 'offsetMinutes')} />
            </div>
          </li>
        </ol>

        <button type="button" className={`${btn} mt-3`} onClick={addStop}>+ Add stop</button>
        <p className="mt-3 text-sm text-slate-300">Via (filled in automatically, in distance order): {ordered.map((s) => s.name).filter(Boolean).join(', ') || '—'}</p>

        <h3 className="mb-2 mt-5 font-bold">Buses on this route</h3>
        {busError && <p className="mb-2 text-sm text-amber-300">Could not load your buses, so none can be selected right now.</p>}
        <div className="space-y-2">
          {form.buses.map((b, i) => {
            const arr = arrival(b.departureTime, duration);
            return (
              <div key={i} className="grid items-center gap-2 rounded-xl border border-white/20 bg-white/5 p-3 sm:grid-cols-[1fr_9rem_1fr_auto]">
                <select required aria-label="Bus" className={field} value={b.busId} onChange={setBus(i, 'busId')}>
                  <option value="">Select bus</option>
                  {busOptions.filter((o) => o._id === b.busId || !form.buses.some((x) => x.busId === o._id)).map((o) => (
                    <option key={o._id} value={o._id}>{o.busNumber}{o.operator ? ` · ${o.operator}` : ''}</option>
                  ))}
                  {b.busId && !busOptions.some((o) => o._id === b.busId) && <option value={b.busId}>{b.busId}</option>}
                </select>
                <input required type="time" aria-label="Departure time" className={field} value={b.departureTime} onChange={setBus(i, 'departureTime')} />
                <p className="text-sm text-slate-300">
                  {arr ? `Arrives ${arr.time}${arr.days ? ` (+${arr.days} day${arr.days > 1 ? 's' : ''})` : ''}` : 'Arrival is worked out from the travel time'}
                </p>
                <button type="button" className={btn} onClick={() => removeBus(i)} aria-label={`Remove bus ${i + 1}`}>Remove</button>
              </div>
            );
          })}
        </div>
        <button type="button" className={`${btn} mt-3`} onClick={addBus}>+ Add bus</button>

        {error && <p role="alert" className="mt-3 text-rose-300">{error}</p>}
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className={btn} onClick={onClose}>Cancel</button>
          <button type="submit" className={primary} disabled={saving}>{saving ? 'Saving…' : initial ? 'Update route' : 'Add route'}</button>
        </div>
      </form>
    </dialog>
  );
}