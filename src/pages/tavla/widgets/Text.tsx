import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { currentRow, DEFAULT_SCHEDULE, type ScheduleRow } from '../../../tavla/layout';
import { isSymbolId, PICKABLE, Symbol, SYMBOLS } from '../../../tavla/symbols';
import { IconTrash } from '../../../components/Icons';
import { opt, type WidgetProps } from '../types';

/** Gör texten så stor som möjligt utan att den hamnar utanför rutan. */
function useFitText(deps: unknown[]) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(32);
  useLayoutEffect(() => {
    const b = box.current;
    const t = inner.current;
    if (!b || !t) return;
    const fit = () => {
      let lo = 10;
      let hi = 400;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        t.style.fontSize = `${mid}px`;
        if (t.scrollHeight <= b.clientHeight && t.scrollWidth <= b.clientWidth) lo = mid;
        else hi = mid;
      }
      t.style.fontSize = `${lo}px`;
      setSize(lo);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(b);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return { box, inner, size };
}

const COLORS = [
  { id: 'ink', label: 'Svart', value: '#1D2433' },
  { id: 'blue', label: 'Blå', value: '#1D4E9E' },
  { id: 'red', label: 'Röd', value: '#B3382C' },
  { id: 'green', label: 'Grön', value: '#1F7A46' },
];

/* ================= Textruta ================= */
export function Text({ w, set, editing, setEditing }: WidgetProps) {
  const text = opt(w, 'text', '');
  const color = opt(w, 'color', 'ink');
  const { box, inner } = useFitText([text, editing]);
  if (editing || !text.trim()) {
    return (
      <div className="tv-edit">
        <label className="tv-label" htmlFor={`txt-${w.id}`}>
          Skriv det som ska synas på tavlan
        </label>
        <textarea id={`txt-${w.id}`} className="tv-textarea" value={text} autoFocus placeholder="t.ex. Gör sid 12–13 i matteboken" onChange={(e) => set({ text: e.target.value })} />
        <div className="tv-row">
          {COLORS.map((c) => (
            <button key={c.id} className="tv-swatch" style={{ background: c.value }} aria-label={c.label} aria-pressed={color === c.id} onClick={() => set({ color: c.id })} />
          ))}
          <button className="tv-btn tv-primary" onClick={() => setEditing(false)} disabled={!text.trim()}>
            Klar
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="tv-fit" ref={box} onDoubleClick={() => setEditing(true)}>
      <div className="tv-fit-inner" ref={inner} style={{ color: COLORS.find((c) => c.id === color)?.value }}>
        {text}
      </div>
    </div>
  );
}

/* ================= Dagens schema ================= */
function nowMinutes() {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

export function Schema({ w, set, editing, setEditing }: WidgetProps) {
  const rows = opt<ScheduleRow[]>(w, 'rows', DEFAULT_SCHEDULE);
  const [now, setNow] = useState(nowMinutes);
  useLayoutEffect(() => {
    const t = setInterval(() => setNow(nowMinutes()), 30_000);
    return () => clearInterval(t);
  }, []);
  const current = currentRow(rows, now);
  const setRow = (i: number, patch: Partial<ScheduleRow>) => set({ rows: rows.map((r, k) => (k === i ? { ...r, ...patch } : r)) });

  if (editing) {
    return (
      <div className="tv-edit tv-sched-edit">
        <ol>
          {rows.map((r, i) => (
            <li key={i}>
              <input aria-label="Tid" className="tv-input time" value={r.time} placeholder="08:15" inputMode="numeric" onChange={(e) => setRow(i, { time: e.target.value })} />
              <input aria-label="Lektion" className="tv-input" value={r.label} placeholder="Lektion" onChange={(e) => setRow(i, { label: e.target.value })} />
              <select aria-label="Bild" className="tv-input sym" value={r.sym ?? ''} onChange={(e) => setRow(i, { sym: e.target.value || undefined })}>
                <option value="">Ingen bild</option>
                {PICKABLE.map((id) => (
                  <option key={id} value={id}>
                    {SYMBOLS[id].label}
                  </option>
                ))}
              </select>
              <button className="tv-icon-btn" aria-label={`Ta bort ${r.label || 'raden'}`} onClick={() => set({ rows: rows.filter((_, k) => k !== i) })}>
                <IconTrash />
              </button>
            </li>
          ))}
        </ol>
        <div className="tv-row">
          <button className="tv-btn" onClick={() => set({ rows: [...rows, { time: '', label: '' }] })} disabled={rows.length >= 12}>
            Lägg till rad
          </button>
          <button className="tv-btn tv-primary" onClick={() => setEditing(false)}>
            Klar
          </button>
        </div>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="tv-center">
        <button className="tv-btn tv-primary" onClick={() => setEditing(true)}>
          Skriv dagens schema
        </button>
      </div>
    );
  }

  return (
    <ol className="tv-sched" style={{ '--rows': rows.length } as CSSProperties} onDoubleClick={() => setEditing(true)}>
      {rows.map((r, i) => (
        <li key={i} className={i === current ? 'is-now' : current >= 0 && i < current ? 'is-past' : ''} aria-current={i === current ? 'time' : undefined}>
          <span className="tv-sched-time">{r.time}</span>
          {isSymbolId(r.sym) && (
            <span className="tv-sched-sym">
              <Symbol id={r.sym} />
            </span>
          )}
          <span className="tv-sched-label">{r.label}</span>
        </li>
      ))}
    </ol>
  );
}
