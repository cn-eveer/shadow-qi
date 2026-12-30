'use strict';
/* ================= Kanade (奏, key: kanade, 1.8.6): the one-man band. Fighter, poses, move table =================
   He plays the guitar; the drummer, the bassist, the pianist and the singer are figures of light that stand behind him only while they play.
   The instrument says how to guard: DRUMS = head (a crouch ducks them) · GUITAR = body · BASS = low · PIANO = overhead (中段) · VOICE = sleep.
   KN is the one table everything reads: frames, boxes, poses and steps (js/kanade-style.js plays it, js/kanade-draw.js draws it, the rows of SPEC_DATA below are made from it).
   su = the frame it hits (counted from the press) · ac / rc = active / recovery · d = damage row · g = guarded · p = on a hit · box = [near, far, low, high] in px from his feet
   W / S = wind-up and strike pose · dx = [[frame, px forward] …] (fixed, stops at the opponent) · hits = the frames of several hits · seq = the poses of several hits. */
const KN = {
  // ground
  knU: { c: 'U', n: 'Pick Slash', j: 'ピックスラッシュ', w: 'guitar', h: 'mid', su: 8, ac: 14, rc: 12, d: 30, g: -6, p: 3, box: [30, 118, 48, 112], W: 'uW', S: 'uS', dx: [[3, 0], [8, 12]], cx: 'tech' },
  knI: { c: 'I', n: 'Power Chord', j: 'パワーコード', w: 'guitar', h: 'mid', su: 12, ac: 14, rc: 15, d: 62, g: -10, p: 3, box: [36, 212, 48, 108], W: 'iW', S: 'iS', dx: [[5, 0], [11, 18]], cx: 'super', live: 1 },
  knJ: { c: 'J', n: 'Bass Line', j: 'ベースライン', w: 'bass', h: 'low', su: 8, ac: 14, rc: 14, d: 44, g: -8, p: 3, box: [20, 172, 0, 32], W: 'jW', S: 'jS', cx: 'tech', live: 1 },
  knK: { c: 'K', n: 'Crash', j: 'クラッシュ', w: 'drums', h: 'high', su: 12, ac: 14, rc: 16, d: 88, g: -12, p: 4, box: [70, 156, 110, 148], W: 'kW', S: 'kS', cx: 'super', live: 1 },
  kndU: { c: '↓ + U', n: 'Slap', j: 'スラップ', w: 'bass', h: 'low', su: 8, ac: 12, rc: 14, d: 25, g: -6, p: 3, box: [30, 100, 0, 44], W: 'duW', S: 'duS', cx: 'tech', low: 1 },
  kndI: { c: '↓ + I', n: 'Cymbal Riser', j: 'シンバルライザー', w: 'drums', h: 'high', su: 13, ac: 14, rc: 18, d: 85, g: -14, p: 'launch', box: [20, 98, 84, 226], W: 'diW', S: 'diS', cx: 'super', low: 1 },
  kndJ: { c: '↓ + J', n: 'Walking Bass', j: 'ウォーキングベース', w: 'bass', h: 'low', su: 8, ac: 14, rc: 15, d: 41, g: -8, p: 3, box: [28, 146, 0, 34], W: 'djW', S: 'djS', cx: 'tech', low: 1 },
  kndK: { c: '↓ + K', n: 'Sub Drop', j: 'サブドロップ', w: 'bass', h: 'low', su: 14, ac: 14, rc: 20, d: 80, g: -16, p: 'kd', box: [28, 196, 0, 40], W: 'dkW', S: 'dkS', low: 1 },
  // strings (every last step is -16 on guard)
  knU2: { n: 'Up Pick', j: 'アップピック', w: 'guitar', h: 'mid', su: 10, ac: 14, rc: 14, d: 34, g: -8, p: 3, box: [30, 122, 48, 112], W: 'uS', S: 'u2S', dx: [[3, 0], [10, 26]], step: 1 },
  knJ3: { n: 'Low Outro', j: 'ローアウトロ', w: 'bass', h: 'low', su: 12, ac: 14, rc: 18, d: 52, g: -16, p: 'kd', box: [20, 176, 0, 34], W: 'jW', S: 'jS', dx: [[3, 0], [12, 20]], step: 1 },
  knUK: { n: 'Crash Accent', j: 'クラッシュアクセント', w: 'drums', h: 'high', su: 13, ac: 14, rc: 18, d: 70, g: -16, p: 4, box: [60, 156, 110, 148], W: 'kW', S: 'kS', dx: [[3, 0], [12, 24]], step: 1 },
  knJ2: { n: 'Octave Run', j: 'オクターブラン', w: 'bass', h: 'low', su: 11, ac: 14, rc: 18, d: 46, g: -16, p: 3, box: [20, 172, 0, 34], W: 'jS', S: 'djS', dx: [[3, 0], [11, 26]], step: 1 },
  knJK: { n: 'Fill In', j: 'フィルイン', w: 'drums', h: 'high', su: 13, ac: 14, rc: 18, d: 72, g: -16, p: 'kd', box: [60, 156, 110, 148], W: 'kW', S: 'fkS', dx: [[3, 0], [12, 24]], step: 1 },
  knIK: { n: 'Chord Break', j: 'コードブレイク', w: 'drums', h: 'high', su: 13, ac: 14, rc: 18, d: 74, g: -16, p: 'kd', box: [60, 156, 110, 148], W: 'fkA', S: 'kS', dx: [[3, 0], [12, 30]], step: 1 },
  knKK: { n: 'Double Crash', j: 'ダブルクラッシュ', w: 'drums', h: 'high', su: 13, ac: 14, rc: 18, d: 78, g: -16, p: 'kd', box: [60, 156, 110, 148], W: 'fkB', S: 'fkS', dx: [[3, 0], [12, 30]], step: 1 },
  // techniques
  knWave: { c: '→ → + U', n: 'Feedback', j: 'フィードバック', w: 'guitar', h: 'mid', su: 17, ac: 20, rc: 22, d: 56, g: -10, p: 3, box: [40, 92, 54, 110], W: 'fuW', S: 'fuS', shot: { v: 18, reach: 350, live: 438 } },
  knLid: { c: '→ → + I', n: 'Grand Lid', j: 'グランドリッド', w: 'piano', h: 'ovh', su: 20, ac: 15, rc: 24, d: 78, g: -18, p: 'bounce', box: [24, 124, 36, 130], W: 'fiW', S: 'fiS' },
  knSlide: { c: '→ → + J', n: 'Knee Slide', j: 'ニースライド', w: 'bass', h: 'low', su: 16, ac: 18, rc: 22, d: 68, g: -16, p: 'kd', box: [6, 60, 0, 42], W: 'fjW', S: 'fjS', dx: [[8, 0], [24, 190]] },
  knRoll: { c: '→ → + K', n: 'Drum Roll Rush', j: 'ドラムロールラッシュ', w: 'drums', h: 'high', su: 18, ac: 24, rc: 24, d: [24, 26, 40], g: -18, p: 'launch', box: [30, 112, 96, 140], hits: [18, 27, 37], W: 'fkW', S: 'fkS',
    seq: [[18, 'fkA'], [25, 'fkA'], [27, 'fkB'], [34, 'fkB'], [37, 'fkS']], dx: [[8, 0], [22, 150], [40, 176]], armor: [6, 42] },
  knSing: { c: '← ← + U', n: 'Lullaby', j: 'ララバイ', w: 'voice', h: 'mid', su: 24, ac: 15, rc: 24, d: 20, g: -20, p: 3, W: 'buW', S: 'buS', ring: 1, box: [40, 242, 34, 122], sleep: 1 },
  knDrop: { c: '← ← + I', n: 'Piano Drop', j: 'ピアノドロップ', w: 'piano', h: 'ovh', su: 30, ac: 16, rc: 20, d: 75, g: -14, p: 'bounce', box: [252, 348, 0, 150], W: 'biW', S: 'biS' },
  knRest: { c: '← ← + J', n: 'Rest', j: '休符', w: 'voice', h: null, su: 8, ac: 15, rc: 15, d: 0, g: null, p: null, box: [-26, 40, 0, 140], W: 'bjS', S: 'bjS', counter: 1 },
  knSmash: { c: '← ← + K', n: 'Guitar Smash', j: 'ギタースマッシュ', w: 'guitar', h: 'mid', su: 16, ac: 15, rc: 24, d: 52, g: -18, p: 'kd', box: [18, 118, 40, 106], W: 'bkW', S: 'bkS', dx: [[6, 0], [17, 34]] }, // (16F only inside a combo: as an opener it is his armor break, as fast as his I: js/armor-break.js)
  // jump attacks
  knaU: { c: '(in air) U', n: 'Air Pick', j: 'エアピック', w: 'guitar', h: 'ovh', su: 11, ac: 12, rc: 8, d: 28, g: -6, p: 3, box: [20, 104, -30, 60], W: 'auW', S: 'auS', air: 1 },
  knaI: { c: '(in air) I', n: 'Air Chord', j: 'エアコード', w: 'guitar', h: 'ovh', su: 12, ac: 12, rc: 8, d: 58, g: -8, p: 4, box: [20, 136, -60, 60], W: 'aiW', S: 'aiS', air: 1 },
  knaJ: { c: '(in air) J', n: 'Low Octave', j: 'ローオクターブ', w: 'bass', h: 'ovh', su: 11, ac: 12, rc: 8, d: 40, g: -8, p: 3, box: [-34, 62, -72, 20], W: 'ajW', S: 'ajS', air: 1 },
  knaK: { c: '(in air) K', n: 'Axe Fall', j: 'アックスフォール', w: 'guitar', h: 'ovh', su: 13, ac: 12, rc: 8, d: 84, g: -10, p: 5, box: [14, 112, -30, 96], W: 'akW', S: 'akS', air: 1 },
  // air techniques (h0: the height he sinks to against someone on the floor, so the blow reaches them from any part of the jump)
  knRain: { c: '(in air) → → + I', n: 'Key Rain', j: 'キーレイン', w: 'piano', h: 'ovh', su: 16, ac: 16, rc: 15, d: 70, g: -16, p: 'bounce', box: [40, 176, -110, 60], W: 'afiW', S: 'afiS', air: 2, h0: 100 },
  knTom: { c: '(in air) → → + K', n: 'Tom Tumble', j: 'タムタンブル', w: 'drums', h: 'ovh', su: 16, ac: 18, rc: 15, d: [30, 44], g: -18, p: 'launch', box: [24, 116, 0, 120], hits: [16, 24], W: 'ftW', S: 'fkS', seq: [[16, 'fkA'], [24, 'fkS']], air: 2, h0: 44 },
  knStage: { c: '(in air) ← ← + J', n: 'Stage Drop', j: 'ステージドロップ', w: 'bass', h: 'ovh', su: 18, ac: 15, rc: 20, d: 66, g: -20, p: 'kd', box: [-50, 118, 0, 60], W: 'asW', S: 'fjS', air: 2, drop: 1 },
  // supers
  knLv2: { c: '← ← + Punch + Kick', n: 'Guitar Solo', j: 'ギターソロ', w: 'guitar', h: 'mid', su: 16, ac: 110, rc: 30, d: [24, 24, 24, 24, 24, 24, 24, 24, 24, 64], g: -24, p: 'kd', box: [30, 380, 20, 140], hits: [16, 28, 40, 50, 58, 66, 74, 82, 100, 120], sup: 2, W: 'fuW', S: 'iS', dx: [[14, 0], [22, 40]],
    seq: [[14, 'iS'], [22, 'uW'], [28, 'uS'], [35, 'iW'], [40, 'iS'], [47, 'uW'], [50, 'uS'], [54, 'uW'], [58, 'uS'], [62, 'uW'], [66, 'uS'], [70, 'uW'], [74, 'uS'], [78, 'uW'], [82, 'uS'], [92, 'fuW'], [98, 'fjS'], [110, 'iW'], [120, 'fuS']] },
  knLv3: { c: '→ → + Punch + Kick', n: 'Full Band', j: 'フルバンド', w: 'guitar', h: 'mid', su: 18, ac: 200, rc: 40, d: [26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 90], g: -40, p: 'kd', box: [40, 326, 0, 150], hits: [18, 34, 44, 54, 72, 84, 96, 120, 132, 144, 166, 210], sup: 3, W: 'pwW', S: 'pwS', dx: [[10, 0], [20, 30]],
    seq: [[16, 'kS'], [32, 'kW'], [36, 'kS'], [58, 'jW'], [70, 'jS'], [102, 'biW'], [118, 'biS'], [150, 'buW'], [164, 'buS'], [184, 'iW'], [204, 'fuW'], [210, 'iS'], [232, 'pwS']] },
  knLv2Air: { c: '(in air) ← ← + Punch + Kick', n: 'Sky Solo', j: 'スカイソロ', w: 'guitar', h: 'ovh', su: 14, ac: 92, rc: 24, d: [24, 24, 24, 24, 24, 24, 24, 64], g: -20, p: 'kd', box: [0, 262, -120, 140], hits: [14, 26, 38, 48, 58, 68, 80, 98], sup: 2, W: 'aiW', S: 'aiS', air: 3,
    seq: [[14, 'aiS'], [22, 'auW'], [26, 'auS'], [34, 'aiW'], [38, 'aiS'], [45, 'auW'], [48, 'auS'], [55, 'aiW'], [58, 'aiS'], [65, 'auW'], [68, 'auS'], [76, 'aiW'], [80, 'aiS'], [90, 'akW'], [98, 'akS']] },
  knLv3Air: { c: '(in air) → → + Punch + Kick', n: 'Rooftop Concert', j: 'ルーフトップコンサート', w: 'guitar', h: 'ovh', su: 16, ac: 140, rc: 36, d: [30, 30, 30, 30, 34, 34, 34, 34, 34, 100], g: -40, p: 'kd', box: [0, 300, -140, 150], hits: [16, 28, 40, 54, 66, 78, 92, 104, 118, 146], sup: 3, W: 'pwW', S: 'aiS', air: 3,
    seq: [[16, 'kS'], [38, 'kS'], [48, 'ajW'], [54, 'ajS'], [74, 'ajS'], [86, 'afiW'], [92, 'afiS'], [112, 'buW'], [118, 'buS'], [136, 'akW'], [146, 'akS']] },
};
/* the engine adds its own weight to every kind of blow: these factors bring the damage that lands on a standing opponent back to column d (measured: tools/qa/run.js) */
for (const [ids, k] of [['knU', 30 / 31], ['knI', 62 / 70], ['knJ', 44 / 48], ['knK', 88 / 102], ['kndU', 25 / 27], ['kndI', 85 / 104], ['kndJ', 41 / 46], ['kndK', 80 / 103], ['knWave', 56 / 75], ['knLid', 78 / 110], ['knSlide', 68 / 91], ['knRoll', 90 / 77], ['knSing', 20 / 28], ['knDrop', 75 / 96], ['knSmash', 52 / 75],
  ['knaU', 28 / 40], ['knaI', 58 / 83], ['knaJ', 40 / 58], ['knaK', 84 / 121], ['knRain', 70 / 79], ['knTom', 74 / 59], ['knStage', 66 / 85], ['knU2', .95], ['knJ3', .9], ['knUK', .87], ['knJ2', .9], ['knJK', .87], ['knIK', .87], ['knKK', .87]]) KN[ids].dm = k;
CHARS.kanade = {
  name: 'CASEY', title: 'One-Man Band', nameJa: 'ケイシー', titleJa: 'ひとりバンド', dmgMul: 1, scale: 0.98, walk: 3.6, back: 3.0, jumpX: 4.4, jumpV: 18, jugDmg: 1,
  pDmg: 1, kDmg: 1, pReach: 1, kReach: 1, chargeRate: 0.7, auraCol: '47,230,207', fxCol: '150,255,240',
  sp: {}, spBF: {}, sup: null,
  colors: { coat: '#17242b', coat2: '#0d161b', line: '#00c7ae', shirt: '#f3ead8', trou: '#2a3a42', trou2: '#1d2a31', boot: '#0b1013', skin: '#e9bd97', skin2: '#cf9f7c', hair: '#f6efe0', hair2: '#d8c7a6', gold: '#ffcf4a', g1: '#00c7ae', g2: '#007e74' },
  meterCol: ['#0fb8a2', '#d9fff8'], bannerCol: 'rgba(0,150,130,.9)', idle: 'knIdle', chargePose: 'knpwS', winPose: 'knWin', atkCD: 7, recoverT: 8, hitFx: 'ring',
};
CHARS.kanade.altColors = { ...CHARS.kanade.colors, coat: '#7a1f33', coat2: '#4d1220', line: '#ffb52e', shirt: '#1c1c22', trou: '#26242c', trou2: '#1a181f', hair: '#2a2430', hair2: '#17131b', g1: '#ff8a2a', g2: '#a94a10' };
CHARS.kanade.key = 'kanade';
GHOST_TINT.kanade = new Proxy({}, { get: () => '#2fe6cf' });
DEMO_VS.kanade = 'brawler';

/* ---- poses (ga = the angle of the guitar on its strap, gh = the guitar is held by its neck at this angle, shut = eyes closed: KNX, read by the drawing) ---- */
const KNX = {};
{ const P = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, x) => ({ t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, ...(x || {}) }), LEGS = [28, 4, -26, -12], CR = [95, -40, -45, -105];
  const K = {
    Idle: P(4, 46, 104, 6, 84, ...LEGS), Crouch: P(16, 46, 104, 6, 84, ...CR), Hit: P(-20, 20, 60, -30, 10, 30, -10, -20, -40),
    uW: P(-8, 50, 104, 212, 178, 20, 4, -34, -20, { ga: 34 }), uS: P(18, 50, 100, 62, 84, 44, 8, -40, -12, { ga: 14 }), u2S: P(-6, 52, 106, 150, 168, 40, 6, -38, -14, { ga: 40 }),
    iW: P(-18, 54, 118, 236, 226, 14, 8, -38, -30, { ga: 62 }), iS: P(14, 66, 92, 26, 52, 52, 8, -44, -12, { ga: 0 }),
    jW: P(-14, 40, 104, 10, 96, 52, -46, -4, -66, { ga: 48 }), jS: P(32, 26, 52, 0, 54, 64, -10, -48, -34, { ga: -30 }),
    kW: P(-12, 205, 188, -50, -40, 14, 2, -28, -14), kS: P(14, 88, 92, -62, -58, 46, 6, -40, -12),
    duW: P(8, 40, 100, -30, 40, ...CR, { ga: 40 }), duS: P(28, 36, 70, 30, 66, ...CR, { ga: -18 }),
    diW: P(34, 20, 30, -20, -10, ...CR, { ga: -10 }), diS: P(-10, 160, 172, -60, -70, 34, 4, -30, -20, { ga: 34 }),
    djW: P(4, 46, 110, 20, 104, ...CR, { ga: 50 }), djS: P(36, 30, 56, 6, 60, ...CR, { ga: -34 }),
    dkW: P(-6, 210, 190, 200, 186, 60, -40, -10, -70), dkS: P(40, 40, 24, 30, 16, 96, -44, -48, -108),
    fuW: P(-24, 60, 122, -40, 30, 40, -20, -30, -46, { ga: 74 }), fuS: P(4, 78, 92, 0, 60, 48, 10, -50, -20, { ga: 6 }),
    fiW: P(-6, 206, 184, 214, 190, 16, 4, -24, -10), fiS: P(34, 70, 50, 62, 44, 56, 4, -44, -24),
    fjW: P(-22, 50, 110, 226, 210, 70, -30, -6, -80, { ga: 40 }), fjS: P(-26, 52, 104, 8, 88, 88, 84, 30, -92, { ga: 40 }),
    fkW: P(-24, 196, 214, 176, 190, 86, -10, -34, -76, { ga: 40 }), fkA: P(24, 84, 96, -40, 0, 64, 4, -50, -40), fkB: P(20, -30, 10, 86, 98, 20, -30, -20, -50), fkS: P(-14, 158, 172, 146, 164, 44, 4, -40, -20),
    buW: P(-20, 62, 250, -30, -20, 18, 4, -22, -10, { hd: -8, shut: 1 }), buS: P(-6, 84, 104, 70, 96, 26, 4, -30, -12, { hd: -10, shut: 1 }),
    biW: P(-10, 196, 182, 10, 84, 18, 4, -28, -10), biS: P(10, 60, 34, 10, 84, 34, 4, -30, -10),
    bjS: P(0, 70, 100, 60, 92, 16, 2, -16, -6, { shut: 1 }), bjH: P(12, 92, 84, -50, -40, 40, 6, -36, -12),
    bkW: P(-14, 214, 186, 206, 180, 10, 4, -40, -30, { gh: 128 }), bkS: P(34, 72, 58, 62, 48, 62, 4, -48, -24, { gh: -14 }),
    thW: P(20, 86, 96, 60, 90, 50, 4, -34, -20), thS: P(-20, 150, 170, 120, 150, 20, 4, -30, -14),
    gdGo: P(48, 70, 84, -40, -20, 60, -14, -56, -50, { ga: -20 }), gdS: P(56, 100, 96, -60, -60, 76, 0, -66, -50, { ga: -30 }),
    pwW: P(30, 20, 60, 20, 60, ...CR), pwS: P(-14, 60, 110, 204, 186, 30, 4, -34, -14, { ga: 50 }),
    Win: P(-18, 56, 116, 212, 184, 36, 4, -34, -14, { ga: 58 }), Bow: P(44, 40, 60, 10, 50, 10, 2, -8, -2, { ga: -6 }), Tune: P(10, 60, 122, 10, 92, 20, 2, -20, -10, { ga: 30, hd: 12 }),
    auW: P(-8, 50, 104, 212, 178, 70, -40, -30, -110, { ga: 34 }), auS: P(44, 50, 84, 40, 48, 60, -60, -78, -70, { ga: -12 }),
    aiW: P(-22, 54, 118, 236, 226, 96, 60, -40, -120, { ga: 62 }), aiS: P(14, 50, 60, 20, 30, 104, 92, -84, -96, { ga: -40 }),
    ajW: P(-4, 46, 110, 20, 104, 112, -34, 96, -50, { ga: 50 }), ajS: P(2, 30, 56, 6, 60, 6, 2, -6, -10, { ga: -34 }),
    akW: P(-34, 214, 186, 206, 180, -20, -110, -40, -120, { gh: 126 }), akS: P(58, 60, 40, 50, 30, 96, 20, 40, -60, { gh: -44 }),
    ju1: P(-6, 50, 100, 196, 150, 104, -40, 60, -86, { ga: 44 }), ju2: P(-10, 52, 110, 172, 176, 102, 88, -88, -100, { ga: 58 }), ju3: P(12, 44, 96, 60, 110, 46, -34, -10, -76, { ga: 10 }),
    asW: P(74, 170, 164, 200, 206, -66, -84, -84, -96, { ga: -14 }), ftW: P(40, 214, 236, 100, 40, 110, -20, 96, -40),
    afiW: P(-10, 206, 184, 214, 190, 92, 2, 78, -14), afiS: P(26, 70, 50, 62, 44, 94, 4, 80, -12),
    // moving about: he walks to a beat, the guitar swings on its strap
    Guard: P(-4, 70, 140, 30, 110, 26, 4, -28, -14, { ga: 46 }), Jump: P(8, 46, 104, 6, 84, 80, 10, 10, -60), Land: P(26, 46, 100, 6, 80, 60, -30, -26, -66, { ga: 8 }),
    Dash: P(34, 46, 100, -40, 0, 62, -12, -52, -34, { ga: 6 }), BDash: P(-14, 50, 110, 20, 90, -6, -30, -40, -6, { ga: 34 }),
    Sleep: P(20, 14, 24, -4, 8, 34, -8, -16, -40, { hd: 16 }), // (whoever he puts to sleep: on their feet, head and arms hanging)
  };
  for (const k of Object.keys(K)) { const { ga, gh, shut, ...p } = K[k]; POSES['kn' + k] = p; KNX['kn' + k] = { ga: ga == null ? 22 : ga, gh, shut }; } }

/* ---- the rows the engine is built from ---- */
{ const BODY = { mid: 'mid', high: 'high', low: 'low', ovh: 'ovh' }, eff = p => p === 'launch' ? 'hit:launch' : p === 'bounce' ? 'hit:bounce' : p === 'kd' ? 'hit:kd' : p;
  const row = R => { const H = R.hits || [R.su], D = Array.isArray(R.d) ? R.d : [R.d], n = H.length;
    return { c: R.c, nm: (R.sup ? `Lv${R.sup} Super: ` : '') + R.n, hits: H.map((t, i) => { const su = i ? t - H[i - 1] : t + 1, ac = i < n - 1 ? Math.min(8, H[i + 1] - t - 1) : Math.max(4, R.su + R.ac - t), l = n > 1 ? R.n + ' ' + (i + 1) : R.n;
      return i < n - 1 ? NS(l, BODY[R.h], su, ac, R.box, D[i]) : NH(n > 1 ? R.n : l, BODY[R.h], su, ac, R.rc, R.g, eff(R.p), R.box, D[i], { cx: R.cx || (R.air ? 'air' : null) }); }) }; };
  const rows = Object.entries(KN).filter(([, R]) => R.c && !R.counter).map(([, R]) => row(R));
  const str = (c, ...ids) => { const a = ids.map(id => KN[id]); rows.push({ c, nm: a[a.length - 1].n, hits: a.map(R => NH(R.n, BODY[R.h], R.su, R.ac, R.rc, R.g, eff(R.p), R.box, R.d, {})) }); };
  str('U, U', 'knU', 'knU2'); str('U, U, J', 'knU', 'knU2', 'knJ3'); str('U, K', 'knU', 'knUK'); str('J, J', 'knJ', 'knJ2'); str('J, K', 'knJ', 'knJK'); str('I, K', 'knI', 'knIK'); str('K, K', 'knK', 'knKK');
  rows.push({ c: '← ← + J', nm: 'Rest', hits: [NH('Rest stance', 'mid', 8, 15, 15, null, null, null, 0, { cx: null }), NH('Rest', 'mid', 10, 4, 20, null, 'hit:kd', [0, 110, 30, 130], 40, { cx: null })] }); // (the second blow is only the engine's stand-in for a super's blow: everything else is answered by sleep, js/kanade-music.js)
  rows.push({ c: '↓ + Punch + Kick', nm: 'Stage Dive', hits: [NH('Stage Dive', 'mid', 16, 6, 26, -14, 'hit:launch', [10, 104, 20, 106], 51, { tr: 280, cx: null })] });
  rows.push({ c: 'Punch + Kick', nm: 'LIVE Concert (power-up)', hits: [NH('LIVE Concert', null, 10, 8, 31, -24, 'hit:down · power-up', [50, 110, 80, 120], 40)] });
  SPEC_DATA.kanade = rows; }
{ const p = k => 'kn' + k, np = id => ({ pose: p(KN[id].S), wind: p(KN[id].W) }), ap = id => ({ pose: p(KN[id].S), poseA: p(KN[id].S), wind: p(KN[id].W) }), sq = (id, slot, x) => ({ id, slot, mode: 'seq', go: 'none', goPose: p(KN[id].W), poses: [p(KN[id].S)], winds: [p(KN[id].W)], ...(x || {}) }), M0 = n => Array.from({ length: n }, () => ({}));
  SPEC_CFG.kanade = {
    idle: 'knIdle', crouch: 'knCrouch', aura: '47,230,207', power: ['LIVE CONCERT', 'ライブコンサート'],
    normals: { U: np('knU'), J: np('knJ'), I: np('knI'), K: np('knK'), dU: np('kndU'), dJ: np('kndJ'), dI: np('kndI'), dK: np('kndK') },
    air: { p0: ap('knaU'), k0: ap('knaJ'), p1: ap('knaI'), k1: ap('knaK') },
    strings: { 'U, U': ['knU2'], 'U, U, J': ['knU2', 'knJ3'], 'U, K': ['knUK'], 'J, J': ['knJ2'], 'J, K': ['knJK'], 'I, K': ['knIK'], 'K, K': ['knKK'] },
    stringPose: Object.fromEntries(['knU2', 'knJ3', 'knUK', 'knJ2', 'knJK', 'knIK', 'knKK'].map(id => [id, [p(KN[id].W), p(KN[id].S)]])),
    tech: {
      '→ → + U': sq('knWave', 'fP'), '→ → + I': sq('knLid', 'fPH', { armor: [6, 20] }), '→ → + J': sq('knSlide', 'fK'), '→ → + K': sq('knRoll', 'fKH', { armor: [6, 42] }),
      '← ← + U': sq('knSing', 'bP', { armor: [8, 24] }), '← ← + I': sq('knDrop', 'bPH'), '← ← + K': sq('knSmash', 'bKH'),
      '← ← + J': { id: 'knRest', slot: 'bK', mode: 'parry', counter: 'knRestHit', base: 'pushParry', parryPose: 'knbjS', poses: ['knbjH'], winds: ['knbjS'] },
      '(in air) → → + I': { ...sq('knRain'), go: 'air', air: 'stay' }, '(in air) → → + K': { ...sq('knTom'), go: 'air', air: 'stay' }, '(in air) ← ← + J': { ...sq('knStage'), go: 'air', air: 'stay' },
    },
    supers: {
      'Punch + Kick': { id: 'knLv1', go: 'step', poses: ['knpwS'], winds: ['knpwW'] },
      '← ← + Punch + Kick': { id: 'knLv2', go: 'none', poses: ['kniS'], winds: ['kniW'], hitMoves: M0(10) }, '→ → + Punch + Kick': { id: 'knLv3', go: 'none', poses: ['kniS'], winds: ['kniW'], hitMoves: M0(12) },
      '(in air) ← ← + Punch + Kick': { id: 'knLv2Air', go: 'air', air: 'float', poses: ['knaiS'], winds: ['knaiW'], hitMoves: M0(8) }, '(in air) → → + Punch + Kick': { id: 'knLv3Air', go: 'air', air: 'float', poses: ['knaiS'], winds: ['knaiW'], hitMoves: M0(10) },
      '↓ + Punch + Kick': { id: 'knTackle', tackle: true, go: 'dash', goPose: 'kngdGo', noPage: true, poses: ['kngdS'], winds: ['kngdGo'] },
    } }; }
for (const R of Object.values(KN)) { LABEL_JA[R.n] = R.j; if (R.sup) LABEL_JA[`Lv${R.sup} Super: ${R.n}`] = `Lv${R.sup}超必殺技：${R.j}`; if (R.hits) R.hits.forEach((_, i) => { LABEL_JA[R.n + ' ' + (i + 1)] = R.j + '・' + (i + 1); }); }
Object.assign(LABEL_JA, { 'Finale': 'フィナーレ', 'Rest stance': '休符', 'Stage Dive': 'ステージダイブ', 'LIVE Concert (power-up)': 'ライブコンサート', 'LIVE Concert': 'ライブコンサート', 'Cable Wrap': 'ケーブルラップ' });
NF_COMBOS.kanade = []; // (his samples: js/combo-set.js, js/sample-set.js, js/full-course.js)
