// field.js — hexagonal steel plate formation: build per round, HP, cores, descent, danger check.
import { W, HUD_H, DESCENT_STEP, DANGER_Y } from './config.js';
export const HEX_W = 92, HEX_H = 78, GAP = 6;
export const COLS = 12;
export function rowsForRound(round) { return Math.min(7, 4 + Math.floor((round - 1) / 2)); }
export function buildFormation(rng, round) {
  const rows = rowsForRound(round);
  const totalW = COLS * (HEX_W + GAP);
  const x0 = (W - totalW) / 2 + HEX_W / 2;
  const y0 = HUD_H + 52;
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < COLS; c++) {
      // hex packing: odd rows shifted half a plate
      const x = x0 + c * (HEX_W + GAP) + (r % 2 ? (HEX_W + GAP) / 2 : 0);
      if (x > W - 50) continue;
      let hp = 1;
      const roll = rng.next();
      const hp3cap = Math.min(0.34, 0.08 + round * 0.035);
      if (roll < hp3cap) hp = 3; else if (roll < hp3cap + 0.34) hp = 2;
      const core = rng.chance(0.07);
      if (core) hp = Math.max(hp, 2);
      cells.push({ col: c, row: r, x, y: y0 + r * (HEX_H - 14), hp, maxHp: hp, core, alive: true, flash: 0 });
    }
  }
  return { cells, offsetY: 0, rows };
}
export function cellRadius() { return HEX_W / 2; }
export function descend(field) { field.offsetY += DESCENT_STEP; }
export function lowestAliveY(field) {
  let m = -Infinity;
  for (const c of field.cells) if (c.alive) m = Math.max(m, c.y + field.offsetY + HEX_H / 2);
  return m;
}
export function touchesDanger(field) { return lowestAliveY(field) >= DANGER_Y; }
export function clearBottomRow(field) {
  let maxRow = -1;
  for (const c of field.cells) if (c.alive) maxRow = Math.max(maxRow, c.row);
  let n = 0;
  for (const c of field.cells) if (c.alive && c.row === maxRow) { c.alive = false; n++; }
  return n;
}
export function aliveCount(field) { return field.cells.filter(c => c.alive).length; }
export function hexPath(ctx, x, y, w, h) {
  const hw = w / 2, hh = h / 2;
  ctx.beginPath();
  ctx.moveTo(x - hw, y); ctx.lineTo(x - hw / 2, y - hh); ctx.lineTo(x + hw / 2, y - hh);
  ctx.lineTo(x + hw, y); ctx.lineTo(x + hw / 2, y + hh); ctx.lineTo(x - hw / 2, y + hh);
  ctx.closePath();
}
