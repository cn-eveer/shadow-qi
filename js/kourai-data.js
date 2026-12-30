'use strict';
/* ================= Leo (レオ; key stays kourai: he was called Kourai / 皇雷 while 1.8.6 was being made): the Dragon Emperor. Fighter, poses, move table =================
   A big man in a long coat. He calls a golden thunder dragon through magic circles.
   ONE ATTACKER PER MOVE (owner): U and J = he himself (fist, elbow, knee, shin), nothing but a small spark · I and K = the dragon, he only holds an open hand out (I = its head, K = its claw or tail).
   The sign in the circle says how to guard: horn = head · diamond = body · teeth = low · claws hanging down = overhead (中段) · open eye = no attack.
   KO is the one table everything reads (js/kourai-style.js plays it, js/kourai-draw.js draws it, the rows of SPEC_DATA below are made from it):
   by = who attacks · su = the frame it hits (counted from the press) · ac / rc = active / recovery · d = damage that lands · g = guarded · p = on a hit · box = [near, far, low, high] in px from his feet
   W / S = wind-up and strike pose · dx = [[frame, px forward] …] (fixed, stops at the opponent) · hits = the frames of several hits · seq = the poses of several hits · keys = every key pose. */
const KO = {
  // ground
  koU: { c: 'U', n: 'Straight Fist', j: '正拳', by: 'he', h: 'high', su: 8, ac: 14, rc: 12, d: 30, g: -6, p: 3, box: [20, 104, 104, 142], W: 'uW', S: 'uS', dx: [[3, 0], [8, 14]], cx: 'tech' },
  koI: { c: 'I', n: 'Dragon Jaws', j: '竜顎', by: 'dragon', h: 'mid', su: 12, ac: 14, rc: 16, d: 62, g: -10, p: 3, box: [62, 245, 50, 114], W: 'cF', S: 'cF2', cx: 'super' },
  koJ: { c: 'J', n: 'Shin Cutter', j: '脛蹴り', by: 'he', h: 'low', su: 8, ac: 14, rc: 13, d: 32, g: -8, p: 3, box: [16, 104, 0, 50], W: 'jW', S: 'jS', cx: 'tech' },
  koK: { c: 'K', n: 'Falling Claw', j: '落爪', by: 'dragon', h: 'ovh', su: 14, ac: 14, rc: 16, d: 80, g: -12, p: 4, box: [66, 176, 0, 150], W: 'cU', S: 'cD', cx: 'super' },
  kodU: { c: '↓ + U', n: 'Crouching Fist', j: '屈み拳', by: 'he', h: 'low', su: 8, ac: 12, rc: 12, d: 26, g: -6, p: 3, box: [16, 104, 14, 52], W: 'duW', S: 'duS', cx: 'tech', low: 1 },
  kodI: { c: '↓ + I', n: 'Rising Horn', j: '昇角', by: 'dragon', h: 'high', su: 13, ac: 14, rc: 18, d: 88, g: -14, p: 'launch', box: [64, 146, 60, 250], W: 'cK', S: 'cK2', cx: 'super', low: 1 },
  kodJ: { c: '↓ + J', n: 'Floor Leg Sweep', j: '足払い', by: 'he', h: 'low', su: 10, ac: 13, rc: 16, d: 40, g: -10, p: 'kd', box: [16, 116, 0, 38], W: 'djW', S: 'djS', cx: 'tech', low: 1 },
  kodK: { c: '↓ + K', n: 'Floor Tail', j: '地尾', by: 'dragon', h: 'low', su: 14, ac: 14, rc: 18, d: 70, g: -14, p: 'kd', box: [58, 220, 0, 46], W: 'cK', S: 'cK', low: 1 },
  // strings (every last step is -16 on guard)
  koU2: { n: 'Heavy Elbow', j: '肘打ち', by: 'he', h: 'mid', su: 10, ac: 12, rc: 13, d: 34, g: -8, p: 3, box: [14, 92, 74, 124], W: 'u2W', S: 'u2S', dx: [[4, 0], [10, 26]], step: 1 },
  koUI: { n: 'Closing Jaws', j: '閉顎', by: 'dragon', h: 'mid', su: 13, ac: 14, rc: 18, d: 66, g: -16, p: 'launch', box: [62, 245, 50, 114], W: 'cF', S: 'cF2', dx: [[4, 0], [12, 20]], step: 1 },
  koJ2: { n: 'Step Knee', j: '膝蹴り', by: 'he', h: 'mid', su: 11, ac: 12, rc: 14, d: 38, g: -10, p: 3, box: [12, 86, 58, 112], W: 'j2W', S: 'j2S', dx: [[4, 0], [11, 28]], step: 1 },
  koJK: { n: 'Crushing Claw', j: '砕爪', by: 'dragon', h: 'ovh', su: 15, ac: 14, rc: 18, d: 78, g: -16, p: 'bounce', box: [66, 176, 0, 150], W: 'cU', S: 'cD', dx: [[4, 0], [12, 20]], step: 1 },
  koIK: { n: 'Jaws and Claw', j: '顎爪', by: 'dragon', h: 'ovh', su: 15, ac: 14, rc: 18, d: 74, g: -16, p: 'kd', box: [66, 176, 0, 150], W: 'cU', S: 'cD', dx: [[4, 0], [12, 34]], step: 1 },
  // techniques: his own
  koStorm: { c: '→ → + U', n: 'Storm Knuckles', j: '嵐拳三連', by: 'he', h: 'mid', su: 17, ac: 24, rc: 22, d: [24, 26, 40], g: -16, p: 'launch', box: [16, 108, 66, 126], hits: [17, 26, 36], W: 'fiW', S: 'fiS',
    seq: [[17, 'fiA'], [23, 'fiA'], [26, 'fiB'], [32, 'fiB'], [36, 'fiS']], dx: [[7, 0], [17, 108], [36, 138]], armor: [6, 41] },
  koBoot: { c: '→ → + J', n: 'Thunder Boot', j: '雷蹴り', by: 'he', h: 'mid', su: 16, ac: 15, rc: 22, d: 66, g: -16, p: 'kd', box: [20, 124, 50, 122], W: 'tbW', S: 'tbS', dx: [[7, 0], [16, 74]],
    keys: [[0, 'idle'], [4, 'tbW'], [10, 'tbW2'], [14, 'tbS'], [29, 'tbS'], [37, 'tbR'], [54, 'idle']] },
  koGuard: { c: '← ← + U', n: 'Unbroken Guard', j: '不壊の構え', by: 'he', h: null, su: 8, ac: 15, rc: 15, d: 0, g: null, p: null, box: [-26, 40, 0, 140], W: 'ctW', S: 'ctW', counter: 1 },
  koGuardHit: { n: 'Unbroken Reply', j: '不壊の返し', by: 'he', h: 'mid', su: 6, ac: 10, rc: 16, d: 60, g: null, p: 'kd', box: [0, 110, 40, 140], W: 'ctW', S: 'ctS', reply: 1 },
  // techniques: the dragon's
  koCannon: { c: '→ → + I', n: 'Thunder Dragon Cannon', j: '轟竜砲', by: 'dragon', h: 'mid', su: 24, ac: 18, rc: 24, d: 74, g: -14, p: 3, box: [80, 338, 48, 124], W: 'cF', S: 'cF2' },
  koTail: { c: '→ → + K', n: 'Skyfall Tail', j: '天墜尾', by: 'dragon', h: 'ovh', su: 20, ac: 15, rc: 22, d: 76, g: -18, p: 'bounce', box: [96, 246, 0, 190], W: 'cU', S: 'cD' },
  koFar: { c: '← ← + I', n: 'Far Jaws', j: '遠顎', by: 'dragon', h: 'low', su: 24, ac: 18, rc: 22, d: 70, g: -14, p: 'launch', box: [256, 346, 0, 190], W: 'cK', S: 'cU' },
  koRoar: { c: '← ← + K', n: 'Emperor Roar', j: '竜皇咆哮', by: 'dragon', h: 'mid', su: 16, ac: 15, rc: 24, d: 60, g: -18, p: 'kd', box: [14, 150, 44, 150], W: 'cF', S: 'cF2' }, // (16F only inside a combo: as an opener it is his armor break, as fast as his I: js/armor-break.js)
  koLeap: { c: '← ← + J', n: 'Dragon Leap', j: '飛竜跳', by: 'dragon', h: 'ovh', su: 32, ac: 15, rc: 22, d: 72, g: -18, p: 'kd', box: [0, 152, -10, 112], W: 'rdW', S: 'rdS', dx: [[6, 0], [22, 30], [32, 185]], leap: [6, 20, 128], drop: 1, keys: [[0, 'idle'], [3, 'jSq'], [6, 'jSq'], [10, 'jR'], [18, 'rdW'], [25, 'rdW'], [29, 'rdS'], [47, 'rdS'], [54, 'jL'], [69, 'idle']] },
  // jump attacks
  koaU: { c: '(in air) U', n: 'Air Fist', j: '空中拳', by: 'he', h: 'ovh', su: 11, ac: 12, rc: 8, d: 28, g: -6, p: 3, box: [14, 96, -14, 64], W: 'auW', S: 'auS', air: 1 },
  koaI: { c: '(in air) I', n: 'Air Jaws', j: '空顎', by: 'dragon', h: 'ovh', su: 12, ac: 12, rc: 8, d: 58, g: -8, p: 4, box: [44, 190, -34, 96], W: 'aF', S: 'aD', air: 1 },
  koaJ: { c: '(in air) J', n: 'Air Boot', j: '空中蹴り', by: 'he', h: 'ovh', su: 11, ac: 12, rc: 8, d: 34, g: -6, p: 3, box: [6, 100, -26, 44], W: 'ajW', S: 'ajS', air: 1 },
  koaK: { c: '(in air) K', n: 'Air Claw', j: '空爪', by: 'dragon', h: 'ovh', su: 13, ac: 12, rc: 8, d: 78, g: -10, p: 5, box: [50, 156, -44, 124], W: 'aU', S: 'aD', air: 1 },
  // air techniques (h0: the height he sinks to against someone on the floor, so the blow reaches them from any part of the jump)
  koDive: { c: '(in air) ← ← + J', n: 'Dragon Dive', j: '飛竜降下', by: 'dragon', h: 'ovh', su: 20, ac: 15, rc: 20, d: 72, g: -18, p: 'kd', box: [0, 126, -10, 100], W: 'rdW', S: 'rdS', dx: [[10, 0], [20, 170]], air: 2, drop: 1, keys: [[0, 'jT'], [4, 'rdW'], [13, 'rdW'], [17, 'rdS'], [35, 'rdS'], [42, 'jL'], [55, 'idle']] },
  koHeel: { c: '(in air) → → + J', n: 'Thunder Heel', j: '雷踵', by: 'he', h: 'ovh', su: 16, ac: 15, rc: 18, d: 70, g: -18, p: 'bounce', box: [0, 96, 0, 64], W: 'dvW', S: 'dvS', dx: [[9, 0], [17, 96]], air: 2, drop: 1, keys: [[0, 'jT'], [3, 'dvW'], [9, 'dvW'], [12, 'dvS'], [22, 'dvS'], [25, 'jL'], [36, 'jL'], [49, 'idle']] },
  koBolt: { c: '(in air) → → + I', n: 'Thunderbolt Dive', j: '雷墜', by: 'dragon', h: 'ovh', su: 16, ac: 16, rc: 18, d: 72, g: -18, p: 'bounce', box: [64, 226, -84, 70], W: 'aU', S: 'aD', air: 2, h0: 84 },
  koTwin: { c: '(in air) → → + K', n: 'Dragon Toss', j: '竜放り', by: 'dragon', h: 'ovh', su: 16, ac: 18, rc: 15, d: [30, 44], g: -18, p: 'launch', box: [64, 182, -40, 136], hits: [16, 25], W: 'aU', S: 'aF', seq: [[16, 'aD'], [21, 'aD'], [25, 'aU'], [32, 'aU']], air: 2, h0: 50 },
  // transformed (10 s): the claws and the tail are his own
  koRake: { n: 'Dragon Rake', j: '竜爪連', by: 'he', h: 'mid', su: 12, ac: 14, rc: 16, d: 68, g: -10, p: 3, box: [14, 128, 56, 126], W: 'fiW', S: 'fi2', dx: [[5, 0], [12, 40]], cx: 'super', form: 1 },
  koLash: { n: 'Emperor Tail', j: '竜尾打ち', by: 'he', h: 'mid', su: 15, ac: 15, rc: 17, d: 84, g: -12, p: 'launch', box: [14, 176, 28, 120], W: 'fkW', S: 'fkS', dx: [[5, 0], [15, 24]], cx: 'super', form: 1 },
  // supers
  koLv2: { c: '← ← + Punch + Kick', n: 'Four Seals', j: '四門竜嵐', by: 'dragon', h: 'mid', su: 16, ac: 110, rc: 30, d: [27, 27, 27, 27, 27, 27, 27, 27, 64], g: -24, p: 'kd', box: [40, 346, 0, 240], hits: [16, 25, 40, 50, 66, 76, 92, 102, 122], sup: 2, W: 'cF', S: 'cF2',
    seq: [[14, 'cF'], [30, 'cF'], [40, 'cD'], [54, 'cD'], [66, 'cF'], [80, 'cF'], [92, 'cU'], [104, 'cU'], [114, 'cK'], [122, 'cU'], [136, 'cU']] },
  koLv3: { c: '→ → + Punch + Kick', n: 'The Thunder Dragon Descends', j: '天雷竜 降臨', by: 'dragon', h: 'mid', su: 18, ac: 200, rc: 40, d: [30, 32, 32, 32, 32, 32, 32, 32, 32, 104], g: -40, p: 'kd', box: [30, 330, 0, 220], hits: [18, 30, 46, 62, 78, 94, 110, 126, 142, 196], sup: 3, W: 'cK', S: 'cU',
    seq: [[16, 'cK'], [34, 'cK'], [44, 'cU'], [186, 'cU'], [196, 'cD'], [220, 'cD']] },
  koLv2Air: { c: '(in air) ← ← + Punch + Kick', n: 'Seals in the Sky', j: '天空四門', by: 'dragon', h: 'ovh', su: 14, ac: 92, rc: 24, d: [30, 30, 30, 30, 30, 30, 30, 70], g: -20, p: 'kd', box: [0, 300, -120, 140], hits: [14, 24, 36, 46, 58, 68, 80, 98], sup: 2, W: 'aU', S: 'aF', air: 3,
    seq: [[14, 'aF'], [30, 'aF'], [36, 'aU'], [50, 'aU'], [58, 'aD'], [72, 'aD'], [82, 'aU'], [98, 'aD']] },
  koLv3Air: { c: '(in air) → → + Punch + Kick', n: 'Sky Thunder Dragon', j: '天翔雷竜', by: 'dragon', h: 'ovh', su: 16, ac: 140, rc: 36, d: [30, 32, 32, 32, 32, 32, 32, 32, 32, 104], g: -40, p: 'kd', box: [0, 320, -140, 170], hits: [16, 28, 42, 56, 70, 84, 98, 112, 126, 146], sup: 3, W: 'aF', S: 'aU', air: 3,
    seq: [[16, 'aU'], [134, 'aU'], [146, 'aD'], [160, 'aD']] },
};
/* the engine adds its own weight to every kind of blow: these factors bring the damage that lands on a standing opponent back to column d (measured: tools/qa/run.js) */
const KO_DM = { koU: 30 / 31, koI: 62 / 72, koJ: 32 / 34, koK: 80 / 93, kodU: 26 / 27, kodI: 88 / 107, kodJ: 40 / 46, kodK: 70 / 85, koStorm: 90 / 73, koBoot: 66 / 89, koCannon: 74 / 104, koTail: 76 / 102, koFar: 70 / 94, koRoar: 60 / 86, koLeap: 72 / 97, koaU: 28 / 40, koaI: 58 / 83, koaJ: 34 / 49, koaK: 78 / 112, koDive: 72 / 92, koHeel: 70 / 85, koBolt: 72 / 88, koTwin: 74 / 59, koRake: 68 / 98, koLash: 84 / 125, koU2: .92, koUI: .87, koJ2: .92, koJK: .87, koIK: .87 };
for (const id of Object.keys(KO_DM)) KO[id].dm = KO_DM[id];
CHARS.kourai = {
  name: 'LEO', title: 'The Dragon Emperor', nameJa: 'レオ', titleJa: '竜皇', dmgMul: 1, scale: 1.06, walk: 3.3, back: 2.7, jumpX: 4.3, jumpV: 18, jugDmg: 1,
  pDmg: 1, kDmg: 1, pReach: 1, kReach: 1, chargeRate: 0.7, auraCol: '255,214,26', fxCol: '255,236,90',
  sp: {}, spBF: {}, sup: null,
  colors: { coat: '#111114', coat2: '#060608', lin: '#8f6c00', gold: '#ffd21a', gold2: '#b38600', pale: '#fff7b0', skin: '#d9a273', skin2: '#b57e55', line: '#7c4c31', hair: '#0d0d10', streak: '#ffe14a', wrap: '#1b1b20', wrap2: '#101013', band: '#ffd21a', band2: '#b38600', tr: '#1a1a1f', tr2: '#0f0f13', boot: '#050507', horn: '#ffe88a', horn2: '#b38600' },
  meterCol: ['#d99a12', '#fff3c0'], bannerCol: 'rgba(170,110,0,.9)', idle: 'koidle', chargePose: 'kopwS', winPose: 'kowin', atkCD: 7, recoverT: 8, hitFx: 'ring',
};
CHARS.kourai.altColors = { ...CHARS.kourai.colors, coat: '#f0ece2', coat2: '#c9c2b2', lin: '#7a1420', tr: '#5b1722', tr2: '#431019', wrap: '#2a2622', wrap2: '#17140f', band: '#6a5c50', band2: '#4a4038', hair: '#e9e4d8', streak: '#c43a3a', boot: '#2b1014' };
CHARS.kourai.key = 'kourai';
GHOST_TINT.kourai = new Proxy({}, { get: () => '#ffd24a' });
DEMO_VS.kourai = 'brawler';

/* ---- poses. c.. = he commands the dragon: one open hand, the other arm behind his back, he never lunges · f.. of a jump = forward, b.. = backward ---- */
{ const P = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, x) => ({ t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, ...(x || {}) });
  const K = {
    idle: P(3, 34, 78, -16, 34, 30, -4, -32, -20), crouch: P(18, 46, 110, 10, 70, 88, -28, -30, -98), uW: P(-14, 30, 130, -70, 20, 24, 4, -36, -26), uS: P(20, 92, 90, -60, -20, 54, 4, -46, -20),
    u2W: P(-8, -40, -100, 40, 90, 46, -10, -36, -40), u2S: P(26, 88, -62, -50, -10, 62, 4, -48, -28), jW: P(-6, 34, 100, -36, 40, 70, -40, -8, -20), jS: P(-16, 30, 84, -56, 0, 54, 50, -8, -22),
    j2W: P(8, 40, 100, -40, 40, 10, -60, 0, -20), j2S: P(-10, 20, 80, -60, -20, 116, 8, -10, -18), cF: P(-3, 84, 90, -46, 18, 30, -2, -32, -18), cF2: P(-6, 88, 94, -46, 18, 32, -2, -34, -20),
    cU: P(-6, 122, 142, -46, 18, 30, -2, -32, -18), cD: P(4, 48, 40, -46, 18, 36, -4, -36, -22), cK: P(6, 40, 52, -46, 18, 92, -20, -30, -100), cK2: P(0, 96, 118, -46, 18, 92, -20, -30, -100),
    duW: P(26, -40, 44, 56, 84, 90, -28, -32, -100), duS: P(46, 62, 66, -56, -30, 96, -16, -44, -96), djW: P(6, 40, 90, -40, -10, 100, -70, 20, -96), djS: P(-24, 40, 80, -58, -34, 82, 82, 46, -84),
    auW: P(-10, -54, 62, 54, 78, 78, -16, 34, -68), auS: P(28, 52, 54, -54, -20, 52, -36, -6, -82), ajW: P(10, 40, 80, -50, -20, 100, -40, 40, -60), ajS: P(-18, 30, 80, -70, -40, 58, 56, 84, -50),
    aF: P(-4, 70, 78, -46, 18, 70, -30, 26, -70), aU: P(-6, 118, 138, -46, 18, 74, -26, 20, -74), aD: P(4, 44, 36, -46, 18, 66, -34, 24, -72), gdW: P(44, 6, 96, 16, 104, 82, -24, -36, -80),
    gdS: P(54, 6, 96, 16, 104, 84, 2, -60, -62), fiW: P(-6, 40, 140, -30, 100, 46, -24, -30, -56), fiA: P(20, 92, 88, -50, 30, 58, 0, -46, -20), fiB: P(14, -20, 60, 92, 92, 44, -14, -40, -30),
    fiS: P(-4, 126, 158, -50, 20, 44, 0, -40, -24), fi2: P(26, 74, 70, 92, 96, 58, 4, -50, -22), fkW: P(20, 30, 90, -40, 20, 60, -10, -40, -50), fkS: P(-16, 40, 90, -60, -20, 46, 10, -40, -24),
    tbW: P(20, -30, 40, -80, -110, 118, -6, 14, -36), tbW2: P(-6, 24, 96, -96, -60, 132, 14, 6, -44), tbS: P(-50, 52, 112, -84, -58, 98, 97, -34, -26), tbR: P(-10, 40, 96, -40, -4, 74, -4, -22, -30),
    abW: P(6, 40, 100, -40, 24, 112, -24, -10, -26), abS: P(-36, 24, 84, -66, -30, 84, 86, -2, -16), ctW: P(-6, 60, 130, -44, 10, 44, 0, -40, -30), ctS: P(22, 92, 90, -60, -20, 58, 4, -50, -22),
    dvW: P(20, 40, 70, -50, -80, 100, -40, 84, -50), dvS: P(-34, -50, -64, -80, -96, 44, 42, 98, -34), jSq: P(24, -30, 10, -50, -20, 96, -26, -34, -100), jR: P(4, -28, -36, -42, -54, 92, 4, -8, -14),
    jT: P(-2, 78, 98, -78, -98, 82, -26, 48, -64), jF: P(12, 48, 74, -66, -100, 52, 6, -24, -70), jL: P(38, 22, 6, -76, -110, 98, -14, -34, -100), fR: P(30, -46, -58, -62, -76, 74, -16, -44, -74),
    fT: P(54, -66, -80, -84, -100, 36, -52, -22, -76), bR: P(-20, 56, 74, 40, 62, 66, 34, 30, -6), bT: P(-24, 76, 88, 58, 74, 88, 62, 62, 20), win: P(-4, 30, 66, -24, 20, 28, 0, -30, -14),
    pwW: P(30, 40, 120, 30, 116, 88, -28, -30, -98, { shut: 1 }), pwS: P(-14, -50, -80, -70, -110, 46, 0, -44, -26, { hd: -4 }), hurt: P(-20, 20, 60, -30, 10, 30, -10, -20, -40),
    rdW: P(16, 40, 74, -60, -84, 96, -34, 40, -70), rdS: P(34, 34, 60, -70, -100, 92, -20, 18, -84), // (he rides the dragon down: one hand on its horn, knees bent, coat streaming)
    guard: P(-2, 62, 140, 40, 128, 34, 2, -34, -18), cguard: P(18, 58, 138, 36, 126, 88, -28, -30, -98), hit: P(-20, 20, 60, -30, 10, 30, -10, -20, -40), land: P(38, 22, 6, -76, -110, 98, -14, -34, -100),
    dash: P(30, -30, -8, -46, -20, 62, -12, -52, -34), bdash: P(-16, 44, 90, -20, 20, -6, -30, -40, -6), thW: P(10, 80, 88, -46, 18, 44, 2, -34, -20), thS: P(-4, 122, 142, -46, 18, 30, -2, -32, -18),
    bow: P(30, 18, 40, -20, 24, 14, 2, -14, -4), look: P(-10, 12, 26, -16, 34, 26, 0, -28, -14, { hd: 8 }) };
  for (const k of Object.keys(K)) { const { shut, ...p } = K[k]; POSES['ko' + k] = p; } }

/* ---- the rows the engine is built from ---- */
{ const eff = p => p === 'launch' ? 'hit:launch' : p === 'bounce' ? 'hit:bounce' : p === 'kd' ? 'hit:kd' : p;
  const row = R => { const H = R.hits || [R.su], D = Array.isArray(R.d) ? R.d : [R.d], n = H.length;
    return { c: R.c, nm: (R.sup ? `Lv${R.sup} Super: ` : '') + R.n, hits: H.map((t, i) => { const su = i ? t - H[i - 1] : t + 1, ac = i < n - 1 ? Math.min(8, H[i + 1] - t - 1) : Math.max(4, R.su + R.ac - t), l = n > 1 ? R.n + ' ' + (i + 1) : R.n;
      return i < n - 1 ? NS(l, R.h, su, ac, R.box, D[i]) : NH(R.n, R.h, su, ac, R.rc, R.g, eff(R.p), R.box, D[i], { cx: R.cx || (R.air ? 'air' : null) }); }) }; };
  const rows = Object.values(KO).filter(R => R.c && !R.counter).map(row);
  const str = (c, ...ids) => { const a = ids.map(id => KO[id]); rows.push({ c, nm: a[a.length - 1].n, hits: a.map(R => NH(R.n, R.h, R.su, R.ac, R.rc, R.g, eff(R.p), R.box, R.d, {})) }); };
  str('U, U', 'koU', 'koU2'); str('U, U, I', 'koU', 'koU2', 'koUI'); str('J, J', 'koJ', 'koJ2'); str('J, J, K', 'koJ', 'koJ2', 'koJK'); str('I, K', 'koI', 'koIK');
  rows.push({ c: '← ← + U', nm: 'Unbroken Guard', hits: [NH('Unbroken Guard stance', 'mid', 8, 15, 15, null, null, null, 0, { cx: null }), NH('Unbroken Reply', 'mid', 6, 10, 16, null, 'hit:kd', KO.koGuardHit.box, 60, { cx: null })] });
  rows.push({ c: '↓ + Punch + Kick', nm: 'Emperor Charge', hits: [NH('Emperor Charge', 'mid', 16, 6, 26, -14, 'hit:launch', [10, 104, 20, 106], 51, { tr: 280, cx: null })] });
  rows.push({ c: 'Punch + Kick', nm: 'Dragon Emperor (power-up)', hits: [NH('Dragon Emperor', null, 10, 8, 31, -24, 'hit:down · power-up', [50, 110, 80, 120], 40)] });
  SPEC_DATA.kourai = rows; }
{ const p = k => 'ko' + k, np = id => ({ pose: p(KO[id].S), wind: p(KO[id].W) }), ap = id => ({ pose: p(KO[id].S), poseA: p(KO[id].S), wind: p(KO[id].W) }), sq = (id, slot, x) => ({ id, slot, mode: 'seq', go: 'none', goPose: p(KO[id].W), poses: [p(KO[id].S)], winds: [p(KO[id].W)], ...(x || {}) }), air = id => ({ ...sq(id), go: 'air', air: 'stay' }), M0 = n => Array.from({ length: n }, () => ({}));
  SPEC_CFG.kourai = {
    idle: 'koidle', crouch: 'kocrouch', aura: '255,205,70', power: ['DRAGON EMPEROR', '竜皇化'],
    normals: { U: np('koU'), J: np('koJ'), I: np('koI'), K: np('koK'), dU: np('kodU'), dJ: np('kodJ'), dI: np('kodI'), dK: np('kodK') },
    air: { p0: ap('koaU'), k0: ap('koaJ'), p1: ap('koaI'), k1: ap('koaK') },
    strings: { 'U, U': ['koU2'], 'U, U, I': ['koU2', 'koUI'], 'J, J': ['koJ2'], 'J, J, K': ['koJ2', 'koJK'], 'I, K': ['koIK'] },
    stringPose: Object.fromEntries(['koU2', 'koUI', 'koJ2', 'koJK', 'koIK'].map(id => [id, [p(KO[id].W), p(KO[id].S)]])),
    tech: {
      '→ → + U': sq('koStorm', 'fP', { armor: [6, 41] }), '→ → + I': sq('koCannon', 'fPH'), '→ → + J': sq('koBoot', 'fK'), '→ → + K': sq('koTail', 'fKH'),
      '← ← + I': sq('koFar', 'bPH'), '← ← + J': sq('koLeap', 'bK'), '← ← + K': sq('koRoar', 'bKH'),
      '← ← + U': { id: 'koGuard', slot: 'bP', mode: 'parry', counter: 'koGuardHit', base: 'pushParry', parryPose: 'koctW', poses: ['koctS'], winds: ['koctW'] },
      '(in air) → → + I': air('koBolt'), '(in air) → → + J': air('koHeel'), '(in air) → → + K': air('koTwin'), '(in air) ← ← + J': air('koDive'),
    },
    supers: {
      'Punch + Kick': { id: 'koLv1', go: 'step', poses: ['kopwS'], winds: ['kopwW'] },
      '← ← + Punch + Kick': { id: 'koLv2', go: 'none', poses: ['kocF2'], winds: ['kocF'], hitMoves: M0(9) }, '→ → + Punch + Kick': { id: 'koLv3', go: 'none', poses: ['kocU'], winds: ['kocK'], hitMoves: M0(10) },
      '(in air) ← ← + Punch + Kick': { id: 'koLv2Air', go: 'air', air: 'float', poses: ['koaF'], winds: ['koaU'], hitMoves: M0(8) }, '(in air) → → + Punch + Kick': { id: 'koLv3Air', go: 'air', air: 'float', poses: ['koaU'], winds: ['koaF'], hitMoves: M0(10) },
      '↓ + Punch + Kick': { id: 'koTackle', tackle: true, go: 'dash', goPose: 'kogdW', noPage: true, poses: ['kogdS'], winds: ['kogdW'] },
    } }; }
for (const R of Object.values(KO)) { if (LABEL_JA[R.n] && LABEL_JA[R.n] !== R.j) console.warn('Kourai: label already used', R.n); LABEL_JA[R.n] = R.j; if (R.sup) LABEL_JA[`Lv${R.sup} Super: ${R.n}`] = `Lv${R.sup}超必殺技：${R.j}`; if (R.hits) R.hits.forEach((_, i) => { LABEL_JA[R.n + ' ' + (i + 1)] = R.j + '・' + (i + 1); }); }
Object.assign(LABEL_JA, { 'Unbroken Guard stance': '不壊の構え', 'Emperor Charge': '皇帝突進', 'Dragon Emperor (power-up)': '竜皇化', 'Dragon Emperor': '竜皇化' });
NF_COMBOS.kourai = []; // (his samples: js/sample-set.js, js/full-course.js)
