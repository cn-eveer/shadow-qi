/* Lyra, final pass: COLD CRYSTAL LIGHT. Tall slim faceted crystals (plum, violet, lit edge), ice-cyan accent, no dark outline:
   up in 2 frames with a flash at the base, then 5 long splinters. One thin star circle for the big calls. Drawing only. */
{
const { clamp, mix, eo, ei, ss, back, rnd, line, stroke, lerpP, RAD } = LK, PL = PAL.psychic;
const C = { deep: '#5b239b', mid: '#a86be8', lit: '#d8c2ff', edge: '#fbf8ff', ice: '#9feaff', halo: '#c23cff' };
const IP = { halo: '#7fd8ff', deep: '#6a1fb4', mid: '#bfa0ff', core: '#ffffff', acc: '#7fe3ff' };
const mine = f => f && f.key === 'psychic';
const fill = (pts, col) => { LK.path(pts, true); ctx.fillStyle = col; ctx.fill(); };
const P2 = (x, y, ang) => { const c = Math.cos(ang * RAD), s = Math.sin(ang * RAD); return (a, b) => [x + c * a - s * b, y + s * a + c * b]; };

/* one quartz point: foot (x,y), length, half width, direction (90 = up). Three long faces, a three-face tip set off centre. Drawn once into a picture, then placed. Lit from the moon side. */
const QS = {}, QL = 300, QW = 36, QP = 4;
const qSprite = bk => { if (QS[bk]) return QS[bk]; const c = document.createElement('canvas'); c.width = QL + QP * 2; c.height = QW * 2 + QP * 2; const k = c.getContext('2d'), V = (a, b) => [QP + a * QL, QP + QW + b * QW];
  const F = (pts, col) => { k.beginPath(); pts.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.closePath(); k.fillStyle = col; k.fill(); }, S = (pts, w, col) => { k.beginPath(); pts.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.lineWidth = w; k.strokeStyle = col; k.lineJoin = 'round'; k.stroke(); };
  const b1 = V(0, .84), r1 = V(0, .3), r2 = V(0, -.42), b2 = V(0, -.84), p1 = V(.73, 1), p2 = V(.82, .32), p3 = V(.71, -.46), p4 = V(.76, -1), tip = V(1, .2), g = k.createLinearGradient(QP, 0, QP + QL, 0);
  g.addColorStop(0, bk ? '#2c0f60' : '#6a27bc'); g.addColorStop(1, bk ? '#6a3cae' : '#d4aeff');
  F([b1, p1, p2, r1], bk ? '#7b4fbe' : '#efe3ff'); F([r1, p2, p3, r2], g); F([r2, p3, p4, b2], bk ? '#1d0847' : '#47189a');
  F([p1, tip, p2], bk ? '#9d76d6' : '#ffffff'); F([p2, tip, p3], bk ? '#66409f' : '#d2b4ff'); F([p3, tip, p4], bk ? '#391a78' : '#7640c4');
  if (!bk) { F([V(.16, .14), V(.62, .2), V(.2, .02)], 'rgba(255,255,255,.85)'); S([r1, p2], 2, '#f6efff'); }
  S([b1, p1, tip], bk ? 2 : 3, bk ? '#b491e6' : '#fbf7ff'); S([tip, p4, b2], 1.5, bk ? '#4a2690' : '#9a66de'); return QS[bk] = c; };
const Q = (x, y, len, w, ang, o = {}) => { if (len < 4 || w < .8) return; const a = ang * RAD, sg = (Math.sin(a) + Math.cos(a)) >= 0 ? 1 : -1, c = qSprite(o.back ? 1 : 0);
  ctx.save(); ctx.globalAlpha *= (o.al ?? 1) * (o.back ? .86 : .93); ctx.translate(x, y); ctx.rotate(a); ctx.scale(len / QL, sg * w / QW); ctx.drawImage(c, -QP, -QW - QP); ctx.restore(); };
/* a long thin streak of light */
const sliver = (x, y, len, w, ang) => { if (len < 3 || w < .25) return; const q = P2(x, y, ang); fill([q(-len / 2, 0), q(len * .12, w), q(len / 2, 0)], C.edge); fill([q(-len / 2, 0), q(len * .12, -w), q(len / 2, 0)], C.mid); };
/* a broken facet: four sides, three tones */
const facet = (x, y, r, rot, al = 1) => { if (r < 1.2) return; const q = P2(x, y, rot), a = q(r * 1.5, 0), b = q(r * .1, r * .62), c = q(-r, r * .12), d = q(-r * .2, -r * .55), m = q(r * .15, 0);
  ctx.save(); ctx.globalAlpha *= al * .92; fill([a, b, m], '#f3eaff'); fill([b, c, d, m], '#8f52dc'); fill([a, m, d], '#4c1d9c'); line([c, b, a], .9, '#fbf7ff'); ctx.restore(); };
const glit = (x, y, r, al = 1) => { if (r < 1) return; LT.add(al, () => LT.star4(x, y, r, 0, '#ffffff', .08)); };
/* flash where it leaves the ground / the air (a burst of light, no ring) */
const flashAt = (x, y, R, a) => { if (a < -2 || a > 4) return; const k = 1 - clamp(a / 5, 0, 1); LT.orbL(x, y, R * 1.4, C.ice, .6 * k); LT.add(k, () => LT.star4(x, y, R * 1.3, .2, '#ffffff', .06)); };
/* break: facets flying off along the body of the crystal, with sparkles. u 0..1 */
const burstUp = (x, y, len, w, ang, u, n = 6) => { if (u <= 0 || u >= 1) return; const c = Math.cos(ang * RAD), s = Math.sin(ang * RAD);
  for (let i = 0; i < n; i++) { const d = len * (.14 + i / n * .8), side = (i % 2 ? 1 : -1) * (w * .5 + eo(u) * (14 + (i * 7) % 18)), px = x + c * d - s * side + c * eo(u) * 12, py = y + s * d + c * side + s * eo(u) * 12 - u * u * 26;
    facet(px, py, Math.max(w * .85, len * .07) * (1 - u * .6), ang + (i % 2 ? 1 : -1) * (30 + i * 17) * u, 1 - u * u); if (i % 2 === 0) glit(px + 6, py + 8, 9 * (1 - u), 1 - u); } };
const crack = (x, y, len, w, ang) => { const q = P2(x, y, ang); for (const [a0, b] of [[.34, 1], [.58, -1]]) line([q(len * a0, -w * .8), q(len * (a0 + .07), -w * .1 * b), q(len * (a0 + .04), w * .25), q(len * (a0 + .12), w * .85)], 1.4, '#ffffff'); };
/* a single flying or held point, tip at (x,y) pointing to ang: appears, flies the last bit, breaks */
const pt = (x, y, len, ang, a, o = {}) => { const H = o.hold ?? 4; if (PASS === 'bg' || a < -2 || a > H + 9) return; const c = Math.cos(ang * RAD), s = Math.sin(ang * RAD), w = o.w || len / 8.4, back = a < 0 ? -a * 22 : 0, fx0 = x - c * (len + back), fy = y - s * (len + back);
  if (a <= 2) LT.lance(x - c * len * 1.75, y - s * len * 1.75, x - c * len * .3, y - s * len * .3, w * 1.1, PL, 1, clamp(a / 3, 0, 1));
  if (a <= H) { Q(fx0, fy, len, w, ang, o); if (a >= H) crack(fx0, fy, len, w, ang); if (a >= 0 && a < 3) glit(x, y, 16 - a * 4); } else burstUp(fx0, fy, len, w, ang, (a - H) / 8, o.n || 5); };
/* a cluster, packed like a geode: [offset in half widths, height, width, lean, dark back one]. PASS: 'bg' draws what stands tall (behind the opponent), 'fx' only the low front row, null all */
let PASS = null;
const GEO = [[-1.15, .74, .8, 13, 1], [1.2, .68, .8, -14, 1], [-.72, .66, .72, 17, 0], [.78, .58, .74, -19, 0], [0, 1, 1, 0, 0], [-1.6, .34, .6, 31, 0], [1.65, .31, .58, -33, 0], [-.55, .4, .6, 7, 0], [.55, .34, .58, -9, 0]];
const cl = (x, y, H, a, o = {}) => { const hold = o.hold ?? 5; if (a < -2 || a > hold + 10) return; const n = o.n ?? 9, w = o.w || clamp(H / 8.6, 7, 17), tilt = 90 + (o.tilt || 0), g = a === -2 ? .42 : a === -1 ? .82 : a === 0 ? 1.13 : a === 1 ? 1.04 : 1, u = clamp((a - hold) / 9, 0, 1), list = GEO.slice(n >= 9 ? 0 : n >= 7 ? 2 : 4, n >= 9 ? 9 : n >= 7 ? 9 : 9);
  const low = l => H * l[1] <= 58, here = l => !PASS || (PASS === 'fx') === low(l);
  if (PASS !== 'fx') LT.orbL(x, y + 6, w * 3.4 + 14, C.halo, .65 * (1 - u)); if (PASS !== 'bg' && !o.noflash) flashAt(x, y + 8, Math.min(34, w * 2.4), a);
  if (u <= 0) { for (const l of list) if (here(l)) { const [dx, h, wk, d, bk] = l, len = H * h * g, ang = tilt + d; Q(x + dx * w * .82, y - 3, len, w * wk, ang, { back: o.back || bk }); }
    if (PASS !== 'fx') { if (a >= hold - 1) crack(x, y, H, w, tilt); if (a >= 0 && a < 4) glit(x + Math.cos(tilt * RAD) * H, y + Math.sin(tilt * RAD) * H, 15 - a * 3); } }
  else for (const l of list) if (here(l)) { const [dx, h, wk, d] = l; burstUp(x + dx * w * .82, y - 3, H * h, w * wk, tilt + d, u, h > .9 ? 6 : 2); }
  if (PASS !== 'bg' && a >= -1) for (let i = 0; i < 3; i++) { const d = i - 1, k = eo(clamp((a + 1) / 6, 0, 1)); facet(x + d * (w * 2 + 8 + k * 10), y + 3 + Math.sin(Math.PI * clamp((a + 1) / 9, 0, 1)) * (13 + i * 5), 4.5 * (1 - u), 40 + i * 70 + a * 9, 1 - u); } };
/* the hit: light, a star and thin spikes (no arcs) */
const hitFx = (x, y, R, P, h, dir = 0, seed = 0) => { if (h < 0 || h > 12) return; const g = eo((h + 1) / 5), f = clamp((h - 3) / 9, 0, 1), d = dir * RAD;
  LT.orbL(x, y, R * (1.4 - f * .5), P.halo, .7 * (1 - f)); if (h < 3) { LT.star4(x, y, R * (1.35 - h * .3), d + .35, P.core, .1); LT.orbL(x, y, R * .7, P.core, .9); }
  for (let i = 0; i < 7; i++) { const a = d + i / 7 * 6.283 + (rnd(seed + i) - .5) * .8, L = R * (.7 + rnd(seed + i + 9) * .8); LT.spike(x, y, a, L * mix(.2, .9, Math.max(f, g * .3)), L * mix(.6, 1.45, g), R * .08 * (1 - f) * (i % 2 ? .7 : 1.2), i % 3 === 0 ? P.core : i % 3 === 1 ? P.mid : (P.acc || P.halo)); } };
/* a thin beam of light from the staff to the spot */
const raisedLen = J => { let ux = J.h1[0] - J.e1[0], uy = J.h1[1] - J.e1[1] + 9; const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L; return { ux, uy, len: clamp((J.head[1] + 76 - J.h1[1]) / Math.max(.4, uy) - 9, 34, 96) }; };
const staffTop = e => { const Z = typeof lyStaffAt === 'function' && lyStaffAt(e); if (Z) return Z; /* (js/looks/move/psychic.js: where the crystal is drawn) */ const J = e.J, s = e.f.ch.scale || 1; if (e.state === 'attack' && lyRaiseOn(e.f)) { const R = raisedLen({ h1: [J.h1[0] / s, J.h1[1] / s], e1: [J.e1[0] / s, J.e1[1] / s], head: [J.head[0] / s, J.head[1] / s] }); return [J.h1[0] + R.ux * (R.len + 9) * s, J.h1[1] + R.uy * (R.len + 9) * s, Math.atan2(R.uy, R.ux)]; }
  let ux = J.h1[0] - J.e1[0], uy = J.h1[1] - J.e1[1] + 9 * s; const L = Math.hypot(ux, uy) || 1; return [J.h1[0] + ux / L * 163 * s, J.h1[1] + uy / L * 163 * s, Math.atan2(uy, ux)]; };
const beam = (e, x, y, a) => { if (a < 0 || a > 3) return; const [tx, ty] = staffTop(e), pts = []; for (let i = 0; i <= 12; i++) pts.push([mix(tx, x, i / 12), mix(ty, y, i / 12)]); const k = 1 - a / 4;
  LT.add(.25 * k, () => stroke(pts, u => 5.5 - u * 3, [[1, C.halo]])); LT.add(.9 * k, () => stroke(pts, u => 2 - u * 1.4, [[1, C.ice], [.45, '#ffffff']])); LT.orbL(tx, ty, 13, C.ice, k * .7); LT.star4(tx, ty, 9 * k, .3, '#ffffff', .1); };
/* ---------- the spots (the game's own) ---------- */
const PSY = { 'Glyph Burst': 'burst', 'Gravity Well': 'jaws', 'Starburst': 'urchin', 'Echo Ripple': 'needleU', 'Echo Ripple 2': 'needle2', 'Ripple': 'needleU', 'Glyph Spark': 'needle2', 'Crystal Needle': 'needleL', 'Prism Barrage': 'prism', 'Air Glyph Spin': 'wheel', 'Air Glyph Drop': 'drop', 'Air Tap': 'needleD' };
const FLOOR = { 'Floor Glyph': 'needleF', 'Crouch Floor Glyph': 'needleV', 'Glyph Trip': 'scythe', 'Floor Rune': 'needleR', 'Floor Glyph 2': 'needleV', 'Echo Glyph': 'needleF', 'Echo Glyph 2': 'needleR' };
const HAND = { 'Grasping Hands': 'claws', 'Glyph Detonation': 'urchin', 'Gravity Crush': 'jaws', 'Zenith Fall': 'crown', 'Violet Fist': 'lance' };
const LIGHT = new Set(['Ripple', 'Floor Glyph', 'Crouch Floor Glyph', 'Glyph Spark', 'Crystal Needle', 'Floor Rune', 'Floor Glyph 2', 'Echo Glyph', 'Echo Ripple', 'Echo Glyph 2', 'Echo Ripple 2', 'Air Tap']);
const spotOf = e => { const f = e.f, mv = e.mv, s = f.ch.scale || 1, wx = lx => (lyWallX(f.x + f.facing * lx * s) - f.x) * f.facing, L = mv.label;
  if (HAND[L] && mv.lyRoute) return { o: HAND[L], x: e.dist, y: Math.max(0, e.oy) + 80 };
  if (L === 'Crystal Ascension') return { o: 'ladder', x: 80, y: 0 };
  if (L === 'Constellation Burst') return { o: 'stars', x: 100, y: 70 };
  if (mv.giantFist) { const [gx, gy] = mv.giantFist; return { o: L === 'Sky Fist' ? 'spire' : 'lance', x: wx(gx), y: e.y + gy * s }; }
  if (mv.floorGlyph && FLOOR[L] !== null) return { o: FLOOR[L] || 'needleF', x: wx(mv.floorGlyph), y: 0 };
  if (mv.groundBurst) return { o: 'pillars', x: wx(mv.groundBurst), y: 0 };
  if (mv.psyFist && L !== 'Desperate Staff Ram' && !mv.lySmash) { const [px, py] = mv.psyFist; return { o: PSY[L] || 'burst', x: wx(px), y: e.y + py * s }; }
  return null; };

/* ---------- one hero shape per move; returns where the blow lands (for the impact) ---------- */
const OBJ = {
  needleU(x, y, a) { cl(x + 8, 0, 58, a, { n: 5, w: 8, hold: 3, noflash: 1 }); pt(x + 14, y, 62, 1, a, { hold: 3, w: 7.5 }); return [x + 12, y, 22, 0]; },
  needle2(x, y, a) { cl(x + 8, 0, 66, a, { n: 5, w: 9, hold: 3, noflash: 1 }); pt(x + 10, y - 6, 52, 22, a, { hold: 3, w: 6.5 }); pt(x + 6, y + 14, 42, -20, a - 1, { hold: 3, w: 5 }); return [x + 8, y, 24, 20]; },
  needleL(x, y, a) { pt(x + 20, y, 86, -3, a, { hold: 3, w: 8 }); return [x + 18, y, 22, -5]; },
  needleD(x, y, a) { pt(x + 8, y - 8, 60, -46, a, { hold: 3, w: 7 }); return [x, y, 22, -48]; },
  needleF(x, y, a) { cl(x, 0, 92, a, { n: 7, w: 12, hold: 4 }); return [x, 54, 20, 90]; },
  needleV(x, y, a) { cl(x, 0, 84, a, { n: 7, w: 11, hold: 3, tilt: -6 }); return [x, 34, 20, 90]; },
  needleR(x, y, a) { cl(x - 22, 0, 62, a, { n: 5, w: 9, hold: 3 }); cl(x + 16, 0, 102, a - 2, { n: 7, w: 13, hold: 3, tilt: -10 }); return [x + 22, 52, 20, 60]; },
  burst(x, y, a) { cl(x, 0, clamp(y + 70, 138, 158), a, { w: 15, tilt: -5 }); return [x, y, 40, 0]; },
  jaws(x, y, a) { cl(x, 0, 160, a, { w: 16, hold: 6 }); return [x, y, 40, 90]; },
  urchin(x, y, a) { cl(x, 0, clamp(y + 60, 134, 162), a, { w: 15 }); return [x, y, 42, 0]; },
  lance(x, y, a) { pt(x + 38, y, 112, 2, a, { hold: 5, w: 16, n: 6 }); return [x + 34, y, 38, 0]; },
  spire(x, y, a) { cl(x, 0, clamp(y + 48, 150, 178), a, { w: 16, hold: 5 }); return [x, y, 36, 90]; },
  scythe(x, y, a) { cl(x - 30, 0, 136, a, { w: 15, tilt: -46, hold: 4 }); return [x + 40, 26, 28, 10]; },
  pillars(x, y, a) { cl(x, 0, 148, a, { w: 16, hold: 6 }); return [x, 76, 34, 90]; },
  claws(x, y, a) { const g = (1 - eo(clamp((a + 2) / 5, 0, 1))) * 36; pt(x - 16 - g, y, 80, 0, a, { hold: 9, w: 11 }); pt(x + 16 + g, y, 80, 180, a, { hold: 9, w: 11 }); return [x, y, 36, 0]; },
  crown(x, y, a) { const d = (1 - eo(clamp((a + 2) / 4, 0, 1))) * 150; pt(x, y - 24 + d, 150, -90, Math.max(a, -1), { hold: 7, w: 19, n: 6 }); if (a >= 0) cl(x, 0, 56, a, { n: 7, w: 9, noflash: 1 }); return [x, y, 50, -90]; },
  wheel(x, y, a) { pt(x + 30, y + 4, 64, 8, a, { hold: 3, w: 8 }); pt(x + 8, y - 26, 48, -50, a - 1, { hold: 3, w: 6 }); pt(x + 8, y + 30, 48, 58, a - 1, { hold: 3, w: 6 }); return [x, y, 32, 0]; },
  drop(x, y, a) { pt(x, y - 18, 96, -86, a, { hold: 5, w: 13 }); return [x, y - 14, 32, -90]; },
  ladder(x, y, a) { for (let i = 0; i < 4; i++) cl(x + 14 + i * 70, 0, 60 + i * 30, a - i * 2 + 3, { n: 5, tilt: -8, hold: 4 }); return [x + 224, 96, 32, 60]; },
  stars(x, y, a) { const P = [[x, 56], [x + 60, 108], [x + 118, 68], [x + 176, 128], [x + 236, 80]]; P.forEach((q, i) => pt(q[0] + 12, q[1] + 8, 42 + i * 4, 34 - (i % 2) * 68, a - i + 3, { hold: 3 })); return [x + 236, 80, 34, 0]; },
  prism(x, y, a, e) { const k = (e.f.hitCount || 0) % 3; pt(x + 8, y - 12 + k * 14, 66, 24 - k * 24, a, { hold: 3, w: 8.5 }); return [x, y, 32, k * 40 - 30]; },
};

/* ---------- body ---------- */
const oldPose = LOOK.psychic.pose;
const pose = (e, p) => { if (e.state === 'win') return winP(e, p); if (e.id === 'specPower') return powP(e, p); let q = oldPose(e, p); const f = e.f, mv = e.mv;
  if (e.state === 'stand' && q) q = { ...q, a2u: 32, a2l: 105, hd: -5 };
  const behind = z => { if (e.state !== 'attack' || !mv || !lyRaiseOn(f)) return z; const k = Math.min(1, e.t / 3) * clamp((e.S + e.ac + e.rc - e.t) / 6, 0, 1); if (k <= 0 || e.id === 'lyLv2Air' || e.id === 'lyLv3Air') return z; const b = z || p, o = lerpP(b, { ...b, a1u: 214, a1l: 188, hd: Math.min(b.hd || 0, -9), t: Math.min(b.t || 0, 9) - 3 }, k); if (z && z.hu != null && !e.air) o.hu = hipFor(o) + 2; return o; };
  if (e.state !== 'attack' || !mv || mv.kTackle || mv.grab || mv.abNew) return behind(q);
  if (mv.super) return superPose(e, p, e.id === 'lyraPrism' || e.id === 'thousandFists' ? behind(q) : q);
  const S = Math.max(4, e.S), B = LT.beat(e), a = B ? B.a : e.t - e.S, out = clamp((e.S + e.ac + e.rc - e.t) / 8, 0, 1), k = Math.min(1, e.t / 3) * out; if (k <= 0) return behind(q);
  const big = LIGHT.has(mv.label) ? .55 : 1, c = ss(clamp((a + 3) / 3, 0, 1)), over = a >= 0 && a < 7 ? Math.sin(a / 7 * Math.PI) * 4 : 0, b = q || p;
  // wind-up: head back, free arm drawn behind; cast: one line from the back foot to the pointing hand
  const goal = { ...b, t: mix(-18, 15, c) * big + over, hd: mix(-16, 2, c) * big, a2u: mix(-58, 94 + over, c), a2l: mix(-22, 94 + over, c) };
  q = lerpP(b, goal, k); if (!e.air) q.hu = hipFor(q) + 2; return behind(q); };

/* ---------- hair and hem ---------- */
const ribbon = (x, y, dx, dy, w, t, ph, col, hi, edge) => { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([x + dx * u + Math.sin(u * 5 - t * .09 + ph) * 6 * u, y + dy * u * u + Math.sin(u * 4 - t * .09 + ph) * 4 * u]); }
  const r = pts.reverse(); stroke(r, u => w * u + .3, [[1, edge, .8], [1, col], [.3, hi]]); };
const trails = e => { const J = e.J; if (!J.head || !['stand', 'walk', 'jump', 'dash', 'bdash', 'attack', 'win'].includes(e.state) || (e.mv && e.mv.kTackle)) return; const t = e.fr, air = e.state === 'jump', fast = e.state === 'dash' || e.state === 'walk' || e.state === 'bdash', cast = e.state === 'attack', vy = e.vy || 0;
  const lift = air ? clamp(-vy * 4, -46, 52) : fast ? 14 : cast ? 8 : 0, len = fast ? 78 : air ? 58 : cast ? 62 : 40;
  ribbon(J.head[0] - 11, J.head[1] - 6, -len * .8, -58 + lift, 4, t, 0, '#e6e0fa', '#ffffff', '#b9aee0'); ribbon(J.head[0] - 10, J.head[1] - 12, -len * .55, -68 + lift, 3, t, 1.8, '#d3cbee', '#f4f1ff', '#a99cd6');
  ribbon(J.hip[0] - 9, J.hip[1] - 14, -len * .95, -20 + lift * .7, 9, t, 3.2, '#6c3399', '#9d5fd0', '#8a52bd'); };

/* ---------- traps, well, field (crystal) ---------- */
const ground = e => { PASS = null; const f = e.f, t = e.fr, toX = x => (x - f.x) * f.facing;
  if (f.lyTrap) for (const k of Object.keys(f.lyTrap)) { const T = f.lyTrap[k], g = back(clamp(T.t / LY_TRAP_FORM, 0, 1)), x = toX(T.x), end = LY_TRAP_LIFE - T.t; if (end < 40 && end % 6 < 2) continue; LT.orbL(x, 6, 34, C.halo, .5);
    if (k === 'g') cl(x, 0, 40 * g, 3, { n: 5, w: 6, noflash: 1, hold: 99 }); else cl(x, 0, 120 * g, 3, { w: 13, noflash: 1, hold: 99 }); }
  for (const F of f.lyFX || []) { if (F.done == null) F.done = game.frame; const u = game.frame - F.done; if (u < 15) cl(toX(F.x), 0, 150, u, { w: 15, hold: 6 }); }
  const W = f.lyWell; if (W) { const x = toX(W.x), k = eo((W.max - W.life + 4) / 8) * clamp(W.life / 10, 0, 1), cy = 58; // the pull: long streaks flowing straight in, bending a little
    LT.orbL(x, cy, 46 * k, C.halo, .75); cl(x, 0, 104 * k, 3, { n: 9, w: 13, noflash: 1, hold: 99 });
    for (let i = 0; i < 7; i++) { const u = (t * .03 + i * .37) % 1, side = i % 2 ? 1 : -1, sx = x + side * W.r * (.55 + rnd(i) * .45), sy = 14 + rnd(i + 3) * 150, bx = mix(sx, x, .5), by = mix(sy, cy, .5) + (sy > cy ? 26 : -18);
      const at = v => [(1 - v) * (1 - v) * sx + 2 * v * (1 - v) * bx + v * v * x, (1 - v) * (1 - v) * sy + 2 * v * (1 - v) * by + v * v * cy], v0 = u * u, v1 = Math.min(1, v0 + .34), P = []; for (let j = 0; j <= 9; j++) P.push(at(mix(v0, v1, j / 9)));
      const al = k * Math.sin(Math.PI * clamp(u * 1.1, 0, 1)); LT.add(.35 * al, () => stroke(P, z => 9 * z + .3, [[1, C.halo]])); LT.add(al, () => stroke(P, z => 3.2 * z + .2, [[1, i % 3 ? C.lit : C.ice], [.4, '#ffffff']])); } }
  if (e.awake) { const R = Math.min(1, (SPEC_POWER.psychic.t - f.kAwake) / 14) * Math.min(1, f.kAwake / 30) * LY_FIELD; for (const q of [-1, 1]) cl(q * R, 0, 40, 3, { n: 5, w: 6, noflash: 1, hold: 99 }); } };

/* ---------- the supers: four different pictures, one hero shape each ----------
   Lv2 PRISM (duck: one line at face height)   Lv3 CRYSTAL STORM (jump: it comes out of the floor, on an empty violet dark)
   air Lv2 CHANDELIER (duck: a pendulum at face height)   air Lv3 ECLIPSE LENS (step: one column on a lit mark)
   Before the first blow: only her, the light she gathers and the answer cue. Avoided: it plays where it was, at 45 %. */
/* the super's own clock: it runs through the name cut-in too */
const supClock = e => { const F = game.superFlash; return F && F.f === e.f ? (F.max || 45) - F.t : 45 + e.f.mf; };
const wash = (col, al) => { if (al <= 0) return; ctx.save(); ctx.globalAlpha *= al; ctx.fillStyle = col; ctx.fillRect(-1600, -200, 3200, 1500); ctx.restore(); };
/* the great prism: a double-ended quartz that hangs still (also the gem on her staff while awake) */
const prismShape = (x, y, H, al) => { const w = H * .3, T = [x, y + H / 2], B = [x, y - H / 2], a = [x - w, y + H * .2], b = [x - w, y - H * .22], c = [x - w * .15, y + H * .14], d = [x - w * .15, y - H * .27], f = [x + w, y + H * .24], g = [x + w, y - H * .18];
  ctx.save(); ctx.globalAlpha *= al * .92; fill([a, c, d, b], '#e9f6ff'); fill([c, f, g, d], '#7fa4f0'); fill([T, a, c], '#ffffff'); fill([T, c, f], '#bfe2ff'); fill([B, b, d], '#8a6ae0'); fill([B, d, g], '#4a3aa8'); fill([f, [x + w * .55, y + H * .28], [x + w * .55, y - H * .2], g], '#4f63cc'); line([T, a, b, B], 1.4, '#ffffff'); line([T, c, d, B], .9, '#dff6ff'); line([c, f], .8, '#ffffff'); ctx.restore(); };
/* one clean crystal: three faces, a pointed tip, a thin edge. from (x,y), len long, half width w, ang 90 = up */
const GT = [['#b98cff', '#8a52d8', '#4e269a', '#efe2ff'], ['#4b2a80', '#3a1d68', '#2a124e', '#7a52b4'], ['#7a4cc0', '#5a2f9e', '#35176c', '#d9c2ff']];
const gem = (x, y, len, w, ang, tone = 0, al = 1) => { if (len < 4 || al <= .02) return; const q = P2(x, y, ang), C3 = GT[tone], A = q(0, w * .8), B = q(len * .76, w), T = q(len, w * .12), D = q(len * .72, -w), E = q(0, -w * .8), m = q(0, w * .18), M = q(len * .8, w * .2), n = q(0, -w * .38), N = q(len * .77, -w * .36);
  ctx.save(); ctx.globalAlpha *= al; fill([A, B, T, M, m], C3[0]); fill([m, M, T, N, n], C3[1]); fill([n, N, T, D, E], C3[2]); line([A, B, T, D, E], 1.5, C3[3]); line([m, M, T], .9, C3[3]); ctx.restore(); };
/* a few large shards from a broken crystal, u 0..1 */
const shatter = (x, y, len, w, ang, u, al = 1, n = 5) => { if (u <= 0 || u >= 1) return; const c = Math.cos(ang * RAD), s = Math.sin(ang * RAD);
  for (let i = 0; i < n; i++) { const d = len * (.12 + i / n * .8), sd = i % 2 ? 1 : -1, go = eo(u), px = x + c * d + sd * (w * .4 + go * (36 + i * 9)), py = y + s * d + go * (10 + i * 5) - u * u * 90;
    gem(px, Math.max(3, py), Math.max(8, len * .2) * (1 - u * .4), w * .55 * (1 - u * .4), ang + sd * (25 + i * 14) * go, i % 3 === 2 ? 2 : 0, al * (1 - u * u)); } };
/* where the super is aimed: the opponent, or the place it was answered / the mark */
const aim = (e, last) => { const S = e.sr, f = e.f, mf = f.mf; let M = f.lyAimS; if (!M || M.mv !== e.mv) M = f.lyAimS = { mv: e.mv, wx: e.o.x, y: 0 };
  if (S && S.miss) return { x: S.px, y: 0, miss: true, al: .45 };
  if (mf <= last) { M.wx = S && !S.got && S.a === 'step' ? f.x + f.facing * S.x : e.o.x; M.y = Math.max(0, e.oy); }
  return { x: (M.wx - f.x) * f.facing, y: M.y, miss: false, al: 1 }; };
/* her own blows: which one is playing, how long since, and how far the answer cue has grown (0..1, only between the flash and the first blow) */
const clockOf = e => { const H = e.mv.kHits, mf = e.f.mf, flash = !!(game.superFlash && game.superFlash.f === e.f), first = H && H.length ? H[0].su - 1 : 17, left = (e.f.pre || 0) + first - mf;
  let i = -1; if (H && H.length) for (let k = 0; k < H.length; k++) if (mf >= H[k].su - 1) i = k;
  return { mf, H, first, i, a: H && i >= 0 ? mf - (H[i].su - 1) : -9, c: flash ? 0 : clamp(1 - left / 20, 0, 1), live: !flash && mf >= first - 1 }; };
/* a hit on them, or a smaller one on their guard; nothing when it was avoided */
const contact = (e, T, y, R, P, h, dir, seed) => { if (T.miss || h < 0 || !e.hit) return; const g = e.hitKind === 'block'; hitFx(T.x - (g ? 24 : 6), T.y + y, g ? R * .55 : R, P, h, dir, seed); };
const myHit = (e, K) => e.hit > 0 && e.hit < 12 ? e.hit - 1 : -1;
/* a thin straight ray with soft sides */
const ray = (x0, y0, x1, y1, w, col, al) => { if (al <= .02) return; LT.add(.25 * al, () => line([[x0, y0], [x1, y1]], w * 3.2, col)); LT.add(.8 * al, () => line([[x0, y0], [x1, y1]], w, col)); LT.add(.9 * al, () => line([[x0, y0], [x1, y1]], Math.max(1, w * .36), '#ffffff')); };
const glow = (x, y, r, col, al) => LT.orbL(x, y, r, col, al);

/* Lv2: she gathers light at face height; one thin ray; then the prism's fan (three rays at most); one broad beam to finish */
const RC = ['#6fb6ff', '#8ff4ff', '#c79bff'];
const prismSuper = (e, layer) => { const K = clockOf(e), H = K.H, last = H[H.length - 1].su - 1, T = aim(e, last + 2), mf = K.mf, a = mf - last, ck = supClock(e), k = Math.min(1, ck / 6) * clamp(1 - (a - 14) / 12, 0, 1);
  const px = clamp(T.x - 74, 40, 66), py = 118, tx = Math.max(px + 40, T.x), ty = T.y + 118;
  if (layer === 'bg') { wash('#0a1440', .7 * k); glow(0, e.y + 90, 120, '#3d55b8', .28 * k);
    if (K.live && a >= -1) { const g = clamp((a + 2) / 3, 0, 1), f = clamp((a - 5) / 9, 0, 1), W = 24 * g * (1 - f), x1 = tx + 160; if (W > .5) { LT.add(.5 * T.al, () => fill([[px + 10, py + 3], [tx - 20, ty + W * 1.25], [x1, ty], [tx - 20, ty - W * 1.25], [px + 10, py - 3]], '#6fb6ff')); LT.add(.75 * T.al, () => fill([[px + 10, py + 1.5], [tx - 16, ty + W * .55], [x1 - 20, ty], [tx - 16, ty - W * .55], [px + 10, py - 1.5]], '#e6f8ff')); } }
    if (K.live && a < 10) { const g = back(clamp((mf - K.first + 2) / 4, 0, 1)); glow(px, py, 52, '#8fd8ff', .45 * T.al); prismShape(px, py, 58 * g, T.al); } else if (a >= 10) shatter(px, py - 29, 58, 17, 90, (a - 10) / 12, T.al); return; }
  if (!K.live) {
    if (K.c > 0) line([[px, py], [mix(px, tx + 30, eo(K.c)), mix(py, ty, eo(K.c))]], 1.5, `rgba(223,246,255,${.5 + .5 * K.c})`); return; }
  const [sx, sy] = staffTop(e); if (a < 0) ray(sx, sy, px, py + 26, 2.2, '#9fd8ff', .7 * T.al);
  if (a < -1) { for (let j = 0; j < 3; j++) { const i = K.i - j; if (i < 0) break; const q = i % 3, yy = ty + (i === 0 ? 0 : [-7, 6, 22][q]), age = mf - (H[i].su - 1), al = clamp(1 - age / 15, 0, 1) * T.al;
      const ex = tx + 160, ey = py + (yy - py) * (ex - px) / (tx - px); ray(px + 14, py, ex, ey, age < 4 ? 5 - age * .5 : 2.4, RC[q], al); }
    contact(e, T, ty - T.y, 30, { ...IP, acc: RC[K.i % 3] }, myHit(e), (K.i % 3 - 1) * 20, K.i * 7); }
  else contact(e, T, ty - T.y, 34, IP, a, 0, 77); };

/* Lv3: an empty violet dark. Low points run along the floor; then one great crystal for every four blows, at most three standing; one huge one to finish */
const OFF = [30, 112, -22], LEAN = [-9, -24, 13];
const stormSuper = (e, layer) => { const mf = e.f.mf, last = 86, T = aim(e, 92), ck = supClock(e), flash = !!(game.superFlash && game.superFlash.f === e.f), K = clockOf(e), k = Math.min(1, ck / 8) * clamp(1 - (mf - 106) / 14, 0, 1), tx = T.x;
  if (layer === 'bg') { wash('#140a28', .93 * k); glow(0, e.y + 90, 125, '#6a3ab0', .3 * k);
    if (flash || mf < 15) return;
    if (mf < last - 1) { const n = Math.floor((mf - 16) / 12);
      for (let i = Math.max(0, n - 2); i <= n; i++) { const born = 16 + i * 12, age = mf - born, up = clamp((age + 2) / 3, 0, 1), sink = clamp((age - 14) / 12, 0, 1), old = i < n, low = i === 0; if (sink >= 1) continue;
        const x = tx + (low ? 16 : OFF[i % 3]), H = (low ? 64 : old ? 132 : 188) * up * (1 - sink), lean = low ? -16 : LEAN[i % 3];
        gem(x, -4, H, low ? 21 : old ? 19 : 25, 90 + lean, old ? 1 : 0, T.al * (1 - sink * .5));
        if (!old && age < 6) glow(x, 6, 70, '#d8c2ff', (1 - age / 6) * T.al); }
      if (mf >= last - 4) glow(tx + 34, 4, 90, '#d8c2ff', (mf - last + 5) / 6 * T.al); }
    else { const b = mf - last, g = back(clamp((b + 2) / 4, 0, 1)), u = clamp((b - 16) / 12, 0, 1);
      if (u <= 0) { gem(tx + 30, -8, 312 * g, 46, 87, 2, T.al); if (b >= 6) crack(tx + 30, -8, 312, 46, 87); if (b >= 9) crack(tx + 44, 60, 200, 30, 94); if (u <= 0) e.f.lyGreat = { wx: e.f.x + e.f.facing * (tx + 30), al: T.al, seen: globalT, from: null }; }
      else { shatter(tx + 30, -8, 312, 46, 87, u, T.al, 6); if (u > .5) e.f.lyGreat = null; }
      glow(tx + 14, 6, 140, '#efe2ff', clamp(1 - b / 10, 0, 1) * T.al); }
    return; }
  if (!flash && K.c > 0 && mf < 24) { const reach = mix(30, tx + 20, eo(K.c * 1.15)), al = mf < 16 ? 1 : clamp(1 - (mf - 16) / 8, 0, 1); // (the cue: a low line of points running along the floor to them)
      for (let i = 0, x = 34; x <= reach; i++, x += 19) { const near = clamp((reach - x) / 60, 0, 1), h = (9 + 19 * K.c) * (i % 2 ? .65 : 1) * (.5 + .5 * near); gem(x, -2, h, 4.6, 66, 0, al); }
      glow(reach, 6, 30, '#e6d4ff', .9 * al); LT.add(.5 * al, () => line([[30, 2], [reach, 2]], 2.4, '#b48cff')); }
  if (mf >= last - 1) { if (mf < last + 18) contact(e, T, 78, 58, IP, mf - last - 1, -70, 41); }
  else if (mf >= 16) { const age = (mf - 16) % 12; contact(e, T, mf < 28 ? 24 : 78, age < 3 ? 34 : 24, IP, myHit(e), -60, mf); } };

/* air Lv2: one crystal on a thread of light from her raised staff, swinging through them at face height, wider each time; then the thread snaps */
/* a long crystal drop, centre (x,y), point down when ang = 90: three tones, thin edge */
const drop = (x, y, len, ang, al = 1, edge = false) => { if (len < 4 || al <= .02) return; ctx.save(); ctx.translate(x, y); ctx.rotate((ang - 90) * RAD); ctx.scale(len / 90, len / 90); ctx.globalAlpha *= al;
  const T = [0, 45], L = [-16, 2], R = [16, 2], U = [-7, 28], V = [7, 28], P = [0, -45], M = [-4, 4], N = [5, 4];
  if (edge) { line([T, U, L, P, R, V, T], 1.4, '#f6efff'); line([T, M, P], .8, '#d8c2ff'); ctx.restore(); return; }
  fill([T, U, L, P, M], '#e6d6ff'); fill([T, M, P, N], '#a773ee'); fill([T, N, P, R, V], '#5b2fa8'); fill([L, M, P], '#c4a2fa'); fill([N, R, P], '#3f1d80');
  line([T, U, L, P, R, V, T], 1.3, '#f6efff'); line([T, M, P], .8, '#ffffff'); line([T, N, P], .8, '#cdb0ff'); ctx.restore(); };
const snapOf = H => H[H.length - 2].su + 5;
const chanSuper = (e, layer) => { const K = clockOf(e), H = K.H, last = H[H.length - 1].su - 1, T = aim(e, last), mf = K.mf, a = mf - last, ck = supClock(e), k = Math.min(1, ck / 8) * clamp(1 - (a - 14) / 10, 0, 1), tx = Math.max(56, T.x), hy = T.y + 126;
  const flash = !!(game.superFlash && game.superFlash.f === e.f), [sx, sy] = staffTop(e);
  if (layer === 'bg') { wash('#160a2a', .76 * k); glow(0, e.y + 80, 120, '#5a369c', .28 * k); if (a >= 0) glow(tx, 4, 130 * clamp((a + 1) / 4, 0, 1), '#d8c2ff', clamp(1 - a / 14, 0, 1) * T.al); if (K.live) chanBody(); return; }
  if (!K.live) { if (!flash && K.c > 0) { const x0 = Math.max(30, tx - 85), x1 = mix(x0, tx + 90, eo(K.c)), pts = []; for (let i = 0; i <= 14; i++) { const x = mix(x0, x1, i / 14); pts.push([x, hy - 12 + (x - tx) * (x - tx) / 480]); } // (the cue: its path, one flat line at face height)
      LT.add(.3 * K.c, () => stroke(pts, u => 3 + 7 * u * K.c, [[1, '#a86be8']])); LT.add(.5 + .5 * K.c, () => stroke(pts, u => .5 + 2.2 * u, [[1, '#f3eaff']])); glow(x1, pts[14][1], 8 + 12 * K.c, '#e9d8ff', K.c); }
    return; }
  const D = e.f.lyDrop; if (D && a < 0 && !T.miss && game.frame - D.fr <= 1 && Math.abs(D.p[0] - D.x) < 40) drop(D.p[0], D.p[1], D.len, D.ang, .55 * (1 - Math.abs(D.p[0] - D.x) / 60), true);
  if (mf < snapOf(H)) contact(e, T, 108, 26, IP, myHit(e), K.i % 2 ? 180 : 0, K.i * 5);
  if (a >= 0 && !T.miss) { contact(e, T, 28, 40, IP, a, -90, 88); if (a < 12) LT.floor(tx, 56, IP, a, 4); }
  function chanBody() {
  // one long drop; it passes through them on every blow and swings out 110 px to the other side in between
  const posAt = m => { let i = 0; for (let j = 0; j < H.length - 1; j++) if (m >= H[j].su - 1) i = j; const t0 = H[i].su - 1, u = clamp((m - t0) / (H[i + 1].su - 1 - t0), 0, 1), side = i % 2 ? -1 : 1;
    const x = m < t0 ? tx - (t0 - m) * 22 : tx + side * 110 * Math.sin(Math.PI * u); return [x, hy + (x - tx) * (x - tx) / 300]; };
  const snapM = snapOf(H), tiltAt = p => Math.atan2(sy - p[1], sx - p[0]) / RAD;
  if (a < 0) { let p, ang;
    const tr = [], trA = clamp((mf - K.first) / 6, 0, 1) * clamp((snapM + 6 - mf) / 6, 0, 1); for (let i = 0; i <= 24; i++) { const x = tx - 110 + i * 220 / 24; tr.push([x, hy + (x - tx) * (x - tx) / 300]); }
    if (trA > 0) line(tr, 1.2, `rgba(214,190,255,${.4 * trA * T.al})`);
    if (mf < snapM) { p = posAt(mf); ang = tiltAt(p); }
    else { const p0 = posAt(snapM), u = clamp((mf - snapM) / (last - snapM), 0, 1); p = [mix(p0[0], tx, eo(u * 1.4)), u < .4 ? p0[1] + Math.sin(Math.PI * u / .8) * 62 : mix(p0[1] + 62, 46, ei((u - .4) / .6))]; ang = mix(tiltAt(p0), 90, eo(u * 2.5)); } // (it comes loose and falls point first)
    const g = back(clamp((mf - K.first + 2) / 4, 0, 1)), top = [p[0] + Math.cos(ang * RAD) * 45 * g, p[1] + Math.sin(ang * RAD) * 45 * g];
    if (mf < snapM) ray(sx, sy, top[0], top[1], 1.6, '#c9a4ff', .9 * T.al); else { const u = clamp((mf - snapM) / 7, 0, 1); ray(sx, sy, mix(sx, top[0], .5 * (1 - u)), mix(sy, top[1], .5 * (1 - u)) - 30 * u, 1.4, '#c9a4ff', (1 - u) * T.al); }
    glow(p[0], p[1], 46, '#b98cff', .32 * T.al); drop(p[0], p[1], 90 * g, ang, T.al); e.f.lyDrop = { p, ang, len: 90 * g, al: T.al, x: tx, fr: game.frame }; }
  else { const u = clamp((a - 1) / 16, 0, 1), y0 = T.miss ? 0 : Math.max(0, T.y); // (it strikes the floor point first and breaks into six clear shards)
    if (a < 2) { drop(tx, y0 + 42, 90, 90, T.al); crack(tx, y0 + 4, 80, 14, 90); } else if (u < 1) for (let i = 0; i < 6; i++) { const d = i - 2.5, go = eo(u), x = tx + d * (12 + 36 * go), y = y0 + 14 + (i % 3) * 16 * (1 - u) + Math.sin(Math.PI * Math.min(1, u * 1.15)) * (26 + (i * 13) % 30) - u * 10;
      drop(x, Math.max(8, y), 44 - (i % 3) * 6, 90 - d * (22 + 34 * go), T.al * (1 - u * u)); } } } };

/* air Lv3: high above, one clear lens; a dark disc slides over it; one column of pale light burns down on the lit mark, pulsing with every blow, the last wide with a golden rim */
const oval = (x, y, rx, ry, col, w, al = 1) => { ctx.save(); ctx.globalAlpha *= al; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.2832); if (w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); } else { ctx.fillStyle = col; ctx.fill(); } ctx.restore(); };
const lensSuper = (e, layer) => { const K = clockOf(e), H = K.H, last = H[H.length - 1].su - 1, T = aim(e, last), mf = K.mf, a = mf - last, ck = supClock(e), k = Math.min(1, ck / 8) * clamp(1 - (a - 18) / 14, 0, 1), flash = !!(game.superFlash && game.superFlash.f === e.f);
  const S = e.sr, tx = S && !S.got && !S.miss ? S.x : T.x, ly = 254, age = K.a, pulse = K.live ? clamp(1 - age / 7, 0, 1) : 0, fin = a >= 0;
  if (layer === 'bg') { wash('#070518', .74 * k); glow(0, e.y + 80, 115, '#4a3a90', .28 * k);
    const patch = flash ? 0 : K.live ? clamp(1 - (a - 10) / 12, 0, 1) : clamp(K.c * 2.4, 0, 1);
    if (patch > 0) { const g = K.live ? 1 : .45 + .55 * K.c, al = patch * T.al; // (the mark: a flat pool of moonlight, 124 wide)
      oval(tx, 0, 62, 7, '#cfc4ff', 0, (K.live ? .34 : .5 * g) * al); oval(tx, 0, 40, 4.4, '#f4f0ff', 0, .45 * g * al);
      ctx.save(); ctx.globalAlpha *= al; ctx.beginPath(); ctx.ellipse(tx, 0, 62, 7, 0, Math.PI, 2 * Math.PI); ctx.strokeStyle = '#fbf9ff'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); }
    if (!K.live) { if (!flash && K.c > 0) glow(tx + 6, ly, 26 + 30 * K.c, '#cfc4ff', .7 * K.c); return; }
    if (a > 20) return;
    const g = back(clamp((mf - K.first + 2) / 4, 0, 1)), W = fin ? 60 * clamp((a + 1) / 3, 0, 1) * clamp(1 - (a - 9) / 10, 0, 1) : (27 + 13 * pulse) * g, al = T.al;
    if (W > 1) { const col = (w, c, v) => LT.add(v * al, () => fill([[tx - w * .62, ly - 14], [tx + w * .62, ly - 14], [tx + w, 0], [tx - w, 0]], c));
      col(W * 1.25, '#3c2a86', .55); col(W * .9, '#7458c4', fin ? .42 : .24 + .14 * pulse); col(W * .34, '#cfc2ff', fin ? .34 : .12 + .2 * pulse);
      if (fin) for (const s of [-1, 1]) { LT.add(al, () => line([[tx + s * W * .62, ly - 14], [tx + s * W, 0]], 7, '#ffc24a')); LT.add(al, () => line([[tx + s * W * .62, ly - 14], [tx + s * W, 0]], 1.6, '#fffbe8')); }
      ctx.save(); ctx.translate(tx, 2); ctx.scale(1, .17); glow(0, 0, W * 1.6, fin ? '#ffe9b0' : '#efe8ff', (.5 + .5 * pulse) * al); ctx.restore(); }
    // the lens, its light, and the moon's shadow sliding over it
    const fade = clamp(1 - (a - 14) / 6, 0, 1) * al * g, ec = clamp((mf - K.first) / (last - K.first), 0, 1);
    glow(tx, ly, 96, fin ? '#ffd98a' : '#bfb0ff', (.4 + .25 * pulse) * fade);
    oval(tx, ly, 80, 27, 'rgba(190,180,245,.34)', 0, fade); oval(tx - 14, ly + 6, 46, 11, 'rgba(255,255,255,.3)', 0, fade * (1 - ec));
    ctx.save(); ctx.beginPath(); ctx.ellipse(tx, ly, 80, 27, 0, 0, 6.2832); ctx.clip(); oval(mix(tx - 154, tx, ec), ly, 76, 26, '#0b0720', 0, fade); ctx.restore();
    oval(tx, ly, 80, 27, fin ? '#ffd98a' : '#e8e0ff', fin ? 4 : 1.8, fade); if (fin) oval(tx, ly, 76, 24, '#fffbe8', 1.4, fade);
    return; }
  if (K.live && a < 20) contact(e, T, fin ? 70 : 96, fin ? 40 : 26, fin ? { ...IP, halo: '#ffd98a', acc: '#ffd98a', mid: '#ffe9b0' } : IP, fin ? a : myHit(e), -90, fin ? 99 : K.i * 3); };

const greatBreak = e => { const M = e.f.lyGreat; if (!M) return; if (globalT - M.seen < 1.5) return; if (M.from == null) M.from = globalT; const u = (globalT - M.from) / 16; if (u >= 1) { e.f.lyGreat = null; return; }
  wash('#140a28', .85 * (1 - u)); shatter((M.wx - e.f.x) * e.f.facing, -8, 312, 46, 87, Math.max(.06, u), M.al, 6); };
const superDraw = (e, layer) => { PASS = null; const id = e.id; if (id === 'lyraPrism') prismSuper(e, layer); else if (id === 'thousandFists') stormSuper(e, layer); else if (id === 'lyLv2Air') chanSuper(e, layer); else if (id === 'lyLv3Air') lensSuper(e, layer); };

/* ---------- her body in the supers ---------- */
const CHAN = [LK.P(4, 222, 194, -30, -8, 26, -34, -8, -52, { hd: 8 }), LK.P(-5, 232, 200, -62, -34, 40, -20, 6, -46, { hd: 9 }), LK.P(12, 214, 188, 30, 66, 12, -48, -26, -66, { hd: 6 })];
const LENS = [LK.P(-2, 222, 194, 56, 104, 30, -30, -6, -46, { hd: 6 }), LK.P(-6, 232, 198, 80, 84, 36, -36, 0, -52, { hd: 6 }), LK.P(17, 128, 120, 40, 62, 46, -28, -14, -66, { hd: 8 })];
const OPEN = LK.P(36, 46, 42, -52, -20, 44, 8, -30, -40, { hd: 16 });
const superPose = (e, p, q) => { const K = clockOf(e), H = K.H, mf = K.mf; let z = q || p, air = e.id === 'lyLv2Air' || e.id === 'lyLv3Air';
  const lastM = H && H.length ? H[H.length - 1].su - 1 : 92, out = clamp((e.S + e.ac + e.rc - e.t) / 8, 0, 1), k = Math.min(1, e.t / 5) * out;
  if (e.id === 'lyLv2Air') { const side = K.i % 2 ? -1 : 1, s = K.live ? Math.sin(clamp(K.a / 9, 0, 1) * Math.PI) * side : 0; let g = lerpP(CHAN[0], s > 0 ? CHAN[1] : CHAN[2], Math.abs(s) * .8);
    if (mf >= lastM - 9) g = lerpP(lerpP(g, CHAN[1], clamp((mf - lastM + 9) / 4, 0, 1)), CHAN[2], clamp((mf - lastM + 2) / 3, 0, 1)); z = lerpP(p, g, k); }
  else if (e.id === 'lyLv3Air') { const pulse = K.live ? clamp(1 - K.a / 7, 0, 1) : 0; let g = lerpP(LENS[0], LENS[1], K.live ? .3 + .7 * pulse : K.c); if (mf >= lastM - 2) g = lerpP(g, LENS[2], clamp((mf - lastM + 2) / 4, 0, 1)); z = lerpP(p, g, k); }
  if (e.sr && e.sr.miss) { const from = mf - (lastM + 8), w = clamp(from / 8, 0, 1) * out; if (w > 0) { z = lerpP(z, { ...OPEN, t: OPEN.t + Math.sin(mf * .16) * 4 }, w); if (!air) z.hu = hipFor(z) + 2; } }
  return z; };

/* the spell at its spot (it plays on by its own clock, also after the move has ended) and the falling star's landing */
const spells = e => { const f = e.f, mv = e.state === 'attack' && e.mv;
  if (mv && !mv.super && !mv.lySmash && !mv.kTackle && !mv.grab && !mv.abNew && mv.label !== 'Crystal Shard') { const S = spotOf(e), B = LT.beat(e); if (S && B) { const a = mv.lyRoute ? e.t - e.S : B.a; if (a >= -2 && a < 20) f.lySp = { wx: f.x + f.facing * S.x, y: S.y, fr: game.frame - a, o: S.o, mv }; } else if (!S && f.lySp && f.lySp.mv !== mv) f.lySp = null; }
  const Z = f.lySp; if (Z && !(mv && mv.super)) { const a = game.frame - Z.fr; if (a > 18 || a < -3) f.lySp = null; else { const x = (Z.wx - f.x) * f.facing; if (mv && PASS === 'fx') beam(e, x, Z.y || 30, a);
    const hitAt = OBJ[Z.o](x, Z.y, a, e); if (hitAt && PASS === 'fx') { const [ix, iy, R, dir] = hitAt; if (mv && e.hit > 0 && e.hit < 14) hitFx(ix, iy, R, IP, e.hit - 1, dir, 5); else if (a >= 0) hitFx(ix, iy, R * .55, PL, a, dir, 11); } } }
  if (f.lyStarAt && globalT - f.lyStarAt.fr > 1.5) { const S = f.lyStarAt, a = Math.floor(globalT - S.fr) - 2, x = (S.x - f.x) * f.facing; if (a > 14) f.lyStarAt = null; else { cl(x, 0, 140, a, { w: 15, hold: 4 }); if (PASS === 'fx') hitFx(x, Math.max(30, S.y), 52, IP, a, -90, 9); } }
  if (f.lyLift && PASS === 'bg') { const L = f.lyLift; if (game.frame - L.fr <= 1) cl((L.x - f.x) * f.facing, 0, L.H, L.a, { w: L.w, hold: 5 }); } };

/* ---------- layers ---------- */
const bg = e => { const f = e.f, mv = e.state === 'attack' && e.mv;
  if (mv && mv.super) superDraw(e, 'bg');
  ground(e); if (!(mv && mv.super)) greatBreak(e); trails(e);
  PASS = 'bg'; spells(e); PASS = null;
  if (mv && mv.abNew) oarBlade(e);
  if (e.state === 'dash' || e.state === 'bdash') { const fw = e.state === 'dash'; ctx.save(); if (!fw) ctx.scale(-1, 1); LT.rush(e, PL, 20, 120, 80); ctx.restore(); }
};
const fx = e => { const f = e.f, mv = e.state === 'attack' && e.mv;
  if (mv && !mv.kTackle && !mv.grab && e.J.h1 && lyRaiseOn(f)) { const [x, y] = staffTop(e), B = LT.beat(e), a = B ? B.a : -9; LT.orbL(x, y, a >= -1 && a < 6 ? 18 : 11, C.halo, a >= -1 && a < 6 ? .7 : .35); }
  if (mv && mv.lySmash) smash(e);
  else if (mv && mv.kTackle) ram(e);
  else if (mv && (mv.grab || (f.th && f.th.mv === mv))) { const T = f.th; if (T && T.mv === mv && T.d) { const a = (f.thT || 0) - 23, d = T.d, cx = (d.x - f.x) * f.facing, cy = (d.thH != null ? d.thH : 72); // held in a crown of crystals that bursts as she lets go
      if (a < 0) cl(cx, 0, Math.min(Math.max(30, cy - 34), (f.thT || 0) * 9), 3, { n: 4, w: 9, noflash: 1, hold: 99 }); else cl(cx, 0, Math.max(60, cy + 20), a, { n: 4, w: 11, hold: 2 });
      hitFx(cx, cy, 40, IP, a, -90, 3); } }
  else if (mv && mv.abNew) oar(e);
  else if (mv && mv.label === 'Crystal Shard') shard(e);
  else if (mv && mv.super) superDraw(e, 'fx');
  PASS = 'fx'; spells(e); PASS = null;
  const L = f.lyLift; if (L) { if (game.frame - L.fr > 1) f.lyLift = null; }
  // guard: a standing pane of crystal
  if (e.state === 'guard' || e.state === 'blockstun') { const k = e.state === 'guard' ? eo(e.st / 4) : 1, jolt = e.state === 'blockstun' ? Math.max(0, 6 - e.st) : 0, x = 54 - jolt;
    LT.orbL(x, 76, 60, C.halo, .2 * k); cl(x, 0, 136 * k, 3, { n: 3, w: 15, noflash: 1, hold: 99 }); if (jolt) { flashAt(x + 8, 100, 20, 0); hitFx(x + 12, 100, 32, IP, e.st, 180, 7); } }
};

const shard = e => { const a = e.t - e.S, end = clamp(e.dist + 10, 90, 320), y = e.y + 80; if (a < -2 || a > 15) return; beam(e, 40, y, a); pt(mix(120, end, clamp((a + 2) / 3, 0, 1)), y, 112, 0, a, { hold: 6, w: 16, n: 6 }); hitFx(end, y, 38, IP, a - 1, 0, 2); };
/* the armor break: one short thick bright point driven out to the box's far end; a streak of light from her hand behind it */
const oarBlade = () => {};
const oar = e => { const mv = e.mv, b = mv.abBox; if (!b) return; const y = (b[2] + b[3]) / 2, far = b[1], t = e.f.mf - e.mv.startup; if (t < 0) { const [tx, ty] = staffTop(e); LT.orbL(tx, ty, 10 + e.f.mf * 2, C.halo, .6); if (t < -2) return; } if (t > 14) return;
  const len = Math.min(118, far - e.J.h1[0]), tip = mix(e.J.h1[0] + len, far, clamp((t + 2) / 3, 0, 1)); if (t >= -2 && t <= 3) LT.lance(e.J.h1[0], y, tip - len * .6, y, 15, PL, 1, clamp(t / 4, 0, 1));
  if (t <= 4) { Q(tip - len, y, len, 18, 0); if (t >= 0) { const cr = [[tip - 56, y + 6], [tip - 42, y - 5], [tip - 30, y + 4], [tip - 16, y - 3]]; line(cr, 3, '#7a0f2c'); line(cr, 1.3, '#ffffff'); } } else burstUp(tip - len, y, len, 18, 0, (t - 4) / 9, 6);
  hitFx(far - 4, y, 30, IP, t, 0, 6); };
/* guard dash: she rides behind a great crystal point */
const ram = e => { const a = e.t - e.S, y = 72, g = back(clamp(e.t / 6, 0, 1)); if (a < e.ac) { Q(30, y, 112 * g, 20 * g, 1); Q(40, y + 16, 64 * g, 9 * g, 17); Q(40, y - 16, 56 * g, 8 * g, -16); if (e.t > 2) LT.rush(e, PL, y - 44, y + 46, 120); if (e.live) flashAt(142, y, 17, 0); } else burstUp(30, y, 112, 20, 1, (a - e.ac + 1) / 10, 7); };
/* air smashes: a great crystal from above (c), or a rain of five (s) */
const smash = e => { const f = e.f, mv = e.mv, H = mv.kHits && mv.kHits[0]; if (!H) return; const SU = H.su, k = f.mf - (SU - 1), c = mv.lySmash === 'c', FL = Math.max(5, Math.min(c ? 8 : 14, SU - 1)); if (k < -FL || k > 14) return;
  const tx = (rlX(f, e.o, RL_TECH) - f.x) * f.facing, ty = e.oy + 4, fall = clamp((k + FL) / FL, 0, 1), y = ty + 260 * (1 - fall * fall);
  if (c) pt(tx, y + 6, 170, -90, Math.max(-1, Math.min(k, 14)), { hold: 4, w: 24, n: 6 });
  else for (let i = 0; i < 5; i++) { const o = i - 2; pt(tx + o * 34, y + 18 + Math.abs(o) * 10, 80, -90 - o * 8, Math.max(-1, k - (i % 2)), { hold: 4, w: 10 }); }
  if (k >= 0) { cl(tx, 0, c ? 66 : 46, k, { n: 4, w: c ? 9 : 7, noflash: 1 }); hitFx(tx, ty + 46, c ? 62 : 46, IP, k, -90, 8); } };

/* ---------- power-up and win ---------- */
const hv = f => f.ch.hover ? hoverOf(f) : 0;
const P0 = LK.P(-4, 35, 112, 32, 105, 10, -6, -2, -30, { hd: -4 });
const PW = [LK.P(14, 35, 138, 45, 128, 52, -30, 6, -68, { hd: 9 }), LK.P(23, 24, 128, 38, 142, 72, -52, 2, -86, { hd: 14 }), LK.P(-7, 54, 173, -40, -6, 15, -3, -17, -27, { hd: -7 })];
// her gathering has its own coil: the game's generic start-up shape is off for this one move (drawing only)
if (typeof TELL_MOVE !== 'undefined') TELL_MOVE.psychic = { ...TELL_MOVE.psychic, 'Power-up': '' };
const powP = (e, p) => { const mf = e.f.mf, b = { ...p }, q = LK.keys([[0, b], [12, PW[0]], [46, PW[1]], [50, PW[2]], [60, PW[2]], [70, b]], mf); if (typeof LYRA_SPIN !== 'undefined') LYRA_SPIN = null; q.hu = hipFor(q) + 2; return q; };
const WN = [LK.P(-9, 96, 168, -52, -18, 12, -4, -6, -30, { hd: -10 }), LK.P(11, 42, 176, 44, 92, 42, -20, -8, -52, { hd: 3 }), LK.P(9, -24, 172, 60, 90, 86, -4, -3, -92, { hd: 12 })];
const winP = (e, p) => { const t = e.st, q = LK.keys([[0, P0], [18, WN[0]], [23, WN[1]], [38, WN[1]], [68, WN[2]]], t); const o = { ...q };
  if (t > 68) { const br = Math.sin((t - 68) * .06); o.t += br * .8; o.a2l += br * 3; o.a2u += br; }
  o.hu = hipFor(o) + 6 * (1 - clamp(t / 20, 0, 1)) - hv(e.f) * clamp((t - 16) / 6, 0, 1); return o; };
/* the floor under her, frozen to a small clear crystal plate */
const PLT = [[-62, 0], [-44, 6], [-10, 9], [28, 7], [60, 2], [42, -6], [6, -9], [-38, -6]];
const plate = (k, al) => { if (k <= 0 || al <= 0) return; ctx.save(); ctx.globalAlpha *= al; const P = PLT.map(q => [q[0] * k, 1 + q[1] * k]);
  fill(P, 'rgba(170,215,255,.34)'); fill([P[0], P[1], P[2], [-8 * k, 1]], 'rgba(240,250,255,.42)'); fill([P[4], P[5], P[6], [-8 * k, 1]], 'rgba(150,110,235,.34)');
  for (const i of [1, 2, 4, 6]) line([[-8 * k, 1], P[i]], .8, 'rgba(255,255,255,.6)'); line([...P, P[0]], 1.3, '#dff4ff'); ctx.restore(); };
/* the lit crystal that sits on her staff while she is awake */
const headGem = (x, y, H, ang, t, al = 1) => { LT.orbL(x, y, H * .95, C.halo, (.6 + .12 * Math.sin(t * .08)) * al); LT.orbL(x, y, H * .42, C.ice, .55 * al); ctx.save(); ctx.translate(x, y); ctx.rotate((ang - 90) * RAD); prismShape(0, 0, H, al); ctx.restore();
  const g = (t % 96) / 12; if (g < 1) glit(x - H * .16, y + H * .28, H * .42 * Math.sin(Math.PI * g), al); };
const awakeOn = e => e.awake && e.id !== 'specPower' && e.J.h1 && !['down', 'getup', 'knock', 'win'].includes(e.state) && !(e.mv && (e.mv.kTackle || e.mv.grab || e.mv.abNew));
const powerBg = e => { if (e.id === 'specPower') { const mf = e.f.mf; plate(eo((mf - 4) / 24), clamp((68 - mf) / 8 + (mf >= 48 ? .8 : 0), 0, 1)); }
  else if (e.awake && !e.air && ['stand', 'guard', 'blockstun', 'crouch'].includes(e.state)) plate(1, .7 * Math.min(1, e.f.kAwake / 30)); };
const powerFx = e => { const f = e.f;
  if (e.id === 'specPower') { const mf = f.mf, [tx, ty0, a] = staffTop(e), ty = ty0 + hv(f), A = a / RAD;
    if (mf < 48) { LT.orbL(tx, ty, 8 + 22 * clamp((mf - 8) / 40, 0, 1), C.halo, .75);
      for (let i = 0; i < 12; i++) { const u = (mf - 5 - i * 2.2) / 17; if (u <= 0 || u >= 1) continue; const sx = (i % 2 ? 1 : -1) * (16 + rnd(i + 2) * 48), at = v => { const w = v * v; return [mix(sx, tx, w) + Math.sin(Math.PI * v) * sx * .35, mix(3, ty, w) + Math.sin(Math.PI * v) * 14]; };
        const q = at(u), o = at(Math.max(0, u - .16)); LT.add(.7, () => stroke([o, [(o[0] + q[0]) / 2, (o[1] + q[1]) / 2], q], z => 2.4 * z + .2, [[1, C.ice]])); facet(q[0], q[1], 6.5 - u * 3, Math.atan2(q[1] - o[1], q[0] - o[0]) / RAD, clamp(u * 4, 0, 1)); } }
    else { const b = mf - 48; if (b < 6) { flashAt(tx, ty, 34, b); LT.orbL(0, 4, 90, C.ice, .5 * (1 - b / 6)); } burstUp(tx, ty - 8, 46, 26, 90, b / 14, 7);
      headGem(tx, ty, 34 + 16 * clamp(1 - b / 8, 0, 1), A, e.fr); } }
  else if (awakeOn(e)) { const [tx, ty, a] = staffTop(e); headGem(tx, ty + hv(f), 34, a / RAD, e.fr, Math.min(1, f.kAwake / 30)); } };
/* win: the staff planted, one quartz flower */
let WFX = null;
const winFx = e => { const f = e.f, t = e.st, J = e.J, h = hv(f); if (!J.h1) return; const s = f.ch.scale || 1;
  if (!WFX || WFX.f !== f || WFX.s !== s) { const L = lkJ(f, WN[2], hipFor(WN[2])); WFX = { f, s, x: Math.max(L.h2[0] + 12, 58), H: clamp(L.h2[1] - f.y - 34, 28, 58) }; }
  let ux = J.h1[0] - J.e1[0], uy = J.h1[1] - J.e1[1] + 9 * s; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l;
  if (t < 23) { const [x, y, a] = staffTop(e); headGem(x, y + h, 26, a / RAD, e.fr); return; }
  const top = 190 * s, x = J.h1[0] + ux / Math.max(.3, uy) * (top - J.h1[1] - h), foot = J.h1[0] - ux / Math.max(.3, uy) * (J.h1[1] + h);
  headGem(x, top, 32, Math.atan2(uy, ux) / RAD, e.fr);
  const b = t - 23; if (b < 14) { flashAt(foot, 5, 22, b); cl(foot, 0, 30, b - 1, { n: 5, w: 5, noflash: 1, hold: 4 }); LT.orbL(foot, 3, 50, C.ice, .7 * (1 - b / 14)); }
  const g = eo((t - 34) / 28); if (g <= 0) return; const { x: X, H } = WFX, y = H * g, open = back(clamp((t - 64) / 30, 0, 1)), br = Math.sin(t * .05), sz = .35 + .65 * g;
  plate(.55 * g, .55);
  Q(X, -2, y + 4, 3, 90, { back: 1 }); Q(X - 1, 1, 30 * g, 5.5, 156); Q(X, y * .34, 19 * g, 4, 34); Q(X + 3, -2, 12 * g, 4, 66, { back: 1 });
  LT.orbL(X, y + 6, 34 + 3 * br, C.halo, .6 * g);
  for (const d of [-54, -19, 19, 54]) Q(X, y, 41 * sz, 9.5, 90 + d * (.14 + .86 * open), { back: 1 });
  for (const [d, len] of [[-88, 32], [88, 32], [-42, 37], [42, 37], [0, 38]]) Q(X + d * .03, y - 2, len * sz, 9, 90 + d * (.12 + .88 * open) + br * d * .03);
  LT.orbL(X, y + 5, 9, C.ice, (.8 + .2 * br) * open); facet(X, y + 3, 5 * sz, 90, 1); if (t % 80 > 64) glit(X + 3, y + 8, 11 * Math.sin(Math.PI * (t % 80 - 64) / 16) * open);
  if (open > .5) for (let i = 0; i < 4; i++) { const u = (t * .011 + i * .25) % 1; glit(X + Math.sin(u * 6 + i * 2) * 12, y + 8 + u * 44, 4.5 * Math.sin(Math.PI * u)); } };
{ const b = drawMageStaff; drawMageStaff = function (J, C2, o) { const f = LY2_F; if (!f || f.state !== 'win' || f.st < 23) return b.apply(this, arguments);
  let ux = J.h1[0] - J.e1[0], uy = J.h1[1] - J.e1[1] + 9; const L = Math.hypot(ux, uy) || 1; ux /= L; uy = Math.max(.3, uy / L); const fl = Math.min(J.f1[1], J.f2[1]) - 2;
  const foot = [J.h1[0] - ux / uy * (J.h1[1] - fl), fl], low = [J.h1[0] - ux * 22, J.h1[1] - uy * 22]; if (low[1] > fl) { seg(foot, low, 5, '#3e2a55'); seg(foot, low, 3, '#7a5aa0'); }
  const e0 = LYRA_EXT; LYRA_EXT = (fl + 180 - J.h1[1]) / uy - 154; try { return b.apply(this, arguments); } finally { LYRA_EXT = e0; } }; }
{ const b = parts.push; parts.push = function (...a) { if (fighters.some(f => mine(f) && f.state === 'win')) a = a.filter(p => !['crystal', 'skycircle', 'spark', 'aura'].includes(p.type)); return a.length ? b.apply(this, a) : this.length; }; }
const low = fn => e => { const q = ctx.imageSmoothingQuality; ctx.imageSmoothingQuality = 'low'; try { fn(e); } finally { ctx.imageSmoothingQuality = q; } };
LOOK.psychic = { ...LOOK.psychic, pose, bg: low(e => { powerBg(e); bg(e); }), fx: low(e => { fx(e); if (e.state === 'win') winFx(e); else powerFx(e); }) };

drawTriCircle = function () {}; // no circles of any kind
// the upright oval of light round her (the game's aura): not for her
{ const b = drawAura; drawAura = function (J, key) { if (key !== 'psychic') return b.apply(this, arguments); }; }
// her armor shield is an ellipse round her body: blacked out in the additive draw (the armor itself is unchanged)
if (typeof ARMOR_FX !== 'undefined') ARMOR_FX.psychic = { ...ARMOR_FX.psychic, col: '0,0,0', col2: '0,0,0' };
{ const b = drawFighter; drawFighter = function (f) { const mv = f && f.key === 'psychic' && f.state === 'attack' && f.move; if (!mv || !mv.super) return b.apply(this, arguments); const d = mv.drawFX, au = mv.aura; mv.drawFX = null; mv.aura = false; try { return b.apply(this, arguments); } finally { mv.drawFX = d; mv.aura = au; } }; }
{ const b = parts.push; parts.push = function (...a) { if (mine(LK_CUR)) { const sup = LK_CUR.state === 'attack' && LK_CUR.move && LK_CUR.move.super; a = a.filter(p => !['hex', 'ring', 'ering'].includes(p.type) && !(sup && ['wcol', 'aura', 'crystal', 'skycircle', 'column', 'puff'].includes(p.type))); } return a.length ? b.apply(this, a) : this.length; }; }
if (typeof drawCrystal === 'function') drawCrystal = function (x, y, r, a, rot) { LK.alpha(a, () => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(1, -1); Q(0, -r * 1.6, r * 3.2, r * .42, 90); ctx.restore(); }); };
/* ---------- the drawing: a shorter raised staff, three folds, a hem and sleeves that trail ---------- */
let LY2_F = null;
{ const b = drawFighter; drawFighter = function (f) { const k = LY2_F; LY2_F = mine(f) ? f : null; try { return b.apply(this, arguments); } finally { LY2_F = k; } }; }
const taper = (a, c, z, w, col) => { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8, v = 1 - u; pts.push([v * v * a[0] + 2 * u * v * c[0] + u * u * z[0], v * v * a[1] + 2 * u * v * c[1] + u * u * z[1]]); } stroke(pts, u => w * Math.sin(Math.PI * (.12 + u * .8)), [[1, col]]); };
const cloth = (a, m, z, c2, col, edge) => { ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(m[0], m[1], z[0], z[1]); ctx.quadraticCurveTo(c2[0][0], c2[0][1], c2[1][0], c2[1][1]); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(m[0], m[1], z[0], z[1]); ctx.strokeStyle = edge; ctx.lineWidth = 1.2; ctx.stroke(); };
const dress = (J, C) => { const f = LY2_F, t = globalT, td = J.td, n = [td[1], -td[0]], sway = Math.sin(t * .09) * 3, flat = C.robe === C.skin;
  const [A, B] = lyHem(J, n, sway), W0 = [J.hip[0] + td[0] * 7, J.hip[1] + td[1] * 7];
  const vx = (f.vx || 0) * f.facing, move = f.state === 'walk' ? 1 : f.state === 'dash' || f.state === 'attack' ? .7 : f.y > 0 ? .9 : .25, up = f.y > 0 ? clamp(-(f.vy || 0) * 2.4, -12, 26) : move * 9, L = 16 + move * 18 + Math.min(14, Math.abs(vx) * 3), w = Math.sin(t * .14) * 4;
  const back = A[0] < B[0] ? A : B, front = back === A ? B : A, dir = -1;
  cloth([back[0] + 8, back[1] + 14], [back[0] + dir * L * .5, back[1] + 4 + up * .2], [back[0] + dir * L, back[1] + 1 + up + w], [[back[0] + dir * L * .45, back[1] - 5 + up * .3], [mix(back[0], front[0], .3), back[1] - 1]], C.robe, C.trim); // the hem lifts behind
  if (!flat) { for (const [u, c, wd, dx] of [[.22, C.robeB, 3.4, -4], [.52, '#7d46b0', 2.2, 1], [.78, C.robeB, 2.9, 5]]) { const z = [mix(A[0], B[0], u), mix(A[1], B[1], u) + 2]; taper([W0[0] + dx, W0[1]], [mix(W0[0], z[0], .5) + dx * .6 + sway, mix(W0[1], z[1], .55)], z, wd, c); } }
  for (const [e, h, col] of [[J.e2, J.h2, C.robeB], [J.e1, J.h1, C.robe]]) { const m = [mix(e[0], h[0], .72), mix(e[1], h[1], .72)], tip = [Math.min(e[0], m[0]) - 9 - move * 12, Math.min(e[1], m[1]) - 24 + up * .7 + w * .6];
    cloth(m, [m[0] - 6, m[1] - 16], tip, [[e[0] - 8, e[1] - 10], e], col, C.trim); } };
{ const b = drawMageStaff; drawMageStaff = function (J, C, o) { const f = LY2_F; if (!f) return b.apply(this, arguments);
  if (f.state !== 'down' && !(f.move && f.move.kTackle && f.state === 'attack')) { ctx.save(); dress(J.own || J, C); ctx.restore(); } if (J.bareHand) return;
  const oar = f.state === 'attack' && f.move && f.move.abNew && f.mf >= f.move.startup - 2 && f.mf < f.move.startup + 14;
  const bare = () => { const C2 = new Proxy(C, { get: (t, k) => k === 'trim' ? 'rgba(0,0,0,0)' : t[k] }); return b.call(this, J, C2, o); };
  const hurt = ['down', 'getup', 'knock', 'hitstun'].includes(f.state);
  if (!(f.state === 'attack' && f.lyRaiseDraw) && !oar) return bare();
  const R = oar ? { len: 26 } : raisedLen(J), e0 = LYRA_EXT, z0 = LY_STAFF_ZERO, sp = LYRA_SPIN; LY_STAFF_ZERO = true; LYRA_EXT = R.len - 74; LYRA_SPIN = null; try { return bare(); } finally { LYRA_EXT = e0; LY_STAFF_ZERO = z0; LYRA_SPIN = sp; } }; }
/* ---------- her projectiles ---------- */
{ const b = drawProjBase; drawProjBase = function (p) { if (!mine(p.owner) || !['pfist', 'crush', 'lift'].includes(p.type)) return b.apply(this, arguments);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (p.type === 'pfist') { ctx.translate(p.x, GROUND - p.y); ctx.scale(Math.sign(p.vx) || p.dir, -1); const k = Math.min(1.25, Math.max(.95, p.sc || 1)); ctx.rotate(Math.atan2(p.vy || 0, Math.abs(p.vx) || 1));
    if (p.superHit) { ctx.restore(); return; } LT.lance(-130 * k, 0, -30 * k, 0, 12 * k, PL, 1, 0); Q(-80 * k, 0, 94 * k, 12 * k, 0); glit(14 * k, 2, 8); } /* (a super's own picture shows its blows: no crystal per hit) */
  else if (p.type === 'crush') { p.owner.lyStarAt = { x: p.x, y: p.y, fr: globalT };
    if (p.t <= p.hold + 2) LT.orbL(p.x, GROUND - 6, 34 * Math.min(1, p.t / 4), C.ice, .7);
    ctx.translate(p.x, GROUND - p.y); ctx.scale(p.dir, -1); const al = Math.min(1, p.t / 4), a = p.juggle ? Math.atan2(-p.vy, p.vx * p.dir) / RAD : -90, c = Math.cos(a * RAD), s = Math.sin(a * RAD);
    LT.lance(-c * 190, -s * 190, -c * 40, -s * 40, 20 * al, PL, 1, 0); Q(-c * 92, -s * 92, 120 * al, 17 * al, a); for (let i = 0; i < 3; i++) glit(-c * (110 + i * 34) - s * (i - 1) * 16, -s * (110 + i * 34) + c * (i - 1) * 16, 8 - i * 2); }
  else { const hw = p.hw || 34, k = p.t / p.erupt; ctx.translate(p.x, GROUND); ctx.scale(1, -1); const H = p.hw && !p.juggle && !p.home ? LY_LIFT_H : 230;
    const a = p.t < p.erupt - 2 ? -9 : p.life > 7 ? Math.min(4, p.t - p.erupt) : 5 + (7 - p.life);
    if (a < -2 && k > 0) LT.orbL(0, 6, 20 + hw * .4 * clamp(k, 0, 1), C.halo, .6);
    if (a > -9) { const W2 = Math.min(17, H / 9); p.owner.lyLift = { x: p.x, H, w: W2, a, fr: game.frame }; PASS = 'fx'; cl(0, 0, H, a, { w: W2, hold: 5 }); PASS = null; hitFx(0, H * .55, 34, IP, a, 90, 4); } }
  ctx.restore(); }; }
}
