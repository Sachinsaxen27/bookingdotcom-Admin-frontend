import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Building2, Eye, MapPin, Pencil, Phone, Plus, Store, Trash2, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { glass, field, btn, primary } from '../ui';
import apiCall from '../../../API/AdminAPI';
import ConfirmModal from '../ConfirmModal';

const API = {
  list: 'admin/office/list',
  add:'admin/office/add',
  update: (id) => `admin/office/update/${id}`,
  remove: (id) => `admin/office/delete/${id}`,
};

const EMPTY = {
  addresstype: 'LOCAL', OrganizationContact: '', Organization_Office_Address: '',
  Office_area: '', Office_city: '', Office_state: '', postal_code: '',
};

async function request(options) {
  const res = await apiCall({ ...options, token: sessionStorage.getItem('admin-token') });
  const body = res?.data?.success !== undefined ? res.data : res;
  if (!res?.success || !body?.success) throw new Error(body?.message || res?.message || 'Request failed');
  return body;
}

const fullAddress = (o) => [o.Organization_Office_Address, o.Office_area].filter(Boolean).join(', ');

function OfficeCard({ office, head, index, onView, onEdit, onDelete }) {
  const Icon = head ? Building2 : Store;
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
      className={`${glass} p-5 ${head ? 'border-l-4 border-l-amber-400' : ''}`}
    >
      <div className="flex items-start gap-3">
        <span className={`rounded-xl p-3 ${head ? 'bg-amber-400 text-slate-900' : 'bg-white/10'}`}><Icon size={head ? 26 : 20} /></span>
        <div className="min-w-0">
          <h3 className={head ? 'text-2xl font-semibold' : 'text-lg font-semibold'}>{head ? 'Head office' : office.Office_area}</h3>
          <p className="text-sm text-slate-300">{office.Office_city}, {office.Office_state}</p>
        </div>
      </div>
      <p className="mt-4 flex gap-2 text-sm"><MapPin size={16} className="mt-0.5 shrink-0" />
        <span className="break-words">{fullAddress(office)}, {office.Office_city} {office.postal_code}</span>
      </p>
      {office.OrganizationContact && (
        <a href={`tel:+91${office.OrganizationContact}`} className="mt-2 flex w-fit items-center gap-2 text-sm hover:underline">
          <Phone size={16} /> {office.OrganizationContact}
        </a>
      )}
      <div className="mt-4 flex justify-end gap-2 border-t border-white/15 pt-3">
        {[['View', Eye, onView], ['Edit', Pencil, onEdit], ['Delete', Trash2, onDelete]].map(([label, ActionIcon, action]) => (
          <button type="button" key={label} title={label} aria-label={`${label} office`} onClick={() => action(office)}
            className="rounded-lg border border-white/25 p-2 hover:bg-white/10"><ActionIcon size={18} /></button>
        ))}
      </div>
    </motion.article>
  );
}

function ViewModal({ office, onClose }) {
  const rows = [
    ['Type', office.addresstype === 'HEAD' ? 'Head office' : 'Local office'],
    ['Office address', office.Organization_Office_Address], ['Area', office.Office_area],
    ['City', office.Office_city], ['State', office.Office_state],
    ['PIN code', office.postal_code], ['Contact', office.OrganizationContact],
  ];
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div role="dialog" aria-modal="true" aria-label="Office details" className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/20 bg-slate-900 p-5 text-white">
        <h2 className="mb-3 text-xl font-semibold">Office details</h2>
        <dl className="divide-y divide-white/15">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2 text-sm">
              <dt className="text-slate-300">{label}</dt><dd className="break-words text-right">{value || 'Not added'}</dd>
            </div>
          ))}
        </dl>
        <button type="button" className={`${btn} mt-4 w-full`} onClick={onClose}>Close</button>
      </div>
    </div>,
    document.body,
  );
}

function OfficeForm({ office, hasHead, onClose, onSaved }) {
  const [form, setForm] = useState(() => (office
    ? Object.fromEntries(Object.keys(EMPTY).map((k) => [k, office[k] ?? '']))
    : { ...EMPTY, addresstype: hasHead ? 'LOCAL' : 'HEAD' }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }), className: `${field} mt-1 w-full` });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await request({
        endpoint: office ? API.update(office._id) : API.add, method: office ? 'PATCH' : 'POST',
        body: {
          ...form,
          OrganizationContact: form.OrganizationContact ? Number(form.OrganizationContact) : '',
          postal_code: Number(form.postal_code),
        },
      });
      toast.success(office ? 'Office updated' : 'Office added');
      onSaved();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return createPortal(
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.form onSubmit={submit} role="dialog" aria-modal="true" aria-label={office ? 'Edit office' : 'Add office'}
        initial={{ y: 60, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 60 }}
        transition={{ type: 'spring', damping: 24, stiffness: 260 }}
        className="max-h-[92dvh] w-full max-w-xl space-y-4 overflow-y-auto rounded-t-2xl border border-white/20 bg-slate-900 p-5 text-white sm:rounded-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">{office ? 'Edit office' : 'Add office'}</h2>
          <button type="button" aria-label="Close" onClick={onClose} disabled={saving} className="rounded-full p-2 hover:bg-white/10"><X size={20} /></button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {[['HEAD', 'Head office', Building2], ['LOCAL', 'Local office', Store]].map(([value, label, Icon]) => (
            <motion.button type="button" key={value} whileTap={{ scale: 0.96 }}
              disabled={office ? value !== form.addresstype : value === 'HEAD' && hasHead}
              aria-pressed={form.addresstype === value}
              onClick={() => setForm({ ...form, addresstype: value })}
              className={`flex flex-col items-center gap-1 rounded-xl border p-3 disabled:opacity-40 ${form.addresstype === value ? 'border-amber-400 bg-amber-400/15' : 'border-white/20'}`}>
              <Icon size={22} />{label}
            </motion.button>
          ))}
        </div>
        {!office && hasHead && <p className="text-xs text-slate-300">A head office is already added.</p>}

        <label className="block text-sm">Office address<input placeholder="Building, floor, street" maxLength={200} {...bind('Organization_Office_Address')} /></label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">Area<input required {...bind('Office_area')} /></label>
          <label className="text-sm">City<input required {...bind('Office_city')} /></label>
          <label className="text-sm">State<input required {...bind('Office_state')} /></label>
          <label className="text-sm">PIN code<input required inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} title="6-digit PIN code" {...bind('postal_code')} /></label>
          <label className="text-sm sm:col-span-2">Contact number (optional)<input type="tel" pattern="[0-9]{10}" maxLength={10} title="10-digit number" {...bind('OrganizationContact')} /></label>
        </div>

        {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
        <div className="sticky -bottom-5 -mx-5 -mb-5 flex justify-end gap-2 border-t border-white/20 bg-slate-900 p-4">
          <button type="button" className={btn} onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" disabled={saving} className="rounded-xl bg-amber-400 px-6 py-3 font-semibold text-slate-900 hover:bg-amber-300 disabled:opacity-50">
            {saving ? 'Saving…' : office ? 'Save changes' : 'Save office'}
          </button>
        </div>
      </motion.form>
    </motion.div>,
    document.body,
  );
}

export default function Page() {
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await request({ endpoint: API.list, method: 'GET' });
      setOffices(res.offices || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const remove = async () => {
    try {
      await request({ endpoint: API.remove(deleting._id), method: 'DELETE' });
    } catch (err) {
      toast.error(err.message);
      throw err; // keeps the confirm pop-up open
    }
    toast.success('Office deleted');
    await load();
  };
  const actions = { onView: setViewing, onEdit: setEditing, onDelete: setDeleting };

  const head = offices.find((o) => o.addresstype === 'HEAD');
  const q = query.trim().toLowerCase();
  const local = offices
    .filter((o) => o.addresstype !== 'HEAD')
    .filter((o) => `${fullAddress(o)} ${o.Office_city} ${o.Office_state}`.toLowerCase().includes(q));
  const cities = local.reduce((all, o) => {
    const city = o.Office_city.trim();
    (all[city] ??= []).push(o);
    return all;
  }, {});

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <input className={`${field} flex-1`} placeholder="Search by area, city or state" aria-label="Search offices" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button type="button" className={`${primary} flex items-center gap-2`} disabled={loading || !!error} onClick={() => setOpen(true)}><Plus size={18} /> Add office</button>
      </div>

      {loading && <p>Loading offices…</p>}
      {error && <p role="alert" className="text-rose-300">{error} <button type="button" className={btn} onClick={load}>Try again</button></p>}

      {head && <OfficeCard office={head} head index={0} {...actions} />}
      {!loading && !error && !head && <p className={`${glass} p-5`}>No head office yet. Use “Add office” to create it.</p>}

      {Object.keys(cities).sort().map((city) => (
        <section key={city}>
          <h2 className="mb-2 text-lg font-semibold">{city}</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {cities[city].map((o, i) => <OfficeCard key={o._id} office={o} index={i} {...actions} />)}
          </div>
        </section>
      ))}
      {!loading && !error && !local.length && <p className="text-slate-300">{q ? 'No local office matches your search.' : 'No local offices yet.'}</p>}

      <AnimatePresence>
        {(open || editing) && (
          <OfficeForm key={editing?._id || 'new'} office={editing} hasHead={!!head}
            onClose={() => { setOpen(false); setEditing(null); }}
            onSaved={() => { setOpen(false); setEditing(null); load(); }} />
        )}
      </AnimatePresence>
      {viewing && <ViewModal office={viewing} onClose={() => setViewing(null)} />}
      {deleting && <ConfirmModal title="Delete office?" message={`${deleting.Office_area}, ${deleting.Office_city} will be removed permanently.`} onConfirm={remove} onClose={() => setDeleting(null)} />}
    </div>
  );
}