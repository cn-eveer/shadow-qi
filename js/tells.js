// Readable start-ups (1.8.4, owner: 'every special should be able to anticipate during the start frame ... keep the start frame as it is'). DRAWING ONLY: frames, hit boxes, hurt boxes unchanged.
// Every ground special, air technique, Guard Dash and throw snaps into one clear body shape in its first 2-3 frames, holds it (loading a little deeper all the time), and lets go over the
// last 5 frames before the blow, so from the last start-up frame on the picture is the move's own again (picture = hit box). The shape says what to DO about it:
//   throw = a wide straddle with both arms spread open | dash = shoulder low, back leg long | low = sunk to the floor, hand at the floor | raise / slam = arms or weapon high behind the head (overhead)
//   coil / kick / spin / spring / cast = body and head-height blows and shots | call = one arm straight up (traps, helpers) | ward = parries
// Applied last (around drawBody), or the smoothing and aiming layers would soften it. A NEW special needs its row in TELL_MOVE (by label); without one it gets the default of its kind.
let TELL_ON = true;
const TELL_IN = [0.6, 0.88, 1], TELL_OUT = 5, TELL_MIN = 7;
const TELL_K = ['t', 'c', 'hd', 'tw', 'pt', 'a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l', 'za1', 'za2', 'zl1', 'zl2'];
const rdP = (t, hd, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l) => ({ t, hd, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l });
const TELL_P = { // 0 = limb straight down, 90 = forward, 180 = up, negative = behind
  coil: rdP(-20, 14, -75, 10, 75, 105, 48, 18, -8, -48),       // weight back, striking fist far behind the hip, other hand out in front
  thrust: rdP(24, -18, -112, -62, 70, 78, 96, -6, -60, -74),      // long low stance, elbow high behind, weapon levelled
  low: rdP(52, -44, 34, 14, -115, -140, 104, -22, -48, -100),  // sunk to the floor, hand at the floor, other arm swept up behind
  raise: rdP(-14, 10, 218, 240, 204, 222, 22, 2, -24, -32),    // everything up behind the head, tall
  kick: rdP(-24, 18, -58, -30, 62, 40, 122, 8, -6, -14),       // knee up high, arms out for balance
  spin: rdP(-6, 6, -118, -104, 116, 104, 6, -34, 34, 14),      // both arms out in a straight line, wound round
  spring: rdP(44, -36, -62, -88, -84, -108, 100, -36, 62, -72), // squatting on both legs, arms thrown back: about to leap
  run: rdP(54, -44, -88, -96, -66, -78, 92, -6, -58, -66),     // sprinter: head far forward, both arms streaming behind
  dash: rdP(50, -40, 34, 118, -40, 58, 74, -22, -52, -60),     // shoulder first, forearm across the chest, back leg long
  throw: rdP(10, -4, 100, 134, -104, -140, 80, 4, -76, -6),     // a wide low straddle, both arms spread open for a bear hug
  cast: rdP(-24, 18, -34, 52, -62, 30, 60, 34, 2, -46),        // both hands gathered at the back hip
  call: rdP(-6, 2, 206, 186, -48, -70, 24, 4, -26, -34),       // one arm straight up
  push: rdP(-26, 20, -40, 118, -58, 112, 66, 30, -4, -50),     // both palms drawn to the ribs
  stomp: rdP(-12, 10, 124, 150, -128, -156, 118, 2, -8, -16),  // knee up, both arms thrown up in a V
  ward: rdP(-10, 6, 74, 78, 46, 128, 40, 0, -30, -46),         // a flat hand held out
  // in the air the LEGS tell them apart
  aTuck: rdP(34, -26, -58, -20, -84, -46, 128, -8, 112, -28),  // curled up: a dive or a spin
  aKick: rdP(-30, 22, -72, -50, 58, 30, 118, 6, -34, -96),     // one knee cocked, leaning back
  aSlam: rdP(-34, 22, 222, 244, 206, 228, -12, -86, -34, -112), // arched back like a bow, arms behind the head
  aGrab: rdP(10, -6, 124, 104, 48, 70, 72, 20, -62, -84),      // arms like jaws, legs split
  aFlat: rdP(82, -66, -94, -98, -78, -84, -78, -86, -98, -104), // flat like an arrow
  aCast: rdP(-30, 22, -36, 48, -64, 26, 84, -20, 58, -48),     // sitting back, hands at the hip
  aStar: rdP(6, 0, -94, -90, 94, 90, 52, 44, -52, -46),        // a star
  aCall: rdP(-8, 4, 206, 188, -58, -80, 12, -14, -10, -40),    // straight, one arm up
  aBack: rdP(38, -26, 58, 40, 96, 92, -52, -126, 34, -62),     // back turned, heel drawn up: a kick behind
};
const TELL_MOVE = {
  ninja: { 'Snake Rising Fang': 'low', 'Dog Cross Fang': 'run', 'Tiger Thunder Ball': 'cast', 'Ox Stampede Kick': 'kick', 'Rat Feint Sweep': 'spring', 'Dragon Drop Kick': 'raise', 'Rabbit Moon Leap': 'stomp',
    'Rat Kunai Rain': 'aCast', 'Sheep Clone Assault': 'aCall', 'Monkey Stoop Slash': 'aSlam', 'Tiger Claw Descent': 'aGrab', 'Rabbit Triangle Kick': 'aKick', 'Horse Back Kick': 'aBack', 'Bird Wheel Kick': 'aStar' },
  brawler: { 'Meteor Fist': 'raise', 'Qi Drive Palm': 'coil', 'Qi Wave': 'cast', 'Qi Scoop': 'low', 'Earth Stomp': 'stomp', 'Shoulder Charge': 'run', 'Cyclone Lariat': 'spin',
    'Qi Push Palm': 'aCast', 'Falling Qi Hammer': 'aSlam', 'Wall Smash Palm': 'aCall', 'Rush Kick': 'aKick', 'Cyclone Air Kick': 'aTuck' },
  staff: { 'Cloud Rush': 'run', 'Long Staff Lunge': 'thrust', 'Cloud Somersault': '', 'Sliding Staff Sweep': 'low', 'Back Vault Smash': 'raise', 'Cyclone Cartwheel': 'spin', 'Cloud Rising Upper': 'call',
    'Staff Vault Smash': 'aSlam', 'Cloud Kick Dive': 'aKick', 'Cloud Rising Thrust': 'aCast', 'Cloud Hop Strike': 'aTuck' },
  psychic: { 'Crystal Shard': 'thrust', 'Sky Fist': 'low', 'Falling Star': 'raise', 'Gravity Pull': 'spin', 'Psychic Lift': 'push', 'Rune Seal': 'stomp', 'Spirit Fist': 'coil', 'Far Rune Seal': 'call',
    'Crystal Smash': 'aSlam', 'Shard Smash': 'aStar' },
  paladin: { 'Rampart Charge': 'run', 'Judgement Thrust': 'thrust', 'Crouching Slash': 'low', 'Crusader Leap': 'raise', 'Floor Breaker': 'stomp', 'Aegis': 'call', 'Smiting Dive': 'aSlam', 'Shield Drop': 'aTuck' },
  kappa: { 'Claw Frenzy': 'coil', 'Water Cannon': 'cast', 'Shell Spin Dash': 'spring', 'Belly Slide': 'low', 'Pounce': 'raise', 'Geyser': 'stomp', 'Claw Plunge': 'aSlam', 'Water Drop': 'aCast', 'Shell Drop': 'aTuck' },
  gunman: { 'Fan the Hammer': 'thrust', 'Dynamite': 'raise', 'Quick Draw': 'coil', "Make 'em Dance": 'low', 'Roll Shot': 'run', 'Backflip Shot': 'spring', 'Jump Shot': 'kick', 'Rain of Lead': 'aCast', 'Ricochet Dive': 'aFlat' },
  salary: { 'Paper Cut Dash': 'run', 'Briefcase Smash': 'raise', 'Wet Floor Slide': 'low', 'Rush Hour Kick': 'kick', 'Briefcase Meteor': 'aSlam', 'Express Dive': 'aFlat' },
  alchemist: { 'Orbit Clutch': 'throw', 'Order: Stone Ward': 'ward', 'Order: Collapse': 'raise', 'Order: Golem Tackle': 'coil', 'Elbow Drive': 'run', 'Order: Golem Walk': 'throw', 'Stone Crane': 'call', 'Order: Golem Counter': 'spin',
    'Shard Fan': 'aCast', 'Falling Boulder': 'aSlam', 'Anvil Drop': 'aTuck', 'Stair Dive': 'aKick', 'Back Geyser': 'aBack', 'Ring Wheel': 'aStar', 'Sky Grip': 'aGrab' },
  kagu: { 'Second Form: Drawn Fire': 'coil', 'Third Form: Layered Flames': 'thrust', 'Seventh Form: Bonfire Moon': 'spin', 'Fourth Form: Creeping Fire': 'low', 'Fifth Form: Fire Pillar': 'raise', 'Ninth Form: Leaping Spark': 'spring',
    'Tenth Form: Dripping Fire': 'aSlam', 'Eleventh Form: Spark Turn': 'aStar' },
  mirai: { 'Jet Knuckle': 'coil', 'Gatling Nail': 'thrust', 'Typhoon Core': 'push', 'Rocket Kick': 'kick', 'Drone Launcher': 'call', 'Jet Charge': 'run', 'Propeller Kick': 'spin',
    'Jet Rush': 'aFlat', 'Air Catch': 'aGrab', 'Air Typhoon Core': 'aCast', 'Jet Heel Dive': 'aKick', 'Reverse Jet': 'aBack', 'Jet Plunge': 'aTuck', 'Loop Boost': 'aStar' },
  tamer: { 'Don: Stampede Carry': 'run', 'Sora: Orbit Dive': 'raise', 'Sora: Sky Talon': 'call', 'Garu: Bounding Bite': 'low', 'Don: Trunk Seize': 'throw', 'Garu: Wall Pounce': 'spring', 'Sora: Eagle Drop': 'spin', 'Hawk Dive': 'aFlat', 'Spin Thrust': 'aStar' },
  kourai: Object.fromEntries(Object.values(KO).filter(R => R.c && !R.sup).map(R => [R.n, ''])), // (his fist, or the circle the dragon comes out of, already say it: js/kourai-draw.js)
  kanade: Object.fromEntries(Object.values(KN).filter(R => R.c && !R.sup).map(R => [R.n, ''])), // (his own wind-up poses already say it: js/kanade-data.js)
  miles: { 'Flicker Step': 'spring', 'Wall Kick Dash': 'kick', 'Cutting Line': 'thrust', 'Vertical Liner': 'raise', 'Low Pass': 'low', 'Sky Run': 'call', 'Straight Line': 'run', 'Charge Dash': 'coil',
    'Air Cut Kick': 'aStar', 'Air Rebound Kick': 'aSlam', 'Air Side Pass': 'aFlat', 'Air Back-flip Kick': 'aTuck', 'Air Line Kick': 'aKick', 'Air Back Kick': 'aBack' },
};
const TELL_S = { // each fighter's own accent on every shape (degrees added)
  ninja: { t: 6, a2l: -12 }, brawler: { t: -4, l1u: 8, l2u: -8 }, staff: { t: -4, a2u: 10 }, psychic: { t: -4, l1u: -14, l2u: 8, l2l: 10 }, paladin: { t: -3, l1u: 4, l2u: -6 }, kappa: { t: 8, hd: -6 }, gunman: { t: -5, a2l: 14 },
  salary: { a1l: 10, l1u: -8 }, alchemist: { t: -2, a2l: -14 }, kagu: { l1u: 8, l2u: -10, a2u: -10 }, mirai: { t: 4, l1l: 6 }, tamer: { t: 5, a2u: 8 }, miles: { t: 6, a1u: -8 } };
const TELL_X = { 'paladin|raise': { a2u: 40, a2l: 70 }, 'paladin|aSlam': { a2u: 40, a2l: 70 }, 'staff|spin': { a1u: -84, a1l: -72, a2u: 82, a2l: 70 }, 'paladin|call': { a2u: -50, a2l: -40 } }; // (the shield never covers his face)
const rdOwn = f => (typeof halPose === 'function' && halPose(f)) || (typeof orGesture === 'function' && orGesture(f)) || {}; // (Hohen's own gesture layer sits under this one)
function rdName(f, mv) {
  if (mv.super || mv.inString) return null;
  if (mv.kTackle) return 'dash'; if (mv.grab || mv.kGrab) return mv.airCatch ? 'aGrab' : 'throw';
  const n = TELL_MOVE[f.key] && TELL_MOVE[f.key][mv.label]; if (n != null) return n || null; if (mv.normal || mv.aura) return null;
  const T = (mv.startup || 0); if (T < 12) return null; // (parries and quick air normals keep their own look)
  return mv.air || f.y > 12 ? 'aKick' : mv.crouch ? 'low' : 'coil';
}
function rdW(f) { // how much of the shape shows on this frame (0..~1.06); pure drawing state
  const mv = f.state === 'attack' ? f.move : null; if (!TELL_ON || !mv || f.hitConnected || (typeof LK_ON !== 'undefined' && LK_ON && f.lk && f.lk.mv === mv)) return 0;
  let S = f._tl; if (!S || S.s !== f.serial || S.m !== mv) { S = f._tl = { s: f.serial, m: mv, fr: game.frame, n: rdName(f, mv), w: 0 }; S.len = (f.pre || 0) + (mv.hitFrom != null ? Math.min(mv.hitFrom, mv.startup) : mv.startup) - f.mf + 1; if (f.key === 'salary' && S.n && S.len < 12) { S.long = 1; S.len = 15; } }
  if (!S.n || S.len < TELL_MIN) return 0;
  const age = game.frame - S.fr, S0 = mv.hitFrom != null ? Math.min(mv.hitFrom, mv.startup) : mv.startup, left0 = (f.pre || 0) + S0 - f.mf; // frames still to go before the first one that can hit
  let left = left0; if (left <= 0) return 0; if (S.long) left = Math.max(left, 15 - age); // (Tanaka's rushes: a short clock that waits while he runs in)
  const out = Math.min(TELL_OUT, Math.floor(S.len / 3));
  const wi = age < TELL_IN.length ? TELL_IN[age] : 1 + 0.06 * Math.min(1, (age - 2) / 8), wo = left > out ? 1 : (left - 1) / out; return S.w = Math.min(wi, wo);
}
function rdPose(f, p) {
  const w = rdW(f); if (w <= 0.01) return null; const T = TELL_P[f._tl.n], A = TELL_S[f.key] || {}, q = { ...p };
  const O = TELL_X[f.key + '|' + f._tl.n]; if (f.key === 'alchemist') Object.assign(q, rdOwn(f)), p = { ...p, ...rdOwn(f) };
  for (const k of TELL_K) { const a = p[k] || 0, b = O && O[k] != null ? O[k] : (T[k] || 0) + (A[k] || 0); if (!a && !b) continue; let d = b - a; if (k[0] !== 'a' || k === 'a') d = ((d + 540) % 360) - 180; else d = ((d % 360) + 540) % 360 - 180; q[k] = a + d * w; }
  return q;
}
let TELL_F = null;
{ const base = drawBody; drawBody = function (key, pose, x, y, face, hu, o) {
    const f = TELL_F; if (!f || key !== f.key || !pose) return base.apply(this, arguments);
    const q = rdPose(f, pose); if (!q) return base.apply(this, arguments);
    const h = f.y <= 0 && hu ? (hu || 0) + (hipFor(q) - (hu || 0)) * Math.min(1, f._tl.w) : hu;
    const ghost = o && (o.tint || o.ghost || o.alpha < 1); if (!ghost) { f.pose = q; f.hipUp = h; } // (an afterimage must not hand its own height to the body)
    RD_TOP = true; try { return base.call(this, key, q, x, y, face, h, o); } finally { RD_TOP = false; } }; } // (the glow drawn after the body follows the hands as drawn; the wrapper below puts both back)
{ const base = drawFighter; drawFighter = function (f) {
    if (!f || f.state !== 'attack' || !f.move) return base.apply(this, arguments);
    const keep = TELL_F, p = f.pose, hu = f.hipUp; TELL_F = f; try { return base.apply(this, arguments); } finally { TELL_F = keep; f.pose = p; f.hipUp = hu; } }; }
