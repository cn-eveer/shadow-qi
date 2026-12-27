'use strict';
/* ================= Hohen: hit boxes in the training view (1.7.23, owner: 'there's no hit box properly shown for the golem attacks') =================
   Display only: nothing here changes what hits. The golem walking on its own and the air stone moves test reach by distance or call applyHit
   themselves, so the H view had no red box for them. Red = can hit now, blue = the golem's body (what catches or stops a blow).
   The golem's tests compare the opponent's centre: the box is that range minus how far their body sticks out, so "red touches blue" is the real rule.
   Numbers are the ones in gwTick / gwFollowTick (js/hohen-golems.js): change both together. */
const HBX_SHOW = 4; // (one-frame blows stay drawn this long so they can be seen)
const HBX_HOLD = 6; // (a box that made contact stays this many frames after the hit pause: most blows land on their first live frame)
const hbxKeep = (f, boxes) => { if (boxes && boxes.length) f.hbx = { boxes, n: HBX_HOLD }; };
function gwBoxes(f, o) {
  const w = f.gw; if (!w || w.ph === 'out' || w.ph === 'dust' || o.ko) return [];
  const parts = lbOn(o) ? lbHurtParts(o) : null, hu = parts && parts.length ? lbUnion(parts) : hurtbox(o, false, true), min = HW_W + pushMin(f, o) / 2; // (their body as this view draws it)
  const front = hu ? clamp((w.d > 0 ? o.x - hu.x0 : hu.x1 - o.x), 0, 90) : 25, back = hu ? clamp((w.d > 0 ? hu.x1 - o.x : o.x - hu.x0), 0, 90) : 25; // (how far it sticks out from their centre, toward the golem and away)
  // the front edge is the real reach; the back edge is only trimmed where it matters (the stomp, which works both ways)
  const box = (a, b, y1, both) => { const n = both ? a + back : a, far = Math.max(n + 6, b - front); return { x0: w.x + (w.d > 0 ? n : -far), x1: w.x + (w.d > 0 ? far : -n), y0: 0, y1 }; }; // (a..b: range of their centre, forward of the golem)
  if (w.air) return w.pt < HW_AT ? [] : [{ ...box(-min - 20, min + 20, 0), y0: Math.max(0, w.y + hwAOff(w) - 10), y1: w.y + hwAOff(w) + 90 }]; // (gwAirTick: their feet within 50 px of w.y + hwAOff)
  if (w.ph === 'throw') return [];
  if (w.ph === 'go') return w.t <= HW[w.kind].wait ? [] : w.kind === 'walk' ? [box(-min, min + 10, 120)] : w.kind === 'tackle' && !w.done ? [box(-min, min + 20, 140)] : [];
  if (w.ph === 'swing') return w.pt >= 8 && w.pt < 8 + HBX_SHOW ? [box(-40, HW.counter.reach, 150)] : [];
  if (w.ph === 'upper') return w.pt >= HW_UP_AT && w.pt < HW_UP_AT + 10 && !w.done ? [box(-40, HW_UP_R, HW_UP_H)] : [];
  if (w.ph === 'charge') return [box(-min, min + 20, 140)];
  if (w.ph === 'lunge') return w.pt >= 8 ? [box(-min - 20, min + 20, 120)] : [];
  if (w.ph === 'stomp') return w.pt >= HW_STOMP_AT && w.pt < HW_STOMP_AT + HBX_SHOW ? [box(-HW_STOMP_R, HW_STOMP_R, 14, true)] : [];
  return []; }
function haLiveBox(f) { // the air arts and the Stone Crane: live through their active frames until every hit has landed
  const mv = f.state === 'attack' && f.move, M = mv && mv.haM; if (!M) return null;
  const k = f.mf - M.su; if (k <= 0 || k > M.ac || (mv.haDone && M.at.every((t, i) => mv.haDone[i]))) return null;
  return haBox(f, M); }
// remember the box of a blow that lands (the clock is Hohen's own update, which stands still during the hit pause)
{ const base = gwHit; gwHit = function (f, o) { const b = gwBoxes(f, o), r = base.apply(this, arguments); if (r) hbxKeep(f, b); return r; }; }
{ const base = gwTick; gwTick = function (f, o) { const w = f.gw, ph = w && w.ph, r = base.apply(this, arguments);
  if (w && f.gw === w && ph !== 'grab' && w.ph === 'grab') { const now = [w.ph, w.pt]; w.ph = ph; w.pt = 99; hbxKeep(f, gwBoxes(f, o)); [w.ph, w.pt] = now; } // (the walking / lunging golem's catch)
  return r; }; }
{ const base = haHit; haHit = function (f, o, mv, M, n) { const r = base.apply(this, arguments); if (mv.haDone[n]) hbxKeep(f, [haBox(f, M)]); return r; }; }
{ const base = update; update = function (f, o, inp) { if (f && f.hbx && --f.hbx.n < 0) f.hbx = null; return base.apply(this, arguments); }; }
{ const base = drawHitboxDebug; drawHitboxDebug = function () {
  const r = base.apply(this, arguments);
  for (const f of fighters) {
    if (f.key !== 'alchemist' || f.hidden) continue;
    const o = other(f);
    if (f.gw && f.gw.ph !== 'out' && f.gw.ph !== 'dust') { drawHitBox(hwBody(f.gw), '90,180,255', 0.12, 0.7); for (const b of gwBoxes(f, o)) drawHitBox(b, '255,70,70', 0.3, 0.95); }
    const s = f.hgW && hgSolid(f); if (s) drawHitBox({ x0: s.x - HG_HALF, x1: s.x + HG_HALF, y0: 0, y1: 165 }, '90,180,255', 0.12, 0.7);
    const h = haLiveBox(f); if (h) drawHitBox(h, '255,70,70', 0.3, 0.95);
    if (f.hbx) for (const b of f.hbx.boxes) drawHitBox(b, '255,70,70', 0.3, 0.95);
  }
  return r; }; }
