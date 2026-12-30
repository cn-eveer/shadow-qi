'use strict';
/* ================= sample combos (demo mode) ================= */
// each step: the key shown on screen, when to press it, and the input
const S = (key, when, inp) => ({ key, when, inp });
// Kuro's, Tetsu's and Mei's sample combos are the frame data page's lists: js/spec-demos.js fills these (their old string combos are gone)
const KURO_DEMOS = [], TETSU_DEMOS = [], BAO_DEMOS = [];
const LYRA_DEMOS = [
  { name: '1. Glyph Trip: one juggle', cpu: { min: 0, max: 105 }, tail: 'rune burst, rune chain, trinity burst', ax: 300, bx: 610,
    note: 'From a step away (a quarter of the stage or more), ↓ + K: a glyph opens under their feet and launches them. Rune burst, rune chain, trinity burst.',
    steps: [S('↓ + K', 'start', { btn: 'hk', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '1. Glyph Trip: two juggles', cpu: { min: 0, max: 105 }, tail: 'rune burst, Levitate, rune burst, rune chain, trinity burst', ax: 300, bx: 610,
    note: 'The glyph launches them, rune burst, then → → + J: Levitate lifts them a second time. Rune burst, rune chain, and K: Trinity Burst.',
    steps: [S('↓ + K', 'start', { btn: 'hk', down: true }), S('U', 'air', { btn: 'lp' }), S('→ → + J', 'cancel', { btn: 'lk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '2. Psychic Lift: one juggle', cpu: { min: 180, max: 430 }, tail: 'rune burst, rune chain, trinity burst', ax: 250, bx: 600,
    note: 'From across the stage: a ring under their feet, then a column of light lifts them toward her. Rune burst, rune chain, trinity burst.',
    steps: [S('→ → + J', 'start', { btn: 'lk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '2. Psychic Lift: two juggles', cpu: { min: 180, max: 430 }, tail: 'rune burst, Crystal Meteor, trinity burst', ax: 250, bx: 600,
    note: 'Lift, rune burst, then I: Crystal Meteor lifts them a second time. K: Trinity Burst.',
    steps: [S('→ → + J', 'start', { btn: 'lk', ff: true }), S('U', 'air', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '3. Falling Star: one juggle', cpu: { min: 150, max: 400 }, tail: 'rune burst, rune chain, trinity burst', ax: 300, bx: 560,
    note: 'A giant crystal falls on them from above and bounces them toward her. Rune burst, rune chain, trinity burst.',
    steps: [S('→ → + I', 'start', { btn: 'hp', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '3. Falling Star: two juggles', cpu: { min: 150, max: 400 }, tail: 'Falling Star bounce, rune burst, rune chain, trinity burst', ax: 300, bx: 560,
    note: 'Rune burst, then → → + I again: a second star bounces them again. Rune burst, rune chain, trinity burst.',
    steps: [S('→ → + I', 'start', { btn: 'hp', ff: true }), S('U', 'air', { btn: 'lp' }), S('→ → + I', 'cancel', { btn: 'hp', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '3. Falling Star: Spirit Fist finish', cpu: { min: 150, max: 400 }, tail: 'Falling Star bounce, rune burst, rune chain, Spirit Fist', ax: 300, bx: 560,
    note: 'The star bounces them; rune burst, rune chain, then → → + K: Spirit Fist thrusts them away.',
    steps: [S('→ → + I', 'start', { btn: 'hp', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('→ → + K', 'cancel', { btn: 'hk', ff: true })] },
  { name: '4. Triple Ray: one juggle', cpu: { min: 120, max: 250 }, tail: 'launch, rune burst, rune chain, trinity burst', ax: 340, bx: 540,
    note: 'Three rays at once; the third leaves them stunned (a stun is not a lift). ↓ + K, then rune burst, rune chain, trinity burst.',
    steps: [S('← ← + I', 'start', { btn: 'hp', bb: true }), S('↓ + K', 'stun', { btn: 'hk', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '4. Triple Ray: two juggles', cpu: { min: 120, max: 250 }, tail: 'launch, rune burst, Crystal Meteor, trinity burst', ax: 340, bx: 540,
    note: 'The rays stun them (a stun is not a lift). ↓ + K launches; rune burst, then I: Crystal Meteor lifts them again. K: Trinity Burst.',
    steps: [S('← ← + I', 'start', { btn: 'hp', bb: true }), S('↓ + K', 'stun', { btn: 'hk', down: true }), S('U', 'air', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '5. Counter Gravity Well: stun combo', cpu: { counter: true }, tail: 'triple ray, rune burst, Crystal Meteor', ax: 400, bx: 770, vs: 'kappa', dummy: { inp: { btn: 'hp' } }, /* (Kappa's Geyser: slow enough to catch as it starts — Lyra's slower normals need the longer start-up) */
    note: 'A crushing gravity glyph catches their attack as it starts (a counter hit, plain: +9 for Lyra). Cancel it into ← ← + I, the Triple Ray, which stuns them; then U, I.',
    steps: [S('K (counter)', 'counter', { btn: 'hk', cDist: 380 }), S('← ← + I', 'cancel', { btn: 'hp', bb: true }), S('U', 'stun', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' })] },
  { name: '5. Counter Gravity Well: stun, then a juggle', cpu: { counter: true }, tail: 'triple ray, launch, rune burst, Crystal Meteor, trinity burst', ax: 400, bx: 770, vs: 'kappa', dummy: { inp: { btn: 'hp' } }, /* (Kappa's Geyser: slow enough to catch as it starts — Lyra's slower normals need the longer start-up) */
    note: 'The counter-hit Gravity Well cancels into the Triple Ray (← ← + I), which stuns them. ↓ + K launches; rune burst, then I: Crystal Meteor lifts them again. K: Trinity Burst.',
    steps: [S('K (counter)', 'counter', { btn: 'hk', cDist: 380 }), S('← ← + I', 'cancel', { btn: 'hp', bb: true }), S('↓ + K', 'stun', { btn: 'hk', down: true }), S('U', 'air', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '6. Ground trap: one juggle', cpu: { min: 200, max: 430 }, tail: 'rune lattice, psychic lift, rune burst, rune chain, trinity burst', ax: 250, bx: 600,
    note: '← ← + J: a rune lattice forms on the floor halfway between them — whoever stands in it can’t walk or dash for 5 seconds. Psychic Lift, then rune burst, rune chain, trinity burst.',
    steps: [S('← ← + J', 'start', { btn: 'lk', bb: true }), S('→ → + J', 'start', { btn: 'lk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '6. Air trap: two juggles', cpu: { min: 200, max: 430 }, tail: 'crystal net, psychic lift, rune burst, Crystal Meteor, trinity burst', ax: 250, bx: 600,
    note: '← ← + K: a crystal net opens in the air halfway between them — whoever is under it can’t jump for 5 seconds. Psychic Lift, rune burst, then I: Crystal Meteor lifts them again. K: Trinity Burst.',
    steps: [S('← ← + K', 'start', { btn: 'hk', bb: true }), S('→ → + J', 'start', { btn: 'lk', ff: true }), S('U', 'air', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '7. Max combo: lift, lift, bounce', cpu: { min: 180, max: 430 }, tail: 'Crystal Meteor, Falling Star, trinity burst', ax: 250, bx: 600,
    note: 'The most a combo allows: Psychic Lift (1), U, I: Crystal Meteor lifts them again (2), → → + I: Falling Star bounces them (3), K.',
    steps: [S('→ → + J', 'start', { btn: 'lk', ff: true }), S('U', 'air', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('→ → + I', 'cancel', { btn: 'hp', ff: true }), S('K', 'air', { btn: 'hk' })] },
  { name: 'Lyra string: five hits', tail: 'glyph spark, crystal needle, floor rune, starburst', ax: 380, bx: 490,
    note: 'U, U, U, U, then K: Lyra’s own five-hit string (glyph spark, crystal needle, floor rune, starburst).',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Lyra string: launcher', cpu: { min: 0, max: 100 }, tail: 'levitation rune, rune burst, rune chain, trinity burst', ax: 380, bx: 490,
    note: '↓ + K: the launcher; then Lyra’s own juggle: U, U, K (levitation rune, rune burst, rune chain, trinity burst).',
    steps: [S('↓ + K', 'start', { btn: 'hk', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Lyra string: U, U, K', tail: '', ax: 390, bx: 480,
    note: 'U, U, then K: Constellation Burst.',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Lyra mid-air: juggle', tail: 'rune burst, rune chain, crystal meteor, trinity burst', ax: 400, bx: 480,
    note: 'Launch with ↓ + K, then in the juggle: U, U, I relaunches and K finishes — the aerial versions, different from the ground string (rune burst, rune chain, crystal meteor, trinity burst).',
    steps: [S('↓ + K', 'start', { btn: 'hk', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '12. Crystal Smash (in the air)', tail: 'crystal smash', ax: 400, bx: 610,
    note: 'Jump, then → → + I in the air: a giant crystal is smashed straight down on them with the staff (knockdown, ~105 damage, from any distance).',
    steps: [S('W', 'jump', { up: true }), S('→ → + I', 'jumpIn', { btn: 'hp', ff: true })] },
  { name: '13. Shard Smash (in the air)', tail: 'shard smash', ax: 400, bx: 610,
    note: 'Jump, then ← ← + K in the air: the staff whirls and swings down, a cluster of shards smashes down on them (bounce, ~105 damage, from any distance).',
    steps: [S('W', 'jump', { up: true }), S('← ← + K', 'jumpIn', { btn: 'hk', bb: true })] },
  { name: '14. Gravity Field orbs: Orb Burst', tail: 'gravity field, orb burst', ax: 250, bx: 520, aMeter: 100,
    note: 'P + K: the Gravity Field, and three orbs orbit her for 10 seconds. ← ← + U: Orb Burst fires a ray from each orb (from the staff tip alone without the power-up).',
    steps: [S('P + K', 'start', { btn: 'hp', sup: true }), S('← ← + U', 'start', { btn: 'lp', bb: true })] },
  { name: '8. Staff Ram: launch', tail: 'staff ram, rune burst, rune chain, trinity burst', ax: 380, bx: 520,
    note: '↓ + P + K (35% of the guard meter): the Desperate Staff Ram — armored from the first frame, her staff drives into them and launches them. Then rune burst, rune chain, trinity burst.',
    steps: [S('↓ + P + K', 'start', { btn: 'hp', sup: true, down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '9. Gravity Field, then Psychic Lift', cpu: { min: 180, max: 430 }, tail: 'gravity field, psychic lift, rune burst, rune chain, trinity burst', ax: 250, bx: 600, aMeter: 100,
    note: 'P + K (1 bar): the staff goes up and a field of gravity spreads — for 10 seconds anyone inside it moves at about half speed. A hit during the long gathering cancels it. Then → → + J, U, U, K.',
    steps: [S('P + K', 'start', { btn: 'hp', sup: true }), S('→ → + J', 'start', { btn: 'lk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '10. Prism Barrage: Lv2', tail: 'prism barrage', ax: 380, bx: 520, aMeter: 200,
    note: '← ← + P + K (2 bars): the staff held high, six crystals fall on them one after another, the last one knocks them down. Invincible while it plays.',
    steps: [S('← ← + P + K', 'start', { btn: 'hp', sup: true, bb: true })] },
  { name: '11. Crystal Storm: Lv3', tail: 'crystal storm', ax: 380, bx: 520, aMeter: 300,
    note: '→ → + P + K (3 bars): the staff whirled overhead, crystals rain in from every side, then one giant crystal. Invincible while it plays.',
    steps: [S('→ → + P + K', 'start', { btn: 'hp', sup: true, ff: true })] },
  { name: "Punish U, U, U, U, K: Starburst", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: { at: 4, steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })], guardAfter: true },
    steps: [S('Guard ←', 'guard', {}), S("↓ + K", "punish", {"btn": "hk", "down": true, "reach": 420}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Guard → → + U: Crystal Shard (safe)", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "lp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] },
  { name: "Punish → → + I: Falling Star", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "hp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + K", "punish", {"btn": "hk", "down": true, "reach": 100}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Punish → → + J: Psychic Lift", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "lk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + K", "punish", {"btn": "hk", "down": true, "reach": 100}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Punish → → + K: Spirit Fist", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "hk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("U", "punish", {"btn": "lp", "reach": 420}), S("U", "chain", {"btn": "lp"})] },
  { name: "Guard ← ← + U: Orb Burst (safe)", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "lp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] }, /* (it hits from range: nothing reaches her in time) */
  { name: "Punish ← ← + I: Triple Ray", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "hp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("U", "punish", {"btn": "lp", "reach": 420}), S("U", "chain", {"btn": "lp"})] },
  { name: "Punish ← ← + J: Rune Lattice", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "lk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("U", "punish", {"btn": "lp", "reach": 420}), S("U", "chain", {"btn": "lp"})] },
  { name: "Punish ← ← + K: Crystal Net", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "hk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("U", "punish", {"btn": "lp", "reach": 420}), S("U", "chain", {"btn": "lp"})] },
  { name: "Guard → → + P + K: Crystal Storm (safe)", vs: 'self', bMeter: 300, tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"sup": true, "ff": true, "btn": "hp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] },
];
const JA_DEMO = {
  'Riptide: drag them in, then the string': { n: '引き波で引き寄せて連続技', tail: '', note: '離れた所から←←+K：下段の波が必ず相手の背後からせり上がり（最大で画面の半分まで引き寄せる）、気絶させたままカッパの方へ運ぶ。そのまま地上の連続技 U、U、U、U、K。' },
  '10. Max combo: lift, lift, bounce': { n: '10. 最大コンボ：打ち上げ・打ち上げ・バウンド', tail: '打ち上げ2回とバウンド1回', note: '↓＋Iで打ち上げ（1）、U、U、I（昇天）で再び打ち上げ（2）、→→＋J（しゃがみ斬り）でバウンド（3）、U、K。' },
  '11. Max combo: bounce, bounce': { n: '11. 最大コンボ：バウンド・バウンド', tail: 'バウンド2回', note: '→→＋K（聖戦の跳躍）でバウンド（1）、U、U、→→＋J（しゃがみ斬り）で再びバウンド（2）、U、K。' },
  '9. Max combo: lift, lift': { n: '9. 最大コンボ：打ち上げ・打ち上げ', tail: '打ち上げ2回', note: '↓＋Iで打ち上げ（1）、U、U、I（間欠泉ホップ）で再び打ち上げ（2）、U、U、Kで締め。' },
  '9. Max combo: lift, lift, bounce': { n: '9. 最大コンボ：打ち上げ・打ち上げ・バウンド', tail: '打ち上げ2回とバウンド1回', note: 'コンボの上限まで：↓＋Iで打ち上げ（1）、U、（U、）Iで再び打ち上げ（2）、ジャンプしてU、↓＋Kの急降下でバウンド（3）、K。' },
  '10. Max combo: lift, bounce, lift': { n: '10. 最大コンボ：打ち上げ・バウンド・打ち上げ', tail: '打ち上げ・バウンド・打ち上げ', note: '↓＋Iで打ち上げ（1）、U、ジャンプしてU、↓＋Kの急降下でバウンド（2）、U、Iで打ち上げ（3）、K。' },
  '9. Max combo: lift, bounce, lift': { n: '9. 最大コンボ：打ち上げ・バウンド・打ち上げ', tail: '打ち上げ・バウンド・打ち上げ', note: '↓＋Iで打ち上げ（1）、U、ジャンプしてU、↓＋K（流星膝）でバウンド（2）、U、I（エレベーターアッパー）で打ち上げ（3）、K。' },
  '7. Max combo: lift, lift, bounce': { n: '7. 最大コンボ：打ち上げ・打ち上げ・バウンド', tail: '打ち上げ2回とバウンド1回', note: 'コンボの上限まで：打ち上げ（1）、U、Iでもう一度打ち上げ（2）、そしてバウンド技で床に叩きつけて跳ね返らせ（3）、最後まで追撃。' },
  'Double possession: tail hook juggle': { n: '二重憑依：尻尾フックから空中追撃', tail: '', note: '悪魔憑依中に天使も呼ぶ（←←＋I）と二重憑依。翼と輪、角と尻尾。弱攻撃では止まらず、ガードはできず、近くの相手は焼かれる。→→＋K 尻尾フックで打ち上げ、U、U、K。' },
  'Tanaka: Rush Hour Kick': { n: '田中：ラッシュアワーキック', tail: '', note: '→→＋J：電車に向かって全力疾走し、飛び蹴りで打ち上げる（ガードの上からも大きく削る）。そのあと U、U、K。' },
  'Tanaka: wet floor finish': { n: '田中：濡れた床で締め', tail: '', note: 'U、U から →→↓＋J にキャンセル：濡れた床を滑り込んで足を払う（下段：しゃがみガードでしか防げない）。' },
  'Tanaka: spill and slide': { n: '田中：コーヒーとスライド', tail: '', note: '←←↓＋J でコーヒーをこぼして転ばせ、倒れている間に →→↓＋J で滑り込む（下段は倒れた相手に一度だけ届く）。' },
  'Devil: hell crawl juggle': { n: '悪魔：地獄這いから空中追撃', tail: '', note: '悪魔憑依で →→↓＋J：四つん這いで足元を裂いて打ち上げ、U、U、K。' },
  'Devil: claws and tail': { n: '悪魔：爪から尾払い', tail: '', note: '悪魔憑依で U、U から ←←↓＋J にキャンセル：尻尾で足元をなぎ払う。' },
  'Tanaka: office supplies': { n: '田中：文房具投げ', tail: '', note: '素の田中は遠くから：↓＋Uでペン、↓＋Jでホッチキス、空中でIを押すとマグカップを落とす。' },
  'Angel: double juggle': { n: '天使：二段打ち上げ', tail: '', note: '←←＋Iで天使を呼び、↓＋Iで打ち上げ、U、U、Iで再び打ち上げ、Kで締め。' },
  'Angel: triple juggle': { n: '天使：三段打ち上げ', tail: '', note: '天使憑依なら3回浮かせられる：↓＋I、U、U、Iで再び浮かせ、もう一度U、U、I、そしてK。' },
  'Angel: long air combo': { n: '天使：長い空中コンボ', tail: '', note: '空中では天使の連撃が長い（U、U、U、U）。ヒット中にWで翼の二段ジャンプ：打ち上げ、ジャンプ、U、U、U、U、W、U、U、K。' },
  "Punish U, U, U, U, K: Starburst": { n: "反撃 U、U、U、U、K：Starburst", tail: '', note: '' },
  "Punish U, U, U, U, K: Holy Thrust": { n: "反撃 U、U、U、U、K：Holy Thrust", tail: '', note: '' },
  "Punish U, U, U, U, K: Whirlpool Toss": { n: "反撃 U、U、U、U、K：Whirlpool Toss", tail: '', note: '' },
  "Punish U, U, U, U, K: Point-Blank Blast": { n: "反撃 U、U、U、U、K：Point-Blank Blast", tail: '', note: '' },
  "Guard U, U, U, U, K: Panic Shove (safe)": { n: "ガード U、U、U、U、K：Panic Shove（安全）", tail: '', note: '' },
  "Guard ← ← + K: Monkey Feint (safe)": { n: "ガード ←←+K：Monkey Feint（反撃不可）", tail: '', note: '' },
  "Guard → → + U: Crystal Shard (safe)": { n: "ガード →→+U：Crystal Shard（反撃不可）", tail: '', note: '' },
  "Punish → → + I: Falling Star": { n: "反撃 →→+I：Falling Star", tail: '', note: '' },
  "Punish → → + J: Psychic Lift": { n: "反撃 →→+J：Psychic Lift", tail: '', note: '' },
  "Punish → → + K: Spirit Fist": { n: "反撃 →→+K：Spirit Fist", tail: '', note: '' },
  "Guard ← ← + U: Orb Burst (safe)": { n: "ガード ←←+U：オーブ連射（安全）", tail: '', note: '' },
  "Punish ← ← + I: Triple Ray": { n: "反撃 ←←+I：Triple Ray", tail: '', note: '' },
  "Punish ← ← + J: Rune Lattice": { n: "反撃 ←←+J：魔紋の格子", tail: '', note: '' },
  "Punish ← ← + K: Crystal Net": { n: "反撃 ←←+K：水晶の網", tail: '', note: '' },
  "Guard → → + P + K: Crystal Storm (safe)": { n: "ガード →→+P+K：水晶の嵐（反撃不可）", tail: '', note: '' },
  "Punish → → + U: Rampart Charge (armor)": { n: "反撃 →→+U：Rampart Charge（アーマー）", tail: '', note: '' },
  "Punish → → + I: Judgement Thrust": { n: "反撃 →→+I：Judgement Thrust", tail: '', note: '' },
  "Counter → → + J: Crouching Slash": { n: "カウンター →→+J：Crouching Slash", tail: '', note: '' },
  "Punish → → + J: Crouching Slash": { n: "反撃 →→+J：Crouching Slash", tail: '', note: '' },
  "Punish → → + K: Crusader Leap": { n: "反撃 →→+K：Crusader Leap", tail: '', note: '' },
  "Punish ← ← + U: Shield Push Parry": { n: "反撃 ←←+U：盾の押し返し", tail: '', note: '' },
  "Punish ← ← + I: Riposte Parry": { n: "反撃 ←←+I：リポスト受け流し", tail: '', note: '' },
  "Counter ← ← + J: Aegis": { n: "カウンター ←←+J：Aegis", tail: '', note: '' },
  "Guard ← ← + J: Aegis (safe)": { n: "ガード ←←+J：イージス（安全）", tail: '', note: '' },
  "Punish ← ← + K: Floor Breaker": { n: "反撃 ←←+K：床割り盾", tail: '', note: '' },
  "Guard U + J: Sanctuary (safe)": { n: "ガード U+J：Sanctuary（反撃不可）", tail: '', note: '' },
  "Guard → → + U: Plate Throw (safe)": { n: "ガード →→+U：Plate Throw（反撃不可）", tail: '', note: '' },
  "Counter → → + I: Water Cannon": { n: "カウンター →→+I：Water Cannon", tail: '', note: '' },
  "Punish → → + I: Water Cannon": { n: "反撃 →→+I：Water Cannon", tail: '', note: '' },
  "_removed_ Counter → → + J: Pounce": { n: "カウンター →→+J：Pounce", tail: '', note: '' },
  "Punish → → + J: Pounce": { n: "反撃 →→+J：Pounce", tail: '', note: '' },
  "Punish → → + K: Claw Frenzy": { n: "反撃 →→+K：Claw Frenzy", tail: '', note: '' },
  "Counter ← ← + U: Water Bubble": { n: "カウンター ←←+U：Water Bubble", tail: '', note: '' },
  "Guard ← ← + U: Water Bubble (safe)": { n: "ガード ←←+U：Water Bubble（反撃不可）", tail: '', note: '' },
  "Counter ← ← + I: Geyser": { n: "カウンター ←←+I：Geyser", tail: '', note: '' },
  "Guard ← ← + I: Geyser (safe)": { n: "ガード ←←+I：間欠泉（安全）", tail: '', note: '' },
  "Punish ← ← + J: Shell Guard": { n: "反撃 ←←+J：Shell Guard", tail: '', note: '' },
  "Counter ← ← + K: Riptide": { n: "カウンター ←←+K：引き波", tail: '', note: '' },
  "Guard ← ← + K: Riptide": { n: "ガード ←←+K：引き波", tail: '', note: '' },
  "Guard U + J: Great Flood (safe)": { n: "ガード U+J：Great Flood（反撃不可）", tail: '', note: '' },
  "Counter → → + U: Fan the Hammer": { n: "カウンター →→+U：Fan the Hammer", tail: '', note: '' },
  "Punish → → + U: Fan the Hammer": { n: "反撃 →→+U：Fan the Hammer", tail: '', note: '' },
  "Guard → → + I: Quick Draw (safe)": { n: "ガード →→+I：Quick Draw（反撃不可）", tail: '', note: '' },
  "Guard → → + J: Roll Shot (safe)": { n: "ガード →→+J：Roll Shot（反撃不可）", tail: '', note: '' },
  "Counter → → + K: Jump Shot": { n: "カウンター →→+K：Jump Shot", tail: '', note: '' },
  "Punish → → + K: Jump Shot": { n: "反撃 →→+K：Jump Shot", tail: '', note: '' },
  "Counter ← ← + U: Dynamite": { n: "カウンター ←←+U：Dynamite", tail: '', note: '' },
  "Punish ← ← + U: Dynamite": { n: "反撃 ←←+U：Dynamite", tail: '', note: '' },
  "Counter ← ← + I: Make 'em Dance": { n: "カウンター ←←+I：Make 'em Dance", tail: '', note: '' },
  "Guard ← ← + I: Make 'em Dance (safe)": { n: "ガード ←←+I：Make 'em Dance（反撃不可）", tail: '', note: '' },
  "Guard ← ← + J: Backflip Shot (safe)": { n: "ガード ←←+J：Backflip Shot（反撃不可）", tail: '', note: '' },
  "Punish ← ← + K: Showdown": { n: "反撃 ←←+K：Showdown", tail: '', note: '' },
  "Guard U + J: High Noon (safe)": { n: "ガード U+J：High Noon（反撃不可）", tail: '', note: '' },
  "Guard → → + U: Business Card (safe)": { n: "ガード →→+U：Business Card（反撃不可）", tail: '', note: '' },
  "Punish → → + I: Briefcase Smash": { n: "反撃 →→+I：Briefcase Smash", tail: '', note: '' },
  "Counter → → + J: Rush Hour Tackle": { n: "カウンター →→+J：Rush Hour Tackle", tail: '', note: '' },
  "Punish → → + J: Rush Hour Tackle": { n: "反撃 →→+J：Rush Hour Tackle", tail: '', note: '' },
  "Counter → → + K: Sliding Dogeza": { n: "カウンター →→+K：Sliding Dogeza", tail: '', note: '' },
  "Punish → → + K: Sliding Dogeza": { n: "反撃 →→+K：Sliding Dogeza", tail: '', note: '' },
  "Counter ← ← + U: Hot Coffee": { n: "カウンター ←←+U：Hot Coffee", tail: '', note: '' },
  "Punish ← ← + U: Hot Coffee": { n: "反撃 ←←+U：Hot Coffee", tail: '', note: '' },
  "Punish ← ← + I: Angel Possession": { n: "反撃 ←←+I：Angel Possession", tail: '', note: '' },
  "Punish ← ← + J: Dogeza Uppercut": { n: "反撃 ←←+J：Dogeza Uppercut", tail: '', note: '' },
  "Punish ← ← + K: Devil Possession": { n: "反撃 ←←+K：Devil Possession", tail: '', note: '' },
  "Guard U + J: Deadline Rush (safe)": { n: "ガード U+J：Deadline Rush（反撃不可）", tail: '', note: '' },
  'Jesse charge: Dead-Eye': { n: 'ジェシーの溜め撃ち：デッドアイ', tail: '', note: '→→+Iを押し続ける：照準が合い、画面を貫く「デッドアイショット」。' },
  'Lyra mid-air: juggle': { n: 'ライラの空中技：追撃', tail: '持ち上げの紋、水晶の雨、星の柱、三角の爆発', note: '↓+Iで打ち上げ、空中追撃でU、U、Iで再打ち上げ、Kで締め。地上の連続技とは違う空中版（持ち上げの紋、水晶の雨、星の柱、三角の爆発）。' },
  '12. Crystal Smash (in the air)': { n: '12. クリスタルスマッシュ（空中）', tail: 'クリスタルスマッシュ', note: 'ジャンプして空中で→→+I：杖で巨大な水晶を真下に叩きつける（ダウン、約105ダメージ、どの距離でも）。' },
  '13. Shard Smash (in the air)': { n: '13. シャードスマッシュ（空中）', tail: 'シャードスマッシュ', note: 'ジャンプして空中で←←+K：杖を回して振り下ろし、水晶の欠片の束を叩きつける（バウンド、約105ダメージ、どの距離でも）。' },
  '14. Gravity Field orbs: Orb Burst': { n: '14. 重力領域のオーブ：オーブ連射', tail: '重力領域、オーブ連射', note: 'P+K：重力領域が広がり、10秒間3つのオーブが周りを回る。←←+U：オーブ連射は各オーブから光線を放つ（パワーアップなしなら杖の先から1本）。' },
  '8. Staff Ram: launch': { n: '8. 杖の捨て身突進：打ち上げ', tail: '杖の突進、魔紋、水晶、三角の爆発', note: '↓+P+K（ガードゲージ35%）：捨て身の杖突き。最初のフレームからアーマー付きで、杖で突き飛ばして打ち上げる。そのあとU、U、K。' },
  '9. Gravity Field, then Psychic Lift': { n: '9. 重力領域、そしてサイキックリフト', tail: '重力領域、サイキックリフト、魔紋、水晶、三角の爆発', note: 'P+K（1ゲージ）：杖を掲げて重力の領域が広がる。10秒間、中にいる相手は半分ほどの速さでしか動けない。長い溜めの間に攻撃を受けると中断される。そのあと→→+J、U、U、K。' },
  '10. Prism Barrage: Lv2': { n: '10. プリズムバラージ（Lv2）', tail: 'プリズムバラージ', note: '←←+P+K（2ゲージ）：杖を高く掲げ、6つの水晶が次々と降り注ぐ。最後の1発で倒れる。発動中は無敵。' },
  '11. Crystal Storm: Lv3': { n: '11. クリスタルストーム（Lv3）', tail: 'クリスタルストーム', note: '→→+P+K（3ゲージ）：杖を頭上で回し、四方から水晶が降り注ぎ、最後に巨大な水晶。発動中は無敵。' },
  'Aldric mid-air: juggle': { n: 'アルドリックの空中技：追撃', tail: '盾持ち上げ、剣上げ、昇天、裁きの十字', note: '↓+Iで打ち上げ、空中追撃でU、U、Iで再打ち上げ、Kで締め。地上の連続技とは違う空中版（盾持ち上げ、剣上げ、昇天、裁きの十字）。' },
  'Aldric mid-air: jumping': { n: 'アルドリックの空中技：ジャンプ', tail: '空中斬り、空中盾打ち、剣輪連撃、急降下の光', note: '↓+Iで打ち上げ、W で追ってジャンプし、空中でU、U、I、K（空中斬り、空中盾打ち、剣輪連撃、急降下の光）。' },
  'Kappa mid-air: juggle': { n: 'カッパの空中技：追撃', tail: 'かき上げ、くちばし突き、間欠泉ジャンプ、甲羅砲弾', note: '↓+Iで打ち上げ、空中追撃でU、U、Iで再打ち上げ、Kで締め。地上の連続技とは違う空中版（かき上げ、くちばし突き、間欠泉ジャンプ、甲羅砲弾）。' },
  'Kappa mid-air: jumping': { n: 'カッパの空中技：ジャンプ', tail: '空中かき、空中つつき、雨の爪、滝下り', note: '↓+Iで打ち上げ、W で追ってジャンプし、空中でU、U、I、K（空中かき、空中つつき、雨の爪、滝下り）。' },
  'Jesse mid-air: juggle': { n: 'ジェシーの空中技：追撃', tail: '追い撃ち、二丁追い撃ち、コイン撃ち、六連発フィナーレ', note: '↓+Iで打ち上げ、空中追撃でU、U、Iで再打ち上げ、Kで締め。地上の連続技とは違う空中版（追い撃ち、二丁追い撃ち、コイン撃ち、六連発フィナーレ）。' },
  'Jesse mid-air: jumping': { n: 'ジェシーの空中技：ジャンプ', tail: '空中射撃、空中二丁撃ち、空中ファニング、急降下連射', note: '↓+Iで打ち上げ、W で追ってジャンプし、空中でU、U、I、K（空中射撃、空中二丁撃ち、空中ファニング、急降下連射）。' },
  'Tanaka mid-air: juggle': { n: '田中の空中技：追撃', tail: 'カバン上げ、ネクタイ鞭、エレベーターアッパー、書類嵐キック', note: '↓+Iで打ち上げ、空中追撃でU、U、Iで再打ち上げ、Kで締め。地上の連続技とは違う空中版（カバン上げ、ネクタイ鞭、エレベーターアッパー、書類嵐キック）。' },
  'Tanaka mid-air: jumping': { n: '田中の空中技：ジャンプ', tail: '空中カバン、空中ネクタイ、空中書類嵐、カバン隕石', note: '↓+Iで打ち上げ、W で追ってジャンプし、空中でU、U、I、K（空中カバン、空中ネクタイ、空中書類嵐、カバン隕石）。' },
  'Lyra string: U, U, K': { n: 'ライラの連続技：U、U、K', tail: '', note: 'U、Uのあと K：星座の爆発。' },
  'Aldric string: low launcher': { n: 'アルドリックの連携：下段の打ち上げ', tail: '剣上げ、剣上げ、裁きの斬り', note: 'U、続けて↓+I：下段の斬りで浮かせ、そのまま空中追撃のU、U、K（剣上げ・剣上げ・裁きの斬り）。↓+Kなら足を払って転ばせる。' },
  'Aldric string: U, U, K': { n: 'アルドリックの連続技：U、U、K', tail: '', note: 'U、Uのあと K：城壁崩し。' },
  'Kappa string: low launcher': { n: 'カッパの連携：下段の打ち上げ', tail: 'かき上げ、くちばし突き、甲羅砲弾', note: 'U、続けて↓+I：下段の「浮上かき」で打ち上げ、そのまま空中追撃のU、U、K（かき上げ・くちばし突き・甲羅砲弾）。↓+Kなら下段で転ばせる。' },
  'Kappa string: U, U, K': { n: 'カッパの連続技：U、U、K', tail: '', note: 'U、Uのあと K：渦巻き引っかき。' },
  'Jesse string: U, U, K': { n: 'ジェシーの連続技：U、U、K', tail: '', note: 'U、Uのあと K：ファニング・フィナーレ。' },
  'Tanaka string: U, U, K': { n: '田中の連続技：U、U、K', tail: '', note: 'U、Uのあと K：締め切りダッシュ。必死に押しのけて逃げる。' },
  'Lyra string: five hits': { n: 'ライラの連続技：5ヒット', tail: '紋の火花、水晶の針、床の紋、星の爆発', note: 'U、U、U、U、そしてK：ライラだけの5ヒット連続技（紋の火花、水晶の針、床の紋、星の爆発）。' },
  'Lyra string: launcher': { n: 'ライラの連続技：打ち上げ', tail: '浮遊の紋、持ち上げの紋、水晶の雨、重力落とし', note: '↓＋Kで打ち上げ、ライラだけの空中追撃 U、U、K（浮遊の紋、持ち上げの紋、水晶の雨、重力落とし）。' },
  'Aldric string: five hits': { n: 'アルドリックの連続技：5ヒット', tail: '盾打ち、斬り上げ、振り下ろし、聖なる突き', note: 'U、U、U、U、そしてK：アルドリックだけの5ヒット連続技（盾打ち、斬り上げ、振り下ろし、聖なる突き）。' },
  'Aldric string: launcher': { n: 'アルドリックの連続技：打ち上げ', tail: '剣上げ、盾持ち上げ、剣上げ、裁きの斬り', note: 'U、Uのあと Iで打ち上げ、アルドリックだけの空中追撃 U、U、K（剣上げ、盾持ち上げ、剣上げ、裁きの斬り）。' },
  'Kappa string: five hits': { n: 'カッパの連続技：5ヒット', tail: '裏爪、くちばし噛み、二連かき、渦巻き投げ', note: 'U、U、U、U、そしてK：カッパだけの5ヒット連続技（裏爪、くちばし噛み、二連かき、渦巻き投げ）。' },
  'Kappa string: launcher': { n: 'カッパの連続技：打ち上げ', tail: '爪かき上げ、かき上げ追撃、くちばし突き、甲羅砲弾', note: 'U、Uのあと Iで打ち上げ、カッパだけの空中追撃 U、U、K（爪かき上げ、かき上げ追撃、くちばし突き、甲羅砲弾）。' },
  'Jesse string: five hits': { n: 'ジェシーの連続技：5ヒット', tail: '二発目、クロスドロー、回転撃ち、至近距離の一撃', note: 'U、U、U、U、そしてK：ジェシーだけの5ヒット連続技（二発目、クロスドロー、回転撃ち、至近距離の一撃）。' },
  'Jesse string: launcher': { n: 'ジェシーの連続技：打ち上げ', tail: 'スカイショット、追い撃ち、二丁追い撃ち、とどめの一発', note: 'U、Uのあと Iで打ち上げ、ジェシーだけの空中追撃 U、U、K（スカイショット、追い撃ち、二丁追い撃ち、とどめの一発）。' },
  'Tanaka string: five hits': { n: '田中の連続技：5ヒット', tail: 'カバン振り、ネクタイ鞭、肩当て、通勤キック', note: 'U、U、U、U、そしてK：田中だけの5ヒット連続技（カバン振り、ネクタイ鞭、肩当て、通勤キック）。' },
  'Tanaka string: launcher': { n: '田中の連続技：打ち上げ', tail: 'カバンアッパー、カバン上げ、ネクタイ鞭、机落としかかと', note: 'U、Uのあと Iで打ち上げ、田中だけの空中追撃 U、U、K（カバンアッパー、カバン上げ、ネクタイ鞭、机落としかかと）。' },
  "7. Make 'em Dance": { n: '7. 踊らせ撃ち', tail: 'ダンス、追い撃ち、二丁追い撃ち、とどめの一発', note: '←←+I：足元を撃ちまくり、最後の一発でその場で踊らせる（気絶）。↓+Iのスカイショット、追い撃ち・二丁追い撃ち・とどめの一発。' },
  '1. Sky Shot': { n: '1. スカイショット', tail: 'スカイショット、追い撃ち、二丁追い撃ち、とどめの一発', note: '↓+Iで上へ撃って浮かせ、そのまま撃ち続けて空中にとどめる：追い撃ち・二丁追い撃ち・とどめの一発。' },
  '7. Claw Frenzy': { n: '7. 狂乱の爪', tail: '', note: '→→+K：奇声とともに爪を振り乱す連撃。' },
  '3. Pounce': { n: '3. 飛びかかり', tail: '飛びかかり、引っかき、かき上げ追撃、二連かき、狂乱の締め', note: '→→+J：野生の獣のように飛びかかってしがみつき、3回引っかいて蹴り上げる。かき上げ追撃・二連かき・狂乱の締め。' },
  '1. Upward Rake': { n: '1. 爪かき上げ', tail: 'かき上げ追撃、二連かき、狂乱の締め', note: '至近距離で↓+I：爪で上へかき上げて浮かせる。かき上げ追撃・二連かき・狂乱の締め。' },
  '1. Claw Uppercut': { n: '1. 爪アッパー（旧）', tail: 'かき上げ追撃、二連かき、狂乱の締め', note: '至近距離で↓+I：爪のアッパー。かき上げ追撃・二連かき・狂乱の締め。' },
  '2. Water Bubble stun': { n: '2. 水玉で気絶', tail: '気絶、爪アッパー、かき上げ追撃、二連かき、狂乱の締め', note: '←←+Uで水玉を投げ、はじけると相手はずぶ濡れで目を回す。↓+I、かき上げ追撃・二連かき・狂乱の締め。' },
  '3. Belly Slide': { n: '3. 腹すべり', tail: 'かき上げ追撃、二連かき、狂乱の締め', note: '→→+Jで腹ばいに滑り込み、足元から浮かせる。かき上げ追撃・二連かき・狂乱の締め。' },
  '4. Whirlpool Toss': { n: '4. 渦巻き投げ', tail: '投げ、かき上げ追撃、二連かき、狂乱の締め', note: 'Kでつかみ（ガード不能）、頭越しに宙へ投げる。かき上げ追撃・二連かき・狂乱の締め。' },
  '5. Geyser': { n: '5. 間欠泉', tail: '間欠泉、かき上げ追撃、二連かき、狂乱の締め', note: '←←+I：相手の足元から水柱が噴き上がる。かき上げ追撃・二連かき・狂乱の締め。' },
  '6. Plate Throw': { n: '6. 皿投げ', tail: '', note: '→→+U：頭の皿が回転しながら飛び、戻ってくる。' },
  '7. Tsuppari Rush': { n: '7. つっぱり連打', tail: '', note: '→→+K：相撲のつっぱり（爪）の連打。' },
  '8. Great Flood (super)': { n: '8. 大洪水（超必殺技）', tail: '', note: 'MP満タンでU+J：大波が押し寄せ、8秒間ステージが水没。カッパは速く泳ぎ攻撃も速くなり、相手は動きも攻撃も遅くなる。泳いで近づき U、U、U、U、K で投げ上げ、U、U、K で締め。' },
  '1. Gun Butt Upper': { n: '1. 銃床アッパー', tail: '追い撃ち、二丁追い撃ち、とどめの一発', note: '至近距離で↓+I：銃床で殴り上げる。追い撃ち・二丁追い撃ち・とどめの一発。' },
  '2. Dynamite': { n: '2. ダイナマイト', tail: '爆発、追い撃ち、二丁追い撃ち、とどめの一発', note: '←←+Uで火のついたダイナマイトを投げ、爆発で宙へ。追い撃ち・二丁追い撃ち・とどめの一発。' },
  '3. Showdown': { n: '3. 決闘', tail: '早撃ち、追い撃ち、二丁追い撃ち、とどめの一発', note: '←←+K：ホルスターに手をかけて待つ。正面からのクナイ斬りより先に抜く。追い撃ち・二丁追い撃ち・とどめの一発。' },
  '4. Jump Shot': { n: '4. ジャンプショット', tail: '', note: '→→+Kで前に跳んで下へ3発撃ち、そのまま連続技へ：U、U、Iで打ち上げ、空中射撃で締める。' },
  '5. Fan the Hammer': { n: '5. ファニング', tail: '', note: '→→+U：中距離への6連射。' },
  '6. Quick Draw': { n: '6. 早撃ち', tail: '', note: '→→+Iの電光石火の一発でよろめかせ、そのまま連続技へ：U、U、Iで打ち上げ、空中射撃で締める。' },
  '7. Ricochet': { n: '7. 跳弾', tail: '', note: '←←+I：床を撃ち、跳ね返った弾が相手に当たる。' },
  '8. High Noon (super)': { n: '8. 真昼の決闘（超必殺技）', tail: '', note: 'MP満タンでU+J：瞬く間に6発、最後の一発でダウン。' },
  '1. Sliding Dogeza': { n: '1. 滑り土下座', tail: '滑り土下座、掌底、肘、回し蹴り', note: '→→+K：床に伏して滑り込む下段攻撃で打ち上げ。掌底・肘・回し蹴り。' },
  '2. Hot Coffee': { n: '2. 熱いコーヒー', tail: 'やけど、打ち上げ、掌底、肘、回し蹴り', note: '←←+Uで熱いコーヒーをぶちまけて気絶。↓+I、掌底・肘・回し蹴り。' },
  '3. Rush Hour Tackle': { n: '3. 満員電車タックル', tail: 'タックル、掌底、肘、回し蹴り', note: '→→+J：終電に駆け込む勢いで突っ込み、浮かせる。掌底・肘・回し蹴り。' },
  '4. Angel Possession: Holy Ascension': { n: '4. 天使憑依：聖なる昇天', tail: '聖なる昇天、羽根上げ、翼打ち、天使の輪キック', note: '←←+I：小さな天使が飛び込み（頭に天使の輪）。→→+Kの聖なる昇天で光の翼とともに上昇。掌底・肘・回し蹴り。' },
  '5. Angel: Halo Fist stun': { n: '5. 天使：光輪の拳で気絶', tail: '光輪の拳、打ち上げ、羽根上げ、翼打ち、天使の輪キック', note: '天使憑依中は拳が光る。→→+Iの「光輪の拳」で気絶させ、一歩下がる。↓+Iから空中追撃。' },
  '6. Devil Possession: Demon Uppercut': { n: '6. 悪魔憑依：悪魔のアッパー', tail: '悪魔のアッパー、掌底、肘、回し蹴り', note: '←←+K：小さな悪魔が乗り移る（赤いツノ）。→→+Kで炎の悪魔アッパー。掌底・肘・回し蹴り。' },
  '7. Devil: Hell Chain lure': { n: '7. 悪魔：地獄の鎖で引き寄せ', tail: '鎖、地獄の爪、角の頭突き、地獄門アッパー、爪上げ、角の頭突き、地獄キック', note: '悪魔憑依中は獣のように低く構える。←←+Jの「地獄の鎖」で引き寄せ、U、U、Iから空中追撃。' },
  '8. Devil: Soul Drain': { n: '8. 悪魔：魂吸い', tail: '', note: '悪魔憑依中：←←+Kでつかみ（ガード不能）、魂を吸い取る。' },
  '1. Judgement Thrust': { n: '1. 裁きの突き', tail: '剣上げ、剣上げ、光輪の斬り', note: '→→+I：重い溜めから画面を突き抜ける突きで浮かせる。剣上げ・剣上げ・光輪の斬り。' },
  '2. Crouching Slash': { n: '2. しゃがみ斬り', tail: 'しゃがみ斬り、剣上げ、剣上げ、光輪の斬り', note: '→→+J：低く構えて画面の4/10まで突進し、足元へ斬り下ろしてバウンド。剣上げ・剣上げ・光輪の斬り。' },
  '3. Crusader Leap': { n: '3. 聖戦の跳躍', tail: '跳躍バウンド、剣上げ、剣上げ、光輪の斬り', note: '→→+K：重い跳躍から剣ごと落下し、相手がバウンド。剣上げ・剣上げ・光輪の斬り。' },
  '4. Rising Parry': { n: '4. 受け流しから突き上げ', tail: '突き上げ、剣上げ、剣上げ、光輪の斬り', note: '←←+K：しゃがんで下段蹴りを8フレ目から受け流し、下から突き上げて浮かせる。剣上げ・剣上げ・光輪の斬り。' },
  '5. Riposte Parry': { n: '5. 受け流しからリポスト', tail: 'リポスト', note: '←←+I：5フレ目から受け流し、ダメージを与えて吹き飛ばすリポスト。' },
  '6. Rampart Charge, Crusader Leap': { n: '6. 城壁突撃から聖戦の跳躍', tail: '城壁の一撃、跳躍のダウン追い打ち', note: '→→+Uを遠くから押し続ける：怒りの盾突撃で叩き伏せ、→→+Kの跳躍で倒れた相手に落ちる。' },
  '7. Aegis': { n: '7. イージス', tail: '', note: '←←+J：少しの詠唱（その間はカウンターを受ける）の後、光のドームが4秒間どの方向の攻撃も止め、張ったまま自由に動いて攻撃もできる。ダメージは4分の1だけ通りガードが削られ、終わるとガードゲージは半分になる。' },
  '8. Sanctuary (super)': { n: '8. 聖域（超必殺技）', tail: '', note: 'MP満タンでU+J：光の翼、そしてドームが相手を捕らえて焼き、その間に体力とガードが回復。' },
  '9. Push Parry': { n: '9. 盾の押し返し', tail: '盾の押し返し', note: '←←+U：5フレ目から受け流し、盾で押して相手を突き放す（ダメージなし）。' },
  '1. Glyph Trip: one juggle': { n: '1. 躓きの紋：1回打ち上げ', tail: '浮遊の紋、霊の紋、力の押し出し', note: '少し離れて（ステージの4分の1以上）↓+K：足元に紋が開いて打ち上げる。浮遊の紋・霊の紋・力の押し出し。' },
  '1. Glyph Trip: two juggles': { n: '1. 躓きの紋：2回打ち上げ', tail: 'ルーン弾、浮遊、ルーン弾、ルーン連鎖、三位一体の炸裂', note: '足元の紋で打ち上げ、ルーン弾、→→+Jの浮遊で再び浮かせる。ルーン弾、ルーン連鎖、Kの三位一体の炸裂。' },
  '2. Psychic Lift: one juggle': { n: '2. 念動浮上：1回打ち上げ', tail: '浮遊の紋、霊の紋、力の押し出し', note: '画面の端から：足元に光の輪、光の柱が相手を持ち上げて引き寄せる。紋・霊の紋・押し出し。' },
  '2. Psychic Lift: two juggles': { n: '2. 念動浮上：2回打ち上げ', tail: '昇る星、浮遊の紋、霊の紋、力の押し出し', note: '浮上、浮遊の紋のあとIの昇る星で再び持ち上げ、紋・霊の紋・押し出し。' },
  '3. Falling Star: one juggle': { n: '3. 落ちる星：1回打ち上げ', tail: '浮遊の紋、霊の紋、力の押し出し', note: '巨大な水晶が落ちてきて相手を手前にバウンドさせる。紋・霊の紋・押し出し。' },
  '3. Falling Star: Spirit Fist finish': { n: '3. 落ちる星：霊気の拳で締め', tail: '落ちる星、浮遊の紋、霊の紋、霊気の拳', note: '星でバウンドさせ、浮遊の紋・霊の紋、→→+Kの霊気の拳で突き飛ばす。' },
  '3. Falling Star: two juggles': { n: '3. 落ちる星：2回打ち上げ', tail: '落ちる星、浮遊の紋、霊の紋、力の押し出し', note: '浮遊の紋のあと→→+Iをもう一度：二つ目の星で再バウンド、紋・霊の紋・押し出し。' },
  '4. Triple Ray: one juggle': { n: '4. 三連光線：1回打ち上げ', tail: '打ち上げ、浮遊の紋、霊の紋、力の押し出し', note: '三本の光線を同時に放ち、三本目で気絶（打ち上げに数えない）。←←+Iのあと↓+K、紋・霊の紋・押し出し。' },
  '4. Triple Ray: two juggles': { n: '4. 三連光線：2回打ち上げ', tail: '打ち上げ、昇る星、空中の紋、空中押し出し', note: '三連光線で気絶、↓+K、浮遊の紋、昇る星で再び持ち上げ、ジャンプして空中の紋・空中押し出し。' },
  '5. Counter Gravity Well: stun combo': { n: '5. カウンター重力井戸：気絶コンボ', tail: '三連光線、浮遊の紋、念動流星', note: '重力の紋が相手の技の出がかりを押し潰す（カウンターは通常ヒット：リラは+9）。←←+Iの三連光線にキャンセルして気絶させ、U、I。' },
  '5. Counter Gravity Well: stun, then a juggle': { n: '5. カウンター重力井戸：気絶から打ち上げ', tail: '三連光線、打ち上げ、浮遊の紋、念動流星、力の押し出し', note: 'カウンターの重力井戸を←←+Iの三連光線にキャンセルして気絶させ、↓+Kで打ち上げ。浮遊の紋、I：念動流星でもう一度浮かせ、K：力の押し出し。' },
  '6. Ground trap: one juggle': { n: '6. 強オーブ：1回打ち上げ', tail: 'オーブ光線、浮遊の紋、霊の紋、力の押し出し', note: '←←+Jで強オーブを3つ召喚。次の攻撃ごとに1つが光線を放つ。念動浮上、紋・霊の紋・押し出し。' },
  '6. Air trap: two juggles': { n: '6. 長オーブ：2回打ち上げ', tail: 'オーブ光線、昇る星、浮遊の紋、霊の紋、力の押し出し', note: '←←+Kで長持ちするオーブを5つ召喚し、攻撃のたびに光線。念動浮上、紋、昇る星、紋・霊の紋・押し出し。' }
};
const ALDRIC_DEMOS = [
  { name: '1. Judgement Thrust', cpu: { min: 140, max: 320 }, tail: 'sword lift, blade lift, halo cleave', ax: 260, bx: 520,
    note: '→ → + I: a slow, heavy wind-up, then a lunge across the stage that lifts them. Sword lift, blade lift, halo cleave.',
    steps: [S('→ → + I', 'start', { btn: 'hp', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '2. Crouching Slash', cpu: { min: 0, max: 150 }, tail: 'crouching slash, sword lift, blade lift, halo cleave', ax: 340, bx: 480,
    note: '→ → + J: he drops low and rushes up to four tenths of the stage, slashing down at their legs. It bounces them. Sword lift, blade lift, halo cleave.',
    steps: [S('→ → + J', 'start', { btn: 'lk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '3. Crusader Leap', cpu: { min: 150, max: 330 }, tail: 'leap bounce, sword lift, blade lift, halo cleave', ax: 260, bx: 520,
    note: '→ → + K: a heavy leap, then he crashes down sword-first and they bounce. Sword lift, blade lift, halo cleave.',
    steps: [S('→ → + K', 'start', { btn: 'hk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '4. Rising Parry', cpu: { parry: true }, tail: 'rising strike, sword lift, blade lift, halo cleave', ax: 400, bx: 500, dummy: { at: 2, inp: { btn: 'lk' } },
    note: '← ← + K: crouch and parry their low kick from the 8th frame and strike up under them: it launches. Sword lift, blade lift, halo cleave.',
    steps: [S('← ← + K', 'start', { btn: 'hk', bb: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '5. Riposte Parry', cpu: { parry: true }, tail: 'riposte', ax: 400, bx: 500, dummy: { at: 0, inp: { btn: 'hp' } },
    note: '← ← + I: parry from the 5th frame and answer with a riposte that hurts and knocks them away.',
    steps: [S('← ← + I', 'start', { btn: 'hp', bb: true })] },
  { name: '6. Rampart Charge, Crusader Leap', cpu: { min: 160, max: 280 }, tail: 'rampart slam, crusader leap ground hit', ax: 340, bx: 600,
    note: 'Hold → → + U from far away: he builds into a raging shield charge and slams them flat. → → + K: the leap crashes down on them while they lie there.',
    steps: [S('→ → + U', 'start', { btn: 'lp', ff: true, holdFor: 70 }), S('→ → + K', 'ground', { btn: 'hk', ff: true, far: true })] },
  { name: '7. Aegis', tail: '', ax: 400, bx: 500, dummy: { at: 14, inp: { btn: 'hp' } },
    note: '← ← + J: after a short cast (it can be countered), a dome of light stops everything from any side for four seconds, and he moves and attacks freely inside it. Hits do a quarter of their damage and wear his guard; when it ends, his guard meter drops to half.',
    steps: [S('← ← + J', 'start', { btn: 'lk', bb: true })] },
  { name: '8. Sanctuary (super)', cpu: { min: 0, max: 200, meter: true }, tail: '', ax: 380, bx: 520,
    note: 'U + J with full MP: wings of light, then a dome that holds and burns them while he heals and his guard refills.',
    steps: [S('U + J', 'start', { btn: 'hp', sup: true })] },
  { name: '9. Push Parry', cpu: { parry: true }, tail: 'shield shove', ax: 400, bx: 500, dummy: { at: 0, inp: { btn: 'hp' } },
    note: '← ← + U: parry from the 5th frame and shove them away with the shield, unhurt.',
    steps: [S('← ← + U', 'start', { btn: 'lp', bb: true })] },
  { name: '10. Max combo: lift, lift, bounce', cpu: { min: 0, max: 100 }, tail: 'blade lift, sword lift, Ascension, Crouching Slash, cross of judgement', ax: 400, bx: 480,
    note: 'The most a combo allows: ↓ + I lifts them (1), U, U, I: Ascension lifts them again (2), → → + J: Crouching Slash bounces them (3), K.',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('→ → + J', 'cancel', { btn: 'lk', ff: true }), S('K', 'air', { btn: 'hk' })] },
  { name: '11. Max combo: bounce, bounce', cpu: { min: 0, max: 100 }, tail: 'blade lift, sword lift, Crouching Slash, blade lift, cross of judgement', ax: 330, bx: 520,
    note: '→ → + K: Crusader Leap bounces them (1), U, U, then → → + J: Crouching Slash bounces them again (2), U, K.',
    steps: [S('→ → + K', 'start', { btn: 'hk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('→ → + J', 'cancel', { btn: 'lk', ff: true }), S('U', 'air', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Aldric string: five hits', tail: 'shield bash, rising slash, overhead cleave, holy thrust', ax: 380, bx: 490,
    note: 'U, U, U, U, then K: Aldric’s own five-hit string (shield bash, rising slash, overhead cleave, holy thrust).',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Aldric string: launcher', cpu: { min: 0, max: 100 }, tail: 'ascending shield, blade lift, sword lift, judgement cleave', ax: 380, bx: 490,
    note: 'U, U, then I: the signature launcher; then Aldric’s own juggle: U, U, K (ascending shield, blade lift, sword lift, judgement cleave).',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Aldric string: low launcher', cpu: { min: 0, max: 100 }, tail: 'blade lift, sword lift, judgement cleave', ax: 380, bx: 490,
    note: 'U, then ↓ + I: a low cleave that lifts them, then the juggle: U, U, K (blade lift, sword lift, judgement cleave). ↓ + K instead trips them.',
    steps: [S('U', 'start', { btn: 'lp' }), S('↓ + I', 'chain', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Aldric string: U, U, K', tail: '', ax: 390, bx: 480,
    note: 'U, U, then K: Bulwark Breaker.',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Aldric mid-air: juggle', tail: 'blade lift, sword lift, ascension, cross of judgement', ax: 400, bx: 480,
    note: 'Launch with ↓ + I, then in the juggle: U, U, I relaunches and K finishes — the aerial versions, different from the ground string (blade lift, sword lift, ascension, cross of judgement).',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Aldric mid-air: jumping', tail: 'air slash, air shield bash, blade halo flurry, plunging light', ax: 400, bx: 480,
    note: 'Launch with ↓ + I, jump after them (W), then U, U, I, K in the air (air slash, air shield bash, blade halo flurry, plunging light).',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('W', 'jump', { up: true }), S('U', 'airHit', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  // punishes: their technique (played by a mirror) is countered during its tell, or guarded and then punished — or it's safe
  { name: "Punish U, U, U, U, K: Holy Thrust", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: { at: 4, steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })], guardAfter: true },
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 180}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Punish → → + U: Rampart Charge (armor)", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "lp", "holdFor": 40}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 180}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Punish → → + I: Judgement Thrust", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "hp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 180}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Counter → → + J: Crouching Slash", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: {"at": 4, "inp": {"ff": true, "btn": "lk", "holdFor": 40}, "guardAfter": true},
    steps: [S("U", "counterTell", {"btn": "lp"})] },
  { name: "Punish → → + J: Crouching Slash", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "lk", "holdFor": 40}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 180}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Punish → → + K: Crusader Leap", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "hk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 180}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Punish ← ← + U: Shield Push Parry", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "lp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 180}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Punish ← ← + I: Riposte Parry", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "hp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 180}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Counter ← ← + J: Aegis", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: {"at": 4, "inp": {"bb": true, "btn": "lk"}, "guardAfter": true},
    steps: [S("U", "counterTell", {"btn": "lp"})] },
  { name: "Guard ← ← + J: Aegis (safe)", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "lk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] }, /* (the dome stays up four seconds and he can attack from it: nothing to punish) */
  { name: "Punish ← ← + K: Floor Breaker", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "hk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 180}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Guard U + J: Sanctuary (safe)", vs: 'self', bMeter: 100, tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"sup": true, "btn": "hp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] },
];
const KAPPA_DEMOS = [
  { name: '1. Upward Rake', cpu: { min: 0, max: 100 }, tail: 'rake lift, double rake, frenzy finish', ax: 400, bx: 480,
    note: 'Up close, ↓ + I rakes upward and lifts them. Rake lift, double rake, frenzy finish.',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '2. Water Bubble stun', cpu: { min: 160, max: 420 }, tail: 'stun, rake lift, double rake, frenzy finish', ax: 300, bx: 520,
    note: '← ← + U lobs a bubble; it bursts and leaves them dizzy and dripping. ↓ + I, then rake lift, double rake, frenzy finish.',
    steps: [S('← ← + U', 'start', { btn: 'lp', bb: true }), S('↓ + I', 'stun', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '3. Pounce', cpu: { min: 120, max: 300 }, tail: 'pounce, rakes, rake lift, double rake, frenzy finish', ax: 280, bx: 520,
    note: '→ → + J: he pounces like a wild animal, latches on and rakes three times, then kicks off them into the air. Rake lift, double rake, frenzy finish.',
    steps: [S('→ → + J', 'start', { btn: 'lk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '4. Whirlpool Toss', cpu: { min: 0, max: 80 }, tail: 'toss, rake lift, double rake, frenzy finish', ax: 400, bx: 470,
    note: 'K grabs them (it can’t be guarded) and swings them over his head into the air. Rake lift, double rake, frenzy finish.',
    steps: [S('K', 'start', { btn: 'hk' }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '5. Geyser', cpu: { min: 120, max: 260 }, tail: 'geyser, rake lift, double rake, frenzy finish', ax: 340, bx: 500,
    note: '← ← + I: a column of water bursts up under them. Rake lift, double rake, frenzy finish.',
    steps: [S('← ← + I', 'start', { btn: 'hp', bb: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '6. Plate Throw', tail: '', ax: 260, bx: 560,
    note: '→ → + U: the dish on his head flies out spinning and comes back.',
    steps: [S('→ → + U', 'start', { btn: 'lp', ff: true })] },
  { name: '7. Claw Frenzy', tail: '', ax: 360, bx: 480,
    note: '→ → + K: a wild, screeching flurry of claws.',
    steps: [S('→ → + K', 'start', { btn: 'hk', ff: true })] },
  { name: '8. Great Flood (super)', cpu: { min: 0, max: 300, meter: true }, tail: '', ax: 300, bx: 520,
    note: 'U + J with full MP: a great wave floods the stage for eight seconds. The kappa swims fast and attacks faster; they wade, slow to move and slow to attack. Then swim in: U, U, U, U, K throws them up, and U, U, K finishes.',
    steps: [S('U + J', 'start', { btn: 'hp', sup: true }), S('U', 'punish', { btn: 'lp', reach: 95 }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '9. Max combo: lift, lift', cpu: { min: 0, max: 100 }, tail: 'rake lift, beak peck, Geyser Hop, shell cannonball', ax: 400, bx: 480,
    note: '↓ + I lifts them (1), U, U, I: Geyser Hop lifts them again (2), K finishes.',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '10. Max combo: lift, bounce, lift', cpu: { min: 0, max: 100 }, tail: 'rake lift, air rake, Belly Flop, rake lift, Geyser Hop, shell cannonball', ax: 400, bx: 480,
    note: '↓ + I lifts them (1), U, jump, U, ↓ + K: Belly Flop bounces them (2), U, I: Geyser Hop lifts them (3), K.',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('W', 'jump', { up: true }), S('U', 'airHit', { btn: 'lp' }), S('↓ + K', 'chain', { btn: 'hk', down: true }), S('U', 'air', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Kappa string: five hits', tail: 'backhand claw, beak bite, double rake, whirlpool toss', ax: 410, bx: 480,
    note: 'U, U, U, U, then K: Kappa’s own five-hit string (backhand claw, ankle bite, tail sweep, whirlpool toss).',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Kappa string: launcher', cpu: { min: 0, max: 100 }, tail: 'upward rake, rake lift, beak peck, shell cannonball', ax: 410, bx: 480,
    note: 'U, U, then I: the signature launcher; then Kappa’s own juggle: U, U, K (upward rake, rake lift, beak peck, shell cannonball).',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Kappa string: low launcher', cpu: { min: 0, max: 100 }, tail: 'rake lift, beak peck, shell cannonball', ax: 380, bx: 490,
    note: 'U, then ↓ + I: Surfacing Rake, a low launcher, then the juggle: U, U, K (rake lift, beak peck, shell cannonball). ↓ + K instead trips them with a low.',
    steps: [S('U', 'start', { btn: 'lp' }), S('↓ + I', 'chain', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Kappa string: U, U, K', tail: '', ax: 410, bx: 480,
    note: 'U, U, then K: Whirlpool Rake.',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Kappa mid-air: juggle', tail: 'rake lift, beak peck, geyser hop, shell cannonball', ax: 400, bx: 480,
    note: 'Launch with ↓ + I, then in the juggle: U, U, I relaunches and K finishes — the aerial versions, different from the ground string (rake lift, beak peck, geyser hop, shell cannonball).',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Kappa mid-air: jumping', tail: 'air rake, air peck, rain claws, waterfall dive', ax: 400, bx: 480,
    note: 'Launch with ↓ + I, jump after them (W), then U, U, I, K in the air (air rake, air peck, rain claws, waterfall dive).',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('W', 'jump', { up: true }), S('U', 'airHit', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Riptide: drag them in, then the string', tail: '', ax: 330, bx: 660,
    note: 'From a distance, ← ← + K: a low wave always rises behind them and drags them in (half the stage at most), stunned. Then his ground string: U, U, U, U, K.',
    steps: [S('← ← + K', 'start', { btn: 'hk', bb: true }), S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  // punishes: their technique (played by a mirror) is countered during its tell, or guarded and then punished — or it's safe
  { name: "Punish U, U, U, U, K: Whirlpool Toss", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: { at: 4, steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })], guardAfter: true },
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 95}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Guard → → + U: Plate Throw (safe)", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "lp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] },
  { name: "Counter → → + I: Water Cannon", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: {"at": 4, "inp": {"ff": true, "btn": "hp"}, "guardAfter": true},
    steps: [S("↓ + I", "counterTell", {"btn": "hp", "down": true}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Punish → → + I: Water Cannon", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "hp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 95}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
    { name: "Punish → → + J: Pounce", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "lk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 95}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Punish → → + K: Claw Frenzy", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "hk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 95}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Counter ← ← + U: Water Bubble", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: {"at": 4, "inp": {"bb": true, "btn": "lp"}, "guardAfter": true},
    steps: [S("↓ + I", "counterTell", {"btn": "hp", "down": true}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Guard ← ← + U: Water Bubble (safe)", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "lp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] },
  { name: "Counter ← ← + I: Geyser", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: {"at": 4, "inp": {"bb": true, "btn": "hp"}, "guardAfter": true},
    steps: [S("↓ + I", "counterTell", {"btn": "hp", "down": true}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Guard ← ← + I: Geyser (safe)", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "hp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] }, /* (it comes up under them from range: nothing reaches him in time) */
  { name: "Punish ← ← + J: Shell Guard", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "lk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("U", "punish", {"btn": "lp", "reach": 95})] },
  { name: "Counter ← ← + K: Riptide", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: {"at": 4, "inp": {"bb": true, "btn": "hk"}, "guardAfter": true},
    steps: [S("↓ + I", "counterTell", {"btn": "hp", "down": true}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Guard ← ← + K: Riptide", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "hk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] },
  { name: "Guard U + J: Great Flood (safe)", vs: 'self', bMeter: 100, tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"sup": true, "btn": "hp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] },
];
const GUNMAN_DEMOS = [
  { name: '1. Sky Shot', cpu: { min: 0, max: 140 }, tail: 'sky shot, juggle shot, twin juggle shot, finishing blast', ax: 400, bx: 480,
    note: '↓ + I fires upward and lifts them. Then he keeps them in the air with shots: juggle shot, twin juggle shot, finishing blast.',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '2. Dynamite', cpu: { min: 140, max: 400 }, tail: 'blast, juggle shot, twin juggle shot, finishing blast', ax: 300, bx: 470,
    note: '← ← + U lobs a lit stick; it blows them into the air. Juggle shot, twin juggle shot, finishing blast.',
    steps: [S('← ← + U', 'start', { btn: 'lp', bb: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '3. Showdown', cpu: { parry: true }, tail: 'draw, juggle shot, twin juggle shot, finishing blast', ax: 400, bx: 500, dummy: { at: 8, inp: { btn: 'hp' } },
    note: '← ← + K: hand over the holster. Their Kunai Slash comes in from the front and he draws first. Juggle shot, twin juggle shot, finishing blast.',
    steps: [S('← ← + K', 'start', { btn: 'hk', bb: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '4. Jump Shot', cpu: { min: 160, max: 320 }, tail: '', ax: 300, bx: 520,
    note: '→ → + K leaps forward and fires three shots down on them — then straight into the string: U, U, I launches, and juggle shots finish.',
    steps: [S('→ → + K', 'start', { btn: 'hk', ff: true }), S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '5. Fan the Hammer', cpu: { min: 160, max: 330 }, tail: '', ax: 300, bx: 560,
    note: '→ → + U: six fast shots at mid range.',
    steps: [S('→ → + U', 'start', { btn: 'lp', ff: true })] },
  { name: '6. Quick Draw', tail: '', ax: 300, bx: 560,
    note: '→ → + I: one lightning-fast shot that staggers them — walk in with the string: U, U, I launches, and juggle shots finish.',
    steps: [S('→ → + I', 'start', { btn: 'hp', ff: true }), S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '7. Make \'em Dance', cpu: { min: 140, max: 330 }, tail: 'dance, sky shot, juggle shot, twin juggle shot, finishing blast', ax: 330, bx: 500,
    note: '← ← + I: shots at their feet, and the last one leaves them dancing on the spot (stunned). ↓ + I sky shot, then juggle shot, twin juggle shot, finishing blast.',
    steps: [S('← ← + I', 'start', { btn: 'hp', bb: true }), S('↓ + I', 'stun', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '8. High Noon (super)', cpu: { min: 0, max: 500, meter: true }, tail: '', ax: 300, bx: 560,
    note: 'U + J with full MP: six shots from the hip in the blink of an eye, then one that knocks them flat.',
    steps: [S('U + J', 'start', { btn: 'hp', sup: true })] },
  { name: '9. Max combo: lift, lift', cpu: { min: 0, max: 100 }, tail: 'juggle shot, Coin Shot, six-shooter finale', ax: 400, bx: 480,
    note: '↓ + I lifts them (1), U, I: Coin Shot lifts them again (2), K finishes.',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '10. Max combo: lift, bounce, lift', cpu: { min: 0, max: 100 }, tail: 'juggle shot, air shot, Dive Shot, juggle shot, Coin Shot, six-shooter finale', ax: 400, bx: 480,
    note: '↓ + I lifts them (1), U, jump, U, ↓ + K: Dive Shot bounces them (2), U, I: Coin Shot lifts them (3), K.',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('W', 'jump', { up: true }), S('U', 'airHit', { btn: 'lp' }), S('↓ + K', 'chain', { btn: 'hk', down: true }), S('U', 'air', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Jesse string: five hits', tail: 'second shot, cross draw, spin shot, point-blank blast', ax: 340, bx: 500,
    note: 'U, U, U, U, then K: Jesse’s own five-hit string (second shot, cross draw, spin shot, point-blank blast).',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Jesse string: launcher', cpu: { min: 0, max: 100 }, tail: 'sky shot, juggle shot, twin juggle shot, finishing blast', ax: 340, bx: 500,
    note: 'U, U, then I: the signature launcher; then Jesse’s own juggle: U, U, K (sky shot, juggle shot, twin juggle shot, finishing blast).',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Jesse string: U, U, K', tail: '', ax: 390, bx: 480,
    note: 'U, U, then K: Hammer Fan Finale.',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Jesse mid-air: juggle', tail: 'juggle shot, twin juggle shot, coin shot, six-shooter finale', ax: 400, bx: 480,
    note: 'Launch with ↓ + I, then in the juggle: U, U, I relaunches and K finishes — the aerial versions, different from the ground string (juggle shot, twin juggle shot, coin shot, six-shooter finale).',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Jesse mid-air: jumping', tail: 'air shot, air twin shot, air fan, diving volley', ax: 400, bx: 480,
    note: 'Launch with ↓ + I, jump after them (W), then U, U, I, K in the air (air shot, air twin shot, air fan, diving volley).',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('W', 'jump', { up: true }), S('U', 'airHit', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Jesse charge: Dead-Eye', tail: '', ax: 160, bx: 760,
    note: 'Hold → → + I: a crosshair locks on, then the Dead-Eye Shot pierces right across the stage.',
    steps: [S('→ → + I', 'start', { btn: 'hp', ff: true, holdFor: 50 })] },
  { name: "Punish U, U, U, U, K: Point-Blank Blast", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: { at: 4, steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })], guardAfter: true },
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 330}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Counter → → + U: Fan the Hammer", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: {"at": 4, "inp": {"ff": true, "btn": "lp"}, "guardAfter": true},
    steps: [S("↓ + I", "counterTell", {"btn": "hp", "down": true}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Punish → → + U: Fan the Hammer", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "lp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 330}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Guard → → + I: Quick Draw (safe)", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "hp", "holdFor": 40}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] },
  { name: "Guard → → + J: Roll Shot (safe)", vs: 'self', tail: '', note: '', ax: 350, bx: 610, dummy: {"at": 4, "inp": {"ff": true, "btn": "lk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] },
  { name: "Counter → → + K: Jump Shot", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: {"at": 4, "inp": {"ff": true, "btn": "hk"}, "guardAfter": true},
    steps: [S("↓ + I", "counterTell", {"btn": "hp", "down": true}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Punish → → + K: Jump Shot", vs: 'self', tail: '', note: '', ax: 350, bx: 610, dummy: {"at": 4, "inp": {"ff": true, "btn": "hk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 330}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Counter ← ← + U: Dynamite", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: {"at": 4, "inp": {"bb": true, "btn": "lp"}, "guardAfter": true},
    steps: [S("↓ + I", "counterTell", {"btn": "hp", "down": true}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Punish ← ← + U: Dynamite", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "lp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 330}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Counter ← ← + I: Make 'em Dance", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: {"at": 4, "inp": {"bb": true, "btn": "hp"}, "guardAfter": true},
    steps: [S("↓ + I", "counterTell", {"btn": "hp", "down": true}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Guard ← ← + I: Make 'em Dance (safe)", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "hp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] },
  { name: "Guard ← ← + J: Backflip Shot (safe)", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "lk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] },
  { name: "Punish ← ← + K: Showdown", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "hk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 330}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Guard U + J: High Noon (safe)", vs: 'self', bMeter: 100, tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"sup": true, "btn": "hp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] },
];
const SALARY_DEMOS = [
  { name: '1. Sliding Dogeza', cpu: { min: 0, max: 110 }, tail: 'sliding dogeza, briefcase lift, necktie whip, commuter kick', ax: 380, bx: 490,
    note: '→ → + K: he throws himself flat in an apology and slides across the floor: a low that launches. Briefcase lift, necktie whip, commuter kick.',
    steps: [S('→ → + K', 'start', { btn: 'hk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '2. Hot Coffee', cpu: { min: 0, max: 130 }, tail: 'scalded, uppercut, briefcase lift, necktie whip, commuter kick', ax: 380, bx: 480,
    note: '← ← + U splashes hot coffee: they’re stunned. ↓ + I, then briefcase lift, necktie whip, commuter kick.',
    steps: [S('← ← + U', 'start', { btn: 'lp', bb: true }), S('↓ + I', 'stun', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '3. Rush Hour Tackle', cpu: { min: 120, max: 300 }, tail: 'tackle, briefcase lift, necktie whip, commuter kick', ax: 280, bx: 500,
    note: '→ → + J barrels in like the last train home and pops them up. Briefcase lift, necktie whip, commuter kick.',
    steps: [S('→ → + J', 'start', { btn: 'lk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '4. Angel Possession: Holy Ascension', cpu: { min: 0, max: 110 }, tail: 'holy ascension, feather lift, wing strike, halo kick', ax: 400, bx: 480,
    note: '← ← + I: the little angel dives into him (halo on). → → + K: Holy Ascension rises on wings of light. Feather lift, wing strike, halo kick.',
    steps: [S('← ← + I', 'start', { btn: 'hp', bb: true }), S('→ → + K', 'start', { btn: 'hk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '5. Angel: Halo Fist stun', tail: 'halo fist, uppercut, feather lift, wing strike, halo kick', ax: 380, bx: 480,
    note: 'Possessed by the angel his fists glow with light. → → + I: the Halo Fist stuns them, and he steps back. Then ↓ + I and the juggle.',
    steps: [S('← ← + I', 'start', { btn: 'hp', bb: true }), S('→ → + I', 'start', { btn: 'hp', ff: true }), S('↓ + I', 'stun', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '6. Devil Possession: Demon Uppercut', cpu: { min: 0, max: 110 }, tail: 'demon uppercut, claw lift, horn butt, hellfire kick', ax: 400, bx: 480,
    note: '← ← + K: the little devil takes over (red horns). → → + K: a flaming Demon Uppercut. Claw lift, horn butt, hellfire kick.',
    steps: [S('← ← + K', 'start', { btn: 'hk', bb: true }), S('→ → + K', 'start', { btn: 'hk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '7. Devil: Hell Chain lure', tail: 'chain, hellclaw, horn butt, hellgate upper, claw lift, horn butt, hellfire kick', ax: 340, bx: 560,
    note: 'Possessed by the devil he drops low like a beast. ← ← → + J: the Hell Chain (from his belly) drags them in. Then U, U, I and the juggle.',
    steps: [S('← ← + K', 'start', { btn: 'hk', bb: true }), S('← ← → + J', 'start', { btn: 'lk', bb: true, toward: true }), S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '8. Devil: Soul Drain', tail: '', ax: 400, bx: 470, ahp: 700,
    note: 'While possessed by the devil: ← ← + K grabs them (it can’t be guarded) and drains their soul.',
    steps: [S('← ← + K', 'start', { btn: 'hk', bb: true }), S('← ← + K', 'start', { btn: 'hk', bb: true })] },
  { name: '9. Max combo: lift, bounce, lift', cpu: { min: 0, max: 100 }, tail: 'briefcase lift, air briefcase, Meteor Knee, briefcase lift, Elevator Uppercut, paperwork storm', ax: 400, bx: 480,
    note: '↓ + I lifts them (1), U, jump, U, ↓ + K: Meteor Knee bounces them (2), U, I: Elevator Uppercut lifts them (3), K.',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('W', 'jump', { up: true }), S('U', 'airHit', { btn: 'lp' }), S('↓ + K', 'chain', { btn: 'hk', down: true }), S('U', 'air', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Tanaka string: five hits', tail: 'briefcase swing, necktie whip, shoulder bump, commuter kick', ax: 400, bx: 480,
    note: 'U, U, U, U, then K: Tanaka’s own five-hit string (briefcase swing, necktie whip, shoulder bump, commuter kick).',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Tanaka string: launcher', cpu: { min: 0, max: 100 }, tail: 'briefcase upper, briefcase lift, necktie whip, desk drop heel', ax: 400, bx: 480,
    note: 'U, U, then I: the signature launcher; then Tanaka’s own juggle: U, U, K (briefcase upper, briefcase lift, necktie whip, desk drop heel).',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Tanaka string: U, U, K', tail: '', ax: 390, bx: 480,
    note: 'U, U, then K: Deadline Dash — a desperate shove, and he runs for it.',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Tanaka mid-air: juggle', tail: 'briefcase lift, necktie whip, elevator uppercut, paperwork storm kick', ax: 400, bx: 480,
    note: 'Launch with ↓ + I, then in the juggle: U, U, I relaunches and K finishes — the aerial versions, different from the ground string (briefcase lift, necktie whip, elevator uppercut, paperwork storm kick).',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Tanaka mid-air: jumping', tail: 'air briefcase, air tie whip, air paper storm, briefcase meteor', ax: 400, bx: 480,
    note: 'Launch with ↓ + I, jump after them (W), then U, U, I, K in the air (air briefcase, air tie whip, air paper storm, briefcase meteor).',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('W', 'jump', { up: true }), S('U', 'airHit', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Tanaka: office supplies', tail: '', ax: 220, bx: 640,
    note: 'From far away, himself: ↓ + U throws a pen, ↓ + J lobs the stapler, and I in the air drops his coffee mug on them.',
    steps: [S('↓ + U', 'start', { btn: 'lp', down: true }), S('↓ + J', 'start', { btn: 'lk', down: true }), S('W', 'jump', { up: true }), S('I', 'airAny', { btn: 'hp' })] },
  { name: 'Angel: double juggle', tail: '', ax: 400, bx: 480,
    note: '← ← + I calls the angel. ↓ + I lifts them, U, U, I lifts them again, K finishes.',
    steps: [S('← ← + I', 'start', { btn: 'hp', bb: true }), S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Angel: long air combo', tail: '', ax: 400, bx: 480,
    note: 'In the air the angel’s string is longer (U, U, U, U), and W during a hit jumps again on his wings to keep it going: launch, jump, U, U, U, U, W, U, U, K.',
    steps: [S('← ← + I', 'start', { btn: 'hp', bb: true }), S('↓ + I', 'start', { btn: 'hp', down: true }), S('W', 'jump', { up: true }), S('U', 'airHit', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }),
      S('W', 'djCancel', { up: true, upPress: true }), S('U', 'airHit', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Tanaka: wet floor finish', tail: '', ax: 400, bx: 480,
    note: 'U, U, then cancel into → → ↓ + J: he slides in on the wet floor and sweeps them off their feet (a low hit: they must crouch to guard it).',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('→ → ↓ + J', 'cancel', { btn: 'lk', ff: true, down: true })] },
  { name: 'Tanaka: spill and slide', tail: '', ax: 330, bx: 470,
    note: '← ← ↓ + J spills his coffee: they slip and fall; while they’re still on the floor, → → ↓ + J slides into them (a low hit reaches someone lying down, once).',
    steps: [S('← ← ↓ + J', 'start', { btn: 'lk', bb: true, down: true }), S('→ → ↓ + J', 'otg', { btn: 'lk', ff: true, down: true })] },
  { name: 'Devil: hell crawl juggle', tail: '', ax: 380, bx: 480,
    note: 'Possessed by the devil, → → ↓ + J crawls in low on all fours and claws them into the air: then U, U, K.',
    steps: [S('← ← + K', 'start', { btn: 'hk', bb: true }), S('→ → ↓ + J', 'start', { btn: 'lk', ff: true, down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Devil: claws and tail', tail: '', ax: 400, bx: 480,
    note: 'Possessed by the devil: U, U, then cancel into ← ← ↓ + J, the tail sweep at their ankles.',
    steps: [S('← ← + K', 'start', { btn: 'hk', bb: true }), S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('← ← ↓ + J', 'cancel', { btn: 'lk', bb: true, down: true })] },
  { name: 'Double possession: tail hook juggle', tail: '', ax: 380, bx: 480,
    note: 'Possessed by the devil, call the angel too (← ← + I): both at once. Wings, halo, horns and tail; light hits can’t stop him, he can’t guard, and anyone close is burned. → → + K Tail Hook launches, then U, U, K.',
    steps: [S('← ← + K', 'start', { btn: 'hk', bb: true }), S('← ← + I', 'start', { btn: 'hp', bb: true }), S('→ → + K', 'start', { btn: 'hk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: 'Tanaka: Rush Hour Kick', tail: '', ax: 260, bx: 520,
    note: '→ → + J: he sprints for his train and finishes with a flying kick that launches them (and smashes through a guard). Then U, U, K.',
    steps: [S('→ → + J', 'start', { btn: 'lk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  // punishes: their technique (played by a mirror) is countered during its tell, or guarded and then punished — or it's safe
  { name: "Guard U, U, U, U, K: Panic Shove (safe)", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: { at: 4, steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })], guardAfter: true },
    steps: [S('Guard ←', 'guard', {})] }, /* (hit and run: after the shove he backs off fast) */
  { name: "Guard → → + U: Business Card (safe)", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "lp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] },
    { name: "Punish → → + I: Briefcase Smash", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "hp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 100}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Counter → → + J: Rush Hour Tackle", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: {"at": 4, "inp": {"ff": true, "btn": "lk"}, "guardAfter": true},
    steps: [S("↓ + I", "counterTell", {"btn": "hp", "down": true}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Punish → → + J: Rush Hour Tackle", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "lk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 100}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Counter → → + K: Sliding Dogeza", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: {"at": 4, "inp": {"ff": true, "btn": "hk"}, "guardAfter": true},
    steps: [S("↓ + I", "counterTell", {"btn": "hp", "down": true}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Punish → → + K: Sliding Dogeza", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"ff": true, "btn": "hk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 100}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Counter ← ← + U: Hot Coffee", vs: 'self', tail: '', note: '', ax: 440, bx: 520, dummy: {"at": 4, "inp": {"bb": true, "btn": "lp"}, "guardAfter": true},
    steps: [S("U", "counterTell", {"btn": "lp"}), S("U", "chain", {"btn": "lp"})] },
  { name: "Punish ← ← + U: Hot Coffee", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "lp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("U", "punish", {"btn": "lp", "reach": 100})] },
  { name: "Punish ← ← + I: Angel Possession", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "hp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("U", "punish", {"btn": "lp", "reach": 100})] },
  { name: "Punish ← ← + J: Dogeza Uppercut", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "lk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("↓ + I", "punish", {"btn": "hp", "down": true, "reach": 100}), S("U", "air", {"btn": "lp"}), S("U", "chain", {"btn": "lp"}), S("K", "chain", {"btn": "hk"})] },
  { name: "Punish ← ← + K: Devil Possession", vs: 'self', tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"bb": true, "btn": "hk"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {}), S("U", "punish", {"btn": "lp", "reach": 100})] },
  { name: "Guard U + J: Deadline Rush (safe)", vs: 'self', bMeter: 100, tail: '', note: '', ax: 445, bx: 515, dummy: {"at": 4, "inp": {"sup": true, "btn": "hp"}, "guardAfter": true},
    steps: [S('Guard ←', 'guard', {})] },
];
const DEMOS = { ninja: KURO_DEMOS, brawler: TETSU_DEMOS, staff: BAO_DEMOS, psychic: LYRA_DEMOS, paladin: ALDRIC_DEMOS, kappa: KAPPA_DEMOS, gunman: GUNMAN_DEMOS, salary: SALARY_DEMOS };
// two sets per fighter: the sample combos, and the punish samples (opened with their own button)
const COMBO_SET = {}, PUNISH_SET = {};
for (const k in DEMOS) { COMBO_SET[k] = DEMOS[k].filter(d => d.vs !== 'self'); PUNISH_SET[k] = DEMOS[k].filter(d => d.vs === 'self'); } // (punish samples are the ones against a mirror)
const curDemos = () => (game.demoSet === 'punish' ? PUNISH_SET : COMBO_SET)[fighters[0] ? fighters[0].key : 'ninja'];
// plays one step of a scripted combo (sample combos and the CPU's combo routes); st holds { i, wait }
function comboStep(f, o, steps, st, out) {
  if (st.i >= steps.length) return out;
  const s = steps[st.i], dist = Math.abs(o.x - f.x), fwd = Math.sign(o.x - f.x) || f.facing;
  if (st.wait) { // only move to the next key once this press actually started (or queued) a move
    if (f.serial !== st.wait.serial || (s.when === 'chain' && f.chainQ) || (s.when === 'follow' && f.followQ) || (s.when === 'gwUp' && f.hwBuf) || (s.when === 'utPress' && (!f.ut || f.ut.buf)) || ((s.when === 'jump' || s.when === 'jumpUp') && f.state === 'jump') || (s.when === 'djCancel' && f.dj) || (s.when === 'ratStop' && f.move && f.move.ratBranch)) { st.i++; st.wait = null; }
    else if (++st.wait.t > 8) st.wait = null; // it didn't take: press it again
    return out;
  }
  const free = (f.state === 'stand' || f.state === 'crouch') && f.atkCD <= 0;
  if (s.when === 'guard') { // guard their technique, then go straight on to the punish the moment he's free again
    if (f.state === 'blockstun') st.blocked = true;
    const oAtk = o.state === 'attack' && o.move, rec = oAtk && o.move.startup < 900 && (o.mf > o.move.startup + (o.move.active || 0) + 1 || (o.hitConnected && !o.move.proj && (o.hitCount || 0) >= (o.move.multi || 1))); // (its active frames are over, or its blow is spent on the guard: it can't hit again)
    const shots = projs.some(p => p.owner === o && (p.dmg || (p.h && p.h.dmg)) && Math.abs(p.x - f.x) < 220 && (!p.vx || Math.sign(p.vx) === Math.sign(f.x - p.x))); // (their projectile still coming at him; one flying away doesn't matter)
    const freeG = free || (st.blocked && f.state === 'guard' && f.atkCD <= 0); // (out of a guard that stopped a hit: an attack comes out at once)
    const done = freeG && ((rec && !shots) || (st.blocked && !oAtk && !shots) || (!oAtk && !shots && (game.demoState.t || 0) > 60));
    if (!done) { if (threatened(f, o) || f.state === 'blockstun' || projs.some(p => p.owner === o)) { out.h = -(golemGuardDir(f, o) || fwd); if (isLowAtk(o)) out.down = true; } return out; } // (against Hohen's golem: guard away from it)
    st.i++; return comboStep(f, o, steps, st, out);
  }
  if (s.when === 'punish' && free && s.inp.reach && dist > demoClose(f, o, s.inp.reach)) { out.dashTap = 1; return out; } // too far: dash in first
  const canCancel = f.state === 'attack' && f.move && f.move.normal && f.move.str === 0 && f.hitConnected && f.mf >= f.move.startup + f.move.active;
  let go = false;
  if (s.when === 'start') go = free;
  else if (s.when === 'punish') go = free || (f.state === 'guard' && f.atkCD <= 0); // (straight out of the guard, on the first frame he can act)
  else if (s.when === 'djCancel') go = !f.dj && ((f.state === 'attack' && f.move && f.move.air && f.hitConnected && !f.chainQ && f.mf > f.move.startup) || (f.state === 'jump' && f.y > 20 && f.vy < 8)); // jump again on the wings (out of a landed air attack, or right after it) // the angel: jump again out of a landed air attack
  else if (s.when === 'otg') go = free && o.state === 'down' && o.st > 4 && !o.otgUsed; // they're lying on the floor: a low hit still reaches them once
  else if (s.when === 'airChain') go = f.state === 'jump' && !f.airAttacked && f.y > 0 && o.state === 'knock'; // a second air attack in a juggle, once the first has recovered in the air
  else if (s.when === 'airAny') go = f.state === 'jump' && !f.airAttacked && f.vy < 3; // any attack in the air, near the top of the jump
  else if (s.when === 'counterTell') go = free && o.state === 'attack' && o.move && ((o.pre > 0 && (o.move.preTotal - o.pre) >= 2) || (o.move.held && !o.move.fired && o.mf >= 2) || (o.move.aegis && o.mf >= 2 && o.mf < 14)); // they're doing their tell (or charging): hit them first
  else if (s.when === 'mbRoute') go = !!(f.mbR && f.mbR.alive && f.mbR.hit && !f.mbR.buf && (f.state !== 'attack' || !f.move || f.mf >= f.move.startup + f.move.active + f.move.recovery - 6)); // (a step plays its whole frames: the next press comes in its last 6)
  else if (s.when === 'jbRoute') go = !!(f.jbR && f.jbR.alive && f.jbR.hit && !f.jbR.buf && (f.state !== 'attack' || !f.move || f.mf >= f.move.startup + f.move.active + f.move.recovery - 6)); // (Jesse's Lead Storm: same rule as the other routes)
  else if (s.when === 'krRoute') go = !!(f.krR && f.krR.alive && f.krR.hit && !f.krR.buf && (f.state !== 'attack' || !f.move || f.mf >= f.move.startup + f.move.active + f.move.recovery - 6)); // (Kanade's Set List: same rule)
  else if (s.when === 'klRoute') go = !!(f.klR && f.klR.alive && f.klR.hit && !f.klR.buf && (f.state !== 'attack' || !f.move || f.mf >= f.move.startup + f.move.active + f.move.recovery - 6)); // (Leo's Thunder Procession: same rule)
  else if (s.when === 'gwUp') go = !!(f.gw && !f.hwBuf && (f.gw.n || 0) < HW_CHAIN && f.hwWin > 0 && (f.gw.hit || f.gw.ph === 'grab')) // (Hohen: a follow-up of the golem that is holding them or has just hit them)
    || !!(f.golem && !f.gw && !f.hwBuf && f.golem.act && f.golem.act.kind === 'collapse' && f.golem.act.t > GOLEM_ACT.collapse.su + 2 && o.state === 'knock');
  else if (s.when === 'jumpUp') go = free; // (straight up, and an air attack low on the way down)
  else if (s.when === 'airDown') go = f.state === 'jump' && !f.airAttacked && f.vy < 0 && f.y < (s.inp.yLow || 110);
  else if (s.when === 'jetF') go = !!(f.jrWin > 0 && f.jrHit && f.y > 0); // (Mirai: K or I after a Jet Rush that made contact)
  else if (s.when === 'utPress') go = !!(f.ut && !f.ut.buf); // (Miles: a U-Turn, pressed as soon as his run special or the first U-Turn has made contact)
  else if (s.when === 'reset') go = free && o.state === 'stand' || free && o.state === 'crouch'; // (the same trick again, once the partner is back on their feet)
  else if (s.when === 'near') { if (!free) { st.nearT = 0; return out; } if ((st.nearT = (st.nearT || 0) + 1) <= (s.inp.wait || 0)) return out; if (dist > demoClose(f, o, s.inp.reach || 70)) { out.h = fwd; return out; } go = true; } // (walk up to them, after a pause, then the press: a throw)
  else if (s.when === 'orHit') go = o.state === 'hitstun' && f.state === 'attack' && !!f.move && !!(f.golem && f.golem.act && f.golem.act.res === 'hit'); // (Hohen: a jab that hit goes straight into the golem's charge)
  else if (s.when === 'gwOwn') go = free && !hwBare(f) && o.state === 'knock' && o.juggle; // (Hohen himself, once the golem's last blow has landed)
  else if (s.when === 'lyRoute') go = !!(f.lyR && f.lyR.alive && f.lyR.hit && !f.lyR.buf && (f.state !== 'attack' || !f.move || f.mf >= f.move.startup + f.move.active + f.move.recovery - 6)); // (Lyra's Spell Route: the next press in the last 6 frames of the step, once it has made contact)
  else if (s.when === 'chain') go = f.state === 'attack' && f.move && f.move.chain && !f.chainQ && f.mf >= 2;
  else if (s.when === 'ratPress') go = f.state === 'attack' && f.move && f.move.id === 'kuroParry' && f.mf >= 2 && f.mf <= 12; // (Kuro: U pressed during the Wool Decoy turns its counter into the Rat Barrage)
  else if (s.when === 'ratStop') go = f.state === 'attack' && f.move && f.move.id === 'vanishSlide' && !f.move.ratBranch && f.mf >= 22 && f.mf <= 28; // (Kuro's Rat Feint Sweep: after the dash has stopped, the J or K that picks the blow)
  else if (s.when === 'follow') go = f.state === 'attack' && f.move && f.move.follow && !f.followQ && f.mf >= f.move.follow.from;
  else if (s.when === 'stun' && o.state === 'stunned') { // dash in on a stunned opponent, then launch
    if (dist > demoClose(f, o, 85) && free) { if (dist > 160) out.dashTap = 1; else out.h = fwd; return out; }
    go = free;
  }
  else if (s.when === 'air' && o.state === 'knock' && o.juggle) { // chase a launched opponent: dash if they're far
    if (dist > (f.key === 'psychic' ? LYRA_RANGE - 40 : f.key === 'gunman' || (f.key === 'alchemist' && !f.ch.fused) || s.inp.noChase ? 330 : demoClose(f, o, 100)) && free) { if (dist > 120) out.dashTap = 1; else out.h = fwd; return out; } // (Lyra casts from where she stands)
    const Fh = s.inp.fh || (s.btn === 'lp' || s.btn === 'lk' ? 10 : 15), yF = o.y + o.vy * Fh - 0.5 * G * 0.62 * Fh * Fh; // where they'll be when the attack (wind-up included) lands
    go = s.inp.yMax != null ? (free && o.vy <= 0 && o.y < s.inp.yMax) || (canCancel && o.y < s.inp.yMax) /* (a fast low blow: wait until they've fallen to its height) */ : (free && o.vy < 4 && (o.y < 150 || (o.vy < 0 && yF < 90))) || canCancel; // (a slower attack starts sooner as they fall from high up) juggle attacks reach up high; wait until they stop shooting upward
  } else if (s.when === 'counter') {
    go = free && o.state === 'attack' && o.move && o.mf <= o.move.startup && dist < (s.inp.cDist || 130);
  } else if (s.when === 'jump') {
    go = free && !(o.state === 'knock' && o.vy > 5); // jump as they near the top of their arc (a little earlier, for the air attacks' wind-up)
  } else if (s.when === 'jumpIn') { // a jump-in: attack on the way down, close to them
    const tLand = (f.vy + Math.sqrt(Math.max(0, f.vy * f.vy + 2 * G * f.y))) / G; // (a high jumper falls fast: go by time-to-land as well as height)
    go = f.state === 'jump' && !f.airAttacked && f.vy < 2 && dist < 140 && (s.inp.tLand ? tLand <= s.inp.tLand : (f.y < 160 || tLand <= 13.5)) && Math.sign(o.x - f.x) === f.facing; // (tLand: a slow jump attack pressed that long before landing) // still in front of them
  } else if (s.when === 'airK' || s.when === 'airHit') {
    go = f.state === 'jump' && !f.airAttacked && o.state === 'knock' && dist < 120 && Math.abs((o.y + 50) - (f.y + 55)) < 75;
  } else if (s.when === 'linkBuf') { // a tight link: pressed in the last frames of the recovery, it comes out on the first free frame (the press is kept)
    go = (free && (o.state === 'hitstun' || o.state === 'stunned')) || (f.state === 'attack' && f.move && f.hitConnected && f.lastResult === 'hit' && f.mf >= f.move.startup + f.move.active + f.move.recovery - 3) || (f.state === 'land' && (o.state === 'hitstun' || o.state === 'stunned'));
  } else if (s.when === 'link') { // after a move with lots of hitstun: act again as soon as he's free
    go = free && (o.state === 'hitstun' || o.state === 'stunned');
  } else if (s.when === 'cancel') {
    go = f.state === 'attack' && f.move && !f.chainQ && f.hitConnected && f.mf > f.move.startup && !(f.key === 'ninja' && f.y > 0 && f.move.kSeq && (f.move.multi || 1) > 1 && f.hitCount < f.move.multi) /* (Kuro's air techniques: the cancel is pressed once every blow of the move has landed) */ && !(f.key === 'salary' && s.inp.bb && !s.inp.sup && (s.inp.btn === 'hp' || s.inp.btn === 'hk') && !(o.state === 'knock' && o.juggle)); // after the queued hit has started and landed (Tanaka's call of the angel or the devil only while they are in the air in a juggle or a bounce — never on a guard or a plain hit)
  } else if (s.when === 'ground' && o.state === 'down' && o.st > 6) {
    if (dist > 75 && free && !s.inp.far) { out.h = fwd; return out; } // (a leap doesn't need to walk in first)
    go = free;
  }
  if (go) { Object.assign(out, s.inp); if (s.inp.fwdHold) out.h = fwd; /* (← ← → + button) */ if (s.inp.toward) out.h = fwd * clamp((dist - 40) / 230, 0.4, 1); else if (s.when === 'jump' && dist > 50) out.h = fwd * clamp((dist - 20) / 80, 0.5, 1); /* jump toward them when they've been knocked a little away */ if (s.inp.upPress) out.up = true; st.wait = { serial: f.serial, t: 0 }; }
  return out;
}
class DemoCtrl { // plays the current sample combo, one step at a time
  reset() {}
  read(f, frame, o) {
    const out = { h: 0, down: false, up: false, btn: null, sup: false, ff: false, bb: false, tap: 0, charge: false };
    const d = curDemos()[game.demoIdx], st = game.demoState;
    if (!st || st.phase !== 'run' || (game.demoUpto != null && st.i >= game.demoUpto)) return out; // (the opening can stop a sample early: upto)
    return comboStep(f, o, d.steps, st, out);
  }
}
// the CPU picks one of its fighter's sample combos as a route and plays it
// kind: 'neutral' (a starter suited to the distance), 'counter' / 'parry' (react to their attack), 'confirm' (a light hit landed:
// cancel into the launcher), 'stun' (they're stunned: pick up from the launch), 'juggle' (they're already launched: play a finish)
function pickRoute(f, kind, dist) {
  const list = DEMOS[f.key].filter(d => {
    const c = d.cpu, s0 = d.steps[0].inp; if (!c) return false;
    if (c.meter && f.meter < (d.cpuNeed !== undefined ? (typeof d.cpuNeed === 'function' ? d.cpuNeed(f) : d.cpuNeed) : (d.aMeter || 100))) return false; // (cpuNeed: what the CPU really has to spend — Tanaka's possession combos show 3 bars for the sample, but cost 1 per call)
    if (d.cpuOK && !d.cpuOK(f, kind, dist)) return false;
    if (f.golem) { // Hohen: routes for the golem armour only in it; a route that needs the golem in front of him or behind them only when it's there
      if (!!c.fused !== !!f.ch.fused || (c.fuse && f.meter < 100)) return false;
      if (c.golem) { const g = f.golem, o = other(f); if (g.broken || g.hidden || (c.golem === 'front') !== (Math.sign(g.x - o.x) === Math.sign(f.x - o.x))) return false; } }
    if (kind === 'neutral') return !c.counter && !c.parry && dist >= c.min && dist <= c.max;
    if (kind === 'confirm') return (s0.btn === 'hp' && s0.down && !s0.ff && !s0.bb) || !!d.cpuConfirm; // starts with ↓ + I (or a sample marked to follow a landed jab: cpuConfirm)
    if (kind === 'stun') return d.steps.some(st => st.when === 'stun');
    if (kind === 'juggle') return d.steps[1] && d.steps[1].when === 'air';
    return !!c[kind];
  });
  if (!list.length) return null;
  const pool = typeof cpuPreferList === 'function' ? cpuPreferList(f, kind, list) : list; // (1.7.2: Tanaka with the bar for a change of possession plays only the combos that change it: 2–3 bounces)
  const d = pool[Math.random() * pool.length | 0];
  const r = { name: d.name, steps: d.steps, i: 0, wait: null, last: 0, shown: false };
  if (kind === 'confirm') r.steps = [{ ...d.steps[0], when: 'cancel' }, ...d.steps.slice(1)];
  r.demo = d.name; r.kind = kind;
  if (kind === 'stun') { r.i = d.steps.findIndex(st => st.when === 'stun'); r.name = 'Stun combo: ' + (d.tail || d.name); }
  if (kind === 'juggle') { r.i = 1; r.name = 'Juggle: ' + (d.tail || d.name); }
  r.i0 = r.i;
  return r;
}
// how close the demo walks in: the distance it was written for, or — when the two bodies' collision boxes keep them farther apart than that (limb-boxes.js) — their touching distance and a little more
function demoClose(f, o, base) { return typeof lbPairMin === 'function' && (lbOn(f) || lbOn(o)) ? Math.max(base, lbPairMin(f, o, Math.sign(o.x - f.x) || f.facing) + 8) : base; }
function setupDemo(i) {
  game.demoIdx = i;
  const d0 = curDemos()[i], vs = d0.vs === 'self' ? fighters[0].key : (d0.vs || DEMO_VS[fighters[0].key]);
  if (fighters[1].key !== vs) { fighters[1] = makeFighter(vs, 1, new Dummy()); fighters[1].alt = vs === fighters[0].key; } // (a punish sample is played against a mirror)
  resetPositions();
  const d = curDemos()[i], [a, b] = fighters;
  if (d.bMeter) b.meter = d.bMeter;
  a.x = d.ax; b.x = d.bx; a.facing = 1; b.facing = -1; a.meter = 100; if (d.aMeter != null) a.meter = d.aMeter; a.kAwake = d.awake ? 600 : 0; /* (Kuro: bars for his supers, Shadow Awakening already on) */ if (a.golem) { a.golem.x = d.gx != null ? d.gx : a.x + 70; a.fuseG = 100; } if (b.golem) b.golem.x = b.x + (d.vs === 'self' ? -90 : 70) * b.facing; /* (a mirror match: the other golem starts behind its master — golems can't pass each other, so one in front would wall off the punish) */ // (Hohen's golem starts just ahead of him; his fusion gauge full)
  if (d.armored && a.golem) armourUp(a); // (Hohen's armour samples start with it already on)
  if (d.ahp) { a.hp = d.ahp; a.healT = 600; }
  fighters.forEach(updatePose);
  game.demoState = { phase: 'intro', t: 0, i: 0, idle: 0 }; game.dmgCtr = null;
}
function demoUpkeep() { // show the name, play it, wait for things to settle, move on
  const st = game.demoState;
  if (!st || game.phase !== 'fight') return;
  st.t++;
  const [a, b] = fighters, d = curDemos()[game.demoIdx];
  if (st.phase === 'intro' && st.t >= 45) { st.phase = 'run'; st.t = 0; }
  else if (st.phase === 'run') {
    const settled = a.state !== 'attack' && !projs.length && ['stand', 'crouch', 'guard', 'down', 'getup', 'recover'].includes(b.state);
    st.idle = ((st.i >= d.steps.length || st.t > 300) && settled) ? st.idle + 1 : 0;
    if (st.idle > 45 || st.t > (d.tmax || (d.steps.length >= 10 ? 760 : 420))) { st.phase = 'outro'; st.t = 0; } // (a 10-step route plays about 500 frames)
  } else if (st.phase === 'outro' && st.t >= 50) setupDemo(game.demoLoop ? game.demoIdx : (game.demoIdx + 1) % curDemos().length); // (auto replay: the same sample again)
}
function demoAction(t) {
  if (t === 'switch') { game.p1Char = CHAR_ORDER[(CHAR_ORDER.indexOf(game.p1Char) + 1) % CHAR_ORDER.length]; sfx('select'); startMatch(true, false, true); return; }
  if (t === 'auto') { game.demoLoop = !game.demoLoop; sfx('select'); updateTbar(); return; }
  const n = curDemos().length;
  setupDemo(t === 'prev' ? (game.demoIdx + n - 1) % n : t === 'next' ? (game.demoIdx + 1) % n : game.demoIdx);
  sfx('select');
}
function drawDemo() {
  const d = curDemos()[game.demoIdx], st = game.demoState || { i: 0, phase: 'intro' };
  const x = W / 2, y = 84, w = 520, h = 112; // (a fixed box: the keys wrap onto at most two rows, shrinking to fit)
  ctx.fillStyle = 'rgba(10,10,24,.8)'; rr(x - w / 2, y, w, h, 10); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.font = SMALL; ctx.fillStyle = 'rgba(255,255,255,.7)';
  const who = fighters[0].ch.name[0] + fighters[0].ch.name.slice(1).toLowerCase();
  const pun = game.demoSet === 'punish';
  ctx.fillText(L(`${who} ${pun ? 'punish sample' : d.trick ? 'trick (they guard)' : 'sample combo'} ${game.demoIdx + 1} of ${curDemos().length}`, `${nm(fighters[0].ch)}の${pun ? '反撃見本' : d.trick ? '惑わせ見本（相手はガード）' : 'コンボ見本'} ${game.demoIdx + 1}/${curDemos().length}`), x, y + 6);
  ctx.font = `16px ${HUD}`; ctx.fillStyle = '#ffd27a'; let ttl = L(d.name.toUpperCase(), (d.ja || JA_DEMO[d.name] || {}).n || d.name);
  while (ttl.length > 4 && ctx.measureText(ttl).width > w - 20) ttl = ttl.slice(0, -2) + '…';
  ctx.fillText(ttl, x, y + 21);
  const maxW = w - 20; let fs = 15, pad = 8, gap = 14, rows;
  for (;;) { // the biggest size at which every key fits in two rows
    ctx.font = `700 ${fs}px 'Rajdhani', 'Segoe UI', system-ui, sans-serif`;
    const ws = d.steps.map(s => ctx.measureText(s.key).width + pad * 2); rows = [[]]; let rw = 0;
    ws.forEach((wd, i) => { const need = (rows[rows.length - 1].length ? gap : 0) + wd; if (rw + need > maxW && rows[rows.length - 1].length) { rows.push([]); rw = 0; } rows[rows.length - 1].push({ i, wd }); rw += (rows[rows.length - 1].length > 1 ? gap : 0) + wd; });
    if (rows.length <= 2 || fs <= 8) break;
    fs--; if (pad > 3) pad--; if (gap > 8) gap--;
  }
  const bh = fs + 9; ctx.textBaseline = 'middle';
  rows.forEach((row, ri) => {
    const total = row.reduce((p, q) => p + q.wd, 0) + gap * (row.length - 1), by = y + 44 + ri * (bh + 6) + (rows.length === 1 ? (bh + 6) / 2 : 0);
    let cx = x - total / 2;
    row.forEach((it, k) => { const i = it.i, s = d.steps[i], done = i < st.i, next = i === st.i && st.phase === 'run'; // keys already pressed turn green, the next one pulses
      ctx.fillStyle = done ? 'rgba(143,240,164,.25)' : next ? `rgba(255,210,90,${0.3 + 0.25 * Math.sin(globalT * 0.3)})` : 'rgba(255,255,255,.08)';
      rr(cx, by, it.wd, bh, 6); ctx.fill();
      ctx.strokeStyle = done ? '#8ff0a4' : next ? '#ffd25a' : 'rgba(255,255,255,.25)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = done ? '#c8ffd4' : '#ffffff'; ctx.fillText(s.key, cx + it.wd / 2, by + bh / 2 + 1);
      if (k < row.length - 1) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillText('›', cx + it.wd + gap / 2, by + bh / 2); }
      cx += it.wd + gap; });
  });
  ctx.textBaseline = 'top'; // (the long explanation is no longer shown here; the move lists in ⚙ Settings describe everything)
}

