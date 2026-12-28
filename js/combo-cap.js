'use strict';
/* ================= One ceiling for every combo (1.8.4, owner: 'the maximum combo should be 289 and everyone average to that') =================
   (1) A combo without a super never does more than CB_MAX in all. A super inside it is not counted and adds its own damage on top.
   (2) CB_TUNE brings each fighter's strongest full combo (two lifts, two bounces, a finisher) to about that number:
       end  = damage of the blows from the third lift / bounce on (short combos do not change)
       one / next = damage of the attack alone / of the attacks that follow it in a combo (Lyra, Jesse: owner, 'make them stronger, the combos a little too')
       over = [from, x]: damage of the blows once the combo has done that much (Tetsu, Uru: theirs were above it; Tanaka: his change of form starts the lifts and bounces again)
   Measure with tools/qa/full-course.js. Loaded after damage-tune.js and hohen-damage.js. */
const CB_ON = true, CB_MAX = 289, CB_TUNE = { brawler: { over: [200, 0.38] }, tamer: { over: [215, 0.55] }, salary: { over: [220, 0.36] }, staff: { end: 1.42 }, psychic: { one: 1.05, next: 1.2, end: 0.64 }, paladin: { end: 1.4 }, kappa: { end: 1.93 },
  gunman: { one: 1.15, next: 1.2, end: 0.62 }, alchemist: { end: 2.2 }, kagu: { end: 2.2 }, mirai: { end: 1.72 }, miles: { end: 1.25 }, kanade: { next: 0.78, end: 1.25 }, kourai: { next: 0.75, end: 1.45 } };
const CB_FORK = 0.5;
const cbDone = d => Math.max(0, (d.cbHp == null ? d.hp : d.cbHp) - d.hp - (d.cbSup || 0)); // what this combo has done so far, supers left out
const cbRoom = d => CB_ON ? Math.max(0, CB_MAX - cbDone(d)) : 1e9;
if (CB_ON) { const base = dmgTune;
  dmgTune = function (a, h, dmg) {
    let out = base.apply(this, arguments); const d = other(a); if (!d || h.noDmg) return out;
    if (!(d.combo > 1)) { d.cbHp = d.hp; d.cbSup = 0; }
    if (h.superHit || (a.move && a.move.super)) { d.cbSup += Math.min(out, d.hp); return out; }
    const q = CB_TUNE[a.key], own = !(d.combo > 1) || d.comboSerial === a.serial, thr = a.move && (a.move.grab || a.move.kGrab); // (own: the attack that opened the combo, all of its blows)
    if (q && q.one && own && out > 0 && !thr) out = Math.max(1, Math.round(out * q.one));
    if (a.key === 'salary' && a.taMode === 'devil' && d.combo > 1 && h.label === 'Pitchfork Rise') out = Math.max(1, Math.round(out * CB_FORK)); // (the devil's ↓ + I as a follow-up: it did nearly its whole 142 again, two of them were the 289)
    if (q && d.combo > 1 && out > 0) { let k = q.next && !own ? q.next : 1; if (q.end && (d.rises || '').length >= 3) k *= q.end; if (q.over && cbDone(d) > q.over[0]) k *= q.over[1]; if (k !== 1) out = Math.max(1, Math.round(out * k)); }
    return Math.min(out, cbRoom(d)); }; }
