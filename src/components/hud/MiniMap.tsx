import { useMemo } from 'react';
import { useTranslation } from '../../i18n/useTranslation';
import type { Journey } from '../../journey/Journey';
import { CHAPTER_IDS, type ChapterId } from '../../types/world.types';
import { visitedText } from './JourneyProgress';

const PAD = 6;
const STEPS = 96;

/** Outline of the journey for the map: the path as an SVG polyline and the box that contains it. */
export function mapGeometry(journey: Journey) {
  const pts: string[] = [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i <= STEPS; i++) {
    const p = journey.pointAt(i / STEPS);
    pts.push(`${p.x.toFixed(2)},${p.z.toFixed(2)}`);
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minZ = Math.min(minZ, p.z);
    maxZ = Math.max(maxZ, p.z);
  }
  return {
    points: pts.join(' '),
    box: { x: minX - PAD, z: minZ - PAD, w: maxX - minX + PAD * 2, h: maxZ - minZ + PAD * 2 },
  };
}

/** Keeps the marker on the map when free exploration wanders past its edge. */
export const clampToBox = (v: number, min: number, size: number, inset = 1.5) =>
  Math.min(min + size - inset, Math.max(min + inset, v));

/**
 * Top-down map of the journey (north-up, world x to the right, world z downward): the road, one marker per
 * chapter (filled once visited, ringed in gold when current) and an arrow for the avatar's position and
 * heading. It is a picture for sighted users; the same information is in its text alternative.
 */
export function MiniMap({
  journey,
  here,
  visited,
  x,
  z,
  yaw,
}: {
  journey: Journey;
  here: ChapterId | null;
  visited: readonly ChapterId[];
  x: number;
  z: number;
  yaw: number;
}) {
  const { t } = useTranslation();
  const { points, box } = useMemo(() => mapGeometry(journey), [journey]);
  const label = [
    t('ui.miniMap'),
    here ? t(`chapters.${here}.title`) : null,
    visitedText(t('ui.visitedCount'), visited.length, CHAPTER_IDS.length),
  ]
    .filter(Boolean)
    .join('. ');
  const px = clampToBox(x, box.x, box.w);
  const pz = clampToBox(z, box.z, box.h);
  return (
    <div className="fixed left-2 top-16 z-10 h-16 w-28 overflow-hidden rounded-2xl border border-line bg-cream/90 shadow sm:h-28 sm:w-52">
      <svg
        role="img"
        aria-label={label}
        data-testid="minimap"
        viewBox={`${box.x} ${box.z} ${box.w} ${box.h}`}
        className="size-full"
      >
        <polyline
          points={points}
          fill="none"
          stroke="var(--color-sage)"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {journey.checkpoints.map((c) => {
          const seen = visited.includes(c.id);
          return (
            <g key={c.id} data-chapter={c.id} data-visited={seen} data-current={here === c.id}>
              {here === c.id && (
                <circle
                  cx={c.position.x}
                  cy={c.position.z}
                  r={3.6}
                  fill="none"
                  stroke="var(--color-gold)"
                  strokeWidth={1.2}
                />
              )}
              <circle
                cx={c.position.x}
                cy={c.position.z}
                r={2}
                fill={seen ? 'var(--color-forest)' : 'var(--color-cream)'}
                stroke="var(--color-forest)"
                strokeWidth={0.9}
              />
            </g>
          );
        })}
        {/* yaw 0 faces +z (down the map); SVG rotation is clockwise, heading is counter-clockwise. */}
        <g
          data-testid="minimap-player"
          data-x={px.toFixed(2)}
          data-z={pz.toFixed(2)}
          transform={`translate(${px} ${pz}) rotate(${(-yaw * 180) / Math.PI})`}
        >
          <path
            d="M0 3.4 L2.4 -2.4 L0 -1.2 L-2.4 -2.4 Z"
            fill="var(--color-gold)"
            stroke="var(--color-navy)"
            strokeWidth={0.7}
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
}
