'use strict';
/* ================= Lyra → → + U Crystal Shard, rebuilt (1.7.22, owner: 'very fast, long recovery, big plus on hit, homing without a power-up') =================
   (last startMove wrapper: the frame rules, jl-recovery and the 16F technique floor have run by now, so this undoes them for this one move, on purpose)
   - start-up: the shard leaves the crystal on frame LS_SPAWN (6) and flies LS_V (14) px a frame, so it lands on frame 7-9 up close, ~20 at the far end (was 16 everywhere, 7 px/F)
   - recovery LS_REC (56F after the 2 active frames); whiff total 64F (was 65: faster start, the time goes into the recovery), guard minus LS_GUARD (-26: counted from the end of the move)
   - on a hit the target stays in stun until she is free + LS_PLUS (+14): `p.stun = frames she has left + LS_PLUS`, set every frame while the shard flies (distance decides when it lands)
   - homing, always (no power-up needed): the shard steers up or down toward the opponent's body height while it flies (vy up to LS_VY per frame); the sideways range is the old fixed one (LY_SHARD_END)
   Switch off for measuring: LS_ON = false. */
let LS_ON = true;
const LS_SPAWN = 6, LS_V = 14, LS_REC = 56, LS_PLUS = 14, LS_GUARD = -26, LS_VY = 14;
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments); const m = f && f.move;
  if (LS_ON && m && f.key === 'psychic' && m.id === 'phantomFist' && !m.super && !m.lsSet) {
    m.lsSet = true; f.pre = 0; m.flPre = 0; m.startup = LS_SPAWN; m.active = 2; m.recovery = LS_REC; m.noFloor = true; m.blockAdv = LS_GUARD;
    if (m.f171t) { m.f171t = { ...m.f171t, rec: LS_REC, blk: LS_GUARD, hit: LS_PLUS }; f.lastF171t = m.f171t; }
    m.onFrame = function (f2, o, mf) { if (mf !== LS_SPAWN) return; const tip = lyraTip(f2);
      spawnPFist(f2, { x: tip[0] + f2.facing * 10, y: Math.max(60, GROUND - tip[1]), vx: f2.facing * LS_V, vy: 0, sc: 0.7, dmg: 40, push: 6, life: 110, lsShard: true }); };
  }
  return r; }; }
{ const base = update; update = function (f, o, inp) { const r = base.apply(this, arguments);
  if (LS_ON && f && f.key === 'psychic') for (const p of projs) if (p.lsShard && p.owner === f && !p.dead) {
    const m = f.move, left = (f.state === 'attack' && m && m.lsSet) ? Math.max(0, m.startup + m.active + m.recovery - f.mf) : 0;
    p.stun = left + LS_PLUS; p.bstun = Math.max(2, left + LS_GUARD); // (hit: free + 14 after she is; guard: -26 from the end of her move)
    const O = other(f); if (O && !O.ko) p.vy = clamp((O.y + 75 - p.y) * 0.5, -LS_VY, LS_VY); // (homing: toward their body height)
  }
  return r; }; }
