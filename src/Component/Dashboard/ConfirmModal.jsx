import { useEffect, useRef, useState } from 'react';
import { btn } from './ui';

// onConfirm should throw if it fails, so the pop-up stays open.
export default function ConfirmModal({ title, message, confirmLabel = 'Delete', onConfirm, onClose }) {
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } catch {
      setBusy(false);
    }
  };

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="confirm-title"
      className="m-auto w-[min(26rem,94vw)] rounded-2xl border border-white/25 bg-slate-900 p-5 text-left text-white backdrop:bg-black/60 backdrop:backdrop-blur-sm">
      <h2 id="confirm-title" className="text-xl font-bold">{title}</h2>
      <p className="my-3 text-slate-300">{message}</p>
      <div className="flex justify-end gap-2">
        <button type="button" className={btn} onClick={onClose} disabled={busy}>Cancel</button>
        <button type="button" className="rounded-lg bg-rose-500 px-4 py-2 font-semibold text-white hover:bg-rose-400 disabled:opacity-60" onClick={confirm} disabled={busy}>
          {busy ? 'Deleting…' : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
