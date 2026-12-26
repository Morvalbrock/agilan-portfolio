export interface Box {
  cx: number;
  cz: number;
  hw: number;
  hd: number;
}

/**
 * Where (as a fraction 0..1 of A->B) the ground-plane segment first enters `box` grown by `margin`.
 * Null when it never does, or when A already starts inside the grown box (the subject is hugging that
 * building; the box must not collapse the camera onto them).
 */
export function segmentBoxEntry(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  box: Box,
  margin: number,
): number | null {
  const minX = box.cx - box.hw - margin;
  const maxX = box.cx + box.hw + margin;
  const minZ = box.cz - box.hd - margin;
  const maxZ = box.cz + box.hd + margin;
  if (ax >= minX && ax <= maxX && az >= minZ && az <= maxZ) return null;
  let t0 = 0;
  let t1 = 1;
  const slab = (a: number, d: number, lo: number, hi: number): boolean => {
    if (Math.abs(d) < 1e-9) return a >= lo && a <= hi;
    let near = (lo - a) / d;
    let far = (hi - a) / d;
    if (near > far) [near, far] = [far, near];
    t0 = Math.max(t0, near);
    t1 = Math.min(t1, far);
    return t0 <= t1;
  };
  if (!slab(ax, bx - ax, minX, maxX) || !slab(az, bz - az, minZ, maxZ)) return null;
  return t0;
}

/**
 * Spring arm: the longest the camera arm from the subject (tx,tz) to the camera (cx,cz) may be before a
 * building would sit between them, never shorter than `minLength` and never longer than the wanted arm.
 */
export function clearArmLength(
  tx: number,
  tz: number,
  cx: number,
  cz: number,
  boxes: readonly Box[],
  margin: number,
  minLength: number,
): number {
  const full = Math.hypot(cx - tx, cz - tz);
  if (full < 1e-6) return full;
  let t = 1;
  for (const b of boxes) {
    const e = segmentBoxEntry(tx, tz, cx, cz, b, margin);
    if (e !== null && e < t) t = e;
  }
  return Math.min(full, Math.max(minLength, t * full));
}
