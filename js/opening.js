'use strict';
/* ================= render loop ================= */
/* ================= opening movie (drawn in-engine, Smash Bros style) ================= */
// Timeline in frames (60 per second): a short cold open, real CPU-vs-CPU fights filmed (the two newest fighters among them), then everyone together and the logo.
const OP_ROSTER = [
  { key: 'ninja', pose: ['dash', 'uppercutW', 'uppercut'], col: '150,110,230' },
  { key: 'brawler', pose: ['charge', 'palmW', 'blast'], col: '110,220,255' },
  { key: 'staff', pose: ['idleB', 'slamW', 'staffSlam'], col: '255,200,90' },
  { key: 'psychic', pose: ['idleL', 'psyCast', 'psyPush'], col: '255,140,230' },
  { key: 'paladin', pose: ['pCounter', 'pThrustW', 'pThrust'], col: '170,215,255' },
  { key: 'kappa', pose: ['kIdle', 'kToss', 'kThrow'], col: '120,220,200' },
  { key: 'gunman', pose: ['gIdle', 'gAim', 'gTwin'], col: '255,200,120' },
  { key: 'salary', pose: ['sIdle', 'charge', 'win'], col: '200,205,225' },
  { key: 'alchemist', pose: ['alIdle', 'hoThrowW', 'hoThrow'], col: '255,200,120' },
  { key: 'kagu', pose: ['kgIdle', 'kgIai', 'kgIaiCut'], col: '255,140,60' },
  { key: 'mirai', pose: ['mrIdle', 'mrVxW', 'mrVx'], col: '110,225,255' },
  { key: 'tamer', pose: ['urIdle', 'urCallW', 'urCall'], col: '140,210,245' },
  { key: 'miles', pose: ['mlIdle', 'mlSet', 'mlChop'], col: '170,230,255' },
].filter(c => !HIDDEN_CHARS.has(c.key));
const OP_PRO = 56, OP_GRID = 190, OP_NEW = 170, OP_CUT = 150; // OP_GRID: the nine fighters' moments, all at once, 3×3 · OP_NEW: a new fighter's spotlight · OP_CUT: one fighter's moment (opCut)
// the two newest fighters get a spotlight of their own, then a real CPU-vs-CPU fight filmed (the actual game; each fight has a fixed random seed, so it is the same fight every time:
// the seeds were picked by sweeping many matches for the ones with the most going on, see tools/op-seeds.js). from: steps to fast-forward before the camera starts; len: frames filmed
const OP_DEMO = { mirai: [{ i: 7 }], tamer: [{ i: 0 }], miles: [{ i: 4 }, { i: 5 }], kagu: [{ i: 5 }] }; // (no supers in the showcases: a combo, a bounce and a juggle, picked from the sample combos)
const OP_MATCHES = [
  { a: 'kagu', b: 'alchemist', seed: 17, from: 0, len: 310, intro: 'kagu', pas: true, demo: OP_DEMO.kagu }, { a: 'mirai', b: (DEMO_VS.mirai || 'ninja'), seed: 14, from: 0, len: 290, intro: 'mirai', pas: true, demo: OP_DEMO.mirai }, { a: 'tamer', b: (DEMO_VS.tamer || 'ninja'), seed: 21, from: 0, len: 330, intro: 'tamer', pas: true, demo: OP_DEMO.tamer }, { a: 'miles', b: 'ninja', seed: 33, from: 0, len: 560, intro: 'miles', pas: true, demo: OP_DEMO.miles }].filter(m => !HIDDEN_CHARS.has(m.a) && !HIDDEN_CHARS.has(m.b));
const OP_NTH = { kagu: ['THE TENTH WARRIOR', '十人目の戦士'], mirai: ['THE ELEVENTH WARRIOR', '十一人目の戦士'], tamer: ['THE TWELFTH WARRIOR', '十二人目の戦士'], miles: ['THE THIRTEENTH WARRIOR', '十三人目の戦士'] };
const OP_NEWS = { head: () => L('A NEW CHALLENGER!', '新たな挑戦者、参戦！'), sub: key => L(...(OP_NTH[key] || ['A NEW WARRIOR', '新たな戦士'])), badge: () => L('NEW!', '新登場') };
const OP_OLD = OP_ROSTER.filter(r => r.key !== 'kagu' && r.key !== 'mirai' && r.key !== 'tamer' && r.key !== 'miles'); // the nine who were here before
const OP_SEG = []; { let s0 = OP_PRO; const add = (t, len, o) => { OP_SEG.push({ t, s0, len, ...o }); s0 += len; };
  add('grid', OP_GRID); OP_MATCHES.forEach((m, mi) => { if (m.intro) add('intro', OP_NEW, { key: m.intro, mi }); add('match', m.len, { mi }); }); OP_SEG.end = s0; }
const OP_GROUP = OP_SEG.end, OP_END = OP_GROUP + 260;
function opSegAt(t) { for (const g of OP_SEG) if (t >= g.s0 && t < g.s0 + g.len) return { g, k: t - g.s0 }; return null; }
function opRand() { let t = (OP.rs = (OP.rs + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; } // (the fighters' choices come from this: see opening-seed.js)
function opSim() { // one game step of a filmed fight, on its own clock and its own random stream, so the fight is the same wherever it runs
  game.freeze = Math.min(game.freeze, 2); const g0 = globalT, l0 = game.lite, m0 = game.liteM; globalT = OP.gt++; game.lite = game.liteM = false; game.mode = 'fight'; OP.sim = true; // (a slow screen's lighter drawing must not change the fight: the particle cap is part of it) // (short hit-stops only: in a movie a long one reads as a stutter)
  if (OP.dc) OP.dc.pre();
  try { fightTick(); } finally { OP.sim = false; game.mode = 'opening'; globalT = g0; game.lite = l0; game.liteM = m0; }
  if (OP.dc && OP.dc.cut && OP.m >= 0 && !OP.prep) { OP.dc.cut = false; OP.z = null; OP.cx = null; OP.cy = null; OP.cam = null; OP.pcam = null; OP.punch = 0; for (const f of fighters) f.tw = null; opCamUpdate(); }
}
let OP_URU = null; // (the group shot and the spotlight have no fighter to read: a stand-in, so Uru sits on Don with his friends)
function opPrepMatch(m) { // set up the real game behind the scenes for a match (the fast-forward to its best part comes after: opRunUp)
  OP.prep = { m, n: 0 }; OP.muted = true; OP.rs = m.seed >>> 0; OP.gt = 0;
  game.p1Char = m.a; game.p2Char = m.b; startMatch(false, true);
  if (m.pas) { fighters[1].ctrl = new Dummy(); game.dummyMode = 'stand'; } // (the newcomer's showcase: the other one just stands there, so every hit lands)
  OP.dc = null; if (m.demo) { OP.dc = new OpDemoCtrl(m.demo); fighters[0].ctrl = OP.dc; fighters[1].ctrl = new Dummy(); game.dummyMode = 'stand'; }
  game.mode = 'opening'; updateTbar(); ov.hidden = true;
  for (const f of fighters) { f.meter = f.ch.meterMax || 100; if (m.hp) f.hp = f.dispHp = m.hp; } // (full gauges, so supers show up; the finale starts worn down so it ends in a K.O.)
  game.phase = 'fight'; game.phaseT = 0; game.frame = 0; rngState = (Math.imul(m.seed, 2654435761) ^ 0x9E3779B9) >>> 0; // (skip the round intro nobody sees)
  OP.muted = false;
}
function opRunUp(max) { // fast-forward the prepared match to where the camera starts, at most `max` steps now (so it can be spread over frames)
  const p = OP.prep; OP.muted = true; let k = 0;
  while (k++ < max && p.n < p.m.from) { opSim(); p.n++; }
  OP.muted = false; return p.n >= p.m.from;
}
function opStartMatch(i) {
  const m = OP_MATCHES[i];
  if (!OP.prep || OP.prep.m !== m) opPrepMatch(m);
  opRunUp(1e9);
  for (const q of parts) q.old = true; // (the fast-forward's particles are never seen: hidden, not removed, so the fight stays exactly the same)
  OP.prep = null; OP.m = i; OP.z = null; OP.cx = null; OP.cy = null; OP.cam = null; OP.pcam = null; OP.punch = 0; OP.lastHp = [fighters[0].hp, fighters[1].hp];
  for (const f of fighters) f.tw = null; // (the first frame: nothing to blend from)
  opCamUpdate();
}
function opCamUpdate() { // once per game step: where the camera wants to be (close, punching in on the big moments, always keeping BOTH fighters in shot), eased toward it
  const [a, b] = fighters, pas = OP_MATCHES[OP.m] && OP_MATCHES[OP.m].pas, zt = game.superFlash || OP.punch > 0 ? (pas ? 2.5 : 1.95) : (pas ? 2.0 : 1.5);
  const wide = a.state === 'attack' && a.move && /^sm(Angel|Devil)$/.test(a.move.id || '') ? 120 : 0; // (a possession: room for the spirits on both sides)
  const minX = Math.min(a.x, b.x) - 80 - wide, maxX = Math.max(a.x, b.x) + 80 + wide;
  const poss = a.state === 'attack' && a.move && (a.move.id === 'smAngel' || a.move.id === 'smDevil') && a.mf < 54;
  const topY = poss ? GROUND - 360 : GROUND - Math.max(a.y + 200 * a.ch.scale, b.y + 200 * b.ch.scale) - 24, botY = GROUND + 16;
  const zFit = Math.min(W / (maxX - minX), (H - 80) / (botY - topY)), zWant = Math.max(1, Math.min(zt, zFit));
  OP.z = (OP.z || zWant) + (zWant - (OP.z || zWant)) * 0.2; const z = Math.min(OP.z, zFit < 1 ? 1 : zFit + 0.001);
  const cxT = clamp((minX + maxX) / 2, W / 2 / z, W - W / 2 / z), cyT = clamp((topY + botY) / 2, H / 2 / z, H - H / 2 / z);
  OP.cx = OP.cx == null ? cxT : OP.cx + (cxT - OP.cx) * 0.25; OP.cy = OP.cy == null ? cyT : OP.cy + (cyT - OP.cy) * 0.25;
  OP.pcam = OP.cam || null;
  OP.cam = { z, mx: clamp(OP.cx, W / 2 / z, W - W / 2 / z), my: clamp(OP.cy, H / 2 / z, H - H / 2 / z) };
  if (!OP.pcam) OP.pcam = OP.cam;
}
function opRenderMatch(i, k) { // the live game, filmed: zoomed in on the fight, letterboxed, a name plate for each fighter, and the hit counter
  const m = OP_MATCHES[i], ra = OP_ROSTER.find(q => q.key === m.a), rb = OP_ROSTER.find(q => q.key === m.b);
  if (!OP.cam) opCamUpdate();
  const A = RENDER_ALPHA, c0 = OP.pcam, c1 = OP.cam; // drawn in between the last two game steps (smooth on 90–144 Hz screens)
  const z = lerp(c0.z, c1.z, A), mx = lerp(c0.mx, c1.mx, A), my = lerp(c0.my, c1.my, A), sh = game.shake * 0.5; // (half the shake: the camera already punches in)
  const held = tweenFighters(A);
  ctx.save(); ctx.translate(sh ? vrnd(-sh, sh) : 0, sh ? vrnd(-sh, sh) * 0.6 : 0);
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-mx, -my);
  ctx.drawImage(bg, 0, 0, W, H);
  if (game.superFlash) drawSuperFX(false);
  for (const f of fighters) if (!f.hidden && !f.shadow) drawShadow(f.x, f.y, f.ch.scale);
  const behind = t => t === 'clone' || t === 'decoy' || t === 'guardShadow';
  drawProjs(projs.filter(p => behind(p.type) || p.coreBeam));
  for (const f of fighters) if (f.golem && typeof drawGolemBack === 'function') drawGolemBack(f);
  if (typeof knBack === 'function') for (const f of fighters) knBack(f); // (Kanade's band-mates and stage, behind everyone)
  for (const f of fighters) if (f.spirit) { if (f.alt) drawInAltHue(() => drawSpirit(f)); else drawSpirit(f); } // Kuro's spirit animals, behind everyone (the second fighter's in another hue)
  for (const f of [...fighters].sort((p, q) => (p.state === 'attack' ? 1 : 0) - (q.state === 'attack' ? 1 : 0))) drawFighter(f);
  for (const f of fighters) if (f.golem) drawGolemFront(f); // (Magnum Opus: the stones flying onto them, and the shell of rock)
  if (typeof knFront === 'function') for (const f of fighters) knFront(f); // (Kanade's sounds, and whoever he put to sleep)
  drawFlood(); // (the Great Flood's water shows in the reel too)
  drawProjs(projs.filter(p => !behind(p.type) && !p.coreBeam));
  drawParts();
  ctx.restore();
  untweenFighters(held); // (back to where the game has them)
  if (game.superFlash) drawSuperFX(true);
  // a name plate in each corner (slanted, in the fighter's colour); the newcomer's wears a NEW badge
  const tk = ease(k / 14), plate = (r, key, left) => {
    ctx.save(); ctx.translate((left ? -1 : 1) * 300 * (1 - tk), 0); ctx.fillStyle = `rgba(${r.col},0.88)`; ctx.beginPath();
    if (left) { ctx.moveTo(0, H - 96); ctx.lineTo(300, H - 96); ctx.lineTo(272, H - 48); ctx.lineTo(0, H - 48); } else { ctx.moveTo(W, H - 96); ctx.lineTo(W - 300, H - 96); ctx.lineTo(W - 272, H - 48); ctx.lineTo(W, H - 48); }
    ctx.closePath(); ctx.fill(); opBigText(nm(CHARS[key]).toUpperCase(), left ? 22 : W - 22, H - 62, 28, '#ffffff', 1, left ? 'left' : 'right', true);
    if (key === 'kagu' || key === 'mirai' || key === 'tamer' || key === 'miles') opNewBadge(left ? 290 : W - 290, H - 104, 0.9, 1, left ? 0.22 : -0.22);
    ctx.restore(); };
  plate(ra, m.a, true); plate(rb, m.b, false);
  if (game.superFlash && game.superFlash.f) { const r = OP_ROSTER.find(q => q.key === game.superFlash.f.key); if (r) { opSpeedLines(r.col, 0.5, game.superFlash.f.facing > 0 ? 1 : -1, 18); opBigText(L('SUPER!', '超必殺！'), W / 2, H - 80, 46, '#ffd23f', 1, 'center', true); } }
  { const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); } // a vignette: the eye goes to the action
  const cb = game.combo;
  if (cb && cb.n >= 2) { const lf = cb.side === 0, x = lf ? 40 : W - 40, al = lf ? 'left' : 'right'; opBigText(L(`${cb.n} HITS`, `${cb.n} ヒット`), x, 92, 40, '#ffd23f', 1, al, true); opBigText(L('COMBO', 'コンボ'), x, 124, 16, '#ffffff', 1, al); }
  if (k < 12) { // the cut: slanted panels in the colour of the match's first fighter slash away
    const e = easeIn(k / 12); ctx.save(); // starts covering the frame, then whips away
    for (let q = 0; q < 3; q++) { const off = e * (W + 400) * (1 + q * 0.25); ctx.fillStyle = q === 1 ? 'rgba(255,255,255,.9)' : `rgba(${ra.col},${0.95 - q * 0.2})`;
      ctx.beginPath(); ctx.moveTo(-200 + off + q * 60, 0); ctx.lineTo(W + 200 + off + q * 60, 0); ctx.lineTo(W + off + q * 60, H); ctx.lineTo(-400 + off + q * 60, H); ctx.closePath(); ctx.fill(); }
    ctx.restore(); if (k < 3) opFlash(0.7 - k * 0.2);
  }
}
const OP = { t: 0, m: -1, muted: false, rs: 1, gt: 0, sim: false };
function warmOpening() { // prepare the opening's titles ahead of time, a few per frame, so none is drawn for the first time mid-movie
  if (OP.warm) return; OP.warm = true;
  let jobs; try { // (if the titles can't be listed, the movie still starts: the warm-up only saves a stutter)
  const line = L('THIRTEEN WARRIORS. ONE STAGE.', '十三人の戦士、ひとつの舞台。'), tag = L('THIRTEEN WARRIORS. ONE STAGE.', '十三人の戦士。ひとつの舞台。');
  jobs = [['SHADOW', 84, '#ffffff', false], ['✕', 72, '#ff6b8a', false], ['QI', 84, '#ffffff', false],
    [tag, 24, '#ffd27a', false], [L('SUPER!', '超必殺！'), 48, '#ffd23f', true], [L('PRESS ENTER', 'Enterキーで開始'), 20, '#ffffff', false], [L('TAP TO START', 'タップで開始'), 20, '#ffffff', false],
    ...OP_ROSTER.map(r => [nm(CHARS[r.key]).toUpperCase(), 28, '#ffffff', true]),
    ...OP_ROSTER.flatMap(r => [[nm(CHARS[r.key]), L(86, 72), '#ffffff', true], [L(CHARS[r.key].title, CHARS[r.key].titleJa).toUpperCase(), 24, `rgb(${r.col})`, false]]),
    [OP_NEWS.head(), L(56, 48), '#ffffff', true], ...['kagu', 'mirai', 'tamer', 'miles'].map(k => [OP_NEWS.sub(k), 24, '#ffd27a', false]), [OP_NEWS.badge(), L(20, 15), '#ffffff', true]];
  for (let n = 2; n <= 24; n++) jobs.push([L(`${n} HITS`, `${n} ヒット`), 40, '#ffd23f', true]);
  jobs.push([L('COMBO', 'コンボ'), 16, '#ffffff', false]);
  jobs.push(() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.font = `18px ${HUD}`; x.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹᚺ', 0, 20); }); // the prologue's runes (the browser has to find a font for them)
  jobs.push(() => { ctx.save(); ctx.globalAlpha = 0.004; ctx.drawImage(bg, 0, 0, 2, 2); ctx.restore(); }); // the stage picture, sent to the graphics card once before the first clip needs it
  } catch (e) { OP.ready = true; return; }
  const t0 = performance.now(); let i = 0;
  const next = () => { // one title per frame; the movie's clock waits until they're all ready (2 seconds at most)
    if (i < jobs.length && performance.now() - t0 < 2000) { const j = jobs[i++]; try { if (typeof j === 'function') j(); else textBitmap(...j); } catch (e) {} requestAnimationFrame(next); } else OP.ready = true;
  };
  requestAnimationFrame(next);
}
const warmWhenLoaded = () => { if (document.fonts && document.fonts.ready) document.fonts.ready.then(warmOpening); else warmOpening(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', warmWhenLoaded); else warmWhenLoaded(); // (only once every script has run: the titles need every fighter, and Hohen's are in alchemist.js, loaded after this file)
function startOpening() { warmOpening();
  if (game.mode !== 'opening') OP.save = { p1: game.p1Char, p2: game.p2Char }; // the footage borrows the fighter picks; put them back afterwards
  initAudio(); game.mode = 'opening'; OP.t = 0; OP.m = -1; OP.prep = null; ov.hidden = true; ov.innerHTML = '';
  try { localStorage.setItem('sq-opening', '1'); } catch (e) {}
}
function endOpening() { if (game.mode !== 'opening') return; game.demoUpto = null; if (OP.save) { game.p1Char = OP.save.p1; game.p2Char = OP.save.p2; } game.demo = false; game.training = false; game.watch = false; showMenu(); }
function skipOpening() { if (OP.t < OP_GROUP) { OP.t = OP_GROUP; OP.m = -1; OP.prep = null; } else if (OP.t > OP_GROUP + 110) endOpening(); }
function openingTick() { // the sound cues of the movie, and the step of the fight being filmed
  if (!OP.ready) return; // (still preparing the titles: the movie hasn't started)
  const t = ++OP.t;
  if (t === 1) sfx('charge');
  if (t === 6) sfx('hitH');
  if (t > 8 && t <= 8 + OP_ROSTER.length * 3 && (t - 8) % 3 === 0) sfx('select'); // the runes light up, one for each fighter
  if (t === OP_PRO - 12) sfx('super');
  const sg = opSegAt(t); OP.m = sg && sg.g.t === 'match' ? sg.g.mi : -1;
  if (sg && sg.g.t === 'grid') { const k = sg.k; if (k === 0) sfx('swing'); if (k === 68 || k === 80 || k === 92) sfx('hitH'); if (k === 74) sfx('select'); }
  else if (sg && sg.g.t === 'intro') { const nk = sg.k, m = OP_MATCHES[sg.g.mi]; // a new fighter's spotlight: its cues, and the fight set up a little at a time behind it
    if (nk === 1) sfx('super'); if (nk === 7) { sfx('hitH'); sfx('break'); } if (nk === 15) sfx('select');
    if (nk === 52) sfx('rise'); if (nk === 80) { if (sg.g.key === 'kagu') { sfx('slash'); sfx('hitH'); } else { sfx('land'); sfx('swing'); } } if (nk === 96) sfx('hitH'); if (nk === 108) sfx('select');
    if (!OP.prep || OP.prep.m !== m) opPrepMatch(m); opRunUp(8);
  } else if (sg) { const mi = sg.g.mi, m = OP_MATCHES[mi]; if (OP.mCur !== mi || sg.k === 0) { opStartMatch(mi); OP.mCur = mi; }
    if (sg.k === 0) sfx('swing');
    const [a, b] = fighters; if (a.hp < OP.lastHp[0] - 30 || b.hp < OP.lastHp[1] - 30) OP.punch = 18; OP.lastHp = [a.hp, b.hp]; // a heavy hit: the camera punches in
    if (game.superFlash) OP.punch = 20;
    if (OP.punch > 0) OP.punch--;
    if (game.phase === 'fight' || game.phase === 'ko') opSim(); // (after the K.O. blow it holds on the last picture: no round-end screens)
    opCamUpdate();
  }
  if (t >= OP_PRO - 40 && t < OP_PRO + OP_GRID) { if (!OP.prep || OP.prep.m !== OP_MATCHES[0]) opPrepMatch(OP_MATCHES[0]); opRunUp(8); } // the first fight is set up a little at a time during the cold open and the grid, not all in one frame
  if (t === OP_GROUP + 2) sfx('rise');
  if (t > OP_GROUP && (t - OP_GROUP) % 9 === 6 && t - OP_GROUP < 80) sfx('hitH'); // each fighter lands
  if (t === OP_GROUP + 86) { sfx('super'); sfx('ko'); }
  if (t >= OP_END + 420) endOpening(); // nobody pressed anything: go on to the title screen
}
const ease = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3), easeIn = x => Math.pow(clamp(x, 0, 1), 3);
let OP_MILES = null;
function opPose(key, pose, x, y, facing, o = {}) { const p = typeof pose === 'string' ? POSES[pose] : pose; const keep = NF.cur; if (key === 'miles' && !keep) NF.cur = OP_MILES || (OP_MILES = { key: 'miles', x: 0, y: 0, vx: 0, vy: 0, facing: 1, state: 'stand', mf: 0, kAwake: 400, alt: false, hipUp: 56, move: null }); /* (his boots glow, as in Top Pace) */ if (key === 'tamer' && !keep) NF.cur = OP_URU || (OP_URU = { key: 'tamer', x: 0, y: 0, vx: 0, vy: 0, facing: 1, state: 'stand', mf: 0, kAwake: 0, alt: false, hipUp: 56, move: null }); try { drawBody(key, p, x, y, facing, hipFor(p), o); } finally { NF.cur = keep; } }
function opSpeedLines(col, a, dir = -1, n = 26) { // streaks racing across the screen
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const y = (i * 97 + 31) % H, len = 120 + (i * 53) % 260, sp = 26 + (i % 5) * 9, x = ((i * 211 + globalT * sp) % (W + len)) - len;
    ctx.strokeStyle = `rgba(${col},${a * (0.25 + (i % 3) * 0.15)})`; ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath(); ctx.moveTo(dir < 0 ? W - x : x, y); ctx.lineTo(dir < 0 ? W - x - len : x + len, y); ctx.stroke();
  }
  ctx.restore();
}
// big titles are drawn once into a small image and reused: drawing large text (Japanese especially) straight onto the
// canvas makes the browser rasterize the glyphs anew at every size, which stalled the opening for a moment
const TEXT_CACHE = new Map();
function textBitmap(txt, size, col, italic) {
  const q = Math.max(8, Math.round(size / 4) * 4), key = txt + '|' + q + '|' + col + '|' + (italic ? 1 : 0); // (made at the resolution of the moment and reused even if it drops later)
  let b = TEXT_CACHE.get(key); if (b) return b;
  if (TEXT_CACHE.size > 160) TEXT_CACHE.clear();
  const c = document.createElement('canvas'), x = c.getContext('2d'), font = `${italic ? 'italic ' : ''}${q}px ${HUD}`;
  x.font = font; const pad = q * 0.3, w = x.measureText(txt).width + pad * 2, h = q * 1.7;
  c.width = Math.max(1, Math.ceil(w * DPR)); c.height = Math.ceil(h * DPR); x.scale(DPR, DPR);
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = q / 7; x.strokeStyle = 'rgba(10,6,24,.9)';
  x.strokeText(txt, w / 2, h / 2); x.fillStyle = col; x.fillText(txt, w / 2, h / 2);
  b = { c, w, h, q, pad }; TEXT_CACHE.set(key, b); return b;
}
function opBigText(txt, x, y, size, col, a = 1, align = 'center', italic = false) {
  if (a <= 0) return;
  const b = textBitmap(String(txt), size, col, italic), k = size / b.q, w = b.w * k, h = b.h * k;
  const left = align === 'left' ? x - b.pad * k : align === 'right' ? x - w + b.pad * k : x - w / 2;
  ctx.save(); ctx.globalAlpha = a; ctx.drawImage(b.c, left, y - h / 2, w, h); ctx.restore();
}
function opFlash(a) { if (a > 0) { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(0, 0, W, H); } }
function opShock(x, y, r, col, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${col},${a})`; ctx.lineWidth = 6 * a + 1; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.35, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
function opBurst(x, y, r, col, a) { // rays bursting from a point
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 18; i++) { const an = i * Math.PI / 9 + globalT * 0.01; ctx.strokeStyle = `rgba(${col},${a * 0.6})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r * 0.3, y + Math.sin(an) * r * 0.3); ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); ctx.stroke(); }
  const g = ctx.createRadialGradient(x, y, 2, x, y, r * 0.6); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 0.6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function opBackdrop(col, k) { // a dark sky washed with the fighter's colour, and a diagonal band behind the name
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#07051a'); g.addColorStop(0.55, `rgba(${col},0.35)`); g.addColorStop(1, '#0b0820');
  ctx.fillStyle = '#07051a'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const off = (1 - ease(k / 18)) * 600;
  ctx.fillStyle = `rgba(${col},0.55)`; ctx.beginPath(); ctx.moveTo(W * 0.48 + off, 0); ctx.lineTo(W + off, 0); ctx.lineTo(W * 0.72 + off, H); ctx.lineTo(W * 0.2 + off, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.moveTo(W * 0.55 + off, 0); ctx.lineTo(W * 0.6 + off, 0); ctx.lineTo(W * 0.32 + off, H); ctx.lineTo(W * 0.27 + off, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, H - 70, W, 70);
}
function opCut(r, k) { // one fighter's moment: entrance, wind-up, the signature strike, name slammed across the screen
  const ch = CHARS[r.key], col = r.col, gy = H - 90;
  opBackdrop(col, k);
  opSpeedLines(col, k < 60 ? 1 : 0.5, -1);
  const zoom = 1.35 - 0.2 * ease(k / OP_CUT), cx = 330, cy = gy - 100;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);
  const enter = ease(k / 30), x = lerp(-140, 300, enter);
  const ph = k < 40 ? 0 : k < 62 ? 1 : 2, pk = ph === 0 ? 1 : ph === 1 ? (k - 40) / 22 : (k - 62) / 8;
  const pose = ph === 0 ? POSES[r.pose[0]] : lerpPose(POSES[r.pose[ph - 1]], POSES[r.pose[ph]], clamp(pk, 0, 1));
  let y = gy, o = { aura: k > 30 };
  if (r.key === 'ninja') { // a shadow dash with clones behind him, then the rising slash
    for (let i = 3; i >= 1; i--) opPose('ninja', pose, x - i * 46 * (k < 40 ? 1 : 0.4), gy, 1, { tint: SHADOW_TINT, alpha: 0.18 * (4 - i) });
    if (k >= 62 && k < 90) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(200,170,255,${1 - (k - 62) / 28})`; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(x + 40, gy - 110, 120, Math.PI * 0.75, Math.PI * 1.9); ctx.stroke(); ctx.restore(); }
  }
  if (r.key === 'brawler' && k > 20 && k < 62) for (let i = 0; i < 10; i++) { const an = i * 0.63 + k * 0.2, rr = 90 - (k - 20) * 1.6; ctx.fillStyle = 'rgba(125,235,255,.8)'; ctx.beginPath(); ctx.arc(x + 20 + Math.cos(an) * rr, gy - 110 + Math.sin(an) * rr, 3, 0, Math.PI * 2); ctx.fill(); }
  if (r.key === 'brawler' && k >= 62) { const a = clamp(1 - (k - 100) / 40, 0, 1), L = Math.min(900, (k - 62) * 60); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, gy - 150, 0, gy - 70); g.addColorStop(0, 'rgba(125,235,255,0)'); g.addColorStop(0.5, `rgba(220,250,255,${a})`); g.addColorStop(1, 'rgba(125,235,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x + 70, gy - 150, L, 80); ctx.restore(); opBurst(x + 80, gy - 110, 90, '125,235,255', a); }
  if (r.key === 'staff') { o.staffSpin = k < 62 ? globalT * 0.7 : null; if (k >= 40 && k < 70) y = gy - 160 * Math.sin(Math.PI * clamp((k - 40) / 30, 0, 1)); if (k < 70) o.staffExt = 0; else o.staffExt = 60;
    if (k >= 70) { const a = clamp(1 - (k - 70) / 40, 0, 1); opShock(x + 140, gy, 40 + (k - 70) * 8, '255,205,110', a); opBurst(x + 140, gy - 20, 110, '255,205,110', a); } }
  if (r.key === 'psychic') { y = gy - 10 - Math.sin(globalT * 0.08) * 6;
    for (let i = 0; i < 5; i++) { const an = globalT * 0.05 + i * 1.256; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = i % 2 ? 'rgba(130,190,255,.9)' : 'rgba(255,130,220,.9)';
      ctx.beginPath(); ctx.arc(x + Math.cos(an) * 80, gy - 110 + Math.sin(an) * 30, 8, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    if (k >= 50) drawPsyFist(x + 150, gy - 110, 1.4 + (k > 62 ? 0.4 : 0), 1, clamp(1 - (k - 110) / 30, 0, 1), 0);
    if (k >= 62) for (let i = 0; i < 6; i++) { const sx = x + 150 + (k - 62) * (14 + i * 3), sy = gy - 170 + i * 22; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(210,240,255,.9)';
      ctx.beginPath(); ctx.moveTo(sx + 26, sy); ctx.lineTo(sx, sy - 6); ctx.lineTo(sx - 10, sy); ctx.lineTo(sx, sy + 6); ctx.closePath(); ctx.fill(); ctx.restore(); } }
  if (r.key === 'kappa' && k >= 62) { const px = x + 60 + (k - 62) * 12, py = gy - 150 + Math.sin((k - 62) * 0.2) * 10; ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.4 + 0.3 * Math.abs(Math.sin(k * 0.4))); ctx.fillStyle = '#f4f7fb'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#7cc6ef'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.restore(); o.plateOut = true; }
  if (r.key === 'gunman' && k >= 50) { for (let i = 0; i < 4; i++) { const bx = x + 80 + ((k - 50) * 30 + i * 70) % 600; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,230,150,.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx, gy - 118 + (i % 2) * 20); ctx.lineTo(bx - 30, gy - 118 + (i % 2) * 20); ctx.stroke(); ctx.restore(); }
    if ((k - 50) % 6 < 2) opBurst(x + 80, gy - 120, 50, '255,230,150', 0.8); }
  if (r.key === 'salary') { if (k >= 62 && k < 100) { drawWingsAt(x - 10, gy - 160, clamp((k - 62) / 15, 0, 1)); o.possess = 'angel'; } if (k >= 100) { o.possess = 'devil'; opBurst(x, gy - 110, 120, '255,90,60', clamp(1 - (k - 100) / 30, 0, 1)); } }
  if (r.key === 'paladin') { if (k > 10 && k < 70) drawWingsAt(x, gy - 160, clamp((k - 10) / 20, 0, 1)); if (k >= 62) o.staffExt = Math.min(320, (k - 62) * 40); o.wrist = k >= 40 ? 0 : 0.6; o.edge = k >= 62; }
  opPose(r.key, pose, x, y, 1, o);
  ctx.restore();
  // the name, slammed in
  if (!OP.tile) { const nk = clamp((k - 20) / 10, 0, 1), sc = 1 + (1 - ease(nk)) * 1.6; // (in the 3 × 3 the name is a small plate under the fighter instead: see opGrid)
    ctx.save(); ctx.translate(690, 250); ctx.scale(sc, sc); opBigText(nm(ch), 0, 0, game.lang === 'ja' ? 72 : 86, '#ffffff', nk, 'center', true); ctx.restore();
    opBigText(L(ch.title, ch.titleJa).toUpperCase(), 690, 318, 24, `rgb(${col})`, clamp((k - 34) / 12, 0, 1)); }
  if (k >= 62 && k < 70) opFlash(0.5 - (k - 62) * 0.06);
  if (k < 6) opFlash(0.9 - k * 0.15);
}
function opNewBadge(x, y, s, a, rot = -0.2) { // the NEW badge: a red starburst stamped NEW, pulsing a little
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a;
  const pu = 1 + 0.05 * Math.sin(globalT * 0.2);
  ctx.beginPath(); for (let i = 0; i < 28; i++) { const rr = (i % 2 ? 29 : 37) * pu, an = i * Math.PI / 14; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath();
  ctx.fillStyle = '#e8304f'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff3d6'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 24 * pu, 0, Math.PI * 2); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,225,190,.75)'; ctx.stroke();
  opBigText(OP_NEWS.badge(), 0, 1, L(20, 15), '#ffffff', ctx.globalAlpha, 'center', true);
  ctx.restore();
}
function opStripes(y, h, off, col, a) { // a hazard band: the fighter's colour on black, running sideways
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#140d06'; ctx.fillRect(0, y, W, h); ctx.beginPath(); ctx.rect(0, y, W, h); ctx.clip(); ctx.fillStyle = `rgb(${col})`;
  for (let x = -h - 40 + ((off % 40) + 40) % 40; x < W + h; x += 40) { ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + 18, y + h); ctx.lineTo(x + 18 + h, y); ctx.lineTo(x + h, y); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function opNewcomer(key, k) { // a new fighter's spotlight, before their clips: A NEW CHALLENGER! stamped between hazard bands, then their own moment (Kagura's draw, Mirai's landing) and the name
  const r = OP_ROSTER.find(q => q.key === key), ch = CHARS[r.key], col = r.col, gy = H - 90;
  if (k < 46) { // the warning
    ctx.fillStyle = '#0a0612'; ctx.fillRect(0, 0, W, H);
    const red = 0.22 + 0.18 * Math.abs(Math.sin(k * 0.22)), g = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.6); g.addColorStop(0, `rgba(232,48,79,${red})`); g.addColorStop(1, 'rgba(232,48,79,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const sb = ease(k / 10); opStripes(H / 2 - 104 - (1 - sb) * 80, 24, k * 5, col, sb); opStripes(H / 2 + 80 + (1 - sb) * 80, 24, -k * 5, col, sb);
    const tk = clamp((k - 6) / 8, 0, 1), sc = 1 + (1 - ease(tk)) * 2;
    ctx.save(); ctx.translate(W / 2, H / 2 - 18); ctx.scale(sc, sc); opBigText(OP_NEWS.head(), 0, 0, L(56, 48), '#ffffff', tk, 'center', true); ctx.restore();
    opBigText(OP_NEWS.sub(r.key), W / 2, H / 2 + 38, 24, '#ffd27a', clamp((k - 16) / 8, 0, 1));
    if (k >= 14) opNewBadge(W / 2 + L(352, 272), H / 2 - 62, 1.1 + (1 - ease((k - 14) / 6)) * 1.5, clamp((k - 14) / 4, 0, 1), -0.25);
    if (k >= 6 && k < 12) opFlash(0.6 - (k - 6) * 0.1);
    if (k > 38) opFlash((k - 38) / 8);
    return;
  }
  const q = k - 46; // his moment
  opBackdrop(col, q);
  opSpeedLines(col, 0.35, -1, 14);
  const zoom = 1.8 - 0.2 * ease(q / (OP_NEW - 46)), cx = 330, cy = gy - 110, x = lerp(220, 300, ease(q / 24));
  ctx.save(); ctx.translate(cx, cy); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);
  if (r.key === 'kagu') { // Kagura: hand on the hilt; he sinks; the draw cuts a line of fire across the screen; twelve lanterns light behind him, one by one
    const cols = kgFire(ch.colors), cut = q - 34;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 12; i++) { const a = clamp((q - 42 - i * 3) / 6, 0, 1); if (a <= 0) continue; const an = Math.PI * (1.06 + i * 0.08), px = x + 30 + Math.cos(an) * 215, py = gy - 96 + Math.sin(an) * 150 + Math.sin(globalT * 0.08 + i) * 3; nsLantern(px, py, cols, a, 0); }
    if (cut >= 0) { const g = cut < 6 ? 1 : Math.max(0, 1 - (cut - 6) / 26), x1 = x + 40 + Math.min(1, cut / 4) * 560, y = gy - 96;
      if (g > 0) { for (const [w, col, al] of [[22, cols[0], 0.3], [10, cols[1], 0.65], [3, cols[2], 1]]) { ctx.strokeStyle = `rgba(${col},${al * g})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 70, y + 16); ctx.quadraticCurveTo(x + 200, y - 22, x1, y + 4); ctx.stroke(); }
        for (let i = 0; i < 9; i++) { const fx = x + 70 + i * 58; if (fx < x1) nsTongue(fx, gy, 20, (26 + 26 * Math.sin(i * 1.7 + 1) ** 2) * g, cols, g * 0.9, i); } } }
    for (let e = 0; e < 8; e++) { const ph = (globalT * 0.013 + e * 0.127) % 1; ctx.fillStyle = `rgba(${cols[1]},${0.8 * (1 - ph)})`; ctx.beginPath(); ctx.arc(x + Math.sin(e * 2.3 + globalT * 0.03) * 44, gy - 10 - ph * 200, 2.6 * (1 - ph) + 0.7, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    const pose = q < 20 ? POSES.kgIdle : cut < 0 ? lerpPose(POSES.kgIdle, POSES.kgIai, ease((q - 20) / 12)) : cut < 14 ? lerpPose(POSES.kgIai, POSES.kgIaiCut, ease(cut / 3)) : lerpPose(POSES.kgIaiCut, POSES.opKagu, ease((cut - 14) / 12));
    opPose(r.key, pose, x + (cut >= 0 ? Math.min(1, cut / 4) * 26 : 0), gy, 1, { aura: cut >= 0, alpha: ease(q / 14), armed: cut >= -1 });
    if (cut >= 0 && cut < 5) opFlash(0.55 - cut * 0.11);
  } else if (r.key === 'tamer') { // Uru: he rides in on Don, Sora swoops over, the spear is raised and the cold light gathers
    const u = ease(Math.min(1, q / 30)), ux = lerp(-150, x, u), pose = q < 30 ? POSES.urIdle : lerpPose(POSES.urIdle, POSES.urCall, ease((q - 30) / 14)), sq = ease(clamp((q - 14) / 44, 0, 1));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const a = clamp((q - 40 - i * 2) / 10, 0, 1); if (a <= 0) continue; const an = Math.PI * (1.1 + i * 0.09), px = ux + 20 + Math.cos(an) * 190, py = gy - 100 + Math.sin(an) * 150; ctx.fillStyle = `rgba(150,215,245,${0.35 * a})`; ctx.beginPath(); ctx.arc(px, py, 6 + 5 * a, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
    opPose(r.key, pose, ux, gy, 1, { aura: q > 40, alpha: ease(q / 8) });
    if (q >= 28 && q < 56) opShock(ux, gy, 40 + (q - 28) * 9, '150,215,245', 1 - (q - 28) / 28);
  } else if (r.key === 'miles') { // Miles: a streak runs in along the ground, a skid that kicks up dust, then the stance: one heel forward, ready to run
    const run = 22, u = ease(Math.min(1, q / run)), mx = lerp(-120, x, u), sk = q >= run && q < run + 14;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; if (q < run + 4) for (let i = 0; i < 6; i++) { ctx.strokeStyle = `rgba(190,236,255,${0.5 - i * 0.07})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx - 40 - i * 24, gy - 24 - i * 14); ctx.lineTo(mx - 150 - i * 60, gy - 24 - i * 14); ctx.stroke(); } ctx.restore();
    const pose = q < run ? POSES.mlRun || POSES.mlIdle : q < run + 12 ? lerpPose(POSES.mlBrake || POSES.mlIdle, POSES.mlSet, ease((q - run) / 12)) : lerpPose(POSES.mlSet, POSES.mlChop, ease((q - run - 22) / 10));
    if (OP_MILES) OP_MILES.vx = q < run ? 6 : 0; opPose(r.key, pose, mx, gy, 1, { aura: false, alpha: q < run ? 0.4 : lerp(0.4, 1, ease((q - run) / 8)) }); // (a thin streak on the run, then solid: legs only, boots blazing)
    if (sk) { opShock(x - 20, gy, 30 + (q - run) * 8, '190,236,255', 1 - (q - run) / 14); for (let i = 0; i < 3; i++) parts.push({ type: 'spark', x: x - 30 - i * 8, y: gy - 4, vx: -rnd(1, 4), vy: -rnd(0, 2), life: 10, max: 10, col: '230,240,250' }); }
  } else { // Mirai: in on the jets from the top of the screen, a landing that kicks up a ring of wind, then the gauntlet raised: wings of light, the blaster's star
    const land = 28, u = ease(Math.min(1, q / land)), px = lerp(-40, x, u), py = gy - 300 * Math.pow(1 - u, 1.4), fly = q < land;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    if (fly) for (let i = 0; i < 5; i++) { const yy = py - 110 + i * 22; ctx.strokeStyle = `rgba(255,255,255,${0.5 - i * 0.06})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px - 30 - i * 6, yy - 14); ctx.lineTo(px - 130 - i * 22, yy - 70 - i * 6); ctx.stroke(); }
    if (q >= 50) { const k = ease((q - 50) / 12); for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const an = -Math.PI / 2 + sd * (0.55 + i * 0.36) + Math.sin(globalT * 0.1 + i) * 0.04, L2 = (128 - i * 26) * k, bx = x - 14, by = gy - 118, e = [bx + Math.cos(an) * L2, by + Math.sin(an) * L2];
        ctx.fillStyle = `rgba(120,225,255,${0.3 * k})`; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + Math.cos(an - sd * 0.4) * L2 * 0.6, by + Math.sin(an - sd * 0.4) * L2 * 0.6, e[0], e[1]); ctx.quadraticCurveTo(bx + Math.cos(an + sd * 0.25) * L2 * 0.6, by + Math.sin(an + sd * 0.25) * L2 * 0.6, bx, by); ctx.fill();
        ctx.strokeStyle = `rgba(255,255,255,${0.75 * k})`; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(e[0], e[1]); ctx.stroke(); } }
    ctx.restore();
    if (fly) { mrFlame([px - 22, py - 78], -0.62, -0.78, 70, 15); mrFlame([px - 4, py - 4], -0.5, 0.86, 30, 9); mrFlame([px + 12, py - 2], -0.5, 0.86, 26, 8); }
    if (q >= land && q < land + 26) { const a = 1 - (q - land) / 26; opShock(x, gy, 40 + (q - land) * 9, '190,245,255', a); mrSpiral([x, gy], [x + 4, gy - 190], 62, 16, 3, -q * 0.35, a, 2.6); mrSpiral([x, gy], [x + 4, gy - 190], 62, 16, 3, -q * 0.35 + Math.PI, a * 0.8, 2); }
    const pose = fly ? lerpPose(POSES.mrDash, POSES.mrJump, clamp((q - 16) / 10, 0, 1)) : q < land + 8 ? POSES.mrLand : q < 50 ? lerpPose(POSES.mrLand, POSES.mrIdle, ease((q - land - 8) / 10)) : lerpPose(POSES.mrIdle, POSES.opMirai, ease((q - 50) / 10));
    opPose(r.key, pose, fly ? px : x, fly ? py : gy, 1, { aura: q > 50, alpha: ease(q / 8) });
    if (q >= 52) { // rockets leave the gauntlet one after another, up and away
      const hx = x + 74, hy = gy - 176, ang = -0.62; mrStar([hx, hy], 7 + 6 * Math.max(0, 1 - ((q - 52) % 22) / 8), 1, MR_PLASMA);
      for (let n = 0; n < 5; n++) { const t0 = 52 + n * 22, u = q - t0; if (u < 0 || u > 70) continue; const d = u * 17, px2 = hx + Math.cos(ang) * d, py2 = hy + Math.sin(ang) * d - u * u * 0.002;
        ctx.save(); ctx.translate(px2, py2); ctx.rotate(ang); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, 15, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ff7ac8'; ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(8, -5); ctx.lineTo(8, 5); ctx.closePath(); ctx.fill(); ctx.restore();
        mrFlame([px2 - Math.cos(ang) * 14, py2 - Math.sin(ang) * 14], -Math.cos(ang), -Math.sin(ang), 34, 7); }
    }
  }
  ctx.restore();
  const nk = clamp((q - 50) / 10, 0, 1), sc = 1 + (1 - ease(nk)) * 1.6, ns = game.lang === 'ja' ? 72 : 86, nb = textBitmap(nm(ch), ns, '#ffffff', true), nw = (nb.w - nb.pad * 2) * ns / nb.q; // the name, slammed in, and the badge stamped on its corner
  ctx.save(); ctx.translate(690, 250); ctx.scale(sc, sc); opBigText(nm(ch), 0, 0, ns, '#ffffff', nk, 'center', true); ctx.restore();
  opBigText(L(ch.title, ch.titleJa).toUpperCase(), 690, 318, 24, `rgb(${col})`, clamp((q - 58) / 12, 0, 1));
  if (q >= 62) opNewBadge(690 + nw / 2 + 30, 204, 1 + (1 - ease((q - 62) / 6)) * 1.2, clamp((q - 62) / 4, 0, 1), 0.2);
  if (q >= 50 && q < 58) opFlash(0.5 - (q - 50) * 0.06);
  if (q < 8) opFlash(1 - q / 8);
}
function drawWingsAt(x, y, k) { // the paladin's wings of light, for the movie
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const side of [-1, 1]) for (let i = 0; i < 7; i++) {
    const an = -Math.PI / 2 + side * (0.35 + i * 0.2) * k, L = (80 + i * 16) * k;
    ctx.strokeStyle = `rgba(${200 - i * 8},${228 - i * 4},255,${0.55 - i * 0.05})`; ctx.lineWidth = 10 - i * 0.8;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(an) * L * 0.6 - side * 10, y + Math.sin(an) * L * 0.4, x + Math.cos(an - side * 0.5) * L, y + Math.sin(an - side * 0.5) * L * 0.8); ctx.stroke();
  }
  ctx.restore();
}
function opSky(k, warm) { // a night of wonders: aurora, a great moon, stars, drifting motes of every fighter's colour
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#060418'); g.addColorStop(0.55, warm ? '#2a1450' : '#140c34'); g.addColorStop(1, '#090614');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < (game.lite ? 40 : 120); i++) { const x = (i * 197) % W, y = (i * 89) % (H * 0.7), tw = 0.3 + 0.7 * Math.abs(Math.sin(globalT * 0.03 + i * 1.7)); ctx.fillStyle = `rgba(255,255,255,${0.5 * tw})`; ctx.fillRect(x, y, i % 9 ? 1.5 : 2.5, i % 9 ? 1.5 : 2.5); }
  const cols = ['120,255,200', '150,120,255', '255,120,220'];
  for (let b = 0; b < (game.lite ? 1 : 3); b++) { ctx.beginPath(); const y0 = 90 + b * 50; ctx.moveTo(0, y0);
    for (let x = 0; x <= W; x += (game.lite ? 60 : 24)) ctx.lineTo(x, y0 + Math.sin(x * 0.006 + globalT * 0.012 + b * 2) * 40 + Math.sin(x * 0.017 - globalT * 0.02) * 12);
    for (let x = W; x >= 0; x -= (game.lite ? 60 : 24)) ctx.lineTo(x, y0 + 70 + Math.sin(x * 0.006 + globalT * 0.012 + b * 2 + 0.6) * 46);
    ctx.closePath(); const ag = ctx.createLinearGradient(0, y0 - 40, 0, y0 + 110); ag.addColorStop(0, `rgba(${cols[b]},0)`); ag.addColorStop(0.5, `rgba(${cols[b]},${0.13 * clamp(k / 40, 0, 1)})`); ag.addColorStop(1, `rgba(${cols[b]},0)`); ctx.fillStyle = ag; ctx.fill(); }
  const mx = W * 0.5, my = 190, mr = 120; const mg = ctx.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 2.4); mg.addColorStop(0, 'rgba(255,230,190,.35)'); mg.addColorStop(1, 'rgba(255,230,190,0)'); ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr * 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#f6ead2'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(200,180,150,.35)'; for (const [cx, cy, cr] of [[-34, -20, 22], [30, 30, 16], [40, -40, 10], [-10, 50, 9]]) { ctx.beginPath(); ctx.arc(mx + cx, my + cy, cr, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#120a26'; ctx.beginPath(); ctx.moveTo(0, H); // far peaks
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, H - 150 - Math.abs(Math.sin(x * 0.011)) * 90 - Math.sin(x * 0.031) * 20); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const motes = OP_ROSTER.map(r => r.col);
  for (let i = 0; i < 60; i++) { const sp = 0.4 + (i % 5) * 0.15, x = (i * 151 + Math.sin(globalT * 0.01 + i) * 40) % W, y = H - ((globalT * sp + i * 67) % (H + 40)); ctx.fillStyle = `rgba(${motes[i % 8]},${0.55})`; ctx.beginPath(); ctx.arc(x, y, 1.5 + (i % 3), 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
// the closing hero stances: the near arm (drawn over the head) stays forward or low so every face shows; flourishes go on the far arm
Object.assign(POSES, {
  opNinja: P(18, 85,100, -70,-40, 65,0, -50,-68),     // a low lunge, one hand thrust forward, the other swept back
  opBrawler: P(6, 90,92, -35,85, 50,4, -50,-6),       // horse stance: palm out, the other fist chambered at the hip
  opStaff: P(6, 95,95, 160,172, 95,-10, 4,-4),        // crane stance on one leg, the staff raised across her
  opPsychic: P(-4, 40,140, -60,-25, 28,-18, -8,-40),  // floating, the wand held high
  opPaladin: P(4, 112,132, 40,80, 48,2, -46,-14),     // the sword raised forward, the shield before him
  opKappa: P(14, 105,145, 125,160, 60,0, -60,-4),     // a wide sumo stance, claws up
  opGunman: P(-4, 90,90, 150,170, 38,0, -38,-14),     // one gun aimed, the other pointed at the sky
  opSalary: P(-6, 90,90, 155,170, 38,0, -38,-12),     // the briefcase held high, a hand thrust forward
  opKagu: P(10, 80,100, 24,106, 34,6, -26,-10),      // the blade drawn and held low, the other hand open: calm, ready
  opMirai: P(-8, 118,124, -36,34, 20,6, -30,-10),      // firing a rocket from the gauntlet: the arm out and up, the face clear of it
  opAlchemist: P(-4, 128,162, -66,-40, 26,3, -24,-8), // a glowing stone held up to the light, the other hand open toward his golem
});
// the closing shot: everyone arrives in their own way and holds their own pose, at different depths around the logo
const OP_TEAM = [ // back row first (drawn behind, a little higher up the ridge), then the front row, then the two up in the sky; evenly spaced so nobody hides anybody
  { key: 'psychic', pose: 'opPsychic', x: 138, y: -36, sc: 0.88, f: 1, enter: 'fade', fx: 'orbs' },
  { key: 'paladin', pose: 'opPaladin', x: 306, y: -44, sc: 0.88, f: 1, enter: 'drop', fx: 'wings' },
  { key: 'alchemist', pose: 'opAlchemist', x: 508, y: -46, sc: 0.84, f: 1, enter: 'fade', fx: 'golem' }, // (back row, centre: his golem looms behind him)
  { key: 'salary', pose: 'opSalary', x: 656, y: -36, sc: 0.88, f: -1, enter: 'slide', fx: 'papers' },
  { key: 'kappa', pose: 'opKappa', x: 56, y: 0, sc: 1, f: 1, enter: 'jump', fx: 'water' },
  { key: 'ninja', pose: 'opNinja', x: 212, y: -8, sc: 1, f: 1, enter: 'smoke', fx: 'shadow' },
  { key: 'kagu', pose: 'opKagu', x: 396, y: 0, sc: 1, f: 1, enter: 'fade', fx: 'embers' }, // (front row: the blade drawn, embers drifting up)
  { key: 'brawler', pose: 'opBrawler', x: 588, y: 0, sc: 1, f: -1, enter: 'drop', fx: 'qi' },
  { key: 'gunman', pose: 'opGunman', x: 722, y: -8, sc: 1, f: -1, enter: 'slide', fx: 'dust' },
  { key: 'tamer', pose: 'urCall', x: 858, y: 0, sc: 1, f: -1, enter: 'slide', fx: 'frost' }, // (front row, right end: Uru calls his friends, riding Don)
  { key: 'miles', pose: 'mlChop', x: 796, y: -44, sc: 0.9, f: -1, enter: 'slide', fx: 'dust' }, // (back row, right: a streak in, the heel forward)
  { key: 'mirai', pose: 'opMirai', x: 112, y: -250, sc: 0.95, f: 1, enter: 'fade', fx: 'wind' }, // (top left, up in the air: one arm up, wind swirling round her boots)
  { key: 'staff', pose: 'opStaff', x: 834, y: -250, sc: 0.95, f: -1, enter: 'fade', fx: 'cloud' }, // (top right, level with Mirai: Mei sitting on her cloud)
].filter(m => !HIDDEN_CHARS.has(m.key));
if (HIDDEN_CHARS.size) { const X = { psychic: 190, paladin: 480, staff: 770, ninja: 335, brawler: 625, gunman: 850 }; for (const m of OP_TEAM) if (X[m.key] != null) m.x = X[m.key]; } // (only when someone is hidden — with all nine the layout above is already evenly spaced; the hidden fighters left the group: the rest stand evenly spaced)

function opGrid(k) { // the nine who were here before, 3 × 3: each in their own tile, doing their moment (opCut, drawn small), one tile after another
  ctx.fillStyle = '#05040f'; ctx.fillRect(0, 0, W, H);
  OP_OLD.forEach((r, i) => {
    const tx = (i % 3) * (W / 3), ty = Math.floor(i / 3) * (H / 3), kk = k - i * 3; if (kk < 0) return;
    const Z = 1.9; // zoomed in on the fighter (the tile shows a 505 × 284 piece of the scene around where they stand and strike)
    ctx.save(); ctx.beginPath(); ctx.rect(tx, ty, W / 3, H / 3); ctx.clip(); ctx.translate(tx + W / 6, ty + H / 6 + 6); ctx.scale(Z / 3, Z / 3); ctx.translate(-370, -(H - 90 - 100));
    OP.tile = true; try { opCut(r, Math.min(OP_CUT - 1, kk)); } finally { OP.tile = false; } ctx.restore();
    const pa = ease((kk - 14) / 8); if (pa > 0) { ctx.save(); ctx.globalAlpha = pa; ctx.fillStyle = `rgba(${r.col},0.9)`; ctx.beginPath(); ctx.moveTo(tx, ty + H / 3 - 30); ctx.lineTo(tx + 150, ty + H / 3 - 30); ctx.lineTo(tx + 136, ty + H / 3); ctx.lineTo(tx, ty + H / 3); ctx.closePath(); ctx.fill(); opBigText(nm(CHARS[r.key]), tx + 10, ty + H / 3 - 11, 17, '#ffffff', 1, 'left', true); ctx.restore(); }
    const w = ease(kk / 8); if (w < 1) { ctx.fillStyle = `rgba(${r.col},${1 - w})`; ctx.fillRect(tx, ty, W / 3, H / 3); } // (the tile flashes in)
  });
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 1; i < 3; i++) { ctx.moveTo(i * W / 3, 0); ctx.lineTo(i * W / 3, H); ctx.moveTo(0, i * H / 3); ctx.lineTo(W, i * H / 3); } ctx.stroke();
}
function opGroup(k) { // everyone together, then the logo
  const gy = H - 70;
  opSky(k, true);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; // light rays from behind the moon
  for (let i = 0; i < 16; i++) { const an = -Math.PI / 2 + (i - 7.5) * 0.2 + Math.sin(globalT * 0.008 + i) * 0.03; ctx.fillStyle = `rgba(255,220,170,${(0.035 + (i % 3) * 0.015) * clamp(k / 30, 0, 1)})`;
    ctx.beginPath(); ctx.moveTo(W / 2, 190); ctx.lineTo(W / 2 + Math.cos(an - 0.05) * 1400, 190 + Math.sin(an - 0.05) * 1400); ctx.lineTo(W / 2 + Math.cos(an + 0.05) * 1400, 190 + Math.sin(an + 0.05) * 1400); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle = '#0d0820'; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, gy - 6); ctx.quadraticCurveTo(W / 2, gy - 30, W, gy - 6); ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); // the ridge they stand on
  const zoom = 1.18 - 0.18 * ease(k / 90); ctx.save(); ctx.translate(W / 2, gy); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -gy);
  OP_TEAM.forEach((m, i) => {
    const ch = CHARS[m.key], col = OP_ROSTER.find(r => r.key === m.key).col, t0 = i * 9, e = clamp((k - t0) / 16, 0, 1); if (e <= 0) return;
    const ee = ease(e), back = m.sc < 1, baseY = gy + m.y;
    let x = m.x, y = baseY, a = 1;
    if (m.enter === 'drop') y = baseY - (1 - ee) * 420; // falls out of the sky
    if (m.enter === 'slide') x = m.x - m.f * (1 - ee) * 500;
    if (m.enter === 'jump') y = baseY - Math.sin(Math.PI * e) * 120 - (1 - ee) * 60, x = m.x - m.f * (1 - ee) * 160;
    if (m.enter === 'fade' || m.enter === 'smoke') a = ee;
    const life = k - t0, bob = m.key === 'psychic' ? Math.sin(globalT * 0.06 + i) * 6 : 0;
    const p = { ...POSES[m.pose] }; p.t += Math.sin(globalT * 0.07 + i) * 1.2; // breathing
    ctx.save(); ctx.translate(x, y + bob); ctx.scale(m.sc, m.sc); ctx.translate(-x, -(y + bob));
    if (m.fx === 'cloud') { ctx.save(); ctx.globalAlpha = 0.95 * a; for (let c = 0; c < 7; c++) { const cx = x - 48 + c * 16, cy = y + 6 + Math.sin(globalT * 0.08 + c) * 2 - (3 - Math.abs(c - 3)) * 2, r = 17 - Math.abs(c - 3) * 2; ctx.fillStyle = c % 2 ? '#fff6e6' : '#ffe9c4'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); } // (Mei's cloud, under her seat — the same one as in her win pose)
    if (m.fx === 'golem' && life > 6) drawGolemFigure(x - m.f * 82, y, m.f, clamp((life - 6) / 18, 0, 1)); // (Hohen's golem, rising behind him)
    if (m.fx === 'wings' && life > 16) drawWingsAt(x - m.f * 6, y - 160 * ch.scale, clamp((life - 16) / 20, 0, 1));
    if (m.fx === 'qi' && life > 16) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = 80 + 6 * Math.sin(globalT * 0.25); const qg = ctx.createRadialGradient(x, y - 110, 4, x, y - 110, r); qg.addColorStop(0, 'rgba(220,250,255,.8)'); qg.addColorStop(1, 'rgba(125,235,255,0)'); ctx.fillStyle = qg; ctx.beginPath(); ctx.arc(x, y - 110, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    if (m.fx === 'shadow' && life > 10) for (let c = 2; c >= 1; c--) opPose(m.key, p, x - m.f * c * 22, y, m.f, { tint: SHADOW_TINT, alpha: 0.16 * (3 - c) * ee });
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 90); glow.addColorStop(0, `rgba(${col},${0.45 * ee})`); glow.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = glow; ctx.beginPath(); ctx.ellipse(x, y, 90, 18, 0, 0, Math.PI * 2); ctx.fill();
    opPose(m.key, p, x, y, m.f, { alpha: a * (back ? 0.93 : 1), aura: life > 30, wrist: 0.6, gunOut: true, armed: true, staffSpin: m.key === 'staff' && life < 30 ? globalT * 0.7 : null });
    if (m.fx === 'embers' && life > 10) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let e2 = 0; e2 < 9; e2++) { const ph = ((globalT * 0.012 + e2 * 0.113) % 1), ex = x + Math.sin(e2 * 2.1 + globalT * 0.03) * 38, ey = y - 20 - ph * 190; ctx.fillStyle = `rgba(255,${150 + e2 * 8},60,${0.8 * (1 - ph)})`; ctx.beginPath(); ctx.arc(ex, ey, 2.4 * (1 - ph) + 0.8, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
    if (m.fx === 'wind' && life > 10) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(190,245,255,.7)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; for (let w = 0; w < 3; w++) { const an0 = globalT * 0.09 + w * 2.1; ctx.beginPath(); for (let q = 0; q <= 8; q++) { const an = an0 + q * 0.4, rr = 34 + q * 3; const px = x + Math.cos(an) * rr, py = y - 8 + Math.sin(an) * 9 - q * 3; if (q) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke(); } ctx.restore(); }
    if (m.fx === 'orbs') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let o = 0; o < 5; o++) { const an = globalT * 0.05 + o * 1.256; ctx.fillStyle = o % 2 ? 'rgba(130,190,255,.9)' : 'rgba(255,130,220,.9)'; ctx.beginPath(); ctx.arc(x + Math.cos(an) * 70, y - 100 + Math.sin(an) * 24, 6, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
    if (m.enter !== 'fade' && life >= 16 && life < 40) { const q = (life - 16) / 24; opShock(x, y, 30 + q * 120, col, 1 - q); if (life < 22) opBurst(x, y - 40, 90, col, 1 - (life - 16) / 6); } // the landing
    if (m.enter === 'smoke' && life < 24) { ctx.save(); ctx.globalAlpha = 1 - life / 24; ctx.fillStyle = 'rgba(120,90,170,.7)'; for (let c = 0; c < 8; c++) { ctx.beginPath(); ctx.arc(x + Math.cos(c * 0.8) * (20 + life * 2), y - 70 + Math.sin(c * 1.3) * (30 + life), 18 + life, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
    ctx.restore();
  });
  ctx.restore();
  // the logo: a sword-slash of light, then the title slams in
  const L0 = 86;
  if (k >= L0 - 10 && k < L0 + 4) { const q = (k - (L0 - 10)) / 14; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,240,210,${1 - q * 0.5})`; ctx.lineWidth = 10 * (1 - q) + 2; ctx.beginPath(); ctx.moveTo(-100 + q * 200, 220); ctx.lineTo(W * q * 1.3, 90); ctx.stroke(); ctx.restore(); }
  if (k >= L0) { const lk = clamp((k - L0) / 10, 0, 1), sc = 1 + (1 - ease(lk)) * 2.2;
    if (k < L0 + 14) opFlash(0.8 - (k - L0) * 0.06);
    ctx.save(); ctx.translate(W / 2, 112); ctx.scale(sc, sc);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createRadialGradient(0, 0, 10, 0, 0, 300); lg.addColorStop(0, `rgba(255,170,200,${0.35 * lk})`); lg.addColorStop(1, 'rgba(255,170,200,0)'); ctx.fillStyle = lg; ctx.fillRect(-320, -120, 640, 240); ctx.restore();
    ctx.font = `84px ${HUD}`; const w1 = ctx.measureText('SHADOW').width, w3 = ctx.measureText('QI').width; ctx.font = `72px ${HUD}`; const w2 = ctx.measureText('✕').width, gap = 22, tot = w1 + w2 + w3 + gap * 2;
    opBigText('SHADOW', -tot / 2 + w1 / 2, 0, 84, '#ffffff', lk); opBigText('✕', -tot / 2 + w1 + gap + w2 / 2, 0, 72, '#ff6b8a', lk); opBigText('QI', tot / 2 - w3 / 2, 0, 84, '#ffffff', lk);
    if (k > L0 + 14) { const sx = ((k - L0 - 14) * 14) % 900 - 450; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sg = ctx.createLinearGradient(sx - 60, 0, sx + 60, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.35)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = sg; ctx.fillRect(-tot / 2 - 20, -50, tot + 40, 100); ctx.restore(); } // a gleam runs across the title
    ctx.restore();
    opBigText(L('THIRTEEN WARRIORS. ONE STAGE.', '十三人の戦士。ひとつの舞台。'), W / 2, 178, 22, '#ffd27a', clamp((k - L0 - 18) / 15, 0, 1));
    if (k > L0 + 20) opShock(W / 2, 112, 300 + Math.sin(globalT * 0.05) * 8, '255,210,140', 0.22);
  }
  if (k > L0 + 40 && globalT % 50 < 32) opBigText(IS_MOBILE ? L('TAP TO START', 'タップで開始') : L('PRESS ENTER', 'Enterキーで開始'), W / 2, H - 22, 20, '#ffffff', 1);
}
function opPrologue(t) { // prologue: a magic circle draws itself across the night sky, its eight runes lighting up one by one (t can fall between steps)
  opSky(t, false);
  const cx = W / 2, cy = H / 2 + 10, R0 = 170, draw = ease(t / 24), spin = t * 0.01, z = 1 + easeIn(clamp((t - (OP_PRO - 30)) / 30, 0, 1)) * 2.4;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.rotate(spin); ctx.globalCompositeOperation = 'lighter';
  for (const [lw, col] of [[11, 'rgba(255,190,110,.18)'], [3, 'rgba(255,215,150,.9)']]) { // a soft glow under a bright line (cheaper than a canvas blur)
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(0, 0, R0, 0, Math.PI * 2 * draw); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R0 * 0.82, Math.PI, Math.PI + Math.PI * 2 * draw); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,215,150,.9)'; ctx.lineWidth = 3;
  if (t > 6) { const sk = ease((t - 6) / 18), n = OP_ROSTER.length, step = Math.floor((n - 1) / 2); ctx.beginPath(); for (let i = 0; i <= n; i++) { const an = -Math.PI / 2 + i * Math.PI * 2 * step / n; const pt = [Math.cos(an) * R0 * 0.82, Math.sin(an) * R0 * 0.82]; if (i === 0) ctx.moveTo(...pt); else if (i / n <= sk) ctx.lineTo(...pt); } ctx.stroke(); } // a star with a point under each rune
  ctx.font = `18px ${HUD}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  OP_ROSTER.forEach((r, i) => { const on = t > 8 + i * 3, an = -Math.PI / 2 + i * Math.PI * 2 / OP_ROSTER.length, x = Math.cos(an) * R0, y = Math.sin(an) * R0;
    if (!on) return; const a = clamp((t - 8 - i * 3) / 5, 0, 1);
    const g = ctx.createRadialGradient(x, y, 1, x, y, 34); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.4, `rgba(${r.col},${a})`); g.addColorStop(1, `rgba(${r.col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(x, y); ctx.rotate(-spin); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹᚺ'[i], 0, 1); ctx.restore(); });
  ctx.restore();
  if (t > OP_PRO - 14) opFlash((t - (OP_PRO - 14)) / 14);
}
function renderOpening() {
  const t = OP.t, tf = OP.ready ? t + RENDER_ALPHA : t; // tf: the movie's time between game steps, for smooth drawing on fast screens
  ctx.fillStyle = '#05040f'; ctx.fillRect(0, 0, W, H);
  if (t < OP_PRO) opPrologue(tf);
  else if (t < OP_GROUP) {
    const sg = opSegAt(t);
    if (sg && sg.g.t === 'grid') opGrid(sg.k + (tf - t));
    else if (sg && sg.g.t === 'intro') opNewcomer(sg.g.key, sg.k + (tf - t));
    else if (sg && OP.m === sg.g.mi && fighters.length) opRenderMatch(sg.g.mi, sg.k + (tf - t)); else { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); }
  } else opGroup(tf - OP_GROUP);
  // letterbox, and how to skip
  ctx.fillStyle = '#000'; const sgl = t >= OP_PRO && t < OP_GROUP ? opSegAt(t) : null; if (t < OP_GROUP && !(sgl && (sgl.g.t === 'grid' || sgl.g.t === 'intro'))) { ctx.fillRect(0, 0, W, 34); ctx.fillRect(0, H - 34, W, 34); } // (the grid and the spotlights fill the whole screen)
  if (t < OP_GROUP) { ctx.font = SMALL; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillText(OP.soundAsked ? L('🔇 Click or press a key for sound', '🔇 クリックかキーでサウンドON') : L('Any key: skip', '何かキーでスキップ'), W - 14, H - 12); }
}
function showSplash() { // the first screen: a click or key starts the opening movie (and lets the browser play sound)
  game.mode = 'splash'; ov.hidden = false;
  ov.innerHTML = `<div class="panel"><div class="logo">SHADOW <span>✕</span> QI</div>
    <div class="row"><button class="go" data-act="opening">${L('▶ START', '▶ スタート')}</button><button class="ghost" data-act="skipop">${L('Skip the opening', 'オープニングをとばす')}</button></div>
    <div class="hint">${L('Press any key to start.', '何かキーを押すと始まります。')}</div></div>`;
  bindOverlay();
}

// Between two game steps (60 a second) the fighters are drawn part of the way from where they were to where they are, body pose included,
// so motion is smooth on 90–144 Hz screens and when a frame comes late. (Drawing only: the game itself never sees these positions.)
function tweenFighters(A) {
  if (game.slowA) A = Math.min(0.999, (game.slowA - 1 + A) / 2); // (slow motion: half a step per picture)
  const held = fighters.map(f => [f.x, f.y, f.pose, f.hipUp]);
  for (const f of fighters) if (f.tw && A > 0 && A < 1 && Math.abs(f.x - f.tw[0]) < 90 && Math.abs(f.y - f.tw[1]) < 90) { // (a jump cut — a reset, a teleport — isn't smoothed)
    f.x = lerp(f.tw[0], f.x, A); f.y = lerp(f.tw[1], f.y, A); f.hipUp = lerp(f.tw[3], f.hipUp, A); if (f.tw[2] && f.pose && f.tw[2] !== f.pose) f.pose = lerpPose(f.tw[2], f.pose, A); }
  for (const f of fighters) if (f.stillN > 6 && f.pose && f.state === 'attack' && f.move) { // a pose held still (charging, a guard of light, a super's long blast): a breath or a tremble, so it never looks stuck
    const amp = Math.min(1, (f.stillN - 6) / 10), g = globalT + (f.side ? 40 : 0), p = { ...f.pose }, mv = f.move;
    if (mv.startup >= 900 && !mv.fired) { const w = Math.sin(g * 0.9) * amp; p.t += w * 0.8; p.a1u += w * 1.6; p.a2u -= w * 1.6; p.a1l += w * 1.6; p.a2l -= w * 1.6; } // charging: power trembling through him
    else { const b = Math.sin(g * 0.1) * amp, s = Math.sin(g * 0.13 + 1) * amp; p.t += b * 1.6; p.a1u += s * 3; p.a1l += s * 3; p.a2u -= b * 3; p.a2l -= b * 3; p.l1u += b; p.l2u -= b; } // holding: a slow breath
    f.pose = p; }
  return held;
}
function untweenFighters(held) { fighters.forEach((f, n) => { if (held[n]) [f.x, f.y, f.pose, f.hipUp] = held[n]; }); }
// ---------- the battle camera ----------
// Street Fighter 6's framing: a fighter stands about 40% of the screen's height (here 1.5× the stage drawing: about 215 of 540 px), the camera holds both of them in shot and
// follows them along the stage, backing off as they move apart (or one jumps high) and coming in as they close. Nothing in the game's own numbers changes: it only films the stage closer.
const CAM_ZMAX = 1.5, CAM = { z: 0, mx: W / 2, my: H / 2 }; let VIEW = CAM; /* (what is really on the screen: the Lv3 close-up has a camera of its own, js/looks/spec/drama.js) */
// the stage's two walls: stone, with a bright edge and a shadow along it, drawn wherever the camera looks past the end of the stage (the fighters stop WALL_EDGE short of it)
const WALL_EDGE = 42; let wallTile = null;
// A super darkens the whole screen with one big fill: those are kept while the clip is on and laid over the wall afterwards, or the wall would stay bright.
let wallFills = null; { const base = ctx.fillRect; ctx.fillRect = function (x, y, w, h) { if (wallFills && this === ctx && w >= W && h >= H) wallFills.push([this.fillStyle, this.globalAlpha, this.globalCompositeOperation, this.getTransform(), x, y, w, h]); return base.call(this, x, y, w, h); }; }
// Somebody lying, falling or reeling at the wall is drawn far enough from it to fit (the picture only: x is put back by untweenFighters).
function wallSlide(f) { if (!f.pose || f.state === 'attack' || (f.x < WALL_R - 90 && f.x > WALL_L + 90)) return 0;
  const J = solve(f.pose), s = f.ch.scale || 1, E = WALL_EDGE - 10; let a = 0, b = 0; for (const k in J) { const v = J[k]; if (!Array.isArray(v) || typeof v[0] !== 'number') continue; const x = f.x + (f.animDX || 0) + f.facing * s * v[0]; a = Math.max(a, x - WALL_R - E); b = Math.min(b, x - WALL_L + E); }
  return -clamp(a > 0 ? a : b, -90, 90); }
function wallDim() { const L = wallFills; wallFills = null; if (!L || !L.length) return; ctx.save(); ctx.beginPath(); ctx.rect(-2000, -2000, 2000 + WALL_L - WALL_EDGE, 5000); ctx.rect(WALL_R + WALL_EDGE, -2000, 3000, 5000); ctx.clip();
  for (const [st, al, op, tr, x, y, w, h] of L) { ctx.setTransform(tr); ctx.globalAlpha = al; ctx.globalCompositeOperation = op; ctx.fillStyle = st; ctx.fillRect(x, y, w, h); } ctx.restore(); }
const wallInView = () => { const z = VIEW.z || 1; return VIEW.mx - W / 2 / z < WALL_L - WALL_EDGE || VIEW.mx + W / 2 / z > WALL_R + WALL_EDGE; };
function drawWalls() {
  const z = VIEW.z || 1, L = VIEW.mx - W / 2 / z, R = VIEW.mx + W / 2 / z, top = VIEW.my - H / 2 / z - 20, bot = VIEW.my + H / 2 / z + 20, xl = WALL_L - WALL_EDGE, xr = WALL_R + WALL_EDGE;
  if (L >= xl && R <= xr) return;
  if (!wallTile) { const t = document.createElement('canvas'); t.width = 96; t.height = 64; const c = t.getContext('2d'); c.fillStyle = '#3b3050'; c.fillRect(0, 0, 96, 64); c.strokeStyle = 'rgba(15,10,30,.75)'; c.lineWidth = 2;
    for (let r = 0; r < 4; r++) { const y = r * 16; c.beginPath(); c.moveTo(0, y); c.lineTo(96, y); c.stroke(); for (let x = (r & 1) * 24 + 24; x < 120; x += 48) { c.beginPath(); c.moveTo(x - (r & 1 ? 0 : 0), y); c.lineTo(x, y + 16); c.stroke(); } }
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let r = 0; r < 4; r++) c.fillRect(2, r * 16 + 2, 94, 3); wallTile = ctx.createPattern(t, 'repeat'); }
  const side = (x0, x1, edge, dir) => { // x0..x1: the wall's body; edge: the face the fighters stand against; dir: which way the shadow falls (into the wall)
    ctx.save(); ctx.fillStyle = wallTile; ctx.fillRect(x0, top, x1 - x0, bot - top);
    const g = ctx.createLinearGradient(edge, 0, edge + dir * 70, 0); g.addColorStop(0, 'rgba(10,6,25,.0)'); g.addColorStop(1, 'rgba(10,6,25,.55)'); ctx.fillStyle = g; ctx.fillRect(Math.min(edge, edge + dir * 70), top, 70, bot - top);
    ctx.fillStyle = 'rgba(255,225,170,.9)'; ctx.fillRect(edge - (dir < 0 ? 0 : 3), top, 3, bot - top); // the bright edge, plainly where the stage stops
    const gl = ctx.createLinearGradient(edge, 0, edge - dir * 46, 0); gl.addColorStop(0, 'rgba(255,200,120,.28)'); gl.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = gl; ctx.fillRect(Math.min(edge, edge - dir * 46), top, 46, bot - top); ctx.restore(); };
  if (L < xl) side(L - 40, xl, xl, -1);
  if (R > xr) side(xr, R + 40, xr, 1);
}
function battleCam() {
  const [a, b] = fighters; if (!a || !b) return CAM;
  const sa = a.ch.scale || 1, sb = b.ch.scale || 1, minX = Math.min(a.x, b.x) - 100, maxX = Math.max(a.x, b.x) + 100, botY = GROUND + 30;
  const topY = GROUND - Math.max(Math.min(a.y, 300) + 175 * sa, Math.min(b.y, 300) + 175 * sb) - 20;
  let zT = clamp(Math.min(W / (maxX - minX), (H - 40) / (botY - topY), CAM_ZMAX), 1, CAM_ZMAX), up = 0, side = 0;
  if (typeof camFit === 'function') for (const f of [a, b]) { const F = camFit(f); if (F && F[2] >= up) { up = F[2]; side = (F[1] - F[0]) * f.facing; } } // (a big move: js/cam-fit.js)
  if (up) zT = Math.min(zT, Math.max(CAM_ZFIT, H / (up + 15 + CAM_FLOOR)));
  // a soft spring: it starts and stops gently; quick only when somebody would leave the shot
  const snap = !CAM.z || game.camSnap || CAM.snap0 !== game.round, fast = zT < CAM.z && !(up && a.y <= 0 && b.y <= 0), k = zT < CAM.z ? 0.016 : 0.009;
  if (snap) { CAM.z = zT; CAM.vz = CAM.vx = CAM.vy = 0; } else if (fast) { CAM.vz = (zT - CAM.z) * 0.3; CAM.z += CAM.vz; } else { CAM.vz = (CAM.vz + (zT - CAM.z) * k) * (1 - 1.8 * Math.sqrt(k)); CAM.z = clamp(CAM.z + CAM.vz, 1, CAM_ZMAX); }
  const z = CAM.z, PAD = 85, mxT = clamp((minX + maxX) / 2 + clamp(side * 0.12, -40, 40), W / 2 / z - PAD, W - W / 2 / z + PAD), low = up ? clamp(H / z - up - 15, CAM_FLOOR, 58) : 58;
  if (CAM.low == null || snap) CAM.low = low; else CAM.low += (low - CAM.low) * 0.08; // (a tall move: less floor under their feet, more sky above)
  const myT = clamp(GROUND + CAM.low - H / (2 * z), H / 2 / z, H - H / 2 / z);
  if (snap) { CAM.mx = mxT; CAM.my = myT; CAM.snap0 = game.round; game.camSnap = false; } else { CAM.mx += (mxT - CAM.mx) * (up ? 0.1 : 0.2); CAM.my += (myT - CAM.my) * 0.2; }
  CAM.mx = clamp(CAM.mx, W / 2 / z - PAD, W - W / 2 / z + PAD); CAM.my = clamp(CAM.my, H / 2 / z, H - H / 2 / z);
  return CAM;
}
let TUTON = false; // the tutorial draws the stage into the right part of the screen (the course list takes the left)
const TUT_S = 0.62;
function baseT() { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); if (TUTON) { ctx.translate(W * (1 - TUT_S), H * (1 - TUT_S) / 2); ctx.scale(TUT_S, TUT_S); } }
function render() {
  if (game.tutorial && game.mode === 'fight') {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#0a0918'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.beginPath(); ctx.rect(W * (1 - TUT_S), H * (1 - TUT_S) / 2, W * TUT_S, H * TUT_S); ctx.clip(); TUTON = true;
    try { renderCore(); } finally { TUTON = false; ctx.restore(); }
    return;
  }
  renderCore();
}
/* online and on slow devices the bars, names and counters are painted into a picture of their own every third frame and laid down from there: about 110 small drawings less per picture (1.8.8). Not in training, where the numbers must be of this very frame. */
let HUDP = null;
function hudNow() {
  if (!(game.lite || game.liteM) || game.training || game.demo || TUTON) { if (HUDP) HUDP.at = -9; drawHUD(); return; }
  if (!HUDP) { const c = document.createElement('canvas'); HUDP = { c, g: c.getContext('2d'), at: -9 }; }
  const w = Math.ceil(W * DPR), h = Math.ceil(HUD_H * DPR), low = !!(game.combo || game.routeName), P = HUDP; if (P.c.width !== w || P.c.height !== h) { P.c.width = w; P.c.height = h; P.at = -9; }
  if (globalT - P.at >= 3 || globalT < P.at || P.low !== low || P.r !== game.round) { const k = ctx; P.at = globalT; P.low = low; P.r = game.round; P.g.setTransform(1, 0, 0, 1, 0, 0); P.g.clearRect(0, 0, w, h); P.g.setTransform(DPR, 0, 0, DPR, 0, 0); ctx = P.g; try { drawHUD(); } finally { ctx = k; } }
  const y = Math.min(h, Math.ceil((low ? HUD_H : HUD_TOP) * DPR)); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(P.c, 0, 0, w, y, 0, 0, w, y); ctx.imageSmoothingEnabled = true;
}
const HUD_TOP = 126, HUD_H = 236;
function renderCore() {
  baseT();
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, W, H);
  if (game.mode === 'opening') { renderOpening(); return; }
  const sh = game.shake, sx = sh ? vrnd(-sh, sh) : 0, sy = sh ? vrnd(-sh, sh) * 0.6 : 0;
  ctx.save(); ctx.translate(sx, sy);
  if (!MENU_MODE() && fighters.length >= 2) { let c = battleCam(); if (typeof DRAMA !== 'undefined') c = DRAMA.camera(c); VIEW = c; ctx.translate(W / 2, H / 2); ctx.scale(c.z, c.z); ctx.translate(-c.mx, -c.my); } // (the battle camera: close in on the two of them, like a modern fighting game)
  ctx.imageSmoothingQuality = 'low'; if (!(typeof DRAMA !== 'undefined' && !game.superFlash && DRAMA.covers())) ctx.drawImage(bg, 0, 0, W, H); /* (nothing is painted that a Lv3 world covers completely) */ ctx.imageSmoothingQuality = 'high'; // (the finest filter on the soft backdrop was more than half the cost of a frame and looks the same, 1.8.5)
  if (!MENU_MODE() && fighters.length >= 2) drawWalls(); // (past either end of the stage the camera shows a stone wall, so it is plain where the stage stops)
  if (MENU_MODE() || !fighters.length) { drawPreview(); ctx.restore(); return; }
  if (game.superFlash) drawSuperFX(false);
  if (typeof DRAMA !== 'undefined') DRAMA.back(); // (a Lv3 brings its own world: js/looks/spec/drama.js)
  { ctx.save(); baseT(); hudNow(); ctx.restore(); } // (the bars are drawn behind the fighters: one who jumps up passes in front of them)
  const held = tweenFighters(RENDER_ALPHA); // (drawn in between the last two game steps: smooth on any screen)
  const behind = t => t === 'clone' || t === 'decoy' || t === 'guardShadow';
  const clipW = wallInView(); if (clipW) { ctx.save(); ctx.beginPath(); ctx.rect(WALL_L - WALL_EDGE, -2000, WALL_R - WALL_L + 2 * WALL_EDGE, 5000); ctx.clip(); wallFills = []; for (const f of fighters) f.x += wallSlide(f); } // (1.8.8, owner: nothing goes over the wall: fighters, attacks and light end where the stone begins)
  try {
  for (const f of fighters) if (!f.hidden && !f.shadow) drawShadow(f.x, f.y, f.ch.scale);
  drawProjs(projs.filter(p => behind(p.type) || p.coreBeam));
  for (const f of fighters) if (f.golem && typeof drawGolemBack === 'function') drawGolemBack(f);
  if (typeof knBack === 'function') for (const f of fighters) knBack(f); // (Kanade's band-mates and stage, behind everyone)
  for (const f of fighters) if (f.spirit) { if (f.alt) drawInAltHue(() => drawSpirit(f)); else drawSpirit(f); } // Kuro's spirit animals, behind everyone (the second fighter's in another hue)
  const order = [...fighters].sort((p, q) => (p.state === 'attack' ? 1 : 0) - (q.state === 'attack' ? 1 : 0));
  for (const f of order) drawFighter(f);
  for (const f of fighters) if (f.golem) drawGolemFront(f); // (Hohen: the golem's stones flying onto him, or onto them)
  if (typeof knFront === 'function') for (const f of fighters) knFront(f); // (Kanade's sounds, and whoever he put to sleep)
  } catch (e) { wallFills = null; throw e; } finally { untweenFighters(held); }
  drawFlood(); // the Great Flood's water, over their feet
  drawProjs(projs.filter(p => !behind(p.type) && !p.coreBeam));
  for (const f of fighters) { const mv = f.move; if (f.state === 'attack' && mv && mv.giantFist && mv.gfSweep && typeof drawGiantFistTop === 'function') drawGiantFistTop(f); } // (1.7.19: Spirit Fist from up close: the fist on top of both bodies)
  drawParts();
  if (clipW) { ctx.restore(); wallDim(); }
  if (game.training && game.showHitboxes) drawHitboxDebug();
  ctx.restore();
  if (!game.paused) drawAnnounce(); // keep round banners from showing through the pause menu
  if (game.superFlash) drawSuperFX(true);
}
let last = performance.now(), acc = 0, slowAvg = 1000 / 60, qT = 0, RENDER_ALPHA = 0; // RENDER_ALPHA: how far between two game steps this frame is drawn (0–1)
const STEP = 1000 / 60;
function loop(now) {
  requestAnimationFrame(loop); // (first: an error further down must not end the loop for good, 1.8.5)
  const netF = NET.on && game.mode === 'fight'; let dt = Math.min(netF ? 250 : 100, now - last); last = now; // (online a slow frame must not lose time: the opponent would have to wait for it)
  if (dt < (netF ? 250 : 100) && (game.mode === 'fight' || game.mode === 'opening')) { slowAvg = slowAvg * 0.96 + Math.min(dt, 25) * 0.04; /* (one hitch must not lower the picture for good: only a steady slowdown does) */ // too slow for 60 fps? render at a lower resolution
    if (++qT > 30 && slowAvg > 17.6) { qT = 0; if (DPR > 1.05) { QMAX = Math.max(1, DPR - 0.5); game.lite = true; fitCanvas(); slowAvg = STEP; } else if (game.lite && slowAvg > 21 && DPR > 0.72) { QMAX = Math.max(0.7, DPR - 0.15); fitCanvas(); slowAvg = STEP; } else game.lite = true; } } // (still under about 48 frames a second: a little below 1x as well, 1.8.5)
  // (quicker to react: 45 frames; first the resolution steps down to 1×, and the 'lite' mode thins the particles)
  if (Math.abs(dt - STEP) < 1.5) dt = STEP; else if (Math.abs(dt - STEP / 2) < 1) dt = STEP / 2; // snap to the screen's refresh, so a frame that arrives a hair early or late doesn't run zero or two game steps
  acc += NET.on && game.mode === 'fight' ? dt * netRate() : dt;
  if (NET.on && game.mode === 'fight') { // online: a wait for the opponent's buttons no longer throws the time away — the steps it cost are caught up (a few per frame) once they arrive, so the match doesn't run in slow motion after every hiccup
    acc = Math.min(acc, STEP * 16); let ran = 0; while (acc >= STEP && ran < 12) { if (!netStep()) break; acc -= STEP; ran++; } }
  else while (acc >= STEP) { acc -= STEP; try { tick(); } catch (e) { setTimeout(() => { throw e; }); } } // (an error in one frame is reported, and the game goes on)
  RENDER_ALPHA = slowAvg < 13 ? clamp(acc / STEP, 0, 1) : 1; // (blend between steps only on fast screens, 90 Hz and up; at 60 Hz every frame shows the newest step, with no added delay)
  render();
  if ((++touchTick & 7) === 0) { updateTouchUI(); updateMoveList(); } // (the touch controls and the rotate screen, checked a few times a second)
}
let touchTick = 0;

