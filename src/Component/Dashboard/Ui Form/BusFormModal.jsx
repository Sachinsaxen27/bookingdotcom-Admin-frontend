
import { useEffect, useRef, useState } from 'react';
import { field, btn, primary } from '../ui';
import { useAdmin } from '../../../Context/AdminContext'
const amenityOptions = ['WiFi', 'Charging point', 'Water bottle', 'Blanket', 'Reading light', 'Toilet', 'Live tracking', 'Entertainment screen'];
const empty = {
  busNumber: '', operatorType: '', busType: '', busAc: 'true', busStatus: 'true',
  busSleeperSeat: '', busSittingSeat: '', busamenities: [],
  bussittingprice: '', bussleeperprice: '', busdeparturetime: '',
};

// Render only while open: {open && <BusFormModal onClose={...} onSave={...} />}
export default function BusFormModal({ onClose, onSave, initial }) {
  const dialog = useRef(null);
  const [form, setForm] = useState(() => ({ ...empty, ...initial }));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const { admin } = useAdmin()
  const operatorName = admin?.organizationName || ''
  // console.log(operatorName)
  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  // A seater bus has no sleeper seats, and a sleeper bus has no sitting seats.
  const hasSleeper = form.busType !== 'Seater';
  const hasSitting = form.busType !== 'Sleeper';
  const sleeperSeats = hasSleeper ? Number(form.busSleeperSeat || 0) : 0;
  const sittingSeats = hasSitting ? Number(form.busSittingSeat || 0) : 0;
  const total = sleeperSeats + sittingSeats;

  const bind = (key) => ({
    value: form[key],
    className: `${field} mt-1`,
    onChange: (e) => {
      const value = e.target.value;
      setForm((f) => ({ ...f, [key]: value }));
    },
  });

  const toggleAmenity = (name) =>
    setForm((f) => ({
      ...f,
      busamenities: f.busamenities.includes(name) ? f.busamenities.filter((a) => a !== name) : [...f.busamenities, name],
    }));

  const submit = async (e) => {
    e.preventDefault();
    if (total < 1) return setError('Add at least one seat.');
    setSaving(true);
    setError('');
    try {
      await onSave({
        operator: operatorName,
        busNumber: form.busNumber.trim().toUpperCase(),
        operatorType: form.operatorType,
        busType: form.busType,
        busAc: form.busAc === 'true',
        busStatus: form.busStatus === 'true', // true = Active, false = Inactive
        busTotalSeat: total,
        busSleeperSeat: sleeperSeats,
        busSittingSeat: sittingSeats,
        busamenities: form.busamenities,
        bussittingprice: hasSitting ? Number(form.bussittingprice) : 0,
        bussleeperprice: hasSleeper ? Number(form.bussleeperprice) : 0,
        busdeparturetime: form.busdeparturetime,
      });
      onClose();
    } catch {
      setError('Could not save the bus. Please try again.');
      setSaving(false);
    }
  };

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="bus-form-title"
      className="m-auto max-h-[90vh] w-[min(42rem,94vw)] overflow-y-auto rounded-2xl border border-white/25 bg-slate-900 p-5 text-left text-white backdrop:bg-black/60 backdrop:backdrop-blur-sm">
      <form onSubmit={submit}>
        <div className="flex items-center justify-between">
          <h2 id="bus-form-title" className="text-xl font-bold">{initial ? 'Update bus' : 'Add new bus'}</h2>
          <button type="button" className={btn} onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label>Operator name <input
            type="text"
            value={operatorName}
            readOnly
            className={`${field} mt-1 cursor-not-allowed `}
          /></label>
          <label>Bus number<input required placeholder="UP 78 AT 1234" {...bind('busNumber')} /></label>
          <label>Operator type
            <select required {...bind('operatorType')}>
              <option value="">Select type</option>
              <option>Private</option>
              <option>Government</option>
            </select>
          </label>
          <label>Bus type
            <select required {...bind('busType')}>
              <option value="">Select type</option>
              <option>Seater</option>
              <option>Sleeper</option>
              <option>Seater + Sleeper</option>
            </select>
          </label>
          <label>AC
            <select {...bind('busAc')}><option value="true">AC</option><option value="false">Non-AC</option></select>
          </label>
          <label>Status
            <select {...bind('busStatus')}><option value="true">Active</option><option value="false">Inactive</option></select>
          </label>
          <label>Departure time<input type="time" required {...bind('busdeparturetime')} /></label>

          <label>Sleeper seats
            <input type="number" min="0" required={hasSleeper} disabled={!hasSleeper} {...bind('busSleeperSeat')} value={hasSleeper ? form.busSleeperSeat : 0} />
          </label>
          <label>Sitting seats
            <input type="number" min="0" required={hasSitting} disabled={!hasSitting} {...bind('busSittingSeat')} value={hasSitting ? form.busSittingSeat : 0} />
          </label>
          <label>Sleeper price  (₹/km)
            <input type="number" min="0" step="0.01" placeholder="e.g. 2.50" required={hasSleeper} disabled={!hasSleeper} {...bind('bussleeperprice')} value={hasSleeper ? form.bussleeperprice : 0} />
            {/* <input type="number" min="0" required={hasSleeper} disabled={!hasSleeper} {...bind('bussleeperprice')} value={hasSleeper ? form.bussleeperprice : 0} /> */}
          </label>
          <label>Sitting price (₹/km)
            <input type="number" min="0" step="0.01" placeholder="e.g. 1.80" required={hasSitting} disabled={!hasSitting} {...bind('bussittingprice')} value={hasSitting ? form.bussittingprice : 0} />
          </label>
          <p className="sm:col-span-2">Total seats: <b className="text-[var(--accent,#fbbf24)]">{total}</b></p>

          <fieldset className="sm:col-span-2">
            <legend className="mb-1">Amenities</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {amenityOptions.map((a) => (
                <label key={a} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.busamenities.includes(a)} onChange={() => toggleAmenity(a)} />
                  {a}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        {error && <p role="alert" className="mt-3 text-rose-300">{error}</p>}
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className={btn} onClick={onClose}>Cancel</button>
          <button type="submit" className={primary} disabled={saving}>{saving ? 'Saving…' : initial ? 'Update bus' : 'Add bus'}</button>
        </div>
      </form>
    </dialog>
  );
}