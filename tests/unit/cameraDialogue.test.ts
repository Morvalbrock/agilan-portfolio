import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { clearArmLength, segmentBoxEntry, type Box } from '../../src/camera/cameraMath';
import {
  CAMERA_MAX_DISTANCE,
  CAMERA_MIN_DISTANCE,
  CameraDirector,
  FOCUS_DISTANCE,
  FOLLOW_OFFSET,
  INTRO_MAX_DISTANCE,
  INTRO_SECONDS,
} from '../../src/camera/CameraDirector';
import {
  INITIAL_DIALOGUE,
  nextDialogue,
  type DialogueInput,
  type DialogueState,
} from '../../src/journey/dialogue';
import { LANDMARK_COLLIDERS, LANDMARK_ORIGINS } from '../../src/world/landmarks';
import en from '../../src/i18n/locales/en.json';
import ta from '../../src/i18n/locales/ta.json';
import { CHAPTER_IDS } from '../../src/types/world.types';

const wall: Box = { cx: 10, cz: 0, hw: 1, hd: 5 };

describe('spring arm geometry', () => {
  it('finds where a segment enters a grown box, and null when it misses', () => {
    expect(segmentBoxEntry(0, 0, 20, 0, wall, 0)).toBeCloseTo(0.45, 5); // x=9 of 20
    expect(segmentBoxEntry(0, 0, 20, 0, wall, 1)).toBeCloseTo(0.4, 5); // grown by 1
    expect(segmentBoxEntry(0, 20, 20, 20, wall, 1)).toBeNull();
    expect(segmentBoxEntry(0, 0, 5, 0, wall, 0)).toBeNull(); // stops short
  });

  it('ignores a box the subject is already standing next to (inside its margin)', () => {
    expect(segmentBoxEntry(8.5, 0, 20, 0, wall, 1)).toBeNull();
  });

  it('shortens the arm to just before the wall and never below the minimum', () => {
    const open = clearArmLength(0, 0, 8, 0, [wall], 0.8, 3);
    expect(open).toBe(8); // wall starts at x = 8.2
    const blocked = clearArmLength(0, 0, 20, 0, [wall], 0.8, 3);
    expect(blocked).toBeCloseTo(8.2, 5);
    const tight = clearArmLength(0, 0, 20, 0, [{ ...wall, cx: 4 }], 0.8, 3);
    expect(tight).toBe(3);
  });
});

function rig() {
  const camera = new PerspectiveCamera();
  const target = new Vector3(0, 1, 0);
  camera.position.copy(target).add(FOLLOW_OFFSET);
  return { camera, target };
}
const dist = (c: PerspectiveCamera, t: Vector3) => c.position.distanceTo(t);

/** What OrbitControls.update() does to the camera radius after every director frame. */
function clampLikeOrbitControls(r: ReturnType<typeof rig>, intro: boolean) {
  const max = intro ? INTRO_MAX_DISTANCE : CAMERA_MAX_DISTANCE;
  const off = r.camera.position.clone().sub(r.target);
  const len = off.length();
  const clamped = Math.min(max, Math.max(CAMERA_MIN_DISTANCE, len));
  if (len > 1e-9 && clamped !== len)
    r.camera.position.copy(r.target).addScaledVector(off, clamped / len);
}

function run(
  d: CameraDirector,
  r: ReturnType<typeof rig>,
  seconds: number,
  focus: { x: number; z: number } | null,
  player = { x: 0, z: 0 },
  fps = 60,
) {
  let mode = d.update({ dt: 1 / fps, ...r, player, focus });
  clampLikeOrbitControls(r, mode === 'intro');
  for (let i = 1; i < seconds * fps; i++) {
    mode = d.update({ dt: 1 / fps, ...r, player, focus });
    clampLikeOrbitControls(r, mode === 'intro');
  }
  return mode;
}

describe('CameraDirector', () => {
  it('plays the intro, then hands over to follow exactly at the follow framing', () => {
    const r = rig();
    const d = new CameraDirector([], false, false);
    expect(d.introDone).toBe(false);
    expect(run(d, r, 1, null)).toBe('intro');
    expect(dist(r.camera, r.target)).toBeGreaterThan(40); // still a wide overview
    expect(run(d, r, INTRO_SECONDS, null)).toBe('follow');
    expect(d.introDone).toBe(true);
    expect(r.target.distanceTo(new Vector3(0, 1, 0))).toBeLessThan(1e-6);
    expect(r.camera.position.distanceTo(new Vector3(0, 1, 0).add(FOLLOW_OFFSET))).toBeLessThan(
      1e-6,
    );
  });

  it('can be skipped (a fast glide, not a cut) and does not play at all when instant', () => {
    const r = rig();
    const d = new CameraDirector([], false, false);
    run(d, r, 0.2, null);
    d.skipIntro();
    run(d, r, 1, null);
    expect(d.introDone).toBe(true);

    const none = new CameraDirector([], true, false); // reduced motion
    expect(none.introDone).toBe(true);
    expect(run(none, rig(), 0.1, null)).toBe('follow');
  });

  it('focuses a destination: view centre moves toward it, distance settles, and it returns afterwards', () => {
    const r = rig();
    const d = new CameraDirector([], false, true);
    run(d, r, 0.5, null);
    const home = dist(r.camera, r.target);
    const homeBearing = Math.atan2(
      r.camera.position.x - r.target.x,
      r.camera.position.z - r.target.z,
    );
    const dest = { x: 0, z: 20 };
    expect(run(d, r, 3, dest)).toBe('focus');
    expect(r.target.z).toBeGreaterThan(5); // pulled toward the destination
    expect(r.target.z).toBeLessThan(10); // but the player stays in frame
    expect(dist(r.camera, r.target)).toBeCloseTo(FOCUS_DISTANCE, 0);
    // The camera swings to the far side of the player from the destination (destination is at +z), so the
    // player faces the camera with the building behind him.
    expect(r.camera.position.z).toBeLessThan(r.target.z - 5);

    expect(run(d, r, 3, null)).toBe('follow');
    // ...and swings back to where it was.
    expect(
      Math.abs(
        Math.atan2(r.camera.position.x - r.target.x, r.camera.position.z - r.target.z) -
          homeBearing,
      ),
    ).toBeLessThan(0.05);
    expect(Math.abs(r.target.z)).toBeLessThan(0.05);
    expect(dist(r.camera, r.target)).toBeCloseTo(home, 0);
  });

  it('does not drift once settled, even when the follow step runs first each frame', () => {
    // FollowOrbit moves target and camera toward the player by the same amount before the director runs.
    const r = rig();
    const d = new CameraDirector([], false, true);
    const player = { x: 0, z: 0 };
    const bearing = () =>
      Math.atan2(r.camera.position.x - r.target.x, r.camera.position.z - r.target.z);
    const step = () => {
      const k = 1 - Math.exp(-6 / 60);
      const dx = (player.x - r.target.x) * k;
      const dz = (player.z - r.target.z) * k;
      r.target.x += dx;
      r.target.z += dz;
      r.camera.position.x += dx;
      r.camera.position.z += dz;
      d.update({ dt: 1 / 60, ...r, player, focus: { x: -5, z: 8 } });
    };
    for (let i = 0; i < 300; i++) step(); // let the swing to the far side settle
    const before = bearing();
    for (let i = 0; i < 240; i++) {
      const k = 1 - Math.exp(-6 / 60);
      const dx = (player.x - r.target.x) * k;
      const dz = (player.z - r.target.z) * k;
      r.target.x += dx;
      r.target.z += dz;
      r.camera.position.x += dx;
      r.camera.position.z += dz;
      d.update({ dt: 1 / 60, ...r, player, focus: { x: -5, z: 8 } });
    }
    expect(Math.abs(bearing() - before)).toBeLessThan(0.02);
  });

  it('is frame-rate independent while focusing', () => {
    const at = (fps: number) => {
      const r = rig();
      const d = new CameraDirector([], false, true);
      run(d, r, 0.1, null, { x: 0, z: 0 }, fps);
      run(d, r, 1, { x: 0, z: 20 }, { x: 0, z: 0 }, fps);
      return r.target.z;
    };
    expect(Math.abs(at(30) - at(144))).toBeLessThan(0.3);
  });

  it('cuts instead of gliding when reduced motion is on', () => {
    const r = rig();
    const d = new CameraDirector([], true, true);
    run(d, r, 0.05, { x: 0, z: 20 });
    expect(r.target.z).toBeCloseTo(7, 1); // full 35% pull immediately
  });

  it('pulls the camera in when a building blocks the view and releases it when clear', () => {
    const r = rig(); // camera at (-9, 8, 9), target (0, 1, 0)
    const home = dist(r.camera, r.target);
    const blocker: Box = { cx: -5, cz: 5, hw: 1, hd: 1 }; // right on the line of sight
    const d = new CameraDirector([blocker], false, true);
    run(d, r, 2, null);
    expect(dist(r.camera, r.target)).toBeLessThan(home * 0.8);
    // the camera never ends up inside the building footprint
    const p = r.camera.position;
    expect(Math.abs(p.x - blocker.cx) > blocker.hw || Math.abs(p.z - blocker.cz) > blocker.hd).toBe(
      true,
    );

    const free = new CameraDirector([], false, true);
    const r2 = rig();
    run(free, r2, 1, null);
    expect(dist(r2.camera, r2.target)).toBeCloseTo(home, 1);
  });

  it('keeps the camera outside every real landmark while following the whole route', () => {
    const boxes = LANDMARK_COLLIDERS.filter((c) => c.kind === 'aabb') as unknown as Box[];
    const r = rig();
    const d = new CameraDirector(boxes, false, true);
    for (const [, [x, z]] of Object.entries(LANDMARK_ORIGINS)) {
      // stand 6 units in front of each landmark, camera trailing behind the usual offset
      r.target.set(x, 1, z + 6);
      r.camera.position.copy(r.target).add(FOLLOW_OFFSET);
      run(d, r, 2, null, { x, z: z + 6 });
      for (const b of boxes) {
        const inside =
          Math.abs(r.camera.position.x - b.cx) < b.hw &&
          Math.abs(r.camera.position.z - b.cz) < b.hd;
        expect(inside, `camera inside a building near (${x}, ${z})`).toBe(false);
      }
    }
  });
});

const base: DialogueInput = {
  mode: 'guided',
  introDone: true,
  active: null,
  near: null,
  interaction: null,
  moving: false,
};
const step = (s: DialogueState, over: Partial<DialogueInput>) =>
  nextDialogue(s, { ...base, ...over });

describe('camera limits', () => {
  it('never asks for a distance the orbit controls would override (min/max agree)', () => {
    const r = rig();
    const d = new CameraDirector([], false, true);
    run(d, r, 1, null);
    const raw = r.camera.position.distanceTo(r.target);
    expect(raw).toBeGreaterThanOrEqual(CAMERA_MIN_DISTANCE - 1e-6);
    expect(raw).toBeLessThanOrEqual(CAMERA_MAX_DISTANCE + 1e-6);
  });

  it('the intro overview is farther than users may zoom, and the intro limit covers it', () => {
    const r = rig();
    const d = new CameraDirector([], false, false);
    run(d, r, 0.05, null);
    const overview = r.camera.position.distanceTo(r.target);
    expect(overview).toBeGreaterThan(CAMERA_MAX_DISTANCE);
    expect(overview).toBeLessThanOrEqual(INTRO_MAX_DISTANCE);
  });
});

describe('dialogue arrival logic', () => {
  it('waits for the intro, then waves at Welcome once the avatar has stopped', () => {
    expect(step(INITIAL_DIALOGUE, { active: 'welcome', introDone: false }).chapter).toBeNull();
    const r = step(INITIAL_DIALOGUE, { active: 'welcome' });
    expect(r.chapter).toBe('welcome');
    expect(r.gesture).toBe('wave');
  });

  it('talks at every other chapter and greets only once per visit', () => {
    const r1 = step(INITIAL_DIALOGUE, { active: 'skills' });
    expect(r1.gesture).toBe('talk');
    const r2 = step(r1.state, { active: 'skills' });
    expect(r2.chapter).toBe('skills');
    expect(r2.gesture).toBeNull();
    // walking a little inside the same chapter keeps the bubble and does not re-greet
    const r3 = step(r2.state, { active: 'skills', moving: true });
    expect(r3.chapter).toBe('skills');
    expect(r3.gesture).toBeNull();
  });

  it('stays silent while still walking in, and ends the talk on leaving', () => {
    const walking = step(INITIAL_DIALOGUE, { active: 'career', moving: true });
    expect(walking.chapter).toBeNull();
    expect(walking.gesture).toBeNull();
    const arrived = step(walking.state, { active: 'career' });
    expect(arrived.chapter).toBe('career');
    const left = step(arrived.state, { active: null, moving: true });
    expect(left.chapter).toBeNull();
    expect(left.gesture).toBe('stand');
    expect(left.state.arrivedFor).toBeNull();
  });

  it('greets again after the chapter has been left and re-entered', () => {
    const a = step(INITIAL_DIALOGUE, { active: 'projects' });
    const left = step(a.state, { active: null });
    const again = step(left.state, { active: 'projects' });
    expect(again.gesture).toBe('talk');
  });

  it('moves straight from one chapter to the next without carrying the old bubble', () => {
    const a = step(INITIAL_DIALOGUE, { active: 'education' });
    const b = step(a.state, { active: 'career', moving: true });
    expect(b.chapter).toBeNull();
    expect(b.gesture).toBe('stand');
  });

  it('free mode: greets only on interaction near that destination, and ends when walking away', () => {
    const free = { mode: 'free' as const };
    expect(step(INITIAL_DIALOGUE, { ...free, near: 'skills' }).chapter).toBeNull();
    const hit = step(INITIAL_DIALOGUE, {
      ...free,
      near: 'skills',
      interaction: { chapter: 'skills', nonce: 1 },
    });
    expect(hit.chapter).toBe('skills');
    expect(hit.gesture).toBe('talk');
    const held = step(hit.state, {
      ...free,
      near: 'skills',
      interaction: { chapter: 'skills', nonce: 1 },
    });
    expect(held.chapter).toBe('skills');
    expect(held.gesture).toBeNull(); // the same interaction is not replayed
    const away = step(held.state, {
      ...free,
      near: null,
      interaction: { chapter: 'skills', nonce: 1 },
    });
    expect(away.chapter).toBeNull();
    expect(away.gesture).toBe('stand');
  });

  it('free mode: an old interaction from before this scene is not replayed', () => {
    const seeded: DialogueState = { arrivedFor: null, lastNonce: 5 };
    const r = step(seeded, {
      mode: 'free',
      near: 'career',
      interaction: { chapter: 'career', nonce: 5 },
    });
    expect(r.chapter).toBeNull();
  });
});

describe('dialogue copy', () => {
  it('has a non-empty title and dialogue line for every chapter in both languages', () => {
    for (const id of CHAPTER_IDS) {
      for (const lang of [en, ta]) {
        const c = (lang.chapters as Record<string, { title: string; dialogue: string }>)[id];
        expect(c?.title.trim().length, `${id} title`).toBeGreaterThan(0);
        expect(c?.dialogue.trim().length, `${id} dialogue`).toBeGreaterThan(0);
      }
    }
  });
});
