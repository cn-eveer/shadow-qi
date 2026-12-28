'use strict';
/* ================= 1.7.5: every ground normal (U / I / J / K and their crouching versions) pushes the opponent back a little, on a hit and on a guard =================
   Spamming one normal can no longer keep someone locked in for ever: each hit moves them a few pixels further away, and after 5 hits (standing U, J) or 3 hits (I, K and every crouching normal ↓U ↓I ↓J ↓K) they are
   past the move's reach (reach measured from the game itself, step-in included). Against the wall the attacker is pushed back instead (wallPush in hits.js, as for any push).
   px per hit = (the move's furthest hit distance - the closest standing distance, 40) / 5 or 3, kept between 14 px and 48 px (standing U, J) or 80 px (the 3-hit ones).
   Keys: p = punch (U, I), k = kick (J, K); 0 = light, 1 = heavy; s = standing, c = crouching. Strings (U,U,U…) use the light value of their fighter; finishers that knock down,
   launch or stun keep their own push. Shots (projectiles), the golem's blows and techniques are untouched. */
const NORMAL_PUSH = {
  ninja: {p0s: 24, p1s: 90, k0s: 43, k1s: 45, p0c: 16, k0c: 17, k1c: 30},
  brawler: {p0s: 25, p1s: 90, k0s: 40, k1s: 45, p0c: 22, k0c: 31, k1c: 19},
  staff: {p0s: 48, p1s: 90, k0s: 59, k1s: 78, p0c: 57, k0c: 52, k1c: 73},
  psychic: {p0s: 44, k0s: 33, k0c: 42, k1c: 37},
  paladin: {p0s: 57, p1s: 90, k0s: 50, k1s: 85, p0c: 43, k0c: 66, k1c: 61},
  kappa: {p0s: 13, p1s: 90, k0s: 20, k1s: 11, p0c: 24, k0c: 32, k1c: 17},
  gunman: {p0s: 48, p1s: 90, k0s: 48, k1s: 80, p0c: 67, k0c: 80, k1c: 80},
  salary: {p0s: 46, p1s: 90, k0s: 28, k1s: 42, p0c: 31, k0c: 20, k1c: 19},
  kagu: {p0s: 16, p1s: 22, k0s: 20, k1s: 18, p0c: 16, k0c: 22, k1c: 30}, // (1.7.9: Kagura, Mirai and Uru were missing here, so their normals pushed almost nothing and could be mashed for ever)
  mirai: {p0s: 42, p1s: 90, k0s: 48, k1s: 60, p0c: 44, k0c: 54, k1c: 70},
  miles: {p0s: 42, p1s: 90, k0s: 48, k1s: 60, p0c: 44, k0c: 54, k1c: 70},
  kourai: {p0s: 30, p1s: 46, k0s: 32, k1s: 40, p0c: 32, p1c: 40, k0c: 36, k1c: 40},
  kanade: {p0s: 30, p1s: 60, k0s: 34, k1s: 50, p0c: 34, p1c: 40, k0c: 36, k1c: 40},
  tamer: {p0s: 48, p1s: 90, k0s: 48, k1s: 80, p0c: 80, k0c: 74, k1c: 80},
};
const K_KD = new Set(['paladin', 'kappa', 'salary']);
const K_STRING = new Set(['ninja', 'brawler', 'staff']); // (fighters whose single standing K knocks down; Kuro, Tetsu and the Staff fighter keep K as the string starter — K, K — whose second hit is the knockdown, flung just as far: K_STRING)
const K_FAR_VX = 11; // (knockdown speed: about 3x the usual 4)
const K_FAR_PX = 235; // (and a guarded K pushes just as far: slide = 5 x speed)
const PUSH_PX = 15; // (a push of 1 slides them about 15 px: velocity 3 that fades by a fifth each frame)
function normalPushPx(a, mv) {
  const row = NORMAL_PUSH[a.key]; if (!row) return 0;
  const heavy = mv.str === 1, stance = mv.stance === 'c' || mv.crouch ? 'c' : 's';
  if (mv.kind === 'p' || mv.kind === 'k') { const v = row[mv.kind + (heavy ? 1 : 0) + stance]; if (v) return v; }
  const L = heavy ? [row.p1s, row.k1s] : [row.p0s, row.k0s], vs = L.filter(Boolean); return vs.length ? Math.round(vs.reduce((s, x) => s + x, 0) / vs.length) : 0;
}
// The attacker steps in with most normals (and walks in between them), so a push alone is closed again on the next blow. So the pushes ADD UP for the length of the exchange:
// every normal that lands (or is guarded) raises the spacing by its push, and while the blows keep coming (PUSH_HOLD frames after the last one) the attacker's OWN forward
// movement can't take him closer than that spacing (a defender who walks in is not stopped). Past the move's reach (U, J: 5 hits, I, K, ↓ normals: 3 hits) the blows no longer connect.
// At the wall the push goes to the attacker instead (wallPush), as before.
const PUSH_HOLD = 40;
{ const base = applyHit; applyHit = function (a, d, h) {
    const mv = a && a.state === 'attack' && !a.kcNow && a.move; let px = 0, kFar = false; // (not for Kuro's double: its blow takes whatever the real one did)
    if (mv && mv.normal && !mv.air && !mv.jug && !mv.super && !mv.grab && h && !h.grab && !h.superHit && !h.juggle && !h.launch && !h.bounce && !h.stunT && a.y <= 0 && d.y <= 0 && d.state !== 'knock' && !d.juggle && !(mv.stance === 'c' || mv.crouch) && mv.str === 1) { // (only against someone on the ground: a hit on a juggled opponent stays what it was)
      if (mv.kind === 'p' && h.kd && !h.proj) { h = { ...h, kd: false }; arguments[2] = h; } // I: never a knockdown — it is the big push instead (see NORMAL_PUSH p1s)
      else if (mv.kind === 'k' && K_STRING.has(a.key) && h.kd && !h.proj) { h = { ...h, kdVx: Math.max(h.kdVx || 0, K_FAR_VX), kdVy: h.kdVy || 8.5, bpush: K_FAR_PX / 5 / (a.ch.pushMul || 1) }; arguments[2] = h; kFar = true; } // (Kuro, Tetsu, Mei: K starts K, K — the second K is their knockdown, flung just as far)
      else if (mv.kind === 'k' && !mv.inString && !mv.chainDepth && K_KD.has(a.key)) { h = { ...h, kd: true, kdVx: Math.max(h.kdVx || 0, K_FAR_VX), kdVy: h.kdVy || 8.5, bpush: K_FAR_PX / 5 / (a.ch.pushMul || 1) }; arguments[2] = h; kFar = true; } // K: knocks down, and far
    }
    if (mv && mv.normal && !mv.air && !mv.jug && !mv.super && !mv.grab && h && !h.proj && !h.kd && !h.launch && !h.bounce && !h.juggle && !h.stunT && !h.grab && !h.superHit && a.y <= 0) {
      px = normalPushPx(a, mv);
      if (px) { const u = px / PUSH_PX / (a.ch.pushMul || 1); h = { ...h, push: u, bpush: u * 3 }; arguments[2] = h; } // (a hit slides them 3 x push, a guard slides them bpush: x3 so a guarded blow pushes exactly as far as a hit)
    }
    const dist0 = Math.abs(d.x - a.x), r = base.apply(this, arguments);
    if ((px || kFar) && r === 'block' && d.state === 'blockstun' && !h.proj) { // (guard: the block stun is short and the slide stops with it, so pick the speed that covers the same distance as the hit would — slide in n frames = speed x (1 - 0.8^n) / 0.2)
      const side = Math.sign(d.x - a.x) || a.facing, n = Math.max(1, d.stun | 0);
      d.vx = side * Math.min(80, (kFar ? K_FAR_PX : px) * 0.2 / (1 - Math.pow(0.8, n))); wallPush(a, d, side);
    }
    if (px && (r === 'hit' || r === 'block') && isSpec(a) && a.kb) { // (the special-move engine halves the wall push-back: for normals the attacker takes the whole of what the wall wouldn't)
      const side = Math.sign(d.x - a.x) || a.facing, v = Math.abs(d.vx), room = side > 0 ? WALL_R - d.x : d.x - WALL_L, lost = clamp(1 - room / (v / 0.2), 0, 1);
      if (v && lost > 0) a.kb = -side * v * lost;
    }
    if (px && (r === 'hit' || r === 'block')) {
      const ex = a.pexch;
      const lim = mv.str === 1 || mv.stance === 'c' || mv.crouch ? 3 : 5; // (hits the blows may keep connecting for: U, J 5 / I, K and every crouching normal 3)
      if (!ex || ex.tgt !== d || game.frame - ex.t > PUSH_HOLD) a.pexch = { tgt: d, sep: dist0 + px, t: game.frame, n: 1, lim };
      else { ex.sep = Math.max(ex.sep, dist0) + px; ex.t = game.frame; ex.n++; ex.lim = Math.min(ex.lim, lim); }
    }
    return r;
  }; }
{ const base = checkHits; checkHits = function (a, o) {
    if (a && a.kcNow) return base.apply(this, arguments); // (Kuro's double: it stands where it stands — the attacker's own walk-in rule is for the real body)
    const ex = a && a.pexch;
    if (ex) {
      if (ex.tgt !== o || game.frame - ex.t > PUSH_HOLD || ['knock', 'down', 'ko'].includes(o.state) || ['hitstun', 'knock', 'blockstun', 'stunned', 'down', 'gbreak', 'ko'].includes(a.state)) a.pexch = null;
      else if (ex.ax != null && ex.n >= ex.lim - 1 && !(a.state === 'attack' && a.move && !a.move.normal) && !(typeof srApplies === 'function' && srApplies(a, o))) { // (1.7.14: a guarded multi-hit opener of Kagura's — three cuts count as three exchange hits — used the limit up before the finisher; her finisher closes in as a designed string does: js/string-reach.js) // (the first blows of an exchange — a designed string — close in as they always did; from the last one on, the walk-in and the step-in are held back. Techniques and supers are never) // (cancel what the attacker moved TOWARDS the opponent since the last frame while he is inside the built-up spacing)
        const dir = Math.sign(o.x - a.x) || a.facing, adv = (a.x - ex.ax) * dir, dist = Math.abs(o.x - a.x);
        if (adv > 0 && dist < ex.sep) a.x = clamp(a.x - dir * Math.min(adv, ex.sep - dist), WALL_L, WALL_R);
      }
    }
    const r = base.apply(this, arguments);
    if (a && a.pexch) a.pexch.ax = a.x;
    return r;
  }; }
// A normal that lands and is cancelled into a technique (or a super): the push that was still carrying them away stops there, so the technique — a two-hit kick, a slide — reaches them
// where they stand and every hit of it lands (1.7.5). Without this the big push of I (and the others) left them out of reach of the follow-up's later hits.
{ const base = startMove; startMove = function (f, mv) {
    const r = base.apply(this, arguments);
    try { const ex = f && f.pexch, m = f && f.state === 'attack' && f.move;
      if (ex && m && !m.normal && !f.kcNow && game.frame - ex.t <= 20) { const o = ex.tgt; if (o && other(f) === o && ['hitstun', 'blockstun'].includes(o.state) && Math.abs(o.vx) > 0.5) o.vx = 0; } } catch (e) {}
    return r; }; }
