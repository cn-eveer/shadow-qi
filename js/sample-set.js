'use strict';
/* ================= The sample combos, chosen again for everyone (1.8.4, owner: 'update the ... sample combo for everyone', 'no redundant combos please') =================
   Every sample starts differently or goes on differently: two samples of a fighter never share the same run of moves (tools/qa/sample-overlap.js lists what is shared).
   keep = samples that stay (part of the name, in this order), add = new routes, found by search in the real loop: every blow lands on an opponent who guards the moment they can, no super, at most 289.
   A route: the first press, then * = jump and press, ^ = the next air attack of the same jump, _ = on the falling target, ~ = as soon as free, nothing = cancel. t = the attacks' labels: the name is made of the first and the last.
   What is dropped here still belongs to the CPU (DEMOS). Loaded after every fighter's samples and before cpu-combos.js. */
var SS_ON = window.SS_ON !== false;
const SAMPLE_SET = {
  ninja: { keep: ["Uppercut launcher", "Air chain"],
    add: [["Punch + Kick, J*, → → + U, ← ← + U, → → + K", "Black Horse Gate, Rabbit Flying Kick, Rat Kunai Rain, Sheep Clone Assault, Horse Back Kick"], ["↓ + Punch + Kick, ↓ + I~, ← ← + K*, → → + K_, I*, K^, ← ← + J_", "Guard Dash, Ox Horn Uppercut, Bird Wheel Kick, Dragon Drop Kick, Bird Talon Slash, Horse Hoof Drop, Rat Feint Sweep"], ["→ → + K, ↓ + I_, I*, ← ← + K^, → → + I_", "Dragon Drop Kick, Ox Horn Uppercut, Bird Talon Slash, Bird Wheel Kick, Dog Cross Fang"]] },
  brawler: { keep: [],
    add: [["↓ + Punch + Kick, ↓ + I~, U_, J*, I^", "Guard Dash, Rising Fist, Qi Jab, Air Kick, Air Palm"], ["↓ + I, ← ← + K, ↓ + I_, U*, ← ← + K, ↓ + I_", "Rising Fist, Cyclone Lariat, Rising Fist, Air Jab, Cyclone Air Kick, Rising Fist"], ["→ → + K, ↓ + I_, K*, ← ← + K^, ← ← + I_, → → + J_", "Shoulder Charge, Rising Fist, Axe Drop, Cyclone Air Kick, Qi Wave, Qi Scoop"], ["← ← + K, ↓ + I_, I*, K^, ↓ + K_", "Cyclone Lariat, Rising Fist, Air Palm, Axe Drop, Qi Sweep"]] },
  staff: { keep: ["Cyclone Cartwheel air chain"],
    add: [["↓ + Punch + Kick, ↓ + I~, J*, I^, ↓ + J_", "Guard Dash, Rising Staff, Air Butt Strike, Air Long Thrust, Low Sweep"], ["← ← + K, ↓ + I~, I*, → → + U_", "Cloud Rising Upper, Rising Staff, Air Long Thrust, Cloud Rush"], ["K, → → + K, ↓ + I~, ← ← + K*, → → + J_", "Windmill Swing, Cyclone Cartwheel, Rising Staff, Cloud Hop Strike, Sliding Staff Sweep"]] },
  psychic: { keep: ["Falling Star: Spirit Fist finish", "Spell Route"],
    add: [["↓ + Punch + Kick, ← ← + K*, → → + I_, → → + U_, ← ← + U_, I_", "Guard Dash, Shard Smash, Falling Star, Shard Flurry, Sky Fist, Crystal Meteor"], ["← ← + J, ← ← + U_, ← ← + K*, → → + U_", "Rune Seal, Sky Fist, Shard Smash, Shard Flurry"], ["→ → + J, ← ← + K*, → → + U_", "Psychic Lift, Shard Smash, Shard Flurry"]] },
  paladin: { keep: [],
    add: [["↓ + I, ← ← + K*, ↓ + I_, J_, ↓ + K_", "Rising Blade, Shield Drop, Rising Blade, Low Cut, Shield Trip"], ["↓ + K, → → + I, ↓ + J_, J_", "Shield Trip, Judgement Thrust, Crouch Sword Poke, Low Cut, Low Cut 2"], ["↓ + Punch + Kick, ↓ + I_, J_, ← ← + K*, U_, ↓ + J_", "Guard Dash, Rising Blade, Low Cut, Shield Drop, Shield Lift, Crouch Sword Poke"], ["K, → → + K, ← ← + K*, ↓ + I_, I_, → → + I_", "Heavy Thrust, Crusader Leap, Shield Drop, Rising Blade, Ascension, Judgement Thrust"]] },
  kappa: { keep: [],
    add: [["→ → + K, I_, ↓ + J_, J_, ↓ + K_", "Pounce, Geyser Hop, Belly Dive, Ankle Claw, Belly Trip"], ["↓ + Punch + Kick, ↓ + I_, ← ← + K*, J_, K_", "Guard Dash, Surfacing Rake, Shell Drop, Ankle Claw, Belly Trip"], ["↓ + K, → → + K, I_, ← ← + K_, ↓ + J_", "Shell Sweep, Pounce, Geyser Hop, Geyser, Belly Dive"]] },
  gunman: { keep: ["Dynamite: one juggle", "Lead Storm"],
    add: [["Punch + Kick, I*, ↓ + I_, ← ← + K*, → → + U_", "Lasso Reel, Air Fan, Sky Shot, Ricochet Dive, Fan the Hammer"], ["↓ + Punch + Kick, ↓ + I_, → → + K, I*", "Guard Dash, Sky Shot, Jump Shot, Air Fan"], ["Punch + Kick, → → + K_, ← ← + K, ↓ + K_, → → + U", "Lasso Reel, Jump Shot, Ricochet Dive, Ground Shot, Fan the Hammer", { 3: 80 }], ["Punch + Kick, U*, ← ← + K", "Lasso Reel, Air Shot, Ricochet Dive"]] },
  salary: { keep: ["Longest: three lifts"],
    add: [["Punch + Kick, → → + J_, ← ← + K, I_, → → + I, ↓ + I_", "Approval Stamp, Wet Floor Slide, Devil Possession, Elevator Uppercut, Savage Maul, Pitchfork Rise", { 1: 155 }], ["→ → + I, ↓ + I, → → + J, ← ← + K, → → + K_, I_", "Briefcase Smash, Overtime Uppercut, Wet Floor Slide, Devil Possession, Hellfire Geyser, Elevator Uppercut"], ["→ → + I, ← ← + K, I_, → → + I, ← ← + I, I_, → → + J, ↓ + I_", "Briefcase Smash, Devil Possession, Elevator Uppercut, Savage Maul, Angel Possession, Elevator Uppercut, Angel Glide, Rising Halo"], ["↓ + Punch + Kick, ↓ + I~, → → + J, K_", "Guard Dash, Overtime Uppercut, Wet Floor Slide, Paperwork Storm"]] },
  alchemist: { keep: ["Clutch: seize", "Ring Wheel", "Anvil Drop", "Sky Grip", "Golem Walk", "Jab, golem charge", "Orrery Route", "Armour, close"],
    add: [["↓ + I, U_, → → + I_, → → + I_, → → + I_", "Spiral Uppercut, Rising Stones, Golem Meteor, Rolling Meteor, Falling Mountain"]] },
  kagu: { keep: ["Guard Dash: drawn fire", "Kesa, Fire Pillar, Spark Turn, Fire Pillar"],
    add: [["→ → + K, ↓ + I_, U*, K^, ↓ + I_, → → + U", "Fifth Form: Fire Pillar, Rising Wind, Air Thrust, Air Sweep, Rising Wind, Second Form: Drawn Fire"], ["→ → + K, ↓ + I~, U*, ← ← + K_, ↓ + K_", "Fifth Form: Fire Pillar, Rising Wind, Air Thrust, Eleventh Form: Spark Turn, Grass Reap"], ["← ← + K, ↓ + I~, J*, I^, → → + J_", "Ninth Form: Leaping Spark, Rising Wind, Air Reap, Helm Splitter, Fourth Form: Creeping Fire"]] },
  mirai: { keep: ["Roller Kick, Jet Charge", "Typhoon stun", "Jet Charge, catch", "Guard Dash: jet air rave"],
    add: [["Punch + Kick, J*, ← ← + K, → → + I", "Rocket Mallet, Air Heel, Loop Boost, Air Catch"]] },
  tamer: { keep: ["Sky Hunt", "Stampede Wall Crush"],
    add: [["Punch + Kick, J*, → → + I, → → + U_", "Bent Spear Vault, Air Butt, Hawk Dive, Don: Stampede Carry"], ["↓ + I, U*, ← ← + K, ↓ + I_, I*, ← ← + K, ↓ + I_", "Don: Tusk Uppercut, Air Thrust, Spin Thrust, Don: Tusk Uppercut, Plunging Thrust, Spin Thrust, Don: Tusk Uppercut"], ["↓ + Punch + Kick, ↓ + I_, J*, U^, ↓ + K_", "Guard Dash, Don: Tusk Uppercut, Air Butt, Air Thrust, Garu: Low Bite"], ["K, ← ← + I, ↓ + I_, U*, I^, ↓ + J_", "Garu: Claw Swipe, Sora: Sky Talon, Don: Tusk Uppercut, Air Thrust, Plunging Thrust, Shin Jab"]] },
  kanade: { keep: ["Lullaby", "Set List"],
    add: [["U, → → + K, ↓ + I_, U*, → → + I, → → + I_, ↓ + K_", "Pick Slash, Drum Roll Rush, Cymbal Riser, Air Pick, Key Rain, Grand Lid, Sub Drop"], ["↓ + U, → → + I, ↓ + I_, K*, → → + K, → → + I*, ↓ + J_", "Slap, Grand Lid, Cymbal Riser, Axe Fall, Tom Tumble, Key Rain, Walking Bass"], ["↓ + Punch + Kick, ↓ + I_, U*, → → + I, → → + I_, ← ← + K_", "Guard Dash, Cymbal Riser, Air Pick, Key Rain, Grand Lid, Guitar Smash"], ["→ → + I, U*, → → + K, → → + I*, → → + J_", "Grand Lid, Air Pick, Tom Tumble, Key Rain, Knee Slide"], ["J, → → + K, ↓ + I_, J*, ← ← + J", "Bass Line, Drum Roll Rush, Cymbal Riser, Low Octave, Stage Drop"]] },
  kourai: { keep: ["Thunder Procession"],
    add: [["Punch + Kick, → → + K_, ↓ + I_, I*, → → + I", "Thunder Dragon Ascension, Skyfall Tail, Rising Horn, Air Jaws, Thunderbolt Dive"], ["U, → → + U, ↓ + I, I*, → → + I, ↓ + J_", "Straight Fist, Storm Knuckles, Rising Horn, Air Jaws, Thunderbolt Dive, Floor Leg Sweep"], ["J, → → + K, ↓ + I_, I*, → → + K, ↓ + K_", "Shin Cutter, Skyfall Tail, Rising Horn, Air Jaws, Dragon Toss, Floor Tail"], ["↓ + Punch + Kick, ↓ + I, → → + I*, → → + K_, ← ← + J*", "Guard Dash, Rising Horn, Thunderbolt Dive, Skyfall Tail, Dragon Dive"]] },
  miles: { keep: ["Pinball", "Sky Runner", "Slingshot", "Sprint Barrage", "Trick: Now", "Trick: Heel", "Trick: Fake", "Trick: Broken"],
    add: [["Punch + Kick, ↓ + I_, → → + K*, J_, ← ← + I_", "Twister Lap, Rising Heel, Air Line Kick, Snap Knee, Vertical Liner"], ["↓ + Punch + Kick, ↓ + K_, ↓ + I~, K_, → → + K*, J_, ← ← + I_", "Guard Dash, Slide Sweep, Rising Heel, Flash Roundhouse, Air Line Kick, Snap Knee, Vertical Liner"]] } };
if (SS_ON) { const BT = { U: 'lp', I: 'hp', J: 'lk', K: 'hk' }, WH = { '*': 'airHit', '^': 'airChain', _: 'air', '~': 'linkBuf' }, bare = n => n.replace(/^\d+\.\s/, ''), ja = l => LABEL_JA[l] || l;
  for (const k of Object.keys(SAMPLE_SET)) { const all = COMBO_SET[k] || [], T = SAMPLE_SET[k], D = DEMOS[k] = DEMOS[k] || [], strong = all.filter(d => /Strongest/.test(d.name)), out = [];
    const find = n => all.find(d => bare(d.name).includes(n)) || D.find(d => bare(d.name).includes(n) && !/^Counter/.test(bare(d.name)));
    const J = d => d.ja || JA_DEMO[d.name];
    for (const d of all) { if (J(d) && !d.ja) d.ja = { ...J(d) }; if (!D.includes(d)) D.push(d); }
    const made = T.add.map(([route, labels, low]) => { const steps = [], L = labels.split(', '); let en = '', jn = '';
      route.split(', ').forEach((t, i) => { const m = /[*^_~]$/.test(t) ? t.slice(-1) : '', key = m ? t.slice(0, -1) : t, inp = /Punch/.test(key) ? { btn: 'hp', sup: true } : { btn: BT[key.slice(-1)] };
        if (/^→ →/.test(key)) inp.ff = true; if (/^← ←/.test(key)) inp.bb = true; if (/^↓/.test(key)) inp.down = true; if (low && low[i]) inp.yMax = low[i]; /* (a blow at floor level waits until they have come down that far) */
        if (m === '*') steps.push(S('W', 'jump', { up: true })); steps.push(S(key, i ? WH[m] || 'cancel' : 'start', inp));
        en += (i ? (m === '*' ? ', jump, ' : m === '_' ? ', then ' : ' ▸ ') : '') + key; jn += (i ? (m === '*' ? '、ジャンプ・' : m === '_' ? '、' : '▸') : '') + key.replace(/ /g, ''); });
      const a = L[0], z = L[L.length - 1], d = { name: a + ' into ' + z, tail: labels, note: en + '.', steps, ax: 430, bx: 530, ...(/^Punch/.test(route) ? { aMeter: 100 } : {}), ja: { n: ja(a) + 'から' + ja(z), tail: L.map(ja).join('、'), note: jn + '。' } }; D.push(d); return d; });
    const kept = T.keep.map(n => { const d = find(n); if (!d) console.warn('sample not found', k, n); else if (J(d) && !d.ja) d.ja = { ...J(d) }; return d; }).filter(Boolean);
    const trick = kept.filter(d => d.trick), plain = [...made, ...kept.filter(d => !d.trick)]; if (made.length) plain.sort((x, y) => x.steps.length - y.steps.length);
    for (const d of [...plain, ...trick, ...strong]) if (!out.includes(d)) out.push(d);
    out.forEach((d, i) => { d.name = (i + 1) + '. ' + bare(d.name); if (d.ja) d.ja.n = (i + 1) + '. ' + bare(d.ja.n); }); COMBO_SET[k] = out; } }
