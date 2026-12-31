'use strict';
/* ================= Fighters built from the frame data page: Kuro, Tetsu, Mei =================
   spec-data.js holds the page's numbers, spec-fighters.js how each move is played, spec-poses.js the poses. This builds the moves and the rules
   the page describes, for every fighter in SPEC_CFG:
   - every number final: 発生 su, 持続 act, 硬直 rec, 硬直差 on guard / on hit, height, hit area (from where he is; a step-in st taken off), damage;
     no hidden speed-ups, wind-ups, stalls, reach or damage multipliers on top
   - strings only as the page lists them; normals cancel into techniques (hit or guard) and supers (hit); air normals into air techniques
   - multi-hit techniques and supers: each hit at its own frame with its own area and pose, the result on the last hit
   - 3-bar meter (300 MP), Lv1 / Lv2 / air Lv2 / Lv3 / air Lv3 supers (invincible through startup and active), the Lv1 power-up
   - jump attacks: landing recovery, recovery in the air in a juggle, a box for a grounded and for an airborne opponent
   - chip, meter gain and combo scaling as the page's columns; juggles, bounces, wall splat */
const SPEC = {}, KT = {}, KSEQ = {}, KOLD = new Set(), SPEC_SHOT = {}, SPEC_PARRY = {};
const isSpec = f => !!(f && f.key && SPEC[f.key] && (f.ch === CHARS[f.key] || (f.ch && f.ch.__base === CHARS[f.key]))); // (__base: Tanaka's possessed look — the same fighter, with a different command list)
const specOf = f => SPEC[f.key];
const KUP = { // push (the slide on a hit and on a guard), by group
  light: { push: 0.8, bpush: 2.8 }, heavy: { push: 1.2, bpush: 4.0 }, airL: { push: 0.55, bpush: 2.0 }, airH: { push: 0.65, bpush: 2.4 }, tech: { push: 1.35, bpush: 4.8 },
};
const KAWAKE = 600; // the Lv1 power-up: 10 s
const kPose = n => POSES[n] || POSES.jab;
const NUM = v => typeof v === 'number' ? v : null;
const specEff = ht => { const s = typeof ht === 'string' ? ht : ''; return { hit: NUM(ht), launch: /launch/.test(s), kd: /hit:(kd|down)/.test(s), bounce: /bounce/.test(s), stun: /stun/.test(s), splat: /wall splat/.test(s), power: /power-up/.test(s) }; };
const specSu = v => { if (typeof v === 'number') return [v, null]; const m = String(v).match(/(\d+)\D+(\d+)/); return m ? [+m[1], +m[2]] : [parseFloat(v) || 0, null]; };
const NKEY = { 'U': 'U', 'J': 'J', 'I': 'I', 'K': 'K', '↓ + U': 'dU', '↓ + J': 'dJ', '↓ + I': 'dI', '↓ + K': 'dK' };
const AKEY = { '(in air) U': 'p0', '(in air) J': 'k0', '(in air) I': 'p1', '(in air) K': 'k1' };
const TOK_BTN = { U: 'lp', I: 'hp', J: 'lk', K: 'hk' };

// ---------- building a fighter's tables from the page ----------
function specHits(r, t) { // the page's hits with su counted from the start of the move
  let su = 0; return r.hits.map((h, i) => { const s = i === 0 ? specSu(h.su)[0] : su + specSu(h.su)[0]; su = s;
    return { su: s, act: NUM(h.ac) != null ? h.ac : 20, a: (t && t.boxes && t.boxes[i]) || h.a || [30, 90, 50, 125], dmg: h.dm || 0, h: h.h || null, l: h.l,
      wind: (t && t.winds && t.winds[i % t.winds.length]) || 'jabW', pose: (t && t.poses && t.poses[i % t.poses.length]) || 'jab', floor: !!(t && t.floor), z: (h.z || r.z || '').charAt(0) || null }; });
}
function specSeqDef(r, t, extra) {
  const hits = specHits(r, t), last = r.hits[r.hits.length - 1], e = specEff(last.ht), [, far] = specSu(r.hits[0].su);
  return { label: r.nm || r.hits[0].l, go: t.go || 'none', air: t.air, travel: t.travel != null ? t.travel : (r.hits[0].tr || 0), goPose: t.goPose, rec: NUM(last.rc) != null ? last.rc : 22,
    blk: NUM(last.g), hit: e.hit, eff: e.launch ? 'launch' : e.bounce ? 'bounce' : e.kd ? 'kd' : null, splat: e.splat, cx: last.cx || null, p: 'tech', hits,
    suFar: far ? [hits[0].su, far] : null, backFrac: t.backFrac, backSpd: t.backSpd, dsp: t.dsp, inv: t.inv, armor: t.armor, plainMid: t.plainMid, tele: t.tele, pagePoses: !!t.pagePoses, glide: t.glide, glideFrom: t.glideFrom, glideN: t.glideN, stayHigh: t.stayHigh, dropX: t.dropX, dropHome: t.dropHome, dropV: t.dropV, climb: t.climb, climbFrom: t.climbFrom, climbN: t.climbN, cross: t.cross, settle: t.settle, ...extra };
}
// the page's super animations: where each hit is struck from, measured from the first hit (px forward). Kuro's and Mei's (SEQ), Tetsu's own (SEQT)
const SUPER_DX = (() => { const K = { 'Punch + Kick': [0, 8, 4], '← ← + Punch + Kick': [0, 30, 50, 58, 62], '(in air) ← ← + Punch + Kick': [0, 26, 40, 50],
  '→ → + Punch + Kick': [16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60], '(in air) → → + Punch + Kick': [16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60] };
  return { ninja: K, staff: K, brawler: { ...K, '← ← + Punch + Kick': [0, 30, 44, 52, 60], '→ → + Punch + Kick': [20, 23, 26, 29, 32, 35, 38, 41, 44, 47, 50, 64], '(in air) → → + Punch + Kick': [20, 23, 26, 29, 32, 35, 38, 41, 44, 47, 50, 53] } }; })();
function specBuild(key) {
  const cfg = SPEC_CFG[key], rows = SPEC_DATA[key], by = Object.fromEntries(rows.map(r => [r.c, r]));
  const S = SPEC[key] = { key, cfg, KN: {}, KA: {}, HT: {}, sup: {}, airTech: {}, ids: new Set(), trie: {} };
  const PP = (typeof PAGE_POSES !== 'undefined' && PAGE_POSES[key]) || {}; // (the page's poses, hit by hit: they replace the configured ones)
  const ppT = (c, t, from) => PP[c] && !t.noPage ? { ...t, winds: PP[c].slice(from || 0).map(x => x[0]), poses: PP[c].slice(from || 0).map(x => x[1]), pagePoses: true } : t;
  for (const r of rows) for (const h of r.hits) if (h.l && h.h) S.HT[h.l] = h.h;
  for (const r of rows) if (r.nm && r.hits[0].h) S.HT[r.nm] = S.HT[r.nm] || r.hits[0].h;
  // normals
  for (const [c, k] of Object.entries(NKEY)) { const r = by[c]; if (!r) continue; const h = r.hits[0], e = specEff(h.ht), pp = PP[c], nc = { ...((cfg.normals || {})[k] || {}), ...(pp ? { wind: pp[0][0], pose: pp[0][1] } : {}) };
    S.KN[k] = { label: h.l, su: h.su, act: h.ac, rec: h.rc, blk: NUM(h.g), hit: e.hit, launch: e.launch, kd: e.kd, a: h.a, st: h.st || 0, dmg: h.dm, p: /^d?[UJ]$/.test(k) ? 'light' : 'heavy',
      cx: h.cx || null, pose: nc.pose, wind: nc.wind, inv: nc.inv, armor: nc.armor }; }
  // jump attacks: a box on a grounded opponent (the page's floor box, from the feet at contact height) and on an airborne one (aa)
  for (const [c, k] of Object.entries(AKEY)) { const r = by[c]; if (!r) continue; const h = r.hits[0], e = specEff(h.ht), ac = (cfg.air || {})[k] || {}, ft = h.air || 0, aG = [h.a[0], h.a[1], h.a[2] - ft, h.a[3] - ft];
    S.KA[k] = { label: h.l, su: h.su, act: h.ac, landT: NUM(h.rc) != null ? h.rc : 4, ar: h.ar, blk: NUM(h.g), hit: e.hit, aG, aA: h.aa || aG, dmg: h.dm, p: k[1] === '0' ? 'airL' : 'airH', cx: 'air', pose: ac.pose, poseA: ac.poseA, wind: ac.wind }; }
  { const r = by['(in air) ↓ + K']; if (r) { const h = r.hits[0]; S.KA.aMeteor = { label: h.l, su: h.su, landT: NUM(h.rc) != null ? h.rc : 8, blk: NUM(h.g), kd: true, dmg: h.dm, p: 'airH' }; } }
  // strings: the follow-up hits (the first is the normal), chained in a tree by button
  for (const [c, ids] of Object.entries(cfg.strings || {})) { const r = by[c]; if (!r) continue; const toks = c.split(', ');
    let node = S.trie[toks[0]] = S.trie[toks[0]] || { kids: {} };
    for (let i = 1; i < toks.length; i++) { const id = ids[i - 1], h = r.hits[i], e = specEff(h.ht), last = i === toks.length - 1;
      node = node.kids[TOK_BTN[toks[i]]] = node.kids[TOK_BTN[toks[i]]] || { id, kids: {}, tok: toks[i] };
      if (!S.KN['$' + id] || last) S.KN['$' + id] = { label: h.l, su: h.su, act: h.ac, rec: NUM(h.rc) != null ? h.rc : (/[UJ]/.test(toks[i]) ? 9 : 20), blk: NUM(h.g), hit: e.hit, launch: e.launch, kd: e.kd, bounce: e.bounce,
        a: h.a, st: h.st || 0, dmg: h.dm, p: /[UJ]/.test(toks[i]) ? 'light' : 'heavy', cx: h.cx || null, tok: toks[i], pose: PP[c] && PP[c][i] ? PP[c][i][1] : ((cfg.stringPose || {})[id] || [])[1], wind: PP[c] && PP[c][i] ? PP[c][i][0] : ((cfg.stringPose || {})[id] || [])[0] }; } }
  // techniques
  const ch = CHARS[key], sp = { fP: null, fPH: null, fK: null, fKH: null, bP: null, bPH: null, bK: null, bKH: null }, spBF = {};
  for (const [c, t0] of Object.entries(cfg.tech || {})) { const r = by[c]; if (!r) continue; const t = t0.mode === 'seq' || t0.mode === 'old' ? ppT(c, t0) : t0.mode === 'parry' && PP[c] ? { ...ppT(c, t0, 1), parryPose: PP[c][0][1] } : t0; S.ids.add(t.id);
    if (t.slot) { if (t.slot.startsWith('bf:')) spBF[t.slot.slice(3)] = t.id; else sp[t.slot] = t.id; }
    { const am = c.match(/^\(in air\) (→ →|← ←|← →) \+ ([UIJK])$/); if (am) S.airTech[(am[1] === '→ →' ? 'ff' : am[1] === '← ←' ? 'bb' : 'bf') + { U: 'lp', I: 'hp', J: 'lk', K: 'hk' }[am[2]]] = t.id; } // (any air technique by its command: → → / ← ← / ← → + a button)
    const hits = specHits(r, t), last = r.hits[r.hits.length - 1], e = specEff(last.ht), span = hits[hits.length - 1].su - hits[0].su + hits[hits.length - 1].act, [su0, far] = specSu(r.hits[0].su);
    if (t.mode === 'seq') KSEQ[t.id] = specSeqDef(r, t, { owner: key });
    else if (t.mode === 'old') { KSEQ[t.id] = specSeqDef(r, t, { owner: key }); KOLD.add(t.id);
      KT[t.id] = { su: su0 + (t.suAdj || 0), suFar: far, act: span, rec: NUM(last.rc) != null ? last.rc : 20, blk: NUM(last.g), hit: e.hit, launch: e.launch || e.bounce, bounce: e.bounce, kd: e.kd, dmg: r.hits[0].dm, p: 'tech', follow: null, armor: t.armor }; }
    else if (t.mode === 'shot') { KT[t.id] = { su: su0 - 1, act: span, rec: NUM(last.rc) != null ? last.rc : 0, blk: NUM(last.g), hit: e.hit, dmg: r.hits[0].dm, p: 'tech', cx: last.cx || null, shot: t, nHits: hits.length, label: r.nm };
      for (const l of [r.nm, ...r.hits.map(h => h.l)]) if (l) SPEC_SHOT[l] = { hit: e.hit, blk: NUM(last.g), kd: false }; }
    else if (t.mode === 'parry') { const st = r.hits[0]; KT[t.id] = { su: st.su - 1, act: st.ac, rec: st.rc };
      const cr = { ...r, hits: r.hits.slice(1) }; KSEQ[t.counter] = specSeqDef(cr, { ...t, go: 'none' }, { owner: key, unblockable: true, eff: 'kd', label: r.nm }); S.ids.add(t.counter);
      SPEC_PARRY[t.id] = { counter: t.counter, base: t.base || 'pushParry', label: r.nm, pose: t.parryPose }; }
  }
  // supers: Lv1 (P + K), Lv2 (← ← + P + K, ground and air), Lv3 (→ → + P + K, ground and air)
  for (const [c, t0] of Object.entries(cfg.supers || {})) { const r = by[c]; if (!r) continue; const t = ppT(c, t0); S.ids.add(t.id);
    if (t.tackle) { const def = KSEQ[t.id] = specSeqDef(r, t, { owner: key, tackle: true }), h0 = def.hits[0]; def.armor = [1, h0.su - 1 + h0.act]; S.tackle = t.id; continue; } // (P + K: the tackle, not a super)
    const lvl = c.includes('← ←') ? 2 : c.includes('→ →') ? 3 : 1, air = c.startsWith('(in air)'), last = r.hits[r.hits.length - 1], e = specEff(last.ht);
    const def = KSEQ[t.id] = specSeqDef(r, t, { owner: key, sup: lvl, name: (r.nm || '').replace(/^Lv\d Super:\s*/, '').toUpperCase(), jugSu: t.jugSu, awaken: e.power, gap: r.hits.findIndex(h => h.gapBs != null) });
    if (t.knee != null) Object.assign(def.hits[t.knee], { hop: 32, lunge: 10, floor: true });
    if (t.hitMoves) t.hitMoves.forEach((m, i) => { if (m && def.hits[i]) Object.assign(def.hits[i], m); }); // (each hit's own footwork: a step in, a step back, a hop)
    { const dx = (SUPER_DX[key] || SUPER_DX.ninja)[c]; if (dx && !t.hitMoves) def.hits.forEach((h, i) => { if (i && dx[i] > dx[i - 1]) h.adv = dx[i] - dx[i - 1]; }); } // (each hit steps further in, as on the page: he drives them along)
    if (lvl === 3 && !air) def.clones = t.clones || null; if (air && lvl === 3) def.clones = t.clones || null;
    S.sup[lvl + (air ? 'a' : '')] = t.id; }
  const oldSp = ch.sp || {}, oldFrames = ch.frames || {}, kept = []; // (a slot the page leaves empty keeps the fighter's original technique: Tetsu's → → + J and ← ← + J, Mei's → → + J, ← ← + I and ← ← + J)
  for (const slot of Object.keys(sp)) if (!sp[slot] && oldSp[slot]) { sp[slot] = oldSp[slot]; kept.push(oldSp[slot]); }
  Object.assign(ch, { frameMod: null, techSpeed: {}, techDelay: {}, dmgMul: 1, pDmg: 1, kDmg: 1, jugDmg: 1, noJugSp: true, meterMax: 300, sup: S.sup[1] || S.tackle, sp, spBF, recPlus: 0, reachMul: 1, ...(cfg.clear || {}) });
  if (cfg.idle) ch.idle = cfg.idle; if (cfg.crouch) ch.crouchPose = cfg.crouch;
  ch.frames = {};
  for (const [k, e] of Object.entries(S.KN)) ch.frames[k] = { su: e.su, act: e.act, rec: e.rec ? e.rec + 1 : e.rec, blk: e.blk }; // (rec + 1: the training counter counts 硬直 from the frame after the last active one)
  for (const id of kept) if (oldFrames[id]) ch.frames[id] = oldFrames[id]; // (its original numbers too)
  if (kept.includes('qiSweep')) S.HT['Qi Scoop'] = 'low';
  for (const id of S.ids) if (KT[id]) ch.frames[id] = { su: KT[id].su, suFar: KT[id].suFar, act: KT[id].act, rec: KT[id].rec ? KT[id].rec + 1 : KT[id].rec, blk: KT[id].blk };
  // the strings' game moves
  const st = STRINGS[ch.lookKey || key] = STRINGS[ch.lookKey || key] || {};
  const walk = (node) => { for (const n of Object.values(node.kids)) { const e = S.KN['$' + n.id];
      if (!(key === 'ninja' && (n.id === 'kPass' || n.id === 'kFlip'))) st[n.id] = { kind: /[UI]/.test(n.tok) ? 'p' : 'k', str: /[UJ]/.test(n.tok) ? 0 : 1, label: e.label, wind: e.wind || 'jabW', pose: e.pose || 'straight',
        startup: e.su, active: e.act, recovery: e.rec, dmg: e.dmg, hitbox: kuroBox(e.a, e.st), raw: true };
      if (st[n.id]) st[n.id].chain = Object.keys(n.kids).length ? Object.fromEntries(Object.entries(n.kids).map(([b, k]) => [b, k.id])) : null; walk(n); } };
  for (const n of Object.values(S.trie)) walk(n);
  st.$start = { p: null, k: null };
  return S;
}
function specChainOf(S, tok) { const n = S.trie[tok]; return n && Object.keys(n.kids).length ? Object.fromEntries(Object.entries(n.kids).map(([b, k]) => [b, k.id])) : null; }

// ---------- moves ----------
// the step-in: over the second half of the startup he steps forward st px (stopped by their body: 44 px apart), so the box sits where the table says
function kuroStep(st) {
  return (f, o, mf) => { const mv = f.move, n = Math.max(1, Math.ceil(mv.startup / 2)), from = mv.startup - n;
    if (st && mf > from && mf <= mv.startup && f.y <= 0 && Math.abs(o.x - f.x) > 44) f.x = clamp(f.x + f.facing * Math.min(st / n, Math.abs(o.x - f.x) - 44), WALL_L, WALL_R);
    f.vx = 0; if (mf === mv.startup + 1 && (mv.trail || mv.burst)) heavyFX(f, mv); };
}
function kuroBox(a, st) { return [a[0] - (st || 0), a[1] - (st || 0), a[2], a[3]]; }
// Mei's footwork (on request: she never strikes from where she stands): in — a step in; back — a step back, then in; slide — a long low slide; hop — a little hop in
const MEI_FOOT = { U: 'in', J: 'back', I: 'slide', K: 'hop', dU: 'slide', dJ: 'back', dI: 'hop', dK: 'slide' }, MEI_BACK = 18, MEI_HOP = 26;
function meiStep(style, st) {
  const fwd = kuroStep((st || 0) + (style === 'back' ? MEI_BACK : 0));
  return (f, o, mf) => { const mv = f.move, S = mv.startup, half = Math.max(1, Math.floor(S / 2)), gap = Math.abs(o.x - f.x);
    if (style === 'hop') { f.vx = 0; if (mf <= S) { f.y = MEI_HOP * Math.sin(Math.PI * Math.min(1, mf / S)); if (mf > half && gap > 44) f.x = clamp(f.x + f.facing * Math.min((st || 0) / Math.max(1, S - half), gap - 44), WALL_L, WALL_R); if (mf === 1) puff(f.x, 10); } else f.y = 0; return; }
    if (style === 'back' && mf <= half) { f.x = clamp(f.x - f.facing * MEI_BACK / half, WALL_L, WALL_R); f.vx = 0; return; }
    fwd(f, o, mf);
    if (style === 'slide' && mf > half && mf <= S) parts.push({ type: 'smoke', x: f.x - f.facing * rnd(6, 26), y: GROUND - rnd(2, 12), vx: -f.facing * rnd(0.5, 1.8), vy: -rnd(0.1, 0.5), r: rnd(4, 8), vr: 0.3, life: 14, max: 14, col: '200,180,150' }); };
}
const KURO_TRACK = ['kunaiBox', 'limbJoint', 'sweepBox', 'iai', 'lunge', 'hitFrom', 'cpLaunch', 'trip', 'tArmor'];
function kuroSet(mv, e) { // the table's numbers on a move
  const P = KUP[e.p] || {};
  if (e.label) mv.label = e.label;
  if (e.dmg != null) mv.dmg = e.dmg;
  if (e.last != null) mv.lastDmg = e.last;
  if (P.push != null) { mv.push = P.push; mv.bpush = P.bpush; mv.guardPush = P.bpush; }
  if (e.blk != null) { mv.advBlock = e.blk; mv.blockAdv = e.blk; }
  mv.specHit = e.hit != null ? e.hit : null; if (e.hit != null) { mv.advHit = e.hit; mv.hitAdv = e.hit; }
  if ('kd' in e || 'launch' in e || 'bounce' in e) Object.assign(mv, { kd: !!e.kd, launch: !!(e.launch || e.bounce), bounce: !!e.bounce }); // (the page's result, exactly: an old launch or knockdown flag goes)
  if (e.n) { mv.multi = e.n; mv.interval = e.int; }
  if (e.pose) { mv.pose = e.pose; mv.poseFn = kuroPoseFn; } // (his own pose for it: the striking limb inside the hit area)
  if (e.wind) mv.wind = e.wind;
  if (e.cx !== undefined) mv.kCx = e.cx;
  if (e.inv) mv.kInv = e.inv; if (e.armor) mv.kArm = e.armor;
  mv.kSpec = true;
}
function kuroPoseFn(f, mf) { // from the coil / gather into the strike pose by the end of the startup, held through the active frames
  const mv = f.move, S = mv.startup, end = S + mv.active; if (mf > end) return null;
  const P = POSES[mv.pose] || POSES.jab, W = POSES[mv.wind] || P, prev = f.prevPose || P; if (mf >= S) return P;
  const e = clamp(mf / Math.max(1, S), 0, 1);
  return e < 0.62 ? lerpPose(prev, W, ease(e / 0.62)) : lerpPose(W, P, ease((e - 0.62) / 0.38)); // (gather for the first 62% of the startup, then the strike)
}
function kuroNormal(mv, S) {
  if (!mv || !mv.normal) return mv;
  if (mv.air) { const e = S.KA[mv.kind + mv.str]; if (!e) return mv; kuroSet(mv, e); mv.hitbox = e.aG.slice(); KURO_TRACK.forEach(k => delete mv[k]); mv.kAir = e; mv.wind = e.wind || 'jump'; return mv; }
  const key = (mv.stance === 'c' ? 'd' : '') + NORMAL_KEY[mv.kind + mv.str], e = S.KN[key]; if (!e) return mv;
  kuroSet(mv, e); KURO_TRACK.forEach(k => delete mv[k]);
  if (e.su && mv.startup > e.su - 2) mv.startup = Math.max(1, e.su - 2); // (a longer original wind-up is shortened, not played faster: a sped-up wind-up can land a frame late)
  mv.hitbox = kuroBox(e.a, e.st); mv.stepIn = 0; mv.selfMove = true; mv.onFrame = kuroStep(e.st);
  if (S.key === 'staff' && MEI_FOOT[key]) { mv.onFrame = meiStep(MEI_FOOT[key], e.st); if (MEI_FOOT[key] === 'hop') mv.manualY = true; }
  mv.chain = mv.stance === 's' ? specChainOf(S, { p0: 'U', p1: 'I', k0: 'J', k1: 'K' }[mv.kind + mv.str]) : null;
  return mv;
}
{ const base = normalMove; normalMove = function (ch) { const mv = base.apply(this, arguments), S = ch && SPEC[ch.key]; return S && ch === CHARS[ch.key] ? kuroNormal(mv, S) : mv; }; }
{ const base = chainMove; chainMove = function (id, f) {
  const mv = base.apply(this, arguments); if (!mv || !isSpec(f)) return mv; const S = specOf(f);
  if (id === 'aMeteor' && S.KA.aMeteor) { kuroSet(mv, S.KA.aMeteor); mv.kAir = S.KA.aMeteor; const M = (SPEC_CFG[f.key] || {}).meteor; if (M) { mv.wind = M[0]; mv.pose = M[1]; delete mv.poseFn; }
    if (f.key === 'ninja') { const KK = STRINGS.ninja.kFlip || {}; mv.wind = 'tuck'; mv.pose = 'kFlipHeel'; mv.trail = null; mv.drawFX = KK.drawFX; // (the same as K, K's somersault heel: the tuck into the heel over the startup, the crescent the heel traces)
      mv.poseFn = (f, mf) => mf <= mv.startup ? lerpPose(POSES.tuck || POSES.jump, POSES.kFlipHeel, ease(clamp(mf / Math.max(1, mv.startup), 0, 1))) : POSES.kFlipHeel; }
    return mv; } // (the page's dive kick: knee tucked, then both legs driving down)
  const e = S.KN['$' + id]; if (!e) return mv;
  kuroSet(mv, e); KURO_TRACK.forEach(k => delete mv[k]); mv.hitbox = kuroBox(e.a, e.st); mv.stepIn = 0;
  if (id !== 'kFlip' && id !== 'kPass') { mv.selfMove = true; mv.onFrame = kuroStep(e.st); }
  if (id === 'kPass') mv.hitbox = [35, 75, 90, 125]; // (the page's 93–133 px from where he started: 35–75 px from where he comes out, 168 px on, facing back)
  if (id === 'kFlip') { Object.assign(mv, { bounce: true, launch: true, kd: false, manualY: true, noPush: false, selfMove: true });
    mv.onFrame = (f, o, mf) => { const S0 = mv.startup; if (mf === 1) { f.kFx0 = f.x; f.kFgo = Math.max(0, Math.min(e.st, Math.abs(o.x - f.x) - 44)); sfx('swing'); } // (a forward somersault: 40 px on, about 75 px up, the heel coming down as he lands)
      if (o.state === 'blockstun' && mf <= S0) f.kFgo = Math.max(f.kFgo, clamp(Math.abs(o.x - f.kFx0) - 58, 0, 130)); /* (1.7.14: a guarded opponent slid away from the first kick: the somersault follows him, at most 130 px, so the string reaches on guard) */ const k = clamp(mf / Math.max(1, S0), 0, 1); f.vx = 0; f.x = clamp(f.kFx0 + f.facing * f.kFgo * ease(k), WALL_L, WALL_R); f.y = mf <= S0 ? 75 * Math.sin(Math.PI * k) : 0; if (mf === S0 + 1) { dustAt(f.x + f.facing * 30, true); sfx('hitH'); } };
    mv.poseFn = (f, mf) => { const S0 = mv.startup; if (mf > S0 + mv.active) return null; return mf <= S0 ? lerpPose(POSES.tuck || POSES.jump, POSES.kFlipHeel, ease(clamp(mf / S0, 0, 1))) : POSES.kFlipHeel; }; }
  return mv;
}; }
// Kuro's I, I: a shadow through them, the cut lands from behind
STRINGS.ninja.kPass = { kind: 'p', str: 1, label: 'Horse Pass (cut lands from behind)', wind: 'slashW', pose: 'kPassCut', blade: true, startup: 16, active: 4, recovery: 25, dmg: 70, hitbox: [35, 75, 90, 125], selfMove: true, noPush: true, raw: true,
  trail: { cx: 15, cy: 105, r: 80, a0: 80, a1: -35, col: '225,235,255' },
  onFrame(f, o, mf) { const mv = f.move;
    if (mf === 1) { f.kPass = { x0: f.x, tx: clamp(f.x + f.facing * 168, WALL_L, WALL_R), dir: f.facing }; sfx('vanish'); }
    const n = Math.max(2, mv.startup - 3);
    if (mf <= n) { f.x = lerp(f.kPass.x0, f.kPass.tx, mf / n); f.vx = 0; f.shadow = true; f.invul = Math.max(f.invul || 0, 2);
      if (mf % 2 === 0) for (let k = 0; k < 2; k++) parts.push({ type: 'aura', x: f.x - f.kPass.dir * (10 + k * 14), y: GROUND - f.y - rnd(30, 120), vx: -f.kPass.dir, vy: 0, life: 12, max: 12, r: rnd(3, 6), col: '150,110,230' }); }
    if (mf === n + 1) { f.shadow = false; f.facing = Math.sign(o.x - f.x) || -f.kPass.dir; }
    if (mf === mv.startup + 1) sfx('slash'); },
  drawFX(f) { if (!f.kPass || f.mf > Math.max(2, f.move.startup - 3)) return; for (let k = 3; k >= 1; k--) drawBody('ninja', f.pose, f.x - f.kPass.dir * k * 18, GROUND - f.y, f.facing, f.hipUp, { tint: '#6a4ac0', alpha: 0.4 - k * 0.1 }); } };
STRINGS.ninja.kFlip = { ...(STRINGS.ninja.nE || {}), label: 'Sheep Somersault Heel (somersault)', chain: null, raw: true };
// the techniques' follow-ups (spec-kuro-tech.js: KURO_FOLLOW says which technique and button)
Object.assign(STRINGS.ninja, {
  kfBoar: { kind: 'k', str: 0, label: 'Boar Stomp Kick', wind: 'kuCoilK', pose: 'kJ', startup: 6, active: 4, recovery: 12, dmg: 18, hitbox: [40, 82, 80, 112], raw: true, chain: null },
  kfSnake: { kind: 'p', str: 0, label: 'Snake Strike', wind: 'kuCoilLow', pose: 'kSnakeLow', startup: 7, active: 3, recovery: 14, dmg: 36, hitbox: [42, 88, 0, 40], low: true, height: 'low', crouch: true, raw: true, chain: null },
  kfDog: { kind: 'p', str: 1, label: 'Dog Bite Cut', wind: 'slashW', pose: 'kI', blade: true, startup: 7, active: 4, recovery: 20, dmg: 46, kd: true, kdVx: 6, hitbox: [45, 95, 80, 125], raw: true, chain: null,
    trail: { cx: 15, cy: 105, r: 80, a0: 80, a1: -35, col: '190,150,110' } },
  kfRat: { kind: 'k', str: 0, label: 'Rat Dash Kick', wind: 'kuCoilLow', pose: 'kdJ', startup: 6, active: 4, recovery: 14, dmg: 22, hitbox: [35, 88, 0, 70], raw: true, chain: null },
  kfBull: { kind: 'k', str: 1, label: 'Ox Push', wind: 'palmW', pose: 'kPalm', startup: 6, active: 5, recovery: 22, dmg: 38, kd: true, kdVx: 10, kdVy: 5, hitbox: [35, 92, 40, 130], raw: true, chain: null },
  kfCross: { ...STRINGS.ninja.kPass, label: 'Dog Cross Cut', dmg: 38, kd: true, chain: null, trail: { ...STRINGS.ninja.kPass.trail, col: '190,150,110' } },
});
{ const H = { 'Snake Strike': 'low', 'Dog Bite Cut': 'high', 'Rat Dash Kick': 'mid', 'Ox Push': 'mid', 'Dog Cross Cut': 'high' }; // (their heights; built after specBuild below)
  const add = () => { if (SPEC.ninja) Object.assign(SPEC.ninja.HT, H); }; KURO_FOLLOW.addHeights = add; }

// ---------- hit sequences (techniques and supers) ----------
function kuroSeq(id, f) {
  const d = KSEQ[id], o = other(f), awake = false && f && f.kAwake > 0 && !d.sup; // (the old shared power-up speed: off — see SPEC_POWER)
  let hits = d.hits.map(h => ({ ...h }));
  if (d.suFar) { const dist = Math.abs(o.x - f.x); hits[0].su = clamp(Math.round((18 + Math.round(dist / 40 / 1.25)) * 1.25), d.suFar[0], d.suFar[1]); for (let i = 1; i < hits.length; i++) hits[i].su = hits[0].su + (d.hits[i].su - d.hits[0].su); } // (the further away, the longer)
  if ((d.sup || d.tackle || id === 'tDrivePalm') && d.go === 'dash') { const want = f && f.key === 'staff' ? 96 : 44, reach = Math.min(Math.max(0, Math.abs(o.x - f.x) - want), d.travel || 200), delta = Math.ceil(reach / (d.dsp || SUP_DASH)) + 2 - hits[0].su; if (delta > 0) hits.forEach(h => { h.su += delta; }); } // (a super that dashes runs at the speed of the other dashing techniques; the further away they are, the longer it takes to get there — its first blow comes out on arrival)
  if (D1_ON && (id === 'mrLv2Air' || id === 'mrLv3Air')) { const delta = Math.ceil(Math.min(Math.max(0, Math.abs(o.x - f.x) - 95), 340) / 14) + 1 - hits[0].su; if (delta > 0) hits.forEach(h => { h.su += delta; }); } // (Mirai's lunge: its frames follow the way, not its speed)
  if (d.sup && d.jugSu != null && o && (o.juggle || o.state === 'knock' || o.state === 'hitstun' || o.state === 'stunned')) { const cut = Math.max(0, Math.min(d.hits[0].su - d.jugSu, hits[0].su - d.jugSu)); if (cut) hits.forEach(h => { h.su -= cut; }); } // (a super thrown into a combo — the opponent in hit-stun or in the air — starts at its older, quicker frame (Kuro: Lv2 13F, Lv3 8F), so it still connects; against a standing opponent it keeps the longer start-up)
  if (awake) { const cut = hits[0].su - Math.max(1, Math.round(hits[0].su * 0.75)); hits.forEach(h => { h.su -= cut; h.act += 2; }); } // (the power-up: 25% quicker, 2 frames longer)
  if (d.go === 'air' && !d.sup && f && (f.key === 'kagu' || f.key === 'mirai' || f.key === 'tamer')) { const q = hits[0].su <= 8 ? 1 : hits[0].su <= 12 ? 2 : 3; hits.forEach(h => { h.su = Math.max(3, h.su - q); }); } // 1.7.11: air techniques start 1 to 3 frames sooner (the older fighters' come from the frame data table)
  const seqCut = !d.sup && !d.grab && !d.unblockable ? Math.min(3, Math.max(0, d.rec - 4)) : 0; const seqAdd = seqCut && (d.go === 'none' || d.go === 'air' || !d.go) ? 8 : 0; if (seqCut) hits[hits.length - 1].act += seqCut + seqAdd; /* (1.7.11: the ones that do not dash hold their pose 8 frames more, with the recovery untouched) */  // 1.7.10+: every technique stays out (and holds its hitting pose) a little longer; it ends on the same frame as before, so the recovery gives those frames up
  const n = hits.length, S0 = hits[0].su, last = hits[n - 1], P = KUP[d.p] || {};
  const mv = { id, label: d.label, kSeq: d, kHits: hits, kSpec: true, startup: S0 - 2, active: (last.su - 2 + last.act) - (S0 - 2), recovery: d.rec + 1, kActExt: seqCut, activeAdd: seqAdd,
    multi: n, interval: 1, hitbox: null, dmg: hits[0].dmg, lastDmg: last.dmg, height: hits[0].h, push: n > 1 ? 0.15 : P.push, lastPush: P.push, bpush: P.bpush, guardPush: P.bpush, hitstop: 8, gdrain: 6, type: 'mid',
    blockAdv: awake && d.awkBlk != null ? d.awkBlk : d.blk, advBlock: awake && d.awkBlk != null ? d.awkBlk : d.blk, specHit: d.hit != null ? d.hit : null, noGuardLag: true,
    kd: d.eff === 'kd', launch: d.eff === 'launch' || d.eff === 'bounce', bounce: d.eff === 'bounce', launchVy: 11, kdVx: 4, kdVy: 6, jugVy: 3,
    antiDone: true, fmDone: true, framesDone: true, selfMove: true, noPush: d.go === 'leap' || d.go === 'bat', manualY: d.go === 'leap' || d.go === 'bat' || d.go === 'air' || hits.some(h => h.hop),
    advByStun: true, guardStalled: true, midHit: hits[0].h !== 'low', unblockable: !!d.unblockable || !!d.grab, kGrab: !!d.grab, kCx: d.cx, kAwkCancel: !!(awake && d.awkCancel), wind: hits[0].wind, pose: hits[0].pose,
    kInv: d.inv, kArm: d.armor, kGap: d.gap != null && d.gap >= 0 ? d.gap : null,
    onStart(f, o) { f.kDir = f.facing; f.kX0 = f.x; f.kY0 = f.y; if (d.go === 'vanish' || d.go === 'bat') { puff(f.x, 70); sfx('vanish'); }
      if (d.unblockable && !d.grab && Math.abs(o.x - f.x) < 140 && o.state !== 'ko') { o.move = null; setState(o, 'hitstun'); o.stun = 40; } }, // (a parry's counter: the one parried can't act until it's over, if in its reach)
    onFrame(f, o, mf) { kuroSeqFrame(f, o, mf, mv); },
    poseFn(f, mf) { return kuroSeqPose(f, mf, mv); },
    drawFX(f, o) { if (d.clones) kuroCloneFX(f, o, mv); },
  };
  if (d.sup) Object.assign(mv, { super: true, name: d.name, noInvul: true, kSuperCost: d.sup, kNoHeight: true, kSupMin: [0, 0.3, 0.4, 0.5][d.sup], kInvAll: S0 + mv.active });
  if (d.go === 'air') mv.kAirTech = true;
  if (d.tackle) { mv.kTackle = true; if (d.armor) mv.kArm = [d.armor[0], hits[0].su - 1 + hits[0].act]; } // (the armor lasts to the blow, however far the charge has to run)
  if (d.air === 'flip') { mv.kRot = (f, mf) => mf < S0 - 1 ? f.facing * Math.PI * 2 * ease(clamp(mf / (S0 - 1), 0, 1)) : 0; if (STRINGS.ninja.kFlip) mv.drawFX = STRINGS.ninja.kFlip.drawFX; } // (the somersault, then the heel's crescent)
  if (d.air === 'whirl') mv.kRot = (f, mf) => mf < S0 - 1 ? -f.facing * 0.35 * Math.sin(Math.PI * clamp(mf / (S0 - 1), 0, 1)) : 0; // (Tetsu's whirling roundhouse: he turns away to wind it, then the leg lashes out level)
  return mv;
}
function kuroSeqFrame(f, o, mf, mv) {
  const d = mv.kSeq, H = mv.kHits, S0 = H[0].su, dir = f.kDir || f.facing; f.facing = dir; f.vx = 0;
  const gap = Math.abs(o.x - f.x), want = typeof LB_HIT !== 'undefined' && LB_HIT.has(f.key) && typeof lbReachOf === 'function' ? Math.max(30, 24 + lbReachOf(f, mv, H[0].pose, (H[0].a && H[0].a[1] != null ? H[0].a[1] : 0) * (f.ch.scale || 1)) - 4) /* (the dash ends where the limb's own reach is a few pixels into his body) */ : d.sup || d.tackle || mv.kTackle ? (f.key === 'staff' ? 96 : 44) : Math.max(f.key === 'staff' ? 96 : 44, 24 + (H[0].a && H[0].a[1] != null ? H[0].a[1] : 0) * (f.ch.scale || 1) - 22), /* (a weapon's dash ends where the weapon's reach is a few pixels into his body: Mei, with the longest reach, stops well short of him) */ left = Math.max(1, S0 - 1 - mf), moved = Math.abs(f.x - f.kX0);
  // the dash's reach is fixed when it starts (no homing): the way to the opponent — the least that touches him, and a few pixels more — or its full travel from far away (at most 35% of the
  // stage), and he can step back out of it. (It starts when the approach does: after the hop back of a backstep, not before.)
  const touchGap = want; /* (already within reach: there is nowhere to dash to) */
  const initD = () => { if (mv.kDashD == null) { mv.kDashX0 = f.x; mv.kDashD = Math.max(0, Math.min(d.travel || 280, 336, (Math.sign(o.x - f.x) === dir && gap > touchGap ? Math.max(0, gap - want) + 2 : 0))); } };
  const remD = () => { initD(); return Math.max(0, mv.kDashD - Math.max(0, (f.x - mv.kDashX0) * dir)); };
  if (mv.kDashD == null && d.go !== 'backstep') initD(); // (decided on the first frame: whatever the bodies do afterwards, the dash does not grow)
  const toGo = mv.kDashD != null ? remD() : (Math.sign(o.x - f.x) === dir && gap > touchGap ? Math.max(0, gap - want) + 2 : 0);
  const step = (sp) => { const v = Math.min(sp, remD()); f.x = clamp(f.x + dir * v, WALL_L, WALL_R); };
  const holdLeap = !d.sup && !d.tackle && d.go === 'leap' && f.key !== 'tamer', /* (Uru's leap comes down within its start-up: Sora's stoop) */ leapSp = TECH_DASH((d.travel || 280) / Math.max(1, S0 - 10));
  const holdDash = !d.sup && !d.tackle && !mv.kTackle && (d.go === 'dash' || d.go === 'step') && f.key !== 'tamer'; /* (Uru: his friends' blows are timed to the start-up, so he closes in within it) */
  // a dash goes at one speed whatever the distance (its travel over its start-up): from far away it runs the whole way, from close it covers the short way in a few frames at that same speed and stands ready for the hit
  const tideK = f.key === 'kappa' && f.kAwake > 0 && game.flood && game.flood.tide && game.flood.owner === f ? 2 : 1, /* (High Tide: his dashes run twice as fast) */ dashSp = tideK * (d.sup ? (d.dsp || SUP_DASH) : TECH_DASH(d.dsp || Math.max(6, (d.travel || 280) / Math.max(1, S0 - 1)))), dashStep = () => { if (toGo > 0) step(dashSp); };
  if (mf < S0 - 1) { // the approach
    if (holdDash) { /* (1.7.10+: the start-up is the stance only; the dash itself runs in the active frames, see below) */ if ((D1_ON || f.key === 'ninja') && mv.kDashD > 0 && mf >= S0 - 1 - (f.key === 'ninja' ? 99 : Math.min(10, Math.ceil(mv.kDashD / dashSp) >> 1)) && mf >= S0 - 1 - Math.ceil(mv.kDashD / dashSp)) step(dashSp); /* (the others keep half of the way for after the start-up: a far dash still arrives when it used to, about frame 26) */ /* (1.8.6: every fighter, at one speed: js/dash-one.js) */ /* (1.7.33: Kuro's run is seen: 14 px/F, started early enough to arrive when the start-up ends) */ } else if (d.go === 'dash' || d.go === 'vanish' || d.go === 'step') dashStep();
    if (d.go === 'backstep') { const back = Math.floor((S0 - 1) * (d.backFrac || 0.4)); if (mf <= back) f.x = clamp(f.x - dir * (d.backSpd || 3), WALL_L, WALL_R); else dashStep(); } // (a hop back, then in)
    if (d.go === 'vanish') { f.hidden = mf >= 3 && mf < S0 - 3; if (mf === S0 - 3) puff(f.x, 40); }
    if (d.go === 'leap' && !holdLeap) { const up = S0 - 10; if (mf <= up) { f.y = 150 * Math.sin(Math.PI / 2 * mf / up); step(Math.min(toGo, TECH_DASH((d.travel || 280) / Math.max(1, up)))); } else if (mf > S0 - 6) f.y = Math.max(0, f.y - 30); }
    if (d.go === 'bat') { const up = S0 - 8; f.hidden = mf >= 3 && mf < S0 - 5; if (mf <= up) { f.y = 150 * Math.sin(Math.PI / 2 * mf / up); step(Math.min(toGo, TECH_DASH((d.travel || 280) / Math.max(1, up)))); } else if (mf === S0 - 5) puff(f.x, 140); else if (mf > S0 - 4) f.y = Math.max(0, f.y - 30); }
    if (d.go === 'air' && d.tele) { /* (1.7.14 Kuro's air teleport: he vanishes, then reappears 70 px in front of them (never more than 176 px from where he started) and the blow comes down) */ f.vx = 0; if (mf === 2) { f.hidden = true; f.invul = Math.max(f.invul || 0, S0 - 3); puff(f.x, f.y + 60); sfx('vanish'); } if (mf === S0 - 2) { const nd = Math.sign(o.x - f.x) || dir; f.x = clamp(clamp(o.x - nd * 60, f.kX0 - 176, f.kX0 + 176), WALL_L, WALL_R); f.kDir = nd; f.facing = nd; f.hidden = false; mv.kSwoopD = 0; puff(f.x, f.y + 60); } }
    if (d.go === 'air') { const comes = (d.air === 'swoop' || d.air === 'dive' || d.air === 'flip' || d.air === 'whirl') && o.y <= 12 && o.state !== 'knock' && !(d.stayHigh && f.y > d.stayHigh); /* (down on someone on the floor; after one in the air the blow stays up with them) */ // (a dive comes down steadily from its first frames to the end of the blow — never hangs and then drops through the floor in two frames)
      if (comes && mf >= 2) f.y = Math.max(0, f.y - f.y / Math.max(1, S0 + H[0].act - 1 - mf));
      if (d.air === 'flip' || d.air === 'whirl') step(2);
      if (!comes) { if (d.air === 'drop' || d.air === 'swoop') f.y = Math.max(0, f.y + 0.5); else if (d.air === 'flip' || d.air === 'whirl') { f.y += 1.2; } else if (d.air !== 'float' && d.air !== 'stay') f.y = Math.max(0, f.y - 1); } }
  } else { // the hits
    if (holdLeap && !f.hitConnected && mf === S0 - 1) { // the stance is over: the leap runs now (the clock waits), and it hits when it reaches them
      const N = mv.kLeapN != null ? mv.kLeapN : (mv.kLeapN = (typeof CD_ON !== 'undefined' && CD_ON && o.y <= 8 && !['knock', 'down', 'stunned'].includes(o.state) && remD() <= CD_LEAP_NONE) ? mv.abOpen ? 0 : Math.max(0, CD_SU_MIN - S0) /* (1.7.19 close-dash: already there, no leap; only a hop in place up to the 16F technique start-up) */ : mv.abOpen ? Math.ceil(remD() / leapSp) : (typeof CD_ON !== 'undefined' && CD_ON && o.y <= 8 && !['knock', 'down', 'stunned'].includes(o.state) && remD() < 12 * leapSp) ? Math.max(6, CD_SU_MIN - S0, Math.ceil(remD() / leapSp)) /* (a short way takes only its own frames) */ : Math.min(clamp(Math.ceil(remD() / leapSp), 12, 40), S0 < 25 && !D1_ON ? Math.max(8, 25 - (S0 - 1)) : 40)), t = mv.kLeapT = (mv.kLeapT || 0) + 1;
      if (t === 1) sfx('rise');
      if (t <= N) { step(Math.min(remD(), Math.max(leapSp, remD() / Math.max(1, N - t + 1)))); f.y = 150 * Math.sin(Math.PI * t / N); f.mf = mf - 1; } else f.y = 0;
    }
    if (holdDash && !f.hitConnected && mf === S0 - 1 && (mv.kHold || 0) < 50 && remD() > 0.5) { if (f.key === 'tamer' && mv.kPrevX != null && Math.abs(f.x - mv.kPrevX) < 0.01) mv.kStall = (mv.kStall || 0) + 1; else mv.kStall = 0; /* (1.7.11: carried no further than the other body lets him: the blow comes out, it does not wait out the whole hold) */ if (mv.kStall < 2) { mv.kHold = (mv.kHold || 0) + 1; mv.kPrevX = f.x; if (toGo > 0) step(D1_ON || f.key === 'ninja' ? dashSp : Math.min(48, Math.max(dashSp, remD() / Math.max(1, 25 - (S0 - 1) - (mv.kHold - 1))))); /* (1.7.11: from any distance the blow lands by frame 26 where its own start-up allows) */ f.mf = mf - 1; } } // the stance is over: the dash runs now, the move's clock waits (it hits the moment it reaches them)
    if (d.go === 'backstep' && f.key === 'kappa' && !f.hitConnected && !mv.kFeint && remD() > 0.5 && mf <= S0 - 2 + H[0].act) step(dashSp); // (1.7.16 Kappa Shell Spin Dash: the hop back left only ~5 frames of start-up to dive in, so it moved 25 px: the dive now runs on through the active frames, the blow travelling with him)
    if (d.go === 'leap' || d.go === 'bat') f.y = Math.max(0, f.y - 30);
    if (d.go === 'vanish' && H[1] && mf < H[1].su - 1) step(4); // (the slide keeps going)
    if (d.go === 'air' && d.air === 'drop' && f.y > 0) { f.y = Math.max(0, f.y - (d.dropV || 12)); f.x = clamp(f.x + (d.dropHome ? Math.sign(o.x - f.x) * Math.min(d.dropHome, Math.max(0, Math.abs(o.x - f.x) - 24)) : dir * (d.dropX != null ? d.dropX : 5)), WALL_L, WALL_R); } // (dropHome: the dive steers over them, then comes straight down)
    if (d.go === 'air' && d.air === 'wheel') { f.y = Math.max(0, f.y - 3); if (Math.abs(f.x - f.kX0) < (d.travel || 0)) f.x = clamp(f.x + dir * 4, WALL_L, WALL_R); }
    if (d.go === 'air' && d.air === 'swoop' && f.y > 0) { const left = Math.max(1, S0 - 2 + H[0].act - mf); f.y = Math.max(0, f.y - Math.max(10, f.y / left)); if (mv.kSwoopD == null) mv.kSwoopD = Math.max(0, Math.min(336, (Math.sign(o.x - f.x) === dir ? Math.abs(o.x - f.x) - 34 : 0) + 4)); const sw = Math.min(7, Math.max(0, mv.kSwoopD - Math.abs(f.x - f.kX0))); if (sw > 0) f.x = clamp(f.x + dir * sw, WALL_L, WALL_R); /* (the way is fixed when it starts: no homing) */ } // (down at them, stopping at their body)
    if (d.go === 'air' && (d.air === 'flip' || d.air === 'whirl') && f.y > 0 && !(d.stayHigh && f.y > d.stayHigh)) { const left = Math.max(1, S0 - 2 + H[0].act - mf); f.y = Math.max(0, f.y - Math.max(8, f.y / left)); /* (from any height — Mei jumps highest — it comes down on them before the blow ends) */ if (Math.abs(f.x - f.kX0) < (d.travel || 0) && (Math.sign(o.x - f.x) !== dir || Math.abs(o.x - f.x) > 34)) f.x = clamp(f.x + dir * 4, WALL_L, WALL_R); }
    if (d.go === 'air' && d.air === 'dive' && f.y > 0) { const left = Math.max(1, S0 - 2 + H[0].act - mf); f.y = Math.max(0, f.y - Math.max(8, f.y / left)); /* (the dive comes down onto them from any height: the foot is at their height by the time the blow ends) */ f.x = clamp(f.x + dir * 4, WALL_L, WALL_R); }
  }
  if (mf >= S0 - 1 && f.hitConnected && d.go !== 'leap' && d.go !== 'bat') { const g = Math.abs(o.x - f.x), keep = f.key === 'staff' ? 96 : 50; { const slack = f.key === 'staff' || f.key === 'paladin' ? 0 : 12, spd = f.key === 'staff' || f.key === 'paladin' ? 4 : 2; if (g > keep + slack && Math.sign(o.x - f.x) === dir) f.x = clamp(f.x + dir * Math.min(spd, g - keep - slack), WALL_L, WALL_R); } } // (he keeps up with them between hits — a little: the blow's own reach does the rest)
  if (d.sup && f.hitConnected && o.state === 'knock' && o.juggle && o.y > 0 && mf <= mv.startup + mv.active) { const hold = d.go === 'air' ? f.y + 10 : 70; if (o.y > hold) o.y += (hold - o.y) * 0.2; o.vy = 0; } // (a super holds someone it caught in the air at its height: every hit reaches them, none carries them off)
  for (const h of H) if (h.hop && mf >= h.su - 7 && mf < h.su - 1) f.y = Math.min(h.hop, f.y + h.hop / 5); // (a hop starts before its hit comes out)
  let k = -1; for (let i = 0; i < H.length; i++) if (mf >= H[i].su - 1 && mf <= H[i].su - 2 + H[i].act) k = i;
  if (k >= 0) { const h = H[k]; if (f.hitCount < k) f.hitCount = k;
    if (h.hop) f.y = Math.min(h.hop, f.y + 6);
    if (h.lunge && mf < h.su + 4 && Math.abs(o.x - f.x) > 44) f.x = clamp(f.x + dir * h.lunge / 5, WALL_L, WALL_R);
    if (f.hitCount > k) mv.hitbox = null;
    else { const sx = d.go === 'step' && f.key !== 'tamer' ? Math.abs(f.x - f.kX0) : 0; /* (Uru's step-back stomp: his box is already where Don's foot lands, from where he stands now) */ mv.hitbox = h.floor ? [h.a[0] - sx, h.a[1] - sx, h.a[2] - f.y, h.a[3] - f.y] : [h.a[0] - sx, h.a[1] - sx, h.a[2], h.a[3]]; if (d.sup && o.y - f.y > 20 && (o.state === 'knock' || o.juggle)) { const dy = o.y - f.y; mv.hitbox[2] += dy; mv.hitbox[3] += dy; } /* (a super on someone in the air: each hit is struck up at them) */ mv.height = h.h; mv.dmg = h.dmg; mv.lastDmg = H[H.length - 1].dmg; mv.overhead = h.h === 'mid' && (d.go === 'leap' || d.go === 'air'); }
    if (mf === h.su - 1) sfx(/slash|Reverse|sword|Cut|Thrust/.test(h.pose) ? 'slash' : 'swing');
  } else mv.hitbox = null;
  for (let i = 1; i < H.length; i++) { const h = H[i]; if (!h.adv) continue; const a0 = H[i - 1].su - 1, a1 = h.su - 1; if (mf >= a0 && mf < a1) f.x = clamp(f.x + dir * h.adv / Math.max(1, a1 - a0), WALL_L, WALL_R); } // (a super's step in before each hit)
  const hopping = H.some(h => h.hop && mf >= h.su - 7 && mf <= h.su - 2 + h.act);
  if (d.glide && mf >= (d.glideFrom || 0) && mf < (d.glideFrom || 0) + (d.glideN || mv.startup + mv.active + 1) && !(!d.cross && d.glide * (Math.sign(o.x - f.x) === dir ? 1 : -1) > 0 && Math.abs(o.x - f.x) < 36 && Math.abs(o.y - f.y) < 90)) f.x = clamp(f.x + dir * d.glide, WALL_L, WALL_R); // (a jet glide in the air: forward or back, stopping at their body)
  if (d.climb && mf >= (d.climbFrom || 0) && mf < (d.climbFrom || 0) + (d.climbN || 12)) f.y += d.climb; // (a climb on the jets: straight up)
  if (d.settle != null && o.y <= 40 && f.y > d.settle && mf >= (d.glideFrom || 0) && mf < (d.glideFrom || 0) + (d.glideN || 12)) f.y = Math.max(d.settle, f.y - Math.max(4, (f.y - d.settle) / Math.max(1, (d.glideFrom || 0) + (d.glideN || 12) - mf))); // (a rush that comes down to their height on the way)
  if (f.y > 0 && !hopping && d.air !== 'stay' && (mf > mv.startup + mv.active || d.go === 'step' || d.go === 'dash' || d.go === 'none')) f.y = Math.max(0, f.y - 8); // (back down after a hop or an air super)
  if (d.awaken && f.hitConnected && f.lastResult === 'hit' && !mv.awoke) { const C = SPEC_CFG[f.key] || {}; mv.awoke = true; f.kAwake = f.kAwakeMax = (SPEC_POWER[f.key] || { t: KAWAKE }).t; popText(f.x, GROUND - 200, L(...(C.power || ['POWER-UP', 'パワーアップ'])), C.aura || '200,150,255'); sfx('super'); }
}
function kuroSeqPose(f, mf, mv) {
  const d = mv.kSeq, H = mv.kHits; if (mf > mv.startup + mv.active) return null;
  const first = H[0].su - 1, windN = 6;
  if (d.tackle && mf < first - windN) { const S = kPose('tkSet'); return mf <= 4 ? lerpPose(f.prevPose || S, S, ease(mf / 4)) : lerpPose(S, kPose('tkDash'), ease(clamp((mf - 4) / 3, 0, 1))); } // (the tackle: sinks low, then charges)
  if (mf < first - windN && d.go !== 'none' && d.go !== 'step') return kPose(d.goPose || (d.go === 'leap' || d.go === 'bat' || d.go === 'air' ? 'jump' : d.go === 'vanish' ? 'crouch' : 'dash'));
  for (let i = 0; i < H.length; i++) { const h = H[i], a0 = h.su - 1, from = i === 0 ? Math.max(1, a0 - windN) : H[i - 1].su - 2 + Math.min(H[i - 1].act, h.su - H[i - 1].su);
    if (mf < a0 && mf >= from) return lerpPose(kPose(h.wind), kPose(h.pose), clamp((mf - from) / Math.max(1, a0 - from), 0, 1));
    if (mf >= a0 && (i === H.length - 1 || mf < H[i + 1].su - 1 - Math.min(3, H[i + 1].su - h.su - 1))) return kPose(h.pose); }
  return kPose(H[H.length - 1].pose);
}
function kuroCloneFX(f, o, mv) { // Lv3: clones strike beside them on some hits
  const H = mv.kHits, C = SPEC_CFG[f.key] || {}, tint = '#' + (C.aura || '170,110,255').split(',').map(v => (+v).toString(16).padStart(2, '0')).join('');
  for (const i of mv.kSeq.clones || []) { const h = H[i]; if (!h || f.mf < h.su - 6 || f.mf > h.su + h.act) continue; const side = i % 2 ? -1 : 1, x = o.x + side * 46 * (f.kDir || 1);
    drawBody(f.ch.lookKey || f.key, kPose(f.mf < h.su - 1 ? h.wind : h.pose), x, GROUND - o.y, -side * (f.kDir || 1), hipFor(kPose(h.pose)), { tint, alpha: 0.6 }); }
}
// the original techniques keep the game's own animation (motion, poses, effects): only their hits follow the page
function kuroOld(mv, id) {
  const d = KSEQ[id], H = d.hits, s0 = H[0].su, last = H[H.length - 1];
  KURO_TRACK.forEach(k => delete mv[k]); delete mv.iai; delete mv.slash;
  mv.label = d.label; mv.low = H[0].h === 'low'; mv.high = H[0].h === 'high'; // (its name and height from the page: the old name kept the old heights table's height)
  Object.assign(mv, { kOld: true, kHits: H, multi: H.length, interval: 1, dmg: H[0].dmg, lastDmg: last.dmg, push: 0.15, lastPush: KUP.tech.push, advByStun: true, guardStalled: true, cutOnHit: false, cutOnGuard: false,
    kCx: d.cx, midHit: H[0].h !== 'low', kd: d.eff === 'kd', launch: d.eff === 'launch' || d.eff === 'bounce', bounce: d.eff === 'bounce', height: H[0].h, kArm: d.armor,
    hitbox: H[0].floor ? [H[0].a[0], H[0].a[1], H[0].a[2], H[0].a[3]] : H[0].a.slice(), kAwkBlk: d.awkBlk, kAwkCancel0: !!d.awkCancel });
  if (d.pagePoses) { const ownPose = mv.poseFn; // (the page's wind-up and strike for each hit; the original motion — travel, leap — in between)
    mv.poseFn = function (f, mf) { const rel = mf - mv.startup;
      for (let i = H.length - 1; i >= 0; i--) { const a0 = H[i].su - s0 + 1, wN = Math.max(2, Math.min(6, i ? a0 - (H[i - 1].su - s0 + H[i - 1].act) - 1 : 6)), P = POSES[H[i].pose];
        if (!P || rel < a0 - wN || rel > a0 - 1 + H[i].act) continue;
        if (rel >= a0) return P; const k = (rel - (a0 - wN) + 1) / (wN + 1), W = POSES[H[i].wind] || P; return k < 0.5 ? lerpPose(f.prevPose || W, W, k * 2) : lerpPose(W, P, (k - 0.5) * 2); }
      return ownPose ? ownPose.apply(this, arguments) : null; }; }
  const own = mv.onFrame;
  mv.onFrame = function (f, o, mf) {
    if (id === 'vanishSlide') { if (own) own.apply(this, arguments); return; } // (Rat Feint Sweep decides its own boxes, damage and branches)
    if (own) own.apply(this, arguments);
    if (f.hitConnected && f.y <= 0 && d.go !== 'leap' && id !== 'teleKick' && id !== 'vanishDrop' && id !== 'swordSlash') { const g = Math.abs(o.x - f.x); if (g > 56) f.x = clamp(f.x + Math.sign(o.x - f.x) * Math.min(3, g - 56), WALL_L, WALL_R); } // (between hits he keeps up with them, a little)
    const rel = mf - mv.startup; let k = -1; for (let i = 0; i < H.length; i++) if (rel >= H[i].su - s0 + 1 && rel <= H[i].su - s0 + H[i].act) k = i;
    if (k < 0) return; const h = H[k]; if (f.hitCount < k) f.hitCount = k;
    const ox = other(f).x; // (the real opponent: `o` can be the stand-in of dashFrozen, right beside him; Dog Cross Fang turned its back on them from 185 px on)
    if (Math.sign(ox - f.x) === -f.facing && Math.abs(ox - f.x) > 10) { f.facing = -f.facing; mv.kPassed = true; } // (it carried him past them: the next hit is toward them)
    const x0 = mv.kPassed ? 0 : h.a[0];
    mv.hitbox = f.hitCount > k ? null : h.floor ? [x0, h.a[1], h.a[2] - f.y, h.a[3] - f.y] : [x0, h.a[1], h.a[2], h.a[3]]; mv.height = h.h; mv.dmg = h.dmg;
  };
  return mv;
}
{ const base = specialMove; specialMove = function (id) {
  const P = SPEC_PARRY[id];
  if (P) { const mv = Object.assign(base.call(this, P.base) || base.call(this, 'pushParry'), { id, label: P.label, noProjParry: false, parryInto: P.counter, kSpec: true }); if (P.pose) mv.pose = P.pose; return mv; }
  if (KOLD.has(id)) { const mv = base.apply(this, arguments); if (!mv) return mv; kuroSet(mv, KT[id]); if (KT[id].follow === null) mv.follow = null; if (id === 'shadowCharge') mv.speedHold = null; return kuroOld(mv, id); }
  if (KSEQ[id]) { const own = KSEQ[id].owner, f = fighters.find(x => x.key === own) || fighters[0]; return kuroSeq(id, f); }
  if (id === 'specPower') return specPowerMove();
  if (id === 'qiSweep') { const mv = base.apply(this, arguments); if (mv) mv.label = 'Qi Scoop'; return mv; }
  if (id === 'stomp' && SPEC.brawler && CHARS.brawler.sp && CHARS.brawler.sp.bK === 'stomp') { const mv = base.apply(this, arguments); if (mv && POSES.tsStomp) Object.assign(mv, { wind: 'tsStompW', pose: 'tsStomp' }); return mv; } // (Tetsu's Earth Stomp: knee up, then the 震脚) // (Tetsu's old → → + J, kept: renamed, since the page's ↓ + K is his Qi Sweep)
  const e = KT[id], mv = e && e.shot && e.shot.base ? Object.assign(base.call(this, e.shot.base) || {}, { id }) : base.apply(this, arguments); // (a new shot built on an existing one: Qi Wave on Qi Blast)
  if (mv && e) { kuroSet(mv, e); mv.kCx = e.cx; if (e.shot) Object.assign(mv, { advByStun: true, guardStalled: true, label: e.label || mv.label }); } // (a guarded shot: its guard-stun is set from the page, his recovery stays as it is)
  return mv;
}; }
// P + K: the 1-bar power-up (Kuro: Shadow Clone, Tetsu: Super Saiyan, Mei: Golden Cloud) — a long, unguarded gathering of qi, then 10 s of
// techniques starting 25% faster and staying out 2 frames longer
const SPEC_POWER_POSE = { ninja: 'km_pwG', brawler: 'tsGath', staff: 'staffWhirl' };
function specPowerMove(S = 56, B = 48) { const k = B / 48; // (S: the start-up, B: the frame the power bursts out; Kuro's is shorter)
  return { id: 'specPower', label: 'Power-up', kPower: true, kSpec: true, startup: S, active: 0, recovery: 14, hitbox: null, dmg: 0, selfMove: true, noPush: false, antiDone: true, fmDone: true, framesDone: true,
    poseFn(f, mf) { const P = POSES[SPEC_POWER_POSE[f.key]] || POSES.idle, R = POSES[(SPEC_CFG[f.key] || {}).idle] || POSES.idle; const C = POSES[(SPEC_CFG[f.key] || {}).crouch] || POSES.crouch || P; return mf <= 18 * k ? lerpPose(f.prevPose || R, C, ease(Math.min(1, mf / (10 * k)))) : mf <= B ? lerpPose(C, P, ease(Math.min(1, (mf - 18 * k) / (12 * k)))) : lerpPose(P, R, ease(Math.min(1, (mf - B) / 18))); },
    onFrame(f, o, mf) { f.vx = 0; // (no invincibility: the gathering is long, and a hit stops it)
      if (mf === 1) { sfx('charge'); game.shake = Math.max(game.shake, 3); }
      if (mf > 1 && mf < B && mf % 2 === 0) gatherFX(f);
      if (mf === B) { const C = SPEC_CFG[f.key] || {}; specPowerOn(f); specPowerBurst(f); popText(f.x, GROUND - 200, L(...(C.power || ['POWER-UP', 'パワーアップ'])), C.aura || '200,150,255'); sfx('super'); game.shake = Math.max(game.shake, 8);
        for (let i = 0; i < 18; i++) { const an = i / 18 * Math.PI * 2; parts.push({ type: 'aura', x: f.x + Math.cos(an) * 20, y: GROUND - f.y - 70 + Math.sin(an) * 40, vx: Math.cos(an) * 3, vy: Math.sin(an) * 3 - 1, life: 22, max: 22, r: rnd(4, 7), col: C.aura || '200,150,255' }); }
        parts.push({ type: 'ering', x: f.x, y: GROUND - f.y - 70, r: 10, vr: 12, life: 18, max: 18, col: C.aura || '200,150,255' }); } } };
}
// each fighter's own power-up (on request): Kuro — his next 5 techniques are each followed by his shadow, which strikes again a moment later;
// Tetsu — armor on every attack for 5 s; Mei — her staff reaches further for 10 s
const SPEC_POWER = { ninja: { t: 480 }, brawler: { t: 600 }, staff: { t: 600, reach: 50 } }, KSHADOW_DELAY = 5;
function specPowerBurst(f) { // each one's own burst: Kuro's shadow steps out of him, Tetsu stamps a shockwave through the floor, Mei's golden cloud swirls round her
  const X = f.x, Y = GROUND - f.y;
  if (f.key === 'ninja') { puff(X, 60); puff(X - f.facing * 30, 60); if (KURO_ECHO) f.kShadowTrail = Array.from({ length: KSHADOW_DELAY + 1 }, () => ({ x: X - f.facing * 8, y: f.y, pose: { ...f.pose }, hu: f.hipUp })); sfx('clone'); }
  if (f.key === 'brawler') { dustAt(X, true); dustAt(X + 40, true); dustAt(X - 40, true); for (const r of [8, 4]) parts.push({ type: 'ering', x: X, y: GROUND, r, vr: r + 6, life: 22, max: 22, col: '255,215,90' }); game.shake = Math.max(game.shake, 12); sfx('hitH'); }
  if (f.key === 'staff') for (let i = 0; i < 16; i++) { const an = i / 16 * Math.PI * 2; parts.push({ type: 'smoke', x: X + Math.cos(an) * 50, y: Y - 20 + Math.sin(an) * 14, vx: -Math.sin(an) * 2, vy: -0.6, r: rnd(8, 13), vr: 0.3, life: 28, max: 28, col: '255,236,180' }); }
}
function specPowerOn(f) { const P = SPEC_POWER[f.key] || { t: KAWAKE }; f.kAwake = f.kAwakeMax = P.t; f.kShadowN = P.shadows || 0; }
// Kuro's shadow (the power-up, 10 s): EVERY attack he starts while it lasts — normals, strings, techniques, air moves (not the supers, grabs or the power-up itself) — is repeated by his DOUBLE, KSHADOW_DELAY frames behind him. The double stands a little in front of where he was,
// repeats his every move and has a hit box of its own: the box of that frame of the technique, put where the double is. It lands (or is guarded, or misses) on its own — whether or not
// the real blow did — at half damage. When the real blow has already landed or been guarded, the double's is just an extra hit: it never launches, bounces, lifts or knocks down and it
// leaves the juggle as the real hit left it; when the real blow missed and the double's connects, it is a real hit.
const KURO_ECHO = false; // 1.7.17: the double's echo is retired — Kuro's power-up is now the Beast Chain (js/kuro-chain.js)
const KCLONE_DX = 46; // (how far in front of his own position the double stands)
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  if (KURO_ECHO && f.key === 'ninja' && isSpec(f) && f.kAwake > 0 && f.move && f.state === 'attack' && !f.move.super && !f.move.kPower && !f.move.grab && !f.move.kGrab && !f.move.kuroParry && f.move.id !== 'kuroParry') { f.move.kShadow = true; (f.kcs = f.kcs || []).push({ mv: f.move, snaps: [], hitCount: 0, lastHitMf: -99, hc: false }); } // (each attack has its own double: they overlap when the next one starts before the last one's double is through)
  return r; }; }
function kuroCloneStrike(f, o, s, kc) { // the double's blow this frame: f's own attack fields are swapped for the double's, the real hit test runs, and everything is put back
  const keep = { x: f.x, y: f.y, animDX: f.animDX, facing: f.facing, pose: f.pose, hipUp: f.hipUp, mf: f.mf, move: f.move, state: f.state, hitCount: f.hitCount, lastHitMf: f.lastHitMf, hitConnected: f.hitConnected, lastResult: f.lastResult, vx: f.vx, vy: f.vy, hidden: f.hidden };
  // (the real blow is sending them flying: the double still reaches the one it was thrown with — it follows them, and for its hit they count as standing there, unable to guard)
  const fly = kc.oHit && o.state === 'knock' && !o.juggleLock, FLY = ['state', 'y', 'vx', 'vy', 'stun', 'st', 'juggle', 'jug', 'move', 'airT', 'rises', 'ups', 'bounces', 'jugSpent', 'kAllowUp', 'kRose', 'kRefuseT', 'extendBonus', 'liftT', 'floatT', 'crouchHit', 'repLabel', 'repN', 'stuckT', 'inp', 'pendingStun', 'relaunched', 'relaunchN', 'jugMoves', 'pose', 'hipUp', 'facing', 'animDX', 'hrBase'];
  let realO = null; if (fly) { realO = {}; for (const k of FLY) realO[k] = o[k]; o.state = 'stand'; o.y = 0; o.vx = 0; o.vy = 0; o.inp = { ...EMPTY, held: {} }; o.pose = JSON.parse(JSON.stringify(kc.oHit.pose)); o.hipUp = kc.oHit.hu; o.facing = kc.oHit.facing; o.animDX = 0; o.hrBase = null; }
  Object.assign(f, { x: clamp(s.x + s.facing * KCLONE_DX + (kc.oHit ? o.x - kc.oHit.x : 0), WALL_L, WALL_R), y: s.y, animDX: s.ax, facing: s.facing, pose: s.pose, hipUp: s.hu, mf: s.mf, move: s.mv, state: 'attack', hitCount: kc.hitCount, lastHitMf: kc.lastHitMf, hitConnected: kc.hc, hidden: false });
  f.kcNow = true; try { checkHits(f, o); } finally { f.kcNow = false;
    kc.hitCount = f.hitCount; kc.lastHitMf = f.lastHitMf; kc.hc = f.hitConnected; if (f.hitConnected && !keep.hitConnected) f.kCloneHitT = game.frame;
    const kb = f.kb; Object.assign(f, keep); f.kb = kb; if (realO) Object.assign(o, realO); } }
{ const base = applyHit; applyHit = function (a, d, h, side, hb, hu) {
  if (a && a.kcNow && h && d) { // (the double's blow)
    h = { ...h, dmg: Math.max(1, Math.round((h.dmg || 0) * 0.5)), kShadowHit: true }; arguments[2] = h;
    if (['hitstun', 'blockstun', 'knock', 'stunned'].includes(d.state)) { // (the real blow already landed or was guarded: the double's is an extra hit on top of it)
      const keep = { vx: d.vx, vy: d.vy, y: d.y, state: d.state, st: d.st, stun: d.stun, rises: d.rises, ups: d.ups, bounces: d.bounces, juggle: d.juggle, jugSpent: d.jugSpent, kAllowUp: d.kAllowUp, kRose: d.kRose, kRefuseT: d.kRefuseT, extendBonus: d.extendBonus, move: d.move, airT: d.airT };
      const r0 = base.call(this, a, d, { ...h, launch: false, bounce: false, kd: false, juggle: false, meteor: false, relaunch: false, kdVx: 0, kdVy: 0, launchVy: 0, jugVy: 0, push: 0 }, side, hb, hu);
      if (d.hp > 0 && d.state !== 'ko') Object.assign(d, keep);
      if (r0) parts.push({ type: 'ering', x: d.x, y: GROUND - d.y - 80, r: 6, vr: 7, life: 14, max: 14, col: '120,80,200' });
      return r0; }
    const r1 = base.apply(this, arguments); if (r1) parts.push({ type: 'ering', x: d.x, y: GROUND - d.y - 80, r: 6, vr: 7, life: 14, max: 14, col: '120,80,200' }); return r1; }
  return base.apply(this, arguments); }; }
{ const base = update; update = function (f) { const r = base.apply(this, arguments);
  if (f && f.key === 'ninja' && isSpec(f)) { const o = other(f);
    if (f.kcs && f.kcs.length) f.kcs = f.kcs.filter(kc => { const att = f.state === 'attack' && f.move === kc.mv;
      if (att && f.hitConnected && !kc.oHit && o) kc.oHit = { x: o.x, y: o.y, ...(kc.oPre || { pose: { ...o.pose }, hu: o.hipUp, facing: o.facing }) }; // (where they were when the real blow landed, and how they stood a frame before it)
      if (o && !kc.oHit && o.pose && !['knock', 'hitstun', 'blockstun', 'stunned', 'down'].includes(o.state)) kc.oPre = { pose: JSON.parse(JSON.stringify(o.pose)), hu: o.hipUp, facing: o.facing };
      kc.snaps.push({ mf: att ? f.mf : null, mv: att ? { ...f.move } : null, x: f.x, y: f.y, ax: f.animDX || 0, facing: f.facing, pose: { ...f.pose }, hu: f.hipUp }); // (what he does this frame: the double does it KSHADOW_DELAY frames later)
      if (kc.snaps.length > KSHADOW_DELAY + 1) kc.snaps.shift();
      const s = kc.snaps.length > KSHADOW_DELAY ? kc.snaps[0] : null;
      if (s && s.mf != null && o && !o.ko && o.state !== 'down' && o.state !== 'getup' && o.state !== 'ko') kuroCloneStrike(f, o, s, kc);
      return att || kc.snaps.some(q => q.mf != null); });
    const on = KURO_ECHO && (f.kAwake > 0 || (f.kcs && f.kcs.length));
    if (on) { (f.kShadowTrail = f.kShadowTrail || []).push({ x: f.x + (f.animDX || 0) - f.facing * 8, y: f.y, pose: { ...f.pose }, hu: f.hipUp }); if (f.kShadowTrail.length > KSHADOW_DELAY + 1) f.kShadowTrail.shift(); }
    else if (f.kShadowTrail && f.kShadowTrail.length) { f.kShadowTrail.shift(); if (!f.kShadowTrail.length) f.kShadowTrail = null; }
    } // (the power-up simply runs out after its 10 s)
  return r; }; }
{ const base = drawFighter; drawFighter = function (f) {
  if (f && f.kShadowTrail && f.kShadowTrail.length && !f.hidden) { const p0 = f.kShadowTrail[0], fr = (KCLONE_DX + 8) * f.facing, p = { ...p0, x: p0.x + fr }, hot = f.kCloneHitT && game.frame - f.kCloneHitT < 8; // (the double, a few frames behind him, a little in front: it flares as it strikes)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) drawBody(f.key, p.pose, p.x + dx, GROUND - p.y + dy, f.facing, p.hu, { scale: f.ch.scale, tint: hot ? '#d8b8ff' : '#9a6cff', alpha: hot ? 0.5 : 0.3 }); ctx.restore();
    drawBody(f.key, p.pose, p.x, GROUND - p.y, f.facing, p.hu, { scale: f.ch.scale, tint: '#5b3aa8', alpha: hot ? 0.85 : 0.6 }); }
  return base.apply(this, arguments); }; }
// Tetsu's: armor on every attack while it lasts
{ const base = hasArmor; hasArmor = function (f) { if (f && f.key === 'brawler' && isSpec(f) && f.kAwake > 0 && (f.armorHits || 0) < 1 && f.state === 'attack' && f.move && f.move.startup < 900 && f.mf <= f.move.startup + (f.move.active || 0)) return true; return base.apply(this, arguments); }; }
// Mei's: every forward strike reaches further (and her staff is drawn out to it)
const meiPowerReach = f => f && f.key === 'staff' && isSpec(f) && f.kAwake > 0 ? (SPEC_POWER.staff.reach || 0) : 0;
{ const base = boxOf; boxOf = function (f, hb) { const R = meiPowerReach(f); if (R && Array.isArray(hb) && hb[1] > 40) arguments[1] = [hb[0], hb[1] + R, hb[2], hb[3]]; return base.apply(this, arguments); }; }
// (Kuro's own blows are no longer lengthened while the shadow is out: the double has its own hit box instead — see above)
const kuroDoubleReach = f => 0;
// (a sequence built for the fighter who does it: specialMove doesn't know who, so startMove rebuilds it for him)
{ const base = startMove; startMove = function (f, mv) {
  if (isSpec(f) && mv && mv.kSeq && !mv.kFor) { const m2 = kuroSeq(mv.id, f); m2.kFor = true; arguments[1] = mv = m2; }
  if (isSpec(f) && f.key === 'ninja' && mv && mv.kPower && !mv.kFor) { const m2 = specPowerMove(36, 30); m2.kFor = true; arguments[1] = mv = m2; } // (Kuro's gathering: 36F, not 56F)
  const meter0 = f.meter, r = base.apply(this, arguments), pre0 = f.pre;
  if (isSpec(f) && mv && f.move === mv) {
    if (f.key === 'ninja' && KURO_FOLLOW[mv.id]) { mv.kFullRec = true; mv.chain = { ...KURO_FOLLOW[mv.id] }; mv.chainLate = mv.recovery + 6; } // (a technique's follow-ups: pressed through it or early in its recovery)
    if (mv.kTackle) { f.guard = Math.max(0, f.guard - TACKLE_GUARD); f.guardIdle = 0; } // (the tackle: paid from the guard meter)
    if (mv.kPower) f.meter = Math.max(0, meter0 - 100); // (the power-up: one bar)
    if (mv.kSuperCost) { f.meter = Math.max(0, meter0 - mv.kSuperCost * 100); f.invul = Math.max(f.invul || 0, mv.kInvAll || 0); } // (supers: invincible through startup and active)
    if (mv.kAir && !mv.kAirDone) { mv.kAirDone = true; const e = mv.kAir, o = other(f); f.pre = 0; mv.startup = Math.max(1, e.su - 2); mv.preTotal = 0; if (e.act) mv.active = e.act; mv.landT = e.landT; mv.untilLand = true; mv.recovery = 300;
      if (e.aG) { const gr = o && o.y <= 0 && o.state !== 'knock'; mv.hitbox = (gr ? e.aG : e.aA).slice(); if (!gr && e.poseA) mv.pose = e.poseA; } } // (the pose too: down at a grounded opponent, level with an airborne one) // (the box: down at a grounded opponent, level with an airborne one)
    if (false && f.kAwake > 0 && !mv.normal && !mv.super && !mv.kSeq && !mv.kAwk && mv.startup < 900) {
      mv.kAwk = true; if (mv.kAwkBlk != null) { mv.blockAdv = mv.advBlock = mv.kAwkBlk; } if (mv.kAwkCancel0) mv.kAwkCancel = true; const tot = f.pre + mv.startup, cut = tot - Math.max(1, Math.round(tot * 0.75)), fromPre = Math.min(f.pre, cut); f.pre -= fromPre; mv.startup -= cut - fromPre; mv.active += 2; }
  }
    if (pre0 > 0 && !(f.pre > 0) && mv.onStart) { f.prevPose = { ...f.pose }; mv.onStart(f, other(f)); } // (its wind-up was cut to nothing here: what the game does when a wind-up ends still has to happen)
  return r;
}; }
// on a launched opponent his buttons are his own normals and strings (no separate juggle moves)
{ const base = tryAttack; tryAttack = function (f, o, inp, noLight) {
  if (isSpec(f) && inp.btn && f.y <= 0 && o.state === 'knock' && o.juggle && !resolveSpecial(f, o, inp)) {
    const str = STR[inp.btn[0]]; if (noLight && str === 0) return false;
    const nm = normalMove(f.ch, inp.btn[1] === 'p' ? 'p' : 'k', str, inp.down ? 'c' : 's'); if (!nm) return false; startMove(f, nm, str); return true;
  }
  return base.apply(this, arguments);
}; }
// supers and techniques by command: no fallback from a heavy slot to a light one (an empty slot is no technique)
function kuroSuperId(f, inp) { const S = specOf(f); const id = f.y > 0 ? (inp.bb ? S.sup['2a'] : inp.ff ? S.sup['3a'] : null) : inp.ff ? S.sup[3] : inp.bb ? S.sup[2] : inp.down ? S.tackle : 'specPower'; if (id === 'specPower') return f.meter >= 100 && !(f.kAwake > 0) ? id : null; if (id && id === S.tackle) return f.guard >= TACKLE_GUARD ? id : null; return id && f.meter >= KSEQ[id].sup * 100 ? id : null; } // (the tackle costs guard meter)
function kuroAirTechId(f, inp) { const S = specOf(f); if (inp.sup) return kuroSuperId(f, inp); const d = inp.ff ? 'ff' : inp.bb ? 'bb' : inp.bf ? 'bf' : null; return d ? S.airTech[d + inp.btn] || null : null; }
{ const base = resolveSpecial; resolveSpecial = function (f, o, inp) {
  if (!isSpec(f) || !inp || !inp.btn) return base.apply(this, arguments);
  if (inp.sup) return kuroSuperId(f, inp);
  if (inp.bf && f.ch.spBF[inp.btn]) return f.ch.spBF[inp.btn];
  if (inp.ff || inp.bb) { const k = (inp.ff ? 'f' : 'b') + (inp.btn[1] === 'p' ? 'P' : 'K'); return (inp.btn[0] === 'h' ? f.ch.sp[k + 'H'] : f.ch.sp[k]) || null; }
  return null;
}; }
// cancels (the page's Cancel column): tech = into a technique (hit or guard) or a super (hit); super = into a super on hit; air = into an air technique or
// the air Lv2 on hit; airsuper = into the air Lv2. In the power-up the drop kicks' recovery cancels into anything once they land
const NORMAL_PLAYS_OUT_KEYS = { salary: true }; // (Tanaka only: Kagura's and Mirai's sample combos are built on their normal -> technique cancels; switch off for measuring by emptying it)
function kuroCancel(f, o, inp) {
  const mv = f.move; if (!mv || !inp.btn || !f.hitConnected) return false;
  const cx = mv.kCx || (mv.kAir && mv.normal ? 'air' : null);
  const hit = f.lastResult === 'hit', end = mv.startup + mv.active;
  if (mv.kAwkCancel && f.mf > end && f.y <= 0) { if (tryAttack(f, o, inp)) return true; }
  if (!cx || f.mf > end + 6 || ((mv.multi || 1) > 1 && f.hitCount < mv.multi)) return false;
  let sid = null;
  if (f.y > 0) { if ((cx === 'air' || cx === 'airsuper') && hit) sid = cx === 'airsuper' ? (inp.sup ? kuroSuperId(f, inp) : null) : kuroAirTechId(f, inp); }
  else if (inp.sup) { if (hit) sid = kuroSuperId(f, inp); }
  else if (cx === 'tech' && (inp.ff || inp.bb || inp.bf) && (!mv.normal || !NORMAL_PLAYS_OUT_KEYS[f.key] || (o.state === 'knock' && o.juggle))) sid = resolveSpecial(f, o, inp); // (1.7.16, owner: U then ← → + K must not connect: a ground normal plays out its recovery before a technique; only a juggled opponent can be cancelled into)
  if (!sid) return false;
  const s2 = specialMove(sid); if (!s2 || (s2.proj && countProj(f, s2.proj) >= s2.limit)) return false;
  if (hit && o.state === 'knock' && !o.juggle && o.y < 60) { setState(o, 'hitstun'); o.stun = 40; o.y = 0; o.vy = 0; o.vx = 0; } // (a knockdown cancelled into a technique or super doesn't drop them)
  startMove(f, s2, STR[inp.btn[0]]); return true;
}
{ const base = runMove; runMove = function (f, o, inp) { if (isSpec(f) && f.state === 'attack' && inp && inp.btn && (inp.sup || inp.ff || inp.bb || inp.bf || (f.move && f.move.kAwkCancel)) && kuroCancel(f, o, inp)) return; return base.apply(this, arguments); }; }
// every frame: the power-up's aura, invincible and armored frames, air guard drift; in the air → → + I / ← ← + K / supers
{ const base = update; update = function (f, o, inp) {
  if (f.kSplat && (f.state === 'stand' || f.state === 'crouch' || f.state === 'guard')) f.kSplat = false;
  if (isSpec(f)) {
    if (f.kAwake > 0) { f.kAwake--; if (globalT % 4 === 0) parts.push({ type: 'aura', x: f.x + rnd(-22, 22), y: GROUND - f.y - rnd(10, 140), vx: 0, vy: -rnd(0.5, 1.5), life: 18, max: 18, r: rnd(3, 6), col: (SPEC_CFG[f.key] || {}).aura || '170,110,255' }); }
    const mv = f.state === 'attack' && f.move; if (mv && mv.kInv && f.mf >= mv.kInv[0] && f.mf <= mv.kInv[1]) f.invul = Math.max(f.invul || 0, 1);
    if (f.state === 'jump' && inp && inp.btn && !f.airAttacked && (inp.sup || inp.ff || inp.bb || inp.bf)) { const sid = kuroAirTechId(f, inp);
      if (sid) { f.airAttacked = true; startMove(f, kuroSeq(sid, f), 1); inp = { ...inp, btn: null, sup: false, ff: false, bb: false, bf: false }; arguments[2] = inp; } }
    // the desperation tackle (↓ + P + K) can be thrown out of ANY recovery: the recovery of an attack (hit, guarded or whiffed), the landing after a jump attack,
    // a walk or a dash — it costs guard meter, not MP, and starts at once. Not out of hit-stun or guard-stun (that would be an escape)
    if (inp && inp.sup && inp.down && inp.btn && f.y <= 0 && !f.kTackleNow) {
      const rec = (f.state === 'attack' && f.move && f.move.startup < 900 && !f.move.kTackle && !f.move.kPower && f.mf > f.move.startup + (f.move.active || 0)) || (f.state === 'attack' && f.move && f.move.kGrab && (f.hitConnected || f.lastResult === 'hit')) /* (a grab that has thrown them: the desperation tackle can follow at once) */ || f.state === 'land' || f.state === 'dash' || f.state === 'walk';
      if (rec) { const sid = kuroSuperId(f, inp), S = specOf(f); if (sid && sid === S.tackle) { f.kTackleNow = true; f.move = null; setState(f, 'stand'); startMove(f, kuroSeq(sid, f), 1); inp = { ...inp, btn: null, sup: false, down: false }; arguments[2] = inp; } } }
    if (!inp || !inp.sup) f.kTackleNow = false;
  }
  if (f.kAirGuardT > 0) { f.kAirGuardT--; f.vx *= 0.85; }
  return base.apply(this, arguments);
}; }
{ const base = hasArmor; hasArmor = function (f) { const mv = isSpec(f) && f.state === 'attack' && f.move; if (mv && f.key === 'brawler' && f.kAwake > 0 && (f.armorHits || 0) < 1 /* (1.8.4, owner: too strong powered up: ONE hit per attack) */ && mv.startup < 900 && f.mf <= mv.startup + (mv.active || 0) + 10) return true; /* (Tetsu's power-up: armor on every attack) */ if (mv && mv.kSpec) return !!(mv.kArm && f.mf >= mv.kArm[0] && f.mf <= mv.kArm[1]); return base.apply(this, arguments); }; }
{ const base = heightOfLabel; heightOfLabel = function (key, label) { const S = SPEC[key]; return S && S.HT[label] ? S.HT[label] : base.apply(this, arguments); }; }

// ---------- projectiles ----------
// Kuro: Thunder Ball = one ball, straight 350 px, that stuns; Moon Tempest = one crescent (spec-kuro-tech.js: his techniques are one hit).
const kuroTechDm = c => { const r = SPEC_DATA.ninja.find(x => x.c === c); return r ? r.hits[0].dm : 30; };
// Tetsu: Qi Wave = one big slow ball (350 px) that stuns.
{ const base = specialMove; specialMove = function (id) {
  const mv = base.apply(this, arguments); if (!mv) return mv;
  if (id === 'fireballs') Object.assign(mv, { kd: false, poseFn(f, mf) { return mf <= f.move.startup ? handSign(mf) : null; },
    onFrame(f, o, mf) { const S0 = f.move.startup; if (mf <= S0 && mf % 2 === 0) crackle(f);
      if (f.key === 'ninja' && mf > S0 && mf <= S0 + 8) { f.vx = Math.abs(o.x - f.x) > 150 ? f.facing * 15 : 0; } else if (f.key === 'ninja' && mf === S0 + 9) f.vx = 0; // (1.7.21: after the throw he chases about 120 px, 15 px a frame, stopping 150 px from them; it cannot be cancelled)
      for (let i = 2; i < 3; i++) if (mf === S0) { // (one ball: it stuns)
        const x = f.x + f.facing * 40; spawnPJ(f, 'homing', { idx: i, x, y: 100, vx: f.facing * 8, vy: 0, r: 13, life: 60, dir: f.facing, startX: x + f.facing * 50, startY: 100,
        dmg: kuroTechDm('← ← + I'), stun: 14, bstun: 10, push: 1, hitstop: i < 2 ? 5 : 9, chip: true, height: 'high', stunT: i === 2 ? 55 : 0, stunKind: i === 2 ? 'shock' : null }); sfx('zap'); } } });
  if (id === 'moonTempest') mv.onFrame = (f, o, mf) => { f.vx *= 0.6; const S0 = f.move.startup; if (mf === S0) { sfx('slash');
      spawnPJ(f, 'crescent', { x: f.x + f.facing * 70, y: 70, vx: f.facing * 13, life: 26, r: 34, h: { dmg: kuroTechDm('← → + U'), stun: 16, bstun: 8, push: 1.05, kd: false, gdrain: 6, height: 'high', label: 'Boar Tusk Tempest (crescent)' } }); } };
  if (id === 'tQiWave') Object.assign(mv, { label: 'Qi Wave', proj: 'qi', limit: 1, wind: 'tsWaveC', pose: 'tsWave',
    poseFn(f, mf) { const S0 = f.move.startup, C = POSES.tsWaveC || POSES.teKameC, P = POSES.tsWave || POSES.teKame; return mf <= S0 ? lerpPose(f.prevPose || C, C, Math.min(1, mf / 6)) : mf <= S0 + 10 ? P : null; },
    onFrame(f, o, mf) { f.vx = 0; if (mf === f.move.startup) { spawnPJ(f, 'qi', { x: f.x + f.facing * 60, y: 95, vx: f.facing * 5, life: 60, r: 30, big: true, label: 'Qi Wave', dmg: 95, stun: 20, bstun: 14, push: 1.05, hitstop: 12, chip: true, height: 'high', stunT: 55, stunKind: 'shock' }); sfx('beam'); game.shake = Math.max(game.shake, 4); } } });
  return mv;
}; }
// shots: the page's numbers on a hit and on a guard, counted from when he can act
{ const base = applyHit; applyHit = function (a, d, h) {
  const K = isSpec(a) && h && SPEC_SHOT[h.label]; if (K && K.kd === false && h.kd) { arguments[2] = h = { ...h, kd: false }; }
  const r = base.apply(this, arguments);
  if (K) { const mv = a.state === 'attack' && a.move, left = mv && mv.startup < 900 ? Math.max(0, mv.startup + (mv.active || 0) + mv.recovery - a.mf) : 0;
    if (r === 'hit' && d.state === 'hitstun' && K.hit != null) d.stun = Math.max(minHS(mv), left + K.hit) + (d.wasCounter ? counterStunOf(a) : 0);
    if (r === 'block' && d.state === 'blockstun' && K.blk != null) d.stun = Math.max(1, left + (mv && mv.f171x && typeof mv.blockAdv === 'number' ? mv.blockAdv : K.blk)); } // (1.7.9: a shot whose technique got the 1.7.1 "5F longer, 5F more minus" rule uses that number — its recovery had grown but the guard stun grew with it, so the minus never changed)
  return r;
}; }
// jump attacks, guarded: the guard-stun waits for him to land, then leaves him the page's number ahead
{ const base = applyHit; applyHit = function (a, d, h) {
  const r = base.apply(this, arguments), mv = isSpec(a) && a.state === 'attack' && a.move;
  if (mv && mv.kAir && r === 'block' && d.state === 'blockstun' && mv.blockAdv != null) { const plus = mv.blockAdv; d.stun = Math.max(1, plus); d.advLock = { a, mv, plus, st: 0, guard: true }; }
  if (mv && mv.kSeq && mv.kGap != null && r === 'block' && a.hitCount === mv.kGap && d.state === 'blockstun') d.stun = 5; // (a guarded Lv3: a gap after hit 6 — they can act there)
  return r;
}; }
// the training readout: a jump attack's 硬直 is its landing recovery
{ const base = fdMeasure; fdMeasure = function (f, d) {
  const was = d.done; base.apply(this, arguments);
  if (isSpec(f) && !was && d.done && d.mv && d.mv.kAir && d.live && f.state === 'land') { d.act = Math.min(d.liveN, d.mv.active); d.rec = f.landT; }
}; }
// a jump attack ↓ + K inside a combo bounces them; wall splat; the power-up's damage; knockback (half the push at the wall, no drifting air guard)
{ const base = applyHit; applyHit = function (a, d, h) {
  if (isSpec(a) && h) {
    const mv = a.state === 'attack' && a.move;
    if (mv && mv.id === 'aMeteor' && ['hitstun', 'knock', 'stunned'].includes(d.state)) { d.kRelaunch = true; arguments[2] = h = { ...h, kd: false, launch: true, bounce: true, launchVy: 9 }; }
    if (mv && mv.kSeq && mv.kSeq.splat && a.hitCount >= (mv.multi || 1) - 1 && (d.x - WALL_L < 60 || WALL_R - d.x < 60) && !d.kSplat && d.y <= 0) {
      d.kSplat = true; d.kRelaunch = true; arguments[2] = h = { ...h, kd: false, launch: true, launchVy: 7, kdVx: 0 }; popText(d.x, GROUND - 190, L('WALL SPLAT!', '壁張り付き！'), '200,170,255'); }
    if (mv && mv.kOld && KSEQ[mv.id] && KSEQ[mv.id].splat && a.hitCount >= (mv.multi || 1) - 1 && (d.x - WALL_L < 60 || WALL_R - d.x < 60) && !d.kSplat && d.y <= 0) {
      d.kSplat = true; d.kRelaunch = true; arguments[2] = h = { ...h, kd: false, launch: true, launchVy: 7, kdVx: 0 }; popText(d.x, GROUND - 190, L('WALL SPLAT!', '壁張り付き！'), '200,170,255'); }
    if (false && a.kAwake > 0 && (h.proj || (mv && !mv.normal && !mv.super)) && h.dmg) arguments[2] = h = { ...h, dmg: Math.round(h.dmg * 1.25) };
  }
  const r = base.apply(this, arguments);
  if (isSpec(a) && r === 'block' && d.y > 0) { d.kAirGuardT = 20; d.vx = Math.sign(d.vx || 1) * Math.min(Math.abs(d.vx), 2); }
  return r;
}; }
{ const base = wallPush; wallPush = function (a) { const kb0 = a.kb || 0; const r = base.apply(this, arguments); if (isSpec(a) && a.kb !== kb0) a.kb = kb0 + ((a.kb || 0) - kb0) * 0.5; return r; }; }
// the meter: three bars, and the power-up's time under it
{ const base = meterBar; meterBar = function (f, x, y, w, h, left) {
  if (!isSpec(f)) return base.apply(this, arguments);
  const seg = (w - 8) / 3;
  const m0 = f.meter; // (each bar is drawn with its own third of the meter: set and put back, instead of copying the whole fighter three times a frame)
  try { for (let i = 0; i < 3; i++) { const fx = left ? x + w - (i + 1) * seg - i * 4 : x + i * (seg + 4); f.meter = clamp(m0 - i * 100, 0, 100); base.call(this, f, fx, y, seg, h, left); } } finally { f.meter = m0; }
  if (f.kAwake > 0) { ctx.fillStyle = `rgba(${(SPEC_CFG[f.key] || {}).aura || '170,110,255'},.9)`; const tw = w * (f.key === 'ninja' && f.kShadowN != null && SPEC_POWER.ninja.shadows ? (f.kShadowN + (f.kShadowLast ? 1 : 0)) / SPEC_POWER.ninja.shadows : f.kAwake / (f.kAwakeMax || KAWAKE)); ctx.fillRect(left ? x + w - tw : x, y + h + 3, tw, 3); }
}; }

// ---------- juggles: launched high at the game's own fall; a sequence's earlier hits hold them a little; 8 juggle hits; bounces straight into the floor ----------
const KJ_LAUNCH = 13, KJ_HOLD = 3, KJ_LIMIT = 8, KLAUNCH_REC = 6;
{ const base = applyHit; applyHit = function (a, d, h) {
  const wasAir = d && d.state === 'knock' && d.juggle, r = base.apply(this, arguments);
  const rel = d && d.kRelaunch; if (d) d.kRelaunch = false;
  if (isSpec(a) && r === 'hit' && d.state === 'knock' && d.juggle) {
    const mv = a.state === 'attack' && a.move, relaunch = h.launch || h.bounce || rel, seqMid = mv && (mv.kSeq || mv.kOld) && a.hitCount < (mv.multi || 1) - 1;
    if (!wasAir || !d.kJug) { d.kJug = true; d.kJugN = 0; }
    if (d.kRefuseT === game.frame) { d.vy = Math.min(isFinite(d.vy) ? d.vy : 0, 0); d.bounceOnLand = false; d.mBounced = false; } // (past the launch / bounce limit: it hits, they don't go up)
    else if (seqMid) d.vy = Math.min(isFinite(d.vy) ? d.vy : 0, KJ_HOLD);
    else if (h.bounce) { d.vy = -12; d.bounceOnLand = true; d.mBounced = true; d.kSkipLandB = true; d.y = Math.max(d.y, 1); d.vx = Math.sign(d.x - a.x || 1) * 0.6; d.kJugN = 0;
      if (mv && mv.startup < 900 && !mv.kLaunchCut) { mv.kLaunchCut = true; mv.active = Math.max(0, a.mf - mv.startup); mv.recovery = KLAUNCH_REC; if (mv.untilLand) mv.landT = Math.min(mv.landT || 4, 4); }
      if (a.y > 0) a.vy = Math.min(a.vy, -12); }
    else if (relaunch) { d.vy = Math.max(isFinite(d.vy) ? d.vy : 0, wasAir ? KJ_LAUNCH * 0.75 : KJ_LAUNCH); d.kJugN = 0;
      if (mv && mv.startup < 900 && !mv.kLaunchCut) { mv.kLaunchCut = true; mv.active = Math.max(0, a.mf - mv.startup); mv.recovery = KLAUNCH_REC; if (mv.untilLand) mv.landT = Math.min(mv.landT || 4, 4); } } // (a launcher that lands: he recovers at once to chase)
    else if (++d.kJugN > KJ_LIMIT) { d.kJug = false; d.vy = Math.min(d.vy, 0); popText(d.x, GROUND - d.y - 190, L('JUGGLE LIMIT', '追撃限界'), '255,200,120'); }
    if (!isFinite(d.vy)) d.vy = 0;
    if (!seqMid) d.floatT = 0; // (no hang at a quarter of gravity: they keep falling at the juggle's own pace — not floaty)
    d.vx = Math.sign(d.vx || 0) * Math.min(Math.abs(d.vx), 1.5);
  }
  if (d && d.kJug && d.state !== 'knock') d.kJug = false;
  return r;
}; }
// in his own juggle, his jump goes to where they are, not over them
{ const base = startJump; startJump = function (f, inp) {
  const r = base.apply(this, arguments), o = other(f);
  if (isSpec(f) && o && o.kJug && o.state === 'knock' && o.juggle && !(inp && inp.h && Math.sign(inp.h) !== Math.sign(o.x - f.x))) { /* (1.7.16, owner: holding BACK while jumping after a hit must jump back: the chase aim only applies when he is not holding away from the juggled opponent) */ const top = Math.max(40, o.y + 25); const gj = G * (f.jumpG || 1); /* (1.7.1: the jump's own, stronger gravity) */ f.vy = Math.sqrt(2 * gj * top); const t = f.vy / gj, dx = o.x - f.x; f.vx = Math.sign(dx) * Math.min(6, Math.max(0, Math.abs(dx) - 40) / Math.max(1, t)); }
  return r;
}; }
// the page's Chip, Meter and Starter columns
// combo scaling by the hit's place in the combo: normals and strings 100% → 25%; a TECHNIQUE (anything that isn't a normal, a string or a super) used inside a combo 0.5× → 0.2×;
// supers do their own total (spec-balance.js) and take SUPER_COMBO_K inside a combo; the power-up raises every non-super attack's HP damage 1.25× (the guard meter is not touched)
// 1.7.10: technique dashes and leaps run at one steady speed, whatever the gap (before, a leap's speed was its distance over the time left, so far and near ran at different speeds): a fifth slower than before, and never faster than 14 px/frame
const D1_ON = true; // (1.8.6: false = the old dashes that ran faster the further away the opponent stood)
const TECH_DASH = v => 14; // (1.7.16, owner: every dash and leap at the same speed, 14 px/F like Kuro's → →; it was min(14, 0.8 x travel / start-up), slower for short travel)
const SUP_DASH = 14; // (px per frame: the dash of a super, like the dashing techniques' 11–14)
const POWER_DMG_KEY = { psychic: 1.1, kanade: 1.2, kappa: 1.33, staff: 1.4, kagu: 1.4 }; // (1.8.7: measured with tools/qa/power-worth.js, every power-up worth about the same)
const KSCALE = [1, 1, 0.85, 0.75, 0.65, 0.55, 0.45, 0.38, 0.3, 0.25], POWER_DMG = 1.25, POWER_DMG_TETSU = 1.25, powerDmgOf = a => a.key === 'brawler' ? POWER_DMG_TETSU : a.key === 'ninja' ? 1 : POWER_DMG_KEY[a.key] || POWER_DMG; /* (Kuro's power-up adds no damage: its shadow echoes are the extra) */ // (1.8.4, owner: Tetsu's power-up was too strong, ×1.5 -> ×1.25 like the others')
const kLight = mv => !!mv && mv.normal && mv.str === 0 && !mv.inString;
const specChip = (a, h) => { const mv = a.state === 'attack' && a.move; if (!h.dmg) return 0; const k = (mv && mv.super) || h.superHit ? 0.2 : (h.proj || (mv && !mv.normal)) ? 0.12 : 0.05; return Math.max(1, Math.round(h.dmg * k * (a.kAwake > 0 && !((mv && mv.super) || h.superHit) ? powerDmgOf(a) : 1))); };
const specDmg = (a, d, h) => { const mv = a.state === 'attack' && a.move, n = d.combo || 1; if (h.noDmg) return 0;
  const sup = (mv && mv.super) || h.superHit; let k;
  if (sup) { if (mv && mv.kSupMid == null) mv.kSupMid = n > 1; k = (mv ? mv.kSupMid : n > 1) ? SPEC_DMG.SUPER_COMBO_K : 1; }
  else { const tech = h.tech || h.proj || (mv && !mv.normal && !mv.inString); k = n < 2 ? 1 : tech ? Math.max(0.2, 0.5 - 0.04 * (n - 2)) : KSCALE[Math.min(n, KSCALE.length) - 1]; if (a.kAwake > 0) k *= powerDmgOf(a); }
  if (a.key === 'paladin') k *= 0.8; // (Aldric hits 20% softer: normals, techniques and supers)
  if (a.key === 'psychic') k *= sup ? 1 : (n < 2 ? 1.1 : 1.35); // (Lyra hits more often than anyone, so her blows count for more: +10% alone, +35% inside a combo, her supers in a combo +8% (with the 0.7× of every super, about the same as the others' 0.7); her standalone supers keep the 40% / 25% caps)
  return Math.max(1, Math.round((h.dmg || 0) * k)); };
{ const base = applyHit; applyHit = function (a, d, h) {
  const am = a && a.meter, dm0 = d && d.meter, r = base.apply(this, arguments), dmg = (h && h.dmg) || 0;
  if (dmg && (r === 'hit' || r === 'block') && a && d) {
    const [gA, gD] = mpGain(a, d, h, r); // (js/mp-rules.js)
    if (isSpec(a)) a.meter = a.state === 'attack' && a.move && a.move.super ? am : Math.min(300, am + gA); // (no MP from his own super's hits)
    if (isSpec(d)) d.meter = Math.min(300, dm0 + gD);
  }
  return r;
}; }
// jump attacks in a juggle recover in the air (the page's ar) instead of on landing
{ const base = update; update = function (f, o, inp) {
  const mv = isSpec(f) && f.state === 'attack' && f.move;
  if (mv && mv.kAir && mv.kAir.ar != null && f.y > 0 && o && o.state === 'knock' && o.juggle && f.hitConnected && f.mf >= mv.startup + mv.active + mv.kAir.ar) { endMove(f); f.airAttacked = false; }
  return base.apply(this, arguments);
}; }
// hits in the air on someone in the air: clearly plus — the attack ends on the hit, both keep moving, they're nudged up a little (about 18 px)
{ const base = applyHit; applyHit = function (a, d, h) {
  const wasAir = d && d.state === 'knock' && d.juggle, r = base.apply(this, arguments);
  const mv = isSpec(a) && a.state === 'attack' && a.move;
  if (mv && r === 'hit' && a.y > 0 && wasAir && d.state === 'knock' && d.juggle && (mv.kAir || mv.kAirTech) && !(mv.kSeq && mv.kSeq.plainMid) && !h.launch && !h.bounce) {
    const vy0 = isFinite(d.vy) ? d.vy : 0; d.vy = Math.min(Math.max(vy0, -2) + 2, 4); d.vx = Math.sign(d.x - a.x || 1) * 0.4;
    if (mv.kAir) mv.active = Math.max(0, a.mf - mv.startup);
  }
  return r;
}; }
// a bounce move on someone already in a juggle: spiked straight down onto the floor on its first hit, and they bounce off it
{ const base = applyHit; applyHit = function (a, d, h) {
  const wasAir = d && d.state === 'knock' && d.juggle && d.y > 0, r = base.apply(this, arguments);
  const mv = isSpec(a) && a.state === 'attack' && a.move;
  if (mv && r === 'hit' && wasAir && (mv.bounce || mv.id === 'aMeteor') && d.state === 'knock' && d.kRefuseT !== game.frame && !spikeRefused(d, a)) {
    d.juggle = true; d.vy = -14; d.bounceOnLand = true; d.mBounced = true; d.kSkipLandB = !!h.bounce; d.vx = Math.sign(d.x - a.x || 1) * 0.6; d.kJugN = 0;
    a.hitCount = mv.multi || 1;
    if (mv.startup < 900) { mv.kLaunchCut = true; mv.active = Math.max(0, a.mf - mv.startup); mv.recovery = KLAUNCH_REC; if (mv.untilLand) mv.landT = Math.min(mv.landT || 4, 4); }
    if (a.y > 0) a.vy = Math.min(a.vy, -12);
  }
  return r;
}; }
// (a spike into the floor is a bounce: past the bounce limit it doesn't happen — they just fall)
function spikeRefused(d, a) { if (!isSpec(a) || d.kBounceT === game.frame || ((d.rises || '').split('B').length - 1) < bounceMax(d)) return false; popText(d.x, GROUND - d.y - 200, 'BOUNCE LIMIT', '205,205,220'); return true; }
// a bounce counts once (the hit counts it; touching the floor doesn't count it again)
{ const base = registerRise; registerRise = function (d, kind) { if (kind === 'B' && d.kSkipLandB) { d.kSkipLandB = false; d.kNoLandPop = true; return false; } return base.apply(this, arguments); }; }
// Kuro's Falling Moon Slash: just a mid (no knockdown, no lift), short recovery on a hit
const KFM_REC = 6, KFM_PLUS = 12;
{ const base = applyHit; applyHit = function (a, d, h) {
  const mv = isSpec(a) && a.state === 'attack' && a.move && a.move.kSeq && a.move.kSeq.plainMid && a.move, last = mv && a.hitCount >= (mv.multi || 1) - 1;
  const r = base.apply(this, arguments);
  if (mv && r === 'hit') {
    if (d.state === 'knock' && d.juggle) { d.vy = Math.min(isFinite(d.vy) ? d.vy : 0, 0); }
    if (last) { mv.active = Math.max(0, a.mf - mv.startup); mv.recovery = KFM_REC; if (d.state === 'hitstun') d.stun = Math.max(MIN_HITSTUN, KFM_REC + KFM_PLUS); }
  }
  return r;
}; }


// ---------- Mei: the staff's tip on the page's hit area ----------
// her hits are the page's boxes (hits.js no longer builds them from the old staff). While a hit is out (and in the three frames before it)
// her arms turn a little so the staff points through the box, and it stretches or shortens so its tip ends at the box's far end.
const MEI_ARM = ['a1u', 'a1l', 'a2u', 'a2l'];
function meiStaffFit(base, T, warm, T2) { // T: the box's far end, in pose space (from the hip): a small turn of both arms so the staff points at it (warm: last frame's turn, to start from)
  const cost = p => { const J = solve(p), [, , ux, uy] = staffLine(J, 0, null, false), dx = T[0] - J.h1[0], dy = T[1] - J.h1[1], q = dx * ux + dy * uy;
    let c = Math.abs(dx * uy - dy * ux) + (q < 4 ? (4 - q) * 2 : 0);
    if (T2) { const ex = T2[0] - J.h1[0], ey = T2[1] - J.h1[1]; c += 0.6 * Math.abs(ex * uy - ey * ux); } for (const k of MEI_ARM) c += Math.abs(p[k] - base[k]) * 0.04; return c; }; // (T2: and through the box's middle — the staff lies along the box)
  const search = (start, step0) => { let best = start, bc = cost(best);
    for (let step = step0; step >= 1; step /= 2) for (let it = 0; it < 24; it++) { let imp = false;
      for (const k of MEI_ARM) for (const d of [step, -step]) { const p = { ...best, [k]: best[k] + d }, c = cost(p); if (c < bc) { best = p; bc = c; imp = true; } } if (!imp) break; }
    return [best, bc]; };
  let [best, bc] = search({ ...base }, 32); // (from her own pose, wide steps…)
  if (warm) { const [b2, c2] = search(meiPlus(base, warm, 1), 8); if (c2 < bc) best = b2; } // (…or from last frame's answer, whichever lands better)
  return Object.fromEntries(MEI_ARM.map(k => [k, best[k] - base[k]]));
}
function meiStaffExt(P, T) { // how far the staff reaches past its usual length so the tip ends at T (shorter: down to just past her hand)
  const J = solve(P), [, b, ux, uy] = staffLine(J, 0, null, false), front = Math.hypot(b[0] - J.h1[0], b[1] - J.h1[1]);
  return clamp((T[0] - b[0]) * ux + (T[1] - b[1]) * uy, 2 - front, 220);
}
const meiPlus = (P, D, w) => { const Q = { ...P }; for (const k of MEI_ARM) Q[k] = P[k] + D[k] * w; return Q; };
function meiStaffTarget(f, mv) { // the box this frame (or the one about to come out)
  const hb = mv.hitbox; if (!hb) return null;
  const inWin = f.mf > mv.startup && f.mf <= mv.startup + mv.active, soon = !mv.kSeq && f.mf >= mv.startup - 2 && f.mf <= mv.startup;
  return inWin || soon ? hb : null;
}
// each tick: how much of the aim is on (on in three frames, off over six) and at which box; each drawn frame: the aim itself, for the pose shown
{ const base = update; update = function (f) {
  const r = base.apply(this, arguments);
  if (f && f.key === 'staff' && isSpec(f)) {
    const mv = f.state === 'attack' && f.move, S0 = f.kStaff, same = S0 && S0.mv === mv;
    const hb = mv && (mv.hitbox || (same && S0.hb) || (mv.kHits && mv.kHits[0] && mv.kHits[0].a)), end = mv ? mv.startup + mv.active : 0;
    if (mv && hb && f.mf <= end + 8) { // (the whole attack: the staff shortens or lengthens onto the box through the startup, stays on its tip through every hit, and goes back over 8 frames of recovery)
      const w = f.mf <= mv.startup ? clamp(f.mf / Math.max(1, mv.startup), 0.15, 1) : f.mf <= end ? 1 : 1 - (f.mf - end) / 8;
      f.kStaff = { mv, hb: hb.slice(), w, warm: same ? S0.warm : null }; }
    else if (S0) { S0.w -= 1 / 6; if (S0.w <= 0) f.kStaff = null; } }
  return r;
}; }
function meiStaffNow(f, pose) { // the pose with her arms turned onto the box, and the staff's reach
  const S = f.kStaff; if (!S || !(S.w > 0) || !pose) return null;
  const mv = f.state === 'attack' && f.move, hb0 = meleeBox(f, (mv && mv === S.mv && mv.hitbox) || S.hb), R = meiPowerReach(f) + ((mv && mv.meiReachPlus) || 0), /* (the staff is drawn out to the reach the blow really has: the box is capped at melee reach) */ hb = R && hb0[1] > 40 ? [hb0[0], hb0[1] + R, hb0[2], hb0[3]] : hb0, sc = f.ch.scale || 1, T = [(hb[1] - 6) / sc, (hb[2] + hb[3]) / 2 / sc - (f.hipUp || 0)], T2 = [(hb[0] + hb[1]) / 2 / sc, T[1]]; // (the box is in page pixels; her body is drawn at her scale)
  const delta = meiStaffFit(pose, T, S.warm, T2); S.warm = delta;
  return { pose: meiPlus(pose, delta, S.w), ext: meiStaffExt(meiPlus(pose, delta, 1), T) * S.w };
}
{ const base = staffExtAt; staffExtAt = function (f, mv) { return f && f.kNow && !(mv && mv.label === 'Windmill Swing') ? f.kNow.ext : base.apply(this, arguments); }; }
// the staff keeps its length: when the tip is pulled in to a close box, the rest of it runs back through her hands (a choked grip) —
// it never shrinks to a stub, and its far end stays on the box's tip
const MEI_STAFF_LEN = 190; let MEI_SHORT = false;
{ const base = staffLine; staffLine = function (J, ext, spinAngle) { const r = base.apply(this, arguments); if (!MEI_SHORT || ext == null || spinAngle != null) return r;
  const [, b, ux, uy] = r, h = J.h1, front = (b[0] - h[0]) * ux + (b[1] - h[1]) * uy, back = Math.max(30, MEI_STAFF_LEN - front);
  if (MEI_BUTT) return [b, [h[0] - ux * Math.max(30, back), h[1] - uy * Math.max(30, back)], -ux, -uy]; // (J and K: the butt end strikes — the staff runs back behind her, its tip trailing)
  return [[h[0] - ux * back, h[1] - uy * back], b, ux, uy]; }; }
// her kick buttons strike with the staff's butt end, the staff running back past her (her punch buttons lead with the tip)
const MEI_BUTT_L = new Set(['Butt Strike', 'Windmill Swing', 'Low Butt Strike']); let MEI_BUTT = false;
{ const base = drawFighter; drawFighter = function (f) {
  const now = f.key === 'staff' && meiStaffNow(f, f.pose); if (!now) return base.apply(this, arguments);
  const p0 = f.pose, mv = f.state === 'attack' ? f.move : null, sv = mv && { staffExt: mv.staffExt, spinStaff: mv.spinStaff, spinWind: mv.spinWind, speedUp: mv.speedUp, spin: mv.spin };
  if (mv) mv.speedUp = 0; // (no after-images of the old full-length, spinning staff behind her)
  f.pose = now.pose; f.kNow = now;
  if (mv) { mv.staffExt = mv.staffExt || 1; if (f.kStaff.w > 0.3 && mv.label !== 'Windmill Swing') { mv.spinStaff = null; mv.spinWind = null; mv.spin = null; } } // (no spinning round while the staff is on the box: it would be drawn mirrored)
  MEI_SHORT = true; MEI_BUTT = !!(mv && MEI_BUTT_L.has(mv.label)); try { return base.apply(this, arguments); } finally { MEI_SHORT = false; MEI_BUTT = false; f.pose = p0; f.kNow = null; if (mv) Object.assign(mv, sv); }
}; }


// ---------- hit boxes: the page's numbers are pixels, not scaled with the body (Tetsu is drawn 1.08×, Mei 0.94×; their boxes stay the page's) ----------
{ const base = boxOf; boxOf = function (f, hb) { if (!f || !isSpec(f) || f.ch.scale === 1) return base.apply(this, arguments); const s0 = f.ch.scale; f.ch.scale = 1; try { return base.apply(this, arguments); } finally { f.ch.scale = s0; } }; }
// ---------- body collision (the page's pushbox) ----------
// Kuro, Tetsu and Mei: a body 44 px wide (22 each side) and 70 px tall. Two bodies on the ground never come closer than that and keep their sides;
// whoever is moving into the other (attacking, dashing) is the one stopped, two still bodies share the push, and at a wall the other one is pushed
// out. A jump meets the body in the air (only a fighter whose feet are above the other's head may cross over); moves made to pass through (noPush) and launched or lying bodies don't push.
const SPEC_PUSH = { half: 22, h: 135, air: 135 }; // (the body box covers the whole body, feet to the top of the head: nobody walks through a fighter whose head is above their feet)
const specPair = (a, b) => isSpec(a) || isSpec(b);
const specMin = (a, b, sd) => (lbOn(a) || lbOn(b)) ? lbPairMin(a, b, sd) : (isSpec(a) ? bodyExt(a, sd) : 23 * a.ch.scale) + (isSpec(b) ? bodyExt(b, -sd) : 23 * b.ch.scale); // (how far each body reaches toward the other this frame — Kuro's from his limb boxes, see limb-boxes.js)
const specFree = f => f.hidden || (f.state === 'attack' && f.move && (f.move.noPush || f.move.id === 'counterVanish')) || ['knock', 'down', 'roll', 'broll', 'getup', 'ko', 'caught'].includes(f.state) || f.grabLock > 0;
const specMoving = f => f.state === 'attack' || f.state === 'dash';
const specPassing = f => f.hidden || ['knock', 'down', 'roll', 'broll', 'getup', 'ko', 'caught'].includes(f.state) || f.grabLock > 0 ||
  (f.state === 'attack' && f.move && (f.move.noPush || f.move.id === 'counterVanish' || f.move.air || f.move.kAir || (f.move.kSeq && f.move.kSeq.go === 'air'))); // (a jump, a move made to pass through, a launched body: it may end up on the other side — a dive or a rising strike lands back on its own)
{ const base = pushApart; pushApart = function (a, b) {
  if (!specPair(a, b) || a.state === 'knock' || b.state === 'knock') return base.apply(this, arguments); // (a launched body: the game's own rule — the juggle keeps its arc)
  const recent = game.sideF === game.frame - 1 && Math.abs(a.x - game.sideAx) + Math.abs(b.x - game.sideBx) < 100;
  const clearY = bodiesClearY(a, b); // (one is over the other's head: it may cross; otherwise a jump meets the body and stops at it)
  if (specFree(a) || specFree(b) || clearY) { if (specPassing(a) || specPassing(b) || clearY || !recent) game.side = Math.sign(b.x - a.x) || game.side || 1; game.sideF = game.frame; game.sideAx = a.x; game.sideBx = b.x; return; } // (crossing allowed: the side follows where they are; only off the ground: they keep their sides)
  const sd = (recent && game.side) || Math.sign(b.x - a.x) || a.facing, min = specMin(a, b, sd), gap = (b.x - a.x) * sd;
  if (gap < min) { const need = min - gap, ma = specMoving(a), mb = specMoving(b), wa = ma && !mb ? 1 : mb && !ma ? 0 : 0.5;
    a.x -= sd * need * wa; b.x += sd * need * (1 - wa);
    for (const [f, o, dir] of [[a, b, -sd], [b, a, sd]]) { const cl = clamp(f.x, WALL_L, WALL_R); if (cl !== f.x) { f.x = cl; o.x = clamp(cl - dir * min, WALL_L, WALL_R); } } } // (at the wall: the other one is pushed out)
  game.side = Math.sign(b.x - a.x) || sd; game.sideF = game.frame; game.sideAx = a.x; game.sideBx = b.x;
}; }
{ const base = bodyKeep; bodyKeep = function (a, b) { // (end of the frame: hits, pulls and move endings can't leave them inside each other or swapped)
  if (!specPair(a, b)) return base.apply(this, arguments);
  if (specFree(a) || specFree(b) || bodiesClearY(a, b) || !game.side || Math.abs(a.x - game.sideAx) + Math.abs(b.x - game.sideBx) > 100) return;
  const min = specMin(a, b, game.side), gap = (b.x - a.x) * game.side; if (gap >= min - 0.5) return;
  const need = min - gap, ma = specMoving(a), mb = specMoving(b), wa = ma && !mb ? 1 : mb && !ma ? 0 : 0.5;
  a.x -= game.side * need * wa; b.x += game.side * need * (1 - wa);
  for (const [f, o, dir] of [[a, b, -game.side], [b, a, game.side]]) { const cl = clamp(f.x, WALL_L, WALL_R); if (cl !== f.x) { f.x = cl; o.x = clamp(cl - dir * min, WALL_L, WALL_R); } }
  game.sideAx = a.x; game.sideBx = b.x;
}; }
// ---------- build them ----------
for (const key of Object.keys(SPEC_CFG)) { specBuild(key); Object.assign(CHARS[key], { chipFn: specChip, dmgFn: specDmg }); }
KURO_FOLLOW.addHeights();
