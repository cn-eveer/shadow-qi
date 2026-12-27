'use strict';
/* ================= The CPU's combos (1.8.2, owner: "sometimes they never succeed in doing all the combo", "the words come out in English") =================
   The CPU used to draw from EVERY sample ever written, also the ones that no longer connect since the frame rules changed: about one route in five was finished.
   Now it plays only the routes in CPU_OK: each was played by the CPU itself in the real loop against several bodies, with an opponent who guards the moment they can.
   [nearest, farthest] start gap, the same against Kappa (he ducks high blows), and the gauge it spends. 0, -1 = never.
   The table is the output of tools/qa/cpu-routes.js: run it again after changing moves or samples. CC_ON = false brings the old choice back. Loaded after every fighter's file. */
var CC_ON = window.CC_ON !== false;
const CPU_OK = {
  ninja: { "Dragon bounce → Rat Dash Kick → flurry": [70,250,70,300,0],
    "Rabbit Moon Leap: anti-air bounce": [200,300,70,300,0],
    "Uppercut launcher → Kunai Rain → Clone → Claw": [70,150,70,150,0],
    "DP into Lv3": [70,250,70,350,300],
    "Cross-up punish": [300,300,300,300,200],
    "Air chain → Bird Wheel → Triangle Kick → Back Kick": [70,150,70,150,0],
    "Heavy air normal ends the chain (lands first)": [70,150,70,150,0],
    "Low launcher → Clone Assault → Claw Descent": [70,150,70,150,0],
    "Tackle launch → flurry": [70,300,70,350,0],
    "Strongest: two lifts, two bounces, finisher": [200,300,70,300,0],
    "Dragon Drop Kick into Dog Cross Fang": [70,250,70,300,0] },
  brawler: { "Axe Combo punish": [200,200,200,200,200],
    "Rising Fist juggle": [70,150,70,150,0],
    "Rising Fist air chain": [70,150,70,150,0],
    "Meteor Fist into Lv3": [70,200,70,250,300],
    "Wall carry (near the wall)": [70,150,70,150,300],
    "Low launcher → Rising Fist": [70,150,70,150,0],
    "Axe Kick into Qi Wave": [70,110,70,110,0],
    "Qi Wave stun → heavy confirm": [70,110,70,110,0],
    "Tackle into air juggle": [70,350,70,350,0],
    "Longest: two lifts and two bounces": [70,150,70,150,0],
    "Strongest: two lifts, two bounces, finisher": [70,110,70,110,0],
    "Guard Dash into Air Palm": [70,350,70,350,0],
    "Qi Drive Palm into Qi Sweep": [70,200,70,200,0],
    "Shoulder Charge into Qi Scoop": [70,200,70,200,0],
    "Cyclone Lariat into Qi Sweep": [70,110,70,200,0] },
  staff: { "Whirling Staff Rush air chain": [70,350,70,350,0],
    "Double Swing punish": [0,-1,250,250,200],
    "Rising Staff juggle": [70,200,70,200,0],
    "Rising Staff air chain": [70,200,70,200,0],
    "Low Staff Stabs launcher into Lv2": [70,150,70,200,200],
    "Long Thrust into Lv3": [70,250,70,300,300],
    "Low Staff Stabs launcher into Lv3": [70,350,70,350,300],
    "Low launcher → Rising Staff": [70,200,70,200,0],
    "Staff ram into air juggle": [70,350,70,350,0],
    "Staff ram into air strike": [70,350,70,350,0],
    "Staff ram launch → Cloud Launcher": [70,350,70,350,0],
    "Strongest: two lifts, two bounces, finisher": [70,200,70,200,0],
    "Guard Dash into Low Sweep": [70,350,70,350,0],
    "Back Vault Sweep into Low Staff Stabs": [70,110,70,150,0],
    "Windmill Swing into Sliding Sweep": [70,150,70,200,0] },
  psychic: { "Glyph Trip: one juggle": [70,350,70,350,0],
    "Glyph Trip: two juggles": [70,350,70,350,0],
    "Psychic Lift: one juggle": [70,300,70,300,0],
    "Psychic Lift: two juggles": [70,300,70,300,0],
    "Falling Star: one juggle": [70,350,70,350,0],
    "Falling Star: two juggles": [70,350,70,350,0],
    "Falling Star: Spirit Fist finish": [70,350,70,350,0],
    "Ground trap: one juggle": [70,300,70,300,0],
    "Air trap: two juggles": [70,300,70,300,0],
    "Max combo: lift, lift, bounce": [70,300,70,300,0],
    "Lyra string: launcher": [70,350,70,350,0],
    "Lyra mid-air: juggle": [70,350,70,350,0],
    "Staff Ram: launch": [70,350,70,350,0],
    "Gravity Field, then Psychic Lift": [70,350,70,350,100],
    "Spell Route: 10 inputs": [70,200,70,200,0],
    "Longest: two lifts and two bounces": [70,350,70,350,0],
    "Strongest: two lifts, two bounces, finisher": [70,250,70,250,0],
    "Guard Dash into Crystal Meteor": [70,350,70,350,0],
    "Sky Fist into Rune Burst": [70,200,70,200,0] },
  paladin: { "Heaven’s Rise launcher": [70,200,70,250,0],
    "Low Cleave launcher": [200,250,250,300,0],
    "Rising Blade juggle": [70,200,70,250,0],
    "Judgement Thrust": [70,350,70,350,0],
    "Crusader Leap": [70,350,70,350,0],
    "Heavy Thrust into Crusader Leap": [70,300,70,300,0],
    "Aegis": [70,350,70,350,200],
    "Shield Charge": [70,350,70,350,0],
    "Oath of Light": [70,300,70,300,300],
    "Cross of Judgement (Lv2)": [70,300,70,300,200],
    "Heavy Cleave into Sanctuary": [70,300,70,300,300],
    "Max combo: bounce, lift": [70,350,70,350,0],
    "Strongest: two lifts, two bounces, finisher": [70,350,70,350,0],
    "Shield Trip into Low Cut 2": [70,150,70,200,0],
    "Guard Dash into Crouch Sword Poke": [70,350,70,350,0],
    "Heavy Thrust into Judgement Thrust": [70,300,70,300,0] },
  kappa: { "Whirlpool string: five hits": [70,150,0,-1,0],
    "Rising Geyser launcher": [70,110,0,-1,0],
    "Low string: Belly Trip": [70,150,0,-1,0],
    "Surfacing Rake juggle": [70,110,0,-1,0],
    "Pounce bounces": [70,350,0,-1,0],
    "Geyser launcher": [70,350,0,-1,0],
    "Beak Snap into Pounce": [70,150,0,-1,0],
    "Rending Claws into Geyser": [70,150,0,-1,0],
    "Water Bubble stun": [250,350,0,-1,0],
    "Shell Charge": [70,300,0,-1,0],
    "High Tide": [70,350,0,-1,300],
    "Rapids Rake (Lv2)": [70,150,0,-1,200],
    "Belly Slide into Torrent Fury": [70,350,0,-1,300],
    "Claw Plunge from the air": [70,110,0,-1,0],
    "Shell Drop bounces": [70,110,0,-1,0],
    "Strongest: two lifts, two bounces, finisher": [70,350,0,-1,0],
    "Surfacing Rake into Belly Trip": [70,110,0,-1,0],
    "Guard Dash into Belly Trip": [70,300,0,-1,0],
    "Crawling Swipe into Belly Dive": [70,150,0,-1,0] },
  gunman: { "Sky Shot: one juggle": [70,200,70,250,0],
    "Dynamite: one juggle": [70,250,70,250,0],
    "Twin Shot into Bank Shot": [250,250,250,300,0],
    "Quick Draw into Bullet Hail": [70,300,70,350,200],
    "Pistol-Whip Charge launches": [70,350,70,350,0],
    "Lift, lift": [70,200,70,250,0],
    "Rain of Lead from the air": [70,200,70,200,0],
    "Ricochet Dive bounces them": [70,200,70,200,0],
    "Jesse mid-air: juggle": [70,200,70,250,0],
    "Lead Storm: 10 hits": [70,110,70,110,0],
    "Longest: two lifts and two bounces": [70,200,70,200,0],
    "Strongest: two lifts, two bounces, finisher": [70,200,70,200,0],
    "Guard Dash into Air Fan": [70,350,70,350,0],
    "Ground Shot into Shin Shot": [70,200,70,200,0] },
  salary: { "Promotion launcher": [70,150,70,150,0],
    "Overtime Uppercut juggle": [70,150,70,150,0],
    "Briefcase Smash": [70,300,70,350,0],
    "Wet Floor Slide": [70,250,70,300,0],
    "Dogeza Uppercut": [70,250,70,300,0],
    "Rush Hour Charge": [70,350,70,350,0],
    "Overtime": [70,150,70,150,300],
    "Paperwork Avalanche (Lv2)": [70,150,70,150,200],
    "Angel: Angel Glide": [70,200,70,200,0],
    "Longest: three lifts and three bounces": [70,250,70,300,0],
    "Launch: Overtime Uppercut, slide, angel (2 bounces)": [70,150,70,150,0],
    "Launch: Overtime Uppercut, slide, devil (2 bounces)": [70,150,70,150,0],
    "Launch: Briefcase Smash, slide, angel (2 bounces)": [110,300,110,350,0],
    "Launch: Briefcase Smash, slide, devil (2 bounces)": [110,300,110,350,0],
    "Launch: Overtime Uppercut, angel then devil (3 bounces)": [70,150,70,150,0],
    "Launch: Overtime Uppercut, devil then angel (3 bounces)": [70,150,70,150,0],
    "Launch: Briefcase Smash, angel then devil (3 bounces)": [110,300,110,350,0],
    "Launch: Overtime Uppercut, angel then devil, short (3 bounces)": [70,150,70,150,0],
    "Launch: Overtime Uppercut, devil then angel, short (3 bounces)": [70,150,70,150,0],
    "Overtime Uppercut into Briefcase Meteor": [70,150,70,150,0],
    "Guard Dash into Paperwork Storm": [70,350,70,350,0] },
  alchemist: { "Orrery Route: 10 inputs": [70,110,0,-1,0],
    "Spiral launch: three rising stones and the Comet": [70,110,70,150,0],
    "Clutch: seize, heave, stairs": [70,110,70,150,0],
    "Juggle ender: the Golem Meteor": [70,110,70,150,0],
    "Grip: stairs into the golem meteor": [70,110,70,150,0],
    "Tornado: stairs and the pillar": [70,110,70,150,0],
    "Armour, close: lift, lift, bounce": [70,70,70,70,0],
    "Armour: pillar spike": [70,70,70,70,0],
    "Armour: rubble wave": [70,70,70,70,0],
    "Armour: boulder toss": [70,150,70,150,0],
    "Ring Wheel juggle": [70,110,70,150,0],
    "Shard Fan juggle": [70,110,70,150,0],
    "Anvil Drop: the big bounce": [70,200,70,250,0],
    "Golem Walk: two bounces": [70,350,70,350,0],
    "Golem Tackle: two bounces": [70,350,70,350,0],
    "Golem Hammer: stomp and lift": [150,350,150,350,0],
    "Strongest: two lifts, two bounces, finisher": [70,150,70,200,0] },
  kagu: { "Fire Pillar, Spark Turn, Rising Wind, Spark Turn, Kesa Cut": [70,250,70,250,0],
    "Kesa, Fire Pillar, Spark Turn, Fire Pillar, Spark Turn, Bonfire Moon": [70,110,70,110,0],
    "Rising Wind, Spark Turn, Rising Wind, Spark Turn, Fire Pillar": [70,250,70,250,0],
    "Pillar, wind and grass": [70,250,70,250,0],
    "Pillar and shin reaps": [70,250,70,250,0],
    "Three rising winds": [70,250,70,250,0],
    "Two winds and a kesa": [70,250,70,250,0],
    "Guard Dash: drawn fire": [70,350,70,350,0],
    "Guard Dash: spark turn": [70,350,70,350,0],
    "Fire Pillar opener": [70,150,70,200,0],
    "Leaping spark, dripping fire": [70,110,70,150,0],
    "Leaping spark, fire pillar": [70,110,70,150,0],
    "Kesa, pillar, dripping fire": [70,110,70,110,0],
    "Shin reap, pillar, creeping fire": [70,200,70,200,0],
    "Pillar into Thousand Lanterns": [70,250,70,250,200],
    "Rising wind into Thousand Lanterns": [70,250,70,250,200],
    "Fire Pillar into Thousand Lanterns": [70,150,70,200,200],
    "Leaping spark into Thousand Lanterns": [70,110,70,150,200],
    "Kesa into Thousand Lanterns": [70,110,70,110,200],
    "Guard Dash into Thousand Lanterns": [70,350,70,350,200],
    "Guard Dash into Twelve Lanterns": [70,350,70,350,300],
    "Pillar into Twelve Lanterns": [70,250,70,250,300],
    "Fifth Form: Fire Pillar into Grass Reap": [70,150,70,200,0],
    "Ninth Form: Leaping Spark into Fourth Form: Creeping Fire": [70,110,70,150,0] },
  mirai: { "Roller Kick, Jet Charge, Rocket Stomp, Jet Rush, Loop Boost, Air Catch": [70,150,70,150,0],
    "Roller Kick, plunge and heels": [70,150,70,150,0],
    "Roller Kick, double charge": [70,150,70,150,0],
    "Roller Kick, heel, propeller": [70,150,70,150,0],
    "Jet Heel, dive, air catch": [70,150,70,150,0],
    "Jet Heel, propeller, late catch": [70,70,70,70,0],
    "Typhoon stun, charge, catch": [70,110,70,110,0],
    "Jet Charge, propeller, heel dive": [70,300,70,300,0],
    "Jet Charge, catch, air triple": [70,300,70,300,0],
    "Jet Charge, sky whirlwind": [70,300,70,300,0],
    "Jet Charge, balloon, roller": [70,300,70,300,0],
    "Twin balloons, charge, jet rush": [70,110,70,150,0],
    "Twin balloons, stomp, heel": [70,110,70,150,0],
    "Propeller, plunge, balloon": [70,70,70,70,0],
    "Twin balloons, jet knuckle": [70,110,70,150,0],
    "Guard Dash: jet air rave": [70,300,70,350,0],
    "Guard Dash: balloon and dive": [70,350,70,350,0],
    "Guard Dash: balloons and whirlwind": [70,300,70,350,0],
    "Guard Dash: balloon and loop": [70,300,70,350,0],
    "Roller Kick into Magical Beam": [70,150,70,150,200],
    "Jet Charge into Magical Beam": [70,300,70,300,200],
    "Jet Heel into Magical Beam": [70,150,70,150,200],
    "Twin balloons into Magical Beam": [70,110,70,150,200],
    "Guard Dash into Magical Beam": [70,300,70,350,200],
    "Typhoon stun into Full Course": [70,110,70,110,300],
    "Strongest: two lifts, two bounces, finisher": [70,110,70,150,0] },
  tamer: { "Hunt Chain 1: Don: Uppercut, Sora: Air Sweep, Sora: Spin, Don: Uppercut, Sora: Air Thrust, Sora: Spin, Don: Charge": [70,150,70,200,0],
    "Hunt Chain 2: Don: Uppercut, Sora: Plunge, Sora: Spin, Don: Uppercut, Sora: Air Butt, Sora: Spin, Don: Charge": [70,150,70,200,0],
    "Hunt Chain 5: Don: Uppercut, Sora: Air Thrust, Sora: Spin, Don: Uppercut, Sora: Plunge, Sora: Spin, Don: Uppercut": [70,150,70,200,0],
    "Pack Route: Pack Relay": [70,200,70,250,0],
    "Pack Route: Sky Hunt": [70,150,70,200,0],
    "Pack Route: Crossfire (overhead)": [70,150,70,150,0],
    "Pack Route: Crossfire (low)": [70,200,70,250,0],
    "Strongest: two lifts, two bounces, finisher": [70,150,70,150,0],
    "Guard Dash into Garu: Low Bite": [70,350,70,350,0],
    "Garu: Claw Swipe into Shin Jab": [0,-1,70,200,0] },
  miles: { "Sprint Barrage: 10 hits": [70,150,70,150,0],
    "Speed Chain 2: Rising Heel, Air Heel, Air Back Kick, Rising Heel, Air Snap Kick, Air Back Kick, Straight Line": [70,150,70,150,0],
    "Speed Chain 3: Cutting Line, Air Drop Heel, Air Line Kick, Rising Heel, Air Heel, Air Back Kick, Straight Line": [70,350,70,350,0],
    "Speed Chain 5: Rising Heel, Air Heel, Air Back Kick, Charge Dash, Air Snap Kick, Air Back Kick, Straight Line": [70,150,70,150,0],
    "Speed Chain 6: Cutting Line, Air Heel, Air Line Kick, Flicker Step, Rising Heel, Air Drop Heel, Air Back Kick, Straight Line": [70,350,70,350,0],
    "Speed Chain 7: Rising Heel, Air Drop Heel, Air Line Kick, Rising Heel, Air Flick, Air Back Kick, Low Pass": [70,150,70,150,0],
    "Speed Chain 9: Flash Roundhouse, Crossing Lines": [70,150,70,150,200],
    "Speed Chain 10: Rising Heel, Air Drop Heel, Crossing Lines (air)": [70,150,70,150,200],
    "Speed Chain 11: Rising Heel, Air Snap Kick, Hundred Lines (air)": [70,150,70,150,300],
    "Pinball": [70,350,70,350,0],
    "Sky Runner": [70,150,70,150,0],
    "Slingshot": [70,350,70,350,0],
    "Strongest: two lifts, two bounces, finisher": [70,350,70,350,0],
    "Guard Dash into Vertical Liner": [70,200,70,250,0] } };
const ccBare = n => (n || '').replace(/^\d+\.\s/, ''), ccPool = {};
if (CC_ON) for (const k of Object.keys(CPU_OK)) {
  const seen = new Set(); ccPool[k] = [];
  for (const d of [...(COMBO_SET[k] || []), ...(DEMOS[k] || [])]) {
    const n = ccBare(d.name), w = CPU_OK[k][n];
    if (!w || seen.has(d) || d.trick || d.vs === 'self') { if (d.cpu && !seen.has(d)) delete d.cpu; continue; }
    seen.add(d); if (!ccPool[k].some(e => ccBare(e.name) === n)) ccPool[k].push(d); if (!DEMOS[k].includes(d)) DEMOS[k].push(d);
    const fused = !!(d.cpu && d.cpu.fused), need0 = d.cpuNeed;
    d.cpu = { min: w[0], max: w[1], ...(fused ? { fused } : {}) }; d.ccGauge = w[4];
    d.cpuOK = (f, kind, dist) => { const o = other(f), g = dist == null ? Math.abs(o.x - f.x) : dist, q = o.key === 'kappa' ? 2 : 0; // (still possible: distance, gauge, form)
      if (kind !== 'juggle' && kind !== 'stun' && (g < w[q] - 12 || g > w[q + 1] + 12) || w[q + 1] < 0) return false;
      if (f.meter < Math.max(w[4], (typeof need0 === 'function' ? need0(f) : need0) || 0) || ((/ram|tackle/i.test(n) || d.steps[0].key === '↓ + Punch + Kick') && f.guard < 40)) return false;
      if (k === 'alchemist' && fused !== !!f.ch.fused) return false;
      if (k === 'salary') { const m = /^Angel/.test(n) ? 'angel' : /^Devil/.test(n) ? 'devil' : null; if ((f.taMode || null) !== m) return false; }
      return true; };
  }
}
// the command of the blow he has just used: a combo that starts with it goes on from there
const ccKeyOf = i => !i || !i.btn || i.sup || i.grab ? '' : (i.ff ? '→ → + ' : i.bb ? '← ← + ' : i.bf ? '← → + ' : i.down ? '↓ + ' : '') + { lp: 'U', hp: 'I', lk: 'J', hk: 'K' }[i.btn];
function ccName(d) { // the name on the screen: no number, and Japanese in a Japanese game (a list of moves is cut to its first part)
  const n = ccBare(d.name), j = d.ja || JA_DEMO[d.name] || {}, cut = (s, max, sep) => { s = ccBare(s); if (s.length <= max) return s; const i = s.search(sep); return i > 7 ? s.slice(0, i) : s.slice(0, max - 1) + '…'; };
  return { text: cut(n, 44, /:/), ja: cut((CC_JA[n] || j.n || d.steps.filter(s => s.key !== 'W').map(s => cmdShow(s.key)).join('、')).replace(/捨て身タックル/, 'ガードダッシュ'), 26, /[：（]/) }; }
const CC_JA = { 'Orrery Route: 10 inputs': '星環連撃：10入力', 'Armour, close: lift, lift, bounce': '鎧：打ち上げ2回とバウンド', 'Armour: pillar spike': '鎧：石柱落とし', 'Armour: rubble wave': '鎧：瓦礫の波', 'Armour: boulder toss': '鎧：大岩投げ',
  'Spiral launch: three rising stones and the Comet': '螺旋昇り：昇り石と彗星', 'Roller Kick, Jet Charge, Rocket Stomp, Jet Rush, Loop Boost, Air Catch': 'ローラーキックからジェット連携', 'Ground trap: one juggle': '設置の紋：1回打ち上げ', 'Air trap: two juggles': '設置の紋：2回打ち上げ' };
for (const k in COMBO_SET) for (const d of COMBO_SET[k]) { const n = CC_JA[ccBare(d.name)]; if (n && !(d.ja || JA_DEMO[d.name] || {}).n) JA_DEMO[d.name] = { ...(JA_DEMO[d.name] || {}), n: (d.name.match(/^\d+\.\s/) || [''])[0] + n }; } // (samples that had no Japanese name)
if (CC_ON) {
  const base = pickRoute; pickRoute = function (f, kind, dist) {
    const P = ccPool[f.key]; if (!P) return base.apply(this, arguments);
    const o = other(f), c = f.ctrl; if (!o || kind === 'counter' || kind === 'parry') return null; // (into a running blow no combo is sure: the CPU's other answers take over)
    if (kind === 'neutral') { if (o.y > 0 || ['knock', 'down', 'getup', 'guard', 'blockstun'].includes(o.state) || o.wakeT > 0) return null;
      if (o.state === 'attack' && o.move && dist < 280 && o.mf <= o.move.startup + (o.move.active || 0) && !o.hitConnected) return null;
      if (o.state === 'dash' && dist < 220) return null; }
    let at = 0; const key = kind === 'neutral' ? '' : (c && c.ccKey) || '';
    let L = P.filter(d => { if (!d.cpuOK(f, kind, dist)) return false; if (kind === 'neutral') return true;
      if (kind === 'stun') return d.steps.some(s => s.when === 'stun') || d.cpu.min <= 110; // (stunned: every combo that starts up close connects)
      return d.steps[0].key === key; });
    if (!L.length) return null;
    if (f.key === 'kagu' || f.key === 'mirai') { const Q = L.filter(d => d.ccGauge); if (Q.length && Math.random() < 0.8) L = Q; } // (with the gauge for it: the combo that ends in a super)
    const hist = c ? (c.routeHist = c.routeHist || []) : [], W = L.map(d => (1 + d.steps.length * 0.25 + (d.ccGauge ? 0.6 : 0) + (d.bounce >= 2 ? 1 : 0)) * Math.pow(0.3, hist.filter(x => x === d.name).length)); // (long ones a little more often, one just played much less)
    let x = Math.random() * W.reduce((a, b) => a + b, 0), d = L[L.length - 1]; for (let i = 0; i < L.length; i++) if ((x -= W[i]) <= 0) { d = L[i]; break; }
    hist.push(d.name); if (hist.length > 6) hist.shift();
    if (kind === 'confirm' || kind === 'juggle') at = 1; else if (kind === 'stun') at = Math.max(0, d.steps.findIndex(s => s.when === 'stun'));
    return { name: d.name, demo: d.name, steps: d.steps, i: at, i0: at, wait: null, last: 0, shown: true, kind, d }; };
  { const base = CPU.prototype.read; CPU.prototype.read = function (f, frame, o) {
      // an opening: their blow missed or was guarded and they are still recovering
      const P = ccPool[f.key], mv = o && o.state === 'attack' && o.move;
      if (P && !this.route && mv && mv.startup < 900 && o.y <= 0 && f.y <= 0 && f.atkCD <= 0 && (f.state === 'stand' || f.state === 'crouch' || f.state === 'guard') && this.ccPun !== o.serial && !game.demo && !(f.reloadT > 0)) {
        const left = mv.startup + (mv.active || 0) + (mv.recovery || 0) - o.mf; if (o.mf > mv.startup + (mv.active || 0) && left >= 15) { this.ccPun = o.serial;
          if (Math.random() < cpuP(0.45, 0.8)) { const r = pickRoute(f, 'neutral', Math.abs(o.x - f.x)); if (r && (left >= 24 || /^(↓ \+ )?[UIJK]$/.test(r.steps[0].key))) this.route = r; } } }
      const out = base.apply(this, arguments), r = this.route;
      // Kagura and Mirai: a full gauge is mostly kept for a combo that ends in a super, not thrown away from a distance (up to 15 seconds)
      if (f.key === 'kagu' || f.key === 'mirai') { if (f.meter < 200) this.ccKeep = 0; else if (!this.ccKeep) this.ccKeep = Math.random() < 0.8 ? 900 : -1; else if (this.ccKeep > 1) this.ccKeep--;
        if (this.ccKeep > 1 && !r && out && out.sup && !out.down && !['hitstun', 'knock', 'stunned'].includes(o.state)) { out.sup = false; out.btn = null; out.ff = out.bb = false; } }
      if (out && out.btn) this.ccKey = f.y > 0 ? '' : ccKeyOf(out);
      if (r && r.shown && !r.told) { // the name appears once the combo is really under way: two blows in
        if (r.hp == null) { r.hp = o.hp; r.h = 0; } if (o.hp < r.hp) r.h++; r.hp = o.hp;
        if (r.h >= 2) { r.told = true; const d = r.d || (DEMOS[f.key] || []).find(q => q.name === r.demo); if (d) game.routeName = { side: f.side, demo: r.demo, kind: r.kind, t: 150, ...ccName(d) }; } }
      return out; }; }
  { const base = CPU.prototype.think; CPU.prototype.think = function (f, frame, o) { if (this.route) this.route.shown = true; return base.apply(this, arguments); }; }
}
