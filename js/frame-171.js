'use strict';
/* ================= 1.7.1 frame data =================
   The designed numbers for the normals and for the techniques that were reworked in 1.7.1, kept in one place and applied on top of every
   move the moment it starts (a wrapper around startMove, loaded after every fighter's own file). Nothing else in the move definitions is touched.
   Each entry: su = 発生 (what the training counter shows: the frame the move first hits, counted from the press), rec = 硬直 (frames after the
   last active frame until he can act), blk = 硬直差 when guarded (the whole gap: how far behind he is), hit = 硬直差 on a hit, ctr = on a counter hit.
   Guard minus bigger than the recovery: he is held for the difference, only when the move is guarded (fixAdv in hits.js). */
const F171 = (() => {
  const ORD = ['brawler', 'kappa', 'ninja', 'salary', 'alchemist', 'staff', 'paladin', 'gunman', 'psychic']; // Tetsu, Kappa, Kuro, Tanaka, Hohen, Mei, Aldric, Jesse, Lyra
  const by = (a, over) => { const o = {}; ORD.forEach((k, i) => o[k] = a[i]); return Object.assign(o, over || {}); };
  const all = (v, over) => by(ORD.map(() => v), over);
  // ---- normals: per command, per fighter ----
  const N = {
    U:  { su: by([6, 6, 7, 7, 8, 8, 8, 8, 8]),         rec: all(0, { gunman: 4, psychic: 5 }),  hit: all(2),                       ctr: all(4, { gunman: 2, psychic: 2 }),  blk: all(0, { gunman: -4, psychic: -5 }) },
    I:  { su: by([9, 9, 10, 10, 11, 11, 11, 11, 11]),  rec: all(3, { gunman: 6, psychic: 7 }),  hit: all(3, { gunman: 2 }),        ctr: all(8, { gunman: 5, psychic: 5 }),  blk: all(-7, { gunman: -9, psychic: -9 }) },
    J:  { su: by([5, 5, 6, 6, 7, 7, 7, 7, 7]),         rec: all(2, { gunman: 6, psychic: 8 }),  hit: all(2),                       ctr: all(4, { gunman: 2, psychic: 2 }),  blk: all(-1, { gunman: -6, psychic: -8 }) },
    K:  { su: by([7, 7, 8, 8, 9, 9, 9, 9, 9]),         rec: all(6, { gunman: 10, psychic: 12 }), hit: all(4),                      ctr: all(9, { gunman: 6, psychic: 6 }),  blk: all(-3, { alchemist: -1, gunman: -3, psychic: -5 }) },
    dU: { su: by([7, 7, 8, 8, 9, 9, 9, 9, null]),      rec: all(3, { gunman: 6 }),              hit: all(3, { gunman: 2 }),        ctr: all(5, { gunman: 2 }),                blk: all(-5, { gunman: -6 }) },
    dI: { su: by([11, 11, 12, 12, 13, 13, 13, 14, 14]), rec: all(6, { gunman: 10, psychic: 12 }), hit: all('juggle', { psychic: 8 }), ctr: all('juggle', { psychic: 8 }),  blk: all(-11, { alchemist: -10, gunman: -12, psychic: -12 }) },
    dJ: { su: by([8, 8, 9, 9, 10, 10, 10, 10, 10]),    rec: all(4, { gunman: 7, psychic: 8 }),  hit: all(3),                       ctr: all(5, { gunman: 3, psychic: 3 }),  blk: all(-7, { alchemist: -5, gunman: -7, psychic: -8 }) },
    dK: { su: by([7, 7, 8, 8, 9, 9, 9, 9, 9]),         rec: all(9, { gunman: 13, psychic: 15 }), hit: all(5, { psychic: 'juggle' }), ctr: all(10, { gunman: 5, psychic: 'juggle' }), blk: all(-11, { gunman: -13, psychic: -15 }) },
  };
  // the commands that leave the opponent in hit-stun (no launch, no knockdown): everything but ↓I (a juggle) and Lyra's ↓K (a juggle)
  const PLAIN = { U: 1, I: 1, J: 1, K: 1, dU: 1, dJ: 1, dK: 1 };
  const NOPUSH = { U: 1, J: 1, K: 1, dU: 1, dJ: 1, dK: 1, dI: 1 }; // (I alone knocks back, on a hit and on guard; ↓I only on a hit, and it's a juggle)
  // ---- techniques: per fighter, by input (sp.<key> / bf.<button> / air.ffhp / air.bbhk) ----
  const T = {
    ninja: {   // Kuro
      'sp.bPH': { su: 18, rec: 0, blk: 0, hit: 12 }, 'bf.lp': { su: 14, rec: 0, blk: 0, hit: 4 }, 'sp.fK': { su: 12, rec: 8, blk: -8, hit: 4, ctr: 7 },
      'sp.bKH': { su: 18, rec: 16, blk: -14 }, 'sp.bP': { su: 4, rec: 8 }, 'sp.fPH': { su: 18, rec: 16, blk: -14 }, 'sp.fP': { su: 20, rec: 14, blk: -20 }, 'sp.fKH': { su: 24, rec: 12, blk: -14 } },
    brawler: { // Tetsu
      'sp.bPH': { su: 16, rec: 0, blk: 0, hit: 12 }, 'bf.lp': { su: 14, rec: 0, blk: 0, hit: 4 }, 'sp.fKH': { su: 14, rec: 20, blk: -14 }, 'sp.fP': { su: 16, rec: 22, blk: -12 },
      'sp.bKH': { blk: -18 }, 'sp.fK': { su: 16, rec: 16, blk: -20 } },
    staff: {   // Mei
      'sp.bKH': { su: 20, rec: 16, blk: -14 }, 'sp.fPH': { su: 14, rec: 14, blk: -8 }, 'bf.lp': { su: 10, rec: 10, blk: -10 }, 'sp.bPH': { su: 12, rec: 8, blk: -10 },
      'sp.fP': { su: 20, rec: 20, blk: -20 }, 'sp.bK': { su: 20, rec: 18, blk: -16 } },
    psychic: { // Lyra
      'sp.bPH': { su: 16, rec: 16, blk: -16 }, 'sp.fKH': { su: 12 } },
    paladin: { // Aldric
      'sp.fP': { su: 16, rec: 16, blk: -14 }, 'sp.fPH': { blk: -18 }, 'sp.fK': { su: 24, rec: 18, blk: -18 } },
    kappa: {
      'sp.fPH': { su: 28, rec: 17, blk: -15 }, 'sp.fP': { su: 14, rec: 14, blk: -14 }, 'sp.bPH': { su: 18, rec: 16, blk: -12 }, 'sp.fK': { su: 20, rec: 14, blk: -16 } },
    gunman: {  // Jesse
      'sp.bK': { su: 16, rec: 14, blk: -14, air: true }, 'sp.fPH': { su: 12, rec: 18, blk: -18 }, 'bf.hp': { su: 14, rec: 10, blk: -10 }, 'sp.fKH': { su: 14, rec: 10, blk: -10 } },
    salary: {  // Tanaka (1.7.16: the leaps and dashes start up sooner: Smash / Rush Kick / Slide / Dogeza were 25 / 25 / 23 / 21 frames to the hit)
      'sp.fP': { su: 10, rec: 14, blk: -7 }, 'sp.fKH': { su: 6, rec: 12, blk: -8 }, 'bf.hk': { su: 12, rec: 16, blk: -10 }, 'sp.fK': { su: 12, rec: 14, blk: -8 } },
  };
  // ---- the rest of the techniques, set by the pattern of the ones above: the same command on the other fighters (→→U 16/16/−14 ... →→K 18/12/−14 ... ← ← + J 18/18/−14 ... light projectile 14/0/0 +4,
  //      heavy projectile 18/0/0 +12) and that fighter's own style (Jesse's guns 10–14, Mei's staff 10–14, Lyra's beams 16). Nothing launches from a guard plus: every melee technique ends −8 … −20. Parries and stances keep what they have.
  const T2 = {
    brawler: { 'sp.bP': { su: 4, rec: 8 }, 'sp.fPH': { su: 14, rec: 16, blk: -14 }, 'sp.bK': { su: 16, rec: 16, blk: -14 }, 'sp.bKH': { su: 20, rec: 18 } },
    kappa: { 'sp.bP': { su: 4, rec: 8 }, 'sp.fKH': { su: 16, rec: 14, blk: -14 }, 'sp.bKH': { su: 18, rec: 16, blk: -14 }, 'bf.lp': { su: 14, rec: 0, blk: 0, hit: 4 }, 'bf.hp': { su: 18, rec: 0, blk: 0, hit: 12 } },
    salary: { 'sp.bP': { su: 4, rec: 8 }, 'sp.fPH': { su: 6, rec: 16, blk: -8 }, 'bf.lp': { su: 12, rec: 0, blk: 0, hit: 4 }, 'bf.hp': { su: 14, rec: 0, blk: 0, hit: 12 }, 'bf.hk': { su: 12, rec: 16 } },
    alchemist: { 'sp.fK': { su: 12, rec: 14, blk: -14 }, 'sp.fKH': { su: 24, rec: 14, blk: -12 }, 'sp.fP': { su: 16, rec: 18, blk: -14 }, 'sp.fPH': { su: 16, rec: 16, blk: -16 }, 'sp.bKH': { su: 24, rec: 16, blk: -14 },
      'sp.bP': { su: 14, rec: 16, blk: -12 }, 'sp.bPH': { su: 16, rec: 16, blk: -14 }, 'bf.lp': { su: 14, rec: 10, blk: -10 }, 'bf.hk': { su: 24, rec: 16, blk: -14 }, 'bf.hp': { su: 22, rec: 18, blk: -16 }, 'bf.lk': { su: 14, rec: 16, blk: -14 } },
    staff: { 'sp.bP': { su: 4, rec: 8 }, 'sp.fK': { su: 18, rec: 16, blk: -14 }, 'sp.fKH': { su: 22, rec: 12, blk: -14 }, 'bf.hp': { su: 18, rec: 14, blk: -10 } },
    paladin: { 'sp.bP': { su: 4, rec: 8 }, 'sp.fPH': { su: 14, rec: 16 }, 'sp.fKH': { su: 24, rec: 14, blk: -14 }, 'bf.lp': { su: 14, rec: 0, blk: 0, hit: 4 }, 'bf.hp': { su: 18, rec: 0, blk: 0, hit: 12 } },
    gunman: { 'sp.fP': { su: 16, rec: 14, blk: -14 }, 'sp.fK': { su: 16, rec: 14, blk: -14 }, 'sp.bP': { su: 16, rec: 16, blk: -14 }, 'sp.bPH': { su: 18, rec: 16, blk: -14 }, 'bf.lp': { su: 14, rec: 10, blk: -10 } },
    psychic: { 'sp.fP': { su: 16, rec: 16, blk: -14 }, 'sp.fPH': { su: 16, rec: 16, blk: -16 }, 'sp.fK': { su: 20, rec: 16, blk: -16 }, 'sp.fKH': { rec: 18, blk: -16 }, 'sp.bP': { su: 16, rec: 16, blk: -14 }, 'sp.bK': { su: 16, rec: 18, blk: -14 }, 'sp.bKH': { su: 18, rec: 18, blk: -14 } },
  };
  for (const k of Object.keys(T2)) { const t = T[k] = T[k] || {}; for (const [inp, e] of Object.entries(T2[k])) t[inp] = Object.assign({}, t[inp] || {}, e); }
  // the air techniques (→ → + I and ← ← + K in the air): everyone, then Jesse and Lyra
  const AIR = { ffhp: { all: { su: 8, rec: 12, blk: -10 }, gunman: { su: 10, rec: 14, blk: -10 }, psychic: { su: 11, rec: 16, blk: -12 } }, // (1.7.11: 1 to 3 frames quicker)
                bbhk: { all: { su: 10, rec: 18, blk: -18 }, gunman: { su: 11, rec: 20, blk: -20 }, psychic: { su: 13, rec: 22, blk: -22 } } };
  for (const k of ORD) { const t = T[k] = T[k] || {}; t['air.ffhp'] = AIR.ffhp[k] || AIR.ffhp.all; t['air.bbhk'] = AIR.bbhk[k] || AIR.bbhk.all; }
  // 1.7.1: every parry (← ← + U for Kuro, Tetsu, Mei, Aldric, Kappa, Tanaka; Aldric's ← ← + I and prayer, Jesse's Showdown, Tanaka's Devil's Trap): ready on the 4th frame, 8F to recover
  for (const k of ['brawler', 'kappa', 'ninja', 'salary', 'staff', 'paladin']) T[k]['sp.bP'] = { su: 4, rec: 8, parry: true };
  T.paladin['sp.bPH'] = { su: 4, rec: 8, parry: true }; T.paladin['sp.bKH'] = { su: 20, rec: 16, blk: -14 }; /* (Floor Breaker, 1.8.4: was the low parry) */ T.gunman['sp.bKH'] = { su: 4, rec: 8, parry: true }; T.salary['sp.bK'] = { su: 4, rec: 8, parry: true };
  // 1.7.8: → → + U and → → + J of everyone: no launch, bounce or knockdown (a plain hit), 2F faster, and the hit and the guard of the I (→ → + U) and the K (→ → + J):
  // +3F / −12F and +4F / −8F (the −5 below is the general guard plus; the guard minus bigger than the recovery holds the attacker on guard only)
  { const SU0 = { ninja: [20, 12], brawler: [16, 16], staff: [20, 18], psychic: [15, 20], paladin: [16, 24], kappa: [14, 20], gunman: [17, 17], salary: [10, 24], alchemist: [null, 11] };
    for (const k of ORD) { const t = T[k] = T[k] || {}, su = SU0[k]; if (!su || k === 'salary') continue; // (Tanaka keeps the old →→U / →→J: launchers)
      if (su[0] != null) t['sp.fP'] = { ...(t['sp.fP'] || {}), su: su[0] - 2, hit: 3, blk: -7, plain: true };
      t['sp.fK'] = { ...(t['sp.fK'] || {}), su: su[1] - 2, ...(k === 'alchemist' ? {} : { hit: 4 }), blk: -3, plain: true }; } }
  // 1.7.1 (later request): every normal and every technique recovers 5F longer and is 5F more minus on guard (hit / counter advantage stay as they were; parries and the strings' own rule are not touched)
  const REC_PLUS = 5, BLK_PLUS = 5, N0 = JSON.parse(JSON.stringify(N)); // (N0: the normals as they were — the steps of a string keep their own rule)
  for (const c of Object.keys(N)) for (const k of ORD) { if (typeof N[c].rec[k] === 'number') N[c].rec[k] += REC_PLUS; if (typeof N[c].blk[k] === 'number') N[c].blk[k] -= BLK_PLUS; }
  for (const k of Object.keys(T)) for (const inp of Object.keys(T[k])) { const e = T[k][inp]; if (!e || e.parry) continue; // (the parries keep their own numbers: 4F / 8F)
    T[k][inp] = { ...e, ...(e.rec != null ? { rec: e.rec + REC_PLUS } : e.blk != null ? { recAdd: REC_PLUS } : {}), ...(e.blk != null ? { blk: e.blk - BLK_PLUS } : {}) }; }
  // 1.7.21 Kuro tuning (his own keys only): Tusk Tempest back to 0 on guard; Rising Fang up to +6F start-up at close range (see FANG_TELL; from 260 px on it is unchanged, so the far dash still lands by about frame 26); Rabbit Moon Leap 2F shorter whiff recovery
  { const k = T.ninja; k['bf.lp'] = { ...k['bf.lp'], blk: 0 };  k['sp.bKH'] = { ...k['sp.bKH'], rec: k['sp.bKH'].rec - 2 }; }
  // ---- id lookup: which move id each input resolves to, per fighter (built once the characters exist) ----
  const IDS = {}; // fighter key → move id → entry
  const build = () => {
    for (const k of ORD) { const ch = CHARS[k]; if (!ch) continue; const m = IDS[k] = {}, S = SPEC[ch.lookKey || k] || SPEC[k] || {};
      const put = (inp, id) => { if (id && T[k][inp]) m[id] = T[k][inp]; };
      for (const [s, id] of Object.entries(ch.sp || {})) put('sp.' + s, id);
      for (const [s, id] of Object.entries(ch.spBF || {})) put('bf.' + s, id);
      if (S.airTech) { put('air.ffhp', S.airTech.ffhp); put('air.bbhk', S.airTech.bbhk); }
      if (k === 'alchemist') { put('air.ffhp', 'alAirBoulder'); put('air.bbhk', 'alAirRain'); } // (Hohen's two stone throws from the air)
    }
  };
  const SU_ADJ = { gunman: 1 }; // (Jesse's bullets leave a frame earlier than the count says)
  const NK = { p0: 'U', p1: 'I', k0: 'J', k1: 'K' };
  const keyOf = f => f.key === 'salary' || (f.ch && f.ch.__base && f.ch.__base.key === 'salary') ? 'salary' : f.key;
  // the steps of a string (U U, U U U, J K, ... the finishers): the light steps (U and J) are the same blow as the normal, so they take the normal's whole row (start, recovery, hit, counter, guard, no knock-back);
  // the heavy steps (I and K, the finishers) keep their own launch / knockdown and windup (never slower than 18F), and take the recovery and the guard minus of the I / K row
  const STR_ADJ = { 'psychic.yL': { blk: 1 }, 'psychic.yE': { blk: 1 } };
  // 1.7.1 strings: the longer the string, the bigger the opening when it is guarded. A light step (U, J) is at least −6 (the 2nd hit), −8 (3rd), −10 (4th), −12 (5th);
  // an I or K step is at least −10 (I) / −12 (K) and 2 more for every hit it comes later. Recovery grows by the same amount, so a miss is punished the same way
  const lightMinus = n => n <= 2 ? -6 : n === 3 ? -8 : n === 4 ? -10 : -12, heavyMinus = (n, kind) => Math.max(-20, (kind === 'p' ? -10 : -12) - 2 * Math.max(0, n - 2));
  const HO_STR = { aU2: ['p', 0], aJ2: ['k', 0], aHam: ['p', 1], aGrab: ['p', 1], aUp: ['p', 1], aVol: ['k', 1], aJF: ['k', 1] }; // (Hohen's steps carry no button of their own: the golem's blows count as I, the stones as K)
  const STR_QUICK = 0; // (1.7.18: the next hit of a string no longer starts early: it plays its own start-up, after the whole previous hit)
  const STR_FINAL = -16; // (1.7.18, owner: the last hit of a string leaves -16 on guard (more for the longest strings), whatever the string; hits before it keep their own minus)
  const KF_SU = { kfBoar: 6, kfSnake: 7, kfRat: 6, kfDog: 7, kfBull: 6 }; // (Kuro's technique follow-ups: 6-7F start-up, whenever they are pressed)
  const stringTarget = (f, mv0, k) => { const o = stringTarget0(f, mv0, k), id = mv0.strKey || mv0.id; if (o && k === 'ninja' && KF_SU[id]) o.su = KF_SU[id]; return o; };
  const stringTarget0 = (f, mv0, k) => {
    const ho = k === 'alchemist' && HO_STR[mv0.strKey || mv0.id]; const mv = ho ? Object.assign(Object.create(mv0), { kind: ho[0], str: ho[1] }) : mv0;
    const cmd = (mv.low || mv.stance === 'c' || (typeof heightOfLabel === 'function' && heightOfLabel(k, mv.label) === 'low' || /Sweep|Trip/.test(mv.label || '')) ? 'd' : '') + NK[mv.kind + mv.str], r = N0[cmd]; if (!r || r.su[k] == null) return null;
    const n = (mv.chainDepth || 1) + 1, adj = STR_ADJ[k + '.' + mv.strKey] || {}, rowBlk = r.blk[k], rowRec = r.rec[k];
    const last = !mv.chain || !Object.keys(mv.chain).length || mv.str === 1 || n >= 3 /* (a heavy step, or the 3rd hit on, is where a string normally ends) */, blk = Math.min(rowBlk, mv.str === 0 ? lightMinus(n) : heavyMinus(n, mv.kind), last ? STR_FINAL : 0) + (adj.blk || 0), rec = rowRec + Math.max(0, Math.abs(blk) - Math.abs(rowBlk)); // (a step that is already more minus than this keeps its row)
    if (mv.str === 0 && !mv.launch && !mv.kd && !mv.bounce) return { cmd, su: Math.max(4, r.su[k] - STR_QUICK), rec, hit: r.hit[k], ctr: r.ctr[k], blk, plain: false, nopush: !!NOPUSH[cmd], str: true };
    const cur = (f.pre || 0) + (mv.hitbox && mv.hitFrom != null ? mv.hitFrom : mv.startup) + 2, o = { cmd, str: true, rec, blk };
    o.su = Math.max(8, Math.min(cur, 18) - STR_QUICK); return o; }; // (1.7.11: the next step of a string starts 2 frames sooner)
  const targetOf = (f, mv) => {
    const k = keyOf(f); if (mv && mv.inString && !mv.jug && !mv.held && !mv.super && !mv.air && mv.startup < 900 && mv.kind && k !== 'alchemist' && f.y <= 0) return stringTarget(f, mv, k); // (the steps of a string: see stringTarget)
    if (!mv || mv.startup >= 900 || mv.held || mv.inString || mv.chainDepth || mv.jug || mv.super || (mv.parry && !(IDS[k] || (build(), IDS[k]) || {})[mv.id])) return null;
    if (mv.normal) { if (mv.air) return null; const cmd = (mv.stance === 'c' ? 'd' : '') + NK[mv.kind + mv.str], r = N[cmd]; if (!r || r.su[k] == null) return null;
      return { cmd, su: r.su[k], rec: r.rec[k], hit: r.hit[k], ctr: r.ctr[k], blk: r.blk[k], plain: PLAIN[cmd] && !(cmd === 'dK' && k === 'psychic'), nopush: !!NOPUSH[cmd] }; }
    if (!IDS[k]) build(); return IDS[k] && IDS[k][mv.id] || null;
  };
  const apply = (f, mv, t) => {
    mv.speedUp = 0; f.spdAcc = 0; mv.f171 = true; mv.f171t = t;
    if (t.su != null) {
      const FANG_TELL = keyOf(f) === 'ninja' && mv.id === 'shadowCharge' ? Math.round(6 * Math.max(0, Math.min(1, (260 - Math.abs(other(f).x - f.x)) / 160))) : 0; // (Kuro Rising Fang: +6F at 100 px or less, fading to 0 at 260 px)
      const now = f.pre + (mv.hitbox && mv.hitFrom != null ? mv.hitFrom : mv.startup) + 2, d = t.su + FANG_TELL + (t.cmd !== 'dI' && !t.parry && SU_ADJ[keyOf(f)] || 0) + (f.y > 0 && !SU_ADJ[keyOf(f)] ? 1 : 0) - now; // (an air technique counts one frame less than the formula, for everyone but Jesse, whose bullets already carry the +1) // (the training counter reads one more than pre + startup + 1)
      if (d > 0) f.pre += d;
      else if (d < 0) { const cut = Math.min(f.pre, -d); f.pre -= cut; const rem = -d - cut; if (rem > 0) { mv.startup = Math.max(1, mv.startup - rem); if (mv.hitFrom != null) mv.hitFrom = Math.max(1, mv.hitFrom - rem);
        if (mv.kSeq && mv.kSeq.hits) { const same = mv.kHits === mv.kSeq.hits, hs = mv.kSeq.hits.map(h => ({ ...h, su: Math.max(1, h.su - rem) })); // (a sequence technique hits on its own clock: its hits move up with the start-up, or the active frames would be over before the blow lands)
          mv.kSeq = { ...mv.kSeq, hits: hs }; if (same || mv.kHits) mv.kHits = hs; } } }
      if (mv.preTotal != null) mv.preTotal = f.pre; if (mv.tellPre) mv.tellPre = Math.min(mv.tellPre, f.pre); if (mv.antiPre) mv.antiPre = Math.min(mv.antiPre, f.pre);
    }
    if (t.rec == null && t.recAdd) mv.recovery += t.recAdd;
    if (t.rec != null) { mv.recovery = t.rec + 1;  /* (the counter reads one less than the recovery) */ mv.recPlusAmt = 0; mv.fmRec = 0; }
    if (typeof t.hit === 'number') { mv.minHS = 1; mv.specHit = mv.advHit = mv.hitAdv = t.hit; if (typeof t.ctr === 'number') mv.counterStun = t.ctr - t.hit; }
    if (t.blk != null) { mv.blockAdv = mv.advBlock = t.blk; mv.noGuardLag = true; f.lastMoveTech = false; }
    if (t.plain) { mv.launch = false; mv.kd = false; mv.bounce = false; mv.cpLaunch = false; if (mv.shots) mv.shots = mv.shots.map(q => ({ ...q, launch: false, kd: false })); } // (Jesse's bullets carry the launch / knockdown themselves)
    if (t.nopush) { mv.push = 0; mv.bpush = 0; }
    if (f.fd && f.fd.mv === mv) { f.fd.su = mv.startup < 900 ? f.pre + (mv.hitbox && mv.hitFrom != null ? mv.hitFrom : mv.startup) + 2 : null; f.fd.rec = mv.recovery - 1; } // (the training counter's planned figures)
  };
  return { N, T, IDS, targetOf, apply, build, strTarget: stringTarget };
})();
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments); const m = f && f.state === 'attack' ? f.move : null; if (m && !m.f171) { const t = F171.targetOf(f, m), s0 = m.startup, h0 = m.hitFrom, pre0 = f.pre || 0; if (t) F171.apply(f, m, t);
    if (m && f && f.key === 'alchemist' && m.inString && m.chainDepth && !m.air && !m.jug && !m.super && !m.f171str) { m.f171str = true; const sr = F171.strTarget(f, m, 'alchemist'); if (sr && sr.rec != null) { m.recovery = Math.max(m.recovery, sr.rec + 1); if (/^(aJ2|aVol|aJF)$/.test(m.strKey || m.id) && sr.blk != null) { m.blockAdv = m.advBlock = sr.blk; m.noGuardLag = true; if (m.near) m.near = { ...m.near, blockAdv: sr.blk, advBlock: sr.blk, recovery: Math.max(m.near.recovery || 0, sr.rec + 1), noGuardLag: true }; } } } // 1.7.1: Hohen's chained steps recover as long as everyone's (the guard minus follows in alchemist.js, where the golem's blow lands)
    if (f) f.lastF171t = m && m.f171t || null; // (what a projectile that outlives its move should be measured by)
    if (t && pre0 > 0 && !f.pre && m.onStart) { f.prevPose = { ...f.pose }; m.onStart(f, other(f)); } // (the wind-up was cut away completely: its start-up hook, which waits for the wind-up to end, runs now)
    if (t && m.id === 'vanishDrop' && f.key === 'ninja' && t.su != null) { // Kuro ← ← + K: its leap is timed frame by frame, so its start-up is played faster (not cut) — the foot still arrives where it did, in fewer frames
      m.startup = s0; if (h0 != null) m.hitFrom = h0; m.speedHold = null; m.speedUp = s0 / Math.max(1, t.su - 2 - f.pre - VD_K); } }
  if (m && f.y > 0 && !m.f171 && !m.f171t && m.id !== 'aMeteor' && (m.normal || AIR_STR.has(m.id)) && !m.f171air) { m.f171air = true; // 1.7.1: air normals come out faster — U and J in 4F, I and K in 5F (as the training counter reads it: tell + start-up + 2)
    const heavy = m.str === 1 || /^(aKunai|aSpin|airSmash)$/.test(m.id), tgt = heavy ? 5 : 4; m.startup = Math.max(1, tgt - 2 - (f.pre || 0)); }
  if (m && m.id === 'teleKick' && f.key === 'ninja' && !m.f171hi) { m.f171hi = true; // 1.7.1: Kuro's → → + K Dragon Drop Kick (Sky Drop Kick): he appears much higher and comes down slower, the kick active as he passes their head
    const T1 = Math.max(24, (m.startup || 22) + (m.active || 11) + 6); // (fixed at the start: a hit shortens the active frames, not the fall)
    m.onFrame = function (f, o, mf) { f.vx = 0;
      if (mf === 1) m.farStart = Math.abs(o.x - f.x) >= 302.4; // (1.7.27: the −12 is decided by the gap at the input: 300 px; the first frame steps him back 5 px, hence 302.4)
      if (m.tx0 == null) { m.tx0 = f.x; m.tdir = Math.sign(o.x - f.x) || f.facing; m.tD = m.chainN ? 0 : Math.max(0, Math.min(88, Math.abs(o.x - f.x) - 90)); /* (a Beast Chain link comes out of a fight already on top of them: no run-in) */ m.tDone = 0; }
      m.tDone = Math.max(0, (f.x - m.tx0) * m.tdir); m.runNow = false; if (mf <= 5 && m.tDone < m.tD - 0.5 && (m.tHold = (m.tHold || 0) + 1) < 40) { m.runNow = true; const v = Math.min(14, m.tD - m.tDone); f.x = clamp(f.x + m.tdir * v, WALL_L, WALL_R); if (mf >= 5) f.mf = 4; } // (1.7.34: the same run as Ox Stampede — 14 px/F, up to a fifth of the stage; the clock waits at frame 4 until he has run it, then he vanishes)
      if (mf === 6) { puff(f.x, 60); sfx('vanish'); } /* (1.7.14 owner: the run-in is ARMORED, not invincible: he stays visible and hittable until he reappears above them) */
      if (mf === 10) { const side = Math.sign(o.x - f.x) || f.facing, up = o.y > 30 || (o.state === 'knock' && o.juggle); f.move.limbUp = up ? 18 : 6;
        if (f.key === 'ninja' && f.move.f171t && f.move.f171t.blk != null) f.move.blockAdv = f.move.advBlock = f.move.farStart ? -12 : f.move.f171t.blk; // (1.7.21: a long-range read is paid better: −12 on guard from 300 px or more, −19 closer)
        f.tele = up ? { x1: clamp(o.x - side * 30, WALL_L, WALL_R), x2: clamp(o.x + side * 55, WALL_L, WALL_R), h: CEILING - 20 } : { x1: clamp(o.x - side * 105, WALL_L, WALL_R), x2: clamp(o.x - side * 25, WALL_L, WALL_R), h: 235 };
        { const t = f.tele, d2 = t.x2 - t.x1; if (Math.abs(t.x2 - m.tx0) > 176) { t.x2 = m.tx0 + Math.sign(t.x2 - m.tx0) * 176; t.x1 = t.x2 - d2; } } // (1.7.33: the whole move reaches at most two front dashes from where he started)
        f.x = f.tele.x1; f.y = f.tele.h; f.facing = side; f.hidden = false; f.invul = 0; puff(f.x, f.y + 60); }
      if (f.tele && mf > 10 && mf < T1) { const e = Math.max(0, (mf - 13) / (T1 - 13)); f.x = lerp(f.tele.x1, f.tele.x2, e); f.y = f.tele.h * (1 - e) + Math.sin((mf - 10) * 0.5) * (e < 0.01 ? 3 : 0); }
      if (mf === T1) { f.y = 0; dustAt(f.x, false); } }; }
  return r; }; } // (every move, as it starts: the 1.7.1 numbers go on top of whatever it was given)
// the gap itself, set last (after every fighter's own hit code has had its say): once a 1.7.1 move hits or is guarded, the defender's stun is set so the
// two of them are exactly `hit` / `ctr` / `blk` frames apart. A guard minus bigger than the recovery holds the attacker for the difference — on guard only.
// 1.7.1: the air ← ← + K (every fighter) only knocks down; it bounces them only inside a juggle (they are already launched) or on a counter hit (they were starting something)
const VD_K = 0; // (fine tuning of Kuro's ← ← + K start-up)
const AIR_STR = new Set(['aPalm', 'aElbow', 'aKunai', 'aSpin', 'airSmash']); // (the air strings of Jesse, Lyra and Kappa)
const airBB = (a, mv) => { const S = typeof SPEC !== 'undefined' ? (SPEC[a.ch.lookKey || a.key] || SPEC[a.key]) : null; return !!mv && !!mv.id && (mv.id === (S && S.airTech && S.airTech.bbhk) || mv.id === 'alAirRain'); }; // (a move with no id is none of them: Hohen's golem blows have none, and undefined === undefined would strip their launch)
{ const base = applyHit; applyHit = function (a, d, h) { const mv = a && a.state === 'attack' && a.move;
  if (mv && d && h && airBB(a, mv) && (mv.bounce || h.bounce || h.launch)) {
    const juggled = d.state === 'knock' && d.juggle, counter = d.state === 'attack' && d.move && (d.pre > 0 || d.mf <= d.move.startup);
    if (!juggled && !counter) { const sv = [mv.bounce, mv.launch]; mv.bounce = false; mv.launch = false; arguments[2] = h = { ...h, bounce: false, launch: false, relaunch: false, kd: true, kdVx: h.kdVx || 3, kdVy: 0 };
      const r = base.apply(this, arguments); mv.bounce = sv[0]; mv.launch = sv[1]; return r; } }
  return base.apply(this, arguments); }; }
{ const base = applyHit; applyHit = function (a, d, h) { const mv = a && a.state === 'attack' && a.move, t = mv && mv.f171t; // Hohen's golem blows carry their own launch / knockdown in the hit they send: a plain 1.7.1 command strips it there too
  if (t && t.plain && h && a.golem && h.label !== 'Golem Heave' && (h.launch || h.kd || h.bounce || h.juggle)) arguments[2] = h = { ...h, launch: false, kd: false, bounce: false, relaunch: false, juggle: false };
  return base.apply(this, arguments); }; }
{ const base = applyHit; applyHit = function (a, d, h) { const r = base.apply(this, arguments); const mv = a && a.state === 'attack' && a.move, t = mv && mv.f171t; if (!t || !d || mv.startup >= 900) return r;
  const left = Math.max(0, mv.startup + (mv.active || 0) + mv.recovery - a.mf);
  if (r === 'hit' && d.state === 'hitstun' && d.pendingStun > 0 && typeof t.hit === 'number') { const total = Math.max(2, left + t.hit), pend = Math.min(d.pendingStun, Math.max(1, total - 1)); d.pendingStun = pend; d.stun = total - pend; } // (a hit that leaves them stunned — Thunder Ball, Qi Wave: the hit-stun plus the stun after it add up to the gap)
  else if (r === 'hit' && d.state === 'hitstun' && typeof t.hit === 'number' && !a.y) d.stun = Math.max(1, left + t.hit + (d.wasCounter && !CTR_OUT ? (typeof t.ctr === 'number' ? t.ctr - t.hit : counterStunOf(a)) : 0));
  else if (r === 'block' && d.state === 'blockstun' && t.blk != null && (!a.y || t.air)) { const stall = !mv.guardStalled && !mv.super && !h.proj ? GUARD_STALL : 0; let want = left + stall + t.blk; if (want < 1) { mv.recovery += 1 - want; want = 1; } d.stun = want; }
  return r; }; }

// 1.7.1: a projectile that reaches them after its thrower's move is over (a fireball, a plate, a grenade) is guarded by the thrower's numbers: the guard figure counted from the hit, never plus
{ const base = applyHit; applyHit = function (a, d, h) { const r = base.apply(this, arguments); const live = a && a.state === 'attack' && a.move && a.move.f171t, t = !live && h && h.proj && a && a.lastF171t;
  if (t && r === 'block' && d && d.state === 'blockstun' && t.blk != null && !a.y) d.stun = Math.max(1, Math.min(d.stun, t.blk)); return r; }; }
if (typeof SPEC !== 'undefined') for (const k of Object.keys(SPEC)) { const KA = SPEC[k] && SPEC[k].KA; if (KA) for (const e of ['p0', 'k0', 'p1', 'k1']) if (KA[e]) KA[e].su = e[1] === '1' ? 5 : 4; } // (1.7.1: air normals of the technique-table fighters: 4F for U and J, 5F for I and K)
// 1.7.1: U and J never run into ↓ + I (as a string or a link): the ↓ + I pressed during a light ground normal is kept and comes out as a separate attack once the light one is over
{ const base = update; update = function (f, o, inp) {
  if (f && inp && inp.down && inp.btn === 'hp' && f.state === 'attack' && f.move && f.move.normal && f.move.str === 0 && !f.move.air && f.y <= 0 && !inp.ff && !inp.bb && !inp.sup) {
    f.recBuf = { inp: { ...inp }, t: game.frame }; arguments[2] = { ...inp, btn: null }; }
  return base.apply(this, arguments); }; }

// 1.7.1: strings are easy to keep going — the next button of a string counts while the hit is active (as before), through its recovery, and up to 4 frames after the recovery is over:
// pressing U again then is the next hit of the string, not a fresh U (Tekken-style). The press is kept like any other buffered input.
const LATE_CHAIN = 4;
const chainLate = (f, inp, lc) => { // the next step of the string just ended (lc = { mv, t, depth }) for this press, or false
  const mv = lc && lc.mv; if (!mv || !mv.chain || !inp || !inp.btn || inp.ff || inp.bb || inp.bf || inp.sup || inp.fuse || inp.charge || f.y > 0) return false;
  const id = (inp.down && mv.chain['d' + inp.btn]) ? mv.chain['d' + inp.btn] : mv.chain[inp.btn]; if (!id) return false;
  const nm = chainMove(id, f); if (!nm) return false;
  f.resting = 0; f.atkCD = 0; f.chainQ = null; f.lastChain = null;
  const gap = nm.guardGap && f.lastResult === 'block' ? nm.guardGap : 0;
  nm.chainDepth = (lc.depth || 0) + 1; nm.fiveEnder = nm.chainDepth >= 4 && !nm.air && !nm.jug;
  startMove(f, nm, nm.str, true); if (gap) { f.pre += gap; nm.preTotal = f.pre; }
  if (f.ctrl && f.ctrl.consumeIf) f.ctrl.consumeIf(inp.bt); return true;
};
{ const base = endMove; endMove = function (f) {
    const mv = f.move, ground = mv && mv.chain && (mv.normal || mv.chainDepth || (mv.chainLate && f.key === 'ninja' && mv.id && KURO_FOLLOW[mv.id])) && !mv.air && !mv.jug && !mv.super && (f.y <= 0 || (f.key === 'ninja' && mv.chainLate)) && mv.startup < 900;
    const lc = ground ? { mv, t: game.frame, depth: mv.chainDepth || 0, late: mv.normal || mv.chainDepth ? LATE_CHAIN : 24 } : null, rb = f.recBuf;
    if (lc && rb && game.frame - rb.t <= 20) { // (pressed during the recovery: that is the next step of the string)
      const key = (rb.inp.down && mv.chain['d' + rb.inp.btn]) ? 'd' + rb.inp.btn : rb.inp.btn;
      if (mv.chain[key] && !(rb.inp.down && rb.inp.btn === 'hp' && mv.str === 0)) { f.recBuf = null; const r = base.apply(this, arguments); if (!chainLate(f, rb.inp, lc)) f.lastChain = lc; return r; } }
    f.lastChain = lc; return base.apply(this, arguments); }; }
{ const base = update; update = function (f, o, inp) {
    const lc = f && f.lastChain;
    if (lc) {
      if (game.frame - lc.t > (lc.late || LATE_CHAIN) || (f.state !== 'stand' && f.state !== 'crouch' && f.state !== 'walk' && !(lc.late > LATE_CHAIN && (f.state === 'land' || f.state === 'jump')))) f.lastChain = null;
      else {
        if (inp && inp.btn && f.y > 0 && lc.late > LATE_CHAIN) lc.pend = { ...inp, t: game.frame }; // (Kuro's technique follow-up pressed while he is still coming down: kept, done on landing)
        const pin = f.y <= 0 && lc.pend && game.frame - lc.pend.t <= 10 ? lc.pend : null;
        if (pin) lc.pend = null;
        const use = pin || inp;
        if (use && use.btn && !f.pre && !(use.down && use.btn === 'hp' && lc.mv.str === 0) && chainLate(f, use, lc)) arguments[2] = { ...inp, btn: null }; } }
    return base.apply(this, arguments); }; }

// 1.7.1 (later request): the techniques the table above does not list recover 5F longer and are 5F more minus on guard as well (the listed ones got it in the table)
const TECH_IDS = {};
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments); const m = f && f.state === 'attack' ? f.move : null;
    if (m && m.id && !m.f171 && !m.f171t && !m.f171x && !m.normal && !m.inString && !m.chainDepth && !m.super && !m.parry && !m.jug && !m.held && m.startup < 900 && m.recovery < 90 && f.ch) {
      const ids = TECH_IDS[f.key] || (TECH_IDS[f.key] = new Set([...Object.values(f.ch.sp || {}), ...Object.values(f.ch.spBF || {})]));
      if (ids.has(m.id)) { m.f171x = true; m.recovery += 5; if (typeof m.blockAdv === 'number') m.advBlock = m.blockAdv = m.blockAdv - 5; } }
    return r; }; }

// 1.7.1: U, U, I (the I that comes third in a string) no longer launches or knocks down — it only knocks them back; and the K, K strings (Kuro, Tetsu, Mei) knock down without the bounce.
// Nothing holds them in a string any more: between the hits they are free as soon as their stun is over (they can guard, jump or hit back).
const KB_MUL = 2.6; // (U, U, I's knock-back: times the move's own push)
const KK_IDS = new Set(['kFlip', 'tAxe2', 'mSwing2']);
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments); const m = f && f.state === 'attack' ? f.move : null;
    if (m && m.chainDepth && !m.f171fin && !m.air && !m.jug && !m.super) {
      if (m.chainDepth === 2 && m.kind === 'p' && m.str === 1) { m.f171fin = 'plain'; m.launch = false; m.kd = false; m.bounce = false; m.cpLaunch = false; if (m.shots) m.shots = m.shots.map(q => ({ ...q, launch: false, kd: false })); }
      else if (m.chainDepth === 1 && KK_IDS.has(m.strKey || m.id)) { m.f171fin = 'kd'; m.launch = false; m.bounce = false; m.kd = true; m.kdVx = 6; m.kdVy = 5; } }
    return r; }; }
{ const base = applyHit; applyHit = function (a, d, h) { const mv = a && a.state === 'attack' && a.move;
    if (mv && h && mv.f171fin) {
      if (mv.f171fin === 'plain') arguments[2] = h = { ...h, push: Math.max(h.push || 1, 1) * KB_MUL, bpush: h.bpush != null ? h.bpush * KB_MUL : undefined }; // (knocked well back: a third of the stage's walk, not a nudge)
      if (mv.f171fin === 'plain' && (h.launch || h.kd || h.bounce || h.juggle || h.relaunch || h.meteor || h.cpLaunch || h.neutralLaunch)) arguments[2] = h = { ...h, launch: false, kd: false, bounce: false, juggle: false, relaunch: false, meteor: false, cpLaunch: false, neutralLaunch: false, launchVy: 0, jugVy: 0 };
      else if (mv.f171fin === 'kd' && (h.launch || h.bounce || h.relaunch)) arguments[2] = h = { ...h, launch: false, bounce: false, relaunch: false, kd: true, kdVx: 6, kdVy: 5, launchVy: 0 }; }
    return base.apply(this, arguments); }; }
