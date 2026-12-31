'use strict';
/* ================= game state ================= */
const ALL_CHARS = ['ninja', 'brawler', 'staff', 'psychic', 'paladin', 'kappa', 'gunman', 'salary', 'alchemist', 'kagu', 'mirai', 'tamer', 'miles', 'kanade', 'kourai'];
// the fighters after Lyra are hidden for now (not yet reworked): not in the pickers, the move-list tabs, the online picker or the opening. Their code stays; delete one from this set to bring them back.
const HIDDEN_CHARS = new Set([]); // (Hohen is selectable on the 1.6.10 branch so he can be checked)
const CHAR_ORDER = ALL_CHARS.filter(k => !HIDDEN_CHARS.has(k));
const L = (en, ja) => game.lang === 'ja' ? ja : en; // English or Japanese
const nm = ch => game.lang === 'ja' ? ch.nameJa : ch.name;
const JA_POP = { 'TOSS!': '投げ！', 'AEGIS': 'イージス', 'NO MP': 'MP不足', 'BRAND': '烙印', 'DEFLECT!': '弾いた！', 'SHIELD': '盾', 'LAUNCH!': '打ち上げ！', 'BOUNCE!': 'バウンド！', 'COUNTER!': 'カウンター！', 'COUNTER LAUNCH!': 'カウンター打ち上げ！', 'PUNISH!': '確定反撃！',
  'GUARD BREAK!': 'ガードブレイク！', 'STUNNED!': '気絶！', 'INTERRUPTED!': '中断！', 'LIFT LIMIT': '打ち上げ上限', 'BOUNCE LIMIT': 'バウンド上限', 'GROUND HIT': 'ダウン追い打ち', 'PARRY!': '受け流し！',
  'ARMOR': 'アーマー', 'PASS': 'すり抜け', 'REFLECT!': '反射！', 'CLONE BROKEN': '分身破壊', 'DECOY!': '身代わり！', 'COUNTER VANISH!': 'カウンター消失！',
  '3 STRONG ORBS': '強オーブ×3', '5 LONG ORBS': '長オーブ×5', 'RAY': '光線', 'BARRIER': 'バリア' };
const JA_SUPER = { 'ANGEL POSSESSION!': '天使憑依！', 'DEVIL POSSESSION!': '悪魔憑依！', 'GREAT FLOOD': '大洪水', 'HIGH NOON': '真昼の決闘', 'DEADLINE RUSH': '締め切りラッシュ', "HEAVEN'S GATE": '天国の門', 'INFERNAL CONTRACT': '地獄の契約', 'SANCTUARY': '聖域', 'HOLY JUDGEMENT': '聖なる審判', 'SHADOW ARMY': '影分身・軍勢', 'GREAT QI CANNON': '大気功砲', 'GREAT SAGE PILLAR': '斉天大聖の柱', 'CRYSTAL STORM': '水晶の嵐' };
const game = { mode: 'menu', paused: false, vsCPU: true, p1Char: 'ninja', p2Char: 'brawler', lang: (() => { try { return localStorage.getItem('sq-lang') || 'ja'; } catch (e) { return 'ja'; } })(), diff: (() => { try { return localStorage.getItem('sq-diff') || 'medium'; } catch (e) { return 'medium'; } })(), round: 1, phase: 'intro', phaseT: 0, timer: 99 * 60,
  frame: 0, freeze: 0, slow: 0, shake: 0, combo: null, superFlash: null, roundWinner: null,
  training: false, watch: false, lite: false, dummyMode: 'stand', mpFull: true, trainCounter: false, track: null, advInfo: null,
  heights: (() => { try { return localStorage.getItem('sq-heights') !== '0'; } catch (e) { return true; } })(), // training: show each attack's height
  autoGuard: (() => { try { return localStorage.getItem('sq-autoguard') !== '0'; } catch (e) { return true; } })() }; // the player guards by himself (Settings)
let fighters = [];
const projs = [], parts = [];
// mirror matches: the second fighter (the one in the second palette) has its effects — sparks, auras, projectiles, spells — drawn in another hue,
// so you can always tell whose they are. Particles are tagged with whoever was acting when they were made
const ALT_HUE = 165; // (how far round the colour wheel the second fighter's effects are turned)
let FX_OWNER = null;
const altCache = new Map();
function altCol(col) { // a particle colour 'r,g,b' turned round the colour wheel, once, when the particle is made (filtering while drawing is far too slow)
  if (typeof col !== 'string' || !/^\d+,\d+,\d+$/.test(col)) return col; if (altCache.has(col)) return altCache.get(col);
  const [r, g, b] = col.split(',').map(Number), a = ALT_HUE * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const m = [0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928, 0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.140, 0.072 - c * 0.072 - s * 0.283, 0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072];
  const k = v => Math.max(0, Math.min(255, Math.round(v))), out = `${k(m[0] * r + m[1] * g + m[2] * b)},${k(m[3] * r + m[4] * g + m[5] * b)},${k(m[6] * r + m[7] * g + m[8] * b)}`;
  altCache.set(col, out); return out;
}
{ const push = parts.push; parts.push = function (...xs) { if (FX_OWNER && FX_OWNER.alt) for (const x of xs) if (x && x.alt == null && !x.text) { x.alt = true; if (x.col) x.col = altCol(x.col); } return push.apply(this, xs); }; } // (words keep their colours)
const other = f => fighters[0] === f ? fighters[1] : fighters[0];

function makeFighter(key, side, ctrl) { return { key, ch: CHARS[key], side, ctrl, wins: 0, meter: 0 }; }
function resetFighter(f) {
  Object.assign(f, {
    x: f.side === 0 ? 300 : 660, y: 0, vx: 0, vy: 0, facing: f.side === 0 ? 1 : -1, hp: 1000, dispHp: 1000,
    state: 'stand', st: 0, move: null, mf: 0, str: 0, hitCount: 0, lastHitMf: -99, hitConnected: false,
    airAttacked: false, airShuri: false, invul: 0, stun: 0, combo: 0, flash: 0, inp: EMPTY, hidden: false, landT: 0,
    ko: false, cguard: false, crouchHit: false, backHeld: false, walkPh: 0, pose: { ...POSES.idle }, prevPose: { ...POSES.idle },
    hipUp: null, serial: 0, jumpSerial: 0, guard: 100, guardIdle: 0, lastToward: 0, sideT: -99, calm: 0,
    shadow: false, followQ: null, lastResult: null, shadowRun: false, atkCD: 0, resting: 0, ammo: f.ch.ammo || 0, reloadT: 0,
    taMode: null, taModeT: 0, taBurnT: 0, kPoisonT: 0, guardOutT: 0, guardOutHits: 0, guardOutLong: false, kAwake: 0, kAwakeMax: 0, kShadowN: 0, kShadowLast: false, kShadowQ: null, kcs: null, kShadowTrail: null, sorbs: [], rises: '', ups: 0, bounces: 0, extendBonus: 0, jugSpent: false, juggle: false, airT: 0, kAllowUp: false, kRose: false, kPrevY: null, kRefuseT: -1, kNoLandPop: false, // (a new round or sample starts with the combo counters at zero)
  });
  f.golem = f.key === 'alchemist' ? newGolem(f) : null; // (the alchemist's stone golem, standing behind him)
  if (f.ctrl.reset) f.ctrl.reset();
}
function setState(f, s) {
  f.state = s; f.st = 0;
  if (s !== 'knock') { f.jugSpent = false; f.airT = 0; } // back on the floor (or hit out of it): a new juggle can start
  if (s === 'stand' || s === 'crouch') f.stunUsed = false;
  if (s === 'stand' || s === 'crouch' || s === 'down') { f.ups = 0; f.bounces = 0; f.rises = ''; f.extendBonus = 0; f.taCapOn = false; f.rAll = ''; } // the combo is over: lifts and bounces start counting again
}
// each combo can launch (打ち上げ, L) the opponent twice and bounce (バウンド, B) them twice, in any order (every character).
// Past that a launcher or a bounce move still hits, but doesn't raise them: they fall, and can still be hit on the way down.
const LIFT_MAX = 2, BOUNCE_MAX = 2;
const liftMax = d => d && d.taCapOn ? 1 : LIFT_MAX, bounceMax = d => d && d.taCapOn ? 1 : BOUNCE_MAX; // (Tanaka's combos: one lift and one bounce for each form he fights in; a change of form starts the count again)
const AIR_MAX = 300; // frames (5 seconds) a juggle can keep them in the air
function liftCapTick(f) { // once a combo has used its launches, nothing raises them any more (a juggle hit's little lift, a move that carries them up…) — only a bounce still within its limit
  const capped = f.state === 'knock' && ((f.rises || '').split('L').length - 1) >= liftMax(f); // (knocked out of the juggle too: no pop up on the way down)
  if (capped && f.kAllowUp) { if (f.kPrevY != null && f.y > f.kPrevY) f.kRose = true; else if (f.kRose && f.kPrevY != null && f.y < f.kPrevY) { f.kAllowUp = false; f.kRose = false; } } // (the bounce rises once, to its top)
  else if (capped && f.kPrevY != null && f.y > f.kPrevY) { f.y = f.kPrevY; f.vy = Math.min(f.vy, 0); f.floatT = 0; }
  if (f.state !== 'knock') { f.kAllowUp = false; f.kRose = false; }
  f.kPrevY = f.state === 'knock' ? f.y : null;
}
function loopGuardTick(f) { // how long anyone has been held in hit-stun, stun or a juggle (real time); it no longer ends a combo
    const stuck = ['hitstun', 'knock', 'stunned', 'slashed', 'dizzy'].includes(f.state);
    if (stuck) { f.stuckT = (f.stuckT || 0) + 1; f.freeT = 0; } // (no COMBO BREAK any more: a long combo or a full super isn't cut off after 4.5 seconds — the juggle limits still end juggles)
    else { f.freeT = (f.freeT || 0) + 1; if (f.freeT >= 12) { f.stuckT = 0; if (f.loopGuard) f.loopGuard = 0; } else if (f.loopGuard) f.loopGuard = 1; }
  }
const DIVE_STRIKE = { ninja: 'Kunai Dive', brawler: 'Meteor Elbow', staff: 'Staff Pogo Strike', psychic: 'Crystal Dive', paladin: 'Shield Dive', kappa: 'Claw Dive', gunman: 'Rain of Lead', salary: 'Briefcase Drop', salaryAngel: 'Feather Dive', salaryDevil: 'Hellfire Drop' }; // ↓ + U in the air
const CEILING = 340; // the highest anyone can go (their head stays on screen)
const LOOP_MAX = 270; // frames (4.5 seconds) anyone can be kept stuck in one combo, on the ground or in the air
function registerRise(d, kind, a) {
  const seq = (d.rises || '') + kind;
  if (kind === 'L') d.ups = (d.ups || 0) + 1; else d.bounces = (d.bounces || 0) + 1;
  if (((d.rises || '').split(kind).length - 1) >= (kind === 'L' ? liftMax(d) : bounceMax(d))) { popText(d.x, GROUND - d.y - 200, kind === 'L' ? 'LIFT LIMIT' : 'BOUNCE LIMIT', '205,205,220'); d.kRefuseT = game.frame; return true; } // (it hits; they don't go up)
  if (seq.length === 2 && (d.rises || '').length === 1) d.extendBonus = EXTEND_BONUS; // (the second lift or bounce: the combo earns its extension bonus)
  d.rises = seq; d.liftT = globalT; if (kind === 'B') d.kBounceT = game.frame; d.kAllowUp = true; d.kRose = false; return false; /* (the launch or bounce within its limit rises once, to its top — liftCapTick lets it) */ // (every lift or bounce within the limits restarts the hold timer)
}
const registerUp = (d, a) => registerRise(d, 'L', a);
const registerBounce = (d, a) => registerRise(d, 'B', a);
function pjHitFX(p, tgt) {
  const x = tgt.x, y = GROUND - tgt.y - 40;
  if (p.type === 'puddle') { popText(x, GROUND - 190, L('SLIP!', 'ツルッ！'), '200,150,90'); for (let i = 0; i < 10; i++) parts.push({ type: 'aura', x: x + vrnd(-30, 30), y: GROUND - 6, vx: vrnd(-3, 3), vy: -vrnd(2, 6), life: 18, max: 18, r: 3.5, col: '120,75,40' }); } // coffee everywhere
  if (p.type === 'skidcase') { popText(x, GROUND - 190, L('PAPERWORK!', '書類地獄！'), '240,240,240'); for (let i = 0; i < 14; i++) parts.push({ type: 'paper', x, y: y - 20, vx: vrnd(-4, 4), vy: -vrnd(2, 7), rot: vrnd(0, 6), vr: vrnd(-0.3, 0.3), life: 50, max: 50, col: '245,245,240' }); } // the case bursts open: papers flutter everywhere
  if (p.type === 'brimstone') { parts.push({ type: 'ring', x, y: GROUND - 10, r: 10, vr: 7, life: 14, max: 14, col: '255,120,40' }); for (let i = 0; i < 8; i++) parts.push({ type: 'aura', x: x + vrnd(-20, 20), y: GROUND - 10, vx: 0, vy: -vrnd(3, 7), life: 20, max: 20, r: vrnd(6, 10), col: '255,140,50' }); } // a pillar of hellfire
}
function countProj(f, type) { let n = 0; for (const p of projs) if (p.owner === f && p.type === type && !p.dead) n++; return n; }

// Punch + Kick = super; → → + Punch / Kick and ↓ + Punch = specials (Kuro's light and heavy buttons give different moves)
// an opponent in the air: launched into a juggle, or jumping / attacking from a jump
const inAir = o => (o.state === 'knock' && o.juggle) || ((o.state === 'jump' || o.state === 'attack') && o.y > 25);
// a ← → technique that spends part of the gauge instead of filling it (Full Moon Tempest: too strong to throw out for free)
const METER_COST = { fullMoon: 50 };
function resolveSpecial(f, o, inp) {
  if (!inp.btn) return null;
  if (inp.fuse && f.ch.fuseSp && f.fuseG >= 100) return f.ch.fuseSp; // ← → + J + K with his fusion gauge full (Hohen's golem armour)
  if (inp.bf && f.ch.spBF && f.ch.spBF[inp.btn]) { const sid = f.ch.spBF[inp.btn]; if (!METER_COST[sid] || f.meter >= METER_COST[sid]) return sid; } // ← → + a button (Kuro's Moon Tempests)
  if (inp.sup && f.meter >= 100) return f.ch.sup;
  const isP = inp.btn[1] === 'p', heavy = inp.btn[0] === 'h';
  if (inp.ff || inp.bb) {
    const k = (inp.ff ? 'f' : 'b') + (isP ? 'P' : 'K'), sid = (heavy && f.ch.sp[k + 'H']) || f.ch.sp[k] || null;
    const tw = Math.sign(o.x - f.x) || f.facing;
    if (inp.up && f.y <= 0 && f.ch.spUp) { const uid = (heavy && f.ch.spUp[k + 'H']) || f.ch.spUp[k]; if (uid) return uid; } // (an up version: hold ↑ with the technique)
    if (inp.bb && Math.sign(inp.h || 0) === tw && f.ch.spFwd) { const fid = (heavy && f.ch.spFwd[k + 'H']) || f.ch.spFwd[k]; if (fid) return fid; } // (← ← → + button: a forward version)
    if (f.ch.spAuto) { const aid = f.ch.spAuto(f, o, k, heavy, inp); if (aid) return aid; } // (Tanaka's forms: the right version comes out by itself)
    if (inp.down && f.y <= 0 && !inAir(o) && f.ch.spLow) { const lid = (heavy && f.ch.spLow[k + 'H']) || f.ch.spLow[k]; if (lid) return lid; } // (a low version: hold ↓ with the technique)
    // rising version: automatic against an opponent in the air, or on demand by holding ↓ with the button
    return (sid && JUGGLE_SP[sid] && !f.ch.noJugSp && f.y <= 0 && ((inp.down && !f.ch.noLowSp) || inAir(o))) ? JUGGLE_SP[sid] : sid;
  }
  if (inp.down && isP && heavy) return f.ch.sp.dP || null; // ↓ + I
  return null;
}
// Tanaka's (and his spirits') heavy I and K and his → → / ← ← blows: live from early in the swing, as soon as it leaves the wind-up
const TANAKA_EARLY = new Set(['smCase', 'saFist', 'saGlide']);
const tanakaEarly = mv => TANAKA_EARLY.has(mv.id) || (mv.normal && mv.str === 1 && mv.stance === 's');
function startMove(f, mv, str, keepBuffer) {
  f.prevPose = { ...f.pose };
  if ((f.key === 'paladin' || ((f.key === 'kappa' || f.key === 'salary') && mv && !mv.grab && !(mv.manualY && f.key === 'kappa') && !mv.longRange && !mv.jug && !mv.tail)) && mv && mv.hitbox && !mv.poseFn && !mv.parry && !mv.held && !mv.super && mv.startup < 900 && mv.pose) { mv.poseFn = evenSwing; if (mv.hitFrom == null) mv.hitFrom = Math.max(1, f.key === 'salary' && tanakaEarly(mv) ? Math.round(mv.startup * 0.35) : mv.startup - (f.key === 'salary' && /uppercut/.test(mv.pose) ? 5 : 3)); }
  if (f.key === 'salary' && mv && mv.tail && !mv.jug && !mv.low && mv.hitFrom == null && mv.startup < 900) mv.hitFrom = Math.max(1, Math.round(mv.startup * 0.4)); // (the devil's tail: live early in its even sweep — not a low one, whose tip only reaches the floor late in it) // (Tanaka's uppercuts: live a little earlier still, catching them on the way up through their body) // (Aldric: an even swing, live from early on — see aldricSwing)
  { const ht = mv && heightOfLabel(f.key, mv.label); if (ht) mv.height = ht; } // (its one fixed height, from the table in heights.js — what the guard and the training tags go by)
  f.move = mv; f.mf = 0; f.str = str; f.hitCount = 0; f.lastHitMf = -99; f.hitConnected = false; f.serial = ++serial; f.armorHits = 0;
  f.shadow = false; f.followQ = null; f.lastResult = null; f.chainQ = null; f.shadowRun = false;
  if (f.ctrl.consume && !keepBuffer) f.ctrl.consume();
  setState(f, 'attack');
  if (f.y <= 0 && !mv.selfMove) f.vx = 0;
  if (mv.super) { f.meter = 0; game.superFlash = { f, name: mv.name, t: SUPER_CUT, max: SUPER_CUT }; sfx('super');
    for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8; parts.push({ type: 'speed', x: f.x + Math.cos(an) * 30, y: GROUND - f.y - 90 + Math.sin(an) * 30, vx: Math.cos(an) * 9, vy: Math.sin(an) * 9, life: 12, max: 12, col: f.ch.fxCol }); } }
  else if (METER_COST[mv.id]) f.meter = Math.max(0, f.meter - METER_COST[mv.id]); // a technique that spends the gauge instead
  if (mv.normal) sfx('swing');
  if (mv.rushTag) f.rushN = mv.rushOpen ? 0 : (f.rushN || 0) + 1;
  if (mv.jug) { const oj = other(f); if (oj && Math.abs(oj.x - f.x) > 6) f.facing = Math.sign(oj.x - f.x); } // (a juggle attack turns to face them: a juggle can carry them over to the other side)
  f.pre = mv.pre || 0; // frames spent gathering qi before the technique itself starts
  if (mv.super) { const dg = SUPER_DODGE[mv.id], oc = other(f), caught = oc && ['hitstun', 'knock', 'stunned', 'down', 'getup', 'slashed', 'gbreak'].includes(oc.state); mv.dodge = caught ? null : dg; if (!caught && (dg === 'jump' || dg === 'dash')) { const sp = Math.round(SUPER_PRE * (f.ch.superPreMul || 1)); f.pre += sp; mv.superPre = sp; } if (!mv.supArmor && !mv.noInvul) f.invul = Math.max(f.invul || 0, f.pre + mv.startup + 6); } // (invincible all the way through the wind-up — except Tetsu's and Kuro's, which have armor up close instead: supArmor) // (in a combo it comes straight out: they can't get away anyway)
  const ksg = f.key === 'ninja' && (KURO_SIGNS[mv.id] || KURO_SPIRIT_LABEL[mv.label]);
  if (ksg) f.spirit = { sg: ksg, t0: game.frame, rise: mv.tellPre ? Math.min(12, mv.tellPre) : 6, hold: (mv.tellPre || 0) + 40, x: f.x - f.facing * 12, y: GROUND - f.y - 125 * f.ch.scale, dir: f.facing, hy: GROUND - f.y - 236 * f.ch.scale }; // the seal's spirit: it rises where he cast it and stays there a while, then fades slowly
  if (f.key === 'gunman' && !(f.gunOutT > 0)) for (const sd of [1, -1]) parts.push({ type: 'star', x: f.x + f.facing * sd * 14, y: GROUND - f.y - 92 * f.ch.scale, r: 8, vr: 1.4, life: 6, max: 6, col: '255,240,190', rot: 0.4 }); // the quick draw: a glint as the guns leave the holsters
  f.lastMoveTech = !mv.normal && !mv.super && !mv.noGuardLag; f.lastTechTier = f.lastMoveTech ? techTier(mv) : null; // (a guarded technique leaves him open: see techGuardLag)
  // every heavy attack gets a readable wind-up: at least 6 frames of early motion before it can hit (fast heavies gain a few frames)
  // every attack gets a wind-up animation before it can hit (frames are added where the move was quicker than that):
  // heavy buttons 12 frames, techniques 10, combo finishers and heavy string hits 9, everything else (jabs, string and juggle hits, air attacks, throws) 6
  if (mv.startup < 900 && !mv.held && !mv.parry && !mv.super && !mv.barrier && !mv.aegis && !(mv.startup <= 3 && mv.active >= 14) && !mv.antiDone && !(mv.chainDepth && !mv.jug && !mv.air)) { // (not a ground string's next hit: it comes out on its own startup, with no wind-up added)
    mv.antiDone = true;
    const heavy = mv.str === 1 || str === 1, tier = !mv.normal ? techTier(mv) : null; mv.tier = tier;
    const want = !mv.normal ? (tier === 'fast' ? 6 : 10) : mv.air ? 6 : heavy && !mv.inString && !mv.jug ? 12 : heavy ? 9 : 6; // (attacks in the air: 6, there's only so long before landing)
    const oc = other(f), inCombo = oc && ['hitstun', 'knock', 'stunned', 'down', 'getup', 'slashed', 'gbreak'].includes(oc.state); // (inside a combo the technique comes out straight away: the tell is for neutral)
    if (tier && tier !== 'fast' && f.y <= 0 && !NO_TELL.has(mv.id) && !inCombo) { const tell = Math.max(0, TELL[tier] - (mv.pre || 0)); if (tell) { f.pre += tell; mv.tellPre = tell; } } // the tell: hand signs, a twirl, a wind-up…
    const need = want - (mv.startup - strikeFrames(mv.startup)) - (f.pre - (mv.tellPre || 0));
    if (need > 0) { f.pre += need; mv.antiPre = need; }
    mv.preTotal = f.pre;
    mv.windW = heavy || !mv.normal ? 1 : 0.55; // a jab winds up smaller than a heavy blow
  }
  const FM = f.ch.frameMod; // a fighter's own frame tuning: how much quicker his attacks come out, how much longer they stay out and how much longer he recovers
  if (FM && !mv.super && !mv.air && !mv.jug && !mv.fixedFrames && mv.startup < 900 && !mv.fmDone) { // (fixedFrames: a string hit with its own hand-set frames) // (not supers, air attacks or juggle hits: combos keep their timing)
    mv.fmDone = true; const cls = !mv.normal ? 'tech' : (mv.str === 1 || mv.launch) ? 'heavy' : 'light';
    if (cls === 'tech') { if (mv.tellPre) { const cut = Math.round(mv.tellPre * (1 - FM.tell)); f.pre -= cut; mv.tellPre -= cut; } } // (shorter hand signs)
    else { const cut = Math.min(FM.su[cls] + (mv.suCut || 0), Math.max(0, (mv.antiPre || 0) - 1)); f.pre -= cut; if (mv.antiPre) mv.antiPre -= cut; } // (a shorter wind-up: the move's own frames are untouched; suCut: a move's own extra)
    if (mv.preTotal != null) mv.preTotal = f.pre;
    if (mv.active < 60) mv.active += FM.act;
    if (mv.recovery < 90 && !mv.noFmRec) { mv.recovery += FM.rec[cls]; mv.fmRec = FM.rec[cls]; } // (normals: hit and block stun grow with it, so only a miss costs more; techniques: see checkHits)
  }
  if (f.ch.fastAtk && mv.normal && !mv.fastDone && mv.startup < 900) { mv.fastDone = true; mv.startup = Math.max(3, mv.startup - 2); mv.recovery = Math.max(4, Math.round(mv.recovery * 0.8)); } // the devil: wild and fast
  if (mv.held && f.inp) { if (!mv.holdBtn) mv.holdBtn = f.inp.btn; if (f.inp.holdFor && mv.holdFor == null) mv.holdFor = f.inp.holdFor; }
  moveFrames(f, mv); // (before onStart: with no wind-up left it starts right away)
  if (f.staffOut && mv.proj !== 'staffBoom') staffBack(f); // (Mei attacks while her staff is out flying: it snaps back into her hands)
  if (f.ch.antiAir && Array.isArray(mv.hitbox) && !mv.low && !mv.air && !mv.jug && !mv.antiAirDone) { mv.antiAirDone = true; const hb = mv.hitbox = mv.hitbox.slice(); hb[0] = Math.min(hb[0], -20); hb[3] = Math.max(hb[3], f.ch.antiAir); } // (her staff swings up over her head too: they catch someone coming down from above — Mei)
  if (f.pre) sfx('charge');
  else if (mv.onStart) mv.onStart(f, other(f));
  mv.t0 = game.frame; // (when it started: its 発生 decides whether someone in a combo can guard it — GUARD_BACK)
  mv.speedUp = mv.speedUp || (!mv.super && f.ch.techSpeed && f.ch.techSpeed[mv.id]) || 0; f.spdAcc = 0; // (or already set by the fighter's frame table: moveFrames) // (a fighter's techniques sped up to their own 発生: techSpeed)
  if (f.ch.techDelay && f.ch.techDelay[mv.id] && !mv.delayed) { mv.delayed = true; f.pre += f.ch.techDelay[mv.id]; } // (…or slowed down: techDelay)
  fdStart(f, mv);
}
// a fighter's own frames for each of his attacks (ch.frames): keyed by technique id, for ground buttons U I J K (dU dI dJ dK crouching), or $ and the string hit's key ($t2…).
// su: 発生 (the lead-up plays faster, or waits longer, to reach it), act: 持続, rec: 硬直, blk: 硬直差 when guarded, set: anything else about the move
const NORMAL_KEY = { p0: 'U', p1: 'I', k0: 'J', k1: 'K' };
function moveFrames(f, mv) {
  const T = f.ch.frames; if (!T || mv.framesDone || mv.super || mv.air || mv.jug) return;
  const e = T[mv.inString ? '$' + mv.strKey : mv.normal ? (mv.stance === 'c' ? 'd' : '') + NORMAL_KEY[mv.kind + mv.str] : mv.id]; if (!e) return; // (a string hit: $ and its key, $t2, $tF…)
  if (mv.startup >= 900 && !e.held) return; // (held: its 発生 is however long it's held — only the rest is set)
  mv.framesDone = true;
  if (e.set) Object.assign(mv, e.set);
  if (mv.noGuardLag) f.lastMoveTech = false; // (guarded, no extra opening on top of its own recovery)
  const su = e.suFar ? e.su + (e.suFar - e.su) * clamp((Math.abs(other(f).x - f.x) - 100) / (WALL_R - WALL_L - 140), 0, 1) : e.su; // (suFar: the further away they are, the longer it takes)
  if (su && mv.startup < 900) { const now = f.pre + mv.startup, want = su - (mv.hitbox ? 2 : 1); // (frames before it can hit: a blow lands on the frame after, a shot is thrown on it)
    if (want > now) f.pre += Math.round(want - now);
    else if (want < now) { const cut = Math.min(f.pre, Math.floor(now - want)); /* (whole frames off the wind-up; a fraction left over is played faster) */ f.pre -= cut; if (mv.tellPre) mv.tellPre = Math.max(0, mv.tellPre - cut); if (mv.preTotal != null) mv.preTotal = f.pre; // (a shorter wind-up first: the move itself, its dash or leap, keeps its pace…
      if (now - cut > want) mv.speedUp = (now - cut) / want; } } // …and only if that isn't enough does the move play faster)
  if (e.act != null) mv.active = e.act;
  if (e.rec != null) mv.recovery = e.rec;
  if (f.ch.recPlus && mv.recovery < 90) { mv.recovery += f.ch.recPlus; mv.recPlusAmt = f.ch.recPlus; } // (a fighter who's slower to recover: a miss or a guard costs more — the guard number stays as set; a hit that launches or knocks down gives it back, see applyHit)
  if (e.blk != null) { mv.blockAdv = e.blk; mv.noGuardLag = true; f.lastMoveTech = false; } // (its own guard number: no extra off-balance on top)
}
// Aldric can parry straight out of his guard: ← ← + U (Push Parry) comes out while he's guarding, even in blockstun or just after his own attack
const GUARD_PARRIES = new Set(['plParryRise']);
function guardParry(f, o, inp) {
  if (f.key !== 'paladin' || !inp.btn || !inp.bb) return false;
  const sid = resolveSpecial(f, o, inp); if (!GUARD_PARRIES.has(sid)) return false;
  startMove(f, specialMove(sid), STR[inp.btn[0]]); return true;
}
function tryAttack(f, o, inp, noLight) { // (noLight: anything but a light attack — a string can't start itself over)
  if (!inp.btn) return false;
  const str = STR[inp.btn[0]], isP = inp.btn[1] === 'p';
  const sid = resolveSpecial(f, o, inp);
  if (sid) {
    const mv = specialMove(sid);
    if (mv) { mv.holdBtn = inp.btn; if (inp.holdFor) mv.holdFor = inp.holdFor; if (inp.then) mv.then = inp.then; } // Aldric's held techniques
    if (mv && f.key === 'brawler' && RISING_IDS.has(sid) && !(o.state === 'knock' && o.juggle)) mv.pre = inAir(o) ? 5 : 11; // on their own they need a moment to gather qi
    if (mv && f.ch.slowTech) { // Mei and Lyra: techniques take a moment longer and recover more slowly
      if (SLOW_SPECIALS[f.key] && SLOW_SPECIALS[f.key].has(sid)) mv.pre = f.ch.slowTech;
      else if (RISING_IDS.has(sid) && !(o.state === 'knock' && o.juggle)) mv.pre = Math.round(f.ch.slowTech * 0.8);
      if (mv.recovery < 90 && !(RISING_IDS.has(sid) && o.state === 'knock' && o.juggle)) mv.recovery = Math.round(mv.recovery * 1.12); // mid-juggle techniques keep their pace
    }
    if (mv && (!mv.proj || countProj(f, mv.proj) < mv.limit)) { startMove(f, mv, str); return true; }
  }
  if (f.y <= 0 && !inp.down && inp.btn !== 'lk' && o.state === 'knock' && o.juggle) { // juggle attacks, only on someone who has been launched (a plain jump is not a combo)
    const jm = chainMove(inp.btn === 'lp' ? 'jPalm' : inp.btn === 'hp' ? 'jRise' : 'jSpin', f);
    startMove(f, jm, jm.str); return true;
  }
  if (noLight && str === 0) return false;
  const nm = normalMove(f.ch, isP ? 'p' : 'k', str, inp.down ? 'c' : 's'); if (!nm) return false;
  startMove(f, nm, str);
  return true;
}
function startJump(f, inp) {
  setState(f, 'jump'); f.jumpG = floodVictim(f) ? 0 : JUMP_G; f.vy = (f.ch.jumpV || JUMP_V) * JUMP_HIGH * (floodVictim(f) ? 0.8 : JUMP_S); f.vx = inp.h * f.ch.jumpX * (f.poisonT > 0 ? 0.7 : 1) * (floodVictim(f) ? 0.8 : 1); f.airAttacked = false; f.airShuri = false; f.jumpSerial = ++serial; f.dj = false;
  dustAt(f.x, false);
}
function endMove(f) {
  const mv = f.move; f.move = null; f.shadow = false; f.hidden = false; f.shadowRun = false;
  // (no hidden wait after an attack any more: once its recovery is over he can attack at once — what the training frame data shows is true)
  if (f.y > 0) { setState(f, 'jump'); f.airAttacked = !(mv && mv.airFollow); } // Air Cyclone leaves him free to attack in the air
  else setState(f, (mv && mv.crouch && f.inp.down) ? 'crouch' : 'stand');
  const rb = f.recBuf; f.recBuf = null;
  if (rb && game.frame - rb.t <= 20 && f.y <= 0 && f.atkCD <= 0) { const o = other(f); if (o) tryAttack(f, o, rb.inp); } // (the button pressed during the recovery: a separate attack, on the first free frame)
}
// No endless U: after a ground string (U U, U U U, U U U U K, J J K, or a technique it went into) its user stops for breath, and after a
// single U or J that hit or was guarded they wait a moment too. Either way they can't attack again until the opponent has been out of
// hit-stun or guard for that long (shots still in the air included), so the opponent always gets a moment to act.
const STRING_REST = 12, JAB_REST = 6;
// training: the frame data of each fighter's last attack, always on screen (see drawFrameData) — 発生 (the first frame it can hit, counted
// from the press), 持続 (frames it can hit), 硬直 (frames after the last active frame until he can act), and 硬直差 once it hits or is
// guarded: who can act first, by how much. Every number is measured from what the move really does, frame by frame (hit-stop is not a
// frame: the fight doesn't advance during it) — never from the move's own startup / active / recovery, which a hitFrom, a speed-up, a cut
// on hit or a guard stall can all change. Until the move has played, the figures are its planned ones.
const FD_FREE = s => s === 'stand' || s === 'crouch' || s === 'guard';
const FD_HURT = new Set(['hitstun', 'knock', 'down', 'getup', 'stunned', 'slashed', 'gbreak', 'blockstun', 'recover', 'roll']);
const fdLive = (f, mv) => f.mf > (mv.hitbox && mv.hitFrom != null ? mv.hitFrom : mv.startup) && f.mf <= mv.startup + (mv.active || 0); // (checkHits' own window: hitFrom — dangerous before its official active frames — counts)
function fdStart(f, mv) {
  if (!game.training || game.demo) return;
  const su = mv.startup < 900 ? f.pre + (mv.hitbox && mv.hitFrom != null ? mv.hitFrom : mv.startup) + 1 : null;
  f.fd = { label: mv.label || '', mv, su, act: mv.active < 900 ? mv.active + (mv.hitbox && mv.hitFrom != null ? mv.startup - mv.hitFrom : 0) : null, rec: mv.recovery, t0: game.frame, res: null, adv: null, wait: false, atkT: null, defT: null, held: mv.startup >= 900,
    live: false, done: false, liveN: 0, recN: 0, early: false };
}
function fdContact(a, r) { // each hit or guard of the attack: 硬直差 after the last (and 発生, if the hit came before the live window was seen)
  const d = a.fd; if (!d) return;
  if (!d.live && !d.res && !d.early) { d.su = game.frame - d.t0 + 1; d.early = true; } // (a shot hits the moment it leaves: before the live window that follows its firing frame)
  d.res = r; d.adv = null; d.wait = true; d.atkT = d.defT = null;
  if (d.held && a.move) { d.act = a.move.active; d.rec = a.move.recovery; } // (a held attack: its frames are only known once it's let go)
}
function fdMeasure(f, d) { // one step of the attack: count the frames it can hit, then the frames until he is out of the move
  if (d.done || d.held) return;
  if (f.state === 'attack' && f.move === d.mv) {
    if (fdLive(f, d.mv)) { if (!d.live) { d.live = true; if (!d.early) d.su = game.frame - d.t0 + 1; d.liveN = 0; } d.liveN++; d.recN = 0; }
    else if (d.live) d.recN++; // (after the last active frame, still in the move)
    return;
  }
  d.done = true; // out of the move: it ended, or he was hit out of it
  if (d.live && d.recN > 0) { d.act = d.liveN; d.rec = d.recN; } // (it played through its recovery: the real figures)
  else if (d.live && !FD_HURT.has(f.state)) { d.act = d.liveN; d.rec = 0; } // (the move's last active frame was its last: nothing to recover from)
}
function fdWatch() { // each step: measure the move, and once both can act again, the advantage
  for (const f of fighters) { const d = f.fd, o = other(f); if (!d) continue;
    fdMeasure(f, d);
    if (!d.wait) continue;
    if (['knock', 'down', 'getup', 'stunned', 'slashed', 'gbreak'].includes(o.state)) { d.adv = o.state === 'knock' ? 'launch' : o.state === 'stunned' ? 'stun' : o.state === 'gbreak' ? 'gb' : 'kd'; d.wait = false; continue; }
    if (d.atkT == null && FD_FREE(f.state) && f.state !== 'attack') d.atkT = game.frame; if (d.defT == null && FD_FREE(o.state)) d.defT = game.frame;
    if (d.atkT != null && d.defT != null) { d.adv = d.defT - d.atkT; d.wait = false; } }
}
// a technique sped up to the 発生 its fighter's techSpeed gives it (Kuro): everything before it can first hit — hand signs, wind-up,
// the run in, the leap — plays that many times faster (extra steps of the move, moving him as it goes); from the first active frame on,
// 持続 and 硬直 run at their normal speed
function techSpeed(f, o, inp) {
  const mv = f.move; if (!mv || !mv.speedUp || f.hitConnected || (f.pre <= 0 && f.mf >= mv.startup) || ((mv.speedHold && mv.speedHold(f)) || mv.runNow)) return; // (speedHold: a part of the move that keeps its own pace)
  f.spdAcc = (f.spdAcc || 0) + mv.speedUp - 1;
  while (f.spdAcc >= 1 && f.move === mv && f.state === 'attack' && !f.hitConnected && (f.pre > 0 || f.mf < mv.startup) && !((mv.speedHold && mv.speedHold(f)) || mv.runNow)) { f.spdAcc -= 1; runMove(f, o, inp); if (!mv.manualY && !((mv.speedHold && mv.speedHold(f)) || mv.runNow)) f.x = clamp(f.x + f.vx, WALL_L, WALL_R); }
}
// no attack carries its user further than this (dashes, rushes, lunges, step-ins, leaps out of them; supers and air attacks aside)
const MOVE_TRAVEL = 180;
function capTravel(f) {
  const mv = f.move; if (!mv || mv.super || mv.air) return; // (a ground move that leaps counts too: its flight is part of the move)
  const fw = f.vx * f.facing; if (fw <= 0) return;
  const left = (mv.maxTravel || MOVE_TRAVEL) - (mv.travel || 0); if (fw > left) f.vx = f.facing * Math.max(0, left); // (maxTravel: a move's own range)
  mv.travel = (mv.travel || 0) + f.vx * f.facing;
}
const reeling = o => o.state === 'hitstun' || o.state === 'blockstun' || o.state === 'recover';
function restAfter(f, n, breath) {
  const o = other(f), s = f.ch.scale;
  if ((o.state === 'knock' && o.juggle) || o.state === 'stunned') return; // (launched or stunned: the combo goes on)
  f.resting = n; f.atkCD = Math.max(f.atkCD || 0, n);
  if (breath) for (let i = 0; i < 3; i++) parts.push({ type: 'smoke', x: f.x + f.facing * (16 + i * 6) * s, y: GROUND - f.y - 124 * s, vx: f.facing * 0.7, vy: -0.3, r: 3 + i, vr: 0.3, life: 20, max: 20, col: '235,240,250', delay: i * 3 });
}
// 1.7.x: a technique (not a normal) with a follow-up releases it only after its whole active frames and recovery, however early it hit
// 1.7.18 (owner): a ground string's next hit comes only once the hit before it has played out ALL its frames (start-up, active, recovery), for every fighter — no early cancel on a hit or a guard.
// A juggle (they are in the air, or the blow launches) keeps the old fast follow-up: air chases are timed to it. STR_FULL = false switches it off.
const STR_FULL = true;
const STR_HOLD = false; // (1.7.16, owner: strings follow ONLY the frame data: no holding the opponent in hit-stun until the next step lands)
const strFull = (f, mv, o) => STR_FULL && !!mv && !!mv.chain && (mv.normal || mv.inString) && !mv.jug && !mv.air && !mv.super && !mv.held && mv.startup < 900 && f.y <= 0 && !(o && (o.state === 'knock' || o.juggle || o.y > 12));
const mvFullRec = mv => !!mv && (mv.kFullRec || (mv.chain && !mv.normal && !mv.jug && !mv.air && !mv.super && mv.startup < 900));
function runMove(f, o, inp) {
  const mv = f.move;
  if (!mv) { setState(f, 'stand'); return; }
  if (f.ch.possess === 'angel' && f.y > 0 && mv.air && f.hitConnected && inp && inp.upPress && !f.dj && f.mf > mv.startup) { // the angel's wings: jump again out of an air attack that hit, and keep the combo going
    f.move = null; setState(f, 'jump'); f.dj = true; f.jumpG = 0; f.vy = 11; f.vx = f.facing * 2; f.flipT = 20; f.airAttacked = false; sfx('rise');
    for (let i = 0; i < 6; i++) parts.push({ type: 'aura', x: f.x + rnd(-20, 20), y: GROUND - f.y - 40, vx: rnd(-1, 1), vy: rnd(0.5, 2), life: 16, max: 16, r: 3, col: '255,248,225' }); return; }
  if (mv.stepIn && f.mf <= mv.startup + (mv.active || 0) && f.y <= 0 && !f.hitConnected && Math.abs(o.x - f.x) > mv.stepIn * f.ch.scale) f.vx = f.facing * (f.key === 'kappa' ? 12 : 9);
  else if (mv.stepIn && !mv.selfMove && f.vx) f.vx = 0; // (the step-in is over — in the air, close enough, or it hit: it stops, instead of carrying him on through them) // (a string's follow-up steps in after them)
  if (f.pre > 0) { // gathering qi: he can't act yet, and any hit cancels the technique
    if (mv.superPre && mv.lockX == null) mv.lockX = o.x; // (a super that lands on a spot aims at where they stood when it began)
    if (mv.superPre && f.pre % 3 === 0) superWindFX(f);
    { const ck = inp && inp.btn && mv.chain ? ((inp.down && mv.chain['d' + inp.btn]) ? 'd' + inp.btn : inp.btn) : null; if (ck && !f.chainQ && !mv.lagLock && mv.chain[ck] && !inp.ff && !inp.bb && !inp.sup && !inp.fuse) { f.chainQ = mv.chain[ck]; f.chainBt = inp.bt; } } // (pressed during the wind-up: also the string's next hit)
    f.pre--; f.vx *= 0.6; if (!(mv.antiPre && !mv.pre) && !(f.key === 'brawler' && mv.id === 'tornado')) gatherFX(f);
    if (f.pre === 0) { f.prevPose = { ...f.pose }; if (mv.onStart) mv.onStart(f, o); }
    return;
  }
  f.mf++;
  if (mv.fx && FX_TICK[mv.fx]) FX_TICK[mv.fx](f, mv);
  // combos: the next button pressed while this hit is still going queues the next hit of the chain
  const ckey = inp.btn && mv.chain ? ((inp.down && mv.chain['d' + inp.btn]) ? 'd' + inp.btn : inp.btn) : null; // ↓ + button can pick a different next hit
  if (ckey && !f.chainQ && !mv.lagLock && mv.chain[ckey] && !inp.ff && !inp.bb && !inp.sup && !inp.fuse && f.mf <= mv.startup + mv.active + ((f.ch.chainRec && f.ch.chainRec.has(mv.chain[ckey]) && !mv.jug && !mv.air) || strFull(f, mv, o) ? mv.recovery : (mv.chainLate || 0))) { f.chainQ = mv.chain[ckey]; f.chainBt = inp.bt; } // (a string only if the next button comes before this hit's recovery: pressed later, it's a separate attack once the recovery is over)
  if (inp.btn && !f.chainQ && f.mf > mv.startup + mv.active - (mv.activeExt || 0) - (mv.activeAdd || 0) && f.y <= 0) f.recBuf = { inp: { ...inp }, t: game.frame }; // (pressed during the recovery: kept, and done as a separate attack the moment it's over)
  if (f.chainQ && (((f.ch.chainRec && f.ch.chainRec.has(f.chainQ) && !mv.jug && !mv.air && f.y <= 0) || strFull(f, mv, o)) ? f.mf >= mv.startup + mv.active + mv.recovery /* (Lyra and Jesse: the next jab of a string comes only once this one has recovered) */ : (f.mf >= mv.startup + mv.active || (f.hitConnected && f.mf > mv.startup && !mv.jug && !mv.air && f.y <= 0 && !mvFullRec(mv)))) && !(mvFullRec(mv) && f.mf < mv.startup + mv.active + mv.recovery)) { // (1.7.36: a Kuro technique's follow-up waits out the move's whole active frames and recovery, however early it hit) // (a ground string: once this hit has connected the next one comes straight away; on a whiff, and in juggles and the air, after its active frames)
    const id = f.chainQ; f.chainQ = null;
    const nm = chainMove(id, f);
    // only the press that queued this hit is used up, so a quick next press still counts for the following hit
    if (nm) { const gap = nm.guardGap && f.lastResult === 'block' ? nm.guardGap : 0; nm.chainDepth = (mv.chainDepth || 0) + 1; nm.chainHeld = STR_HOLD && STR_FULL && f.lastResult === 'hit' && !nm.air && !nm.jug; nm.fiveEnder = nm.chainDepth >= 4 && !nm.air && !nm.jug; const lr0 = f.lastResult; startMove(f, nm, nm.str, true); if (gap) { f.pre += gap; nm.preTotal = f.pre; } { const dd = STR_HOLD && lr0 === 'hit' && !nm.air && !nm.jug ? other(f) : null; if (dd && dd.state === 'hitstun') dd.stun = Math.max(dd.stun || 0, (dd.st || 0) + (f.pre || 0) + nm.startup + 3); } // (1.7.11: a string stays a combo on a hit — they are held until its next blow lands) // (guardGap: when the last hit was guarded, this one comes later — a hole to hit into; on a hit the string stays a combo)
      if (f.ctrl.consumeIf) f.ctrl.consumeIf(f.chainBt); return; } // (the fifth hit of a string: punishable when guarded)
  }
  if (mv.chainHeld && !f.hitConnected && f.mf <= mv.startup + mv.active + 12 && o.state === 'hitstun') o.stun = Math.max(o.stun || 0, (o.st || 0) + 3); // (1.7.18: a string step that follows a HIT holds them until its own blow lands, however far it has to travel: the string stays a combo)
  if (STR_HOLD && f.chainQ && strFull(f, mv, o) && f.lastResult === 'hit' && o.state === 'hitstun') o.stun = Math.max(o.stun || 0, Math.max(0, mv.startup + mv.active + mv.recovery - f.mf) + 3); // (1.7.18: the next hit is queued and waits for this one's last frame: on a hit they are held until it lands, so the string is still a combo; on a guard they are not: that is the gap)
  // natural combos (Tekken style): a light attack that hit or was guarded can go straight into any other attack —
  // into another light one only from the first hit, so U and J strings can't run into each other over and over
  if (mv.normal && mv.str === 0 && !mv.air && !mv.lagLock && f.y <= 0 && f.hitConnected && inp.btn && !f.chainQ && !(mv.chain && mv.chain[inp.btn])
      && !inp.ff && !inp.bb && !inp.sup && !inp.fuse && f.mf >= mv.startup + mv.active && o.state === 'knock' && o.juggle) { // (only on someone launched: on the ground the light attack plays out its recovery)
    if (tryAttack(f, o, inp, !!mv.chainDepth)) { f.move.chainDepth = (mv.chainDepth || 0) + 1; return; }
  }
  // follow-ups (Shadow Ambush, Sky Drop Kick): a button inside the window queues the next move
  if (mv.follow && inp.btn && !f.followQ && !mv.lagLock && f.mf >= mv.follow.from && f.mf <= mv.follow.to && mv.follow.opts[inp.btn] && !(mv.follow.notOnHit && f.lastResult === 'hit')
      && (!mv.rushTag || (f.rushN || 0) < 4 || FINISHERS.has(mv.follow.opts[inp.btn]))) f.followQ = mv.follow.opts[inp.btn]; // a rush allows four parts, then only its finisher
  if (f.followQ && mv.follow && mv.follow.notOnHit && f.lastResult === 'hit') f.followQ = null; // it connected: juggle instead
  if (f.followQ && f.mf >= (mv.follow.at || 0)) {
    const id = f.followQ, nm = specialMove(id); f.followQ = null;
    if (nm.guardGap && f.lastResult === 'block') { // guarded: a gap before this part (its own follow-ups move back to match)
      nm.startup += nm.guardGap;
      if (nm.follow) nm.follow = { ...nm.follow, from: nm.follow.from + nm.guardGap, to: nm.follow.to + nm.guardGap, at: nm.follow.at + nm.guardGap };
    }
    startMove(f, nm, f.str); return;
  }
  if (mv.normal && mv.stance === 's' && f.mf <= 2 && (inp.ffNow || inp.bbNow)) {
    // leniency: the second tap arrived a frame or two after the button
    const sid = resolveSpecial(f, o, { btn: (mv.str ? 'h' : 'l') + mv.kind, ff: inp.ffNow, bb: inp.bbNow, sup: false });
    const s2 = sid && specialMove(sid);
    if (s2 && (!s2.proj || countProj(f, s2.proj) < s2.limit)) { startMove(f, s2, mv.str); return; }
  }
  if (mv.normal && f.y <= 0 && inp.btn) {
    // cancel into a special after a hit, or into the super if Punch + Kick were pressed a frame or two apart
    const early = f.mf <= 4 && ((inp.sup && f.meter >= 100) || (inp.fuse && f.fuseG >= 100)); // (← → + J + K: the same grace for Hohen's fusion)
    if (early || (f.hitConnected && f.mf > mv.startup && !mv.lagLock)) { // (not out of a guarded launcher)
      const sid = resolveSpecial(f, o, inp);
      if (sid && (!early || sid === f.ch.sup || sid === f.ch.fuseSp) && ((o.state === 'knock' && o.juggle) || sid === f.ch.sup || sid === f.ch.fuseSp)) { // (on the ground a normal plays out its recovery: only on someone launched into a juggle — or the super — can a technique cut into it)
        const s2 = specialMove(sid);
        if (s2 && !s2.air && (!s2.proj || countProj(f, s2.proj) < s2.limit)) { if (mv.chainDepth) s2.chainDepth = mv.chainDepth + 1; startMove(f, s2, STR[inp.btn[0]]); return; } // (out of a string: still a string, so it ends with a rest)
      }
    }
  }
  if (mv.onFrame) mv.onFrame(f, typeof dashFrozen === 'function' ? dashFrozen(f, o, mv) : o, f.mf);
  if (f.key === 'psychic' && (o.state === 'knock' && o.juggle) && f.mf <= mv.startup + (mv.active || 0)) lyraAim(f, o, mv); // (her air and juggle spells form on them)
  if (mv.claw && f.mf === mv.startup + 1) clawSwipe(f, mv.claw, o); // the kappa's claws leave three slashes in the air
  if (f.move !== mv) return;
  if (f.mf >= mv.startup + mv.active + mv.recovery && !(f.guardLagUntil > game.frame && (!mv.normal || mv.fiveEnder) && f.y <= 0)) endMove(f); // (a guarded technique: still stuck until its opening is over)
}
// 1.7.16 (owner: Mei's J and Aldric's blows 'unguardable' at long range): the training dummy / CPU only guards what it sees coming. The old radius 280 was shorter than the real reach (Mei J hits from 309, U 280, Aldric → → + I 320 and dashes from 500+).
const THREAT_N = 380, THREAT_T = 620;
function threatened(f, o) {
  const d = Math.abs(o.x - f.x);
  if (o.golem && golemThreatening(f, o)) return true; // (the golem is attacking)
  if (o.opus && o.opus.fixed && o.move && o.move.id === 'alOpusMax') return false; // (the Grand Opus can't be guarded: holding back walks out of its circle)
  if (o.state === 'attack' && o.move && d < (o.key === 'psychic' ? LYRA_FAR : o.move.normal || o.move.inString ? THREAT_N : THREAT_T) && o.mf <= o.move.startup + o.move.active + 2 && !(o.move.walkAway && o.mf <= o.move.startup)) return true;
  for (const p of projs) if (p.owner === o && !p.dead && (p.type === 'beam' || p.type === 'flame' || (p.fall && Math.abs(p.x - f.x) < 150) || (Math.sign(f.x - p.x) === Math.sign(p.vx) && Math.abs(p.x - f.x) < 300))) return true; // (or one dropping on them from above)
  return false;
}
function teleport(f, o) {
  const side = Math.sign(o.x - f.x) || f.facing;
  let tx = o.x + side * 80;
  if (tx < WALL_L + 5 || tx > WALL_R - 5) tx = o.x - side * 80;
  f.x = clamp(tx, WALL_L, WALL_R);
  f.facing = Math.sign(o.x - f.x) || f.facing;
}
function land(f) {
  f.airAttacked = false; f.airShuri = false;
  const lagLeft = f.guardLagNeed ? f.guardLagNeed - (game.frame - f.guardLagAt) : 0; f.guardLagNeed = 0;
  if (f.state === 'jump') { setState(f, 'land'); f.landT = 3; f.vx = 0; dustAt(f.x, false); }
  else if (f.state === 'attack') {
    if (f.move && (f.move.air || f.move.untilLand)) { const lt = f.move.landT || 4; f.move = null; setState(f, 'land'); f.landT = lt; f.vx = 0; dustAt(f.x, false); }
  } else if (f.state === 'knock') {
    if (f.bounceOnLand && !f.ko) { // ground bounce from Shadow Meteor: back up into the air, still juggleable
      const weak = registerBounce(f, fighters.find(x => x !== f)); // (the one who spiked them)
      f.bounceOnLand = false; f.y = 1; f.vy = weak ? 0 : 9.5; f.jug = Math.max(0, (f.jug || 0) - 3);
      dustAt(f.x, true); parts.push({ type: 'ering', x: f.x, y: GROUND, r: 10, vr: 11, life: 18, max: 18, col: '190,150,255' }, { type: 'ering', x: f.x, y: GROUND, r: 4, vr: 6, life: 22, max: 22, col: '240,220,255' });
      game.shake = Math.max(game.shake, 10); if (!weak && !f.kNoLandPop) popText(f.x, GROUND - 130, 'BOUNCE!', '255,190,90'); f.kNoLandPop = false; sfx('bounce'); // (a bounce already announced at the hit isn't announced again on landing)
      return;
    }
    setState(f, 'down'); f.vx *= 0.35; f.otgUsed = false; f.juggle = false; f.mBounced = false; f.bounceOnLand = false; f.kdSerial = ++serial; dustAt(f.x, true); game.shake = Math.max(game.shake, 4); sfx('land');
  }
  if (lagLeft > 0 && !f.ko && (f.state === 'land' || f.state === 'stand' || f.state === 'attack')) { if (f.state === 'attack' && f.move) { const left = f.move.startup + (f.move.active || 0) + f.move.recovery - f.mf; if (left < lagLeft) f.move.recovery += lagLeft - left; } else { setState(f, 'land'); f.landT = Math.max(f.landT || 0, lagLeft); f.vx = 0; } } // a guarded technique from the air: a heavy landing
}

function update(f, o, inp) {
  f.inp = inp; f.st++;
  { const H = (inp && inp.held) || {}, pv = f.prevHeld || {}; f.btnEdge = f.btnEdge || {}; for (const b of ['lp', 'hp', 'lk', 'hk']) if (H[b] && !pv[b]) f.btnEdge[b] = game.frame; f.prevHeld = { lp: !!H.lp, hp: !!H.hp, lk: !!H.lk, hk: !!H.hk }; } // (when each button went down: for breaking Kappa's throws)
  if (f.grabLock > 0) { f.grabLock--; inp = { ...EMPTY, held: inp && inp.held }; f.inp = inp; f.vx = 0; } // (caught in a throw: no moving, only pressing)
  if (f.golem) golemUpdate(f, o);
  if (f.brands && --f.brandT <= 0) f.brands = 0; // holy brands fade
  if (f.healT > 0) f.healT--;
  if (f.aegisT > 0) { // Aldric's Aegis: it stays up for four seconds while he moves and fights, living on 40% of his guard meter (aegisFloor: where it stops)
    f.guard = Math.max(0, f.guard - AEGIS_COST / 240); f.guardIdle = 0;
    if (--f.aegisT <= 0 || f.guard <= (f.aegisFloor || 0) || f.ko) { f.aegisT = 0; aegisSpent(f); }
  }
  if (f.possT > 0) { f.possT = Math.max(0, f.possT - (f.ch.possess === 'double' ? 2 : 1)); if (f.possT === 0) endPossession(f); } // (the double possession burns through its time twice as fast)
  if (f.ch.possess === 'double' && !f.ko) { const o2 = other(f); // a field of holy light and hellfire: anyone close is burned
    if (globalT % 3 === 0) { const an = globalT * 0.12; for (const sd of [0, Math.PI]) parts.push({ type: 'aura', x: f.x + Math.cos(an + sd) * 95, y: GROUND - f.y - 90 + Math.sin(an + sd) * 40, vx: 0, vy: -0.6, life: 16, max: 16, r: 5, col: sd ? '255,90,60' : '255,240,190' }); }
    if (o2 && !o2.ko && !(o2.invul > 0) && o2.state !== 'getup' && Math.abs(o2.x - f.x) < 115 && Math.abs(o2.y - f.y) < 140 && game.frame % 24 === 0) { o2.hp = Math.max(1, o2.hp - 10); o2.flash = 4; parts.push({ type: 'spark', x: o2.x, y: GROUND - o2.y - 90, vx: 0, vy: -2, life: 10, max: 10, col: '255,150,120' }); } }
  if (f.ch.regen && f.hp > 0 && f.hp < 1000 && !f.ko) { f.hp = Math.min(1000, f.hp + f.ch.regen); f.healT = Math.max(f.healT || 0, 20); } // the angel heals him slowly
  if (f.ch.drain && f.hp > 1 && !f.ko && game.phase === 'fight') { f.hp = Math.max(1, f.hp - f.ch.drain * (f.wholeRound && f.ch.possess !== 'double' ? 0.35 : 1)); if (globalT % 10 === 0) parts.push({ type: 'aura', x: f.x + rnd(-20, 20), y: GROUND - f.y - rnd(40, 160), vx: 0, vy: -1.2, life: 16, max: 16, r: 3, col: '170,40,40' }); } // the devil eats his health (both spirits at once: always the full drain, and nothing heals him)
  if (f.meteorFX > 0) { f.meteorFX--; if (f.y <= 2 && f.meteorFX < 19) { f.meteorFX = 0; parts.push({ type: 'ring', x: f.x, y: GROUND - 6, r: 10, vr: 10, life: 16, max: 16, col: '255,180,120' }); for (let i = 0; i < 10; i++) parts.push({ type: 'spark', x: f.x, y: GROUND - 8, vx: rnd(-7, 7), vy: -rnd(3, 8), life: 18, max: 18, col: i % 2 ? '255,190,120' : '255,210,250' }); cracks(f.x); dustAt(f.x, true); game.shake = Math.max(game.shake, 6); sfx('land'); } }
  if (f.wakeThr > 0) f.wakeThr--;
  if (f.wakeT > 0 && --f.wakeT === 0) parts.push({ type: 'ring', x: f.x, y: GROUND - f.y - 70, r: 30, vr: -1.6, life: 10, max: 10, col: '255,150,120' }); // the invincibility ends: a ring closes in (now they can be hit)
  if (f.poisonT > 0) { f.poisonT--; if (f.hp > 1 && !f.ko) f.hp = Math.max(1, f.hp - 0.17); if (globalT % 5 === 0) parts.push({ type: 'aura', x: f.x + rnd(-22, 22), y: GROUND - f.y - rnd(30, 150), vx: 0, vy: -rnd(0.8, 1.6), life: 18, max: 18, r: rnd(2.5, 4.5), col: '120,220,90' }); }
  if (f.venomT > 0 && --f.venomT === 0) f.venom = 0;
  if (f.invul > 0) f.invul--;
  if (f.flipT > 0) f.flipT--;
  if (f.orbCD) for (let i = 0; i < f.orbCD.length; i++) if (f.orbCD[i] > 0) f.orbCD[i]--;
  if (f.sorbs && f.sorbs.length) { for (const q of f.sorbs) { q.life--; if (q.cd > 0) q.cd--; } f.sorbs = f.sorbs.filter(q => q.life > 0); }
  if (f.ch.orbs && game.phase === 'fight') haloFire(f);
  if (f.resting) { if (reeling(o)) f.atkCD = Math.max(f.atkCD, f.resting); else if (f.atkCD <= 0) f.resting = 0; } // (the rest after a U or a string)
  if (f.reloadT > 0 && --f.reloadT === 0) reloaded(f); // (Jesse's guns)
  if (f.atkCD > 0) f.atkCD--;
  if (f.flash > 0) f.flash--;
  const toward = Math.sign(o.x - f.x) || f.facing;
  if (toward !== f.lastToward) { f.lastToward = toward; f.sideT = game.frame; }
  f.backHeld = inp.h !== 0 && inp.h === -toward;
  switch (f.state) {
    case 'stand': case 'crouch': case 'guard': {
      if (f.st % 7 === 0) ambientFX(f);
      f.facing = toward; f.combo = 0;
      if (f.atkCD <= 0 && tryAttack(f, o, inp)) break; // (a technique with ↑ held is tried before jumping)
      if (guardParry(f, o, inp)) break;
      if (inp.dashTap === 1 && !f.ch.noDash) { setState(f, 'dash'); sfx('swing'); break; } // (Hohen could not until 1.8.7)
      if (inp.dashTap === -1 && !f.ch.noDash) { setState(f, 'bdash'); sfx('swing'); break; }
      if (inp.up) { startJump(f, inp); break; }
      // (charging MP by holding P has been removed: MP fills only by fighting)
      if (inp.down) { if (f.state !== 'crouch') setState(f, 'crouch'); f.vx = !f.backHeld && Math.sign(inp.h) === toward ? toward * f.ch.walk * 0.45 * (f.poisonT > 0 ? 0.6 : 1) * floodWalkMul(f) : 0; break; } // (crouching, ↓ + forward edges forward; ↓ + back stays the crouching guard)
      if ((f.backHeld || autoGuardFor(f, toward)) && threatened(f, o)) { if (f.state !== 'guard') setState(f, 'guard'); f.vx = 0; break; } // (auto guard: standing still is enough)
      if (f.state !== 'stand') setState(f, 'stand');
      f.vx = inp.h * (f.backHeld ? f.ch.back : f.ch.walk) * (f.ctrl instanceof CPU && !game.watch ? 0.88 : 1) * (f.poisonT > 0 ? 0.6 : 1) * floodWalkMul(f); // the CPU walks slower against a player; poison slows anyone; in the flood the kappa swims fast and the other wades
      if (f.vx) f.walkPh += Math.abs(f.vx) * 0.085 * (f.backHeld ? -1 : 1);
      break;
    }
    case 'jump':
      if (floodOwner(f)) { // swimming through the flooded stage: ↑ strokes up, ↓ dives, ← → swims across; he hardly sinks
        f.vx += ((inp.h || 0) * f.ch.walk * 1.7 - f.vx) * 0.2;
        if (inp.up) f.vy = Math.min(f.vy + 0.9, 6); else if (inp.down) f.vy = Math.max(f.vy - 0.9, -7);
        if (inp.upPress) { f.vy = Math.max(f.vy, 7); for (let i = 0; i < 4; i++) parts.push({ type: 'aura', x: f.x + vrnd(-14, 14), y: GROUND - f.y - 10, vx: vrnd(-1, 1), vy: vrnd(0.5, 1.5), life: 16, max: 16, r: 3, col: '200,235,255' }); }
        if (!inp.up && !inp.down) f.vy *= 0.92; // (still water: he drifts gently down)
        f.y = Math.min(f.y, FLOOD_SWIM_MAX); f.airAttacked = false; // (he can attack again and again while swimming)
      }
      if (f.ch.doubleJump && inp.upPress && !f.dj && f.vy < 8 && f.y > 20) { // Mei: a second jump in mid-air, with a somersault
        f.dj = true; f.vy = 12.5; f.vx = inp.h * f.ch.jumpX; f.flipT = 20; f.airAttacked = false; sfx('rise');
        parts.push({ type: 'ring', x: f.x, y: GROUND - f.y, r: 6, vr: 3, life: 12, max: 12, col: f.ch.auraCol }); cloudPuff(f.x, GROUND - f.y + 6);
      }
      if (inp.btn && !f.airAttacked) {
        const isP = inp.btn[1] === 'p', str = STR[inp.btn[0]];
        f.airAttacked = true;
        // air juggle: near a launched opponent, U starts the air string, I the flurry, K smashes them down
        if (!(typeof SPEC !== 'undefined' && SPEC[f.key]) && inAir(o) && Math.abs(o.x - f.x) < 130 && o.state === 'knock' && o.juggle) { /* (Kuro: any button in the air is his jump attack) */ const am = chainMove(inp.btn === 'lp' ? 'aPalm' : inp.btn === 'hp' ? 'aKunai' : inp.down ? 'aMeteor' : 'airSmash', f); startMove(f, am, am.str); }
        else if (inp.down && inp.btn === 'hk' && f.y > 30) { const am = chainMove('aMeteor', f); startMove(f, am, am.str); } // dive kick from any jump
        else if (inp.down && inp.btn === 'lp' && f.y > 30) { // ↓ + U in the air: a diving strike with his weapon or fist, straight down at them (an overhead: guard it standing)
          const am = chainMove('aMeteor', f), ai = normalMove(f.ch, 'p', 1, 'j'); am.label = DIVE_STRIKE[f.ch.lookKey || f.key] || 'Dive Strike'; if (ai && ai.pose && f.key !== 'gunman') am.pose = ai.pose; am.dmg = Math.round((am.dmg || 40) * 0.85); am.overhead = true; startMove(f, am, am.str); }
        else startMove(f, normalMove(f.ch, isP ? 'p' : 'k', str, 'j'), str);
      }
      break;
    case 'attack': if (floodVictim(f) && game.frame % 5 === 0 && f.move && f.mf <= f.move.startup) break; runMove(f, o, inp); if (f.state === 'attack') techSpeed(f, o, inp); if (floodOwner(f) && !game.flood.tide && f.state === 'attack' && game.frame % 5 === 0 && f.move && f.mf <= f.move.startup + (f.move.active || 0)) runMove(f, o, inp); if (f.move && f.move.lvl != null && !f.move.fired && f.state === 'attack') qiGather(f, f.mf, Math.min(1, f.mf / 120), f.key === 'gunman' ? '255,200,110' : null); break; // held charge attacks gather qi too // (flooded: the kappa's attacks come out a fifth faster, the other's a fifth slower — but recovery isn't touched, so the kappa can still be punished and the other can still get away)
    case 'land': if (f.st >= f.landT) setState(f, 'stand'); break;
    case 'hitstun':
      if (f.st >= f.stun) {
        if (f.pendingStun && f.y <= 0 && !f.ko) { // left stunned: electrified or burning, open to a combo
          const k = f.stunKind;
          setState(f, 'stunned'); f.stunT = f.pendingStun; f.pendingStun = 0; f.stunUsed = true; f.st0 = ++serial;
          popText(f.x, GROUND - 185, 'STUNNED!', k === 'shock' ? '170,215,255' : k === 'shadow' ? '195,160,255' : k === 'psy' ? '255,160,235' : '255,170,90'); sfx(k === 'shock' ? 'zap' : k === 'shadow' ? 'vanish' : 'flame');
        } else setState(f, inp && inp.down ? 'crouch' : 'stand'); // (hit-stun over: free at once — no hidden recovery after it)
      }
      break;
    case 'stunned':
      f.vx *= 0.8; f.facing = toward;
      if (f.st % 3 === 0) stunFX(f);
      if (f.st >= f.stunT) setState(f, 'recover');
      break;
    case 'recover': // shaking off a hit: can guard, but can't attack or jump yet
      f.facing = toward; f.vx = 0;
      if (f.st >= (f.ch.recoverT || 12)) setState(f, inp.down ? 'crouch' : 'stand');
      break;
    case 'blockstun': if (guardParry(f, o, inp)) break; if (f.st >= f.stun) { setState(f, inp.down ? 'crouch' : 'guard'); f.settleT = 10; } break;
    case 'down': // lie on the ground a while; tap ← or → to roll away instead of standing up in place
      if (f.ko) break;
      if (f.st >= 18 && inp.tap) { setState(f, 'roll'); f.rollDir = inp.tap; f.rollIn = inp.tap === toward; sfx('land'); }
      else if (f.st >= 46) { setState(f, 'getup'); f.wakeQ = null; }
      break;
    case 'getup': // can't be hit while rising; an attack pressed now comes out the moment you're up
      if (inp.btn) f.wakeQ = { ...inp };
      if (f.st >= 18) {
        setState(f, 'stand'); f.invul = f.wakeT = WAKE.inv; f.wakeThr = WAKE.thr; f.combo = 0; f.otgUsed = false; // (wakeT: the invincible moment after standing up, shown on screen)
        if (f.wakeQ) { const w = f.wakeQ; f.wakeQ = null; f.facing = toward; tryAttack(f, o, w); }
      }
      break;
    case 'dash': // forward dash: a quick burst toward the opponent; attacks (and → → specials) come straight out of it
      f.facing = toward;
      if (f.atkCD <= 0 && tryAttack(f, o, inp)) break;
      f.vx = f.facing * (f.st < 9 ? 8 : 4) * (f.poisonT > 0 ? 0.6 : 1) * (f.key === 'kappa' ? 1.35 : 1); // (the kappa darts in fast and low, under projectiles)
      if (f.st % 3 === 0) dustAt(f.x, false);
      if (f.st >= 14) setState(f, 'stand');
      break;
    case 'bdash': // back dash: a quick hop away (no invincibility); ← ← again near the end dashes again
      if (f.st <= 8 && inp.btn && inp.bb && tryAttack(f, o, inp)) break;
      if (f.st >= 8 && inp.dashTap === -1) { setState(f, 'bdash'); sfx('swing'); break; }
      f.facing = toward;
      f.vx = -f.facing * (f.st < 7 ? 10 : 3);
      if (f.st % 4 === 0) dustAt(f.x, false);
      if (f.st >= 12) { setState(f, 'stand'); f.vx = 0; }
      break;
    case 'broll': // back roll: a short gather, then tumble away; can't be hit for most of it. ← ← specials come out of the start, before he moves
      if (f.st <= 8 && inp.btn && inp.bb && tryAttack(f, o, inp)) break;
      f.vx = f.st < 4 ? 0 : -f.facing * (f.st < 20 ? 7 : 2); f.invul = (f.st >= 2 && f.st < 19) ? 2 : 0;
      if (f.st >= 24) { setState(f, 'stand'); f.vx = 0; }
      break;
    case 'slashed': // cut down: stagger for a moment, then collapse
      f.vx *= 0.7;
      if (f.st >= f.stun) { setState(f, 'knock'); f.vy = 2.5; f.vx = f.slashDir * 1.2; f.y = 1; }
      break;
    case 'roll':
      { const R = rollOf(f); f.vx = f.rollDir * (f.st <= R.inv ? R.px * 0.85 / R.inv : R.px * 0.15 / (R.n - R.inv)); // (a quick tumble, then he comes up out of it on one knee: open there)
      if (f.st >= R.n) { setState(f, 'stand'); f.vx = 0; f.combo = 0; f.otgUsed = false; f.wakeThr = 0; } }
      break;
    case 'charge':
      f.facing = toward;
      if (f.atkCD <= 0 && tryAttack(f, o, inp)) break;
      if (!inp.charge || f.meter >= 100) {
        if (f.meter >= 100) { sfx('full'); popText(f.x, GROUND - f.y - 165, 'MP FULL', '255,224,102'); }
        setState(f, 'stand'); break;
      }
      f.vx = 0;
      f.meter = Math.min(f.ch.meterMax || 100, f.meter + f.ch.chargeRate * MP_K); // (charging fills MP 60% slower too)
      if (globalT % 3 === 0) auraParticle(f);
      qiGather(f, f.st, Math.min(1, f.st / 90)); // qi flows into him while he charges
      if (f.st % 18 === 0) sfx('charge');
      break;
    case 'gbreak': if (f.st >= f.stun) { setState(f, 'stand'); if (f.guardOutLong || !(f.guardOutT > 0)) { f.guard = GUARD_REFILL; f.guardOutT = 0; f.guardOutLong = false; f.guardOutHits = 0; } else f.guard = 0; } break; // back on their feet: the long stun ends with 70% of the meter; a first break leaves it empty until its 5 s are over
  }
  if ((f.y > 0 || f.vy > 0) && !(f.state === 'attack' && f.move && f.move.manualY)) {
    const hang = f.state === 'knock' && f.floatT > 0 ? (f.floatT--, 0.25) : 1; // held by a juggle hit: they hang in the air for a moment (without rising)
    const jugG = G * (0.62 + 0.04 * Math.min(f.jugMoves || 0, 10)); // the longer the juggle (in attacks), the faster they fall
    const wet = floodOwner(f) && f.state !== 'knock' ? 0.12 : floodVictim(f) && f.state === 'jump' ? 0.64 : 1; // (their jump: about the same height, a quarter slower) // (under the flood: the kappa barely sinks; the others float up and sink back slowly)
    const jg = f.jumpG && (f.state === 'jump' || (f.state === 'attack' && f.move && f.move.air && f.move.normal)) ? f.jumpG : 1; // (1.7.1: a lower, quicker jump — only the jump itself and the air normals fall harder; juggles and special leaps keep their gravity)
    f.vy -= ((f.state === 'knock' && f.juggle) ? jugG : G) * hang * wet * jg; f.y += f.vy;
    if (f.y > CEILING) { f.y = CEILING; f.vy = Math.min(f.vy, 0); } // (the top of the screen: nobody is launched out of sight) // launched opponents float a little, like in Tekken
    if (f.state === 'knock' && f.juggle && !f.jugSpent && (f.airT = (f.airT || 0) + 1) > AIR_MAX) { f.jugSpent = true; f.juggle = false; popText(f.x, GROUND - f.y - 200, 'LIFT LIMIT', '205,205,220'); } // no juggle lasts longer than this, whatever is used
    if (f.y <= 0) { f.y = 0; f.vy = 0; f.jumpG = 0; land(f); }
  }
  if (f.state === 'attack') capTravel(f);
  f.x += f.vx;
  if (f.kb) { f.x += f.kb; f.kb *= 0.8; if (Math.abs(f.kb) < 0.1) f.kb = 0; } // pushback from hitting someone against the wall
  if (f.y <= 0) {
    if (f.state === 'attack') { if (!(f.move && f.move.selfMove)) f.vx *= 0.78; }
    else if (f.state !== 'stand' && f.state !== 'jump') f.vx *= 0.8;
  }
  f.x = clamp(f.x, WALL_L, WALL_R);
  f.dispHp = Math.max(f.hp, f.dispHp - ((f.state === 'hitstun' || f.state === 'knock') ? 0 : 6));
  // guard meter refills slowly once you stop guarding
  const guarding = f.state === 'guard' || f.state === 'blockstun' || f.state === 'gbreak' || (f.state === 'crouch' && f.backHeld) || (f.state === 'attack' && f.move && f.move.aegis) || f.aegisT > 0; // (no recovery while the Aegis is up)
  if (f.guardOutLong && f.guardOutT > 0 && !['gbreak', 'hitstun', 'knock', 'down', 'getup', 'stunned', 'slashed'].includes(f.state)) { f.guard = GUARD_REFILL; f.guardOutT = 0; f.guardOutLong = false; f.guardOutHits = 0; popText(f.x, GROUND - f.y - 175, L('GUARD BACK', 'ガード回復'), '143,208,255'); } // (the stun is over — also when a blow cut it short: the meter is back at 70% at once)
  if (f.guardOutT > 0) { f.guard = 0; f.guardIdle = 0; if (!(f.state === 'gbreak' && f.guardOutLong) && --f.guardOutT <= 0) { f.guard = GUARD_REFILL; f.guardOutT = 0; f.guardOutHits = 0; popText(f.x, GROUND - f.y - 175, L('GUARD BACK', 'ガード回復'), '143,208,255'); } } // (the empty meter: 5 s at zero, then 70%)
  if (f.cancelArmorT > 0) f.cancelArmorT--;
  if (f.nsPush) { const st = Math.sign(f.nsPush) * Math.min(Math.abs(f.nsPush), 4); f.x = clamp(f.x + st, WALL_L, WALL_R); f.nsPush -= st; if (Math.abs(f.nsPush) < 0.5 || ['hitstun', 'knock', 'down', 'getup', 'attack'].includes(f.state) && false) f.nsPush = 0; } // (Jesse's stun-less normal bullets: the push back, 4 px a frame)
  if (f.cancelGuardT > 0) f.cancelGuardT--; // (Tetsu's Shoulder Charge cancel: the guard that follows)
  if (guarding) f.guardIdle = 0;
  else if (++f.guardIdle > 45) f.guard = Math.min(100, f.guard + (f.guardSlowT > 0 ? 0.02 : 0.07) * (f.guard < 30 ? 0.05 + 0.95 * Math.max(0, f.guard) / 30 : 1)); // (slowly after the Aegis; below 30% of the meter it recovers very slowly, the lower the slower: x0.05 at empty, up to x1 at 30)
  if (f.guardSlowT > 0) f.guardSlowT--;
  if (f.meter >= 100 && globalT % 9 === 0) auraParticle(f);
}

function pushApart(a, b) {
  if (a.hidden || b.hidden) return;
  const ghost = f => f.state === 'attack' && f.move && f.move.noPush;
  if (ghost(a) || ghost(b)) return;
  const lying = s => s === 'down' || s === 'roll' || s === 'broll';
  if (lying(a.state) || lying(b.state)) return;
  if (a.state === 'knock' || b.state === 'knock') { // launched into the air: still a body — the other one can't jump or dash through it (only they are moved, so the juggle keeps its arc)
    if (a.state === 'knock' && b.state === 'knock') return;
    const k = a.state === 'knock' ? a : b, f = k === a ? b : a;
    if (Math.abs(f.y - k.y) > 80) return; // (well below or above them: walk under a high juggle, as before)
    const minK = 46 * (a.ch.scale + b.ch.scale) / 2, dxK = f.x - k.x; if (Math.abs(dxK) >= minK) return;
    const side = dxK === 0 ? -k.facing : Math.sign(dxK); // (which side of them he was on: he stays on it)
    f.x = clamp(k.x + side * minK, WALL_L, WALL_R);
    if (Math.abs(f.x - k.x) < minK - 0.5) k.x = clamp(f.x - side * minK, WALL_L, WALL_R); // (at the wall: they're moved instead)
    return;
  }
  if ((a.y > 8) !== (b.y > 8)) return; // 1.7.1: one is in the air and the other on the ground: the jumper goes right over them (no body in the way at any height); two in the air still meet
  if (Math.abs(a.y - b.y) > ((a.y > 30 || b.y > 30) ? 70 : 95)) return; // a jump high enough passes right over them
  const min = 46 * (a.ch.scale + b.ch.scale) / 2;
  const dx = b.x - a.x;
  if (Math.abs(dx) >= min) return;
  const dir = dx === 0 ? a.facing : Math.sign(dx);
  const over = (min - Math.abs(dx)) / 2;
  a.x -= dir * over; b.x += dir * over;
  a.x = clamp(a.x, WALL_L, WALL_R); b.x = clamp(b.x, WALL_L, WALL_R);
  if (Math.abs(b.x - a.x) < min - 0.5) {
    if (a.x <= WALL_L || a.x >= WALL_R) b.x = clamp(a.x + dir * min, WALL_L, WALL_R);
    else a.x = clamp(b.x - dir * min, WALL_L, WALL_R);
  }
}


// everyone steers in the air (jumping, or in a jump attack — not launched or knocked down): ← → ease the sideways speed toward their
// jump speed that way; holding the other way turns them back mid-jump
const AIR_STEER = { hold: 0.2, let: 0 }; // (let: 0 — with no direction held the jump keeps its momentum; only holding ← or → steers)
{ const base = update; update = function (f, o, inp) {
    if (f.y > 0 && inp && f.ch.airSteer && (f.state === 'jump' || (f.state === 'attack' && f.move && f.move.air && f.move.normal)) && !(f.grabLock > 0) && !floodOwner(f)) {
      const h = inp.h || 0; f.vx += (h * f.ch.jumpX - f.vx) * (h ? AIR_STEER.hold : AIR_STEER.let); }
    return base.apply(this, arguments);
  }; }
// every fighter's body box (pushbox): about 46 px wide (scaled with the fighter), 0–70 px up. Two bodies on the ground never come closer
// than that, and never end up on each other's other side — not from a dash, a lunge, a push or a big step in one frame (which used to slip
// one past the other and keep him there). Crossing over is only for a jump high enough to pass over their head, a move made to go through
// (noPush: Shadow Pass, the vanishes and dives…), someone hidden, launched or lying on the floor.
const PUSH_W = 46, PUSH_H = 135;
const pushMin = (a, b) => PUSH_W * (a.ch.scale + b.ch.scale) / 2;
{ const base = pushApart; pushApart = function (a, b) {
  base.apply(this, arguments);
  const mixed = (a.y > 8) !== (b.y > 8), free = f => f.hidden || (f.state === 'attack' && f.move && f.move.noPush) || ['knock', 'down', 'roll', 'broll', 'getup', 'ko'].includes(f.state); // (mixed: a jumper over a standing body may cross; two jumpers may not)
  const moved = game.sideF === game.frame - 1 ? Math.abs(a.x - game.sideAx) + Math.abs(b.x - game.sideBx) : 1e9; // (set somewhere else by the game — a reset, a new round, a sample's setup: not a slip)
  const side = Math.sign(b.x - a.x), prev = moved < 100 ? game.side : 0; // (only from the frame just before)
  if (prev && side !== prev && !free(a) && !free(b) && !mixed) { // they slipped past each other on the ground: put them back on their own sides, a body apart
    const min = pushMin(a, b), mid = clamp((a.x + b.x) / 2, WALL_L + min / 2, WALL_R - min / 2);
    a.x = mid - prev * min / 2; b.x = mid + prev * min / 2;
  }
  game.side = Math.sign(b.x - a.x) || prev || game.side; game.sideF = game.frame; game.sideAx = a.x; game.sideBx = b.x;
}; }
// …and once more at the end of the frame: hits, pulls, shots and move endings come after the push-apart, and can't leave two bodies inside
// each other or on swapped sides either (Kuro's Counter Vanish, a teleport behind them, is one of the moves made to cross)
function bodyKeep(a, b) {
  const free = f => f.hidden || (f.state === 'attack' && f.move && (f.move.noPush || f.move.id === 'counterVanish')) || ['knock', 'down', 'roll', 'broll', 'getup', 'ko', 'caught'].includes(f.state) || f.grabLock > 0;
  if (free(a) || free(b) || (a.y > 8) !== (b.y > 8) || Math.abs(a.y - b.y) > 60 || !game.side || Math.abs(a.x - game.sideAx) + Math.abs(b.x - game.sideBx) > 100) return;
  const min = pushMin(a, b), dx = b.x - a.x;
  if (Math.sign(dx) === game.side && Math.abs(dx) >= min - 0.5) return;
  const mid = clamp((a.x + b.x) / 2, WALL_L + min / 2, WALL_R - min / 2);
  a.x = mid - game.side * min / 2; b.x = mid + game.side * min / 2; game.sideAx = a.x; game.sideBx = b.x;
}
