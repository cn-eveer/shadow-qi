'use strict';
/* ================= Miles (1.7.12): his stance, the runs, the streak, the CPU and his lines =================
   A run is PLANNED when the move starts (nothing homes, nothing curves): where he stands on every frame, how much of him shows, and where he faces.
     pass  — a straight run at them, timed so the blow touches them on its first frame, on through them and a little way beyond: he stops behind them
     wall  — a run away (to the wall, or at most 240 px), a kick off it, and the same pass back through them; ← ← moves
     flick — the same run with no blow, invincible: he is simply on the other side
     sky   — a run up into the air; he ends in a jump he can attack from
   Everything the data file lists (start-up, recovery, advantage, damage) is the engine's own; the plan only moves him and lets the start-up grow with the distance (like Kuro's far dashes). */
const mlNew = f => f && f.key === 'miles';
SPEC_POWER.miles = { t: 600 }; SPEC_POWER_POSE.miles = 'mlPower';
const ML = {
  mlFlicker: { k: 'flick', nohit: true }, mlCutting: { k: 'pass' }, mlLowPass: { k: 'pass' }, mlStraight: { k: 'pass' },
  mlWallDash: { k: 'wall', nohit: true }, mlCharge: { k: 'pass', charge: true }, mlVert: { k: 'vert' }, mlSkyRun: { k: 'sky', nohit: true },
  mlAirFlick: { k: 'flick', nohit: true, air: true }, mlAirSlash: { k: 'pass', air: true }, mlAirSide: { k: 'pass', air: true }, mlAirLineK: { k: 'pass', air: true, down: true },
  mlAirKickoff: { k: 'wall', nohit: true, air: true }, mlAirRebSlash: { k: 'wall', air: true }, mlAirFlip: { k: 'wall', air: true, flip: true }, mlAirBackK: { k: 'wall', air: true },
};
const ML_MS = 2, ML_V = 46, ML_CHAIN_MP = 10, ML_VERT_GAP = 44, ML_VERT_X = 110, ML_AIR_LOW = 90, ML_AIR_DIP = 160;

/* ---- stance: runner's walk, guard, jump ---- */
{ const base = targetPose; targetPose = function (f) {
    const r = base.apply(this, arguments);
    if (!mlNew(f) || f.grabLock > 0 || !isSpec(f)) return r;
    switch (f.state) {
      case 'crouch': return f.backHeld ? POSES.mlCGuard : r;
      case 'guard': return POSES.mlGuard;
      case 'blockstun': return f.cguard ? POSES.mlCGuard : POSES.mlGuard;
      case 'recover': return f.backHeld ? POSES.mlGuard : r;
      case 'jump': { const p = { ...POSES.mlJump }, v = clamp((f.vy || 0) / 14, -1, 1); p.l1l += v * 12; p.l2l += v * 10; p.t -= v * 4; return p; }
      case 'land': return POSES.mlLand;
      case 'hitstun': case 'stunned': return POSES.mlHit;
      case 'dash': return POSES.mlRun;
      case 'stand': if (Math.abs(f.vx) > 0.1 && !(typeof showOn === 'function' && showOn())) { const p = { ...POSES[f.ch.idle] }, s = Math.sin(f.walkPh), c = Math.cos(f.walkPh); // a jog: long strides, leaning in
          p.l1u = 34 + s * 24; p.l2u = -30 - s * 24; p.l1l = p.l1u - 40 - Math.max(0, c) * 10; p.l2l = p.l2u - 26 - Math.max(0, -c) * 10; p.t += 8; p.a1u = 40 - s * 40; p.a2u = 40 + s * 40; return p; }
          else if (f.state === 'stand' && !f.move) { const b = Math.sin(game.frame * 0.22), p = { ...POSES.mlIdle }; p.t += b * 2.5; p.l1u += b * 5; p.l1l -= b * 4; p.l2l += b * 7; p.a1u += b * 4; p.a2u -= b * 4; return p; } // (a sprinter's bounce on the toes)
    }
    return r;
  }; }

/* ---- the plan ---- */
function mlPlan(f, o, id, S0, hits) {
  const c = ML[id], dir = Math.sign(o.x - f.x) || f.facing, x0 = f.x, y0 = f.y, V = f.kAwake > 0 ? 1.12 : 1, vmax = ML_V * V, B = c.nohit ? 110 : 130, N = 90;
  const X = new Array(N).fill(x0), Y = new Array(N).fill(y0), A = new Array(N).fill(1), PH = new Array(N).fill('pre'), cx = x => clamp(x, WALL_L, WALL_R);
  let su = S0, back = 0, touchW = false, bx = x0, wall = dir > 0 ? WALL_L : WALL_R, kickF = -1, re = 0, rs = ML_MS;
  const fill = (fn, a, b) => { for (let i = Math.max(0, a); i <= Math.min(N - 1, b); i++) fn(i); };
  if (c.k === 'sky') {
    const n = 6; su = Math.max(S0, ML_MS + n); rs = ML_MS; re = rs + n - 1;
    for (let i = 0; i < N; i++) { const q = i < rs ? 0 : Math.min(1, (i - rs + 1) / n), e = 1 - (1 - q) * (1 - q); X[i] = cx(x0 - dir * 70 * e); Y[i] = y0 + 190 * e; A[i] = i >= rs && i < re ? 0.18 : 1; PH[i] = i < rs ? 'pre' : i <= re ? 'run' : 'brake'; }
    return { c, id, dir, X, Y, A, PH, n: N, su, rs, re, x0, y0, end: X[N - 1] };
  }
  if (c.k === 'vert') { // straight up (a rising kick that is a launcher and anti-air), a pause at the top, then straight down on the heel, in the same place
    const H = KSEQ[id].hits, s1 = H[0].su, s2 = H[1].su, D0 = s2 - 7, TOP = 240;
    for (let i = 0; i < N; i++) { let y = 0, ph = 'pre';
      if (i >= D0) { y = TOP * (1 - clamp((i - D0) / 7, 0, 1)); ph = i < s2 ? 'drop' : 'land'; }
      else if (i >= 10) { y = TOP * clamp((i - 10) / 10, 0, 1); ph = i <= s1 + 6 ? 'rise' : 'top'; }
      else if (i >= 7) ph = 'crouch';
      Y[i] = y; PH[i] = ph; A[i] = (i >= 10 && i < s2) ? 0.3 : 1; }
    return { c, id, dir, X, Y, A, PH, n: N, su: S0, rs: 10, re: s2, x0, y0, end: x0, D0, s2 };
  }
  // the way in: a run away first (wall), then a run of a FIXED length (it does not look at where they stand; from too far away it falls short)
  const Dm = ML_D[id] || { run: 300 };
  let fx0 = x0, rsB = -1, tB = 0;
  if (c.k === 'wall') { const dW = Math.abs(x0 - wall); back = Math.min(Dm.out, dW); touchW = dW <= Dm.out; bx = cx(x0 - dir * back); fx0 = bx; tB = Math.max(2, Math.ceil(back / 44)); }
  const lead = c.k === 'wall' ? ML_MS + tB + 2 : ML_MS;
  let total, v;
  if (c.k === 'flick') { const g0 = Math.max(0, (o.x - x0) * dir); total = g0 <= Dm.max ? g0 + Dm.behind : Dm.max; su = Math.max(S0, lead + 1); rs = lead; v = clamp(total / Math.max(1, su - lead - 1), 30 * V, 80); }
  else { total = Dm.run; su = Math.max(S0, lead + 1); rs = su; v = vmax; } // (the run covers the first frames the blow is out)
  const NR = Math.max(1, Math.ceil(total / v)); re = rs + NR - 1;
  if (c.k === 'wall') { rsB = Math.max(ML_MS, rs - 2 - tB); kickF = rsB + tB; }
  const endX = cx(fx0 + dir * total);
  for (let i = 0; i < N; i++) {
    if (c.k === 'wall' && i >= rsB && i < rsB + tB) { X[i] = cx(x0 - dir * Math.min(back, 44 * (i - rsB + 1))); A[i] = 0.12; PH[i] = 'back'; }
    else if (c.k === 'wall' && i >= rsB + tB && i < rs) { X[i] = bx; A[i] = 1; PH[i] = 'kick'; }
    else if (i < rs) { X[i] = c.k === 'wall' && i >= rsB ? bx : x0; PH[i] = 'pre'; A[i] = 1; }
    else if (i <= re) { X[i] = cx(fx0 + dir * Math.min(total, v * (i - rs + 1))); A[i] = i === rs ? 0.35 : i >= re - 1 ? 0.55 : 0.07; PH[i] = 'run'; if (i === re) A[i] = 1; }
    else { X[i] = endX; A[i] = 1; PH[i] = 'brake'; }
  }
  if (c.air) { const dip = !c.nohit && o.y <= 12 && !['knock', 'down', 'getup', 'ko'].includes(o.state) ? clamp(y0 - ML_AIR_LOW, 0, ML_AIR_DIP) : 0, yS = y0 - dip, yEnd = Math.max(0, yS - (Dm.drop || 0)); // (level, or a fixed drop: it does not follow their height)
    // (1.8.5, owner: pressed at the top of the jump he passed over someone standing: against an opponent on the floor he dips to ML_AIR_LOW during the start-up, then runs level as before)
    for (let i = 0; i < N; i++) { const q = clamp((i - (rs - 1)) / Math.max(1, re - (rs - 1)), 0, 1); Y[i] = i < rs ? y0 - dip * ease(clamp((i - 1) / Math.max(1, rs - 2), 0, 1)) : yS + (yEnd - yS) * q; } }
  else for (let i = 0; i < N; i++) Y[i] = 0;
  return { c, id, dir, X, Y, A, PH, n: N, su, rs, re, x0, y0, end: endX, bx, back, touchW, kickF, wall };
}

const ML_DIVE_GAP = -14, ML_DIVE_FIX = 0;
const ML_AIR_ADJ = { mlAirSlash: 16, mlAirSide: 16, mlAirLineK: 0, mlAirRebSlash: 16, mlAirFlip: 16, mlAirBackK: 16 };
/* ---- starting a planned move: the start-up is as long as the way takes ---- */
{ const base = kuroSeq; kuroSeq = function (id, f) {
    const d = KSEQ[id], c = ML[id];
    if (!(mlNew(f) && d && c && isSpec(f))) return base.apply(this, arguments);
    const o = other(f), S0 = d.hits[0].su, pl = mlPlan(f, o, id, S0), delta = pl.su - S0, saved = d.hits;
    if (delta > 0) d.hits = saved.map(h => ({ ...h, su: h.su + delta }));
    let mv; try { mv = base.apply(this, arguments); } finally { d.hits = saved; }
    mv.kSeq = Object.assign({}, d, { go: c.air ? 'air' : 'none', hits: d.hits }); mv.mlPlan = pl; mv.noPush = true; mv.selfMove = true; mv.manualY = true; mv.airFollow = true; mv.drawFX = null; mv.kRot = null;
    if (c.charge) mv.mlArmor = true;
    if (!c.air && !c.nohit && mv.blockAdv != null) mv.blockAdv = mv.advBlock = mv.blockAdv + 5; // (measured: a guarded run costs the attacker 5 frames more than the table value, so the table's number is what is really felt)
    if (c.air && !c.nohit && mv.blockAdv != null && ML_AIR_ADJ[id]) mv.blockAdv = mv.advBlock = mv.blockAdv + ML_AIR_ADJ[id]; // (the same for the air passes: the landing after the run is counted in the guarded gap; measured, so the table's number is what is felt)
    if (c.nohit) { mv.mlMove = true; mv.dmg = 0; mv.lastDmg = 0; mv.unblockable = false; }
    if (c.flip) mv.kRot = (f2, mf) => { const a = pl.rs - 2; return mf < a ? f2.facing * Math.PI * 2 * ease(clamp((mf - 3) / Math.max(1, a - 3), 0, 1)) * -1 : 0; };
    f.mlTrail = []; f.mlGhost = { x: f.x, y: f.y, face: f.facing, pose: f.pose ? { ...f.pose } : null, t: game.frame, on: false };
    return mv; }; }

{ const base = kuroSeqFrame; kuroSeqFrame = function (f, o, mf, mv) {
    const pl = mlNew(f) && mv && mv.mlPlan;
    if (!pl) { if (mlNew(f) && mv && mv.kSeq && mv.kSeq.sup && mv.kHits && mv.kHits.length >= 4) { base.apply(this, arguments); mlZig(f, o, mf, mv); return; } return base.apply(this, arguments); }
    base.apply(this, arguments);
    const i = Math.min(mf, pl.n - 1), px = f.x;
    if (pl.D0 != null && mf >= pl.D0) { // Vertical Liner: once the rising kick has touched them, the heel comes down ON them (guarding or staggering, on the floor), at most ML_VERT_X px forward; on a miss he drops where he stood (1.8.5: he landed in front of them and the heel missed everyone standing)
      if (pl.vx == null) pl.vx = f.hitCount > 0 && o.y <= 12 ? clamp((o.x - pl.x0) * pl.dir - ML_VERT_GAP, 0, ML_VERT_X) : 0;
      for (let j = i; j < pl.n; j++) pl.X[j] = clamp(pl.x0 + pl.dir * pl.vx * clamp((j - pl.D0) / 7, 0, 1), WALL_L, WALL_R); }
    f.x = clamp(pl.X[i], WALL_L, WALL_R); f.y = pl.Y[i]; f.vx = 0; f.mlV = f.x - px; f.mlAlpha = pl.A[i];
    if (pl.c.nohit) mv.hitbox = null;
    if (pl.c.nohit && !mv.mlPaid && mf >= 1) { mv.mlPaid = true; if (f.mlMoveAt != null && game.frame - f.mlMoveAt < 50 && f.meter != null) { f.meter = Math.max(0, f.meter - ML_CHAIN_MP); popText(f.x, GROUND - f.y - 150, '-' + ML_CHAIN_MP + ' MP', '125,235,255'); } f.mlMoveAt = game.frame; } // (a movement move on its own is free; a second one within 50 frames of the last costs a little MP)
    if (mf === pl.rs && pl.c.k !== 'sky') { sfx('vanish'); if (f.mlGhost) f.mlGhost.on = true; }
    if (pl.c.k === 'wall' && mf === pl.kickF) { const wx = pl.touchW ? pl.wall : pl.bx - pl.dir * 26; sfx('hit'); mlSpark(wx, f.y + 70, pl.dir); }
    if (pl.A[i] < 0.3 && f.mlTrail) f.mlTrail.push([f.x, f.y + 66, game.frame]);
    if (mf === pl.re) { puff(f.x, f.y + 12); mlSkid(f, pl.dir); }
    if (mf > mv.startup + mv.active + 1 && !(f.mlTurned)) { f.mlTurned = true; const sd = Math.sign(o.x - f.x) || f.facing; f.facing = sd; f.kDir = sd; } // (once the blow is over he faces them: round only if he really ended up on the other side — it can not hit twice)
    if (pl.c.k === 'vert') { if (pl.PH[i] === 'rise' || pl.PH[i] === 'top' || pl.PH[i] === 'drop') f.mlTrail && f.mlTrail.push([f.x, f.y + 66, game.frame]); if (mf === pl.s2) { puff(f.x, 12); sfx('hit'); } }
    if (pl.c.k === 'sky' && mf >= pl.re) { f.vy = 0; }
  }; }
{ const base = kuroSeqPose; kuroSeqPose = function (f, mf, mv) {
    const pl = mlNew(f) && mv && mv.mlPlan; if (!pl) return base.apply(this, arguments);
    const ph = pl.PH[Math.min(mf, pl.n - 1)], hp = mv.kHits && mv.kHits[0] && mv.kHits[0].pose;
    if (pl.c.k === 'sky') return ph === 'pre' ? POSES.mlSkyW : ph === 'run' ? POSES.mlSky : POSES.mlSky;
    if (pl.c.k === 'vert') return ph === 'pre' || ph === 'crouch' ? POSES.mlCharge : ph === 'rise' ? POSES.mlRise : ph === 'top' ? POSES.mlRise : ph === 'drop' ? POSES.mlDrop : POSES.mlLand;
    if (ph === 'pre' && pl.c.charge) return POSES.mlCharge;
    if (ph === 'pre') return POSES[pl.c.k === 'wall' ? 'mlBack' : (pl.c.air ? 'mlAirFlickW' : 'mlSet')];
    if (ph === 'back') return POSES.mlBack;
    if (ph === 'kick') return POSES.mlWallKick;
    if (ph === 'run') return POSES[(pl.c.nohit ? (pl.c.air ? 'mlAirRun' : 'mlRun') : (hp || 'mlChop'))] || POSES.mlRun;
    return POSES[pl.c.air ? 'mlAirDive' : 'mlBrake'];
  }; }
{ const base = update; // (a move that has ended must not leave him faded or turned)
  update = function (f, o, inp) {
    /* (Air Dive: guarded gap set in the applyHit wrapper below) */
    if (f && f.key === 'miles' && f.state === 'attack' && f.move && f.move.label === 'Back Heel Strike' && o) { // Back Heel Strike: a streak of a step to just behind them inside the start-up (fixed: at most 260 px), then the spinning heel
      const mv = f.move; if (!mv.mlBs) { const dir = Math.sign(o.x - f.x) || f.facing; mv.mlBs = { dir, left: clamp(Math.abs(o.x - f.x) - 62, 0, 260) }; mv.mlBs.per = Math.ceil(mv.mlBs.left / 2); f.facing = f.kDir = dir; }
      if (mv.mlBs.left > 0) { const st = Math.min(mv.mlBs.left, mv.mlBs.per); mv.mlBs.left -= st; f.x = clamp(f.x + mv.mlBs.dir * st, WALL_L, WALL_R); mlSkid(f, mv.mlBs.dir); } }
    if (f && f.key === 'miles' && isSpec(f)) { // Air J, J: a second J straight after the air J is a quick side hop (twice per jump at most; no hit, no meter)
      if (f.y <= 0) f.mlHops = 0;
      else if (inp && inp.btn === 'lk' && !inp.sup && !inp.ff && !inp.bb && !inp.bf && f.state === 'attack' && f.move && f.move.label === 'Air Flick' && f.mf >= 1 && f.mf <= 14 && !f.hitConnected && (f.mlHops || 0) < 2) {
        f.mlHops = (f.mlHops || 0) + 1; const dir = Math.sign(inp.h || 0) || -(Math.sign(o.x - f.x) || f.facing);
        f.state = 'jump'; f.move = null; f.mf = 0; f.vx = dir * 7; f.vy = Math.max(f.vy || 0, 3); f.mlHopT = 10; f.mlHopDir = dir; arguments[2] = inp = { ...inp, btn: null };
        for (let i = 0; i < 8; i++) parts.push({ type: 'spark', x: f.x - dir * rnd(0, 20), y: GROUND - f.y - rnd(0, 60), vx: -dir * rnd(1, 4), vy: rnd(-2, 1), life: 12, max: 12, col: '190,236,255' }); }
    }
    const r = base.apply(this, arguments);
    if (f && f.key === 'miles' && !(f.state === 'attack' && f.move && (f.move.mlPlan || f.move.mlZig))) { f.mlAlpha = null; f.mlTurned = false; f.mlV = 0; }
    if (f && f.key === 'miles') { const mvA = f.state === 'attack' && f.move; // after any move he faces them again, unless he really ended up on the other side
      if (mvA) f.mlWas = 12; else if (f.mlWas > 0) { f.mlWas--; if (o && f.state !== 'knock' && f.state !== 'hitstun' && f.state !== 'stunned' && f.state !== 'guard' && f.state !== 'blockstun' && !f.hidden && !f.move) { const sd = Math.sign(o.x - f.x) || f.facing; f.facing = sd; f.kDir = sd; } } }
    return r; }; }
function mlSpark(x, y, dir) { for (let i = 0; i < 14; i++) parts.push({ type: 'spark', x, y: GROUND - y + rnd(-26, 26), vx: -dir * rnd(1, 6), vy: rnd(-3, 2), life: 14, max: 14, col: i % 3 ? '190,236,255' : '255,255,255' }); }
function mlSkid(f, dir) { for (let i = 0; i < 10; i++) parts.push({ type: 'spark', x: f.x - dir * rnd(0, 30), y: GROUND - f.y - rnd(0, 8), vx: dir * rnd(-1, 4), vy: rnd(-2, 0), life: 12, max: 12, col: '230,240,250' }); }

/* ---- the supers (1.7.12): a zigzag from wall to wall — he crosses them on every blow, runs on to the wall, ricochets and crosses them again; the body is nearly invisible, only the streak shows ---- */
function mlZig(f, o, mf, mv) {
  const H = mv.kHits, n = H.length; mv.mlZig = true; mv.noPush = true;
  if (mv.zz === undefined) mv.zz = Math.abs(o.x - f.x) <= 300 && o.state !== 'ko' ? { d0: Math.sign(o.x - f.x) || f.facing, x0: f.x, hy: Math.min(140, Math.max(70, f.y)), cx: [] } : null; // (the zigzag only starts when they are within 300 px)
  const z = mv.zz; if (!z) return;
  const air = mv.kSeq.go === 'air', T = k => H[k].su - 1, tEnd = T(n - 1) + 1;
  let k = 0; while (k < n && mf > T(k)) k++;
  let x, dr, a = 0.12;
  if (k >= n) { const dl = z.d0 * ((n - 1) % 2 ? -1 : 1), q = clamp((mf - tEnd) / 8, 0, 1); x = clamp(o.x + dl * (20 + 110 * q), WALL_L, WALL_R); if (mv.sr && !mv.sr.got && dl === mv.sr.dir && srFarOff(mv.sr, other(f).x)) x = o.x; dr = dl; a = 0.5 * (1 - q) + 0.12; }
  else if (k === 0) { const q = clamp(mf / Math.max(1, T(0)), 0, 1); x = z.x0 + (o.x - z.x0) * q; dr = z.d0; if (mf === T(0)) a = 0.8; }
  else { const dk = z.d0 * ((k - 1) % 2 ? -1 : 1), Tp = T(k - 1), cxp = z.cx[k - 1] != null ? z.cx[k - 1] : o.x; let W = dk > 0 ? WALL_R : WALL_L; if (Math.abs(W - cxp) < 140) W = clamp(cxp + dk * 140, WALL_L, WALL_R);
    { const S = mv.sr, q = other(f); if (S && !S.got && dk === S.dir && srFarOff(S, q.x)) W = S.x0 + S.dir * Math.max(60, (q.x - S.x0) * S.dir - 150); } // (out of his reach: he turns back short of them, 1.8.6)
    const u = (mf - Tp) / Math.max(1, T(k) - Tp); if (u < 0.5) { x = cxp + (W - cxp) * (u * 2); dr = dk; } else { x = W + (o.x - W) * ((u - 0.5) * 2); dr = -dk; }
    if (mf === Tp + Math.round((T(k) - Tp) / 2)) { sfx('hit'); mlSpark(W, (air ? f.y : 0) + 70, -dk); }
    if (mf === T(k)) { x = o.x; a = 0.8; } if (mf - Tp <= 1) a = 0.8; }
  if (k < n && mf === T(k)) z.cx[k] = o.x;
  const vert = !air && n >= 12, V = n - 3; // Lv3 on the ground: the zigzag first, then straight up through them (the liner) and straight down (the drop dive)
  if (vert && k >= V && k < n) { const Tq = j => T(j), u = j => clamp((mf - Tq(j - 1)) / Math.max(1, Tq(j) - Tq(j - 1)), 0, 1);
    if (k > V) x = o.x - dr * 0 + (o.x > f.x ? -6 : 6); f.y = k === V ? 60 * u(V) : k === V + 1 ? 60 + 130 * u(V + 1) : 190 * (1 - u(V + 2)); f.vy = 0; mv.mlRise = true; if (k > V) dr = z.d0; }
  else if (vert && k >= n) f.y = 0;
  if (o.state === 'blockstun' && k > 0 && k < n) o.sideT = game.frame; // (guarded once = guarded to the end with either direction held, like his Lv3: Lv2's passes come 12 frames apart, just past the 10 frames of grace after a side swap, so a held guard was opened by the second pass: 258 instead of 44, 1.8.5)
  if (mf === 2) f.mlRing = { x: f.x, y: f.y, t: game.frame };
  if (mf % 3 === 0 && mf > 2 && k < n) { f.mlChain = f.mlChain || []; f.mlChain.push({ x: f.x, y: f.y, face: f.facing, pose: f.pose ? { ...f.pose } : null, t: game.frame, k }); if (f.mlChain.length > 12) f.mlChain.shift(); }
  if (k < n && mf === T(n - 1)) { f.mlImpact = { x: o.x, y: Math.max(0, o.y) + 70, t: game.frame, big: n >= 12 }; game.freeze = Math.max(game.freeze || 0, n >= 12 ? 20 : 14); sfx(n >= 12 ? 'super' : 'hitH'); }
  if (air) { // the air zigzag: a fixed height (where he started), a little higher on every pass, and the last pass comes down to where they stand
    const kk = Math.min(k, n - 1), yk = q => q >= n - 1 ? Math.max(0, o.y) : z.hy + Math.min(60, 8 * q), Tp2 = kk > 0 ? T(kk - 1) : 0, u2 = clamp((mf - Tp2) / Math.max(1, T(kk) - Tp2), 0, 1);
    f.y = k >= n ? yk(n - 1) : (kk > 0 ? yk(kk - 1) : z.hy) + (yk(kk) - (kk > 0 ? yk(kk - 1) : z.hy)) * u2; f.vy = 0; mv.mlAirZig = true; }
  f.x = clamp(x, WALL_L, WALL_R); f.vx = 0; f.facing = dr || f.facing; f.kDir = f.facing; f.mlAlpha = a;
  f.mlTrail = f.mlTrail || []; f.mlTrail.push([f.x, f.y + 66, game.frame]);
}

/* ---- Charge Dash: armor for exactly ONE hit (frame 6 to the end of the blow); a glow shows it ---- */
{ const base = hasArmor; hasArmor = function (f) { const mv = f && f.key === 'miles' && f.state === 'attack' && f.move; if (mv && mv.mlArmor && f.mf >= 6 && (f.armorHits || 0) < 1) return true; return base.apply(this, arguments); }; }
{ const base = applyHit; applyHit = function (a, d, h) { const r = base.apply(this, arguments); if (r === 'armor' && d && d.key === 'miles' && d.move && d.move.mlArmor) d.armorHits = (d.armorHits || 0) + 1; return r; }; }
const mlArmored = f => f.state === 'attack' && f.move && f.move.mlArmor && f.mf >= 6 && (f.armorHits || 0) < 1 && f.mf <= f.move.startup + f.move.active;

/* ---- the streak and the ghost: drawn in the world, behind him ---- */
{ const base = drawFighter; drawFighter = function (f) {
    if (mlNew(f) && !f.hidden) {
      const tr = f.mlTrail; if (tr && tr.length) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        while (tr.length && game.frame - tr[0][2] > 16) tr.shift();
        for (let i = 1; i < tr.length; i++) { const a = tr[i - 1], b = tr[i]; if (Math.abs(b[0] - a[0]) > 700) continue; const age = 1 - (game.frame - b[2]) / 16; if (age <= 0) continue;
          for (const [w, c2] of (f.move && f.move.mlAirZig ? [[16, `rgba(255,170,60,${0.24 * age})`], [7, `rgba(255,225,150,${0.62 * age})`], [2, `rgba(255,255,255,${0.95 * age})`]] : f.move && f.move.mlZig ? [[16, `rgba(${Math.round(90 + 165 * age)},${Math.round(200 - 10 * age)},${Math.round(255 - 185 * age)},${0.26 * age})`], [7, `rgba(${Math.round(190 + 65 * age)},${Math.round(236 - 20 * age)},${Math.round(255 - 125 * age)},${0.64 * age})`], [2, `rgba(255,255,255,${0.95 * age})`]] : [[14, `rgba(90,200,255,${0.22 * age})`], [6, `rgba(190,236,255,${0.6 * age})`], [2, `rgba(255,255,255,${0.95 * age})`]])) { ctx.strokeStyle = c2; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], GROUND - a[1]); ctx.lineTo(b[0], GROUND - b[1]); ctx.stroke(); } }
        ctx.restore(); }
      if (mlArmored(f)) { const t = game.frame, pul = 0.5 + 0.5 * Math.sin(t * 0.9), cy = GROUND - f.y - 68; ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const gr = ctx.createRadialGradient(f.x, cy, 8, f.x, cy, 78); gr.addColorStop(0, `rgba(160,245,255,${0.35 + 0.25 * pul})`); gr.addColorStop(1, 'rgba(60,200,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(f.x, cy, 78, 0, 7); ctx.fill();
        ctx.strokeStyle = `rgba(190,250,255,${0.55 + 0.35 * pul})`; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 6; i++) { const an = Math.PI / 3 * i + t * 0.05, px = f.x + Math.cos(an) * 56, py = cy + Math.sin(an) * 70; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.stroke(); ctx.restore(); }
      mlSuperFX(f);
      const g = f.mlGhost; if (g && g.on && g.pose) { const age = (game.frame - g.t) / 18; if (age < 1) drawBody(f.key, g.pose, g.x, GROUND - g.y, g.face, f.hipUp, { scale: f.ch.scale, alpha: 0.32 * (1 - age), tint: { top: '#9fdcff', bottom: '#9fdcff', hair: '#9fdcff', shoe: '#9fdcff', accent: '#ffffff', scarf: '#9fdcff', skin: '#9fdcff', band: '#9fdcff', glove: '#9fdcff' } }); }
    }
    return base.apply(this, arguments); }; }

/* ---- the power-up (P + K): Top Pace — his runs are quicker, +10% damage ---- */
{ const base = CHARS.miles.dmgFn; CHARS.miles.dmgFn = function (a, d, h, dmg) { if (base) dmg = base.apply(this, arguments); return a && a.kAwake > 0 ? Math.round(dmg * 1.1) : dmg; }; }

/* ---- the grab ---- */
if (typeof specGrabAdd === 'function') { specGrabAdd('miles', { reach: 'mlGrabReach', throw: 'mlGrabThrow' }); if (SPEC.miles && SPEC.miles.HT) SPEC.miles.HT.Grab = 'high'; }

/* ---- the CPU's habits ---- */
AA_MOVES.miles = [{ btn: 'hp', down: true, lo: 30, hi: 130 }, { btn: 'hp', bb: true, lo: 0, hi: 120 }]; OVH_MOVES.miles = [{ btn: 'hp', lo: 20, hi: 110 }, { btn: 'hp', bb: true, lo: 20, hi: 100 }];
LOW_MOVES.miles = [{ btn: 'lk', ff: true, lo: 90, hi: 300 }, { btn: 'hk', down: true, lo: 40, hi: 110 }, { btn: 'lk', down: true, lo: 40, hi: 95 }];
DASH_MOVES.miles = [{ btn: 'hk', ff: true }, { btn: 'lp', ff: true }, { btn: 'hp', ff: true }, { btn: 'hk', bb: true }, { btn: 'hk', bb: true }]; CPU_AIR_TECH.miles = [{ btn: 'hk', ff: true }, { btn: 'hp', ff: true }];

/* ---- his lines ---- */
SHOW.miles = { intro: [['mlSet', 40], ['mlRun', 70], ['mlIdle', 130]], introLine: ['Blink and you’ll miss me.', '瞬きしたら、見失うよ。'], win: [['mlChop', 40], ['mlWin', 999]], winLine: ['Already at the finish line.', 'もうゴールにいるよ。'] };
WIN.miles = {
  a: { seq: [['mlChop', 30], ['mlWin', 999]], line: ['Didn’t even break a sweat!', '汗ひとつかいてないよ！'] },
  b: { seq: [['mlBrake', 35], ['mlIdle', 999]], line: ['Straight line, straight win.', '一直線で、勝ち。'] },
  c: { seq: [['vSlump', 60], ['mlIdle', 999]], line: ['Phew... that was close.', 'ふぅ…ギリギリだった。'] },
  final: { seq: [['mlSet', 40], ['mlPower', 85], ['mlWin', 999]], line: ['Nobody catches me!', '誰にも追いつけない！'] },
};

/* ---- the CPU's Charge Dash: from mid range, when the opponent is not attacking (its armor takes one hit) ---- */
{ const base = cpuUpgrade; cpuUpgrade = function (c, f, frame, o) { const r = base.apply(this, arguments);
    if (!r && f && f.key === 'miles' && o && (f.state === 'stand' || f.state === 'crouch') && !f.move && frame >= (c.upT || 0) && mlBackOK(f, o) && Math.abs(o.x - f.x) < 300 && o.state !== 'knock') { c.upT = frame + 10; return upOut({ btn: 'hk', ff: true, down: true }); } // (the opponent has turned his back: the Back Heel Strike)
    if (!r && f && f.key === 'miles' && o && f.state === 'stand' && !(c.route) && frame >= (c.upT || 0)) { const dist = Math.abs(o.x - f.x);
      if (dist > 160 && dist < 330 && !['attack', 'jump', 'knock', 'down'].includes(o.state) && Math.random() < 0.006) { c.upT = frame + 10; return upOut({ btn: 'hk', bb: true }); } }
    return r; }; }

/* ---- Vertical Liner's heel drop: the box is not cut back to the drawn foot (a guard that was pushed back by the rising kick is still reached) ---- */
BODY_FIT.skip = new RegExp(BODY_FIT.skip.source + '|^(Vertical|Rising) Liner$');
/* ...and its rising kick goes by its own name and height (上段（胴）, guarded standing or crouching): the move's name made it an overhead that beat a crouching guard on frame 8 (1.8.5) */
(HEIGHTS.miles = HEIGHTS.miles || {})['Rising Liner'] = 'mid'; OVH_EXEMPT.add('Rising Liner');
{ const base = checkHits; checkHits = function (a) { const mv = a && a.key === 'miles' && a.state === 'attack' && a.move, up = mv && mv.mlPlan && mv.mlPlan.D0 != null && a.mf < mv.mlPlan.D0 && mv.label === 'Vertical Liner';
    if (!up) return base.apply(this, arguments); mv.label = 'Rising Liner'; try { return base.apply(this, arguments); } finally { if (mv.label === 'Rising Liner') mv.label = 'Vertical Liner'; } }; }

/* the opponent has his back to Miles: he faces away from where Miles stands */
function mlBackOK(f, o) { const dir = Math.sign(f.x - o.x); return !!dir && o.facing === -dir && o.state !== 'ko' && o.y <= 60 && Math.abs(o.x - f.x) < 330; }
/* ---- ↓ + ← ← + U: the counter (a parry, as the others have on ← ← + U; Miles's ← ← + U is the Wall Kick Dash, so it sits one input over) ---- */
{ const base = resolveSpecial; resolveSpecial = function (f, o, inp) {
  if (f.key === 'miles' && isSpec(f) && inp && inp.btn === 'hk' && inp.ff && inp.down && !inp.sup && f.y <= 0) { // ↓ + → → + K: the Back Heel Strike, only against someone looking AWAY from him; otherwise it is simply ↓ + K (the Slide Sweep)
    if (o && mlBackOK(f, o)) return 'mlBackStrike';
    arguments[2] = inp = { ...inp, ff: false }; }
  if (f.key === 'miles' && isSpec(f) && inp && inp.btn === 'lp' && inp.bb && inp.down && !inp.sup && f.y <= 0) return 'mlParry';
  return base.apply(this, arguments); }; }

/* ---- the supers' show (drawing only): a ring at the burst start, speed lines across the stage, a chain of afterimages (cyan to gold), and the last blow's flash ---- */
function mlSuperFX(f) {
  const now = game.frame, TINT = (c, a) => ({ top: c, bottom: c, hair: c, shoe: c, accent: '#ffffff', scarf: c, skin: c, band: c, glove: c });
  if (f.mlRing) { const a = (now - f.mlRing.t) / 20; if (a < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { const r = 20 + a * (150 + i * 70); ctx.strokeStyle = i ? `rgba(255,215,110,${0.6 * (1 - a)})` : `rgba(150,235,255,${0.9 * (1 - a)})`; ctx.lineWidth = 7 * (1 - a) + 1; ctx.beginPath(); ctx.ellipse(f.mlRing.x, GROUND - f.mlRing.y - 4, r, r * 0.28, 0, 0, 7); ctx.stroke(); } ctx.restore(); } else f.mlRing = null; }
  if (f.mlChain) { while (f.mlChain.length && now - f.mlChain[0].t > 22) f.mlChain.shift();
    for (const g of f.mlChain) { const age = (now - g.t) / 22; if (age >= 1 || !g.pose) continue; const col = age < 0.5 ? '#ffe08a' : '#8fdcff'; drawBody(f.key, g.pose, g.x, GROUND - g.y, g.face, f.hipUp, { scale: f.ch.scale, alpha: 0.38 * (1 - age), ghost: true, tint: TINT(col) }); } }
  const mv = f.state === 'attack' && f.move; if (mv && mv.mlZig && mv.zz) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const sd = Math.sin(now * 12.9898 + i * 78.233) * 43758.5453, r1 = sd - Math.floor(sd), y = 50 + ((i * 53 + now * 37) % 360), x0 = ((r1 * 977 + now * (24 + i)) % (W + 400)) - 300; ctx.strokeStyle = i % 3 ? `rgba(190,240,255,.34)` : `rgba(255,220,130,.4)`; ctx.lineWidth = 1.5 + (i % 3); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 140 + r1 * 260, y); ctx.stroke(); }
    ctx.restore(); }
  if (f.mlImpact) { const I = f.mlImpact, a = (now - I.t) / (I.big ? 40 : 28); if (a >= 1) f.mlImpact = null; else { const cx = I.x, cy = GROUND - I.y; ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const R = (I.big ? 360 : 220) * (0.25 + 0.75 * Math.sqrt(a)), gr = ctx.createRadialGradient(cx, cy, 4, cx, cy, R); gr.addColorStop(0, `rgba(255,255,255,${0.95 * (1 - a)})`); gr.addColorStop(0.35, `rgba(255,225,140,${0.55 * (1 - a)})`); gr.addColorStop(1, 'rgba(90,200,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(190,240,255,${0.9 * (1 - a)})`; ctx.lineWidth = 8 * (1 - a) + 1; ctx.beginPath(); ctx.arc(cx, cy, R * 0.7, 0, 7); ctx.stroke();
      const nr = I.big ? 26 : 14; for (let i = 0; i < nr; i++) { const an = i / nr * Math.PI * 2 + 0.2, r0 = R * 0.25, r1 = R * (0.9 + 0.5 * ((i * 7) % 5) / 5); ctx.strokeStyle = i % 2 ? `rgba(255,225,140,${0.8 * (1 - a)})` : `rgba(255,255,255,${0.8 * (1 - a)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * r0, cy + Math.sin(an) * r0); ctx.lineTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1); ctx.stroke(); }
      if (I.big) for (let i = 0; i < 16; i++) { const y = 30 + ((i * 97) % 380), w2 = W * (0.5 + ((i * 31) % 10) / 20), x0 = ((i * 211) % 400) - 200 + a * 300 * (i % 2 ? 1 : -1); ctx.strokeStyle = `rgba(255,${200 + (i % 3) * 20},90,${0.55 * (1 - a)})`; ctx.lineWidth = 2 + (i % 4); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w2, y); ctx.stroke(); }
      ctx.restore(); } }
}
/* ---- his super's banner: a cyan band with gold edges and speed lines ---- */
{ const base = drawSuperFX; drawSuperFX = function (front) { const sf = game.superFlash, f = sf && sf.f;
    if (!f || f.key !== 'miles') return base.apply(this, arguments);
    if (!front) { ctx.fillStyle = 'rgba(4,10,28,.66)'; ctx.fillRect(-20, -20, W + 40, H + 40); const cy = GROUND - f.y - 70, g = ctx.createRadialGradient(f.x, cy, 10, f.x, cy, 300); g.addColorStop(0, 'rgba(255,225,140,.5)'); g.addColorStop(0.5, 'rgba(120,225,255,.32)'); g.addColorStop(1, 'rgba(90,200,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, cy, 300, 0, 7); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const y = 20 + (i * 47) % 420, x0 = ((game.frame * (18 + i * 2) + i * 130) % (W + 500)) - 400; ctx.strokeStyle = i % 2 ? 'rgba(190,240,255,.35)' : 'rgba(255,220,130,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 260, y); ctx.stroke(); } ctx.restore(); return; }
    const t = (sf.max || 45) - sf.t, a = Math.min(1, t / 6, sf.t / 6); ctx.save(); ctx.globalAlpha = a;
    const gr = ctx.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(30,150,220,.92)'); gr.addColorStop(0.7, 'rgba(60,200,240,.92)'); gr.addColorStop(1, 'rgba(255,205,90,.95)'); ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(0, 168); ctx.lineTo(W, 150); ctx.lineTo(W, 206); ctx.lineTo(0, 224); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 166); ctx.lineTo(W, 148); ctx.moveTo(0, 226); ctx.lineTo(W, 208); ctx.stroke();
    ctx.font = `38px ${HUD}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const slide = (1 - Math.min(1, t / 10)) * 260 * (f.side === 0 ? -1 : 1), txt = L(superEn(sf.name), superJa(sf.name));
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,90,140,.9)'; ctx.strokeText(txt, W / 2 + slide, 188); ctx.fillStyle = '#fff6d0'; ctx.fillText(txt, W / 2 + slide, 188); ctx.restore(); }; }

// Air Dive guarded: the guard stun is set so the gap after he lands equals the table value (measured: the landing recovery is counted)
{ const core = applyHit; applyHit = function (a, d, h, side, hb, hu) { const r = core.apply(this, arguments);
  if (r === 'block' && a && a.key === 'miles' && a.state === 'attack' && a.move && a.move.label === 'Air Dive' && d.state === 'blockstun') {
    let y = a.y, vy = a.vy, n = 0; while (y > 0 && n < 200) { vy -= G; y += vy; n++; }
    d.stun = Math.max(1, n + (a.move.landT || 0) + ML_DIVE_GAP + ML_DIVE_FIX); }
  return r; }; }

/* ---- turn-around lag: someone Miles has just switched sides with (his movement techniques only, no attack) keeps looking the old way for a long, deliberate while (so the Back Heel Strike and the back-hit bonus are usable right after every pass).
        It lasts 12 frames after the swap; a hit, a knock-down, hit-stun or an attack of their own ends it at once.
        Only after a Miles run that really swapped the sides; nothing else about facing changes ---- */
const ML_TURN_HOLD = 14;
{ const base = update; update = function (f, o, inp) {
    if (!f || !o || o.key !== 'miles' || f.key === 'miles') return base.apply(this, arguments);
    const side = Math.sign(o.x - f.x), pf = f.facing, mm = o.state === 'attack' && o.move && o.move.mlPlan && o.move.mlMove ? o.move : null; // (only his movement techniques — Flicker Step, Wall Kick Dash, Sky Run, the air ones — not the attack passes)
    if (f.mlSide && side && side !== f.mlSide && mm) { f.mlHold = { face: pf, t0: game.frame }; }
    if (side) f.mlSide = side;
    const r = base.apply(this, arguments), H = f.mlHold;
    if (H) {
      const cancel = ['hitstun', 'knock', 'down', 'stunned', 'gbreak', 'ko', 'attack', 'jump'].includes(f.state) || f.hp <= 0 || game.frame - H.t0 > 120;
      const over = game.frame - H.t0 >= ML_TURN_HOLD && !(o.state === 'attack' && o.move && o.move.label === 'Back Heel Strike' && o.mf <= o.move.startup + (o.move.active || 0)); // (a Back Heel Strike started inside the window keeps them looking away until it lands)
      if (cancel || over) f.mlHold = null; else if (f.facing !== H.face) f.facing = H.face;
    }
    return r; }; }

/* ---- a back hit: any blow of his that lands on someone looking AWAY from him does 30% more (they face the wrong way at that moment) ---- */
const ML_BACK_MUL = 1.3;
{ const baseDmg = CHARS.miles.dmgFn; CHARS.miles.dmgFn = function (a, d, h, dmg0) {
  const dmg = baseDmg ? baseDmg.apply(this, arguments) : dmg0;
  const dir = Math.sign(a.x - d.x); if (!dir || d.facing === dir || dmg <= 0) return dmg;
  if (game.frame - (d.mlBackPop || -99) > 24) { d.mlBackPop = game.frame; popText(d.x, GROUND - d.y - 205, L('BACK HIT!', '背面ヒット'), '255,214,90'); sfx('hitH'); }
  sparks(d.x, GROUND - d.y - 90, 'hit'); sparks(d.x, GROUND - d.y - 90, 'hit'); d.flash = Math.max(d.flash || 0, 8);
  return Math.round(dmg * ML_BACK_MUL); }; }
