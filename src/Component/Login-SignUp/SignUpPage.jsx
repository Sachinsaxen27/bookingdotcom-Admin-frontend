import { useContext, useState } from 'react';
import { toast } from 'react-toastify';
import apiCall from '../../API/AdminAPI';
import { AdminContext } from '../../Context/AdminContext';
import { glass, field, btn, primary } from '../Dashboard/ui';
import { useReducedMotion } from 'motion/react'
import TransportModel from './TransportModel';
import { useNavigate } from 'react-router-dom'
const transports = [
  { id: 'bus', label: 'Bus', color: '#fbbf24', blurb: 'Buses, routes and tickets' },
  { id: 'train', label: 'Train', color: '#34d399', blurb: 'Trains, stations and reservations' },
  { id: 'flight', label: 'Aeroplane', color: '#38bdf8', blurb: 'Fleet, flights and bookings' },
];
const stepNames = ['Transport', 'Your details', 'Organization'];
const codes = ['+91', '+1', '+44', '+61', '+65', '+971', '+977', '+880'];

// which step a server error belongs to
const stepOf = (path = '') => (path === 'adminTransportType' ? 0 : path.startsWith('HeadOffice') || path === 'OrganizationName' ? 2 : 1);

const start = {
  transport: '', name: '', username: '', email: '', countryCode: '+91', mobile: '', password: '', confirm: '',
  secretCode: '', dob: '', org: '', contact: '', street: '', area: '', city: '', state: '', postal: '',
};

// onSuccess({ token, role }) runs after the account is created. onLoginClick opens your login page.
export default function Signup({ onSuccess, onLoginClick }) {
  const navigate=useNavigate()
  const admin = useContext(AdminContext); // optional: refreshes the admin info after signup
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(start);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const still = useReducedMotion()
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const chosen = transports.find((t) => t.id === form.transport);
  const accent = chosen?.color || '#fbbf24';

  const set = (key, value) => { setForm((f) => ({ ...f, [key]: value })); setError(''); };
  const bind = (key, path) => ({
    value: form[key],
    className: `${field} mt-1`,
    onChange: (e) => set(key, e.target.value),
    'aria-invalid': Boolean(fieldErrors[path]),
  });
  const note = (path) => fieldErrors[path] && <span role="alert" className="mt-1 block text-sm text-rose-300">{fieldErrors[path]}</span>;

  const next = (e) => {
    e.preventDefault();
    if (step === 0 && !form.transport) return setError('Choose the type of transport you manage.');
    if (step === 1) {
      if (form.password !== form.confirm) return setError('The two passwords do not match.');
      if (!/^\+[1-9]\d{9,14}$/.test(`${form.countryCode}${form.mobile}`)) return setError('Enter a valid mobile number, digits only.');
    }
    setError('');
    setStep((s) => s + 1);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setFieldErrors({});
    const res = await apiCall({
      endpoint: 'admin/admin-signup',
      method: 'POST',
      body: {
        name: form.name.trim(),
        username: form.username.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        mobile: `${form.countryCode}${form.mobile}`,
        secret_code: Number(form.secretCode),
        user_dob: form.dob || undefined,
        OrganizationName: form.org.trim(),
        adminTransportType: form.transport,
        HeadOfficeaddress: {
          OrganizationContact: form.contact ? Number(form.contact) : undefined,
          Organization_Office_Address: form.street.trim(),
          Office_area: form.area.trim(),
          Office_city: form.city.trim(),
          Office_state: form.state.trim(),
          postal_code: Number(form.postal),
          addresstype: 'HeadOffice',
        },
      },
    });
    setSaving(false);

    const token = res.data?.jwttoken;
    if (res.success && token) {
      sessionStorage.setItem('admin-token', token);
      sessionStorage.setItem('role', form.transport);
      toast.success('Account created');
      admin?.refreshAdmin?.();
      onSuccess?.({ token, role: form.transport });
      setTimeout(() => navigate(`/admin/dashboard`, { replace: true }), still ? 0 : 300)
      return;
    }
    const list = res.data?.errors;
    if (Array.isArray(list) && list.length) {
      setFieldErrors(Object.fromEntries(list.map((x) => [x.path || x.param, x.msg])));
      setStep(Math.min(...list.map((x) => stepOf(x.path || x.param))));
    }
    setError(res.data?.message || res.data?.msg || res.message || 'Could not create the account.');
  };

  return (
    <div style={{ '--accent': accent }} className="min-h-screen w-full p-3 text-left text-white sm:p-6">
      <div className="mx-auto max-w-4xl space-y-4">
        <header className={`${glass} p-5 text-center`}>
          <p className="text-3xl font-extrabold">BookingDotCom</p>
          <p className="text-slate-200">Create your admin account</p>
          <ol className="mx-auto mt-4 flex max-w-md items-center justify-between" aria-label="Progress">
            {stepNames.map((name, i) => (
              <li key={name} aria-current={i === step ? 'step' : undefined} className="flex flex-1 flex-col items-center gap-1 text-xs sm:text-sm">
                <span className={`flex h-8 w-8 items-center justify-center rounded-full border-2 font-bold ${i <= step ? 'border-[var(--accent)] bg-[var(--accent)] text-slate-900' : 'border-white/30'}`}>{i + 1}</span>
                <span className={i === step ? 'font-bold' : 'text-slate-300'}>{name}</span>
              </li>
            ))}
          </ol>
        </header>

        {step === 0 && (
          <form onSubmit={next} className={`${glass} p-5`}>
            <h1 className="text-xl font-bold">What do you manage?</h1>
            <p className="mb-4 text-sm text-slate-300">Drag a model to turn it, then tap it to choose.</p>
            <div role="radiogroup" aria-label="Transport type" className="grid gap-4 sm:grid-cols-3">
              {transports.map((t) => {
                const on = form.transport === t.id;
                return (
                  <div key={t.id} role="radio" aria-checked={on} tabIndex={0}
                    onClick={() => set('transport', t.id)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set('transport', t.id); } }}
                    className={`cursor-pointer rounded-2xl border-2 bg-slate-950/40 p-3 text-center transition hover:-translate-y-1 ${on ? 'scale-[1.03] shadow-xl' : 'border-white/20'}`}
                    style={on ? { borderColor: t.color, boxShadow: `0 0 30px ${t.color}55` } : undefined}>
                    <div className="h-44 touch-pan-y"><TransportModel type={t.id} color={t.color} selected={on} /></div>
                    <p className="text-lg font-bold" style={{ color: t.color }}>{t.label}</p>
                    <p className="text-sm text-slate-300">{t.blurb}</p>
                    {on && <p className="mt-1 text-sm font-semibold">✓ Selected</p>}
                  </div>
                );
              })}
            </div>
            {note('adminTransportType')}
            {error && <p role="alert" className="mt-3 text-rose-300">{error}</p>}
            <div className="mt-5 flex justify-end"><button className={primary}>Continue</button></div>
          </form>
        )}

        {step === 1 && (
          <form onSubmit={next} className={`${glass} p-5`}>
            <h1 className="mb-4 text-xl font-bold">Your details</h1>
            <div className="grid gap-3 sm:grid-cols-2">
              <label>Full name<input required minLength={3} maxLength={25} autoComplete="name" {...bind('name', 'name')} />{note('name')}</label>
              <label>Username<input required minLength={6} autoComplete="username" {...bind('username', 'username')} />{note('username')}</label>
              <label>Email<input required type="email" autoComplete="email" {...bind('email', 'email')} />{note('email')}</label>
              <div>
                <span>Mobile number</span>
                <div className="flex gap-2">
                  <select aria-label="Country code" className={`${field} mt-1 !w-28`} value={form.countryCode} onChange={(e) => set('countryCode', e.target.value)}>{codes.map((c) => <option key={c}>{c}</option>)}</select>
                  <input required type="tel" inputMode="numeric" pattern="[0-9]{6,14}" title="Digits only" aria-label="Mobile number" autoComplete="tel-national" {...bind('mobile', 'mobile')} />
                </div>
                {note('mobile')}
              </div>
              <label>Password
                <div className="flex gap-2">
                  <input required minLength={6} type={showPass ? 'text' : 'password'} autoComplete="new-password" {...bind('password', 'password')} />
                  <button type="button" className={`${btn} mt-1`} onClick={() => setShowPass(!showPass)} aria-pressed={showPass}>{showPass ? 'Hide' : 'Show'}</button>
                </div>
                {note('password')}
              </label>
              <label>Confirm password<input required minLength={6} type={showPass ? 'text' : 'password'} autoComplete="new-password" {...bind('confirm', 'confirm')} /></label>
              <label>Secret code (numbers only)<input required type="password" inputMode="numeric" pattern="[0-9]+" title="Numbers only" {...bind('secretCode', 'secret_code')} />{note('secret_code')}</label>
              <label>Date of birth<input type="date" max={new Date().toISOString().slice(0, 10)} {...bind('dob', 'user_dob')} />{note('user_dob')}</label>
            </div>
            {error && <p role="alert" className="mt-3 text-rose-300">{error}</p>}
            <div className="mt-5 flex justify-between"><button type="button" className={btn} onClick={() => setStep(0)}>Back</button><button className={primary}>Continue</button></div>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={submit} className={`${glass} p-5`}>
            <h1 className="mb-1 text-xl font-bold">Your organization</h1>
            <p className="mb-4 text-sm text-slate-300">Head office address. You can add local offices later from your dashboard.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="sm:col-span-2">Organization name<input required minLength={3} maxLength={100} autoComplete="organization" {...bind('org', 'OrganizationName')} />{note('OrganizationName')}</label>
              <label>Office contact number<input type="tel" inputMode="numeric" pattern="[0-9]{7,15}" title="7 to 15 digits" {...bind('contact', 'HeadOfficeaddress.OrganizationContact')} />{note('HeadOfficeaddress.OrganizationContact')}</label>
              <label>Street address<input maxLength={200} autoComplete="street-address" {...bind('street', 'HeadOfficeaddress.Organization_Office_Address')} /></label>
              <label>Area<input required {...bind('area', 'HeadOfficeaddress.Office_area')} />{note('HeadOfficeaddress.Office_area')}</label>
              <label>City<input required autoComplete="address-level2" {...bind('city', 'HeadOfficeaddress.Office_city')} />{note('HeadOfficeaddress.Office_city')}</label>
              <label>State<input required autoComplete="address-level1" {...bind('state', 'HeadOfficeaddress.Office_state')} />{note('HeadOfficeaddress.Office_state')}</label>
              <label>Postal code<input required inputMode="numeric" pattern="[0-9]{4,10}" title="Digits only" autoComplete="postal-code" {...bind('postal', 'HeadOfficeaddress.postal_code')} />{note('HeadOfficeaddress.postal_code')}</label>
            </div>
            {error && <p role="alert" className="mt-3 text-rose-300">{error}</p>}
            <div className="mt-5 flex justify-between"><button type="button" className={btn} onClick={() => setStep(1)}>Back</button><button className={primary} disabled={saving}>{saving ? 'Creating…' : 'Create account'}</button></div>
          </form>
        )}

        {onLoginClick && <p className="text-center text-slate-200">Already have an account? <button type="button" className="font-bold underline" onClick={onLoginClick}>Log in</button></p>}
      </div>
    </div>
  );
}