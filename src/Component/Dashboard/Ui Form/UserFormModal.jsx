
import { useEffect, useRef, useState } from 'react';
import { field, btn, primary } from '.././ui';

const empty = { name: '', email: '', countryCode: '+91', mobile: '', role: '', status: true, dob: '', busId: '', address: '' };

// Render only while open: {open && <UserFormModal onClose={...} onSave={...} />}
export default function UserFormModal({ onClose, onSave, initial }) {
  const dialog = useRef(null);
  const [form, setForm] = useState(() => ({ ...empty, ...initial }));
  const [photo, setPhoto] = useState(initial?.photo ? { preview: initial.photo } : null); // { file, preview }
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  const bind = (key) => ({
    value: form[key],
    required: true,
    className: `${field} mt-1`,
    onChange: (e) => {
      const value = e.target.value;
       if (key === 'status') {
      value = value === 'true';
    }
      setForm((f) => ({ ...f, [key]: value }));
    },
  });

  const pickPhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) {
      return setError('Choose an image smaller than 2 MB.');
    }
    const reader = new FileReader();
    reader.onload = () => { setPhoto({ file, preview: reader.result }); setError(''); };
    reader.readAsDataURL(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      console.log(photo)
      await onSave({ ...form, photo: photo?.preview ?? null });
      onClose();
    } catch(err) {
      console.log(err.message)
      setError('Could not save the user. Please try again.');
      setSaving(false);
    }
  };

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="user-form-title"
      className="m-auto max-h-[90vh] w-[min(42rem,94vw)] overflow-y-auto rounded-2xl border border-white/25 bg-slate-900 p-5 text-left text-white backdrop:bg-black/60 backdrop:backdrop-blur-sm">
      <form onSubmit={submit}>
        <div className="flex items-center justify-between">
          <h2 id="user-form-title" className="text-xl font-bold">{initial ? 'Update user' : 'Add user'}</h2>
          <button type="button" className={btn} onClick={onClose} aria-label="Close">✕</button>
        </div>

        <label className="mx-auto my-4 flex w-fit cursor-pointer flex-col items-center gap-2 rounded-lg focus-within:ring-2">
          <span className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-dashed border-[var(--accent,#fbbf24)] text-3xl">
            {photo ? <img src={photo.preview} alt="Profile preview" className="h-full w-full object-cover" /> : '+'}
          </span>
          <span className="text-sm">{photo ? 'Change photo' : 'Upload profile photo'}</span>
          <input type="file" accept="image/*" className="sr-only" onChange={pickPhoto} />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label>Name<input {...bind('name')} /></label>
          <label>Email<input type="email" {...bind('email')} /></label>
          <div>
            <span>Mobile number</span>
            <div className="flex gap-2">
              <select {...bind('countryCode')} className={`${field} mt-1 !w-28`} aria-label="Country code">
                {['+91', '+1', '+44', '+61', '+65', '+971', '+977', '+880'].map((c) => <option key={c}>{c}</option>)}
              </select>
              <input type="tel" inputMode="numeric" pattern="[0-9]{6,14}" title="6 to 14 digits" aria-label="Mobile number" {...bind('mobile')} />
            </div>
          </div>
          <label>Job role
            <select {...bind('role')}>
              <option value="">Select role</option>
              {['Driver', 'Conductor', 'Office manager', 'Ticket agent', 'Support staff'].map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
            <label>Status
              <select {...bind('status')}><option value={true}>Active</option><option value={false}>Inactive</option></select>
            </label>
          <label>Date of birth<input type="date" max={new Date().toISOString().slice(0, 10)} {...bind('dob')} /></label>
          <label className="sm:col-span-2">Bus ID<input {...bind('busId')} /></label>
          <label className="sm:col-span-2">Full address<textarea rows={3} {...bind('address')} /></label>
        </div>

        {error && <p role="alert" className="mt-3 text-rose-300">{error}</p>}
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className={btn} onClick={onClose}>Cancel</button>
          <button type="submit" className={primary} disabled={saving}>{saving ? 'Saving…' : initial ? 'Update user' : 'Save user'}</button>
        </div>
      </form>
    </dialog>
  );
}

