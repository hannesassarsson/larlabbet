import { useEffect, useRef, useState } from 'react';
import { IconPause, IconPlay, IconRestart, IconSoundOff, IconSoundOn } from '../../../components/Icons';
import { alarm } from '../../../lib/sound';
import { formatTime } from '../../../tavla/layout';
import { opt, type WidgetProps } from '../types';

const QUICK = [1, 3, 5, 10, 15];

/** Håller skärmen vaken medan timern går (där webbläsaren tillåter det). */
function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || !('wakeLock' in navigator)) return;
    let lock: { release: () => Promise<void> } | null = null;
    let alive = true;
    const get = () =>
      (navigator as unknown as { wakeLock: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }).wakeLock
        .request('screen')
        .then((l) => (alive ? (lock = l) : void l.release()))
        .catch(() => {});
    void get();
    const onVis = () => document.visibilityState === 'visible' && void get();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onVis);
      void lock?.release().catch(() => {});
    };
  }, [on]);
}

/**
 * Nedräkning. Sluttiden sparas (_endAt), så att timern fortsätter rätt även
 * om sidan laddas om. Inställningar med "_" sparas inte i Mina tavlor.
 */
export default function Timer({ w, set }: WidgetProps) {
  const total = opt(w, 'total', 5 * 60_000);
  const endAt = opt<number | null>(w, '_endAt', null);
  const pausedLeft = opt<number | null>(w, '_left', null);
  const done = opt(w, '_done', false);
  const sound = opt(w, 'sound', true);
  const [now, setNow] = useState(Date.now());
  const [custom, setCustom] = useState(false);
  const [mins, setMins] = useState(Math.max(1, Math.round(total / 60_000)));

  const running = endAt !== null;
  const left = running ? Math.max(0, endAt - now) : (pausedLeft ?? total);
  useWakeLock(running);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, [running]);

  // Tiden är slut: signal en gång.
  const fired = useRef(false);
  useEffect(() => {
    if (running && left <= 0 && !fired.current) {
      fired.current = true;
      if (sound) alarm();
      set({ _endAt: null, _left: 0, _done: true });
    }
    if (left > 0) fired.current = false;
  }, [running, left, sound, set]);

  const start = (ms: number) => {
    setNow(Date.now());
    set({ total: ms, _endAt: Date.now() + ms, _left: null, _done: false });
    setCustom(false);
  };
  const pause = () => set({ _endAt: null, _left: left });
  const resume = () => {
    setNow(Date.now());
    set({ _endAt: Date.now() + (pausedLeft ?? total), _left: null, _done: false });
  };
  const reset = () => set({ _endAt: null, _left: null, _done: false });

  const frac = total > 0 ? left / total : 0;
  const warn = running && left <= 10_000;

  if (custom) {
    return (
      <div className="tv-timer tv-timer-custom">
        <p className="tv-label">Hur många minuter?</p>
        <div className="tv-stepper">
          <button className="tv-round" aria-label="En minut mindre" onClick={() => setMins((m) => Math.max(1, m - 1))}>
            −
          </button>
          <output className="tv-step-value" aria-live="polite">
            {mins} min
          </output>
          <button className="tv-round" aria-label="En minut mer" onClick={() => setMins((m) => Math.min(180, m + 1))}>
            +
          </button>
        </div>
        <div className="tv-row">
          <button className="tv-btn" onClick={() => setCustom(false)}>
            Avbryt
          </button>
          <button className="tv-btn tv-primary" onClick={() => start(mins * 60_000)}>
            <IconPlay /> Starta
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`tv-timer${done ? ' is-done' : ''}${warn ? ' is-warn' : ''}`}>
      <div className="tv-timer-face" role="timer" aria-live={done ? 'assertive' : 'off'}>
        {done ? <span className="tv-timer-done">Tiden är slut!</span> : <span className="tv-digits">{formatTime(left)}</span>}
      </div>
      <div className="tv-timer-bar" aria-hidden="true">
        <span style={{ width: `${done ? 0 : frac * 100}%` }} />
      </div>
      <div className="tv-quick" role="group" aria-label="Snabbval">
        {QUICK.map((m) => (
          <button key={m} className="tv-chip" onClick={() => start(m * 60_000)}>
            {m} min
          </button>
        ))}
        <button
          className="tv-chip"
          onClick={() => {
            setMins(Math.max(1, Math.round(total / 60_000)));
            setCustom(true);
          }}
        >
          Egen tid
        </button>
      </div>
      <div className="tv-row tv-timer-controls">
        {running ? (
          <button className="tv-btn tv-primary" onClick={pause}>
            <IconPause /> Pausa
          </button>
        ) : (
          <button className="tv-btn tv-primary" onClick={done ? () => start(total) : resume}>
            <IconPlay /> {pausedLeft !== null && !done ? 'Fortsätt' : 'Starta'}
          </button>
        )}
        <button className="tv-btn" onClick={reset} aria-label="Börja om">
          <IconRestart />
        </button>
        <button className="tv-btn" onClick={() => set({ sound: !sound })} aria-label={sound ? 'Stäng av ljudsignalen' : 'Slå på ljudsignalen'} aria-pressed={sound}>
          {sound ? <IconSoundOn /> : <IconSoundOff />}
        </button>
      </div>
    </div>
  );
}
