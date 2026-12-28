'use strict';
/* ================= boxes that follow the limbs =================
   A rectangle round a slanted arm or leg is mostly empty corners. For the fighters listed in LB_FIT, the body is described as a chain of small boxes laid along its bones
   (torso, neck and head, each arm shoulder-elbow-hand, each leg hip-knee-foot), taken from the pose as it is drawn this frame, and all three boxes are built from it:
   - the HIT box of a blow thrown with a fist or a foot: the chain along that limb, from its root to its tip (and a second limb that ends beside it);
   - the HURT box: every part of the body, hands and feet and the back foot included, so a blow connects with whatever part it actually reaches;
   - the COLLISION box: the same parts, so two bodies push each other apart where they really touch (height by height), in the air as on the ground.
   Whatever a blow's picture adds around the limb — an animal, a pillar of light, slash marks — is not part of it. Blows thrown from afar, with a weapon, or by throwing something, keep their own boxes.
   Loaded after body-box.js. */
const LB_FIT = new Set(['ninja', 'brawler', 'staff', 'psychic', 'paladin', 'kappa', 'gunman', 'salary', 'alchemist', 'kagu', 'tamer', 'mirai', 'miles', 'kanade', 'kourai']); // (the hurt box and the collision box: everyone's body — never a weapon, a shield or a staff)
const LB_HIT = new Set(['ninja', 'brawler', 'kappa', 'salary', 'mirai']); // (the hit box of a fist or foot blow: Mei's staff, Aldric's sword and shield keep their own, and Jesse's and Lyra's blows are projectiles and keep theirs)
const LB_R = { torso: 21, head: 18, arm: 10, leg: 12, hand: 11, foot: 12 }; // (hurt boxes: a little generous round each bone)
const LB_RP = { torso: 12, head: 12, arm: 5, leg: 7, hand: 6, foot: 7 }; // (collision boxes: the bones' own thickness)
function lbOn(f) { return !!(f && LB_FIT.has(f.key) && f.pose && f.ch && !f.hidden); }
/* the body is drawn turned about its middle while a move asks for it (kRot: a somersault, a wheel kick, a dive): a point of the pose is turned the same way, so the boxes sit where the limbs are drawn */
function lbRot(f, p) { const mv = f.state === 'attack' && f.move, a = mv && mv.kRot ? mv.kRot(f, f.mf) : 0; if (!a) return p; const cx = f.x + (f.animDX || 0), cy = f.y + 65 * (f.ch.scale || 1), dx = p[0] - cx, dy = -(p[1] - cy), c = Math.cos(a), sn = Math.sin(a); return [cx + dx * c - dy * sn, cy - (dx * sn + dy * c)]; }
function lbWorld(f) { const J = solve(f.pose), s = f.ch.scale || 1, dir = f.facing * (typeof tailSxOf === 'function' && tailSxOf(f) < 0 ? -1 : 1), hu = f.hipUp || 0, cx = f.x + (f.animDX || 0);
  return { J, s, W: p => lbRot(f, [cx + dir * s * p[0], f.y + s * (p[1] + hu)]) }; }
function lbSeg(out, A, B, r, tag) { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.ceil(L / (r * 1.1)));
  for (let i = 0; i <= n; i++) { const t = i / n, x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t; out.push({ x0: x - r, x1: x + r, y0: y - r, y1: y + r, tag }); } }
// the whole body as a few simple boxes, one for each bone: torso, head, upper and lower arm, thigh and shin of each side (skip: a limb group — 'a1', 'a2', 'l1', 'l2' — to leave out)
function lbBody(f, skipIn, thin) { const { J, s, W } = lbWorld(f), out = [], R = thin ? LB_RP : LB_R, sk = Array.isArray(skipIn) ? skipIn : [skipIn], skip = { has: g => sk.includes(g) };
  const box = (A, B, r, tag) => { const a = W(A), b = W(B); out.push({ x0: Math.min(a[0], b[0]) - r, x1: Math.max(a[0], b[0]) + r, y0: Math.max(0, Math.min(a[1], b[1]) - r), y1: Math.max(a[1], b[1]) + r, tag }); };
  box(J.hip, J.sh, R.torso * s, 'torso'); const hd = W(J.head); out.push({ x0: hd[0] - R.head * s, x1: hd[0] + R.head * s, y0: Math.max(0, hd[1] - R.head * s), y1: hd[1] + (R.head + 6) * s, tag: 'head' });
  if (!skip.has('a1')) { box(J.sh, J.e1, R.arm * s, 'a1'); box(J.e1, J.h1, R.arm * s, 'a1'); } if (!skip.has('a2')) { box(J.sh, J.e2, R.arm * s, 'a2'); box(J.e2, J.h2, R.arm * s, 'a2'); }
  if (!skip.has('l1')) { box(J.hip, J.k1, R.leg * s, 'l1'); box(J.k1, J.f1, R.leg * s, 'l1'); } if (!skip.has('l2')) { box(J.hip, J.k2, R.leg * s, 'l2'); box(J.k2, J.f2, R.leg * s, 'l2'); }
  return out; }
function lbThrowing(f, wide) { const mv = f.state === 'attack' && f.move; if (!mv || !mv.hitbox) return null; const S = mv.startup || 0; if (wide ? (f.mf < S - 8 || f.mf > S + (mv.active || 1) + 10) : (f.mf < S - 2 || f.mf > S + (mv.active || 1) + 2)) return null;
  const { J, s } = lbWorld(f); let best = null; for (const [g, t] of [['a1', J.h1], ['a2', J.h2], ['l1', J.f1], ['l2', J.f2]]) if (!best || t[0] > best.t[0]) best = { g, t }; return best ? best.g : null; }
// the hit box of a blow: the chain along the limb that throws it (root to tip), and any second limb that ends beside it
// how far a blow must reach to touch a body standing where the two bodies' collision boxes meet (a little more than their gap, so a blow never whiffs at touching distance)
function lbContact(f) { const o = typeof other === 'function' ? other(f) : null; if (!o || o === f || o.hidden) return 0; return Math.min(120, lbPairMin(f, o, Math.sign(o.x - f.x) || f.facing) + 14); }
function lbHit(f) { const { J, s, W } = lbWorld(f), out = [], R = LB_R, ends = { a1: [J.sh, J.e1, J.h1, R.arm + 2], a2: [J.sh, J.e2, J.h2, R.arm + 2], l1: [J.hip, J.k1, J.f1, R.leg + 2], l2: [J.hip, J.k2, J.f2, R.leg + 2] };
  if (f.key === 'mirai') for (const e of Object.values(ends)) { const dx = e[2][0] - e[1][0], dy = e[2][1] - e[1][1], L = Math.hypot(dx, dy) || 1, X = /Loop|Reverse/.test((f.move && f.move.label) || '') ? 62 : 28; e[2] = [e[2][0] + dx / L * X, e[2][1] + dy / L * X]; } // (her gadgets — the spring fist, the blaster, the boot jet — reach a little past the hand or foot)
  const mvA = f.state === 'attack' && f.move; if (f.key === 'mirai' && mvA) { const legs = /Heel|Kick|Stomp|Lift|Loop|Reverse|Slide|Snap|Booster|Flare|Propeller|Roller/.test(mvA.label || ''); for (const g of legs ? ['a1', 'a2'] : ['l1', 'l2']) delete ends[g]; } else if (mvA && (mvA.kAirTech || ((f.key === 'ninja' || f.key === 'brawler') && /Kick|Sweep|Stomp|Heel|Knee|Wheel/.test(mvA.label || '')) || (f.key === 'miles' && /Kick|Sweep|Stomp|Heel|Knee|Flick|Roundhouse/.test(mvA.label || '')))) { delete ends.a1; delete ends.a2; } else if (mvA && (f.key === 'ninja' || f.key === 'brawler') && /Jab|Punch|Palm|Fist|Claw|Rake|Uppercut|Hammer|Thrust|Slash|Cut\b|Hook|Elbow/.test(mvA.label || '') && !/Tail|Kick/.test(mvA.label || '')) { delete ends.l1; delete ends.l2; } /* (a kick is thrown by a foot, a punch by a fist: the box is the limb the name says, not whichever reaches furthest) */ /* (an air technique is a kick or a dive: the legs carry the box, never a hand that happens to reach further) */
  let best = null; for (const [g, e] of Object.entries(ends)) if (!best || e[2][0] > ends[best][2][0]) best = g; if (mvA && mvA.hfG && ends[mvA.hfG] && typeof HF_ON !== 'undefined' && HF_ON && HF_IKON) best = mvA.hfG; // (height fit aims one limb at the blow's band: that limb is the one that hits)
  const box = (A, B, r, tag) => { const a = W(A), b = W(B); out.push({ x0: Math.min(a[0], b[0]) - r, x1: Math.max(a[0], b[0]) + r, y0: Math.min(a[1], b[1]) - r, y1: Math.max(a[1], b[1]) + r, tag }); };
  for (const [g, e] of Object.entries(ends)) { if (g !== best && Math.hypot(e[2][0] - ends[best][2][0], e[2][1] - ends[best][2][1]) > 22) continue; const r = e[3] * s; box(e[0], e[1], r, g); box(e[1], e[2], r, g); }
  for (const b of out) b.y0 = Math.max(-10, b.y0); return out; }
const lbUnion = bs => bs.reduce((u, b) => ({ x0: Math.min(u.x0, b.x0), x1: Math.max(u.x1, b.x1), y0: Math.min(u.y0, b.y0), y1: Math.max(u.y1, b.y1) }));
// which blows get a limb chain: a fist or a foot throws them (not a thrown kunai, a held weapon, a grab, a super, a projectile, or a blow with its own tuned box)
function lbHitEligible(a, mv) { return lbOn(a) && LB_HIT.has(a.key) && !(typeof BODY_FIT !== 'undefined' && BODY_FIT.skip.test(mv.label || '')) && mv.hitbox && !mv.proj && !mv.grab && !mv.kGrab && !mv.super && !mv.kunaiBox && !mv.limbJoint && !mv.iai && !mv.sweepBox && !mv.tail && !mv.claw && !/^(Claw Plunge|Water Drop|Briefcase Meteor)$/.test(mv.label || ''); /* (those three hit with what they throw in front of them, 1.8.6) */ }
// the hurt parts of a defender (the limb that is itself throwing a blow is left out, as before); null when the defender isn't fitted
function lbHurtParts(d) { if (!lbOn(d) || ['knock', 'down'].includes(d.state)) return null; return lbBody(d, lbThrowing(d)); }
// the first hit box that touches the defender: parts against parts when the defender is fitted, the game's single box otherwise
function lbTouch(list, hu) { return hu ? list.find(b => overlap(b, hu)) || null : null; }
// collision: the least distance between two bodies, height by height — each part's reach toward the other, the two summed where they stand at the same height
// The collision box is the same simple set of boxes, thinner. While a blow is being thrown the box of the limb that throws it (arm or fist, leg or foot) is taken away, so it can reach
// the opponent instead of being stopped by the box in front of it.
function lbPushParts(f, fighting) { if (lbOn(f)) { const fight = fighting || (typeof other === 'function' && other(f) && other(f).state === 'attack') || f.state === 'attack', sk = []; if (fight) sk.push('a1', 'a2', 'l1', 'l2'); /* (while a blow is being thrown, only the torso and head collide: arms and legs are moving into place) */ if (f.state === 'attack') { const g = lbThrowing(f, true); if (g) sk.push(g); } return lbBody(f, sk, true); } const s = f.ch.scale || 1; return [{ x0: f.x - 22, x1: f.x + 22, y0: f.y, y1: f.y + 135 * s }]; }
function lbPairMin(a, b, sd) { const fight = a.state === 'attack' || b.state === 'attack', A = lbPushParts(a, fight), B = lbPushParts(b, fight); let need = 44;
  for (const p of A) { const ea = sd > 0 ? p.x1 - a.x : a.x - p.x0; for (const q of B) { if (p.y1 < q.y0 || q.y1 < p.y0) continue; const eb = sd > 0 ? b.x - q.x0 : q.x1 - b.x; if (ea + eb > need) need = ea + eb; } }
  return Math.min(need, 100); }
// the hurt box of a fitted fighter carries its parts (see overlap in hits.js): anything that tests a box against it — a blow, a projectile, a beam — touches him only where there is body
{ const base = hurtbox; hurtbox = function (d) { const hb = base.apply(this, arguments); if (!hb || !lbOn(d) || d.key === 'kappa') return hb; /* (the kappa stays as tall as anyone, whatever his hunch: a high blow still hits him — so his hurt box is the game's own) */ const parts = lbHurtParts(d); return parts ? { ...hb, parts } : hb; }; }
// training's H view: each set of boxes is drawn as ONE connected shape — the edges where its boxes cross are erased, so only the outline of the whole shape shows and the fighter can be seen through it
let LB_OFF = null;
function lbDrawUnion(list, col, fillA, lineA) { if (!list || !list.length) return; const cv = ctx.canvas; if (!LB_OFF || LB_OFF.width !== cv.width || LB_OFF.height !== cv.height) { LB_OFF = document.createElement('canvas'); LB_OFF.width = cv.width; LB_OFF.height = cv.height; }
  const o = LB_OFF.getContext('2d'), T = ctx.getTransform(), rect = b => o.rect(b.x0, GROUND - b.y1, Math.max(1, b.x1 - b.x0), Math.max(1, b.y1 - b.y0));
  for (const pass of [0, 1]) { o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, LB_OFF.width, LB_OFF.height); o.setTransform(T);
    if (pass === 0) { o.fillStyle = `rgb(${col})`; o.beginPath(); for (const b of list) rect(b); o.fill(); } // (the area)
    else { o.strokeStyle = `rgb(${col})`; o.lineWidth = 4; o.beginPath(); for (const b of list) rect(b); o.stroke(); o.globalCompositeOperation = 'destination-out'; o.fillStyle = '#000'; o.beginPath(); for (const b of list) rect(b); o.fill(); o.globalCompositeOperation = 'source-over'; } // (the outline, then the inside of every box rubbed out: only the outer edge is left)
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = pass === 0 ? fillA : lineA; ctx.drawImage(LB_OFF, 0, 0); ctx.restore(); } }
{ const base = drawHitboxDebug; drawHitboxDebug = function () { const stash = [];
    for (const f of fighters) { const mv = f.state === 'attack' && f.move; if (lbOn(f) && mv && mv.dbgParts && mv.dbgBoxMf === f.mf) { stash.push([mv, mv.hitbox]); mv.hitbox = null; } } // (their blow's boxes are drawn below as one shape)
    const r = base.apply(this, arguments); for (const [mv, hbx] of stash) mv.hitbox = hbx;
    for (const f of fighters) { if (!lbOn(f)) continue; lbDrawUnion(lbHurtParts(f), '90,180,255', 0.2, 0.95); lbDrawUnion(lbPushParts(f), '255,215,60', 0.14, 0.95); const mv = f.state === 'attack' && f.move; if (mv && mv.dbgParts && mv.dbgBoxMf === f.mf) lbDrawUnion(mv.dbgParts, '255,70,70', 0.3, 0.95); }
    return r; }; }

// a demo or a round starts with the two bodies apart by at least their collision boxes
{ const base = setupDemo; setupDemo = function () { const r = base.apply(this, arguments); const [a, b] = fighters; if (a && b && (lbOn(a) || lbOn(b))) { const m = lbPairMin(a, b, 1); if (b.x - a.x < m + 6) b.x = a.x + m + 6; } return r; }; }

// A fighter steps in to throw a blow: the box is only the limb, so while the blow is starting up and live, and the limb has not yet reached the opponent's body, he moves forward a few
// pixels a frame (up to 64 in all) until it does — the collision boxes still keep the two bodies apart. The reach of each blow is learned the first time it is thrown, from its own boxes.
const LB_REACHED = {};
// how far a blow reaches: what it did the last time (the boxes' own forward edge), or — the first time — the forward-most hand or foot of the pose it is struck in, and a hand's width
function lbReachOf(f, mv, poseName, raw) { const k = f.key + '|' + (mv.label || ''); if (LB_REACHED[k]) return LB_REACHED[k]; const P = poseName && POSES[poseName], r0 = 0.55 * (raw || 0); if (!P) return Math.max(24, r0); const J = solve(P), s = f.ch.scale || 1; return Math.max(24, r0, s * Math.max(J.h1[0], J.h2[0], J.f1[0], J.f2[0]) + 8); } // (the pose alone under-reads a blow that comes down from above: at least over half of the box it was given)
{ const base = update; update = function (f, o, inp) { const r = base.apply(this, arguments);
    if (f && o && lbOn(f) && f.state === 'attack' && f.move && f.move.hitbox && !(f.key === 'ninja' && /^(swordSlash|teleKick|vanishSlide)$/.test(f.move.id)) /* (1.7.35: Kuro's runs have their own fixed length: no extra step-in) */ && ((LB_HIT.has(f.key) && lbHitEligible(f, f.move)) || ((f.key === 'staff' || f.key === 'paladin' || f.key === 'mirai') && !f.move.proj && !f.move.grab && !f.move.super)) && !f.move.air && f.y <= 0 && !f.hitConnected && !(f.move.kSeq && ['dash', 'leap', 'backstep', 'vanish', 'bat', 'step'].includes(f.move.kSeq.go))) { /* (not a dash: a dash's reach is fixed when it starts) */ const mv = f.move, S = mv.startup || 0, A = mv.active || 1, d = f.facing > 0 ? 1 : -1, key = f.key + '|' + (mv.label || '');
      const fresh = mv.dbgBox && mv.dbgBoxMf === f.mf; if (fresh) { const reach = d > 0 ? mv.dbgBox.x1 - f.x : f.x - mv.dbgBox.x0; LB_REACHED[key] = Math.max(LB_REACHED[key] || 0, reach); }
      if (f.mf >= 2 && f.mf <= S + A && (mv.lbSteppedPx || 0) < 64) { const parts = lbHurtParts(o), reach = fresh ? (d > 0 ? mv.dbgBox.x1 - f.x : f.x - mv.dbgBox.x0) : (LB_REACHED[key] || 18); let need = 1e9;
        if (parts && fresh && mv.dbgParts) { for (const b of mv.dbgParts) for (const p of parts) { if (p.y1 < b.y0 || p.y0 > b.y1) continue; need = Math.min(need, d > 0 ? p.x0 - b.x1 : b.x0 - p.x1); } } // (the least gap, along the floor, between a box of the blow and a part of the body at the same height)
        if (need > 1e8) { let near = 1e9; if (parts) for (const p of parts) if (p.tag === 'torso') near = Math.min(near, d > 0 ? p.x0 - f.x : f.x - p.x1); if (near > 1e8) near = Math.abs(o.x - f.x) - 24; need = near - reach; }
        if (need > -3 && (o.x - f.x) * d < 150) { const step = Math.min(7, need + 3), room = lbPairMin(f, o, d), gap = (o.x - f.x) * d; if (gap - step >= room) { f.x += d * step; mv.lbSteppedPx = (mv.lbSteppedPx || 0) + step; } } } }
    return r; }; }

// ---------- movements that match their height ----------
// → → + U (Snake Rising Fang) is a low (下段) blow, but it was thrown in an uppercut pose with the fist at head height — and its limb box follows the limb. Its three hits now use a low darting
// lunge: the front hand at shin height, the body low behind it.
Object.assign(POSES, { kuLowFang: P(48, 62, 50, 30, 60, 105, 20, -50, -80) });
if (KSEQ.shadowCharge && KSEQ.shadowCharge.label === 'Snake Rising Fang') { for (const h of KSEQ.shadowCharge.hits) { h.pose = 'kuLowFang'; h.wind = 'kmSnakeW'; } }

// ---------- dashes stop at contact ----------
// A dash, a charge, a lunge or a leap ends with the bodies touching (a few pixels of overlap at most) — it never carries a fighter deep into the other or through him. Moves made to pass
// through (a cut from behind, a vanish) are left alone, and so is a jump (1.7.1: a jumper, with or without a jump attack, goes over the other's head at any height).
{ const base = update; update = function (f, o, inp) { const r = base.apply(this, arguments);
    if (f && o && lbOn(f) && f.y < 100 && o.y <= 12 && !o.hidden && (f.state === 'attack' || f.state === 'dash') && !(f.y > 8 && f.state === 'attack' && f.move && f.move.air) && !['knock', 'down', 'getup', 'roll', 'ko'].includes(o.state)) { const mv = f.state === 'attack' && f.move;
      if (mv && (/Pass|Behind|Vanish|Tele|Back-flip|Cross Cut|Cross Fang|Moon Leap/.test(mv.label || '') || (mv.kSeq && (mv.kSeq.go === 'vanish' || mv.kSeq.go === 'bat')) || mv.mlPlan)) return r;
      const d = Math.sign(o.x - f.x) || f.facing, gap = (o.x - f.x) * d, limit = lbPairMin(f, o, d) - 6;
      if (gap < limit && gap > -60) { f.x = clamp(o.x - d * limit, WALL_L, WALL_R); } }
    return r; }; }

// ---------- no homing ----------
// A charge or a lunge of the older kind steers by the opponent's position on every frame. While such a blow is going out (before it has hit) the opponent is seen where he stood when it began:
// he can step back out of it.
function dashFrozen(f, o, mv) {
  if (!o || mv.kSeq || mv.proj || mv.grab || mv.air || mv.parry || mv.super || f.y > 0 || f.hitConnected || f.mf > (mv.startup || 0) + (mv.active || 0) || !LB_FIT.has(f.key)) return o;
  if (mv.lbOppX == null) mv.lbOppX = o.x; // (where he stood when the blow began)
  const dir = Math.sign(mv.lbOppX - f.x) || f.facing, g0 = Math.abs(mv.lbOppX - f.x), reach = LB_HIT.has(f.key) ? lbReachOf(f, mv, mv.pose, mv.hitbox ? (mv.hitbox[1] || 0) * (f.ch.scale || 1) : 0) : (mv.hitbox ? (mv.hitbox[1] || 0) * (f.ch.scale || 1) : 0), near = 24 + reach - 4;
  const fx = g0 <= near ? f.x : mv.lbOppX; /* (he is already within the blow's reach: the opponent counts as right here, so no charge or lunge sets off) */ return new Proxy(o, { get: (t, k) => k === 'x' ? fx : Reflect.get(t, k), set: (t, k, v) => Reflect.set(t, k, v) });
}

{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments); const o = f && typeof other === 'function' ? other(f) : null; if (mv && o && o !== f) mv.lbOppX = o.x; return r; }; } // (the opponent as he stood when the blow began)

// ---------- less forward movement after a hit ----------
// Once a blow has connected the fighter does not carry on forward: what is left of a charge or a lunge is cut short, and the blow's follow-up hits only keep up a little.
{ const base = update; update = function (f, o, inp) { const r = base.apply(this, arguments);
    if (f && o && lbOn(f) && f.state === 'attack' && f.move && f.hitConnected && f.y <= 0 && !f.move.air && !f.move.kAir && !(f.move.kSeq && ['vanish', 'bat', 'leap'].includes(f.move.kSeq.go))) { const d = f.facing > 0 ? 1 : -1; if (f.vx * d > 1.5) f.vx *= 0.45; }
    return r; }; }

// Kuro's shadow (the power-up) stands a little in front of him: every blow's boxes reach as far as the shadow (his own hurt boxes are not touched)
{ const base = lbHit; lbHit = function (f) { const out = base.apply(this, arguments), R = typeof kuroDoubleReach === 'function' ? kuroDoubleReach(f) : 0;
    if (R && f.state === 'attack') for (const b of out) { if (f.facing >= 0) b.x1 += R; else b.x0 -= R; }
    return out; }; }
