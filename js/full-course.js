'use strict';
/* ================= The strongest full combo of each fighter as a sample (1.8.4, owner: 'check the strongest sample combo, longest, 2 bounces 2 juggles and with finisher, for the characters') =================
   Two lifts, two bounces, a finisher, no super, never escapable. Found by search in the real loop (about 50,000 combos played, opponent guards the moment they can).
   Tanaka has no such combo (one lift and one bounce per form); Kagura's sample 2 already is one.
   Route: the first press, then * = jump and press, ^ = the next air attack of the same jump, _ = on the falling target, ~ = as soon as free, nothing = cancel. t = the attacks' labels.
   Damage is measured by tools/qa/full-course.js. Loaded after every fighter's samples, before cpu-combos.js. */
{ const T = {
    ninja: ['← ← + K, ↓ + I_, ← ← + K*, ↓ + I_, U*, K^, ← ← + K, ← ← + I', 'Rabbit Moon Leap, Ox Horn Uppercut, Bird Wheel Kick, Ox Horn Uppercut, Monkey Fist, Horse Hoof Drop, Bird Wheel Kick, Tiger Claw Descent'],
    brawler: ['← ← + I, ↓ + I~, ↓ + I, ← ← + K*, → → + K_, → → + K*, K^, ← ← + I', 'Qi Wave, Rising Fist, Rising Fist, Cyclone Air Kick, Shoulder Charge, Axe Drop, Axe Drop, Wall Smash Palm'],
    staff: ['↓ + I, ← ← + K*, ↓ + I_, ← ← + K*, ↓ + K_', 'Rising Staff, Cloud Hop Strike, Rising Staff, Cloud Hop Strike, Long Low Sweep'],
    psychic: ['↓ + K, ← ← + K*, ← ← + U_, ← ← + K*, → → + U_', 'Glyph Trip, Shard Smash, Sky Fist, Shard Smash, Shard Flurry'],
    paladin: ['→ → + K, ↓ + I, ↓ + I_, → → + K, ↓ + K, → → + I', 'Crusader Leap, Rising Blade, Rising Blade, Crusader Leap, Shield Trip, Judgement Thrust'],
    kappa: ['→ → + K, ↓ + I, ↓ + I_, → → + K, ↓ + K_', 'Pounce, Surfacing Rake, Surfacing Rake, Pounce, Shell Sweep'],
    gunman: ['↓ + I, ↓ + I_, ← ← + K*, → → + K_, ← ← + K, ↓ + K_, → → + U', 'Sky Shot, Sky Shot, Ricochet Dive, Jump Shot, Ricochet Dive, Ground Shot, Fan the Hammer'],
    alchemist: ['→ → + J, → → + I_, ← ← + J_, ← ← + J_, → → + I_', 'Order: Golem Walk, Order: Golem Meteor, Stone Crane, Stone Crane, Order: Golem Meteor'],
    mirai: ['↓ + I, ↓ + I~, ← ← + K*, K^, → → + K, → → + K, K^, → → + I', 'Heart Balloon, Heart Balloon, Loop Boost, Rocket Stomp, Jet Plunge, Jet Charge, Rocket Stomp, Meteor Punch'],
    tamer: ['→ → + I, ↓ + I_, ↓ + I_, K_, → → + I, → → + U_', 'Sora: Orbit Dive, Don: Tusk Uppercut, Don: Tusk Uppercut, Garu: Claw Swipe, Sora: Orbit Dive, Don: Stampede Carry'],
    kanade: ['→ → + I, ↓ + I_, ↓ + I_, I*, → → + I, ↓ + K_', 'Grand Lid, Cymbal Riser, Cymbal Riser, Air Chord, Key Rain, Sub Drop'],
    kourai: ['→ → + K, ↓ + I_, ↓ + I_, K*, → → + I, → → + K', 'Skyfall Tail, Rising Horn, Rising Horn, Air Claw, Thunderbolt Dive, Dragon Toss'],
    miles: ['→ → + I, K~, I~, → → + I_, K*, K^, J_, U_', 'Cutting Line, Return Lap, Hairpin Heel, Cutting Line, Air Heel, Air Heel, Snap Knee, Flash Jab'],
  };
  const BT = { U: 'lp', I: 'hp', J: 'lk', K: 'hk' }, WH = { '*': 'airHit', '^': 'airChain', _: 'air', '~': 'linkBuf' }, JA = { 'Order: Golem Walk': '石人の歩み' };
  if (typeof COMBO_SET.paladin !== 'undefined') COMBO_SET.paladin = COMBO_SET.paladin.filter(d => !/Longest/.test(d.name)); // (Aldric's old "Longest" let the opponent go twice on the way)
  for (const k of Object.keys(T)) { const [route, names] = T[k], steps = []; let nE = '', nJ = '';
    route.split(', ').forEach((t, i) => { const m = /[*^_~]$/.test(t) ? t.slice(-1) : '', key = m ? t.slice(0, -1) : t, inp = { btn: BT[key.slice(-1)] };
      if (/^→ →/.test(key)) inp.ff = true; if (/^← ←/.test(key)) inp.bb = true; if (/^↓/.test(key)) inp.down = true;
      if (m === '*') steps.push(S('W', 'jump', { up: true })); steps.push(S(key, i ? WH[m] || 'cancel' : 'start', inp));
      nE += (i ? (m === '*' ? ', jump, ' : m === '_' ? ', then ' : ' ▸ ') : '') + key; nJ += (i ? (m === '*' ? '、ジャンプ・' : m === '_' ? '、' : '▸') : '') + key.replace(/ /g, ''); });
    const n = COMBO_SET[k].length + 1, L = names.split(', ');
    const d = { name: n + '. Strongest: two lifts, two bounces, finisher', tail: names, note: nE + '.' + (k === 'psychic' ? ' Start about a quarter of the stage away.' : ''), steps, ax: k === 'psychic' ? 355 : 430, bx: k === 'psychic' ? 605 : 530, /* (Lyra's ↓ + K opens from 220 px on) */ ja: { n: n + '. 最大：打ち上げ2回・バウンド2回・締め', tail: L.map(x => JA[x] || LABEL_JA[x] || x).join('、'), note: nJ + '。' + (k === 'psychic' ? 'ステージの4分の1ほど離れて始める。' : '') } };
    COMBO_SET[k] = [...COMBO_SET[k], d]; DEMOS[k] = [...(DEMOS[k] || []), d]; } }
