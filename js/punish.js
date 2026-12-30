'use strict';
/* ================= Guarded specials are punished (1.8.7, owner: 'strong to use, however punishable when guarded'; council) =================
   Every special and every ↓ + I: PT[fighter][move] = how many frames further behind than its own row it ends when it is guarded. Its recovery grows by the same number (so a miss costs
   it too), and no special recovers in less than PT_REC frames. What it does on a hit is unchanged (hit plus and launches are counted from the end of the move, a combo keeps its old frames).
     how far behind: 9, +7 if a plain hit launches or bounces (a juggle), +3 if it knocks down or stuns for long, +3 with armor, +2 / +4 if it dashes 120 / 200 px; never less than it was
       9-12  light:  only U or J reaches in time     13-15  middle: a normal for sure, the uppercut only for some (pushed out to PT_GAP)     16 and more  heavy: ↓ + I, a full juggle
   Not touched: armor breaks (-28, js/armor-break.js), parries, traps, throws, Hohen's golem orders, supers.
   Powered up, from further out (PT_FAR): a guarded special ends far enough behind for a dashing special to come in (about 25 at 200 px, 32 at 290); shots do not.
   And nothing gets round it: a guarded ↓ + I is not cancelled into another special (ptLow); Leo's and Casey's guarded normals neither (they play their recovery).
   The table is written by tools/qa/punish.sh: run it again after changing a special. PT_ON = false to measure without it. The numbers are the council's and mine. */
let PT_ON = true;
let PT_GAP = 150, PT_FAR = true, PT_FAR_ADD = 25; const PT_REC = 14, PT_SLIDE = 7;
const PT = {/*PT*/
  ninja: {"Ox Horn Uppercut":0,"Snake Rising Fang":0,"Dog Cross Fang":0,"Ox Stampede Kick":6,"Dragon Drop Kick":2,"Tiger Thunder Ball":6,"Rat Feint Sweep":0,"Rabbit Moon Leap":0},
  brawler: {"Rising Fist":0,"Meteor Fist":0,"Qi Drive Palm":0,"Shoulder Charge":0,"Qi Wave":4,"Earth Stomp":0,"Cyclone Lariat":0},
  staff: {"Rising Staff":0,"Cloud Rush":1,"Long Staff Lunge":4,"Sliding Staff Sweep":5,"Cyclone Cartwheel":1,"Cloud Somersault":1,"Back Vault Smash":6,"Cloud Rising Upper":0},
  psychic: {"Ground Burst":0,"Falling Star":0,"Psychic Lift":2,"Spirit Fist":0,"Sky Fist":2},
  paladin: {"Rising Blade":0,"Rampart Charge":4,"Judgement Thrust":0,"Crouching Slash":5,"Crusader Leap":1,"Floor Breaker":0},
  kappa: {"Surfacing Rake":0,"Claw Frenzy":4,"Belly Slide":5,"Pounce":4,"Shell Spin Dash":0,"Geyser":0},
  gunman: {"Sky Shot":0,"Fan the Hammer":0,"Quick Draw":0,"Roll Shot":0,"Jump Shot":0,"Dynamite":0,"Backflip Shot":0},
  salary: {"Overtime Uppercut":2,"Paper Cut Dash":11,"Briefcase Smash":6,"Wet Floor Slide":8},
  'salary:angel': {"Rising Halo":6,"Divine Jab":14,"Angel Glide":8,"Holy Ascension":7},
  'salary:devil': {"Pitchfork Rise":0,"Beast Lunge":9,"Tail Lash":0,"Hellfire Geyser":0},
  alchemist: {"Spiral Uppercut":3,"Stone Crane":0},
  kagu: {"Rising Wind":6,"Second Form: Drawn Fire":3,"Third Form: Layered Flames":5,"Fourth Form: Creeping Fire":5,"Fifth Form: Fire Pillar":2,"Seventh Form: Bonfire Moon":0,"Ninth Form: Leaping Spark":2},
  mirai: {"Heart Balloon":5,"Jet Knuckle":4,"Gatling Nail":0,"Rocket Kick":5,"Jet Charge":0,"Typhoon Core":10,"Drone Launcher":0,"Propeller Kick":0},
  tamer: {"Don: Tusk Uppercut":1,"Don: Stampede Carry":0,"Sora: Orbit Dive":0,"Garu: Bounding Bite":0,"Sora: Sky Talon":0,"Sora: Eagle Drop":0},
  miles: {"Rising Heel":2,"Cutting Line":0,"Low Pass":4,"Vertical Liner":0},
  kanade: {"Cymbal Riser":2,"Feedback":0,"Grand Lid":1,"Knee Slide":0,"Drum Roll Rush":3,"Lullaby":0,"Piano Drop":2},
  kourai: {"Rising Horn":2,"Storm Knuckles":5,"Thunder Dragon Cannon":0,"Thunder Boot":0,"Skyfall Tail":0,"Far Jaws":2,"Dragon Leap":0} }/*END*/;
const PT_MID = {/*MID*/
  ninja: ["Ox Stampede Kick"],
  brawler: [],
  staff: ["Cloud Rush","Sliding Staff Sweep"],
  psychic: [],
  paladin: ["Crouching Slash"],
  kappa: ["Belly Slide"],
  gunman: ["Roll Shot"],
  salary: [],
  'salary:angel': ["Divine Jab"],
  'salary:devil': [],
  alchemist: [],
  kagu: ["Second Form: Drawn Fire","Fourth Form: Creeping Fire"],
  mirai: ["Rocket Kick"],
  tamer: [],
  miles: [],
  kanade: [],
  kourai: ["Thunder Dragon Cannon"] }/*END*/;
const PT_HAND = { alchemist: { 'Pillar Spike': 7 }, staff: { 'Long Low Sweep': 0 } }; // (only there while powered up, or not a special but as heavy as one)
const PT_OWN = new Set(['kanade', 'kourai']); // (all their normals play out on a guard)
const ptKey = f => f.key === 'salary' && (f.taMode === 'angel' || f.taMode === 'devil') ? 'salary:' + f.taMode : f.key;
const ptOf = (f, m) => m && !m.super && !m.lv1 && !m.kTackle && !m.grab && !m.kGrab && !m.inString && { ...(PT[ptKey(f)] || {}), ...(PT_HAND[f.key] || {}) }[m.ptL || m.label];
const ptSpecial = m => m && !m.normal && !m.inString && !m.super && !m.lv1 && !m.parry && !m.grab && !m.kGrab && !m.kTackle && !m.kPower && !m.trap && m.dmg > 0 && m.startup < 900;
const ptStay = f => PT_ON && (f.lastResult === 'block' || (typeof FF_ON !== 'undefined' && FF_ON && !!(f.move && f.move.ffR))); // (Mirai's and Mei's rushes: guarded, they no longer spring away into the air, they stay and pay)
const ptPaid = f => PT_ON && f.lastResult === 'block' && f.hitConnected && f.move && f.move.ptX != null; // (Tanaka does not call the angel or the devil out of a guarded special, js/tanaka-style.js; out of a guarded normal and in a combo he still does)
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments), m = f && f.state === 'attack' ? f.move : null;
  if (!PT_ON || !m || m.ptDone || f.y > 0) return r; m.ptDone = true;
  const x = ptOf(f, m); if (x == null && !ptSpecial(m)) return r; if (abReel(other(f))) return r;
  m.ptL = m.label; m.ptX = x || 0; m.ptLow = !!(m.normal && m.crouch && x != null); const rec = Math.max(PT_REC, (m.recovery || 0) + m.ptX);
  if (rec > m.recovery) { m.ptAdd = rec - m.recovery; m.recovery = m.ptRec = rec; if (m.f171t && m.f171t.rec != null) m.f171t = f.lastF171t = { ...m.f171t, rec }; if (typeof flFd === 'function') flFd(f, m); }
  return r; }; }
{ const base = applyHit; applyHit = function (a, d, h) { const r = base.apply(this, arguments);
  if (PT_ON && r === 'hit' && a && a.state === 'attack' && a.move && a.move.ptAdd) { const m = a.move, n = m.ptAdd; m.ptAdd = 0; if (m.recovery === m.ptRec) { m.recovery -= n; if (d && d.state === 'hitstun') d.stun = Math.max(d.st + 1, d.stun - n); } } // (a hit pays nothing extra: same end, same plus as before)
  if (!PT_ON || r !== 'block' || !a || !d || d.state !== 'blockstun') return r; const m = a.state === 'attack' ? a.move : null; if (!m || !m.ptDone || m.ptX == null) return r;
  if (m.ptX) { const left = d.stun - d.st - m.ptX; if (left >= 1) d.stun -= m.ptX; else { d.stun = d.st + 1; m.recovery += 1 - left; } }
  if (PT_FAR && !(h && h.proj) && (a.kAwake > 0 || (a.ch && a.ch.fused))) { // (powered up, from further out: enough for a dash to come in)
    const D = Math.abs(d.x - a.x) + PT_FAR_ADD, left = m.startup + (m.active || 0) + m.recovery - a.mf, cur = left - (d.stun - d.st), want = D > 165 && D < 320 ? Math.ceil(15 + (D - 60) / 14) : 0, n = want - cur;
    if (n > 0) { const s = d.stun - d.st - n; if (s >= 1) d.stun -= n; else { d.stun = d.st + 1; m.recovery += 1 - s; } } }
  if ((PT_MID[ptKey(a)] || []).includes(m.ptL)) d.ptPush = { f: a, n: 14 };
  return r; }; }
/* the middle ones leave a step of room: U always reaches, ↓ + I only for some (at the wall the attacker is the one who goes back) */
{ const base = update; update = function (f, o, inp) { if (PT_ON && f && o && f.state === 'blockstun' && o.key === 'brawler' && o.move && o.move.id === 'tornado') f.sideT = game.frame; // (the lariat passes them between its two blows: guarded once = guarded to the end)
  const r = base.apply(this, arguments), q = f && f.ptPush;
  if (q) { if (--q.n <= 0 || f.state !== 'blockstun') f.ptPush = null; else { const a = q.f, D = Math.abs(f.x - a.x), s = Math.sign(f.x - a.x) || 1, k = Math.min(PT_SLIDE, PT_GAP - D);
    if (k > 0) { const x = clamp(f.x + s * k, WALL_L, WALL_R), rest = k - Math.abs(x - f.x); f.x = x; if (rest > 0) a.x = clamp(a.x - s * rest, WALL_L, WALL_R); } } }
  return r; }; }
{ const base = runMove; runMove = function (f, o, inp) { const m = f && f.state === 'attack' ? f.move : null;
  if (PT_ON && m && inp && f.lastResult === 'block' && f.hitConnected && f.y <= 0) {
    if (m.crouch && m.ptX != null && f.mf > m.startup + m.active) m.crouch = false; // (a guarded ↓ + I is paid for standing up: a head-height blow no longer passes over him)
    const cut = inp.btn && (inp.sup || inp.ff || inp.bb || inp.bf), low = m.ptLow;
    if (cut && (low || (m.normal && PT_OWN.has(f.key)))) { inp = { ...inp, btn: null, sup: false, ff: false, bb: false, bf: false }; }
    if (inp.btn && m.ptX != null && m.id === 'vanishSlide') inp = { ...inp, btn: null, ff: false, bb: false }; // (nor does Kuro's rat sweep run on into a kick)
    if (f.key === 'brawler' && SC_CANCEL[m.id] && (inp.down || inp.downTap)) { inp = { ...inp, down: false, downTap: false }; } // (Tetsu's ↓ no longer lets him out of a charge that was guarded)
    return base.call(this, f, o, inp); }
  return base.apply(this, arguments); }; }
