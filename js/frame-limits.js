'use strict';
/* ================= Frame limits for every fighter (1.7.16, owner) =================
   Normals (and every string step):   start-up 10-24F, active 10-16F, recovery >= 10F.
   Techniques (specials, air ones too): start-up >= 16F, active 15-35F, recovery >= 15F.
   Parries:                            start-up 6-8F (7), window (active) 10-15F, recovery 10-15F.
   Supers, grabs, traps, heals, power-ups, the Guard Dash and held charges are exempt.
   The numbers are counted from the move's own clock: a slower start-up is added as wind-up frames (f.pre, like the move's other tells), a longer active
   window and recovery are added to the move. The guard minus and the hit plus are counted from the END of the move (frame-171 / fixAdv), so they keep
   their old numbers on their own. Then they are held in a range (normals: hit +0..+8, counter up to +10, guard +2..-26; string steps: guard -8..-15, hit +2..+8).
   The old 'give the extra active frames back on contact' (1.7.11) is switched off for these moves, so the active window is real on a hit too.
   Loaded last of the frame-data wrappers. Switch off for measuring with FL_ON = false. */
let FL_ON = true;
const FL = { N: { su: [10, 24], ac: [10, 16], rc: 10 }, T: { su: [16, 999], ac: [15, 35], rc: 15 }, P: { su: 7, ac: [10, 15], rc: [10, 15] } };
const FL_KEY = { staff: { su: 13, ac: 15 }, psychic: { su: 0, ac: 0, rc: 15 }, paladin: { su: 0, ac: 0, rc: 13 } }; // (Lyra: normals recover at least 15F) // (owner: Mei starts up in at least 13F and is active at least 15F)
// travelling techniques whose first blow lands when the dash / leap arrives (gap dependent): no wind-up frames are added on top of the travel (1.7.16, Tanaka: the added 7-11F put
// the landing from 300 px at 31-37F, past the 'about frame 26' rule). Active / recovery limits still apply.
const FL_NOPRE = { salary: /^(Paper Cut Dash|Briefcase Smash|Rush Hour Kick|Wet Floor Slide|Dogeza Uppercut|Divine Jab|Halo Fist|Angel Glide|Holy Ascension|Beast Lunge|Savage Maul|Tail Lash)$/ };
const FL_SKIP = /Aegis|Call|Trap|Heal|Guard Dash|Showdown|Rune Seal|Possession|Shell Guard|Decoy|Whirling Guard/i;
// the training readout was planned when the move started, before these limits: plan it again from the final numbers
function flFd(f, m) { const d = f.fd; if (!d || d.mv !== m || d.live || d.done) return; d.su = m.startup < 900 ? f.pre + (m.hitbox && m.hitFrom != null ? m.hitFrom : m.startup) + 1 : null; d.act = m.active < 900 ? m.active + (m.hitbox && m.hitFrom != null ? m.startup - m.hitFrom : 0) : null; d.rec = m.recovery; }
const flClamp = (v, a, b) => Math.max(a, Math.min(b, v));
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.state === 'attack' ? f.move : null;
  if (!FL_ON || !m || m.flDone || m.startup >= 900 || m.super || m.grab || m.kGrab || m.heal || m.trap || m.kPower || m.kTackle || m.held || m.aegis || m.barrier || FL_SKIP.test(m.label || m.id || '')) return r;
  m.flDone = true;
  if (m.parry) { // parry: ready on the 7th frame, a 10-15F window, 10-15F recovery
    m.startup = FL.P.su; m.active = flClamp(m.active || 0, FL.P.ac[0], FL.P.ac[1]); m.recovery = flClamp(m.recovery || 0, FL.P.rc[0], FL.P.rc[1]); flFd(f, m); return r; }
  if (!(m.dmg > 0 || m.normal || m.inString || m.kSeq || m.f171t || m.proj)) return r;
  let L = m.normal || m.inString ? FL.N : FL.T; const isN = L === FL.N;
  if (FL_KEY[f.key]) { const k = FL_KEY[f.key]; L = { su: [Math.max(L.su[0], k.su), Math.max(L.su[1], k.su)], ac: [Math.max(L.ac[0], k.ac), Math.max(L.ac[1], k.ac)], rc: isN && k.rc ? Math.max(L.rc, k.rc) : L.rc }; } // (per-fighter minimum)
  // start-up: the first blow's frame = wind-up + start-up (+1), moved into the range with wind-up frames
  const cur = f.pre + (m.hitbox && m.hitFrom != null ? m.hitFrom : m.startup) + 1;
  // a follow-up into a combo keeps its old frames (an opponent juggled, knocked or in hit-stun after a normal / technique: air chases, links and cancels were
  // timed on them); a string step (the opponent is held in hit-stun on purpose) and the first blow of an exchange get the limits
  const oc = typeof other === 'function' ? other(f) : null, stunned = !!oc && (oc.juggle || ['hitstun', 'knock', 'stunned', 'slashed', 'down', 'gbreak'].includes(oc.state));
  if (stunned && !(m.inString && oc.state === 'hitstun' && !oc.juggle)) { return r; } // (old frames: air chases and links were timed on them)
  if (FL_NOPRE[f.key] && FL_NOPRE[f.key].test(m.label || '')) { /* travel decides the landing frame */ } else if (cur < L.su[0]) { const x = L.su[0] - cur; f.pre += x; m.flPre = x; } else if (cur > L.su[1] && f.pre > 0) { const x = Math.min(f.pre, cur - L.su[1]); f.pre -= x; m.flPre = -x; }
  if (m.preTotal != null) m.preTotal = f.pre;
  // active: the whole window (declared + the 1.7.11 extension), kept on a hit too
  const had = m.active || 0, want = flClamp(had, L.ac[0], L.ac[1]);
  m.activeAdd = 0; m.addCut = 1; m.kActExt = 0;
  if (want !== had) { m.active = want; if (m.kHits && m.kHits.length) m.kHits[m.kHits.length - 1].act += want - had; }
  // recovery
  const rcMin = m.inString && !(FL_KEY[f.key] && FL_KEY[f.key].rc) ? L.rc - 1 : L.rc; // (string steps: 10, the chain timing of a string sample breaks with 11)
  if ((m.recovery || 0) < rcMin) m.recovery = rcMin;
  // hit plus / guard minus held in a range
  const t = m.f171t;
  if (t) { const n = { ...t };
    if (m.inString) { if (typeof n.blk === 'number') n.blk = flClamp(n.blk, -15, -8); if (typeof n.hit === 'number') n.hit = flClamp(n.hit, 2, 8); if (typeof n.ctr === 'number') n.ctr = flClamp(n.ctr, n.hit, 10); }
    else if (isN) { if (typeof n.hit === 'number') n.hit = flClamp(n.hit, 0, 8); if (typeof n.ctr === 'number') n.ctr = flClamp(n.ctr, n.hit, 10); if (typeof n.blk === 'number') n.blk = flClamp(n.blk, -26, 2); }
    m.f171t = n; f.lastF171t = n; }
  flFd(f, m);
  return r; }; }
