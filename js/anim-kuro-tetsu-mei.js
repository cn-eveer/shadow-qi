'use strict';
/* Fancier animation for Kuro (ninja), Tetsu (brawler) and Mei (staff): their ground supers (← ← + O Lv2, → → + O Lv3) and their → →/← ← techniques.
   Wraps kuroSeq after every style file (poseFn / kSpinH / kRot / animDX / drawFX are the shared hooks); animation only — hits, frames and boxes are untouched. */
Object.assign(POSES, {
  // ---- Kuro: the beasts (a wind-up and a strike for each) ----
  kmSnakeW: P(-12, 20,60, 0,50, 40,-20, -40,-60), kmSnake: P(54, 96,92, 80,100, 100,-10, -50,-90), // (coiled back / a long low darting lunge)
  kmHoundW: P(24, 160,170, 150,170, 70,-10, 10,-70), kmHound: P(14, 100,40, 80,20, 50,5, -60,-40), // (crossed overhead / the slash)
  kmRatW: P(64, 20,50, 40,80, 100,-40, 40,-110), kmRat: P(34, 70,30, 50,10, 92,80, -30,-70), // (flat to the floor / a low scurrying kick)
  kmBullW: P(-4, -30,20, -40,40, 60,0, -40,-20), kmBull: P(44, 96,100, 92,98, 66,2, -50,-70), // (shoulders drawn back / both palms driven in)
  kmCraneW: P(8, 40,60, 20,50, 40,0, -30,-30), kmCrane: P(-22, 130,120, 160,150, 150,150, -5,-15), // (a high kick, arms flung up)
  kmTigerW: P(-18, 170,176, 160,170, 40,4, -40,-14), kmTiger: P(46, 130,70, 110,50, 84,-10, -30,-80), // (claws raised / pounced down)
  kmHop: P(-20, 40,10, 30,20, 120,70, -10,-20), kmDragon: P(-6, 150,150, 130,140, 30,0, -40,-30), // (a rabbit's hop-kick / the dragon's rising slash)
  kmSideW: P(14, 60,100, 40,90, 40,0, -30,-20), kmSide: P(-30, 100,60, 80,40, 100,96, -20,-30), // (a side kick, leaning away)
  kmGoat: P(66, -20,40, -30,60, 60,0, -50,-40), kmMonkey: P(30, 120,70, 40,100, 100,-30, 20,-80), // (the ram's headbutt / the monkey's low claw)
  kmRooster: P(-8, 110,130, 80,150, 10,2, 100,10), kmDog: P(40, 90,20, -40,-30, 60,0, -60,-50), // (one knee up / the hound's low bite)
  // ---- Tetsu: rooted stances ----
  kmTHorseW: P(10, 30,60, 60,130, 80,-20, -50,-90), kmTElbow: P(14, 100,175, 60,110, 75,-5, -60,-70), // (horse stance, elbow driven forward)
  kmTPalm: P(20, 90,92, 20,60, 60,10, -55,-75), kmTShW: P(-10, -40,10, -30,20, 40,0, -40,-10), // (a palm / the shoulder drawn back)
  kmTSh: P(44, -30,-10, -40,-20, 68,4, -50,-60), kmTKneeW: P(-10, 100,120, 80,100, 120,60, -20,-10), // (the shoulder strike / a knee raised to stamp)
  kmTStomp: P(26, 80,60, 60,50, 60,2, -60,-65), kmTHookW: P(14, -10,30, 10,40, 70,0, -50,-50), // (the foot slammed down / a hook cocked)
  kmTUpper: P(-6, 150,160, 20,60, 70,0, -50,-60), kmTDeep: P(24, 90,90, 70,80, 100,-60, -80,-100), // (the rising elbow / a deep rooted horse)
  kmTCross: P(18, 95,95, 95,100, 70,0, -60,-70), kmTBack: P(10, 40,10, 90,95, 70,0, -50,-60), // (a double palm / a back-fist)
  // ---- Mei: the staff ----
  kmMSpinW: P(10, 100,70, -90,-60, 40,4, -40,-14), kmMOver: P(34, 120,60, 90,40, 60,8, -50,-40), kmMOverW: P(-18, 176,178, 165,175, 40,10, -30,-30),
  kmMLunge: P(34, 92,90, 80,90, 90,-5, -50,-95), kmMBack: P(-20, 90,90, 70,88, 40,6, -30,-14), kmMSplit: P(30, 100,100, 90,95, 90,0, -90,-80),
  kmMVaultK: P(-30, 150,160, 130,150, 100,30, 130,60), kmMLow: P(60, 70,30, 50,30, 100,-30, 20,-100),
});
// a keyframed pose through a super: [wind-up, strike] per hit (the strike lands on the hit's frame), the original run-in before the first wind-up
function kmSeqKeys(mv, H, pairs, tail) { const k = [];
  pairs.forEach(([w, s], i) => { const u = H[i].su - 1; k.push([u - 3, w], [u, s], [u + Math.max(1, H[i].act - 2), s]); }); if (tail) k.push([H[H.length - 1].su + H[H.length - 1].act + 4, tail]); return k; }
function kmPose(f, mf, keys, orig) { const k0 = keys[0][0];
  if (mf < k0 - 2) return orig ? orig(f, mf) : null; if (mf > keys[keys.length - 1][0] + 1) return orig ? orig(f, mf) : null;
  if (mf < k0) return lerpPose((orig && orig(f, mf)) || POSES[keys[0][1]], POSES[keys[0][1]], (mf - k0 + 2) / 2);
  for (let i = 1; i < keys.length; i++) if (mf <= keys[i][0]) return lerpPose(POSES[keys[i - 1][1]], POSES[keys[i][1]], ease(clamp((mf - keys[i - 1][0]) / Math.max(1, keys[i][0] - keys[i - 1][0]), 0, 1)));
  return POSES[keys[keys.length - 1][1]]; }
// a full turn (about the vertical) between two hits / a short tilt into each blow
const kmTurn = (H, a, b, mf, k = 1) => mf > H[a].su + 1 && mf < H[b].su - 2 ? k * Math.PI * 2 * ease((mf - H[a].su - 1) / Math.max(1, H[b].su - H[a].su - 3)) : 0;
const kmHitAt = (H, mf) => { for (let i = 0; i < H.length; i++) if (mf === H[i].su - 1) return i; return -1; };

{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments);
  const MY = { kLv2: 'ninja', kLv3: 'ninja', tLv2: 'brawler', tLv3: 'brawler', mLv2: 'staff', mLv3: 'staff' }; if (!mv || !f || MY[id] !== f.key) return mv;
  const H = mv.kHits, n = H.length, TAU = Math.PI * 2, F = x => x.facing, of = mv.onFrame, pf0 = mv.poseFn, dfx = mv.drawFX, u = i => H[i].su - 1, end = H[n - 1].su + H[n - 1].act + 4, lv3 = id.endsWith('3');
  let pairs, tail, spin = () => 0, rot = () => 0, dx = () => 0, hitFx;
  const burst = (x, y, col, k) => { parts.push({ type: 'ring', x, y, r: 6, vr: 4 + k, life: 12, max: 12, col }); for (let q = 0; q < 4 + k; q++) { const a = rnd(0, TAU); parts.push({ type: 'spark', x, y, vx: Math.cos(a) * rnd(1, 4), vy: Math.sin(a) * rnd(1, 4), life: 10, max: 10, col }); } };
  const hy = f2 => GROUND - f2.y - 100;
  switch (id) {
    case 'kLv2': // beast barrage: a shadow-fast dash, then snake, hound (a spin), rat, bull, crane — each its own stance, shadows trailing behind
      pairs = [['kmSnakeW', 'kmSnake'], ['kmHoundW', 'kmHound'], ['kmRatW', 'kmRat'], ['kmBullW', 'kmBull'], ['kmCraneW', 'kmCrane']]; tail = 'kmCraneW';
      spin = mf => kmTurn(H, 1, 2, mf) + kmTurn(H, 3, 4, mf, -1); rot = (f2, mf) => { const i = kmHitAt(H, mf); return F(f2) * ((mf >= u(2) - 3 && mf <= u(2) + 4) ? 0.25 : (mf >= u(4) - 3 && mf <= u(4) + 5) ? -0.2 : 0); };
      dx = (f2, mf) => F(f2) * (mf >= u(0) ? 14 * Math.sin((mf - u(0)) * 0.55) : 0); hitFx = (i, f2) => burst(f2.x + F(f2) * 60, hy(f2) + (i === 2 ? 50 : i === 4 ? -40 : 0), i % 2 ? '170,140,255' : '255,255,255', 2); break;
    case 'kLv3': // twelve beasts: rat, ox, tiger, rabbit, dragon, snake, horse, goat, monkey, rooster, dog, boar — a full turn every third beast, tilting into alternate blows
      pairs = [['kmRatW', 'kmRat'], ['kmBullW', 'kmBull'], ['kmTigerW', 'kmTiger'], ['kmCraneW', 'kmHop'], ['kmTigerW', 'kmDragon'], ['kmSnakeW', 'kmSnake'], ['kmSideW', 'kmSide'], ['kmBullW', 'kmGoat'], ['kmRatW', 'kmMonkey'], ['kmHoundW', 'kmRooster'], ['kmSnakeW', 'kmDog'], ['kmTigerW', 'kmCrane']]; tail = 'kmCraneW';
      spin = mf => kmTurn(H, 2, 3, mf) + kmTurn(H, 5, 6, mf, -1) + kmTurn(H, 8, 9, mf) + kmTurn(H, 10, 11, mf, -1);
      rot = (f2, mf) => { for (let i = 0; i < n; i++) if (mf >= u(i) - 3 && mf <= u(i) + 4) return F(f2) * (i % 2 ? -0.18 : 0.18) * Math.sin(Math.PI * clamp((mf - u(i) + 3) / 7, 0, 1)); return 0; };
      dx = (f2, mf) => F(f2) * (mf >= u(0) ? 10 * Math.sin((mf - u(0)) * 0.35) : 0); hitFx = (i, f2) => { burst(f2.x + F(f2) * 60, hy(f2) + (i % 3 === 0 ? 40 : -20), '190,150,255', i === n - 1 ? 8 : 1); if (i === n - 1) game.shake = Math.max(game.shake, 12); }; break;
    case 'tLv2': // rooted horse stances: elbow, deep palm, shoulder, the stamp (dust and a shock ring), a great double palm
      pairs = [['kmTHorseW', 'kmTElbow'], ['kmTDeep', 'kmTPalm'], ['kmTShW', 'kmTSh'], ['kmTKneeW', 'kmTStomp'], ['kmTHookW', 'kmTCross']]; tail = 'kmTDeep';
      rot = (f2, mf) => { for (let i = 0; i < n; i++) if (mf >= u(i) - 3 && mf <= u(i) + 5) return F(f2) * [0.05, 0.1, 0.22, 0.12, 0.08][i] * Math.sin(Math.PI * clamp((mf - u(i) + 3) / 8, 0, 1)); return 0; };
      dx = (f2, mf) => { for (let i = 0; i < n; i++) if (mf >= u(i) - 3 && mf <= u(i) + 4) return -F(f2) * (i === 2 ? 14 : 6) * Math.sin(Math.PI * clamp((mf - u(i) + 3) / 7, 0, 1)); return 0; };
      hitFx = (i, f2) => { burst(f2.x + F(f2) * 62, hy(f2) + (i === 1 ? 30 : 0), '255,225,120', i === 4 ? 6 : 2); if (i === 3) { dustAt(f2.x + F(f2) * 30, true); game.shake = Math.max(game.shake, 6); parts.push({ type: 'ering', x: f2.x + F(f2) * 30, y: GROUND - 6, r: 10, vr: 9, life: 14, max: 14, col: '255,220,130' }); } }; break;
    case 'tLv3': // twelve bajiquan blows: elbows, palms, shoulders, back-fists and stamps in turn, a turn on the heel mid-way, a huge rooted finish
      pairs = [['kmTHorseW', 'kmTElbow'], ['kmTHookW', 'kmTBack'], ['kmTDeep', 'kmTPalm'], ['kmTShW', 'kmTSh'], ['kmTKneeW', 'kmTStomp'], ['kmTHookW', 'kmTCross'], ['kmTKneeW', 'kmTUpper'], ['kmTHorseW', 'kmTElbow'], ['kmTShW', 'kmTSh'], ['kmTDeep', 'kmTCross'], ['kmTKneeW', 'kmTStomp'], ['kmTDeep', 'kmTCross']]; tail = 'kmTDeep';
      spin = mf => kmTurn(H, 3, 4, mf) + kmTurn(H, 7, 8, mf, -1);
      rot = (f2, mf) => { for (let i = 0; i < n; i++) if (mf >= u(i) - 3 && mf <= u(i) + 5) return F(f2) * (i % 3 === 0 ? 0.04 : i % 3 === 1 ? 0.16 : -0.1) * Math.sin(Math.PI * clamp((mf - u(i) + 3) / 8, 0, 1)); return 0; };
      dx = (f2, mf) => { for (let i = 0; i < n; i++) if (mf >= u(i) - 3 && mf <= u(i) + 4) return -F(f2) * (i % 3 === 1 ? 12 : 5) * Math.sin(Math.PI * clamp((mf - u(i) + 3) / 7, 0, 1)); return 0; };
      hitFx = (i, f2) => { burst(f2.x + F(f2) * 62, hy(f2), '255,225,120', i === n - 1 ? 9 : 2); if (i === 4 || i === 10 || i === n - 1) { dustAt(f2.x + F(f2) * 30, true); game.shake = Math.max(game.shake, i === n - 1 ? 14 : 6); parts.push({ type: 'ering', x: f2.x + F(f2) * 30, y: GROUND - 6, r: 10, vr: i === n - 1 ? 14 : 9, life: 16, max: 16, col: '255,220,130' }); } }; break;
    case 'mLv2': // thrust from a deep lunge, a spinning rising swing, an overhead slam, a low sweep, a vault into the final rise — cloud puffs around her
      pairs = [['thrustW', 'kmMLunge'], ['kmMSpinW', 'staffSwingUp'], ['kmMOverW', 'kmMOver'], ['kmMLow', 'staffSweep'], ['kmMBack', 'staffRise']]; tail = 'staffWhirl';
      spin = mf => kmTurn(H, 0, 1, mf); rot = (f2, mf) => { if (mf >= u(2) - 4 && mf <= u(2) + 3) return F(f2) * 0.22 * Math.sin(Math.PI * clamp((mf - u(2) + 4) / 7, 0, 1)); if (mf >= u(4) - 5 && mf <= u(4) + 6) return -F(f2) * 0.3 * Math.sin(Math.PI * clamp((mf - u(4) + 5) / 11, 0, 1)); return 0; };
      dx = (f2, mf) => F(f2) * (mf >= u(0) ? 12 * Math.sin((mf - u(0)) * 0.4) : 0); hitFx = (i, f2) => { burst(f2.x + F(f2) * 90, hy(f2) + (i === 3 ? 60 : i === 2 ? -10 : 0), '255,240,190', i === 4 ? 5 : 1); if (i === 2) dustAt(f2.x + F(f2) * 96, true); }; break;
    case 'mLv3': // the cloud whirl: a continuous spin of the staff — a turn between nearly every blow, low and high strikes alternating, vaults and splits, a rising finish
      pairs = [['staffJabW', 'kmMLunge'], ['thrustW', 'thrust'], ['staffJabW', 'kmMLunge'], ['thrustW', 'thrust'], ['staffJabW', 'kmMLunge'], ['thrustW', 'thrust'], ['kmMSpinW', 'staffSwing'], ['kmMSpinW', 'staffSwingUp'], ['kmMOverW', 'kmMOver'], ['kmMSpinW', 'staffSweep'], ['staffSwingUp', 'staffUp'], ['kmMBack', 'staffRise']]; tail = 'staffWhirl'; // (1.7.16 Cloud Dragon Barrage: six thrusts, five whirls, the rising dragon)
      spin = mf => kmTurn(H, 6, 7, mf) + kmTurn(H, 8, 9, mf, -1) + kmTurn(H, 10, 11, mf);
      rot = (f2, mf) => { for (let i = 0; i < n; i++) if (mf >= u(i) - 4 && mf <= u(i) + 5) return F(f2) * [0, 0.04, 0, 0.04, 0, 0.04, 0.1, 0.1, 0.22, -0.15, 0.1, -0.3][i] * Math.sin(Math.PI * clamp((mf - u(i) + 4) / 9, 0, 1)); return 0; };
      dx = (f2, mf) => F(f2) * (mf >= u(0) ? 14 * Math.sin((mf - u(0)) * 0.3) : 0); hitFx = (i, f2) => { burst(f2.x + F(f2) * 90, hy(f2) + (i % 2 ? 50 : -10), '255,240,190', i === n - 1 ? 8 : 1); if (i === n - 1) game.shake = Math.max(game.shake, 12); }; break;
  }
  const keys = kmSeqKeys(mv, H, pairs, tail); mv.poseFn = (f2, mf) => kmPose(f2, mf, keys, pf0); mv.kSpinH = (f2, mf) => spin(mf); mv.kRot = (f2, mf) => rot(f2, mf);
  mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); f2.animDX = mf > end + 6 ? 0 : dx(f2, mf) * (mf > end ? Math.max(0, 1 - (mf - end) / 6) : 1);
    const i = kmHitAt(H, mf + 1); if (i >= 0) hitFx(i, f2); // (the blow's flash as it lands)
    if (f2.key === 'ninja' && mf % 2 === 0 && mf >= 3 && mf < end) { (f2.kmGhost = f2.kmGhost || []).unshift({ x: f2.x + (f2.animDX || 0), p: f2.pose, y: f2.y, sp: mv.kSpinH(f2, mf) }); f2.kmGhost.length = Math.min(f2.kmGhost.length, 3); } // (shadows left behind)
    if (f2.key === 'staff' && mf % 3 === 0 && mf < end) parts.push({ type: 'smoke', x: f2.x + rnd(-40, 40), y: GROUND - f2.y - rnd(0, 60), vx: -F(f2) * 0.5, vy: -0.3, r: rnd(6, 11), vr: 0.3, life: 20, max: 20, col: '255,250,235' }); // (cloud puffs)
    if (f2.key === 'brawler' && mf % 3 === 0 && mf < end) parts.push({ type: 'aura', x: f2.x + rnd(-24, 24), y: GROUND - f2.y - rnd(10, 110), vx: 0, vy: -rnd(1, 2.4), life: 16, max: 16, r: rnd(2, 4), col: '255,215,110' }); }; // (qi rising off his rooted body)
  mv.drawFX = (f2, o2) => { if (dfx) dfx(f2, o2); if (f2.key === 'ninja' && f2.kmGhost && f2.mf < end + 4) f2.kmGhost.forEach((g, k) => { if (!g.p) return; // (the afterimages)
      drawBody(f2.key, g.p, g.x - F(f2) * (k + 1) * 10, GROUND - g.y, F(f2), f2.hipUp, { scale: f2.ch.scale, alpha: 0.28 - k * 0.07, tint: '#7a5cff' }); }); };
  return mv; }; }
