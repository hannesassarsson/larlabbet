import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useAsync, type Student } from '../../../backend';
import { IconRestart } from '../../../components/Icons';
import { Link } from '../../../lib/router';
import { makeGroups, pickNext } from '../../../tavla/layout';
import { Picture } from '../../../components/pictures';
import { opt, type BoardCtx, type WidgetProps } from '../types';

/**
 * Namnslumparen och gruppskaparen. Eleverna hämtas bara från lärarens egen
 * klass (Firestore-reglerna stoppar allt annat) och visas med det alias som
 * läraren har gett dem. Vilka som valts och hur grupperna blev finns bara i
 * minnet – det sparas aldrig.
 */
function useStudents(ctx: BoardCtx) {
  const { backend, teacher, classId } = ctx;
  const res = useAsync(backend && teacher && classId ? () => backend.listStudents(classId) : null, [backend, teacher, classId]);
  const all = useMemo(() => [...(res.data ?? [])].sort((a, b) => a.alias.localeCompare(b.alias, 'sv')), [res.data]);
  const present = all.filter((s) => !ctx.absent.has(s.id));
  return { ...res, all, present };
}

/** Visar klassval eller inloggning tills det finns elever att arbeta med. */
function ClassGate({ ctx, children }: { ctx: BoardCtx; children: (s: ReturnType<typeof useStudents>) => ReactNode }) {
  const st = useStudents(ctx);
  const cls = ctx.classes?.find((c) => c.id === ctx.classId);
  if (!ctx.teacher) {
    return (
      <div className="tv-center tv-msg">
        <p>Logga in som lärare för att hämta klassens elever.</p>
        <Link to="/larare" className="tv-btn tv-primary">
          Logga in
        </Link>
      </div>
    );
  }
  if (!ctx.classes) return <div className="tv-center tv-msg">Hämtar klasser …</div>;
  if (!cls) {
    if (ctx.classes.length === 0) {
      return (
        <div className="tv-center tv-msg">
          <p>Du har inga klasser än.</p>
          <Link to="/larare" className="tv-btn tv-primary">
            Skapa en klass
          </Link>
        </div>
      );
    }
    return (
      <div className="tv-center tv-classpick">
        <p className="tv-label">Välj klass</p>
        <div className="tv-wrap">
          {ctx.classes.map((c) => (
            <button key={c.id} className="tv-chip big" onClick={() => ctx.setClassId(c.id)}>
              {c.name}
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (st.error) return <div className="tv-center tv-msg">{st.error}</div>;
  if (st.loading && !st.data) return <div className="tv-center tv-msg">Hämtar elever …</div>;
  if (st.all.length === 0) {
    return (
      <div className="tv-center tv-msg">
        <p>{cls.name} har inga elever än.</p>
        <Link to={`/larare/klass/${cls.id}/elever`} className="tv-btn tv-primary">
          Lägg till elever
        </Link>
      </div>
    );
  }
  return <>{children(st)}</>;
}

/** Vilka som är här idag. Tryck på en elev för att markera frånvaro. */
function Attendance({ ctx, all, onClose }: { ctx: BoardCtx; all: Student[]; onClose: () => void }) {
  return (
    <div className="tv-attendance">
      <p className="tv-label">Tryck på den som inte är här idag</p>
      <div className="tv-wrap">
        {all.map((s) => (
          <button key={s.id} className={`tv-chip${ctx.absent.has(s.id) ? ' is-off' : ''}`} aria-pressed={!ctx.absent.has(s.id)} onClick={() => ctx.toggleAbsent(s.id)}>
            {s.alias}
          </button>
        ))}
      </div>
      <button className="tv-btn tv-primary" onClick={onClose}>
        Klar
      </button>
    </div>
  );
}

function Foot({ ctx, count, total, children }: { ctx: BoardCtx; count: number; total: number; children?: ReactNode }) {
  const cls = ctx.classes?.find((c) => c.id === ctx.classId);
  return (
    <div className="tv-foot">
      <button className="tv-link" onClick={() => ctx.setClassId(undefined)} title="Byt klass">
        {cls?.name}
      </button>
      <span>
        {count} av {total} här
      </span>
      {children}
    </div>
  );
}

/* ================= Namnslumpare ================= */
export function Slump({ w, set, ctx }: WidgetProps) {
  return <ClassGate ctx={ctx}>{(st) => <SlumpInner w={w} set={set} ctx={ctx} st={st} />}</ClassGate>;
}

function SlumpInner({ w, set, ctx, st }: Pick<WidgetProps, 'w' | 'set' | 'ctx'> & { st: ReturnType<typeof useStudents> }) {
  const removePicked = opt(w, 'removePicked', true);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [shown, setShown] = useState<Student | null>(null);
  const [rolling, setRolling] = useState(false);
  const [attendance, setAttendance] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const pool = st.present;
  const left = removePicked ? pool.filter((s) => !picked.has(s.id)) : pool;

  const roll = () => {
    if (rolling || pool.length === 0) return;
    const winner = removePicked ? pickNext(pool, picked) : pool[Math.floor(Math.random() * pool.length)];
    if (!winner) return;
    if (removePicked && left.length === 0) setPicked(new Set());
    setRolling(true);
    // Några snabba namn innan det stannar, som en lyckohjulseffekt.
    const steps = Math.min(14, Math.max(4, pool.length));
    for (let i = 0; i < steps; i++) {
      timers.current.push(
        window.setTimeout(() => setShown(pool[Math.floor(Math.random() * pool.length)]), 40 + i * i * 6)
      );
    }
    timers.current.push(
      window.setTimeout(() => {
        setShown(winner);
        setRolling(false);
        if (removePicked) setPicked((p) => new Set(p.size >= pool.length ? [winner.id] : [...p, winner.id]));
      }, 80 + steps * steps * 6)
    );
  };

  if (attendance) return <Attendance ctx={ctx} all={st.all} onClose={() => setAttendance(false)} />;

  return (
    <div className="tv-slump">
      <div className={`tv-slump-name${rolling ? ' is-rolling' : ''}`} aria-live="polite">
        {shown ? (
          <>
            <span className="avatar tv-avatar">
              <Picture id={shown.avatar} />
            </span>
            <span>{shown.alias}</span>
          </>
        ) : (
          <span className="tv-muted">Vem blir det?</span>
        )}
      </div>
      <button className="tv-btn tv-primary tv-big" onClick={roll} disabled={rolling || pool.length === 0}>
        Slumpa fram
      </button>
      <Foot ctx={ctx} count={pool.length} total={st.all.length}>
        <button className="tv-link" onClick={() => setAttendance(true)}>
          Frånvaro
        </button>
      </Foot>
      <div className="tv-foot">
        <label className="tv-check">
          <input type="checkbox" checked={removePicked} onChange={(e) => set({ removePicked: e.target.checked })} />
          Ta bort valda
        </label>
        {removePicked && (
          <>
            <span>
              {picked.size} valda, {left.length} kvar
            </span>
            <button className="tv-link" onClick={() => (setPicked(new Set()), setShown(null))}>
              <IconRestart width={18} height={18} /> Börja om
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ================= Gruppskapare ================= */
export function Grupper({ w, set, ctx }: WidgetProps) {
  return <ClassGate ctx={ctx}>{(st) => <GrupperInner w={w} set={set} ctx={ctx} st={st} />}</ClassGate>;
}

const GROUP_COLORS = ['#E5484D', '#3B82C4', '#2E9E5B', '#F08A3C', '#7C5CC4', '#0F7C80', '#F25F8C', '#B08A2E', '#586173', '#1D2B4F'];

function GrupperInner({ w, set, ctx, st }: Pick<WidgetProps, 'w' | 'set' | 'ctx'> & { st: ReturnType<typeof useStudents> }) {
  const mode = opt<'antal' | 'storlek'>(w, 'mode', 'antal');
  const n = opt(w, 'n', 4);
  const [groups, setGroups] = useState<Student[][] | null>(null);
  const [attendance, setAttendance] = useState(false);

  if (attendance) return <Attendance ctx={ctx} all={st.all} onClose={() => (setAttendance(false), setGroups(null))} />;

  const controls = (
    <div className="tv-group-controls">
      <div className="tv-seg" role="radiogroup" aria-label="Hur grupperna skapas">
        <button role="radio" aria-checked={mode === 'antal'} onClick={() => (set({ mode: 'antal' }), setGroups(null))}>
          Antal grupper
        </button>
        <button role="radio" aria-checked={mode === 'storlek'} onClick={() => (set({ mode: 'storlek' }), setGroups(null))}>
          Elever per grupp
        </button>
      </div>
      <div className="tv-stepper small">
        <button className="tv-round" aria-label="Färre" onClick={() => (set({ n: Math.max(2, n - 1) }), setGroups(null))}>
          −
        </button>
        <output className="tv-step-value" aria-live="polite">
          {n}
        </output>
        <button className="tv-round" aria-label="Fler" onClick={() => (set({ n: Math.min(10, n + 1) }), setGroups(null))}>
          +
        </button>
      </div>
      <button className="tv-btn tv-primary" onClick={() => setGroups(makeGroups(st.present, mode, n))} disabled={st.present.length === 0}>
        {groups ? 'Blanda om' : 'Skapa grupper'}
      </button>
    </div>
  );

  return (
    <div className="tv-groups">
      {controls}
      {groups ? (
        <ol className="tv-group-grid" style={{ ['--groups' as string]: groups.length }}>
          {groups.map((g, i) => (
            <li key={i} style={{ ['--gc' as string]: GROUP_COLORS[i % GROUP_COLORS.length] }}>
              <b>Grupp {i + 1}</b>
              <ul>
                {g.map((s) => (
                  <li key={s.id}>{s.alias}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      ) : (
        <p className="tv-center tv-muted">
          {st.present.length} elever {mode === 'antal' ? `i ${n} grupper` : `i grupper om ${n}`}
        </p>
      )}
      <Foot ctx={ctx} count={st.present.length} total={st.all.length}>
        <button className="tv-link" onClick={() => setAttendance(true)}>
          Frånvaro
        </button>
      </Foot>
    </div>
  );
}
