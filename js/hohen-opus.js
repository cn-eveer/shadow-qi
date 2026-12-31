// Hohen's base supers, told apart (owner: 'almost impossible to dodge', 'lvl2 and lvl3 should have a proper difference').
// Lv2 Magnum Opus: the ring's stones pack into one boulder that rolls straight along the floor: jump it or guard it.
// Lv3 Grand Opus (opusFrame in alchemist.js): the circle stays where the opponent stood; walk, dash or jump out of it.
// (In a combo, on someone already reeling, both still reach them.) The armour's cannons are unchanged.
const HO_ON = true;
const HO = { su: 30, comboSu: 16, v: 9, range: 440, r: 46, grindV: 4, gap: 8, grinds: 3, rec: 30,
  grind: { dmg: 24, stun: 24, bstun: 16, gdrain: 8, hitstop: 4 }, burst: { dmg: 70, stun: 30, bstun: 14, gdrain: 22, hitstop: 14, kd: true, kdVx: 8, kdVy: 13 } };
const hoReeling = o => !!o && ['hitstun', 'knock', 'stunned', 'down', 'getup', 'slashed', 'gbreak'].includes(o.state);
function hoRoll(f, o, mf) {
  const g = f.golem, mv = f.move; f.vx = 0;
  if (mf === 1) { const d = f.facing; f.opus = { roll: true, cfg: OPUS_CFG.alOpus, d, cx: clamp(f.x + d * 74, WALL_L, WALL_R), gx: g.x, gy: g.broken ? 0 : g.y, t: 0, x0: 0, a: 0, n: 0, last: 0, stones: [], burst: false };
    f.opus.x0 = f.opus.cx; g.broken = true; g.brokenT = 9999; g.hidden = true; g.act = null; g.queue = null; if (g.hold) golemRelease(f, o, false); sfx('break'); }
  const c = f.opus; if (!c || !c.roll) return; c.t = mf;
  if (mf <= mv.startup || c.burst) return;
  if (mf === mv.startup + 1) { sfx('bounce'); game.shake = Math.max(game.shake, 8); }
  const v = c.n ? HO.grindV : HO.v, nx = clamp(c.cx + c.d * v, WALL_L, WALL_R), stopped = Math.abs(nx - c.cx) < 0.5;
  c.a += (c.d * v) / HO.r; c.cx = nx;
  if (mf % 3 === 0) { dustAt(c.cx - c.d * 30, false); parts.push({ type: 'spark', x: c.cx - c.d * HO.r * 0.6, y: GROUND - 4, vx: -c.d * rnd(1, 4), vy: rnd(1, 4), life: 12, max: 12, col: '200,160,100' }); }
  const box = { x0: c.cx - HO.r + 8, x1: c.cx + HO.r - 8, y0: 0, y1: HO.r * 2 - 12 }, hu = !o.ko && hurtbox(o, true), touch = !!hu && overlap(box, hu);
  const done = (stopped && !(hoReeling(o) && o.y > 20 && mf < mv.startup + 60)) /* (at the wall it grinds on until a juggled opponent has come down onto it) */ || Math.abs(c.cx - c.x0) >= HO.range;
  if (c.n ? mf - c.last >= HO.gap : touch) {
    const last = c.n >= HO.grinds; c.last = mf; c.n++;
    if (touch || (c.n > 1 && c.hit)) columnHit(f, o, { ...(last ? HO.burst : HO.grind), box: touch ? box : { x0: o.x - 20, x1: o.x + 20, y0: 0, y1: 400 }, push: 0, height: 'mid', label: mv.label, superHit: true }); // (guarded standing or crouching)
    if (c.n === 1) c.hit = o.state === 'hitstun' || o.state === 'knock';
    if (last) return hoBreak(f);
  }
  if (c.hit && c.n && !o.ko && o.state === 'hitstun') { o.x = clamp(c.cx + c.d * (HO.r + 18), WALL_L, WALL_R); o.vx = 0; }
  if (done && !c.n) hoBreak(f);
}
function hoBreak(f) { // it comes apart where it stopped
  const c = f.opus, mv = f.move; c.burst = true; mv.active = f.mf - mv.startup + 1; game.shake = Math.max(game.shake, c.n ? 14 : 7); sfx('break'); dustAt(c.cx, true);
  parts.push({ type: 'ering', x: c.cx, y: GROUND, r: 10, vr: 11, life: 18, max: 18, col: '255,200,110' });
  for (let i = 0; i < 26; i++) parts.push({ type: 'spark', x: c.cx + rnd(-30, 30), y: GROUND - rnd(10, 100), vx: rnd(-6, 6), vy: rnd(1, 9), life: 20, max: 20, col: i % 2 ? '255,220,140' : '170,130,80' });
  opusEnd(f);
}
if (HO_ON) {
  { const base = specialMove; specialMove = function (id) { const mv = base.apply(this, arguments);
    if (id !== 'alOpus' || !mv) return mv;
    Object.assign(mv, { startup: HO.su, active: 100, recovery: HO.rec, unblockable: false, onFrame: hoRoll, poseFn: null, wind: 'alOpus', pose: 'alThrowLow' }); // (arms up as it forms, then down as he sends it)
    mv.onStart = function (f) { if (hoReeling(other(f))) f.move.startup = HO.comboSu; f.invul = f.move.startup + 4; };
    return mv; }; }
  { const base = drawOpusFloor; drawOpusFloor = function (f) {
    const c = f.opus;
    if (c.roll) return;
    base.apply(this, arguments);
    if (c.fixed && !c.burst && c.fade == null) { // where the Grand Opus will close: stand outside this
      const k = clamp(c.t / c.cfg.fly[1], 0, 1); ctx.save(); ctx.translate(c.cx, GROUND - 2); ctx.scale(1, 0.2);
      ctx.fillStyle = `rgba(255,90,140,${0.16 + 0.22 * k})`; ctx.beginPath(); ctx.arc(0, 0, c.cfg.rx, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(255,120,170,.95)'; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, c.cfg.rx * k, 0, Math.PI * 2); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.stroke(); ctx.restore(); } }; }
  { const base = drawOpusFront; drawOpusFront = function (f) {
    const c = f.opus;
    if (!c.roll) return base.apply(this, arguments);
    if (c.burst || c.fade != null) return;
    const pal = golemPal(f), su = f.move && f.move.id === 'alOpus' ? f.move.startup : HO.su, e = clamp(c.t / (su * 0.8), 0, 1), ee = e * e * (3 - 2 * e), R = HO.r, cy = GROUND - R;
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(c.cx, GROUND, R * ee, 9 * ee, 0, 0, Math.PI * 2); ctx.fill();
    if (e >= 1) { ctx.fillStyle = pal.body; ctx.strokeStyle = pal.line; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i < 10; i++) { const an = c.a + i * Math.PI / 5, rr = R * (i % 2 ? 0.9 : 1); ctx[i ? 'lineTo' : 'moveTo'](c.cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore();
    for (let i = 0; i < OR_N; i++) { const an = c.a + i / OR_N * Math.PI * 2, rr = R * (i % 3 ? 0.72 : 0.36), tx = c.cx + Math.cos(an) * rr, ty = cy + Math.sin(an) * rr;
      const [sx, sy] = OR_ON ? orFlyFrom(c.gx, c.gy, i) : [c.gx, GROUND - 90];
      orStone(lerp(sx, tx, ee), lerp(sy, ty, ee) - Math.sin(Math.PI * e) * 60, 13 + (i % 3) * 3, an + i, pal, e >= 1); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; gemGlow([c.cx, cy], pal.core, 9 * ee, globalT); ctx.restore(); }; }
}
