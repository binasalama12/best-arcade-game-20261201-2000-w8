// render.js — all canvas drawing: workshop backdrop, hex plates, orb, keel, capsules, floaters, HUD, title/game-over.
import { W, H, HUD_H, DANGER_Y, PADDLE_Y, PADDLE_H, PALETTE as P, BOON_DEFS } from './config.js';
import { HEX_W, HEX_H, hexPath } from './field.js';
function txt(ctx, s, x, y, size, color, align, bold) {
  ctx.font = (bold === false ? '' : 'bold ') + size + 'px Arial, sans-serif';
  ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function pad6(n) { return String(Math.max(0, Math.floor(n))).padStart(6, '0'); }
export function drawHexIcon(ctx, x, y, s, color) { hexPath(ctx, x, y, s, s * 0.86); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = '#101216'; ctx.lineWidth = 2; ctx.stroke(); }
export function render(ctx, g) {
  // dark star-forge workshop background with rivet seams
  ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = P.bg2;
  for (let x = 0; x < W; x += 160) ctx.fillRect(x, HUD_H, 3, H - HUD_H);
  ctx.fillStyle = 'rgba(87,200,255,0.05)'; ctx.fillRect(0, HUD_H, W, 4);
  // danger line
  ctx.strokeStyle = P.red; ctx.lineWidth = 3; ctx.setLineDash([16, 10]);
  ctx.beginPath(); ctx.moveTo(8, DANGER_Y); ctx.lineTo(W - 8, DANGER_Y); ctx.stroke(); ctx.setLineDash([]);
  txt(ctx, 'DANGER — FORMATION LANDING LINE', 14, DANGER_Y - 14, 15, P.red, 'left');
  drawField(ctx, g); drawShrapnel(ctx, g); drawCapsules(ctx, g); drawShots(ctx, g);
  drawPaddle(ctx, g); drawOrbs(ctx, g); drawFloaters(ctx, g);
  drawHUD(ctx, g);
  if (g.screen === 'title') drawTitle(ctx, g);
  if (g.screen === 'over') drawOver(ctx, g);
  if (g.paused && g.screen === 'play') { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H); txt(ctx, 'PAUSED', W / 2, 340, 54, P.white, 'center'); }
}
function drawField(ctx, g) {
  for (const c of g.field.cells) {
    if (!c.alive) continue;
    const y = c.y + g.field.offsetY;
    const col = c.core ? P.gold : (c.hp === 3 ? P.hp3 : c.hp === 2 ? P.hp2 : P.hp1);
    ctx.save();
    if (c.core) { ctx.shadowColor = P.gold; ctx.shadowBlur = 18; }
    hexPath(ctx, c.x, y, HEX_W - 4, HEX_H - 4);
    ctx.fillStyle = c.flash > 0 ? '#ffffff' : col; ctx.fill();
    ctx.shadowBlur = 0; ctx.strokeStyle = '#0d0f12'; ctx.lineWidth = 3; ctx.stroke();
    // steel plate detail: inner hex + rivets + HP pips
    hexPath(ctx, c.x, y, HEX_W - 26, HEX_H - 26); ctx.strokeStyle = 'rgba(16,18,22,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(16,18,22,0.65)';
    for (let i = 0; i < c.hp; i++) { ctx.beginPath(); ctx.arc(c.x - (c.hp - 1) * 9 + i * 18, y + 20, 4, 0, 7); ctx.fill(); }
    if (c.core) txt(ctx, 'CORE', c.x, y - 6, 17, '#4a3200', 'center');
    ctx.restore();
  }
}
function drawShrapnel(ctx, g) {
  for (const s of g.powers.shrapnel) {
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
    ctx.fillStyle = P.steel; ctx.strokeStyle = P.electric; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-9, 5); ctx.lineTo(0, -10); ctx.lineTo(9, 5); ctx.lineTo(0, 1); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
}
function drawCapsules(ctx, g) {
  for (const cap of g.powers.capsules) {
    const d = BOON_DEFS[cap.kind];
    ctx.save(); ctx.shadowColor = d.color; ctx.shadowBlur = 14;
    ctx.fillStyle = d.color; ctx.beginPath(); ctx.arc(cap.x, cap.y, cap.r, 0, 7); ctx.fill(); ctx.restore();
    ctx.strokeStyle = '#101216'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cap.x, cap.y, cap.r, 0, 7); ctx.stroke();
    txt(ctx, d.letter, cap.x, cap.y + 1, 22, '#101216', 'center');
  }
}
function drawShots(ctx, g) { ctx.fillStyle = P.amber; for (const s of g.powers.shots) ctx.fillRect(s.x - 3, s.y - 14, 6, 20); }
function drawPaddle(ctx, g) {
  const p = g.paddle;
  ctx.save(); ctx.shadowColor = P.electric; ctx.shadowBlur = 12;
  ctx.fillStyle = P.blue; ctx.fillRect(p.x - p.w / 2, PADDLE_Y, p.w, PADDLE_H); ctx.restore();
  ctx.fillStyle = P.steel; ctx.fillRect(p.x - p.w / 2, PADDLE_Y, p.w, 5);
  ctx.fillStyle = P.gold; ctx.beginPath(); ctx.arc(p.x, PADDLE_Y + 8, 6, 0, 7); ctx.fill();
}
function drawOrbs(ctx, g) {
  for (const o of g.orbs) {
    for (let i = 0; i < o.trail.length; i++) { const t = o.trail[i]; ctx.fillStyle = 'rgba(87,200,255,' + (i / o.trail.length * 0.3) + ')'; ctx.beginPath(); ctx.arc(t.x, t.y, o.r * 0.7, 0, 7); ctx.fill(); }
    ctx.save(); ctx.shadowColor = P.electric; ctx.shadowBlur = 18; ctx.fillStyle = '#eaf7ff'; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 7); ctx.fill(); ctx.restore();
    ctx.fillStyle = P.blue; ctx.beginPath(); ctx.arc(o.x - 3, o.y - 3, 4, 0, 7); ctx.fill();
  }
}
function drawFloaters(ctx, g) {
  for (const f of g.floaters) { ctx.globalAlpha = Math.max(0, Math.min(1, f.life)); txt(ctx, f.text, f.x, f.y, f.big ? 44 : 24, f.color, 'center'); ctx.globalAlpha = 1; }
}
function drawHUD(ctx, g) {
  ctx.fillStyle = P.panel; ctx.fillRect(0, 0, W, HUD_H);
  ctx.fillStyle = P.electric; ctx.fillRect(0, HUD_H - 3, W, 3);
  txt(ctx, 'SCORE ' + pad6(g.score), 16, 29, 30, P.white, 'left');
  txt(ctx, 'ROUND ' + g.round, W / 2, 29, 32, P.teal, 'center');
  txt(ctx, 'HI-SCORE ' + pad6(Math.max(g.hi, g.score)), W - 16, 29, 30, P.white, 'right');
  if (g.mult >= 2) { txt(ctx, 'x' + g.mult + ' COMBO', W - 16, 92, 42, P.amber, 'right'); txt(ctx, g.chain + ' chained', W - 16, 124, 20, P.amber, 'right'); }
  // bottom bar
  txt(ctx, 'LIVES', 16, H - 18, 22, P.white, 'left');
  for (let i = 0; i < g.lives; i++) drawHexIcon(ctx, 108 + i * 34, H - 18, 26, P.electric);
  const active = Object.keys(g.powers.active);
  let bx = 330;
  for (const k of active) { const d = BOON_DEFS[k]; if (!d) continue; const label = k === 'TWIN' ? 'TWIN ORB' : d.label + ' ' + Math.ceil(g.powers.active[k]) + 's'; txt(ctx, label, bx, H - 18, 20, d.color, 'left'); bx += ctx.measureText(label).width + 90; }
  const warn = g.descentIn <= 3 && g.screen === 'play';
  if (warn && Math.floor(g.time * 6) % 2 === 0) { /* blink handled by colour below */ }
  txt(ctx, 'NEXT DESCENT ' + Math.max(0, Math.ceil(g.descentIn)) + 's', W - 16, H - 18, 24, warn ? P.red : P.grey, 'right');
}
function drawTitle(ctx, g) {
  ctx.fillStyle = 'rgba(10,11,14,0.78)'; ctx.fillRect(0, 0, W, H);
  txt(ctx, 'STARFORGE', W / 2, 250, 92, P.steel, 'center'); txt(ctx, 'COLLAPSE', W / 2, 338, 92, P.electric, 'center');
  txt(ctx, 'Smash the steel hex wall — its own shrapnel finishes the plates below.', W / 2, 410, 26, P.white, 'center');
  txt(ctx, 'CLICK OR PRESS ENTER', W / 2, 480, 34, P.amber, 'center');
  txt(ctx, 'Mouse / arrows move the keel - P pauses', W / 2, 530, 22, P.grey, 'center');
}
function drawOver(ctx, g) {
  ctx.fillStyle = 'rgba(10,11,14,0.82)'; ctx.fillRect(0, 0, W, H);
  txt(ctx, 'GAME OVER', W / 2, 210, 84, P.red, 'center');
  txt(ctx, g.overCause || 'THE FORGE FELL SILENT', W / 2, 278, 26, P.white, 'center');
  txt(ctx, 'FINAL SCORE', W / 2, 350, 30, P.grey, 'center');
  txt(ctx, pad6(g.score), W / 2, 410, 76, P.gold, 'center');
  txt(ctx, 'ROUND REACHED ' + g.round + '    HI-SCORE ' + pad6(Math.max(g.hi, g.score)), W / 2, 478, 28, P.teal, 'center');
  txt(ctx, 'PRESS ENTER OR R TO PLAY AGAIN', W / 2, 548, 32, P.amber, 'center');
}
