'use strict';
/* MEI: RIBBON AND CLOUD. One broad silk ribbon from the tip of her staff that ties into one clear shape per move; plump cream clouds. Drawing only. */
{
const Y = '#ffcf33', CR = '#fff3c4', OL = '#7a4a12', CO = '#ff6f61', OLC = '#5b6aa8';
const { clamp, mix, eo, ei, ss, back, lerpP, P, disc, poly, rnd } = LK, TAU = Math.PI * 2;
/* ---------- the silk ----------  pts = centre line, w = half width, ph/tw = where it twists and shows its coral back */
const rib = (pts, w, o = {}) => {
  const n = pts.length; if (n < 2 || w < 0.6) return; const tw = o.tw ?? 1.2, ph = o.ph || 0, tp = o.taper ?? 0.5, E = [];
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / (n - 1), c = Math.cos(u * tw * Math.PI + ph), env = o.full ? 1 : Math.min(1, tp + u * 4, tp + (1 - u) * 4), h = w * env * (0.32 + 0.68 * Math.abs(c)), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
    E.push({ c, a: [pts[i][0] + nx * h, pts[i][1] + ny * h], b: [pts[i][0] - nx * h, pts[i][1] - ny * h], m: pts[i], q: [nx * h, ny * h] }); }
  const x = ctx; x.lineJoin = 'round'; x.lineCap = 'round';
  x.beginPath(); E.forEach((e, i) => i ? x.lineTo(e.a[0], e.a[1]) : x.moveTo(e.a[0], e.a[1])); for (let i = n - 1; i >= 0; i--) x.lineTo(E[i].b[0], E[i].b[1]); x.closePath(); x.strokeStyle = OL; x.lineWidth = o.ol || 5; x.stroke(); x.fillStyle = Y; x.fill();
  for (let i = 0; i < n - 1; i++) { const e = E[i], f = E[i + 1], rev = (e.c + f.c) < -0.9;
    x.beginPath(); x.moveTo(e.a[0], e.a[1]); x.lineTo(f.a[0], f.a[1]); x.lineTo(f.b[0], f.b[1]); x.lineTo(e.b[0], e.b[1]); x.closePath(); x.fillStyle = rev ? CO : Y; x.fill(); x.strokeStyle = rev ? CO : Y; x.lineWidth = 0.8; x.stroke();
    if (!rev) { x.beginPath(); x.moveTo(e.m[0] + e.q[0] * 0.15, e.m[1] + e.q[1] * 0.15); x.lineTo(f.m[0] + f.q[0] * 0.15, f.m[1] + f.q[1] * 0.15); x.strokeStyle = CR; x.lineWidth = Math.max(1, w * 0.55 * Math.min(1, Math.abs(e.c) + 0.1)); x.stroke(); } }
};
const para = (fn, a, b, n = 30) => { const r = []; for (let i = 0; i <= n; i++) r.push(fn(a + (b - a) * i / n)); return r; };
/* ---------- the knots: each draws round (0,0), x forward, y up; k = tied so far (0..1), u = untied so far ---------- */
const span = (k, u) => [clamp(u, 0, 0.96), clamp(k, 0.04, 1)];
const tied = (fn, w, k, u, o, n = 40) => { const [a, b] = span(k, u); if (b - a > 0.03) rib(para(fn, a, b, Math.max(4, Math.round(n * (b - a)))), w, o); };
const tails = (s, k, fr, up = 1) => { for (const d of [-1, 1]) rib(para(q => [d * s * (0.15 + 0.75 * q) * k, -up * s * (0.2 + 1.1 * q) * k + Math.sin(q * 7 + fr * 0.3 + d) * s * 0.12], 0, 1, 10), s * 0.2, { tw: 0.8, ph: d }); };
const bow = (s, k, u, fr) => { if (k <= 0 || u >= 1) return; const g = back(k) * (1 - u * 0.5); tails(s, g, fr);
  for (const d of [-1, 1]) rib(para(q => { const a = q * TAU; return [d * s * g * 1.15 * Math.sin(a / 2) , s * g * 0.62 * Math.sin(a) * (1 + 0.1 * Math.sin(fr * 0.2))]; }, 0, 1, 26), s * 0.27 * (1 - u), { tw: 2, ph: 0.4, full: 1 });
  disc(0, 0, s * 0.24 * g, Y, OL, 2.5); disc(-s * 0.05, s * 0.05, s * 0.1 * g, CR); };
const hoop = (rx, ry, k, u, fr, w = 9) => { if (u >= 1) return; const g = 0.65 + 0.35 * back(k); tied(q => { const a = 2.6 - q * TAU * 1.08; return [Math.cos(a) * rx * g * (1 + u * 0.25), Math.sin(a) * ry * g * (1 + u * 0.25)]; }, w * (1 - u * 0.7), k, u * 0.8, { tw: 2, ph: fr * 0.12 }); };
const eight = (rx, ry, k, u, fr, w = 10) => tied(q => { const a = q * TAU + 1.2; return [Math.sin(a * 2) * rx * 0.55, Math.sin(a) * ry]; }, w * (1 - u * 0.6), k, u, { tw: 3, ph: fr * 0.15, full: 1 }, 56);
const arrow = (L, s, k, u, fr) => { if (u >= 0.95) return; const g = back(k), tip = L * 0.12 * g, x0 = -L * g;
  tied(q => [mix(x0, tip - s, q), Math.sin(q * 11 - fr * 0.6) * s * 0.3 * (1 - q)], s * 0.34 * (1 - u), 1, u, { tw: 2.4, ph: fr * 0.2 }, 30);
  const h = s * (1 - u * 0.8), c = tip + u * 30; poly([[c + h * 1.1, 0], [c - h * 0.8, h * 0.95], [c - h * 0.25, 0], [c - h * 0.8, -h * 0.95]], Y, OL, 3); poly([[c + h * 0.6, 0], [c - h * 0.35, h * 0.4], [c - h * 0.05, 0], [c - h * 0.35, -h * 0.4]], CR); };
const spiral = (L, r, k, u, fr, w = 10, grow = 1) => tied(q => { const a = q * TAU * 3.1 - fr * 0.55; return [-L * (1 - q) + Math.cos(a) * r * 0.35 * (0.3 + q * grow), Math.sin(a) * r * (0.25 + q * grow)]; }, w * (1 - u * 0.6), k, u, { tw: 6.2, ph: -fr * 0.55 }, 64);
const wave = (x0, x1, h, k, u, fr, w = 10, humps = 2.5) => { tied(q => [mix(x0, x1, q), Math.abs(Math.sin(q * humps * Math.PI - fr * 0.1)) * h * (0.35 + 0.65 * q) + w * 0.7], w * (1 - u * 0.6), k, u, { tw: humps, ph: 0.3 }, 44);
  if (k > 0.8 && u < 0.7) { const g = (1 - u); tied(q => { const a = -1.4 + q * 5; return [x1 + 4 + Math.cos(a) * h * 0.8 * (1 - q * 0.55), h * 0.75 + w + Math.sin(a) * h * 0.8 * (1 - q * 0.55)]; }, w * 0.8 * g, 1, 0, { tw: 1 }, 20); } };
const pinwheel = (r, k, u, fr) => { if (u >= 1) return; const g = back(k) * (1 + u * 0.2); for (let i = 0; i < 4; i++) { const a0 = i * TAU / 4 - fr * 0.45; rib(para(q => { const a = a0 + q * 1.9; return [Math.cos(a) * r * g * (0.12 + 0.88 * q), Math.sin(a) * r * g * (0.12 + 0.88 * q)]; }, u * 0.85, 1, 16), r * 0.19 * (1 - u * 0.7), { tw: 1, ph: i % 2 ? Math.PI : 0.2 }); } disc(0, 0, r * 0.14 * g, CR, OL, 3); };
const coil = (x, y0, y1, r, k, u, fr, w = 9) => tied(q => { const a = q * TAU * 3.4 + fr * 0.5; return [x + Math.cos(a) * r * (0.5 + q * 0.6), mix(y0, y1, q) + Math.sin(a) * r * 0.28]; }, w * (1 - u * 0.6), k, u, { tw: 6.8, ph: fr * 0.5 + 1.6 }, 70);
/* ---------- plump cloud ---------- */
const cloud = (x, y, r, a = 1) => { r *= clamp(a, 0, 1); if (r < 2) return; const C = [[-1.25, 0, 0.62], [-0.55, 0.38, 0.82], [0.35, 0.45, 0.95], [1.2, 0.05, 0.66], [0.1, -0.1, 0.8], [-0.6, -0.15, 0.6], [0.75, -0.15, 0.6]];
  { for (const [dx, dy, q] of C) disc(x + dx * r, y + dy * r, q * r, null, OLC, 2.5); for (const [dx, dy, q] of C) disc(x + dx * r, y + dy * r, q * r, '#fdf3da'); for (const [dx, dy, q] of C.slice(1, 4)) disc(x + dx * r, y + dy * r + r * 0.18, q * r * 0.6, '#fffdf4');
    ctx.beginPath(); ctx.arc(x - r * 0.4, y + r * 0.05, r * 0.35, 3.6, 6.1); ctx.strokeStyle = '#d9b978'; ctx.lineWidth = 2; ctx.stroke(); } };
/* ---------- the ribbon dragon ---------- */
const dragonBody = (pts, s, fr) => { rib(pts, s * 0.55, { tw: 7, ph: -fr * 0.4, taper: 0.15, ol: 6 });
  for (let i = 3; i < pts.length - 3; i += 6) { const p = pts[i]; poly([[p[0] - s * 0.35, p[1] + s * 0.4], [p[0], p[1] + s * 1.05], [p[0] + s * 0.35, p[1] + s * 0.4]], CR, OL, 2); } };
const dragonHead = (hx, hy, ang, s, fr) => { LK.at(hx, hy, ang, () => { const c = Math.sin(fr * 0.3) * 0.12 + 0.3;
    for (const d of [1, -1]) rib(para(q => [s * (0.3 - 2.3 * q), d * s * (0.5 + 0.5 * q) + Math.sin(q * 6 - fr * 0.4 + d) * s * 0.3], 0, 1, 12), s * 0.14, { tw: 1, ph: d });
    poly([[-s * 0.3, s * 0.7], [-s * 1.3, s * 1.75], [-s * 0.95, s * 0.85], [-s * 1.6, s * 0.9], [-s * 0.8, s * 0.35]], CR, OL, 3);
    LK.blob([[-s, s * 0.5], [-s * 0.3, s * 0.95], [s * 0.7, s * 0.65], [s * 1.5, s * 0.5 + c * s], [s * 1.55, s * 0.12 + c * s], [s * 0.4, s * 0.05], [-s, -s * 0.3]], Y, OL, 3);
    LK.blob([[-s * 0.9, -s * 0.2], [s * 0.2, -s * 0.15], [s * 1.25, -s * 0.35 - c * s], [s * 1.0, -s * 0.7 - c * s], [s * 0.1, -s * 0.6], [-s * 0.8, -s * 0.65]], Y, OL, 3);
    poly([[s * 0.6, s * 0.08], [s * 0.82, -s * 0.22], [s * 1.02, s * 0.1]], '#fff'); poly([[s * 1.15, s * 0.14 + c * s * 0.6], [s * 1.33, -s * 0.12], [s * 1.46, s * 0.14 + c * s * 0.7]], '#fff');
    disc(s * 0.25, s * 0.48, s * 0.27, '#fff', OL, 2); disc(s * 0.33, s * 0.48, s * 0.13, OL); disc(s * 1.38, s * 0.48 + c * s, s * 0.14, CO, OL, 1.5); }); };

/* ---------- which knot a move ties ---------- */
const KNOT = { 'Staff Tap': 'bow', 'Low Tap': 'curl', 'Long Staff Thrust': 'arrow', 'Butt Strike': 'hoop', 'Windmill Swing': 'mill', 'Rising Staff': 'rise', 'Low Sweep': 'wave', 'Long Low Sweep': 'serpent', 'Cloud Rush': 'rush', 'Long Staff Lunge': 'drill', 'Sliding Staff Sweep': 'slide', 'Cyclone Cartwheel': 'pin', 'Whirling Guard': 'eight', 'Cloud Somersault': 'somer', 'Back Vault Smash': 'fan', 'Cloud Rising Upper': 'loop', 'Cloud Toss': 'gift', 'Guard Dash': 'spear', 'Grab': 'gift',
  'Air Tap': 'bow', 'Air Long Thrust': 'arrow', 'Air Butt Strike': 'hoop', 'Air Staff Drop': 'drop', 'Staff Pogo Strike': 'spring', 'Staff Vault Smash': 'bigbow', 'Cloud Kick Dive': 'kite', 'Cloud Dive': 'vortex', 'Cloud Rising Thrust': 'rise', 'Cloud Hop Strike': 'twin' };
const LEG = /Cartwheel|Somersault|Vault|Dive|Hop|Pogo|Guard Dash|Grab|Toss|Parry|Guard|Super|Power/i;
const isCloud = l => /Cloud/.test(l || '');
const knotOf = e => KNOT[e.label] || (e.sup ? 'dragon' : /Thrust|Drive|Lunge/.test(e.label) ? 'arrow' : /Sweep|Low/.test(e.label) ? 'wave' : /Rising|Finish|Upper/.test(e.label) ? 'rise' : /Swing|Smash/.test(e.label) ? 'hoop' : 'bow');

/* ---------- poses ---------- */
const IDLE = { t: -3, a1u: 18, a1l: 62, a2u: -42, a2l: 48, l1u: 30, l1l: 14, l2u: -6, l2l: -10, c: 0, hd: 4 };
const keep = (p, o) => ({ ...p, ...o });
function pose(e, p) {
  const f = e.f, fr = e.fr; f.rbSA = null; if (f.rbWfr !== fr) { const dx = (f.x - (f.rbWx ?? f.x)) * f.facing; f.rbWx = f.x; f.rbWfr = fr; if (Math.abs(dx) > 0.3) { f.rbWalk = 4; f.rbWd = Math.sign(dx); } else if (f.rbWalk > 0) f.rbWalk--; }
  const S = e.state === 'stand' && f.rbWalk > 0 ? 'walk' : e.state;
  const sa = (deg, mode, len) => ({ d: deg, mode, len });
  const set = (q, v, hu) => { f.rbSA = v; f.rbSAf = fr; if (hu != null) q.hu = hu; return q; };
  if (f.rbS !== S) { f.rbS = S; f.rbS0 = fr; f.rbFrom = f.rbLast || p; } const age = fr - f.rbS0;
  const ease = (q, n = 5) => { const o = lerpP(f.rbFrom || p, q, ss(age / n)); delete o.hu; f.rbLast = o; return o; };
  if (S === 'stand') { const c = (fr + f.side * 90) % 240, b = Math.sin(fr * 0.07);
    if (c > 150 && c < 225) { const k = ss((c - 150) / 12) * ss((225 - c) / 12); // balances the staff on one finger, one leg up
      const q = lerpP(IDLE, { t: -6 + Math.sin(fr * 0.13) * 4, a1u: 68, a1l: 94, a2u: -70, a2l: -95, l1u: 78, l1l: -18, l2u: -2, l2l: -4, hd: 12 }, k); return set(ease(q), k > 0.4 ? sa(90 + Math.sin(fr * 0.11) * 9, 'bal') : sa(151, 'back')); }
    const sw = Math.sin(fr * 0.055); return set(ease(keep(IDLE, { t: IDLE.t + sw * 5, hd: IDLE.hd - sw * 4, a1l: IDLE.a1l + b * 4, a2u: IDLE.a2u + sw * 8, a2l: IDLE.a2l + sw * 12, l1u: IDLE.l1u + sw * 5, l1l: IDLE.l1l + sw * 3, l2u: IDLE.l2u - sw * 4 })), sa(151 + sw * 6, 'back')); }
  if (S === 'walk') { const bw = f.rbWd < 0, w = fr * 0.2 * (bw ? -1 : 1), s = Math.sin(w), c = Math.cos(w);
    const q = { t: bw ? -6 : 5, c: 0, hd: 0, a1u: 56, a1l: 84, a2u: -55 + s * 14, a2l: -15 + s * 20, l1u: 8 + s * 32, l1l: -10 + s * 24 - Math.max(0, c) * 46, l2u: 8 - s * 32, l2l: -10 - s * 24 - Math.max(0, -c) * 46 };
    return set(ease(q, 4), sa(fr * (bw ? -5 : 5), 'baton')); }
  if (S === 'jump') { if (e.vy > 0 && age < 6) return set(ease({ t: 14, c: 0, hd: 0, a1u: 40, a1l: 70, a2u: 20, a2l: 60, l1u: 46, l1l: -52, l2u: 24, l2l: -74 }, 3), sa(100));
    const k = ss((age - 4) / 8) * ss(clamp((e.y - 8) / 50 + (e.vy > 0 ? 1 : 0), 0, 1)), d = e.vx < -0.5 ? -1 : 1;
    const q = { t: 6 * d, c: 0, hd: 0, a1u: 158, a1l: 172, a2u: -130, a2l: -150, l1u: 98, l1l: 92, l2u: -78, l2l: -112 }, q0 = { t: 8, c: 0, hd: 0, a1u: 120, a1l: 150, a2u: -40, a2l: -60, l1u: 55, l1l: -10, l2u: -30, l2l: -70 };
    const o = lerpP(q0, q, k); f.rbLast = o; return set(o, sa(e.vx < -0.5 ? -8 : 8 + Math.sin(fr * 0.2) * 5), f.hipUp); }
  if (S === 'dash' || S === 'bdash') { const bk = S === 'bdash'; return set(ease({ t: bk ? -14 : 18, c: 0, hd: bk ? 8 : -8, a1u: bk ? 70 : -20, a1l: bk ? 95 : 0, a2u: bk ? 100 : -80, a2l: bk ? 120 : -100, l1u: bk ? 38 : 22, l1l: bk ? 26 : -6, l2u: bk ? -16 : -62, l2l: bk ? -40 : -104 }, 3), bk ? sa(70) : sa(12)); }
  if (S === 'crouch') { const o = keep(p, { a1u: 62, a1l: 92, a2u: -40, a2l: 20 }); f.rbLast = o; return set(o, sa(4), f.hipUp); }
  if (S === 'guard' || S === 'blockstun') { const o = keep(p, { a1u: 74, a1l: 92, a2u: 50, a2l: 112 }); f.rbLast = o; return set(o, sa(S === 'blockstun' ? 100 + Math.sin(fr * 1.7) * 6 : 74), f.hipUp); }
  f.rbLast = p;
  if (S !== 'attack' || !e.mv || e.live || e.air || e.crouch || e.sup || LEG.test(e.label || '') || e.mv.kPower || e.mv.grab) return null;
  // the dancer's wind-up (lean back, knee up) and follow-through (back leg in the air). Arms and staff stay the game's.
  if (e.t < e.S - 2) { const k = ss(e.t / 5) * ss((e.S - 2 - e.t) / 4); return k > 0.02 ? lerpP(p, keep(p, { t: -12, hd: (p.hd || 0) + 8, l1u: 84, l1l: -16, l2u: -8, l2l: -10 }), k) : null; }
  if (e.t > e.end) { const k = ss((e.t - e.end) / 4) * ss((e.end + e.rc - e.t) / 6); return k > 0.02 ? lerpP(p, keep(p, { t: (p.t || 0) + 8, l1u: 26, l1l: -6, l2u: -74, l2l: -112 }), k) : null; }
  return null;
}

/* ---------- behind: the trailing silk, the clouds under her ---------- */
const tipOf = e => { const f = e.f; return f.rbTip && e.fr - f.rbTipF < 3 ? f.rbTip : [e.J.h1[0], e.J.h1[1] + 40]; };
function bg(e) {
  const f = e.f, fr = e.fr, air = f.y > 9; if (e.sup && e.mv) superDragon(e); if (f.rbFr !== fr) {
    if (f.rbAir && !air) { f.rbPuff = fr; f.rbPx = f.x; } if (!f.rbAir && air && f.vy > 0) { f.rbPuff = fr; f.rbPx = f.x; } f.rbAir = air; f.rbFr = fr; }
  const age = fr - (f.rbPuff ?? -99);
  if (age >= 0 && age < 16) { const x = (f.rbPx - e.X) * e.d, k = eo(age / 6), a = 1 - ei((age - 8) / 8); cloud(x - 26 - 14 * k, 9, 8 + 8 * k, a); cloud(x + 24 + 14 * k, 8, 6 + 7 * k, a); }
  if ((e.state === 'dash' || e.state === 'bdash') && f.y <= 1) { const d = e.state === 'bdash' ? -1 : 1; cloud(-48 * d, 12 + Math.sin(fr) * 2, 9, 0.9); cloud(0, 9, 21); }
  if (e.mv && isCloud(e.label) && !e.sup) { if (e.y > 6) cloud(e.J.f2[0] - 8, Math.max(10, e.J.f2[1] - 16), 17, e.late(6)); else cloud(-18, 9, 17 * eo(e.t / 5), e.late(8)); }
  if (e.state === 'hitstun' || e.state === 'knock' || e.state === 'down') { f.rbH = null; }
  // the silk from the tip: where the tip has been, sagging and swaying
  const tip = tipOf(e), w = [e.X + e.d * tip[0], tip[1]]; let H = f.rbH; if (!H || Math.hypot(H[0][0] - w[0], H[0][1] - w[1]) > 190) H = f.rbH = [w.slice()];
  if (f.rbHf !== fr) { f.rbHf = fr; H.unshift(w); if (H.length > 15) H.pop(); } else H[0] = w;
  const busy = !!e.mv, N = busy ? 9 : 13, raw = []; for (let i = 0; i <= N; i++) { const q = H[Math.min(H.length - 1, Math.round(i * 0.75))], u = i / N; raw.push([(q[0] - e.X) * e.d - u * (busy ? 26 : 40), q[1] - u * u * (busy ? 24 : 58)]); }
  for (let n = 0; n < 4; n++) for (let i = 1; i < N; i++) raw[i] = [(raw[i - 1][0] + raw[i][0] * 2 + raw[i + 1][0]) / 4, (raw[i - 1][1] + raw[i][1] * 2 + raw[i + 1][1]) / 4];
  const pts = raw.map((q, i) => [q[0], Math.max(5, q[1] + Math.sin(fr * 0.13 - i * 0.65) * 8 * (i / N))]).reverse();
  if (e.mv && knotOf(e) === 'mill' && !e.sup) mill(e, tip); else rib(pts, busy ? 5 : 6.5, { tw: 2.2, ph: fr * 0.07 + 0.4, taper: 0.15, ol: 4 });
}

/* the windmill: a broad crescent after the tip, drawn behind them so her face stays clear */
function mill(e, tip) { const f = e.f, t = e.t, S = e.S; if (t <= S - 4 || t >= e.end + 10) return; const u = clamp((t - (e.end + 2)) / 9, 0, 1), ang = 3.0 - 0.32 * (f.mf - e.mv.startup), h = e.J.h1, R = Math.hypot(tip[0] - h[0], tip[1] - h[1]) || 120, tail = 3.3 * (1 - u) * clamp((t - (S - 4)) / 4, 0.1, 1);
  for (const [rr, w, ph] of [[1.02, 21, 0.2], [0.68, 9, 2.2]]) rib(para(q => { const a = ang + tail * (1 - q), r = R * rr * (0.82 + 0.18 * q); return [h[0] + Math.cos(a) * r, Math.max(8, h[1] + Math.sin(a) * r)]; }, 0, 1, 34), w * (1 - u * 0.6), { tw: 1.7, ph, taper: 0.1 });
  if (e.hit > 0 && e.hit < 15) burst(e, tip[0], tip[1]); }
function burst(e, x, y) { const h = e.hit; for (let i = 0; i < 5; i++) { const a = -1.3 + i * 0.65 + rnd(i) * 0.3, r0 = 14 + h * 5, r1 = r0 + 34 * (1 - h / 15);
    rib(para(q => { const r = mix(r0, r1, q), w = Math.sin(q * 6 + i) * 7; return [x + Math.cos(a) * r - Math.sin(a) * w, Math.max(5, y + Math.sin(a) * r + Math.cos(a) * w)]; }, 0, 1, 8), 6 * (1 - h / 16), { tw: 1, ph: i % 2 ? Math.PI : 0, ol: 4 }); }
  if (h < 7) { const s = 24 * (1 - h / 8), p = []; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.3, r = i % 2 ? s * 0.4 : s * 1.3; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } poly(p, '#fff', OL, 2); } }
/* ---------- in front: the knot of the move ---------- */
function fx(e) {
  const f = e.f, fr = e.fr; let tip = tipOf(e);
  const at = (x, y, rot, fn) => LK.at(x, y, rot, fn);
  if (e.state === 'guard' || e.state === 'blockstun') { const k = e.state === 'blockstun' ? 1.25 : 1; at(tip[0], tip[1], 0, () => bow(17 * k, 1, 0, fr)); return; }
  if (e.state === 'stand') { if (f.rbWalk > 0) return; at(tip[0], tip[1] - 4, 0, () => { rib([[0, 0], [-7, -9], [-9, -19]], 3.4, { tw: 0.6 }); rib([[0, 0], [7, -8], [11, -17]], 3.4, { tw: 0.6, ph: Math.PI }); disc(0, 0, 4.5, Y, OL, 2); }); return; }
  if (e.state === 'win') { at(92, 118 + Math.sin(fr * 0.08) * 6, 0, () => eight(58, 24, eo(f.st / 24), 0, fr, 9)); cloud(-52, 12, 14 * eo(f.st / 12)); return; }
  if (!e.mv) return;
  const L = e.label || '', S = e.S, t = e.t;
  if (e.mv.kPower) { const k = eo(t / 30), u = clamp((t - 52) / 10, 0, 1); for (const d of [0, 1]) tied(q => { const a = q * TAU * 1.6 + fr * 0.16 + d * Math.PI; return [Math.cos(a) * (58 - q * 18), 12 + q * 185 + Math.sin(a) * 9]; }, 11, k, u, { tw: 4, ph: d * 3 + fr * 0.2 }, 50); cloud(-44, 10, 14 * k, 1 - u); cloud(46, 9, 11 * k, 1 - u); if (t > 40) at(0, 212, 0, () => bow(24, eo((t - 40) / 8), u, fr)); return; }
  if (e.sup) return LK.at(tip[0], tip[1], 0, () => bow(15, eo(t / 8), 0, fr));
  const k = clamp((t - (S - 4)) / 5, 0, 1), u = clamp((t - (e.end + 3)) / 9, 0, 1);
  const kind = knotOf(e), bx = e.box; if (bx) f.rbBox = { mv: e.mv, b: bx.slice() }; const B = f.rbBox && f.rbBox.mv === e.mv ? f.rbBox.b : (e.mv.hitbox || [40, 150, 60, 120]);
  const far = Math.min(B[1], 230), cy = clamp(B[2] + B[3] / 2 <= B[1] ? B[2] + B[3] / 2 : (B[2] + B[3]) / 2, 14, 250), my = tip[1] > 6 ? tip[1] : cy;
  // wind-up: the silk gathers into a little curl at the tip
  if (t < S - 3 && kind !== 'pin') { const g = ss(t / Math.max(6, S - 6)); at(tip[0], tip[1], 0, () => tied(q => { const a = q * 9 - fr * 0.35, r = (4 + 19 * q) * g + 3; return [Math.cos(a) * r, Math.sin(a) * r]; }, 6 * g + 2, 1, 0, { tw: 3 }, 30)); }
  if (k <= 0) return;
  const tx = tip[0], ty = my;
  switch (kind) {
    case 'bow': at(tx + 4, ty, 0, () => bow(e.air ? 24 : 22, k, u, fr)); break;
    case 'curl': at(tx + 2, Math.max(16, ty), 0, () => tied(q => { const a = 3.4 - q * 10, r = 27 * (1 - q * 0.75); return [Math.cos(a) * r, Math.sin(a) * r * 0.8]; }, 7.5, back(k), u, { tw: 2 }, 34)); break;
    case 'arrow': at(tx + 8, ty, Math.atan2(ty - e.J.h1[1], tx - e.J.h1[0]) * (e.air ? 1 : 0.35), () => arrow(Math.min(130, tx * 0.8), 25, k, u, fr)); break;
    case 'hoop': at(tx, ty, -0.18, () => { hoop(23, 42, k, u, fr, 10); if (k >= 1) hoop(11, 21, 1, u, fr + 9, 5); }); break;
    case 'rise': at(0, 0, 0, () => { const top = Math.max(ty, B[3]) + 16; const y0 = e.air ? e.J.hip[1] - 50 : 10; coil(tx - 6, y0, e.air ? Math.max(ty, e.J.sh[1]) + 50 : Math.min(245, top), 30, eo(k), u, fr, 11); }); if (k > 0.6) at(tx - 2, e.air ? Math.max(ty, e.J.sh[1]) + 50 : Math.min(245, Math.max(ty, B[3]) + 14), Math.PI / 2, () => arrow(20, 17, 1, u, fr)); break;
    case 'wave': wave(24, Math.max(tx, far * 0.9), 26, k, u, fr, 9, 2.5); break;
    case 'serpent': wave(10, Math.max(tx, far) - 8, 38, k, u, fr, 13, 3.5); break;
    case 'slide': at(0, 0, 0, () => { wave(-70, tx - 4, 20, 1, u, fr, 12, 3); }); at(tx, 22, 0, () => bow(16, k, u, fr)); break;
    case 'drill': at(tx + 16, ty, 0, () => { spiral(120, 34, eo(k), u, fr, 11); if (k >= 1) arrow(8, 20, 1, u, fr); }); break;
    case 'rush': at(tx, ty, 0, () => { hoop(26, 50, k, u, fr, 10); arrow(70, 20, k, u, fr); }); for (let i = 0; i < 3; i++) cloud(-34 - i * 34 * eo(e.t / 20), 12 + i * 3, 14 - i * 3, e.late(2)); break;
    case 'pin': { const c = [84, 90]; if (t < S - 3) at(c[0] - 30, c[1], 0, () => pinwheel(28 * ss(t / 14), 1, 0, fr * 0.4)); else at(c[0], c[1], 0, () => pinwheel(60, k, u, fr)); break; }
    case 'eight': { const g = eo(t / 6), uu = clamp((t - (S + 14)) / 8, 0, 1); at(Math.max(62, tx * 0.3), 96, 0, () => eight(44, 62, g, uu, fr, 10)); break; }
    case 'somer': { const h = f.rbFoot || e.J.f1; cloud(e.J.hip[0] - 14, Math.max(10, e.J.f2[1] - 14), 18, e.late(6)); at(h[0], h[1], 0, () => tied(q => { const a = 2.5 - q * 3.6; return [(Math.cos(a) - Math.cos(2.5)) * 46, Math.max(8 - h[1], (Math.sin(a) - Math.sin(2.5)) * 46)]; }, 16 * (1 - u * 0.6), k * (1 - u), 0, { tw: 1.3 }, 30)); break; }
    case 'fan': at(Math.max(20, tx - 90), 8, 0, () => { for (let i = 0; i < 3; i++) tied(q => { const a = 2.5 - q * 2.35, r = 44 + i * 27; return [Math.cos(a) * r * 1.25, Math.sin(a) * r * (0.75 - i * 0.1) + 6]; }, 8 + i * 1.5, clamp(k * 1.5 - i * 0.2, 0, 1), u, { tw: 1.2, ph: i * 1.3 }, 30); }); break;
    case 'loop': cloud(10, 10, 20, e.late(6)); tied(q => { const a = q * TAU, g = eo(k), F = f.rbFoot || e.J.f1; return [mix(F[0], tx - 8, q) - Math.sin(a) * 34 * g, mix(F[1], Math.max(ty, 150), q) - (1 - Math.cos(a)) * 4 + Math.sin(a * 0.5) * 18]; }, 13 * (1 - u * 0.6), k, u, { tw: 3 }, 46); if (k >= 1) at(tx - 6, Math.max(ty, 152), 1.25, () => arrow(8, 18, 1, u, fr)); break;
    case 'gift': { const o = clamp(e.dist, 50, 130); at(o, 94, 0, () => { hoop(40, 17, k, u, fr, 9); at(0, -30, 0, () => hoop(36, 14, k, u, fr + 5, 7)); }); at(o, 62, 0, () => bow(24, clamp((t - S) / 6, 0, 1), u, fr)); break; }
    case 'spear': at(Math.min(96, Math.max(70, tx)), 90, 0, () => { for (let i = 2; i >= 0; i--) { const x = -i * 30, g = back(clamp(k * 1.6 - i * 0.25, 0, 1)) * (1 - u); if (g > 0.05) rib([[x - 30 * g, 58 * g], [x + 4, 30 * g], [x + 26 * g, 0], [x + 4, -30 * g], [x - 30 * g, -58 * g]], 11 - i * 2, { tw: 0.8, ph: i * 1.4, full: 1 }); } }); cloud(-30, 10, 16, e.late(4)); break;
    case 'drop': { const x = tx, y = ty; tied(q => [x - 34 + Math.sin(q * 5 - fr * 0.3) * 20 * (1 - q) + q * 34, y + 110 * (1 - q)], 17 * (1 - u * 0.6), k, u, { tw: 2.5 }, 30); at(x, y, -Math.PI / 2, () => arrow(6, 24, k, u, fr)); break; }
    case 'spring': coil(tx, Math.max(6, ty - 4), ty + 76, 27, k, u, fr, 8); break;
    case 'bigbow': at(tx, ty, 0.2, () => bow(38, k, u, fr)); break;
    case 'kite': { const q = e.J.f1; at(q[0] + 8, q[1] - 4, -0.6, () => arrow(110, 26, k, u, fr)); cloud(e.J.hip[0] - 20, e.J.hip[1] + 4, 13, e.late(2)); break; }
    case 'vortex': at(e.J.hip[0], Math.max(34, e.J.hip[1] - 10), -Math.PI / 2, () => spiral(64, 40, eo(k), u, fr, 11)); break;
    case 'twin': at(tx, ty, -0.45, () => hoop(19, 35, k, u, fr, 8)); at(e.J.f1[0] + 6, e.J.f1[1], 0.35, () => hoop(16, 29, clamp(k * 1.5 - 0.4, 0, 1), u, fr + 7, 7)); break;
  }
  if (e.hit > 0 && e.hit < 15 && kind !== 'mill') burst(e, tx + 6, ty);
}
/* supers: the silk grows into a cloud dragon behind both fighters: two big S-loops, head on top, biting down at the end */
const spline = (C, n = 9) => { const r = [], g = i => C[clamp(i, 0, C.length - 1)]; for (let i = 0; i < C.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, A = g(i - 1), B = g(i), D = g(i + 1), E = g(i + 2); r.push([0, 1].map(k => 0.5 * (2 * B[k] + (D[k] - A[k]) * t + (2 * A[k] - 5 * B[k] + 4 * D[k] - E[k]) * t * t + (3 * B[k] - A[k] - 3 * D[k] + E[k]) * t * t * t))); } r.push(C[C.length - 1]); return r; };
function superDragon(e) {
  const fr = e.fr, t = e.t, lv3 = /Lv3/.test(e.label), s = lv3 ? 30 : 25, g = eo((t - 4) / 30), out = clamp((e.end + e.rc - t) / 7, 0, 1); if (g <= 0 || out <= 0.04) return;
  const far = clamp(e.dist, 90, 340), bite = ss((t - (e.end - 30)) / 12), w = k => Math.sin(fr * 0.09 + k) * 9, lift = e.air ? e.y * 0.35 : 0;
  const hx = mix(far - 75 + w(0), far - 30, bite), hy = mix(226 + w(2) + lift, 112 + Math.max(0, e.oy), bite);
  const C = [[-130, 26], [-20, 22 + w(1)], [10, 85], [-85 + w(2), 130], [-105, 195], [-30 + w(3), 222], [55, 165], [105 + w(4), 92], [185, 92], [215 + w(5), 160], [150, 215 + w(1)], [mix(105, far - 20, bite), mix(262, 190, bite) + lift], [hx - s, hy]];
  C[C.length - 1][1] /= 0.9; const pts = spline(C), n = pts.length, body = pts.slice(Math.floor(Math.max(1 - g, 1 - out) * (n - 8)));
  for (let i = 0; i < 4; i++) cloud(-125 + i * (far + 150) / 3.2, 12 + (i % 2) * 8, (lv3 ? 26 : 21) * g, out);
  dragonBody(body.map(q => [q[0], q[1] * 0.9]), s * (0.55 + 0.45 * g) * (0.3 + 0.7 * out), fr);
  dragonHead(hx, hy, Math.atan2(Math.max(0, e.oy) + 75 - hy, far - hx), s * (0.6 + 0.4 * g) * (0.35 + 0.65 * out), fr);
}
LOOK.staff = { mute: true, pose, bg, fx };

/* ---------- the staff as drawn (her own hold out of a fight move), the plaited braid, the tip for the silk ---------- */
{ const base = drawStaff; drawStaff = function (J, C, o) {
  const f = LKF_NOW; if (!f || f.key !== 'staff') return base.apply(this, arguments);
  const ghost = o && (o.tint || o.ghost || (o.alpha != null && o.alpha < 1)); if (ghost) return; const V = f.rbSAf === game.frame ? f.rbSA : null; let a, b;
  if (V && !(f.state === 'win')) { const an = V.d * LK.RAD; let h = J.h1;
    const ux = Math.cos(an), uy = Math.sin(an); let lo, hi;
    if (V.mode === 'baton') { h = [h[0] + 12, h[1] - 4]; lo = hi = 44; }
    else if (V.mode === 'back') { lo = 55; hi = 105; }
    else { lo = V.mode === 'bal' ? -4 : Math.min(92, (h[1] + (f.hipUp || 0) - 3) / Math.max(0.35, Math.abs(uy))); hi = V.mode === 'bal' ? 80 : Math.min(184 - lo, (180 - h[1] - (f.hipUp || 0)) / Math.max(0.35, uy)); }
    a = [h[0] - ux * lo, h[1] - uy * lo]; b = [h[0] + ux * hi, h[1] + uy * hi];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / d, dy = (b[1] - a[1]) / d; seg(a, b, 5.2, C.staffB); seg(a, b, 3.6, C.staff); seg(a, [a[0] + dx * 9, a[1] + dy * 9], 6, C.cap); seg([b[0] - dx * 9, b[1] - dy * 9], b, 6, C.cap); }
  else { const L = staffLine(J, o.staffExt || 0, o.staffSpin, o.floorSpin); a = L[0]; b = L[1]; base.apply(this, arguments); if (f.state === 'attack' && o.staffSpin == null && a[0] > b[0]) b = a; }
  if (!ghost && f.rbM0) { const M = f.rbM0.inverse().multiply(ctx.getTransform()), L = q => { const w = M.transformPoint({ x: q[0], y: q[1] }); return [(w.x - f.x - (f.animDX || 0)) * f.facing, GROUND - w.y]; }; f.rbTip = L(b); f.rbFoot = L(J.f1); f.rbTipF = game.frame; }
}; }
{ const base = drawBao; drawBao = function (J, C, o) {
  const f = LKF_NOW; if (!f || f.key !== 'staff' || typeof C.hair !== 'string' || (o && (o.tint || (o.alpha != null && o.alpha < 1)))) return base.apply(this, arguments);
  const t = game.frame;
  if (f.rbBf !== t) { f.rbBf = t; const vx = (f.x - (f.rbBx ?? f.x)) * f.facing, vy = f.y - (f.rbBy ?? f.y); f.rbBx = f.x; f.rbBy = f.y; const q = f.rbW || (f.rbW = [0, 0, 0, 0]);
    q[2] = (q[2] + (clamp(-vx * 5 - (f.state === 'attack' ? 6 : 0) + (f.state === 'stand' ? Math.sin(t * 0.055 - 1.1) * 26 : 0), -34, 34) - q[0]) * 0.09) * 0.86; q[3] = (q[3] + (clamp(-vy * 3.5, -26, 44) - q[1]) * 0.09) * 0.86; q[0] += q[2]; q[1] += q[3]; }
  const w = f.rbW || [0, 0], pts = [], floor = -(f.hipUp || 0) + 8;
  for (let i = 0; i <= 9; i++) { const u = i / 9; pts.push([J.head[0] - 9 - u * 25 - Math.sin(u * 3) * 7 + w[0] * u * u, Math.max(floor, J.head[1] + 2 - u * 66 + w[1] * u * u + Math.sin(t * 0.09 - i * 0.6) * 3 * u)]); }
  const tint = false, hair = C.hair, keepSeg = seg;
  seg = function (a, b, wd, col) { if (col === C.hair && Math.abs(((7.5 - wd) / 0.95) % 1) < 0.01 && wd > 2.6 && wd <= 7.5) return; return keepSeg.apply(this, arguments); };
  try {
    for (let i = 0; i < 9; i++) keepSeg(pts[i], pts[i + 1], 10.5 - i * 0.65, hair);
    if (!tint) { for (let i = 1; i < 9; i++) { const p = pts[i], q = pts[i + 1]; dot([(p[0] + q[0]) / 2 + (i % 2 ? 1.2 : -1.2), (p[1] + q[1]) / 2], 1.5, '#6a4636'); }
      const e = pts[9], d = pts[8], an = Math.atan2(e[1] - d[1], e[0] - d[0]);
      for (const s of [-1, 1]) keepSeg(e, [e[0] + Math.cos(an + s * 0.45) * 13, e[1] + Math.sin(an + s * 0.45) * 13], 4, hair);
      for (const s of [-1, 1]) keepSeg(e, [e[0] + Math.cos(an + s * 1.8) * 8, e[1] + Math.sin(an + s * 1.8) * 8], 4.6, Y); dot(e, 3.4, CO); }
    return base.apply(this, arguments);
  } finally { seg = keepSeg; }
}; }
/* ---------- her old gold after-images, staff arcs and gold puffs are not drawn any more ---------- */
{ const base = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'staff') return base.apply(this, arguments);
  f.rbM0 = ctx.getTransform(); const T = f.kDashTrail, stroke = ctx.stroke; f.kDashTrail = null; ctx.stroke = function () { if (typeof this.strokeStyle === 'string' && this.strokeStyle.startsWith('rgba(255, 215, 120')) return; return stroke.apply(this, arguments); };
  try { return base.apply(this, arguments); } finally { ctx.stroke = stroke; f.kDashTrail = T; } }; }
{ const base = update; update = function (f) { const n = parts.length, r = base.apply(this, arguments);
  if (f && f.key === 'staff') for (let i = parts.length - 1; i >= n; i--) { const q = parts[i]; if (q && (q.type === 'aura' || q.type === 'smoke') && /^255,(210,90|236,180|240,190)$/.test(q.col)) parts.splice(i, 1); }
  return r; }; }
}
