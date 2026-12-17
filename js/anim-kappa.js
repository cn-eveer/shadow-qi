'use strict';
// ---------- Kappa's supers and rushes, no longer plain: a different claw stance and body motion for every blow ----------
// Lv2 Rapids Rake (← ← + O): he scuttles in low, then rakes from a different stance each time — a low sweep, an overhead chop, a crossed X, a spin on the shell, a leaping rake — and ends in a whirlpool turn, a water trail behind every rake.
// Lv3 Torrent Fury (→ → + O): twelve rakes from twelve stances, faster and harder each time, then a whirlpool slam; (the old Great Flood ritual: — crouched to gather the water, then raised on a column of water with the arms spread, thrown to either side, crossed and spun, turning with every surge, and the great wave thrown down with both claws.
Object.assign(POSES, {
  kpRlW: P(70, 30, 120, 30, 110, ...CL), kpRl: P(74, 18, 34, 62, 40, 92, -14, -30, -72), // the low sweep: a scuttling crouch, one claw dragged along the floor
  kpRh: P(0, 172, 176, 128, 150, 52, -12, -20, -50), kpRhW: P(-14, 176, 178, 150, 160, 40, 4, -34, -14), // the overhead chop: both claws high, then brought down
  kpRx: P(36, 108, 150, 150, 108, 60, -14, -24, -54), kpRxW: P(28, 40, 150, 40, 150, 60, -14, -24, -54), // the crossed X
  kpRsp: P(40, 120, 70, 120, 70, 50, -12, -20, -50), kpRlp: P(62, 104, 112, 100, 112, 52, -48, -40, -80), // spinning claws spread / the leaping rake
  kpRb: P(-24, 100, 130, 60, 30, 36, 6, -40, -18), kpRsd: P(50, 150, 40, 30, 120, 80, -12, -20, -64), // thrown back on the heel / a side rake from a deep stance
  kpFlA: P(0, 176, 178, 172, 176, 22, 3, -22, -8), kpFlL: P(14, 176, 170, 90, 60, 30, 4, -26, -10), kpFlR: P(14, 90, 60, 176, 170, 30, 4, -26, -10), // arms straight up / one high, one swept out
  kpFlX: P(-6, 150, 176, 176, 150, 26, 3, -22, -8), kpFlW: P(8, 100, 106, 100, 106, 30, 4, -30, -12), kpFlD: P(46, 60, 20, 60, 20, 58, -10, -30, -44), // crossed overhead / spread wide / both claws driven down
});
function kpKeyPose(f, mf, keys) { if (mf > keys[keys.length - 1][0] + 2) return null;
  for (let i = 0; i < keys.length; i++) if (mf <= keys[i][0]) { const p0 = i ? POSES[keys[i - 1][1]] : (f.prevPose || POSES.kIdle), f0 = i ? keys[i - 1][0] : 0; return lerpPose(p0, POSES[keys[i][1]], ease(clamp((mf - f0) / Math.max(1, keys[i][0] - f0), 0, 1))); }
  return POSES[keys[keys.length - 1][1]]; }
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (!mv || !f || f.key !== 'kappa') return mv;
  const TAU = Math.PI * 2, F = x => x.facing, of = mv.onFrame, drawFx0 = mv.drawFX, pf0 = mv.poseFn, H = mv.kHits, n = H ? H.length : 0, NO = id === 'kpRapids' ? 6 : id === 'kpGreatFlood' ? 13 : n, u = i => H[i >= NO - 1 ? n - 1 - (NO - 1 - i) : i].su - 1; // (1.7.16 longer supers: extra hits sit before the finisher; the stances stay keyed to the original ones, the last stance holds through them)
  const wake = (f2, dy, col) => { for (let q = 0; q < 3; q++) parts.push({ type: 'aura', x: f2.x - F(f2) * rnd(10, 40), y: GROUND - f2.y - dy + rnd(-8, 8), vx: -F(f2) * rnd(1, 3), vy: -rnd(0.2, 1.2), life: 14, max: 14, r: rnd(2, 4), col: col || '170,225,255' }); }; // (water streaming off the body)
  if (id === 'kpRapids' && n >= 6) {
    const keys = [[4, 'kpRlW'], [u(0) - 3, 'kpRlW'], [u(0), 'kpRl'], [u(1) - 2, 'kpRhW'], [u(1), 'kpRh'], [u(2) - 2, 'kpRxW'], [u(2), 'kpRx'], [u(3) - 2, 'kpRsp'], [u(3), 'kpRsp'], [u(4) - 2, 'kpRb'], [u(4), 'kpRlp'], [u(5) - 2, 'kpRsd'], [u(5), 'kpRsp'], [u(5) + 8, 'kpRsp']];
    mv.poseFn = (f2, mf) => { const p = kpKeyPose(f2, mf, keys); if (p) f2.animDX = mf > u(0) && mf <= u(5) + 6 ? F(f2) * 14 * Math.sin(mf * 0.9) : 0; return p || (pf0 ? pf0(f2, mf) : null); };
    mv.kRot = (f2, mf) => mf > u(0) - 2 && mf <= u(0) + 3 ? F(f2) * 0.18 : mf > u(1) - 3 && mf <= u(1) + 3 ? -F(f2) * 0.14 : mf > u(4) - 3 && mf <= u(4) + 5 ? -F(f2) * 0.45 * Math.sin(Math.PI * (mf - u(4) + 3) / 8) : 0; // (a lean into the low rake, back for the high, a pitch up for the leap)
    mv.kSpinH = (f2, mf) => mf > u(2) + 1 && mf < u(3) + 3 ? TAU * ease((mf - u(2) - 1) / (u(3) - u(2) + 1)) : mf > u(4) + 2 && mf <= u(5) + 6 ? TAU * 2 * ease((mf - u(4) - 2) / (u(5) - u(4) + 4)) : 0; // (a turn on the shell for the fourth, two whirlpool turns for the last)
    mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf < u(5) + 6) wake(f2, 40 + 50 * Math.abs(Math.sin(mf * 0.4)));
      for (let i = 0; i < NO; i++) if (mf === u(i)) { const ys = [30, 150, 90, 80, 150, 100][i], dx = F(f2) * 40; for (let q = 0; q < 5; q++) parts.push({ type: 'slashx', x: f2.x + dx + F(f2) * q * 12, y: GROUND - f2.y - ys, r: 10, life: 6, max: 6, col: '200,240,255', rot: (i % 2 ? -1 : 1) * (0.5 + i * 0.5) }); kpWater(f2.x + dx, GROUND - f2.y - ys, 3); } }; }
  if (id === 'kpGreatFlood' && n >= 13) { // Lv3 Torrent Fury: twelve rakes, each from another stance and faster and faster, turns on the shell between, then the whirlpool slam
    const SQ = ['kpRl', 'kpRh', 'kpRx', 'kpRsp', 'kpRlp', 'kpRsd', 'kpRb', 'kpFlL', 'kpFlR', 'kpFlX', 'kpRh', 'kpRl'], keys = [[4, 'kpRlW'], [u(0) - 3, 'kpRlW']]; for (let i = 0; i < 12; i++) keys.push([u(i), SQ[i]]); keys.push([u(12) - 3, 'kpFlA'], [u(12), 'kpFlD'], [u(12) + 10, 'kpFlD']);
    mv.poseFn = (f2, mf) => { const p = kpKeyPose(f2, mf, keys); if (p) f2.animDX = mf > u(0) && mf <= u(12) ? F(f2) * (8 + mf * 0.12) * Math.sin(mf * 1.1) : 0; return p || (pf0 ? pf0(f2, mf) : null); };
    mv.kRot = (f2, mf) => { for (let i = 0; i < 12; i++) if (mf > u(i) - 2 && mf <= u(i) + 2) return (i % 2 ? -1 : 1) * F(f2) * (0.12 + i * 0.015); return mf >= u(12) && mf < u(12) + 12 ? F(f2) * 0.3 * Math.sin(Math.PI * (mf - u(12)) / 12) : 0; }; // (leaning into each rake, harder as it goes; thrown forward with the slam)
    mv.kSpinH = (f2, mf) => { for (const [a2, b2] of [[2, 3], [5, 6], [8, 9]]) if (mf > u(a2) + 1 && mf < u(b2) - 1) return TAU * ease((mf - u(a2) - 1) / Math.max(1, u(b2) - u(a2) - 2)); return mf > u(10) + 1 && mf < u(12) - 2 ? TAU * 3 * ease((mf - u(10) - 1) / Math.max(1, u(12) - u(10) - 3)) : 0; }; // (a turn between rakes; three whirlpool turns into the slam)
    mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf < u(12) + 6) wake(f2, 30 + 60 * Math.abs(Math.sin(mf * 0.5)), mf > u(6) ? '255,235,170' : null); // (the water streaming off him turns golden as the fury builds)
      for (let i = 0; i < 12; i++) if (mf === u(i)) { const dx = F(f2) * 40; for (let q = 0; q < 3 + (i >> 1); q++) parts.push({ type: 'slashx', x: f2.x + dx + F(f2) * q * 12, y: GROUND - f2.y - 40 - ((i * 37) % 120), r: 10 + i, life: 6, max: 6, col: i > 6 ? '255,235,180' : '200,240,255', rot: (i % 2 ? -1 : 1) * (0.4 + i * 0.35) }); if (i > 6) game.shake = Math.max(game.shake, 2); }
      if (mf === u(12)) { for (let q = 0; q < 3; q++) parts.push({ type: 'ering', x: f2.x + F(f2) * 40, y: GROUND - f2.y - 110 + q * 20, r: 14, vr: 14, life: 16, max: 16, col: '210,240,255' }); game.shake = Math.max(game.shake, 10); } }; }
  // the rushes: two or three stances each, with a spray
  const S0 = H && H[0] ? H[0].su : 0, kp = (keys, extra) => { mv.poseFn = (f2, mf) => kpKeyPose(f2, mf, keys) || (pf0 ? pf0(f2, mf) : null); if (extra) extra(); };
  if (id === 'kpFrenzyRush') kp([[5, 'kpFrenzyW'], [S0 - 8, 'kpRl'], [S0 - 4, 'kpRxW'], [S0, 'kpFrenzy']], () => { mv.kRot = (f2, mf) => mf < S0 - 2 ? F(f2) * 0.14 * Math.sin(mf * 0.7) : 0; }); // (scuttling in with the body rocking, claws crossing as it lands)
  if (id === 'kpWaterCannon') kp([[4, 'kpCannonW'], [S0 - 6, 'kpFlW'], [S0 - 2, 'kpCannonW'], [S0 + 3, 'kpCannon']]); // (the arms spread to draw the water, then both hands cupped)
  if (id === 'kpBellySlide') kp([[3, 'kpSlideW'], [S0 - 6, 'kpRl'], [S0 - 2, 'kpSlideW'], [S0 + 3, 'kpSlide']], () => { mv.kRot = (f2, mf) => mf < S0 + 3 ? -F(f2) * 0.08 * Math.sin(mf * 0.8) : 0; });
  if (id === 'kpPounceLeap') kp([[3, 'kpRlW'], [S0 - 8, 'kpLeapW'], [S0 - 3, 'kpRlp'], [S0, 'kpLeap'], [S0 + 4, 'kpLeap']], () => { mv.kRot = (f2, mf) => mf > 3 && mf < S0 ? -F(f2) * 0.35 * Math.sin(Math.PI * (mf - 3) / (S0 - 3)) : 0; });
  return mv; }; }
