'use strict';
/* ================= Kuro's twelve animals (干支) and the supers' look (Kuro, Tetsu, Mei) =================
   From the frame data page (Appendix B of the Kuro handover): each of Kuro's techniques and supers is one of the twelve animals (his normals, jump
   attacks and strings are plain). The animal, drawn whole, leaps out of the hit area at each hit; a multi-hit move or a super names each hit in a
   banner at the top; sparks and swing trails take the animal's colour; a flame aura in the animal's colour burns round him through the move;
   Rabbit Back-flip Kick turns him into a rabbit for the leap. (On request: no kanji or zodiac characters anywhere, and no animal spirit behind him.)
   Supers (all three): the stage darkens behind a glow and turning rays in the fighter's colour (Kuro: a ring of the twelve animals; Tetsu: rising qi
   flames; Mei: drifting golden clouds), and the fighter is outlined in light while the super runs (softly while the Lv1 power-up lasts). */
const ZOD = {
  '子': { kana: 'ねずみ', e: 'Rat', j: '鼠', rgb: '170,180,215', spirit: 'rat' }, '丑': { kana: 'うし', e: 'Ox', j: '牛', rgb: '200,130,80', spirit: 'bull' },
  '寅': { kana: 'とら', e: 'Tiger', j: '虎', rgb: '255,165,50', spirit: 'tiger' }, '卯': { kana: 'うさぎ', e: 'Rabbit', j: '兎', rgb: '255,170,205', spirit: 'rabbit' },
  '辰': { kana: 'たつ', e: 'Dragon', j: '龍', rgb: '95,225,205', spirit: 'dragon' }, '巳': { kana: 'へび', e: 'Snake', j: '蛇', rgb: '130,225,100', spirit: 'serpent' },
  '午': { kana: 'うま', e: 'Horse', j: '馬', rgb: '255,120,90', spirit: 'horse' }, '未': { kana: 'ひつじ', e: 'Sheep', j: '羊', rgb: '240,236,220', spirit: 'sheep' },
  '申': { kana: 'さる', e: 'Monkey', j: '猿', rgb: '235,195,90', spirit: 'monkey' }, '酉': { kana: 'とり', e: 'Bird', j: '鳥', rgb: '120,175,255', spirit: 'bird' },
  '戌': { kana: 'いぬ', e: 'Dog', j: '犬', rgb: '190,150,110', spirit: 'dog' }, '亥': { kana: 'いのしし', e: 'Boar', j: '猪', rgb: '220,100,140', spirit: 'boar' },
  'B': { kana: 'うし', e: 'Bull', j: '牛', rgb: '235,80,60', spirit: 'bull' } }; // (the bull: not one of the twelve — Ox Push; the ox (丑) is → → + J)
const ZOD_ORDER = '子丑寅卯辰巳午未申酉戌亥';
// every label → its animal (a move's own row first: "Rat Jab" is the rat, even inside U, I)
const KURO_Z = {}; for (const r of SPEC_DATA.ninja) { const z0 = (r.z || '').charAt(0); if (z0 && !(r.nm in KURO_Z)) KURO_Z[r.nm] = z0; for (const h of r.hits) { const z = (h.z || z0 || '').charAt(0); if (z && !(h.l in KURO_Z)) KURO_Z[h.l] = z; } }
const isKuro = f => f && f.key === 'ninja' && isSpec(f);
// only his techniques (the → / ← commands) and supers carry an animal: normals, jump attacks and strings stay plain
const KURO_TECH = new Set([...SPEC_DATA.ninja.filter(r => /[←→]|Punch \+ Kick/.test(r.c)).map(r => r.nm), ...Object.keys(KURO_FOLLOW_Z)]);
Object.assign(KURO_Z, KURO_FOLLOW_Z); // (the techniques' follow-ups: spec-kuro-tech.js)
function kuroZNow(f) { // the animal of the hit coming out now: { z, i (which hit), n (how many), label }
  const mv = f.state === 'attack' && f.move; if (!mv || !KURO_TECH.has(mv.label)) return null;
  if (mv.kHits && mv.kHits.length > 1 && mv.kHits[0].z) { const n = mv.kHits.length, i = clamp(f.hitCount || 0, 0, n - 1), h = mv.kHits[i]; const z = h.z || KURO_Z[mv.label]; return z ? { z, i, n, label: h.l || mv.label } : null; }
  const z = KURO_Z[mv.label]; return z ? { z, i: 0, n: mv.kHits ? mv.kHits.length : 1, label: mv.label } : null;
}
const kuroActive = (f, mv) => mv && mv.hitbox && f.mf > mv.startup && f.mf <= mv.startup + mv.active;

// ---------- the animals: each one drawn whole (side view, facing right), bursting out of the hit area ----------
// The twelve zodiac animals, side view facing right, in a ~120×100 box centred on (0,0). b: filled body; s: lines only (tails, whiskers, stripes); e: eye.
const ZOD_ART = {
  '子': { // rat: scurrying, long tail
    b: 'M-30,8 C-32,-6 -18,-16 0,-16 C12,-16 22,-12 30,-6 L44,0 C47,2 46,5 42,6 L30,8 C26,13 20,15 14,16 L16,22 L10,22 L6,16 L-12,16 L-10,22 L-17,22 L-20,14 C-26,13 -29,11 -30,8 Z M10,-14 C8,-24 18,-26 20,-16 Z',
    s: 'M-30,8 C-46,10 -56,0 -52,-12 C-50,-18 -44,-18 -44,-12 M38,0 L50,-4 M38,2 L51,2', e: [34, -3] },
  '寅': { // tiger: stalking, long body, tail curled up, stripes
    b: 'M-40,-10 C-30,-18 0,-18 20,-16 C26,-22 36,-24 44,-18 C50,-14 52,-8 50,-2 L46,2 C42,6 36,6 32,2 C30,8 28,12 26,14 L30,32 L23,32 L18,16 L-22,16 L-20,32 L-27,32 L-30,14 C-36,12 -42,6 -42,-2 Z M-10,16 L-6,32 L-12,32 L-14,16 Z M8,16 L12,32 L6,32 L4,16 Z M30,-22 L32,-30 L38,-22 Z M40,-20 L44,-28 L46,-18 Z',
    s: 'M-42,-4 C-56,-6 -60,-22 -52,-32 C-48,-36 -44,-32 -46,-28 M-26,-16 L-22,-4 M-14,-17 L-12,-2 M-2,-17 L0,-4 M10,-17 L8,-5 M46,2 L56,0 M46,0 L56,-6', e: [42, -10] },
  '卯': { // rabbit: mid-hop, long ears
    b: 'M-30,10 C-34,-4 -20,-14 -4,-12 C6,-12 12,-8 16,-6 C18,-14 26,-18 34,-14 C40,-10 42,-2 38,2 L30,6 C28,12 22,16 14,18 L26,26 C28,28 26,30 22,30 L4,24 L-14,22 L-30,28 L-34,26 L-24,18 C-28,16 -30,14 -30,10 Z M20,-14 C14,-30 18,-46 26,-48 C30,-40 28,-24 26,-14 Z M28,-15 C28,-32 36,-46 42,-44 C44,-36 38,-22 32,-13 Z M-30,4 C-38,2 -40,10 -34,12 Z',
    s: 'M38,0 L48,-2 M38,2 L48,4', e: [32, -8] },
  '辰': { // dragon: a long winding body, horns, whiskers, claws
    b: 'M30,-26 C38,-34 50,-32 56,-24 L62,-20 L56,-14 C52,-12 46,-12 42,-14 C36,-6 28,0 16,2 C2,4 -6,-6 -18,-6 C-30,-6 -36,6 -46,8 C-54,10 -60,6 -62,0 C-56,2 -50,0 -46,-4 C-38,-14 -28,-18 -16,-18 C-2,-18 6,-10 16,-10 C24,-10 28,-18 30,-26 Z M14,0 L18,14 L24,16 L16,18 L10,6 Z M-12,-6 L-12,10 L-6,14 L-16,14 L-20,-4 Z',
    s: 'M38,-30 C34,-40 26,-44 20,-42 M44,-31 C44,-42 40,-48 34,-50 M58,-16 C66,-8 70,4 62,10 M56,-14 C58,-2 54,8 46,10 M-16,-18 L-14,-24 L-8,-18 L-4,-24 L2,-16 L6,-22 L10,-12 M-62,0 L-68,-8 M-62,0 L-70,4', e: [48, -24] },
  '巳': { // snake: coiled, head raised to strike, forked tongue
    b: 'M-40,24 C-50,24 -54,14 -46,8 C-36,0 -10,4 0,8 C10,12 14,20 6,26 C-6,32 -34,30 -40,24 Z M-4,8 C-14,-4 -12,-18 0,-26 C8,-32 18,-32 26,-30 C32,-30 36,-26 34,-22 C32,-18 26,-18 20,-20 C12,-22 6,-18 6,-12 C6,-4 10,2 12,8 Z',
    s: 'M-36,16 C-26,12 -10,14 -4,18 M-30,22 C-20,20 -8,22 -2,24 M34,-24 L42,-26 L46,-30 M42,-26 L46,-22', e: [26, -26] },
  '午': { // horse: galloping, mane and tail flying
    b: 'M-36,-6 C-30,-14 -4,-16 12,-12 C18,-18 22,-30 28,-38 L32,-44 L36,-38 C42,-34 48,-26 50,-20 C52,-16 48,-12 44,-14 L36,-20 C34,-14 32,-6 30,0 C28,6 24,10 20,12 L34,22 L32,28 L14,16 L-16,16 L-34,26 L-38,22 L-24,10 C-34,6 -38,0 -36,-6 Z M4,14 L10,34 L4,34 L-2,16 Z M-10,14 L-18,32 L-24,30 L-16,12 Z',
    s: 'M30,-40 C22,-34 18,-24 14,-14 M26,-36 C18,-32 12,-24 10,-16 M-36,-4 C-48,-8 -56,-2 -60,8 M-36,-2 C-46,2 -50,10 -50,18', e: [38, -32] },
  '未': { // sheep: a round woolly body, curled horn
    b: 'M-34,-4 C-40,-14 -30,-24 -20,-20 C-16,-30 -2,-30 2,-22 C8,-30 22,-28 22,-18 C30,-20 34,-12 30,-6 C36,-2 34,8 26,10 C26,18 16,22 8,18 C2,24 -12,24 -16,18 C-26,22 -36,14 -32,6 C-40,4 -40,-4 -34,-4 Z M24,-14 C30,-20 40,-18 44,-12 C48,-6 48,2 44,4 C40,6 34,4 30,0 Z M-20,18 L-20,34 L-26,34 L-26,16 Z M-4,20 L-4,34 L-10,34 L-10,20 Z M8,18 L10,34 L4,34 L2,20 Z M18,14 L20,34 L14,34 L12,16 Z',
    s: 'M30,-16 C24,-24 30,-30 36,-26 C40,-22 36,-18 33,-20 M28,-10 C24,-6 26,0 32,2', e: [38, -10] },
  '申': { // monkey: crouched to spring, long arms, curled tail
    b: 'M-14,-4 C-18,-16 -8,-24 4,-22 C8,-30 18,-34 26,-30 C34,-26 36,-16 30,-10 C26,-6 20,-6 16,-8 C14,0 10,8 4,10 L14,20 L26,22 L26,26 L10,26 L-4,14 L-12,24 L-20,26 L-20,22 L-14,18 C-18,10 -16,2 -14,-4 Z M10,-14 L22,0 L36,4 L38,8 L30,8 L18,4 L6,-6 Z M18,-32 C12,-36 10,-28 14,-26 Z',
    s: 'M-16,4 C-34,8 -42,-6 -36,-18 C-32,-26 -24,-22 -26,-16', e: [26, -24] },
  '酉': { // bird: a hawk in flight, wings raised, talons forward
    b: 'M-30,4 C-20,-2 0,-4 14,-2 C22,-8 32,-8 36,-2 L44,2 L36,4 C32,8 24,10 16,10 C4,12 -14,12 -30,4 Z M-10,0 C-14,-14 -28,-30 -48,-40 C-30,-38 -16,-34 -6,-24 C-4,-32 4,-40 14,-46 C12,-32 10,-18 8,-2 Z M-30,4 L-50,-2 L-46,6 L-52,12 L-30,8 Z',
    s: 'M2,10 L8,22 L14,22 M8,22 L10,26 M-4,10 L0,22 L6,24 M-40,-34 L-36,-26 M-30,-34 L-26,-24 M4,-34 L4,-22', e: [30, -4] },
  '戌': { // dog: running, ears up, tail up
    b: 'M-34,-6 C-28,-14 -4,-14 14,-12 C18,-20 24,-26 32,-26 L30,-34 L36,-28 C42,-26 48,-20 50,-14 L52,-10 L44,-6 C40,-4 34,-6 32,-8 C30,0 26,6 20,10 L32,22 L30,26 L14,14 L-18,14 L-32,24 L-36,20 L-24,8 C-32,4 -36,0 -34,-6 Z M2,12 L8,30 L2,30 L-4,14 Z M-12,12 L-18,30 L-24,28 L-18,10 Z',
    s: 'M-34,-4 C-44,-10 -48,-20 -46,-28', e: [40, -18] },
  '亥': { // boar: charging head-down, bristled back, tusks
    b: 'M-40,4 C-44,-8 -32,-20 -12,-22 C6,-24 22,-18 32,-8 L44,-2 C50,0 50,8 46,10 L34,10 C30,14 24,16 18,16 L20,30 L14,30 L10,16 L-20,16 L-22,30 L-28,30 L-30,14 C-36,12 -40,10 -40,4 Z M-6,16 L-4,30 L-10,30 Z M2,16 L6,30 L0,30 Z M20,-18 L24,-26 L28,-14 Z',
    s: 'M40,6 C46,2 48,-4 46,-10 M36,8 C40,4 42,-2 40,-6 M-34,-14 L-38,-22 M-26,-18 L-28,-26 M-18,-20 L-18,-28 M-10,-21 L-8,-29 M-2,-21 L2,-29 M6,-20 L10,-28 M-40,2 C-46,0 -48,-6 -46,-10', e: [30, -8] },
};
ZOD_ART['B'] = { // bull: a big shoulder hump, head lowered to charge, horns forward, tail up, snorting
  b: 'M-48,-4 C-48,-16 -34,-20 -20,-20 C-6,-22 2,-34 16,-32 C28,-30 34,-20 38,-12 L46,-8 C52,-6 58,0 60,8 C62,14 58,18 52,16 L44,14 C40,16 34,14 32,10 C28,14 24,16 20,18 L26,32 L19,34 L12,20 L-24,18 L-30,32 L-37,32 L-36,14 C-44,10 -48,4 -48,-4 Z M-12,18 L-18,32 L-24,32 L-20,18 Z M2,18 L10,32 L4,34 L-4,18 Z M38,-10 C36,-22 46,-28 56,-24 C50,-22 44,-18 43,-10 Z M45,-8 C48,-18 58,-20 66,-14 C60,-14 54,-10 50,-5 Z',
  s: 'M-48,-4 C-58,-12 -60,-24 -56,-32 L-52,-36 M60,12 C66,12 70,8 76,10 M58,16 C64,20 70,18 74,22', e: [48, 0] };
ZOD_ART['丑'] = { // ox: big and calm, head level, a hump, wide curved horns, a yoke of a neck
  b: 'M-46,-10 C-42,-24 -20,-26 -4,-22 C4,-30 16,-30 24,-22 C30,-18 34,-14 38,-12 L48,-10 C54,-8 56,0 52,6 L46,10 C42,12 36,10 32,6 C30,12 26,16 22,18 L22,34 L15,34 L13,18 L-24,18 L-26,34 L-33,34 L-34,16 C-44,12 -48,2 -46,-10 Z M-8,18 L-6,34 L-12,34 Z M4,18 L8,34 L2,34 Z M36,-12 C30,-14 24,-22 28,-30 C32,-24 36,-20 42,-18 Z M40,-12 C44,-20 52,-24 60,-22 C54,-20 48,-16 46,-10 Z',
  s: 'M-46,-8 C-52,-2 -54,8 -50,18 L-48,24 M30,8 C28,14 26,20 22,22', e: [44, -4] };
const ZOD_PATHS = {}; const zodPaths = z => ZOD_PATHS[z] || (ZOD_PATHS[z] = { b: new Path2D(ZOD_ART[z].b), s: ZOD_ART[z].s ? new Path2D(ZOD_ART[z].s) : null });
// each animal is drawn once (with its glow) into a small cached image and stamped from it: a canvas glow (shadowBlur) redone twelve times a frame
// made the Lv3 super run at a crawl
const ZOD_SPRITES = {}, ZS_W = 190, ZS_H = 150, ZS_K = 1.25;
function zodSprite(z) {
  if (ZOD_SPRITES[z]) return ZOD_SPRITES[z];
  const A = ZOD_ART[z], P = zodPaths(z), rgb = ZOD[z].rgb, c = document.createElement('canvas'); c.width = ZS_W * ZS_K; c.height = ZS_H * ZS_K; const x = c.getContext('2d');
  x.scale(ZS_K, ZS_K); x.translate(ZS_W / 2, ZS_H / 2); x.lineJoin = 'round'; x.lineCap = 'round';
  x.shadowColor = `rgba(${rgb},.9)`; x.shadowBlur = 14; x.fillStyle = `rgba(${rgb},.42)`; x.fill(P.b); x.shadowBlur = 0;
  x.strokeStyle = `rgb(${rgb})`; x.lineWidth = 2.6; x.stroke(P.b); if (P.s) x.stroke(P.s);
  x.fillStyle = '#fff'; x.beginPath(); x.arc(A.e[0], A.e[1], 2.2, 0, Math.PI * 2); x.fill();
  return ZOD_SPRITES[z] = c;
}
function drawZodArt(z, sc, al, glow) { // at the origin, already translated (and flipped for his facing)
  if (!ZOD_ART[z] || al <= 0.01) return; const c = zodSprite(z), ga = ctx.globalAlpha; ctx.globalAlpha = ga * Math.min(1, al);
  ctx.drawImage(c, -ZS_W / 2 * sc, -ZS_H / 2 * sc, ZS_W * sc, ZS_H * sc); ctx.globalAlpha = ga; }
const ZOD_MARK_T = 20; // how long an animal stays out after a hit (frames)
function drawZodMotif(z, x, y, t, dir, still) { if (still) x -= (dir || 1) * 58; /* (1.8.4: the animal of a swing stays beside him; only the one of a HIT leaps at the opponent) */ // the animal leaps out of the hit area towards the opponent, then fades
  if (!ZOD[z] || t < 0 || t >= ZOD_MARK_T) return; const u = t / ZOD_MARK_T, grow = 1 - Math.pow(1 - Math.min(1, t / 5), 3);
  const al = t < 13 ? 1 : 1 - (t - 13) / (ZOD_MARK_T - 13);
  ctx.save(); ctx.translate(x + (dir || 1) * (still ? 0 : u * 40 - 6), y - 6 - Math.sin(u * Math.PI) * 14); ctx.scale(dir || 1, 1);
  if (t < 6) { ctx.strokeStyle = `rgba(${ZOD[z].rgb},${1 - t / 6})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-10, 0, 14 + t * 9, 0, Math.PI * 2); ctx.stroke(); } // a burst where it comes out
  drawZodArt(z, 0.55 + 0.6 * grow, al); ctx.restore(); }
// the rabbit he becomes for Rabbit Back-flip Kick's leap (the page's drawBeast)
function drawRabbit(x, y, k, t, d, fg, eye) {
  const hop = Math.abs(Math.sin(t * .5)) * 4, fl = Math.sin(t * 1.6); ctx.save(); ctx.fillStyle = fg;
  ctx.beginPath(); ctx.ellipse(x, y + 2 * k - hop, 12 * k, 8 * k, -.15 * d, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + d * 13 * k, y - 4 * k - hop, 6.5 * k, 0, Math.PI * 2); ctx.fill();
  for (const o of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + d * (11 + o * 3) * k, y - (17 + 2 * fl) * k - hop, 2.6 * k, 9 * k, (-.35 + o * .25 + .15 * fl) * d, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.arc(x - d * 12 * k, y + 1 * k - hop, 4.2 * k, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x - d * 5 * k, y + 10 * k - hop, 8 * k, 3.4 * k, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = eye; ctx.beginPath(); ctx.arc(x + d * 15 * k, y - 6 * k - hop, 1.6 * k, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

// ---------- the spirits behind his techniques: the zodiac animals ----------
{ const seal = (id, z, seq) => { const Zd = ZOD[z], old = KURO_SIGNS[id]; KURO_SIGNS[id] = { animal: Zd.spirit, kanji: z, en: Zd.e + ' Seal', ja: Zd.j + 'の印', col: Zd.rgb, seq: seq || (old && old.seq) || ['seal', 'seal3', 'seal5'] }; };
  seal('teleKick', '辰'); seal('fireballs', '寅'); seal('shadowCharge', '巳'); seal('swordSlash', '戌'); seal('cloneStrike', '丑'); seal('vanishSlide', '子'); seal('vanishDrop', '卯');
  seal('moonTempest', '亥', ['seal2', 'seal', 'seal4']); seal('kuroParry', '未', ['seal3', 'seal5', 'seal']); seal('kFallMoon', '申', ['seal4', 'seal2', 'seal']); seal('kMoonWheel', '酉', ['seal5', 'seal4', 'seal2']); }
{ const base = drawSpiritAt; drawSpiritAt = function (f, sp, sg, k, a, dy) { // the seven animals the old seals didn't have
  if (!['rabbit', 'horse', 'sheep', 'monkey', 'bird', 'dog', 'boar'].includes(sg.animal)) return base.apply(this, arguments);
  if (a <= 0.01) return; const t = globalT, col = sg.col;
  ctx.save(); ctx.translate(sp.x, sp.y - 10 * k + dy); ctx.scale(sp.dir * (0.85 + 0.25 * k), 0.85 + 0.25 * k);
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const line = (w, al) => { ctx.strokeStyle = `rgba(${col},${al * a})`; ctx.lineWidth = w; }, glow = path => { line(9, 0.18); path(); ctx.stroke(); line(3.2, 0.9); path(); ctx.stroke(); };
  const halo = ctx.createRadialGradient(0, 0, 10, 0, 0, 130); halo.addColorStop(0, `rgba(${col},${0.22 * a})`); halo.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, 130, 0, Math.PI * 2); ctx.fill();
  const eye = (x, y) => { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill(); };
  if (sg.animal === 'rabbit') { const hop = Math.sin(t * 0.2) * 5; // a rabbit mid-leap, ears streaming back
    glow(() => { ctx.beginPath(); ctx.ellipse(-6, 20 - hop, 34, 20, -0.2, 0, Math.PI * 2); ctx.moveTo(40, -2 - hop); ctx.arc(30, -2 - hop, 12, 0, Math.PI * 2);
      ctx.moveTo(26, -12 - hop); ctx.quadraticCurveTo(14, -54, 4, -66 - hop); ctx.moveTo(34, -12 - hop); ctx.quadraticCurveTo(30, -56, 22, -70 - hop); ctx.moveTo(-40, 18 - hop); ctx.arc(-44, 18 - hop, 6, 0, Math.PI * 2); ctx.moveTo(-16, 38 - hop); ctx.lineTo(-40, 48 - hop); ctx.moveTo(14, 36 - hop); ctx.lineTo(30, 46 - hop); }); eye(36, -5 - hop);
  } else if (sg.animal === 'horse') { const g = Math.sin(t * 0.25) * 8; // a horse rearing, mane flying
    glow(() => { ctx.beginPath(); ctx.moveTo(-40, 30); ctx.quadraticCurveTo(-10, 0, 10, -20); ctx.lineTo(24, -56); ctx.lineTo(44, -48); ctx.lineTo(30, -30); ctx.quadraticCurveTo(20, 10, -20, 40);
      ctx.moveTo(14, -40); ctx.quadraticCurveTo(-4, -46, -14, -24); ctx.moveTo(18, -48); ctx.quadraticCurveTo(-2, -58, -18, -40); ctx.moveTo(-40, 30); ctx.lineTo(-50, 60); ctx.moveTo(-24, 38); ctx.lineTo(-20, 64);
      ctx.moveTo(6, -6); ctx.lineTo(24 + g, 4); ctx.lineTo(30 + g, -8); ctx.moveTo(-4, 6); ctx.lineTo(12 - g, 22); ctx.lineTo(18 - g, 10); ctx.moveTo(-40, 30); ctx.quadraticCurveTo(-66, 20, -70, 46); }); eye(32, -48);
  } else if (sg.animal === 'sheep') { // a ram's face in curls of wool, horns spiralling
    for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + t * 0.02; glow(() => { ctx.beginPath(); ctx.arc(Math.cos(an) * 42, Math.sin(an) * 34 + 6, 14, 0, Math.PI * 2); }); }
    glow(() => { ctx.beginPath(); ctx.ellipse(0, 4, 20, 26, 0, 0, Math.PI * 2); for (const sd of [-1, 1]) { for (let i = 0; i <= 24; i++) { const an = i / 24 * Math.PI * 2.2, r = 4 + i * 0.75, x = sd * (22 + Math.cos(an) * r), y = -16 + Math.sin(an) * r; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } } }); eye(-8, 0); eye(8, 0);
  } else if (sg.animal === 'monkey') { const sw = Math.sin(t * 0.18) * 0.3; // a monkey swinging, tail curling
    glow(() => { ctx.beginPath(); ctx.arc(0, -30, 18, 0, Math.PI * 2); ctx.moveTo(-18, -32); ctx.arc(-22, -32, 7, 0, Math.PI * 2); ctx.moveTo(29, -32); ctx.arc(22, -32, 7, 0, Math.PI * 2);
      ctx.moveTo(0, -12); ctx.quadraticCurveTo(-6, 14, 0, 30); ctx.moveTo(-2, -4); ctx.quadraticCurveTo(-34, -30 + sw * 30, -40, -66); ctx.moveTo(2, -4); ctx.quadraticCurveTo(30, 10, 36, 30);
      ctx.moveTo(0, 30); ctx.lineTo(-16, 56); ctx.moveTo(0, 30); ctx.lineTo(18, 54); ctx.moveTo(0, 30); ctx.bezierCurveTo(40, 40, 60, 0, 44, -10); ctx.bezierCurveTo(34, -16, 34, 0, 44, 0); }); eye(-6, -32); eye(6, -32);
  } else if (sg.animal === 'bird') { const flap = Math.sin(t * 0.22) * 10; // a bird of prey, wings spread, talons out
    glow(() => { ctx.beginPath(); ctx.ellipse(0, 0, 12, 24, 0, 0, Math.PI * 2); ctx.moveTo(8, -26); ctx.arc(0, -28, 9, 0, Math.PI * 2); ctx.moveTo(8, -28); ctx.lineTo(20, -24); ctx.lineTo(8, -22);
      for (const sd of [-1, 1]) { ctx.moveTo(sd * 8, -10); ctx.quadraticCurveTo(sd * 46, -50 - flap, sd * 90, -36 + flap); for (let q = 0; q < 4; q++) { ctx.moveTo(sd * (90 - q * 14), -36 + flap + q * 6); ctx.lineTo(sd * (80 - q * 16), -16 + q * 6); } ctx.lineTo(sd * 10, 6); }
      ctx.moveTo(-6, 22); ctx.lineTo(-10, 46); ctx.lineTo(-16, 52); ctx.moveTo(6, 22); ctx.lineTo(10, 46); ctx.lineTo(16, 52); }); eye(4, -30);
  } else if (sg.animal === 'dog') { // a hound's head, jaws open, ears back
    glow(() => { ctx.beginPath(); ctx.moveTo(-30, -10); ctx.quadraticCurveTo(-20, -40, 10, -34); ctx.lineTo(44, -20); ctx.lineTo(48, -10); ctx.lineTo(20, -8); ctx.moveTo(48, -6); ctx.lineTo(44, 6); ctx.lineTo(16, 4); ctx.quadraticCurveTo(-10, 26, -30, 14); ctx.closePath();
      ctx.moveTo(-10, -32); ctx.quadraticCurveTo(-34, -46, -40, -20); ctx.moveTo(22, -8); ctx.lineTo(26, -2); ctx.lineTo(30, -8); ctx.moveTo(32, 4); ctx.lineTo(35, -2); ctx.lineTo(38, 4); }); eye(18, -24);
  } else if (sg.animal === 'boar') { const sn = Math.sin(t * 0.3) * 2; // a boar charging, tusks up, bristles raised
    glow(() => { ctx.beginPath(); ctx.ellipse(-10, 10, 44, 26, 0, 0, Math.PI * 2); ctx.moveTo(34, 0); ctx.lineTo(50 + sn, 4); ctx.lineTo(48 + sn, 18); ctx.lineTo(30, 20);
      ctx.moveTo(40, 14); ctx.quadraticCurveTo(52, 10, 54, -6); ctx.moveTo(34, 16); ctx.quadraticCurveTo(44, 10, 44, -4); for (let i = 0; i < 6; i++) { ctx.moveTo(-40 + i * 12, -14); ctx.lineTo(-44 + i * 12, -26); }
      ctx.moveTo(-36, 34); ctx.lineTo(-40, 52); ctx.moveTo(10, 34); ctx.lineTo(14, 52); }); eye(30, 0);
  }
  ctx.restore();
}; }

// ---------- per tick: strike marks, the banner, the rabbit, the super's glow ----------
{ const base = update; update = function (f) {
  const r = base.apply(this, arguments);
  if (f && isSpec(f)) {
    const mv = f.state === 'attack' && f.move;
    if (isKuro(f)) {
      const zn = mv && kuroZNow(f);
      if (zn) f.kLastZ = { z: zn.z, t: game.frame }; // (a technique's shot or clone hits later: it keeps the animal)
      if (zn && mv && !mv.hitbox && f.mf === mv.startup + 1) { (f.kMot = (f.kMot || []).filter(m => game.frame - m.t0 < ZOD_MARK_T)).push({ z: zn.z, x: f.x + f.facing * 64, y: GROUND - f.y - 90, t0: game.frame, dir: f.facing, still: FX_FIT }); } // (no hit area of his own: the mark comes out as it's thrown)
      if (zn && kuroActive(f, mv)) { const key = (mv.id || mv.label) + '#' + zn.i + '#' + f.serial;
        if (f.kZKey !== key) { f.kZKey = key; const b = boxOf(f, mv.hitbox); (f.kMot = (f.kMot || []).filter(m => game.frame - m.t0 < ZOD_MARK_T)).push({ z: zn.z, x: (b.x0 + b.x1) / 2, y: GROUND - (b.y0 + b.y1) / 2, t0: game.frame, dir: f.facing, still: FX_FIT });
          if (false && zn.n > 1) f.kBan = { z: zn.z, label: zn.label, t0: game.frame }; } } // (no per-hit name banner during his supers: on request)
      const rab = mv && mv.id === 'vanishDrop' && f.mf >= 21 && f.mf < 36; // (Rabbit Back-flip Kick: a rabbit through the leap, Kuro again for the drop kick)
      if (rab !== !!f.kRabbit) { puff(f.x, f.y + 40); f.kRabbit = rab; }
    }
    const sup = mv && mv.kSeq && mv.kSeq.sup; f.kSupT = sup ? Math.min(10, (f.kSupT || 0) + 1) : Math.max(0, (f.kSupT || 0) - 2); // (in over 10 frames, out over 5)
    if ((sup || (f.kAwake > 0 && f.key !== 'miles')) && game.frame % (sup ? 2 : 5) === 0) { const C = SPEC_CFG[f.key] || {}, s = f.ch.scale; // light rising off the body
      parts.push({ type: 'aura', x: f.x + rnd(-26, 26) * s, y: GROUND - f.y - rnd(10, 140) * s, vx: rnd(-0.3, 0.3), vy: -rnd(1, 2.4), life: 18, max: 18, r: rnd(2, 4), col: C.aura || '255,255,255' }); }
  }
  return r;
}; }
// sparks and swing trails in the animal's colour
{ const base = hitFX; hitFX = function (a, x, y, big) {
  let zn = isKuro(a) && kuroZNow(a);
  const shot = isKuro(a) && (zn ? !(a.move && a.move.hitbox) : a.kLastZ && game.frame - a.kLastZ.t < 120 && !(a.state === 'attack' && a.move));
  if (shot) { zn = zn || { z: a.kLastZ.z }; // a technique's shot or clone landing: its mark at the hit
    (a.kMot = (a.kMot || []).filter(m => game.frame - m.t0 < ZOD_MARK_T)).push({ z: zn.z, x, y, t0: game.frame, dir: a.facing }); }
  if (!zn) return base.apply(this, arguments);
  const rgb = ZOD[zn.z].rgb, c0 = a.ch.fxCol; a.ch.fxCol = rgb;
  try { base.apply(this, arguments); } finally { a.ch.fxCol = c0; }
  parts.push({ type: 'ring', x, y, r: 6, vr: big ? 5 : 3.5, life: 14, max: 14, col: rgb });
}; }
{ const base = startMove; startMove = function (f, mv) {
  const r = base.apply(this, arguments);
  if (isKuro(f) && f.move && f.move.trail) { const z = KURO_TECH.has(f.move.label) && KURO_Z[f.move.label]; if (z) f.move.trail = { ...f.move.trail, col: ZOD[z].rgb }; }
  if (isKuro(f)) f.spirit = null; // (no animal behind him: his aura shows it instead)
  return r;
}; }


// a flame aura round the body: tongues of light rising from the feet past the head, flickering (k: how strong; hot: a super)
function drawFlameAura(X, Y, s, rgb, k, hot) {
  const t = globalT, lt = game.lite || game.liteM, n = lt ? 7 : hot ? 15 : 11; // (online, mirror match or slow device: fewer, wider flames)
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(X, Y - 70 * s, 8, X, Y - 70 * s, (hot ? 120 : 90) * s); g.addColorStop(0, `rgba(${rgb},${0.3 * k})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(X, Y - 70 * s, (hot ? 80 : 62) * s, (hot ? 120 : 95) * s, 0, 0, Math.PI * 2); ctx.fill();
  const lg = ctx.createLinearGradient(0, 0, 0, -1); lg.addColorStop(0, `rgba(${rgb},1)`); lg.addColorStop(0.6, `rgba(${rgb},0.6)`); lg.addColorStop(1, `rgba(${rgb},0)`); // (one shared gradient, in unit height: each flame is this, stretched — 25 gradients a frame was slow)
  ctx.fillStyle = lg;
  for (let layer = 0; layer < (lt ? 1 : 2); layer++) { const sc = layer ? 0.7 : 1; ctx.globalAlpha = (layer ? 0.5 : lt ? 0.5 : 0.3) * k;
    for (let i = 0; i < n; i++) { const u = i / (n - 1) - 0.5, x = X + u * (hot ? 96 : 76) * s * sc, fl = Math.sin(t * 0.45 + i * 1.9) * 0.5 + Math.sin(t * 0.21 + i * 0.7) * 0.5;
      const h = ((hot ? 200 : 160) - Math.pow(Math.abs(u) * 2, 1.5) * (hot ? 120 : 110)) * s * sc * (0.85 + 0.18 * fl), w = (hot ? 16 : 12) * (lt ? 1.7 : 1) * s * sc, sway = Math.sin(t * 0.3 + i) * 6 * s, b0 = 4 * s / h;
      ctx.save(); ctx.translate(x, Y); ctx.scale(1, h); ctx.beginPath(); ctx.moveTo(-w, -b0); ctx.quadraticCurveTo(-w * 0.6 + sway, -0.55, sway * 1.6, -1); ctx.quadraticCurveTo(w * 0.6 + sway, -0.55, w, -b0); ctx.closePath(); ctx.fill(); ctx.restore(); } }
  ctx.globalAlpha = 1;
  if (hot) for (let i = 0; i < 4; i++) { const ph = (t * 0.05 + i * 0.25) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.25 * k * (1 - ph)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(X, Y - 4 * s, (30 + ph * 60) * s, (6 + ph * 10) * s, 0, 0, Math.PI * 2); ctx.stroke(); } // (rings spreading on the floor)
  ctx.restore();
}
// ---------- drawing ----------
const SPEC_GLOW = {}; const glowTint = rgb => SPEC_GLOW[rgb] || (SPEC_GLOW[rgb] = new Proxy({}, { get: () => `rgb(${rgb})` }));
{ const base = drawFighter; drawFighter = function (f) {
  if (!isSpec(f) || f.hidden || f.shadow) return base.apply(this, arguments);
  const mv = f.state === 'attack' && f.move, C = SPEC_CFG[f.key] || {}, s = f.ch.scale, X = f.x + (f.animDX || 0), Y = GROUND - f.y;
  if (isKuro(f) && f.kRabbit) { // he is the rabbit: drawn instead of him
    drawRabbit(X, Y - 18, 1.6 * s, globalT, f.facing, '#2b1f45', '#ff4a4a');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,170,205,.18)'; ctx.beginPath(); ctx.arc(X, Y - 18, 34 * s, 0, Math.PI * 2); ctx.fill(); ctx.restore(); return; }
  const zn = isKuro(f) && mv && kuroZNow(f), on = zn && kuroActive(f, mv);
  const supK = Math.min(1, (f.kSupT || 0) / 10), awake = f.kAwake > 0 && f.key !== 'miles' ? 0.45 + 0.15 * Math.sin(globalT * 0.2) : 0, glow = Math.max(supK, awake * 0.6);
  { const auraK = Math.max(supK, awake * 0.7, zn ? (on ? 0.55 : 0.32) : 0); // his aura: flames in the animal's colour round his body (a super burns hardest)
    if (auraK > 0.02) drawFlameAura(X, Y, s, (zn && ZOD[zn.z].rgb) || C.aura || '255,255,255', auraK, supK > 0.5); }
  if (glow > 0.02 && f.pose) { const rgb = (zn && ZOD[zn.z] && supK > 0 ? ZOD[zn.z].rgb : C.aura) || '255,255,255', T = glowTint(rgb); // outlined in light: the super (or the power-up) is on
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const lt = game.lite || game.liteM, big = f.key === 'kourai'; // (Kourai's long coat is the costliest body: one. each outline is a whole body drawn again: two instead of four when it has to be light)
    for (const [dx, dy] of big ? [[-2, -3]] : lt ? [[-3, -2], [3, 2]] : [[-3, 0], [3, 0], [0, -3], [0, 3]]) drawBody(f.key, f.pose, X + dx, Y + dy, f.facing, f.hipUp, { scale: s, tint: T, alpha: (big ? 0.6 : lt ? 0.45 : 0.28) * glow });
    const g = ctx.createRadialGradient(X, Y - 70 * s, 10, X, Y - 70 * s, 110 * s); g.addColorStop(0, `rgba(${rgb},${0.28 * glow})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y - 70 * s, 110 * s, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  const r = base.apply(this, arguments);
  if (f.kMot) for (const m of f.kMot) drawZodMotif(m.z, m.x, m.y, game.frame - m.t0, m.dir, m.still);
  return r;
}; }
// the banner: a multi-hit move or super names each hit (in the animal's colour)
{ const base = drawHUD; drawHUD = function () {
  base.apply(this, arguments);
  for (const f of fighters) { const B = isKuro(f) && f.kBan; if (!B) continue; const el = game.frame - B.t0; if (el > 45) { f.kBan = null; continue; }
    const Zd = ZOD[B.z], txt = moveName(B.label), a = Math.min(1, (45 - el) / 15); ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = "700 15px 'Rajdhani', 'Segoe UI', system-ui, sans-serif"; const w = ctx.measureText(txt).width, cx = W / 2, cy = 104;
    ctx.fillStyle = 'rgba(10,8,20,.55)'; ctx.fillRect(cx - w / 2 - 18, cy - 16, w + 36, 32); ctx.fillStyle = `rgb(${Zd.rgb})`; ctx.fillRect(cx - w / 2 - 18, cy - 16, 4, 32);
    ctx.fillStyle = '#ffffff'; ctx.fillText(txt, cx, cy + 1); ctx.restore(); }
}; }
// the super's background: drawn once a frame, behind the fighters (before the first shadow)
let SPEC_BG_FRAME = -1;
{ const base = render; render = function () { SPEC_BG_FRAME = -1; return base.apply(this, arguments); }; }
const GLOW_BLOBS = {}; // a soft round glow drawn once and stamped (a new gradient for every puff, every frame, was slow)
function glowBlob(c0, c1) { const key = c0 + c1; if (GLOW_BLOBS[key]) return GLOW_BLOBS[key]; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, `rgba(${c0},1)`); g.addColorStop(1, c1); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return GLOW_BLOBS[key] = c; }
function drawSpecSuperBG() {
  for (const f of fighters) { const k = Math.min(1, (f.kSupT || 0) / 10); if (!isSpec(f) || k <= 0.02) continue;
    const C = SPEC_CFG[f.key] || {}, rgb = C.aura || '255,255,255', X = f.x, Y = GROUND - f.y - 70 * f.ch.scale, t = globalT, mv = f.state === 'attack' && f.move, lvl = (mv && mv.kSeq && mv.kSeq.sup) || 1;
    ctx.save(); ctx.fillStyle = `rgba(6,4,14,${0.42 * k})`; ctx.fillRect(-30, -30, W + 60, H + 60); // the stage darkens (only the screen, not a huge area)
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(X, Y, 20, X, Y, 520); g.addColorStop(0, `rgba(${rgb},${0.35 * k})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(X - 520, Y - 520, 1040, 1040); // (only the square the glow reaches)
    { const n = 8 + lvl * 2; ctx.fillStyle = `rgba(${rgb},${0.1 * k})`; ctx.beginPath(); for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2 + t * 0.012 * (i % 2 ? 1 : -1), w = 0.05 + 0.03 * Math.sin(t * 0.05 + i); // turning rays: one shape, one fill
        ctx.moveTo(X, Y); ctx.arc(X, Y, 760, an - w, an + w); ctx.closePath(); } ctx.fill(); }
    if (f.key === 'ninja') { // a ring of the twelve animals turning round him (the animal of the hit coming out burns brightest)
      const zn = kuroZNow(f);
      for (let i = 0; i < 12; i++) { const z = ZOD_ORDER[i], an = i / 12 * Math.PI * 2 + t * 0.01, R = 150 + 10 * Math.sin(t * 0.04), hot = zn && zn.z === z, x = X + Math.cos(an) * R * 1.3, y = Y + Math.sin(an) * R * 0.75;
        ctx.save(); ctx.translate(x, y); if (Math.cos(an) < 0) ctx.scale(-1, 1); drawZodArt(z, hot ? 0.62 : 0.45, (hot ? 1 : 0.5) * k, hot ? 18 : 6); ctx.restore(); } }
    else if (f.key === 'brawler') { // qi flames rising from the floor round him
      const fs0 = glowBlob('255,225,140', 'rgba(255,200,60,0)'); for (let i = 0; i < 12; i++) { const ph = ((t * 0.02 + i * 0.37) % 1), x = X + (i - 5.5) * 38 + Math.sin(t * 0.07 + i) * 8, y = GROUND - ph * 260, r = 26 * (1 - ph) + 6; ctx.globalAlpha = Math.min(1, 0.55 * k * (1 - ph) * 2); ctx.drawImage(fs0, x - r, y - r, r * 2, r * 2); } ctx.globalAlpha = 1; }
    else if (f.key === 'staff') { // golden clouds drifting past
      const cs0 = glowBlob('255,236,170', 'rgba(255,215,120,0)'); ctx.globalAlpha = Math.min(1, 0.5 * k); for (let i = 0; i < 6; i++) { const x = ((t * (0.6 + i * 0.15) + i * 260) % (W + 400)) - 200, y = 90 + i * 58 + Math.sin(t * 0.03 + i) * 10;
        for (let j = 0; j < 3; j++) ctx.drawImage(cs0, x + j * 30 - 34, y - (j % 2) * 10 - 34, 68, 68); } ctx.globalAlpha = 1; }
    ctx.restore(); }
}
{ const base = drawShadow; drawShadow = function () { if (SPEC_BG_FRAME !== game.frame && !MENU_MODE()) { SPEC_BG_FRAME = game.frame; try { drawSpecSuperBG(); } catch (e) { /* (never let an effect stop the game) */ } } return base.apply(this, arguments); }; }

// ---------- P + K, the desperation tackle (捨て身タックル): its look ----------
// it starts with its name, a burst of dust and a jolt; through the charge it leaves after-images and kicks up dust, with speed lines ahead;
// while the armor is on he glows orange with a shield of light before him (it flares when it takes a blow); the impact rings out and shakes the screen
const TK_RGB = '255,150,70', tkCol = f => f && f.key === 'ninja' ? '140,90,230' : TK_RGB; // (Kuro's is a dark shadow dash: purple, not flame)
{ const base = update; update = function (f) {
  const r = base.apply(this, arguments);
  if (f && isSpec(f)) { const mv = f.state === 'attack' && f.move;
    if (mv && mv.kTackle) {
      if (f.kTkSerial !== mv) { f.kTkSerial = mv; f.kTkTrail = []; /* (no name text: on request) */ sfx('charge'); dustAt(f.x, true); game.shake = Math.max(game.shake, 4);
        for (let i = 0; i < 10; i++) parts.push({ type: 'aura', x: f.x + rnd(-24, 24), y: GROUND - f.y - rnd(10, 120), vx: rnd(-1, 1), vy: -rnd(1, 3), life: 18, max: 18, r: rnd(3, 6), col: tkCol(f) }); }
      if (f.mf <= mv.startup + mv.active) { f.kTkTrail.push({ x: f.x + (f.animDX || 0), y: f.y, pose: { ...f.pose }, hu: f.hipUp, t: game.frame }); if (f.kTkTrail.length > 6) f.kTkTrail.shift();
        if (game.frame % 2 === 0 && f.y <= 0) parts.push({ type: 'smoke', x: f.x - f.facing * rnd(10, 30), y: GROUND - rnd(2, 14), vx: -f.facing * rnd(1, 2.5), vy: -rnd(0.2, 0.8), r: rnd(5, 9), vr: 0.35, life: 18, max: 18, col: '190,170,150' }); }
      else if (f.kTkTrail.length) f.kTkTrail.shift();
    } else if (f.kTkTrail) { f.kTkTrail.shift(); if (!f.kTkTrail.length) { f.kTkTrail = null; f.kTkSerial = null; } } }
  return r;
}; }
{ const base = drawFighter; drawFighter = function (f) {
  if (!isSpec(f) || f.hidden || (!f.kTkTrail && !(f.state === 'attack' && f.move && f.move.kTackle))) return base.apply(this, arguments);
  const mv = f.state === 'attack' && f.move && f.move.kTackle ? f.move : null, s = f.ch.scale, X = f.x + (f.animDX || 0), Y = GROUND - f.y, T = glowTint(tkCol(f));
  if (f.kTkTrail) f.kTkTrail.forEach((p, i, A) => { const k = (i + 1) / (A.length + 1); drawBody(f.key, p.pose, p.x, GROUND - p.y, f.facing, p.hu, { scale: s, tint: T, alpha: 0.28 * k }); }); // (after-images behind the charge)
  const armored = mv && hasArmor(f), flare = f.armorT && game.frame - f.armorT < 10 ? 1 - (game.frame - f.armorT) / 10 : 0;
  if (armored) { const pulse = 0.55 + 0.25 * Math.sin(globalT * 0.6) + flare * 0.6; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) drawBody(f.key, f.pose, X + dx, Y + dy, f.facing, f.hipUp, { scale: s, tint: T, alpha: 0.32 * pulse });
    const cx = X + f.facing * 34 * s, cy = Y - 70 * s, g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 70 * s); g.addColorStop(0, `rgba(${tkCol(f)},${0.05})`); g.addColorStop(0.75, `rgba(${tkCol(f)},${0.22 * pulse})`); g.addColorStop(1, `rgba(${tkCol(f)},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, 34 * s, 72 * s, 0, 0, Math.PI * 2); ctx.fill(); // (the shield of light before him)
    ctx.strokeStyle = `rgba(255,225,180,${0.5 * pulse})`; ctx.lineWidth = 2 + flare * 3; ctx.beginPath(); ctx.ellipse(cx, cy, 30 * s, 66 * s, 0, -Math.PI / 2, Math.PI / 2, f.facing < 0); ctx.stroke(); ctx.restore(); }
  const r = base.apply(this, arguments);
  if (mv && f.key === 'ninja' && f.mf <= mv.startup + 2) drawBody(f.key, f.pose, X, Y, f.facing, f.hipUp, { scale: s, tint: '#140a26', alpha: 0.72 }); // (Kuro: a dark shadow through the dash)
  if (mv && f.mf > 3 && f.mf <= mv.startup + mv.active) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; // (speed lines ahead of him)
    for (let i = 0; i < 6; i++) { const y = Y - (20 + ((i * 37 + game.frame * 5) % 130)) * s, x0 = X + f.facing * (20 + ((i * 53 + game.frame * 11) % 60)) * s, len = (30 + (i % 3) * 18) * s;
      ctx.strokeStyle = `rgba(255,235,210,${0.35 + 0.1 * (i % 2)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 - f.facing * len, y); ctx.stroke(); }
    ctx.restore(); }
  return r;
}; }
{ const base = hitFX; hitFX = function (a, x, y, big) {
  const r = base.apply(this, arguments);
  if (a && isSpec(a) && a.state === 'attack' && a.move && a.move.kTackle) { // the impact
    parts.push({ type: 'ering', x, y, r: 10, vr: 12, life: 18, max: 18, col: tkCol(a) }, { type: 'ering', x, y, r: 4, vr: 7, life: 24, max: 24, col: '255,235,200' }, { type: 'ring', x, y, r: 8, vr: 6, life: 14, max: 14, col: '255,255,255' });
    for (let i = 0; i < 14; i++) { const an = R() * Math.PI * 2, v = rnd(4, 10); parts.push({ type: 'spark', x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, life: 16, max: 16, col: i % 2 ? tkCol(a) : '255,240,210' }); }
    game.shake = Math.max(game.shake, 12); game.freeze = Math.max(game.freeze, 6); sfx('hitH'); }
  return r;
}; }
// a whole-body turn for a move that asks for one (Kuro's somersault and swoop): the body is drawn turned about its middle
{ const base = drawFighter; drawFighter = function (f) {
  const mv = f && f.state === 'attack' && f.move, sh = mv && mv.kSpinH ? mv.kSpinH(f, f.mf) : 0;
  if (sh) { const cx = f.x + (f.animDX || 0), c = Math.cos(sh), sx = (c < 0 ? -1 : 1) * Math.max(0.14, Math.abs(c)); ctx.save(); ctx.translate(cx, 0); ctx.scale(sx, 1); ctx.translate(-cx, 0); // (a spin about the vertical: the body stays upright and turns like a top)
    try { return base.apply(this, arguments); } finally { ctx.restore(); } }
  const a = mv && mv.kRot ? mv.kRot(f, f.mf) : 0; if (!a) return base.apply(this, arguments);
  const cx = f.x + (f.animDX || 0), cy = GROUND - f.y - 65 * f.ch.scale; ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.translate(-cx, -cy);
  try { return base.apply(this, arguments); } finally { ctx.restore(); }
}; }

// ---------- how they come in (on request: Kuro's and Tetsu's specials mustn't move alike) ----------
// Kuro dashes in bent double, leaving purple after-images and wisps of shadow; Tetsu slides in with heavy 八極 steps that throw dust, and stamps the floor as the blow lands
{ const base = update; update = function (f) {
  const r = base.apply(this, arguments);
  if (f && isSpec(f) && (f.key === 'ninja' || f.key === 'brawler')) { const mv = f.state === 'attack' && f.move, d = mv && mv.kSeq, H = mv && mv.kHits;
    const approach = mv && H && H[0] && !mv.kTackle && f.mf < H[0].su - 1 && f.y <= 0 && Math.abs(f.x - (f.kDX0 != null ? f.kDX0 : f.x)) > 0.5;
    if (mv && f.mf <= 1) f.kDX0 = f.x;
    if (f.key === 'ninja') { if (approach) { (f.kDashTrail = f.kDashTrail || []).push({ x: f.x + (f.animDX || 0), y: f.y, pose: { ...f.pose }, hu: f.hipUp }); if (f.kDashTrail.length > 5) f.kDashTrail.shift();
        if (game.frame % 2 === 0) parts.push({ type: 'aura', x: f.x - f.facing * rnd(10, 40), y: GROUND - rnd(20, 110), vx: -f.facing * rnd(0.5, 1.5), vy: -rnd(0.2, 0.8), life: 14, max: 14, r: rnd(3, 6), col: '150,110,230' }); }
      else if (f.kDashTrail) { f.kDashTrail.shift(); if (!f.kDashTrail.length) f.kDashTrail = null; } }
    if (f.key === 'brawler' && mv && H && H[0] && !mv.kTackle && mv.id !== 'tornado') {
      if (approach && f.mf % 5 === 0) { dustAt(f.x - f.facing * 14, false); sfx('land'); } // (each heavy sliding step)
      const moved = Math.abs(f.x - (f.kDX0 != null ? f.kDX0 : f.x)) > 20;
      if (moved && f.mf === H[0].su - 1 && f.kStompMv !== mv) { f.kStompMv = mv; dustAt(f.x + f.facing * 20, true); game.shake = Math.max(game.shake, 6); // (the 震脚 stamp as he strikes)
        parts.push({ type: 'ering', x: f.x + f.facing * 20, y: GROUND, r: 8, vr: 9, life: 16, max: 16, col: '255,215,120' }); sfx('hitH'); } } }
  return r;
}; }
{ const base = drawFighter; drawFighter = function (f) {
  if (f && f.kDashTrail && !f.hidden) { const T = glowTint(f.key === 'staff' ? '255,210,90' : '150,110,230'); f.kDashTrail.forEach((p, i, A) => drawBody(f.key, p.pose, p.x, GROUND - p.y, f.facing, p.hu, { scale: f.ch.scale, tint: T, alpha: 0.3 * (i + 1) / (A.length + 1) })); }
  return base.apply(this, arguments);
}; }
// Mei: gold after-images whenever she moves through a strike's startup (a step back, a slide, a hop in), and a little golden cloud where she hops
{ const base = update; update = function (f) {
  const x0 = f && f.x, r = base.apply(this, arguments);
  if (f && f.key === 'staff' && isSpec(f)) { const mv = f.state === 'attack' && f.move, moving = mv && f.mf <= mv.startup && Math.abs(f.x - x0) >= 1.2;
    if (moving) { (f.kDashTrail = f.kDashTrail || []).push({ x: f.x + (f.animDX || 0), y: f.y, pose: { ...f.pose }, hu: f.hipUp, col: '255,210,90' }); if (f.kDashTrail.length > 5) f.kDashTrail.shift(); }
    else if (f.kDashTrail) { f.kDashTrail.shift(); if (!f.kDashTrail.length) f.kDashTrail = null; }
    if (mv && f.y > 6 && game.frame % 3 === 0 && f.mf <= mv.startup + mv.active) parts.push({ type: 'smoke', x: f.x + rnd(-14, 14), y: GROUND - f.y + rnd(-4, 6), vx: rnd(-0.4, 0.4), vy: 0.3, r: rnd(6, 10), vr: 0.25, life: 16, max: 16, col: '255,236,180' }); }
  return r;
}; }
// the power-up gathering (P + K): a column of light builds behind the fighter in their colour, rings close in on them, and it flashes as it bursts
{ const base = drawFighter; drawFighter = function (f) {
  const mv = f && f.state === 'attack' && f.move; if (!mv || !mv.kPower || f.hidden) return base.apply(this, arguments);
  const C = SPEC_CFG[f.key] || {}, rgb = C.aura || '255,255,255', s = f.ch.scale, X = f.x + (f.animDX || 0), Y = GROUND - f.y, k = Math.min(1, f.mf / 48), burst = f.mf >= 48 ? Math.max(0, 1 - (f.mf - 48) / 14) : 0;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const w = (30 + 30 * k + 40 * burst) * s, h = (120 + 160 * k) * s, g = ctx.createLinearGradient(0, Y, 0, Y - h);
  g.addColorStop(0, `rgba(${rgb},${0.45 * k + 0.4 * burst})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(X - w / 2, Y - h, w, h);
  if (f.mf < 48) for (let i = 0; i < 2; i++) { const q = ((f.mf * 0.04 + i * 0.5) % 1), r = (90 - 70 * q) * s; ctx.strokeStyle = `rgba(${rgb},${0.6 * q * k})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(X, Y - 70 * s, r, r * 0.35, 0, 0, Math.PI * 2); ctx.stroke(); } // (rings closing in)
  if (burst > 0) { const R = (60 + 160 * (1 - burst)) * s; ctx.strokeStyle = `rgba(255,255,255,${0.8 * burst})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(X, Y - 70 * s, R, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
  return base.apply(this, arguments);
}; }

// The jab's effect (Tetsu's Qi Jab, Kuro's Rat Jab: U): so the punch can be seen — a bright streak out along the arm and a ring where the fist lands, the frame the hit comes out.
// It stays inside the hitbox: the streak runs from the fist to the front edge of the box, the ring and the flash sit on that edge and are no bigger than the box is tall.
const JAB_FX = { 'Qi Jab': ['255,230,150', '255,225,130', '255,245,200'], 'Rat Jab': ['215,225,255', '170,200,255', '240,245,255'], 'Rat Jab 2': ['215,225,255', '170,200,255', '240,245,255'] };
{ const base = update; update = function (f, o, inp) { const r = base.apply(this, arguments), mv = f && isSpec(f) && f.state === 'attack' && f.move, C = mv && (f.key === 'brawler' || f.key === 'ninja') && JAB_FX[mv.label];
  if (C && mv.hitbox && f.mf === mv.startup) { const F = f.facing, s = f.ch.scale || 1, hb = mv.hitbox, xa = f.x + F * hb[0] * s, xb = f.x + F * hb[1] * s, hh = Math.max(8, (hb[3] - hb[2]) * s / 2), y = GROUND - f.y - (hb[2] + hb[3]) / 2 * s;
    for (let i = 0; i < 3; i++) parts.push({ type: 'ray', x: xa - F * 6, y: y + (i - 1) * Math.min(6, hh * 0.45), x1: xb - F * i * 3, y1: y + (i - 1) * Math.min(6, hh * 0.45), life: 6, max: 6, col: C[0] });
    parts.push({ type: 'ering', x: xb - F * 3, y, r: 3, vr: Math.max(0.6, (hh - 3) / 8), life: 8, max: 8, col: C[1] }); parts.push({ type: 'star', x: xb - F * 4, y, r: Math.min(hh, 12), vr: 0.4, life: 6, max: 6, col: C[2], rot: 0.4 }); }
  return r; }; }

// Every normal's effects stay inside its hitbox: a ring, a flash, a claw mark or a streak that comes out with a normal attack's strike is moved onto the box and made no bigger
// or longer than it (before, a Tetsu K ring grew to three times the reach of the blow)
const FX_CLAMP = new Set(['ring', 'ering', 'star', 'ray', 'claw', 'slashx', 'hex']);
{ const base = update; update = function (f, o, inp) { const n0 = parts.length, r = base.apply(this, arguments), mv = f && f.state === 'attack' && f.move;
  if (mv && mv.hitbox && (mv.normal || mv.inString) && parts.length > n0 && f.mf >= mv.startup - 1 && f.mf <= mv.startup + (mv.active || 0) + 1) {
    const F = f.facing, s = f.ch.scale || 1, hb = mv.hitbox, xa = f.x + F * Math.min(hb[0], hb[1]) * s, xb = f.x + F * Math.max(hb[0], hb[1]) * s, lo = Math.min(xa, xb), hi = Math.max(xa, xb), hh = Math.max(8, Math.abs(hb[3] - hb[2]) * s / 2 + 4);
    for (let i = n0; i < parts.length; i++) { const p = parts[i]; if (!FX_CLAMP.has(p.type) || p.fxClamped) continue; p.fxClamped = true;
      if (p.x1 != null) { p.x1 = clamp(p.x1, lo, hi); p.x = clamp(p.x, lo - 20, hi); }
      else if (typeof p.x === 'number') p.x = clamp(p.x, lo, hi);
      if ((p.type === 'ring' || p.type === 'ering') && p.vr > 0 && p.max) { const fin = (p.r || 0) + p.vr * p.max; if (fin > hh) p.vr = Math.max(0.2, (hh - (p.r || 0)) / p.max); }
      else if (p.type === 'star' || p.type === 'hex') p.r = Math.min(p.r || hh, hh);
      else if (p.type === 'claw') p.r = Math.min(p.r || 40, Math.max(12, Math.max(hb[0], hb[1]) * s + 10 - (p.x - f.x) * F)); } }
  return r; }; }
