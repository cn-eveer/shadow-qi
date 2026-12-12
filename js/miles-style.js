'use strict';
/* ================= Miles (1.7.13): his stance, the runs, the streak, the CPU and his lines =================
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
  mlWallDash: { k: 'wall', nohit: true }, mlRebSlash: { k: 'wall' }, mlRebound: { k: 'wall' }, mlSkyRun: { k: 'sky', nohit: true },
  mlAirFlick: { k: 'flick', nohit: true, air: true }, mlAirSlash: { k: 'pass', air: true }, mlAirSide: { k: 'pass', air: true }, mlAirLineK: { k: 'pass', air: true, down: true },
  mlAirKickoff: { k: 'wall', nohit: true, air: true }, mlAirRebSlash: { k: 'wall', air: true }, mlAirFlip: { k: 'wall', air: true, flip: true }, mlAirBackK: { k: 'wall', air: true },
};
const ML_MS = 2, ML_V = 46;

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
  if (c.air) { const yEnd = Math.max(0, y0 - (Dm.drop || 0)); // (level, or a fixed drop: it does not follow their height)
    for (let i = 0; i < N; i++) { const q = clamp((i - (rs - 1)) / Math.max(1, re - (rs - 1)), 0, 1); Y[i] = y0 + (yEnd - y0) * q; } }
  else for (let i = 0; i < N; i++) Y[i] = 0;
  return { c, id, dir, X, Y, A, PH, n: N, su, rs, re, x0, y0, end: endX, bx, back, touchW, kickF, wall };
}

/* ---- starting a planned move: the start-up is as long as the way takes ---- */
{ const base = kuroSeq; kuroSeq = function (id, f) {
    const d = KSEQ[id], c = ML[id];
    if (!(mlNew(f) && d && c && isSpec(f))) return base.apply(this, arguments);
    const o = other(f), S0 = d.hits[0].su, pl = mlPlan(f, o, id, S0), delta = pl.su - S0, saved = d.hits;
    if (delta > 0) d.hits = saved.map(h => ({ ...h, su: h.su + delta }));
    let mv; try { mv = base.apply(this, arguments); } finally { d.hits = saved; }
    mv.kSeq = Object.assign({}, d, { go: c.air ? 'air' : 'none', hits: d.hits }); mv.mlPlan = pl; mv.noPush = true; mv.selfMove = true; mv.manualY = true; mv.airFollow = true; mv.drawFX = null; mv.kRot = null;
    if (c.nohit) { mv.mlMove = true; mv.dmg = 0; mv.lastDmg = 0; mv.unblockable = false; }
    if (c.flip) mv.kRot = (f2, mf) => { const a = pl.rs - 2; return mf < a ? f2.facing * Math.PI * 2 * ease(clamp((mf - 3) / Math.max(1, a - 3), 0, 1)) * -1 : 0; };
    if (c.nohit) { if (f.mlMoveAt != null && game.frame - f.mlMoveAt < 50 && f.meter != null) f.meter = Math.max(0, f.meter - 25); f.mlMoveAt = game.frame; } // (two movement moves close together cost some MP)
    f.mlTrail = []; f.mlGhost = { x: f.x, y: f.y, face: f.facing, pose: f.pose ? { ...f.pose } : null, t: game.frame, on: false };
    return mv; }; }

{ const base = kuroSeqFrame; kuroSeqFrame = function (f, o, mf, mv) {
    const pl = mlNew(f) && mv && mv.mlPlan;
    if (!pl) { if (mlNew(f) && mv && mv.kSeq && mv.kSeq.sup && mv.kSeq.go !== 'air') mlCross(f, o, mf, mv); return base.apply(this, arguments); }
    base.apply(this, arguments);
    const i = Math.min(mf, pl.n - 1), px = f.x;
    f.x = clamp(pl.X[i], WALL_L, WALL_R); f.y = pl.Y[i]; f.vx = 0; f.mlV = f.x - px; f.mlAlpha = pl.A[i];
    if (pl.c.nohit) mv.hitbox = null;
    if (mf === pl.rs && pl.c.k !== 'sky') { sfx('vanish'); if (f.mlGhost) f.mlGhost.on = true; }
    if (pl.c.k === 'wall' && mf === pl.kickF) { const wx = pl.touchW ? pl.wall : pl.bx - pl.dir * 26; sfx('hit'); mlSpark(wx, f.y + 70, pl.dir); }
    if (pl.A[i] < 0.3 && f.mlTrail) f.mlTrail.push([f.x, f.y + 66, game.frame]);
    if (mf === pl.re) { puff(f.x, f.y + 12); mlSkid(f, pl.dir); }
    if (mf > mv.startup + mv.active + 1 && !(f.mlTurned)) { f.mlTurned = true; f.facing = -pl.dir; f.kDir = f.facing; } // (he turns round only once the blow is over: it can not hit twice)
    if (pl.c.k === 'sky' && mf >= pl.re) { f.vy = 0; }
  }; }
{ const base = kuroSeqPose; kuroSeqPose = function (f, mf, mv) {
    const pl = mlNew(f) && mv && mv.mlPlan; if (!pl) return base.apply(this, arguments);
    const ph = pl.PH[Math.min(mf, pl.n - 1)], hp = mv.kHits && mv.kHits[0] && mv.kHits[0].pose;
    if (pl.c.k === 'sky') return ph === 'pre' ? POSES.mlSkyW : ph === 'run' ? POSES.mlSky : POSES.mlSky;
    if (ph === 'pre') return POSES[pl.c.k === 'wall' ? 'mlBack' : (pl.c.air ? 'mlAirFlickW' : 'mlSet')];
    if (ph === 'back') return POSES.mlBack;
    if (ph === 'kick') return POSES.mlWallKick;
    if (ph === 'run') return POSES[(pl.c.nohit ? (pl.c.air ? 'mlAirRun' : 'mlRun') : (hp || 'mlChop'))] || POSES.mlRun;
    return POSES[pl.c.air ? 'mlAirDive' : 'mlBrake'];
  }; }
{ const base = update; // (a move that has ended must not leave him faded or turned)
  update = function (f, o, inp) { const r = base.apply(this, arguments);
    if (f && f.key === 'miles' && !(f.state === 'attack' && f.move && f.move.mlPlan)) { f.mlAlpha = null; f.mlTurned = false; f.mlV = 0; }
    return r; }; }
function mlSpark(x, y, dir) { for (let i = 0; i < 14; i++) parts.push({ type: 'spark', x, y: GROUND - y + rnd(-26, 26), vx: -dir * rnd(1, 6), vy: rnd(-3, 2), life: 14, max: 14, col: i % 3 ? '190,236,255' : '255,255,255' }); }
function mlSkid(f, dir) { for (let i = 0; i < 10; i++) parts.push({ type: 'spark', x: f.x - dir * rnd(0, 30), y: GROUND - f.y - rnd(0, 8), vx: dir * rnd(-1, 4), vy: rnd(-2, 0), life: 12, max: 12, col: '230,240,250' }); }

/* ---- the supers cross over: each blow comes from the other side of them ---- */
function mlCross(f, o, mf, mv) {
  const H = mv.kHits; if (!H || H.length < 4 || f.y > 0 || mv.kSeq.go === 'air' || Math.abs(o.x - f.x) > 300) return; // (the crossing happens only within 300 px of them)
  let k = -1; for (let i = 0; i < H.length; i++) if (mf >= H[i].su - 4) k = i;
  if (mv.mlK == null) { mv.mlK = 0; mv.mlDir0 = Math.sign(o.x - f.x) || f.facing; }
  if (k > 0 && k !== mv.mlK && o.state !== 'ko') { mv.mlK = k; const side = (k % 2 ? 1 : -1) * mv.mlDir0, nx = clamp(o.x + side * 74, WALL_L, WALL_R); // (the other side, 74 px from them)
    if (Math.abs(nx - o.x) >= 40) { f.mlTrail = f.mlTrail || []; f.mlTrail.push([f.x, f.y + 66, game.frame], [nx, f.y + 66, game.frame]); puff(f.x, 60); f.x = nx; f.facing = -side > 0 ? 1 : -1; f.kDir = f.facing; puff(f.x, 60); sfx('vanish'); } }
}

/* ---- the streak and the ghost: drawn in the world, behind him ---- */
{ const base = drawFighter; drawFighter = function (f) {
    if (mlNew(f) && !f.hidden) {
      const tr = f.mlTrail; if (tr && tr.length) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        while (tr.length && game.frame - tr[0][2] > 16) tr.shift();
        for (let i = 1; i < tr.length; i++) { const a = tr[i - 1], b = tr[i]; if (Math.abs(b[0] - a[0]) > 140) continue; const age = 1 - (game.frame - b[2]) / 16; if (age <= 0) continue;
          for (const [w, c2] of [[14, `rgba(90,200,255,${0.22 * age})`], [6, `rgba(190,236,255,${0.6 * age})`], [2, `rgba(255,255,255,${0.95 * age})`]]) { ctx.strokeStyle = c2; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], GROUND - a[1]); ctx.lineTo(b[0], GROUND - b[1]); ctx.stroke(); } }
        ctx.restore(); }
      const g = f.mlGhost; if (g && g.on && g.pose) { const age = (game.frame - g.t) / 18; if (age < 1) drawBody(f.key, g.pose, g.x, GROUND - g.y, g.face, f.hipUp, { scale: f.ch.scale, alpha: 0.32 * (1 - age), tint: { top: '#9fdcff', bottom: '#9fdcff', hair: '#9fdcff', shoe: '#9fdcff', accent: '#ffffff', scarf: '#9fdcff', skin: '#9fdcff', band: '#9fdcff', glove: '#9fdcff' } }); }
    }
    return base.apply(this, arguments); }; }

/* ---- the power-up (P + K): Top Pace — his runs are quicker, +10% damage ---- */
{ const base = CHARS.miles.dmgFn; CHARS.miles.dmgFn = function (a, d, h, dmg) { if (base) dmg = base.apply(this, arguments); return a && a.kAwake > 0 ? Math.round(dmg * 1.1) : dmg; }; }

/* ---- the grab ---- */
if (typeof specGrabAdd === 'function') { specGrabAdd('miles', { reach: 'mlGrabReach', throw: 'mlGrabThrow' }); if (SPEC.miles && SPEC.miles.HT) SPEC.miles.HT.Grab = 'high'; }

/* ---- the CPU's habits ---- */
AA_MOVES.miles = [{ btn: 'hp', down: true, lo: 30, hi: 130 }, { btn: 'hk', ff: true, lo: 60, hi: 240 }]; OVH_MOVES.miles = [];
LOW_MOVES.miles = [{ btn: 'lk', ff: true, lo: 90, hi: 300 }, { btn: 'hk', down: true, lo: 40, hi: 110 }, { btn: 'lk', down: true, lo: 40, hi: 95 }];
DASH_MOVES.miles = [{ btn: 'hk', ff: true }, { btn: 'lp', ff: true }, { btn: 'hp', ff: true }]; CPU_AIR_TECH.miles = [{ btn: 'hk', ff: true }, { btn: 'hp', ff: true }];

/* ---- his lines ---- */
SHOW.miles = { intro: [['mlSet', 40], ['mlRun', 70], ['mlIdle', 130]], introLine: ['Blink and you’ll miss me.', '瞬きしたら、見失うよ。'], win: [['mlChop', 40], ['mlWin', 999]], winLine: ['Already at the finish line.', 'もうゴールにいるよ。'] };
WIN.miles = {
  a: { seq: [['mlChop', 30], ['mlWin', 999]], line: ['Didn’t even break a sweat!', '汗ひとつかいてないよ！'] },
  b: { seq: [['mlBrake', 35], ['mlIdle', 999]], line: ['Straight line, straight win.', '一直線で、勝ち。'] },
  c: { seq: [['vSlump', 60], ['mlIdle', 999]], line: ['Phew... that was close.', 'ふぅ…ギリギリだった。'] },
  final: { seq: [['mlSet', 40], ['mlPower', 85], ['mlWin', 999]], line: ['Nobody catches me!', '誰にも追いつけない！'] },
};
