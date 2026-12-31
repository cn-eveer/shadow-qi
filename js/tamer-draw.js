'use strict';
/* ================= Uru: how he is drawn (1.7.9) =================
   A small, hard Ice Age boy: a fur mantle over a bone-coloured tunic, fur boots, a topknot and a painted face, a stone-tipped spear in both hands (the shaft runs through
   his two hands, whatever the pose). His three friends — Sora the eagle, Garu the sabre-toothed cat, Don the mammoth — are drawn beside him when a move of theirs is on:
   they arrive during the start-up and strike where the move's box is, then leave. Drawing only. */
const URU_DEF = CHARS.tamer.colors;
let UR_POW = false;   // (Herd Bond is on: Don's tusks grow, Sora's wings turn to blades, Garu's claws and Uru's spear burn ice-blue)
let UR_ALT = false;   // (the mirror palette: Don is a grey elephant, Garu an orange tiger, Sora a falcon)
const urPal = (C, def) => new Proxy({}, { get: (_, k) => { const v = C[k]; return typeof v === 'string' ? v : def[k]; } });
// which friend (and what stage) a move shows: id → [kind, startup-lead, how long it stays after the blow]
const UR_FRIEND = { urEagle: 'eagle', urSaber: 'saber', urTalon: 'eagle', urDrop: 'eagle', urHawk: 'eagleAir', urSpin: 'eagleAir', urLow: 'saberLow', urCharge: 'mammoth', urParry: 'mammothGuard', urCounter: 'mammoth', urBackThrust: 'mammoth', urTackle: 'mammothTackle', urLv1: 'herd', urLv2: 'all', urLv3: 'all', urLv2Air: 'eagleSuper', urLv3Air: 'eagleSuper' };
const UR_ANIM = { urCharge: 'charge', urTackle: 'charge', urParry: 'guard', urCounter: 'counter', urBackThrust: 'stomp', urMammoth: 'sweep' }; // (how the mammoth moves for each of his moves)
const UR_POSE_FRIEND = { urRK: 'tiger', urRdK: 'tiger', urRKW: 'tiger', urCall: 'eagle', urHowl: 'eagle', urCallW: 'eagle', urHowlW: 'eagle', urRLean: 'mam:thrust', urRLeanW: 'mam:thrust', urRSlam: 'mam:stomp', urRRear: 'mam:stomp', urRSweep: 'mam:sweep', urRSweepW: 'mam:sweep', urRUp: 'mam:upper', urRUpW: 'mam:upper', urRCharge: 'mam:charge', urRChargeW: 'mam:charge', urSup: 'herd', urPower: 'herd', urSupW: 'herd' }; // (in a super: which friend the pose being played belongs to)
const UR_WINDPOSE = n => /W$|Rear$/.test(n || ''); // (in a super: which friend the pose being played belongs to)

/* ---- the three friends, in the fighter's model space (x forward, y up from the hip; fl = the floor's y) ---- */
function urTaper(pts, w0, w1, col) { // a tapering limb: round-capped segments from w0 to w1 along the points
  ctx.strokeStyle = col; ctx.lineCap = 'round';
  for (let i = 0; i < pts.length - 1; i++) { ctx.lineWidth = w0 + (w1 - w0) * (i / Math.max(1, pts.length - 2)); ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.stroke(); }
}
function urBez(p0, p1, p2, p3, n) { const o = []; for (let i = 0; i <= n; i++) { const q = i / n, u = 1 - q; o.push([u * u * u * p0[0] + 3 * u * u * q * p1[0] + 3 * u * q * q * p2[0] + q * q * q * p3[0], u * u * u * p0[1] + 3 * u * u * q * p1[1] + 3 * u * q * q * p2[1] + q * q * q * p3[1]]); } return o; }
function urEagle(c, x, y, k, wing, sc, perch, dirn) { // Sora, a sea eagle in flight, seen from the side: broad feathered wings beating, white head and tail, hooked beak. k: 0 cruising .. 1 stooping
  const t = globalT, ph = t * 0.4 + (wing || 0), a1 = Math.sin(ph) * (1 - k * 0.55), a2 = Math.sin(ph - 0.75) * (1 - k * 0.55), tilt = -0.1 - k * 0.95 + Math.cos(ph) * 0.05;
  ctx.save(); ctx.translate(x, y); ctx.scale((sc || 1) * (dirn || 1), sc || 1); ctx.rotate(tilt);
  const E = UR_ALT, dark = E ? '#25313f' : '#3f2b1c', mid = E ? '#43566c' : '#5e4129', lite = E ? '#6b819a' : '#7d5b3a', white = '#f6f1e6', gold = '#f0b32a', hood = E ? '#1f2a36' : white, tailC = E ? '#4d6078' : white;
  const wingAt = (a, off, col, edge) => { // the wing: root at the shoulder, tip up on the upstroke and down on the downstroke, five splayed primaries
    const P = UR_POW, rx = 6 + off, ry = 3, tx = -16 + off - Math.abs(a) * (P ? 12 : 6), ty = 3 + a * (P ? 62 : 46);
    if (P) { ctx.shadowColor = 'rgba(150,215,245,.95)'; ctx.shadowBlur = 12; }
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(rx + 4, ry + 1); ctx.quadraticCurveTo(rx - 2, ry + a * 30, tx, ty); ctx.quadraticCurveTo(tx - 22, ty - a * 18, -28 + off, ry + a * 10); ctx.quadraticCurveTo(-24 + off, ry - 3, rx - 16, ry - 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = edge; ctx.lineCap = 'round'; for (let i = 0; i < 5; i++) { const q = i / 4, bx = tx - 4 - q * 16, by = ty - a * (3 + q * 11); ctx.lineWidth = 4.4 - q * 0.8; ctx.beginPath(); ctx.moveTo(bx + 5, by + a * 3); ctx.lineTo(bx - 7 - q * 3 - (P ? 9 : 0), by + a * (9 + q * 3 + (P ? 8 : 0))); ctx.stroke(); }
    if (P) { ctx.strokeStyle = 'rgba(200,236,255,.9)'; ctx.lineWidth = 1.6; for (let i = 0; i < 5; i++) { const q = i / 4, bx = tx - 4 - q * 16, by = ty - a * (3 + q * 11); ctx.beginPath(); ctx.moveTo(bx - 7 - q * 3, by + a * (9 + q * 3)); ctx.lineTo(bx - 16 - q * 3, by + a * (17 + q * 3)); ctx.stroke(); } ctx.shadowBlur = 0; } // finger feathers
    ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(30,18,10,.5)'; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(rx - 4 - i * 3, ry + a * i * 2); ctx.lineTo(tx - 5 - i * 4, ty - a * (4 + i * 2)); ctx.stroke(); } };
  wingAt(a2, -3, mid, dark);                                                                                           // far wing
  ctx.fillStyle = tailC; ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-37, 7); ctx.lineTo(-35, 0); ctx.lineTo(-38, -5); ctx.lineTo(-14, -3); ctx.closePath(); ctx.fill(); // fan tail
  ctx.strokeStyle = 'rgba(120,100,80,.55)'; ctx.lineWidth = 0.9; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(-15, i); ctx.lineTo(-36, i * 3 + 2); ctx.stroke(); }
  const g = ctx.createLinearGradient(0, 8, 0, -8); g.addColorStop(0, lite); g.addColorStop(1, mid); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-16, 1); ctx.quadraticCurveTo(-2, 11, 18, 4); ctx.quadraticCurveTo(14, -8, -2, -8); ctx.quadraticCurveTo(-14, -6, -16, 1); ctx.closePath(); ctx.fill(); // body
  if (E) { ctx.fillStyle = '#efe3c8'; ctx.beginPath(); ctx.ellipse(5, 3.6, 13, 4.4, 0.05, 0, Math.PI); ctx.fill(); ctx.strokeStyle = '#6b5a45'; ctx.lineWidth = 1; for (let i = -2; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(5 + i * 4, 3); ctx.lineTo(5 + i * 4 - 1, 6.4); ctx.stroke(); } }   // falcon: a cream, barred breast
  ctx.strokeStyle = gold; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(4, -6); ctx.lineTo(9 + k * 5, -14 - k * 4); ctx.moveTo(-1, -6); ctx.lineTo(3 + k * 5, -13 - k * 4); ctx.stroke(); // talons, drawn up under the body
  ctx.fillStyle = hood; ctx.beginPath(); ctx.ellipse(21, 1, 8.4, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(14, -1); ctx.quadraticCurveTo(16, -8, 20, -8); ctx.lineTo(18, 0); ctx.closePath(); ctx.fill(); // white head
  if (E) { ctx.fillStyle = '#f3ead8'; ctx.beginPath(); ctx.ellipse(23, 5.4, 4.6, 3.2, 0, 0, Math.PI * 2); ctx.fill(); }   // falcon: a pale cheek under the dark hood
  ctx.fillStyle = E ? '#8e9bab' : gold; ctx.beginPath(); ctx.moveTo(26, 4); ctx.quadraticCurveTo(36, 5, 36, -3); ctx.quadraticCurveTo(33, 0, 26, -2); ctx.closePath(); ctx.fill();   // hooked beak
  ctx.strokeStyle = '#c98a1a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(26, 1); ctx.quadraticCurveTo(31, 2, 34, -1); ctx.stroke();
  dot([24, 3.6], 1.6, '#1a1410'); ctx.strokeStyle = E ? '#0f1822' : '#6a5a40'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(21, 6.4); ctx.lineTo(28, 4.6); ctx.stroke(); if (E) { ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(24, 5); ctx.lineTo(23, 10); ctx.stroke(); dot([26.4, 2.2], 1.6, gold); } // eye with the stern brow (the falcon: a dark 'moustache' below it and a yellow cere)
  wingAt(a1, 0, lite, mid);                                                                                             // near wing
  ctx.restore();
}
const urEagleX = f => { const o = typeof fighters !== 'undefined' ? fighters.find(x => x !== f) : null; return o ? Math.max(70, Math.min(380, Math.abs(o.x - f.x) / 0.84)) : 160; };   // (Sora stoops onto where the opponent stands, up to his long reach)
let UR_TIGER_THUNK = null, UR_MOUNT_M = null;   // (Garu's blow is drawn after Don, so he is never hidden behind the mammoth)
const UR_TG = { swipe: { x0: -34, x1: 106, w: 70, y: [0, 74] }, rake: { x0: -34, x1: 106, w: 70, y: [0, 74] }, bite: { x0: -34, x1: 124, w: 70, y: [0, 36] }, dash: { x0: -108, x1: 154, w: 90, y: [0, 44] }, pounce: { x0: -150, x1: 148, w: 90, y: [0, 66] } };
function urTigerMode(mv) { if (!mv) return null; const lab = mv.label || '', id = mv.id || ''; if (id === 'urLow') return 'dash'; if (id === 'urSaber') return 'pounce'; if (!(/Garu:|Claw/.test(lab) && (mv.normal || mv.inString))) return null; return /Rake/.test(lab) ? 'rake' : mv.crouch ? 'bite' : 'swipe'; }
function urTiger(f, mode, k, d) { // where Garu is (and so where his blow lands): one place for the drawing and the hit box. He stops at the opponent's edge instead of running through them
  const T = UR_TG[mode], opp = typeof fighters !== 'undefined' ? fighters.find(o => o !== f) : null; let mx = Infinity; if (opp) mx = Math.max(T.x0, (Math.abs(opp.x - f.x) - 24 + 14) / 0.84 - 102);
  let q, x; if (UR_SLOW) { const xe = Math.min(T.x1, mx), B = Math.max(0, Math.min(xe - T.x0, UR_V * urFramesTo(f))); q = Math.min(1, Math.max(0, k)); x = xe - (1 - q) * B + (d > 0 ? Math.min(mode === 'pounce' ? 30 : 12, d * 3) : 0); }   // (1.7.19: 14 px/F like Kuro's dash, arriving on the first active frame)
  else { q = Math.min(1, k * 1.15); x = T.x0 + urEase(q) * (T.x1 - T.x0) + (d > 0 ? Math.min(mode === 'pounce' ? 30 : 12, d * 3) : 0); }
  x = Math.min(x, mx);
  const front = (x + 102) * 0.84; return { x, q, box: [Math.round(front - T.w), Math.round(front + 4), T.y[0], T.y[1]] }; }
/* ---- hit boxes that follow what is drawn: each blow's box covers only the part that strikes — the spear's leaf, Don's tusks/trunk/brow, Sora's body, Garu's body (x: forward px from the fighter, y: px over his feet) ---- */
const UR_AIR_BOY = true;     // the boy's own air spear blows (Air Sweep, Plunging Thrust) are boxed on his spear, not on Don / Sora
const UR_TALON_BODY = true;  // Sky Talon: box = Sora + the nearest drawn trail ghost, not a column down to the floor
function urWho(label, mv) { const lb = label || ''; if (UR_AIR_BOY && /^(Air |Plunging)/.test(lb)) return 'boy'; if (/Garu:|Claw|Bite|Pounce/.test(lb)) return 'tiger'; if (/Don:|Gore|Tusk|Uppercut|Charge|Stomp|Sweep|Tackle|Counter|Seize|Stampede/.test(lb)) return 'don'; if (/Sora:|Eagle|Hawk|Spin|Drop|Plunge|Stoop|Talon|Orbit/.test(lb)) return 'sora'; return 'boy'; }
function urSpearBox(f, label) { const p = f.pose; if (!p) return null; const J = solve(p), s = f.ch.scale || 0.84, ride = urRideOf(f) * 54, hu = f.hipUp != null ? f.hipUp : hipFor(p);
  let d = unit2(J.h2, J.h1); if (Math.hypot(J.h1[0] - J.h2[0], J.h1[1] - J.h2[1]) < 6) d = [1, 0]; if (typeof p.sp === 'number') { const a = p.sp * Math.PI / 180; d = [Math.cos(a), Math.sin(a)]; }
  const ahead = 74 + (typeof p.sp === 'number' ? (p.sl || 0) : 0), tip = [J.h1[0] + d[0] * ahead, J.h1[1] + d[1] * ahead], tp = [tip[0] + d[0] * (f.kAwake > 0 ? 38 : 26), tip[1] + d[1] * (f.kAwake > 0 ? 38 : 26)], bk = [tip[0] - d[0] * 30, tip[1] - d[1] * 30], nn = [-d[1], d[0]], bd = [J.h2[0] - d[0] * (52 - (typeof p.sp === 'number' ? (p.sl || 0) : 0)), J.h2[1] - d[1] * (52 - (typeof p.sp === 'number' ? (p.sl || 0) : 0))], butt = /Butt|Shin/.test(label || '');   // (the stone leaf strikes; a butt jab strikes with the other end)
  const P = (butt ? [bd, [bd[0] + d[0] * 28, bd[1] + d[1] * 28], [bd[0] + nn[0] * 6, bd[1] + nn[1] * 6], [bd[0] - nn[0] * 6, bd[1] - nn[1] * 6]] : [bk, tp, [tip[0] + nn[0] * 7, tip[1] + nn[1] * 7], [tip[0] - nn[0] * 7, tip[1] - nn[1] * 7]]).map(q => [s * q[0], s * (hu + q[1] + ride)]);
  return [Math.round(Math.min(...P.map(q => q[0])) - 3), Math.round(Math.max(...P.map(q => q[0])) + 3), Math.max(0, Math.round(Math.min(...P.map(q => q[1])) - 4)), Math.round(Math.max(...P.map(q => q[1])) + 4)]; }
/* Air Thrust: the whole shaft ahead of the front hand strikes, not only the leaf (1.8.6: from up close the leaf was past them while the shaft ran through them). Nothing reaches further than before. A crouch still goes under it, as the move list says (High). */
const UR_AIR_SHAFT = true;
function urShaftParts(f, hb) { const p = f.pose, J = solve(p), s = f.ch.scale || 0.84, ride = urRideOf(f) * 54, hu = f.hipUp != null ? f.hipUp : hipFor(p), fc = f.facing > 0 ? 1 : -1;
  let d = unit2(J.h2, J.h1); if (typeof p.sp === 'number') { const a = p.sp * Math.PI / 180; d = [Math.cos(a), Math.sin(a)]; }
  const len = 74 + (typeof p.sp === 'number' ? (p.sl || 0) : 0) - 30, out = [];
  for (let i = 0; i <= 6; i++) { const x = f.x + (f.animDX || 0) + fc * s * (J.h1[0] + d[0] * len * i / 6), y = f.y + s * (hu + J.h1[1] + d[1] * len * i / 6 + ride), b = { x0: x - 7, x1: x + 7, y0: Math.max(0, y - 7), y1: y + 7 };
    if (fc > 0) b.x1 = Math.min(b.x1, hb.x1); else b.x0 = Math.max(b.x0, hb.x0); if (b.x1 > b.x0) out.push(b); }
  return out; }
{ const base = hbAdjust; hbAdjust = function (a, mv, hb, boxes) { let r = base.apply(this, arguments);
  if (UR_AIR_SHAFT && a && a.key === 'tamer' && a.pose && a.y > 0 && mv && mv.label === 'Air Thrust' && !erCrouch(other(a))) { const parts = [r[0], ...urShaftParts(a, r[0])]; r = [parts.reduce((u, b) => ({ x0: Math.min(u.x0, b.x0), x1: Math.max(u.x1, b.x1), y0: Math.min(u.y0, b.y0), y1: Math.max(u.y1, b.y1) })), parts]; }
  return r; }; }
function unit2(a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; }
function urDonBox(f, S, label) { const s = f.ch.scale || 0.84, lb = label || '', id = S ? S.id : '';
  let an = S && S.kind === 'mammothTackle' ? 'ram' : UR_ANIM[id] || (/Return/.test(lb) ? 'gore2' : /Gore/.test(lb) ? 'gore' : S && S.crouch ? 'upper' : 'thrust'); const k = S ? S.k : 1, d = S ? S.d : 1, m = urMountAnim(an, Math.min(1, k), d);
  const W = (x, y) => [s * (-26 + 0.8 * x), s * ((m.lift || 0) + 0.8 * y)];
  if (an === 'stomp') { const a = W(34, 0), b = W(52 + 24 + 80 * Math.min(1, m.shock || 0.3), 34); return [Math.round(a[0]), Math.round(b[0]), 0, Math.round(b[1])]; }
  const hl = m.lunge || 0, hr = m.hr || 0, sw = m.sw || 0, c = Math.cos(hr), sn = Math.sin(hr), T = (X, Y) => { const dx = X - 60, dy = Y - 100; return [60 + dx * c - dy * sn + 60 * hl, 100 + dx * sn + dy * c - 9 * Math.abs(hl)]; };
  const pts = [...urBez([106, 82], [138 + sw * 22, 40], [180 + sw * 34, 46], [186 + sw * 34, 98 - sw * 8], 10), ...urBez([112, 96], [134, 74], [126 + sw * 10, 36], [138 + sw * 14, 14], 6), [128, 70], [124, 118], [112, 150]].map(q => { const t = T(q[0], q[1]); return W(t[0], t[1]); });
  return [Math.round(Math.min(...pts.map(q => q[0])) - 4), Math.round(Math.max(...pts.map(q => q[0])) + 6), Math.max(0, Math.round(Math.min(...pts.map(q => q[1])) - 4)), Math.round(Math.max(...pts.map(q => q[1])) + 4)]; }
function urSoraBox(f, S) { const s = f.ch.scale || 0.84, id = S ? S.id : '', lb = S && S.mv ? S.mv.label || '' : '', k = S ? Math.min(1, S.k) : 1, d = S ? S.d : 1, q = urEase(k), EX = urEagleX(f), hu = f.hipUp != null ? f.hipUp : 56; let x, y; // (x, y: where Sora is: forward px, px over the feet)
  if (id === 'urTalon') { const e = d > 0 ? Math.min(30, d * 4) : 0; x = (-90 + q * 230 + e) * s; y = (30 + q * 190 + e) * s; if (UR_TALON_BODY) { const q1 = Math.max(0, q - 0.12), x1 = (-90 + q1 * 230 + e) * s, y1 = (30 + q1 * 190 + e) * s; return [Math.round(Math.min(x, x1) - 36), Math.round(x + 46), Math.max(0, Math.round(Math.min(y, y1) - 32)), Math.round(y + 32)]; } const bx = Math.round(x - 44), by = Math.max(0, Math.round(y - 150)); return [bx, Math.round(x + 46), by, Math.round(y + 32)]; }   // (the talon's rising trail: from low behind to Sora)
  if (id === 'urDrop') { x = 40 + q * (EX - 40); y = 430 - q * 300 + (d > 0 ? Math.min(40, d * 5) : 0); y *= s; x *= s; }
  else if (id === 'urHawk') { x = (50 + q * (EX - 50)) * s; y = s * (hu + 40 - q * 90); }
  else if (id === 'urSpin') { const a = k * 5.2; x = (Math.cos(a) * 70 + 30) * s; y = s * (hu + 40 + Math.sin(a) * 34); }
  else { x = (-120 + q * (EX + 120)) * s; y = (300 - q * 190 + (d > 0 ? Math.min(50, d * 5) : 0)) * s; }
  return [Math.round(x - 36), Math.round(x + 46), Math.max(0, Math.round(y - 32)), Math.round(y + 32)]; }   // (wings spread: wider than he looks folded)
function urBoxOf(f, label, hitIdx) { // the box of the blow being struck now, by who strikes
  const S = urFriendStage(f), who = urWho(label, f.move); if (who === 'tiger') return null;
  if (who === 'don') return urDonBox(f, S, label); if (who === 'sora' && S && /^eagle/.test(S.kind) && S.id) return urSoraBox(f, S); return urSpearBox(f, label); }
let UR_SABM = '';   // how Garu strikes: swipe (rears up, paw cuts down) · rake (two quick cuts) · bite (low, jaws wide) · dash (full stride) · pounce (leap, nose down)
function urSabFX(M, k) { // the marks his blow leaves
  if (!M || k < 0.45 || k > 1.5) return; const a = Math.max(0, 1 - Math.abs(k - 0.8) * 1.6); ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha = a;
  if (M === 'swipe' || M === 'rake') { ctx.strokeStyle = '#fff3c4'; for (let i = 0; i < 3; i++) { ctx.lineWidth = 3.4 - i * 0.7; ctx.beginPath(); ctx.arc(70, 46 - i * 9, 46 + i * 4, -0.1 - i * 0.12, 1.2 - i * 0.1); ctx.stroke(); } }
  else if (M === 'bite') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; for (let i = 0; i < 6; i++) { const an = i * 1.05, r0 = 10, r1 = 20 + (i % 2) * 8; ctx.beginPath(); ctx.moveTo(86 + Math.cos(an) * r0, 24 + Math.sin(an) * r0); ctx.lineTo(86 + Math.cos(an) * r1, 24 + Math.sin(an) * r1); ctx.stroke(); } }
  else if (M === 'dash') { ctx.strokeStyle = '#f0e2c0'; ctx.lineWidth = 2.4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-60 - i * 14, 12 + i * 10); ctx.lineTo(-100 - i * 14, 12 + i * 10); ctx.stroke(); } }
  else if (M === 'pounce') { ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(78 + i * 7, 52 - i * 4); ctx.lineTo(112 + i * 7, 22 - i * 4); ctx.stroke(); } }
  ctx.restore(); }
function urSaber(c, x, fl, k, air, sc, arc) { // Garu, a sabre-toothed tiger (Smilodon): heavy shoulders, a sloping back, a stub tail, bear-thick forelegs and two long ivory fangs
  const t = globalT, pn = Math.min(1, Math.max(0, k)), atk = k > 0 && k < 1.6, y = fl + air + Math.sin(Math.PI * pn) * (arc === undefined ? 44 : arc), moving = atk || UR_WALK > 0.25, ph = t * 0.45, amp = atk ? 1 : moving ? 0.5 : 0.07;
  const M = atk ? UR_SABM : '';
  ctx.save(); ctx.translate(x, y); ctx.scale(sc || 1, sc || 1);
  if (M === 'swipe' || M === 'rake') ctx.rotate(-0.3 + 0.1 * pn); else if (M === 'bite') { ctx.translate(0, -9); ctx.rotate(-0.16 + (pn > 0.6 ? 0.1 : 0)); } else if (M === 'dash') { ctx.scale(1.1, 0.94); ctx.rotate(-0.05); } else if (M === 'pounce') ctx.rotate(0.38 - 0.74 * pn); else ctx.rotate(atk && k > 0.55 ? 0.26 : -0.03);
  const E = UR_ALT, fur = E ? '#f08a1c' : '#d99a45', furL = E ? '#fff0d8' : '#f0d6a0', furD = E ? '#a85410' : '#7b4a1c', stripe = E ? '#150c06' : '#3b2110', ivory = '#f8f1dc';
  const leg = (jx, jy, off, far, front) => { // a leg: a shoulder/hip joint, a knee that bends, a paw
    let sw = atk ? (front ? 1 : -1) * 0.9 : Math.sin(ph + off) * amp, fx = jx + sw * 15 + (front ? 2 : -3), lift = atk ? (front ? 16 : 4) : Math.max(0, Math.cos(ph + off)) * 5 * amp * 2;
    if (M === 'swipe' || M === 'rake') { if (front) { const q2 = M === 'rake' ? Math.abs(Math.sin(pn * Math.PI * 2)) : Math.min(1, Math.max(0, (pn - 0.3) / 0.45)); fx = jx + 4 + 30 * q2 - (far ? 6 : 0); lift = 34 * (1 - q2) + 6 - (far ? 8 : 0); } else { fx = jx + (far ? -8 : 0); lift = 0; } }
    else if (M === 'bite') { fx = jx + (front ? 12 : -10); lift = front ? 2 : 0; }
    else if (M === 'dash') { sw = Math.sin(t * 1.15 + off) * 1.2; fx = jx + sw * 22 + (front ? 4 : -3); lift = Math.max(0, Math.cos(t * 1.15 + off)) * 15; }
    else if (M === 'pounce') { fx = jx + (front ? 32 : -26) + (far ? -4 : 0); lift = front ? 22 : 12; }
    const fy = lift + 2;
    const kx = (jx + fx) / 2 + (front ? 3 : -7), ky = (jy + fy) / 2 + (front ? 0 : 4), col = far ? furD : fur;
    urTaper([[jx, jy], [kx, ky], [fx, fy + 3]], front ? 14 : 13, front ? 10 : 8, col);
    ctx.fillStyle = far ? '#5a3414' : '#a8702f'; ctx.beginPath(); ctx.ellipse(fx + 3, fy, 8, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = UR_POW ? '#cfeeff' : ivory; ctx.lineWidth = UR_POW ? 2 : 1.4; if (UR_POW) { ctx.shadowColor = 'rgba(150,215,245,1)'; ctx.shadowBlur = 10; } for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(fx + 8 + i * 0.4, fy + 1 - i * 1.6); ctx.lineTo(fx + (UR_POW ? 19 : 11.5), fy + 0.4 - i * 1.6 - (UR_POW ? 1.5 : 0)); ctx.stroke(); }
    if (UR_POW) { ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(150,215,245,.35)'; ctx.beginPath(); ctx.ellipse(fx + 5, fy, 13, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(220,245,255,.8)'; ctx.lineWidth = 1.4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(fx + 12, fy + 8 - i * 7); ctx.lineTo(fx + 30 + i * 3, fy + 2 - i * 7 - 6); ctx.stroke(); } } }; // claws
  leg(-24, 24, 3.2, true, false); leg(26, 26, 0, true, true);
  const bg = ctx.createLinearGradient(0, 44, 0, 8); bg.addColorStop(0, fur); bg.addColorStop(0.7, fur); bg.addColorStop(1, furL);
  ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(-40, 22); ctx.quadraticCurveTo(-40, 38, -18, 38); ctx.quadraticCurveTo(8, 42, 26, 47); ctx.quadraticCurveTo(44, 46, 50, 32); ctx.lineTo(46, 14); ctx.quadraticCurveTo(26, 8, 8, 12); ctx.quadraticCurveTo(-18, 10, -34, 12); ctx.closePath(); ctx.fill(); // body: high shoulders, lean loins
  ctx.strokeStyle = stripe; ctx.lineCap = 'round'; for (let i = 0; i < 8; i++) { const sx = -30 + i * 9, top = 38 + (i > 4 ? 5 : 0) - Math.abs(i - 4) * 0.4; ctx.lineWidth = 3.6 - (i % 2) * 1 + (E ? 1.4 : 0); ctx.beginPath(); ctx.moveTo(sx, top); ctx.quadraticCurveTo(sx + 3, top - 9, sx + 1, top - 17 + (i % 2) * 3); ctx.stroke(); } // tiger stripes down the flank
  ctx.fillStyle = furD; ctx.beginPath(); ctx.ellipse(-30, 26, 13, 12, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 0.5; ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(-30, 27, 10, 9, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; // the haunch
  ctx.strokeStyle = stripe; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-36, 33); ctx.quadraticCurveTo(-28, 28, -34, 20); ctx.moveTo(-30, 36); ctx.quadraticCurveTo(-22, 30, -27, 22); ctx.stroke();
  urTaper([[-40, 26], [-46, 22], [-50, 15 + (moving ? Math.sin(ph * 1.3) * 3 : 0)]], 8, 6, fur); dot([-50.5, 14.5], 3.6, stripe);   // the short stub tail, black-tipped
  leg(-20, 26, 0, false, false); leg(30, 28, 3.2 + 0.2, false, true);
  ctx.fillStyle = furL; ctx.beginPath(); ctx.moveTo(40, 34); ctx.quadraticCurveTo(52, 26, 50, 14); ctx.quadraticCurveTo(44, 20, 36, 18); ctx.closePath(); ctx.fill();       // chest
  // the head: broad skull, strong brow, heavy muzzle, an open jaw and the two great fangs
  ctx.save(); ctx.translate(56, 34); ctx.rotate(atk && k > 0.45 ? 0.12 : -0.06);
  ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2); ctx.fill();                                                 // skull
  ctx.fillStyle = fur; ctx.beginPath(); ctx.moveTo(-9, 11); ctx.quadraticCurveTo(-18, 6, -17, -2); ctx.lineTo(-7, 4); ctx.closePath(); ctx.fill();   // cheek ruff
  ctx.fillStyle = furL; ctx.beginPath(); ctx.ellipse(13, -4, 13, 9.4, -0.08, 0, Math.PI * 2); ctx.fill();                                           // muzzle
  ctx.fillStyle = '#4a2c1a'; ctx.beginPath(); ctx.moveTo(22, 1); ctx.quadraticCurveTo(26, 1, 25, -4); ctx.quadraticCurveTo(21, -5, 20, -1); ctx.closePath(); ctx.fill(); // nose
  const jaw = M === 'bite' ? (pn < 0.55 ? 17 : pn < 0.8 ? 3 : 8) : atk ? 11 : 4; ctx.fillStyle = '#7a2e2a'; ctx.beginPath(); ctx.moveTo(4, -8); ctx.lineTo(22, -8 - jaw * 0.3); ctx.lineTo(18, -9 - jaw); ctx.quadraticCurveTo(8, -10 - jaw * 0.6, 2, -9); ctx.closePath(); ctx.fill(); // open mouth
  ctx.fillStyle = furL; ctx.beginPath(); ctx.moveTo(2, -8); ctx.quadraticCurveTo(10, -9 - jaw, 19, -9 - jaw); ctx.lineTo(18, -11 - jaw); ctx.quadraticCurveTo(8, -12 - jaw * 0.6, 1, -11); ctx.closePath(); ctx.fill(); // lower jaw
  ctx.fillStyle = ivory; ctx.beginPath(); ctx.moveTo(15, -6); ctx.quadraticCurveTo(17, -17, 15.5, (E ? -14 : -26) - jaw * 0.2); ctx.quadraticCurveTo(21, -17, 21, -6); ctx.closePath(); ctx.fill();           // the great sabre fang
  ctx.beginPath(); ctx.moveTo(6, -6); ctx.quadraticCurveTo(7, -14, 5.6, (E ? -12 : -21) - jaw * 0.2); ctx.quadraticCurveTo(11, -14, 11, -6); ctx.closePath(); ctx.fill();                               // the far fang
  ctx.fillStyle = furD; ctx.beginPath(); ctx.moveTo(-5, 12); ctx.lineTo(-8, 24); ctx.lineTo(2, 15); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-10, 8); ctx.lineTo(-17, 20); ctx.lineTo(-4, 13); ctx.closePath(); ctx.fill(); // ears
  ctx.fillStyle = fur; ctx.beginPath(); ctx.arc(-4, 12, 7, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd54a'; ctx.beginPath(); ctx.ellipse(8, 3.6, 3.8, 3, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#1a1008'; ctx.beginPath(); ctx.ellipse(9, 3.6, 1, 2.6, 0, 0, Math.PI * 2); ctx.fill(); // amber eye with a slit pupil
  ctx.strokeStyle = stripe; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(3, 8.6); ctx.lineTo(13, 6); ctx.stroke();                                // brow
  ctx.lineWidth = 2.2; for (const [a, b, c2, d] of [[-8, 4, -1, -2], [-9, 8, -2, 3], [-3, 12, 3, 7]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c2) / 2, (b + d) / 2 - 2, c2, d); ctx.stroke(); }   // cheek stripes
  ctx.restore(); urSabFX(M, k); ctx.restore();
}
/* 1.7.19 follow-up: Trunk Seize moves the TRUNK (owner: 'use his nose: grab, put him up, throw him away').
   UR_TRUNK (set by urFriends while the move is on): reach = 0..1 trunk stretched low and forward; tipS = a screen point the tip
   must hold (the victim's waist while he is lifted), mapped into the head's own coordinates; wrap = 0..1 curl drawn round them. */
let UR_TRUNK = null, UR_ROOT_M = null;
function urTrunkPts(t, sw) {
  const T = UR_TRUNK, p0 = [112, 96], p1 = [134 + Math.sin(t * 0.1) * 3, 74], p2 = [126 + sw * 10, 36], p3 = [138 + sw * 14, 14 + Math.sin(t * 0.1) * 2];
  if (!T) return urBez(p0, p1, p2, p3, 14);
  const L = (a, b, q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q], r = Math.max(0, Math.min(1, T.reach || 0));
  let q1 = L(p1, [158, 94], r), q2 = L(p2, [190, 50], r), q3 = L(p3, [214, 26], r);
  if (T.tipS && T.hold > 0) { try { const m = ctx.getTransform().inverse(), P = m.transformPoint(new DOMPoint(T.tipS[0], T.tipS[1])); let tx = P.x, ty = P.y; const dx = tx - p0[0], dy = ty - p0[1], dl = Math.hypot(dx, dy), mx = 175; if (dl > mx) { tx = p0[0] + dx / dl * mx; ty = p0[1] + dy / dl * mx; }
    const h = Math.min(1, T.hold), tip = [tx, ty]; q3 = L(q3, tip, h); q2 = L(q2, [tip[0] + 20, tip[1] - 34], h); q1 = L(q1, [150, 120], h); } catch (e) {} }
  return urBez(p0, q1, q2, q3, 14);
}
function urMammoth(c, x, fl, k, sweep, sc, walk, stomp, lunge, hr, shock) { // Don, a woolly mammoth: domed skull, shaggy skirt of hair, great curling tusks, a trunk, pillar legs; sweep (0..1) swings the tusks
  const t = globalT, s = sc || 1, wk = walk === undefined ? 1 : walk, bob = Math.sin(t * 0.3) * 1.6 * wk, sw = sweep || 0;
  const E = UR_ALT, fur = E ? '#8b9097' : '#6d4527', furD = E ? '#5c6269' : '#43281a', furL = E ? '#a9aeb5' : '#966239', furX = E ? '#c0c4ca' : '#b3834f', ivory = '#f5edd8', ivD = '#cdbf9c', line = E ? '#2a2e33' : '#2a190d';
  ctx.save(); ctx.translate(x, fl); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(6, 3, 98, 11, 0, 0, Math.PI * 2); ctx.fill();                              // ground shadow
  const legAt = (lx, off, col, front) => { const lift = Math.max(0, Math.sin(t * 0.3 + off)) * 7 * wk + (front ? (stomp || 0) * 30 : 0); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(lx - 15, 70); ctx.lineTo(lx - 13, 16 + lift); ctx.lineTo(lx + 13, 16 + lift); ctx.lineTo(lx + 15, 70); ctx.closePath(); ctx.fill();
    ctx.fillStyle = furL; ctx.beginPath(); ctx.ellipse(lx, 17 + lift, 18, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = furD; if (!E) for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(lx + i * 7 - 3, 19 + lift); ctx.lineTo(lx + i * 7, 7 + lift - Math.abs(i)); ctx.lineTo(lx + i * 7 + 3, 19 + lift); ctx.fill(); }    // woolly cuff
    ctx.fillStyle = ivD; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(lx + i * 9 + 2, 4 + lift, 4.4, 3.2, 0, 0, Math.PI * 2); ctx.fill(); } };                                                  // toenails
  legAt(-46, 3.1, furD, false); legAt(48, 0.2, furD, true);
  const bg = ctx.createLinearGradient(0, 150, 0, 40); bg.addColorStop(0, furX); bg.addColorStop(0.35, fur); bg.addColorStop(1, furD);
  ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(-74, 60); ctx.quadraticCurveTo(-84, 118, -50, 136 + bob); ctx.quadraticCurveTo(-18, 152 + bob, 20, 142 + bob); ctx.quadraticCurveTo(52, 136, 66, 112); ctx.lineTo(72, 58); ctx.quadraticCurveTo(0, 44, -74, 60); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.stroke();                                                                                      // body
  ctx.strokeStyle = furD; ctx.lineWidth = 3; ctx.lineCap = 'round'; if (!E) for (let i = 0; i < 12; i++) { const fx = -64 + i * 11, fy = 128 - Math.abs(i - 5) * 3.5; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx + 6, fy - 24, fx + 3, fy - 52 + (i % 3) * 4); ctx.stroke(); }  // shaggy flank hair
  ctx.strokeStyle = furL; ctx.lineWidth = 2.2; if (!E) for (let i = 0; i < 9; i++) { const fx = -56 + i * 13; ctx.beginPath(); ctx.moveTo(fx, 140 - Math.abs(i - 4) * 2); ctx.quadraticCurveTo(fx + 5, 124, fx + 2, 108); ctx.stroke(); }
  ctx.fillStyle = furD; if (!E) for (let i = 0; i < 14; i++) { const fx = -70 + i * 10.5, h = 14 + ((i * 7) % 5) * 5; ctx.beginPath(); ctx.moveTo(fx, 66); ctx.quadraticCurveTo(fx + 2, 66 - h * 0.6, fx + 3 + (i % 2), 66 - h); ctx.lineTo(fx + 9, 66); ctx.closePath(); ctx.fill(); } // the long hair skirt
  legAt(-22, 1.6, fur, false); legAt(70, 4.7, fur, true);
  ctx.fillStyle = furL; ctx.beginPath(); ctx.ellipse(-16, 140 + bob, 38, 12, -0.08, 0, Math.PI * 2); ctx.fill();                                // the hump
  // the head and trunk: the whole head group lunges forward and dips or tosses up (lunge, hr) — Don's attacks are his head and tusks
  if (UR_TIGER_THUNK && UR_MOUNT_M) { const th = UR_TIGER_THUNK; UR_TIGER_THUNK = null; ctx.save(); ctx.setTransform(UR_MOUNT_M); th(); ctx.restore(); }   // (Garu's blow goes between Don's body and his head, so the great head is never buried under the tiger)
  ctx.save(); { const hl = lunge || 0; ctx.translate(60 * hl, -9 * Math.abs(hl)); ctx.translate(60, 100); ctx.rotate(hr || 0); ctx.translate(-60, -100); }
  ctx.fillStyle = fur; ctx.beginPath(); ctx.moveTo(60, 70); ctx.quadraticCurveTo(52, 128, 80, 146 + bob); ctx.quadraticCurveTo(112, 150, 122, 118); ctx.quadraticCurveTo(128, 84, 112, 64); ctx.closePath(); ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = furL; ctx.beginPath(); ctx.ellipse(86, 134 + bob, 26, 15, 0.1, 0, Math.PI * 2); ctx.fill();                                    // domed skull
  ctx.fillStyle = furD; if (!E) for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(66 + i * 9, 146 + bob); ctx.lineTo(70 + i * 9, 158 + bob + (i % 2) * 5); ctx.lineTo(74 + i * 9, 145 + bob); ctx.fill(); }    // forelock
  const tr = urTrunkPts(t, sw); urTaper(tr, 30, 15, fur); if (UR_TRUNK && UR_TRUNK.wrap > 0) { const e = tr[tr.length - 1], a0 = UR_TRUNK.ang || 0; ctx.save(); ctx.globalAlpha *= Math.min(1, UR_TRUNK.wrap); ctx.strokeStyle = fur; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(e[0], e[1], 15, a0, a0 + Math.PI * 1.5 * UR_TRUNK.wrap); ctx.stroke(); ctx.strokeStyle = furD; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(e[0], e[1], 15, a0, a0 + Math.PI * 1.5 * UR_TRUNK.wrap); ctx.stroke(); ctx.restore(); }   // (Trunk Seize: the trunk curls round them)
  ctx.strokeStyle = furD; ctx.lineWidth = 1.6; for (let i = 2; i < 13; i += 2) { const p = tr[i], w = 30 - 15 * (i / 14); ctx.beginPath(); ctx.moveTo(p[0] - w * 0.4, p[1] + 1); ctx.lineTo(p[0] + w * 0.4, p[1] - 1); ctx.stroke(); }    // trunk rings
  ctx.fillStyle = furD; ctx.beginPath(); ctx.ellipse(tr[14][0] + 3, tr[14][1] - 1, 7, 4.5, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = E ? '#b98f90' : '#8a4a36'; ctx.beginPath(); ctx.ellipse(66, 100, E ? 20 : 15, E ? 28 : 22, 0.28, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = furD; ctx.beginPath(); ctx.ellipse(70, 106, E ? 20 : 15, E ? 28 : 22, 0.28, 0, Math.PI * 2); ctx.fill(); // ear (the elephant's are broad fans)
  if (E) { ctx.strokeStyle = furD; ctx.lineWidth = 1.2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(52 + i * 3, 70 + i * 7); ctx.quadraticCurveTo(80, 82 + i * 8, 100, 104 + i * 6); ctx.stroke(); } ctx.strokeStyle = furL; ctx.lineWidth = 1; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-60 + i * 14, 120); ctx.quadraticCurveTo(-56 + i * 14, 98, -62 + i * 14, 80); ctx.stroke(); } }   // skin folds
  ctx.strokeStyle = furL; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(66, 118); ctx.quadraticCurveTo(62, 100, 68, 86); ctx.stroke();
  dot([104, 112], 3.8, '#120a06'); dot([105.2, 113.2], 1.3, '#fff'); ctx.strokeStyle = furD; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(98, 120); ctx.quadraticCurveTo(106, 124, 114, 119); ctx.stroke(); // eye and brow
  if (UR_POW) { ctx.save(); ctx.translate(106, 82); ctx.scale(1.3, 1.22); ctx.translate(-106, -82); ctx.shadowColor = 'rgba(150,215,245,.95)'; ctx.shadowBlur = 16; }
  for (const [dy, w, col] of [[0, 12, ivD], [-1, 9, ivory]]) { const tu = urBez([106, 82 + dy], [138 + sw * 22, 40 + dy], [180 + sw * 34, 46 + dy], [186 + sw * 34, 98 + dy - sw * 8], 16); urTaper(tu, w * (UR_POW ? 1.25 : 1), 3.2, UR_POW && dy ? '#e6f6ff' : col); }
  if (UR_POW) ctx.restore(); // the great curling tusk (power-up: bigger, ice-lit)
  if ((lunge || 0) > 0.3) { const g = lunge; ctx.fillStyle = 'rgba(255,250,235,' + (0.34 * g) + ')'; ctx.beginPath(); ctx.moveTo(100, 112); ctx.lineTo(-10, 96); ctx.lineTo(-10, 58); ctx.lineTo(120, 70); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,' + (0.6 * g) + ')'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (const [y0, l] of [[120, 70], [96, 90], [74, 80], [52, 60]]) { ctx.beginPath(); ctx.moveTo(40 - l, y0); ctx.lineTo(40, y0); ctx.stroke(); } }   // the speed of the blow
  ctx.restore();
  if (shock > 0 && shock < 1) { ctx.strokeStyle = 'rgba(255,240,210,' + (0.55 * (1 - shock)) + ')'; ctx.lineWidth = 5 * (1 - shock) + 1; ctx.beginPath(); ctx.ellipse(52, 4, 24 + shock * 80, 6 + shock * 12, 0, 0, Math.PI * 2); ctx.stroke(); }  // the ground-shock of a stomp
  ctx.restore();
}

/* ---- what is on stage: a friend's move, how far through it is ---- */
let UR_PN = null; const urPoseName = p => { if (!UR_PN) UR_PN = new Map(Object.entries(POSES).map(([k, v]) => [v, k])); return UR_PN.get(p); };
function urFriendStage(f) { // → { kind, k: 0..1+ (arriving → striking → leaving), d: frames after the blow, mv } or null
  if (f && f.state !== 'attack' && f.y > 6 && f.state !== 'hit' && f.state !== 'ko') return { kind: 'jump', id: '', k: 1, d: 0, mv: {}, su: 1 }; // jumping: Sora carries him
  if (!f || f.state !== 'attack' || !f.move) return null; const mv = f.move, id = mv.id || '';
  const kind = UR_FRIEND[id] || (mv.tackle || (mv.kSeq && mv.kSeq.tackle) ? 'mammothTackle' : mv.normal && (mv.air || f.y > 6) ? 'eagleAir' : /Garu:|Claw/.test(mv.label || '') && (mv.normal || mv.inString) ? 'saberLow' : /Don:|Gore/.test(mv.label || '') && (mv.normal || mv.inString) ? 'mammoth' : null); // (U, J: the boy alone · I: Don · K: Garu · in the air: Sora)
  if (!kind) return null;
  const su = Math.max(1, mv.startup || 10), mf = f.mf || 0;
  if (UR_FOOT && UR_CF.has(id)) { if (mf < UR_CF_F) return null; return { kind, id, k: (mf - UR_CF_F) / Math.max(4, su - UR_CF_F), d: mf - su, mv, su, crouch: !!mv.crouch, cf: true }; }   // (1.7.19 崩し: the same call gesture for 10F, then the animal appears)
  return { kind, id, k: mf / su, d: mf - su, mv, su, crouch: !!mv.crouch };
}
/* 1.7.19 (owner): Uru fights on foot. He rides Don only during Don's moves (and through a super); every animal is off screen until its move calls it, appears from behind him on the
   start frame, stays through the recovery, then goes back behind him and is gone. 0..1 = how far Don is under him. */
const UR_JUMP_CARRY = true, UR_FOOT = true, UR_CF = new Set(['urEagle', 'urLow', 'urBackThrust']), UR_CF_F = 6, UR_DON_KINDS = new Set(['mammoth', 'mammothGuard', 'mammothTackle', 'all', 'herd']);
function urMoveTot(mv) { return Math.max(12, (mv.startup || 0) + (mv.active || 0) + (mv.recovery || 0)); }
/* 1.7.19 follow-up (owner): the animals move at Kuro's dash speed (14 px/F) and reach the strike on the first active frame; they fade out over 18F (the last 8 of the move + 10 after it) */
const UR_SLOW = true, UR_V = 14 / 0.84, UR_LINGER = 10, UR_FADE = 18;
function urMvMf(f) { if (f && f.state === 'attack' && f.move) return [f.move, f.mf || 0]; const L = f && f.urL; return L ? [L.mv, L.mf + L.t] : [null, 0]; }
function urFramesTo(f) { const [mv] = urMvMf(f); if (!mv) return 10; return Math.max(1, (mv.startup || 10) - (UR_CF.has(mv.id) ? UR_CF_F : 0)); }
function urArcAt(pts, k, fr) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const T = L[L.length - 1], B = Math.min(T, UR_V * Math.max(1, fr)), sd = T - (1 - Math.min(1, Math.max(0, k))) * B;
  let i = 1; while (i < pts.length - 1 && L[i] < sd) i++; const u = L[i] > L[i - 1] ? (sd - L[i - 1]) / (L[i] - L[i - 1]) : 1; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u, Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])]; }   // (constant speed along the path, ending on its last point at k = 1)
function urAppearIO(f, a0) { const [mv, mf] = urMvMf(f); if (!mv) return [0, 0]; return [Math.min(1, Math.max(0, (mf - (a0 || 0) + 1) / 5)), Math.min(1, Math.max(0, (urMoveTot(mv) + UR_LINGER - mf) / UR_FADE))]; }
function urAppear(f, a0) { const r = urAppearIO(f, a0); return r[0] * r[1]; }
function urRideIn(f, a0) { const mv = f.move, mf = f.mf || 0; if (!mv) return 0; return Math.min(1, Math.max(0, (mf - (a0 || 0) + 1) / 5)) * Math.min(1, Math.max(0, (urMoveTot(mv) - mf) / 8)); }   // (the boy climbs off Don over the last 8F)
function urDonVis(f) { if (!f || f.y > 6) return [0, 0]; const S = urFriendStage(f); if (!S || !UR_DON_KINDS.has(S.kind)) return [0, 0]; return urAppearIO(f, UR_CF.has(S.id) ? UR_CF_F : 0); }
function urRideOf(f) { if (!f || f.key !== 'tamer') return 0; if (!UR_FOOT) return f.y > 6 ? 0 : Math.max(0, 1 - f.y / 30);
  if (f.y > 6 || f.state !== 'attack' || !f.move) return 0; const S = urFriendStage(f); if (!S || !UR_DON_KINDS.has(S.kind)) return 0; return urRideIn(f, UR_CF.has(S.id) ? UR_CF_F : 0); }
let UR_SW = 0, UR_LIFT = 0, UR_WALK = 0, UR_STOMP = 0, UR_TILT = 0, UR_LUNGE = 0, UR_HR = 0, UR_SHOCK = 0, UR_EAGLE_BUSY = false, UR_TIGER_BUSY = false, UR_TIGER_ROAR = false;
const urEase = q => 1 - Math.pow(1 - Math.min(1, Math.max(0, q)), 3);
const UR_DISS = new Set(['hit', 'hitstun', 'stun', 'stunned', 'slashed', 'gbreak', 'recover', 'knock', 'down', 'getup', 'roll', 'broll', 'ko']);
const urDis = (f, J) => !!f && (UR_DISS.has(f.state) || (J && urLying(J)));   // (hit, juggled, down, rolling, getting up: Uru is alone; Don, Garu and Sora stay where they were and he climbs back on afterwards)
/* Uru hangs from Sora while Don attacks (1.7.14, owner): 0 seated .. 1 hanging; he is lifted UR_HANG_PX, drawn dangling, and sits back down over the last frames of the move */
const UR_HANG_PX = 52;
function urHangOf(f) { if (UR_FOOT) return 0; if (!f || f.key !== 'tamer' || f.state !== 'attack' || !f.move || f.y > 6) return 0; const mv = f.move; if (mv.super || mv.kTackle && false) return 0;
  const S = urFriendStage(f); if (!S || (S.kind !== 'mammoth' && S.kind !== 'mammothTackle')) return 0;
  const tot = Math.max(12, (mv.startup || 0) + (mv.active || 0) + (mv.recovery || 0)), mf = f.mf || 0, up = Math.min(1, mf / 5), dn = Math.min(1, Math.max(0, tot - mf) / 8); return Math.min(up, dn); }
const urMountOff = f => { if (!f || !f._urAir || f._urAnchor === undefined) return 0; const dsg = f.facing * (typeof tailSxOf === 'function' && tailSxOf(f) < 0 ? -1 : 1); return Math.max(-900, Math.min(900, (f._urAnchor - f.x) * dsg / 0.84)); };
function urLying(J) { return Math.abs(J.sh[0] - J.hip[0]) > Math.abs(J.sh[1] - J.hip[1]) * 2.4; }
const UR_HIP = 56; // the hip's height over the floor when he stands
// Don's body language, per move: the head dips and the tusks swing (thrust), the great head is thrown up (uppercut), he rears and slams his forefeet (stomp), runs head-down (charge), sweeps the tusks across the front (sweep), rears to guard (guard)
function urMountAnim(an, k, d) {
  const q = urEase(k), r = { tilt: 0, sw: 0, lift: 0, walk: undefined, stomp: 0, lunge: 0, hr: 0, shock: 0 }, hit = d > 0, rel = Math.min(1, Math.max(0, d) / 14);
  if (an === 'thrust') { r.lunge = hit ? 1 - rel * 0.9 : -0.45 * q; r.hr = hit ? 0 : -0.1 * q; r.tilt = hit ? 0.04 * (1 - rel) : -0.04 * q; r.sw = hit ? 0.3 : 0; }
  else if (an === 'upper') { r.hr = hit ? 0.45 * (1 - rel * 0.7) : -0.35 * q; r.lunge = hit ? 0.5 * (1 - rel * 0.6) : -0.2 * q; r.tilt = hit ? 0.1 * (1 - rel) : -0.08 * q; r.sw = hit ? 1 : 0.2 * q; r.lift = hit ? 6 * (1 - rel) : 0; }
  else if (an === 'charge') { r.tilt = -0.07; r.lunge = 0.5; r.hr = -0.18; r.sw = 0.6; r.walk = 1; r.lift = Math.abs(Math.sin(globalT * 0.7)) * 3; }
  else if (an === 'stomp') { r.tilt = hit ? 0.28 * Math.max(0, 1 - d / 3) - 0.05 * Math.min(1, d / 6) * (1 - rel) : 0.28 * q; r.stomp = hit ? 0 : q; r.hr = hit ? 0 : 0.15 * q; r.shock = hit && d < 12 ? d / 12 : 0; }
  else if (an === 'sweep') { r.lunge = hit ? 0.6 * (1 - rel * 0.8) : -0.3 * q; r.hr = hit ? 0.1 : -0.12 * q; r.tilt = hit ? 0.06 * (1 - rel) : -0.05 * q; r.sw = hit ? Math.min(1, d / 5) : 0.15 * q; }
  else if (an === 'gore') { r.lunge = hit ? 0.9 * (1 - rel * 0.6) : -0.3 * q; r.hr = hit ? 0.8 * (1 - rel * 0.8) : -0.34 * q; r.tilt = hit ? 0.1 * (1 - rel) : -0.06 * q; r.sw = hit ? 0.7 : 0.15 * q; r.lift = hit ? 4 * (1 - rel) : 0; }   // the head dips, hooks up and across
  else if (an === 'gore2') { r.lunge = hit ? 1 - rel * 0.7 : -0.1 * q; r.hr = hit ? -0.4 * (1 - rel * 0.5) : 0.46 * q; r.tilt = hit ? 0.14 * (1 - rel) : 0.1 * q; r.sw = hit ? 0.9 : 0.2; r.stomp = hit ? 0.35 * (1 - rel) : 0; }   // the head thrown high, then brought down
  else if (an === 'ram') { r.tilt = -0.14; r.lunge = 0.9; r.hr = -0.34; r.sw = 0.8; r.walk = 1; r.lift = Math.abs(Math.sin(globalT * 0.8)) * 2; }
  else if (an === 'guard') { r.tilt = 0.18; r.stomp = 0.5; r.lunge = -0.3; r.hr = 0.1; }
  else if (an === 'counter') { r.tilt = -0.08 * Math.min(1, Math.max(0, d) / 3) + 0.14 * (1 - Math.min(1, k)); r.lunge = hit ? 1 - rel * 0.8 : -0.3; r.sw = hit ? Math.min(1, d / 4) : 0; }
  else if (an === 'seize') { const out = hit ? Math.max(0, 1 - d / 5) : q; r.lunge = hit ? 0.9 * out : 0.9 * q; r.hr = hit ? (d < 5 ? -0.5 + 0.25 * d : 0.75 * (1 - rel * 0.7)) : -0.5 * q; r.tilt = hit ? (d < 5 ? 0 : -0.16 * (1 - rel)) : 0.04 * q; r.sw = hit ? 0.2 : 0; r.lift = hit && d >= 5 ? 8 * (1 - rel) : 0; }   // (Trunk Seize: head and trunk reach low and far, grab, then he rears back hauling them up)
  else if (an === 'herd') { r.tilt = 0.22 * Math.sin(Math.PI * Math.min(1, k / 2)); r.stomp = 0.6 * Math.sin(Math.PI * Math.min(1, k / 2)); r.hr = 0.2; r.sw = 0.5; }
  return r;
}
/* 1.8.6: how far Don's head is stretched forward, worked out from the move alone. The body rules (lbBody, js/tamer-style.js) used UR_LUNGE, which only the last PICTURE had set: online, a device that
   skipped a picture had another body width (3-4 px) and the two games could part. Same choice of Don's animation as in urFriends below: change both together. */
function urLungeOf(f) { if (!f || f.y > 6) return 0; const S = urFriendStage(f); if (!S) return 0; let k = S.k, d = S.d, an = null, kd = S.kind;
  if (kd === 'all') { const H = f.move && f.move.kHits, hi = Math.min(f._urHi || 0, H ? H.length - 1 : 0), hh = H && H[hi], pf = UR_POSE_FRIEND[hh ? hh.pose : 'urRCharge'] || 'mam:charge', hs = f._urHs || 0, su = hh ? hh.su : 8;
    if (!/^mam/.test(pf)) return 0; k = Math.min(1, Math.max(0, (f.mf - hs) / Math.max(4, su - hs))); d = f.mf - su; an = pf.slice(4); }
  else if (kd === 'mammothTackle') an = 'ram'; else if (kd === 'mammothGuard') an = 'guard';
  else if (kd === 'mammoth') { const lb = (S.mv && S.mv.label) || ''; an = UR_ANIM[S.id] || (/Return/.test(lb) ? 'gore2' : /Gore/.test(lb) ? 'gore' : S.crouch ? 'upper' : 'thrust'); }
  return an ? urMountAnim(an, k, d).lunge : 0; }
function urFriends(f, J, c, Jh, hang) { // Garu in front of Don's forefeet, Sora circling over the pair (carrying him when he jumps); the friend a move calls leaps in, the others stay
  const S = urFriendStage(f) || { kind: '', k: 1, d: 0, mv: {}, su: 1, id: '' }, fl = Math.min(J.f1[1], J.f2[1]) - 4, air = f.y > 6, gl = air ? -(UR_HIP + f.y / 0.84) : fl, ease = urEase;
  let kd = S.kind, k = S.k, d = S.d, an = null;
  if (kd === 'all') { // a super: whichever friend the pose being played belongs to
    const H = f.move && f.move.kHits, hi = Math.min(f._urHi || 0, H ? H.length - 1 : 0), hh = H && H[hi], pn = hh ? hh.pose : 'urRCharge', pf = UR_POSE_FRIEND[pn] || 'mam:charge', hs = f._urHs || 0, su = hh ? hh.su : 8;
    k = Math.min(1, Math.max(0, (f.mf - hs) / Math.max(4, su - hs))); d = f.mf - su; f._urPN = pn; f._urPF = pf; const ft = 0;
    if (pf === 'tiger') kd = 'saber'; else if (pf === 'eagle') kd = 'eagle'; else if (pf === 'herd') { kd = 'herd'; } else { kd = 'mammoth'; an = pf.slice(4); }
  }
  const lying = urLying(f.pose ? J : J), mvx = Math.abs(f.vx || 0);
  if (!an) { const lb = (S.mv && S.mv.label) || ''; an = kd === 'mammoth' || kd === 'mammothTackle' || kd === 'mammothGuard' ? (UR_ANIM[S.id] || (/Return/.test(lb) ? 'gore2' : /Gore/.test(lb) ? 'gore' : S.crouch ? 'upper' : 'thrust')) : kd === 'herd' ? 'herd' : null; }
  if (kd === 'mammothTackle') an = 'ram'; if (kd === 'mammothGuard') an = 'guard';
  const leave = Math.max(0, (d - 14) / 14), fade = 1 - Math.min(1, leave);
  const tigerOn = kd === 'saber' || kd === 'saberLow', carryP = kd === 'eagleAir' && !S.id ? Math.sin(Math.PI * Math.min(1, Math.max(0, k))) : 0, eagleOn = kd === 'eagle' || (kd === 'eagleAir' && !!S.id) || kd === 'eagleSuper', mamOn = !!an && kd !== 'herd', herd = kd === 'herd';
  UR_WALK = Math.min(1, mvx / 2.2); UR_SW = 0; UR_LIFT = 0; UR_STOMP = 0; UR_TILT = 0; UR_LUNGE = 0; UR_HR = 0; UR_SHOCK = 0; UR_EAGLE_BUSY = eagleOn; UR_TIGER_BUSY = tigerOn; UR_TIGER_ROAR = herd;
  if (an && !air) { const m = urMountAnim(an, k, d); UR_TILT = m.tilt; UR_SW = m.sw; UR_LIFT = m.lift; UR_STOMP = m.stomp; UR_LUNGE = m.lunge; UR_HR = m.hr; UR_SHOCK = m.shock; if (m.walk !== undefined) UR_WALK = m.walk; }
  UR_TRUNK = null; if (an === 'seize' && !air) { const [mv0, mf0] = urMvMf(f), sz = f.urSz && f.urSz.mv === mv0 ? f.urSz : null, o2 = typeof other === 'function' ? other(f) : null; let reach = k < 1 ? urEase(k) : Math.max(0, 1 - Math.max(0, d) / 8), hold = 0, wrap = 0, tipS = null;
    if (sz) { reach = 0; const dd = mf0 - sz.t0; hold = sz.done ? Math.max(0, 1 - (mf0 - sz.tRel) / 8) : Math.min(1, (dd + 1) / 2); wrap = sz.done ? hold : Math.min(1, (dd + 1) / 3); if (UR_ROOT_M && o2) { const P = UR_ROOT_M.transformPoint(new DOMPoint(o2.x, GROUND - o2.y - UR_SZ_WAIST)); tipS = [P.x, P.y]; } else hold = 0; }
    UR_TRUNK = { reach, hold, wrap, tipS, ang: -0.6 }; }   // (Trunk Seize: the trunk stretches out, curls round them, holds them up, flings them)
  if (UR_FOOT && an && !air && f.move && !f.move.super && kd !== 'herd' && (!UR_SLOW || S.id === 'urBackThrust')) urDonRear(f, S, S.cf ? UR_CF_F : 0);   // (1.7.19: only Trunk Seize rears up first; the other Don moves walk in and strike)
  // Garu: in front of the forefeet; in a move he springs forward (a pounce: high arc; a bite at the floor: low)
  UR_TIGER_THUNK = null;
  if (tigerOn) { UR_TIGER_THUNK = () => { ctx.save(); const all = S.kind === 'all';
    UR_SABM = all ? ['swipe', 'pounce', 'rake', 'bite'][(f._urHi || 0) % 4] : urTigerMode(S.mv) || (S.id === 'urLow' ? 'dash' : S.id === 'urSaber' ? 'pounce' : S.crouch ? 'bite' : 'swipe');
    const arcOf = () => UR_SABM === 'pounce' ? (UR_SLOW && !all ? 86 : 44) : UR_SABM === 'swipe' || UR_SABM === 'rake' ? 12 : 4;
    const garuAt = kk => { const tg = urTiger(f, UR_SABM, kk, d); if (!all && leave > 0 && !UR_SLOW) { const lv = Math.min(1, leave); tg.x = tg.x * (1 - lv) + UR_TG[UR_SABM].x0 * lv; } return tg; };   // (1.7.19: he stays where he struck and fades there, no running backwards)
    const hops = kk => { if (!UR_FOOT || all || kk >= 1 || kk <= 0) return 0; if (UR_SABM !== 'dash') return 0; const n = Math.max(1, Math.round(urFramesTo(f) / 7)); return Math.abs(Math.sin(kk * Math.PI * n)) * 26; };   // (Bounding Bite: low bounds, one every ~7F; the pounce is one big leap; claws: a low run)
    const a0 = all ? 1 : UR_FOOT ? urAppear(f, S.cf ? UR_CF_F : 0) : 1;
    ctx.globalAlpha = a0; const tg = garuAt(k); urSaber(c, tg.x, gl, tg.q, hops(k), 1.25, arcOf()); ctx.globalAlpha = 1; ctx.restore(); }; }
  // Sora: circles; a call brings him down on the target; carries him when he jumps
  if (eagleOn) { ctx.save(); ctx.globalAlpha = Math.max(0, kd === 'eagleSuper' ? 1 : fade) * (UR_FOOT && kd !== 'eagleSuper' && S.kind !== 'all' ? urAppear(f, S.cf ? UR_CF_F : 0) : 1);
    if (kd === 'eagleAir' && UR_SLOW && S.id) { const lab = (S.mv && S.mv.label) || '', ai = S.id, fr = urFramesTo(f), EX = urEagleX(f), A = pts => urArcAt(pts, k, fr);   // (1.7.19: every flight at 14 px/F, ending where it always ended)
      if (ai === 'urSpin') { const a = k < 1 ? 5.2 - (1 - k) * Math.min(5.2, UR_V * fr / 70) : 5.2 + Math.max(0, d) * 0.05; urEagle(c, Math.cos(a) * 70 + 30, 40 + Math.sin(a) * 34, 0.6, 0, 1.1, false, Math.sin(a) >= 0 ? 1 : -1); }
      else if (ai === 'urHawk') { const p = A([[-20, 120], [10, 150], [50, 40], [EX, -50]]); urEagle(c, p[0], p[1], p[2] < -0.3 ? 1 : 0.2, 0); }
      else if (/Plunging/.test(lab)) { const p = A([[-8, 160], [-8, 60]]); urEagle(c, p[0], p[1], 0.8, 0, 1.1); }
      else if (/Sweep/.test(lab)) { const p = A([[-70, 56], [120, 36]]); urEagle(c, p[0], p[1], Math.min(1, k), 0); }
      else if (/Butt/.test(lab)) { const p = A([[56, 60], [56, 32]]); urEagle(c, p[0], p[1], Math.min(1, k), 0, 1.1, false, 1); }
      else { const p = A([[-30, 70], [100, 8]]); urEagle(c, p[0], p[1], Math.min(1, k), 0); } }
    else if (kd === 'eagleAir') { const q = ease(k * 1.2), lab = (S.mv && S.mv.label) || '', ai = S.id;
      if (ai === 'urSpin') { const a = k * 5.2; urEagle(c, Math.cos(a) * 70 + 30, 40 + Math.sin(a) * 34, 0.6, 0, 1.1, false, Math.sin(a) >= 0 ? 1 : -1); }                       // circles him as he spins
      else if (ai === 'urHawk') urEagle(c, 50 + q * (urEagleX(f) - 50), 40 - q * 90, Math.min(1, q), 0);                                                                                   // leads the dive
      else if (/Plunging/.test(lab)) urEagle(c, -8, 110 - q * 50, 0.8, 0, 1.1);                                                                                              // tucked, falling with him
      else if (/Sweep/.test(lab)) urEagle(c, -70 + q * 190, 56 - q * 20, Math.min(1, q), 0);                                                                               // across the sweep
      else if (/Butt/.test(lab)) urEagle(c, 56, 18 + q * 14, Math.min(1, q), 0, 1.1, false, 1);
      else urEagle(c, -30 + q * 130, 70 - q * 62, Math.min(1, q), 0); }
    else if (kd === 'eagleSuper') { const ph = (f.mf % 12) / 12, q = ease(ph); urEagle(c, -30 + q * 150, 92 - q * 64, Math.min(1, q), 0); }
    else if (UR_SLOW && (S.id === 'urTalon' || S.id === 'urDrop' || S.id === 'urEagle')) { const fr = urFramesTo(f), EX = urEagleX(f), ga = ctx.globalAlpha, dr = d > 0 ? d : 0;
      if (S.id === 'urTalon') { const e = Math.min(30, dr * 4), P = [[-90, 30], [140, 220]]; for (let i = 3; i >= 1; i--) { const p = urArcAt(P, k - i * 0.1, fr); ctx.globalAlpha = ga * (0.32 - i * 0.08); urEagle(c, p[0] + e, fl + p[1] + e, -0.7, 0, 1); } const p = urArcAt(P, k, fr); ctx.globalAlpha = ga; urEagle(c, p[0] + e, fl + p[1] + e, -0.7, 0); }   // (Sky Talon: up from low behind him, a rising streak)
      else if (S.id === 'urDrop') { const p = urArcAt([[EX - 40, 470], [EX, 130]], k, fr); urEagle(c, p[0], gl + p[1] + Math.min(40, dr * 5), 1, 0); }   /* (gl: the floor under him, so his own leap and fall do not add to Sora's dive) */   // (the stoop: almost straight down on the target)
      else { const P = [...urBez([-70, 170], [-150, 300], [-10, 380], [70, 330], 12), [EX * 0.55 + 30, 220], [EX, 110]], p = urArcAt(P, k, fr), down = p[2] < -0.4; urEagle(c, p[0], fl + p[1] + Math.min(50, dr * 5), down ? Math.min(1, 0.4 - p[2] * 0.6) : 0.1, 0, 1, false, Math.cos(p[2]) >= 0 ? 1 : -1); } }   // (Orbit Dive: a loop up behind him, then the dive onto the head)
    else if (S.id === 'urTalon') { const q = ease(k), e = d > 0 ? Math.min(30, d * 4) : 0, x = -90 + q * 230 + e, y = fl + 30 + q * 190 + e; for (let i = 1; i <= 4; i++) { const qq = Math.max(0, q - i * 0.09); ctx.globalAlpha = Math.max(0, fade) * (0.5 - i * 0.1); urEagle(c, -90 + qq * 230, fl + 30 + qq * 190, -0.7, 0, 1); } ctx.globalAlpha = Math.max(0, fade); urEagle(c, x, y, -0.7, 0); }   // the Sky Talon: up from behind, across and high (a rising trail)
    else if (S.id === 'urDrop') { const q = ease(k), x = 40 + q * (urEagleX(f) - 40), y = fl + 430 - q * 300 + (d > 0 ? Math.min(40, d * 5) : 0); urEagle(c, x, y, Math.min(1, q), 0); }          // the stoop: straight down on the target
    else if (UR_FOOT && S.id === 'urEagle' && k < 1) { const ga = ctx.globalAlpha; for (let gI = 3; gI >= 0; gI--) { const p = urOrbitAt(f, Math.max(0, k - gI * 0.05), fl); ctx.globalAlpha = ga * (gI ? 0.32 - gI * 0.08 : 1); urEagle(c, p.x, p.y, p.st, 0, 1, false, p.dir); } ctx.globalAlpha = ga; }   // (1.7.19: Sora circles around Uru, climbs high, then dives)
    else { const q = ease(k), x = -120 + q * (urEagleX(f) + 120), y = fl + 300 - q * 190 + (d > 0 ? Math.min(50, d * 5) : 0); urEagle(c, x, y, Math.min(1, q), 0); } ctx.restore(); }  // the strike: a long diagonal dive from behind
  else if (Jh && hang > 0.25 && !air) { const rd = 54 + hang * UR_HANG_PX, hy = Jh.head[1] + rd, ph = globalT * 0.5, by = hy + 62 + Math.sin(ph) * 3; seg([-2, by - 10], [Jh.sh[0] - 7, Jh.sh[1] + rd + 6], 2.6, '#e8a82a'); seg([4, by - 10], [Jh.sh[0] + 7, Jh.sh[1] + rd + 6], 2.6, '#e8a82a'); urEagle(c, 16, by + 6, 1, ph, 1.75); }   // Don attacks: Sora lifts Uru into the air and holds him by the shoulders
  else if (UR_FOOT && !herd && UR_JUMP_CARRY && S.kind === 'jump' && f.state === 'jump' && !lying) { const jt = f.urJT || 0, ap = Math.min(1, jt / 4) * (f.vy < 0 && f.y < 50 ? Math.max(0, f.y / 50) : 1); if (ap > 0.01) { const hy = J.head ? J.head[1] : 90, ph = globalT * 0.5, by = hy + 82 + Math.sin(ph) * 4, ex = 16 - 90 * (1 - ap), ey = by + 6 + 70 * (1 - ap); ctx.save(); ctx.globalAlpha *= ap; if (ap > 0.6) { seg([-2, by - 10], [J.sh[0] - 7, J.sh[1] + 6], 2.6, '#e8a82a'); seg([4, by - 10], [J.sh[0] + 7, J.sh[1] + 6], 2.6, '#e8a82a'); } urEagle(c, ex, ey, 1, ph * 1.6, 1.75); ctx.restore(); } }   // (1.7.19: a jump = Sora swoops in, takes him by the shoulders and carries him up; lets go just before he lands)
  else if (UR_FOOT && !herd) { }   // (on foot: no Sora unless a move calls him)
  else if ((air || lying) && !urDis(f, J)) { const hy = J.head ? J.head[1] : 90, ph = globalT * 0.5, by = Math.max(hy + 40, Math.min(hy + 82 + Math.sin(ph) * 4, (GROUND - 56 - f.y - 47) / 0.84 + 30)); seg([-2, by - 10], [J.sh[0] - 7, J.sh[1] + 6], 2.6, '#e8a82a'); seg([4, by - 10], [J.sh[0] + 7, J.sh[1] + 6], 2.6, '#e8a82a'); urEagle(c, 16 * carryP, by + 6 * carryP, 0.3 + 0.7 * carryP, ph, 1.5 + 0.25 * carryP); }
  else { const dd = urDis(f, J), mo = dd ? urMountOff(f) : 0, ot = globalT * (herd ? 0.07 : 0.03), hy = dd ? -((f.hipUp || UR_HIP) + f.y / 0.84) + 190 : (J.head ? J.head[1] : 90) + 54 + 52; urEagle(c, mo + 30 + Math.sin(ot) * 100, hy + Math.sin(globalT * 0.07) * 12 + (herd ? 14 : 0), herd ? 0.1 : 0, 0, herd ? 1.4 : 1.1, false, Math.cos(ot) >= 0 ? 1 : -1); }   // Sora circles over the pair, always on the wing
}
/* 1.7.19 entrances: Don rears up on his hind legs, trunk raised, and slams down before he attacks; Sora loops around Uru and climbs, then dives */
function urDonRear(f, S, a0) { const mv = f.move; if (!mv) return; a0 = a0 || 0; const su = Math.max(1, mv.startup || 10), ENT = Math.max(0, Math.min(18, su - a0 - 3)), t = (f.mf || 0) - a0; if (ENT < 4 || t < 0) return;
  const sc = Math.min(1, ENT / 18); let up = 0;
  if (t < ENT) up = t < ENT * 0.7 ? urEase(t / (ENT * 0.7)) : 1 - Math.pow((t - ENT * 0.7) / (ENT * 0.3), 2);
  UR_TILT = Math.max(UR_TILT, 0.36 * up * sc); UR_STOMP = Math.max(UR_STOMP, up * sc); UR_HR = Math.max(UR_HR, 0.3 * up * sc); UR_SW = Math.max(UR_SW, 0.5 * up * sc);
  if (t >= ENT && !mv.urSlam && typeof parts !== 'undefined') { mv.urSlam = true; const x = f.x + f.facing * 50 * (f.ch.scale || 0.84); if (typeof game !== 'undefined') game.shake = Math.max(game.shake || 0, 6 * sc);
    parts.push({ type: 'ering', x, y: GROUND - 6, r: 10, vr: 9 * sc + 3, life: 16, max: 16, col: '240,225,190' }); if (typeof dustAt === 'function') for (let i = 0; i < 4; i++) dustAt(x + (Math.random() - 0.5) * 60, true); } }
function urOrbitAt(f, k, fl) { const EX = urEagleX(f), K1 = 0.55;   // (ends exactly where the plain dive ends at k = 1, so the drawing still matches the box in the active frames)
  if (k < K1) { const u = k / K1, th = u * Math.PI * 2 * 1.2; return { x: -30 + Math.sin(th) * 70, y: fl + 100 + (1 - Math.cos(th)) * 30 + u * 210, st: 0.1, dir: Math.cos(th) >= 0 ? 1 : -1 }; }
  const p0 = urOrbitAt(f, K1 - 1e-6, fl), q = Math.pow((k - K1) / (1 - K1), 2); return { x: p0.x + (EX - p0.x) * q, y: p0.y + (fl + 110 - p0.y) * q, st: Math.min(1, q * 1.4), dir: 1 }; }
function urMount(f, J, c, ride) { // he rides the mammoth Don: it stands on the floor, he sits on its back (the body is drawn 'ride' higher); Sora perches on its brow
  const dis = urDis(f, J), air = f.y > 6, fl = Math.min(J.f1[1], J.f2[1]) - 4 - ride, gl = air ? -(UR_HIP + f.y / 0.84) : dis ? -((f.hipUp || UR_HIP) + f.y / 0.84) : fl;
  const DV = UR_FOOT ? urDonVis(f) : [1, 1], dv = DV[0] * DV[1]; if (UR_FOOT && dv <= 0.01) { UR_MOUNT_M = null; if (UR_TIGER_THUNK) { const th = UR_TIGER_THUNK; UR_TIGER_THUNK = null; th(); } return; }   // (1.7.19: no Don unless his move is on)
  ctx.save(); ctx.translate(0, -ride); const g0 = air || dis ? gl : fl + ride; if (air || dis) ctx.translate(urMountOff(f), 0); if (UR_FOOT) { ctx.globalAlpha = dv; ctx.translate(-83 * (1 - DV[0]) * (Math.abs(f.vx || 0) > 6 || (f.move && f.move.id === 'urCharge') ? 0 : 1), 0);   /* (Carry: Don runs in with Uru's charge, no extra slide) */ if (UR_TILT) { ctx.translate(-63, g0); ctx.rotate(UR_TILT); ctx.translate(63, -g0); } } UR_MOUNT_M = ctx.getTransform(); urMammoth(c, -26, g0 + UR_LIFT, 1, UR_SW, 0.8, UR_WALK, UR_STOMP, UR_LUNGE, UR_HR, UR_SHOCK); if (!UR_TIGER_BUSY && (!UR_FOOT || UR_TIGER_ROAR)) { ctx.save(); if (UR_TILT && !air && !dis) { const px = -63; ctx.translate(px, g0); ctx.rotate(-UR_TILT); ctx.translate(-px, -g0); } urSaber(c, -34, g0 - 2, UR_TIGER_ROAR ? 0.01 : 0, 0, 1.25, 0); ctx.restore(); } ctx.restore();
  UR_MOUNT_M = null; if (UR_TIGER_THUNK) { const th = UR_TIGER_THUNK; UR_TIGER_THUNK = null; th(); }
}

/* ---- his body and spear ---- */
function drawTamer(J, C0, o) {
  UR_BACK = NF.cur && !o.ghost ? urBackOf(NF.cur) : null;   // (1.7.19: after the hit the animals go back behind him)
  const f = NF.cur, Jm = J, hang = f && !o.ghost ? urHangOf(f) : 0; if (hang > 0.25) J = solve(POSES.urJump);   // (hanging from Sora: legs dangle; the mount's floor is still worked out from the seated pose Jm)
  const c = urPal(C0, URU_DEF); const cN = o.flash ? urPal((f && f.variant >= 2 && huePal(CHARS.tamer, f.variant)) || (f && f.alt && CHARS.tamer.altColors) || CHARS.tamer.colors, URU_DEF) : c; UR_ALT = cN.animal === 'alt'; UR_POW = !!(f && f.kAwake > 0 && !o.ghost);   // (a hit-flash whitens the boy only: his friends keep their colours and never blink away)
  const t = globalT, td = J.td, n = [td[1], -td[0]], sk = c.skin, sh = NF.shade;
  const up = (p, d, k) => [p[0] + td[0] * d + n[0] * k, p[1] + td[1] * d + n[1] * k];
  const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; };
  const thrown = f && f.state === 'attack' && f.move && f.move.id === 'urThrow' && (f.mf || 0) > (f.move.startup || 0);
  const bootF = (k, fo) => { seg(k, fo, 11, c.furB); seg(mid(k, fo, 0.55), fo, 14, c.fur); foot(k, fo, 9, 6, c.shoe); for (let i = 0; i < 3; i++) { const q = mid(k, fo, 0.5 + i * 0.12); seg([q[0] - 5, q[1]], [q[0] + 5, q[1] - 1.4], 2, sh(c.fur, 24)); } };
  const spear = () => { // the shaft runs through both hands; a leaf of stone lashed on with sinew at the front end
    if (thrown || (o.lk && o.lk.k === 'throw') || o.flash && false) return; let d = unit(J.h2, J.h1); if (Math.hypot(J.h1[0] - J.h2[0], J.h1[1] - J.h2[1]) < 6) d = [1, 0]; const pz = f && f.pose, hasSp = pz && typeof pz.sp === 'number'; if (hasSp) { const a = pz.sp * Math.PI / 180; d = [Math.cos(a), Math.sin(a)]; } const sl = hasSp ? (pz.sl || 0) : 0, ahead = 74 + sl, behind = 52 - sl, oh = hasSp ? pz.oh || 0 : 0, o2 = Math.max(0, Math.min(1, oh)), o1 = Math.max(0, Math.min(1, -oh)), g2 = [J.h2[0] + (J.h1[0] - d[0] * 10 - J.h2[0]) * o2, J.h2[1] + (J.h1[1] - d[1] * 10 - J.h2[1]) * o2], g1 = [J.h1[0] + (J.h2[0] + d[0] * 10 - J.h1[0]) * o1, J.h1[1] + (J.h2[1] + d[1] * 10 - J.h1[1]) * o1], /* (oh: 1 = the front hand alone holds it, -1 = the rear hand alone) */ b = [g2[0] - d[0] * behind, g2[1] - d[1] * behind], tip0 = [g1[0] + d[0] * ahead, g1[1] + d[1] * ahead], nn = [-d[1], d[0]];
    seg(b, tip0, 5, c.shaft); seg(mid(b, tip0, 0.04), mid(b, tip0, 0.96), 1.5, sh(c.shaft, 36)); for (let i = 0; i < 3; i++) seg(up2(g1, d, 6 + i * 6, -3), up2(g1, d, 8 + i * 6, 3), 1.4, c.bone); // grip wraps
    dot(b, 3.2, c.bone); const bs = tip0, tp = [tip0[0] + d[0] * (UR_POW ? 38 : 26), tip0[1] + d[1] * (UR_POW ? 38 : 26)]; if (UR_POW) { const gl = 0.6 + 0.4 * Math.sin(t * 0.3); ctx.save(); ctx.shadowColor = 'rgba(150,215,245,1)'; ctx.shadowBlur = 16; seg(mid(b, tip0, 0.2), tp, 3, 'rgba(170,225,250,' + gl + ')'); ctx.restore(); } ctx.fillStyle = UR_POW ? c.ice : c.stone; ctx.beginPath(); ctx.moveTo(bs[0] - nn[0] * 4.4, bs[1] - nn[1] * 4.4); ctx.lineTo(bs[0] + d[0] * 9 - nn[0] * 7, bs[1] + d[1] * 9 - nn[1] * 7); ctx.lineTo(tp[0], tp[1]); ctx.lineTo(bs[0] + d[0] * 9 + nn[0] * 7, bs[1] + d[1] * 9 + nn[1] * 7); ctx.lineTo(bs[0] + nn[0] * 4.4, bs[1] + nn[1] * 4.4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = sh(c.stone, 50); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(bs[0] + d[0] * 2, bs[1] + d[1] * 2); ctx.lineTo(tp[0] - d[0] * 2, tp[1] - d[1] * 2); ctx.stroke(); seg(up2(bs, d, -2, -4.4), up2(bs, d, -2, 4.4), 2.6, '#a8844a'); // lashing
    // feathers at the back, bone charms near the tip: a hunter's spear
    seg(up2(b, d, 8, 0), up2(b, d, 20, 5), 2.4, '#efe6cf'); seg(up2(b, d, 8, 0), up2(b, d, 22, -4), 2.4, '#d9a050'); };
  const up2 = (p, d, a, k) => [p[0] + d[0] * a - d[1] * k, p[1] + d[1] * a + d[0] * k];
  if (f && !o.ghost) { if (o.rot) { ctx.save(); ctx.rotate(-o.rot); } const lz = urLingerDx(f); if (lz) { ctx.save(); ctx.translate(lz, 0); } urFriends(f, Jm, cN, hang > 0.25 ? J : null, hang); if (lz) ctx.restore(); if (o.rot) ctx.restore(); }   // (a roll turns the boy only: Don, Garu and Sora never tumble with him) // (the friends stand behind him)
  const dis = urDis(f, J), ride = f && !dis ? (UR_FOOT ? urRideOf(f) * 54 : Math.max(0, 1 - f.y / 30) * 54 + hang * UR_HANG_PX) : 0; if (!f || o.ghost) UR_TILT = o.ghost || !f ? 0 : UR_TILT; ctx.save(); if (UR_TILT && ride > 0 && !hang) { const px = -63, py = Math.min(J.f1[1], J.f2[1]) - 4; ctx.translate(px, py); ctx.rotate(UR_TILT); ctx.translate(-px, -py); } ctx.translate(UR_LUNGE > 0 && ride > 0 && !hang ? UR_LUNGE * 16 : 0, ride);
  // back leg, back arm
  bootF(J.k2, J.f2); seg(J.hip, J.k2, 13, sh(c.cloth, -22)); seg(J.sh, J.e2, 7.5, sk); seg(J.e2, J.h2, 6.8, sk); seg(mid(J.e2, J.h2, 0.55), J.h2, 11, c.furB); dot(J.h2, 4.6, sk);
  bootF(J.k1, J.f1); seg(J.hip, J.k1, 13, c.cloth); // front leg
  if (f && !o.ghost) { if (o.rot) { ctx.save(); ctx.rotate(-o.rot); } const lz = urLingerDx(f); if (lz) { ctx.save(); ctx.translate(lz, 0); } urMount(f, Jm, cN, ride); if (lz) ctx.restore(); if (o.rot) ctx.restore(); }  // the mammoth under him  // the mammoth under him
  // the loincloth of fur
  { ctx.fillStyle = c.fur; ctx.beginPath(); const a1 = up(J.hip, 4, 11), a2 = up(J.hip, 4, -11), b1 = up(J.hip, -14, 14), b2 = up(J.hip, -14, -12); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); ctx.lineTo(b2[0], b2[1]); ctx.lineTo(mid(b1, b2, 0.5)[0], mid(b1, b2, 0.5)[1] - 4); ctx.lineTo(b1[0], b1[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = c.furB; ctx.lineWidth = 1.6; for (let i = -2; i <= 2; i++) { const q = up(J.hip, -2, i * 5), r = up(J.hip, -14, i * 5 + 1); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(r[0], r[1]); ctx.stroke(); } }
  // torso: a tunic of bone-coloured hide, a fur mantle over the shoulders, a cord belt, a tooth necklace
  seg(J.hip, J.sh, 20, c.cloth); seg(up(J.hip, 4, -5), up(J.sh, -1, -4), 3, sh(c.cloth, -26));
  { const bp = up(J.hip, 5, 0); seg([bp[0] - n[0] * 12, bp[1] - n[1] * 12], [bp[0] + n[0] * 12, bp[1] + n[1] * 12], 5, '#7a5a38'); dot(up(bp, 0, 8), 3, c.bone); }
  { ctx.fillStyle = c.fur; const s0 = up(J.sh, -10, 15), s1 = up(J.sh, -10, -15), s2 = up(J.sh, -26, -17), s3 = up(J.sh, -28, 11); ctx.beginPath(); ctx.moveTo(s0[0], s0[1]); ctx.lineTo(s1[0], s1[1]); ctx.lineTo(s2[0], s2[1]); ctx.lineTo(mid(s2, s3, 0.5)[0], mid(s2, s3, 0.5)[1] - 5); ctx.lineTo(s3[0], s3[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = c.furB; ctx.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const q = mid(s0, s1, i / 5), r = mid(s3, s2, i / 5); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(r[0], r[1]); ctx.stroke(); } }
  for (let i = -2; i <= 2; i++) { const p = up(J.sh, -9 - Math.abs(i) * 1.2, i * 4.2); dot(p, 2.2, c.bone); }
  // neck and head: a topknot with a bone pin, a painted stripe across the face, a headband of fur
  seg(J.sh, J.head, 7.5, sk);
  ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(-Math.atan2(td[0], td[1]));
  { const sw = f && f.vx ? Math.max(-3, Math.min(3, f.vx * f.facing * 0.4)) : 0; seg([-6, 8], [-17 - sw, 6 + Math.sin(t * 0.2) * 1.2], 7, c.hair); seg([-15 - sw, 8], [-22 - sw, 2], 5, c.hair); }
  dot([0, 1], 14.6, sk); ctx.fillStyle = c.hair; ctx.beginPath(); ctx.arc(0, 1.6, 15.4, Math.PI * 0.08, Math.PI * 1.2); ctx.closePath(); ctx.fill();
  dot([-2, 15], 5.6, c.hair); seg([-5, 14], [3, 18], 1.8, c.bone);                                                                    // the topknot and its pin
  seg([-13, 7], [13, 8.5], 4, c.furB); for (let i = 0; i < 6; i++) seg([-11 + i * 4.4, 8], [-11 + i * 4.4 + 1, 11], 1.6, c.fur);       // fur headband
  seg([4, 0.6], [13, 0.2], 1.7, c.paint); dot([9, -4], 2.2, 'rgba(255,120,110,.5)');                                                                                       // war-paint across the cheeks
  { const hurt = f && (f.state === 'hitstun' || f.state === 'knock' || f.state === 'stunned'); dot([8.4, 3], 3.2, '#fffaf2'); dot([9.4, 3], 2, '#1a1418'); dot([10, 3.8], 0.8, '#fff'); seg([5.4, hurt ? 7.2 : 7.6], [12, hurt ? 8 : 6.8], 1.4, '#1c1410');
    if (hurt) { ctx.fillStyle = '#5a2a2a'; ctx.beginPath(); ctx.ellipse(8.2, -6.6, 2.4, 2.6, 0, 0, Math.PI * 2); ctx.fill(); } else seg([6.4, -6.4], [10.2, -6.6], 1.2, '#8a4a3a'); }
  ctx.restore();
  // front arm, the spear over it
  seg(J.sh, J.e1, 8, sk); seg(J.e1, J.h1, 7.2, sk); seg(mid(J.e1, J.h1, 0.5), J.h1, 11.6, c.furB);
  spear(); dot(J.h1, 5, sk);
  ctx.restore();
}
DRAWERS.tamer = drawTamer;

/* 1.7.19 follow-up (owner): the called animal stays 10F after the move and fades out there (where it struck), instead of vanishing on the move's last frame */
function urLingerDx(f) { const L = f && f.state !== 'attack' && f.urL; return L ? (L.x - f.x) * f.facing / (f.ch.scale || 0.84) : 0; }
{ const base = urFriendStage; urFriendStage = function (f) { const r = base.apply(this, arguments); if (r || !f || f.state === 'attack' || !f.urL || f.y > 6) return r;
    const L = f.urL, P = Object.create(f); P.state = 'attack'; P.move = L.mv; P.mf = L.mf + L.t; P.y = 0; return base.call(this, P); }; }

/* 1.7.19 follow-up (owner: 'the animals should move back after hitting'): once the move's active frames are over, Garu and Sora turn round and
   go back behind Uru (to UR_BEHIND) at the same speed they came (UR_V = 14 px/F), fading as they get there; Don walks back once Uru is off his
   back (the last frames of the move and the linger). Drawing only: boxes are only used in the active frames. */
let UR_BACK = null; const UR_BACK_ON = true, UR_BEHIND = -110;
function urBackOf(f) { if (!UR_BACK_ON || !UR_SLOW) return null; const [mv, mf] = urMvMf(f); if (!mv || mv.super) return null; const su = mv.startup || 0, ac = mv.active || 0, tot = su + ac + (mv.recovery || 0); return { rb: mf - (su + ac), rbDon: mf - tot + 4 }; }
function urBackX(x, rb) { if (!UR_BACK || !(rb > 0)) return null; const dist = Math.max(40, x - UR_BEHIND), b = Math.min(dist, rb * UR_V); return { b, a: Math.max(0, 1 - b / dist) }; }
{ const base = urEagle; urEagle = function (c, x, y, k, wing, sc, perch, dirn) { const r = UR_BACK && urBackX(x, UR_BACK.rb); if (!r) return base.apply(this, arguments); if (r.a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= r.a; const out = base.call(this, c, x - r.b, y + r.b * 0.25, 0.1, wing, sc, perch, -1); ctx.restore(); return out; }; }
{ const base = urSaber; urSaber = function (c, x, fl) { const r = UR_BACK && urBackX(x, UR_BACK.rb); if (!r) return base.apply(this, arguments); if (r.a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= r.a; const nx = x - r.b; ctx.translate(nx, 0); ctx.scale(-1, 1); ctx.translate(-nx, 0); const A = Array.from(arguments); A[1] = nx; A[3] = 0; const out = base.apply(this, A); ctx.restore(); return out; }; }
{ const base = urMammoth; urMammoth = function (c, x, fl, k, sweep, sc, walk) { const r = UR_BACK && urBackX(x + 60, UR_BACK.rbDon); if (!r) return base.apply(this, arguments); if (r.a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= r.a; const nx = x - r.b, cx = nx + 60; ctx.translate(cx, 0); ctx.scale(-1, 1); ctx.translate(-cx, 0); const A = Array.from(arguments); A[1] = nx; A[4] = 0; A[6] = 1; for (let i = 7; i < 11; i++) A[i] = 0; const out = base.apply(this, A); ctx.restore(); return out; }; }
