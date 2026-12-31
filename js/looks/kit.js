'use strict';
/* LOOK KIT: a drawing-only layer for the "ideal" looks. LOOK[key] = { pose(e, p), bg(e), fx(e), mute: true|[labels] , hop }.
   e.* is in the fighter's own coordinates: x forward (+), y up, origin at his feet on the floor (so airborne: draw at e.y + ...). */
const LOOK = {}; const LK = (() => {
const RAD = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const eo = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3), ei = k => Math.pow(clamp(k, 0, 1), 2), ss = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const back = k => { k = clamp(k, 0, 1) - 1; return 1 + k * k * (2.7 * k + 1.7); };
const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const c = () => ctx;
const path = (pts, close) => { const x = ctx; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); if (close) x.closePath(); };
const smooth = (pts, close) => { const x = ctx, n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; x.beginPath(); if (close) { const s = m(pts[n - 1], pts[0]); x.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); x.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } } else { x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n - 1; i++) { const q = m(pts[i], pts[i + 1]); x.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } x.lineTo(pts[n - 1][0], pts[n - 1][1]); } };
/* FILM LIGHT (owner: 'not cheap, professional, cool'): bright colours are LIGHT: no cartoon outline, a soft halo of their own colour (added light) and a hairline highlight;
   dark or dull colours are MATTER: a thin darker edge only. ST.on = false brings the outlined sticker look back. */
const ST = { on: true, halo: 1 }, LUM = {}; const lum = q => { if (typeof q !== 'string' || q[0] !== '#') return 0; if (LUM[q] != null) return LUM[q]; const h = q.length === 4 ? q.slice(1).split('').map(x => x + x).join('') : q.slice(1, 7), v = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); return LUM[q] = Math.max(...v) / 255 * (0.35 + 0.65 * (0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]) / 255 + 0.35 * (Math.max(...v) - Math.min(...v)) / 255); };
const finish = (col, ol, w) => { const L = lum(col); ctx.lineJoin = 'round';
  if (!ST.on) { if (ol) { ctx.strokeStyle = ol; ctx.lineWidth = w * 2; ctx.stroke(); } if (col) { ctx.fillStyle = col; ctx.fill(); } return; }
  if (L > 0.5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col; const a = ctx.globalAlpha; ctx.globalAlpha = a * 0.07 * ST.halo; ctx.lineWidth = w * 9; ctx.stroke(); ctx.globalAlpha = a * 0.13 * ST.halo; ctx.lineWidth = w * 4; ctx.stroke(); ctx.restore(); ctx.fillStyle = col; ctx.fill(); }
  else { if (ol) { ctx.strokeStyle = ol; ctx.lineWidth = Math.min(2.4, w * 0.9); ctx.stroke(); } if (col) { ctx.fillStyle = col; ctx.fill(); } } };
const poly = (pts, col, ol, w = 3) => { path(pts, true); finish(col, ol, w); };
const blob = (pts, col, ol, w = 3) => { smooth(pts, true); finish(col, ol, w); };
const line = (pts, w, col) => { path(pts); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
const curve = (pts, w, col) => { smooth(pts); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
const disc = (x, y, r, col, ol, w = 3) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, 7); finish(col, ol, w); };
const ell = (x, y, a, b, col, w) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, 7); if (w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); } else { ctx.fillStyle = col; ctx.fill(); } };
const at = (x, y, rot, fn, sx = 1, sy = sx) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy); fn(); ctx.restore(); };
const alpha = (a, fn) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a, 0, 1); fn(); ctx.restore(); };
/* a brush/ribbon/water stroke: pts = centre line, w = u => half width at u (0 tail .. 1 head), layers = [[scale, colour], ...] outermost first */
const stroke = (pts, w, layers) => { const n = pts.length; if (n < 2) return; const N = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; }), wf = typeof w === 'function' ? w : () => w;
  for (const [k, col, add] of layers) { const A = [], B = []; for (let i = 0; i < n; i++) { const h = Math.max(0, wf(i / (n - 1)) * k + (add || 0)); A.push([pts[i][0] + N[i][0] * h, pts[i][1] + N[i][1] * h]); B.push([pts[i][0] - N[i][0] * h, pts[i][1] - N[i][1] * h]); } path(A.concat(B.reverse()), true); ctx.fillStyle = col; ctx.fill(); } };
/* a circular arc as points (angles in degrees, 0 = forward, 90 = up) */
const arc = (x, y, rx, ry, a0, a1, n = 14) => { const r = []; for (let i = 0; i <= n; i++) { const a = mix(a0, a1, i / n) * RAD; r.push([x + Math.cos(a) * rx, y + Math.sin(a) * ry]); } return r; };
/* the way a joint has travelled over the last n frames, in the fighter's own coordinates (oldest first) */
const trail = (e, j, n = 8) => { const T = e.f.lkT || []; return T.slice(-n).filter(q => q.J[j]).map(q => [(q.X + q.d * q.J[j][0] - e.X) * e.d, q.J[j][1]]); };
const lerpP = (a, b, k) => { const o = { ...a }; for (const q of Object.keys(b)) if (typeof b[q] === 'number') o[q] = mix(a[q] || 0, b[q], k); return o; };
/* pose from keys [[frame, poseObj] ...] */
const keys = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerpP(K[i - 1][1], K[i][1], ss((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const P = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, x) => ({ t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, c: 0, hd: 0, ...(x || {}) });
return { ST, lum, RAD, clamp, mix, eo, ei, ss, back, rnd, path, poly, blob, line, curve, disc, ell, at, alpha, stroke, arc, trail, lerpP, keys, P };
})();
/* joints of a pose in the fighter's coordinates */
function lkJ(f, p, hu) { const J = solve(p), s = f.ch.scale || 1, r = {}; for (const k of ['sh', 'head', 'e1', 'h1', 'e2', 'h2', 'k1', 'f1', 'k2', 'f2', 'hip']) r[k] = [J[k][0] * s, (J[k][1] + (hu || 0)) * s + f.y]; return r; }
/* what is known about the fighter this frame */
function lkEnv(f) { const mv = f.state === 'attack' && f.move || null, o = srSeen(f, other(f)), su = mv ? (mv.startup || 0) : 0, ac = mv ? (mv.active || 0) : 0, rc = mv ? (mv.recovery || 0) : 0, pre = mv ? (f.pre || 0) : 0, tot = mv ? (mv.preTotal || mv.flPre || 0) : 0;
  const mf = mv ? f.mf : f.st || 0, t = mv ? Math.max(0, tot - pre) + mf : mf; // t = frames since the press, S = the frame the blow goes live
  if (f.lkMv !== mv) { f.lkMv = mv; f.lkHit = 0; f.lkX0 = f.x; f.lkY0 = f.y; }
  const S = su + tot, hb = mv && mv.hitbox && mf > su && mf <= su + ac ? mv.hitbox : null;
  return { f, o, mv, label: mv ? mv.label : null, id: mv ? mv.id : null, state: f.state, st: f.st, t, S, ac, rc, end: S + ac, live: !!mv && t > S && t <= S + ac, wind: mv && S ? LK.clamp(t / S, 0, 1) : 0, out: mv ? LK.clamp((S + ac + rc - t) / Math.max(1, rc), 0, 1) : 0,
    late: x => LK.clamp((S + ac + (x || 0) - t) / 6, 0, 1), hit: f.lkHit ? game.frame - f.lkHit : 0, hitKind: f.lkHitK, box: hb, dist: (o.x - f.x) * f.facing, oy: o.y, x0: (f.lkX0 - f.x) * f.facing, X: f.x, d: f.facing, y: f.y, vx: (f.vx || 0) * f.facing, vy: f.vy || 0, J: f.lkJ || lkJ(f, f.pose || POSES[f.ch.idle || 'idle'], f.hipUp), fr: game.frame, air: f.y > 0, crouch: !!(mv && mv.crouch) || f.state === 'crouch', awake: f.kAwake > 0, sup: !!(mv && mv.super), sr: mv && mv.sr ? { a: mv.sr.a, x: (mv.sr.x - f.x) * f.facing, miss: mv.sr.miss, got: mv.sr.got, far: !mv.sr.got && srFarOff(mv.sr, other(f).x), /* out of its reach: everything ends short of them */ px: mv.sr.px == null ? null : (mv.sr.px - f.x) * f.facing } : null }; }
const lkMuted = f => { const L = f && LOOK[f.key]; if (!L || !L.mute) return false; if (L.mute === true) return true; const m = f.move; return !!(m && L.mute.includes(m.label)); };
let LK_CUR = null;
{ const T = new Set(['ring', 'star', 'spark', 'smoke', 'puff', 'dust', 'speed', 'streak', 'slashx', 'ering', 'petal', 'ray', 'flare', 'glow', 'bolt']), base = parts.push; parts.push = function (...a) { const f = LK_CUR; if (f && lkMuted(f)) a = a.filter(p => !T.has(p.type)); return a.length ? base.apply(this, a) : this.length; }; } // (his old small sparks, rings and smoke)
{ const b = update; update = function (f) { const k = LK_CUR; LK_CUR = f; try { return b.apply(this, arguments); } finally { LK_CUR = k; } }; }
{ const b = applyHit; applyHit = function (a, d, h) { const k = LK_CUR; LK_CUR = a; try { const r = b.apply(this, arguments); if (a && a.move && (r === 'hit' || r === 'block' || r === 'armor')) { a.lkHit = game.frame - 1; a.lkHitK = r; a.lkMv = a.move; } return r; } finally { LK_CUR = k; } }; }
for (const n of ['drawWindFX', 'drawTellFX', 'drawSmear', 'drawReachFX', 'drawSpinFX', 'drawHeavyFX', 'tailArcFX', 'drawChargeGauge']) { const b = eval(n); const w = function (f) { return lkMuted(f) ? undefined : b.apply(this, arguments); }; eval(n + ' = w'); } // (the old thin overlays)
/* the pose: last word around drawBody, only for the body itself (its afterimages follow) */
let LKF_NOW = null; const flatT = col => new Proxy({}, { get: () => col }), RIM_T = flatT('#eef0ff');
{ const b = drawBody; drawBody = function (key, pose, x, y, face, hu, o) { const f = LKF_NOW, L = f && LOOK[key]; if (!f || key !== f.key || !L || !pose) return b.apply(this, arguments); if (o && (o.tint || o.alpha) && o.alpha < 0.5 && (L.noGhost ?? true)) return;
  const ghost = o && (o.tint || o.ghost || o.col || (o.alpha != null && o.alpha < 1)); let p = pose, h = hu;
  if (L.pose) { if (!f.lkE || f.lkEf !== game.frame) { f.lkE = lkEnv(f); f.lkEf = game.frame; } let q = l3Show(f, L.pose, f.lkE, pose); if (q && L.upright && f.lkE.sup && q.t > L.upright) q = { ...q, t: L.upright }; /* (a person never crawls through a super) */ if (q) { p = q; h = q.hu != null ? q.hu : f.y > 0 ? hu : hipFor(q); } }
  if (!ghost) { f.lkJ = lkJ(f, p, h); const T = f.lkT = f.lkT || []; if (!T.length || T[T.length - 1].fr !== game.frame) { T.push({ fr: game.frame, X: f.x, d: f.facing, J: f.lkJ }); if (T.length > 24) T.shift(); } }
  const kp = f.pose, kh = f.hipUp; f.pose = p; f.hipUp = h; try { if (!ghost && LK.ST.on && f.state !== 'down' && !(typeof thOf === 'function' && (f.thS || thOf(f))) && Math.abs(x - (f.x + (f.animDX || 0))) < 1.5) { const w = L.rimW || 1.8; b.call(this, key, p, x - w, y - w * .9, face, h, { ...(o || {}), tint: L.rimT || RIM_T, alpha: 1 }); }; return b.call(this, key, p, x, y, face, h, o); } finally { f.pose = kp; f.hipUp = kh; } }; }
{ const b = drawFighter; drawFighter = function (f) { const k = LKF_NOW; LKF_NOW = f && LOOK[f.key] ? f : null; try { return b.apply(this, arguments); } finally { LKF_NOW = k; } }; }
const lkLayer = (f, n) => { const L = f && LOOK[f.key]; if (!L || !L[n] || f.hidden || (f.state === 'attack' && f.move && f.move.id === 'l3fail')) return; const e = lkEnv(f); ctx.save(); ctx.translate(f.x + (f.animDX || 0), GROUND); ctx.scale(f.facing, -1); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; try { if (window.LT_GRAB) LT_GRAB(!!(f.move && (f.move.grab || f.move.kGrab))); if (n === 'fx') ltSuper(f, n, true); L[n](e); if (n === 'bg') ltSuper(f, n, true); if (window.LT_GRAB) LT_GRAB(false); } catch (x) { if (!f.lkErr) { f.lkErr = 1; setTimeout(() => { throw x; }); } } finally { ltSuper(f, n, false); ctx.restore(); } };
{ const b = knBack; knBack = function (f) { b(f); lkLayer(f, 'bg'); }; }   // behind both fighters
{ const b = knFront; knFront = function (f) { b(f); lkLayer(f, 'fx'); }; } // in front of both fighters
// the old flame column round a fighter is off: every look brings its own light
{ const b = drawFlameAura; drawFlameAura = function () { if (LKF_NOW) return; return b.apply(this, arguments); }; }
