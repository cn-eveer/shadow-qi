'use strict';
/* ================= input ================= */
const MAPS = {
  p1: { left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', lp: 'KeyU', hp: 'KeyI', lk: 'KeyJ', hk: 'KeyK', charge: 'KeyP', sp: 'KeyO', grab: 'KeyL' }, // (sp: O is Punch + Kick in one key — the power-up, the tackle and the supers)
};
const ALT = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' };
const ALT2 = { up: 'Space' }; // Space jumps too
const GAME_KEYS = new Set([...Object.values(MAPS.p1), ...Object.values(ALT), 'Space']);
const BTN_ORDER = ['hp','lp','hk','lk'];
const EMPTY = Object.freeze({ h: 0, down: false, up: false, btn: null, sup: false, grab: false, ff: false, ffNow: false, bb: false, bbNow: false, dashTap: 0, charge: false });
// a phone or tablet (touch controls, landscape) rather than a computer with a keyboard
const IS_MOBILE = (() => { try { return /Android|iPhone|iPad|iPod|Mobile|Silk/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) /* (an iPad calls itself a Mac) */ || (matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0); } catch (e) { return false; } })();
const keys = new Set(), pressed = new Set(), pressT = {}; // pressT: real tick of each key press (keeps counting through hit pauses)
class Human {
  constructor(map) { this.m = map; this.reset(); }
  reset() { this.held = null; this.lastP = -99; this.lastK = -199; this.tapDir = 0; this.tapT = -99; this.ffDir = 0; this.ffT = -99; this.bfT = -99; this.lastJ = -99; this.lastKk = -199; this.lastLp = -99; this.lastHp = -199; }
  consume() { this.held = null; }
  consumeIf(t) { if (this.held && this.held.t === t) this.held = null; }
  read(f, frame, o) {
    const m = this.m, k = c => keys.has(m[c]) || keys.has(ALT[c]) || keys.has(ALT2[c]), toward0 = Math.sign(o.x - f.x) || f.facing;
    const h = (k('right') ? 1 : 0) - (k('left') ? 1 : 0);
    // double tap: the same direction pressed twice within 14 frames
    for (const [c, dir] of [['left', -1], ['right', 1]]) {
      if (!pressed.has(m[c]) && !pressed.has(ALT[c])) continue;
      if (dir === toward0 && this.lastTap && this.lastTap.dir === -toward0 && frame - this.lastTap.t <= 16) this.bfT = frame; // ← then → (back, then toward them)
      if (this.tapDir === dir && frame - this.tapT <= 14) { this.ffDir = dir; this.ffT = frame; this.tapT = -99; }
      else { this.tapDir = dir; this.tapT = frame; }
      this.lastTap = { dir, t: frame };
    }
    const toward = toward0;
    const tap = this.lastTap && frame - this.lastTap.t <= 6 ? this.lastTap.dir : 0;
    const ff = this.ffDir === toward && frame - this.ffT <= 12, bb = this.ffDir === -toward && frame - this.ffT <= 18; // (← ← then → + button: a little longer to fit the → in)
    let btn = null;
    for (const b of BTN_ORDER) if (pressed.has(m[b])) { btn = b; break; }
    const spKey = pressed.has(m.sp); if (spKey && !btn) btn = 'hp'; // (O: both buttons at once)
    const grabKey = pressed.has(m.grab); if (grabKey && !btn) btn = 'lp'; // (L: the grab, the same as U + I)
    if (btn) {
      // Punch + Kick only counts as "together" if the real key presses were close, even across a hit pause
      if (pressed.has(m.lp) || pressed.has(m.hp)) this.lastP = Math.max(pressed.has(m.lp) ? pressT[m.lp] : -999, pressed.has(m.hp) ? pressT[m.hp] : -999);
      if (pressed.has(m.lk) || pressed.has(m.hk)) this.lastK = Math.max(pressed.has(m.lk) ? pressT[m.lk] : -999, pressed.has(m.hk) ? pressT[m.hk] : -999);
      if (pressed.has(m.lp)) this.lastLp = pressT[m.lp]; if (pressed.has(m.hp)) this.lastHp = pressT[m.hp];
      if (pressed.has(m.lk)) this.lastJ = pressT[m.lk]; if (pressed.has(m.hk)) this.lastKk = pressT[m.hk];
      // (grab: U + I, counted only on the frame a punch is pressed: the old press times stay behind, and a kick pressed later must not read them as a new grab)
      // Punch + Kick within 4 frames of each other = super; ← → then J + K together = Hohen's fusion
      this.held = { btn, sup: spKey || Math.abs(this.lastP - this.lastK) <= 4, grab: grabKey || !spKey && (pressed.has(m.lp) || pressed.has(m.hp)) && Math.abs(this.lastLp - this.lastHp) <= 4 && Math.abs(this.lastP - this.lastK) > 4, fuse: Math.abs(this.lastJ - this.lastKk) <= 4 && frame - this.bfT <= 20, bf: frame - this.bfT <= 20, ff, bb, t: frame }; // (bf: ← then → before the button)
    }
    // a press stays buffered for a few frames, so a punish can be entered during guard stun
    const hb = this.held && frame - this.held.t <= 5 ? this.held : null;
    return { held: { lp: k('lp'), hp: k('hp'), lk: k('lk'), hk: k('hk') }, h, down: k('down'), up: k('up'), upPress: pressed.has(m.up) || pressed.has(ALT.up) || pressed.has(ALT2.up), btn: hb ? hb.btn : null, sup: hb ? hb.sup : false, grab: hb ? !!hb.grab : false, fuse: hb ? !!hb.fuse : false, bf: hb ? !!hb.bf && !hb.fuse : false, ff: hb ? hb.ff : false, bb: hb ? hb.bb : false, bt: hb ? hb.t : -1,
      ffNow: this.ffDir === toward && frame - this.ffT <= 2, bbNow: this.ffDir === -toward && frame - this.ffT <= 2, tap, charge: keys.has(m.charge), downTap: pressed.has(m.down) || pressed.has(ALT.down), /* (a ↓ that was pressed during a hit pause and let go again: `pressed` survives the pause, `keys` does not — Tetsu's cancel reads it) */
      dashTap: this.ffT === frame ? (this.ffDir === toward ? 1 : -1) : 0 }; // the second tap itself: dash forward or roll back
  }
}

/* ================= CPU ================= */
function threatOfLowDummy() {}
// a low is coming (guard crouching)? judged like the hit itself (heightClass): anything else is guarded standing
const isOvhAtk = o => !!(o && o.state === 'attack' && o.move && (o.y > 12 || o.move.meteor || o.move.overhead || (typeof heightOfLabel === 'function' && heightOfLabel(o.key, o.move.label) === 'ovh'))); // (an overhead — from the air or from above: a crouching guard doesn't stop it, so the guard stays standing)
const isLowAtk = o => !isOvhAtk(o) && (golemLowAtk(o) || !!(o && o.state === 'attack' && o.move && (o.move.hitbox ? heightClass(o.move, boxOf(o, o.move.hitbox)) === 'low' : o.move.height ? o.move.height === 'low' : (!o.move.midHit && (o.move.low || fromAbove(o.move) || rising(o.move) || /low|Low|slide|Sweep|sweep|Belly/.test(o.move.pose || ''))))) ||
  nearestProjLow(o)); // (a shockwave along the floor, a shot at the feet, a launcher, a drop from above: all lows now — guarded crouching) (midHit: a kick button that throws or punches at body height — not a low)
function nearestProjLow(o) { // guard at the height of whichever of their projectiles reaches you first (a low one further back can wait: stand for the mid in front of it)
  const t = o && other(o); let best = null, bd = Infinity;
  for (const p of projs) { if (p.owner !== o || p.type === 'decoy' || p.type === 'guardShadow') continue;
    const b = projBox(p), d = t ? Math.max(0, b.x0 - t.x, t.x - b.x1) : 0; if (d < bd) { bd = d; best = p; } }
  return !!best && (best.h ? heightClass({ ...best.h, height: fixedHeight(best.owner, best.h, projBox(best), t) }, projBox(best)) : (best.low ? 'low' : 'mid')) === 'low' && !fromAbove(best.h || best);
}
function threatOf(f, o) {
  const dist = Math.abs(o.x - f.x), gt = golemThreat(f, o); if (gt) return gt; // (the golem's blow)
  // an attack on its way: from its first frame (wind-up and tell included — a technique's box only appears when it strikes), as far as the game's own guard reaches
  if (o.state === 'attack' && o.move && (o.move.startup < 900 ? o.mf <= o.move.startup + (o.move.active || 0) : !!o.move.hitbox) && dist < (o.key === 'psychic' ? LYRA_FAR : 280) && !(o.move.walkAway && o.mf <= o.move.startup))
    return { key: 'm' + o.serial, kind: o.y > 0 ? 'air' : isLowAtk(o) ? 'low' : (o.move.height === 'high' || (!o.move.height && o.move.high)) ? 'high' : 'mid' };
  if (o.state === 'jump' && dist < 200 && o.vx !== 0 && Math.sign(o.vx) === Math.sign(f.x - o.x))
    return { key: 'j' + o.jumpSerial, kind: 'air' };
  for (const p of projs) {
    if (p.owner !== o || p.dead || p.hold || p.type === 'decoy' || p.type === 'guardShadow') continue;
    if (p.type === 'beam' || p.type === 'flame') return { key: 'p' + p.id, kind: 'proj' };
    if (Math.sign(f.x - p.x) === Math.sign(p.vx) && Math.abs(p.x - f.x) < 240) return { key: 'p' + p.id, kind: 'proj' };
  }
  return null;
}
// CPU difficulty: how fast it reacts, how often it guards, how often it thinks, how often it goes for combos and punishes,
// and how hard it hits (CPU vs CPU always plays its own way)
const DIFFS = {
  easy: { react: [26, 44], block: 0.45, think: [60, 100], combo: 0.25, punish: 0.1, dmg: 0.8 },
  medium: { react: [8, 18], block: 0.85, think: [32, 72], combo: 1, punish: 0.35, dmg: 1 },
  hard: { react: [5, 10], block: 0.92, think: [16, 36], combo: 1.8, punish: 0.65, dmg: 1.15 },
  hell: { react: [2, 6], block: 0.96, think: [10, 24], combo: 2.6, punish: 0.9, dmg: 1.3 },
};
const DIFF_ORDER = ['easy', 'medium', 'hard', 'hell'], DIFF_NAMES = { easy: ['Easy', 'かんたん'], medium: ['Medium', 'ふつう'], hard: ['Hard', 'むずかしい'], hell: ['Hell', '地獄'] };
const dif = () => DIFFS[game.diff] || DIFFS.medium;
const cpuP = (p, watchP) => game.watch ? watchP : Math.min(0.95, p * dif().combo); // chance of going for a combo route
// how many frames late it may be and still go for a punish (a slower CPU only punishes the big openings)
const PUNISH_SLACK = { easy: 9, medium: 5, hard: 4, hell: 2 };
const punishSlack = () => game.watch ? 1 : (PUNISH_SLACK[game.diff] ?? 2);

/* ---- frame data, read live from the fight ---- */
// frames until f can act again (0: free now; 99: busy for a long, unknown time — in the air, knocked down…)
function busyLeft(f) {
  switch (f.state) {
    case 'stand': case 'crouch': case 'guard': case 'charge': return 0;
    case 'attack': { const mv = f.move; if (!mv || mv.startup >= 900 || mv.recovery >= 90) return 99;
      let n = (f.pre || 0) + mv.startup + (mv.active || 0) + mv.recovery - f.mf;
      if (f.guardLagUntil > game.frame && (!mv.normal || mv.fiveEnder) && f.y <= 0) n = Math.max(n, f.guardLagUntil - game.frame); // (a guarded technique: stuck until its opening is over)
      return Math.max(0, n); }
    case 'blockstun': case 'hitstun': case 'gbreak': return Math.max(0, (f.stun || 0) - f.st);
    case 'recover': return Math.max(0, (f.ch.recoverT || 12) - f.st);
    case 'land': return Math.max(0, (f.landT || 0) - f.st);
    case 'dash': return Math.max(0, 14 - f.st);
    case 'bdash': return Math.max(0, 12 - f.st);
    default: return 99;
  }
}
// who acts first once both are done: + = f (the attacker) is ahead
const advOf = (f, o) => busyLeft(o) - busyLeft(f);
const TOK_KEY = { lp: 'U', hp: 'I', lk: 'J', hk: 'K' };
// a normal's frames: 発生 (from the press to its first hitting frame), reach (px forward, from where he stands, to the far edge of the blow)
function normalInfo(f, btn, down) {
  const kind = btn[1], str = btn[0] === 'h' ? 1 : 0, mv = normalMove(f.ch, kind, str, down ? 'c' : 's'); if (!mv) return null;
  const fr = (f.ch.frames || {})[(down ? 'd' : '') + TOK_KEY[btn]], S = isSpec(f) && specOf(f), e = S && S.KN[(down ? 'd' : '') + TOK_KEY[btn]];
  const far = e && e.a ? e.a[1] : mv.hitbox ? mv.hitbox[1] + (mv.stepIn ? 30 : 0) + (mv.lunge ? 40 : 0) : f.key === 'gunman' ? 280 : 0;
  return { inp: { btn, down: !!down }, su: (fr && fr.su) || ((mv.pre || 0) + mv.startup + 1 + (f.ch.normalPre || 0)), reach: far * f.ch.scale,
    dmg: mv.dmg || 0, launch: !!mv.launch, kd: !!mv.kd, blk: fr && fr.blk != null ? fr.blk : (mv.blockAdv ?? mv.advBlock ?? -10), cx: mv.kCx || null, high: mv.height === 'high' || (!mv.height && !!mv.high), low: mv.height === 'low' || !!mv.low };
}
// Kuro's, Tetsu's and Mei's techniques and supers (the page's numbers): what they do, how fast, how far
const SLOT_INP = { fP: { btn: 'lp', ff: true }, fPH: { btn: 'hp', ff: true }, fK: { btn: 'lk', ff: true }, fKH: { btn: 'hk', ff: true }, bP: { btn: 'lp', bb: true }, bPH: { btn: 'hp', bb: true }, bK: { btn: 'lk', bb: true }, bKH: { btn: 'hk', bb: true } };
function specTechs(f) {
  const S = specOf(f), out = [], fr = f.ch.frames || {};
  const add = (id, inp, cost) => { const q = KSEQ[id]; if (!q || !q.hits || !q.hits.length || SPEC_PARRY[id]) return;
    const h0 = q.hits[0], su = (fr[id] && fr[id].su) || h0.su + 1, travel = q.go === 'dash' ? Math.min(q.travel || 0, 220) : Math.min(q.travel || 0, 120);
    out.push({ id, inp, su, reach: (h0.a[1] + travel) * f.ch.scale, dmg: q.hits.reduce((s, h) => s + (h.dmg || 0), 0), launch: q.eff === 'launch' || q.eff === 'bounce', kd: q.eff === 'kd',
      blk: q.blk != null ? q.blk : -20, hit: q.hit, cost: cost || 0, follow: f.key === 'ninja' && typeof KURO_FOLLOW !== 'undefined' ? KURO_FOLLOW[id] || null : null }); };
  for (const [slot, id] of Object.entries(f.ch.sp || {})) if (id && SLOT_INP[slot]) add(id, SLOT_INP[slot]);
  for (const [btn, id] of Object.entries(f.ch.spBF || {})) add(id, { btn, bf: true });
  if (S.sup[2]) add(S.sup[2], { btn: 'hp', sup: true, bb: true }, 200);
  if (S.sup[3]) add(S.sup[3], { btn: 'hp', sup: true, ff: true }, 300);
  return out;
}
// everything it can punish with, cached per fighter form (Tanaka's spirits change his moves)
const PUNISH_CACHE = new WeakMap();
function punishList(f) {
  let L = PUNISH_CACHE.get(f.ch); if (L) return L;
  L = [];
  for (const btn of ['lp', 'hp', 'lk', 'hk']) for (const down of [false, true]) { const n = normalInfo(f, btn, down); if (n && n.reach > 0) L.push(n); }
  if (isSpec(f)) for (const t of specTechs(f)) L.push(t);
  PUNISH_CACHE.set(f.ch, L); return L;
}
// the best attack that lands inside an opening of `gap` frames at this distance: a launcher (a juggle follows), else the hardest hit
function pickPunish(f, o, gap, dist) {
  const slack = punishSlack(), best = [];
  for (const c of punishList(f)) {
    if (c.su + slack > gap || c.reach + 22 < dist) continue;
    if (c.cost && f.meter < c.cost) continue;
    const v = c.dmg + (c.launch ? 110 : 0) + (c.kd ? 15 : 0) + (c.cost ? (game.watch || dif().combo > 1 ? 40 : -60) : 0);
    best.push([v, c]);
  }
  if (!best.length) return null;
  best.sort((a, b) => b[0] - a[0]);
  return best[0][1];
}
// each fighter's own strings, from his string table (button by button: 'dhk' is ↓ + K), with the frames of every hit
const STR_CACHE = new WeakMap();
function cpuStrings(f) {
  let L = STR_CACHE.get(f.ch); if (L) return L;
  L = []; const fr = f.ch.frames || {};
  const walk = (start, mv, toks, hits, depth) => {
    const ch = mv && mv.chain, keys = ch ? Object.keys(ch) : [];
    if (toks.length) L.push({ start, toks: toks.slice(), hits: hits.slice(), last: hits[hits.length - 1] });
    if (depth >= 5) return;
    for (const k of keys) { let nm = null; try { nm = chainMove(ch[k], f); } catch (e) { nm = null; }
      if (!nm || nm.air || nm.jug || nm.manualY && f.key === 'gunman') continue;
      const e = fr['$' + ch[k]], blk = e && e.blk != null ? e.blk : (nm.blockAdv ?? nm.advBlock ?? -10);
      walk(start, nm, [...toks, k], [...hits, { id: ch[k], blk, gap: !!nm.guardGap, launch: !!nm.launch && !nm.bounce, bounce: !!nm.bounce, kd: !!nm.kd, dmg: nm.dmg || 0, cx: nm.kCx || null, low: !!nm.low }], depth + 1); }
  };
  for (const btn of ['lp', 'lk', 'hp', 'hk']) { const mv = normalMove(f.ch, btn[1], btn[0] === 'h' ? 1 : 0, 's'); if (mv && mv.chain) walk({ btn, down: false }, mv, [], [], 0); }
  STR_CACHE.set(f.ch, L); return L;
}
// the block advantage of the hit a string button would bring out next (null: not a string hit)
function nextHitBlk(f, mv, tok) {
  const id = mv && mv.chain && mv.chain[tok]; if (!id) return null;
  const e = (f.ch.frames || {})['$' + id]; if (e && e.blk != null) return { blk: e.blk, gap: false };
  let nm = null; try { nm = chainMove(id, f); } catch (e2) { return null; }
  return nm ? { blk: nm.blockAdv ?? nm.advBlock ?? -10, gap: !!nm.guardGap } : null;
}
// how well it reads the frames (stops an unsafe string when guarded, guards when it's behind): Easy often doesn't
const SMART = { easy: 0.25, medium: 0.55, hard: 0.65, hell: 0.75 };
const smart = () => game.watch ? 0.85 : (SMART[game.diff] ?? 0.75);
// Kuro's sample combos were made for his old multi-hit techniques: he combos from what lands instead
const useRoutes = f => true; // (every fighter plays the sample combos now, Kuro too)
// out of a normal that connected (Kuro, Tetsu, Mei): a super on a hit when the meter is there, else a technique that launches or knocks down;
// on a guard, only a technique that is safe (or a little plus) — pressure
function pickCancel(f, o, mv, hit, dist) {
  const T = punishList(f).filter(c => c.id && c.reach + 22 >= dist && !(c.cost && f.meter < c.cost));
  if (hit) {
    if (!(Math.random() < cpuP(0.55, 0.8))) return null;
    const sup = T.filter(c => c.cost).sort((a, b) => b.dmg - a.dmg)[0];
    if (sup && (mv.kCx === 'super' || mv.kCx === 'tech') && Math.random() < (o.hp < 350 ? 0.8 : 0.4)) return sup;
    if (mv.kCx !== 'tech') return null;
    const L = T.filter(c => !c.cost && (c.launch || c.kd || c.follow)); if (!L.length) return null;
    L.sort((a, b) => (b.dmg + (b.launch ? 60 : 0) + (b.follow ? 30 : 0)) - (a.dmg + (a.launch ? 60 : 0) + (a.follow ? 30 : 0)));
    return L[Math.random() < 0.7 ? 0 : Math.random() * L.length | 0];
  }
  if (mv.kCx !== 'tech' || !(Math.random() < (game.watch ? 0.3 : 0.25 * smart()))) return null;
  const L = T.filter(c => !c.cost && c.blk >= -2); return L.length ? L[Math.random() * L.length | 0] : null;
}
// the chance it keeps (or goes straight to) its guard once it is already guarding a string or pressure
const guardP = () => game.watch ? 0.85 : Math.min(0.97, dif().block + 0.1);
// a string for a juggle (Kuro, Tetsu, Mei): within the combo's limits — no launch past the second, no bounce past the second
function juggleString(f, o) {
  const rs = o.rises || '', nL = rs.split('L').length - 1, nB = rs.split('B').length - 1;
  const L = cpuStrings(f).filter(s => !s.hits.some(h => (h.launch && nL >= LIFT_MAX) || (h.bounce && nB >= BOUNCE_MAX)));
  if (!L.length) return null;
  const val = s => s.hits.reduce((a, h) => a + h.dmg, 0) + (s.hits.some(h => h.launch || h.bounce) ? 60 : 0) + (s.last.kd ? 20 : 0);
  L.sort((a, b) => val(b) - val(a));
  return L[Math.random() * Math.min(3, L.length) | 0];
}
// Mei's staff range: where her U and I reach but most answers don't
const meiReach = f => { const u = normalInfo(f, 'lp', false), i = normalInfo(f, 'hp', false), x = f.kAwake > 0 ? 50 : 0; return { u: (u ? u.reach : 140) + x, i: (i ? i.reach : 200) + x }; }; // (powered up: 50 px more)
// Tanaka's plan. As himself: calls a spirit from a distance, throws pens and staplers from afar, comes in with the rush, the dogeza and the cards, and hits and runs up close.
// The angel fights from mid range (rays, the dive, the ascension) and prefers I and K up close, since they heal him. The devil rushes in: lunges, the chain, the crawl, and the grab up close.
function tanakaPlan(f, o, dist, r) {
  const ps = f.ch.possess, air = o.y > 40, far = dist > 420, mid = dist > 160;
  if (o.key === 'psychic' && dist > 170) { // Lyra casts from across the stage and never backs away: close the distance with the dive, the ascension and the glide (or the devil's lunge and chain), then fight up close
    if (ps === 'angel') return r < 0.3 ? { btn: 'lk', bb: true, fwdHold: true } : r < 0.52 ? { btn: 'hk', ff: true } : r < 0.66 ? { btn: 'lk', ff: true } : r < 0.78 ? { btn: 'lk', bb: true } : r < 0.9 ? { dash: 1 } : { walk: 1 };
    if (ps) return r < 0.3 ? { btn: 'lk', bb: true, fwdHold: true } : r < 0.5 ? { btn: 'lp', ff: true } : r < 0.66 ? { btn: 'lk', ff: true } : r < 0.8 ? { btn: 'hp', ff: true } : r < 0.92 ? { dash: 1 } : { walk: 1 };
    return r < 0.3 ? { btn: 'lk', ff: true } : r < 0.5 ? { btn: 'hk', ff: true } : r < 0.65 ? { btn: 'lp', ff: true } : r < 0.85 ? { dash: 1 } : { walk: 1 };
  }
  if (!ps) {
    if (dist > 200 && r < 0.12 && !(f.possT > 0)) return { btn: r < 0.07 ? 'hp' : 'hk', bb: true }; // a spirit takes him: the angel (← ← + I) or the devil (← ← + K)
    if (far) return r < 0.26 ? { btn: 'lp', down: true } : r < 0.42 ? { btn: 'lk', down: true } : r < 0.56 ? { btn: 'lp', ff: true } : (r < 0.7 && f.meter < 100) ? { chargeMP: rnd(40, 100) | 0 } : r < 0.82 ? { dash: 1 } : { walk: 1 };
    if (dist > 200) return r < 0.14 ? { btn: 'hk', ff: true } : r < 0.27 ? { btn: 'lk', ff: true } : r < 0.37 ? { btn: 'lk', ff: true, down: true } : r < 0.45 ? { btn: 'lk', bb: true, down: true } : r < 0.55 ? { btn: 'lp', bb: true } : r < 0.64 ? { btn: 'lp', ff: true }
      : r < 0.72 ? { btn: 'lp', down: true } : r < 0.78 ? { btn: 'lk', down: true } : r < 0.9 ? { dash: 1 } : { walk: 1 };
    if (mid) return r < 0.18 ? { btn: 'hk', ff: true } : r < 0.34 ? { btn: 'lk', bb: true } : r < 0.46 ? { btn: 'lk', ff: true } : r < 0.56 ? { btn: 'hp', ff: true } : null;
    return r < 0.12 ? { btn: 'lk', bb: true } : r < 0.2 ? { btn: 'hp', ff: true } : r < 0.3 ? { dash: -1 } : null; // close: hit and run
  }
  if (ps === 'angel') {
    if (air && dist < 300 && r < 0.3) return { btn: 'lk', bb: true, up: true }; // Ascending Gaze at someone in the air
    if (far) return r < 0.25 ? { btn: 'lk', bb: true } : r < 0.4 ? { btn: 'lk', bb: true, fwdHold: true } : r < 0.55 ? { btn: 'lk', ff: true } : r < 0.7 ? { dash: 1 } : { walk: 1 };
    if (mid) return r < 0.2 ? { btn: 'lk', bb: true, fwdHold: true } : r < 0.34 ? { btn: 'hk', ff: true } : r < 0.46 ? { btn: 'lk', bb: true } : r < 0.56 ? { btn: 'lk', ff: true } : r < 0.64 ? { btn: 'hp', ff: true } : r < 0.72 ? { btn: 'lk', bb: true, down: true } : r < 0.82 ? { dash: 1 } : { walk: 1 };
    return r < 0.3 ? { btn: 'hp' } : r < 0.5 ? { btn: 'hk' } : r < 0.6 ? { dash: -1 } : null; // close: I and K heal him
  }
  if (far) return r < 0.3 ? { dash: 1 } : r < 0.5 ? { btn: 'lp', ff: true } : r < 0.62 && f.meter < 100 ? { chargeMP: rnd(40, 100) | 0 } : { walk: 1 }; // the devil (and the double)
  if (mid) return r < 0.2 ? { btn: 'lk', bb: true, fwdHold: true } : r < 0.34 ? { btn: 'lp', ff: true } : r < 0.46 ? { btn: 'hp', ff: true } : r < 0.58 ? { btn: 'lk', ff: true } : r < 0.66 ? { btn: 'hk', ff: true } : r < 0.74 ? { btn: 'lk', ff: true, down: true } : r < 0.82 ? { btn: 'lk', bb: true, up: true } : { dash: 1 };
  return r < 0.18 ? { btn: 'hk', bb: true } : r < 0.3 ? { btn: 'hk', ff: true } : r < 0.4 ? { btn: 'lk', bb: true, down: true } : null; // close: the grab, the hook, the sweep
}
// Jesse's plan: a gunslinger. Empty or reloading he keeps away and answers with what needs no bullets (Dynamite, Showdown); otherwise he fights from range —
// the fan, the heavy shots, the dynamite, the dance — backs away when they come close, and uses the sky shot and the backflip to get out
function jessePlan(f, o, dist, r) {
  const air = o.y > 40;
  if (typeof jesseCpu === 'function' && isSpec(f)) { const jc = jesseCpu(f, o, dist, r); if (jc) return jc; } // (jesse-style.js: zoning, Dead-Eye, supers, the sky shot on a jump)
  if (f.ch.ammo && (f.reloadT > 0 || f.ammo <= 0)) { // out of bullets (he has no ammo limit any more)
    if (dist < 170) return r < 0.34 ? { btn: 'hk', bb: true } : r < 0.55 ? { btn: 'lp', bb: true } : r < 0.75 ? { dash: -1 } : { walk: -1 };
    return r < 0.3 ? { btn: 'lp', bb: true } : r < 0.5 ? { walk: -1 } : null;
  }
  if (air && dist < 260 && r < 0.4) return { btn: 'hp', down: true }; // the sky shot at someone in the air
  if (dist < 150) return r < 0.2 ? { btn: 'lk', bb: true } : r < 0.34 ? { btn: 'hp', down: true } : r < 0.46 ? { btn: 'hk', bb: true } : r < 0.58 ? { btn: 'hp', ff: true } : r < 0.7 ? { dash: -1 } : r < 0.82 ? { btn: 'lp', chain: ['lp', 'lp', 'hk'] } : null;
  if (dist < 300) return r < 0.16 ? { btn: 'lp', bb: true } : r < 0.3 ? { btn: 'hk', bf: true } : r < 0.42 ? { btn: 'hp', ff: true } : r < 0.54 ? { btn: 'hp', bb: true } : r < 0.64 ? { btn: 'hk' } : r < 0.72 ? { btn: 'hp' } : r < 0.8 ? { btn: 'lk', ff: true } : r < 0.9 ? { walk: -1 } : null;
  return r < 0.2 ? { btn: 'lp', ff: true } : r < 0.32 ? { btn: 'hk', ff: true } : r < 0.44 ? { btn: 'lk', ff: true } : r < 0.55 ? { btn: 'hp', bb: true } : r < 0.66 ? { btn: 'hk', bf: true } : r < 0.76 ? { btn: 'hk' } : r < 0.84 ? { btn: 'hp' } : r < 0.92 ? { walk: 1 } : { walk: -0.5 };
}
class CPU {
  constructor() { this.reset(); }
  reset() { this.plan = {}; this.next = 0; this.def = null; this.threatKey = null; this.reactAt = 0; this.chargeUntil = 0; this.cancelTried = false; this.punishKey = null; }
  read(f, frame, o) { // (Jesse reloading doesn't shoot: he backs off and guards, and only throws Dynamite, counters with Showdown or goes for High Noon)
    if (f.reloadT > 0) { this.route = null; this.chainSeq = null; }
    if (f.state === 'hitstun' && f.y <= 0) { // in a ground combo it may hold its guard, to stop a slow next attack (GUARD_BACK; decided once per combo)
      if (this.mcFor !== f.comboSerial) { this.mcFor = f.comboSerial; this.mcGuard = Math.random() < (game.watch ? 0.6 : dif().block); }
      if (this.mcGuard) return { ...EMPTY, h: -(golemGuardDir(f, o) || Math.sign(o.x - f.x) || f.facing), down: isLowAtk(o) };
    }
    const out = this.think(f, frame, o);
    if (f.reloadT > 0 && out.btn && !out.sup && !(out.bb && (out.btn === 'lp' || out.btn === 'hk'))) Object.assign(out, { btn: null, ff: false, down: false, h: -(Math.sign(o.x - f.x) || f.facing) });
    return out;
  }
  think(f, frame, o) {
    const out = { h: 0, down: false, up: false, btn: null, sup: false, ff: false, bb: false, charge: false };
    if (f.state === 'stunned' && f.stunKind === 'held' && o.golem && o.golem.hold) { // held by the golem: now and then the CPU breaks it with J + K, inside the first GOLEM_ESCAPE frames
      if (this.heldFor !== o.golem.hold) { this.heldFor = o.golem.hold; this.escAt = Math.random() < (game.watch ? 0.7 : 0.55) ? frame + 2 + (Math.random() * (GOLEM_ESCAPE - 6) | 0) : null; }
      if (this.escAt != null && frame >= this.escAt && frame < this.escAt + 4) return { ...out, held: { lp: false, hp: false, lk: true, hk: true } };
      return out;
    }
    const dx = o.x - f.x, dist = Math.abs(dx), fwd = Math.sign(dx) || f.facing, N = f.key === 'ninja', gdir = golemGuardDir(f, o) || fwd; // (gdir: which way to guard — toward the golem when it is the one attacking, else toward the alchemist)
    if (f.state === 'down' && !f.ko) { // roll away or get up
      if (this.wakeFor !== f.kdSerial) { this.wakeFor = f.kdSerial; const r = Math.random(); this.wakeRoll = r < 0.22 ? -fwd : r < 0.34 ? fwd : 0; this.wakeAtk = Math.random() < 0.15; }
      if (this.wakeRoll && f.st >= 20) out.tap = this.wakeRoll;
      return out;
    }
    if (f.state === 'getup') {
      if (!this.wakeAtk) { out.h = -fwd; this.guardUntil = Math.max(this.guardUntil || 0, frame + (Math.random() < 0.8 ? 16 : 0)); } // (up on their feet with the guard ready: there is hardly any protection any more)
      if (this.wakeAtk && f.st >= 8) { this.wakeAtk = false; out.btn = N ? 'lp' : 'hp'; out.down = !N; }
      return out;
    }
    if (this.route) { // playing a combo route: one of the fighter's sample combos
      const r = this.route, next = r.steps[r.i];
      if (!r.last) r.last = frame;
      const hurt = f.state === 'hitstun' || f.state === 'knock' || f.state === 'down' || f.state === 'getup' || f.state === 'gbreak' || f.state === 'stunned' || f.state === 'blockstun' || f.state === 'slashed';
      const blocked = r.i > 0 && o.state === 'blockstun' && !(next && next.when === 'follow');
      const launchedInstead = next && next.when === 'follow' && o.state === 'knock' && o.juggle; // the charge uppercut hit: juggle it freely instead
      if (blocked && f.state === 'attack' && f.move && f.move.follow && f.move.id === 'shadowCharge' && !r.switched) { // guarded: switch to a Shadow Ambush combo
        const alts = DEMOS[f.key].filter(d => d.steps.some(st => st.when === 'follow'));
        if (alts.length) { const d = alts[Math.random() * alts.length | 0], k = d.steps.findIndex(st => st.when === 'follow');
          Object.assign(r, { name: d.name, steps: d.steps, i: k, i0: k - 1, wait: null, last: frame, shown: false, switched: true }); return out; }
      }
      const under = f.state !== 'attack' && f.y <= 0 && r.kind !== 'counter' && r.kind !== 'parry' && !(next && (next.when === 'guard' || next.when === 'punish')) && o.state === 'attack' && threatOf(f, o); // (their attack is coming and it isn't attacking yet: guard it first)
      if (!next || hurt || blocked || launchedInstead || under || frame - r.last > 160 || (r.i > r.i0 && o.state === 'down' && next.when !== 'ground')) this.route = null;
      else {
        const i0 = r.i;
        comboStep(f, o, r.steps, r, out);
        if (r.i !== i0) { r.last = frame; if (r.i >= Math.max(2, r.i0 + 1) && !r.shown) { r.shown = true; game.routeName = { side: f.side, text: r.name, demo: r.demo, kind: r.kind, t: 150 }; } }
        if (r.i >= r.steps.length) this.route = null;
        return out;
      }
    }
    if (f.state === 'attack' && f.move) {
      const mv = f.move, hit = f.hitConnected && f.lastResult === 'hit', end = mv.startup + (mv.active || 0);
      // frame advantage: its attack was guarded — keep count of who will act first (+: it will)
      if (f.hitConnected && f.lastResult === 'block' && o.state === 'blockstun') { this.adv = advOf(f, o); this.advT = frame; this.advUsed = false; }
      else if (hit) this.advT = null;
      if (mv.normal && mv.str === 0 && hit && f.y <= 0 && this.confirmFor !== f.serial && o.state === 'hitstun' && useRoutes(f) && !(this.chainSeq && this.chainSeq.length)) {
        this.confirmFor = f.serial; // hit-confirm: the jab landed, so go for a launcher combo
        if (Math.random() < cpuP(0.3, 0.7)) { const r = pickRoute(f, 'confirm', dist); if (r) { this.route = r; return out; } }
      }
      // keep a juggle going with quick hits, finish with a kick
      if (o.state === 'knock' && o.juggle && mv.normal && mv.str === 0 && f.hitConnected && f.mf >= end && dist < 120 && !(this.chainSeq && this.chainSeq.length)) {
        out.btn = o.jug >= 3 ? 'hk' : 'lp'; return out;
      }
      if (this.chainSeq && this.chainSeq.length) { // the next button of its string: only once this hit has connected — guarded, only if the next hit is safe
        if (mv.chain && !f.chainQ) {
          const tok = this.chainSeq[0];
          if (f.hitConnected && f.lastResult === 'block') { const nx = nextHitBlk(f, mv, tok); if (!nx || (!this.cfAll && (nx.gap || (nx.blk < -4 && Math.random() < smart() * 0.8)))) this.chainSeq = null; }
          else if (!f.hitConnected && f.mf > end) this.chainSeq = null; // (it missed: stop)
          if (this.chainSeq && (f.hitConnected || f.y > 0 || (o.state === 'knock' && f.mf >= end))) { this.chainSeq.shift(); out.btn = tok.replace(/^d/, ''); out.down = tok[0] === 'd'; return out; }
          if (this.chainSeq) return out;
        }
        if (!mv.chain) this.chainSeq = null;
      }
      // Kuro's Rat Feint Sweep: after the dash has stopped, the CPU picks the low sweep, the overhead heel or (now and then) nothing at all
      if (f.key === 'ninja' && mv.id === 'vanishSlide' && !mv.ratBranch && f.mf >= 22 && f.mf <= 24 && this.ratFor !== f.serial) { this.ratFor = f.serial; const r = Math.random(); if (r < 0.8) { out.btn = r < 0.4 ? 'lk' : 'hk'; return out; } }
      // Kuro's technique follow-ups (→ → + J: J / U / I, → → + K: J / K, → → + I: I), once the technique has landed
      if (!mv.normal && mv.chain && f.key === 'ninja' && typeof KURO_FOLLOW !== 'undefined' && KURO_FOLLOW[mv.id] && hit && !f.chainQ && this.folFor !== f.serial && f.mf <= end + 8) {
        this.folFor = f.serial;
        if (Math.random() < cpuP(0.55, 0.85)) { const ks = Object.keys(mv.chain), k = (Math.random() < 0.4 && ks.find(b => b[0] === 'h')) || ks[Math.random() * ks.length | 0]; out.btn = k; return out; }
      }
      // Kuro, Tetsu, Mei: a normal cancels into a technique (hit or guard) or a super (hit)
      if (isSpec(f) && mv.normal && f.y <= 0 && f.hitConnected && (mv.kCx === 'tech' || mv.kCx === 'super') && this.cxFor !== f.serial && f.mf > mv.startup && f.mf <= end + 4
        && !(this.chainSeq && this.chainSeq.length && mv.chain) && (mv.multi || 1) <= (f.hitCount || 1)) {
        this.cxFor = f.serial; const c = pickCancel(f, o, mv, hit, dist);
        if (c) { Object.assign(out, c.inp); out.down = false; return out; }
      }
      if (mv.follow) { // pick a follow-up for Shadow Ambush or Sky Drop Kick
        if (this.followFor !== f.serial) {
          this.followFor = f.serial;
          const r = Math.random();
          const keys = Object.keys(mv.follow.opts);
          this.followBtn = mv.id === 'shadowCharge' ? (r < 0.3 ? 'lp' : r < 0.5 ? 'hp' : r < 0.75 ? 'lk' : 'hk') : f.key === 'staff' ? (r < 0.85 ? keys[Math.random() * keys.length | 0] : null) : (r < 0.4 ? 'lk' : r < 0.85 ? 'hk' : null);
          this.followAt = mv.follow.from + (Math.random() * 10 | 0);
        }
        if (mv.id === 'sweepStaff' && f.lastResult === 'hit') this.followBtn = null; // it launched: juggle instead
        const ready = f.mf >= this.followAt;
        if (this.followBtn && ready && f.mf <= mv.follow.to) { out.btn = this.followBtn; this.followBtn = null; }
        return out;
      }
      if (!isSpec(f) && f.move.normal && f.hitConnected && !this.cancelTried && f.y <= 0 && f.mf > f.move.startup) {
        this.cancelTried = true;
        if (Math.random() < 0.5) { out.ff = true; out.btn = (N ? Math.random() < 0.5 : dist < 90 && Math.random() < 0.6) ? 'lk' : 'lp'; }
      }
      return out;
    }
    this.cancelTried = false;
    const canAct = f.state === 'stand' || f.state === 'crouch' || f.state === 'guard';
    if (f.state === 'blockstun') this.blockT = frame; // (the last frame it was guarding a blow)
    if (o.state === 'knock' && o.juggle && canAct && this.jugFor !== o.kdSerial + ':' + (o.ups || 0)) {
      this.jugFor = o.kdSerial + ':' + (o.ups || 0); // they're launched: finish with one of the sample combos
      if (useRoutes(f) && (o.ups || 0) <= 1 && Math.random() < cpuP(0.4, 0.85)) { const r = pickRoute(f, 'juggle', dist); if (r) { this.route = r; return out; } }
    }
    if (o.state === 'stunned' && canAct && this.stunFor !== o.serial + ':' + o.st0) {
      this.stunFor = o.serial + ':' + o.st0;
      if (useRoutes(f) && Math.random() < cpuP(0.5, 0.9)) { const r = pickRoute(f, 'stun', dist); if (r) { this.route = r; return out; } }
    }
    if (o.state === 'knock' && o.juggle && canAct && dist < 150) { // juggle a launched opponent
      if (dist > 72) { if (dist > 130 && f.state !== 'dash') out.dashTap = 1; else out.h = fwd; return out; } // chase them down
      if (o.y > 170) return out; // wait until they come down within reach
      if (isSpec(f)) { const js = juggleString(f, o); if (js) { out.btn = js.start.btn; this.chainSeq = js.toks.slice(); return out; } } // (Kuro, Tetsu, Mei: one of his strings, within the juggle's limits)
      out.btn = o.jug >= 3 ? 'hk' : (Math.random() < 0.6 ? 'lp' : 'hp'); return out;
    }
    // punish: it guarded their attack and they're still stuck in it — the strongest attack that lands in time (a launcher when it fits)
    if (canAct && f.atkCD <= 0 && o.y <= 0 && (o.state === 'attack' || o.state === 'land') && frame - (this.blockT ?? -99) <= 8 && this.punishKey !== o.serial + ':' + (o.kdSerial || 0)) {
      const gap = busyLeft(o);
      if (gap < 99) { this.punishKey = o.serial + ':' + (o.kdSerial || 0);
        if (gap > 0 && Math.random() < (game.watch ? 0.85 : Math.min(0.98, dif().punish * 1.3))) { const c = this.punishWith(f, o, gap, dist, out); if (c) return out; } }
    }
    // whiff punish: their attack missed and they're still recovering
    if (canAct && f.atkCD <= 0 && o.y <= 0 && o.state === 'attack' && o.move && !o.hitConnected && o.move.startup < 900 && o.mf > o.move.startup + (o.move.active || 0) && this.punishKey !== o.serial + ':w') {
      this.punishKey = o.serial + ':w';
      if (Math.random() < (game.watch ? 0.65 : dif().punish)) { const c = this.punishWith(f, o, busyLeft(o), dist, out); if (c) { this.chargeUntil = 0; return out; } }
    }
    // like a player, it keeps holding guard as it comes out of a hit while they're still pressing (so a string can't just be restarted on it) —
    // always more likely when they come out of it ahead (plus on guard)
    if (f.state === 'hitstun' || f.state === 'blockstun') { if (!this.holdDecided) { this.holdDecided = true; this.holdGuard = Math.random() < guardP(); } else if (!this.holdGuard && advOf(o, f) >= 0 && f.st === 1 && Math.random() < smart()) this.holdGuard = true; this.holdUntil = frame + 14; }
    else this.holdDecided = false;
    if (canAct && this.holdGuard && frame < this.holdUntil && dist < 170 && (o.state === 'attack' || o.atkCD > 0)) { out.h = -gdir; if (isLowAtk(o)) out.down = true; return out; }
    // its own attack was guarded: behind (minus), it guards until their chance has passed; ahead (plus), it keeps the pressure on
    if (canAct && this.advT != null && !this.advUsed && frame - this.advT <= 30) {
      this.advUsed = true;
      if (this.adv < 0 && Math.random() < smart()) this.guardUntil = frame - this.adv + 14;
      else if (this.adv >= 0 && dist < 170 && Math.random() < (game.watch ? 0.6 : 0.45 * smart() + 0.1)) { const pr = this.pressure(f, o, dist); if (pr) { Object.assign(this.plan = {}, pr); this.next = frame + 10; } }
    }
    if (canAct && frame < (this.guardUntil || 0) && dist < 260 && o.state !== 'knock' && o.state !== 'down') { out.h = -gdir; if (isLowAtk(o)) out.down = true; return out; }
    if (canAct && f.atkCD <= 0 && o.state === 'attack' && o.move && o.y <= 0 && this.routeReact !== o.serial && dist < 150 && useRoutes(f)) {
      this.routeReact = o.serial;
      const early = o.mf <= Math.min(3, o.move.startup);
      const kind = (!N && early && o.move.startup >= 12 && Math.random() < 0.5) ? 'parry' : (dist < 130 && o.move.startup - o.mf >= 8) ? 'counter' : null;
      if (kind && Math.random() < cpuP(0.2, 0.45)) { const r = pickRoute(f, kind, dist); if (r) { this.route = r; return out; } }
    }
    if (canAct && o.state === 'stunned' && f.atkCD <= 0) { // stunned: close in and launch them
      if (dist > 85) { if (dist > 170 && Math.random() < 0.15) out.dashTap = 1; else out.h = fwd; return out; }
      out.btn = 'hp'; out.down = true; return out;
    }
    if (canAct && o.state === 'attack' && o.move && (o.pre > 0 || (o.move.slow && o.mf < o.move.startup - 5)) && dist < 110 && this.interruptKey !== o.serial) {
      this.interruptKey = o.serial; // jab the opponent out of a slow turn or hand signs
      if (Math.random() < (o.pre > 0 ? 0.35 : (o.move.interruptChance || 0.6))) { out.btn = 'lp'; return out; }
    }
    if (o.state === 'attack' && o.move && o.move.walkAway && o.mf <= o.move.startup) { // try to step out of Shadow Leap
      if (this.evadeFor !== o.serial) { this.evadeFor = o.serial; this.evade = Math.random() < 0.5; }
      if (this.evade && (f.state === 'stand' || f.state === 'guard' || f.state === 'crouch')) { out.h = -(Math.sign(o.x - f.x) || f.facing); return out; }
    }
    const th = threatOf(f, o);
    if (th) {
      const cont = this.threatKey != null && frame - (this.lastThreatT ?? -99) <= 6 && this.def === 'block'; // (the same attack going on: its shot leaving the hand, the next blow of a rush — no new reaction needed)
      this.lastThreatT = frame;
      if (this.threatKey !== th.key && cont) this.threatKey = th.key;
      else if (this.threatKey !== th.key) {
        this.threatKey = th.key;
        // already guarding (in guard stun, just out of it, or holding guard while behind): the next blow of their string or pressure is guarded at once
        const onGuard = f.state === 'blockstun' || frame - (this.blockT ?? -99) <= 20 || frame < (this.guardUntil || 0);
        this.reactAt = onGuard ? frame : frame + (dif().react[0] + Math.random() * (dif().react[1] - dif().react[0])) | 0; // (human speed at every level — CPU vs CPU plays at 地獄) // reacts later against a player
        const r = Math.random(), jumpProj = game.watch ? 0.7 : 0.85, blockP = Math.max(onGuard ? guardP() : game.watch ? 0.62 : dif().block, f.ch.cpuBlock || 0, th.kind === 'proj' && o.golem ? 0.85 : 0); // (Hohen's stones: guard them) // (more defensive: guards most attacks) // watching: a little less perfect defense, so more combos land
        const duckable = th.kind === 'high' && !(isSpec(o) && o.move && !o.move.normal && !o.move.inString); // (Kuro's, Tetsu's and Mei's techniques can't be ducked)
        this.def = (duckable && !onGuard && r < 0.3) ? 'duck' : r < blockP ? 'block' : (th.kind === 'proj' && r < jumpProj) ? 'jump' : (th.kind === 'air' && !N && r < 0.72) ? 'dp' : (th.kind === 'air' && r < 0.88) ? 'aa' : 'none';
        if (f.key === 'brawler' && f.kAwake > 0 && th.kind !== 'proj' && th.kind !== 'air' && dist < 150 && r < 0.6) this.def = 'armor'; // (Tetsu powered up: hit back through it)
        if (th.kind === 'air' && this.def === 'block' && !onGuard && Math.random() < (game.watch ? 0.35 : 0.3 * smart())) this.def = 'aa'; // (a jump-in: knock it out of the air now and then)
        this.duckHit = false;
      }
    } else if (frame - (this.lastThreatT ?? -99) > 6) { this.threatKey = null; this.def = null; }
    const free = f.state === 'stand' || f.state === 'crouch' || f.state === 'guard' || f.state === 'blockstun' || f.state === 'charge' || f.state === 'recover';
    if (th && this.def && frame >= this.reactAt && free) {
      if (this.def === 'block') { out.h = -gdir; if (th.kind === 'low' || isLowAtk(o)) out.down = true; return out; } // (crouching for a low)
      if (this.def === 'duck') { // duck under a punch, then kick low
        out.down = true;
        if (!this.duckHit && o.mf > o.move.startup + o.move.active) { this.duckHit = true; out.btn = 'lk'; }
        return out;
      }
      if (this.def === 'jump') { this.def = 'none'; out.up = true; out.h = fwd; return out; }
      if (this.def === 'armor') { this.def = 'none'; if (f.state !== 'blockstun') { out.btn = dist < 90 ? 'lp' : 'hp'; return out; } }
      if (this.def === 'dp') { this.def = 'none'; out.btn = 'hp'; out.down = true; return out; }
      if (this.def === 'aa') { // anti-air: the rising palm, the rising version of a special, or (Kuro, Tetsu, Mei) ↓ + I; until it's in reach, guard
        const aaR = isSpec(f) ? (normalInfo(f, 'hp', true) || {}).reach || 115 : 115;
        if (dist < aaR + 20 && o.y > 25 && f.state !== 'blockstun') { this.def = 'none'; if (isSpec(f)) { out.btn = 'hp'; out.down = true; } else { out.btn = 'lp'; if (Math.random() < 0.4) { if (N) out.bb = true; else out.ff = true; } } return out; }
        out.h = -gdir; if (isLowAtk(o)) out.down = true; return out;
      }
    }
    if (f.state === 'jump') {
      if (typeof nfAir === 'function' && nfAir(f, o, dist, fwd, out)) return out; // (Mirai's air dash)
      if (f.ch.doubleJump && !f.dj && f.vy < 2 && f.vy > -4 && Math.random() < (o.state === 'attack' ? 0.3 : 0.02)) { out.up = true; out.upPress = true; out.h = fwd; return out; } // Mei's second jump
      if (!f.airAttacked && f.y > 60 && f.vy < 0 && dist > 50 && dist < 170 && Math.random() < 0.05) { out.btn = 'hk'; out.down = true; return out; } // dive kick
      if (f.key === 'psychic' && isSpec(f) && !f.airAttacked && f.y > 60 && o.y <= 0 && o.state !== 'knock' && dist < 440 && Math.random() < 0.12) { const c = Math.random() < 0.5; out.btn = c ? 'hp' : 'hk'; if (c) out.ff = true; else out.bb = true; return out; } // (Lyra above them: Crystal Smash or Shard Smash)
      if ((f.key === 'paladin' || f.key === 'kappa') && isSpec(f) && !f.airAttacked && f.y > 60 && o.y <= 0 && o.state !== 'knock' && dist < 300 && Math.random() < 0.12) { const c = Math.random() < 0.5; out.btn = c ? 'hp' : 'hk'; if (c) out.ff = true; else out.bb = true; return out; } // (Aldric above them: the Smiting Dive or the Shield Drop)
      if (!f.airAttacked && dist < 120 && f.vy < 0 && f.y < 110 && Math.random() < 0.35) out.btn = Math.random() < 0.5 ? 'hk' : 'hp';
      return out;
    }
    const actionable = f.state === 'stand' || f.state === 'crouch' || f.state === 'guard' || f.state === 'charge';
    if (actionable && (o.state === 'getup' || (o.wakeT > 0))) { // they're getting up and can't be hit yet: wait, and be ready
      this.wakeWait = o.kdSerial; if (dist < 90) out.h = -fwd * 0.5; return out; }
    if (actionable && this.wakeWait != null && o.state === 'stand' && !(o.wakeT > 0)) { // the moment they're hittable again: press in (or keep guarding)
      this.wakeWait = null; if (dist < 115 && Math.random() < (game.watch ? 0.7 : 0.55)) { out.btn = 'lp'; return out; } }
    if (actionable && !th && o.state === 'attack' && o.move && dist < 140 && o.mf <= o.move.startup && Math.random() < 0.5) { out.h = -gdir; if (isLowAtk(o)) out.down = true; return out; } // they're starting something nearby: guard first
    if (frame < this.chargeUntil && f.meter < 100 && actionable && !th) { out.charge = true; return out; }
    if (frame >= this.next) { this.plan = this.decide(f, o, dist); this.next = frame + (dif().think[0] + Math.random() * (dif().think[1] - dif().think[0])) | 0; } // thinks less often against a player (and attacks less recklessly)
    if (isSpec(f) && (f.state === 'stand' || f.state === 'walk') && f.atkCD <= 0 && o.y <= 0 && dist < 220 && dist > 50 && ['guard', 'blockstun', 'stand', 'crouch', 'walk'].includes(o.state) && frame >= (this.grabCD || 0)
      && Math.random() < ((o.state === 'guard' || o.state === 'blockstun') ? 0.05 : 0.015) * (0.5 + smart())) { this.plan = { btn: 'lp', grab: true }; this.grabCD = frame + 120; this.next = frame + 12; } // (the grab: guarding doesn't stop it)
    const p = this.plan;
    if (p.walk) out.h = p.walk * fwd;
    if (p.crouch) out.down = true;
    if (p.jump) { out.up = true; out.h = p.jump * fwd; p.jump = 0; }
    if (p.dash) { out.dashTap = p.dash; p.dash = 0; }
    if (p.btn) {
      out.btn = p.btn; out.sup = !!p.sup; out.grab = !!p.grab; out.fuse = !!p.fuse; // (fuse: Hohen's ← → + J + K)
      if (p.ff) out.ff = true; else if (p.bb) out.bb = true; else if (p.dir === 'd') out.down = true;
      if (p.down) out.down = true; // rising version of a special
      if (p.up) out.up = true; // (← ← ↑ + button)
      if (p.bf) out.bf = true; // (← → + button)
      if (p.fwdHold) out.h = fwd; // (← ← → + button: hold toward them)
      p.btn = null;
    }
    if (p.chain) { this.chainSeq = p.chain.slice(); p.chain = null; }
    if (p.chargeMP) { this.chargeUntil = frame + p.chargeMP; p.chargeMP = 0; }
    return out;
  }
  // punish with the best attack that lands in time; a light attack that starts a string goes on into it (hit-confirmed)
  punishWith(f, o, gap, dist, out) {
    const c = pickPunish(f, o, gap, dist); if (!c) return null;
    Object.assign(out, { btn: c.inp.btn, down: !!c.inp.down, ff: !!c.inp.ff, bb: !!c.inp.bb, bf: !!c.inp.bf, sup: !!c.inp.sup });
    this.chainSeq = null;
    if (!c.id && !c.inp.down && !c.launch) { const L = cpuStrings(f).filter(s => s.start.btn === c.inp.btn && !s.hits.some(h => h.gap));
      if (L.length) { L.sort((a, b) => b.hits.reduce((x, h) => x + h.dmg + (h.launch ? 80 : 0), 0) - a.hits.reduce((x, h) => x + h.dmg + (h.launch ? 80 : 0), 0)); this.chainSeq = L[0].toks.slice(); } }
    return c;
  }
  // ahead after its attack was guarded: a fast attack before they can do anything — a safe string, a low, or (Kuro, Tetsu, Mei) the guard-meter tackle
  pressure(f, o, dist) {
    const jab = normalInfo(f, 'lp', false); if (!jab || jab.reach + 22 < dist) return null;
    const r = Math.random();
    if (isSpec(f) && dist < 200 && o.y <= 0 && r < 0.14) return { btn: 'lp', grab: true }; // (U + I: the grab, which guarding doesn't stop)
    if (isSpec(f) && f.guard >= 70 && r < 0.08) return { btn: 'hp', sup: true, down: true }; // (↓ + P + K: the tackle, 35 guard meter)
    if (f.key === 'kappa' && dist < 110 && r < 0.25) return { btn: 'lk' }; // (his J: a throw)
    if (r < 0.3) { const lo = normalInfo(f, 'lk', true); if (lo && lo.reach + 22 >= dist) return { btn: 'lk', dir: 'd' }; }
    if (r < 0.7) { const L = cpuStrings(f).filter(s => (s.start.btn === 'lp' || s.start.btn === 'lk') && !s.hits.some(h => h.gap) && s.last.blk >= -6);
      if (L.length) { const s = L[Math.random() * L.length | 0]; return { btn: s.start.btn, chain: s.toks.slice() }; } }
    return { btn: 'lp' };
  }
  decide(f, o, dist) {
    const N = f.key === 'ninja', r = Math.random(), s = Math.random() < 0.5 ? 'l' : 'h';
    if (f.golem && (f.fuseG >= 100 || f.meter >= 100)) { const hp = hohenPlan(f, o, dist, r); if (hp && (hp.fuse || hp.sup)) return hp; } // (Hohen: the armour or the super first, when they're ready)
    if (o.golem && Math.random() < 0.75) { const vg = vsGolemPlan(f, o, dist); if (vg) return vg; } // (against Hohen: over the golem, or through it)
    if (useRoutes(f) && Math.random() < (game.watch ? (dist < 95 ? 0.3 : 0.55) : Math.min(0.8, 0.3 * dif().combo))) { const rt = pickRoute(f, 'neutral', dist); if (rt) { this.route = rt; return {}; } } // go for one of the sample combos
    if (typeof isSpec === 'function' && isSpec(f)) { // (Kuro, Tetsu, Mei: MP goes on the Lv2 / Lv3 supers and the Lv1 power-up (P + K); ↓ + P + K is the guard-meter tackle, used now and then up close)
      if (f.meter >= 300 && dist < 300 && r < 0.3) return { btn: 'hp', sup: true, ff: true };
      if (f.meter >= 200 && dist < 260 && r < 0.3) return { btn: 'hp', sup: true, bb: true };
      // the power-up with a spare bar (not enough for Lv2 yet; usually it saves on for the supers), never while they're attacking or close enough to hit him first
      // (the power-up takes 40 frames and a hit cancels it: only from far away with nothing coming, or while they're down)
      if (f.meter >= 100 && f.meter < 200 && !(f.kAwake > 0) && ((dist > 220 && !['attack', 'dash', 'jump'].includes(o.state) && !projs.some(q => q.owner === o)) || o.state === 'down') && r < 0.12) return { btn: 'hp', sup: true };
      if (f.key === 'ninja' && f.kAwake > 0 && dist < 320 && r < 0.45) { const T = specTechs(f).filter(c => !c.cost && c.reach + 22 >= dist); if (T.length) return { ...T[Math.random() * T.length | 0].inp }; } // (powered up: each technique brings a shadow's second hit)
      if (f.key === 'brawler' && f.kAwake > 0) { // (powered up: armor on every attack — he walks through their pokes)
        if (dist > 150) return r < 0.5 ? { dash: 1 } : r < 0.7 ? { btn: 'lp', ff: true } : { walk: 1 };
        const own = cpuStrings(f); if (r < 0.5 && own.length) { const q = own[Math.random() * own.length | 0]; return { btn: q.start.btn, chain: q.toks.slice() }; }
        return r < 0.75 ? { btn: 'hp' } : { btn: 'hp', dir: 'd' }; }
      if (f.guard >= 70 && dist < 170 && r < 0.04) return { btn: 'hp', sup: true, down: true };
    } else if (f.meter >= 100 && dist < 520 && r < 0.3) return { btn: 'hp', sup: true };
    if (f.key === 'gunman') { const jp = jessePlan(f, o, dist, r); if (jp) return jp; } // (Jesse: a gunslinger who keeps his distance and counts his bullets)
    if (f.key === 'salary') { const tp = isSpec(f) && typeof tanakaCpu === 'function' ? tanakaCpu(f, o, dist, r) : tanakaPlan(f, o, dist, r); if (tp) return tp; } // (Tanaka: tanakaCpu in tanaka-style.js — parries, the card and the stapler from range, the rushes to close in; tanakaPlan is the old possession plan)
    if (f.key === 'kappa' && isSpec(f) && typeof kappaCpu === 'function') { const kp = kappaCpu(f, o, dist, r); if (kp) return kp; } // (Kappa: parries, the shell guard, the dish, bubble and cannon from range, the frenzy, slide, pounce and geyser to close in: kappa-style.js)
    if (f.key === 'paladin' && isSpec(f) && typeof aldricCpu === 'function') { const ap = aldricCpu(f, o, dist, r); if (ap) return ap; } // (Aldric: parries, the Aegis, the wave and the shield throw from range, the charge and the leap to close in: aldric-style.js)
    if (f.key === 'tamer' && isSpec(f) && typeof urCpu === 'function') { const np = urCpu(f, o, dist, r); if (np) return np; } // (Uru: tamer-style.js)
    if ((f.key === 'kagu' || f.key === 'mirai') && isSpec(f) && typeof nfCpu === 'function') { const np = nfCpu(f, o, dist, r); if (np) return np; } // (Kagura and Mirai: new-fighters.js)
    if (dist < 330 && Math.random() < 0.07) { // rising versions used on their own
      const opts = N ? (dist < 110 ? [{ btn: 'lp', bb: true, down: true }, { btn: 'hk', bb: true, down: true }] : [{ btn: 'hp', bb: true, down: true }, { btn: 'lk', ff: true, down: true }, { btn: 'hp', ff: true, down: true }])
        : (dist < 110 ? [{ btn: 'lp', ff: true, down: true }, { btn: 'hk', ff: true, down: true }, { btn: 'hk', bb: true, down: true }] : [{ btn: 'lp', bb: true, down: true }, { btn: 'hp', ff: true, down: true }]);
      return opts[Math.random() * opts.length | 0];
    }
    if (f.golem) { const hp = hohenPlan(f, o, dist, Math.random()); if (hp) return hp; } // Hohen: zones with stones and keeps the golem between them
    if (f.key === 'staff') { // Mei: fights at staff range — where her U, I and ↓ + K reach and their answers don't; she backs off when they get in close
      const R = meiReach(f), oi = o.golem ? null : normalInfo(o, 'lp', false), oR = oi && o.key !== 'gunman' && o.key !== 'psychic' ? oi.reach : 90;
      const near = Math.max(100, Math.min(oR + 15, R.u - 15)), dK = (normalInfo(f, 'hk', true) || {}).reach || 0;
      if (dist > 340) return r < 0.3 ? { dash: 1 } : r < 0.38 ? { jump: 1 } : (r < 0.55 && f.meter < 100) ? { chargeMP: rnd(40, 90) | 0 } : r < 0.65 ? { btn: 'hp', bb: true } : { walk: 1 };
      if (dist > R.i + 10) return r < 0.45 ? { walk: 1 } : r < 0.6 ? { dash: 1 } : r < 0.72 ? { btn: 'hp', ff: true } : r < 0.78 ? { jump: 1 } : r < 0.86 ? { btn: 'lp', bf: true } : { walk: 1 };
      if (dist < near) return r < 0.28 ? { walk: -1 } : r < 0.42 ? { dash: -1 } : r < 0.58 ? { btn: 'lp' } : r < 0.68 ? { btn: 'lk', dir: 'd' } : r < 0.76 ? { jump: -1 } : { crouch: true, walk: -1 }; // (too close: out to the staff's tip again)
      if (dist <= R.u + 15 && r < 0.26) return { btn: 'lp' }; // U at the tip
      if (dist <= R.i + 15 && r < 0.42) return { btn: 'hp' }; // I, her longest poke
      if (dist <= dK + 15 && r < 0.54) return { btn: 'hk', dir: 'd' }; // ↓ + K, low
      if (r < 0.62) return { btn: 'hp', ff: true }; // → → + I
      if (r < 0.66) return { btn: 'lk', ff: true };
      return r < 0.88 ? {} : { walk: dist > (near + R.u) / 2 ? 1 : -1 }; // (hold the range: anything they whiff in front of her is punished)
    }
    if (f.key === 'psychic') { // Lyra: keeps her distance and fights from afar
      { const lc = typeof lyraCpu === 'function' && lyraCpu(f, o, dist); if (lc) return lc; } // (her traps, the power-up's Orb Burst, a jump for the air smashes: lyra-style.js)
      if (dist > 380) return r < 0.12 ? { btn: 'hp' } : r < 0.22 ? { btn: 'hk' } : r < 0.3 ? { btn: 'lp', ff: true } : r < 0.45 ? { btn: 'hp', ff: true } : r < 0.55 ? { btn: 'lk', ff: true } : (r < 0.72 && f.meter < 100) ? { chargeMP: rnd(40, 100) | 0 } : r < 0.8 ? { btn: 'lp', bb: true } : { walk: 1 };
      if (dist > 150) return r < 0.22 ? { btn: 'lp', ff: true } : r < 0.34 ? { btn: 'hp', ff: true } : r < 0.44 ? { btn: 'lk', ff: true } : (r < 0.52 && dist < 250) ? { btn: 'hp', bb: true }
        : r < 0.58 ? { btn: 'hk', ff: true } : r < 0.66 ? { btn: 'lp', bb: true } : r < 0.72 ? { btn: 'hp' } : r < 0.78 ? { btn: 'lk' } : { walk: 1 }; // (she never backs away: her spells reach)
      if (r < 0.15) return { btn: 'hk', ff: true }; if (r < 0.22) return { btn: 'lk' }; if (r < 0.28) return { btn: 'hk' }; if (r < 0.32) return { btn: 'hp' };
    }
    if (dist > 380) {
      if (N) return r < 0.3 ? { btn: 'lk', ff: true } : r < 0.4 ? { btn: 'hp', bb: true } : r < 0.5 ? { btn: 'hk', ff: true } : r < 0.6 ? { jump: 1 } : (r < 0.76 && f.meter < 100) ? { chargeMP: rnd(40, 100) | 0 } : { walk: 1 };
      return r < 0.22 ? { btn: s + 'p', ff: true } : (r < 0.45 && f.meter < 100) ? { chargeMP: rnd(40, 110) | 0 } : { walk: 1 };
    }
    if (dist > 150) {
      if (N) return (r < 0.08 && dist < 300) ? { btn: 'lp', ff: true } : r < 0.26 ? { btn: 'lk', ff: true } : (r < 0.32 && dist < 200) ? { btn: 'hp', ff: true } : r < 0.37 ? { btn: 'hk', ff: true }
        : (r < 0.45 && dist < 330) ? { btn: 'lp', bb: true } : r < 0.49 ? { btn: 'hp', bb: true } : r < 0.53 ? { btn: Math.random() < 0.5 ? 'lk' : 'hk', bb: true }
        : r < 0.63 ? { jump: 1 } : r < 0.75 ? { walk: -1 } : { walk: 1 };
      return (r < 0.16 && dist < 300) ? { btn: 'lk', ff: true } : r < 0.24 ? { btn: 'hp', ff: true } : r < 0.31 ? { btn: 'hk', bb: true } : r < 0.37 ? { btn: 'lp', bb: true }
        : r < 0.43 ? { btn: 'hk', ff: true } : r < 0.52 ? { jump: 1 } : r < 0.62 ? { btn: 'lp', ff: true } : r < 0.7 ? { dash: 1 } : { walk: 1 };
    }
    if (dist > 95 && Math.random() < (N ? 0.2 : 0.35)) return (N && dist > 110 && Math.random() < 0.4) ? { btn: 'hp', ff: true } : { btn: Math.random() < 0.5 ? 'hp' : 'hk' }; // long-reach poke (Kuro sometimes draws his sword)
    if (Math.random() < 0.05) return { dash: -1 }; // back dash out
    if (N && r < 0.14) return { walk: -1 };
    if (N && r < 0.17) return { btn: 'hk', ff: true };
    if (N && r < 0.21) return { btn: Math.random() < 0.5 ? 'lk' : 'hk', bb: true };
    if (N && r < 0.26) return { jump: -1 };
    if ((!N && r < 0.1) || Math.random() < 0.06) return { btn: 'hp', dir: 'd' }; // launcher
    if (r < (N ? 0.5 : 0.4)) { // strings: the fighter's own, from his string table (each button only once this hit connects; guarded, it stops before an unsafe hit)
      const own = cpuStrings(f).filter(q => { const n = normalInfo(f, q.start.btn, false); return n && n.reach + 22 >= dist; });
      if (own.length) { const q = own[Math.random() * own.length | 0]; return { btn: q.start.btn, chain: q.toks.slice() }; }
      const list = [{ btn: 'lp', chain: ['lp', 'hp'] }, { btn: 'lp', chain: ['lp', 'lk'] }, { btn: 'lk', chain: ['lk', 'lk'] }, { btn: 'lk', chain: ['lk', 'hk'] },
        { btn: 'lp', chain: ['hp', 'hk'] }, { btn: 'lp', chain: ['hk'] }, { btn: 'lk', chain: ['hk'] }];
      return list[Math.random() * list.length | 0];
    }
    if (r < 0.45) return { btn: s + 'p' };
    if (r < 0.75) return { btn: s + 'k', dir: Math.random() < 0.35 ? 'd' : null };
    if (r < 0.85) return { crouch: true, walk: -1 };
    return { walk: 1 };
  }
}
// training dummy: guards, stands, jumps, or hands control to the CPU
// how the training dummy defends (T); repeating one of its own commands is set in the 技表's 相手 tab (game.repeat), on top of any of these
const DUMMY_MODES = ['guard', 'sguard', 'cguard', 'jump', 'stand'];
const DUMMY_LABEL_EN = { guard: 'Always guard', sguard: 'Stand guard', cguard: 'Crouch guard', jump: 'Jump', stand: 'No guard' };
const DUMMY_LABEL_JA = { guard: '常にガード', sguard: '立ちガード', cguard: 'しゃがみガード', jump: 'ジャンプ', stand: 'ガードなし' };
const DUMMY_LABEL = new Proxy({}, { get: (t, k) => (game.lang === 'ja' ? DUMMY_LABEL_JA : DUMMY_LABEL_EN)[k] });
// training: Tanaka's dummy is himself, or taken by the angel, the devil or both, as the chosen command needs
function setDummyForm(f, form) {
  const now = f.ch.possess || null;
  if (form === now) { if (form && f.possT < 300) f.possT = 900; return; }
  if (now) endPossession(f);
  if (form === 'angel') startPossession(f, 'angel'); else if (form === 'devil') startPossession(f, 'devil'); else if (form === 'double') { startPossession(f, 'devil'); startPossession(f, 'angel'); }
  if (f.possT > 0) f.possT = 900;
}
class Dummy {
  constructor() { this.cpu = new CPU(); }
  reset() { this.cpu.reset(); this.rst = null; this.next = null; }
  read(f, frame, o) {
    if (game.demo) { // in Kuro's sample combos the dummy sometimes attacks once, so he can counter it
      const st = game.demoState, d = curDemos()[game.demoIdx];
      if (d.dummy && d.dummy.guard && st && st.phase === 'run') {
        if (f.state === 'blockstun') st.guardSeen = true; else if (st.guardSeen && d.dummy.guard !== 'all') st.guardDone = true; // 'all': keeps guarding the whole time
        if (!st.guardDone && (threatened(f, o) || f.state === 'blockstun')) return { h: -(golemGuardDir(f, o) || Math.sign(o.x - f.x) || f.facing), down: isLowAtk(o), up: false, btn: null, sup: false, ff: false, bb: false, charge: false };
        if (!st.guardDone) return { h: 0, down: false, up: false, btn: null, sup: false, ff: false, bb: false, charge: false };
      }
      if (d.dummy && d.dummy.steps && st && st.phase === 'run' && st.t >= (d.dummy.at || 0)) { st.dSt = st.dSt || { i: 0 }; const out = comboStep(f, o, d.dummy.steps, st.dSt, { h: 0, down: false, up: false, btn: null, sup: false, ff: false, bb: false, charge: false }); if (st.dSt.i >= d.dummy.steps.length) st.dummyDone = true; if (!st.dummyDone || out.btn) return out; }
      if (d.dummy && d.dummy.seq && st && st.phase === 'run') { const e = d.dummy.seq.find(q => q[0] === st.t); if (e) { if (e[2]) st.dummyDone = true; return { h: 0, down: false, up: false, btn: null, sup: false, ff: false, bb: false, charge: false, ...e[1] }; } } // (a sequence of presses: a whole string)
      if (d.dummy && d.dummy.inp && st && st.phase === 'run' && !st.dummyDone && st.t >= (d.dummy.at || 0)) { st.dummyDone = true; return { h: 0, down: false, up: false, btn: null, sup: false, ff: false, bb: false, charge: false, ...d.dummy.inp }; }
      if (d.dummy && d.dummy.guardAfter && st && st.dummyDone && f.state !== 'attack' && (threatened(f, o) || f.state === 'blockstun')) return { h: -(golemGuardDir(f, o) || Math.sign(o.x - f.x) || f.facing), down: isLowAtk(o), up: false, btn: null, sup: false, ff: false, bb: false, charge: false }; // (a punish sample: once its technique is over, the opponent guards — only a real punish gets in)
    }
    if (game.repeat && !game.demo && !game.tutorial) { const r = this.repeat(f, frame, o); if (r) return r; } // (its command, when it's time; otherwise it defends as set)
    const out = { h: 0, down: false, up: false, btn: null, sup: false, ff: false, bb: false, charge: false }, threat = threatened(f, o) || f.state === 'blockstun' || f.state === 'hitstun';
    const away = -(golemGuardDir(f, o) || Math.sign(o.x - f.x) || f.facing);
    if (game.dummyMode === 'guard' && threat) { out.h = away; out.down = isLowAtk(o); } // always guard: at the right height
    if (game.dummyMode === 'sguard' && threat) out.h = away; // stand guard: lows get through
    if (game.dummyMode === 'cguard') { out.down = true; if (threat) out.h = away; } // crouch guard: only lows are stopped
    if (game.dummyMode === 'jump') out.up = true;
    return out;
  }
  // punish training: the chosen command (game.repeat, picked in the training bar), again and again — walks in to striking distance,
  // does it, then waits the chosen interval before the next one
  repeat(f, frame, o) {
    const R = game.repeat, idle = null; // (null: not now — it defends as set)
    if (!R) return idle;
    if (this.rid !== R.id) { this.rid = R.id; this.rst = null; this.next = frame + 30; }
    if (this.rst) { // doing it
      const out = comboStep(f, o, R.steps, this.rst, { ...EMPTY });
      if ((this.rst.i >= R.steps.length && f.state !== 'attack' && f.y <= 0) || frame - this.rt0 > 420) { this.rst = null; this.next = frame + R.every; }
      return out;
    }
    // (1.7.16, owner: 'when it is asked to play the attack it must not guard, even while we attack'): while the command is set, the dummy never raises its guard between presses; it also starts from a guard stance
    if (frame < this.next || !((f.state === 'stand' || f.state === 'crouch' || f.state === 'guard') && f.atkCD <= 0)) return { ...EMPTY, up: game.dummyMode === 'jump' && f.state !== 'attack' };
    if (R.sup) f.meter = Math.max(f.meter, 300); // (a super needs its gauge: the Lv3 all three bars)
    if (f.key === 'salary') setDummyForm(f, R.form || null); // (Tanaka: himself, or the form the chosen command is for)
    this.rst = { i: 0 }; this.rt0 = frame;
    return comboStep(f, o, R.steps, this.rst, { ...EMPTY });
  }
}

