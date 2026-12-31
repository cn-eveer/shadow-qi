'use strict';
/* ================= The hit box of a super is what it draws (1.8.6; owner: 'properly make the hit box for the supers so we can evade properly, not just a simple box within the range') =================
   Until a super has touched somebody, its blows hit only where its light is at that moment: a few boxes per SSH_STEP frames, read off the drawing itself (js/super-shapes.js, made by tools/qa/super-shapes.sh).
   The H view shows them. The answer of each super (js/super-answers.js) and guarding work as before; once it has touched somebody the rest connects as before.
   Not in here: Hohen's Magnum Opus / Grand Opus (a real boulder, a real circle). */
let SSH_ON = true;
const SSH_CELL = 20, SSH_STEP = 6, SSH_AT = [120, 220, 320, 420, 540], SSH_LUM = 105, SSH_FILL = .4, SSH_MAX = 6;
const SSH_USE = id => !['alOpus', 'alOpusMax'].includes(id);
const SSH_THIN = ['kLv3', 'lyraPrism', 'jeBarrage', 'jeNoon']; // (single lines of light: a cell counts from a tenth)
const SSH_DARK = ['ninja']; // (his supers are cuts and bodies of black shadow: solid counts as well as bright)
const SSH_NOBG = ['kLv3', 'kLv3Air']; // (their red sky is scenery)
const SSH_C = {};
function sshRow(id, gap) { const T = typeof SUPER_SHAPES !== 'undefined' && SUPER_SHAPES[id]; if (!T) return null; const k = id + gap; if (SSH_C[k]) return SSH_C[k]; const L = []; for (const z of T[gap][1].split(',')) { const m = /^(\d+)\*(.*)$/.exec(z), B = (m ? m[2] : z).split(' ').filter(Boolean).map(r => [...r].map(c => parseInt(c, 36))); for (let i = m ? +m[1] : 1; i > 0; i--) L.push(B); } return SSH_C[k] = { c0: T[gap][0], L }; }
/* the boxes of a super that has touched nobody yet, at this frame (null = it has no shape of its own) */
const sshId = m => m.taForm && SUPER_SHAPES[m.id + '_' + m.taForm] ? m.id + '_' + m.taForm : m.id; // (Tanaka possessed draws other supers: js/tanaka-forms.js)
function sshBoxes(f) { const m = f.state === 'attack' && f.move, S = m && m.super && m.sr; if (!SSH_ON || !S || S.got || S.raw || typeof SUPER_SHAPES === 'undefined' || !SUPER_SHAPES[m.id]) return null; const sid = sshId(m);
  const d = Math.max(60, ((S.a === 'step' ? S.x : S.px) - S.x0) * S.dir), A = Object.keys(SUPER_SHAPES[sid]).map(Number); let g = A[0]; for (const a of A) if (Math.abs(a - d) < Math.abs(g - d)) g = a;
  const R = sshRow(sid, g), i = Math.floor((f.mf - R.c0) / SSH_STEP); if (i < 0) return []; const L = R.L[Math.min(i, R.L.length - 1)], z = d / g;
  return L.map(([x, y, w, h]) => { const a = S.x0 + S.dir * x * SSH_CELL * z, b = S.x0 + S.dir * (x + w) * SSH_CELL * z; return { x0: Math.min(a, b), x1: Math.max(a, b), y0: y * SSH_CELL, y1: (y + h) * SSH_CELL }; }); }
const sshTouch = (f, d) => { const B = sshBoxes(f); if (!B) return true; const hu = hurtbox(d, false); return !!hu && B.some(b => overlap0(b, hu)); };
{ const base = drawHitboxDebug; drawHitboxDebug = function () { const r = base.apply(this, arguments); for (const f of fighters) { const m = f.state === 'attack' && f.move; if (!m || !m.super || m.hitbox || f.hidden || !m.kHits && f.mf <= m.startup || m.kHits && !m.kHits.some(h => f.mf >= h.su && f.mf <= h.su + 2)) continue; for (const b of sshBoxes(f) || []) drawHitBox(b, '255,70,70', 0.3, 0.95); } return r; }; } // (Hohen's air supers test their blows themselves)
