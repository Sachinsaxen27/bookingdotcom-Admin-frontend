import { useState } from 'react';
import { toast } from 'react-toastify';
import { glass, field, btn, primary } from './ui';
import UserFormModal from './UserFormModal';
import apiCall from '../../API/AdminAPI';

// fields: [label, type or array of options]. The last value in each row is its status.
// userForm: Crew pages use the pop-up form and the employee signup API.
// onRefresh: reloads this page's list from the API after a save.
export default function CrudPage({ fields, statuses, rows, setRows, addLabel, onAdd, onRefresh, userForm }) {
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const saveUser = async (user) => {
    let body = { ...user, photo: undefined }; // JSON cannot carry a file
    if (user.photo instanceof File) { // with a photo, send form data instead
      body = new FormData();
      Object.entries(user).forEach(([k, v]) => { if (v !== null && v !== '') body.append(k, v); });
    }
    const response = await apiCall({
      endpoint: 'employee/employee-signup',
      method: 'POST',
      body,
      token: sessionStorage.getItem('admin-token'),
    });
    if (!response?.success) {
      toast.error(response?.message || 'Onboarding fails');
      throw new Error(response?.message || 'Onboarding fails'); // keeps the pop-up open
    }
    toast.success('Onboard');
    await onRefresh?.(); // new member appears in the list, no browser reload
  };

  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (!onAdd) { // no API connected: add on screen only
      setRows([[...draft, statuses[0]], ...rows]);
      return setDraft(null);
    }
    setSaving(true);
    try {
      await onAdd(draft); // the list refreshes itself after the API succeeds
      setDraft(null);
    } catch (err) {
      setError(err.message || 'Could not save. Please try again.');
    }
    setSaving(false);
  };
  const next = (s) => statuses[(statuses.indexOf(s) + 1) % statuses.length];

  return (
    <section className={`${glass} p-4`}>
      <div className="mb-3 flex flex-wrap gap-2">
        <input className={`${field} flex-1`} placeholder="Search" aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className={primary} onClick={() => (userForm ? setOpen(true) : setDraft(fields.map(() => '')))}>{addLabel}</button>
      </div>
      {userForm && open && <UserFormModal onClose={() => setOpen(false)} onSave={saveUser} />}
      {draft && (
        <form onSubmit={save} className="mb-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {fields.map(([label, type], i) => {
            const props = { required: true, className: field, value: draft[i], onChange: (e) => setDraft(draft.map((d, j) => (j === i ? e.target.value : d))) };
            return (
              <label key={label} className="text-sm">{label}
                {Array.isArray(type)
                  ? <select {...props}><option value="">Select</option>{type.map((o) => <option key={o}>{o}</option>)}</select>
                  : <input {...props} type={type} />}
              </label>
            );
          })}
          <button className={primary} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          <button type="button" className={btn} onClick={() => setDraft(null)}>Cancel</button>
          {error && <p role="alert" className="text-rose-300 sm:col-span-2 lg:col-span-4">{error}</p>}
        </form>
      )}
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left">
          <thead><tr className="text-slate-300">{fields.map(([l]) => <th key={l} className="p-3">{l}</th>)}<th className="p-3">Status</th><th /></tr></thead>
          <tbody>
            {rows.filter((r) => r.join(' ').toLowerCase().includes(query.toLowerCase())).map((r) => (
              <tr key={rows.indexOf(r)} className="border-t border-white/15">
                {r.map((c, i) => (
                  <td key={i} className="p-3">
                    {i < fields.length ? c : <button title="Change status" className="font-semibold text-[var(--accent)]" onClick={() => setRows(rows.map((x) => (x === r ? [...r.slice(0, -1), next(c)] : x)))}>{c}</button>}
                  </td>
                ))}
                <td className="p-3"><button className={btn} onClick={() => window.confirm('Delete this entry?') && setRows(rows.filter((x) => x !== r))}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
