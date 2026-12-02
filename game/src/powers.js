// powers.js — falling letter capsules, boon timers/effects, LANCE shots, steel shrapnel.
import { BOON_DEFS, MAX_BOONS, PADDLE_Y } from './config.js';
export function makePowers() { return { capsules: [], active: {}, shots: [], shrapnel: [], lanceTimer: 0 }; }
export function activeBoonCount(pw) { return Object.keys(pw.active).filter(k => k !== 'TWIN' && pw.active[k] > 0).length + (pw.active.TWIN ? 1 : 0); }
export function spawnCapsule(pw, rng, x, y) {
  const kinds = Object.keys(BOON_DEFS);
  const kind = kinds[rng.int(0, kinds.length - 1)];
  pw.capsules.push({ x, y, vy: 165, kind, r: 17 });
}
export function activateBoon(pw, kind) {
  if (kind === 'TWIN') { pw.active.TWIN = 999; return true; }
  const timed = Object.keys(pw.active).filter(k => k !== 'TWIN' && pw.active[k] > 0);
  if (!pw.active[kind] && timed.length >= MAX_BOONS) return false;
  pw.active[kind] = BOON_DEFS[kind].dur;
  return true;
}
export function stepPowers(pw, dt, paddle, onCatch) {
  for (const k of Object.keys(pw.active)) {
    if (k === 'TWIN') continue;
    pw.active[k] -= dt; if (pw.active[k] <= 0) delete pw.active[k];
  }
  for (const cap of pw.capsules) {
    cap.y += cap.vy * dt;
    if (cap.y > PADDLE_Y - 12 && cap.y < PADDLE_Y + 26 && Math.abs(cap.x - paddle.x) <= paddle.w / 2 + cap.r) {
      cap.dead = true; if (onCatch) onCatch(cap.kind);
    }
    if (cap.y > 730) cap.dead = true;
  }
  pw.capsules = pw.capsules.filter(c => !c.dead);
  // LANCE: straight shots upward from the keel while active
  if (pw.active.LANCE > 0) {
    pw.lanceTimer -= dt;
    if (pw.lanceTimer <= 0) { pw.lanceTimer = 0.24; pw.shots.push({ x: paddle.x - 22, y: PADDLE_Y - 14, vy: -760 }); pw.shots.push({ x: paddle.x + 22, y: PADDLE_Y - 14, vy: -760 }); }
  }
  for (const s of pw.shots) { s.y += s.vy * dt; if (s.y < 50) s.dead = true; }
  pw.shots = pw.shots.filter(s => !s.dead);
}
// SHRAPNEL FALL: shards dropped by destroyed plates, gravity-driven.
export function spawnShrapnel(pw, rng, x, y) {
  const n = rng.int(2, 3);
  // bornY + armDrop: a shard only bites after falling clear of its own plate,
  // so it strikes the row BELOW instead of exploding inside the wreckage.
  for (let i = 0; i < n; i++) { const sy = y + rng.range(6, 16); pw.shrapnel.push({ x: x + rng.range(-26, 26), y: sy, bornY: sy, vx: rng.range(-55, 55), vy: rng.range(30, 110), rot: rng.range(0, 6.28), vr: rng.range(-7, 7), r: 8 }); }
}
export function stepShrapnel(pw, dt) {
  for (const s of pw.shrapnel) { s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt; if (s.y > 730) s.dead = true; }
  pw.shrapnel = pw.shrapnel.filter(s => !s.dead);
}
