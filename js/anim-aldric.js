'use strict';
/* ================= Aldric's supers and techniques: a stance for every strike (animation only; no frame data or numbers here) =================
   Lv2 Cross of Judgement (← ← + O): the oath kneel, a rising cut leaning back, a sweep across, a full turn into the back-cut, a shield bash, a lunging thrust, then he leaps and the cross falls.
   Lv3 Sanctuary (→ → + O): a ritual — the sword planted, a kneeling prayer, arms raised, and he turns slowly inside the dome with a different stance for every pulse; a great overhead judgement ends it.
   Wraps kuroSeq after aldric-style.js (poseFn / kSpinH / kRot / animDX are the shared hooks); loaded after all the style files. */
Object.assign(POSES, {
  alKneelOath: P(46, 70, 60, 36, 26, 92, -22, 30, -88), alPrayer: P(40, 96, 100, 100, 110, 92, -22, 30, -88), alPlant: P(52, 52, 40, 30, 20, 90, -20, 30, -90), // (kneeling, sword to the floor / the hands brought together / the sword planted)
  alRiseBack: P(-24, 40, 60, 120, 150, 34, 2, -12, -40), alSideSw: P(24, 20, 70, 100, 60, 70, 6, -50, -50), alBackSw: P(-10, 160, 120, 60, 40, 60, 0, -50, -40), // (a lean back under the rising cut / a flat sweep out to the side / the sword drawn across behind)
  alLeapUp: P(-14, 176, 180, 130, 140, 50, 40, -10, 30), alCrossFall: P(46, 100, 90, 70, 70, 80, -10, -40, -60), // (high in the air, both arms up / the cross coming down)
  alRaiseArms: P(-12, 170, 175, 160, 172, 20, 2, -18, -6), alSpread: P(0, 110, 120, 105, 110, 30, 6, -30, -14), alPalms: P(10, 60, 70, 150, 120, 36, 4, -36, -12), // (arms to the sky / spread wide / palms offered out)
  alShieldSky: P(-8, 40, 90, 70, 170, 28, 4, -26, -10), alSwordSky: P(-8, 176, 100, 170, 70, 28, 4, -26, -10), alBow: P(54, 60, 50, 36, 30, 40, 6, -30, -14), // (the blade lifted / the sword lifted / a bow)
  alGreatW: P(-22, 178, 180, 150, 170, 30, 6, -30, -12), alGreat: P(50, 90, 30, 60, 50, 74, -8, -44, -56), // (the sword far back over the head / the great cleave down)
});
const alKey = (f, mf, keys, last) => { if (mf > keys[keys.length - 1][0] + 2) return null; for (let i = 0; i < keys.length; i++) if (mf <= keys[i][0]) { const p0 = i ? POSES[keys[i - 1][1]] : (f.prevPose || POSES.alKneelOath), f0 = i ? keys[i - 1][0] : 0; return lerpPose(p0, POSES[keys[i][1]], ease(clamp((mf - f0) / Math.max(1, keys[i][0] - f0), 0, 1))); } return POSES[keys[keys.length - 1][1]]; };
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (!mv || !f || f.key !== 'paladin') return mv;
  const TAU = Math.PI * 2, H = mv.kHits, n = H ? H.length : 0, NO = id === 'alOath' ? 6 : n, u = i => H[i >= NO - 1 ? n - 1 - (NO - 1 - i) : i].su - 1, F = x => x.facing, pf = mv.poseFn, of = mv.onFrame, drawFx0 = mv.drawFX, S0 = H ? H[0].su : 0;
  const fin = (keys, tail) => (f2, mf) => alKey(f2, mf, keys) || (tail ? tail(f2, mf) : pf ? pf(f2, mf) : null); // (the keyed stances, then the shared pose after)
  if (id === 'alOath' && n >= 6) { // Lv2: a different stance for every cut
    const keys = [[4, 'alKneelOath'], [Math.max(5, u(0) - 5), 'alPrayer'], [u(0) - 2, 'alRiseBack'], [u(0), 'alUp'], [u(1) - 2, 'alBackSw'], [u(1), 'alSideSw'], [u(2) - 2, 'alOathA'], [u(2), 'alLowB'], [u(3) - 2, 'alBashW'], [u(3), 'alBash'], [u(4) - 2, 'alJudgeW'], [u(4), 'alJudge'], [u(4) + 3, 'alLeapUp'], [u(5) - 2, 'alLeapUp'], [u(5), 'alCrossFall'], [u(5) + 12, 'alOathF']];
    mv.poseFn = fin(keys, null);
    mv.kSpinH = (f2, mf) => mf > u(1) + 1 && mf < u(2) - 1 ? TAU * ease((mf - u(1) - 1) / Math.max(1, u(2) - u(1) - 2)) : mf > u(3) + 1 && mf < u(4) - 1 ? -TAU * 0.5 * Math.sin(Math.PI * (mf - u(3) - 1) / Math.max(1, u(4) - u(3) - 2)) : 0; // (a full turn into the back-cut, a half turn away and back before the thrust)
    mv.kRot = (f2, mf) => { const d = F(f2); return mf >= u(0) - 4 && mf <= u(0) + 3 ? -d * 0.28 * Math.sin(Math.PI * (mf - u(0) + 4) / 7) : mf >= u(4) && mf < u(5) ? -d * 0.4 * Math.sin(Math.PI * (mf - u(4)) / Math.max(1, u(5) - u(4))) : mf >= u(5) && mf < u(5) + 8 ? d * 0.3 * Math.sin(Math.PI * (mf - u(5)) / 8) : mf >= u(1) - 3 && mf <= u(1) ? d * 0.18 : 0; }; // (leaning back under the rising cut, thrown up for the leap, and pitched forward by the cross)
    mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); f2.animDX = F(f2) * (mf < u(0) ? -10 * Math.sin(Math.PI * clamp(mf / u(0), 0, 1)) : mf < u(5) ? 14 * Math.sin((mf - u(0)) * 0.5) : 0); // (the footwork: a step back in the oath, then a shifting weight from cut to cut)
      if (mf >= 5 && mf <= u(0) - 5 && mf % 2 === 0) parts.push({ type: 'aura', x: f2.x + F(f2) * 30 + rnd(-30, 30), y: GROUND - rnd(10, 60), vx: 0, vy: -2, life: 14, max: 14, r: 3, col: '255,240,190' }); // (light gathers at the kneeling oath)
      if (mf > u(4) && mf < u(5) && mf % 2 === 0) parts.push({ type: 'spark', x: f2.x + rnd(-20, 20), y: GROUND - f2.y - rnd(40, 160), vx: 0, vy: 2, life: 10, max: 10, col: '255,240,190' }); // (light falling off him as he rises)
      for (let i = 0; i < 5; i++) if (mf === u(i)) { const d = F(f2); parts.push({ type: 'slashx', x: f2.x + d * 90, y: GROUND - f2.y - [140, 100, 100, 110, 100][i], r: 40, life: 8, max: 8, col: '255,245,200', rot: [-1.1, 0, 0.2, 0, 0][i] }); } }; }
  // (Lv3 Sanctuary: no extra animation, on request — he stays rooted exactly as the original move has it)
  // ---- his techniques: a gather and a second stance before the strike ----
  const T = { alRampart: [['alCrJabW', 'alRampW'], 'alSideSw'], alJudge: [['alBackSw', 'alJudgeW'], 'alOathA'], alCrouchSlash: [['alPlant', 'alSlashW'], 'alBow'], alLeap: [['alKneelOath', 'alLeapW'], 'alRaiseArms'], alFloor: [['alPlant', 'alFloorW'], 'alPlant'] }[id];
  if (T && S0) { const w0 = T[0][0], w1 = T[0][1], d0 = Math.max(3, S0 - 8);
    mv.poseFn = (f2, mf) => mf < d0 ? lerpPose(mf < 3 ? f2.prevPose || POSES[w0] : POSES[w0], POSES[w1], ease(clamp((mf - 2) / Math.max(1, d0 - 2), 0, 1))) : pf ? pf(f2, mf) : null; // (the wind-up passes through two stances)
    const kr = mv.kRot; mv.kRot = (f2, mf) => (kr ? kr(f2, mf) : 0) + (mf < S0 ? (id === 'alLeap' ? -1 : 1) * F(f2) * (id === 'alLeap' ? 0.12 : 0.08) * Math.sin(Math.PI * clamp(mf / S0, 0, 1)) : 0); }
  return mv; }; }
