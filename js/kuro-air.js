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
  mv.onFrame = function (f, o, mf) { own.apply(this, arguments); kairFrame(f, o, mf, mv, id, H); };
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
  const ease0 = (to, k) => { f.y += (to - f.y) * k; };
  if (id === 'kKunaiRain') {
    if (mf < S0 - 1) ease0(Math.min(f.y, Math.max(yT, 40)), 0.3);
    f.x = mv.kX00; f.vx = 0; // (he hangs where he threw from)
    // the kunai pin them in the air: from the first hit to the burst they hang (lifted to 60 px from the floor, held where they are above it) until the burst bounces them
    if (f.hitCount >= 1 && f.lastResult === 'hit' && f.hitCount < H.length && (o.state === 'hitstun' || o.state === 'knock')) {
      if (o.state === 'hitstun') { setState(o, 'knock'); o.stun = Math.max(o.stun || 0, 40); }
      o.juggle = true; o.vy = 0; o.vx = 0; if (o.y < 60) o.y += (60 - o.y) * 0.35; } // (held where they are; from the floor they are lifted to 60 px, never pulled down)
    if (mv.hitbox) { const dy = o.y - f.y; mv.hitbox = [30, 260, dy + 10, dy + 100]; }
  } else if (id === 'kTriKick') {
    const S1 = H[1].su;
    if (mf < S0 - 1) { ease0(yT, 0.35); if (gap > 62) f.x = kairX(f, f.x + dir * Math.min(9, gap - 62)); }
    else if (mv.kFlipT0 == null && f.hitConnected) { mv.kFlipT0 = mf; mv.kXHit = f.x; mv.kYHit = f.y; }
    if (mv.kFlipT0 != null) { const t0 = mv.kFlipT0, Lb = 6;
      if (mf < t0 + Lb) { const p = ease(clamp((mf - t0) / Lb, 0, 1)); f.x = kairX(f, mv.kXHit - dir * 100 * p); f.y = mv.kYHit + 45 * Math.sin(Math.PI * p); }
      else if (mf < S1 - 1) { const r = Math.max(1, S1 - 1 - mf), tx = o.x - dir * 56; f.x = kairX(f, f.x + (tx - f.x) / r); f.y += (yT - f.y) / r; }
      else f.y += (yT - f.y) * 0.5; }
  } else if (id === 'kBackKick') {
    if (mf < S0 - 1) { ease0(yT, 0.35); if (gap > 90) f.x = kairX(f, f.x + dir * Math.min(9, gap - 90)); }
  } else if (id === 'kCloneAssault') {
    if (mf < S0 - 1) ease0(yT, 0.3);
    if (mv.hitbox) { const dy = o.y - f.y; mv.hitbox = gap <= 130 ? [18, Math.min(180, gap + 50), dy - 45, dy + 110] : null; }
  } else if (id === 'kClawDescent') {
    const last = H[H.length - 1].su - 1;
    if (mf < last) { const r = Math.max(1, last - mf); if (gap > 40) f.x = kairX(f, f.x + dir * Math.min(10, gap - 40)); f.y += (yT - f.y) / Math.max(1, r) * (mf < S0 - 1 ? 0.6 : 1); }
    else f.y += (yT - f.y) * 0.5;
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
    for (let i = 0; i < H.length; i++) { const t = H[i].su - 1;
      if (mf === t - 4 || (mf > t - 4 && !mv.kuT[i])) mv.kuT[i] = { x0: f.x + dir * 28, y0: GROUND - f.y - 72, x1: f.x + dir * Math.min(260, Math.max(40, Math.abs(o.x - f.x))), y1: GROUND - o.y - 60 - (i - 2) * 7 };
      const k = mv.kuT[i]; if (!k || mf < t - 4) continue;
      if (mf <= t) { const p = (mf - (t - 4)) / 4, x = k.x0 + (k.x1 - k.x0) * p, y = k.y0 + (k.y1 - k.y0) * p; kairKunai(x, y, Math.atan2(k.y1 - k.y0, k.x1 - k.x0), 1); }
      else if (mf <= H[H.length - 1].su + 8) kairKunai(k.x1 - dir * 6, k.y1, Math.atan2(k.y1 - k.y0, k.x1 - k.x0), 0.9); // (stuck in them until the burst)
    }
    const tb = H[H.length - 1].su - 1;
    if (mv.kuT[H.length - 1] && mf >= tb && mf <= tb + 9) { const k = mv.kuT[H.length - 1], r = 12 + (mf - tb) * 6, a = 1 - (mf - tb) / 10; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#ffd9a0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(k.x1, k.y1, r, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(255,240,200,.5)'; ctx.beginPath(); ctx.arc(k.x1, k.y1, r * 0.6, 0, 7); ctx.fill(); ctx.restore(); }
  } else if (id === 'kCloneAssault') {
    const tint = '#b48cff', pn = ['km_clF', 'km_clF', 'km_clA'], wn = ['km_clW', 'km_clW', 'km_clW2'];
    for (let i = 0; i < H.length; i++) { const t = H[i].su - 1; if (mf < t - 5 || mf > t + 6) continue;
      const x = i === 0 ? o.x - dir * 44 : i === 1 ? o.x + dir * 46 : o.x - dir * 6, y = i === 2 ? o.y + 104 - Math.max(0, (mf - (t - 5)) * 0) : o.y, face = i === 1 ? -dir : dir;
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
