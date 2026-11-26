import { describe, expect, it } from 'vitest';
import { clampRect, cleanForSave, currentRow, findSpot, formatTime, loudness, makeGroups, newWidget, parseTime, pickNext, rmsOf } from './layout';
import { PICKABLE, SYMBOLS } from './symbols';

const seq = (...vals: number[]) => {
  let i = 0;
  return () => vals[i++ % vals.length];
};

describe('placering', () => {
  it('håller widgeten inom tavlan och över minsta storlek', () => {
    expect(clampRect({ x: 95, y: -5, w: 30, h: 2 })).toEqual({ x: 70, y: 0, w: 30, h: 14 });
    expect(clampRect({ x: 10, y: 10, w: 300, h: 300 })).toEqual({ x: 0, y: 0, w: 100, h: 100 });
  });
  it('lägger nya widgetar där det är ledigt', () => {
    const a = newWidget('timer', []);
    expect(a.x).toBe(2);
    expect(a.y).toBe(2);
    const spot = findSpot([a], 20, 20);
    expect(spot.x >= a.x + a.w || spot.y >= a.y + a.h).toBe(true);
  });
  it('sparar inte tillfälliga inställningar', () => {
    const w = { ...newWidget('timer', []), settings: { total: 60000, _endAt: 123 } };
    const out = cleanForSave({ name: '  Matte  ', widgets: [w] });
    expect(out.name).toBe('Matte');
    expect(out.widgets[0].settings).toEqual({ total: 60000 });
    expect(out).not.toHaveProperty('classId');
  });
});

describe('grupper och slump', () => {
  const kids = Array.from({ length: 25 }, (_, i) => ({ id: String(i) }));
  it('X grupper: alla kommer med, jämna storlekar', () => {
    const g = makeGroups(kids, 'antal', 4);
    expect(g).toHaveLength(4);
    expect(g.flat()).toHaveLength(25);
    expect(new Set(g.flat()).size).toBe(25);
    expect(Math.max(...g.map((x) => x.length)) - Math.min(...g.map((x) => x.length))).toBeLessThanOrEqual(1);
  });
  it('grupper om X: de som blir över fördelas, ingen ensam', () => {
    const g = makeGroups(kids, 'storlek', 4);
    expect(g).toHaveLength(6);
    expect(g.every((x) => x.length >= 4 && x.length <= 5)).toBe(true);
    expect(makeGroups(kids.slice(0, 3), 'storlek', 4)).toHaveLength(1);
    expect(makeGroups(kids.slice(0, 2), 'antal', 5)).toHaveLength(2);
    expect(makeGroups([], 'antal', 3)).toEqual([]);
  });
  it('slumpar inte samma igen förrän alla har valts', () => {
    const pool = kids.slice(0, 3);
    const picked = new Set<string>();
    for (let i = 0; i < 3; i++) picked.add(pickNext(pool, picked, seq(0.9))!.id);
    expect(picked.size).toBe(3);
    expect(pickNext(pool, picked)).not.toBeNull();
    expect(pickNext([], picked)).toBeNull();
  });
});

describe('timer och schema', () => {
  it('visar tiden avrundad uppåt', () => {
    expect(formatTime(300000)).toBe('5:00');
    expect(formatTime(59001)).toBe('1:00');
    expect(formatTime(1)).toBe('0:01');
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(3723000)).toBe('1:02:03');
  });
  it('läser klockslag på flera sätt', () => {
    expect(parseTime('8.15')).toBe(495);
    expect(parseTime('08:15')).toBe(495);
    expect(parseTime('815')).toBe(495);
    expect(parseTime('9')).toBe(540);
    expect(parseTime('25:00')).toBeNull();
    expect(parseTime('lunch')).toBeNull();
  });
  it('markerar lektionen som pågår', () => {
    const rows = [
      { time: '08:15', label: 'Samling' },
      { time: '09:30', label: 'Rast' },
      { time: '', label: 'Utan tid' },
      { time: '09:50', label: 'Matte' },
    ];
    expect(currentRow(rows, 8 * 60)).toBe(-1);
    expect(currentRow(rows, 8 * 60 + 15)).toBe(0);
    expect(currentRow(rows, 9 * 60 + 40)).toBe(1);
    expect(currentRow(rows, 10 * 60 + 20)).toBe(3);
    expect(currentRow(rows, 13 * 60)).toBe(-1);
  });
});

describe('ljudmätare', () => {
  it('tyst är 0, mycket högt är 100', () => {
    expect(loudness(0)).toBe(0);
    expect(loudness(0.001)).toBe(0);
    expect(loudness(1)).toBe(100);
    expect(loudness(0.03)).toBeGreaterThan(30);
    expect(loudness(0.03)).toBeLessThan(70);
    expect(rmsOf([0.5, -0.5, 0.5, -0.5])).toBeCloseTo(0.5);
  });
});

describe('bilder', () => {
  it('har namn och bakgrund, och menyikonerna går inte att välja', () => {
    expect(PICKABLE.length).toBeGreaterThan(40);
    for (const id of PICKABLE) {
      expect(SYMBOLS[id].label.length).toBeGreaterThan(1);
      expect(SYMBOLS[id].bg).toMatch(/^#/);
      expect(SYMBOLS[id].cat).not.toBe('verktyg');
    }
  });
});
