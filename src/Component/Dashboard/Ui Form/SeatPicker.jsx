const look = {
  free: 'border-emerald-500 bg-white text-slate-800 hover:-translate-y-0.5 hover:shadow-lg',
  women: 'border-pink-500 bg-pink-50 text-pink-800 hover:-translate-y-0.5',
  men: 'border-sky-500 bg-sky-50 text-sky-800 hover:-translate-y-0.5',
  selected: 'border-emerald-700 bg-emerald-500 text-white shadow-lg',
  hold: 'border-amber-400 bg-amber-100 text-amber-700 cursor-not-allowed',
  booked: 'border-slate-400 bg-slate-300 text-slate-500 cursor-not-allowed',
};

const stateOf = (s, on) => {
  if (on) return 'selected';
  if (s.status === 'BOOKED') return 'booked';
  if (s.status === 'LOCKED') return 'hold';
  if (s.allowedGenders?.length === 1) return s.allowedGenders[0] === 'FEMALE' ? 'women' : 'men';
  return 'free';
};

// Top view of a seat (backrest and armrests) or a berth (pillow).
function Seat({ seat, on, onToggle }) {
  const state = stateOf(seat, on);
  const sleeper = seat.seatType === 'SLEEPER';
  const free = seat.status === 'AVAILABLE';
  return (
    <button type="button" disabled={!free && !on} aria-pressed={on} onClick={() => onToggle(seat.seatNumber)}
      aria-label={`Seat ${seat.seatNumber}, ${state}, ₹${seat.price}`}
      className={`relative flex w-12 shrink-0 flex-col items-center justify-center border-2 transition ${sleeper ? 'h-24 rounded-xl' : 'h-12 rounded-t-md rounded-b-xl'} ${look[state]}`}>
      {sleeper
        ? <span className="absolute inset-x-1.5 top-1.5 h-4 rounded-md border border-current opacity-50" />
        : (
          <>
            <span className="absolute inset-y-2 left-0.5 w-1 rounded-full bg-current opacity-30" />
            <span className="absolute inset-y-2 right-0.5 w-1 rounded-full bg-current opacity-30" />
            <span className="absolute inset-x-2 bottom-0.5 h-1.5 rounded-full bg-current opacity-40" />
          </>
        )}
      <span className={`text-xs font-bold ${sleeper ? 'mt-4' : ''}`}>{seat.seatNumber}</span>
      <span className="text-[10px] leading-tight">{state === 'booked' ? 'Sold' : `₹${Math.round(seat.price)}`}</span>
    </button>
  );
}

const Wheel = () => (
  <svg viewBox="0 0 24 24" className="h-9 w-9 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2" aria-label="Driver">
    <circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2.5" /><path d="M3.5 10.5 9.7 11.5M20.5 10.5l-6.2 1M12 14.5V21" />
  </svg>
);

export default function SeatPicker({ seats, selected, onToggle }) {
  const decks = [...new Set(seats.map((s) => s.deck))];

  return (
    <div className="space-y-3">
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
        {[['free', 'Available'], ['selected', 'Selected'], ['women', 'Women only'], ['men', 'Men only'], ['hold', 'On hold'], ['booked', 'Sold']].map(([key, label]) => (
          <li key={key} className="flex items-center gap-1.5"><span className={`h-3.5 w-3.5 rounded border-2 ${look[key].split(' ').slice(0, 2).join(' ')}`} />{label}</li>
        ))}
      </ul>

      <div className="flex flex-wrap items-start justify-center gap-4">
        {decks.map((deck) => {
          const list = seats.filter((s) => s.deck === deck);
          const rows = [...new Set(list.map((s) => s.row))].sort((a, b) => a - b);
          const widest = Math.max(...rows.map((r) => list.filter((s) => s.row === r).length));
          const aisle = widest > 3 ? 1 : 0;
          return (
            <div key={deck} className="max-w-full overflow-x-auto">
              <p className="mb-1 text-center text-sm font-semibold">{deck === 'UPPER' ? 'Upper deck' : 'Lower deck'}</p>
              <div className="w-max rounded-t-[3rem] rounded-b-2xl border-4 border-slate-500 bg-slate-100 px-3 pb-4 pt-2 shadow-2xl">
                <div className="mx-auto h-3 w-3/4 rounded-t-full bg-sky-300" aria-hidden="true" />
                <div className="mb-3 flex h-12 items-center justify-between border-b-2 border-dashed border-slate-300">
                  {deck === 'UPPER'
                    ? <span className="mx-auto text-xs text-slate-500">Front</span>
                    : <><span className="rounded border border-slate-400 px-2 py-0.5 text-xs text-slate-500">Door</span><Wheel /></>}
                </div>
                <div className="space-y-2">
                  {rows.map((row) => (
                    <div key={row} className="flex gap-1.5">
                      {list.filter((s) => s.row === row).map((s, i) => (
                        <div key={s.seatNumber} className={i === aisle ? 'mr-7' : ''}>
                          <Seat seat={s} on={selected.includes(s.seatNumber)} onToggle={onToggle} />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}