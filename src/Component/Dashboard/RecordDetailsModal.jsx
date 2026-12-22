// // import { useEffect, useRef } from 'react';
// // import { btn } from './ui';

// // // items: [label, key in the record or a function (record) => value]
// // export default function RecordDetailsModal({ title, items, record, onClose }) {
// //   const dialog = useRef(null);
// //   useEffect(() => {
// //     if (!dialog.current.open) dialog.current.showModal();
// //   }, []);

// //   const show = (v) => {
// //     if (v === null || v === undefined || v === '') return '—';
// //     if (Array.isArray(v)) return v.length ? v.join(', ') : '—';
// //     if (typeof v === 'boolean') return v ? 'Yes' : 'No';
// //     return String(v);
// //   };

// //   return (
// //     <dialog ref={dialog} onClose={onClose} aria-labelledby="record-title"
// //       className="m-auto max-h-[90vh] w-[min(36rem,94vw)] overflow-y-auto rounded-2xl border border-white/25 bg-slate-900 p-5 text-left text-white backdrop:bg-black/60 backdrop:backdrop-blur-sm">
// //       <div className="flex items-center justify-between">
// //         <h2 id="record-title" className="text-xl font-bold">{title}</h2>
// //         <button type="button" className={btn} onClick={onClose} aria-label="Close">✕</button>
// //       </div>
// //       <dl className="mt-4 grid gap-3 sm:grid-cols-2">
// //         {items.map(([label, source]) => (
// //           <div key={label}>
// //             <dt className="text-sm text-slate-300">{label}</dt>
// //             <dd className="font-semibold">{show(typeof source === 'function' ? source(record) : record[source])}</dd>
// //           </div>
// //         ))}
// //       </dl>
// //     </dialog>
// //   );
// // }
// import { useEffect, useRef } from 'react';
// import { btn } from './ui';

// // items: [label, key in the record or a function (record) => value]
// const readable = (key) => key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());

// export default function RecordDetailsModal({ title, items: given, record, onClose }) {
//   // With no items, show every field of the record except internal ones
//   const items = given?.length ? given : Object.keys(record).filter((k) => !['_id', '__v'].includes(k)).map((k) => [readable(k), k]);
//   const dialog = useRef(null);
//   useEffect(() => {
//     if (!dialog.current.open) dialog.current.showModal();
//   }, []);

//   const show = (v) => {
//     if (v === null || v === undefined || v === '') return '—';
//     if (Array.isArray(v)) return v.length ? v.join(', ') : '—';
//     if (typeof v === 'boolean') return v ? 'Yes' : 'No';
//     return String(v);
//   };

//   return (
//     <dialog ref={dialog} onClose={onClose} aria-labelledby="record-title"
//       className="m-auto max-h-[90vh] w-[min(36rem,94vw)] overflow-y-auto rounded-2xl border border-white/25 bg-slate-900 p-5 text-left text-white backdrop:bg-black/60 backdrop:backdrop-blur-sm">
//       <div className="flex items-center justify-between">
//         <h2 id="record-title" className="text-xl font-bold">{title}</h2>
//         <button type="button" className={btn} onClick={onClose} aria-label="Close">✕</button>
//       </div>
//       <dl className="mt-4 grid gap-3 sm:grid-cols-2">
//         {items.map(([label, source]) => (
//           <div key={label}>
//             <dt className="text-sm text-slate-300">{label}</dt>
//             <dd className="font-semibold">{show(typeof source === 'function' ? source(record) : record[source])}</dd>
//           </div>
//         ))}
//       </dl>
//     </dialog>
//   );
// }

import { useEffect, useRef } from 'react';
import { btn } from './ui';

const readable = (key) => key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
const get = (record, source) => (typeof source === 'function' ? source(record) : record[source]);
const plain = (v) => {
  if (v === null || v === undefined || v === '') return '—';
  if (Array.isArray(v)) return v.length ? v.join(', ') : '—';
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  return String(v);
};

const heading = 'mb-2 text-sm font-bold uppercase tracking-wide text-[var(--accent,#fbbf24)]';
const empty = <p className="text-sm text-slate-400">Nothing added yet.</p>;

function Section({ section, record }) {
  const list = get(record, section.source) || [];
  return (
    <section>
      <h3 className={heading}>{section.label} <span className="font-normal text-slate-400">({list.length})</span></h3>
      {!list.length && empty}

      {section.kind === 'chips' && !!list.length && (
        <div className="flex flex-wrap gap-2">
          {list.map((v, i) => <span key={i} className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-sm">{v}</span>)}
        </div>
      )}

      {section.kind === 'timeline' && !!list.length && (
        <ol className="ml-2 border-l-2 border-dashed border-[var(--accent,#fbbf24)] pl-5">
          {list.map((s, i) => (
            <li key={i} className="relative pb-4 last:pb-0">
              <span className="absolute -left-[1.85rem] top-1 h-3.5 w-3.5 rounded-full border-2 border-slate-900 bg-[var(--accent,#fbbf24)]" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">{s.title}</p>
                  {s.sub && <p className="text-sm text-slate-400">{s.sub}</p>}
                </div>
                {s.badge && <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-sm">{s.badge}</span>}
              </div>
            </li>
          ))}
        </ol>
      )}

      {section.kind === 'cards' && !!list.length && (
        <div className="grid gap-3 sm:grid-cols-2">
          {list.map((c, i) => (
            <div key={i} className="rounded-xl border border-white/20 border-l-4 border-l-[var(--accent,#fbbf24)] bg-white/5 p-3">
              <p className="font-semibold">{c.title}</p>
              {c.sub && <p className="text-sm text-slate-400">{c.sub}</p>}
              {(c.lines || []).map((line, j) => <p key={j} className="mt-1 text-sm text-slate-200">{line}</p>)}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// details (optional): { heading: (record) => ({ title, subtitle }), stats: [[label, source]],
//   sections: [{ label, kind: 'chips' | 'timeline' | 'cards', source }] }
// Without details, items [[label, source]] are shown as a simple grid.
export default function RecordDetailsModal({ title, items: given, details, record, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  const head = details?.heading?.(record);
  const items = given?.length ? given : Object.keys(record).filter((k) => !['_id', '__v'].includes(k)).map((k) => [readable(k), k]);

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="record-title"
      className="m-auto w-[min(42rem,94vw)] overflow-hidden rounded-2xl border border-white/25 bg-slate-900 p-0 text-left text-white backdrop:bg-black/60 backdrop:backdrop-blur-sm">
      <div className="flex max-h-[90vh] flex-col">
        <header className="flex items-start justify-between gap-3 border-b-4 border-[var(--accent,#fbbf24)] bg-white/5 p-5">
          <div>
            {head && <p className="text-xs font-bold uppercase tracking-widest text-slate-400">{title}</p>}
            <h2 id="record-title" className="text-2xl font-bold">{head?.title ?? title}</h2>
            {head?.subtitle && <p className="mt-1 text-slate-300">{head.subtitle}</p>}
          </div>
          <button type="button" className={btn} onClick={onClose} aria-label="Close">✕</button>
        </header>

        <div className="space-y-5 overflow-y-auto p-5">
          {details?.stats && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {details.stats.map(([label, source]) => (
                <div key={label} className="rounded-xl bg-white/10 p-3 text-center">
                  <p className="text-xl font-bold text-[var(--accent,#fbbf24)]">{plain(get(record, source))}</p>
                  <p className="text-xs text-slate-300">{label}</p>
                </div>
              ))}
            </div>
          )}

          {details?.sections?.map((section) => <Section key={section.label} section={section} record={record} />)}

          {!details && (
            <dl className="grid gap-3 sm:grid-cols-2">
              {items.map(([label, source]) => (
                <div key={label} className="rounded-xl bg-white/5 p-3">
                  <dt className="text-xs uppercase tracking-wide text-slate-400">{label}</dt>
                  <dd className="mt-1 font-semibold">{plain(get(record, source))}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </dialog>
  );
}