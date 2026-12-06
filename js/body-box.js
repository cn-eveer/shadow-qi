'use strict';
/* ================= the body's collision box covers the whole body =================
   Two boxes belong to the body: the one the opponent's blows are tested against (hurtbox) and the one that stops two fighters walking through each other (the push box, drawn
   in yellow in training's H view). Both now cover the whole silhouette as drawn this frame: feet to the top of the head, and from the back foot to the front hand — the arms and
   legs too, wherever the pose has put them (the limb that is itself throwing a blow is left to its own hit box, as before).
   Its reach toward the other fighter (14 to 46 px) is read from the silhouette each frame, so it is smaller or longer with the technique.
   Loaded after hits.js and spec-engine.js. */
const BODY_BOX = { minHalf: 14, push: 22 }; // (push: how far each body reaches toward the other when they push — the torso's width, as before; the hurt box is the whole silhouette)
function jointsBox(d, skipThrowing) {
  const J = solve(d.pose), s = d.ch.scale || 1, dir = d.facing * (typeof tailSxOf === 'function' && tailSxOf(d) < 0 ? -1 : 1), hu = d.hipUp || 0;
  const mv = d.move && d.state === 'attack' && d.move, skip = skipThrowing && mv ? (mv.hurtSkip || mv.limbJoint || (d.key === 'kappa' ? 'h1' : null)) : null;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const k of ['hip', 'sh', 'head', 'e1', 'h1', 'e2', 'h2', 'k1', 'f1', 'k2', 'f2']) { if (k === skip) continue; const j = J[k], wx = d.x + (d.animDX || 0) + dir * s * j[0], wy = d.y + s * (j[1] + hu);
    if (wx < x0) x0 = wx; if (wx > x1) x1 = wx; if (wy < y0) y0 = wy; if (wy > y1) y1 = wy; }
  const pad = 7 * s; return { x0: x0 - pad, x1: x1 + pad, y0: Math.max(0, y0 - pad), y1: y1 + pad };
}
// the body's collision box this frame: the silhouette as drawn (feet to head, back foot to front hand), as small or as long as the technique's pose makes it, in the air as well as on the
// ground; the limb that is itself throwing a blow is left out (its reach is the hit box's business, and would only push the attacker off the one he is hitting)
function bodyBox(f) { const h = BODY_BOX.minHalf;
  if (!f.pose) return { x0: f.x - 22, x1: f.x + 22, y0: f.y, y1: f.y + 135 * (f.ch.scale || 1) };
  const b = jointsBox(f, true); return { x0: Math.min(b.x0, f.x - h), x1: Math.max(b.x1, f.x + h), y0: b.y0, y1: b.y1 }; }
const bodyExt = (f, sd) => BODY_BOX.push * (f.ch && f.ch.scale ? Math.max(0.9, f.ch.scale / (CHARS[f.key] && CHARS[f.key].scale || f.ch.scale)) : 1);
// A jump meets the other body in the air, but a fighter whose feet are above the other's chest may go over him (and land on the far side); at any lower height they stop at each other.
const bodiesClearY = (a, b) => { if ((a.y > 8) !== (b.y > 8)) return true; /* (1.7.1: a jumper goes over a body on the ground, whatever the height; two jumpers meet) */ const A = bodyBox(a), B = bodyBox(b); return A.y0 >= B.y1 - 45 || B.y0 >= A.y1 - 45; }; // (feet above his chest: over him)
// The hurt box (what the opponent's blows are tested against) is the same silhouette — feet to the top of the head, back foot to front hand — so it is smaller or longer with each pose:
// crouched, leaning back, a fist or a foot thrown out (the limb that is itself throwing a blow stays out of it, as before). Launched and lying bodies keep the game's own boxes.
{ const base = hurtbox; hurtbox = function (d) { const hb = base.apply(this, arguments);
    if (!hb || !d || !d.pose || ['knock', 'down'].includes(d.state) || d.hidden) return hb;
    const b = jointsBox(d, true), s = d.ch.scale || 1, atk = d.state === 'attack' && d.move, crouched = d.y <= 0 && (d.state === 'crouch' || (d.state === 'blockstun' && d.cguard) || (d.state === 'hitstun' && d.crouchHit) || (atk && (atk.crouch || atk.low)));
    // (the game's own box stays the floor — a standing fighter is as tall as anyone, so a high blow still hits him, a crouched one is ducked — and the silhouette adds what lies beyond it: the hands and the back foot)
    return { x0: Math.min(hb.x0, b.x0), x1: Math.max(hb.x1, b.x1), y0: Math.min(hb.y0, b.y0), y1: crouched ? Math.min(hb.y1, b.y1 + 8 * s) : Math.max(hb.y1, b.y1 + 8 * s) }; }; }
{ const base = drawHitboxDebug; drawHitboxDebug = function () { const r = base.apply(this, arguments);
    for (const f of fighters) { if (f.hidden || lbOn(f)) continue; drawHitBox(bodyBox(f), '255,215,60', 0.05, 0.95); } return r; }; }
