import { CATEGORIES, isSymbolId, PICKABLE, Symbol, SYMBOLS, type SymbolId } from '../../../tavla/symbols';
import { opt, type WidgetProps } from '../types';

/** Väljare för alla bilder, sorterade efter kategori. */
export function SymbolPicker({ value, onPick }: { value?: string; onPick: (id: SymbolId) => void }) {
  return (
    <div className="tv-picker">
      {CATEGORIES.filter((c) => c.id !== 'verktyg').map((c) => (
        <section key={c.id} aria-label={c.label}>
          <h3>{c.label}</h3>
          <div className="tv-picker-grid">
            {PICKABLE.filter((id) => SYMBOLS[id].cat === c.id).map((id) => (
              <button key={id} className={`tv-pick${value === id ? ' is-on' : ''}`} onClick={() => onPick(id)} aria-pressed={value === id}>
                <Symbol id={id} />
                <span>{SYMBOLS[id].label}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/** En stor bild med text under, t.ex. "Tyst arbete" eller "Rast". */
export default function Bild({ w, set, editing, setEditing }: WidgetProps) {
  const sym = opt<string>(w, 'sym', 'stjarna');
  const id: SymbolId = isSymbolId(sym) ? sym : 'stjarna';
  const caption = opt<string>(w, 'caption', SYMBOLS[id].label);
  const showCaption = opt(w, 'showCaption', true);

  if (editing) {
    return (
      <div className="tv-edit tv-bild-edit">
        <div className="tv-row">
          <input className="tv-input" aria-label="Text under bilden" value={caption} maxLength={40} onChange={(e) => set({ caption: e.target.value })} />
          <label className="tv-check">
            <input type="checkbox" checked={showCaption} onChange={(e) => set({ showCaption: e.target.checked })} />
            Visa text
          </label>
          <button className="tv-btn tv-primary" onClick={() => setEditing(false)}>
            Klar
          </button>
        </div>
        <SymbolPicker value={id} onPick={(p) => set({ sym: p, caption: SYMBOLS[p].label })} />
      </div>
    );
  }
  return (
    <figure className="tv-bild" onDoubleClick={() => setEditing(true)}>
      <Symbol id={id} title={caption || SYMBOLS[id].label} />
      {showCaption && caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
