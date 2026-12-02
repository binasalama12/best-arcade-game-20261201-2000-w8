// main.js — fixed-step 60 Hz loop, sharp canvas resize, ?shot staging, autopilot for shots, screen flow.
import { W, H } from './config.js';
import { makeGame, stepGame, startPlay } from './gamecore.js';
import { render } from './render.js';
import { makeInput } from './input.js';
import { makeAudio } from './audio.js';
import { stageShot } from './shots.js';
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 88);
const shot = params.get('shot');
const g = makeGame(seed);
g.audio = makeAudio();
const input = makeInput(canvas);
if (shot) stageShot(g, shot, seed);
function autopilot(dt) {
  // simple shot-mode pilot: keel chases the lowest orb
  if (!g.orbs.length) return;
  let o = g.orbs[0]; for (const b of g.orbs) if (b.y > o.y) o = b;
  const dx = o.x - g.paddle.x;
  g.paddle.x += Math.max(-900 * dt, Math.min(900 * dt, dx));
}
let last = performance.now(), acc = 0;
const STEP = 1 / 60;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000; last = now;
  if (dt > 0.25) dt = 0.25;
  // screenshot staging runs at half speed so the staged moment is what gets captured
  acc += shot ? dt * 0.5 : dt;
  while (acc >= STEP) {
    acc -= STEP;
    if (input.consume('pause') && g.screen === 'play') g.paused = !g.paused;
    if (g.screen === 'title' && (input.state.enter || input.state.clicked)) { g.audio.unlock(); startPlay(g); }
    else if (g.screen === 'over' && (input.state.enter || input.state.restart)) { startPlay(g); }
    input.state.enter = false; input.state.restart = false; input.state.clicked = false;
    if (shot && g.screen === 'play') autopilot(STEP);
    stepGame(g, shot ? { left: false, right: false, mouseX: null } : input.state, STEP);
  }
  render(ctx, g);
}
requestAnimationFrame(frame);
