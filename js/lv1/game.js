'use strict';
/* ================= Lv1 attacks in the game (1.8.7; the owner picked one of three for each: horse, rope, stamp, spear vault, mallet) =================
   For the fighters in LV1_PICK the O button (one bar, on the floor) is this attack instead of a power-up. Numbers: js/lv1/kit.js (140, the last blow launches, -20 guarded).
   How it is answered (council): one rule for all of them. JUMP: whoever is off the floor when the first blow comes is missed (forward = over him, like the other jump supers: js/super-rules.js);
   GUARD: standing or crouching, then hit him, he is 20 behind; or be further away than his reach.
   Invincible up to his first blow, like Lv2 and Lv3 (measured with only 12 frames of it: any jab mashed at touching distance stopped it).
   Inside a combo it does 80 % like every super. A new pick: put its letter here, load its file in index.html. */
const LV1_PICK = { ninja: 'a', gunman: 'b', salary: 'b', tamer: 'b', mirai: 'c', miles: 'f', kourai: 'd' }, LV1_CUT = 34;
/* Tanaka possessed has Lv1 attacks of his own, one per form, on the floor and in the air (js/tanaka-forms.js) */
const lv1Key = f => { const F = f.key === 'salary' && f.taMode ? f.taMode + (f.y > 0 ? 'Air' : '') : null; return F && LV1.salary[F] ? F : LV1_PICK[f.key]; };
const lv1Pick = f => f && LV1_PICK[f.key] && LV1[f.key] && LV1[f.key][lv1Key(f)] || null;
const LV1_ID = key => 'lv1_' + key;
for (const k of Object.keys(LV1_PICK)) { SR_LIST[LV1_ID(k)] = 'jump'; SR_REACH[LV1_ID(k)] = (LV1[k][LV1_PICK[k]].from || LV1[k][LV1_PICK[k]].reach) + 100; }
lv1Ja(); for (const k of Object.keys(LV1_PICK)) { const C = LV1[k][LV1_PICK[k]]; LABEL_JA[C.n] = C.j; }
{ const base = startMove; startMove = function (f, mv, ...z) {
  if (mv && mv.kPower && lv1Pick(f) && f.y <= 0) { const m0 = f.meter; lv1Go(f, lv1Key(f)); f.meter = Math.max(0, m0 - 100); f.invul = (f.pre || 0) + f.move.startup + 1; if (game.superFlash && game.superFlash.f === f) game.superFlash.t = game.superFlash.max = LV1_CUT; return; }
  return base.call(this, f, mv, ...z); }; }
{ const base = resetFighter; resetFighter = function (f) { if (f) f.lvL = null; return base.apply(this, arguments); }; }
/* the CPU: as a punish, on somebody it already has in the air, and now and then from the middle of the stage; never out of reach (its combos after it: CPU_JUG 'O', js/cpu-full.js) */
{ const base = CPU.prototype.read; CPU.prototype.read = function (f, frame, o) {
  const out = base.apply(this, arguments), C = f && o && !game.demo && lv1Pick(f); if (!C || !out || this.route || f.ch.fused) return out;
  const D = Math.abs(o.x - f.x), reach = D < C.reach + 50, sure = o.state === 'stunned' || (o.state === 'knock' && o.juggle && o.y > 20 && o.y < 150) || (o.state === 'attack' && cfOpen(o) && busyLeft(o) >= 24) || (o.state === 'recover' && busyLeft(o) >= 24);
  if (out.sup && !out.ff && !out.bb && !out.down) { if (reach && (sure || (!['guard', 'blockstun', 'down', 'getup', 'jump'].includes(o.state) && Math.random() < 0.3))) return out; return { ...out, sup: false, btn: null }; }
  if (f.meter < 100 || !cfFree(f) || !reach || out.sup || this.l1S === o.serial + o.state) return out;
  if (sure && (this.cfGoal === 1 || f.meter < 200 || f.key === 'kourai')) { this.l1S = o.serial + o.state; if (Math.random() < 0.55 * cfLvl()) { this.chainSeq = null; return cfOut('O'); } }
  else if (this.cfGoal === 1 && D > 110 && ['walk', 'stand', 'attack'].includes(o.state) && Math.random() < (f.key === 'kourai' ? 0.03 : 0.006)) /* (Leo's own plan leaves him few free moments) */ return cfOut('O');
  return out; }; }
/* Its launch is free (1.8.8, owner: 'should enable juggle up, it should not count to 2 bounce and 2 juggle'): it always lifts, also after two lifts and two bounces, and uses up neither. */
{ const base = registerRise; registerRise = function (d, kind) { if (d && d.lvFree) { d.liftT = globalT; d.kAllowUp = true; d.kRose = false; return false; } return base.apply(this, arguments); }; }
