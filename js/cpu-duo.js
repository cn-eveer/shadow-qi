'use strict';
/* ================= A plan of their own for the CPU's Casey and Leo (1.8.6, owner: 'also improve cpu') =================
   Both only had the plans every fighter shares, which are made for people who fight at arm's length. Measured: Leo won 9 of 28 fights, hardly ever used the dragon from the distance it is made for and did next to
   nothing while transformed; Casey turned his concert on twice in 28 fights and sang into the wind.
   (1) miss: a blow of theirs missed or was guarded: the best answer that still reaches in time, from every distance. (2) poke: from the distance where only he reaches. (3) rise: they are getting up: a low or an overhead,
   thrown so that it is out when they stand. (4) power: the gauge goes into the power-up while they lie on the floor; transformed, Leo stays close and uses his own claws and tail, Casey keeps them inside the ring.
   (5) sleep: Casey sings at someone who cannot get away in time. Everything goes by the level (cfLvl), nothing is faster than a person. DU2_ON = false switches it off. Loaded after cpu-full.js. */
var DU2_ON = window.DU2_ON !== false;
const DU2 = { // [command, near, far, first hit frame, weight]
  kourai: { miss: [['dI', 0, 172, 22, 5], ['dK', 0, 250, 19, 2], ['I', 0, 250, 17, 2], ['ffK', 90, 285, 26, 3], ['bbI', 235, 385, 29, 3], ['ffI', 200, 345, 29, 3]],
    poke: [['I', 150, 250, 17, 3], ['dK', 150, 248, 19, 3], ['K', 175, 212, 19, 2], ['ffI', 250, 340, 29, 2], ['bbI', 280, 380, 29, 1.2], ['J', 0, 130, 11, 1.5], ['U', 0, 140, 11, 1]],
    rise: [['dK', 60, 240, 19, 3], ['K', 60, 210, 19, 3], ['J', 0, 125, 11, 1]],
    awake: [['K', 0, 165, 19, 4], ['I', 0, 150, 17, 2], ['dK', 100, 240, 19, 1], ['J', 0, 125, 11, 1]] },
  kanade: { miss: [['dI', 0, 132, 17, 5], ['J', 0, 172, 9, 2], ['I', 0, 290, 13, 2.5], ['dK', 0, 210, 15, 2], ['bbU', 80, 280, 27, 3], ['ffU', 200, 390, 16, 2]],
    poke: [['I', 170, 290, 13, 3], ['dK', 130, 205, 15, 2], ['J', 90, 172, 9, 2.5], ['ffU', 210, 385, 16, 3], ['bbI', 235, 330, 29, 1.5], ['bbU', 150, 270, 27, 0.8], ['K', 170, 205, 13, 1]],
    rise: [['dK', 60, 205, 15, 3], ['ffI', 60, 170, 21, 1.5], ['J', 0, 165, 9, 1.5]],
    awake: null },
  // Hohen (1.8.7): his stones up close, the golem's charge from the distance and as the answer to a miss; only while no golem is out (his own reach is short then)
  alchemist: { miss: [['ffI', 60, 180, 16, 5], ['ffI', 180, 320, 27, 4], ['dI', 0, 140, 17, 4], ['K', 0, 180, 14, 2], ['I', 0, 140, 13, 1.5], ['U', 0, 175, 9, 1]],
    poke: [['ffI', 220, 330, 21, 3], ['U', 110, 175, 9, 3], ['K', 130, 180, 14, 1.5], ['ffJ', 200, 330, 21, 1.2], ['dJ', 0, 140, 10, 1.5]],
    rise: [['dK', 60, 140, 14, 3], ['U', 60, 170, 9, 1.5], ['ffJ', 120, 300, 21, 1.5]],
    awake: null } };
var HO_SUP = 0.8, HO_ARM = 0.5;
const du2Has = f => !!DU2[f.key] && (f.key === 'alchemist' ? !(typeof hwBare === 'function' && hwBare(f)) : isSpec(f));
function du2Pick(c, T, d, ok) { const L = T.filter(r => d >= r[1] && d <= r[2] && ok(r)).map(r => [r[0], r[4]]), id = L.length && cfPick(c, L); if (!id) return null; cfNote(c, id); c.chainSeq = null; return cfOut(id); }
// the gathering of the power-up takes over a second: only when they have just hit the floor out of reach, or are far away
const du2Safe = (f, o, d) => (o.state === 'down' && o.st < 8 && d > 170) || (d > 400 && ['stand', 'walk', 'crouch'].includes(o.state));
// what an opponent who can act beats on sight up close: the start-up is replaced by a quick low (lows also win against most blows that come out at the same time), or he guards
const DU2_CLOSE = { kourai: [['J', 0, 130, 11, 3], ['U', 0, 145, 11, 1], ['dU', 0, 120, 11, 1]], kanade: [['J', 0, 172, 9, 4], ['dJ', 0, 150, 9, 2], ['U', 0, 140, 9, 1]], alchemist: [['U', 0, 175, 9, 3], ['dJ', 0, 140, 10, 3]] };
const du2Lv1 = f => typeof LV1_PICK !== 'undefined' && !!LV1_PICK[f.key]; // (Leo's O is an attack now: js/lv1/game.js decides when)
function du2Calm(c, f, o, out) {
  const d = Math.abs(o.x - f.x), lv = cfLvl(); if (out.sup) { if (!out.ff && !out.bb && !out.down && !f.kAwake && !du2Lv1(f) && !du2Safe(f, o, d) && Math.random() < 0.4 + 0.6 * lv) return { ...out, sup: false, btn: null }; return out; }
  if (out.grab || !['stand', 'walk', 'crouch', 'guard', 'dash', 'attack', 'getup'].includes(o.state) || (o.state === 'attack' && cfOpen(o)) || o.y > 4) return out;
  const id = cfIdOf(out), r = (CPU_MV[f.key] || {})[id]; if (!r || r[2] < 13 || d > (r[2] >= 20 ? 270 : 190) || r[4].includes('x') || (CF_PARRY[f.key] || []).includes(id) || Math.random() > 0.15 + 0.8 * lv) return out;
  c.chainSeq = null; return du2Pick(c, DU2_CLOSE[f.key], d, () => true) || (d > 150 && du2Pick(c, DU2[f.key].poke, d, r => r[3] < (f.key === 'kourai' ? 20 : 17))) || { ...out, btn: null, ff: false, bb: false, down: false }; }
function du2(c, f, frame, o) {
  const T = DU2[f.key], lv = cfLvl(), d = Math.abs(o.x - f.x), mv = o.state === 'attack' && o.move, on = f.kAwake > 0;
  if (c.du2W != null && frame < c.du2W && !mv) { if (['down', 'getup'].includes(o.state)) return null; } // (nothing planned)
  // (1) an opening
  if (mv && o.y <= 4 && mv.startup < 900 && o.mf > mv.startup + (mv.active || 0) && c.du2M !== o.serial) { const left = mv.startup + (mv.active || 0) + (mv.recovery || 0) - o.mf;
    if (left >= 11) { c.du2M = o.serial; if (Math.random() < 0.25 + 0.65 * lv) { const u = du2Pick(c, T.miss, d, r => r[3] <= left - 1); if (u) return u; } } return null; }
  if (projs.some(q => q.owner === o && !q.dead) || o.y > 4) return null;
  // (4) the power-up while they are on the floor
  if (du2Safe(f, o, d) && !on && !du2Lv1(f) && f.meter >= 100 && f.meter < 285 && c.du2P !== o.kdSerial) { c.du2P = o.kdSerial; if (Math.random() < 0.2 + 0.55 * lv) return cfOut('O'); }
  // (3) they are getting up
  if (o.state === 'getup' && c.du2G !== o.kdSerial) { if (o.st < 6) return null; c.du2G = o.kdSerial; if (Math.random() < 0.15 + 0.5 * lv) return du2Pick(c, T.rise, d, () => true); return null; }
  if (!['stand', 'walk', 'crouch', 'dash'].includes(o.state) || o.wakeT > 0) return null;
  // (2) from his own distance
  if (frame < (c.du2T || 0)) return null; c.du2T = frame + 26 + Math.random() * 60 / (0.4 + lv);
  if (Math.random() > 0.25 + 0.6 * lv) return null;
  if (on && T.awake) return du2Pick(c, T.awake, d, () => true);
  return du2Pick(c, T.poke, d, r => r[3] < 22 || o.state !== 'dash'); }
if (DU2_ON) { const base = CPU.prototype.read; CPU.prototype.read = function (f, frame, o) {
  if (f && o && f !== o && du2Has(f) && !game.demo && !this.route && !f.ch.fused && cfFree(f) && f.atkCD <= 0) { this.cfKey = csKey(f); const u = du2(this, f, frame, o); if (u) { this.ccKey = ccKeyOf(u); return u; } }
  let out = base.apply(this, arguments);
  if (out && out.btn && f && o && du2Has(f) && !game.demo && !this.route && !f.ch.fused && f.y <= 0 && cfFree(f)) out = du2Calm(this, f, o, out);
  // powered up: do not drift away (Leo's claws are short, Casey's ring is KN_BEAT px wide)
  if (out && f && o && f.key !== 'alchemist' && DU2[f.key] && f.kAwake > 0 && !this.route && !out.btn && !out.down && !out.up && cfFree(f) && o.state !== 'attack' && !projs.some(q => q.owner === o && !q.dead)) { const d = Math.abs(o.x - f.x), far = f.key === 'kanade' ? 185 : 140; if (d > far) return { ...out, h: Math.sign(o.x - f.x) }; }
  return out; }; }
// Leo's combos in open play: the low kick opens them, the straight fist (it goes over a crouch and loses to every low) only now and then; the one that starts with the power-up needs the time for it
if (DU2_ON) { const base = pickRoute; pickRoute = function (f, kind, dist) { let r = base.apply(this, arguments); if (!r || !f || f.key !== 'kourai' || kind !== 'neutral') return r; const o = other(f), d = dist == null ? Math.abs(o.x - f.x) : dist;
  for (let i = 0; i < 4 && r; i++) { const k = r.steps[0].key; if (!(k === 'Punch + Kick' ? !du2Safe(f, o, d) : k === 'U' && !(f.ctrl && f.ctrl.ccLeft) && Math.random() < 0.2 + 0.7 * cfLvl())) return r; r = base.apply(this, arguments); }
  return r && r.steps[0].key === 'Punch + Kick' && !du2Safe(f, o, d) ? null : r; }; }
// Hohen's gauge (1.8.7): it all went into the stone armour, often put on in the opponent's face (0.07 supers a fight, the others about 0.7). Now the armour only when it is safe and only now and then; two bars are kept for the Magnum Opus, thrown at someone who is reeling or open
if (DU2_ON) { const base = CPU.prototype.read; CPU.prototype.read = function (f, frame, o) {
  const own = f && o && f !== o && f.key === 'alchemist' && !game.demo && !f.ch.fused && f.y <= 0, d = own ? Math.abs(o.x - f.x) : 0;
  if (own && f.meter >= 200 && this.hoS !== o.serial + o.state && d < 300 && (cfFree(f) || (f.state === 'attack' && f.lastResult === 'hit' && f.move && !f.move.super)) && (o.state === 'stunned' || (o.state === 'hitstun' && o.stun - (o.st || 0) >= 8) || (o.state === 'knock' && o.juggle && o.y > 40 && cfFree(f)) || (o.state === 'attack' && cfOpen(o) && busyLeft(o) >= 24))) {
    this.hoS = o.serial + o.state; if (Math.random() < HO_SUP * cfLvl()) { this.route = null; this.chainSeq = null; return { ...cfOut(f.meter >= 300 ? 'ffO' : 'bbO'), sup: true }; } }
  // a jab that hit: the golem's charge at once (inside a combo it lifts them), then the golem's follow-ups (js/hohen-golem-combos.js)
  const ga = own && !this.route && f.state === 'attack' && !f.gw && f.golem && f.golem.act;
  if (ga && ga.res === 'hit' && (ga.kind === 'lp' || ga.kind === 'lowj') && o.state === 'hitstun' && this.hoJ !== f.serial) { this.hoJ = f.serial; if (Math.random() < 0.25 + 0.6 * cfLvl()) { this.chainSeq = null; return cfOut('ffI'); } }
  const gw = own && !this.route && f.gw; // (the charge has lifted them: J, then I or K, then his own K while they fall)
  if (gw && gw.kind === 'tackle' || (gw && this.hoG === gw)) { const up = o.state === 'knock' && o.juggle, n = gw.n || 0;
    if (this.hoG !== gw && up && gw.hit) { this.hoG = gw; this.hoGo = Math.random() < 0.3 + 0.65 * cfLvl(); }
    if (this.hoG === gw && this.hoGo && up) { this.chainSeq = null; if (n < HW_CHAIN && !f.hwBuf && f.hwWin > 0 && gw.hit) return cfOut(n ? (f.serial % 2 ? 'I' : 'K') : 'J'); this.hoE = frame + 70; return { ...EMPTY }; } }
  if (own && !gw && this.hoE > frame && o.state === 'knock' && o.juggle) { if (cfFree(f) && !hwBare(f) && o.vy < 2) { this.hoE = 0; return cfOut('K'); } if (!cfFree(f)) return { ...EMPTY }; }
  const out = base.apply(this, arguments);
  // his J is a body blow and loses to every low (hurt in half of the tries): against someone on their feet his own low or the jab instead
  if (own && out && out.btn === 'lk' && !out.ff && !out.bb && !out.down && !out.sup && !this.route && cfFree(f) && !hwBare(f) && ['stand', 'walk', 'crouch', 'attack', 'guard'].includes(o.state) && !(o.state === 'attack' && cfOpen(o)) && Math.random() < 0.75) { this.chainSeq = null; return cfOut(d > 140 || Math.random() < 0.5 ? 'U' : 'dJ'); }
  if (own && out && out.sup && !out.ff && !out.bb && !out.down && !this.route && !(du2Safe(f, o, d) && Math.random() < HO_ARM)) return { ...out, sup: false, btn: null };
  return out; }; }
