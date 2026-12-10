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
].filter(c => !HIDDEN_CHARS.has(c.key));
const OP_PRO = 56; // a short cold open: the circle lights up, then straight into the fights
// the movie: real CPU-vs-CPU matches of the actual game, filmed. Each fight has a fixed random seed, so it is the same fight every time (the seeds were
// picked by sweeping many matches for the ones with the most going on: tools/op-seeds.js). from: steps to fast-forward before the camera starts; len: frames filmed
const OP_MATCHES = [
  { a: 'ninja', b: 'staff', seed: 47, from: 176, len: 210 }, { a: 'brawler', b: 'paladin', seed: 15, from: 112, len: 210 },
  { a: 'psychic', b: 'kappa', seed: 8, from: 316, len: 210 }, { a: 'salary', b: 'gunman', seed: 25, from: 144, len: 210 },
  { a: 'alchemist', b: 'kagu', seed: 25, from: 124, len: 290, nw: 'kagu' }, { a: 'mirai', b: 'ninja', seed: 37, from: 60, len: 290, nw: 'mirai' },
  { a: 'kagu', b: 'mirai', seed: 42, from: 112, len: 270, hp: 380, fin: true }].filter(m => !HIDDEN_CHARS.has(m.a) && !HIDDEN_CHARS.has(m.b));
const OP_NEWS = { head: () => L('A NEW CHALLENGER!', '新たな挑戦者、参戦！'), badge: () => L('NEW!', '新登場') };
const OP_BAT0 = OP_PRO, OP_GROUP = OP_BAT0 + OP_MATCHES.reduce((n, m) => n + m.len, 0), OP_END = OP_GROUP + 260;
function opMatchAt(t) { let s0 = OP_BAT0; for (let i = 0; i < OP_MATCHES.length; i++) { const m = OP_MATCHES[i]; if (t < s0 + m.len) return t >= s0 ? { i, k: t - s0 } : null; s0 += m.len; } return null; }
function opRand() { let t = (OP.rs = (OP.rs + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; } // (the fighters' choices come from this: see opening-seed.js)
function opSim() { // one game step of a filmed fight, on its own clock and its own random stream, so the fight is the same wherever it runs
  game.freeze = Math.min(game.freeze, 2); const g0 = globalT, l0 = game.lite, m0 = game.liteM; globalT = OP.gt++; game.lite = game.liteM = false; game.mode = 'fight'; OP.sim = true; // (a slow screen's lighter drawing must not change the fight: the particle cap is part of it) // (short hit-stops only: in a movie a long one reads as a stutter)
  try { fightTick(); } finally { OP.sim = false; game.mode = 'opening'; globalT = g0; game.lite = l0; game.liteM = m0; }
}
function opPrepMatch(m) { // set up the real game behind the scenes for a match (the fast-forward to its best part comes after: opRunUp)
  OP.prep = { m, n: 0 }; OP.muted = true; OP.rs = m.seed >>> 0; OP.gt = 0;
  game.p1Char = m.a; game.p2Char = m.b; startMatch(false, true);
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
  const [a, b] = fighters, zt = game.superFlash || OP.punch > 0 ? 1.95 : 1.5;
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
  drawProjs(projs.filter(p => behind(p.type)));
  for (const f of fighters) if (f.spirit) { if (f.alt) drawInAltHue(() => drawSpirit(f)); else drawSpirit(f); } // Kuro's spirit animals, behind everyone (the second fighter's in another hue)
  for (const f of [...fighters].sort((p, q) => (p.state === 'attack' ? 1 : 0) - (q.state === 'attack' ? 1 : 0))) drawFighter(f);
  for (const f of fighters) if (f.golem) drawGolemFront(f); // (Magnum Opus: the stones flying onto them, and the shell of rock)
  drawFlood(); // (the Great Flood's water shows in the reel too)
  drawProjs(projs.filter(p => !behind(p.type)));
  drawParts();
  ctx.restore();
  untweenFighters(held); // (back to where the game has them)
  if (game.superFlash) drawSuperFX(true);
  // a name plate in each corner (slanted, in the fighter's colour); the newcomer's wears a NEW badge
  const tk = ease(k / 14), plate = (r, key, left) => {
    ctx.save(); ctx.translate((left ? -1 : 1) * 300 * (1 - tk), 0); ctx.fillStyle = `rgba(${r.col},0.88)`; ctx.beginPath();
    if (left) { ctx.moveTo(0, H - 96); ctx.lineTo(300, H - 96); ctx.lineTo(272, H - 48); ctx.lineTo(0, H - 48); } else { ctx.moveTo(W, H - 96); ctx.lineTo(W - 300, H - 96); ctx.lineTo(W - 272, H - 48); ctx.lineTo(W, H - 48); }
    ctx.closePath(); ctx.fill(); opBigText(nm(CHARS[key]).toUpperCase(), left ? 22 : W - 22, H - 62, 28, '#ffffff', 1, left ? 'left' : 'right', true);
    if (key === 'kagu' || key === 'mirai') opNewBadge(left ? 290 : W - 290, H - 104, 0.9, 1, left ? 0.22 : -0.22);
    ctx.restore(); };
  plate(ra, m.a, true); plate(rb, m.b, false);
  if (m.nw && k < 78) { // the newcomer's fight opens with the warning stamp, over the action
    const a = k < 8 ? k / 8 : k > 66 ? (78 - k) / 12 : 1, sb = ease(k / 10), col = OP_ROSTER.find(q => q.key === m.nw).col;
    ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); opStripes(64 - (1 - sb) * 40, 12, k * 5, col, 1);
    const sc = 1 + (1 - ease(k / 8)) * 1.6; ctx.translate(W / 2, 118); ctx.scale(sc, sc); opBigText(OP_NEWS.head(), 0, 0, L(46, 40), '#ffffff', 1, 'center', true); ctx.restore();
    ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); opStripes(150 + (1 - sb) * 40, 12, -k * 5, col, 1); ctx.restore();
    if (k < 8) opFlash(0.5 - k * 0.06);
  }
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
  const line = L('ELEVEN WARRIORS. ONE STAGE.', '十一人の戦士、ひとつの舞台。'), tag = L('ELEVEN WARRIORS. ONE STAGE.', '十一人の戦士。ひとつの舞台。');
  jobs = [['SHADOW', 84, '#ffffff', false], ['✕', 72, '#ff6b8a', false], ['QI', 84, '#ffffff', false],
    [tag, 24, '#ffd27a', false], [L('SUPER!', '超必殺！'), 48, '#ffd23f', true], [L('PRESS ENTER', 'Enterキーで開始'), 20, '#ffffff', false], [L('TAP TO START', 'タップで開始'), 20, '#ffffff', false],
    ...OP_ROSTER.map(r => [nm(CHARS[r.key]).toUpperCase(), 28, '#ffffff', true]),
    [OP_NEWS.head(), L(46, 40), '#ffffff', true], [OP_NEWS.badge(), L(20, 15), '#ffffff', true]];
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
  const mi = opMatchAt(t);
  if (mi) { const m = OP_MATCHES[mi.i]; if (OP.m !== mi.i || mi.k === 0) opStartMatch(mi.i);
    if (mi.k === 0) sfx('swing');
    if (m.nw && mi.k === 3) sfx('super'); if (m.nw && mi.k === 12) { sfx('hitH'); sfx('break'); }
    const [a, b] = fighters; if (a.hp < OP.lastHp[0] - 30 || b.hp < OP.lastHp[1] - 30) OP.punch = 18; OP.lastHp = [a.hp, b.hp]; // a heavy hit: the camera punches in
    if (game.superFlash) OP.punch = 20;
    if (OP.punch > 0) OP.punch--;
    if (game.phase === 'fight' || game.phase === 'ko') opSim(); // (after the K.O. blow it holds on the last picture: no round-end screens)
    opCamUpdate();
  } else OP.m = -1;
  if (t >= OP_PRO - 40 && t < OP_PRO) { if (!OP.prep || OP.prep.m !== OP_MATCHES[0]) opPrepMatch(OP_MATCHES[0]); opRunUp(8); } // the first fight is set up a little at a time during the end of the cold open, not all in one frame
  if (t === OP_GROUP + 2) sfx('rise');
  if (t > OP_GROUP && (t - OP_GROUP) % 9 === 6 && t - OP_GROUP < 80) sfx('hitH'); // each fighter lands
  if (t === OP_GROUP + 86) { sfx('super'); sfx('ko'); }
  if (t >= OP_END + 420) endOpening(); // nobody pressed anything: go on to the title screen
}
const ease = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3), easeIn = x => Math.pow(clamp(x, 0, 1), 3);
function opPose(key, pose, x, y, facing, o = {}) { const p = typeof pose === 'string' ? POSES[pose] : pose; drawBody(key, p, x, y, facing, hipFor(p), o); }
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
  opMirai: P(-6, 160,176, -30,50, 20,8, -30,-10),      // one arm up with the gadget glowing, a cheerful grin
  opAlchemist: P(-4, 128,162, -66,-40, 26,3, -24,-8), // a glowing stone held up to the light, the other hand open toward his golem
});
// the closing shot: everyone arrives in their own way and holds their own pose, at different depths around the logo
const OP_TEAM = [ // back row first (drawn behind, a little higher up the ridge), then the front row; evenly spaced so nobody hides anybody
  { key: 'psychic', pose: 'opPsychic', x: 150, y: -34, sc: 0.88, f: 1, enter: 'fade', fx: 'orbs' },
  { key: 'paladin', pose: 'opPaladin', x: 335, y: -44, sc: 0.88, f: 1, enter: 'drop', fx: 'wings' },
  { key: 'staff', pose: 'opStaff', x: 705, y: -40, sc: 0.88, f: -1, enter: 'drop', fx: 'spin' },
  { key: 'salary', pose: 'opSalary', x: 890, y: -30, sc: 0.88, f: -1, enter: 'slide', fx: 'papers' },
  { key: 'alchemist', pose: 'opAlchemist', x: 545, y: -46, sc: 0.84, f: 1, enter: 'fade', fx: 'golem' }, // (back row, centre: his golem looms behind him)
  { key: 'kappa', pose: 'opKappa', x: 60, y: 0, sc: 1, f: 1, enter: 'jump', fx: 'water' },
  { key: 'ninja', pose: 'opNinja', x: 242, y: -10, sc: 1, f: 1, enter: 'smoke', fx: 'shadow' },
  { key: 'brawler', pose: 'opBrawler', x: 630, y: -10, sc: 1, f: -1, enter: 'drop', fx: 'qi' },
  { key: 'gunman', pose: 'opGunman', x: 797, y: 0, sc: 1, f: -1, enter: 'slide', fx: 'dust' },
  { key: 'kagu', pose: 'opKagu', x: 385, y: 0, sc: 1, f: 1, enter: 'fade', fx: 'embers' }, // (front row, between Kuro and Tetsu: the blade drawn, embers drifting up)
  { key: 'mirai', pose: 'opMirai', x: 505, y: 0, sc: 1, f: -1, enter: 'jump', fx: 'wind' }, // (she hops in, one arm up, wind swirling round her boots)
].filter(m => !HIDDEN_CHARS.has(m.key));
if (HIDDEN_CHARS.size) { const X = { psychic: 190, paladin: 480, staff: 770, ninja: 335, brawler: 625, gunman: 850 }; for (const m of OP_TEAM) if (X[m.key] != null) m.x = X[m.key]; } // (only when someone is hidden — with all nine the layout above is already evenly spaced; the hidden fighters left the group: the rest stand evenly spaced)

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
    opBigText(L('ELEVEN WARRIORS. ONE STAGE.', '十一人の戦士。ひとつの舞台。'), W / 2, 178, 22, '#ffd27a', clamp((k - L0 - 18) / 15, 0, 1));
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
    const mi = opMatchAt(t);
    if (mi && OP.m === mi.i && fighters.length) opRenderMatch(mi.i, mi.k + (tf - t)); else { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); }
  } else opGroup(tf - OP_GROUP);
  // letterbox, and how to skip
  ctx.fillStyle = '#000'; if (t < OP_GROUP) { ctx.fillRect(0, 0, W, 34); ctx.fillRect(0, H - 34, W, 34); }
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
const CAM_ZMAX = 1.5, CAM = { z: 0, mx: W / 2, my: H / 2 };
// the stage's two walls: stone, with a bright edge and a shadow along it, drawn wherever the camera looks past the end of the stage (the fighters stop WALL_EDGE short of it)
const WALL_EDGE = 30; let wallTile = null;
function drawWalls() {
  const z = CAM.z || 1, L = CAM.mx - W / 2 / z, R = CAM.mx + W / 2 / z, top = CAM.my - H / 2 / z - 20, bot = CAM.my + H / 2 / z + 20, xl = WALL_L - WALL_EDGE, xr = WALL_R + WALL_EDGE;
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
  const sa = a.ch.scale || 1, sb = b.ch.scale || 1, minX = Math.min(a.x, b.x) - 100, maxX = Math.max(a.x, b.x) + 100;
  const topY = GROUND - Math.max(Math.min(a.y, 300) + 175 * sa, Math.min(b.y, 300) + 175 * sb) - 20, botY = GROUND + 30;
  const zT = clamp(Math.min(W / (maxX - minX), (H - 40) / (botY - topY), CAM_ZMAX), 1, CAM_ZMAX);
  if (!CAM.z || game.camSnap) { CAM.z = zT; game.camSnap = false; } else CAM.z += (zT - CAM.z) * (zT < CAM.z ? 0.3 : 0.08); // (backing off is quick, so nobody leaves the shot; coming back in is slow and smooth)
  const z = CAM.z, PAD = 85, mxT = clamp((minX + maxX) / 2, W / 2 / z - PAD, W - W / 2 / z + PAD), myT = clamp(GROUND + 58 - H / (2 * z), H / 2 / z, H - H / 2 / z);
  if (CAM.snap0 !== game.round || game.camSnap) { CAM.mx = mxT; CAM.my = myT; CAM.snap0 = game.round; } else { CAM.mx += (mxT - CAM.mx) * 0.2; CAM.my += (myT - CAM.my) * 0.2; }
  CAM.mx = clamp(CAM.mx, W / 2 / z - PAD, W - W / 2 / z + PAD); CAM.my = clamp(CAM.my, H / 2 / z, H - H / 2 / z);
  return CAM;
}
function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, W, H);
  if (game.mode === 'opening') { renderOpening(); return; }
  const sh = game.shake, sx = sh ? vrnd(-sh, sh) : 0, sy = sh ? vrnd(-sh, sh) * 0.6 : 0;
  ctx.save(); ctx.translate(sx, sy);
  if (game.mode !== 'menu' && fighters.length >= 2) { const c = battleCam(); ctx.translate(W / 2, H / 2); ctx.scale(c.z, c.z); ctx.translate(-c.mx, -c.my); } // (the battle camera: close in on the two of them, like a modern fighting game)
  ctx.drawImage(bg, 0, 0, W, H);
  if (game.mode !== 'menu' && fighters.length >= 2) drawWalls(); // (past either end of the stage the camera shows a stone wall, so it is plain where the stage stops)
  if (game.mode === 'menu' || !fighters.length) { drawPreview(); ctx.restore(); return; }
  if (game.superFlash) drawSuperFX(false);
  const held = tweenFighters(RENDER_ALPHA); // (drawn in between the last two game steps: smooth on any screen)
  const behind = t => t === 'clone' || t === 'decoy' || t === 'guardShadow';
  try {
  for (const f of fighters) if (!f.hidden && !f.shadow) drawShadow(f.x, f.y, f.ch.scale);
  drawProjs(projs.filter(p => behind(p.type)));
  for (const f of fighters) if (f.spirit) { if (f.alt) drawInAltHue(() => drawSpirit(f)); else drawSpirit(f); } // Kuro's spirit animals, behind everyone (the second fighter's in another hue)
  const order = [...fighters].sort((p, q) => (p.state === 'attack' ? 1 : 0) - (q.state === 'attack' ? 1 : 0));
  for (const f of order) drawFighter(f);
  for (const f of fighters) if (f.golem) drawGolemFront(f); // (Hohen: the golem's stones flying onto him, or onto them)
  } finally { untweenFighters(held); }
  drawFlood(); // the Great Flood's water, over their feet
  drawProjs(projs.filter(p => !behind(p.type)));
  drawParts();
  if (game.training && game.showHitboxes) drawHitboxDebug();
  ctx.restore();
  drawHUD();
  if (!game.paused) drawAnnounce(); // keep round banners from showing through the pause menu
  if (game.superFlash) drawSuperFX(true);
}
let last = performance.now(), acc = 0, slowAvg = 1000 / 60, qT = 0, RENDER_ALPHA = 0; // RENDER_ALPHA: how far between two game steps this frame is drawn (0–1)
const STEP = 1000 / 60;
function loop(now) {
  let dt = Math.min(100, now - last); last = now;
  if (dt < 100 && (game.mode === 'fight' || game.mode === 'opening')) { slowAvg = slowAvg * 0.96 + dt * 0.04; // too slow for 60 fps? render at a lower resolution
    if (++qT > 45 && slowAvg > 19) { qT = 0; if (DPR > 1.05) { QMAX = Math.max(1, DPR - 0.5); game.lite = true; fitCanvas(); slowAvg = STEP; } else game.lite = true; } } // (quicker to react: 45 frames; first the resolution steps down to 1×, and the 'lite' mode thins the particles)
  if (Math.abs(dt - STEP) < 1.5) dt = STEP; else if (Math.abs(dt - STEP / 2) < 1) dt = STEP / 2; // snap to the screen's refresh, so a frame that arrives a hair early or late doesn't run zero or two game steps
  acc += dt;
  if (NET.on && game.mode === 'fight') { // online: a wait for the opponent's buttons no longer throws the time away — the steps it cost are caught up (a few per frame) once they arrive, so the match doesn't run in slow motion after every hiccup
    acc = Math.min(acc, STEP * 8); let ran = 0; while (acc >= STEP && ran < 6) { if (!netStep()) break; acc -= STEP; ran++; } }
  else while (acc >= STEP) { tick(); acc -= STEP; }
  RENDER_ALPHA = slowAvg < 13 ? clamp(acc / STEP, 0, 1) : 1; // (blend between steps only on fast screens, 90 Hz and up; at 60 Hz every frame shows the newest step, with no added delay)
  render();
  if ((++touchTick & 7) === 0) { updateTouchUI(); updateMoveList(); } // (the touch controls and the rotate screen, checked a few times a second)
  requestAnimationFrame(loop);
}
let touchTick = 0;

