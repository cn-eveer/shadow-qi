'use strict';
/* ================= The CPU and the supers (1.8.6) =================
   (1) It answers a super the way a player can (js/super-rules.js): forward jump over the user, hold a crouch, dash off the mark, or guard. One decision per super, after a reaction time; the lower the level, the more often it is late or wrong.
   (2) It uses the air supers (js/super-air.js): their rows for CPU_AIR; Hohen has his own few lines, he does not run the shared plan. */
let CU_ON = true;
const CU_P = { easy: [0.3, 0.15], medium: [0.6, 0.35], hard: [0.75, 0.5], hell: [0.88, 0.62], watch: [0.88, 0.62] }; // [does the right thing at all, avoids it instead of guarding]
const cuP = () => CU_P[game.watch ? 'watch' : game.diff] || CU_P.medium;
for (const [k, L] of Object.entries({ ninja: ['ffO'], psychic: ['bbO', 'ffO'], gunman: ['bbO', 'ffO'], kappa: ['bbO', 'ffO'], paladin: ['bbO', 'ffO'], salary: ['bbO', 'ffO'], 'salary:angel': ['bbO', 'ffO'], 'salary:devil': ['bbO', 'ffO'] })) for (const c of L) if (CPU_AIR[k] && !CPU_AIR[k]['a:' + c]) CPU_AIR[k]['a:' + c] = [20, 340, 60, 200];
const cuIdle = () => ({ h: 0, down: false, up: false, btn: null, sup: false, ff: false, bb: false, bf: false, charge: false });
function cuAnswer(c, f, o) {
  const S = srOf(o) || (o.state === 'attack' && o.move && o.move.super && o.move.sr); if (!S || srReel(f)) { if (!S) c.cuM = null; return null; }
  const m = o.move, dir = S.dir, first = (m.kHits && m.kHits.length ? m.kHits[0].su : m.startup) + (o.pre || 0) - o.mf; // frames until the first blow
  if (c.cuM !== m) { c.cuM = m; const [ok, av] = cuP(), r = Math.random(); c.cuW = r < ok * av ? 'avoid' : r < ok ? 'guard' : 'sleep'; c.cuT = Math.round(6 + Math.random() * (c.cuW === 'avoid' ? 5 : 8)); c.cuN = 0; c.cuJ = false; }
  if (c.cuW === 'sleep' || (f.state !== 'jump' && !cfFree(f) && !['guard', 'blockstun', 'crouch'].includes(f.state))) return null;
  if (S.over || (f.x - o.x) * dir < 0) return null; // (behind him: nothing to fear, the usual plan goes on)
  if (++c.cuN < c.cuT) return cuIdle(); // (it has seen the flash: no new attack into it)
  const out = cuIdle(), gap = Math.abs(f.x - o.x);
  if (c.cuW === 'avoid' && !S.got) {
    if (S.a === 'duck') { out.down = true; return out; }
    if (S.a === 'step') { const off = Math.abs(f.x - S.x); if (off > SR_R + 14) { out.h = dir; return out; } if (!c.cuJ && first > 3) { c.cuJ = true; const room = Math.abs((dir > 0 ? WALL_R : WALL_L) - f.x); if (room > 110) { out.h = dir; out.dashTap = -1; out.bbNow = true; return out; } } if (first <= 1) { out.h = dir; return out; } }
    if (S.a === 'jump' || c.cuJ === 'up') { if (f.state === 'jump') return out; if (!c.cuJ && first <= 20 && first > 2 && gap < 330) { c.cuJ = 'up'; out.up = out.upPress = true; out.h = -dir; return out; } }
  }
  out.h = dir; return out; } // (hold back: guard)
{ const base = CPU.prototype.read; CPU.prototype.read = function (f, frame, o) {
  const out = base.apply(this, arguments); if (!CU_ON || !o || !out) return out;
  const A = cuAnswer(this, f, o); if (A) return A;
  if (f.key === 'alchemist' && !f.ch.fused && !(typeof hwBare === 'function' && hwBare(f))) { const D = Math.abs(o.x - f.x), id = f.meter >= 300 ? 'ff' : f.meter >= 200 ? 'bb' : null;
    if (id && f.state === 'jump' && this.cuUp && f.y > 60 && f.vy <= 2 && !f.airAttacked) { this.cuUp = false; return { ...cuIdle(), btn: 'hp', sup: true, [id]: true }; }
    if (f.state !== 'jump') this.cuUp = false;
    if (id && cfFree(f) && !this.route && D > 110 && D < 300 && frame >= (this.cuHop || 0) && ['attack', 'recover', 'walk'].includes(o.state)) { this.cuHop = frame + 200; if (Math.random() < 0.35) { this.cuUp = true; return { ...cuIdle(), up: true, upPress: true, h: Math.sign(o.x - f.x) }; } } }
  return out; }; }
