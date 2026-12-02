// shots.js — deterministic screenshot staging using the game's own rules (damageCell, serveOrb, descend).
import { buildFormation, descend } from './field.js';
import { serveOrb, damageCell, addFloater } from './gamecore.js';
import { activateBoon, spawnCapsule, spawnShrapnel } from './powers.js';
import { makeRng } from './random.js';
export function stageShot(g, mode, seed) {
  const rng = makeRng(seed * 31 + 7);
  g.screen = 'play'; g.paused = false;
  if (mode === 'play') {
    g.round = 2; g.field = buildFormation(g.rng, 2); g.score = 0; g.lives = 3; g.descentIn = 11;
    const cells = g.field.cells.filter(c => c.alive);
    // destroy ~35% through the real damage path, then set a readable mid-wave score
    for (let i = 0; i < cells.length; i += 3) { const c = cells[i]; while (c.alive) damageCell(g, c, 'shot'); }
    g.score = 3320; g.hi = 3320; g.chain = 3; g.mult = 3; g.powers.shrapnel = [];
    g.orbs = []; const o = serveOrb(g, 620, 430, -0.4); o.vx = -170; o.vy = -390;
    g.paddle.x = 600;
    spawnCapsule(g.powers, rng, 830, 360); g.powers.capsules[0].y = 360;
    spawnShrapnel(g.powers, rng, 420, 250);
    addFloater(g, 500, 300, '+120', false, '#ffffff');
  } else if (mode === 'risk') {
    g.round = 3; g.field = buildFormation(g.rng, 3); g.lives = 2; g.descentIn = 14; g.score = 6840; g.hi = 6840;
    g.chain = 12; g.mult = 7;
    activateBoon(g.powers, 'MAGNET'); activateBoon(g.powers, 'TWIN');
    g.orbs = [];
    const a = serveOrb(g, 380, 190, -0.5); a.vx = -180; a.vy = -360;
    const b = serveOrb(g, 900, 230, 0.5); b.vx = 190; b.vy = -330;
    g.paddle.x = 640;
    addFloater(g, 640, 250, '+2800 CORE!', true, '#ffd94d');
    addFloater(g, 430, 330, '+280', false, '#ffffff');
    spawnShrapnel(g.powers, rng, 700, 210);
  } else if (mode === 'late') {
    g.round = 7; g.field = buildFormation(g.rng, 7); g.lives = 1; g.score = 9210; g.hi = 9210;
    // keep >=85% intact: only nick a few plates
    const cells = g.field.cells.filter(c => c.alive);
    for (let i = 0; i < 4 && i < cells.length; i++) { const c = cells[i * 7]; if (c.hp > 1) c.hp--; }
    for (let i = 0; i < 2; i++) descend(g.field); // lowest plates hover just above the danger line
    g.descentIn = 2; g.chain = 4; g.mult = 4;
    activateBoon(g.powers, 'SPAN'); activateBoon(g.powers, 'LANCE'); activateBoon(g.powers, 'MAGNET');
    g.orbs = []; const o = serveOrb(g, 520, 470, -0.45); o.vx = -190; o.vy = -380;
    g.paddle.x = 520;
    addFloater(g, 760, 420, '+160', false, '#ffffff');
  } else if (mode === 'over') {
    g.round = 6; g.field = buildFormation(g.rng, 6); g.score = 0; g.lives = 1;
    const cells = g.field.cells.filter(c => c.alive);
    for (let i = 0; i < cells.length; i += 2) { const c = cells[i]; while (c.alive) damageCell(g, c, 'shot'); }
    g.score = 14720; g.hi = 14720; g.lives = 0; g.orbs = []; g.powers.shrapnel = [];
    g.screen = 'over'; g.overCause = 'THE FORMATION LANDED ON THE KEEL';
  }
}
