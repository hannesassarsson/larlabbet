import { useEffect, useRef, useState } from 'react';
import { loudness, rmsOf } from '../../../tavla/layout';
import { Symbol } from '../../../tavla/symbols';
import { opt, type WidgetProps } from '../types';

/**
 * Ljudmätare. Mikrofonens ljud analyseras bara här i webbläsaren med Web Audio:
 * vi räknar ut hur starkt det är, inget annat. Ljudet spelas inte in, sparas
 * inte och skickas ingenstans. Mikrofonen stängs när mätaren stoppas eller
 * widgeten tas bort.
 */
type MeterState = 'off' | 'starting' | 'on' | 'denied' | 'unsupported' | 'error';

function useMeter() {
  const [state, setState] = useState<MeterState>('off');
  const [level, setLevel] = useState(0);
  const stopRef = useRef<() => void>(() => {});

  const stop = () => {
    stopRef.current();
    stopRef.current = () => {};
    setLevel(0);
    setState('off');
  };

  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia) return setState('unsupported');
    setState('starting');
    try {
      // Utan brusreducering och automatisk volym: annars "jämnas" klassrummet ut.
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, video: false });
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ac = new AC();
      const src = ac.createMediaStreamSource(stream);
      const an = ac.createAnalyser();
      an.fftSize = 2048;
      src.connect(an); // kopplas inte till högtalarna
      const buf = new Float32Array(an.fftSize);
      let smooth = 0;
      let raf = 0;
      let last = 0;
      const tick = (t: number) => {
        an.getFloatTimeDomainData(buf);
        const now = loudness(rmsOf(buf));
        // Stiger snabbt, sjunker långsamt – lättare att läsa.
        smooth = now > smooth ? smooth * 0.6 + now * 0.4 : smooth * 0.92 + now * 0.08;
        if (t - last > 90) {
          last = t;
          setLevel(Math.round(smooth));
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      stopRef.current = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((tr) => tr.stop());
        void ac.close().catch(() => {});
      };
      setState('on');
    } catch (e) {
      const name = (e as { name?: string })?.name;
      setState(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'error');
    }
  };

  useEffect(() => () => stopRef.current(), []);
  return { state, level, start, stop };
}

export default function Ljud({ w, set }: WidgetProps) {
  const limit = opt(w, 'limit', 60);
  const { state, level, start, stop } = useMeter();
  const [over, setOver] = useState(false);

  // "För högt" först när det har varit högt en liten stund, så att ett enstaka skratt inte räknas.
  const since = useRef<number | null>(null);
  useEffect(() => {
    if (state !== 'on') return setOver(false);
    if (level > limit) {
      since.current ??= Date.now();
      if (Date.now() - since.current > 800) setOver(true);
    } else {
      since.current = null;
      if (level < limit - 5) setOver(false);
    }
  }, [level, limit, state]);

  if (state !== 'on') {
    const msg: Partial<Record<MeterState, string>> = {
      denied: 'Mikrofonen är inte tillåten. Tillåt mikrofonen för den här sidan i webbläsarens inställningar och försök igen.',
      unsupported: 'Den här webbläsaren kan inte använda mikrofonen.',
      error: 'Hittade ingen mikrofon. Kontrollera att en mikrofon är ansluten.',
    };
    return (
      <div className="tv-center tv-meter-off">
        <span className="tv-meter-icon">
          <Symbol id="ljudmatare" withBg={false} />
        </span>
        {msg[state] && <p className="tv-msg-warn">{msg[state]}</p>}
        <button className="tv-btn tv-primary" onClick={start} disabled={state === 'starting'}>
          {state === 'starting' ? 'Startar …' : 'Starta ljudmätaren'}
        </button>
        <p className="tv-small">Ljudet analyseras bara här. Inget spelas in, sparas eller skickas.</p>
      </div>
    );
  }

  const zone = over ? 'high' : level > limit * 0.75 ? 'mid' : 'low';
  return (
    <div className={`tv-meter zone-${zone}`}>
      <div className="tv-meter-face" aria-live="polite">
        <Symbol id={over ? 'tyst' : 'glad'} title={over ? 'För högt!' : 'Bra ljudnivå'} />
        <b>{over ? 'För högt!' : 'Bra!'}</b>
      </div>
      <div className="tv-meter-bar" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={level} aria-label="Ljudnivå">
        <span className="tv-meter-fill" style={{ height: `${level}%` }} />
        <span className="tv-meter-limit" style={{ bottom: `${limit}%` }} />
      </div>
      <div className="tv-meter-controls">
        <span className="tv-small">Gräns</span>
        <div className="tv-stepper small">
          <button className="tv-round" aria-label="Lägre gräns" onClick={() => set({ limit: Math.max(10, limit - 5) })}>
            −
          </button>
          <button className="tv-round" aria-label="Högre gräns" onClick={() => set({ limit: Math.min(95, limit + 5) })}>
            +
          </button>
        </div>
        <button className="tv-btn" onClick={stop}>
          Stoppa
        </button>
      </div>
    </div>
  );
}
