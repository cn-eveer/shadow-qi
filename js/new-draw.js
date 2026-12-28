'use strict';
/* ================= Kagura and Mirai: how they are drawn (the design they were given: A — the wandering swordsman, the hoodie girl) =================
   Both draw on the game's skeleton (solve → J) with the brush helpers (seg, dot, foot, mid). What a move shows besides the pose — the sword drawn or sheathed, the flame on
   the blade, the jets on the boots, the glow of the gauntlet — is read from the fighter being drawn (NF.cur, set by drawFighter below). */
NF.cur = null; NF.openingFlame = 0.9; // (the opening's group shot has no fighter to read: Kagura's blade burns steadily there)
{ const base = drawFighter; drawFighter = function (f) { const keep = NF.cur; NF.cur = f; try { return base.apply(this, arguments); } finally { NF.cur = keep; } }; }
// a palette that never fails: a ghost or flash tint gives the colour for everything, a missing entry falls back
const nfPal = (C, def) => new Proxy({}, { get: (_, k) => { const v = C[k]; return typeof v === 'string' ? v : def[k]; } });
const NF_DEF = { kagu: CHARS.kagu.colors, mirai: CHARS.mirai.colors };
const nfFlick = (t, k) => 0.75 + 0.25 * Math.sin(t * 0.35 + k * 1.7);

/* ---- which blow of the move is showing, and how far through it ---- */
// → { l: the blow's name, i: its number, d: frames since it became active (negative: still winding up), act: how long it is active, mv }
function nfAct(f) {
  if (!f || f.state !== 'attack' || !f.move) return null;
  const mv = f.move, mf = f.mf || 0;
  if (mv.kPower) return { l: 'Power-up', i: 0, n: 1, d: mf - 48, act: 8, mv };
  if (mv.parryInto) return { l: f.key === 'kagu' ? 'Lantern Stance' : 'Holo Shield (stance)', i: 0, n: 1, d: mf - (mv.startup || 0), act: mv.active || 10, mv }; // (the parry's stance, before the answer)
  if (mv.kHits && mv.kHits.length) { const H = mv.kHits; let i = 0;
    for (let q = 1; q < H.length; q++) if (mf >= H[q].su - 1 - Math.min(6, Math.max(2, H[q].su - H[q - 1].su - 2))) i = q;
    let i0 = i, i1 = i; while (i0 > 0 && H[i0 - 1].l === H[i].l) i0--; while (i1 < H.length - 1 && H[i1 + 1].l === H[i].l) i1++; // (a cut that lands several times is ONE blow: one swing, one name)
    const h = H[i0], e = H[i1]; return { l: h.l || mv.label, i, n: H.length, d: mf - (h.su - 1), act: e.su - h.su + (typeof e.act === 'number' ? e.act : 8), mv, sup: !!mv.super }; }
  return { l: mv.label, i: 0, n: 1, d: mf - (mv.startup || 0), act: mv.active || 2, mv, normal: true };
}
const nfRad = d => d * Math.PI / 180, nfEase = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const nfBump = (d, a, b, c) => d < -a ? 0 : d < 0 ? nfEase((d + a) / a) : d <= b ? 1 : Math.max(0, 1 - (d - b) / c); // rises over a frames to the hit, holds b, falls over c

/* ---------------------------------------------------------------- Kagura: the katana ---------------------------------------------------------------- */
// every blow's own path for the blade. Angles in degrees: 0 = straight ahead, 90 = straight up, 180 = behind, negative = below.
//   a: [from, to] a cut (the blade sweeps, a crescent of fire follows) · k: how flat the sweep is (1 = an upright arc; 0.2 = a level cut, seen edge-on)
//   th: a thrust (a lance of fire) · hold: held still · sheath: the blade stays in the scabbard · iai: it leaves the scabbard only as it cuts · fire: how much flame
const KG_SW = {
  'Tip Thrust': { th: 6 }, 'Shin Reap': { a: [-150, -20], k: 0.5 }, 'Kesa Cut': { a: [118, -40] }, 'Body Reap': { a: [188, -4], k: 0.26 },
  'Low Thrust': { th: -38 }, 'Foot Cut': { a: [-160, -30], k: 0.6 }, 'Rising Wind': { a: [-72, 100] }, 'Grass Reap': { a: [-165, -25], k: 0.6 },
  'Air Thrust': { th: -30 }, 'Air Reap': { a: [160, -25], k: 0.45 }, 'Helm Splitter': { a: [128, -62] }, 'Air Sweep': { a: [200, -150], k: 0.75 },
  'Rising Cut': { a: [-64, 106] }, 'Through Cut': { a: [190, 0], k: 0.3 }, 'Reverse Kesa': { a: [-42, 122] },
  'First Form: Running Bonfire': { a: [-128, 24], k: 0.7 }, 'Second Form: Drawn Fire': { a: [-168, 8], k: 0.22, fire: 1.2, iai: true },
  'Layered Flames 1': { a: [124, -44] }, 'Layered Flames 2': { a: [-48, 128] },
  'Fourth Form: Creeping Fire': { th: -10 }, 'Fifth Form: Fire Pillar': { a: [-84, 96], fire: 1.3 },
  'Lantern Stance': { hold: 84 }, 'Sixth Form: Lantern Return': { a: [84, -34] },
  'Bonfire Moon 1': { a: [180, -180], k: 0.3, fire: 1.2 }, 'Bonfire Moon 2': { a: [112, -44] },
  'Eighth Form: Chasing Ember': { th: 2, fire: 1.3 }, 'Chasing Stance': { hold: 60 },
  'Leaping Spark 1': { a: [132, -72] }, 'Leaping Spark 2': { a: [-70, 110] },
  'Dripping Fire (dive)': { th: -52, fire: 1.2 }, 'Tenth Form: Dripping Fire': { a: [60, -58] },
  'Spark Turn (wheel)': { hold: 60, fire: 1.2 }, 'Eleventh Form: Spark Turn': { a: [104, -52] },
  'Lantern Cut 1': { a: [-168, 8], k: 0.22, iai: true }, 'Lantern Cut 2': { a: [-48, 128] }, 'Lantern Cut 3': { a: [180, -180], k: 0.3 }, 'Lantern Cut 4': { a: [124, -44] }, 'Ten Thousand Blossoms': { a: [130, -60], fire: 1.6 },
  'Falling Lantern 1': { a: [128, -62] }, 'Falling Lantern 2': { th: -52 }, 'Landing Lantern': { a: [60, -58] }, 'Blossom Landing': { a: [130, -60], fire: 1.6 },
  'Lantern 1': { a: [-168, 8], k: 0.22, iai: true }, 'Lantern 2': { a: [-42, 122] }, 'Lantern 3': { a: [188, -4], k: 0.26 }, 'Lantern 4': { th: 6 }, 'Lantern 5': { a: [124, -44] }, 'Lantern 6': { a: [-48, 128] },
  'Lantern 7': { a: [180, -180], k: 0.3 }, 'Lantern 8': { a: [-150, -20], k: 0.5 }, 'Lantern 9': { a: [-72, 100] }, 'Lantern 10': { th: 2 }, 'Lantern 11': { a: [112, -44] }, 'Scarlet Sky': { sheath: true },
  'Hilt Ram': { sheath: true }, 'Mantle Burst': { a: [130, -60], fire: 1.5 }, 'Power-up': { hold: 88, fire: 1.5 },
};
// where the blade is now: null = in the scabbard; else { th, k, es (which side the edge is), fire, trail }
function kgBlade(f, o) {
  if (o.flash) return null;
  if (!f) return o.armed ? { th: nfRad(28), k: 1, es: -1, fire: NF.openingFlame } : null;
  if (f.key !== 'kagu') return null;
  const pw = f.kAwake > 0, eng = !!f.kgFlame || !!(f.state === 'attack' && f.move && f.move.kgFlamed), fm = eng ? 1.7 : 1 + (0.54 / (typeof KG_FLAME !== 'undefined' ? KG_FLAME.need : 7)) * (f.kgHits || 0); // (each hit landed warms the blade; eng: the katana is engulfed — see the flame rule in new-style.js)
  if (f.state === 'guard' || f.state === 'blockstun') return { th: nfRad(82), k: 1, es: -1, fire: eng ? 1.9 : pw ? 1.2 : 0.3, eng };
  if (f.state === 'win') return { th: nfRad(-34), k: 1, es: -1, fire: 0.5 };
  const A = nfAct(f);
  if (!A) return (pw || eng) && !['hitstun', 'knock', 'down', 'getup', 'ko', 'stunned'].includes(f.state) ? { th: nfRad(eng ? -30 : -38), k: 1, es: -1, fire: eng ? 1.9 : 1.1, eng } : null; // (the mantle: carried drawn and low, burning)
  const S = KG_SW[A.l]; if (!S) return { th: nfRad(20), k: 1, es: -1, fire: 0.5 };
  if (S.sheath) return null;
  const fire = (S.fire || 1) * (A.normal ? 0.75 : A.sup ? 1.25 : 1) * (pw ? 1.35 : 1) * fm, d = A.d;
  if (S.hold != null) return { th: nfRad(S.hold), k: 1, es: -1, fire, eng }; // (1.8.4: held upright, the edge looks at the opponent; it looked back at him)
  if (S.th != null) return { th: nfRad(S.th), k: 1, es: -1, fire, eng, trail: d >= -2 ? { thrust: true, al: d <= A.act ? 1 : Math.max(0, 1 - (d - A.act) / 7), grow: nfEase((d + 2) / 3) } : null };
  if (S.iai && d < -4) return null;
  const k = S.k == null ? 1 : S.k, s = nfEase((d + 4) / 5), th = S.a[0] + (S.a[1] - S.a[0]) * s;
  const held = Math.max(1, A.act - 2); // (a cut that lands several times: the crescent stays lit while it is still cutting)
  // which side the edge is on (1.8.4): it leads the cut; a level reap is seen with the edge down; after a rising cut he turns the wrist and the edge comes round to the opponent
  const es = k < 0.8 ? (Math.cos(nfRad(th)) >= 0 ? -1 : 1) : S.a[1] < S.a[0] ? -1 : d <= held + 1 ? 1 : 1 - 2 * nfEase((d - held - 1) / 6);
  return { th: nfRad(th), k, es, fire, eng,
    trail: d >= -4 ? { t0: nfRad(S.a[0] + (S.a[1] - S.a[0]) * nfEase((d - held) / 8)), t1: nfRad(th), k, al: d <= held ? 1 : Math.max(0, 1 - (d - held) / 9) } : null };
}
const KG_BL = 62; // the blade's length
const KG_THRUST_LONG = false; // (the thrust's fire lance used to run 46 px past the blade, where no box is)
// the flame colours of a palette: the rim, the body, the white-hot core
const kgFire = c => { const blue = /^#[0-6]/.test(c.flame || '#f'); return blue ? ['90,150,255', '130,200,255', '235,248,255'] : ['255,70,24', '255,150,50', '255,240,196']; };
function kgTrail(h, T, fire, c) { // the crescent a cut leaves: brightest at the blade, burning away from the tail
  const [rim, body, core] = kgFire(c), R = 12 + KG_BL, r0 = R * 0.42, t = globalT;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (T.thrust) { const ux = Math.cos(T.t1), uy = Math.sin(T.t1), L = (KG_BL * 0.95 + (KG_THRUST_LONG ? 46 * fire : 0)) * T.grow, /* (1.7.16, owner: hit box = drawing: the lance of fire ends at the blade tip, the box ends there) */ b = [h[0] + ux * 14, h[1] + uy * 14], tip = [b[0] + ux * L, b[1] + uy * L], nx = -uy, ny = ux;
    for (const [w, col, a] of [[13 * fire, rim, 0.28], [8 * fire, body, 0.5], [3.4 * fire, core, 0.9]]) { ctx.fillStyle = `rgba(${col},${a * T.al})`; ctx.beginPath(); ctx.moveTo(b[0] + nx * w, b[1] + ny * w); ctx.quadraticCurveTo(b[0] + ux * L * 0.5 + nx * w * 0.8, b[1] + uy * L * 0.5 + ny * w * 0.8, tip[0], tip[1]); ctx.quadraticCurveTo(b[0] + ux * L * 0.5 - nx * w * 0.8, b[1] + uy * L * 0.5 - ny * w * 0.8, b[0] - nx * w, b[1] - ny * w); ctx.closePath(); ctx.fill(); }
    for (let i = 0; i < 2; i++) { const q = 0.45 + i * 0.3, cx = b[0] + ux * L * q, cy = b[1] + uy * L * q, rr = (9 + i * 5) * fire * T.grow; ctx.strokeStyle = `rgba(${body},${0.6 * T.al})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy, rr * 0.35, rr, T.t1, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore(); return; }
  const span = T.t1 - T.t0, N = Math.max(3, Math.ceil(Math.abs(span) / 0.16)), P = q => { const a = T.t0 + span * q; return [Math.cos(a), Math.sin(a) * T.k]; };
  for (let i = 0; i < N; i++) { const q0 = i / N, q1 = (i + 1) / N, p0 = P(q0), p1 = P(q1), al = T.al * (0.12 + 0.88 * Math.pow(q1, 1.6));
    for (const [ra, rb, col, a] of [[R * (0.9 - 0.34 * q1), R * 1.04, rim, 0.32], [R * (0.94 - 0.2 * q1), R * 1.0, body, 0.5], [R * 0.9, R * 0.98, core, 0.75 * q1]]) {
      ctx.fillStyle = `rgba(${col},${a * al})`; ctx.beginPath(); ctx.moveTo(h[0] + p0[0] * ra, h[1] + p0[1] * ra); ctx.lineTo(h[0] + p0[0] * rb, h[1] + p0[1] * rb); ctx.lineTo(h[0] + p1[0] * rb, h[1] + p1[1] * rb); ctx.lineTo(h[0] + p1[0] * ra, h[1] + p1[1] * ra); ctx.closePath(); ctx.fill(); }
    if (i % 2 === 0) { const hgt = (7 + 9 * nfFlick(t, i)) * fire, back = P(Math.max(0, q0 - 0.5 / N)); // a tongue of flame licking off the rim, bent back along the cut
      ctx.fillStyle = `rgba(${body},${0.55 * al})`; ctx.beginPath(); ctx.moveTo(h[0] + p0[0] * R, h[1] + p0[1] * R); ctx.quadraticCurveTo(h[0] + p1[0] * (R + hgt * 0.4), h[1] + p1[1] * (R + hgt * 0.4), h[0] + back[0] * (R + hgt), h[1] + back[1] * (R + hgt)); ctx.lineTo(h[0] + p1[0] * R, h[1] + p1[1] * R); ctx.closePath(); ctx.fill(); } }
  ctx.restore();
}
function kgKatana(h, B, c) { // the katana in hand (redrawn 1.8.4): a long bound grip, a round guard, a collar, a slim single-edged blade that bends toward its back, a slanted point, a temper line. Fire burns BEHIND the steel
  const side = B.es < 0 ? -1 : 1, bend = Math.max(0.25, Math.abs(B.es)), ux = Math.cos(B.th), uy = Math.sin(B.th) * B.k, m = Math.max(0.3, Math.hypot(ux, uy)), dx = ux / m, dy = uy / m, L = KG_BL * m, nx = -dy * side, ny = dx * side; // (n: toward the edge; bend: how much of the curve shows while the wrist turns)
  const at = (d, w) => [h[0] + dx * d + nx * w, h[1] + dy * d + ny * w];
  const cv = q => (3.4 * q - 11.4 * q * q) * m * bend, wd = q => 4.9 - 1.1 * q, cen = q => at(12 + L * q, cv(q)), N = 14, Q = 0.93;
  const back = [], edge = [], ridge = [], ham = []; for (let i = 0; i <= N; i++) { const q = i / N * Q, w = wd(q) / 2, P = v => at(12 + L * q, cv(q) + v); back.push(P(-w)); edge.push(P(w)); ridge.push(P(-w * 0.3)); ham.push(P(w * 0.3 + Math.sin(i * 1.9) * 0.45)); }
  const tip = at(12 + L, cv(1) - wd(1) * 0.55), fill = (A, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(A[0][0], A[0][1]); for (const p of A) ctx.lineTo(p[0], p[1]); ctx.lineTo(tip[0], tip[1]); for (let i = N; i >= 0; i--) ctx.lineTo(edge[i][0], edge[i][1]); ctx.closePath(); ctx.fill(); };
  if (B.fire > 0 && !B.eng) { const [rim, body] = kgFire(c), fl = B.fire, t = globalT; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    seg(cen(0.15), cen(1), 11 * fl, `rgba(${rim},.2)`);
    for (const [hh, col, al] of [[13, rim, 0.3], [7.5, body, 0.42]]) { ctx.fillStyle = `rgba(${col},${al})`; ctx.beginPath(); const n = 12, b0 = at(12 + L * 0.12, cv(0.12) - 2); ctx.moveTo(b0[0], b0[1]); // one soft sheet of fire off the back of the blade, highest near the point
      for (let i = 0; i <= n; i++) { const q = 0.12 + i / n * 0.86, e = Math.sin(Math.PI * Math.min(1, (q - 0.12) / 0.86 * 0.72 + 0.02)), v = hh * fl * e * (0.72 + 0.28 * Math.sin(q * 11 - t * 0.42)), p = at(12 + L * q - v * 0.45, cv(q) - 2 - v); ctx.lineTo(p[0], p[1] + v * 0.12); }
      const e1 = at(12 + L, cv(1) - 1.5); ctx.lineTo(e1[0], e1[1]); for (let i = n; i >= 0; i--) { const p = cen(0.12 + i / n * 0.86); ctx.lineTo(p[0], p[1]); } ctx.closePath(); ctx.fill(); }
    ctx.restore(); }
  if (B.eng) { const t = globalT, blue = /^#[0-6]/.test(c.flame || '#f'), rim = blue ? '120,110,255' : '255,38,92', body = blue ? '150,220,255' : '255,196,64', core = '255,255,255'; // engulfed: a look of its own — crimson and gold, a white core, flame wrapping the blade, a fireball at the tip (the plain fire is orange)
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    seg(cen(0.04), cen(1), 20, `rgba(${rim},.2)`); seg(cen(0.04), cen(1), 9, `rgba(${body},.45)`); seg(cen(0.06), cen(1), 2.6, `rgba(${core},.95)`);
    for (const ph of [0, Math.PI]) { ctx.strokeStyle = `rgba(${ph ? rim : body},.75)`; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); // two ribbons of flame winding round the blade
      for (let i = 0; i <= 14; i++) { const q = 0.06 + i * 0.066, p = cen(q), w = Math.sin(q * 15 - t * 0.5 + ph) * (7 + 3 * q), x = p[0] + nx * w, y = p[1] + ny * w; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }
    for (let i = 0; i < 11; i++) { const q = 0.06 + i * 0.09, p = cen(q), sd = i % 2 ? 1 : -1, hgt = 16 + 16 * nfFlick(t * 1.4, i + 3);
      ctx.fillStyle = `rgba(${i % 3 ? body : rim},.5)`; ctx.beginPath(); ctx.moveTo(p[0] - dx * 5, p[1] - dy * 5);
      ctx.quadraticCurveTo(p[0] + nx * sd * hgt * 0.7 - dx * 4, p[1] + ny * sd * hgt * 0.7 - dy * 4 + hgt * 0.3, p[0] + nx * sd * hgt * 0.5 - dx * 14, p[1] + ny * sd * hgt * 0.5 - dy * 14 + hgt * 1.1);
      ctx.quadraticCurveTo(p[0] + dx * 2, p[1] + dy * 2, p[0] + dx * 5, p[1] + dy * 5); ctx.closePath(); ctx.fill(); }
    const tp = cen(1); dot(tp, 11 + 3 * Math.sin(t * 0.5), `rgba(${rim},.4)`); dot(tp, 6.5, `rgba(${body},.75)`); dot(tp, 3.4, `rgba(${core},.95)`); // the fireball at the tip
    ctx.restore(); }
  // the steel: a dark back, the flat, the bright tempered edge
  fill(back, '#8f9bb2'); fill(ridge, '#ccd6e4'); fill(ham, '#ffffff');
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'butt'; ctx.strokeStyle = '#38415a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(back[0][0], back[0][1]); for (const p of back) ctx.lineTo(p[0], p[1]); ctx.lineTo(tip[0], tip[1]); ctx.lineTo(edge[N][0], edge[N][1]); ctx.stroke();
  ctx.strokeStyle = '#7d89a0'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(back[N][0], back[N][1]); ctx.lineTo(edge[N][0], edge[N][1]); ctx.stroke(); // (where the point begins)
  // the grip: pale skin under a dark binding, a cap at the end; the guard seen from the side; the collar
  ctx.lineWidth = 5; ctx.strokeStyle = '#efe7d2'; ctx.beginPath(); ctx.moveTo(...at(7, 0)); ctx.lineTo(...at(-17, -0.8)); ctx.stroke(); ctx.strokeStyle = '#1d2347'; ctx.lineWidth = 1.6; for (let i = 0; i < 6; i++) { const d = 6 - i * 4; ctx.beginPath(); ctx.moveTo(...at(d, -2.5)); ctx.lineTo(...at(d - 4, 2.3)); ctx.moveTo(...at(d, 2.5)); ctx.lineTo(...at(d - 4, -2.7)); ctx.stroke(); }
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 5.8; ctx.beginPath(); ctx.moveTo(...at(-16, -0.8)); ctx.lineTo(...at(-19, -0.9)); ctx.stroke();
  const g0 = at(8, 0), an = Math.atan2(dy, dx); for (const [rx, ry, col] of [[2.5, 7.6, '#c9a227'], [1.4, 6.2, '#2b2430']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(g0[0], g0[1], rx, ry, an, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = '#e8c25a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(...at(9.6, 0)); ctx.lineTo(...at(13, 0.2)); ctx.stroke(); ctx.restore();
}

/* ---------------------------------------------------------------- Mirai: what each gadget shows ---------------------------------------------------------------- */
// three looks that never mix: JETS (orange flame, white core: boot soles and the pack), WIND (white-cyan spirals, rings, funnels: palms and the fan),
// BLASTER (pink-yellow plasma and a muzzle star: the gauntlets' muzzles). g: which gadget a blow shows; arm / leg: f front, b back, 2 both.
const MR_FX = {
  'Clockwork Punch': { g: 'spring', arm: 'f' }, 'Clockwork Punch 2': { g: 'spring', arm: 'b' }, 'Twin Blaster': { g: 'bolt', arm: '2' },
  'Jet Heel': { g: 'boot', leg: 'f', p: 0.6 }, 'Air Heel': { g: 'boot', leg: 'f', p: 0.6 }, 'Ankle Snap': { g: 'boot', leg: 'f', p: 0.5 },
  'Laser Baton': { g: 'baton' }, 'Air Baton': { g: 'baton' }, 'Jet Dive': { g: 'pack', p: 1.1 },
  'Roller Kick': { g: 'boot', leg: 'f', p: 0.9, arc: true, dust: true }, 'Booster Finish': { g: 'boot', leg: 'f', p: 1.5, arc: true }, 'Rocket Stomp': { g: 'boot', leg: 'f', p: 1.4 },
  'Mini Drone': { g: 'drone' }, 'Heart Balloon': { g: 'heart' }, 'Updraft Burst': { g: 'updraft' }, 'Jet Slide': { g: 'pack', p: 0.9, dust: true },
  'Pocket Rocket': { g: 'hatch' }, 'Jet Knuckle': { g: 'spring', arm: 'f', jet: 1.3 }, 'Jet Rush 1': { g: 'spring', arm: 'f', jet: 1.2 }, 'Jet Rush 2': { g: 'spring', arm: 'b', jet: 1.2 }, 'Sky Flare': { g: 'cannon' }, 'Reverse Jet': { g: 'pack', p: 1.2, rev: true }, 'Drone Launcher': { g: 'hatch' }, 'Gatling Nail 1': { g: 'bolt', arm: 'f' }, 'Gatling Nail 2': { g: 'bolt', arm: 'b' }, 'Gatling Nail 3': { g: 'bolt', arm: 'f' }, 'Gatling Nail 4': { g: 'bolt', arm: 'b' }, 'Gatling Nail 5': { g: 'bolt', arm: '2' },
  'Rocket Kick': { g: 'pack', p: 1.5, boots: true, lines: true }, 'Jet Plunge': { g: 'meteor' }, 'Jet Plunge (dive)': { g: 'meteor' }, 'Air Typhoon Core 3': { g: 'core' }, 'Jet Heel Dive': { g: 'pack', p: 1.4, boots: true, lines: true }, 'Sky Lift': { g: 'cyclone', jet: 1.2 }, 'Holo Shield (stance)': { g: 'shield' }, 'Holo Shield': { g: 'shield', burst: true },
  'Typhoon Core': { g: 'core' }, 'Reverse Thruster': { g: 'pack', p: 1.2, rev: true }, 'Propeller Kick 1': { g: 'prop', leg: 'f' }, 'Propeller Kick 2': { g: 'prop', leg: 'b' },
  'Meteor Punch (dive)': { g: 'meteor' }, 'Meteor Punch': { g: 'meteor' }, 'Loop Boost (loop)': { g: 'boot', leg: '2', p: 1.2 }, 'Loop Boost': { g: 'boot', leg: 'f', p: 1.3, arc: true },
  'Drone Strafe': { g: 'drone', reach: 280, dy: 46 }, 'Gadget Toss 1': { g: 'hatch', fly: true, reach: 260 }, 'Gadget Toss 2': { g: 'hatch', fly: true, reach: 260 }, 'Gadget Toss 3': { g: 'hatch', fly: true, reach: 260 }, 'Magical Beam': { g: 'cannon', beam: true, heart: true, len: 400 },
  'Sky Catch': { g: 'spring', arm: 'f', jet: 1.4 }, 'Jet Lift 1': { g: 'pack', p: 1.6, boots: true, lines: true }, 'Jet Lift 2': { g: 'pack', p: 1.6, boots: true, lines: true }, 'Jet Lift 3': { g: 'pack', p: 1.8, boots: true, lines: true }, 'Drone Strike 1': { g: 'cannon' }, 'Drone Strike 2': { g: 'cannon' }, 'Drone Strike 3': { g: 'cannon' }, 'Meteor Dive 1': { g: 'meteor' }, 'Meteor Dive 2': { g: 'meteor' }, 'Floor Impact': { g: 'cyclone' }, 'Landing Beam': { g: 'cannon', beam: true, heart: true, len: 400 },
  'Catch Rush': { g: 'spring', arm: 'f', jet: 1.4 }, 'Jet Climb 1': { g: 'pack', p: 1.6, boots: true, lines: true }, 'Jet Climb 2': { g: 'pack', p: 1.6, boots: true, lines: true }, 'Jet Climb 3': { g: 'pack', p: 1.6, boots: true, lines: true }, 'Jet Climb 4': { g: 'pack', p: 1.8, boots: true, lines: true }, 'Sky Spin': { g: 'wings' },
  'Dive Kick': { g: 'meteor' }, 'Full Dive': { g: 'meteor' }, 'Impact': { g: 'cyclone' }, 'Boost Stomp 1': { g: 'boot', leg: 'f', p: 1.5, arc: true, dust: true }, 'Boost Stomp 2': { g: 'boot', leg: 'b', p: 1.5, arc: true }, 'Grand Cyclone': { g: 'cyclone', big: true },
  'Gate Pass': { g: 'pack', p: 1.8, lines: true }, 'Sonic Dive 1': { g: 'meteor' }, 'Sonic Dive 2': { g: 'meteor' }, 'Sonic Impact': { g: 'cyclone' }, 'Dive Rush 1': { g: 'boot', leg: 'f', p: 1.5, arc: true, dust: true }, 'Dive Rush 2': { g: 'boot', leg: 'b', p: 1.5, arc: true }, 'Dive Rush 3': { g: 'boot', leg: 'f', p: 1.5, arc: true },
  'Boost Tackle': { g: 'pack', p: 1.6, lines: true }, 'Full Boost': { g: 'wings' }, 'Power-up': { g: 'wings' },
};
const MR_JETCOL = ['255,120,40', '255,190,80', '255,250,225'], MR_PLASMA = ['255,90,200', '255,170,235', '255,250,200'];
// a jet's flame: from p, along (ux, uy), len long — the rim, the body, the white core, and a blue ring where it leaves the nozzle
function mrFlame(p, ux, uy, len, w) { const t = globalT, L = len * (0.82 + 0.18 * Math.sin(t * 0.9 + p[0])), nx = -uy, ny = ux; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [k, wd, col, a] of [[1, w, MR_JETCOL[0], 0.34], [0.72, w * 0.62, MR_JETCOL[1], 0.6], [0.42, w * 0.3, MR_JETCOL[2], 0.95]]) { const e = [p[0] + ux * L * k, p[1] + uy * L * k];
    ctx.fillStyle = `rgba(${col},${a})`; ctx.beginPath(); ctx.moveTo(p[0] + nx * wd / 2, p[1] + ny * wd / 2); ctx.quadraticCurveTo(p[0] + ux * L * k * 0.5 + nx * wd * 0.55, p[1] + uy * L * k * 0.5 + ny * wd * 0.55, e[0], e[1]); ctx.quadraticCurveTo(p[0] + ux * L * k * 0.5 - nx * wd * 0.55, p[1] + uy * L * k * 0.5 - ny * wd * 0.55, p[0] - nx * wd / 2, p[1] - ny * wd / 2); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = 'rgba(120,200,255,.8)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(p[0] + ux * 2, p[1] + uy * 2, w * 0.5, w * 0.2, Math.atan2(uy, ux) + Math.PI / 2, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
// wind: a spiral ribbon turning round an axis from a to b (r0 → r1 wide)
function mrSpiral(a, b, r0, r1, turns, ph, al, lw) { const N = 26, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const [w, col] of [[lw * 2.6, `rgba(120,225,255,${0.25 * al})`], [lw, `rgba(235,252,255,${0.85 * al})`]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
    for (let i = 0; i <= N; i++) { const q = i / N, r = r0 + (r1 - r0) * q, s = Math.sin(ph + q * turns * Math.PI * 2) * r, x = a[0] + dx * q + nx * s, y = a[1] + dy * q + ny * s; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.restore(); }
function mrStar(p, r, al, cols) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(p[0], p[1]); ctx.rotate(globalT * 0.4);
  for (const [k, col, a] of [[1, cols[0], 0.5], [0.62, cols[1], 0.8], [0.3, cols[2], 1]]) { ctx.fillStyle = `rgba(${col},${a * al})`; ctx.beginPath(); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, rr = (i % 2 ? 0.34 : 1) * r * k; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); }
  ctx.restore(); }

/* ---------------------------------------------------------------- Kagura ---------------------------------------------------------------- */
function drawKagu(J, C0, o) {
  const f = NF.cur, o0 = C0, c = nfPal(C0, NF_DEF.kagu), t = globalT, td = J.td, n = [td[1], -td[0]], sk = c.skin, sh = NF.shade, hexA = NF.hexA;
  const B = kgBlade(f, o), drawn = !!B, sw = f && f.vx ? Math.max(-3, Math.min(3, f.vx * f.facing * 0.4)) : 0;
  const up = (p, d, k) => [p[0] + td[0] * d + n[0] * k, p[1] + td[1] * d + n[1] * k];
  const hb = up(J.hip, 7, -2);
  const scabbard = () => { const tip = [hb[0] - 40, hb[1] - 15], hilt = [hb[0] + 10, hb[1] + 3];
    { const mm = mid(tip, hilt, 0.5), bow = (w, col, k) => { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(tip[0], tip[1] + k); ctx.quadraticCurveTo(mm[0] - 1.6, mm[1] + 5.4 + k, hilt[0], hilt[1] + k); ctx.stroke(); ctx.restore(); }; bow(5.8, c.saya, 0); bow(1.2, sh(c.saya, 46), 1); } /* (worn edge up: it bows upward) */ seg([tip[0] + 1, tip[1] + 0.4], [tip[0] + 5, tip[1] + 1.9], 6, '#c9a227'); seg(mid(tip, hilt, 0.9), hilt, 6.2, '#c9a227');
    { const k0 = mid(tip, hilt, 0.68); seg(k0, [k0[0] - 3, k0[1] - 9 + Math.sin(t * 0.13) * 1.2], 1.8, c.trim); seg(mid(tip, hilt, 0.64), mid(tip, hilt, 0.72), 6.4, c.trim); } // the cord
    if (!drawn) { const ux = (hilt[0] - tip[0]) / 52.2, uy = (hilt[1] - tip[1]) / 52.2, g0 = [hilt[0] + ux * 2, hilt[1] + uy * 2], e = [hilt[0] + ux * 19, hilt[1] + uy * 19];
      seg([g0[0] - uy * 6, g0[1] + ux * 6], [g0[0] + uy * 6, g0[1] - ux * 6], 3.2, '#c9a227'); seg(g0, e, 4.8, '#1c1a24'); for (let i = 0; i < 4; i++) dot([g0[0] + ux * (4 + i * 4), g0[1] + uy * (4 + i * 4)], 1.1, '#d6c596'); dot(e, 2.6, '#c9a227'); } };
  const hakama = (hip, k, fo, w1, w2, col, colB) => { seg(hip, k, w1, col); seg(k, fo, w2, colB || col); };
  const tabi = (k, fo) => { seg(mid(k, fo, 0.72), fo, 7, c.tabi); foot(k, fo, 8, 6, sh(c.tabi, -18)); seg(mid(k, fo, 0.9), mid(k, fo, 0.95), 7.5, '#5a3f2a'); };
  // back leg and arm
  hakama(J.hip, J.k2, J.f2, 17, 14, c.hakama, sh(c.hakama, -14)); tabi(J.k2, J.f2);
  seg(J.sh, J.e2, 10, sh(c.kimono, -18)); seg(J.e2, J.h2, 9, sh(c.kimono, -18)); dot(J.h2, 4.6, sk);
  if (!(o.lk && o.lk.k === 'dash')) scabbard();
  // the hakama skirt over the thighs
  { ctx.fillStyle = c.hakama; ctx.beginPath(); const hw = 12, a1 = up(J.hip, 2, hw), a2 = up(J.hip, 2, -hw), m1 = mid(J.hip, J.k1, 0.95), m2 = mid(J.hip, J.k2, 0.95), b1 = [m1[0] + n[0] * 14, m1[1] + n[1] * 14], b2 = [m2[0] - n[0] * 14, m2[1] - n[1] * 14];
    ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); ctx.lineTo(b2[0], b2[1]); ctx.lineTo(b1[0], b1[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = sh(c.hakama, -22); ctx.lineWidth = 1.2; for (let i = -1; i <= 1; i++) { const q = up(J.hip, 0, i * 6), r = [m1[0] + n[0] * (i * 9 + 3), m1[1] + n[1] * (i * 9 + 3)]; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(r[0], r[1]); ctx.stroke(); } }
  // torso, collar, sash
  seg(J.hip, J.sh, 24, c.kimono);
  seg(up(J.hip, 4, -5), up(J.sh, -1, -4), 3, sh(c.kimono, -24));
  seg(J.sh, up(J.sh, -12, 2), 7, '#ece6da'); seg(up(J.sh, 1, 5), up(J.sh, -13, 0), 3, '#f4efe4');
  { const bp = up(J.hip, 5, 0); seg([bp[0] - n[0] * 12, bp[1] - n[1] * 12], [bp[0] + n[0] * 12, bp[1] + n[1] * 12], 8, c.obi); seg(bp, [bp[0] - n[0] * 14 - 5 - sw, bp[1] - n[1] * 14 - 17 + Math.sin(t * 0.14) * 1.5], 3.4, c.obi); }
  // neck and head
  seg(J.sh, J.head, 8.5, sk);
  ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(-Math.atan2(td[0], td[1]));
  { const tail = (ax, ay, len, w, col) => { let pv = [ax, ay]; for (let i = 1; i <= len; i++) { const q = [ax - i * 6.2 - sw * i * 0.5, ay - i * 1.8 + Math.sin(t * 0.2 + i * 0.7) * i * 0.7]; seg(pv, q, Math.max(2.2, w - i * 1.1), col); pv = q; } }; tail(-8, 5, 5, 7, c.hair); }
  dot([0, 0], 11.6, sk);
  ctx.fillStyle = c.hair; ctx.beginPath(); ctx.arc(0, 0.6, 12.4, Math.PI * 0.1, Math.PI * 1.22); ctx.closePath(); ctx.fill();
  seg([6.5, 7.5], [11.5, 3], 2.6, c.hair); seg([2, 9], [8, 6.6], 2.4, c.hair); // the fringe
  { const hurt = f && (f.state === 'hitstun' || f.state === 'knock' || f.state === 'stunned'); dot([7.3, 1], 2, '#fffaf2'); dot([8, 1], 1.2, '#1a1418'); seg([4.4, hurt ? 3 : 4.2], [10.4, hurt ? 4.6 : 3.4], 1.5, sh(c.hair, 12));
    if (hurt) { ctx.fillStyle = '#5a2a2a'; ctx.beginPath(); ctx.ellipse(7.2, -5.4, 2, 2.2, 0, 0, Math.PI * 2); ctx.fill(); } else seg([5.4, -5], [8.6, -5.2], 1.1, '#8a5a4a'); }
  ctx.restore();
  // front leg
  hakama(J.hip, J.k1, J.f1, 17, 14, c.hakama); tabi(J.k1, J.f1);
  // front arm (the wide sleeve), and the blade in hand: the cut's crescent of fire first, the katana over it
  seg(J.sh, J.e1, 11, c.kimono); seg(J.e1, J.h1, 10, c.kimono); seg(mid(J.e1, J.h1, 0.4), mid(J.e1, J.h1, 0.62), 12.5, sh(c.kimono, -10)); seg(mid(J.e1, J.h1, 0.78), J.h1, 8, '#ece6da');
  if (B) { if (B.trail) kgTrail(J.h1, B.trail.thrust ? { ...B.trail, t1: B.th } : B.trail, B.fire, c); kgKatana(J.h1, B, c); }
  dot(J.h1, 5.2, sk);
}

/* ---------------------------------------------------------------- Mirai ---------------------------------------------------------------- */
function drawMirai(J, C0, o) {
  const f = NF.cur, c = nfPal(C0, NF_DEF.mirai), t = globalT, td = J.td, n = [td[1], -td[0]], sk = c.skin, big = 1.12, sh = NF.shade, hexA = NF.hexA;
  const live = f && f.key === 'mirai' && !o.flash && !o.ghost, A = live ? nfAct(f) : null, X = A ? MR_FX[A.l] : null, G = X ? X.g : null, d = A ? A.d : 0;
  const pw = X ? nfBump(d, 5, Math.max(2, A.act), 7) : 0, run = X ? nfBump(d, 10, A.act + 3, 8) : 0; // (pw: a burst at the hit · run: a burn that lasts the whole rush)
  const air = live && f.state === 'jump', dash = false, skate = live && f.state === 'dash', boost = live && f.kAwake > 0, sp = f && f.vx ? Math.max(-3, Math.min(3, f.vx * f.facing * 0.4)) : 0;
  const bat = f && f.mrHeart != null ? Math.max(0, Math.min(1, f.mrHeart / 3)) : 1; // (the pack's four lamps show her hearts)
  const up = (p, dd, k) => [p[0] + td[0] * dd + n[0] * k, p[1] + td[1] * dd + n[1] * k];
  const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; };
  const lit = fn => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; fn(); ctx.restore(); };
  const WIND = '120,225,255', floor = Math.min(J.f1[1], J.f2[1]) - 4;
  // JETS: a boot's flame. Hovering, it points straight down; driving a kick, it trails off the heel, behind the foot
  const bootJet = (k, fo, p, kick) => { if (p <= 0.05) return; const [ux, uy] = unit(k, fo);
    if (!kick) { mrFlame([fo[0] - 2, fo[1] - 2], 0, -1, 17 * p, 8); return; }
    const p1 = [-uy, ux], p2 = [uy, -ux], pb = p1[0] * 0.6 + p1[1] < p2[0] * 0.6 + p2[1] ? p1 : p2, vx = -ux + pb[0] * 0.9, vy = -uy + pb[1] * 0.9, m = Math.hypot(vx, vy) || 1;
    mrFlame([fo[0] + pb[0] * 5 - ux * 3, fo[1] + pb[1] * 5 - uy * 3], vx / m, vy / m, 34 * p, 11); };
  const legJet = (which, k, fo) => { if (!live) return;
    if (X && (G === 'boot' || G === 'prop') && (X.leg === which || X.leg === '2')) return bootJet(k, fo, (X.p || 1) * pw, true);
    if (X && G === 'pack' && X.boots) return bootJet(k, fo, X.p * run, true);
    if (dash) return bootJet(k, fo, 1.1, true);
    if (skate) return bootJet(k, fo, 0.75, true);
    if (air) return bootJet(k, fo, 0.7 + 0.15 * Math.sin(t * 0.6), false); };
  const boot = (k, fo, col) => { seg(mid(k, fo, 0.34), fo, 12, col); foot(k, fo, 10, 8, col); seg(mid(k, fo, 0.3), mid(k, fo, 0.42), 14, hexA(c.glow, 0.9)); seg(mid(k, fo, 0.62), mid(k, fo, 0.7), 13, '#ffb040'); dot([fo[0], fo[1]], 2.2, '#ffd27a'); };
  const sock = (hip, k, fo, col) => { seg(hip, k, 9, col); seg(k, fo, 8, col); };
  // the gauntlet: the fist that springs out on a coil (SPRING), the muzzle that fires (BLASTER)
  const gaunt = (e, h, col, which) => { const [ux, uy] = unit(e, h), mine = X && (X.arm === which || X.arm === '2'), at = q => [h[0] + ux * q, h[1] + uy * q];
    seg(mid(e, h, 0.34), h, 12.5, col); seg(mid(e, h, 0.72), mid(e, h, 0.82), 14, c.accent); seg(mid(e, h, 0.44), mid(e, h, 0.6), 4, '#ff6fc8');
    if (mine && G === 'spring') { const ext = 7 + 32 * pw, N = 8; ctx.strokeStyle = '#d5dcea'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(h[0], h[1]);
      for (let i = 1; i <= N; i++) { const q = i / N, sd = i < N ? (i % 2 ? 5.5 : -5.5) : 0; ctx.lineTo(h[0] + ux * ext * q - uy * sd, h[1] + uy * ext * q + ux * sd); } ctx.stroke();
      const m = at(ext); seg(m, at(ext + 6), 14, sh(col, 8)); seg(at(ext + 1), at(ext + 2.5), 15.5, c.accent); dot(at(ext + 8), 4, '#ffffff');
      if (d >= 0 && d < 6) lit(() => { const r = 6 + d * 4; ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - d / 6)})`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(m[0] + ux * 12, m[1] + uy * 12, r * 0.4, r, Math.atan2(uy, ux), 0, Math.PI * 2); ctx.stroke(); });
      return; }
    const m = at(7); seg(h, m, 9, sh(col, -20)); seg(at(7), at(10), 6, '#2b2f45'); dot(at(10), 2.6, '#ff8fe0');
    if (mine && G === 'bolt') { const mz = at(13);
      if (d < 0) mrStar(mz, 4 + 7 * pw, pw, MR_PLASMA);
      else { mrStar(mz, 5 + 12 * pw, pw, MR_PLASMA); const s0 = 8 + d * 15; lit(() => { const a0 = [mz[0] + ux * s0, mz[1] + uy * s0], a1 = [mz[0] + ux * (s0 + 30), mz[1] + uy * (s0 + 30)];
        seg(a0, a1, 9, `rgba(${MR_PLASMA[0]},${0.35 * pw})`); seg(a0, a1, 4.5, `rgba(${MR_PLASMA[1]},${0.8 * pw})`); seg(mid(a0, a1, 0.3), a1, 1.8, `rgba(${MR_PLASMA[2]},${pw})`);
        ctx.strokeStyle = `rgba(${MR_PLASMA[1]},${0.7 * pw})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(mz[0] + ux * 5, mz[1] + uy * 5, 2.5 + d, 7 + d * 1.6, Math.atan2(uy, ux), 0, Math.PI * 2); ctx.stroke(); }); } } };
  const skirt = () => { const w = 14, hm = mid(J.hip, J.k1, 0.58), hm2 = mid(J.hip, J.k2, 0.58); ctx.fillStyle = c.bottom; ctx.beginPath(); const a = up(J.hip, 3, 10), b = up(J.hip, 3, -10);
    ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(hm2[0] - n[0] * w, hm2[1] - n[1] * w); ctx.lineTo(hm[0] + n[0] * w, hm[1] + n[1] * w); ctx.closePath(); ctx.fill(); };
  const cc = [J.sh[0] - n[0] * 15 - td[0] * 12, J.sh[1] - n[1] * 15 - td[1] * 12], noz = up(cc, -13, -2), top = up(cc, 12, -1);
  // behind her: the wings of light (Full Boost), the speed lines of a rush, the pack's own jet
  if (boost || G === 'wings') lit(() => { const k = G === 'wings' ? Math.max(0.35, pw) : 0.8 + 0.2 * Math.sin(t * 0.3);
    for (let i = 0; i < 3; i++) { const an = nfRad(150 - i * 24 + Math.sin(t * 0.12 + i) * 4), L = (62 - i * 13) * k, e = [cc[0] + Math.cos(an) * L, cc[1] + Math.sin(an) * L], q = [cc[0] + Math.cos(an + 0.5) * L * 0.5, cc[1] + Math.sin(an + 0.5) * L * 0.5];
      ctx.fillStyle = `rgba(${WIND},${0.3 * k})`; ctx.beginPath(); ctx.moveTo(cc[0], cc[1]); ctx.quadraticCurveTo(q[0], q[1], e[0], e[1]); ctx.quadraticCurveTo(cc[0] + Math.cos(an - 0.25) * L * 0.6, cc[1] + Math.sin(an - 0.25) * L * 0.6, cc[0], cc[1]); ctx.fill();
      seg(cc, e, 1.6, `rgba(255,255,255,${0.7 * k})`); } });
  if (live && ((G === 'pack' && X.lines && run > 0.1) || (X && X.jet && run > 0.1) || dash)) lit(() => { const k = dash ? 1 : run; for (let i = 0; i < 5; i++) { const y = J.hip[1] - 14 + i * 17 + Math.sin(t * 0.9 + i * 2.1) * 5, x0 = J.hip[0] - 30 - ((t * 9 + i * 23) % 46); seg([x0, y], [x0 - 34 - i * 5, y], 1.6, `rgba(255,255,255,${0.5 * k})`); } });
  if (live) { const pk = G === 'pack' ? X.p * run : G === 'meteor' ? 1.3 * run : X && X.jet ? X.jet * run : dash ? 1.2 : 0;
    if (pk > 0.05) { if (X && X.rev) { mrFlame(up(cc, -4, 6), 0.86, -0.5, 40 * pk, 10); mrFlame(up(cc, 6, 6), 0.94, -0.34, 34 * pk, 9); } // (the reverse thrusters fire forward)
      else { const vx = -td[0] * 0.55 - 0.8, vy = -td[1] * 0.55 - 0.25, m = Math.hypot(vx, vy) || 1; mrFlame(noz, vx / m, vy / m, 46 * pk, 13); mrFlame(up(noz, 4, -3), vx / m, vy / m + 0.12, 30 * pk, 8); } }
    if (X && X.dust && run > 0.1) lit(() => { for (let i = 0; i < 4; i++) dot([J.f2[0] - 12 - i * 13 - (t * 3 % 13), floor + 5 + i * 2.5], (5 + i * 2.2) * run, `rgba(230,236,245,${0.22 * run})`); }); }
  // back arm and leg
  sock(J.hip, J.k2, J.f2, '#2a2f4a'); boot(J.k2, J.f2, sh(c.boot, -22)); legJet('b', J.k2, J.f2);
  seg(J.sh, J.e2, 11, sh(c.top, -18)); seg(J.e2, J.h2, 10, sh(c.top, -18)); gaunt(J.e2, J.h2, sh(c.gauntlet, -24), 'b');
  // the pack on her back: two nozzles, four lamps for the battery; its hatch opens for the rockets
  { seg(up(cc, -12, 0), up(cc, 10, 0), 15, c.pack); seg(up(cc, -9, 1), up(cc, 8, 1), 3, sh(c.pack, 30)); seg(up(cc, -13, -2), up(cc, -16, -2), 9, '#2b2f45'); seg(up(cc, -13, -2), up(cc, -14, -2), 10, '#ffb040');
    for (let i = 0; i < 4; i++) dot(up(cc, -7 + i * 5, 4), 1.6, i / 4 < bat ? c.glow : '#2b2f45');
    if (G === 'hatch' && pw > 0.05) { seg(top, [top[0] - 9 * pw, top[1] + 10 * pw], 3, sh(c.pack, 30)); lit(() => { for (let i = 0; i < 4; i++) dot([top[0] - 4 + Math.sin(t * 0.5 + i * 2) * 7, top[1] + 8 + i * 6 * pw], (4 + i * 1.6) * pw, `rgba(240,240,250,${0.3 * pw})`); });
      if (X.fly) for (let i = 0; i < 2; i++) { const q = Math.max(0, d + 3 - i * 2) / (X.reach ? 11 : 9), r = [top[0] + 10 + q * (X.reach || 60) + i * 8, top[1] + 14 + Math.sin(Math.min(1, q) * Math.PI) * 46 - q * 20]; if (q > 0 && q < 1.2) { seg(r, [r[0] + 9, r[1] - 2], 5, '#f2f4fa'); dot([r[0] + 10, r[1] - 2.2], 2.6, '#ff5a6e'); mrFlame([r[0] - 1, r[1]], -0.95, 0.3, 13, 5); } } } }
  // torso: the oversized hoodie
  seg(J.hip, J.sh, 25, c.top);
  seg(up(J.hip, 4, 8), up(J.hip, 4, -8), 8, sh(c.top, -14)); seg(up(J.sh, -3, 4), up(J.hip, 14, 4), 2, '#ffffff'); seg(up(J.sh, -3, -3), up(J.hip, 14, -3), 2, '#ffffff');
  skirt();
  // head: cat-ear hood, goggles on the forehead, twin tails
  seg(J.sh, J.head, 8, sk);
  ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(-Math.atan2(td[0], td[1])); ctx.scale(big, big);
  const tail = (ax, ay, len, w, col, dir) => { let pv = [ax, ay]; for (let i = 1; i <= len; i++) { const q = [ax - i * 3.4 * dir[0] - sp * i * 0.5, ay + (-i * 4.4) * dir[1] + Math.sin(t * 0.18 + i * 0.8) * i * 0.8]; seg(pv, q, Math.max(2, w - i * 0.9), col); pv = q; } };
  // (the cat ears on the hood are gone: no horns on top of her head)
  tail(-8, 6, 5, 7.5, c.hair, [1.2, 1]); tail(-5, 8, 5, 6.5, sh(c.hair, -10), [0.8, 1.2]);
  dot([0, 0], 12, sk);
  ctx.fillStyle = c.hair; ctx.beginPath(); ctx.arc(0, 0.8, 12.9, Math.PI * 0.04, Math.PI * 1.2); ctx.closePath(); ctx.fill();
  seg([6.5, 8], [12, 3], 2.8, c.hair); seg([2, 10], [8.6, 7], 2.6, c.hair);
  { const hurt = f && (f.state === 'hitstun' || f.state === 'knock' || f.state === 'stunned'), shout = f && f.state === 'attack';
    dot([7.2, 0.6], 3.6, '#ffffff'); dot([8, 0.4], 2.4, c.glow); dot([8.4, 0.5], 1.3, '#1a1830'); dot([7, 1.8], 0.9, '#ffffff'); seg([4, hurt ? 3.6 : 4.8], [10, hurt ? 5 : 4.4], 1.2, sh(c.hair, 10));
    dot([4.4, -3.2], 2.2, 'rgba(255,120,140,.35)');
    if (hurt || shout) { ctx.fillStyle = '#a0505a'; ctx.beginPath(); ctx.ellipse(7.2, -5.2, 2.2, shout ? 1.8 : 2.4, 0, 0, Math.PI * 2); ctx.fill(); } else seg([6, -5.2], [8.6, -5.2], 1, '#a0505a'); }
  seg([-12, 7], [12, 7], 2.6, '#3a3f50'); dot([-3, 9.5], 4.8, '#3a3f50'); dot([-3, 9.5], 3.4, hexA(c.glow, 0.85)); dot([5, 9.8], 4.8, '#3a3f50'); dot([5, 9.8], 3.4, hexA(c.glow, 0.85)); // the goggles
  ctx.restore();
  // front leg and arm
  sock(J.hip, J.k1, J.f1, '#2a2f4a'); boot(J.k1, J.f1, c.boot); legJet('f', J.k1, J.f1);
  seg(J.sh, J.e1, 11.5, c.top); seg(J.e1, J.h1, 10.5, c.top); seg(mid(J.e1, J.h1, 0.3), mid(J.e1, J.h1, 0.5), 12.4, sh(c.top, -12)); gaunt(J.e1, J.h1, c.gauntlet, 'f');
  // in front of her: what the gadget in use throws out
  if (!X || pw <= 0.02 && run <= 0.02) return;
  const h = J.h1, [ux, uy] = unit(J.e1, J.h1), m = [h[0] + ux * 13, h[1] + uy * 13];
  if (G === 'rod') { const L = 12 + 30 * pw, e = [h[0] + ux * L, h[1] + uy * L]; seg(h, e, 3, '#9aa3b8'); seg([h[0] + ux * (L - 9), h[1] + uy * (L - 9)], e, 4.6, '#ffe36a');
    lit(() => { dot(e, 7 * pw, `rgba(${MR_PLASMA[2]},${0.6 * pw})`); ctx.strokeStyle = `rgba(255,240,140,${0.95 * pw})`; ctx.lineWidth = 1.6;
      for (let i = 0; i < 3; i++) { const an = t * 0.9 + i * 2.1; let px = e[0], py = e[1]; ctx.beginPath(); ctx.moveTo(px, py); for (let j = 1; j <= 4; j++) { px = e[0] + Math.cos(an) * j * 5 + Math.sin(t * 1.7 + j * 3 + i) * 4; py = e[1] + Math.sin(an) * j * 5 + Math.cos(t * 1.3 + j * 2 + i) * 4; ctx.lineTo(px, py); } ctx.stroke(); } }); }
  else if (G === 'baton') { const L = 14 + 44 * Math.max(pw, run * 0.6), e = [h[0] + ux * L, h[1] + uy * L], b0 = [h[0] + ux * 4, h[1] + uy * 4], sw = (A.d >= 0 ? Math.min(1, A.d / 5) : 0); // a rod of light: pink glow, white core, a trail where it swept
    lit(() => { seg(b0, e, 9, `rgba(${MR_PLASMA[0]},${0.32 * pw})`); seg(b0, e, 4.4, `rgba(${MR_PLASMA[1]},${0.85 * pw})`); seg(b0, e, 1.8, `rgba(255,255,255,${pw})`);
      ctx.strokeStyle = `rgba(${MR_PLASMA[1]},${0.55 * pw * sw})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(e[0] - uy * 26 - ux * 6, e[1] + ux * 26 - uy * 6); ctx.quadraticCurveTo(e[0] + ux * 14 - uy * 10, e[1] + uy * 14 + ux * 10, e[0], e[1]); ctx.stroke(); });
    mrStar(e, 6 + 7 * pw, pw, MR_PLASMA); }
  else if (G === 'drone') { const q = Math.min(1, Math.max(0, (d + 4) / (X.reach ? 12 : 9))), bx = h[0] + 14 + q * (X.reach || 52), by = floor + 22 + (X.dy || 0) + Math.sin(t * 0.5) * 2 - q * 10, spin = t * 1.3; // a small drone skims the floor in front of her
    dot([bx, by], 7.5 * Math.max(0.4, pw), '#cfd6e6'); dot([bx, by + 1], 5, '#8e98b0'); dot([bx + 3, by + 1], 2.2, '#ff5a8a');
    for (const sx of [-1, 1]) { seg([bx + sx * 7, by + 5], [bx + sx * 7, by + 9], 1.6, '#7e87a0'); lit(() => { seg([bx + sx * 7 - Math.cos(spin) * 9, by + 9], [bx + sx * 7 + Math.cos(spin) * 9, by + 9], 2, `rgba(${WIND},${0.8 * pw})`); }); }
    if (X.reach) lit(() => { seg([bx - 70 * pw, by], [bx + 10, by], 3, `rgba(${MR_PLASMA[1]},${0.5 * pw})`); mrStar([bx + 14, by], 9 * pw, pw, MR_PLASMA); }); else lit(() => { seg([bx, by - 6], [bx, floor + 2], 2.4, `rgba(${MR_PLASMA[1]},${0.55 * pw})`); mrStar([bx, floor + 3], 6 * pw, pw, MR_PLASMA); }); }
  else if (G === 'heart') { const rise = Math.min(1, Math.max(0, (d + 2) / 8)), cx = h[0] + 16, cy = h[1] + 4 + rise * 44, r = 9 + 14 * pw; // a heart-shaped balloon swells in her hands and carries them up
    lit(() => { nsHeart(cx, cy, r * 1.5, -1); ctx.fillStyle = `rgba(255,120,205,${0.25 * pw})`; ctx.fill(); });
    nsHeart(cx, cy, r, -1); ctx.fillStyle = `rgba(255,105,190,${0.92 * Math.max(0.5, pw)})`; ctx.fill(); ctx.strokeStyle = 'rgba(255,235,250,.9)'; ctx.lineWidth = 2; ctx.stroke();
    dot([cx - r * 0.38, cy + r * 0.35], r * 0.16, 'rgba(255,255,255,.85)'); seg([cx, cy - r * 0.8], [cx + 3, cy - r * 1.9], 1.2, 'rgba(255,255,255,.6)'); }
  else if (G === 'updraft') { const bx = h[0] + 8; mrSpiral([bx, floor], [bx + 8, h[1] + 58], 24, 8, 2.6, -t * 0.55, pw, 2.8); mrSpiral([bx, floor], [bx + 8, h[1] + 58], 24, 8, 2.6, -t * 0.55 + Math.PI, pw * 0.8, 2.2);
    lit(() => { ctx.strokeStyle = `rgba(${WIND},${0.6 * pw})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(bx, floor + 2, 26, 6, 0, 0, Math.PI * 2); ctx.stroke(); }); }
  else if (G === 'palms') lit(() => { if (X.heart) { nsHeart(m[0] + ux * 16 * pw, m[1] + uy * 16 * pw, 6 + 16 * pw, -1); ctx.strokeStyle = `rgba(255,170,225,${0.95 * pw})`; ctx.lineWidth = 2.4; ctx.stroke(); ctx.fillStyle = `rgba(255,120,205,${0.3 * pw})`; ctx.fill(); } for (let i = 0; i < 3; i++) { const r = (8 + i * 8) * pw, cxx = m[0] + ux * (4 + i * 7), cyy = m[1] + uy * (4 + i * 7); ctx.strokeStyle = `rgba(${i ? WIND : '255,255,255'},${(0.9 - i * 0.22) * pw})`; ctx.lineWidth = 2.6 - i * 0.6; ctx.beginPath(); ctx.ellipse(cxx, cyy, r * 0.32, r, Math.atan2(uy, ux), t * 0.5 + i, t * 0.5 + i + 4.6); ctx.stroke(); } })
  else if (G === 'cyclone') { const bx = J.hip[0] + (X.big ? 40 : 24), H = X.big ? 190 : 125, R = X.big ? 52 : 30; for (let i = 0; i < (X.big ? 3 : 2); i++) mrSpiral([bx, floor], [bx + 6, floor + H * pw], 8, R, X.big ? 4 : 3, -t * 0.6 + i * Math.PI * (X.big ? 0.67 : 1), pw * (1 - i * 0.15), 2.4 - i * 0.4);
    lit(() => { ctx.strokeStyle = `rgba(${WIND},${0.55 * pw})`; ctx.lineWidth = 2; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(bx, floor + 2, 16 + i * 14, 4 + i * 3, 0, t * 0.4 + i * 2, t * 0.4 + i * 2 + 4.4); ctx.stroke(); } }); }
  else if (G === 'shield') lit(() => { const cx = h[0] + 18, cy = J.sh[1] - 16, fl = 0.75 + 0.25 * Math.sin(t * 0.7);
    for (const [ox, oy] of [[0, 0], [0, 27], [0, -27], [6, 13.5], [6, -13.5], [-6, 13.5], [-6, -13.5]]) { ctx.beginPath(); for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3 + Math.PI / 6, x = cx + ox + Math.cos(an) * 15 * 0.42, y = cy + oy + Math.sin(an) * 15; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.closePath(); ctx.fillStyle = `rgba(${WIND},${0.13 * pw * fl})`; ctx.fill(); ctx.strokeStyle = `rgba(190,245,255,${0.85 * pw * fl})`; ctx.lineWidth = 1.5; ctx.stroke(); }
    if (X.burst && d >= 0) { const r = 14 + d * 7; ctx.strokeStyle = `rgba(255,255,255,${pw})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx + 6, cy, r * 0.45, r, 0, 0, Math.PI * 2); ctx.stroke(); } })
  else if (G === 'core') lit(() => { const p = mid(J.h1, J.h2, 0.5), cx = p[0] + 12, cy = p[1], r = 15 * pw; dot([cx, cy], r, `rgba(${WIND},${0.22 * pw})`); dot([cx, cy], r * 0.35, `rgba(255,255,255,${0.9 * pw})`);
    for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(${i ? WIND : '255,255,255'},${0.85 * pw})`; ctx.lineWidth = 2.2 - i * 0.4; ctx.beginPath(); ctx.ellipse(cx, cy, r * (0.6 + i * 0.3), r * (0.6 + i * 0.3) * (0.5 + 0.2 * i), t * 0.3 * (i % 2 ? -1 : 1) + i, t * 0.8 + i * 2, t * 0.8 + i * 2 + 4.2); ctx.stroke(); } })
  else if (G === 'prop') lit(() => { const cx = J.hip[0], cy = J.hip[1] - 4; for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(${i === 1 ? '255,255,255' : WIND},${(0.8 - i * 0.2) * pw})`; ctx.lineWidth = 3 - i * 0.7; ctx.beginPath(); ctx.ellipse(cx, cy, 46 + i * 9, 11 + i * 3, 0, -t * 0.9 + i * 2.1, -t * 0.9 + i * 2.1 + 3.6); ctx.stroke(); } })
  else if (G === 'meteor') { mrFlame([h[0] + ux * 10, h[1] + uy * 10], -ux, -uy, 54 * run, 26); lit(() => { dot([h[0] + ux * 12, h[1] + uy * 12], 9 * run, `rgba(${MR_JETCOL[2]},${0.85 * run})`); }); }
  else if (G === 'cannon') { const L = (X.len || (X.beam ? 170 : 78)) * pw, e = [m[0] + ux * L, m[1] + uy * L], R = X.beam ? 30 : 17; // wind wrapped round a core of plasma
    lit(() => { seg(m, e, X.beam ? 13 : 7, `rgba(${MR_PLASMA[0]},${0.3 * pw})`); seg(m, e, X.beam ? 6 : 3, `rgba(${MR_PLASMA[2]},${0.9 * pw})`); });
    mrSpiral(m, e, 5, R, X.beam ? 4 : 2.5, -t * 0.9, pw, 2.2); mrSpiral(m, e, 5, R, X.beam ? 4 : 2.5, -t * 0.9 + Math.PI, pw * 0.8, 1.8); mrStar(m, (X.beam ? 20 : 12) * pw, pw, MR_PLASMA);
    if (X.heart) lit(() => { for (let i = 1; i <= 5; i++) { const q = (i * 0.17 + t * 0.012) % 1, p = [m[0] + ux * L * q, m[1] + uy * L * q + Math.sin(t * 0.3 + i * 2) * 8]; nsHeart(p[0], p[1], 6 + 6 * (1 - q), -1); ctx.fillStyle = `rgba(255,170,225,${0.85 * pw * (1 - q * 0.5)})`; ctx.fill(); } }); }
}
DRAWERS.kagu = drawKagu; DRAWERS.mirai = drawMirai;
