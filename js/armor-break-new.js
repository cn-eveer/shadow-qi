'use strict';
/* ================= four NEW armor breaks (1.8.4, owner: 'new moves means think of new moves from pose'; the council's picks, made for this game) =================
   Tetsu  → → + J  Iron Brow 鉄額       chest arched, both fists thrown behind him, then the whole body whips down over a deep lunge and the forehead goes in; he sags to one knee
   Lyra   → → + U  Crystal Oar 晶櫂     her feet touch down, the long staff trails behind her, one flat rowing sweep brings the crystal into the belly; its weight pulls her over
   Kappa  → → + I  Shell Gate 甲門      he turns his back, hops in and slams the shell into them, one eye over his shoulder; then he tips over on his rear, holding his dish
   Jesse  ← ← + I  Breech Lance 双筒    both revolvers in one line, the rear one braced on the belly, one double blast from a long lunge; the recoil skids her back on her heels, arms wide
   All: a body blow (guarded standing or crouching), ONE hit, as fast as their own I (1.8.7; the pose keys below are written for a strike on frame 6 and are stretched: abT), 40F recovery, -28 on guard, goes through armor. The hit box is the drawn part (abnBox: worked out from the strike pose).
   A dash (Tetsu, Kappa: at most ABN step px, frames 1-6) never touches someone who is off the floor. Pose keys: [frame since the press, pose]; the last one eases back into the stance.
   The recovery is three pictures, not one frozen pose. Loaded after armor-break.js (the frames), before armor-break-looks.js (cracks, glint, the armor falling apart). */
const abnP = (t, hd, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, ex) => ({ t, hd, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, c: 0, tw: 0, pt: 0, za1: 0, za2: 0, zl1: 0, zl2: 0, ...(ex || {}) });
const ABN = {
  'Iron Brow': { step: 84, dmg: 48, hit: 4, at: 'brow', ja: '鉄額', box: 'brow',
    K: [[3, abnP(-24, 16, -58, -96, -78, -112, 62, 4, -30, -52)], [6, abnP(58, -34, -104, -112, -92, -120, 88, -4, -52, -62)], [16, abnP(62, -34, -108, -118, -96, -124, 90, -6, -54, -64)],
      [25, abnP(70, -12, 14, 4, -8, -4, 96, -8, -30, -98)], [34, abnP(58, 4, 24, 8, 8, -10, 96, -8, -22, -104)], [46, abnP(36, -10, 40, 14, 60, 18, 88, -6, -26, -92)]] },
  'Crystal Oar': { step: 0, dmg: 36, hit: 4, at: 'tip', ja: '晶櫂', box: 'staff',
    K: [[3, abnP(-10, 12, -58, -80, -30, -72, 70, 10, -34, -52, { sx: 0 })], [4.5, abnP(4, 0, 8, 20, -10, 12, 74, 6, -40, -56, { sx: -118 })], [6, abnP(22, -12, 66, 68, 44, 66, 84, -4, -50, -62, { sx: 0 })], [16, abnP(24, -12, 68, 70, 48, 68, 85, -5, -52, -62, { sx: 0 })],
      [26, abnP(48, -24, 52, 40, 34, 30, 76, -10, -34, -60, { sx: 0 })], [38, abnP(54, -16, 46, 33, 30, 24, 70, -18, -28, -66, { sx: 0 })], [47, abnP(34, -12, 40, 38, 24, 30, 54, -10, -22, -44, { sx: 0 })]] },
  'Shell Gate': { step: 84, dmg: 52, hit: null, at: 'shell', ja: '甲門', box: 'shell', flip: true,
    K: [[3, abnP(44, -30, 60, 130, 50, 120, 92, -34, 40, -80)], [6, abnP(22, -6, 40, 100, 30, 96, 62, 40, -24, -34)], [16, abnP(18, -4, 44, 104, 34, 100, 64, 42, -26, -36)],
      [24, abnP(-14, 6, 120, 60, 100, 40, 84, 70, 56, 30, { hu: 24 })], [31, abnP(-34, 14, 150, 172, 120, 150, 112, 84, 84, 50, { hu: 14 })], [38, abnP(-30, 10, 152, 176, 122, 154, 96, 60, 104, 78, { hu: 14 })], [47, abnP(10, 0, 60, 110, 40, 90, 92, -30, 60, -70, { hu: 24 })]] },
  'Breech Lance': { step: 42, dmg: 34, hit: 6, at: 'guns', ja: '双筒', box: 'blast',
    K: [[3, abnP(-10, 8, -36, 60, -52, 40, 74, -8, -14, -50)], [6, abnP(24, -14, 84, 90, 34, 98, 80, -4, -52, -62)], [13, abnP(20, -12, 86, 92, 36, 98, 80, -4, -52, -62)],
      [18, abnP(-22, 14, 104, 122, -70, -104, 46, 22, 4, -26)], [28, abnP(-26, 16, 74, 60, -86, -118, 44, 26, 2, -30)], [38, abnP(-12, 6, 40, 20, -50, -60, 40, 4, -10, -36)], [47, abnP(14, -4, 26, 30, -10, 10, 40, -6, -22, -40)]] },
};
const ABN_C = [...'t hd a1u a1l a2u a2l l1u l1l l2u l2l'.split(' ')], ABN_END = 57, ABN_TURN = 45; // (the kappa turns round to them again as he gets up)
for (const [n, R] of Object.entries(ABN)) for (const [, p] of R.K) p.hu = p.hu == null ? null : p.hu;
function abnMix(p, q, k) { const o = { ...p }; for (const c of ABN_C) o[c] = (p[c] || 0) + ((q[c] || 0) - (p[c] || 0)) * k; const h = x => x.hu != null ? x.hu : hipFor(x); o.hu = p.hu != null || q.hu != null ? h(p) + (h(q) - h(p)) * k : null; o.sx = (p.sx || 0) + ((q.sx || 0) - (p.sx || 0)) * k; return o; }
function abnAt(R, t, from) { // the pose t frames after the press (t counts the move's own clock, so a hit pause holds it)
  const K = R.K; if (t <= K[0][0]) { const k = Math.max(0, t / K[0][0]); return abnMix(from, K[0][1], 1 - (1 - k) * (1 - k)); }
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const k = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return abnMix(K[i - 1][1], K[i][1], i === 1 ? k * k : k * k * (3 - 2 * k)); }
  const k = Math.min(1, (t - K[K.length - 1][0]) / (ABN_END - K[K.length - 1][0])); return abnMix(K[K.length - 1][1], from, k * k * (3 - 2 * k)); }
const abT = (m, t) => { const S = m.abS || m.startup; return t < S ? t * 6 / S : t - S + 6; };
function abnPose(f) { const m = f.move, R = ABN[m.abNew], q = abnAt(R, abT(m, f.mf), m.abFrom); if (m.sxNow !== undefined || f.key === 'psychic') m.sxNow = q.sx; return q; }
const ABN_STRIKE = {};
function abnBox(n, ch) { // [near, far, low, high] in front of the user: the drawn part on the frames it can hit
  const R = ABN[n]; if (ABN_STRIKE[n]) return ABN_STRIKE[n]; const p = R.K[1][0] === 4.5 ? R.K[2][1] : R.K[1][1], J = solve(p), h = hipFor(p), s = ch.scale || 1, up = y => (y + h) * s; let b;
  if (R.box === 'brow') b = [0, (J.head[0] + SEG.HEAD + 8) * s, up(J.head[1]) - 26, up(J.head[1]) + 20];
  else if (R.box === 'staff') b = [30, (J.h1[0] + 122 + LY_STAFF_PLUS) * s, up(J.h1[1]) - 16, up(J.h1[1]) + 18];
  else if (R.box === 'shell') b = [0, (Math.abs(J.sh[0]) * 0 + 40) * s, up(J.sh[1] / 2) - 28, up(J.sh[1] / 2) + 28];
  else b = [20, (J.h1[0] + 100) * s, up(J.h1[1]) - 20, up(J.h1[1]) + 20];
  return ABN_STRIKE[n] = b.map(Math.round); }
const abnReach = m => m.abBox[1];
function abnFrame(f, o, mf) {
  const m = f.move, R = ABN[m.abNew], dir = f.facing, S = m.abS || m.startup, X = S - 6; f.vx = 0;
  if (mf >= 1 + X && mf <= S && R.step) { const gap = (o.x - f.x) * dir, room = Math.max(0, gap - Math.max(46, abnReach(m) - 14)), v = Math.min(14, R.step - (m.abWent || 0), o.y > 8 ? 14 : room); if (v > 0 && gap > 0) { m.abWent = (m.abWent || 0) + v; f.x = clamp(f.x + dir * v, WALL_L, WALL_R); if (mf % 2) dustAt(f.x - dir * 12, false); } }
  if (mf === 1) sfx(f.key === 'gunman' ? 'draw' : 'charge'); if (mf === S) { sfx(f.key === 'gunman' ? 'shot' : 'swing'); if (f.key === 'gunman') game.shake = Math.max(game.shake, 4); }
  if (f.key === 'gunman' && mf > S + 5 && mf <= S + 13) { f.x = clamp(f.x - dir * 3, WALL_L, WALL_R); if (mf % 3 === 0) dustAt(f.x + dir * 16, false); } // (the recoil: she skids 24 px)
  if (f.key === 'kappa' && mf === 31 + X) { sfx('land'); dustAt(f.x, true); }
  if (f.key === 'psychic' && mf === 27 + X) dustAt(f.x + dir * 120, false);
  if (mf < S || mf > S + (m.active || 0) - 1 || f.hitConnected) return;
  m.dbgBox = boxOf(f, m.abBox); m.dbgParts = null; m.dbgBoxMf = mf; // (the H view shows it)
  if (R.step >= 84 && o.y > 8 && !(o.state === 'knock')) return; // (a dash: jumped over)
  selfPunch(f, o, { box: m.abBox, dmg: R.dmg, stun: 20, bstun: 12, push: 2.4, hitstop: 11, gdrain: 12, label: m.abNew, height: 'mid', heavy: true, ...(R.hit == null ? { kd: true, kdVx: 7, kdVy: 5 } : {}) }); }
for (const [k, name, from] of [['brawler', 'Iron Brow', 'Qi Scoop'], ['psychic', 'Crystal Oar', 'Crystal Shard'], ['kappa', 'Shell Gate', 'Water Cannon'], ['gunman', 'Breech Lance', "Make 'em Dance"]]) {
  AB_NEW[k] = { from, name, at: ABN[name].at, make: (f, o) => { f.facing = Math.sign(o.x - f.x) || f.facing; return { id: 'ab_' + k, label: name, abNew: name, abFrom: { ...(f.pose || POSES.idle), hu: null, sx: 0 }, abBox: abnBox(name, f.ch), active: 10, dmg: ABN[name].dmg, wind: 'idle', pose: 'idle', poseFn: k === 'kappa' ? null : f2 => abnPose(f2), onFrame: abnFrame, push: 2.4, bstun: 12, stun: 20, hitstop: 11, gdrain: 12 }; } };
  AB[k][name] = [-27, ABN[name].hit == null ? null : ABN[name].hit + 1]; LABEL_JA[name] = ABN[name].ja; if (HEIGHTS[k]) HEIGHTS[k][name] = 'mid'; if (SPEC[k] && SPEC[k].HT) SPEC[k].HT[name] = 'mid'; }
for (const T of [HEIGHTS.salary, SPEC.salary && SPEC.salary.HT]) if (T) T['Rush Hour Kick'] = T['Halo Fist'] = T['Savage Maul'] = 'mid'; for (const l of ['Rush Hour Kick', 'Savage Maul']) OVH_EXEMPT.add(l); // (Tanaka: same animation, a body blow now)
// ---- what only these four draw
let KP_PEEK = false; // (js/draw-fighters.js: the kappa looks back over his shoulder)
const abnLive = f => f && f.state === 'attack' && f.move && f.move.abNew ? f.move : null;
function abnFX(f) { const m = abnLive(f); if (!m) return; const t = f.mf - (m.abS || m.startup), d = f.facing, b = m.abBox, y = GROUND - f.y - (b[2] + b[3]) / 2; if (t < 0 || t > 11) return; const k = t / 11, a = 1 - k * k;
  ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'miter'; ctx.translate(f.x + d * b[1], y); ctx.scale(d, 1);
  const jag = (L, w) => { for (const [ww, c] of [[w + 4, 'rgba(120,12,22,.95)'], [w, '#fff']]) { ctx.lineWidth = ww; ctx.strokeStyle = c; ctx.beginPath(); L.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); } };
  const e = 10 + 46 * Math.min(1, (t + 1) / 5);
  if (m.abNew === 'Iron Brow') { jag([[2, -12], [e * 0.5, -26], [e * 0.45, -34], [e, -52]], 3); jag([[4, 0], [e * 0.4, 5], [e * 0.6, -5], [e * 1.15, 2]], 3.6); jag([[2, 12], [e * 0.45, 24], [e * 0.5, 36], [e * 0.9, 50]], 3); }
  else if (m.abNew === 'Crystal Oar') { ctx.lineWidth = 9 * a + 1; ctx.strokeStyle = 'rgba(190,150,255,.55)'; ctx.beginPath(); ctx.ellipse(-b[1], 0, b[1] - 6, 20, 0, 0.02, Math.PI * (0.5 + 0.45 * (1 - k)), false); ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#fff'; ctx.stroke(); for (let i = -1; i <= 1; i++) jag([[0, i * 5], [e * 0.4, i * 16 - 4], [e * 0.75, i * 26]], 2.6); } // (the flat sweep, seen from the side)
  else if (m.abNew === 'Shell Gate') { for (const s of [-1, 1]) { ctx.lineWidth = 5 * a + 1; ctx.strokeStyle = 'rgba(180,240,255,.9)'; ctx.beginPath(); ctx.moveTo(0, s * 18); ctx.quadraticCurveTo(e * 0.5, s * 30, e * 0.9, s * (34 + 20 * k)); ctx.stroke(); } jag([[0, -16], [e * 0.4, -10], [e * 0.35, 2], [e * 0.8, 8]], 3.4); jag([[0, 8], [e * 0.4, 20], [e * 0.7, 26]], 2.8); }
  else { ctx.translate(-78 * (f.ch.scale || 1), 0); const L = 104 * Math.min(1, (t + 2) / 3) * (1 - 0.3 * k), P = [[0, -5], [L * 0.35, -20], [L * 0.4, -10], [L * 0.8, -26], [L * 0.72, -8], [L, 0], [L * 0.72, 8], [L * 0.8, 26], [L * 0.4, 10], [L * 0.35, 20], [0, 5]]; ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(120,12,22,.95)'; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(210,205,200,.5)'; ctx.beginPath(); ctx.arc(L * 0.3, -14 - 26 * k, 9 + 10 * k, 0, 6.3); ctx.stroke(); }
  ctx.restore(); }
{ const base = drawFighter; drawFighter = function (f) { const r = base.apply(this, arguments); if (abnLive(f)) abnFX(f); return r; }; }
