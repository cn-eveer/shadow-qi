'use strict';
/* ================= Uru: how he is drawn (1.7.9) =================
   A small, hard Ice Age boy: a fur mantle over a bone-coloured tunic, fur boots, a topknot and a painted face, a stone-tipped spear in both hands (the shaft runs through
   his two hands, whatever the pose). His three friends — Sora the eagle, Garu the sabre-toothed cat, Don the mammoth — are drawn beside him when a move of theirs is on:
   they arrive during the start-up and strike where the move's box is, then leave. Drawing only. */
const URU_DEF = CHARS.tamer.colors;
const urPal = (C, def) => new Proxy({}, { get: (_, k) => { const v = C[k]; return typeof v === 'string' ? v : def[k]; } });
// which friend (and what stage) a move shows: id → [kind, startup-lead, how long it stays after the blow]
const UR_FRIEND = { urEagle: 'eagle', urSaber: 'saber', urMammoth: 'mammoth', urDrop: 'eagle', urHawk: 'eagle', urLow: 'saberLow', urCharge: 'eagle', urParry: 'mammothGuard', urCounter: 'mammoth', urBackThrust: 'mammoth', urTackle: 'mammothTackle', urLv2: 'all', urLv2Air: 'all', urLv3: 'all', urLv3Air: 'all', urLv1: 'all' };

/* ---- the three friends, in the fighter's model space (x forward, y up from the hip; fl = the floor's y) ---- */
function urEagle(c, x, y, k, wing, sc, perch) { // seen from the side, wings beating; k: 0 (up) .. 1 (stooping): the body tilts down
  const t = globalT, fl = Math.sin(t * 0.7 + wing) * 0.5 + 0.5, tilt = perch ? 0 : -0.2 - k * 0.9; ctx.save(); ctx.translate(x, y); ctx.scale(sc || 1, sc || 1); ctx.rotate(tilt);
  const wy = perch ? 2 + fl * 3 : 4 + fl * 22 * (1 - k * 0.6); // wing height
  ctx.fillStyle = '#6a4a30'; ctx.beginPath(); ctx.moveTo(-6, 2); ctx.quadraticCurveTo(-30, wy + 14, -52, wy - 4); ctx.quadraticCurveTo(-34, 6, -12, -2); ctx.closePath(); ctx.fill();   // far wing
  ctx.fillStyle = '#7a5538'; ctx.beginPath(); ctx.ellipse(0, 0, 20, 8, 0, 0, Math.PI * 2); ctx.fill();                                                                   // body
  ctx.fillStyle = '#4a3220'; ctx.beginPath(); ctx.moveTo(-18, 2); ctx.lineTo(-34, 8); ctx.lineTo(-32, -4); ctx.closePath(); ctx.fill();                                    // tail
  ctx.fillStyle = '#f2ede2'; ctx.beginPath(); ctx.arc(20, -3, 6.4, 0, Math.PI * 2); ctx.fill();                                                                            // white head
  ctx.fillStyle = '#e8a82a'; ctx.beginPath(); ctx.moveTo(25, -4); ctx.lineTo(33, 0); ctx.lineTo(25, 0.6); ctx.closePath(); ctx.fill(); dot([22, -4.4], 1.4, '#1a1410');       // beak, eye
  ctx.fillStyle = '#8a6240'; ctx.beginPath(); ctx.moveTo(-2, 4); ctx.quadraticCurveTo(-24, -wy - 22, -50, -wy - 6); ctx.quadraticCurveTo(-26, -wy + 6, 8, 2); ctx.closePath(); ctx.fill(); // near wing
  ctx.strokeStyle = '#e8a82a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(8, 7); ctx.lineTo(16 + k * 6, 14 + k * 4); ctx.moveTo(2, 7); ctx.lineTo(8 + k * 6, 14 + k * 4); ctx.stroke(); // talons
  ctx.restore();
}
function urSaber(c, x, fl, k, air, sc) { // a big, low, striped cat in a pounce: k 0..1 along the leap
  const t = globalT, y = fl + air + Math.sin(Math.PI * Math.min(1, k)) * 44, run = Math.sin(t * 0.8) * 5, up = k > 0.6 ? 0.3 : -0.1; ctx.save(); ctx.translate(x, y); ctx.scale(sc || 1, sc || 1); ctx.rotate(-up);
  const body = '#c8924a', dark = '#7a4a22';
  for (const [dx, ph, col] of [[-22, 0, dark], [20, 2, dark]]) { seg([dx, 8], [dx - 4 + Math.sin(t * 0.8 + ph) * 8, -8], 7, col); seg([dx - 4 + Math.sin(t * 0.8 + ph) * 8, -8], [dx + Math.sin(t * 0.8 + ph) * 8, -14 - run * 0.3], 6, col); }
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, 14, 34, 15, 0, 0, Math.PI * 2); ctx.fill();                       // body
  ctx.strokeStyle = dark; ctx.lineWidth = 2.4; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 8, 4); ctx.lineTo(i * 8 + 3, 18); ctx.stroke(); }  // stripes
  seg([-30, 16], [-52, 20 + run], 6, body); dot([-54, 20 + run], 3.4, dark);                                              // stump tail
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(34, 20, 15, 12, 0, 0, Math.PI * 2); ctx.fill();                     // head
  ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(28, 29); ctx.lineTo(26, 36); ctx.lineTo(34, 31); ctx.closePath(); ctx.fill(); // ear
  ctx.fillStyle = '#f6f0e0'; ctx.beginPath(); ctx.moveTo(40, 12); ctx.lineTo(43, -8); ctx.lineTo(36, 10); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(34, 12); ctx.lineTo(35, -4); ctx.lineTo(30, 10); ctx.closePath(); ctx.fill(); // sabre fangs
  dot([40, 24], 2, '#1a1410'); seg([44, 18], [52, 16], 2.6, '#3a2418');                                                  // eye, nose
  ctx.restore();
}
function urMammoth(c, x, fl, k, sweep, sc, walk) { // a huge shaggy elephant with a high skull, curling tusks and a trunk; k: how far it has come in; sweep: the tusks' swing (0..1)
  const t = globalT, s = sc || 1.0, wk = walk === undefined ? 1 : walk, step = Math.sin(t * 0.3) * 3 * wk; ctx.save(); ctx.translate(x, fl); ctx.scale(s, s);
  const fur = '#6a4428', furD = '#4a2e1a', furL = '#8a5c36';
  for (const [dx, ph] of [[-44, 0], [-20, 1.6], [24, 3.2], [50, 4.8]]) { const lift = Math.max(0, Math.sin(t * 0.3 + ph)) * 6 * wk; seg([dx, 58], [dx, 8 + lift], 17, furD); seg([dx, 12 + lift], [dx, 4 + lift], 20, furL); }          // four pillar legs, shaggy feet
  ctx.fillStyle = fur; ctx.beginPath(); ctx.moveTo(-66, 66); ctx.quadraticCurveTo(-70, 120, -30, 134); ctx.quadraticCurveTo(10, 140, 40, 130); ctx.quadraticCurveTo(72, 124, 76, 90); ctx.quadraticCurveTo(80, 56, 60, 52); ctx.lineTo(-50, 50); ctx.closePath(); ctx.fill(); // great body
  ctx.fillStyle = furD; for (let i = 0; i < 9; i++) { const fx = -56 + i * 14; ctx.beginPath(); ctx.moveTo(fx, 62); ctx.lineTo(fx + 4, 38 + (i % 3) * 5 + step * 0.3); ctx.lineTo(fx + 9, 62); ctx.closePath(); ctx.fill(); } // hanging hair
  ctx.fillStyle = furL; ctx.beginPath(); ctx.ellipse(-10, 128, 40, 14, -0.1, 0, Math.PI * 2); ctx.fill();                       // the hump
  ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(86, 98, 30, 36, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = furL; ctx.beginPath(); ctx.ellipse(84, 118, 22, 20, 0, 0, Math.PI * 2); ctx.fill(); // head, skull dome
  ctx.fillStyle = furD; ctx.beginPath(); ctx.ellipse(64, 100, 12, 18, 0.3, 0, Math.PI * 2); ctx.fill();                          // ear
  const tr = t * 0.12; ctx.strokeStyle = fur; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(104, 88); ctx.quadraticCurveTo(122 + Math.sin(tr) * 6, 56, 114 + Math.sin(tr) * 8, 22 + Math.cos(tr) * 4); ctx.stroke(); // trunk
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(114 + Math.sin(tr) * 8, 24); ctx.quadraticCurveTo(108 + Math.sin(tr) * 8, 8, 120, 10); ctx.stroke();
  const sw = sweep || 0; ctx.strokeStyle = '#f3ecd8'; ctx.lineWidth = 9; ctx.lineCap = 'round';                                                 // long curling tusks: they sweep forward
  for (const dy of [0, 6]) { ctx.beginPath(); ctx.moveTo(98, 80 + dy); ctx.quadraticCurveTo(128 + sw * 30, 54 + sw * 10 + dy, 150 + sw * 40, 74 - sw * 10 + dy); ctx.quadraticCurveTo(160 + sw * 36, 90 - sw * 8, 152 + sw * 30, 104 + dy); ctx.stroke(); }
  dot([98, 100], 3.4, '#1a1410'); dot([99, 100.6], 1.2, '#fff');                                                                  // eye
  ctx.restore();
}

/* ---- what is on stage: a friend's move, how far through it is ---- */
function urFriendStage(f) { // → { kind, k: 0..1+ (arriving → striking → leaving), d: frames after the blow, mv } or null
  if (f && f.state !== 'attack' && f.y > 6 && f.state !== 'hit' && f.state !== 'ko') return { kind: 'jump', id: '', k: 1, d: 0, mv: {}, su: 1 }; // jumping: Sora carries him
  if (!f || f.state !== 'attack' || !f.move) return null; const mv = f.move, id = mv.id || '', kind = UR_FRIEND[id] || (mv.tackle || (mv.kSeq && mv.kSeq.tackle) ? 'mammothTackle' : mv.normal && (mv.air || f.y > 6) ? 'eagleAir' : mv.normal && mv.kind === 'k' ? 'saberLow' : mv.normal && mv.kind === 'i' ? 'mammoth' : null); if (!kind) return null; // (the herd by kind: air blows — Sora · tackles — Don · low blows — Garu)
  const su = Math.max(1, mv.startup || 10), mf = f.mf || 0; return { kind, id, k: mf / su, d: mf - su, mv, su };
}
let UR_SW = 0, UR_LIFT = 0, UR_WALK = 0, UR_EAGLE_BUSY = false, UR_TIGER_BUSY = false;
const urEase = q => 1 - Math.pow(1 - Math.min(1, Math.max(0, q)), 3);
function urLying(J) { return Math.abs(J.sh[0] - J.hip[0]) > Math.abs(J.sh[1] - J.hip[1]) * 1.2; }
const UR_HIP = 56; // the hip's height over the floor when he stands
function urFriends(f, J, c) { // Garu on the ground, Sora on the mount's head (or carrying him in the air); they leap into a move when it calls them
  const S = urFriendStage(f) || { kind: '', k: 1, d: 0, mv: {}, su: 1, id: '' }, fl = Math.min(J.f1[1], J.f2[1]) - 4, air = f.y > 6, gl = air ? -(UR_HIP + f.y / 0.84) : fl, k = S.k, ease = urEase;
  const leave = Math.max(0, (S.d - 14) / 14), fade = 1 - Math.min(1, leave), kd = S.kind;
  const tigerOn = kd === 'saber' || kd === 'saberLow' || kd === 'all', eagleOn = kd === 'eagle' || kd === 'eagleAir' || kd === 'all', mamOn = kd === 'mammoth' || kd === 'mammothTackle' || kd === 'mammothGuard' || kd === 'all';
  const lying = urLying(J), mvx = Math.abs(f.vx || 0);
  UR_WALK = Math.min(1, mvx / 2.2); UR_SW = 0; UR_LIFT = 0; UR_EAGLE_BUSY = eagleOn; UR_TIGER_BUSY = tigerOn;
  if (mamOn) { const sw = S.d > 0 ? Math.min(1, S.d / 6) : ease(k) * 0.35; UR_SW = kd === 'mammothTackle' ? 0.7 : sw; UR_LIFT = kd === 'mammothGuard' ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, k))) * 8; }
  // Garu: padding along behind the mount; in a move he springs forward
  if (tigerOn) { ctx.save(); ctx.globalAlpha = Math.max(0, fade); if (kd === 'saberLow') { const q = Math.min(1, k * 1.15); urSaber(c, -120 + ease(q) * 215 + (S.d > 0 ? Math.min(16, S.d * 3) : 0), gl, q, 0); } else { const q = Math.min(1, k), x = -150 + ease(q) * 240 + (S.d > 0 ? Math.min(30, S.d * 4) : 0); urSaber(c, x, gl, q, 0); } ctx.restore(); }
  // Sora
  if (eagleOn) { ctx.save(); ctx.globalAlpha = Math.max(0, fade); if (kd === 'eagleAir') { const q = ease(k * 1.2); urEagle(c, -30 + q * 130, 70 - q * 62, Math.min(1, q), 0); } else { const q = ease(k), x = -60 + q * 140, y = fl + 240 - q * 120 + (S.d > 0 ? -Math.min(20, S.d * 3) : 0); urEagle(c, x, y, Math.min(1, q), 0); } ctx.restore(); }
  else if (air || lying) { const hy = J.head ? J.head[1] : 90, ph = globalT * 0.5, by = hy + 44 + Math.sin(ph) * 4; seg([-2, by - 10], [J.sh[0] - 7, J.sh[1] + 6], 2.6, '#e8a82a'); seg([4, by - 10], [J.sh[0] + 7, J.sh[1] + 6], 2.6, '#e8a82a'); urEagle(c, 0, by, 0.4, ph, 1.9); }
  if (kd === 'all') { ctx.save(); ctx.globalAlpha = 1; ctx.restore(); }
}
function urMount(f, J, c, ride) { // he rides the mammoth Don: it stands on the floor, he sits on its back (the body is drawn 'ride' higher); Sora perches on its brow
  if (urLying(J)) return; const air = f.y > 6, fl = Math.min(J.f1[1], J.f2[1]) - 4 - ride, gl = air ? -(UR_HIP + f.y / 0.84) : fl;
  ctx.save(); ctx.translate(0, -ride); const g0 = air ? gl : fl + ride; urMammoth(c, 10, g0 + UR_LIFT, 1, UR_SW, 0.8, UR_WALK); if (!air && !(UR_EAGLE_BUSY)) urEagle(c, 78, g0 + 116, 0, 0, 1.25, true); if (!UR_TIGER_BUSY) urSaber(c, 62, g0 - 2, 0, 0, 0.8); ctx.restore();
}

/* ---- his body and spear ---- */
function drawTamer(J, C0, o) {
  const f = NF.cur, c = urPal(C0, URU_DEF), t = globalT, td = J.td, n = [td[1], -td[0]], sk = c.skin, sh = NF.shade;
  const up = (p, d, k) => [p[0] + td[0] * d + n[0] * k, p[1] + td[1] * d + n[1] * k];
  const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; };
  const thrown = f && f.state === 'attack' && f.move && f.move.id === 'urThrow' && (f.mf || 0) > (f.move.startup || 0);
  const bootF = (k, fo) => { seg(k, fo, 11, c.furB); seg(mid(k, fo, 0.55), fo, 14, c.fur); foot(k, fo, 9, 6, c.shoe); for (let i = 0; i < 3; i++) { const q = mid(k, fo, 0.5 + i * 0.12); seg([q[0] - 5, q[1]], [q[0] + 5, q[1] - 1.4], 2, sh(c.fur, 24)); } };
  const spear = () => { // the shaft runs through both hands; a leaf of stone lashed on with sinew at the front end
    if (thrown || o.flash && false) return; let d = unit(J.h2, J.h1); if (Math.hypot(J.h1[0] - J.h2[0], J.h1[1] - J.h2[1]) < 6) d = [1, 0]; const ahead = 74, behind = 52, b = [J.h2[0] - d[0] * behind, J.h2[1] - d[1] * behind], tip0 = [J.h1[0] + d[0] * ahead, J.h1[1] + d[1] * ahead], nn = [-d[1], d[0]];
    seg(b, tip0, 5, c.shaft); seg(mid(b, tip0, 0.04), mid(b, tip0, 0.96), 1.5, sh(c.shaft, 36)); for (let i = 0; i < 3; i++) seg(up2(J.h1, d, 6 + i * 6, -3), up2(J.h1, d, 8 + i * 6, 3), 1.4, c.bone); // grip wraps
    dot(b, 3.2, c.bone); const bs = tip0, tp = [tip0[0] + d[0] * 26, tip0[1] + d[1] * 26]; ctx.fillStyle = c.stone; ctx.beginPath(); ctx.moveTo(bs[0] - nn[0] * 4.4, bs[1] - nn[1] * 4.4); ctx.lineTo(bs[0] + d[0] * 9 - nn[0] * 7, bs[1] + d[1] * 9 - nn[1] * 7); ctx.lineTo(tp[0], tp[1]); ctx.lineTo(bs[0] + d[0] * 9 + nn[0] * 7, bs[1] + d[1] * 9 + nn[1] * 7); ctx.lineTo(bs[0] + nn[0] * 4.4, bs[1] + nn[1] * 4.4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = sh(c.stone, 50); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(bs[0] + d[0] * 2, bs[1] + d[1] * 2); ctx.lineTo(tp[0] - d[0] * 2, tp[1] - d[1] * 2); ctx.stroke(); seg(up2(bs, d, -2, -4.4), up2(bs, d, -2, 4.4), 2.6, '#a8844a'); // lashing
    // feathers at the back, bone charms near the tip: a hunter's spear
    seg(up2(b, d, 8, 0), up2(b, d, 20, 5), 2.4, '#efe6cf'); seg(up2(b, d, 8, 0), up2(b, d, 22, -4), 2.4, '#d9a050'); };
  const up2 = (p, d, a, k) => [p[0] + d[0] * a - d[1] * k, p[1] + d[1] * a + d[0] * k];
  if (f && !o.flash && !o.ghost) urFriends(f, J, c); // (the friends stand behind him)
  const ride = f && !urLying(J) ? Math.max(0, 1 - f.y / 30) * 48 : 0; ctx.save(); ctx.translate(0, ride);
  // back leg, back arm
  bootF(J.k2, J.f2); seg(J.hip, J.k2, 13, sh(c.cloth, -22)); seg(J.sh, J.e2, 7.5, sk); seg(J.e2, J.h2, 6.8, sk); seg(mid(J.e2, J.h2, 0.55), J.h2, 11, c.furB); dot(J.h2, 4.6, sk);
  bootF(J.k1, J.f1); seg(J.hip, J.k1, 13, c.cloth); // front leg
  if (f && !o.flash && !o.ghost) urMount(f, J, c, ride);  // the mammoth under him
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
