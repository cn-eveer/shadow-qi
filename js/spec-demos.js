'use strict';
/* ================= Kuro, Tetsu and Mei: their sample combos (the frame data page's lists, step for step) =================
   SPEC_COMBOS is the page's data as it is (r: the command, h: which hit of a string, k: how it connects). specDemo() turns each into the
   game's demo steps; they replace these three fighters' old string combos and punish samples. */
const SPEC_COMBOS = {
  ninja: [ // Kuro: strings, his techniques' follow-ups, launches and bounces into juggles, the tackle, supers
  { type: 'Links', n: 'Jab confirm', tier: 'Short · weak', bars: '0', steps: [{ r: 'U, U, K', h: 0 }, { r: 'U, U, K', h: 1, k: 'string' }, { r: 'U, U, K', h: 2, k: 'string' }] },
  { type: 'Juggles', n: 'Dragon bounce → Rat Dash Kick → flurry', tier: 'Medium · strong', bars: '0', steps: [{ r: '→ → + K, J', h: 0 }, { r: '→ → + K, J', h: 1, k: 'string' }, { r: 'U, U, U', h: 0, k: 'juggle' }, { r: 'U, U, U', h: 1, k: 'string' }, { r: 'U, U, U', h: 2, k: 'string' }] },
  { type: 'Cancels', n: 'Dragon bounce → Ox Push', tier: 'Short · strong', bars: '0', steps: [{ r: '→ → + K, K', h: 0 }, { r: '→ → + K, K', h: 1, k: 'string' }] },
  { type: 'Juggles', n: 'Rabbit Moon Leap: anti-air bounce', tier: 'Medium · strong', bars: '0', dummy: { seq: [[2, { up: true }]] }, steps: [{ r: '← ← + K' }, { r: 'U, U, U', h: 0, k: 'juggle' }, { r: 'U, U, U', h: 1, k: 'string' }, { r: 'U, U, U', h: 2, k: 'string' }] },
  { type: 'Juggles', n: 'String launcher → Triangle Kick → Clone → Back Kick', tier: 'Medium · long', bars: '0', steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) → → + J', k: 'aircancel' }, { r: '(in air) ← ← + U', k: 'aircancel' }, { r: '(in air) → → + K', k: 'aircancel' }] },
  { type: 'Juggles', n: 'Uppercut launcher → Kunai Rain → Clone → Claw', tier: 'Medium · long', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) → → + U', k: 'aircancel' }, { r: '(in air) ← ← + U', k: 'aircancel' }, { r: '(in air) ← ← + I', k: 'aircancel' }] },
  { type: 'Cancels', n: 'Beast Chain power-up: Thunder → Ox → Dog → Dragon → flurry', tier: 'Long · strongest', bars: '1', ax: 430, bx: 560, steps: [{ r: 'Punch + Kick' }, { r: '← ← + I', k: 'free' }, { r: '→ → + J', k: 'free' }, { r: '→ → + I', k: 'tcancel' }, { r: '→ → + K', k: 'tcancel' }, { r: 'U, U, U', h: 0, k: 'juggle' }, { r: 'U, U, U', h: 1, k: 'string' }, { r: 'U, U, U', h: 2, k: 'string' }] },
  { type: 'Cancels', n: 'Beast Chain power-up: Thunder → Dog → Ox → Fang', tier: 'Long · strongest', bars: '1', ax: 430, bx: 560, steps: [{ r: 'Punch + Kick' }, { r: '← ← + I', k: 'free' }, { r: '→ → + I', k: 'free' }, { r: '→ → + J', k: 'tcancel' }, { r: '→ → + U', k: 'tcancel' }] },
  { type: 'Cancels', n: 'Beast Chain power-up: Thunder → Dog → Dragon → flurry', tier: 'Long · strongest', bars: '1', ax: 430, bx: 560, steps: [{ r: 'Punch + Kick' }, { r: '← ← + I', k: 'free' }, { r: '→ → + I', k: 'free' }, { r: '→ → + K', k: 'tcancel' }, { r: 'U, U, U', h: 0, k: 'juggle' }, { r: 'U, U, U', h: 1, k: 'string' }, { r: 'U, U, U', h: 2, k: 'string' }] },
  { type: 'Cancels', n: 'Beast Chain power-up: Thunder → Ox → Fang → Dragon → flurry', tier: 'Long · strongest', bars: '1', ax: 430, bx: 560, steps: [{ r: 'Punch + Kick' }, { r: '← ← + I', k: 'free' }, { r: '→ → + J', k: 'free' }, { r: '→ → + U', k: 'tcancel' }, { r: '→ → + K', k: 'tcancel' }, { r: 'U, U, U', h: 0, k: 'juggle' }, { r: 'U, U, U', h: 1, k: 'string' }, { r: 'U, U, U', h: 2, k: 'string' }] },
  { type: 'Juggles', n: 'DP into Lv3', tier: 'Medium · strongest', bars: '3', steps: [{ r: '→ → + U' }, { r: '→ → + Punch + Kick', k: 'juggle' }] },
  { type: 'Cancels', n: 'Cross-up punish', tier: 'Short · strong', bars: '2', steps: [{ r: 'I, I', h: 0 }, { r: 'I, I', h: 1, k: 'string' }, { r: '← ← + Punch + Kick', k: 'scancel' }] },
  { type: 'Juggles', n: 'Air chain → Bird Wheel → Triangle Kick → Back Kick', tier: 'Medium · long', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) J', k: 'airchain' }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '(in air) → → + J', k: 'aircancel' }, { r: '(in air) → → + K', k: 'aircancel' }] },
  { type: 'Juggles', n: 'Heavy air normal ends the chain (lands first)', tier: 'Medium', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) I', k: 'airchain' }, { r: 'U, U, U', h: 0, k: 'juggle', land: true }, { r: 'U, U, U', h: 1, k: 'string' }, { r: 'U, U, U', h: 2, k: 'string' }] },
  { type: 'Counter', n: 'Counter-hit Horse Hoof Kick link', tier: 'Medium · strong', bars: '0', ch: 'CH', dt: 3, steps: [{ r: 'K' }, { r: 'U, I', h: 0, k: 'link' }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + U', k: 'aircancel' }, { r: '(in air) → → + I', k: 'aircancel' }] },
  { type: 'Juggles', n: 'Low launcher → Clone Assault → Claw Descent', tier: 'Long · strong', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + U', k: 'aircancel' }, { r: '(in air) ← ← + I', k: 'aircancel' }] },
  { type: 'Counter', n: 'Sheep Wool Decoy (parry) → Lv2', tier: 'Short · strong', bars: '2', steps: [{ r: '← ← + U' }, { r: '← ← + Punch + Kick', k: 'scancel' }] },
  { type: 'Links', n: 'Jab links into the tackle', tier: 'Short · medium', bars: '0', steps: [{ r: 'U' }, { r: 'U', k: 'link' }, { r: '↓ + U', k: 'link' }, { r: '↓ + Punch + Kick', k: 'scancel' }, { r: 'U, U, U', h: 0, k: 'juggle' }, { r: 'U, U, U', h: 1, k: 'string' }, { r: 'U, U, U', h: 2, k: 'string' }] },
  { type: 'Juggles', n: 'Tackle launch → flurry', tier: 'Medium', bars: '0', steps: [{ r: '↓ + Punch + Kick' }, { r: 'U, U, U', h: 0, k: 'juggle' }, { r: 'U, U, U', h: 1, k: 'string' }, { r: 'U, U, U', h: 2, k: 'string' }] },
],
  brawler: [ // Tetsu: strong normals and strings, armor approaches, the tackle, Rising Fist juggles
  { type: 'Links', n: 'Counter-hit Palm into jab', tier: 'Short · medium', bars: '0', ch: 'CH', steps: [{ r: 'I' }, { r: 'U, I', h: 0, k: 'link' }, { r: 'U, I', h: 1, k: 'string' }] },
  { type: 'Links', n: 'Jump-in links into launcher', tier: 'Long · strong', bars: '0', steps: [{ r: '(in air) K', jumpIn: true }, { r: 'U, I', h: 0, k: 'link' }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }] },
  { type: 'Cancels', n: 'Bread and butter', tier: 'Short · medium', bars: '0', ch: 'CH', steps: [{ r: 'I' }, { r: '→ → + I', k: 'tcancel' }] },
  { type: 'Cancels', n: 'Palm into Qi Wave', tier: 'Short · medium', bars: '0', ch: 'CH', steps: [{ r: 'I' }, { r: '← ← + I', k: 'tcancel' }] },
  { type: 'Cancels', n: 'Axe Combo punish', tier: 'Short · strong', bars: '2', steps: [{ r: 'K, K', h: 0 }, { r: 'K, K', h: 1, k: 'string' }, { r: '← ← + Punch + Kick', k: 'scancel' }] },
  { type: 'Juggles', n: 'Rising Fist juggle', tier: 'Medium', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }] },
  { type: 'Juggles', n: 'Rising Fist air chain', tier: 'Medium · long', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) J', k: 'airchain' }, { r: '(in air) ← ← + K', k: 'aircancel' }] },
  { type: 'Juggles', n: 'Meteor Fist into Lv3', tier: 'Medium · strongest', bars: '3', steps: [{ r: '→ → + U' }, { r: '→ → + Punch + Kick', k: 'juggle' }] },
  { type: 'Juggles', n: 'Wall carry (near the wall)', tier: 'Long · strongest', bars: '3', wall: true, steps: [{ r: 'I' }, { r: '→ → + U', k: 'tcancel' }, { r: '→ → + Punch + Kick', k: 'scancel' }] },
  { type: 'Counter', n: 'Counter-hit Axe Kick link', tier: 'Medium · strong', bars: '0', ch: 'CH', steps: [{ r: 'K' }, { r: 'U, I', h: 0, k: 'link' }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }] },
  { type: 'Juggles', n: 'Low launcher → Rising Fist', tier: 'Long · strong', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }] },
  { type: 'Counter', n: 'Push Parry → Lv2', tier: 'Short · strong', bars: '2', steps: [{ r: '← ← + U' }, { r: '← ← + Punch + Kick', k: 'scancel' }] },
  { type: 'Cancels', n: 'Axe Kick into Drive Palm', tier: 'Short · medium', bars: '0', steps: [{ r: 'K' }, { r: '→ → + I', k: 'tcancel' }] },
  { type: 'Cancels', n: 'Axe Kick into Qi Wave', tier: 'Short · medium', bars: '0', steps: [{ r: 'K' }, { r: '← ← + I', k: 'tcancel' }] },
  { type: 'Links', n: 'Qi Wave stun → heavy confirm', tier: 'Medium', bars: '0', steps: [{ r: 'K' }, { r: '← ← + I', k: 'tcancel' }, { r: 'I', k: 'juggle' }, { r: '→ → + I', k: 'tcancel' }] },
  { type: 'Links', n: 'Qi Blast follow-up', tier: 'Medium', bars: '0', steps: [{ r: '← → + U' }, { r: 'U, I', h: 0, k: 'link' }, { r: 'U, I', h: 1, k: 'string' }] },
  { type: 'Links', n: 'Twin Jab Stamp', tier: 'Short · medium', bars: '0', steps: [{ r: 'U, U, K', h: 0 }, { r: 'U, U, K', h: 1, k: 'string' }, { r: 'U, U, K', h: 2, k: 'string' }] },
  { type: 'Links', n: 'Kick-Palm Burst', tier: 'Short · medium', bars: '0', steps: [{ r: 'J, I', h: 0 }, { r: 'J, I', h: 1, k: 'string' }] },
  { type: 'Links', n: 'Iron Elbow punish', tier: 'Short · strong', bars: '0', steps: [{ r: 'I, I', h: 0 }, { r: 'I, I', h: 1, k: 'string' }] },
  { type: 'Links', n: 'Jab links into the tackle', tier: 'Short · medium', bars: '0', steps: [{ r: 'U' }, { r: 'U', k: 'link' }, { r: '↓ + U', k: 'link' }, { r: '↓ + Punch + Kick', k: 'scancel' }] },
  { type: 'Juggles', n: 'Tackle into air juggle', tier: 'Medium · strong', bars: '0', steps: [{ r: '↓ + Punch + Kick' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' } ] },
  { type: 'Juggles', n: 'Tackle launch → Rising Fist', tier: 'Medium', bars: '0', steps: [{ r: '↓ + Punch + Kick' }, { r: '↓ + I', k: 'juggle' }] },
  { type: 'Juggles', n: 'Carry to the wall: Push Palm → Rush Kick → Wall Smash Palm', tier: 'Long · strong', bars: '0', ax: 430, bx: 520, steps: [{ r: '↓ + I' }, { r: '(in air) → → + U', k: 'juggle', jump: true }, { r: '(in air) → → + J', k: 'aircancel' }, { r: '(in air) ← ← + I', k: 'aircancel' }, { r: 'U', k: 'free' }, { r: 'U', k: 'link' }, { r: 'I', k: 'link' }] },
],
  staff: [ // Mei: long reach, the staff ram and sweep, anti-airs and cloud juggles
  { type: 'Links', n: 'Tap confirm into Cloud Launcher', tier: 'Short · weak', bars: '0', ch: 'CH', steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }] },
  { type: 'Links', n: 'Cloud Launcher confirm', tier: 'Medium', bars: '0', steps: [{ r: 'U' }, { r: 'U, I', h: 0, k: 'link' }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }] },
  { type: 'Juggles', n: 'Cloud Rush launcher', tier: 'Short · medium', bars: '0', steps: [{ r: '→ → + U' }] },
  { type: 'Juggles', n: 'Cyclone Cartwheel air chain', tier: 'Medium · long', bars: '0', steps: [{ r: '→ → + K' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) J', k: 'airchain' }, { r: '(in air) ← ← + K', k: 'aircancel' }] },
  { type: 'Cancels', n: 'Windmill Swing into Lunge', tier: 'Short · medium', bars: '0', steps: [{ r: 'K' }, { r: '→ → + I', k: 'tcancel' }] },
  { type: 'Cancels', n: 'Double Swing punish', tier: 'Short · strong', bars: '2', steps: [{ r: 'K, K', h: 0 }, { r: 'K, K', h: 1, k: 'string' }, { r: '← ← + Punch + Kick', k: 'scancel' }] },
  { type: 'Juggles', n: 'Rising Staff juggle', tier: 'Medium', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }] },
  { type: 'Juggles', n: 'Rising Staff air chain', tier: 'Medium · long', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) J', k: 'airchain' }, { r: '(in air) ← ← + K', k: 'aircancel' }] },
  { type: 'Juggles', n: 'Cloud Rush launcher into Lv2', tier: 'Medium · strong', bars: '2', steps: [{ r: 'K' }, { r: '→ → + U', k: 'tcancel' }, { r: '← ← + Punch + Kick', k: 'juggle' }] },
  { type: 'Juggles', n: 'Long Thrust into Lv3', tier: 'Medium · strongest', bars: '3', steps: [{ r: 'I' }, { r: '→ → + U', k: 'tcancel' }, { r: '→ → + Punch + Kick', k: 'juggle' }] },
  { type: 'Juggles', n: 'Cloud Rush launcher into Lv3', tier: 'Medium · strongest', bars: '3', steps: [{ r: '→ → + U' }, { r: '→ → + Punch + Kick', k: 'juggle' }] },
  { type: 'Juggles', n: 'Long 2-bar finisher', tier: 'Long · strong', bars: '2', steps: [{ r: 'I' }, { r: 'U, I', h: 0, k: 'link' }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '← ← + Punch + Kick', k: 'scancel' }] },
  { type: 'Counter', n: 'Counter-hit Long Thrust link', tier: 'Medium · strong', bars: '0', ch: 'CH', steps: [{ r: 'I' }, { r: 'U, I', h: 0, k: 'link' }, { r: 'U, I', h: 1, k: 'string' }] },
  { type: 'Juggles', n: 'Low launcher → Rising Staff', tier: 'Long · strong', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }] },
  { type: 'Counter', n: 'Whirling Guard → Lv2', tier: 'Short · strong', bars: '2', steps: [{ r: '← ← + U' }, { r: '← ← + Punch + Kick', k: 'scancel' }] },
  { type: 'Cancels', n: 'Long Thrust into the sliding sweep', tier: 'Short · medium', bars: '0', steps: [{ r: 'I' }, { r: '→ → + J', k: 'tcancel' }] },
  { type: 'Juggles', n: 'Staff ram into air juggle', tier: 'Medium · strong', bars: '0', steps: [{ r: '↓ + Punch + Kick' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' } ] },
  { type: 'Juggles', n: 'Staff ram into air strike', tier: 'Medium', bars: '0', steps: [{ r: '↓ + Punch + Kick' }, { r: '(in air) J', k: 'juggle', jump: true }] },
  { type: 'Juggles', n: 'Staff ram launch → Cloud Launcher', tier: 'Medium', bars: '0', steps: [{ r: '↓ + Punch + Kick' }, { r: 'U, I', h: 0, k: 'juggle' }, { r: 'U, I', h: 1, k: 'string' }] },
],
};
const SPEC_COMBO_JA = {
  'Counter-hit Long Thrust link': 'カウンター長棍突きからつなぎ',
  'Jab links into the tackle': 'つなぎから捨て身タックル', 'Ox charge → Snake Strike': '牛突蹴り→蛇の一撃', 'Ox charge → Dog Bite Cut': '牛突蹴り→犬噛み斬り', 'Dragon bounce → Rat Dash Kick → flurry': '龍落とし→鼠走り蹴り→連撃',
  'Dragon bounce → Ox Push': '龍落とし→牛押し', 'Dog cross-through': '犬抜け斬り', 'Tackle launch → flurry': 'タックルで打ち上げ→連撃', 'Tackle into air juggle': '捨て身タックルから空中コンボ',
  'Twin Jab Stamp': '連拳踏み蹴り', 'Kick-Palm Burst': '蹴り掌打', 'Iron Elbow punish': '鉄肘で反撃', 'Carry to the wall: Push Palm → Rush Kick → Wall Smash Palm': '壁まで運ぶ：気掌押し→突進蹴り→壁砕き掌', 'Tackle launch → Rising Fist': 'タックルで打ち上げ→昇拳',
  'Staff ram into air juggle': '棍の体当たりから空中コンボ', 'Staff ram into air strike': '棍の体当たりから空中攻撃', 'Long Thrust into the sliding sweep': '長棍突きから滑り棍払い', 'Staff ram launch → Cloud Launcher': '棍の体当たりで打ち上げ→雲昇り打ち',
  'Jab confirm': 'ジャブ確認', 'Beast Chain power-up: Thunder → Dog → Ox → Fang': '十二獣連（パワーアップ）：雷球→犬→牛→蛇', 'Beast Chain power-up: Thunder → Dog → Dragon → flurry': '十二獣連（パワーアップ）：雷球→犬→龍→連撃', 'Beast Chain power-up: Thunder → Ox → Fang → Dragon → flurry': '十二獣連（パワーアップ）：雷球→牛→蛇→龍→連撃', 'Beast Chain power-up: Thunder → Ox → Dog → Dragon → flurry': '十二獣連（パワーアップ）：雷球→牛→犬→龍→連撃', 'Counter-hit Palm into jab': 'カウンター掌からジャブ', 'Link chain into Lv1': 'つなぎからLv1', 'Jump-in links into launcher': '飛び込みから打ち上げ',
  'Thunder stun → heavy confirm': '虎雷球で気絶→強攻撃確認', 'Low confirm into Lv1': '下段確認からLv1', 'Bread and butter': '基本コンボ', 'Rat feint → low sweep': '鼠の見せ足払い→下段', 'Rat feint → overhead heel': '鼠の見せ足払い→頭上段', 'Rabbit Moon Leap: anti-air bounce': '兎の月跳びで対空→バウンド', 'Beast Chain: Snake → Dragon → flurry': '十二獣連：蛇→龍→連撃', 'Horse Hoof Kick into Rising Fang': '馬蹄蹴りから蛇の昇り牙',
  'Cross-up punish': 'めくり反撃', 'Thunder stun': '虎雷球で気絶', 'String launcher → Triangle Kick → Clone → Back Kick': '連続技で打ち上げ→三角蹴り→影分身→後ろ蹴り',
  'Uppercut launcher → Kunai Rain → Clone → Claw': 'アッパー打ち上げ→苦無乱れ撃ち→影分身→爪降ろし', 'Dragon follow-up (Tiger-Dragon Fury on)': '龍落としの追撃（虎龍乱舞中）', 'DP into Lv3': '昇り技からLv3',
  'Long 2-bar finisher': '2ゲージの長いコンボ', 'Wall carry (near the wall)': '壁際運び', 'Air chain → Bird Wheel → Triangle Kick → Back Kick': '空中連携→鳥輪蹴り→三角蹴り→後ろ蹴り',
  'Heavy air normal ends the chain (lands first)': '空中強攻撃で連携終了（先に着地）', 'Counter-hit Horse Hoof Kick link': 'カウンター馬蹄蹴りからつなぎ',
  'Low launcher → Clone Assault → Claw Descent': '下段打ち上げ→影分身連携→爪降ろし', 'Sheep Wool Decoy (parry) → Lv2': '羊毛の身代わり（当て身）→Lv2', 'Wool Decoy → Rat Barrage': '羊毛の身代わり→鼠・5連',
  'Palm into Qi Wave': '気掌から気功波', 'Axe Combo punish': '踵落とし連撃で反撃', 'Rising Fist juggle': '昇拳コンボ', 'Rising Fist air chain': '昇拳から空中連携',
  'Meteor Fist into Lv3': '流星拳からLv3', 'Super Saiyan follow-up (Qi Burst on)': '鉄山靠の追撃（超気中）', 'Counter-hit Axe Kick link': 'カウンター踵落としからつなぎ',
  'Low launcher → Rising Fist': '下段打ち上げ→昇拳', 'Push Parry → Lv2': '押し受け→Lv2', 'Axe Kick into Drive Palm': '踵落としから気功ドライブ掌',
  'Axe Kick into Qi Wave': '踵落としから気功波', 'Qi Wave stun → heavy confirm': '気功波で気絶→強攻撃確認', 'Qi Blast follow-up': '気弾から追撃',
  'Tap confirm into Cloud Launcher': '杖突き確認から雲昇り打ち', 'Cloud Launcher confirm': '雲昇り打ちから空中コンボ', 'Cloud Rush launcher': '雲走りで打ち上げ',
  'Cyclone Cartwheel air chain': '旋風蹴りから空中連携', 'Windmill Swing into Lunge': '風車旋回から長棍突進', 'Double Swing punish': '二連旋回で反撃', 'Rising Staff juggle': '昇り棍コンボ', 'Rising Staff air chain': '昇り棍から空中連携',
  'Cloud Rush launcher into Lv2': '雲走りで打ち上げてLv2', 'Long Thrust into Lv3': '長棍突きからLv3', 'Cloud Rush launcher into Lv3': '雲走りで打ち上げてLv3',
  'Golden Cloud follow-up (power-up on)': '雲落としの追撃（金雲中）', 'Counter-hit Windmill Swing link': 'カウンター風車旋回からつなぎ', 'Low launcher → Rising Staff': '下段打ち上げ→昇り棍',
  'Whirling Guard → Lv2': '旋棍受け→Lv2',
};
// one page combo → a demo: the presses, when each comes (a link, a string, a cancel, a juggle), and the set-up (meter, power-up, a counter hit, the wall)
function specDemo(key, c, i) {
  const rows = SPEC_DATA[key], rowOf = r => rows.find(x => x.c === r), BTN = { U: 'lp', J: 'lk', I: 'hp', K: 'hk' };
  const steps = [], en = [], ja = [], tEN = [], tJA = [];
  const nameOf = (s, tok) => { const r = rowOf(s.r); if (!r) return [tok, tok]; const n = r.c.includes(',') ? r.hits[s.h || 0].l : r.nm.replace(/^Lv\d Super: /, ''); return [n, (LABEL_JA[n] || n)]; };
  c.steps.forEach((s, j) => {
    const air = s.r.startsWith('(in air) '), r = air ? s.r.slice(9) : s.r, toks = r.split(', '), tok = toks.length > 1 ? toks[s.h || 0] : r;
    const inp = /Punch \+ Kick$/.test(tok) ? { btn: 'hp', sup: true } : { btn: BTN[tok.slice(-1)] };
    if (/^(↓ \+ )?→ →/.test(tok)) inp.ff = true; else if (/^← ←/.test(tok)) inp.bb = true; else if (/^← →/.test(tok)) inp.bf = true;
    if (/^↓/.test(tok)) inp.down = true;
    const prev = j ? rowOf(c.steps[j - 1].r) : null, prevStun = prev && prev.hits[prev.hits.length - 1].ht === 'hit:stun', special = inp.sup || inp.ff || inp.bb || inp.bf;
    let when = 'start', cE = '', cJ = '';
    if (j === 0) { if (s.jumpIn) { steps.push(S('W', 'jump', { up: true })); when = 'jumpIn'; inp.tLand = 17; cE = 'jump, '; cJ = 'ジャンプ・'; } else if (c.ch) when = 'counter'; }
    else switch (s.k) {
      case 'free': when = 'start'; cE = ' ▸ '; cJ = '▸'; break; // (the next move as soon as he is free: after a movement technique that has no hit to wait for)
      case 'mbRoute': when = 'mbRoute'; cE = ' ▸ '; cJ = '▸'; break; // (Miles' Sprint Barrage: the next press once the last step has made contact)
      case 'link': when = 'linkBuf'; cE = ' ▸ '; cJ = '▸'; break;
      case 'string': when = 'chain'; cE = ', '; cJ = '、'; break;
      case 'airchain': when = 'airChain'; cE = ' ▸ '; cJ = '▸'; break;
      case 'ratPress': when = 'ratPress'; cE = ', press U during the parry: '; cJ = '、受けの間にUを押す：'; break;
      case 'ratStop': when = 'ratStop'; cE = ', after the stop: '; cJ = '、止まってから'; break;
      case 'scancel': case 'tcancel': case 'aircancel': when = 'cancel'; cE = ' xx '; cJ = '→'; break;
      case 'otg': when = 'otg'; cE = ', then (on the floor) '; cJ = '、倒れた相手に'; break;
      case 'followup': when = 'air'; cE = ', then '; cJ = '、'; break;
      case 'juggle':
        if (s.jump) { steps.push(S('W', 'jump', { up: true })); when = 'airHit'; cE = ', jump, '; cJ = '、ジャンプ・'; }
        else if (s.land) { when = 'air'; cE = ', land, '; cJ = '、着地して'; }
        else { when = prevStun ? 'stun' : special ? 'cancel' : 'air'; cE = ', then '; cJ = '、'; }
        break;
      default: when = 'chain'; cE = ', '; cJ = '、';
    }
    steps.push(S(tok, when, inp));
    const shown = (air ? (j && (s.k === 'airchain' || s.k === 'aircancel' || s.jump) ? '' : 'air ') : '') + tok, shownJ = (air && !(j && (s.k === 'airchain' || s.k === 'aircancel' || s.jump)) ? '空中' : '') + tok.replace('Punch + Kick', 'パンチ+キック').replace(/ \+ /g, '+').replace(/ /g, '');
    en.push(cE + (air && s.jump ? 'air ' : '') + shown); ja.push(cJ + (air && s.jump ? '空中' : '') + shownJ);
    const [nE, nJ] = nameOf(s, tok); tEN.push(nE); tJA.push(nJ);
  });
  const bars = parseInt(c.bars, 10) || 0, first = c.steps[0].r;
  const d = { name: `${i + 1}. ${c.n}`, tail: tEN.join(', '), ax: 400, bx: 480, steps,
    note: (c.ch === 'CH' ? 'Counter hit: ' : c.ch === 'PC' ? 'Punish counter: ' : '') + en.join('') + (bars ? ` (${bars} bar${bars > 1 ? 's' : ''})` : '') + (c.awk ? ' — with the Lv1 power-up on.' : '.') + (c.wall ? ' Near the wall.' : ''),
    noteJA: (c.ch === 'CH' ? 'カウンター：' : c.ch === 'PC' ? '確定反撃：' : '') + ja.join('') + (bars ? `（${bars}ゲージ）` : '') + (c.awk ? '　Lv1のパワーアップ中。' : '。') + (c.wall ? '壁際で。' : '') };
  if (bars) d.aMeter = bars * 100;
  if (c.awk) { d.awake = true; d.ax = c.ax || 330; d.bx = c.bx || 520; }
  if (c.wall) { d.ax = 760; d.bx = 840; }
  if (c.dummy) d.dummy = c.dummy;
  if (c.ax) d.ax = c.ax; if (c.bx) d.bx = c.bx;
  if (c.ch) { d.vs = 'kappa'; d.dummy = { inp: { btn: 'hp', bf: true } }; /* (Kappa's Water Bubble: a slow throw to counter) */ if (c.ch === 'PC') d.ax = 425;
    const r0 = rowOf(first), su = r0 && r0.hits[0].su; if (su > 16) { steps[0].when = 'start'; d.dummy = { seq: [[c.dt != null ? c.dt : su - (key === 'staff' ? 3 : 7), { btn: 'hp' }]] }; } } // (Mei moves through her startup: they start a little later) // (a slow starter: it's out first and they attack into it)
  if (c.steps[0].jumpIn) { d.ax = 280; d.bx = 470; } // (1.7.1: the lower jump carries him less far across the floor)
  if (first === '← ← + U') { d.bx = 470; d.dummy = { seq: [10, 11, 12, 13, 14, 15, 16].map(t => [t, { btn: 'lp' }]) }; } // (the jab, pressed over a few frames: a single-frame press can land on a frame they can't act)
  if (first === '← → + U') { d.bx = 455; steps[1] = S(steps[1].key, 'punish', { ...steps[1].inp, reach: 70 }); } // (the blast pushes them out of reach: dash in, then the jab)
  return d;
}
{ Object.assign(SPEC_COMBOS, NF_COMBOS); Object.assign(SPEC_COMBO_JA, NF_COMBO_JA); const LIST = { ninja: KURO_DEMOS, brawler: TETSU_DEMOS, staff: BAO_DEMOS, kagu: [], mirai: [], tamer: [], miles: [], kanade: [], kourai: [] }, BY = {};
  for (const key in SPEC_COMBOS) {
    const list = SPEC_COMBOS[key].map((c, i) => specDemo(key, c, i)); BY[key] = {};
    LIST[key].length = 0; LIST[key].push(...list); DEMOS[key] = LIST[key];
    COMBO_SET[key] = list.slice(); PUNISH_SET[key] = []; // (the old string combos and punish samples are gone with the strings)
    SPEC_COMBOS[key].forEach((c, i) => { const d = list[i]; BY[key][d.name] = { n: `${i + 1}. ${SPEC_COMBO_JA[c.n] || c.n}`, tail: '', note: d.noteJA }; });
    list.forEach((d, i) => { const c = SPEC_COMBOS[key][i]; BY[key][d.name].tail = c.steps.map((s, j) => { const r = SPEC_DATA[key].find(x => x.c === s.r); if (!r) return s.r; const n = r.c.includes(',') ? r.hits[s.h || 0].l : r.nm.replace(/^Lv\d Super: /, ''); return LABEL_JA[n] || n; }).join('、'); });
  }
  // the same name ("1. Jab confirm") can be in two fighters' lists: the Japanese text is the one for the fighter on screen (or picked in the menu)
  const names = new Set(Object.values(BY).flatMap(o => Object.keys(o)));
  for (const nm of names) Object.defineProperty(JA_DEMO, nm, { configurable: true, enumerable: true,
    get() { const k = (fighters[0] && BY[fighters[0].key] && fighters[0].key) || (BY[game.p1Char] ? game.p1Char : null); return (k && BY[k][nm]) || Object.values(BY).map(o => o[nm]).find(Boolean); } });
}
