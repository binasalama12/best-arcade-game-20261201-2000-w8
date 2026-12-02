// ball.js — orb physics: motion, wall/paddle bounce, magnet curve, anti-stall, trail.
import { W, HUD_H, ORB_R, PADDLE_Y } from './config.js';
export function makeOrb(x, y, vx, vy) { return { x, y, vx, vy, r: ORB_R, trail: [], alive: true }; }
export function orbSpeed(orb) { return Math.hypot(orb.vx, orb.vy); }
export function setOrbSpeed(orb, speed) {
  const s = orbSpeed(orb) || 1; orb.vx = orb.vx / s * speed; orb.vy = orb.vy / s * speed;
}
function antiStall(orb, speed) {
  // keep a minimum vertical component so the orb never loops flat forever
  const minVy = speed * 0.28;
  if (Math.abs(orb.vy) < minVy) { orb.vy = (orb.vy < 0 ? -1 : 1) * minVy; setOrbSpeed(orb, speed); }
}
export function stepOrb(orb, dt, paddle, magnet, speed, onPaddle) {
  orb.trail.push({ x: orb.x, y: orb.y });
  if (orb.trail.length > 12) orb.trail.shift();
  if (magnet && orb.vy > 0) {
    // curve toward the paddle centre while falling
    const dx = paddle.x - orb.x;
    orb.vx += dx * 3.2 * dt; setOrbSpeed(orb, speed);
  }
  orb.x += orb.vx * dt; orb.y += orb.vy * dt;
  if (orb.x < orb.r + 4) { orb.x = orb.r + 4; orb.vx = Math.abs(orb.vx); }
  if (orb.x > W - orb.r - 4) { orb.x = W - orb.r - 4; orb.vx = -Math.abs(orb.vx); }
  if (orb.y < HUD_H + orb.r) { orb.y = HUD_H + orb.r; orb.vy = Math.abs(orb.vy); }
  // paddle bounce: angle comes from hit position on the keel
  if (orb.vy > 0 && orb.y + orb.r >= PADDLE_Y && orb.y - orb.r <= PADDLE_Y + 18 &&
      Math.abs(orb.x - paddle.x) <= paddle.w / 2 + orb.r) {
    const t = Math.max(-1, Math.min(1, (orb.x - paddle.x) / (paddle.w / 2)));
    const ang = t * 1.05; // radians from vertical
    orb.vx = Math.sin(ang) * speed; orb.vy = -Math.cos(ang) * speed;
    orb.y = PADDLE_Y - orb.r - 1;
    if (onPaddle) onPaddle();
  }
  antiStall(orb, speed);
}
