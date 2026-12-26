/** Share of the page's scroll range that each chapter holds the avatar still for (edge chapters get half). */
export const DWELL = 0.04;
/** A progress this close to a checkpoint is treated as being at it (about 0.2 world units). */
const AT_CHECKPOINT = 0.002;

interface Piece {
  s0: number;
  s1: number;
  p0: number;
  p1: number;
}

/**
 * Maps page scroll (0..1) to journey progress (0..1) with a flat "dwell" band at every checkpoint: scrolling
 * through a band does not move the avatar, so he slows into a chapter, stops on its checkpoint and stays
 * there while the page keeps scrolling a little. Between bands the mapping is linear in arc length, so
 * walking speed is even. Pure; the inverse is used for chapter buttons and for syncing the page to the avatar.
 */
export class ScrollMap {
  private readonly pieces: Piece[] = [];
  private readonly centres: number[] = [];

  constructor(
    private readonly checkpoints: readonly number[],
    dwell = DWELL,
  ) {
    const n = checkpoints.length;
    if (n < 2) throw new Error('ScrollMap needs at least two checkpoints');
    const band = (i: number) => (i === 0 || i === n - 1 ? dwell / 2 : dwell);
    const bands = checkpoints.reduce((sum, _, i) => sum + band(i), 0);
    const free = 1 - bands;
    if (!(free > 0)) throw new Error('Dwell bands leave no room for walking');
    const span = checkpoints[n - 1]! - checkpoints[0]!;
    let s = 0;
    for (let i = 0; i < n; i++) {
      const c = checkpoints[i]!;
      this.pieces.push({ s0: s, s1: s + band(i), p0: c, p1: c });
      this.centres.push(i === 0 ? 0 : i === n - 1 ? 1 : s + band(i) / 2);
      s += band(i);
      if (i < n - 1) {
        const w = (free * (checkpoints[i + 1]! - c)) / span;
        this.pieces.push({ s0: s, s1: s + w, p0: c, p1: checkpoints[i + 1]! });
        s += w;
      }
    }
  }

  progressFromScroll(scroll: number): number {
    const s = Math.min(1, Math.max(0, scroll));
    for (const q of this.pieces) {
      if (s <= q.s1) {
        const t = q.s1 > q.s0 ? (s - q.s0) / (q.s1 - q.s0) : 0;
        return q.p0 + (q.p1 - q.p0) * t;
      }
    }
    return this.checkpoints[this.checkpoints.length - 1]!;
  }

  /** Scroll position that puts the avatar at progress p: a checkpoint maps to the middle of its band. */
  scrollFromProgress(progress: number): number {
    const first = this.checkpoints[0]!;
    const last = this.checkpoints[this.checkpoints.length - 1]!;
    const p = Math.min(last, Math.max(first, progress));
    for (let i = 0; i < this.checkpoints.length; i++) {
      if (Math.abs(p - this.checkpoints[i]!) <= AT_CHECKPOINT) return this.centres[i]!;
    }
    for (const q of this.pieces) {
      if (q.p1 > q.p0 && p >= q.p0 && p <= q.p1) {
        return q.s0 + ((p - q.p0) / (q.p1 - q.p0)) * (q.s1 - q.s0);
      }
    }
    return 1;
  }

  /** The scroll range [from, to] that holds the avatar on checkpoint i. */
  band(i: number): { from: number; to: number } {
    const piece = this.pieces[i * 2];
    if (!piece) throw new Error(`No checkpoint ${i}`);
    return { from: piece.s0, to: piece.s1 };
  }
}
