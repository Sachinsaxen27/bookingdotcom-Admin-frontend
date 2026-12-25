import { useEffect, useRef } from 'react';
import { btn } from './ui';
import { FIELD_MAP } from './employeeConfig';

export default function UserDetailsModal({ user, onClose }) {
  const dialog = useRef(null);
  // console.log(user)
  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  const photo = user[FIELD_MAP.photo[1]];
  const show = (key, v) => (key === 'status' ? (v === true || v === 'true' ? 'Active' : v === false || v === 'false' ? 'Inactive' : v) : v);

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="user-details-title"
      className="m-auto max-h-[90vh] w-[min(36rem,94vw)] overflow-y-auto rounded-2xl border border-white/25 bg-slate-900 p-5 text-left text-white backdrop:bg-black/60 backdrop:backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <h2 id="user-details-title" className="text-xl font-bold">User details</h2>
        <button type="button" className={btn} onClick={onClose} aria-label="Close">✕</button>
      </div>
      <div className="mx-auto my-4 flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-dashed border-[var(--accent,#fbbf24)] text-4xl font-bold">
        {photo ? <img src={photo} alt="Profile" className="h-full w-full object-cover" /> : (user[FIELD_MAP.name[1]] || '?').charAt(0)}
      </div>
      <dl className="grid gap-3 sm:grid-cols-2">
        {Object.entries(FIELD_MAP).filter(([key]) => key !== 'photo').map(([key, [label, apiKey]]) => {
          // console.log(key ,apiKey,label )
          return (
            <div div key={key} className={key === 'address' ? 'sm:col-span-2' : ''}>
              <dt className="text-sm text-slate-300">{label}</dt>
              <dd className="font-semibold">{String(show(key, user[apiKey]) ?? '') || '—'}</dd>
            </div>
          )
        }
        )}
      </dl>
    </dialog >
  );
}
