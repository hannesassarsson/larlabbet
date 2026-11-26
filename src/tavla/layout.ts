import type { BoardLayout, BoardWidget, WidgetType } from '../backend/types';

/**
 * Tavellägets logik: placering av widgetar, grupper, slumpning, schema och
 * ljudnivå. Rena funktioner utan React, så att de går att testa.
 *
 * Läge och storlek är i procent av tavlan (0–100), så att en sparad tavla ser
 * likadan ut på en iPad och på en projektor.
 */
export const MIN_W = 12;
export const MIN_H = 14;
export const MAX_WIDGETS = 20;

export const DEFAULT_SIZE: Record<WidgetType, { w: number; h: number }> = {
  timer: { w: 30, h: 54 },
  slump: { w: 32, h: 46 },
  grupper: { w: 46, h: 56 },
  arbetslage: { w: 44, h: 36 },
  ljud: { w: 24, h: 52 },
  text: { w: 42, h: 28 },
  schema: { w: 26, h: 62 },
  quiz: { w: 32, h: 56 },
  bild: { w: 16, h: 30 },
};

const round1 = (v: number) => Math.round(v * 10) / 10;

/** Håller en widget inom tavlan och över minsta storleken. */
export function clampRect<T extends Pick<BoardWidget, 'x' | 'y' | 'w' | 'h'>>(r: T): T {
  const w = round1(Math.min(100, Math.max(MIN_W, r.w)));
  const h = round1(Math.min(100, Math.max(MIN_H, r.h)));
  const x = round1(Math.min(100 - w, Math.max(0, r.x)));
  const y = round1(Math.min(100 - h, Math.max(0, r.y)));
  return { ...r, x, y, w, h };
}

const overlap = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** Hittar en plats för en ny widget där den täcker så lite som möjligt av de andra. */
export function findSpot(widgets: Pick<BoardWidget, 'x' | 'y' | 'w' | 'h'>[], w: number, h: number) {
  let best = { x: 2, y: 2, cost: Infinity };
  for (let y = 2; y <= 100 - h; y += 4) {
    for (let x = 2; x <= 100 - w; x += 4) {
      const cost = widgets.reduce((sum, o) => sum + overlap({ x, y, w, h }, o), 0);
      // Lika bra platser: hellre uppe till vänster.
      if (cost < best.cost - 0.01) best = { x, y, cost };
      if (cost === 0) return { x, y };
    }
  }
  return { x: best.x, y: best.y };
}

let counter = 0;
export const widgetId = () => `w${Date.now().toString(36)}${(counter++).toString(36)}${Math.random().toString(36).slice(2, 5)}`;

/** Skapar en ny widget på en ledig plats. */
export function newWidget(type: WidgetType, existing: BoardWidget[], settings: Record<string, unknown> = {}): BoardWidget {
  const { w, h } = DEFAULT_SIZE[type];
  const { x, y } = findSpot(existing, w, h);
  return clampRect({ id: widgetId(), type, x, y, w, h, settings });
}

/**
 * Det som sparas i Firestore. Inställningar som börjar med "_" är bara för
 * stunden (en timer som går, mätarens läge) och följer inte med.
 */
export function cleanForSave(layout: BoardLayout): BoardLayout {
  const widgets = layout.widgets.slice(0, MAX_WIDGETS).map((w) => ({
    ...clampRect(w),
    settings: Object.fromEntries(Object.entries(w.settings ?? {}).filter(([k, v]) => !k.startsWith('_') && v !== undefined)),
  }));
  const out: BoardLayout = { name: (layout.name || 'Min tavla').trim().slice(0, 40), widgets };
  if (layout.classId) out.classId = layout.classId;
  return out;
}

/* ---------------- Slump och grupper ---------------- */
export type Rand = () => number;

export function shuffle<T>(items: T[], rand: Rand = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Delar in i grupper.
 * - 'antal': så många grupper (färre om det inte finns elever till alla).
 * - 'storlek': grupper om så många. Blir det elever över fördelas de på
 *   grupperna, så att ingen hamnar ensam.
 */
export function makeGroups<T>(items: T[], mode: 'antal' | 'storlek', n: number, rand: Rand = Math.random): T[][] {
  if (items.length === 0) return [];
  const size = Math.max(1, Math.floor(n));
  const k = mode === 'antal' ? Math.min(size, items.length) : Math.max(1, Math.floor(items.length / size));
  const groups: T[][] = Array.from({ length: k }, () => []);
  shuffle(items, rand).forEach((item, i) => groups[i % k].push(item));
  return groups;
}

/** Väljer en som inte redan valts. Har alla valts börjar det om. */
export function pickNext<T extends { id: string }>(pool: T[], picked: Set<string>, rand: Rand = Math.random): T | null {
  if (pool.length === 0) return null;
  const left = pool.filter((p) => !picked.has(p.id));
  const from = left.length ? left : pool;
  return from[Math.floor(rand() * from.length)];
}

/* ---------------- Timer ---------------- */
/** Millisekunder → "m:ss" (eller "h:mm:ss"). Avrundar uppåt så att 0:00 visas först när tiden är slut. */
export function formatTime(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = String(total % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

/* ---------------- Schema ---------------- */
export interface ScheduleRow {
  time: string;
  label: string;
  sym?: string;
}

/** "8.15", "08:15" eller "815" → minuter efter midnatt. null om det inte går att läsa. */
export function parseTime(t: string): number | null {
  const m = t.trim().match(/^(\d{1,2})(?:[:.]?(\d{2}))?$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

/** Vilken rad som pågår just nu: den senaste som har börjat. -1 före första och efter dagens slut (16.00 eller sista +60 min). */
export function currentRow(rows: ScheduleRow[], nowMin: number): number {
  const times = rows.map((r) => parseTime(r.time));
  let idx = -1;
  times.forEach((t, i) => {
    if (t !== null && t <= nowMin && (idx < 0 || t >= (times[idx] ?? -1))) idx = i;
  });
  if (idx < 0) return -1;
  const later = times.filter((t): t is number => t !== null && t > times[idx]!);
  const end = later.length ? Math.min(...later) : times[idx]! + 60;
  return nowMin < end ? idx : -1;
}

export const DEFAULT_SCHEDULE: ScheduleRow[] = [
  { time: '08:15', label: 'Samling', sym: 'samling' },
  { time: '08:30', label: 'Svenska', sym: 'lasa' },
  { time: '09:30', label: 'Rast', sym: 'rast' },
  { time: '09:50', label: 'Matte', sym: 'rakna' },
  { time: '11:00', label: 'Lunch', sym: 'lunch' },
];

/* ---------------- Ljudmätare ---------------- */
/**
 * RMS från mikrofonen (0–1) → nivå 0–100. Ungefär −60 dBFS (tyst rum) blir 0
 * och −10 dBFS (mycket högt) blir 100. Det är ingen kalibrerad decibelmätare,
 * bara en jämförelse inom samma klassrum.
 */
export function loudness(rms: number): number {
  if (!(rms > 0)) return 0;
  const db = 20 * Math.log10(rms);
  return Math.round(Math.min(100, Math.max(0, ((db + 60) / 50) * 100)));
}

/** Medelvärdet i kvadrat av ljudvågen. */
export function rmsOf(samples: ArrayLike<number>): number {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
  return samples.length ? Math.sqrt(sum / samples.length) : 0;
}
