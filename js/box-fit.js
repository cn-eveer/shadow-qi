'use strict';
/* ================= The hit box of an ordinary attack ends where its drawing ends (1.8.8; owner: 'sometimes it's longer than it looks when you see the hitbox') =================
   js/box-shapes.js (made by tools/qa/box-shapes.sh, read off the drawing itself) has a row for every attack whose box and picture did not agree: per live frame a few boxes round what is drawn inside the old box's reach.
   So a blow never reaches further than before and never further than it looks. Attacks without a row already agree. Lyra's spells, shots and Hohen's stones have their own boxes; supers: js/super-hit.js. */
let BX_ON = true;
const BX_C = {}, BX_KEY = (a, mv) => (a.taMode && a.key === 'salary' ? a.taMode + ':' : '') + a.key + '|' + (mv.label || mv.id);
/* which hit of the move, and how many frames into it */
function bxAt(a, mv) { const H = mv.kHits; if (H && H.length > 1) { let i = 0; for (let k = 0; k < H.length; k++) if (H[k].su <= a.mf) i = k; return [i, a.mf - H[i].su]; } return [0, a.mf - (mv.startup || 0)]; }
function bxRow(key) { if (key in BX_C) return BX_C[key]; const T = typeof BOX_SHAPES !== 'undefined' && BOX_SHAPES[key]; if (!T) return BX_C[key] = null;
  return BX_C[key] = T.map(r => r && { c0: r[0], L: r[1].split(',').flatMap(z => { const m = /^(\d+)\*(.*)$/.exec(z), n = (m ? m[2] : z).split(' ').filter(Boolean).map(Number), B = []; for (let i = 0; i < n.length; i += 4) B.push(n.slice(i, i + 4)); return Array(m ? +m[1] : 1).fill(B); }) }); }
/* the fitted boxes of this frame; null = this attack keeps its own */
function bxBoxes(a, mv, hb) { if (!BX_ON || mv.super) return null; const T = bxRow(BX_KEY(a, mv)); if (!T) return null; const [i, n] = bxAt(a, mv), R = T[Math.min(i, T.length - 1)]; if (!R || !R.L.length || n < R.c0) return null;
  if (hb) mv.bxMid = (hb.y0 + hb.y1) / 2; /* (who ducks it is decided as before: by the height of its own box) */ const d = a.facing; let B = R.L[clamp(n - R.c0, 0, R.L.length - 1)].map(([x, w, y, h]) => { const p = a.x + d * x, q = a.x + d * (x + w); return { x0: Math.min(p, q), x1: Math.max(p, q), y0: Math.max(0, a.y + y), y1: Math.max(2, a.y + y + h) }; });
  if (hb && !mv.kGrab) B = B.map(b => ({ ...b, x0: Math.max(b.x0, hb.x0 - 4), x1: Math.min(b.x1, hb.x1 + 4) })).filter(b => b.x1 - b.x0 > 1); // (never further than its own box)
  if (mv.kGrab && typeof lbContact === 'function') { const c = lbContact(a), f = Math.max(...B.map(b => d > 0 ? b.x1 - a.x : a.x - b.x0)); if (B.length && f < c) { const b = B.reduce((u, b) => (d > 0 ? b.x1 > u.x1 : b.x0 < u.x0) ? b : u); if (d > 0) b.x1 = a.x + c; else b.x0 = a.x - c; } } // (a throw always reaches a body it is touching)
  return B; }
/* how far in front it reaches when it comes out (js/string-reach.js: how close a string's next blow has to step in) */
function bxReach(a, mv) { const T = BX_ON && bxRow(BX_KEY(a, mv)), R = T && T[0]; if (!R || !R.L.length) return null; return Math.max(0, ...R.L.slice(0, 4).flat().map(b => b[0] + b[1])); }
/* a super that has caught them goes on hitting them wherever they are held, but its box no longer runs on into the empty stage behind them: it ends with its light or with the body it holds */
const BX_HOLD = 24;
function bxHeld(a, o, mv, hb, boxes) { const S = mv.sr; if (!BX_ON || !S || !S.got) return [hb, boxes]; const hu = hurtbox(o, true); if (!hu) return [hb, boxes]; const d = a.facing;
  S.got = false; let L; try { L = sshBoxes(a); } finally { S.got = true; } if (!L) return [hb, boxes];
  const end = d > 0 ? Math.max(hu.x0 + BX_HOLD, a.x + 30, ...L.map(b => b.x1)) : Math.min(hu.x1 - BX_HOLD, a.x - 30, ...L.map(b => b.x0)), cut = b => d > 0 ? { ...b, x1: Math.min(b.x1, end) } : { ...b, x0: Math.max(b.x0, end) }, ok = b => b.x1 - b.x0 > 1;
  const h = cut(hb), P = boxes ? boxes.map(cut).filter(ok) : null; return ok(h) && (!P || P.length) ? [h, P] : [hb, boxes]; }
/* the devil's chain and Lyra's flying fist stop at the body they strike: so does their box */
const BX_STOP = { 'Hell Chain': 1, 'Spirit Fist': 2 }; // (1 = as soon as it reaches them, 2 = once it has struck)
function bxStop(a, o, mv, hb, boxes) { const k = BX_ON && BX_STOP[mv.label]; if (!k || k === 2 && !a.hitConnected) return [hb, boxes]; const hu = hurtbox(o, true); if (!hu || hu.y0 > hb.y1 || hu.y1 < hb.y0) return [hb, boxes]; const d = a.facing, end = d > 0 ? hu.x0 + BX_HOLD : hu.x1 - BX_HOLD;
  const cut = b => d > 0 ? { ...b, x1: Math.min(b.x1, end) } : { ...b, x0: Math.max(b.x0, end) }, ok = b => b.x1 - b.x0 > 1, P = boxes ? boxes.map(cut).filter(ok) : null, h = cut(hb); return ok(h) && (!P || P.length) ? [h, P] : [hb, boxes]; }
