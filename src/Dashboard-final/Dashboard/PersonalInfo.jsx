import { useState } from 'react';
import Tilt from 'react-parallax-tilt';
import { glass, field, btn, primary } from './ui';

export default function PersonalInfo({ me, setMe }) {
  const [draft, setDraft] = useState(null); // null means view mode
  const [error, setError] = useState('');
  const shown = draft || me;
  const { photo, ...details } = shown;

  const pickPhoto = (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // lets the same file be picked again
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) {
      return setError('Choose an image smaller than 2 MB.');
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDraft((d) => ({ ...(d || me), photo: reader.result }));
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const save = (e) => {
    e.preventDefault();
    setMe(draft); // send draft to your update-profile API here
    setDraft(null);
    setError('');
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[18rem_1fr]">
      <Tilt tiltMaxAngleX={10} tiltMaxAngleY={10} glareEnable glareMaxOpacity={0.2}>
        <div className={`${glass} overflow-hidden text-center`}>
          <div className="h-24 bg-[var(--accent)]" />
          <div className="relative mx-auto -mt-16 h-32 w-32 rounded-full border-4 border-dashed border-[var(--accent)] bg-slate-900 p-1">
            {photo
              ? <img src={photo} alt="Profile" className="h-full w-full rounded-full object-cover" />
              : <span className="flex h-full items-center justify-center text-5xl font-bold">{shown.Name?.charAt(0) || '?'}</span>}
          </div>
          <p className="mt-3 text-xl font-bold">{shown.Name}</p>
          <p className="text-sm text-slate-300">{shown.Email || 'No email added'}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2 border-t-2 border-dashed border-white/25 p-4">
            <label className={`${btn} cursor-pointer focus-within:ring-2`}>
              {photo ? 'Change photo' : 'Add photo'}
              <input type="file" accept="image/*" className="sr-only" onChange={pickPhoto} />
            </label>
            {photo && <button type="button" className={btn} onClick={() => setDraft({ ...shown, photo: '' })}>Remove</button>}
          </div>
        </div>
      </Tilt>

      <form onSubmit={save} className={`${glass} p-5`}>
        <h2 className="mb-4 text-xl font-bold">Personal details</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {Object.entries(details).map(([k, v]) => (
            <label key={k} className="text-sm text-slate-300">{k}
              <input
                className={`${field} mt-1 read-only:border-transparent read-only:opacity-80`}
                type={k === 'Email' ? 'email' : k === 'Phone' ? 'tel' : 'text'}
                required={k === 'Name'}
                readOnly={!draft}
                value={v}
                onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
              />
            </label>
          ))}
        </div>
        {error && <p role="alert" className="mt-3 text-rose-300">{error}</p>}
        <div className="mt-4 flex gap-2">
          {draft ? (
            <>
              <button key="save" type="submit" className={primary}>Save changes</button>
              <button key="cancel" type="button" className={btn} onClick={() => { setDraft(null); setError(''); }}>Cancel</button>
            </>
          ) : (
            <button key="edit" type="button" className={primary} onClick={() => setDraft({ ...me })}>Edit profile</button>
          )}
        </div>
      </form>
    </div>
  );
}
