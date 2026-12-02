// paddle.js — the forge keel: mouse/arrow movement, dynamic SPAN width, field clamping.
import { W, PADDLE_W, PADDLE_W_WIDE, PADDLE_Y } from './config.js';
export function makePaddle() { return { x: W / 2, y: PADDLE_Y, w: PADDLE_W, targetX: W / 2 }; }
export function paddleWidth(spanActive) { return spanActive ? PADDLE_W_WIDE : PADDLE_W; }
export function stepPaddle(p, input, dt, spanActive) {
  p.w = paddleWidth(spanActive);
  const speed = 980;
  if (input.left) p.x -= speed * dt;
  if (input.right) p.x += speed * dt;
  if (input.mouseX !== null && input.mouseX !== undefined) p.x += (input.mouseX - p.x) * Math.min(1, dt * 22);
  const half = p.w / 2;
  p.x = Math.max(half + 4, Math.min(W - half - 4, p.x));
}
