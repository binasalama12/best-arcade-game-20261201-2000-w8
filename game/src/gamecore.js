// gamecore.js — state machine: screens, score, combo chain, lives, rounds, collisions, floaters, game over cause.
import { ORB_SPEED, DESCENT_EVERY, CELL_SCORE, CORE_SCORE, DANGER_Y, PADDLE_Y } from './config.js';
import { buildFormation, descend, touchesDanger, clearBottomRow, aliveCount, HEX_W } from './field.js';
import { makeOrb, stepOrb } from './ball.js';
import { makePaddle, stepPaddle } from './paddle.js';
import { makePowers, spawnCapsule, activateBoon, stepPowers, spawnShrapnel, stepShrapnel } from './powers.js';
import { makeRng } from './random.js';

export function makeGame(seed) {
  const g = {
    rng: makeRng(seed), screen: 'title', score: 0, hi: 0, lives: 3, round: 1,
    chain: 0, mult: 1, field: null, orbs: [], paddle: makePaddle(), powers: makePowers(),
    floaters: [], descentIn: DESCENT_EVERY, overCause: '', attract: 0, paused: false, time: 0,
    serveTimer: 0,
  };
  g.field = buildFormation(g.rng, 1);
  return g;
}
export function orbSpeedFor(g) { return ORB_SPEED * Math.pow(1.06, g.round - 1); }
export function serveOrb(g, x, y, ang) {
  const sp = orbSpeedFor(g);
  const a = ang !== undefined ? ang : g.rng.range(-0.6, 0.6);
  const orb = makeOrb(x !== undefined ? x : g.paddle.x, y !== undefined ? y : PADDLE_Y - 30, Math.sin(a) * sp, -Math.cos(a) * sp);
  g.orbs.push(orb); return orb;
}
export function startPlay(g) {
  g.screen = 'play'; g.score = 0; g.lives = 3; g.round = 1; g.chain = 0; g.mult = 1;
  g.field = buildFormation(g.rng, 1); g.orbs = []; g.powers = makePowers(); g.floaters = [];
  g.descentIn = DESCENT_EVERY; serveOrb(g);
}
export function addFloater(g, x, y, text, big, color) { g.floaters.push({ x, y, text, big: !!big, color: color || '#ffd94d', life: big ? 1.4 : 0.9 }); }
export function damageCell(g, cell, cause) {
  if (!cell.alive) return 0;
  cell.hp--; cell.flash = 0.12;
  if (cell.hp > 0) return 0;
  cell.alive = false;
  g.chain++; g.mult = Math.min(9, Math.max(1, g.chain));
  const base = cell.core ? CORE_SCORE : CELL_SCORE;
  const pts = base * g.mult;
  g.score += pts; if (g.score > g.hi) g.hi = g.score;
  addFloater(g, cell.x, cell.y + g.field.offsetY, '+' + pts, cell.core, cell.core ? '#ffd94d' : '#ffffff');
  // SHRAPNEL FALL: a plate smashed by orb/lance rains steel shards onto plates
  // below. A plate finished BY shrapnel drops no new shards — one rain per break,
  // which keeps the cascade readable instead of wiping the whole wall at once.
  if (cause !== 'shrapnel') spawnShrapnel(g.powers, g.rng, cell.x, cell.y + g.field.offsetY);
  if (g.rng.chance(0.16)) spawnCapsule(g.powers, g.rng, cell.x, cell.y + g.field.offsetY);
  if (g.audio) g.audio.breakCell(cell.core);
  return pts;
}
function cellHit(g, x, y, r) {
  // circle vs hex plate approximated by centre distance
  for (const c of g.field.cells) {
    if (!c.alive) continue;
    const cy = c.y + g.field.offsetY;
    const dx = x - c.x, dy = y - cy;
    if (dx * dx + dy * dy < (r + HEX_W / 2 - 6) * (r + HEX_W / 2 - 6)) return c;
  }
  return null;
}
function loseLife(g, cause) {
  g.lives--; if (g.audio) g.audio.lose();
  g.chain = 0; g.mult = 1;
  if (g.lives <= 0) { g.screen = 'over'; g.overCause = cause || 'THE FORGE KEEL WAS LOST'; if (g.audio) g.audio.over(); return; }
  g.orbs = []; serveOrb(g);
}
export function stepGame(g, input, dt) {
  g.time += dt;
  for (const f of g.floaters) { f.y -= 34 * dt; f.life -= dt; }
  g.floaters = g.floaters.filter(f => f.life > 0);
  for (const c of g.field.cells) if (c.flash > 0) c.flash -= dt;
  if (g.screen !== 'play' || g.paused) return;
  stepPaddle(g.paddle, input, dt, g.powers.active.SPAN > 0);
  // descent pressure
  g.descentIn -= dt;
  if (g.descentIn <= 3.05 && g.descentIn + dt > 3.05 && g.audio) g.audio.warn();
  if (g.descentIn <= 0) {
    g.descentIn = DESCENT_EVERY; descend(g.field);
    if (touchesDanger(g.field)) {
      clearBottomRow(g.field);
      addFloater(g, 640, DANGER_Y - 30, 'FORMATION LANDED! -1 LIFE', true, '#ff4747');
      loseLife(g, 'THE FORMATION LANDED ON THE KEEL');
      if (g.screen !== 'play') return;
    }
  }
  stepPowers(g.powers, dt, g.paddle, (kind) => {
    if (g.audio) g.audio.boon();
    addFloater(g, g.paddle.x, PADDLE_Y - 44, kind === 'TWIN' ? 'TWIN ORB!' : kind + '!', false, '#2ee6c8');
    if (kind === 'TWIN' && g.orbs.length === 1) { const o = g.orbs[0]; const t = serveOrb(g, o.x, o.y, 0.7); t.vx = -o.vx; }
    activateBoon(g.powers, kind);
  });
  // LANCE shots damage plates
  for (const s of g.powers.shots) { const c = cellHit(g, s.x, s.y, 6); if (c && !s.dead) { s.dead = true; damageCell(g, c, 'lance'); } }
  g.powers.shots = g.powers.shots.filter(s => !s.dead);
  // shrapnel damages plates it falls onto (1 HP)
  stepShrapnel(g.powers, dt);
  for (const s of g.powers.shrapnel) {
    if (s.dead || s.y - s.bornY < 44) continue; // not armed until clear of its own plate
    const c = cellHit(g, s.x, s.y, 2);
    if (c) { s.dead = true; damageCell(g, c, 'shrapnel'); }
  }
  g.powers.shrapnel = g.powers.shrapnel.filter(s => !s.dead);
  // orbs
  const speed = orbSpeedFor(g);
  for (const orb of g.orbs) {
    if (!orb.alive) continue;
    stepOrb(orb, dt, g.paddle, g.powers.active.MAGNET > 0, speed, () => { g.chain = 0; g.mult = 1; if (g.audio) g.audio.bounce(); });
    const c = cellHit(g, orb.x, orb.y, orb.r);
    if (c) {
      const cy = c.y + g.field.offsetY;
      if (Math.abs(orb.x - c.x) > Math.abs(orb.y - cy)) orb.vx = -orb.vx; else orb.vy = -orb.vy;
      damageCell(g, c, 'orb');
    }
    if (orb.y > 726) orb.alive = false;
  }
  const before = g.orbs.length;
  g.orbs = g.orbs.filter(o => o.alive);
  if (before > 0 && g.orbs.length === 0) { loseLife(g, 'THE ORB FELL INTO THE FORGE'); if (g.screen !== 'play') return; }
  if (aliveCount(g.field) === 0) {
    g.round++; g.field = buildFormation(g.rng, g.round); g.descentIn = DESCENT_EVERY;
    g.orbs = []; serveOrb(g); addFloater(g, 640, 330, 'ROUND ' + g.round, true, '#2ee6c8');
  }
}
