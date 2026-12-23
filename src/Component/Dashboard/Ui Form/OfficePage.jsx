import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Building2, MapPin, Phone, Plus, Store, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { glass, field, btn, primary } from '../ui';
import apiCall from '../../../API/AdminAPI';

// CHECK: change to your real office routes
const API = { list: 'office/list', add: 'office/add' };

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

function OfficeCard({ office, head, index }) {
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
    </motion.article>
  );
}

function OfficeForm({ hasHead, onClose, onSaved }) {
  const [form, setForm] = useState({ ...EMPTY, addresstype: hasHead ? 'LOCAL' : 'HEAD' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }), className: `${field} mt-1 w-full` });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await request({
        endpoint: API.add, method: 'POST',
        body: {
          ...form,
          OrganizationContact: form.OrganizationContact ? Number(form.OrganizationContact) : undefined,
          postal_code: Number(form.postal_code),
        },
      });
      toast.success('Office added');
      onSaved();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return createPortal(
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.form onSubmit={submit} role="dialog" aria-modal="true" aria-label="Add office"
        initial={{ y: 60, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 60 }}
        transition={{ type: 'spring', damping: 24, stiffness: 260 }}
        className="max-h-[92dvh] w-full max-w-xl space-y-4 overflow-y-auto rounded-t-2xl border border-white/20 bg-slate-900 p-5 text-white sm:rounded-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Add office</h2>
          <button type="button" aria-label="Close" onClick={onClose} disabled={saving} className="rounded-full p-2 hover:bg-white/10"><X size={20} /></button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {[['HEAD', 'Head office', Building2], ['LOCAL', 'Local office', Store]].map(([value, label, Icon]) => (
            <motion.button type="button" key={value} whileTap={{ scale: 0.96 }}
              disabled={value === 'HEAD' && hasHead}
              aria-pressed={form.addresstype === value}
              onClick={() => setForm({ ...form, addresstype: value })}
              className={`flex flex-col items-center gap-1 rounded-xl border p-3 disabled:opacity-40 ${form.addresstype === value ? 'border-amber-400 bg-amber-400/15' : 'border-white/20'}`}>
              <Icon size={22} />{label}
            </motion.button>
          ))}
        </div>
        {hasHead && <p className="text-xs text-slate-300">A head office is already added.</p>}

        <label className="block text-sm">Office address<input placeholder="Building, floor, street" maxLength={200} {...bind('Organization_Office_Address')} /></label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">Area<input required {...bind('Office_area')} /></label>
          <label className="text-sm">City<input required {...bind('Office_city')} /></label>
          <label className="text-sm">State<input required {...bind('Office_state')} /></label>
          <label className="text-sm">PIN code<input required inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} title="6-digit PIN code" {...bind('postal_code')} /></label>
          <label className="text-sm sm:col-span-2">Contact number (optional)<input type="tel" pattern="[0-9]{10}" maxLength={10} title="10-digit number" {...bind('OrganizationContact')} /></label>
        </div>

        {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className={btn} onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className={`${primary} disabled:opacity-50`} disabled={saving}>{saving ? 'Saving…' : 'Save office'}</button>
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

      {head && <OfficeCard office={head} head index={0} />}
      {!loading && !error && !head && <p className={`${glass} p-5`}>No head office yet. Use “Add office” to create it.</p>}

      {Object.keys(cities).sort().map((city) => (
        <section key={city}>
          <h2 className="mb-2 text-lg font-semibold">{city}</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {cities[city].map((o, i) => <OfficeCard key={o._id} office={o} index={i} />)}
          </div>
        </section>
      ))}
      {!loading && !error && !local.length && <p className="text-slate-300">{q ? 'No local office matches your search.' : 'No local offices yet.'}</p>}

      <AnimatePresence>
        {open && <OfficeForm hasHead={!!head} onClose={() => setOpen(false)} onSaved={() => { setOpen(false); load(); }} />}
      </AnimatePresence>
    </div>
  );
}
