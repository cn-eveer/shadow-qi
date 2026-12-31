'use strict';
/* ================= The warning before a super's first blow (1.8.6) =================
   One language for everybody, from the end of the flash to the first blow, in the fighter's own colour (js/super-rules.js decides which): a thin streak along the floor = jump over them,
   a hairline at face height = crouch, a pool of light on the floor = get out of it. Fighters whose own look already draws it (SC_OWN) are left alone. Drawing only. */
const SC_ON = true, SC_OWN = ['ninja', 'brawler', 'staff', 'psychic', 'gunman', 'kappa', 'miles', 'alchemist'];
const SC_COL = { ninja: '#b4c2ec', gunman: '#ffd27a', paladin: '#ffe9a0', salary: '#fff4ea', kagu: '#ffb347', mirai: '#8ff0ff', tamer: '#dff6ff', kanade: '#ffd0f0', kourai: '#ffd95a', alchemist: '#ffe2a0' };
function scCue(f, front) {
  const m = f.state === 'attack' && f.move, S = m && m.super && m.sr; if (!SC_ON || !S || S.raw || game.superFlash || (SC_OWN.includes(f.key) && !m.lv1 && !/^afCannon/.test(m.id))) return;
  const first = (m.kHits && m.kHits.length ? m.kHits[0].su : m.startup) + (f.pre || 0) - f.mf; if (first < -2) return;
  const u = clamp(1 - first / SR_REACT, 0, 1), k = Math.min(1, 0.3 + u), a = first < 0 ? 0.5 + first * 0.2 : 1, col = SC_COL[f.key] || '#ffffff';
  ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = col;
  if (S.a === 'jump' && !front) { const x0 = f.x + S.dir * 30, L = S.dir * 260 * k, y = GROUND - 6; ctx.globalAlpha = 0.6 * a; ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo(x0 + L * 0.7, y - 4, x0 + L, y); ctx.quadraticCurveTo(x0 + L * 0.7, y + 3, x0, y); ctx.fill(); }
  else if (S.a === 'duck' && front) { const y = GROUND - 118, x0 = f.x + S.dir * 40, L = S.dir * 250 * k; ctx.globalAlpha = 0.65 * a; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + L * 0.8, y - 1.1); ctx.lineTo(x0 + L, y); ctx.lineTo(x0 + L * 0.8, y + 1.1); ctx.fill(); }
  else if (S.a === 'step' && !front) { ctx.translate(S.x, GROUND + 1); ctx.scale(1, 0.12); ctx.globalAlpha = 0.34 * k * a; ctx.beginPath(); ctx.arc(0, 0, 62, 0, 7); ctx.fill(); ctx.globalAlpha = 0.9 * k * a; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 62, 0.1, Math.PI - 0.1); ctx.stroke(); }
  ctx.restore(); }
{ const b = knBack; knBack = function (f) { const r = b.apply(this, arguments); if (f) scCue(f, false); return r; }; }
{ const b = knFront; knFront = function (f) { const r = b.apply(this, arguments); if (f) scCue(f, true); return r; }; }
/* Casey and Kourai: the shared rays and the wall of glow behind a super give way to a quiet darkening, like the other thirteen. */
const SC_CALM = f => f && (f.key === 'kanade' || f.key === 'kourai');
{ const b = drawFighter; drawFighter = function (f) { if (!SC_CALM(f)) return b.apply(this, arguments); const k = f.kSupT; f.kSupT = 0; try { return b.apply(this, arguments); } finally { f.kSupT = k; } }; }
{ const b = drawSpecSuperBG; drawSpecSuperBG = function () { const HH = fighters.filter(f => SC_CALM(f) && f.kSupT > 0).map(f => [f, f.kSupT]); for (const [f] of HH) f.kSupT = 0; try { b.apply(this, arguments); } finally { for (const [f, v] of HH) f.kSupT = v; }
  for (const [, v] of HH) { ctx.save(); ctx.fillStyle = `rgba(6,4,18,${0.34 * Math.min(1, v / 10)})`; ctx.fillRect(-30, -30, W + 60, H + 60); ctx.restore(); } }; }
drawAura = function () {}; // (the old oval halo round a body in a counter stance: gone for all fifteen)
