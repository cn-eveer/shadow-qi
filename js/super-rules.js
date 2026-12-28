'use strict';
/* ================= How a super is avoided (1.8.6; owner: 'jumping over means going over him and getting behind, so the attack goes over you; standing in front during the attack you get hit, unless you guard'; council) =================
   Every blow asks where the opponent is NOW, nothing switches the super off:
     jumped over him and behind him = never hit (S.over; only a JUMP across counts, a user who runs past somebody still hits them)
     in front = hit, or guarded (guard always works, standing or crouching, also on landing)
     SR_ANS, what the picture shows: jump = the blows run low, one jump clears them until it comes down | duck = the blows run at head height, over a crouch for as long as it is held | step = they fall on a mark (SR_R px each side), and only there (the drawn pool is 62 px each side, plus half a body); until it touches somebody the user stays SR_SHORT px short of the mark, so what is drawn ends there too; a back dash off the mark carries to SR_OFF px
     over a duck / jump super a jumper whose feet are above SR_HIGH is out of its way too; a second jump in front is not safe.
   A forward jump against a super is carried over its user (srOver: lands SR_BEHIND px behind, at most SR_VX px a frame; in a corner the user makes room by moving forward), like jumping over a Guard Dash.
   The user never turns round while it runs. A super that catches a reeling opponent (combo) connects in full, as before.
   SR_REACT: at least this many frames between the end of the flash and the opening blow. Not in the table: Hohen's (own rules, js/hohen-opus.js). */
let SR_ON = true;
const SR_REACT = 20, SR_R = 82, SR_SHORT = 100, SR_OFF = 135, SR_FAR = 380, SR_HIGH = 100, SR_BEHIND = 85, SR_VX = 14, SR_ANS = SR_LIST; // (the answer per super: js/super-answers.js, also read by the move list)
const SR_PASS = /^ml/; // (Miles runs through people: once he is jumped over, his runs play further on, away from them)
const srReel = d => !!(d.juggle || d.kJug || ['hitstun', 'knock', 'down', 'getup', 'stunned', 'slashed', 'gbreak', 'ko'].includes(d.state));
const srOpen = m => m.kHits && m.kHits.length ? m.kHits[0].su - 2 + (m.kHits[0].act || 3) + 2 : m.startup + 16; // the last frame of the opening blow
const srAir = d => (d.y > 0 || game.frame - (d.srLand || -99) < 6) && !srReel(d); // (six frames of grace on landing: time for a held-back guard to come up)
const srSafe = (S, d) => !!(S.over || !S.raw && ( S.a === 'jump' && srAir(d) && S.jumps < 2 || S.a !== 'step' && srAir(d) && d.y > SR_HIGH && S.jumps < 2 || S.a === 'duck' && d.y <= 6 && (d.state === 'crouch' || d.move && d.move.crouch || (typeof hfCrouchCapOf === 'function' && !!hfCrouchCapOf(d))) || S.a === 'step' && (Math.abs(d.x - S.x) > SR_R || d.srOver && d.y > 40)));
const srOf = f => { const m = f && f.state === 'attack' && f.move, S = m && m.super && m.sr; return SR_ON && S && !S.got ? S : null; }; // the running super of f that has touched nobody yet
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments), m = f && f.move;
  if (!SR_ON || !m || !mv.super || !m.super || m.sr !== undefined || !SR_ANS[m.id]) return r;
  m.sr = null; const o = other(f); if (!o || srReel(o)) return r;
  const dir = Math.sign(o.x - f.x) || f.facing, S = m.sr = { a: SR_ANS[m.id], x: f.x + dir * Math.min(SR_FAR, Math.abs(o.x - f.x)), dir, got: false, miss: false, over: false, jumps: 0, air: o.y > 6, x0: f.x, R: srReach(m.id), C: SR_WIDE[m.id] }; if (srFarOff(S, o.x)) S.x = srAim(S, o.x); S.px = S.x; S.jumps = S.air ? 1 : 0; f.srLast = S; if (m.id === 'alOpus') { S.raw = true; return r; } // (Hohen's boulder rolls and touches by itself: only the jump over him is shared)
  const lack = SR_REACT - (m.kHits && m.kHits.length ? m.kHits[0].su - 1 : m.startup); if (lack > 0) f.pre = (f.pre || 0) + lack;
  const of = m.onFrame, rc = m.recovery; if (m.id === 'thousandFists') m.recovery = 38;
  m.onFrame = function (f2, o2, mf) {
    if (S.got) return of && of.apply(this, arguments);
    S.miss = mf > srOpen(m); // (nobody touched yet: the picture plays dimmer, where they stand or stood)
    if (S.a !== 'step' && !S.over && o2.y <= 6 && (o2.x - f2.x) * S.dir > 0) S.px = srAim(S, o2.x); // (a mark on the floor stays where it is: the picture must not follow whoever stepped off it)
    if (of) { const X = S.a === 'step' ? S.x : S.over && SR_PASS.test(m.id) ? clamp(S.px + S.dir * 220, WALL_L, WALL_R) : S.px, q = Object.create(o2, { x: { value: X, writable: true }, y: { value: 0, writable: true }, vx: { value: 0, writable: true }, vy: { value: 0, writable: true } }); of.call(this, f2, S.over || S.a === 'step' || o2.y > 6 || srFarOff(S, o2.x) ? q : o2, mf); } // (it flies at the mark, or at the place in front, never after a jumper)
    if (S.over && !S.got) f2.facing = S.dir; };
  S.rc = rc; return r; }; }
{ const base = applyHit; applyHit = function (a, d, h, ...z) { if (h && h.label === 'Crystal Storm') h = { ...h, height: 'mid', low: false }; // (Lyra's Lv3: half of its shards used to go through a standing guard)
  const m = a && a.state === 'attack' && a.move, S = m && m.super ? m.sr : h && h.superHit && a ? a.srLast : null, fists = m && m.id === 'thousandFists';
  if (!SR_ON || !S || S.got || a === d) { const r = base.call(this, a, d, h, ...z); if (r === 'block' && fists) m.recovery = 58; return r; }
  if (!srReel(d) && (srSafe(S, d) || srFarOff(S, d.x) || !sshTouch(a, d))) return null;
  const r = base.call(this, a, d, h, ...z); if (r) { S.got = true; S.miss = false; if (fists) m.recovery = r === 'block' ? 58 : S.rc; } return r; }; } // (guarded, Lyra's Lv3 left her +5: now about -40 like the others')
/* the jump over him */
{ const base = startJump; startJump = function (f, inp) { const r = base.apply(this, arguments), o = other(f), S = o && srOf(o); f.srOver = null;
  if (S && !S.over) { S.jumps++; const gap = (f.x - o.x) * S.dir; if (S.jumps === 1 && inp && inp.h && Math.sign(inp.h) === -S.dir && gap > 0) f.srOver = { o, S }; }
  return r; }; }
{ const base = update; update = function (f, o, inp) { const r = base.apply(this, arguments), J = f && f.srOver;
  if (f) { if (f.y > 0) f.srUp = true; else if (f.srUp) { f.srUp = false; f.srLand = game.frame; } }
  if (f && o) { const S = srOf(o); if (S && !S.over && f.y > 6 && (f.x - o.x) * S.dir < -4) S.over = true; if (S && S.over && f.y <= 0 && !SR_PASS.test(o.move.id) && (f.x - o.x) * S.dir > 12) S.over = false; }
  { const S = f && srOf(f), f2 = f; if (S && S.a === 'step' && !S.raw) { const p0 = S.ux == null ? f2.x : S.ux, a0 = (S.x - p0) * S.dir, a1 = (S.x - f2.x) * S.dir; if (a1 < SR_SHORT) f2.x = clamp(S.x - S.dir * Math.min(SR_SHORT, Math.max(a1, a0) + (a0 < SR_SHORT ? 14 : 0)), WALL_L, WALL_R); S.ux = f2.x; } } // (after everything that moves him)
  if (f && o && f.state === 'bdash' && f.y <= 6) { const S = srOf(o), off = S && S.a === 'step' ? (f.x - S.x) * S.dir : -1; if (off > 0 && off < SR_OFF) f.x = clamp(f.x + S.dir * Math.min(5, SR_OFF - off), WALL_L, WALL_R); }
  if (!J) return r;
  if (f.y <= 0 || f.state !== 'jump' || J.o !== o) { f.srOver = null; return r; }
  const g = G * (f.jumpG || 1), t = Math.max(1, (f.vy + Math.sqrt(Math.max(0, f.vy * f.vy + 2 * g * f.y))) / g), dir = J.S.dir, edge = dir > 0 ? WALL_L : WALL_R, room = Math.abs(o.x - edge);
  if (room < SR_BEHIND && o.state === 'attack') o.x += dir * Math.min(6, SR_BEHIND - room); // (his back to the wall: he moves forward under the jumper)
  f.vx = clamp((o.x - dir * SR_BEHIND - f.x) / t, -SR_VX, SR_VX); return r; }; }
{ const base = resetFighter; resetFighter = function (f) { if (f) f.srOver = f.srLast = null; if (f) { f.srUp = false; f.srLand = -9; } return base.apply(this, arguments); }; }
// (nobody's body stops the jump over him, also when he hovers)
{ const over = (a, b) => (a && a.srOver && a.y > 0) || (b && b.srOver && b.y > 0);
  { const base = pushApart; pushApart = function (a, b) { if (over(a, b)) return; return base.apply(this, arguments); }; }
  { const base = bodyKeep; bodyKeep = function (a, b) { if (over(a, b)) return; return base.apply(this, arguments); }; } }
