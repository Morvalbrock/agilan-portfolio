/**
 * Picks the item a subject is "at", with separate enter and exit thresholds so the choice cannot flicker
 * when the subject hovers around a boundary. A held item is kept until its distance exceeds `exit`; a new
 * one is only chosen when it is nearer than `enter`.
 */
export class ProximityTracker {
  private index = -1;

  constructor(
    readonly enter: number,
    readonly exit: number,
  ) {
    if (!(enter > 0) || exit < enter) throw new Error('ProximityTracker needs 0 < enter <= exit');
  }

  get current(): number {
    return this.index;
  }

  /** `distances[i]` is the distance to item i. Returns the held index or -1. */
  update(distances: readonly number[]): number {
    if (this.index >= 0) {
      const held = distances[this.index];
      if (held !== undefined && held <= this.exit) return this.index;
      this.index = -1;
    }
    let best = -1;
    let bestD = this.enter;
    distances.forEach((d, i) => {
      if (d <= bestD) {
        bestD = d;
        best = i;
      }
    });
    this.index = best;
    return best;
  }

  reset(): void {
    this.index = -1;
  }
}
