import '../../styles/tavla.css';
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { useAsync, useBackend, type Board, type BoardLayout, type BoardWidget, type WidgetType } from '../../backend';
import { Overlay } from '../../components/GameShell';
import { IconBack, IconClose, IconExpand, IconFolder, IconPencil, IconPlus, IconShrink, IconTrash } from '../../components/Icons';
import { Link, useRouter } from '../../lib/router';
import { readJSON, writeJSON } from '../../lib/storage';
import { clampRect, cleanForSave, MAX_WIDGETS, newWidget } from '../../tavla/layout';
import { Symbol, SYMBOLS, type SymbolId } from '../../tavla/symbols';
import { errorText } from '../skola/ui';
import { WIDGET_ORDER, WIDGETS } from './registry';
import type { BoardCtx } from './types';
import { SymbolPicker } from './widgets/Bild';

/**
 * Tavelläget: en lektionsskärm för projektor och smartboard. Startar med en tom
 * tavla. Läraren lägger till widgetar från menyn och kan flytta dem och ändra
 * storlek. Tavlan sparas lokalt på enheten hela tiden, och i Firestore under
 * "Mina tavlor" om läraren vill.
 */
const CURRENT_KEY = 'tavla-aktuell';

interface Current extends BoardLayout {
  /** Id i Mina tavlor, om tavlan är sparad. */
  id?: string;
  /** Det som senast sparades, för att visa om det finns ändringar. */
  saved?: string;
}

const EMPTY: Current = { name: '', widgets: [] };
const fingerprint = (b: BoardLayout) => JSON.stringify(cleanForSave(b));

/* ================= Helskärm ================= */
type FsDoc = Document & { webkitFullscreenElement?: Element; webkitFullscreenEnabled?: boolean; webkitExitFullscreen?: () => void };
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => void };

function useFullscreen() {
  const d = document as FsDoc;
  const supported = !!(d.fullscreenEnabled || d.webkitFullscreenEnabled);
  const [on, setOn] = useState(() => !!(d.fullscreenElement || d.webkitFullscreenElement));
  useEffect(() => {
    const upd = () => setOn(!!(d.fullscreenElement || d.webkitFullscreenElement));
    document.addEventListener('fullscreenchange', upd);
    document.addEventListener('webkitfullscreenchange', upd);
    return () => {
      document.removeEventListener('fullscreenchange', upd);
      document.removeEventListener('webkitfullscreenchange', upd);
    };
  }, [d]);
  const toggle = () => {
    const el = document.documentElement as FsEl;
    if (d.fullscreenElement || d.webkitFullscreenElement) {
      if (d.exitFullscreen) void d.exitFullscreen().catch(() => {});
      else d.webkitExitFullscreen?.();
    } else if (el.requestFullscreen) void el.requestFullscreen().catch(() => {});
    else el.webkitRequestFullscreen?.();
  };
  return { supported, on, toggle };
}

/* ================= Sidan ================= */
export default function Tavla({ classId: presetClass }: { classId?: string }) {
  const { navigate } = useRouter();
  const { backend, session } = useBackend();
  const teacher = session?.role === 'teacher';
  const classes = useAsync(backend && teacher ? () => backend.listClasses() : null, [backend, session?.uid]);

  const [board, setBoard] = useState<Current>(() => {
    const b: Current = { ...EMPTY, ...readJSON<Current>(CURRENT_KEY, EMPTY) };
    // /tavla/klass/:id öppnar tavlan med klassen vald.
    if (presetClass) {
      b.classId = presetClass;
      writeJSON(CURRENT_KEY, b);
    }
    return b;
  });
  useEffect(() => writeJSON(CURRENT_KEY, board), [board]);
  useEffect(() => {
    if (presetClass) navigate('/tavla', { replace: true });
  }, [presetClass, navigate]);

  const [absent, setAbsent] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [boardsOpen, setBoardsOpen] = useState(false);
  const fs = useFullscreen();
  const area = useRef<HTMLDivElement>(null);

  const updateWidget = useCallback((id: string, fn: (w: BoardWidget) => BoardWidget) => setBoard((b) => ({ ...b, widgets: b.widgets.map((w) => (w.id === id ? fn(w) : w)) })), []);
  const setSettings = useCallback((id: string, patch: Record<string, unknown>) => updateWidget(id, (w) => ({ ...w, settings: { ...w.settings, ...patch } })), [updateWidget]);
  // Funktionerna till varje widget hålls stabila, så att widgetarnas effekter inte körs om i onödan.
  const setters = useRef(new Map<string, (p: Record<string, unknown>) => void>());
  const setterFor = (id: string) => {
    let f = setters.current.get(id);
    if (!f) setters.current.set(id, (f = (p) => setSettings(id, p)));
    return f;
  };

  const add = (type: WidgetType, settings: Record<string, unknown> = {}) => {
    const w = newWidget(type, board.widgets, settings);
    setBoard((b) => ({ ...b, widgets: [...b.widgets, w] }));
    if (type === 'text') setEditingId(w.id);
    setMenu(false);
  };
  const remove = (id: string) => {
    setBoard((b) => ({ ...b, widgets: b.widgets.filter((w) => w.id !== id) }));
    setters.current.delete(id);
  };
  // Den som senast rördes hamnar överst. Ordningen i listan ändras inte, så att fokus och pågående tryck inte störs.
  const [zs, setZs] = useState<Record<string, number>>({});
  const top = useRef(0);
  const front = (id: string) => setZs((z) => (z[id] === top.current && top.current > 0 ? z : { ...z, [id]: ++top.current }));

  const ctx: BoardCtx = useMemo(
    () => ({
      backend,
      teacher,
      classes: classes.data,
      classId: board.classId,
      setClassId: (id) => {
        setAbsent(new Set());
        setBoard((b) => ({ ...b, classId: id }));
      },
      absent,
      toggleAbsent: (sid) =>
        setAbsent((a) => {
          const n = new Set(a);
          if (n.has(sid)) n.delete(sid);
          else n.add(sid);
          return n;
        }),
    }),
    [backend, teacher, classes.data, board.classId, absent]
  );

  const dirty = board.id ? board.saved !== fingerprint(board) : false;
  const full = board.widgets.length >= MAX_WIDGETS;

  return (
    <div className={`tv${fs.on ? ' is-fullscreen' : ''}`}>
      <header className="tv-bar">
        <button className="tv-bar-btn" onClick={() => navigate(teacher ? '/larare' : '/lar')} aria-label="Lämna tavelläget">
          <IconBack />
        </button>
        <span className="tv-bar-title">
          {board.name || 'Tavelläge'}
          {dirty && <small> · ändrad</small>}
        </span>
        <button className="tv-bar-btn tv-add" onClick={() => setMenu(true)} disabled={full} title={full ? `Högst ${MAX_WIDGETS} saker på en tavla` : undefined}>
          <IconPlus /> Lägg till
        </button>
        <button className="tv-bar-btn" onClick={() => setBoardsOpen(true)}>
          <IconFolder /> <span className="tv-hide-narrow">Mina tavlor</span>
        </button>
        {fs.supported && (
          <button className="tv-bar-btn" onClick={fs.toggle} aria-pressed={fs.on}>
            {fs.on ? <IconShrink /> : <IconExpand />} <span className="tv-hide-narrow">{fs.on ? 'Avsluta helskärm' : 'Helskärm'}</span>
          </button>
        )}
      </header>

      <div className="tv-area" ref={area}>
        {board.widgets.length === 0 && (
          <div className="tv-empty">
            <p>Tavlan är tom.</p>
            <button className="tv-btn tv-primary tv-big" onClick={() => setMenu(true)}>
              <IconPlus /> Lägg till något
            </button>
          </div>
        )}
        {board.widgets.map((w, i) => {
          const def = WIDGETS[w.type];
          if (!def) return null;
          const editing = editingId === w.id;
          return (
            <Frame
              key={w.id}
              w={w}
              z={board.widgets.length + (zs[w.id] ?? i - board.widgets.length) + 1}
              area={area}
              label={w.type === 'bild' ? String(w.settings.caption ?? SYMBOLS[(w.settings.sym as SymbolId) ?? 'stjarna']?.label ?? def.label) : def.label}
              editable={def.editable}
              editing={editing}
              onEdit={() => setEditingId(editing ? null : w.id)}
              onMove={(r) => updateWidget(w.id, (x) => ({ ...x, ...r }))}
              onFront={() => front(w.id)}
              onRemove={() => remove(w.id)}
            >
              <def.Component w={w} set={setterFor(w.id)} ctx={ctx} editing={editing} setEditing={(on) => setEditingId(on ? w.id : null)} />
            </Frame>
          );
        })}
      </div>

      {menu && <AddMenu onAdd={add} onClose={() => setMenu(false)} />}
      {boardsOpen && (
        <BoardsDialog
          board={board}
          teacher={teacher}
          dirty={dirty}
          onClose={() => setBoardsOpen(false)}
          onOpen={(b) => {
            setters.current.clear();
            setEditingId(null);
            setAbsent(new Set());
            setBoard({ ...b, saved: fingerprint(b) });
            setBoardsOpen(false);
          }}
          onSaved={(b) => setBoard((cur) => ({ ...cur, id: b.id, name: b.name, saved: fingerprint(b) }))}
          onNew={() => {
            setters.current.clear();
            setEditingId(null);
            setBoard({ ...EMPTY, classId: board.classId });
            setBoardsOpen(false);
          }}
        />
      )}
    </div>
  );
}

/* ================= En widget på tavlan ================= */
type Rect = Pick<BoardWidget, 'x' | 'y' | 'w' | 'h'>;

function Frame({
  w,
  z,
  area,
  label,
  editable,
  editing,
  onEdit,
  onMove,
  onFront,
  onRemove,
  children,
}: {
  w: BoardWidget;
  z: number;
  area: React.RefObject<HTMLDivElement>;
  label: string;
  editable?: boolean;
  editing: boolean;
  onEdit: () => void;
  onMove: (r: Rect) => void;
  onFront: () => void;
  onRemove: () => void;
  children: ReactNode;
}) {
  const [live, setLive] = useState<Rect | null>(null);
  const [dragging, setDragging] = useState(false);
  const r = live ?? w;

  // Flytta (rubriken) och ändra storlek (hörnet). Pointer events fungerar för både touch och mus.
  const start = (e: ReactPointerEvent<HTMLElement>, kind: 'move' | 'size') => {
    if ((e.target as HTMLElement).closest('button') && kind === 'move') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const el = area.current;
    if (!el) return;
    e.preventDefault();
    onFront();
    const box = el.getBoundingClientRect();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    const sx = e.clientX;
    const sy = e.clientY;
    const r0: Rect = { x: w.x, y: w.y, w: w.w, h: w.h };
    let last = r0;
    setDragging(true);
    const move = (ev: PointerEvent) => {
      const dx = ((ev.clientX - sx) / box.width) * 100;
      const dy = ((ev.clientY - sy) / box.height) * 100;
      last =
        kind === 'move'
          ? clampRect({ ...r0, x: r0.x + dx, y: r0.y + dy })
          : clampRect({ ...r0, w: Math.min(100 - r0.x, r0.w + dx), h: Math.min(100 - r0.y, r0.h + dy) });
      setLive(last);
    };
    const end = () => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', end);
      target.removeEventListener('pointercancel', end);
      setDragging(false);
      setLive(null);
      if (last !== r0) onMove(last);
    };
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', end);
    target.addEventListener('pointercancel', end);
  };

  // Tangentbord: piltangenter flyttar, med Skift ändras storleken.
  const onKey = (e: ReactKeyboardEvent) => {
    const d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
    if (!d) return;
    e.preventDefault();
    onMove(e.shiftKey ? clampRect({ ...w, w: Math.min(100 - w.x, w.w + d[0]), h: Math.min(100 - w.y, w.h + d[1]) }) : clampRect({ ...w, x: w.x + d[0], y: w.y + d[1] }));
  };

  return (
    <section
      className={`tv-widget tv-type-${w.type}${dragging ? ' is-dragging' : ''}${editing ? ' is-editing' : ''}`}
      style={{ left: `${r.x}%`, top: `${r.y}%`, width: `${r.w}%`, height: `${r.h}%`, zIndex: dragging ? 999 : z }}
      aria-label={label}
      onPointerDown={() => onFront()}
      data-widget={w.type}
    >
      <header className="tv-head" onPointerDown={(e) => start(e, 'move')} onKeyDown={onKey} tabIndex={0} aria-label={`Flytta ${label}. Piltangenter flyttar, Skift och piltangenter ändrar storlek.`}>
        <span className="tv-grip" aria-hidden="true" />
        <span className="tv-head-title">{label}</span>
        {editable && (
          <button className="tv-head-btn" onClick={onEdit} aria-pressed={editing} aria-label={editing ? `Sluta ändra ${label}` : `Ändra ${label}`}>
            <IconPencil />
          </button>
        )}
        <button className="tv-head-btn" onClick={onRemove} aria-label={`Ta bort ${label}`}>
          <IconClose />
        </button>
      </header>
      <div className="tv-body">{children}</div>
      <span className="tv-resize" onPointerDown={(e) => start(e, 'size')} aria-hidden="true" />
    </section>
  );
}

/* ================= Menyn: lägg till ================= */
function AddMenu({ onAdd, onClose }: { onAdd: (t: WidgetType, settings?: Record<string, unknown>) => void; onClose: () => void }) {
  return (
    <Overlay label="Lägg till på tavlan" onClose={onClose}>
      <div className="tv-menu">
        <header className="tv-menu-head">
          <h2>Lägg till</h2>
          <button className="tv-bar-btn" onClick={onClose} aria-label="Stäng" autoFocus>
            <IconClose />
          </button>
        </header>
        <div className="tv-menu-grid">
          {WIDGET_ORDER.filter((t) => t !== 'bild').map((t) => (
            <button key={t} className="tv-tile" onClick={() => onAdd(t)}>
              <Symbol id={WIDGETS[t].icon} />
              <b>{WIDGETS[t].label}</b>
              <small>{WIDGETS[t].hint}</small>
            </button>
          ))}
        </div>
        <h2 className="tv-menu-sub">Bilder och symboler</h2>
        <SymbolPicker onPick={(sym) => onAdd('bild', { sym, caption: SYMBOLS[sym].label })} />
      </div>
    </Overlay>
  );
}

/* ================= Mina tavlor ================= */
function BoardsDialog({
  board,
  teacher,
  dirty,
  onClose,
  onOpen,
  onSaved,
  onNew,
}: {
  board: Current;
  teacher: boolean;
  dirty: boolean;
  onClose: () => void;
  onOpen: (b: Board) => void;
  onSaved: (b: Board) => void;
  onNew: () => void;
}) {
  const { backend } = useBackend();
  const list = useAsync(backend && teacher ? () => backend.listBoards() : null, [backend, teacher]);
  const [name, setName] = useState(board.name);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const save = async (asNew: boolean) => {
    if (!backend || !name.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const b = await backend.saveBoard({ ...cleanForSave({ ...board, name }), id: asNew ? undefined : board.id });
      onSaved(b);
      setDone(`”${b.name}” är sparad.`);
      list.reload();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  const del = async (b: Board) => {
    if (!backend || !window.confirm(`Ta bort tavlan ”${b.name}”?`)) return;
    try {
      await backend.deleteBoard(b.id);
      list.reload();
    } catch (e) {
      setError(errorText(e));
    }
  };

  return (
    <Overlay label="Mina tavlor" onClose={onClose}>
      <div className="tv-menu tv-boards">
        <header className="tv-menu-head">
          <h2>Mina tavlor</h2>
          <button className="tv-bar-btn" onClick={onClose} aria-label="Stäng" autoFocus>
            <IconClose />
          </button>
        </header>
        {!teacher ? (
          <div className="tv-msg">
            <p>Tavlan sparas redan här på enheten. Logga in som lärare för att spara den under Mina tavlor och öppna den på en annan skärm.</p>
            <Link to="/larare" className="tv-btn tv-primary">
              Logga in som lärare
            </Link>
          </div>
        ) : (
          <>
            <form
              className="tv-save"
              onSubmit={(e) => {
                e.preventDefault();
                void save(false);
              }}
            >
              <label className="tv-label" htmlFor="tv-name">
                Namn på tavlan
              </label>
              <div className="tv-row">
                <input id="tv-name" className="tv-input" value={name} maxLength={40} placeholder="t.ex. Morgonsamling" onChange={(e) => setName(e.target.value)} />
                <button className="tv-btn tv-primary" disabled={busy || !name.trim() || board.widgets.length === 0}>
                  {board.id ? 'Spara ändringar' : 'Spara'}
                </button>
                {board.id && (
                  <button type="button" className="tv-btn" disabled={busy || !name.trim()} onClick={() => void save(true)}>
                    Spara som ny
                  </button>
                )}
              </div>
              {board.widgets.length === 0 && <p className="tv-small">Lägg till något på tavlan först.</p>}
              {dirty && <p className="tv-small">Tavlan har ändrats sedan den sparades.</p>}
              {error && <p className="form-error">{error}</p>}
              {done && (
                <p className="tv-ok" role="status">
                  {done}
                </p>
              )}
            </form>
            <h3 className="tv-menu-sub">Öppna en sparad tavla</h3>
            {list.error && <p className="form-error">{list.error}</p>}
            {list.loading ? (
              <p className="tv-small">Hämtar …</p>
            ) : list.data?.length ? (
              <ul className="tv-board-list">
                {list.data.map((b) => (
                  <li key={b.id} className={b.id === board.id ? 'is-current' : ''}>
                    <button className="tv-board-open" onClick={() => onOpen(b)}>
                      <b>{b.name}</b>
                      <small>
                        {b.widgets.length} {b.widgets.length === 1 ? 'sak' : 'saker'}
                      </small>
                    </button>
                    <button className="tv-icon-btn" onClick={() => void del(b)} aria-label={`Ta bort ${b.name}`}>
                      <IconTrash />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="tv-small">Inga sparade tavlor än.</p>
            )}
          </>
        )}
        <button className="tv-btn" onClick={onNew}>
          Börja på en ny tom tavla
        </button>
      </div>
    </Overlay>
  );
}
