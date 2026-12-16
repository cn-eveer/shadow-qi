'use strict';
/* Kuro's new air techniques (rows in spec-kuro-air.js, built by spec-engine.js). This file adds what the generic hit-sequence engine does not know:
   where he is while each one runs (fixed travel, at most 176 px from where he jumped), the whiff rule (no follow-up hits, a landing lag), what is drawn
   (kunai in flight, the clones) and the Rat Barrage that replaces the Wool Decoy's Ram Toss when U is pressed during the parry.
   Hits, frames and damage are the rows' numbers; nothing here changes another fighter or another move. Loaded after kuro-chain.js. */
const KAIR = { kKunaiRain: 1, kTriKick: 1, kBackKick: 1, kCloneAssault: 1, kClawDescent: 1 };
const KAIR_OVH = { kKunaiRain: [], kTriKick: [1], kBackKick: [], kCloneAssault: [2], kClawDescent: [0, 1, 2] }; // (which blows come from above: 中段)
const KAIR_CAP = 176, KAIR_WHIFF = { kKunaiRain: 0, kTriKick: 18, kBackKick: 20, kCloneAssault: 18, kClawDescent: 24 }; // (landing lag when the first hit whiffs)
{ const k = KSEQ.kuroCounterRat; if (k) { k.unblockable = true; k.eff = null; } }
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (mv && mv.kSeq && !mv.kairDone && (KAIR[id] || id === 'kuroCounterRat')) { mv.kairDone = true; kairSetup(mv, id); } return mv; }; } // (every route that starts a sequence move — the air command, a parry counter, the re-make at the start of a move — comes through kuroSeq)

function kairSetup(mv, id) {
  const own = mv.onFrame, own2 = mv.drawFX, H = mv.kHits;
  if (id === 'kBackKick') { mv.kdVx = 13; mv.kdVy = 4; }
  if (id === 'kuroCounterRat') { mv.kdVx = 0; return; }
  mv.onFrame = function (f, o, mf) { const x0 = f.x; own.apply(this, arguments); f.x = x0; /* (no chasing: the sequence engine's keep-up step toward them is undone, every move has its own fixed travel below) */ kairFrame(f, o, mf, mv, id, H); };
  mv.drawFX = function (f, o) { if (own2) own2.apply(this, arguments); kairDraw(f, o, mv, id, H); };
  if (id === 'kTriKick') mv.kRot = (f, mf) => mv.kFlipT0 != null && mf >= mv.kFlipT0 && mf < mv.kFlipT0 + 6 ? -f.facing * Math.PI * 2 * ease(clamp((mf - mv.kFlipT0) / 6, 0, 1)) : 0;
}
// the travel stays inside 176 px of where he jumped (his own side of it as well)
const kairX = (f, x) => clamp(x, Math.max(WALL_L, (f.kX0 || f.x) - KAIR_CAP), Math.min(WALL_R, (f.kX0 || f.x) + KAIR_CAP));
function kairFrame(f, o, mf, mv, id, H) {
  const dir = f.kDir || f.facing, S0 = H[0].su, gap = Math.abs(o.x - f.x), yT = Math.max(6, o.y - 30);
  if (mv.kY0 == null) { mv.kY0 = f.y; mv.kX00 = f.x; }
  const act0 = S0 - 2 + H[0].act; // (the last frame the first hit can land)
  // heights per blow: the engine marks every air blow of a 'mid' row as a blow from above (中段); only the dive, the clone from above and the claws are. The rest are 上段（胴）
  { let k = -1; for (let i = 0; i < H.length; i++) if (mf >= H[i].su - 1 && mf <= H[i].su - 2 + H[i].act) k = i;
    if (k >= 0) mv.overhead = (KAIR_OVH[id] || []).includes(k); }
  // the whiff rule: the first hit missed -> nothing more comes out, he falls and lands with lag
  if (!mv.kGate && H.length > 1 && id !== 'kKunaiRain' && mf > act0 && !f.hitConnected) { mv.kGate = true; mv.active = Math.max(1, mf - mv.startup); mv.recovery = KAIR_WHIFF[id]; }
  if (mv.kGate) { mv.hitbox = null; f.y = Math.max(0, f.y - 7); return; }
  // FIXED RANGES: every move has its own travel and its own hit areas, measured from HIS body (never from where they are): nothing homes in on the opponent.
  // He only stops where their body is (he never passes through them).
  const step = (v, minGap) => { const g = (o.x - f.x) * dir; /* (positive: they are ahead of him) */ let dx = dir * v; if (g > 0 && g - v < minGap) dx = dir * Math.max(0, g - minGap); f.x = kairX(f, f.x + dx); };
  const sink = v => { f.y = Math.max(6, f.y - v); };
  if (id === 'kKunaiRain') {
    f.x = mv.kX00; f.vx = 0; // (he hangs where he threw from; the kunai fly down a fixed lane: 260 px forward, 110 px down)
    if (f.hitCount >= 1 && f.lastResult === 'hit' && f.hitCount < H.length && (o.state === 'hitstun' || o.state === 'knock')) { // (the kunai pin them in the air until the burst bounces them; lifted to 60 px from the floor, held where they are above it)
      if (o.state === 'hitstun') { setState(o, 'knock'); o.stun = Math.max(o.stun || 0, 40); }
      o.juggle = true; o.vy = 0; o.vx = 0; if (o.y < 60) o.y += (60 - o.y) * 0.35; }
  } else if (id === 'kTriKick') {
    const S1 = H[1].su;
    if (mf < S0 - 1) { step(6, 38); if (f.y > 30) f.y = Math.max(30, f.y - 4); } // (a fixed lunge: 6 px/F, about 50 px, the rebound kick)
    else if (mv.kFlipT0 == null && f.hitConnected) { mv.kFlipT0 = mf; mv.kXHit = f.x; mv.kYHit = f.y; }
    if (mv.kFlipT0 != null) { const t0 = mv.kFlipT0, Lb = 6; // (the follow-up: back-flip 100 px back, then a fixed dive: 180 px forward, down to the height he was hit at)
      if (mf < t0 + Lb) { const p = ease(clamp((mf - t0) / Lb, 0, 1)); f.x = kairX(f, mv.kXHit - dir * 100 * p); f.y = mv.kYHit + 45 * Math.sin(Math.PI * p); mv.kXFl = f.x; mv.kYFl = f.y; }
      else if (mf < S1 - 1) { const r = Math.max(1, S1 - 1 - mf); let tx = mv.kXHit + dir * 80; if ((o.x - mv.kXHit) * dir > 0 && (o.x - tx) * dir < 34) tx = o.x - dir * 34; /* (a fixed 80 px; only their body stops it, he never passes through them) */ f.x = kairX(f, f.x + (tx - f.x) / r); f.y += (Math.max(6, mv.kYHit) - f.y) / r; } } // (the dive comes down to the height of the rebound kick, 80 px ahead, and holds there while it is active; the fall at the end of the move is the engine rule below)
  } else if (id === 'kBackKick') {
    if (mf < S0 - 1) { step(5, 70); sink(1.5); } // (a fixed lunge of 5 px/F, then the kick: reach 40-110 px from his body)
  } else if (id === 'kCloneAssault') {
    if (mf < S0 - 1) sink(1); // (he hangs; the clones' blows are at fixed spots in front of him, behind that, and above)
  } else if (id === 'kClawDescent') {
    const last = H[H.length - 1].su - 1; // (a fixed dive: 105 px forward, 90 px down by the last claw)
    if (mf < last) { step(105 / last, 34); f.y = Math.max(6, f.y - 90 / last); }
  }
  // the recovery is the fall: he reaches the floor on the move's last frame, so the declared guard minus is the real one (nothing is left to land after it)
  if (mf >= mv.startup + mv.active - 1) { const rem = Math.max(1, mv.startup + mv.active + mv.recovery - mf); if (f.y > 0) f.y = Math.max(0, f.y - f.y / rem); }
  f.x = kairX(f, f.x); // (nothing carries him more than 176 px from where he jumped: the chase between hits included)
}

// ---- what is drawn: the kunai in flight (they leave his hand 4 frames before each hit and arrive on the hit's frame), the clones
function kairKunai(x, y, ang, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = a; ctx.fillStyle = '#262b45'; ctx.strokeStyle = '#eef3ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(-7, -4); ctx.lineTo(-12, 0); ctx.lineTo(-7, 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
function kairDraw(f, o, mv, id, H) {
  const dir = f.kDir || f.facing, mf = f.mf;
  if (id === 'kKunaiRain') {
    mv.kuT = mv.kuT || [];
    // the fixed lane: from his hand (28 px ahead, 72 px up) 260 px forward and 110 px down; a kunai that lands sticks where the lane meets them (never beyond 260 px), a miss flies to the end
    const lane = d => 72 - 110 * (d / 260);
    for (let i = 0; i < H.length; i++) { const t = H[i].su - 1;
      if (mf === t - 4 || (mf > t - 4 && !mv.kuT[i])) { const d = f.hitConnected && mf >= t ? Math.min(260, Math.max(40, Math.abs(o.x - f.x))) : 260, fan = (i - 2) * 6;
        mv.kuT[i] = { x0: f.x + dir * 28, y0: GROUND - f.y - 72, x1: f.x + dir * d, y1: GROUND - f.y - lane(d) - fan }; }
      const k = mv.kuT[i]; if (!k || mf < t - 4) continue;
      if (mf <= t) { const p = (mf - (t - 4)) / 4, x = k.x0 + (k.x1 - k.x0) * p, y = k.y0 + (k.y1 - k.y0) * p; kairKunai(x, y, Math.atan2(k.y1 - k.y0, k.x1 - k.x0), 1); }
      else if (mf <= H[H.length - 1].su + 8) kairKunai(k.x1 - dir * 6, k.y1, Math.atan2(k.y1 - k.y0, k.x1 - k.x0), 0.9); // (stuck in them until the burst)
    }
    const tb = H[H.length - 1].su - 1;
    if (mv.kuT[H.length - 1] && mf >= tb && mf <= tb + 9) { const k = mv.kuT[H.length - 1], r = 12 + (mf - tb) * 6, a = 1 - (mf - tb) / 10; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#ffd9a0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(k.x1, k.y1, r, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(255,240,200,.5)'; ctx.beginPath(); ctx.arc(k.x1, k.y1, r * 0.6, 0, 7); ctx.fill(); ctx.restore(); }
  } else if (id === 'kCloneAssault') {
    const tint = '#b48cff', pn = ['km_clF', 'km_clF', 'km_clA'], wn = ['km_clW', 'km_clW', 'km_clW2'];
    for (let i = 0; i < H.length; i++) { const t = H[i].su - 1; if (mf < t - 5 || mf > t + 6) continue;
      // fixed spots around the point 100 px ahead of him: one in front of it, one behind it (facing back), one above it (diving down); never placed by where they are
      const x = i === 0 ? f.x + dir * 56 : i === 1 ? f.x + dir * 146 : f.x + dir * 100, y = i === 2 ? f.y + 104 - Math.min(1, Math.max(0, (mf - (t - 5)) / 5)) * 52 : f.y, face = i === 1 ? -dir : dir;
      const pose = mf < t ? kPose(wn[i]) : kPose(i === 2 ? 'kaK' : pn[i]); ctx.save(); drawBody(f.ch.lookKey || f.key, pose, x, GROUND - y, face, hipFor(pose), { tint, alpha: 0.65 }); ctx.restore(); }
  }
}

// ---- the Rat Barrage: U pressed during the Wool Decoy's parry turns its counter (Ram Toss) into five thrusts
{ const base = update; update = function (f, o, inp) { const mv = f && f.key === 'ninja' && f.state === 'attack' && f.move;
  if (mv && mv.id === 'kuroParry' && f.inp && f.inp.btn === 'lp' && !f.inp.ff && !f.inp.bb && !f.inp.bf && !f.inp.sup) mv.ratPress = true;
  return base.apply(this, arguments); }; }
{ const base = parryCounter; parryCounter = function (d, a, h) { if (d && d.key === 'ninja' && d.move && d.move.id === 'kuroParry' && d.move.ratPress && !h.proj) d.move.parryInto = 'kuroCounterRat'; return base.apply(this, arguments); }; }

// ---- air links: how the routes chain. A hit's last blow may be cancelled into another air technique (cx 'air'): the new ones carry it in their rows;
// Monkey Stoop Slash (kFallMoon) and Bird Wheel Kick (kMoonWheel, which keeps its super cancel) get it here, as a permission only (their numbers do not change).
// One jump: at most 3 air techniques and never the same one twice (no endless clone/kunai loops).
const KAIR_LINK = new Set(['kFallMoon', 'kMoonWheel']), KAIR_MAXCHAIN = 3;
{ const base = kuroCancel; kuroCancel = function (f, o, inp) {
    const mv = f && f.key === 'ninja' && f.state === 'attack' && f.move;
    if (!mv || f.y <= 0 || !inp || !inp.btn || !(inp.ff || inp.bb || inp.bf) || inp.sup || !(KAIR[mv.id] || KAIR_LINK.has(mv.id))) return base.apply(this, arguments);
    const sid = kuroAirTechId(f, inp); if (!sid) return base.apply(this, arguments);
    const used = f.kAirUsed || (f.kAirUsed = new Set([mv.id]));
    if (used.has(sid) || used.size >= KAIR_MAXCHAIN) return false;
    const cx0 = mv.kCx, act0 = mv.active; if (!cx0 || cx0 === 'airsuper') mv.kCx = 'air';
    mv.active = act0 + Math.max(0, (mv.recovery || 0) - 6); // (the cancel is open through the whole recovery, not only 6F after the last blow: a bounce finisher shortens `active` to the blow)
    let r; try { r = base.apply(this, arguments); } finally { mv.kCx = cx0; mv.active = act0; }
    if (r) used.add(sid);
    return r; }; }
{ const base = update; update = function (f, o, inp) { if (f && f.key === 'ninja' && f.y <= 0 && f.kAirUsed) f.kAirUsed = null; return base.apply(this, arguments); }; }

// ---- a bounce finisher used on someone already juggled spikes them on its FIRST hit and ends the move (spec-engine.js, "a bounce move on someone already in a juggle").
// For the new moves the spike belongs to the LAST hit only (rebound kick, then the dive; the clone from above): the earlier hits just hit.
{ const base = applyHit; applyHit = function (a, d, h) {
    const mv = a && a.key === 'ninja' && a.state === 'attack' && a.move;
    if (mv && KAIR[mv.id] && mv.bounce && (mv.multi || 1) > 1 && a.hitCount < mv.multi - 1) { mv.bounce = false; try { return base.apply(this, arguments); } finally { mv.bounce = true; } }
    return base.apply(this, arguments); }; }
