'use strict';
/* ================= Lyra's animation pass (on request: the supers and techniques were too plain) =================
   Animation only: poses, whole-body turns and tilts, small visual x-offsets, particles. No frame, damage or hit number is touched.
   Prism Barrage (Lv2, ← ← + O): a graceful cast — every volley its own stance (staff raised, hands cradling, pointing, bowed, arched), the body drifting
   and tilting, slow full turns between volleys and a double spin into the finale; a rotating prism of the volley's colour behind her.
   Crystal Storm (Lv3, → → + O): a fist flurry — a coil, then every one of the fifteen fists thrown from a different stance (jab, cross, hook, uppercut,
   back-fist, two-handed, slam, low) with a lunge and a twist, afterimages, one full turn, and the giant fist from a raised two-handed slam.
   Her → → / ← ← techniques get two or three stances each instead of one static pose. */

const LY_H = [12, 2, -12, -6], LY_C = [30, -12, -26, -20];
Object.assign(POSES, {
  // Crystal Storm: the fists
  lfWind: P(30, 30, -20, 22, -30, ...LY_C), lfJab: P(14, 90, 92, 20, 130, 30, 4, -26, -10), lfCross: P(26, 22, 125, 94, 92, ...LY_H), // (coiled back / jab / rear-hand cross)
  lfHook: P(8, 112, 30, 60, 75, 18, 2, -18, -8), lfUpper: P(-8, 172, 178, -30, 20, 20, 2, -14, -6), lfSlam: P(36, 155, 70, 150, 66, ...LY_H), // (a hook / uppercut / two-handed overhead slam)
  lfBoth: P(18, 92, 92, 88, 90, 22, 2, -20, -8), lfLow: P(40, 40, 50, 30, 60, ...LY_C), lfBack: P(-26, 128, 120, 100, 130, ...LY_H), // (both fists / a low punch / a leaning back-fist)
  lfSide: P(-14, 100, 70, 10, 130, 50, -6, -40, -24), lfRaise: P(-12, 175, 178, 172, 176, ...LY_H), lfGiant: P(40, 120, 60, 110, 50, 56, 0, -40, -30), // (a high elbow / hands raised over her / the great slam)
  // Prism Barrage: the casts
  prCradle: P(6, 70, 112, 74, 108, ...LY_H), prPoint: P(20, 94, 94, 172, 176, 22, 2, -20, -8), prBow: P(40, 30, 10, 20, 0, ...LY_C), // (hands cupped round an orb / staff pointed, free hand high / bowed, arms swept back)
  prArc: P(-22, 150, 120, 40, -60, 14, 2, -14, -6), prCross: P(-2, 50, 150, 55, 145, ...LY_H), prFinW: P(26, 20, -20, 24, -10, ...LY_C), // (back arched, one arm up / arms crossed on the chest / sunk low before the last)
  // technique stances
  tqCoil: P(28, 40, 20, 30, 40, ...LY_C), tqLean: P(-14, 110, 130, 60, 80, ...LY_H), tqFollow: P(10, 70, 60, 50, 70, 24, 2, -20, -8), tqSpread: P(-4, 130, 40, 40, 150, ...LY_H),
});
// the keyframes: [frame, pose name]; from the pose she was in at the start, eased from key to key; null once past the last key
function lyKeys(f, mf, keys) { if (mf > keys[keys.length - 1][0] + 2) return null;
  for (let i = 0; i < keys.length; i++) if (mf <= keys[i][0]) { const p0 = i ? POSES[keys[i - 1][1]] : (f.prevPose || POSES.idleL), f0 = i ? keys[i - 1][0] : 0; return lerpPose(p0, POSES[keys[i][1]], ease(clamp((mf - f0) / Math.max(1, keys[i][0] - f0), 0, 1))); }
  return POSES[keys[keys.length - 1][1]]; }

// ---------- Prism Barrage ----------
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (!mv || !f || f.key !== 'psychic' || id !== 'lyraPrism') return mv;
  const H = mv.kHits, n = H.length, u = i => H[i].su - 1, TAU = Math.PI * 2, F = x => x.facing, of = mv.onFrame, drawFx0 = mv.drawFX, COL = ['205,170,255', '150,220,255', '255,170,230', '170,255,215', '255,225,150', '255,255,255'];
  const qi = i => i === n - 1 ? 5 : i % 5, WIND = ['lyOverW', 'lyAscW', 'prCradle', 'lyConW', 'prCross', 'prFinW'], HITP = ['lyCall', 'prPoint', 'lyOrb', 'prBow', 'prArc', 'lyPower']; // (a different stance for every volley)
  const keys = [[5, 'lyOverW'], [11, 'lyOrbW']]; for (let i = 0; i < n; i++) { keys.push([Math.max(i ? u(i - 1) + 2 : 14, u(i) - 3), WIND[qi(i)]], [u(i), HITP[qi(i)]]); } keys.push([u(n - 1) + 14, 'lyPower'], [u(n - 1) + 30, 'idleL']);
  const turn = (a, b, k, mf) => mf > u(a) + 1 && mf < u(b) - 1 ? TAU * k * ease((mf - u(a) - 1) / Math.max(1, u(b) - u(a) - 2)) : 0; // (k full turns on the heel between two volleys)
  mv.poseFn = (f2, mf) => { f2.animDX = mf < u(n - 1) + 20 ? F(f2) * (16 * Math.sin(mf * 0.22) - (mf > u(n - 1) ? 14 * ease(clamp((mf - u(n - 1)) / 10, 0, 1)) : 0)) : 0; return lyKeys(f2, mf, keys); }; // (drifting side to side, thrown back by the last)
  mv.kSpinH = (f2, mf) => mf >= 2 && mf < 12 ? TAU * ease((mf - 2) / 10) : turn(1, 2, 1, mf) || turn(3, 4, 1, mf) || turn(n - 2, n - 1, 2, mf);
  mv.kRot = (f2, mf) => mf < u(0) ? F(f2) * 0.1 * Math.sin(mf * 0.5) : mf <= u(n - 1) ? F(f2) * 0.16 * Math.sin(mf * 0.42 + 1) : -F(f2) * 0.26 * Math.sin(Math.PI * clamp((mf - u(n - 1)) / 16, 0, 1));
  mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf);
    if (mf < u(n - 1) + 6 && mf % 2 === 0) { const an = mf * 0.35, r = 52 + 14 * Math.sin(mf * 0.2), k = Math.max(0, Math.min(n - 1, H.findIndex(h => mf < h.su - 1))); // (crystal motes orbit her, in the colour of the next volley)
      parts.push({ type: 'spark', x: f2.x + Math.cos(an) * r, y: GROUND - f2.y - 95 + Math.sin(an) * 34, vx: -Math.sin(an) * 2, vy: Math.cos(an) * 1.2, life: 12, max: 12, col: COL[qi(k)] }); }
    for (let i = 0; i < n; i++) if (mf === u(i)) { const hx = f2.x + F(f2) * 40, hy = GROUND - f2.y - [140, 100, 130, 60, 120, 110][qi(i)], c = COL[qi(i)]; // (a ring of the volley's colour from her casting hand, and shards flung)
      parts.push({ type: 'ering', x: hx, y: hy, r: 8, vr: 8 + i, life: 16, max: 16, col: c }, { type: 'star', x: hx, y: hy, r: 12, vr: 1, life: 6, max: 6, col: c, rot: i });
      for (let q = 0; q < 4; q++) { const an = rnd(0, TAU), v = rnd(2, 5); parts.push({ type: 'spark', x: hx, y: hy, vx: Math.cos(an) * v, vy: Math.sin(an) * v, life: 14, max: 14, col: c }); } }
    if (mf === u(n - 1)) parts.push({ type: 'ering', x: f2.x, y: GROUND - f2.y - 90, r: 12, vr: 16, life: 22, max: 22, col: '255,255,255' }); };
  mv.drawFX = (f2, o2) => { if (drawFx0) drawFx0(f2, o2); const t = f2.mf; if (t > u(n - 1) + 22) return; // (a prism of the volley's colour turning behind her, one more corner each volley's colour)
    const k = Math.max(0, Math.min(n - 1, H.findIndex(h => t < h.su + 2))), a = clamp(t / 12, 0, 1) * (t > u(n - 1) ? 1 - (t - u(n - 1)) / 22 : 1), cx = f2.x + (f2.animDX || 0), cy = GROUND - f2.y - 100, R = 78 + 5 * k;
    fxLighter(() => { ctx.lineWidth = 2.5; for (let j = 0; j < 2; j++) { ctx.strokeStyle = `rgba(${COL[qi(Math.max(0, k - j))]},${0.5 * a})`; ctx.beginPath(); for (let q = 0; q <= 3; q++) { const an = t * (j ? -0.06 : 0.06) + q * TAU / 3 + j * Math.PI / 3; ctx.lineTo(cx + Math.cos(an) * R, cy + Math.sin(an) * R * 0.8); } ctx.stroke(); } }); };
  return mv; }; }

// ---------- Crystal Storm ----------
{ const base = specialMove; specialMove = function (id) { const mv = base.apply(this, arguments); if (!mv || id !== 'thousandFists') return mv;
  const F = x => x.facing, of = mv.onFrame, TAU = Math.PI * 2, S0 = mv.startup; // (the fists fly at frames 16, 19 ... 58, and the giant one at 62)
  const FP = ['lfJab', 'lfCross', 'lfHook', 'lfUpper', 'lfLow', 'lfBack', 'lfBoth', 'lfSlam', 'lfSide', 'lfCross', 'lfUpper', 'lfHook', 'lyOrb', 'lfBoth', 'lfJab'].concat(['lfCross', 'lfHook', 'lfUpper', 'lfBoth', 'lfSlam', 'lfSide', 'lfLow', 'lfBack', 'lfCross', 'lfBoth']); // (twenty-five different stances)
  const keys = [[7, 'lfWind'], [S0 - 2, 'lfWind']]; FP.forEach((p, i) => keys.push([S0 + 3 * i, p])); keys.push([90, 'lfRaise'], [92, 'lfGiant'], [106, 'lfGiant'], [122, 'idleL']);
  mv.poseFn = (f, mf) => { f.animDX = mf >= S0 && mf <= 92 ? F(f) * 15 * Math.sin(mf * Math.PI / 3) : mf > 92 && mf < 108 ? F(f) * 22 * ease(clamp((mf - 92) / 5, 0, 1)) * (1 - ease(clamp((mf - 96) / 12, 0, 1))) : 0; return lyKeys(f, mf, keys); }; // (a lunge into every punch)
  mv.kRot = (f, mf) => mf >= S0 && mf < 90 ? F(f) * 0.22 * Math.sin(mf * Math.PI / 3 + 0.8) : mf >= 90 && mf < 110 ? F(f) * (-0.24 + 0.5 * ease(clamp((mf - 90) / 6, 0, 1))) * (1 - ease(clamp((mf - 96) / 14, 0, 1))) : 0; // (twisting with every blow, thrown back for the wind-up of the giant fist and then pitched over it)
  mv.kSpinH = (f, mf) => mf >= 31 && mf < 43 ? TAU * ease((mf - 31) / 12) : 0; // (one full turn mid-flurry)
  mv.onFrame = (f, o, mf) => { of(f, o, mf); f.lySpin = null; // (no whirling staff: her fists do it)
    if (mf >= S0 && mf <= 88 && (mf - S0) % 3 === 0) { const i = (mf - S0) / 3, up = [118, 100, 112, 150, 52, 100, 96, 150, 120, 100, 150, 112, 120, 96, 98][i % 15]; // (a spark and a streaked afterimage with every fist)
      parts.push({ type: 'star', x: f.x + F(f) * (50 + (i % 3) * 10), y: GROUND - f.y - up, r: 11, vr: 1, life: 5, max: 5, col: i % 2 ? '255,235,255' : '215,190,255', rot: i });
      if (i % 2 === 0) (f.lyTr = f.lyTr || []).push({ x: f.x + (f.animDX || 0), y: f.y, pose: { ...f.pose }, face: f.facing, life: 8 }); }
    if (mf === 92) { game.shake = Math.max(game.shake, 10); parts.push({ type: 'ering', x: f.x + F(f) * 60, y: GROUND - f.y - 70, r: 12, vr: 16, life: 20, max: 20, col: '255,220,255' }); }
    if (mf > 88 && mf < 92 && mf % 2 === 0) parts.push({ type: 'aura', x: f.x + rnd(-40, 40), y: GROUND - f.y - rnd(20, 160), vx: 0, vy: -2, life: 14, max: 14, r: 4, col: '215,170,255' }); };
  return mv; }; }

// ---------- her techniques: a few stances each instead of one ----------
{ const TQ = { phantomFist: ['tqCoil', 'lyThrustW', 'lyThrust'], crushFist: ['lyCallW', 'tqLean', 'lyCall'], psyLift: ['lyScoopW', 'tqCoil', 'lyScoop'], forceWave: ['lyPalmW', 'tqLean', 'lyPalm'],
    orbBurst: ['lyOrbW', 'tqSpread', 'lyOrb'], tripleRay: ['lyRayW', 'tqLean', 'lyRay'], lyraGroundTrap: ['lyPlantW', 'tqCoil', 'lyTrapG'], lyraAirTrap: ['lySummonW', 'tqSpread', 'lyTrapA'] };
  const base = specialMove; specialMove = function (id) { const mv = base.apply(this, arguments), q = TQ[id]; if (!mv || !q || !(CHARS.psychic.sp && Object.values(CHARS.psychic.sp).includes(id)) || !POSES[mv.pose]) return mv;
    const S = Math.max(6, mv.startup), A = mv.active || 1, sw = id === 'forceWave' ? 0 : 1; // (wind-up, a gather halfway, the strike, a follow-through)
    mv.poseFn = (f, mf) => { f.animDX = mf <= S ? f.facing * (id === 'tripleRay' || id === 'forceWave' ? 0 : -9) * Math.sin(Math.PI * clamp(mf / S, 0, 1)) : 0;
      return lyKeys(f, mf, [[Math.round(S * 0.4), q[0]], [Math.round(S * 0.75), q[1]], [S, q[2]], [S + A + 6, 'tqFollow'], [S + A + 14, 'idleL']]); };
    mv.kRot = (f, mf) => mf < S ? -f.facing * 0.12 * sw * Math.sin(Math.PI * mf / S) : mf < S + 8 ? f.facing * 0.1 * sw * Math.sin(Math.PI * (mf - S) / 8) : 0; // (a lean back into the cast and a pitch forward through it)
    return mv; }; }
