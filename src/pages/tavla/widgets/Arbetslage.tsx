import { Symbol, type SymbolId } from '../../../tavla/symbols';
import { opt, type WidgetProps } from '../types';

/** Arbetsläget som ett trafikljus: det valda lyser, de andra är dämpade. */
export const MODES: { id: SymbolId; label: string; color: string }[] = [
  { id: 'tyst', label: 'Tyst arbete', color: '#E5484D' },
  { id: 'viska', label: 'Viska', color: '#F3C54B' },
  { id: 'samarbeta', label: 'Samarbeta', color: '#2E9E5B' },
  { id: 'fraga', label: 'Fråga läraren', color: '#3B82C4' },
];

export default function Arbetslage({ w, set }: WidgetProps) {
  const active = opt<string | null>(w, 'active', null);
  return (
    <div className={`tv-modes${active ? ' has-active' : ''}`} role="radiogroup" aria-label="Arbetsläge">
      {MODES.map((m) => (
        <button
          key={m.id}
          role="radio"
          aria-checked={active === m.id}
          className={`tv-mode${active === m.id ? ' is-on' : ''}`}
          style={{ ['--mc' as string]: m.color }}
          onClick={() => set({ active: active === m.id ? null : m.id })}
        >
          <span className="tv-mode-lamp">
            <Symbol id={m.id} />
          </span>
          <span className="tv-mode-label">{m.label}</span>
        </button>
      ))}
    </div>
  );
}
