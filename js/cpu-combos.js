'use strict';
/* ================= The CPU's combos (1.8.2, owner: "sometimes they never succeed in doing all the combo", "the words come out in English") =================
   The CPU used to draw from EVERY sample ever written, also the ones that no longer connect since the frame rules changed: about one route in five was finished.
   Now it plays only the routes in CPU_OK: each was played by the CPU itself in the real loop against several bodies, with an opponent who guards the moment they can.
   [nearest, farthest] start gap, the same against Kappa (he ducks high blows), and the gauge it spends. 0, -1 = never.
   The table is the output of tools/qa/cpu-routes.js: run it again after changing moves or samples. CC_ON = false brings the old choice back. Loaded after every fighter's file. */
var CC_ON = window.CC_ON !== false;
const CPU_OK = {
  ninja: { "Dragon bounce → Rat Dash Kick → flurry": [70,250,70,300,0,179],
    "Rabbit Moon Leap: anti-air bounce": [70,150,70,350,0,148],
    "Uppercut launcher → Kunai Rain → Clone → Claw": [70,150,70,150,0,206],
    "DP into Lv3": [70,250,70,350,300,165],
    "Cross-up punish": [300,300,300,300,200,128],
    "Air chain → Bird Wheel → Triangle Kick → Back Kick": [70,150,70,150,0,220],
    "Heavy air normal ends the chain (lands first)": [70,150,70,150,0,208],
    "Low launcher → Clone Assault → Claw Descent": [70,150,70,150,0,179],
    "Tackle launch → flurry": [70,300,70,350,0,155],
    "Strongest: two lifts, two bounces, finisher": [70,150,70,350,0,289],
    "Black Horse Gate into Horse Back Kick": [70,300,70,300,100,219],
    "Dragon Drop Kick into Dog Cross Fang": [70,250,70,300,0,266] },
  brawler: { "Axe Combo punish": [200,200,200,200,200,162],
    "Rising Fist juggle": [70,150,70,150,0,184],
    "Rising Fist air chain": [70,150,70,150,0,206],
    "Meteor Fist into Lv3": [70,200,70,250,300,172],
    "Wall carry (near the wall)": [70,150,70,150,300,144],
    "Low launcher → Rising Fist": [70,150,70,150,0,177],
    "Qi Wave stun → heavy confirm": [70,110,70,110,0,127],
    "Tackle into air juggle": [70,350,70,350,0,162],
    "Longest: two lifts and two bounces": [70,150,70,150,0,239],
    "Strongest: two lifts, two bounces, finisher": [70,110,70,110,0,289],
    "Guard Dash into Air Palm": [70,350,70,350,0,218],
    "Rising Fist into Rising Fist": [70,150,70,150,0,239],
    "Shoulder Charge into Qi Scoop": [70,200,70,200,0,263],
    "Cyclone Lariat into Qi Sweep": [70,110,70,200,0,218] },
  staff: { "Whirling Staff Rush air chain": [70,350,70,350,0,202],
    "Double Swing punish": [0,-1,250,250,200,144],
    "Low Staff Stabs launcher into Lv2": [70,150,70,200,200,207],
    "Long Thrust into Lv3": [70,250,70,300,300,180],
    "Low Staff Stabs launcher into Lv3": [70,350,70,350,300,162],
    "Staff ram into air juggle": [70,350,70,350,0,198],
    "Staff ram into air strike": [70,350,70,350,0,154],
    "Staff ram launch → Cloud Launcher": [70,350,70,350,0,180],
    "Strongest: two lifts, two bounces, finisher": [70,350,70,350,0,289],
    "Guard Dash into Low Sweep": [70,350,70,350,0,289],
    "Cloud Double Strike into Low Staff Stabs": [70,300,70,350,0,219],
    "Windmill Swing into Sliding Sweep": [70,150,70,200,0,240] },
  psychic: { "Psychic Lift: one juggle": [70,300,70,300,0,112],
    "Psychic Lift: two juggles": [70,300,70,300,0,121],
    "Falling Star: one juggle": [70,350,70,350,0,156],
    "Falling Star: two juggles": [70,350,70,350,0,208],
    "Falling Star: Spirit Fist finish": [70,350,70,350,0,173],
    "Ground trap: one juggle": [70,300,70,300,0,186],
    "Air trap: two juggles": [70,300,70,300,0,168],
    "Max combo: lift, lift, bounce": [70,300,70,300,0,182],
    "Staff Ram: launch": [70,350,70,350,0,159],
    "Gravity Field, then Psychic Lift": [70,300,70,300,100,137],
    "Spell Route: 10 inputs": [70,200,70,200,0,266],
    "Strongest: two lifts, two bounces, finisher": [110,150,110,150,0,289],
    "Guard Dash into Crystal Meteor": [70,350,70,350,0,289],
    "Rune Seal into Shard Flurry": [110,150,110,150,0,289],
    "Psychic Lift into Shard Flurry": [70,300,70,300,0,241] },
  paladin: { "Heaven’s Rise launcher": [70,200,70,250,0,165],
    "Low Cleave launcher": [200,250,250,300,0,165],
    "Rising Blade juggle": [70,200,70,250,0,167],
    "Judgement Thrust": [70,350,70,350,0,211],
    "Crusader Leap": [70,350,70,350,0,186],
    "Heavy Thrust into Crusader Leap": [70,300,70,300,0,154],
    "Aegis": [70,350,70,350,200,83],
    "Shield Charge": [70,350,70,350,0,164],
    "Oath of Light": [70,300,70,300,300,137],
    "Cross of Judgement (Lv2)": [70,300,70,300,200,122],
    "Heavy Cleave into Sanctuary": [70,300,70,300,300,167],
    "Max combo: bounce, lift": [70,350,70,350,0,181],
    "Strongest: two lifts, two bounces, finisher": [70,350,70,350,0,289],
    "Rising Blade into Shield Trip": [70,200,70,250,0,257],
    "Shield Trip into Low Cut 2": [70,150,70,200,0,206],
    "Guard Dash into Crouch Sword Poke": [70,350,70,350,0,232],
    "Heavy Thrust into Judgement Thrust": [70,300,70,300,0,257] },
  kappa: { "Whirlpool string: five hits": [70,150,0,-1,0,126],
    "Low string: Belly Trip": [70,150,0,-1,0,113],
    "Pounce bounces": [70,350,0,-1,0,174],
    "Beak Snap into Pounce": [70,150,0,-1,0,167],
    "Rending Claws into Geyser": [70,150,0,-1,0,163],
    "Water Bubble stun": [250,350,0,-1,0,174],
    "Shell Charge": [70,300,0,-1,0,141],
    "High Tide": [70,350,0,-1,300,140],
    "Rapids Rake (Lv2)": [70,150,0,-1,200,122],
    "Belly Slide into Torrent Fury": [70,350,0,-1,300,151],
    "Strongest: two lifts, two bounces, finisher": [70,350,0,-1,0,289],
    "Pounce into Belly Trip": [70,350,0,-1,0,241],
    "Guard Dash into Belly Trip": [70,300,0,-1,0,260],
    "Crawling Swipe into Belly Dive": [70,150,0,-1,0,277] },
  gunman: { "Dynamite: one juggle": [70,250,70,250,0,186],
    "Twin Shot into Bank Shot": [250,250,250,300,0,166],
    "Quick Draw into Bullet Hail": [70,300,70,350,200,129],
    "Pistol-Whip Charge launches": [70,350,70,350,0,164],
    "Lead Storm: 10 hits": [70,110,70,110,0,240],
    "Strongest: two lifts, two bounces, finisher": [70,200,70,200,0,289],
    "Lasso Reel into Fan the Hammer": [70,300,70,350,100,224],
    "Guard Dash into Air Fan": [70,350,70,350,0,246],
    "Lasso Reel into Ricochet Dive": [70,300,70,350,100,188] },
  salary: { "Briefcase Smash": [70,300,70,350,0,206],
    "Dogeza Uppercut": [70,250,70,300,0,182],
    "Rush Hour Charge": [70,350,70,350,0,145],
    "Paperwork Avalanche (Lv2)": [70,150,70,150,200,127],
    "Longest: three lifts and three bounces": [70,250,70,300,0,289],
    "Launch: Briefcase Smash, slide, angel (2 bounces)": [110,300,110,350,0,252],
    "Launch: Briefcase Smash, slide, devil (2 bounces)": [70,300,70,350,0,271],
    "Launch: Briefcase Smash, angel then devil (3 bounces)": [70,300,70,350,0,288],
    "Approval Stamp into Hell Uppercut": [70,250,70,300,100,264],
    "Briefcase Smash into Elevator Uppercut": [110,300,70,300,0,289],
    "Briefcase Smash into Rising Halo": [70,300,70,350,0,289],
    "Guard Dash into Paperwork Storm": [70,350,70,350,0,221],
    "Angel: ascension, halo, devil": [70,200,70,250,0,277],
    "Angel: bow uppercut, devil": [70,250,70,300,0,289],
    "Devil: bow, pitchfork, claws": [70,250,70,300,0,275],
    "Devil: hook into geyser": [110,150,70,150,0,109] },
  alchemist: { "Orrery Route: 10 inputs": [70,110,0,-1,0,230],
    "Spiral launch: three rising stones and the Comet": [110,110,70,110,0,152],
    "Clutch: seize, heave, stairs": [0,-1,70,110,0,148],
    "Juggle ender: the Golem Meteor": [0,-1,150,150,0,197],
    "Grip: stairs into the golem meteor": [0,-1,70,110,0,159],
    "Tornado: stairs and the pillar": [110,110,110,150,0,148],
    "Armour, close: lift, lift, bounce": [70,70,70,70,0,289],
    "Armour: pillar spike": [70,70,70,70,0,289],
    "Armour: rubble wave": [70,70,70,70,0,283],
    "Armour: boulder toss": [70,150,70,150,0,289],
    "Shard Fan juggle": [0,-1,150,150,0,184],
    "Anvil Drop: the big bounce": [150,150,70,200,0,164],
    "Golem Walk: two bounces": [350,350,200,200,0,272],
    "Golem Tackle: two bounces": [200,250,70,250,0,235],
    "Golem Hammer: stomp and lift": [250,350,150,350,0,195],
    "Jab, golem charge, two bounces": [70,150,70,150,0,223],
    "Thrust, golem charge, stomp": [70,150,70,150,0,207],
    "Strongest: two lifts, two bounces, finisher": [70,70,0,-1,0,289] },
  kagu: { "Fire Pillar, Spark Turn, Rising Wind, Spark Turn, Kesa Cut": [70,250,70,250,0,289],
    "Kesa, Fire Pillar, Spark Turn, Fire Pillar, Spark Turn, Bonfire Moon": [70,250,70,250,0,289],
    "Pillar, wind and grass": [70,250,70,250,0,289],
    "Pillar and shin reaps": [70,250,70,250,0,289],
    "Guard Dash: drawn fire": [70,350,70,350,0,284],
    "Guard Dash: spark turn": [70,350,70,350,0,289],
    "Fire Pillar opener": [70,150,70,200,0,289],
    "Leaping spark, dripping fire": [70,110,70,150,0,257],
    "Leaping spark, fire pillar": [70,110,70,150,0,273],
    "Kesa, pillar, dripping fire": [70,250,70,250,0,277],
    "Shin reap, pillar, creeping fire": [70,250,70,250,0,258],
    "Pillar into Thousand Lanterns": [70,250,70,250,200,372],
    "Fire Pillar into Thousand Lanterns": [70,150,70,200,200,407],
    "Leaping spark into Thousand Lanterns": [70,110,70,150,200,345],
    "Kesa into Thousand Lanterns": [70,250,70,250,200,365],
    "Guard Dash into Thousand Lanterns": [70,350,70,350,200,323],
    "Guard Dash into Twelve Lanterns": [70,350,70,350,300,290],
    "Pillar into Twelve Lanterns": [70,250,70,250,300,330],
    "Fifth Form: Fire Pillar into Second Form: Drawn Fire": [70,150,70,200,0,289],
    "Fifth Form: Fire Pillar into Grass Reap": [70,150,70,200,0,289],
    "Ninth Form: Leaping Spark into Fourth Form: Creeping Fire": [70,110,70,150,0,257] },
  mirai: { "Roller Kick, plunge and heels": [70,150,70,150,0,194],
    "Roller Kick, double charge": [70,150,70,150,0,267],
    "Roller Kick, heel, propeller": [70,150,70,150,0,170],
    "Jet Heel, dive, air catch": [70,150,70,150,0,214],
    "Jet Heel, propeller, late catch": [70,70,70,70,0,217],
    "Typhoon stun, charge, catch": [70,110,70,110,0,240],
    "Jet Charge, propeller, heel dive": [70,300,70,300,0,241],
    "Jet Charge, catch, air triple": [70,300,70,300,0,280],
    "Jet Charge, sky whirlwind": [70,300,70,300,0,165],
    "Jet Charge, balloon, roller": [70,300,70,300,0,285],
    "Twin balloons, charge, jet rush": [70,110,70,150,0,247],
    "Twin balloons, stomp, heel": [70,110,70,150,0,214],
    "Twin balloons, jet knuckle": [70,110,70,150,0,231],
    "Guard Dash: jet air rave": [70,300,70,350,0,212],
    "Guard Dash: balloon and dive": [70,350,70,350,0,213],
    "Guard Dash: balloons and whirlwind": [70,300,70,350,0,274],
    "Guard Dash: balloon and loop": [70,300,70,350,0,270],
    "Roller Kick into Magical Beam": [70,150,70,150,200,196],
    "Jet Charge into Magical Beam": [70,300,70,300,200,190],
    "Jet Heel into Magical Beam": [70,150,70,150,200,161],
    "Twin balloons into Magical Beam": [70,110,70,150,200,202],
    "Guard Dash into Magical Beam": [70,300,70,350,200,206],
    "Typhoon stun into Full Course": [70,110,70,110,300,302],
    "Strongest: two lifts, two bounces, finisher": [70,110,70,150,0,283],
    "Rocket Mallet into Air Catch": [70,300,70,350,100,225] },
  tamer: { "Hunt Chain 1: Don: Uppercut, Sora: Air Sweep, Sora: Spin, Don: Uppercut, Sora: Air Thrust, Sora: Spin, Don: Charge": [70,150,70,200,0,287],
    "Hunt Chain 2: Don: Uppercut, Sora: Plunge, Sora: Spin, Don: Uppercut, Sora: Air Butt, Sora: Spin, Don: Charge": [70,150,70,200,0,285],
    "Hunt Chain 5: Don: Uppercut, Sora: Air Thrust, Sora: Spin, Don: Uppercut, Sora: Plunge, Sora: Spin, Don: Uppercut": [70,150,70,200,0,241],
    "Hunt Chain 8: Double Gore": [0,-1,70,70,0,74],
    "Pack Route: Pack Relay": [70,200,70,250,0,240],
    "Pack Route: Sky Hunt": [70,150,70,200,0,220],
    "Pack Route: Crossfire (overhead)": [70,150,70,150,0,240],
    "Strongest: two lifts, two bounces, finisher": [70,150,70,150,0,289],
    "Bent Spear Vault into Don: Stampede Carry": [70,350,70,350,100,238],
    "Don: Tusk Uppercut into Don: Tusk Uppercut": [70,150,70,200,0,241],
    "Guard Dash into Garu: Low Bite": [70,350,70,350,0,251],
    "Garu: Claw Swipe into Shin Jab": [0,-1,70,200,0,214] },
  miles: { "Sprint Barrage: 10 hits": [70,150,70,150,0,219],
    "Speed Chain 2: Rising Heel, Air Heel, Air Back Kick, Rising Heel, Air Snap Kick, Air Back Kick, Straight Line": [70,150,70,150,0,243],
    "Speed Chain 3: Cutting Line, Air Drop Heel, Air Line Kick, Rising Heel, Air Heel, Air Back Kick, Straight Line": [70,350,70,350,0,289],
    "Speed Chain 5: Rising Heel, Air Heel, Air Back Kick, Charge Dash, Air Snap Kick, Air Back Kick, Straight Line": [70,150,70,150,0,248],
    "Speed Chain 6: Cutting Line, Air Heel, Air Line Kick, Flicker Step, Rising Heel, Air Drop Heel, Air Back Kick, Straight Line": [70,350,70,350,0,289],
    "Speed Chain 7: Rising Heel, Air Drop Heel, Air Line Kick, Rising Heel, Air Flick, Air Back Kick, Low Pass": [70,150,70,150,0,269],
    "Speed Chain 9: Flash Roundhouse, Crossing Lines": [70,150,70,150,200,135],
    "Speed Chain 10: Rising Heel, Air Drop Heel, Crossing Lines (air)": [70,150,70,150,200,204],
    "Speed Chain 11: Rising Heel, Air Snap Kick, Hundred Lines (air)": [70,150,70,150,300,148],
    "Pinball": [70,70,70,150,0,204],
    "Sky Runner": [70,150,70,150,0,198],
    "Slingshot": [70,350,70,350,0,231],
    "Strongest: two lifts, two bounces, finisher": [70,350,70,350,0,289],
    "Twister Lap into Vertical Liner": [70,300,70,350,100,261],
    "Guard Dash into Vertical Liner": [70,200,70,300,0,289] },
  kanade: { "Set List: 10 inputs": [70,150,70,200,0,188],
    "Lullaby, then wake up": [70,110,70,110,0,213],
    "Strongest: two lifts, two bounces, finisher": [70,150,70,150,0,289],
    "Pick Slash into Sub Drop": [70,150,70,200,0,207],
    "Slap into Walking Bass": [70,110,70,150,0,242],
    "Guard Dash into Guitar Smash": [70,350,70,350,0,222],
    "Grand Lid into Knee Slide": [70,150,70,150,0,198],
    "Bass Line into Stage Drop": [70,150,70,250,0,187] },
  kourai: { "Thunder Procession: 10 hits": [70,150,70,200,0,250],
    "Strongest: two lifts, two bounces, finisher": [110,150,70,150,0,289],
    "Thunder Dragon Ascension into Thunderbolt Dive": [70,350,70,350,100,245],
    "Straight Fist into Floor Leg Sweep": [70,150,70,200,0,202],
    "Shin Cutter into Floor Tail": [70,110,70,150,0,224],
    "Guard Dash into Dragon Dive": [70,300,70,300,0,224] } };
const CC_STR = () => game.watch ? 1.6 : ({ easy: 0, medium: 0.7, hard: 1.5, hell: 2.2 }[game.diff] ?? 1); // (how much a combo's damage counts when the CPU picks one)
const ccBare = n => (n || '').replace(/^\d+\.\s/, ''), ccPool = {};
if (CC_ON) for (const k of Object.keys(CPU_OK)) {
  const seen = new Set(); ccPool[k] = [];
  for (const d of [...(COMBO_SET[k] || []), ...(DEMOS[k] || [])]) {
    const n = ccBare(d.name), w = CPU_OK[k][n];
    if (!w || seen.has(d) || d.trick || d.vs === 'self') { if (d.cpu && !seen.has(d)) delete d.cpu; continue; }
    seen.add(d); if (!ccPool[k].some(e => ccBare(e.name) === n)) ccPool[k].push(d); if (!DEMOS[k].includes(d)) DEMOS[k].push(d);
    const fused = !!(d.cpu && d.cpu.fused), need0 = d.cpuNeed;
    d.cpu = { min: w[0], max: w[1], ...(fused ? { fused } : {}) }; d.ccGauge = w[4]; d.ccDmg = w[5] || 150;
    d.cpuOK = (f, kind, dist) => { const o = other(f), g = dist == null ? Math.abs(o.x - f.x) : dist, q = o.key === 'kappa' ? 2 : 0; // (still possible: distance, gauge, form)
      if (kind !== 'juggle' && kind !== 'stun' && (g < w[q] - 12 || g > w[q + 1] + 12) || w[q + 1] < 0) return false;
      if (f.meter < Math.max(w[4], (typeof need0 === 'function' ? need0(f) : need0) || 0) || ((/ram|tackle/i.test(n) || d.steps[0].key === '↓ + Punch + Kick') && f.guard < 40)) return false;
      if (w[4] >= 200 && w[4] < 300 && f.ctrl && f.ctrl.cfGoal === 3 && o.hp > 300) return false; // (the gauge is being saved for the Lv3)
      if (k === 'alchemist' && fused !== !!f.ch.fused) return false;
      if (k === 'salary') { const m = /^Angel/.test(n) ? 'angel' : /^Devil/.test(n) ? 'devil' : null; if ((f.taMode || null) !== m) return false; }
      return true; };
  }
}
// the command of the blow he has just used: a combo that starts with it goes on from there
const ccKeyOf = i => i && i.sup && i.down ? '↓ + Punch + Kick' : i && i.sup && !i.ff && !i.bb ? 'Punch + Kick' : !i || !i.btn || i.sup || i.grab ? '' : (i.ff ? '→ → + ' : i.bb ? '← ← + ' : i.bf ? '← → + ' : i.down ? '↓ + ' : '') + { lp: 'U', hp: 'I', lk: 'J', hk: 'K' }[i.btn];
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
    if (kind === 'juggle') { // (1.8.4) they are up: join any combo at the point where the blow that launched them stands in it, or at a blow that waits for them to come down
      const live = f.state === 'attack', C = [], J = typeof CPU_JUG !== 'undefined' && (o.ups || 0) + (o.bounces || 0) <= 1 && (CPU_JUG[f.key === 'salary' && f.taMode ? 'salary:' + f.taMode : f.key] || {})[key.replace('→ → + ', 'ff').replace('← ← + ', 'bb').replace('← → + ', 'bf').replace('↓ + ', 'd').replace('Punch + Kick', 'O')];
      if (J) for (const [n, j, dm] of J) { const d = P.find(q => ccBare(q.name) === n), s = d && d.steps[j]; if (s && (live || s.when !== 'cancel')) C.push([d, j, Math.pow(dm / 150, CC_STR()) * Math.pow(0.4, (c && c.routeHist || []).filter(x => x === n + j).length)]); } // (what is known to connect after this very blow)
      if (!C.length) for (const d of P) { if (!d.cpuOK(f, kind, dist)) continue; const S1 = d.steps;
        for (let j = 1; j < S1.length; j++) { const s = S1[j], p = S1[j - 1], same = p.key === key && !!key, jump = s.key === 'W' && S1[j + 1] && S1[j + 1].when === 'airHit';
          if (!(same && (s.when === 'air' || s.when === 'linkBuf' || jump || (live && s.when === 'cancel')))) continue;
          C.push([d, j, (same ? 4 : 1) * Math.pow((d.ccDmg || 150) * (S1.length - j) / S1.length / 80, CC_STR())]); } }
      if (!C.length) return null; if (!J && o.jug > 3) return null; let x = Math.random() * C.reduce((a, b) => a + b[2], 0), q = C[C.length - 1]; for (const e of C) if ((x -= e[2]) <= 0) { q = e; break; }
      if (c) { c.routeHist = c.routeHist || []; c.routeHist.push(ccBare(q[0].name) + q[1]); if (c.routeHist.length > 6) c.routeHist.shift(); }
      return { name: q[0].name, demo: q[0].name, steps: q[0].steps, i: q[1], i0: q[1], wait: null, last: 0, shown: true, kind, d: q[0] }; }
    let L = P.filter(d => { if (!d.cpuOK(f, kind, dist)) return false; if (kind === 'neutral') return true;
      if (kind === 'stun') return d.steps.some(s => s.when === 'stun') || d.cpu.min <= 110; // (stunned: every combo that starts up close connects)
      return d.steps[0].key === key && d.steps[1] && ['cancel', 'linkBuf'].includes(d.steps[1].when); }); // (a jab goes on only into what really follows it)
    if (c && c.ccLeft && typeof CPU_MV !== 'undefined') { const R = CPU_MV[f.key === 'salary' && f.taMode ? 'salary:' + f.taMode : f.key] || {}; L = L.filter(d => { const s = d.steps[0], i = s.inp || {}, r = R[(i.ff ? 'ff' : i.bb ? 'bb' : i.down ? 'd' : '') + { lp: 'U', hp: 'I', lk: 'J', hk: 'K' }[i.btn]]; return !r || i.sup || r[2] <= c.ccLeft; }); } // (an opening: only a combo whose first blow is in time)
    if (!L.length) return null;
    if (f.key === 'kagu' || f.key === 'mirai') { const Q = L.filter(d => d.ccGauge); if (Q.length && Math.random() < 0.8) L = Q; } // (with the gauge for it: the combo that ends in a super)
    const hist = c ? (c.routeHist = c.routeHist || []) : [], W = L.map(d => (1 + d.steps.length * 0.25 + (d.ccGauge ? 0.6 : 0) + (d.bounce >= 2 ? 1 : 0)) * Math.pow((d.ccDmg || 150) / 150, CC_STR()) * Math.pow(0.3, hist.filter(x => x === d.name).length)); // (long ones a little more often, one just played much less)
    let x = Math.random() * W.reduce((a, b) => a + b, 0), d = L[L.length - 1]; for (let i = 0; i < L.length; i++) if ((x -= W[i]) <= 0) { d = L[i]; break; }
    hist.push(d.name); if (hist.length > 6) hist.shift();
    if (kind === 'confirm') at = 1; else if (kind === 'stun') at = Math.max(0, d.steps.findIndex(s => s.when === 'stun'));
    return { name: d.name, demo: d.name, steps: d.steps, i: at, i0: at, wait: null, last: 0, shown: true, kind, d }; };
  { const base = CPU.prototype.read; CPU.prototype.read = function (f, frame, o) {
      // an opening: their blow missed or was guarded and they are still recovering
      const P = ccPool[f.key], mv = o && o.state === 'attack' && o.move;
      if (P && !this.route && mv && mv.startup < 900 && o.y <= 0 && f.y <= 0 && f.atkCD <= 0 && (f.state === 'stand' || f.state === 'crouch' || f.state === 'guard') && this.ccPun !== o.serial && !game.demo && !(f.reloadT > 0)) {
        const left = mv.startup + (mv.active || 0) + (mv.recovery || 0) - o.mf; if (o.mf > mv.startup + (mv.active || 0) && left >= 15) { this.ccPun = o.serial;
          if (Math.random() < cpuP(0.45, 0.8)) { this.ccLeft = left; const r = pickRoute(f, 'neutral', Math.abs(o.x - f.x)); this.ccLeft = 0; if (r && (typeof CPU_MV !== 'undefined' || left >= 24 || /^(↓ \+ )?[UIJK]$/.test(r.steps[0].key))) this.route = r; } } }
      // a blow that launches outside a combo: go on at once, while it can still be cancelled
      if (P && !this.route && !game.demo && f.state === 'attack' && f.move && !f.move.super && f.hitConnected && f.lastResult === 'hit' && o.state === 'knock' && o.juggle && this.ccJ !== f.serial && !f.ch.fused) { this.ccJ = f.serial;
        if (Math.random() < cpuP(0.5, 0.92)) { const r = pickRoute(f, 'juggle', Math.abs(o.x - f.x)); if (r) { this.route = r; this.chainSeq = null; } } }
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
