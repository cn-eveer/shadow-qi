'use strict';
/* ================= Names that say what is seen (1.8.4, owner: 'make sure the techniques name are proper ... change the names that isn't according to the visible animation like Tetsu super') =================
   DISPLAY ONLY. A move's internal label never changes (heights, armor, anti-airs, hit boxes and sounds are keyed by it); this table gives the shown name everywhere:
   the read-outs, hit list and super banner (SHORT_NAMES, LABEL_JA), the move-list cards, the training list, the sample combos and the CPU's combo names.
   MOVE_REN[fighter] = [internal label, new EN, new JA, { cmd: only this row of the card (for a name two moves shared), en: [...] / ja: [...] other old spellings, fe / fj: a new look line where the old one described something else }]
   A renamed move needs one row here. Loaded after cpu-combos.js, cpu-smart.js and training-list.js; MN_ON = false shows the old names. */
var MN_ON = window.MN_ON !== false;
const MOVE_REN = {
  ninja: [
    ['Boar Stomp Kick', 'Boar Kick', '猪の前蹴り', { fe: 'Lift the foot, heave-ho, and shove it out like closing a stuck door', fj: 'よいしょと足を上げて、前へドスッと蹴り出す' }], ['Boar Stomp Kick 2', 'Boar Kick 2', '猪の前蹴り・二'],
    ['Snake Rising Fang', 'Crawling Fang', '蛇の地這い牙'], ['Monkey Stoop Slash', 'Monkey Ambush', '猿の不意打ち斬り'] ],
  brawler: [
    ['Earth Stomp', 'Earth Vein Palm', '地脈掌', { fe: 'Slaps the floor, and the floor slaps back, further away', fj: '床を掌でばしん。気が地面を走って足もとで噴く' }],
    ['Shoulder Charge', 'Shoulder Charge', '肩の体当たり'],
    ['Ascending Dragon', 'Ascending Qi', '昇り気'], ['Rising Dragon Fist', 'Rising Qi Fist', '突き上げ拳'],
    ['Lv2 Super: Qi Barrage', 'Lv2 Qi Fist Rush', '気功連拳', { en: ['Qi Barrage', 'Lv2: Qi Barrage (2 bars)'], ja: ['気弾連打'], fe: 'Stand in a blaze and hammer away with both fists, again and again', fj: '燃える気の中で、両の拳をこれでもかと連打' }],
    ['Lv2 Super: Meteor Qi Dive (air)', 'Lv2 Diving Kick Rush', '飛び蹴り連拳', { en: ['Meteor Qi Dive', 'Star Dive'], ja: ['流星気落とし'], fe: 'Drops in foot first, lands, and keeps punching', fj: '空から蹴りで飛びこんで、着地したらそのまま連打' }],
    ['Lv3 Super: Great Qi Cannon', 'Lv3 Great Qi Rush', '大気功乱舞', { en: ['Great Qi Cannon', 'Qi Cannon'], ja: ['大気功砲'], fe: 'Fists, elbows, head and shoulder: everything he has, all at once', fj: '拳、肘、頭、肩。持っているもの全部でどかどか' }],
    ['Lv3 Super: Great Qi Cannon (air)', 'Lv3 Air Qi Rush', '空中大気功乱舞', { en: ['Air Cannon'], ja: ['空中大気功砲'] }], ['Great Qi Cannon blast', 'Rush Finish', '大気功乱舞・締め'] ],
  staff: [
    ['Cloud Rush', 'Low Staff Stabs', '足元連突き'], ['Sliding Staff Sweep', 'Sliding Sweep', '滑り足払い', { en: ['Spin Kick'], ja: ['棒回し蹴り'] }],
    ['Cyclone Cartwheel', 'Whirling Staff Rush', '旋風棍連打', { fe: 'Dash in, stick whirling: whack, whack, whack', fj: '走りこみながら棒をぶんぶん、ぶん。三連打' }],
    ['Back Vault Smash', 'Back Vault Sweep', '後ろ跳び足払い', { en: ['Back Vault'] }], ['Cloud Rising Upper', 'Cloud Double Strike', '雲の二段打ち', { en: ['Cloud Upper'], fe: 'Back way, way off, then sprint in and whack twice', fj: '大きく下がってから猛ダッシュで、棒を二発' }],
    // 1.8.8, owner: no animals for Mei
    ['Triple Dragon Thrust', 'Triple Cloud Thrust', '三連雲突き', { en: ['Triple Thrust'] }], ['Lv3 Super: Cloud Dragon Barrage', 'Lv3 Golden Cloud Barrage', '金雲乱舞', { en: ['Cloud Dragon Barrage', 'Dragon Barrage'], fe: 'A river of golden cloud runs at you and breaks upward', fj: '金の雲が川になって押し寄せ、空へ跳ね上げる' }],
    ['Rising Dragon', 'Rising Cloud', '昇り雲'], ['Dragon Thrust 1', 'Cloud Thrust 1', '雲突き1'], ['Dragon Thrust 2', 'Cloud Thrust 2', '雲突き2'], ['Dragon Thrust 3', 'Cloud Thrust 3', '雲突き3'], ['Dragon Thrust 4', 'Cloud Thrust 4', '雲突き4'], ['Dragon Thrust 5', 'Cloud Thrust 5', '雲突き5'], ['Dragon Thrust 6', 'Cloud Thrust 6', '雲突き6'] ],
  kourai: [ // 1.8.8, owner: only the heads of the dragon (no claws, no tails, no single horn)
    ['Falling Claw', 'Falling Fang', '落牙', { fe: 'A dragon head drops out of a ring overhead and bites', fj: '頭上の輪から竜の頭が落ちてきて噛みつく' }], ['Rising Horn', 'Rising Jaws', '昇顎', { fe: 'The floor opens and a dragon head shoots up, jaws first', fj: '床が割れて、竜の頭が真上へ突き上がる' }],
    ['Floor Tail', 'Floor Jaws', '地顎', { fe: 'A dragon head slides along the floor and bites the feet', fj: '竜の頭が床を滑り、足に噛みつく' }], ['Crushing Claw', 'Crushing Fang', '砕牙'], ['Jaws and Claw', 'Second Bite', '重ね牙'],
    ['Skyfall Tail', 'Skyfall Jaws', '天墜顎', { fe: 'A long neck swings a great dragon head down out of the sky ring', fj: '空の輪から長い首が伸び、大きな竜の頭が振り下ろされる' }], ['Air Claw', 'Air Fang', '空牙', { fe: 'A dragon head drops from a ring above the opponent', fj: '相手の上の輪から竜の頭が落ちてくる' }], ['Dragon Tail', 'Dragon Bite', '竜の一噛み'] ],
  psychic: [ ['Gravity Well', 'Crystal Burst', '水晶の炸裂', { fe: 'A crystal circle bursts open on someone, from over there', fj: '離れた相手の上で、水晶の陣がぱーんと弾ける' }], ['Prism Barrage', 'Prism Barrage', 'プリズムバラージ', { en: ['Prism Rain'], ja: ['虹の雨'] }] ],
  paladin: [ ['Bulwark Parry', 'Shield Parry', '盾受け', { cmd: '← ← + U' }] ],
  kappa: [ ['Shell Sweep', 'Crawling Swipe', '這い爪払い', { fe: 'On all fours, one wet claw mops the floor. Your feet count as dirt', fj: '四つんばいで、濡れた爪が床をさっとひと拭き' }], ['Shell Gate', 'Shell Ram', '甲羅体当たり', { ja: ['甲門'] }] ],
  gunman: [ ['Breech Lance', 'Twin Barrel Thrust', '二丁突き', { ja: ['双筒'] }] ],
  salary: [ ['Fork Jab', 'Low Claw Jab', 'しゃがみ爪突き', { ja: ['フォーク突き'] }], ['Pitchfork Rise', 'Hell Uppercut', '地獄アッパー', { ja: ['三叉槍の突き上げ'] }], ['Savage Maul', 'Savage Claws', '爪の切り裂き'], ['Tail Lash', 'Crawling Claw', '地を這う爪', { ja: ['悪魔の尾打ち'] }] ],
  alchemist: [
    ['Stone Flick', 'Stone Fist', '石拳突き'], ['Cross Flick', 'Stone Cross', '石拳の追い打ち'], ['Falling Moons', 'Boulder Hammer', '大岩の振り下ろし'], ['Stone Thrust', 'Stone Kick', '石脚蹴り'], ['Saturn Ring', 'Boulder Kick', '大岩蹴り'],
    ['Ground Roll', 'Stone Leg Sweep', '石脚払い'], ['Skimming Stones', 'Sliding Stone Leg', '石脚すべらせ'], ['Sky Shard', 'Stone Upper Jab', '石拳の突き上げ'], ['Spiral Uppercut', 'Stone Uppercut', '石のアッパー'], ['Ring Strike', 'Boulder Punch', '大岩拳'],
    ['Order: Stone Ward', 'Order: Golem Guard', '指示：石人の守り', { en: ['Stone Ward'] }], ['Collapse', 'Golem Hammer', '石人の槌落とし', { ja: ['圧潰'] }], ['Order: Collapse', 'Order: Golem Hammer', '指示：石人の槌落とし'], ['Orbit Counter', 'Stone Wall Counter', '石壁の受け'] ],
  kagu: [ ['Shin Reap', 'Hip Reap', '腰薙ぎ', { fe: 'Drops low and swishes at your hips like trimming the hedge', fj: '腰を落として、生け垣を刈るみたいに腰のあたりをシャッ' }] ],
  mirai: [], tamer: [ ['Garu: Wall Pounce', 'Garu: Long Pounce', 'ガル：飛びかかり'] ],
  miles: [ ['Shoulder Rush', 'Guard Dash', 'ガードダッシュ', { ja: ['肩当てダッシュ'] }] ] };
const MN_BANNER = { 'CLOUD DRAGON BARRAGE': ['GOLDEN CLOUD BARRAGE', '金雲乱舞'], 'CLOUD DRAGON BARRAGE (AIR)': ['GOLDEN CLOUD BARRAGE (AIR)', '金雲乱舞（空中）'], 'QI BARRAGE': ['QI FIST RUSH', '気功連拳'], 'METEOR QI DIVE (AIR)': ['DIVING KICK RUSH', '飛び蹴り連拳'], 'GREAT QI CANNON': ['GREAT QI RUSH', '大気功乱舞'], 'GREAT QI CANNON (AIR)': ['GREAT QI RUSH (AIR)', '大気功乱舞（空中）'],
  'HUNDRED LINES (AIR)': ['HUNDRED LINES (AIR)', '百の直線（空中）'] }; // (the super's banner)
const superEn = n => MN_ON && MN_BANNER[n] ? MN_BANNER[n][0] : n;
let mnText = (k, s) => s; // (any text about fighter k with the old names changed)
if (MN_ON) (function () {
  const RE = {}, esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), bareSup = s => s.replace(/^Lv[23] /, '');
  for (const [k, rows] of Object.entries(MOVE_REN)) { const m = new Map(), keep = new Set();
    for (const [l, en, ja, x = {}] of rows) { const s = SHORT_NAMES[l] || [], lv = (/^Lv[23]/.exec(l) || [''])[0], ne = lv ? bareSup(en) : en;
      for (const o of [...(lv ? [] : [l]), ...(x.en || []), ...(s[0] && !lv ? [s[0]] : [])]) if (!x.cmd || o === l) m.set(o, ne);
      for (const o of [...(lv ? [] : [LABEL_JA[l]]), ...(x.ja || []), ...(s[1] && !x.cmd ? [s[1]] : [])]) if (o) m.set(o, ja);
      keep.add(ne); keep.add(ja);
      SHORT_NAMES[l] = [en, ja]; LABEL_JA[l] = lv ? lv + '超必殺技：' + ja : ja; }
    for (const n of keep) m.set(n, n); // (a new name is left alone, so this can run twice)
    if (m.size) RE[k] = [new RegExp([...m.keys()].sort((a, b) => b.length - a.length).map(esc).join('|'), 'g'), m]; }
  mnText = (k, s) => RE[k] && typeof s === 'string' ? s.replace(RE[k][0], o => RE[k][1].get(o)) : s;
  for (let i = 1; i <= 11; i++) { SHORT_NAMES['Qi Pulse ' + i] = ['Qi Blow ' + i, '気功打・' + i]; LABEL_JA['Qi Pulse ' + i] = '気功打・' + i; } // (the Lv3's blows: fists and body, no waves)
  for (const [n, v] of Object.entries(MN_BANNER)) JA_SUPER[n] = v[1];
  // the cards
  const nameNodes = td => [...td.childNodes].filter(n => !(n.nodeType === 1 && /SMALL|SPAN/.test(n.tagName)));
  for (const card of document.querySelectorAll('article.card[data-lang]')) { const k = card.dataset.tab, rows = MOVE_REN[k], ja = card.dataset.lang === 'ja'; if (!rows || !rows.length) continue;
    const w = document.createTreeWalker(card, 4), T = []; while (w.nextNode()) T.push(w.currentNode); for (const t of T) { const s = mnText(k, t.nodeValue); if (s !== t.nodeValue) t.nodeValue = s; }
    for (const tr of card.querySelectorAll('.scroll:not(.combo) tbody tr')) { if (tr.children.length < 2) continue; const td = tr.children[0], cmd = tr.lastElementChild.textContent.trim(), nn = nameNodes(td), nm = nn.map(n => n.textContent).join('').trim();
      for (const [l, en, jn, x = {}] of rows) {
        if (x.cmd && cmd === x.cmd && !tr.closest('[data-form]')) { const t = document.createTreeWalker(nn.find(n => n.textContent.trim()), 4); const a = nn.find(n => n.textContent.trim()), leaf = a.nodeType === 3 ? a : t.nextNode(); leaf.nodeValue = ja ? jn : en; }
        const f = x[ja ? 'fj' : 'fe'], e = f && nm.replace(/^Lv[23][：: ]*(超必殺技：)?/, '').replace(/（[^）]*）/g, '').trim() === (ja ? jn : bareSup(en)) && td.querySelector('.fv'); if (e) e.textContent = f; } } }
  // the samples and the CPU's routes (same texts, same rule: the CPU's table is keyed by a sample's name)
  const done = new Set();
  for (const k of Object.keys(MOVE_REN)) { if (!RE[k]) continue;
    for (const d of [...(COMBO_SET[k] || []), ...(DEMOS[k] || []), ...((typeof PUNISH_SET !== 'undefined' && PUNISH_SET[k]) || [])]) { if (done.has(d)) continue; done.add(d);
      const cj = typeof CC_JA !== 'undefined' && CC_JA[d.name.replace(/^\d+\.\s/, '')], j0 = d.ja || JA_DEMO[d.name], j = j0 || (cj ? { n: cj } : null); d.name = mnText(k, d.name); d.tail = mnText(k, d.tail); d.note = mnText(k, d.note);
      if (j) d.ja = { ...j, n: mnText(k, j.n), tail: mnText(k, j.tail), note: mnText(k, j.note) }; }
    const T = typeof CPU_OK !== 'undefined' && CPU_OK[k]; if (T) for (const n of Object.keys(T)) { const m = mnText(k, n); if (m !== n) { T[m] = T[n]; delete T[n]; } } }
})();
