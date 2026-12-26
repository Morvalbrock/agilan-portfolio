import { describe, expect, it } from 'vitest';
import { visitedText } from '../../src/components/hud/JourneyProgress';
import { clampToBox, mapGeometry } from '../../src/components/hud/MiniMap';
import { Journey } from '../../src/journey/Journey';
import en from '../../src/i18n/locales/en.json';
import ta from '../../src/i18n/locales/ta.json';

describe('mini-map geometry', () => {
  const journey = new Journey();
  const { box, points } = mapGeometry(journey);

  it('contains every checkpoint with room to spare', () => {
    for (const c of journey.checkpoints) {
      expect(c.position.x).toBeGreaterThan(box.x + 3);
      expect(c.position.x).toBeLessThan(box.x + box.w - 3);
      expect(c.position.z).toBeGreaterThan(box.z + 3);
      expect(c.position.z).toBeLessThan(box.z + box.h - 3);
    }
  });

  it('draws the road from the first checkpoint to the last', () => {
    const list = points.split(' ').map((p) => p.split(',').map(Number));
    const first = journey.checkpoints[0]!.position;
    const last = journey.checkpoints[journey.checkpoints.length - 1]!.position;
    expect(list[0]![0]).toBeCloseTo(first.x, 1);
    expect(list[0]![1]).toBeCloseTo(first.z, 1);
    expect(list[list.length - 1]![0]).toBeCloseTo(last.x, 1);
    expect(list[list.length - 1]![1]).toBeCloseTo(last.z, 1);
  });

  it('keeps the marker inside the map when the avatar wanders off it', () => {
    expect(clampToBox(-500, box.x, box.w)).toBe(box.x + 1.5);
    expect(clampToBox(500, box.x, box.w)).toBe(box.x + box.w - 1.5);
    expect(clampToBox(10, box.x, box.w)).toBe(10);
  });
});

describe('visited count text', () => {
  it('fills both placeholders in English and Tamil', () => {
    expect(visitedText(en.ui.visitedCount, 2, 8)).toBe('2 of 8 chapters visited');
    const tamil = visitedText(ta.ui.visitedCount, 2, 8);
    expect(tamil).toContain('2');
    expect(tamil).toContain('8');
    expect(tamil).not.toMatch(/[{}]/);
  });
});
