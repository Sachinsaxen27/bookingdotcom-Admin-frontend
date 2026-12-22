import { useState } from 'react';
import { glass, field, btn, primary } from './ui';

// [schema key, label, required, digits-only pattern]
const fields = [
  ['Organization_Office_Address', 'Street address'],
  ['Office_area', 'Area', true],
  ['Office_city', 'City', true],
  ['Office_state', 'State', true],
  ['postal_code', 'Postal code', true, '[0-9]{4,10}'],
  ['OrganizationContact', 'Contact number', false, '[0-9]{7,15}'],
];

// value = { head: [], local: [] }
export default function OfficeAddresses({ value, onChange }) {
  const [edit, setEdit] = useState(null); // { kind, index, data }
  const head = value.head.slice(0, 1); // only one head office
  const local = value.local;

  const save = (e) => {
    e.preventDefault();
    const { kind, index, data } = edit || {};
    const record = {
      ...data,
      postal_code: Number(data.postal_code),
      OrganizationContact: data.OrganizationContact ? Number(data.OrganizationContact) : undefined,
      addresstype: data.addresstype || (kind === 'head' ? 'HeadOffice' : 'LocalOffice'),
    };
    const list = kind === 'head' ? [...head] : [...local];
    list[index] = record;
    onChange({ head, local, [kind]: list }); // call your save API here
    setEdit(null);
  };

  const remove = (i) => {
    if (!window.confirm('Delete this local office?')) return;
    onChange({ head, local: local.filter((_, j) => j !== i) }); // call your delete API here
    setEdit(null);
  };

  const form = (
    <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
      {fields.map(([key, label, required, pattern]) => (
        <label key={key} className="text-sm">{label}{required && ' *'}
          <input
            className={`${field} mt-1`}
            required={required}
            pattern={pattern}
            inputMode={pattern ? 'numeric' : undefined}
            value={edit?.data[key] ?? ''}
            onChange={(e) => {
              const text = e.target.value;
              setEdit((current) => ({ ...current, data: { ...current?.data, [key]: text } }));
            }}
          />
        </label>
      ))}
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" className={primary}>Save address</button>
        <button type="button" className={btn} onClick={() => setEdit(null)}>Cancel</button>
      </div>
    </form>
  );

  const card = (kind, office, index) => (
    <div key={office._id || index} className="rounded-xl border border-white/25 border-l-4 border-l-[var(--accent)] bg-white/10 p-4">
      {edit?.kind === kind && edit?.index === index ? form : (
        <>
          <p className="font-bold">{office.Office_area}, {office.Office_city}</p>
          <p className="text-slate-300">{office.Organization_Office_Address}</p>
          <p className="text-slate-300">{office.Office_state} {office.postal_code}</p>
          {office.OrganizationContact && <p className="text-slate-300">Contact: {office.OrganizationContact}</p>}
          <div className="mt-3 flex gap-2">
            <button className={btn} onClick={() => setEdit({ kind, index, data: { ...office } })}>Edit</button>
            {kind === 'local' && <button className={btn} onClick={() => remove(index)}>Delete</button>}
          </div>
        </>
      )}
    </div>
  );

  const adding = (kind, length) => edit?.kind === kind && edit?.index === length;

  return (
    <>
      <section className={`${glass} p-5`}>
        <h2 className="mb-3 text-xl font-bold">Head office</h2>
        {head.map((o, i) => card('head', o, i))}
        {!head.length && (adding('head', 0) ? form : (
          <button className={primary} onClick={() => setEdit({ kind: 'head', index: 0, data: {} })}>Add head office</button>
        ))}
      </section>

      <section className={`${glass} p-5`}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">Local offices ({local.length})</h2>
          <button className={primary} onClick={() => setEdit({ kind: 'local', index: local.length, data: {} })}>Add local office</button>
        </div>
        {adding('local', local.length) && <div className="mb-3">{form}</div>}
        <div className="grid gap-3 xl:grid-cols-2">
          {local.map((o, i) => card('local', o, i))}
        </div>
      </section>
    </>
  );
}
