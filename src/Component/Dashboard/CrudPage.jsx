import { useState } from 'react';
import { toast } from 'react-toastify';
import { glass, field, btn, primary } from './ui';
import UserFormModal from './Ui Form/UserFormModal';
import UserDetailsModal from './UserDetailsModal';
import RecordDetailsModal from './RecordDetailsModal';
import ConfirmModal from './ConfirmModal';
import apiCall from '../../API/AdminAPI';
import { EMPLOYEE_API, FIELD_MAP } from './employeeConfig';

const icons = {
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z',
  trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6',
  eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
};
const IconButton = ({ icon, label, onClick }) => (
  <button type="button" title={label} aria-label={label} onClick={onClick} className="rounded-lg border border-white/25 p-2 hover:bg-white/10">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[icon]} /></svg>
  </button>
);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Shown instead of the table when there is nothing to list.
const EmptyState = ({ title, message, actionLabel, onAction, actionClass }) => (
  <div role="status" className="flex flex-col items-center rounded-xl border border-dashed border-white/25 px-6 py-14 text-center">
    <h3 className="text-lg font-semibold">{title}</h3>
    <p className="mt-1 max-w-md text-sm text-slate-300">{message}</p>
    <button type="button" className={`${actionClass} mt-5`} onClick={onAction}>{actionLabel}</button>
  </div>
);

// Wording for each page, picked from the "Add ..." button label.
const emptyText = {
  bus: ['No buses available', 'There are no buses in your fleet yet. Add a bus to see it listed here.'],
  route: ['No routes available', 'There are no routes set up yet. Add a route to see it listed here.'],
  crew: ['No crew members available', 'There are no drivers or conductors yet. Add a crew member to see them listed here.'],
};

// Turns a crew record from the API into the values the user form expects.
const toForm = (raw) => Object.fromEntries(Object.entries(FIELD_MAP).map(([key, [, apiKey]]) => {
  const v = raw[apiKey];
  if (key === 'status') return [key, v ?? true];
  if (key === 'dob') return [key, v ? String(v).slice(0, 10) : ''];
  return [key, v ?? ''];
}));

// Crew pages (userForm) use this built-in setup.
const crewManage = {
  noun: 'user',
  EditForm: UserFormModal,
  toForm,
  updateEndpoint: EMPLOYEE_API.update,
  removeEndpoint: EMPLOYEE_API.remove,
  Details: ({ record, onClose }) => <UserDetailsModal user={record} onClose={onClose} />,
  nameOf: (raw) => raw[FIELD_MAP.name[1]],
};

export default function CrudPage({ fields, statuses, rows, setRows, addLabel, onAdd, onRefresh, userForm, addForm, addEndpoint, addSuccess = 'Added successfully', manage, hideStatus, loading }) {
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null); // record being updated
  const [viewing, setViewing] = useState(null); // record shown in details
  const [deleting, setDeleting] = useState(null); // record waiting for delete confirmation
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const token = () => sessionStorage.getItem('admin-token');

  const cfg = manage || (userForm ? crewManage : null);
  const AddForm = addForm || (userForm ? UserFormModal : null);
  const endpoint = addEndpoint || (userForm ? EMPLOYEE_API.signup : null);

  // API-backed pages ignore sample rows (rows without a record behind them)
  const records = cfg ? (rows || []).filter((r) => r.raw) : rows || [];
  const visible = records.filter((r) => r.join(' ').toLowerCase().includes(query.toLowerCase()));
  const itemName = addLabel.replace(/^add\s+/i, '');
  const [emptyTitle, emptyMessage] = emptyText[itemName] || [`No ${itemName} records available`, 'Nothing has been added yet.'];
  const startAdd = () => (AddForm ? setOpen(true) : setDraft(fields.map(() => '')));

  const refresh = async () => {
    if (!onRefresh) console.warn('CrudPage: onRefresh was not passed, so the list cannot refresh');
    try { await onRefresh?.(); } catch (err) { console.error('Saved, but the list could not refresh', err); }
  };

  // One save function for every add pop-up (crew, bus, route, office, ticket...)
  const saveNew = async (values) => {
    if (!endpoint) throw new Error('This page has no addEndpoint');
    let body = values;
    if (values.photo instanceof File) { // a photo file is sent as form data
      body = new FormData();
      Object.entries(values).forEach(([k, v]) => { if (v !== null && v !== '') body.append(k, v); });
    }
    const response = await apiCall({ endpoint, method: 'POST', body, token: token() });
    if (!response?.success) {
      toast.error(response?.message || 'Could not save');
      throw new Error(response?.message || 'Could not save'); // keeps the pop-up open
    }
    toast.success(userForm ? 'Onboard' : addSuccess);
    await refresh();
  };

  const updateRecord = async (values) => {
    let body = values;
    if (!cfg.sendAll) { // PATCH only the fields that changed
      const original = cfg.toForm(editing);
      body = Object.fromEntries(Object.entries(values).filter(([k, v]) => v !== original[k]));
    }
    if (Object.keys(body).length === 0) return toast.info('No changes to save');
    const response = await apiCall({ endpoint: cfg.updateEndpoint(editing._id), method: 'PATCH', body, token: token() });
    if (!response?.success) {
      toast.error(response?.message || 'Update fails');
      throw new Error(response?.message || 'Update fails');
    }
    toast.success(`${cap(cfg.noun)} updated`);
    await refresh();
  };

  const removeRecord = async () => {
    const response = await apiCall({ endpoint: cfg.removeEndpoint(deleting._id), method: 'DELETE', token: token() });
    if (!response?.success) {
      toast.error(response?.message || 'Delete fails');
      throw new Error(response?.message || 'Delete fails'); // keeps the pop-up open
    }
    toast.success(`${cap(cfg.noun)} deleted`);
    await refresh();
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
      await onAdd(draft);
      setDraft(null);
    } catch (err) {
      setError(err.message || 'Could not save. Please try again.');
    }
    setSaving(false);
  };
  const next = (s) => statuses[(statuses.indexOf(s) + 1) % statuses.length];
  const needsRecord = (raw, action) => (raw ? action(raw) : toast.error('Sample row: no data to show.'));

  const table = (
    <div className="overflow-x-auto">
      <table className="w-full whitespace-nowrap text-left">
        <thead>
          <tr className="text-slate-300">
            {fields.map(([l]) => <th key={l} className="p-3">{l}</th>)}
            {!hideStatus && <th className="p-3">Status</th>}
            {cfg ? (<><th className="p-3">Actions</th><th className="p-3">Details</th></>) : <th />}
          </tr>
        </thead>
        <tbody>
          {visible.map((r) => (
            <tr key={rows.indexOf(r)} className="border-t border-white/15">
              {(hideStatus ? r.slice(0, fields.length) : r).map((c, i) => (
                <td key={i} className="p-3">
                  {i < fields.length ? c : <button title="Change status" className="font-semibold text-[var(--accent)]" onClick={() => setRows(rows.map((x) => (x === r ? Object.assign([...r.slice(0, -1), next(c)], { raw: r.raw }) : x)))}>{c}</button>}
                </td>
              ))}
              {cfg ? (
                <>
                  <td className="p-3">
                    <div className="flex gap-2">
                      {cfg.EditForm && <IconButton icon="edit" label={`Update ${cfg.noun}`} onClick={() => needsRecord(r.raw, setEditing)} />}
                      <IconButton icon="trash" label={`Delete ${cfg.noun}`} onClick={() => needsRecord(r.raw, setDeleting)} />
                    </div>
                  </td>
                  <td className="p-3"><IconButton icon="eye" label="View full details" onClick={() => needsRecord(r.raw, setViewing)} /></td>
                </>
              ) : (
                <td className="p-3"><button className={btn} onClick={() => window.confirm('Delete this entry?') && setRows(rows.filter((x) => x !== r))}>Delete</button></td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  let content = table;
  if (loading) {
    content = <p role="status" className="py-14 text-center text-slate-300">Loading…</p>;
  } else if (records.length === 0) {
    content = <EmptyState title={emptyTitle} message={emptyMessage} actionLabel={addLabel} onAction={startAdd} actionClass={primary} />;
  } else if (visible.length === 0) {
    content = <EmptyState title="No matching results" message={`Nothing matches “${query}”. Check the spelling or try another search.`} actionLabel="Clear search" onAction={() => setQuery('')} actionClass={btn} />;
  }

  return (
    <section className={`${glass} p-4`}>
      <div className="mb-3 flex flex-wrap gap-2">
        <input className={`${field} flex-1`} placeholder="Search" aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className={primary} onClick={startAdd}>{addLabel}</button>
      </div>
      {AddForm && open && <AddForm onClose={() => setOpen(false)} onSave={saveNew} />}
      {cfg && editing && <cfg.EditForm key={editing._id} initial={cfg.toForm(editing)} onClose={() => setEditing(null)} onSave={updateRecord} />}
      {cfg && deleting && (
        <ConfirmModal
          title={`Delete ${cfg.noun}?`}
          message={`${cfg.nameOf?.(deleting) || `This ${cfg.noun}`} will be removed permanently. This cannot be undone.`}
          onConfirm={removeRecord}
          onClose={() => setDeleting(null)}
        />
      )}
      {cfg && viewing && (cfg.Details
        ? <cfg.Details record={viewing} onClose={() => setViewing(null)} />
        : <RecordDetailsModal title={`${cap(cfg.noun)} details`} items={cfg.items || []} details={cfg.details} record={viewing} onClose={() => setViewing(null)} />)}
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
      {content}
    </section>
  );
}