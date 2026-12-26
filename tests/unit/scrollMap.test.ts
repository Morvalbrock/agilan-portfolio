import { describe, expect, it } from 'vitest';
import { DWELL, ScrollMap } from '../../src/journey/ScrollMap';
import { Journey } from '../../src/journey/Journey';

const cps = new Journey().checkpointProgress;
const map = new ScrollMap(cps);

describe('ScrollMap (dwell bands at each chapter)', () => {
  it('runs from the first checkpoint to the last', () => {
    expect(map.progressFromScroll(0)).toBeCloseTo(cps[0]!, 9);
    expect(map.progressFromScroll(1)).toBeCloseTo(cps[7]!, 9);
    expect(map.progressFromScroll(-5)).toBe(map.progressFromScroll(0));
    expect(map.progressFromScroll(9)).toBe(map.progressFromScroll(1));
  });

  it('holds the avatar exactly on a checkpoint for the whole of its band', () => {
    for (let i = 0; i < cps.length; i++) {
      const { from, to } = map.band(i);
      expect(to - from).toBeGreaterThan(0);
      for (const f of [0, 0.25, 0.5, 0.75, 1]) {
        expect(map.progressFromScroll(from + (to - from) * f)).toBeCloseTo(cps[i]!, 9);
      }
    }
  });

  it('moves between bands, never goes backwards, and has no jumps', () => {
    let prev = map.progressFromScroll(0);
    let biggest = 0;
    for (let s = 0.0005; s <= 1; s += 0.0005) {
      const p = map.progressFromScroll(s);
      expect(p).toBeGreaterThanOrEqual(prev - 1e-12);
      biggest = Math.max(biggest, p - prev);
      prev = p;
    }
    expect(biggest).toBeLessThan(0.01); // a 0.05% scroll step never moves more than 1% of the journey
  });

  it('walks at an even pace between chapters: progress per scroll is constant outside the bands', () => {
    const rates: number[] = [];
    for (let i = 0; i < cps.length - 1; i++) {
      const a = map.band(i).to;
      const b = map.band(i + 1).from;
      rates.push((cps[i + 1]! - cps[i]!) / (b - a));
    }
    expect(Math.max(...rates) / Math.min(...rates)).toBeCloseTo(1, 6);
  });

  it('is the inverse of itself: a chapter maps to the middle of its band, and any progress round-trips', () => {
    for (let i = 0; i < cps.length; i++) {
      const s = map.scrollFromProgress(cps[i]!);
      const { from, to } = map.band(i);
      expect(s).toBeGreaterThanOrEqual(from);
      expect(s).toBeLessThanOrEqual(to);
      expect(map.progressFromScroll(s)).toBeCloseTo(cps[i]!, 9);
    }
    for (const p of [0.07, 0.2, 0.33, 0.5, 0.61, 0.8, 0.95]) {
      expect(map.progressFromScroll(map.scrollFromProgress(p))).toBeCloseTo(p, 6);
    }
  });

  it('treats a progress that is almost on a checkpoint as on it (an avatar resting there)', () => {
    const near = cps[3]! + 0.0005;
    const s = map.scrollFromProgress(near);
    expect(map.progressFromScroll(s)).toBeCloseTo(cps[3]!, 9);
  });

  it('the edge chapters have half bands so the page starts and ends on a checkpoint', () => {
    expect(map.band(0).from).toBe(0);
    expect(map.band(7).to).toBeCloseTo(1, 9);
    expect(map.band(0).to).toBeCloseTo(DWELL / 2, 9);
  });

  it('rejects impossible inputs', () => {
    expect(() => new ScrollMap([0.5])).toThrow();
    expect(() => new ScrollMap([0, 0.5, 1], 0.9)).toThrow();
  });
});
