'use strict';
/* ================= Uru (1.7.9): his stance, the spear throw, the herd's bond, the CPU and his lines ================= */
const urNew = f => f && f.key === 'tamer';
SPEC_POWER.tamer = { t: 600 }; SPEC_POWER_POSE.tamer = 'urPower';
{ const base = targetPose; targetPose = function (f) {
    const r = base.apply(this, arguments);
    if (!urNew(f) || f.grabLock > 0 || !isSpec(f)) return r;
    switch (f.state) {
      case 'crouch': return f.backHeld ? POSES.urCGuard : r;
      case 'guard': return POSES.urGuard;
      case 'blockstun': return f.cguard ? POSES.urCGuard : POSES.urGuard;
      case 'recover': return f.backHeld ? POSES.urGuard : r;
      case 'jump': { const p = { ...POSES.urJump }, v = clamp((f.vy || 0) / 14, -1, 1); p.l1l += v * 12; p.l2l += v * 10; p.t -= v * 4; return p; }
      case 'land': return POSES.urLand;
      case 'dash': return POSES.urDashP;
      case 'bdash': return f.st < 7 ? POSES.urBDash : lerpPose(POSES.urBDash, POSES[f.ch.idle], (f.st - 7) / 5);
      case 'stand': if (Math.abs(f.vx) > 0.1 && !(typeof showOn === 'function' && showOn())) { const p = { ...POSES[f.ch.idle] }, s = Math.sin(f.walkPh), c = Math.cos(f.walkPh); // a hunter's stalk: low, the spear level, the feet placed
          p.l1u = 30 + s * 14; p.l2u = -22 - s * 14; p.l1l = p.l1u - 24 - Math.max(0, c) * 8; p.l2l = p.l2u - 14 - Math.max(0, -c) * 8; p.t += 4; return p; }
    }
    return r;
  }; }
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (mv && urNew(f)) { mv.drawFX = null; mv.kRot = null;
    if (mv.kHits && mv.kHits.length > 3) { const of = mv.onFrame; mv.onFrame = (f2, o2, mf) => { if (of) of(f2, o2, mf); const H = mv.kHits; let i = 0; while (i < H.length - 1 && mf > H[i].su + (H[i].act || 4)) i++; f2._urHi = i; f2._urHs = i ? H[i - 1].su + (H[i - 1].act || 4) : 0; }; } }   // (which blow of a super is being played: the friend that makes it follows)
  return mv; }; }
{ const base = kuroSeqPose; kuroSeqPose = function (f, mf, mv) {
    if (urNew(f) && mv && mv.kSeq && mv.kSeq.tackle && mv.kHits) { const first = mv.kHits[0].su - 1; if (mf < first - 6) return mf <= 4 ? lerpPose(f.prevPose || POSES.urTkGo, POSES.urTkGo, ease(mf / 4)) : POSES.urTkGo; }
    return base.apply(this, arguments);
  }; }

/* ---- the spear throw (← → + U): the spear flies along the ground-level line; he stands empty-handed until it lands ---- */
const UR_SHOT = { urThrow: { label: 'Spear Throw', pose: 'urThrow', wind: 'urThrowW', type: 'urspear', y: 128, vx: 12, r: 14, life: 40, hits: 1, kd: false, height: 'mid', sfx: 'shot' } };
PJ.add('urspear');
{ const base = specialMoveBase; specialMoveBase = function (id) {
  const S = UR_SHOT[id]; if (!S) return base.apply(this, arguments);
  return { id, label: S.label, height: S.height, startup: 14, active: 2, recovery: 10, fixedFrames: true, wind: S.wind, pose: S.pose, hitbox: null, aura: false,
    onFrame(f, o, mf) { f.vx *= 0.6; if (mf !== f.move.startup) return; const e = KT[id] || {}; sfx(S.sfx);
      spawnPJ(f, S.type, { x: f.x + f.facing * 64 * f.ch.scale, y: S.y, vx: f.facing * S.vx, life: S.life, r: S.r, hits: 1, interval: 3,
        h: { dmg: Math.round(e.dmg || 40), stun: 18, bstun: 8, push: 2, gdrain: 8, kd: false, height: S.height, label: e.label || S.label } });
      for (let i = 0; i < 5; i++) parts.push({ type: 'spark', x: f.x + f.facing * 60, y: GROUND - S.y + rnd(-8, 8), vx: f.facing * rnd(1, 4), vy: rnd(-2, 1), life: 10, max: 10, col: '200,230,255' }); } };
}; }
{ const base = pjDraw; pjDraw = function (p) {
  if (p.type !== 'urspear') return base.apply(this, arguments);
  const x = p.x, y = GROUND - p.y, d = Math.sign(p.vx) || 1; ctx.save(); ctx.translate(x, y); ctx.scale(d, 1);
  ctx.strokeStyle = 'rgba(190,225,250,.35)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-20, 0); ctx.stroke();
  seg([-46, 0], [30, 0], 4.6, '#6a4a2a'); dot([-47, 0], 3, '#efe6cf'); seg([-40, 0], [-30, 5], 2.4, '#efe6cf'); seg([-40, 0], [-28, -4], 2.4, '#d9a050');
  ctx.fillStyle = '#8d8a82'; ctx.beginPath(); ctx.moveTo(30, -5.4); ctx.lineTo(40, -7.6); ctx.lineTo(62, 0); ctx.lineTo(40, 7.6); ctx.lineTo(30, 5.4); ctx.closePath(); ctx.fill();
  ctx.restore(); }; }

/* ---- the herd's bond (P + K): while it lasts, his blows hit harder; the friends show beside him after each ---- */
{ const base = CHARS.tamer.dmgFn; CHARS.tamer.dmgFn = function (a, d, h, dmg) { if (base) dmg = base.apply(this, arguments); return a && a.kAwake > 0 ? Math.round(dmg * 1.15) : dmg; }; }

/* ---- the CPU (called from CPU.decide in input-cpu.js): the spear from afar, the friends in close, a parry against a start-up ---- */
for (const d of DEMOS.tamer || []) { if (d.cpu) continue; const k = d.steps[0].key;   // (his sample combos are the CPU's routes: the close starters, and the spear throw from afar into Glacier Hunt)
  d.cpu = { ...(/^(↓ \+ )?[UIJK]$/.test(k) ? { min: 0, max: 150 } : { min: 120, max: 300 }), meter: !!d.aMeter || /Punch \+ Kick/.test(d.steps.map(s => s.key).join(' ')) }; }
function urCpu(f, o, dist, r) {
  const idle = !['attack', 'hitstun', 'knock', 'blockstun', 'down', 'getup'].includes(o.state), proj = projs.some(q => q.owner === o && !q.dead), threat = o.state === 'attack' && o.move && o.y <= 0;
  if (threat && dist < 150 && o.move.startup >= 10 && o.mf <= Math.max(2, o.move.startup - 6) && r < 0.28) return { btn: 'lp', bb: true };      // a blow is starting: the spear counter
  if (o.y > 40 && o.state !== 'knock' && dist < 150 && r < 0.4) return { btn: 'hp', down: true };                                                   // they are coming down: the rising thrust
  if (proj && dist < 340 && r < 0.3) return { btn: 'hp', bb: true };                                                                                 // a shot: Don steps in front
  if (dist > 300 && idle && !proj && r < 0.22) return { btn: 'lp', bf: true };                                                                       // far: throw the spear
  if (idle && dist > 160 && dist < 340 && r < 0.3) return { btn: 'hp', ff: true };                                                                  // Sora strikes from above
  if (idle && dist > 80 && dist < 240 && r < 0.3) return { btn: 'hk', ff: true };                                                                   // Garu pounces
  if (idle && dist > 120 && dist < 300 && r < 0.3) return { btn: 'lp', ff: true };                                                                   // a charging thrust
  if (idle && dist < 150 && r < 0.14) return { btn: 'hp', bb: true };                                                                              // Don sweeps his tusks across the front
  if (threat && dist < 140 && r < 0.1) return { btn: 'lk', bb: true };                                                                               // a blow in close: Don stomps
  if (idle && dist < 150 && r < 0.07) return { btn: 'lp', sup: true, down: true };                                                                   // the mammoth tackle
  if (idle && dist < 205 && r < 0.62) { const q = (r * 977) % 1, k = q < 0.28 ? { btn: 'lp' } : q < 0.5 ? { btn: 'hp' } : q < 0.68 ? { btn: 'hk' } : q < 0.82 ? { btn: 'lk' } : q < 0.92 ? { btn: 'lp', down: true } : { btn: 'hk', down: true }; return k; }   // up close: keep the pressure on with the spear and the friends
  return null;
}
{ const o = SHOW; SHOW.tamer = { intro: [['urCallW', 50], ['urCall', 95], ['urIdle', 135]], introLine: ['Sora, Garu, Don... let’s go hunting.', 'ソラ、ガル、ドン…狩りに行こう。'], win: [['urSaber', 45], ['urWin', 999]], winLine: ['The herd always comes home.', '群れは、必ず帰ってくる。'] }; }
WIN.tamer = {
  a: { seq: [['urSaber', 30], ['urWin', 999]], line: ['Not one of us was scratched!', '誰ひとり傷ついてないよ！'] },
  b: { seq: [['urCall', 45], ['urIdle', 999]], line: ['Good hunt, everyone.', 'いい狩りだったね、みんな。'] },
  c: { seq: [['vSlump', 60], ['urIdle', 999]], line: ['...We made it. Barely.', '…なんとか、勝てた。'] },
  final: { seq: [['urCall', 35], ['urPower', 85], ['urWin', 999]], line: ['The ice remembers the hunters!', '氷は、狩人を忘れない！'] },
};

/* ---- the mammoth is his body: Don's body and head are hurt boxes and collision boxes (nobody walks into the head), and the rider's own parts sit where he is drawn (carried 45 px up on Don's back) ---- */
const UR_RIDE_PX = 54, UR_MOUNT = [[-80, 30, 104], [24, 90, 112]]; /* (1.7.14 owner: 'too big' — trimmed to the mammoth's drawn body, was [-85,32,118] and [22,98,128]) */ // (the mammoth's body and head/trunk: x range from his hip, height — in the fighter's own units)
const urMounted = f => f && f.key === 'tamer' && f.y <= 6 && (typeof UR_FOOT === 'undefined' || !UR_FOOT || urRideOf(f) > 0.5) && !['hit', 'hitstun', 'stun', 'stunned', 'slashed', 'gbreak', 'recover', 'knock', 'down', 'getup', 'roll', 'broll', 'ko'].includes(f.state);
{ const base = lbBody; lbBody = function (f) {
  const out = base.apply(this, arguments); if (!urMounted(f)) return out;
  const s = f.ch.scale || 1, dir = f.facing * (typeof tailSxOf === 'function' && tailSxOf(f) < 0 ? -1 : 1), cx = f.x + (f.animDX || 0);
  const hg = typeof urHangOf === 'function' ? urHangOf(f) * UR_HANG_PX : 0; for (const b of out) { b.y0 += (UR_RIDE_PX + hg) * s; b.y1 += (UR_RIDE_PX + hg) * s; }   // (hanging from Sora while Don attacks: his body boxes go up with him, the mammoth stays)
                                    // (he is seated up on the back)
  for (const [x0, x1, h] of UR_MOUNT) { const ex = x0 > 0 ? 34 * (typeof UR_LUNGE === 'number' ? UR_LUNGE : 0) : 0; const a = cx + dir * s * x0, b = cx + dir * s * (x1 + ex); out.push({ x0: Math.min(a, b), x1: Math.max(a, b), y0: f.y, y1: f.y + s * h, tag: 'mount' }); }
  return out;
}; }
{ const base = hurtbox; hurtbox = function (d) { const hb = base.apply(this, arguments); if (!hb || !urMounted(d)) return hb;
  const s = d.ch.scale || 1, dir = d.facing * (typeof tailSxOf === 'function' && tailSxOf(d) < 0 ? -1 : 1), cx = d.x + (d.animDX || 0), xs = UR_MOUNT.flatMap(m => [cx + dir * s * m[0], cx + dir * s * (m[1] + (m[0] > 0 ? 34 : 0))]);
  return { ...hb, x0: Math.min(hb.x0, ...xs), x1: Math.max(hb.x1, ...xs), y0: Math.min(hb.y0, d.y), y1: Math.max(hb.y1, d.y + (UR_RIDE_PX + 92 + (typeof urHangOf === 'function' ? urHangOf(d) * UR_HANG_PX : 0)) * s) }; }; }

/* ---- balance: the mammoth makes him a big target (hurt boxes cover Don's whole body), so he starts each round with extra green health on top of the normal bar: it is taken first, and once it is gone he is the same as everyone ---- */
const UR_GREEN = 0; // (1.7.16, owner: no extra health for Uru any more; was 200)
{ const base = resetFighter; resetFighter = function (f) { const r = base.apply(this, arguments); f.greenHp = f.key === 'tamer' ? UR_GREEN : 0; f.greenFlash = 0; return r; }; }

/* ---- Don stays where he was when Uru leaves him in the air: Sora carries Uru; after the landing Uru returns to the spot ---- */
{ const base = step; step = function () { const r = base.apply(this, arguments);
  try { for (const f of (typeof fighters !== 'undefined' ? fighters : [])) { if (!f || f.key !== 'tamer') continue;
    if (f.state === 'attack' && f.move && !f.move.super && typeof urBoxOf === 'function') { const mv = f.move, su = Math.max(1, mv.startup || 10);   // each blow's box follows who strikes (the spear's leaf, Don's tusks, Sora, Garu): see urBoxOf in tamer-draw.js
      const tigerBox = (mode, i) => { const tg = urTiger(f, mode, (f.mf + 1) / su, f.mf + 1 - su), b = tg.box; return i && mode === 'pounce' ? [b[0], b[1], 0, 100] : b; }; // (the second pounce hit reaches up only as far as a juggled target: was a 190 px column)
      const modeOf = lb => { const m0 = urTigerMode(mv); if (m0) return m0; return /Pounce/.test(lb) ? 'pounce' : /Rake/.test(lb) ? 'rake' : /Bite/.test(lb) || mv.crouch ? 'bite' : 'swipe'; };
      if (mv.kHits) mv.kHits.forEach((h, i) => { const lb = h.l || mv.label || '', b = urWho(lb, mv) === 'tiger' ? tigerBox(modeOf(lb), i) : urBoxOf(f, lb, i); if (b) h.a = b; });
      else if (mv.hitbox) { const lb = mv.label || '', b = urWho(lb, mv) === 'tiger' ? tigerBox(modeOf(lb), 0) : urBoxOf(f, lb, 0); if (b) mv.hitbox = [b[0] - 14, b[1] - 14, b[2], b[3]]; } }
    const hurt = ['knock', 'down', 'getup', 'ko', 'hit', 'hitstun', 'stun', 'stunned', 'slashed', 'gbreak', 'recover', 'roll', 'broll'].includes(f.state);
    if (typeof UR_FOOT !== 'undefined' && UR_FOOT) { f._urAnchor = f.x; f._urAir = false; f._urRet = 0; continue; }   // (1.7.19: on foot, nothing to walk back to)
    if (f._urAnchor === undefined) { f._urAnchor = f.x; f._urAir = false; f._urRet = 0; }
    else if (hurt || (f.y > 6 && f._urAir)) { f._urAir = true; f._urRet = 0; }   // (Don stays where he stood when Uru is hit, juggled or rolling: he is alone and climbs back on afterwards. A plain jump is different, 1.7.14: Sora carries him and Don and Garu advance with him, the full distance, so Don stays under him)
    else if (f._urAir) { f._urAir = false; if (Math.abs(f.x - f._urAnchor) > 700) f._urAnchor = f.x; else f._urRet = 60; }   // landed: walk back to Don
    else if (f._urRet > 0 && ['land', 'stand', 'idle', 'walk', 'crouch'].includes(f.state) && !f.move) { const dx = f._urAnchor - f.x; f.x += Math.sign(dx) * Math.min(Math.abs(dx), 18); f._urRet--; if (Math.abs(dx) <= 18) f._urRet = 0; }
    else if (f._urRet > 0 && (f.state === 'attack' || f.state === 'land' || f.state === 'stand')) f._urRet--;   // still recovering: wait
    else { f._urRet = 0; f._urAnchor = f.x; } } } catch (e) {}
  return r; }; }
