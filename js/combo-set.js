'use strict';
/* The sample combos (コンボ見本): ten for each fighter, picked from every one the fighter has, to show every kind of start — a string, a launcher, a special, a jump-in, a low,
   the tackle, a stun, a counter or a parry — and the longest and the strongest combos last. They are numbered 1 to 10 in this order (the number in a name is replaced), and
   the technique card's コンボ tab, the sample's title and the opening reel follow the new names. Loaded after every file that defines samples (spec-demos.js), before menus.js. */

// The longest sample of each fighter (the ninth): two lifts and two bounces, the most a combo allows. Built from the steps of the fighter's own samples, so the timing is theirs.
const LONGEST = {
  ninja: [["→ → + K", 'start', { btn: "hk", ff: true }], ["U", 'air', { btn: "lp" }], ["↓ + I", 'linkBuf', { btn: "hp", down: true }], ["K", 'air', { btn: "hk" }], ["↓ + I", 'linkBuf', { btn: "hp", down: true }], ["W", 'jump', { up: true }], ["I", 'airChain', { btn: "hp" }], ["→ → + U", 'cancel', { btn: "lp", ff: true }], ["← ← + U", 'cancel', { btn: "lp", bb: true }], ["← ← + I", 'cancel', { btn: "hp", bb: true }]], // (1.7.1: checked against the new frame data — every step lands; each step carries its own input)
  brawler: [["↓ + I", "start", {"btn": "hp", "down": true}], ["← ← + K", "cancel", {"btn": "hk", "bb": true}], ["↓ + I", "air", {"btn": "hp", "down": true}], ["W", "jump", {"up": true}], ["U", "airHit", {"btn": "lp"}], ["← ← + K", "cancel", {"btn": "hk", "bb": true}], ["↓ + I", "air", {"btn": "hp", "down": true}]],
  staff: [["↓ + I","start",{"btn":"hp","down":true}],["U","air",{"btn":"lp"}],["I","chain",{"btn":"hp"}],["U","air",{"btn":"lp"}],["K","chain",{"btn":"hk"}],["K","chain",{"btn":"hk"}],["← ← + K","cancel",{"btn":"hk","bb":true}],["U","linkBuf",{"btn":"lp"}],["→ → + U","cancel",{"btn":"lp","ff":true}],["→ → + U","cancel",{"btn":"lp","ff":true}],["→ → + J","cancel",{"btn":"lk","ff":true}],["→ → + J","cancel",{"btn":"lk","ff":true}],["→ → + J","cancel",{"btn":"lk","ff":true}]],
  salary: [["← → + K", "start", {"btn": "hk", "bf": true}], ["↓ + I", "linkBuf", {"btn": "hp", "down": true}], ["→ → + J", "cancel", {"btn": "lk", "ff": true}], ["← ← + I", "cancel", {"btn": "hp", "bb": true}], ["I", "air", {"btn": "hp"}], ["→ → + J", "cancel", {"btn": "lk", "ff": true}], ["← ← + K", "cancel", {"btn": "hk", "bb": true}], ["I", "air", {"btn": "hp"}], ["→ → + I", "cancel", {"btn": "hp", "ff": true}], ["↓ + I", "air", {"btn": "hp", "down": true}]],
  alchemist: [["I", "start", {"btn": "hp"}], ["← → + U", "link", {"btn": "lp", "bf": true}], ["U", "start", {"btn": "lp"}], ["U", "chain", {"btn": "lp"}], ["I", "chain", {"btn": "hp"}], ["→ → + I", "start", {"btn": "hp", "ff": true}], ["I", "start", {"btn": "hp"}], ["J", "chain", {"btn": "lk"}], ["J", "chain", {"btn": "lk"}], ["→ → + I", "cancel", {"btn": "hp", "ff": true}], ["→ → + I", "air", {"btn": "hp", "ff": true, "noChase": true}]],
  psychic: [['↓ + K', 'start'], ['→ → + I', 'cancel'], ['U', 'air'], ['→ → + I', 'cancel'], ['U', 'air'], ['I', 'chain']],
  paladin: [["→ → + J","start",{"btn":"lk","ff":true}],["→ → + J","cancel",{"btn":"lk","ff":true}],["→ → + I","cancel",{"btn":"hp","ff":true}],["→ → + K","cancel",{"btn":"hk","ff":true}],["→ → + K","cancel",{"btn":"hk","ff":true}],["→ → + I","cancel",{"btn":"hp","ff":true}],["U","air",{"btn":"lp"}],["U","chain",{"btn":"lp"}],["J","chain",{"btn":"lk"}],["K","chain",{"btn":"hk"}]],
  kappa: [['→ → + K', 'start'], ['U', 'air'], ['I', 'chain'], ['← ← + K', 'cancel'], ['U', 'air'], ['I', 'chain'], ['K', 'chain']],
  gunman: [['↓ + I', 'start'], ['W', 'jump'], ['U', 'airHit'], ['← ← + K', 'cancel'], ['↓ + I', 'start'], ['W', 'jump'], ['U', 'airHit'], ['← ← + K', 'cancel']],
};
const LONGEST_TXT = { // [EN note, JA note] — the order of the keys is on the card; the name and the numbers are set below
  alchemist: ['The golem grabs them, a pillar lifts them and the Golem Meteor bounces them; the golem lifts them again and a second Golem Meteor bounces them — the same moves, used twice.', 'ゴーレムが掴み、石柱で打ち上げ、ゴーレムメテオでバウンド。もう一度打ち上げて二度目のゴーレムメテオでバウンド。技は今のままで、同じ技を2回使う。'],
  salary: ['Three forms, one lift and one bounce in each: normal, then the angel (← ← + I), then the devil (← ← + K) — each change of form starts the count again, so this makes three lifts and three bounces.', '通常・天使（←←＋I）・悪魔（←←＋K）と形態を替えるたびに上限がリセットされ、各形態で打ち上げ1回＋バウンド1回。合計で打ち上げ3回＋バウンド3回。'],
  staff: ['Down+I launches, two air Falling Staff bounces, then the string, Cloud Kick Dive and a chain of Spin Kicks finish it.', '↓＋Iで打ち上げ、空中の落下棒で2回バウンドさせ、通常技の連続から雲蹴り急降下、回し蹴りの連続で締める。'],
  ninja: ['Dragon Drop Kick bounces them, a juggle hit, an uppercut lift, another juggle hit, a second uppercut lift, a jump-in chain, then Kunai Rain, Clone Assault (bounce) and Tiger Claw Descent finish it.', '龍落としでバウンド、追撃、アッパーで打ち上げ、追撃、もう一度打ち上げ、ジャンプ追撃から苦無乱れ撃ち、影分身連携（バウンド）、爪降ろしで締める。'],
  brawler: ['Rising Fist lifts, Cyclone Lariat bounces, a jump-in hit and a second Cyclone Lariat bounce, another Rising Fist lift and the Lariat ends it.', '浮上拳で打ち上げ、旋風ラリアットでバウンド、ジャンプ追撃から二度目のバウンド、もう一度打ち上げて締める。'],
  psychic: ['Glyph Trip lifts, Falling Star bounces, a juggle, a second Falling Star bounces, another lift, and the string ends it.', '躓きの紋で打ち上げ、落ちる星でバウンド、追撃、二つ目の落ちる星でバウンド、もう一度打ち上げて連携で締める。'],
  paladin: ['Crouching Slash launches, a chain of Crusader rushes lifts and bounces them, then an air hit and the string ends it.', 'しゃがみ斬りで打ち上げ、突進技の連続で浮かせ・バウンドさせ、空中の一撃と通常技の連続で締める。'],
  kappa: ['Pounce bounces, the Geyser Hop lifts, the Geyser bounces them again, a juggle, another lift and the beak ends it.', '飛びかかりでバウンド、間欠泉跳びで打ち上げ、間欠泉でもう一度バウンド、追撃、打ち上げてくちばしで締める。'],
  gunman: ['Sky Shot lifts, Ricochet Dive bounces them, Sky Shot lifts them again and a second Ricochet Dive bounces them.', 'スカイショットで打ち上げ、跳弾ダイブでバウンド、もう一度スカイショットで打ち上げ、跳弾ダイブで二度目のバウンド。'],
};
for (const key of Object.keys(LONGEST)) { const all = (DEMOS[key] || []).filter(d => d.vs !== 'self'), steps = [];
  for (const [k, w, inp] of LONGEST[key]) { let st = inp ? S(k, w, inp) : null; if (!st) for (const d of all) { st = d.steps.find(x => x.key === k && x.when === w); if (st) break; } if (!st) { console.warn('longest step missing', key, k, w); steps.length = 0; break; } steps.push(st); }
  if (!steps.length) continue;
  const ref = all.find(d => d.steps[0].key === steps[0].key && d.steps[0].when === steps[0].when), nm = key === 'salary' ? 'Longest: three lifts and three bounces' : 'Longest: two lifts and two bounces', t = LONGEST_TXT[key];
  const d = { ...ref, name: nm, steps, note: t[0], tail: LONGEST[key].map(q => q[0]).filter((q, i, a) => a.indexOf(q) === i && q !== 'W').join(', ') };
  d.ja = { n: key === 'salary' ? '最長コンボ：打ち上げ3回＋バウンド3回' : '最長コンボ：打ち上げ2回＋バウンド2回', tail: d.tail, note: t[1] }; // (per fighter: the name is shared, so the Japanese text rides on the sample itself)
  COMBO_SET[key].push(d); }

// 1.7.7: 'Max damage' sample of each fighter, found by a search over the fighter's own steps (every step lands; plays with a full bar, so supers are allowed). Steps are 'command|when' of the fighter's own samples.
const MAXDMG = {
  ninja: [{"key": "→ → + K", "when": "start", "inp": {"btn": "hk", "ff": true}}, {"key": "U", "when": "air", "inp": {"btn": "lp"}}, {"key": "↓ + I", "when": "linkBuf", "inp": {"btn": "hp", "down": true}}, {"key": "K", "when": "air", "inp": {"btn": "hk"}}, {"key": "↓ + I", "when": "linkBuf", "inp": {"btn": "hp", "down": true}}, {"key": "K", "when": "air", "inp": {"btn": "hk"}}, {"key": "→ → + Punch + Kick", "when": "cancel", "inp": {"btn": "hp", "sup": true, "ff": true}}],
  brawler: [{"key": "↓ + Punch + Kick", "when": "start", "inp": {"btn": "hp", "sup": true, "down": true}}, {"key": "W", "when": "jump", "inp": {"up": true}}, {"key": "J", "when": "airHit", "inp": {"btn": "lk"}}, {"key": "← ← + K", "when": "cancel", "inp": {"btn": "hk", "bb": true}}, {"key": "↓ + I", "when": "air", "inp": {"btn": "hp", "down": true}}, {"key": "I", "when": "air", "inp": {"btn": "hp"}}, {"key": "J", "when": "chain", "inp": {"btn": "lk"}}, {"key": "→ → + Punch + Kick", "when": "cancel", "inp": {"btn": "hp", "sup": true, "ff": true}}],
  staff: [{"key": "U", "when": "start", "inp": {"btn": "lp"}}, {"key": "U", "when": "linkBuf", "inp": {"btn": "lp"}}, {"key": "I", "when": "chain", "inp": {"btn": "hp"}}, {"key": "→ → + Punch + Kick", "when": "cancel", "inp": {"btn": "hp", "sup": true, "ff": true}}],
  psychic: [{"key": "→ → + P + K", "when": "start", "inp": {"btn": "hp", "sup": true, "ff": true}}],
  paladin: [{"key": "→ → + I", "when": "start", "inp": {"btn": "hp", "ff": true}}, {"key": "U", "when": "air", "inp": {"btn": "lp"}}, {"key": "I", "when": "chain", "inp": {"btn": "hp"}}, {"key": "↓ + I", "when": "chain", "inp": {"btn": "hp", "down": true}}, {"key": "→ → + P + K", "when": "cancel", "inp": {"btn": "hp", "sup": true, "ff": true}}],
  kappa: [{"key": "I", "when": "start", "inp": {"btn": "hp"}}, {"key": "→ → + P + K", "when": "cancel", "inp": {"btn": "hp", "sup": true, "ff": true}}],
  gunman: [{"key": "→ → + P + K", "when": "start", "inp": {"btn": "hp", "sup": true, "ff": true}}],
  salary: [{"key": "W", "when": "start", "inp": {"btn": "hp", "bb": true}}, {"key": "↓ + K", "when": "start", "inp": {"btn": "hk", "down": true}}, {"key": "→ → + J", "when": "cancel", "inp": {"btn": "lk", "ff": true}}, {"key": "← ← + K", "when": "cancel", "inp": {"btn": "hk", "bb": true}}, {"key": "I", "when": "air", "inp": {"btn": "hp"}}, {"key": "→ → + I", "when": "cancel", "inp": {"btn": "hp", "ff": true}}, {"key": "→ → + P + K", "when": "cancel", "inp": {"btn": "hp", "sup": true, "ff": true}}],
  alchemist: [{"key": "U", "when": "start", "inp": {"btn": "lp"}}, {"key": "U", "when": "chain", "inp": {"btn": "lp"}}, {"key": "I", "when": "chain", "inp": {"btn": "hp"}}, {"key": "U", "when": "air", "inp": {"btn": "lp"}}, {"key": "I", "when": "chain", "inp": {"btn": "hp"}}, {"key": "→ → + I", "when": "start", "inp": {"btn": "hp", "ff": true}}, {"key": "K", "when": "air", "inp": {"btn": "hk"}}],
};
const MAXDMG_TXT = { ninja: ['Dragon Drop Kick, a launcher, two kick juggles, then the Lv3 finish — the highest total.', '龍落とし、打ち上げ、キックの追撃を重ねてLv3で締める。最大ダメージ。'], brawler: ['Super opener, jump-in, bounce, lift, juggle and the Lv3 — the highest total.', '超必殺から始め、ジャンプ追撃、バウンド、打ち上げ、追撃、Lv3で締める。最大ダメージ。'], staff: ['String into a launcher then the Lv3 — the highest total.', '連携から打ち上げ、Lv3で締める。最大ダメージ。'], psychic: ['The Lv3 alone — the highest total.', 'Lv3の一撃。最大ダメージ。'], paladin: ['Leap, juggle, low string and the Lv3 — the highest total.', '跳躍、追撃、下段連携、Lv3で締める。最大ダメージ。'], kappa: ['Heavy hit into the Lv3 — the highest total.', '強攻撃からLv3へ。最大ダメージ。'], gunman: ['The Lv3 alone — the highest total.', 'Lv3の一撃。最大ダメージ。'], salary: ['Low start, specials, a lift and bounce, juggle, then the Lv3 — the highest total.', '下段始動、技の連続、打ち上げとバウンド、追撃、Lv3で締める。最大ダメージ。'], alchemist: ['String, golem toss, juggle — the highest total without a super.', '連携、ゴーレム投げ、追撃。超必殺なしの最大ダメージ。'] };
for (const key of Object.keys(MAXDMG)) { const all = (DEMOS[key] || []).filter(d => d.vs !== 'self'), bad = w => ['counter', 'stun', 'punish', 'guard', 'counterTell'].includes(w);
    const steps = MAXDMG[key].map(q => ({ ...q, inp: q.inp && { ...q.inp } }));
  const ref = all.find(d => d.steps.length > 2 && !d.steps.some(s => bad(s.when))) || all[0], t = MAXDMG_TXT[key];
  const d = { ...ref, name: 'Max damage: the most a combo can do', steps, aMeter: 300, note: t[0], tail: steps.map(s => s.key).filter((q, i, a) => a.indexOf(q) === i && q !== 'W').join(', ') }; delete d.cpu;
  d.ja = { n: '最大ダメージコンボ', tail: d.tail, note: t[1] }; COMBO_SET[key].push(d); }

// Mei's new air commands as sample combos: Cloud Upper launches, the jump-in Butt Strike, then Cloud Rising Thrust (or Cloud Spin Sweep) lifts again, a second jump, Butt Strike and Cloud Kick Dive knocks down
{ const MB = [['K', 'start', { btn: 'hk' }], ['I', 'chain', { btn: 'hp' }], ['← ← + K', 'cancel', { btn: 'hk', bb: true }], ['W', 'jump', { up: true }], ['J', 'airChain', { btn: 'lk' }]], FIN = [['W', 'jump', { up: true }], ['J', 'airChain', { btn: 'lk' }], ['← ← + I', 'air', { btn: 'hp', bb: true }]];
  const ref = (DEMOS.staff || []).filter(d => d.vs !== 'self')[0];
  for (const [nm, ja, mid, note, jnote] of [
    ['Cloud Rising Thrust re-launch → Cloud Kick Dive', '雲昇り突きで再び打ち上げ → 雲蹴り急降下', ['→ → + K', 'air', { btn: 'hk', ff: true }], 'Cloud Upper, jump-in, Cloud Rising Thrust lifts again, then a second jump and the Cloud Kick Dive.', '雲昇りで打ち上げ、ジャンプ追撃、雲昇り突きで再び打ち上げ、もう一度跳んで雲蹴り急降下。'],
    ['Cloud Spin Sweep re-launch → Cloud Kick Dive', '雲回し払いで再び打ち上げ → 雲蹴り急降下', ['← → + U', 'air', { btn: 'lp', bf: true }], 'Cloud Upper, jump-in, Cloud Spin Sweep catches them in the air, then a second jump and the Cloud Kick Dive.', '雲昇りで打ち上げ、ジャンプ追撃、雲回し払いで空中の相手をとらえ、もう一度跳んで雲蹴り急降下。']]) {
    const steps = [...MB, mid, ...FIN].map(([key, when, inp]) => ({ key, when, inp: { ...inp } }));
    const d = { ...ref, name: nm, steps, aMeter: 0, note, tail: steps.map(s => s.key).filter((q, i, a) => a.indexOf(q) === i && q !== 'W').join(', ') }; delete d.cpu; d.ja = { n: ja, tail: d.tail, note: jnote }; COMBO_SET.staff.push(d); } }

const COMBO_PICK = {
  alchemist: [],
  ninja: ["1. Jab confirm", "3. Ox charge → Snake Strike", "5. Dragon bounce → Rat Dash Kick → flurry", "10. Thunder stun → heavy confirm", "12. String launcher → bound", "13. Uppercut launcher → air slash", "18. Counter-hit Horse Hoof Kick link", "19. Low launcher → uppercut juggle", "Longest: two lifts and two bounces", "14. DP into Lv3"],
  brawler: ["1. Counter-hit Palm into jab", "3. Jump-in links into launcher", "4. Tackle into air juggle", "5. Bread and butter", "6. Palm into Qi Wave", "8. Rising Fist juggle", "12. Counter-hit Axe Kick link", "13. Low launcher → Rising Fist", "Longest: two lifts and two bounces", "10. Meteor Fist into Lv3"],
  staff: ["1. Tap confirm into Cloud Launcher", "2. Staff ram into air juggle", "4. Staff ram into air strike", "5. Cloud Rush launcher", "8. Rising Staff juggle", "14. Counter-hit Long Thrust link", "15. Low launcher → Rising Staff", "9. Rising Staff air chain", "Cloud Rising Thrust re-launch → Cloud Kick Dive", "Cloud Spin Sweep re-launch → Cloud Kick Dive", "Longest: two lifts and two bounces", "12. Cloud Rush launcher into Lv3"],
  psychic: ["Lyra string: launcher", "1. Glyph Trip: two juggles", "2. Psychic Lift: two juggles", "3. Falling Star: two juggles", "4. Triple Ray: two juggles", "5. Counter Gravity Well: stun, then a juggle", "6. Ground trap: one juggle", "8. Staff Ram: launch", "Longest: two lifts and two bounces", "11. Crystal Storm: Lv3"],
  paladin: ["1. Five-hit string", "2. Heaven’s Rise launcher", "3. Low Cleave launcher", "7. Judgement Thrust", "9. Crusader Leap", "11. Counter-hit Cleave into Judgement Thrust", "15. Rising Parry", "17. Bulwark Parry", "Longest: two lifts and two bounces", "23. Heavy Cleave into Sanctuary"],
  kappa: ["1. Whirlpool string: five hits", "2. Rising Geyser launcher", "5. Low string: Belly Trip", "8. Pounce bounces", "15. Water Bubble stun", "17. Shell Spin Dash", "28. Shell Drop bounces", "Longest: two lifts and two bounces", "23. Belly Slide into Torrent Fury"],
  salary: ["1. Five-hit paperwork string", "2. Promotion launcher", "3. Briefcase Smash", "4. Overtime Uppercut", "5. Wet Floor Slide", "23. Grab", "8. Angel: Halo Fist", "9. Angel: Dogeza Uppercut", "10. Angel: Holy Ascension", "11. Angel: Rising Halo", "14. Angel: Angel Glide", "16. Devil: Pitchfork Rise", "17. Devil: Dogeza Uppercut", "19. Devil: Hellfire Geyser", "20. Devil: Tail Lash", "22. Mid-combo: Normal → Angel", "23. Mid-combo: Normal → Devil", "24. Mid-combo: Angel → Devil", "25. Mid-combo: Normal → Angel → Devil"], // (25: seven normal, seven angel, seven devil, four that change form in the combo)
  gunman: ["Jesse string: five hits", "1. Sky Shot: one juggle", "4. Jump Shot into the string", "5. Quick Draw into the string", "6. Make 'em Dance, then Sky Shot", "3. Showdown: draws first", "17. Pistol-Whip Charge launches", "20. Lift, lift", "Longest: two lifts and two bounces", "14. Quick Draw into Bullet Hail"],
};
// 1.7.7: the ten samples are chosen by rule, not by hand: no two start with the same command and no two end with the same one (a maximum matching of starts to finishers
// over every sample the fighter has; if the fighter ends nearly everything with one move, the last two (then three) commands are compared instead), spread from short to long, the longest last.
const COMBO_WHIFF = ['brawler|Jab links into the tackle', 'brawler|Carry to the wall', 'staff|Cloud Launcher confirm', 'psychic|Psychic Lift: two juggles', 'psychic|Triple Ray: two juggles', 'psychic|Counter Gravity Well', 'psychic|Air trap: two juggles', 'psychic|Lyra mid-air: juggle', 'gunman|Quick Draw into the string', 'gunman|Jesse string: five hits', 'gunman|Jesse string: launcher', 'salary|Five-hit paperwork string', 'salary|Rush Shove into Dogeza Uppercut', 'salary|Devil:', 'salary|Counter Launch:', 'alchemist|Golem in front (quick)', 'alchemist|Hohen far back', 'alchemist|Pincer', 'alchemist|Golem behind them (quick)', 'alchemist|Bedrock Stride', 'alchemist|Armour, close (quick)', 'alchemist|Armour, mid range (quick)', 'alchemist|Armour, far (long)', 'psychic|Max combo: lift, lift, bounce', 'paladin|Max combo: lift, lift, bounce']; // (1.7.7: tested one by one — the last blow doesn't land; never picked)
function pickDistinctCombos(all, n, key) {
  const mxd = all.filter(d => /^(Longest|Max damage|Cloud .* re-launch)/.test(d.name)).filter(d => !COMBO_WHIFF.some(w => (key + '|' + d.name.replace(/^\d+\.\s/, '')).startsWith(w))).sort((x, y) => ((/^Max/.test(x.name) ? 2 : /^Longest/.test(x.name) ? 1 : 0) - (/^Max/.test(y.name) ? 2 : /^Longest/.test(y.name) ? 1 : 0))); all = all.filter(d => !/^(Longest|Max damage|Cloud .* re-launch)/.test(d.name));
  all = all.filter(d => !COMBO_WHIFF.some(w => (key + '|' + d.name.replace(/^\d+\.\s/, '')).startsWith(w)));
  const startOf = d => d.steps[0].key, finOf = (d, k) => d.steps.slice(-k).map(s => s.key).join('>');
  let best = [];
  { const k = 1, edges = new Map(); for (const d of all) { if (d.steps.length < 2) continue; const e = startOf(d) + '\u0001' + finOf(d, k), c = edges.get(e); if (!c || d.steps.length > c.steps.length) edges.set(e, d); }
    const adj = new Map(); for (const [e, d] of edges) { const [s, f] = e.split('\u0001'); if (!adj.has(s)) adj.set(s, []); adj.get(s).push([f, d]); }
    const owner = new Map(); // finisher → [start, sample]
    const tryS = (s, seen) => { for (const [f, d] of adj.get(s)) { if (seen.has(f)) continue; seen.add(f); if (!owner.has(f) || tryS(owner.get(f)[0], seen)) { owner.set(f, [s, d]); return true; } } return false; };
    for (const s of adj.keys()) tryS(s, new Set());
    best = [...owner.values()].map(v => v[1]); }
  // too few: add samples with a new start whose last two commands (then three) are new, longest first
  for (let k = 2; k <= 3 && best.length < 7; k++) {
    const used = new Set(best.map(startOf)), fin = new Set(best.map(d => finOf(d, k)));
    for (const d of all.filter(d => d.steps.length >= 3).sort((x, y) => y.steps.length - x.steps.length)) { if (best.length >= 7) break; if (used.has(startOf(d)) || fin.has(finOf(d, k))) continue; best.push(d); used.add(startOf(d)); fin.add(finOf(d, k)); }
  }
  best.sort((x, y) => x.steps.length - y.steps.length);
  if (best.length > n) { const out = []; for (let i = 0; i < n; i++) out.push(best[Math.round(i * (best.length - 1) / (n - 1))]); best = [...new Set(out)]; }
  const li = best.findIndex(d => /^Longest/.test(d.name)); if (li >= 0 && li !== best.length - 1) best.push(best.splice(li, 1)[0]);
  return best.concat(mxd);
}
for (const key of Object.keys(COMBO_PICK)) { const all = COMBO_SET[key] || []; if (all.length) COMBO_PICK[key] = pickDistinctCombos(all, 10, key).map(d => d.name); }
// samples that are always listed (they show a technique the rule above would drop): Kuro's Rat, Rabbit, Dog and Beast Chain samples go in before the Longest / Max damage ones
const COMBO_FORCE = { brawler: ['Carry to the wall: Push Palm → Rush Kick → Wall Smash Palm'], ninja: ['Beast Chain power-up: Thunder → Ox → Dog → Dragon → flurry', 'Beast Chain power-up: Thunder → Dog → Ox → Fang', 'Beast Chain power-up: Thunder → Dog → Dragon → flurry', 'Beast Chain power-up: Thunder → Ox → Fang → Dragon → flurry', 'Rabbit Moon Leap: anti-air bounce', 'Air chain → Bird Wheel → Triangle Kick → Back Kick', 'Counter-hit Horse Hoof Kick link'] };
for (const key of Object.keys(COMBO_FORCE)) { const all = COMBO_SET[key] || [], pick = COMBO_PICK[key]; if (!pick || !pick.length) continue;
  const bare = n => n.replace(/^\d+\.\s/, ''), have = new Set(pick.map(bare)), add = COMBO_FORCE[key].filter(n => !have.has(n) && all.some(d => bare(d.name) === n)).map(n => all.find(d => bare(d.name) === n).name);
  const at = pick.findIndex(n => /^\d*\.?\s*(Longest|Max damage)/.test(n)); if (at < 0) pick.push(...add); else pick.splice(at, 0, ...add); }
{ const renumber = (nm, i) => /^\d+\.\s/.test(nm) ? nm.replace(/^\d+\.\s/, (i + 1) + '. ') : (i + 1) + '. ' + nm, renamed = {};
  for (const key of Object.keys(COMBO_PICK)) { const all = COMBO_SET[key] || [], list = [];
    COMBO_PICK[key].forEach((old, i) => { const d = all.find(x => x.name === old); if (!d) { console.warn('combo sample missing', key, old); return; }
      const nm = renumber(old, list.length), ja = JA_DEMO[old]; if (d.ja) { d.ja = { ...d.ja, n: renumber(d.ja.n, list.length) }; const lj = d.ja; try { Object.defineProperty(JA_DEMO, nm, { get() { const c = (typeof fighters !== 'undefined' && fighters[0] && fighters[0].key) || (typeof game !== 'undefined' && game.p1Char); const x = (COMBO_SET[c] || []).find(q => q.name === nm); return (x && x.ja) || lj; }, configurable: true, enumerable: true }); } catch (e) { console.warn('JA name', nm, e.message); } } else if (ja) { try { Object.defineProperty(JA_DEMO, nm, { value: { ...ja, n: ja.n ? renumber(ja.n, list.length) : ja.n }, configurable: true, enumerable: true, writable: true }); } catch (e) { console.warn('JA name', nm, e.message); } }
      renamed[key + '|' + old] = nm; d.name = nm; list.push(d); });
    COMBO_SET[key] = list; }
  }
