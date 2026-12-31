'use strict';
/* ================= hit detection ================= */
// Mei: the hitbox is the staff itself — a chain of small boxes along the whole of it, butt end to tip, laid exactly
// where drawStaff puts it (the same stretch on Extending Staff), plus the in-between positions since last frame so a fast swing
// can't pass someone without touching them. Overlap is tested box by box, so only the stick hits, not the rectangle around it.
// Where Mei's staff is, in pose space: both hands on it, held near the back end with the long end out front — or, with her hands
// close together, held at the middle along her forearm. Between the two it blends (it used to switch outright at a 14px hand gap,
// so a swing whose hands drifted across it snapped the staff round and back). drawStaff and the hitbox both read this.
function staffLine(J, ext, spinAngle, flat) {
  if (spinAngle != null && flat) { const c = Math.cos(spinAngle), n = Math.sin(spinAngle); return [[J.h1[0] - c * 92, J.h1[1] + n * 3], [J.h1[0] + c * (92 + ext), J.h1[1] - n * 3], c < 0 ? -1 : 1, 0]; } // (spun flat along the floor: round her hand, seen side-on)
  if (spinAngle != null) { const ux = Math.cos(spinAngle), uy = Math.sin(spinAngle); return [[J.h1[0] - ux * 92, J.h1[1] - uy * 92], [J.h1[0] + ux * (92 + ext), J.h1[1] + uy * (92 + ext)], ux, uy]; }
  const hx = J.h1[0] - J.h2[0], hy = J.h1[1] - J.h2[1], L = Math.hypot(hx, hy), fx = J.h1[0] - J.e1[0], fy = J.h1[1] - J.e1[1], F = Math.hypot(fx, fy) || 1;
  const w = clamp((L - 12) / 3, 0, 1); let ux = fx / F * (1 - w) + (L ? hx / L : 0) * w, uy = fy / F * (1 - w) + (L ? hy / L : 0) * w; const U = Math.hypot(ux, uy);
  if (U < 0.2) { ux = fx / F; uy = fy / F; } else { ux /= U; uy /= U; }
  const back = 92 + (34 - 92) * w, front = 92 + (150 - 92) * w, c0 = [J.h1[0] + (J.h2[0] - J.h1[0]) * w, J.h1[1] + (J.h2[1] - J.h1[1]) * w];
  return [[c0[0] - ux * back, c0[1] - uy * back], [J.h1[0] + ux * (front + ext), J.h1[1] + uy * (front + ext)], ux, uy];
}
const staffSpinAt = (f, mv) => f.key === 'staff' && mv && mv.label === 'Windmill Swing' ? 3.0 - 0.32 * (f.mf - mv.startup) : f.mf * 0.7 * f.facing; // (1.7.16, owner: 'Mei's K is wrong': Windmill Swing is a pole turning at 18 deg a frame from behind, over the top, to the front: the drawing, the box and the arc effect all read this angle)
// hit checks run before this frame's pose is set (updatePose), so a box read off f.pose is a frame behind what's drawn. For Mei's moves that
// author their own motion (poseFn: a pure function of the frame), use the pose being drawn this frame, so the hitbox is on the staff you see.
const livePose = f => ((f.key === 'staff' || f.key === 'paladin' || f.key === 'kappa' || f.key === 'salary') && f.state === 'attack' && f.move && f.move.poseFn && !(f.pre > 0) && f.move.poseFn(f, f.mf)) || f.pose; // a twirling staff's angle: 0.7 rad a frame, as it always spun
function staffSeg(f, mv) {
  let pose = livePose(f), ext = staffExtAt(f, mv), short = false, butt = false;
  // (1.7.16, owner: 'Mei's hit box must be along the stick'): while drawing, Mei's staff is aimed at its box (meiStaffNow: the arms turn, the staff stretches) and drawn at a fixed total length with the butt end trailing (MEI_SHORT) — the box must read the SAME staff, not the raw pose
  if (f.key === 'staff' && typeof meiStaffNow === 'function' && f.kStaff && f.kStaff.w > 0 && !mv.spinStaff) { const now = meiStaffNow(f, pose); if (now) { pose = now.pose; ext = now.ext; short = true; butt = typeof MEI_BUTT_L !== 'undefined' && MEI_BUTT_L.has(mv.label); } }
  const J = solve(pose), s = f.ch.scale, d = f.facing, hu = f.hipUp || 0, k = f.mf - mv.startup;
  const spin = mv.spinStaff && f.mf > Math.max(1, mv.startup - 4) ? staffSpinAt(f, mv) : null;
  let a, b; { const s0 = typeof MEI_SHORT !== 'undefined' ? MEI_SHORT : false, b0 = typeof MEI_BUTT !== 'undefined' ? MEI_BUTT : false; if (short) { MEI_SHORT = true; MEI_BUTT = butt; } try { [a, b] = staffLine(J, ext, spin, mv.floorSpin); } finally { if (short) { MEI_SHORT = s0; MEI_BUTT = b0; } } } if (mv.staffFront && spin == null) a = J.h1; // (staffFront: only the striking end, hand to tip — a low poke's hitbox stays low)
  const W = p => lbRot(f, [f.x + (f.animDX || 0) + d * s * p[0], f.y + s * (p[1] + hu)]);
  return [W(a), W(b)]; // (the whole staff as drawn, butt end to tip)
}
function staffBoxes(f, mv, line) {
  if (!line && mv.spinStaff && !mv.floorSpin && mv.label !== 'Windmill Swing' && f.mf > Math.max(1, mv.startup - 4)) { // twirling: the staff is a blur all the way round her hand — a disc of small boxes out to its length, not a rectangle
    const J = solve(livePose(f)), s = f.ch.scale, hu = f.hipUp || 0, c = [f.x + (f.animDX || 0) + f.facing * s * J.h1[0], f.y + s * (J.h1[1] + hu)], r = 14 * s, out = [];
    const ex = staffExtAt(f, mv) || 0; for (const R of ex > 0 ? [0, 22, 44, 66, 88, 110, 92 + ex * 0.5, 92 + ex].filter(r => r <= 92 + ex) : [0, 22, 44, 66, 88, 92]) for (let k = 0; k < (R ? Math.round(R / 8) : 1); k++) { const an = k / Math.round(R / 8 || 1) * Math.PI * 2, x = c[0] + Math.cos(an) * R * s, y = c[1] + Math.sin(an) * R * s; out.push({ x0: x - r, x1: x + r, y0: Math.max(0, y - r), y1: y + r }); }
    return out;
  }
  const seg = staffSeg(f, mv), prev = mv.stSeg && mv.stSegMf === f.mf - 1 ? mv.stSeg : null; mv.stSeg = seg; mv.stSegMf = f.mf;
  const r = 14 * f.ch.scale, out = [], L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const segs = prev ? [0.34, 0.67, 1].map(t => [L(prev[0], seg[0], t), L(prev[1], seg[1], t)]) : [seg];
  for (const [a, b] of segs) for (let i = 0; i <= 8; i++) { const p = L(a, b, i / 8); out.push({ x0: p[0] - r, x1: p[0] + r, y0: Math.max(0, p[1] - r), y1: p[1] + r }); }
  return out;
}
// Lyra: her blows are the magic drawn where they land (drawEffects), so the hitbox is that magic: the crystal fist's circle, the floor
// glyph (low), the column of a ground burst, the giant fist's shape — not the much wider box the move carries for the other systems
function lyraParts(f, mv, o) {
  const s = f.ch.scale, d = f.facing, out = [], at = (lx, ly) => [f.x + d * lx * s, f.y + ly * s], box = (cx, cy, hw, hh) => ({ x0: cx - hw, x1: cx + hw, y0: Math.max(0, cy - hh), y1: cy + hh });
  if (mv.psyFist) { const [px, py, sc] = mv.psyFist, R = Math.max(14, 30 * (sc || 1) * s), c = at(px, py); out.push(box(c[0], c[1], R, R)); }
  if (mv.giantFist) { const [gx, gy, sc] = mv.giantFist, k = (sc || 1) * s, c = at(gx, gy); out.push({ x0: Math.min(c[0] - d * 34 * k, c[0] + d * 28 * k), x1: Math.max(c[0] - d * 34 * k, c[0] + d * 28 * k), y0: Math.max(0, c[1] - 22 * k), y1: c[1] + 22 * k }); }
  if (mv.floorGlyph) { const gx = f.x + d * mv.floorGlyph * s; const k = mv.lnBig || 1; out.push({ x0: gx - 38 * k, x1: gx + 38 * k, y0: 0, y1: 40 * k }); }
  if (mv.groundBurst) { const gx = f.x + d * mv.groundBurst * s; const k = mv.lnBig || 1; out.push({ x0: gx - 36 * k, x1: gx + 36 * k, y0: mv.groundHigh ? 100 * s : 0, y1: mv.groundHigh ? 240 * s : 200 }); }
  if (mv.shardsTo && o) { const k = (f.mf - mv.startup + 3) / 9; for (let i = 0; i < 3; i++) { const t = clamp(k * 2.2 - i * 0.15, 0, 1), x = lerp(f.x + d * 30, o.x, t), y = lerp(f.y + 100, o.y + 70, t) - (i - 1) * 12; out.push(box(x, y, 14, 9)); } } // (the three shards, where Shard Barrage draws them)
  if (mv.orbitRunes) for (let i = 0; i < 4; i++) { const an = f.mf * 0.4 + i * Math.PI / 2, r = 40 + f.mf * 3; out.push(box(f.x + Math.cos(an) * r, f.y + 90 - Math.sin(an) * r * 0.5, 14, 14)); } // (Orbit Burst's four runes, as drawn)
  const kB = FX_FIT ? LY_BOX_FX : LY_BOX; if (kB !== 1) for (const b of out) { // 1.7.14 (owner: every Lyra hit box 60% smaller, range kept): the far edge stays where it was (owner: keep the farthest hit), the box shrinks toward her; ground boxes keep their floor, the others shrink around their middle
    const w = (b.x1 - b.x0) * kB; if (mv.lyNear) { const m = (b.x0 + b.x1) / 2; b.x0 = m - w / 2; b.x1 = m + w / 2; } else if (d > 0) b.x0 = b.x1 - w; else b.x1 = b.x0 + w; // (U, J, ↓J: the box is the circle itself, centred on it)
        const h = (b.y1 - b.y0) * kB; if (b.y0 > 0) { const m = (b.y0 + b.y1) / 2; b.y0 = m - h / 2; b.y1 = m + h / 2; } else b.y1 = h; }
  if (mv.giantFist && mv.gfSweep && mv.gfPrevGx != null && out.length) { const g = out[mv.psyFist ? 1 : 0], p = at(mv.gfPrevGx, mv.giantFist[1])[0]; if (g) out.push({ x0: Math.min(p, g.x0), x1: Math.max(p, g.x1), y0: g.y0, y1: g.y1 }); } // (1.7.19: Spirit Fist from up close: the stretch the fist flew through since the last frame hits too)
  for (const b of out) { if (b.x1 > WALL_R) { const dx = b.x1 - WALL_R; b.x0 -= dx; b.x1 = WALL_R; } if (b.x0 < WALL_L) { const dx = WALL_L - b.x0; b.x1 += dx; b.x0 = WALL_L; } } // (a spell cast at someone against the wall stays inside the stage: its box is pushed back in, still on them)
  return out.length ? out : null;
}
const lyWallX = x => Math.max(WALL_L, Math.min(WALL_R, x)); // (1.7.14, owner: Lyra's magic never goes past the stage wall)
const LY_BOX_FX = 0.9; // (1.8.4: her circles, floor signs and columns hit almost to the drawn edge)
const LY_BOX = 0.6; // Lyra's hit boxes are 60% of the drawn size (1.8.4, owner: bigger; was 0.52); the circles are drawn full size
// Aldric's greatsword: the angle it's held at — along his forearm, raised at the wrist (or whirling). drawGreatsword and the hitbox both read this.
function swordDir(J, wrist, spinAngle) {
  if (spinAngle != null) return [Math.cos(spinAngle), Math.sin(spinAngle)];
  const th = Math.atan2(J.h1[1] - J.e1[1], J.h1[0] - J.e1[0]) + (wrist != null ? wrist : 0.6); return [Math.cos(th), Math.sin(th)];
}
// Aldric: the hitbox is what he hits with — the sword (a chain of small boxes from the pommel to the tip, plus where it swept since the last
// frame), the shield on a shield blow, a knee or foot on a knee or a kick — read off the pose drawn this frame
// how far a blade of light (staffExt) reaches out beyond the weapon this frame: it grows over 3 frames from extFrom (the start of the
// active frames unless the move says), stays out to the end of them, and fades over 6 — the drawing and the hitboxes all read this
function staffExtAt(f, mv) {
  if (!mv || !mv.staffExt) return 0;
  const k = f.mf - (mv.extFrom != null ? mv.extFrom : mv.startup), on = mv.startup + mv.active - (mv.extFrom != null ? mv.extFrom : mv.startup);
  return mv.staffExt * (k <= 0 ? 0 : k <= 3 ? k / 3 : k <= on ? 1 : Math.max(0, 1 - (k - on) / 6));
}
// the kappa: his claws are the hitbox — a short chain from the hand out past the claw tips (both hands when he rakes with both),
// swept from where they were last frame so a fast swipe can't skip past someone; his body when he dives or slides belly-first;
// the Water Cannon's jet only as far as it has reached
function kappaParts(f, mv) {
  const s = f.ch.scale, d = f.facing, hu = f.hipUp || 0, W = p => [f.x + (f.animDX || 0) + d * s * p[0], f.y + s * (p[1] + hu)];
  if (mv.longRange) { const L = Math.max(0, Math.min(mv.jetLen || 680, (f.mf - mv.startup + 1) * 70)), x0 = f.x + d * 38 * s, y = f.y + 128 * s; return [{ x0: Math.min(x0, x0 + d * L), x1: Math.max(x0, x0 + d * L), y0: y - 30, y1: y + 18 }]; } // (as drawn: see its drawFX)
  if (mv.grab || mv.jug || mv.pose === 'kBelly' || mv.pose === 'kCurl' || (mv.claw && mv.claw[5] === 'tgt') || /^(Claw Plunge|Water Drop)$/.test(mv.label || '')) return null; /* (those two: the crest of water, 1.8.6) */ // (throws, the belly and shell moves, and the juggles — he hops up into them and the claws rake on them, where the slash is drawn — keep their own boxes)
  const J = solve(livePose(f)), r = 13 * s;
  if (/Peck|Bite/.test(mv.label || '') || /kPeck|kBite/.test(mv.pose || '')) { const c = W([J.head[0] + 6, J.head[1] + 4]); return [{ x0: c[0] - 18 * s, x1: c[0] + 18 * s, y0: Math.max(0, c[1] - 16 * s), y1: c[1] + 16 * s }]; } // (a peck or a bite: his beak)
  const both = /kClawX|kPounce|kDive/.test(mv.pose || '');
  const chain = (h, e) => { const dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1; return [0, 0.5, 1].map(t => W([h[0] + dx / L * 22 * t, h[1] + dy / L * 22 * t])); }; // (hand to just past the claw tips)
  const pts = chain(J.h1, J.e1).concat(both ? chain(J.h2, J.e2) : [], mv.air ? [W(J.f1), W(J.f2)] : [], mv.pose === 'kDive' ? [W(J.head)] : []); // (in the air he rakes with his clawed feet too)
  const prev = mv.kpPts && mv.kpMf === f.mf - 1 && mv.kpPts.length === pts.length ? mv.kpPts : null; mv.kpPts = pts; mv.kpMf = f.mf;
  const out = []; for (let i = 0; i < pts.length; i++) for (const t of prev ? [0.5, 1] : [1]) { const p = prev ? [prev[i][0] + (pts[i][0] - prev[i][0]) * t, prev[i][1] + (pts[i][1] - prev[i][1]) * t] : pts[i]; out.push({ x0: p[0] - r, x1: p[0] + r, y0: Math.max(0, p[1] - r), y1: p[1] + r }); }
  return out;
}
// Tanaka (and his angel and devil): his fist, his foot or his briefcase is the hitbox — a short chain swept from where it was last frame —
// and the devil's tail is boxed along the tail as it's drawn (see tailArcFX / drawTail); rays, chains, breath and whole-body moves keep their own boxes
function tanakaParts(f, mv) {
  const s = f.ch.scale, d = f.facing, hu = f.hipUp || 0, W = p => [f.x + (f.animDX || 0) + d * s * p[0], f.y + s * (p[1] + hu)], pose = mv.pose || '', lab = mv.label || '';
  const sweep = (key, pts, r) => { const prev = mv[key] && mv[key + 'Mf'] === f.mf - 1 && mv[key].length === pts.length ? mv[key] : null; mv[key] = pts; mv[key + 'Mf'] = f.mf;
    const out = []; for (let i = 0; i < pts.length; i++) for (const t of prev ? [0.5, 1] : [1]) { const p = prev ? [prev[i][0] + (pts[i][0] - prev[i][0]) * t, prev[i][1] + (pts[i][1] - prev[i][1]) * t] : pts[i]; out.push({ x0: p[0] - r, x1: p[0] + r, y0: Math.max(0, p[1] - r), y1: p[1] + r }); } return out; };
  if (mv.label === 'Briefcase Meteor') return null; // (the case and the ring it leaves on the floor)
  if (mv.id === 'saRay' || mv.id === 'saRayLow') { const low = mv.id === 'saRayLow', J0 = solve(f.pose), ex = f.x + (f.animDX || 0) + d * s * (J0.head[0] + 9), ey = f.y + s * (J0.head[1] + (f.hipUp || 0) + 2), tx = f.x + d * (mv.rayL || (low ? 380 : 420) * s), ty = mv.rayY != null ? mv.rayY : low ? 18 : f.y + 110 * s, n = 22, out = []; // (his eye rays: boxed along the beam as drawn — eyePos to its end; the low one only where it's down at their feet)
    for (let i = 0; i <= n; i++) { const x = ex + (tx - ex) * i / n, y = ey + (ty - ey) * i / n; if (!low || y < 50) out.push({ x0: x - 10, x1: x + 10, y0: Math.max(0, y - 10), y1: y + 10 }); } return out.length ? out : [{ x0: -9999, x1: -9998, y0: -99, y1: -98 }]; }
  if (mv.id === 'smCoffee') { const out = []; for (let i = 0; i < 9; i++) { const k = (f.mf - 9 + i * 0.4) / 10; if (k < 0 || k > 1.1) continue; const x = f.x + d * 60 + d * k * 90, y = f.y + 115 + Math.sin(k * Math.PI) * 30 - i * 3; out.push({ x0: x - 10, x1: x + 10, y0: Math.max(0, y - 10), y1: y + 10 }); } return out.length ? out : [{ x0: f.x + d * 55, x1: f.x + d * 65, y0: f.y + 110, y1: f.y + 120 }]; } // (Hot Coffee: the splash itself, drop by drop, as drawn)
  if (mv.id === 'sdChainB') { const L = Math.min(290, (f.mf - 10) * 60), x0 = f.x + d * 20 * s, y = f.y + 82 * s; const xe = x0 + d * L; return [{ x0: Math.min(x0, xe), x1: Math.max(x0, xe) + 14, y0: y - 14, y1: y + 14 }]; /* (1.7.16: one box along the whole chain; four 28 px boxes left gaps, and the hit only came at frame 45) */ } // (Hell Chain: along the chain as drawn, out to its spearhead)
  if (mv.id === 'sdTail' || mv.id === 'sdFeintSweep') { const S = mv.startup, mf = f.mf, k = sdTailK(mv, mf), an = Math.PI * (1 - k), L = 150 * s, bx = f.x + d * 14 * s; // (Tail Sweep: its own tail, round along the floor — see its drawFX)
    const J2 = solve(livePose(f)); return sweep('tlPts', [0.6, 0.8, 1].map(u => [bx + Math.cos(an) * L * u * d, 12 + Math.sin(an) * 26 * u]).concat(mv.id === 'sdFeintSweep' ? [W(J2.f1)] : []), 14 * s); } // (and, sliding in on the feint, his foot)
  if (mv.tail && !mv.jug) { // the tail: its tip on its arc this frame, and the outer half of the curve back to his rear
    const T = mv.tail, S = mv.tailS != null ? mv.tailS + 1 : mv.startup, end = S + (mv.tailS != null ? 3 : (mv.active || 4)), mf = f.mf;
    const k = tailK(mv, mf, S, end), an = mv.tailPath ? mv.tailPath(mf) : T.a0 + (T.a1 - T.a0) * k, L = T.len * s;
    const cx = f.x + d * 14 * s, cy = f.y + (T.h || 90) * s, tip = [cx + Math.cos(an) * L * d, cy + Math.sin(an) * L];
    const J = solve(f.pose), b = [f.x + (f.animDX || 0) + d * 14 * s, f.y + s * (J.hip[1] + (f.hipUp || 0)) - 4], c = [(b[0] + tip[0]) / 2 - d * 18, Math.max(b[1], tip[1]) + 26];
    const q = u => [(1 - u) * (1 - u) * b[0] + 2 * (1 - u) * u * c[0] + u * u * tip[0], (1 - u) * (1 - u) * b[1] + 2 * (1 - u) * u * c[1] + u * u * tip[1]];
    const boxes = sweep('tlPts', [0.55, 0.7, 0.85, 1].map(q), 14 * s), lowOnly = mv.low ? boxes.filter(b => b.y0 < 40 * s) : boxes; // (a low tail move hits only where the tail is down at their feet)
    return lowOnly.length ? lowOnly : [{ x0: -9999, x1: -9998, y0: -99, y1: -98 }];
  }
  if (mv.grab || mv.jug || (mv.air && mv.hover) || mv.longRange || (/sDogeza|sArch|saPray|sdBeckon|blast|win|saKneel|sdIdle/.test(pose) && mv.id !== 'saGlide' && mv.id !== 'saDive') || /Coffee|Tie|Paper/.test(lab)) return null; // (the coffee splash, the necktie and the paperwork are the blow, not his fist; the juggles keep their reach up into the air)
  const J = solve(livePose(f)), ext = (h, e, n) => { const dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1; return [0, 0.5, 1].map(t => W([h[0] + dx / L * n * t, h[1] + dy / L * n * t])); };
  if (/Briefcase|Case/.test(lab)) { const dx = J.h1[0] - J.e1[0], dy = J.h1[1] - J.e1[1], L = Math.hypot(dx, dy) || 1; return sweep('tnPts', [8, 22].map(t => W([J.h1[0] + dx / L * t, J.h1[1] + dy / L * t])), 15 * s); } // (the briefcase, swung out in his front hand — see drawSalary)
  if (mv.id === 'saGlide' || mv.id === 'saDive' || /Shove/.test(lab)) return sweep('tnPts', ext(J.h1, J.e1, 8).concat(ext(J.h2, J.e2, 8)), 13 * s); // (both palms: the glide, the shove)
  const out_ = (pts, lowOK) => pts.filter(p => (p[0] - f.x) * d > 12 * s && (lowOK || p[1] > f.y + 20 * s)); // (a fist or foot counts once it's out in front of his body — and a high blow's foot once it's off the floor)
  if (/[Kk]ick|sweep|slideKick|jKick/.test(pose) || /Kick|Sweep|Trip/.test(lab)) { const b = sweep('tnPts', ext(J.f1, J.k1, 12), 13 * s), keep = b.filter(x => out_([[(x.x0 + x.x1) / 2, (x.y0 + x.y1) / 2]], mv.low || /slideKick|sweep/.test(pose)).length); return keep.length ? keep : [{ x0: -9999, x1: -9998, y0: -99, y1: -98 }]; } // (his foot)
  const burst = mv.burst && f.mf > mv.startup && f.mf <= mv.startup + (mv.active || 3) ? [(c => ({ x0: c[0] - 22 * s, x1: c[0] + 22 * s, y0: Math.max(0, c[1] - 22 * s), y1: c[1] + 22 * s }))([f.x + d * mv.burst[0] * s, f.y + mv.burst[1] * s])] : []; // (the angel's light bursting out past his fist: it's part of the blow)
  const fist = sweep('tnPts', ext(J.h1, J.e1, /kClaw/.test(pose) ? 22 : 10).concat(pose === 'kClawX' ? ext(J.h2, J.e2, 22) : []), 13 * s).filter(x => out_([[(x.x0 + x.x1) / 2, (x.y0 + x.y1) / 2]], true).length).concat(burst);
  return fist.length ? fist : [{ x0: -9999, x1: -9998, y0: -99, y1: -98 }]; // (his fist — or the devil's claws, both when he rakes with both — once it's out in front of him)
}
function aldricParts(f, mv) {
  const J = solve(livePose(f)), s = f.ch.scale, d = f.facing, hu = f.hipUp || 0, W = p => [f.x + (f.animDX || 0) + d * s * p[0], f.y + s * (p[1] + hu)];
  const tag = (mv.label || '') + ' ' + (mv.pose || ''), r = 12 * s, sq = (p, hw, hh) => ({ x0: p[0] - hw, x1: p[0] + hw, y0: Math.max(0, p[1] - hh), y1: p[1] + hh });
  const shield = /Shield|Bash|Aegis|Rampart/.test(tag) ? (c => [{ x0: c[0] - 20 * s, x1: c[0] + 20 * s, y0: Math.max(0, c[1] - 40 * s), y1: c[1] + 30 * s }])(W([J.h2[0] + 6, J.h2[1] - 6])) : []; // (a shield blow: the shield too, as drawn on his back arm)
  if (/pShieldPunch|pCrShield|Rampart/.test(tag)) return shield; // (the sword held back: only the shield hits — U, ↓ + U, and the Rampart Charge and Slam)
  if (/Knee|Kick/.test(tag)) { const p = W(/Knee/.test(tag) ? J.k1 : J.f1); return [sq(p, 22 * s, 22 * s)]; }
  if (/Punch|Elbow/.test(tag)) return [sq(W(J.h1), 20 * s, 20 * s)]; // (a punch: his fist)
  if (/Pommel/.test(tag)) { const [ux, uy] = swordDir(J, mv.wrist != null ? mv.wrist : 0.25, null); return [sq(W([J.h1[0] - ux * 18, J.h1[1] - uy * 18]), 22 * s, 22 * s), sq(W(J.h1), 18 * s, 18 * s)]; } // (the pommel and his sword hand, not the blade)
  const k = f.mf - mv.startup, ext = staffExtAt(f, mv);
  const spin = mv.spinStaff && f.mf > Math.max(1, mv.startup - 4) ? staffSpinAt(f, mv) : null, len = 104 + ext;
  if (spin != null) { const c = W(J.h1), out = []; for (const R of [0, 40, 80, 12 + len]) for (let i = 0; i < (R ? Math.round(R / 8) : 1); i++) { const an = i / Math.round(R / 8 || 1) * Math.PI * 2; out.push(sq([c[0] + Math.cos(an) * R * s, c[1] + Math.sin(an) * R * s], r, r)); } return out; } // (whirling: a blur all the way round his hand)
  const [ux, uy] = swordDir(J, mv.wrist != null ? mv.wrist : 0.25, null), seg = [W([J.h1[0] - ux * 16, J.h1[1] - uy * 16]), W([J.h1[0] + ux * (12 + len), J.h1[1] + uy * (12 + len)])];
  const prev = mv.swSeg && mv.swSegMf === f.mf - 1 ? mv.swSeg : null; mv.swSeg = seg; mv.swSegMf = f.mf;
  const L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], segs = prev ? [0.34, 0.67, 1].map(t => [L(prev[0], seg[0], t), L(prev[1], seg[1], t)]) : [seg], out = [];
  for (const [a, b] of segs) for (let i = 0; i <= 6; i++) out.push(sq(L(a, b, i / 6), r, r));
  return out.concat(shield);
}
// Aldric's and the kappa's blows that don't author their own motion: the wind-up pose into the strike pose, spread evenly across the wind-up
// and the active frames (the generic strike snaps into the pose just before they start), with the weapon live from early in the swing
function evenSwing(f, mf) {
  const mv = f.move, su = mv.startup, end = su + (mv.active || 0), r = Math.max(2, Math.round(su * 0.35)); if (mf > end + 3) return null;
  const Wp = POSES[mv.wind] || POSES.idle, Ap = POSES[mv.pose] || POSES.idle;
  if (mf <= r) return lerpPose(f.prevPose, Wp, easeOutQ(mf / r));
  return mf <= end ? lerpPose(Wp, Ap, (mf - r) / Math.max(1, end - r)) : Ap; // (even: the same distance each frame)
}
// Kuro's Iai Slash dashes at 32 px/frame through the opponent — far more than the blade's own reach in one frame —
// so its hitbox also covers whatever ground it swept since the last frame, the same way Mei's staff-tip box does:
// the blade itself can stay a tight box around his arm instead of a wide one guessing where he'll have moved to
function iaiSweepBox(f, mv, hb0) {
  const prev = mv.iaiBox && mv.iaiBoxMf === f.mf - 1 ? mv.iaiBox : null;
  mv.iaiBox = hb0; mv.iaiBoxMf = f.mf;
  return prev ? { x0: Math.min(hb0.x0, prev.x0), x1: Math.max(hb0.x1, prev.x1), y0: Math.min(hb0.y0, prev.y0), y1: Math.max(hb0.y1, prev.y1) } : hb0;
}
// Kunai Slash / Counter Vanish: the hitbox is the kunai exactly as it's drawn — the same hand-to-blade-tip segment
// drawBody lays down for o.blade (draw-fighters.js). Kunai Slash's own poseFn carries the overhead-to-strike swing
// through its active window (not finished before it, the way the generic wind-up would), so this box genuinely moves
// frame by frame with it — starting up near the head and coming down to the arm — instead of a single box sized to
// cover the whole arc at once
function kunaiBox(f) {
  const J = solve(f.pose), s = f.ch.scale, d = f.facing, hu = f.hipUp || 0, past = (f.move && f.move.kunaiReach) || 42; // (how far past the hand the box reaches: a move can shorten it)
  const dx = J.h1[0] - J.e1[0], dy = J.h1[1] - J.e1[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const W = (lx, ly) => [f.x + (f.animDX || 0) + d * s * lx, Math.max(0, f.y + s * (ly + hu))];
  const [hx, hy] = W(J.h1[0], J.h1[1]), [tx, ty] = W(J.h1[0] + ux * past, J.h1[1] + uy * past), pad = 7 * s; // 42 by default: a longer reach past the hand, well past the blade's own drawn 21
  return { x0: Math.min(hx, tx) - pad, x1: Math.max(hx, tx) + pad, y0: Math.max(0, Math.min(hy, ty) - pad), y1: Math.max(hy, ty) + pad };
}
// a hitbox that moves with the limb actually throwing the blow — the kicking foot, the hand holding the fist or the blade —
// instead of a box fixed to his position: read straight off his live pose, so it travels exactly as the limb does, frame by
// frame, through the wind-up and the strike (mv.hitbox is left alone: other systems — CPU reads, height labels, step-in — still use it)
function limbBox(f, mv) {
  const J = solve(livePose(f)), s = f.ch.scale, hu = f.hipUp || 0; let j = J[mv.limbJoint];
  if (f.flipT > 0) { const r = -(1 - f.flipT / (f.flipMax || 20)) * Math.PI * 2, c = Math.cos(r), n = Math.sin(r); j = [j[0] * c - j[1] * n, j[0] * n + j[1] * c]; } // (mid-somersault: turned about the hip with the body, the way drawFighter draws it)
  const x = f.x + (f.animDX || 0) + f.facing * s * j[0], y = Math.max(0, f.y + s * (j[1] + hu));
  const reach = mv.limbReach || 40, back = mv.limbBack != null ? mv.limbBack : 15, up = mv.limbUp || 20, down = mv.limbDown != null ? mv.limbDown : 20;
  return f.facing > 0 ? { x0: x - back, x1: x + reach, y0: Math.max(0, y - down), y1: y + up }
                       : { x0: x - reach, x1: x + back, y0: Math.max(0, y - down), y1: y + up };
}
// no blow reaches further than this in front of its user (Lyra's spells have their own range, LYRA_RANGE)
const MELEE_REACH = 220;
const meleeBox = (f, hb) => f.key === 'psychic' || (f.move && f.move.longRange) || hb[1] <= MELEE_REACH ? hb : [hb[0], Math.max(hb[0] + 30, MELEE_REACH), hb[2], hb[3]];
function boxOf(f, hb) {
  const s = f.ch.scale, [x0, x1, y0, y1] = hb, b0 = f.y + y0 * (f.ch.tallBox ? 1 : s); // tallBox (Tanaka's double possession, 1.4× his size): the blow grows forward and up, but still reaches as low as at normal size
  return f.facing > 0
    ? { x0: f.x + x0 * s, x1: f.x + x1 * s, y0: b0, y1: f.y + y1 * s }
    : { x0: f.x - x1 * s, x1: f.x - x0 * s, y0: b0, y1: f.y + y1 * s };
}
// every → → and ← ← technique can be punished when it's guarded, at least by a quick U, U:
// its user stays stuck in recovery until the guard ends, plus the 9 frames of a U, a margin, and time to dash in if they're far away
// every → → / ← ← technique has a tier:
//  fast  — quick, small: safe when guarded; only a faster attack beats it
//  mod   — a readable tell first (hand signs, a twirl, a wind-up…): a quick jab during the tell counters it; guarded, it's punishable by quick attacks only
//  heavy — a long tell: easy to counter; guarded, it's punished hard (a launcher and a juggle)
// parries and stances count as fast; anything not listed: launchers are heavy, the rest moderate
const TECH_TIER = {
  // Kuro
  moonTempest: 'fast', fullMoon: 'fast', shadowCharge: 'heavy', swordSlash: 'heavy', cloneStrike: 'mod', teleKick: 'mod', flame: 'mod', fireballs: 'mod', vanishSlide: 'heavy', vanishDrop: 'mod',
  // Tetsu (Rising Fist: his uppercut comes out without a tell, but it's punished hard if guarded)
  qiBlast: 'mod', tripleQi: 'mod', staffThrow: 'mod', staffWhirl: 'mod', pushParry: 'fast', kickParry: 'fast', parryShove: 'fast', parryKick: 'fast', duckUpper: 'mod', meteorFist: 'heavy', qiSweep: 'heavy', shoulder: 'mod', qiOrb: 'fast', qiParry: 'fast', stomp: 'heavy', tornado: 'heavy', risingFist: 'heavy',
  // Mei
  extendStaff: 'fast', vaultSmash: 'heavy', sweepStaff: 'mod', poleKick: 'mod', windmill: 'mod', cloudLeap: 'heavy', vaultBack: 'heavy', feint: 'fast',
  // Lyra
  phantomFist: 'fast', crushFist: 'heavy', psyLift: 'heavy', forceWave: 'mod', orbBurst: 'mod', tripleRay: 'mod', orbStrong: 'mod', orbLong: 'mod',
  // Aldric
  plRampart: 'mod', plJudgeThrust: 'heavy', plWindmill: 'mod', plLeap: 'heavy', plParryRise: 'fast', plParryStun: 'fast', plAegis: 'mod', plPray: 'fast', plShove: 'fast', plRiposte: 'fast', plRiseStrike: 'fast', gnDraw: 'fast', gnShove: 'fast', gnDouble: 'heavy', /* (the answers to a parry come out at once) */
  // Kappa
  kpPlate: 'fast', kpCannon: 'mod', kpPounce: 'heavy', kpFrenzy: 'mod', kpBubble: 'mod', kpGeyser: 'heavy', kpShell: 'fast', kpRiptide: 'mod',
  // Jesse
  gnFan: 'mod', gnQuick: 'fast', gnRoll: 'fast', gnJumpShot: 'mod', gnDyna: 'heavy', gnDance: 'mod', gnBackflip: 'fast', gnShowdown: 'fast',
  // Tanaka, and his angel and devil forms
  smCard: 'fast', smCase: 'heavy', smTackle: 'heavy', smUpper: 'heavy', smCoffee: 'mod', smAngel: 'mod', smBow: 'mod', smDevil: 'mod',
  saJab: 'fast', saFist: 'mod', saGlide: 'mod', saAscend: 'heavy', saBless: 'fast', saWard: 'fast', saStep: 'fast',
  smSlide: 'mod', smSpill: 'mod', sdCrawl: 'heavy', sdTail: 'mod',
  sdWhip: 'mod', sdTailDrop: 'mod', sdTailLash: 'mod', sdTailUpper: 'heavy', sdChainB: 'fast', saRay: 'fast', saRayLow: 'mod', saRayFly: 'mod', saDive: 'heavy',
  sdLunge: 'mod', sdMaul: 'mod', sdClaw: 'mod', sdUpper: 'heavy', sdBeckon: 'fast', sdChain: 'mod', sdDrain: 'heavy',
};
const NO_TELL = new Set(['risingFist', 'smBow', 'saRayFly', 'saDive', 'smAngel', 'smDevil']); // (these have their own long lead-in)
// Kappa's throws and U-string hits can be broken by the one they catch: I + U for the J throw, J + K for the K throw (and the string's), U + I + J for the U string.
// The buttons are pressed together. A throw holds them for twenty-four frames first (they can't move, only press): break it in time and nothing lands, the two are
// pushed apart; if not, the throw lands. A string hit is broken by buttons pressed in the ten frames before it.
const BREAK_BTN = { J: ['lp', 'hp'], K: ['lk', 'hk'], S: ['lp', 'hp', 'lk'] }, BREAK_WINDOW = 10, GRAB_WINDOW = 24;
function throwBreak(a, d, h) {
  const mv = a.move; if (!mv || (a.key !== 'kappa' && mv.id !== 'sdChainB')) return false; // (the kappa's throws and the devil's Hell Chain)
  if (mv.broken) return true; // (this one was already broken)
  const need = h.grab ? (mv.id === 'sdChainB' ? BREAK_BTN.K : mv.normal && mv.kind === 'k' && mv.str === 0 ? BREAK_BTN.J : BREAK_BTN.K) : mv.inString && ['c2', 'c3', 'c4'].includes(mv.strKey) ? BREAK_BTN.S : null;
  if (!need || ['knock', 'down', 'getup', 'gbreak', 'stunned', 'slashed', 'attack', 'jump'].includes(d.state)) return false;
  const now = game.frame; if (h.grab && mv.grabT == null) { mv.grabT = now; d.caughtKind = /Sumo/.test(mv.label) ? 'sumo' : 'lift'; mv.active = Math.max(mv.active, a.mf - mv.startup + Math.ceil(GRAB_WINDOW * 1.25) + 2); /* (the hold is counted in game frames; under the flood his moves run a fifth faster) */ d.grabLock = GRAB_WINDOW; popText(d.x, GROUND - d.y - 185, L('GRABBED!', '掴まれた！'), '255,200,120'); }
  const from = h.grab ? mv.grabT - GRAB_WINDOW : now - BREAK_WINDOW, ts = need.map(b => d.btnEdge && d.btnEdge[b] != null ? d.btnEdge[b] : -99);
  if (Math.min(...ts) >= from && Math.max(...ts) - Math.min(...ts) <= 5) {
    const side = Math.sign(d.x - a.x) || a.facing; mv.broken = true; d.grabLock = 0;
    sparks(d.x - side * 24, GROUND - d.y - 100, 'block'); sfx('block'); popText(d.x, GROUND - d.y - 185, L('BREAK!', 'ブレイク！'), '255,235,140'); game.freeze = Math.max(game.freeze, 8);
    a.kb = -side * 6; d.kb = side * 6; d.btnEdge = {};
    return true;
  }
  return !!(h.grab && now - mv.grabT < GRAB_WINDOW); // (still inside the window: not thrown yet — the grab keeps the move live until then)
}
function hasArmor(f) { const mv = f.move; return !!mv && ((f.key === 'gunman' && /^gn/.test(mv.id || '') && !mv.super && !mv.parry) || (mv.armorDive && f.mf >= (mv.armorFrom || 24)) || (f.key === 'kappa' && (mv.id === 'kpPounce' || mv.id === 'kpFrenzy' || (mv.dashLeft > 0))) || (f.key === 'brawler' && mv.tArmor) || (f.ch.possess === 'angel' && mv.id === 'saAscend') || mv.id === 'plRampart' || mv.stoneSkin || (f.ch.fused && !mv.normal && !mv.super && techTier(mv) !== 'fast')); } // (Hohen's Bedrock Stride: stone skin; in the golem armour, his techniques have armour like Tetsu's)
function techTier(mv) { return TECH_TIER[mv.id] || (mv.parry ? 'fast' : mv.launch ? 'heavy' : 'mod'); }
const TELL = { mod: 14, heavy: 20 }; // frames of the tell before the wind-up: long enough that a jab pressed after it starts still lands first
const U_REACH = {};
function uReach(d) { // how far the defender's U reaches (Lyra and Jesse reach much further)
  if (d.key === 'psychic') return LYRA_RANGE; if (d.key === 'gunman') return 330;
  if (U_REACH[d.key] == null) { const m = normalMove(d.ch, 'p', 0, 's'), hb = m && m.hitbox; U_REACH[d.key] = hb ? (hb[0] + hb[1]) * d.ch.scale + 20 : 100; }
  return U_REACH[d.key];
}
function techGuardLag(a, d, h) {
  const five = a.state === 'attack' && a.move && a.move.fiveEnder && !a.move.noFiveLag && a.move.startup < 900; // (noFiveLag: an ender with its own block frames)
  if (a.state === 'attack' && a.move && a.move.super && !a.move.kSeq && a.move.startup < 900) { const left = a.move.startup + (a.move.active || 0) + a.move.recovery - a.mf, cap = (h.bstun || 10) + 8; if (left > cap) a.move.recovery = Math.max(2, a.move.recovery - (left - cap)); return; } // (supers are safe when guarded)
  if ((!a.lastMoveTech && !five) || a.ko || (a.move && a.move.noGuardLag) || h.noGuardLag) return; // (h.noGuardLag: a shot that isn't minus on guard — it can land after his move is over)
  const R = uReach(d), dist = Math.abs(a.x - d.x) + 30, travel = dist > R ? 16 + Math.ceil(Math.max(0, dist - R - 110) / 8) : 0; // (a dash in takes about 16 frames; the guard pushes them apart a little more)
  const tier = five ? 'heavy' : a.move && a.state === 'attack' && !a.move.normal ? techTier(a.move) : a.lastTechTier || 'mod'; // (the end of a five-hit string is punished hard)
  if (tier === 'fast') { // quick techniques are safe: if one would leave him open, he recovers sooner
    if (a.state === 'attack' && a.move && !a.move.normal && a.move.startup < 900) { const left = a.move.startup + (a.move.active || 0) + a.move.recovery - a.mf, cap = (h.bstun || 10) + 8; if (left > cap) a.move.recovery = Math.max(2, a.move.recovery - (left - cap)); }
    return;
  }
  const need = (h.bstun || 10) + (tier === 'heavy' ? 32 : 20) + travel; // moderate: time for a quick U only (a launcher is too slow); heavy: time for a launcher (18) and more
  if (a.state === 'attack' && a.move) {
    if ((a.move.normal && !five) || a.move.super || a.move.startup >= 900) return;
    const left = a.move.startup + (a.move.active || 0) + a.move.recovery - a.mf;
    if (left < need) { a.move.recovery += need - left; a.guardLagT = need; }
    a.guardLagUntil = Math.max(a.guardLagUntil || 0, game.frame + need); // (even if the technique cuts itself short after being guarded)
    if (a.y > 0 || a.move.air || a.move.untilLand) { a.guardLagNeed = Math.max(a.guardLagNeed || 0, need); a.guardLagAt = game.frame; } // (in the air: the landing is held too)
  } else if (a.y > 0) { a.guardLagNeed = Math.max(a.guardLagNeed || 0, need); a.guardLagAt = game.frame; }
  else if (['stand', 'crouch', 'guard', 'land'].includes(a.state)) { setState(a, 'land'); a.landT = need; a.vx = 0; a.guardLagT = need; } // (a projectile guarded after he'd already recovered: caught off balance)
  if (!a.lagShown || game.frame - a.lagShown > 30) { a.lagShown = game.frame; popText(a.x, GROUND - a.y - 175, L('OPEN!', '隙あり！'), '255,170,120'); }
}
function popTextOnce(f, t) { if (!f.airGuardT || game.frame - f.airGuardT > 20) { f.airGuardT = game.frame; popText(f.x, GROUND - f.y - 170, t, '190,225,255'); } }
// a hurtbox fitted to wherever his body actually is this frame — hip, shoulders, head, both arms and both legs, the same
// pose solve() already gives the drawing — instead of a box of fixed width and height centered on his feet: a sliding,
// stretched-out or airborne silhouette covers different ground than a standing one, frame by frame, just as his hitboxes
// already track the limb throwing the blow
// the kappa when he isn't attacking: from the back of his shell to the tip of his beak or his claws, whichever leads — not his trailing back foot
function kappaBody(d) {
  const J = solve(d.pose), s = d.ch.scale, dir = d.facing, hu = d.hipUp || 0;
  const back = Math.min(J.hip[0], J.sh[0]) - 16, front = Math.max(J.head[0] + 20, J.h1[0] + 10, J.h2[0] + 10, J.k1[0]);
  let y1 = -Infinity; for (const k of ['head', 'sh', 'h1', 'h2']) y1 = Math.max(y1, J[k][1] + (k === 'head' ? 16 : 8));
  const xa = d.x + (d.animDX || 0) + dir * s * back, xb = d.x + (d.animDX || 0) + dir * s * front;
  return { x0: Math.min(xa, xb), x1: Math.max(xa, xb), y0: d.y, y1: d.y + s * (y1 + hu) };
}
// Tail Sweep's tail: round from behind him through the wind-up, reaching the front of him as it comes live, then on across the floor (drawing and hitbox)
const sdTailK = (mv, mf) => mf < mv.startup ? 0.75 * mf / mv.startup : Math.min(1, 0.75 + (mf - mv.startup) / 10 * 0.25);
// the devil's tail attacks: he turns his back to them for the swing (a quick turn, then back) — the drawing and his hurtbox both follow it
function tailSxOf(f) { const mv = f.move; if (!mv || f.state !== 'attack' || !(mv.tail || mv.tailTurn)) return 1; const m = f.mf, end = mv.startup + (mv.active || 4) + Math.min(mv.recovery || 10, 14);
  return m < 4 ? Math.cos(Math.PI * m / 4) : m > end ? 1 : m > end - 5 ? Math.cos(Math.PI * (1 - (m - (end - 5)) / 5)) : -1; }
function poseHurtbox(d, bodyOnly) { // (bodyOnly: the torso, head and legs — not arms held out in front)
  const J = solve(d.pose), s = d.ch.scale, dir = d.facing * (tailSxOf(d) < 0 ? -1 : 1), hu = d.hipUp || 0; // (turned round for a tail swing: as drawn)
  const skip = d.move && d.state === 'attack' && (d.move.hurtSkip || d.move.limbJoint || (d.key === 'kappa' ? 'h1' : null)); // the limb actually throwing the blow: a counter shouldn't be able to snipe the very tip of his own outstretched fist or foot — the hitbox out there is his, not a reason to also widen his hurtbox (hurtSkip: for a move whose hitbox isn't itself limb-tracked, but which still reaches an arm or leg out far enough to need the same exclusion)
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const k of bodyOnly ? ['hip', 'sh', 'head', 'k1', 'f1', 'k2', 'f2'] : ['hip', 'sh', 'head', 'e1', 'h1', 'e2', 'h2', 'k1', 'f1', 'k2', 'f2']) {
    if (k === skip) continue;
    const j = J[k], wx = d.x + (d.animDX || 0) + dir * s * j[0], wy = d.y + s * (j[1] + hu);
    if (wx < x0) x0 = wx; if (wx > x1) x1 = wx;
    if (wy < y0) y0 = wy; if (wy > y1) y1 = wy;
  }
  const pad = 9 * s, padX = pad * (d.ch.hurtMul || 1); // (hurtMul: narrower either side; the height stays, so highs and lows read the same)
  return { x0: x0 - padX, x1: x1 + padX, y0: Math.max(0, y0 - pad), y1: y1 + pad };
}
function hurtbox(d, juggle, low) {
  if (d.invul > 0 || d.hidden || d.ko || d.state === 'getup' || (d.state === 'roll' && d.st <= rollOf(d).inv) || d.state === 'slashed') return null;
  if (d.loopGuard > 0) return null; // stuck too long in one combo: nothing more can hit them until they're free (no endless loops)
  // lying down: only a low attack can still reach, once per knockdown
  if (d.state === 'down') return (low && !d.otgUsed && d.st > 4) ? { x0: d.x - 58, x1: d.x + 58, y0: 0, y1: 28 } : null;
  if (d.state === 'knock' && (d.jugSpent || (!juggle && !d.juggle)) && !(() => { const A = other(d); return !!(A && A !== d && A.state === 'attack' && A.move && A.move.super && !A.move.kTackle); })()) return null; // launched opponents can be hit by anything (until the juggle is spent) — and a Lv2 or Lv3 super lands on them even then
  const atkMv = d.state === 'attack' && d.move;
  if (d.key === 'salary' && /devil|double/.test(d.ch.possess || '') && d.pose && d.state !== 'knock' && !(atkMv && d.move.bodyHurt)) { // (the devil hunches and leans, and turns his back for the tail: fitted to the body he's drawn as)
    const hb = poseHurtbox(d, true), lowD = d.state === 'crouch' || (d.state === 'blockstun' && d.cguard) || (d.state === 'hitstun' && d.crouchHit) || (atkMv && d.move.crouch);
    if (!lowD && d.y <= 0) hb.y1 = Math.max(hb.y1, d.y + 135 * d.ch.scale); return hb; }
  if (d.key === 'kappa' && d.pose && d.state !== 'knock') { // (the kappa leans and hunches like an animal: fitted to the body he's drawn as, head and all —
    const hb = atkMv ? poseHurtbox(d) : kappaBody(d), low = d.state === 'crouch' || (d.state === 'blockstun' && d.cguard) || (d.state === 'hitstun' && d.crouchHit) || (atkMv && (d.move.crouch || d.move.low)) || /kBelly|kCurl|kCrouch/.test((atkMv && d.move.pose) || '');
    if (!low && d.y <= 0) hb.y1 = Math.max(hb.y1, d.y + 135 * d.ch.scale); return hb; } // standing, still as tall as anyone, so a high still hits him; crouched, tucked down under his shell)
  if (atkMv && d.move.bodyHurt && d.pose) return poseHurtbox(d); // fitted to the body's own silhouette this frame, not a fixed box
  const s = d.ch.scale;
  let h = 135;
  const crouching = d.state === 'crouch' || (d.state === 'blockstun' && d.cguard) || (d.state === 'hitstun' && d.crouchHit) || (atkMv && d.move.crouch);
  if (crouching && !atkMv && d.pose) return poseHurtbox(d); // (crouched — guarding low, or hit there — he leans well forward of the old fixed box: fit it to the body he's actually drawn as)
  if (crouching) h = 95;
  if (d.state === 'land') h = 110;
  if (d.y > 0 || d.state === 'knock') h = 118;
  const w = ((atkMv && d.move.hurtW) || 25) * (d.ch.hurtMul || 1); // narrower than the usual 25 either side: a move that pulls most of him back out of the way (hurtMul: a fighter who is harder to reach, like Kuro)
  const back = (atkMv && d.move.hurtBack) || 0; // shifted behind his facing, away from however far forward the attack reaches
  const cx = d.x - back * d.facing;
  return { x0: cx - w * s, x1: cx + w * s, y0: d.y, y1: d.y + h * s };
}
// in a combo (hit-stun, stunned, guard-broken, or launched and being juggled) anyone's hurtbox is bigger — COMBO_HURT px more on each side,
// above and below — so the follow-up hits of a combo connect more easily
const COMBO_HURT = 12;
const MIN_HITSTUN = 7; // (never less hit-stun than this)
const minHS = mv => mv && mv.minHS != null ? mv.minHS : MIN_HITSTUN; // (1.7.1: a move with its own designed advantage can leave less — frame-171.js)
const HIT_ADV = [7, 10]; // every hit leaves the attacker +7 to +10 (as the training counter shows it) — normals and techniques alike; the moment the hit-stun is over they're free
const HITSTUN_SCALE = [12, 26]; // (each move keeps its place: a move whose own hit-stun was 12 or less gives +7, 26 or more gives +10, the rest in between)
// the whole body as drawn this frame — head (to its top), torso, both arms and both legs — with a limb's thickness around it
function wholeBodyBox(d) {
  const J = solve(d.pose), s = d.ch.scale, dir = d.facing * (tailSxOf(d) < 0 ? -1 : 1), hu = d.hipUp || 0, pad = 9 * s;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const k of ['hip', 'sh', 'head', 'e1', 'h1', 'e2', 'h2', 'k1', 'f1', 'k2', 'f2']) { const j = J[k], wx = d.x + (d.animDX || 0) + dir * s * j[0], wy = d.y + s * (j[1] + hu);
    if (wx < x0) x0 = wx; if (wx > x1) x1 = wx; if (wy < y0) y0 = wy; if (wy > y1) y1 = wy; }
  const hy = d.y + s * (J.head[1] + hu) + SEG.HEAD * s; // (the top of the head, not its centre)
  return { x0: x0 - pad, x1: x1 + pad, y0: Math.max(0, y0 - pad), y1: Math.max(y1 + pad, hy + 2 * s) };
}
// everyone's hurtbox covers the whole body as drawn (on top of the box it had); lying down keeps its own low box.
// In a combo (hit-stun, stunned, guard-broken, or launched and being juggled) it's bigger still: COMBO_HURT px more on each side, above
// and below — so the follow-up hits of a combo connect more easily
{ const base = hurtbox; hurtbox = function (d) {
    let b = base.apply(this, arguments); if (!b) return b;
    if (d.pose && d.state !== 'down') { const w = wholeBodyBox(d); b = { x0: Math.min(b.x0, w.x0), x1: Math.max(b.x1, w.x1), y0: Math.min(b.y0, w.y0), y1: Math.max(b.y1, w.y1) }; }
    if (!(d.state === 'hitstun' || d.state === 'stunned' || d.state === 'gbreak' || (d.state === 'knock' && d.juggle))) return b;
    return { x0: b.x0 - COMBO_HURT, x1: b.x1 + COMBO_HURT, y0: Math.max(0, b.y0 - COMBO_HURT), y1: b.y1 + COMBO_HURT };
  }; }
const overlap0 = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
const overlap = (a, b) => overlap0(a, b) && (!(a.parts || b.parts) || (b.parts ? b.parts.some(p => overlap0(a, p)) : a.parts.some(p => overlap0(p, b)))); // (a hurt box that carries its body parts — limb-boxes.js — is touched only where a part is)
const atWall = d => d.x <= WALL_L + 1 || d.x >= WALL_R - 1;
// training only (H): the boxes hit detection actually uses this frame — hurtboxes in blue, an active hitbox in red, a flying
// projectile's in orange — drawn in world space (y: height above the floor), the same boxes checkHits and the projectile
// hit loops read, so what's on screen is exactly what would trade
function drawHitBox(b, col, fillA, lineA) {
  if (!b) return;
  const x = b.x0, y = GROUND - b.y1, w = Math.max(1, b.x1 - b.x0), h = Math.max(1, b.y1 - b.y0);
  ctx.save(); ctx.fillStyle = `rgba(${col},${fillA})`; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = `rgba(${col},${lineA})`; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h); ctx.restore();
}
function drawHitboxDebug() {
  for (const f of fighters) { if (f.hidden) continue; if (!lbOn(f)) drawHitBox(hurtbox(f, !!f.juggle, true), '90,180,255', 0.16, 0.85); if (f.golem && !f.golem.broken && !f.golem.hidden) { drawHitBox(golemBox(f.golem), '90,180,255', 0.12, 0.7); if (f.golem.dbgParts && f.golem.act && f.golem.dbgAct === f.golem.act && f.golem.dbgT === f.golem.act.t) for (const b of f.golem.dbgParts) drawHitBox(b, '255,70,70', 0.3, 0.95); } } // (Hohen's golem: its own hurtbox, and its blow while it's out)
  for (const f of fighters) {
    const mv = f.state === 'attack' && f.move; if (!mv || !mv.hitbox) continue;
    if (f.mf <= (mv.hitFrom != null ? mv.hitFrom : mv.startup) || f.mf > mv.startup + mv.active) continue; // (only while it can actually hit: checkHits' own window)
    if (f.hitCount >= (mv.multi || 1)) continue; // (already landed everything it's going to: checkHits stops computing a box for it, so there's nothing current left to show)
    if (mv.dbgBoxMf !== f.mf) continue; // (between the blows of a multi-hit attack nothing can hit: no box. It used to show the move's raw rectangle, which was often longer than the attack and not where it hits, 1.8.8)
    const hb = mv.dbgBox; // the exact box checkHits used this frame, not a recomputation (kunaiBox, limbBox, iaiSweepBox and the rest all live there — this just mirrors it)
    if (mv.dbgParts) for (const b of mv.dbgParts) drawHitBox(b, '255,70,70', 0.3, 0.95); // (Mei's staff: the boxes along the stick)
    else drawHitBox(hb, '255,70,70', 0.3, 0.95);
  }
  for (const p of projs) { if (!p.dead) drawHitBox(projBox(p), '255,170,60', 0.24, 0.9); }
  if (game.dbgRays) { game.dbgRays = game.dbgRays.filter(r => game.frame - r.t <= 2); for (const r of game.dbgRays) for (const b of r.boxes) drawHitBox(b, '255,70,70', 0.3, 0.95); } // (Lyra's rays: the instant they fire, and a moment after)
}
// the wall stops the defender: whatever push they can't take, the attacker gets, the same way back
function wallPush(a, d, side) {
  const v = Math.abs(d.vx); if (!v) return;
  const room = side > 0 ? WALL_R - d.x : d.x - WALL_L, travel = v / 0.2; // how far the push would carry them, and how much room is left
  const lost = clamp(1 - room / travel, 0, 1);
  if (lost <= 0) return;
  a.kb = -side * v * lost; // carried back the same way the defender would have been (it decays like their knockback, whatever the attacker is doing)
}

// Shadow Charge hit before the punch: vanish, reappear behind the attacker and strike (no follow-ups after this)
function counterVanish(d, a) {
  puff(d.x, d.y + 60);
  for (const p of projs) if (p.owner === d && p.type === 'decoy') { p.dead = true; puff(p.x, 60); }
  let x = a.x - a.facing * 62;
  if (x < WALL_L + 5 || x > WALL_R - 5) x = a.x + a.facing * 62;
  d.x = clamp(x, WALL_L, WALL_R); d.y = 0; d.vy = 0; d.vx = 0; d.shadowRun = false;
  d.facing = Math.sign(a.x - d.x) || d.facing;
  startMove(d, specialMove('counterVanish'), 1, true);
  d.invul = 10;
  popText(d.x, GROUND - 170, 'COUNTER VANISH!', '200,170,255'); sfx('vanish');
  game.freeze = Math.max(game.freeze, 6);
}
// a strong technique (any special, including its rising / juggle version, or a standing I / K technique), as opposed to the
// combo tools: juggle punches and kicks, chains, rush strings and supers
const isTech = mv => !!mv.lunge || (!mv.normal && !mv.super && !mv.rushTag);
const TECH_DMG = 0.8, AIR_TECH = 0.6; // strong techniques do a little less, and much less on a juggled opponent: combos beat a few big hits
// every super's full damage evened out to about 220 (measured landing in full on a standing opponent); the kappa's Great Flood and Aldric's Sanctuary keep their own
const SUPER_EQ = { shadowArmy: 0.756, qiCannon: 1.142, greatSage: 1.154, thousandFists: 1.05, gnHighNoon: 0.841, smDeadline: 1.115, saHeavenangel: 0.969, sdInfernodevil: 0.55, sdInfernodouble: 0.559 };
const SUPER_REF = { ninja: 1.08, brawler: 0.9, staff: 1.08, psychic: 1.25, gunman: 1.42, salary: 1.15 }; // each fighter's overall damage when the supers were evened out
// guarding costs: every guarded hit takes a little health and a piece of the guard meter — techniques, charged attacks and supers far more
const CHIP = 0.03, CHIP_BIG = 0.12;
const guardBig = (a, h) => !!(h.superHit || h.spx || (!h.proj && a.state === 'attack' && a.move && (a.move.super || !a.move.normal || a.move.lvl)));
const GUARD_METER = 3.0; // the guard meter lasts this many times as long (every guarded hit costs that much less) (3.0, was 1.5: guarding wore it down too fast — half the drain)
function guardCost(a, d, h, big) {
  const sup = h.superHit || (a.move && a.move.super), rush = a.move && ((a.move.rushTag && !a.move.rushOpen) || FINISHERS.has(a.move.id)), base = (h.gdrain || 0) * 0.6 + (h.dmg || 0) * 0.1;
  return base * (big ? (sup ? 1.3 : rush ? 1.2 : 2.6) : 1) /* (a rush is one technique: only its opening costs the full price) */ * (d.ch.guardMul || 1) * (a.ch.guardDmgMul || 1) * (h.gMul || 1) * guardTier(d.guard) / GUARD_METER;// (gMul: a hit that's heavy only when it lands)
}
const chipOf = (h, big) => Math.max(1, Math.ceil((h.dmg || 0) * (big ? CHIP_BIG : h.chip ? 0.075 : CHIP)));
// Kuro's launchers (U, U, I, ↓ + I, any attack that lifts them) leave a big opening when guarded
const LAUNCH_LAG = 36;
function launcherGuardLag(a, d, h) {
  const mv = a.move;
  if (a.key !== 'ninja' || a.state !== 'attack' || !mv || mv.kSpec || !(mv.launch || h.launch) || mv.trip || h.proj || mv.super || mv.startup >= 900 || a.y > 0 || a.ko) return; // (Kuro only: the others' launchers keep their own frames) // (a trip — a low that makes them fall — isn't a launcher)
  const need = (h.bstun || 10) + LAUNCH_LAG, left = mv.startup + (mv.active || 0) + mv.recovery - a.mf;
  if (left < need) mv.recovery += need - left;
  mv.lagLock = true; a.guardLagT = need; a.guardLagUntil = Math.max(a.guardLagUntil || 0, game.frame + need);
  if (!a.lagShown || game.frame - a.lagShown > 30) { a.lagShown = game.frame; popText(a.x, GROUND - a.y - 175, L('OPEN!', '隙あり！'), '255,170,120'); }
}
// auto guard (Settings, on by default): the player — on this machine, not online, not the CPU — guards without holding back whenever
// he isn't attacking and isn't moving toward the opponent (toward: the way to them): standing still guards standing (not lows),
// crouching guards crouching (lows only); a back dash guards too
const JE_NS_PUSH_L = 10, JE_NS_PUSH_H = 28; // (px a stun-less bullet of a light normal U/J / a heavy normal I/K shoves the target back)
const autoGuardFor = (f, toward) => f.cancelGuardT > 0 || game.autoGuard && !game.online && f.ctrl instanceof Human && f.inp && f.inp.h !== toward;
// a ground combo (not in the air, not stunned or knocked down): whoever is being hit can guard the next attack — holding back, or standing
// or crouching with auto guard — if its 発生 (frames from its start until it reaches them) is more than GUARD_BACK; after a counter hit
// they get back to guard 4 frames later (GUARD_BACK_CH). Fast follow-ups (U, U) stay a combo; slower ones (U, I — a medium) can be guarded
const GUARD_BACK = 10, GUARD_BACK_CH = 14;
const TRAIN_CH_GAP = 40; // (training, Counter on: this many frames untouched and the next hit is a new first hit)
const COUNTER_STUN = 4; // a counter hit (caught as they started something) stuns 4 frames longer: −4 for them, +4 for whoever countered
let CTR_OUT = false; // (js/counter-hit.js: the counter bonus is added once, at the very end)
const counterStunOf = a => CTR_OUT ? 0 : (a && a.move && a.move.counterStun != null) ? a.move.counterStun : (a && a.ch.counterStun) || COUNTER_STUN; // a move's own counter bonus (0 allowed: a counter that adds nothing), or the fighter's, or COUNTER_STUN. Tetsu's counters stun 8 longer
const GUARD_STALL = 6;
// (applyHit, below, reports each first hit or guard to the training frame data: fdContact) // frames an attacker loses when his attack is guarded (shown as a recoil)
const JUG_HOLD_MAX = 150; // frames (2.5 s) U, U... can keep them up after the last lift or bounce: then only a new lift or the finisher still lands
const JUG_ATTACKS_MAX = 7; // attacks a juggle can take before a new lift or bounce (finishers still land)
const JUG_HOLD = 2, JUG_FLOAT = 22; // an ordinary juggle hit doesn't raise them: it barely pushes them up, and they hang (light gravity) for a moment
const STUN_DECAY_AFTER = 6; // hits in a combo before ground hit-stun starts to shrink
const COMBO_DECAY = 0.08, COMBO_DECAY_TECH = 0.1, COMBO_FLOOR = 0.25, COMBO_FLOOR_TECH = 0.2; // each hit after the second in a combo does 8% less (10% for techniques), down to a quarter (a fifth for techniques)
const SUP_COMBO = 0.8; // (1.8.6, owner: 'the supers' damage is less somehow': a super inside a combo does 80 % of its full damage, however long the combo; it was 70 % and down to 48 % after two lifts and two bounces)
const AFTER_TWO_RISES = 1.0; // (kept for old references)
const RISE_MULT = [1, 0.94, 0.86, 0.78, 0.7]; // 1.7.7: every lift or bounce the combo has used so far cuts the damage of what follows (none 100%, one 94%, two 86%, three 78%, four 70%)
// 1.7.2: damage follows the move's recovery — the longer he is stuck after it, the harder it hits (0F: x0.55 ... 20F: x1.05 ... 24F and more: x1.15 of the move's own damage), then +25% (Lyra +40%); the supers keep theirs
const CMD_DMG = { base: 0.55, per: 0.025, max: 1.15, all: 1.25, psychic: 1.4, kappa: 1.25 * 0.9 * 0.9, gunman: 1.25 * 0.9 * 0.9, brawler: 1.25 * 0.9 }; // (all: +25% for everyone, Lyra +40% instead; Tetsu -10% of that, Kappa and Jesse -10% twice)
const cmdMul = (a, h) => { if ((h && h.superHit) || (a && a.move && a.move.super)) return 1; const m = a && a.move, rec = m && m.recovery != null ? Math.max(0, Math.min(60, m.recovery - 1)) : 10; return Math.min(CMD_DMG.max, CMD_DMG.base + CMD_DMG.per * rec) * (a && CMD_DMG[a.key] || CMD_DMG.all); };
const EXTEND_BONUS = 0; // 1.7.2: no extension bonus any more (it was 26) // a combo that adds its second lift or bounce (within the rules) earns this much extra damage, once — so juggle → bounce → finisher always does clearly more than juggle → finisher
const BOUNCE_DMG = 1.3; // a bounce (slammed into the floor and back up) hits 30% harder
// How high an attack hits, from its animation (where its hitbox reaches when it connects) and what it does:
//   'low'     the legs (sweeps, slides, floor shockwaves), and everything that reaches them: launchers rising off the floor,
//             bounces, drops and overheads crashing down, big low swings, supers that fill the screen — a crouching guard
//             stops it, a standing one doesn't; jump over it
//   'mid'     the body: a standing guard stops it; it hits a crouching fighter, as a counter hit. A mid that reaches above a
//             standing head is a high (heightTag): it passes over a crouching fighter (ducksUnder)
const LOW_TOP = 45, SHIN = 24; // (in game units from the floor)
const fromAbove = m => !!(m && (m.bounce || m.meteor || m.overhead)), rising = m => !!(m && (m.launch || m.relaunch || m.neutralLaunch));
// There is no 'midlow' any more: everything that used to be mid + low (bounces, drops, overheads, column hits, launchers
// rising off the floor, swings that sweep the legs) is a low — guarded crouching, not standing.
function heightClass(h, hb) {
  if (h.height) return h.height === 'low' ? 'low' : 'mid'; // (height: a blow that says what it is — the golem's — whatever its box reaches)
  if (fromAbove(h) || (hb && hb.y1 - hb.y0 >= 390)) return 'low'; // bounces, drops and overheads crashing down; column hits (supers, crystals, pillars)
  if (h.low) return 'low'; // slides and sweeps along the floor, even the ones that scoop them up into a juggle
  if (rising(h)) return 'low'; // launchers rising off the floor
  if (hb && hb.y1 <= LOW_TOP) return 'low';
  if (hb && hb.y0 < SHIN) return 'low'; // a swing that sweeps the legs as well as the body
  return 'mid';
}
// Training: each attack's height, shown where it lands (Settings → attack heights). A mid is split by how far up it reaches on them:
// high (anything reaching above a standing head: it passes over a crouching fighter) and mid (the body)
const OVH_EXEMPT = new Set(['Rabbit Drop Kick (drop)', 'Rabbit Back-flip Crescent', 'Rabbit Moon Leap']); // (Kuro's ← ← + K is a high even though he is in the air: crouching ducks it)
const HEIGHT_TAGS = { ovh: ['MID', '中段', '255,170,110'], high: ['HIGH (head)', '上段（頭）', '150,205,255'], mid: ['HIGH (body)', '上段（胴）', '255,226,120'], low: ['LOW', '下段', '255,125,160'] };
function heightTag(h, hb, d) {
  if (h.ovh) return 'ovh';
  if (h.height === 'high' || h.height === 'mid') return h.height;
  const c = heightClass(h, hb), s = d.ch.scale;
  return c !== 'mid' || !hb ? c : hb.y0 >= 95 * s || hb.y1 > 135 * s ? 'high' : 'mid'; // (a crouching fighter is 95 tall, a standing one 135: a blow over the standing head is a high, whatever it reaches down to)
}
let UR_LOW = false, UR_AIR_BOUNCE = false; let DUCK_BY_LABEL = false, TC_FIX = true; // (1.7.16, owner: 'the hit box overrides the label'): a high is ducked only where its box really passes over the crouching body, not because of its name
const ducksUnder = (d, h, hb) => d.y <= 0 && !h.grab && (d.state === 'crouch' || (!!d.inp && !!d.inp.down && ['stand', 'guard', 'blockstun', 'recover', 'hitstun'].includes(d.state))) && heightTag(h, hb, d) === 'high'; // a crouching fighter is under a high: it misses
function showHeight(d, side, hb, h, miss) {
  if (!game.training || game.demo || !game.heights || !hb || d.state === 'knock' || d.state === 'down') return; // (not on a juggle or someone lying down)
  const gm = typeof other === 'function' && other(d) && other(d).state === 'attack' && other(d).move, t = gm && (gm.grab || gm.kGrab) && !h.proj ? ['THROW', '投げ', '205,205,215'] : HEIGHT_TAGS[heightTag(h, hb, d)], s = d.ch.scale;
  for (const q of parts) if (q.type === 'htag' && q.who === d) q.life = 0; // (one at a time)
  let ty = clamp((Math.max(hb.y0, 0) + Math.min(hb.y1, d.y + 135 * s)) / 2, 14, 210);
  { const am = typeof other === 'function' && other(d) && other(d).move; if (am && am.giantFist && am.gfSweep) ty = clamp(hb.y1 + 34, 14, 260); } // (1.7.19: Spirit Fist from up close: the tag goes above the fist, not over it)
  parts.push({ type: 'htag', who: d, side, x: d.x + side * 34 * s, y: GROUND - ty, vx: 0, vy: -0.25, life: 70, max: 70,
    text: L(t[0], t[1]) + (miss ? L(' (miss)', '（空振り）') : ''), col: t[2] });
}
// MP: landing a blow fills it most per hit, taking one a little less, getting one guarded only a little; guarding fills it steadily;
// an attack that misses fills nothing
const MP_K = 0.2, MP_HIT = 0.07 * MP_K, MP_TAKEN = 0.045 * MP_K, MP_GUARDED = 0.025 * MP_K, MP_GUARD = 5 * MP_K; // (MP fills 80% slower than the original: every gain × 0.2)
// Guard meter at zero: it stays empty for 10 s (GUARD_OUT) before coming back at 50% (GUARD_REFILL); reaching zero is not a stun; the 3rd guarded hit in that time (GUARD_OUT_HITS 2) stuns them for 10 s (GBREAK_STUN), a hit ends the stun, and the moment it ends the meter is back at 50%.
// While the meter is high, guarding is cheap; low, dear: above 70% the guard damage is halved, from 35% to 70% it is as it is, below 35% it is 10% more.
const GUARD_OUT = 600, GUARD_OUT_HITS = 2, GUARD_REFILL = 50, GBREAK_STUN = 600, guardTier = g => g > 70 ? 0.5 : g >= 35 ? 1 : 1.1;
const GUARD_OUT_PALADIN = 900, guardOutFor = f => f && f.key === 'paladin' ? GUARD_OUT_PALADIN : GUARD_OUT; // (Aldric: his guard meter stays empty for 15 s — the price of the biggest meter in the game)
const GBREAK_EXTRA = 60, GBREAK_DMG = 1.3; // a guard break: stunned a second longer than the blow's own guard-break time, and everything that lands on them meanwhile hurts 30% more
function applyHit(a, d, h, side, hb, hu) {
  { let ht = fixedHeight(a, h, hb, d); if (ht === 'ovh') { ht = 'mid'; if (!h.ovh) h = { ...h, ovh: true }; } if (ht !== h.height) h = { ...h, height: ht }; } // (a technique's height never changes: not with the frame it lands on, nor with who it lands on — see heights.js)
  if (d.jugSpent && d.state === 'knock' && !(a.move && a.move.super && !a.move.kTackle)) return null; // (a Lv2 or Lv3 super still lands on someone whose juggle ran out) the juggle limit was reached: nothing can pick them up again before they land (no infinite juggles)
  if (a.ch.dmgMul && h.dmg) h = { ...h, dmg: Math.round(h.dmg * a.ch.dmgMul) }; // a fighter-wide power boost (Mei, Lyra)
  { const sk = a.move && a.move.super ? a.move.id + (a.ch.possess || '') : null; if (sk && SUPER_EQ[sk] && h.dmg) h = { ...h, dmg: Math.max(1, Math.round(h.dmg * SUPER_EQ[sk] * (SUPER_REF[a.key] && !a.ch.possess ? SUPER_REF[a.key] / (a.ch.dmgMul || 1) : 1))) }; } // (supers stay even whatever a fighter's overall damage is set to) // every super lands about the same total damage (not the kappa's flood or Aldric's sanctuary)
  if (d.ch.possess === 'double') h = { ...h, dmg: Math.round((h.dmg || 0) * 0.5) }; // double possession: he can't guard, so he takes half damage (his only protection: no armor, and he can be launched like anyone)
  if (a.ch.jugHitMul && h.dmg && d.state === 'knock' && d.juggle) h = { ...h, dmg: Math.round(h.dmg * a.ch.jugHitMul) }; // Lyra: everything she lands on a juggled opponent (crystals, orbs, rays too) hits harder
  const cx = (Math.max(hb.x0, hu.x0) + Math.min(hb.x1, hu.x1)) / 2;
  if (h.grab && (d.state === 'blockstun' || d.state === 'guard') && a.move && a.move.fiveEnder) { // a throw at the end of a guarded string can't take someone still guarding: it's stopped, and he's open
    sparks(cx, GROUND - (hu.y0 + hu.y1) / 2, 'block'); sfx('block'); techGuardLag(a, d, { ...h, bstun: h.bstun || 12 }); return 'block'; }
  const cy = GROUND - (Math.max(hb.y0, hu.y0) + Math.min(hb.y1, hu.y1)) / 2;
  if (h.proj && !h.superHit && !h.floor && d.key === 'kappa' && d.state === 'dash') { // the kappa dives under projectiles as he darts in (not one that reaches the floor: floor)
    if (!d.passT || game.frame - d.passT > 20) { d.passT = game.frame; popText(d.x, GROUND - d.y - 150, 'DIVE', '150,215,255'); }
    return null;
  }
  if (h.proj && d.state === 'attack' && d.move && d.move.projInvul && d.mf >= d.move.projInvul[0] && d.mf <= d.move.projInvul[1]) { // spinning qi: projectiles and rays pass through
    if (!d.passT || game.frame - d.passT > 20) { d.passT = game.frame; popText(d.x, GROUND - d.y - 180, 'PASS', '125,235,255'); }
    return null;
  }
  if (throwBreak(a, d, h)) return null;
  // armor: Tetsu and Jesse during their techniques (Tetsu's tell included; strong blows still stop them), and Aldric's Rampart Charge — the hits land and hurt,
  // but they don't stop him: the technique keeps going (no counter). They can only be punished afterwards.
  const kDash = !(typeof PWA_ON !== 'undefined' && PWA_ON) /* (1.8.7: a walk-dash has no active frames, so no armor) */ && d.key === 'kappa' && d.state === 'dash' && !(h.grab || (a.move && a.move.kGrab)) && !h.superHit && (typeof prDashArm !== 'function' || prDashArm(d)); // the kappa's dash has armor: hits land, but don't stop him
  const strong = !!(h.heavy || h.tech || h.launch || h.kd || (h.str || 0) >= 1); // (a heavy blow, a technique, a launcher, a knockdown)
  const supArmor = d.state === 'attack' && d.move && d.move.supArmor && d.mf <= d.move.startup && !(h.grab || (a.move && a.move.kGrab)) && !h.superHit && !strong && Math.abs(a.x - d.x) < 220; // Tetsu's and Kuro's supers, before they come out: light hits from up close don't stop it (strong ones and anything from further away do)
  if (supArmor || kDash || (d.state === 'attack' && d.move && !(h.grab || (a.move && a.move.kGrab)) && !h.superHit && hasArmor(d) && !((d.key === 'brawler' ? (d.armorHits || 0) >= 1 && !d.move.kTackle : d.key === 'gunman' && strong) && !(typeof GD_SOAK !== 'undefined' && GD_SOAK) && !(typeof aaArmor === 'function' && aaArmor(d))) /* (1.8.4: Tetsu's armor soaks ONE hit, whatever its weight; the second one stops him) */ && (d.pre > 0 || d.move.startup >= 900 || d.mf <= d.move.startup + (d.move.active || 0) + Math.max(d.key === 'brawler' && d.kAwake > 0 ? 10 : 0, typeof ARMOR_TAIL === 'number' ? ARMOR_TAIL : 0)))) { // (Tetsu powered up: strong blows don't stop him either, the armor lasts 10 frames into the recovery; 1.8.4: one hit per attack, 85% damage like everyone's armor)
    const dmg = Math.max(1, Math.round(h.dmg * cmdMul(a, h) * (supArmor ? 1 : 0.85))); // (the super's armor takes them in full: one that would finish him still does)
    const acost = supArmor || kDash || typeof armorCost !== 'function' ? 0 : armorCost(d, h); // (armor costs guard meter, more for a harder blow; with the meter short or empty the armor is gone and the hit lands)
    if (d.hp - dmg > 0 && (!acost || (typeof GD_SOAK !== 'undefined' && GD_SOAK) || (d.guardOutT <= 0 && d.guard >= acost))) {
      if (acost) { d.guard = (typeof GD_SOAK !== 'undefined' && GD_SOAK) ? Math.min(d.guard, Math.max(1, d.guard - acost)) : d.guard - acost; /* (the Guard Dash runs on even with the meter short) */ d.guardIdle = 0; d.armorHits = (d.armorHits || 0) + 1; }
      d.hp -= dmg; d.flash = 4; d.healT = 0;
      sparks(cx, cy, 'hit'); sfx('hitL'); d.armorT = game.frame;
      parts.push({ type: 'hex', x: cx, y: cy, r: 8, vr: 3, life: 12, max: 12, col: d.key === 'paladin' ? '200,230,255' : '125,235,255', rot: R() * 3 });
      a.meter = Math.min(a.ch.meterMax || 100, a.meter + dmg * MP_HIT); a.hitConnected = true; a.lastResult = 'armor';
      game.freeze = Math.max(game.freeze, 4); trackAdv(a, d, 'hit', h.label);
      return 'armor';
    }
  }
  if (d.state === 'attack' && d.move && d.move.counterVanish && d.mf <= d.move.startup && !(d.pre > 0 && d.move.tellPre)) { counterVanish(d, a); return null; } // (his hand signs come first: hit him then and he can't vanish)
  if (h.grab && a.move && a.move.airCatch && d.y <= 0 && (d.state === 'crouch' || (d.crouchHit && d.state === 'hitstun') || (d.inp && d.inp.down && ['stand', 'guard', 'recover'].includes(d.state)))) return null; // (1.7.16: Mirai's air catch whiffs on a crouching opponent)
  if (h.grab && ((d.y > 0 && !(a.move && a.move.airCatch)) || (d.state === 'knock' && !(a.move && a.move.airCatch && d.y > 12)) || d.state === 'down' || d.state === 'getup' || d.invul > 0 || d.wakeThr > 0)) return null; // throws only catch someone on their feet
  if (d.state === 'attack' && d.move && d.move.deflect && !(a.move && a.move.kGrab) && d.mf >= d.move.deflect[0] && d.mf <= d.move.deflect[1]) { if (d.move.reflectAll && !(typeof PARRY_ALL !== 'undefined' && PARRY_ALL) && (a.key === 'psychic' || a.key === 'gunman')) parryStun(d, a); // (the kappa's shell: Lyra's magic and Jesse's shots leave them stunned)
    d.deflected = true; // Aldric's rotations: nothing gets through
    sparks(cx, cy, 'block'); sfx('block'); if (!d.passT || game.frame - d.passT > 12) { d.passT = game.frame; popText(d.x, GROUND - d.y - 180, 'DEFLECT!', '255,225,140'); }
    game.freeze = Math.max(game.freeze, 3); return null;
  }
  if (d.aegisT > 0 && !(h.grab || (a.move && a.move.kGrab)) && !['hitstun', 'knock', 'down', 'getup', 'gbreak', 'stunned', 'slashed'].includes(d.state)) { // Aegis: from any side, at the cost of guard meter
    d.guard -= ((h.gdrain || 6) * 2.4 + (h.dmg || 0) * 0.35 + 6) / 6; d.guardIdle = 0; d.aegisHitT = game.frame; d.aegisN = (d.aegisN || 0) + 1; /* (the light holds three hits, then breaks) */ // (each hit wears the light down: about three heavy blows use up its 40% of the meter)
    d.hp = Math.max(1, d.hp - Math.ceil((h.dmg || 0) * 0.25)); // a quarter of the damage still gets through the light
    if (d.guard <= 0) { d.guard = 0; d.guardSlowT = 600; d.aegisT = 0; d.guardOutT = guardOutFor(d); d.guardOutHits = 0; d.guardOutLong = false; popText(d.x, GROUND - d.y - 175, L('GUARD EMPTY', 'ガードゲージ0'), '255,150,150'); sparks(cx, cy, 'big'); sfx('break'); game.freeze = Math.max(game.freeze, 6); return 'block'; } // (the light is gone, the meter empty: no stun)
    if (d.guard <= (d.aegisFloor || 0) || d.aegisN >= 3) { d.aegisT = 0; aegisSpent(d); sparks(cx, cy, 'big'); sfx('break'); popText(d.x, GROUND - d.y - 190, 'AEGIS BROKEN', '190,225,255'); game.freeze = Math.max(game.freeze, 6); return 'block'; } // (its quarter of the meter is used up: the light shatters, but his own guard holds)
    sparks(cx, cy, 'block'); sfx('block'); if (!d.passT || game.frame - d.passT > 12) { d.passT = game.frame; popText(d.x, GROUND - d.y - 190, 'AEGIS', '190,225,255'); }
    game.freeze = Math.max(game.freeze, 3); return 'block';
  }
  if (d.state === 'attack' && d.move && d.move.frontGuard && d.mf >= d.move.frontGuard[0] && d.mf <= d.move.frontGuard[1] && side === -d.facing) { // shield first: front attacks bounce off
    sparks(cx, cy, 'block'); sfx('block'); if (!d.passT || game.frame - d.passT > 12) { d.passT = game.frame; popText(d.x, GROUND - d.y - 180, 'SHIELD', '255,225,140'); }
    game.freeze = Math.max(game.freeze, 3); return 'block';
  }
  if (d.state === 'attack' && d.move && d.move.parry && !(a.move && a.move.kGrab) && d.mf > d.move.startup && d.mf <= d.move.startup + d.move.active + (d.key === 'paladin' && ((a.y || 0) > 12 || h.meteor || h.overhead || heightOfLabel(a.key, h.label) === 'ovh') ? 12 : 0) /* (Aldric's ← ← + U parry holds longer against jump attacks and overheads) */ && !(d.move.frontOnly && side !== -d.facing && !(typeof PARRY_ALL !== 'undefined' && PARRY_ALL)) && ((typeof PARRY_ALL !== 'undefined' && PARRY_ALL) || (!(h.proj && d.move.noProjParry) && (a.key !== 'psychic' || d.move.projStun) && !(d.move.lowParry && !h.low && !h.proj && a.key !== 'psychic') && !(d.move.noLowParry && (h.low || (typeof heightOfLabel === 'function' && heightOfLabel(a.key, h.label) === 'low')))))) { parryCounter(d, a, h); return null; } // (noProjParry: Tetsu's parries answer blows, not projectiles; Lyra's magic can't be parried — except by Aldric's parries, projStun, which stun whoever shot or cast it)
  if (d.state === 'down') { // ground hit: a low attack on a downed opponent
    const dmg = Math.min(Math.max(1, Math.round(h.dmg * 0.6)), typeof cbRoom === 'function' && !h.superHit ? cbRoom(d) : 1e9); // (js/combo-cap.js: it still belongs to the combo that put them down)
    d.hp = Math.max(game.training ? 1 : 0, d.hp - dmg); d.otgUsed = true; d.flash = 7;
    d.st = Math.min(d.st, 22); d.y = 1; d.vy = 3;
    if (d.hp <= 0) d.ko = true;
    a.meter = Math.min(a.ch.meterMax || 100, a.meter + dmg * MP_HIT * 0.7);
    sparks(cx, cy, 'hit'); sfx('hit'); popText(cx, cy - 40, 'GROUND HIT', '255,200,120');
    game.freeze = Math.max(game.freeze, 5);
    trackAdv(a, d, 'hit', h.label);
    return 'hit';
  }
  if (d.state === 'attack' && d.move && d.move.barrier && d.mf > d.move.startup && d.mf <= d.move.startup + d.move.active) { // Lyra's barrier: guards anything
    d.vx = side * 1.2; sparks(cx, cy, 'block'); sfx('block'); game.freeze = Math.max(game.freeze, 3); trackAdv(a, d, 'block', h.label);
    if (!h.proj) a.vx -= side * 2;
    return 'block';
  }
  const airGuard = false; // (no guarding in the air any more: a jump can't guard)
  // training, Counter on: the first hit of an attack on the dummy (nothing has touched it for TRAIN_CH_GAP frames) is a counter hit and can't be guarded;
  // from the second on, it guards as usual (the moment its hit-stun or guard-stun is over)
  const trainCH = game.training && !game.demo && game.trainCounter && d.ctrl instanceof Dummy && d !== a && !h.grab
    && game.frame - (d.contactT ?? -999) > TRAIN_CH_GAP && ['stand', 'crouch', 'guard', 'walk', 'bdash', 'dash', 'jump', 'land'].includes(d.state);
  const midCombo = false; // (no guarding during hit-stun: the moment it's over they can guard — nothing earlier)
  const canGuard = !trainCH && !h.unblockable && !(a.move && a.move.unblockable && a.state === 'attack') && (!d.ch.noGuard && ((d.state === 'stand' || d.state === 'crouch' || d.state === 'guard' || d.state === 'blockstun' || d.state === 'recover' || (d.state === 'walk' && d.cancelGuardT > 0) || (d.state === 'bdash' && d.st >= 8) || midCombo) && d.y <= 0 && !h.grab) || airGuard); // a throw can't be guarded; 1.7.1: walking back guards, a back-step (back dash) guards only from its 8th frame; walking or stepping forward gets hit
  const autoAll = !airGuard && autoGuardFor(d, -side), hc = heightClass(h, hb);
  const urLowGo = UR_LOW && d.key === 'tamer' && d.y <= 0 && !['knock', 'down', 'getup'].includes(d.state) && !(a.move && a.move.super) && !h.superHit && !h.grab && hc === 'low'; /* (1.7.16, owner: a low always hits Uru, he cannot guard it, but it never stuns, launches or knocks him down: damage only) */ if (urLowGo) h = { ...h, urLow: true, noStun: true, kd: false, launch: false, relaunch: false, bounce: false, meteor: false, cpLaunch: false, neutralLaunch: false, juggle: false, stunT: 0 };
  if (UR_AIR_BOUNCE && d.key === 'tamer' && d.y <= 0 && !['knock', 'down', 'getup'].includes(d.state) && !h.urLow && !(a.move && a.move.super) && !h.superHit && !h.grab && (a.y > 12 || (a.move && (a.move.air || a.move.kAir || a.move.kAirTech)))) h = { ...h, launch: true, bounce: true, kd: false, launchVy: h.launchVy || 11 }; /* (1.7.16, owner: every attack from the air bounces Uru) */
  const low = !!d.inp.down || d.state === 'crouch'; // (crouching: the guard is a crouching one — lows only)
  // an overhead (頭上段): a jump attack or a blow from above (a meteor, a drop, an overhead) — a crouching guard doesn't stop it and it passes no high-duck: only a standing guard does, and it combos (bounces)
  const ovh = !!(h.ovh || (h.meteor && !h.heightFixed) || h.overhead || (a.y > 12 && !h.proj && a.state === 'attack' && !h.grab && !OVH_EXEMPT.has(h.label))); if (ovh && !h.ovh) h = { ...h, ovh: true };
  if (typeof KP_DUCK !== 'undefined' && KP_DUCK && d.key === 'kappa' && d.y <= 12 && !a.move?.super && !h.superHit && !['knock', 'down', 'launched'].includes(d.state) && !d.kJug && (heightOfLabel(a.key, h.label) === 'high' || heightOfLabel(a.key, a.move && a.move.label) === 'high')) { if (typeof showHeight === 'function') try { showHeight(d, side, hb, h, true); } catch (e) {} return null; } // (1.7.16, owner: Kappa is short, every 上段（頭） blow passes over him on his feet, no crouch needed; js/height-fit.js)
  if (!h.proj && !a.move?.super && typeof hfCrouchCapOf === 'function' && hb && d.state !== 'hitstun' && d.state !== 'knock') { const cc = hfCrouchCapOf(d); /* (a head blow whose box sits above the crouched body passes over it, air kicks included) */ if (cc != null && heightOfLabel(a.key, a.move && a.move.label) === 'high' && ((a.move && a.move.bxMid != null ? a.move.bxMid : (hb.y0 + hb.y1) / 2) > cc || (a.move && (a.y > 12 ? (a.move.hfAirSeen = true) : a.move.hfAirSeen)))) { return null; } }
  if (!(isSpec(a) && a.state === 'attack' && a.move && !a.move.normal && !a.move.inString && !a.move.kGrab && !(a.key === 'gunman' && h.proj) && d.state === 'hitstun') && !ovh && DUCK_BY_LABEL && ducksUnder(d, h, hb)) { /* (every high passes over a crouching fighter, techniques, shots and supers too; only the later hits of a technique that has already caught them go on hitting) */ showHeight(d, side, hb, h, true); return null; } // a high over someone crouching: it whiffs, like a punch over their head
  // holding away guards every attack, standing or crouching;
  // for a moment after the sides swap (a cross-up), holding either direction still guards
  const holding = d.inp.h === side || (!h.noGrace && d.inp.h !== 0 && game.frame - d.sideT <= 10)
    || (h.proj && d.inp.h === -(Math.sign(a.x - d.x) || -d.facing)); // projectiles from behind or above (clones, rays, crystals) are guarded by holding away from the attacker
  // Aldric and Tanaka guard by themselves, but only while standing still: settled (not just after an attack), not walking, not pressing anything
  const autoBlock = d.ch.autoBlock && !d.ch.noGuard && d.state === 'stand' && d.y <= 0 && d.st >= 10 && Math.abs(d.vx) < 0.5 && !(d.inp && (d.inp.h || d.inp.btn || d.inp.down)) && !h.grab
    && !(d.ctrl instanceof Dummy && game.dummyMode !== 'guard'); // (a training dummy set to stand still stays hittable, for practising combos)
  
  // a crouching guard stops lows only — a mid hits someone crouching, as a counter hit (highs pass over them, see ducksUnder);
  // a standing guard stops highs and mids but not lows
  const noHeight = a.state === 'attack' && a.move && a.move.kNoHeight; // (kNoHeight: Kuro's supers have no height — guarded standing or crouching)
  const stunPass = !!h.stunT, // (a technique that leaves them stunned, like ← ← + I, goes through a crouching guard: only standing guard stops it)
    lowHit = urLowGo || (!airGuard && !noHeight && (ovh ? low : ((hc === 'low' && !low) || (hc === 'mid' && low && stunPass)))); // a low must be guarded crouching (holding back or walking back doesn't stop it, nor does Aldric's auto guard); a mid hits a crouching guard
  showHeight(d, side, hb, h);
  if (hc !== 'low' && !ovh && low && !airGuard && canGuard && (holding || autoAll) && !h.grab && stunPass) { /* (1.7.14: a body-height blow is guarded standing OR crouching; only a stunning technique goes through a crouching guard, like the 中段) */ // a mid against a crouching guard: it isn't guarded — it hits and knocks them down (no combo from it); a stunning technique (← ← + I) goes through too
    popText(d.x, GROUND - d.y - 175, stunPass ? L('STUN: hits a crouch guard', '気絶技：しゃがみガードに当たる') : L('MID! knocked down', '中段！ダウン'), '255,200,120');
    if (!stunPass) { h = { ...h, launch: false, relaunch: false, bounce: false, meteor: false, cpLaunch: false, neutralLaunch: false, juggle: false, stunT: 0, kd: true, kdVx: h.kdVx || 4, kdVy: h.kdVy || 0 }; } }
  else if (ovh && low && canGuard && (holding || autoAll)) popText(d.x, GROUND - d.y - 175, L('MID! guard standing', '中段！立ちガード'), '255,170,110'); // (an overhead through a crouching guard)
  if (canGuard && (holding || autoBlock || autoAll) && !lowHit) {
    const pushB = (h.bpush != null ? h.bpush : (h.push || 1) * 0.9) * (h.rushTag ? 1 : a.ch.pushMul || 1) * (h.noStun ? 0.6 : 1); /* (Jesse's stun-less bullets shove a guarding target back less than they shove one they hit) */ // (rush strings keep their own spacing)
    const big = guardBig(a, h), empty = d.guardOutT > 0; if (!empty) d.guard -= guardCost(a, d, h, big); d.guardIdle = 0; // (an empty guard meter has nothing left to lose: the hits are counted instead)
    const longBreak = empty && ++d.guardOutHits > GUARD_OUT_HITS;
    if (!empty && d.guard <= 0) { d.guard = 0; d.guardOutT = guardOutFor(d); d.guardOutHits = 0; d.guardOutLong = false; popText(d.x, GROUND - d.y - 175, L('GUARD EMPTY', 'ガードゲージ0'), '255,150,150'); } // (an empty meter is not a stun: it stays at zero for 5 s, and the blow is still guarded)
    if (longBreak) {
      d.guard = 0; setState(d, 'gbreak'); d.stun = GBREAK_STUN; d.vx = side * 3; d.move = null; d.guardOutLong = true; d.guardOutT = guardOutFor(d);
      if (h.dmg) { d.hp = Math.max(1, d.hp - Math.round(h.dmg * 0.5)); d.flash = 7; } // (the blow that breaks the guard goes half through)
      popText(d.x, GROUND - d.y - 165, 'GUARD BREAK!', '255,120,130');
      sparks(cx, cy, 'big'); sfx('break');
      game.freeze = Math.max(game.freeze, 10); game.shake = Math.max(game.shake, 7);
      trackAdv(a, d, 'gbreak', h.label);
      return 'block';
    }
    if (airGuard) { // guarded in the air: pushed back a little, still falling, can't attack until the block wears off
      d.vx = side * Math.max(2, pushB * 0.7); d.vy = Math.min(d.vy, 3); d.atkCD = Math.max(d.atkCD || 0, h.bstun || 10); d.airAttacked = true;
      d.hp = Math.max(1, d.hp - (a.ch.chipFn ? a.ch.chipFn(a, h) : Math.max(1, Math.ceil(chipOf(h, big) * cmdMul(a, h)))));
      d.meter = Math.min(d.ch.meterMax || 100, d.meter + MP_GUARD - 1); a.meter = Math.min(a.ch.meterMax || 100, a.meter + (h.dmg || 0) * MP_GUARDED); sparks(cx, cy, 'block'); sfx('block'); popTextOnce(d, L('AIR GUARD', '空中ガード'));
      trackAdv(a, d, 'block', h.label); game.freeze = Math.max(game.freeze, 3); techGuardLag(a, d, h); launcherGuardLag(a, d, h);
      return 'block';
    }
    setState(d, 'blockstun'); d.stun = h.bstun || 10; d.cguard = low; d.vx = side * pushB;
    if (h.guardPop && d.y <= 0) { d.y = 1; d.vy = 7.5; } // (Lyra's Glyph Trip: guarded, it still pops them up off the ground — they land, still guarding)
    techGuardLag(a, d, h); launcherGuardLag(a, d, h); // a technique or a launcher that's guarded leaves its user open
    d.hp = Math.max(1, d.hp - (a.ch.chipFn ? a.ch.chipFn(a, h) : Math.max(1, Math.ceil(chipOf(h, big) * cmdMul(a, h))))); // chip damage through the guard: a little for anything, more for techniques and supers
    if (!h.proj) wallPush(a, d, side); // guarded against the wall: the attacker slides back instead
    d.meter = Math.min(d.ch.meterMax || 100, d.meter + MP_GUARD); // ...guarding (more than anything else)...
    a.meter = Math.min(a.ch.meterMax || 100, a.meter + (h.dmg || 0) * MP_GUARDED); // ...and, a little, getting a blow guarded (much less than landing it)
    sparks(cx, cy, 'block'); sfx('block');
    game.freeze = Math.max(game.freeze, 3);
    trackAdv(a, d, 'block', h.label);
    return 'block';
  }
  if (game.training && !game.demo && d.ctrl instanceof Human && (!d.guardWhyT || game.frame - d.guardWhyT > 25)) { // training: why this blow was not guarded (so you can see what to change)
    const busy = ['hitstun', 'knock', 'down', 'getup', 'stunned', 'slashed', 'gbreak', 'roll', 'broll'].includes(d.state); let why = null;
    if (!busy) why = h.grab || (a.move && a.move.kGrab) ? L('A throw: it can’t be guarded (jump or hit them first)', '投げ：ガード不可（ジャンプか先に攻撃）')
      : (h.unblockable || (a.move && a.move.unblockable && a.state === 'attack')) ? L('Unblockable: dodge it', 'ガード不可：かわす')
      : d.guardOutT > 0 && d.guard <= 0 && canGuard && (holding || autoAll) ? L('Guard meter is empty', 'ガードゲージが0')
      : d.state === 'attack' ? L('You were attacking: no guard while attacking', '攻撃中はガードできない')
      : d.state === 'dash' || d.state === 'walk' ? L('Dashing forward: no guard', '前ダッシュ中はガードできない')
      : d.state === 'bdash' ? L('Back dash: guard only after its first 7 frames', 'バックダッシュ前半はガードできない')
      : (d.state === 'jump' || d.y > 0) && !airGuard ? L('In the air: no guard', '空中ではガードできない')
      : !canGuard ? L(`Can’t guard in this state (${d.state})`, `この状態ではガードできない（${d.state}）`)
      : !(holding || autoBlock || autoAll) ? L('Not holding back: hold ← (away from them) to guard', '後ろに入れていない：相手と反対方向を押す')
      : lowHit && ovh ? L('A mid: guard standing (back only)', '中段：立ちガード（後ろだけ）')
      : lowHit && hc === 'mid' ? L('A stunning technique: guard standing (back only)', '気絶技：立ちガード（後ろだけ）') : null; // (a low that hits a standing guard shows nothing)
    if (why) { d.guardWhyT = game.frame; } }
  const inCombo = d.state === 'hitstun' || d.state === 'knock' || d.state === 'stunned'; // a stunned fighter can't escape, so the combo keeps counting
  const juggling = d.state === 'knock' && d.juggle;
  const punish = (d.state === 'attack' && d.move && d.mf > d.move.startup + d.move.active) || d.state === 'land';
  if (d.spirit && !d.spirit.broken && d.state === 'attack' && d.move && (d.pre > 0 || d.mf <= d.move.startup)) d.spirit.broken = game.frame; // (his technique was stopped: the seal breaks)
  const crouchCaught = !airGuard && d.y <= 0 && low && hc !== 'low' && !h.cmid && ['stand', 'crouch', 'guard', 'blockstun', 'recover'].includes(d.state); // a mid caught them crouching
  const counter = trainCH || (d.state === 'attack' && d.move && (d.pre > 0 || d.mf <= d.move.startup || d.move.heal)); // 1.7.1: a counter is only catching them attacking, in the start-up frames (not walking, stepping, crouching or recovering; praying leaves Aldric wide open)
  if (d.state === 'attack' && d.move && (d.pre > 0 || ((d.move.pre || d.move.slow) && d.mf <= d.move.startup))) { popText(d.x, GROUND - 200, 'INTERRUPTED!', '255,220,120'); d.pre = 0; } // a technique hit while gathering or casting is lost
  const cpl = h.cpLaunch && (punish || counter || h.cpCarry) && d.y <= 0; // Kuro's Crescent Kick launches on a counter or punish
  if ((punish || counter) && a.move && (a.move.multi || 1) > 1) a.move.cpCarry = true; // (a multi-hit blow that opened on a counter or punish: its launching hit still counts as one, though they're in hit-stun by then)
  const meteorBounce = h.meteor && !d.mBounced && (d.y > 0 || d.juggle); // the meteor bounces someone in the air once per combo; otherwise it knocks down
  const nl = h.neutralLaunch && !juggling; // Fire Spout / Qi Geyser launch someone who isn't juggled yet
  if (d.state === 'gbreak' && !(d.guardOutT > 0)) d.guard = 50;
  if (d.guardOutT > 0 && !d.guardOutLong && d.state !== 'gbreak' && ++d.guardOutHits > GUARD_OUT_HITS) { d.guardOutLong = true; d.guardOutT = guardOutFor(d); d.guardOutTrip = true; } // (a blow that lands on an empty guard meter counts like a guarded one: the 6th stuns for 5 s — see below)
  d.combo = inCombo ? d.combo + 1 : 1;
  if (d.combo === 1) d.comboSerial = a.serial; // the move that started the combo
  const tech = h.tech || (h.proj && !h.juggle && !h.superHit), airTech = tech && juggling;
  // the longer the combo, the less each hit does: the first hit is full, the second 90%, then 8% less for every hit after
  // (never below a floor), and once the combo has used its second lift or bounce every hit after that does less again
  if (d.combo <= 1) { d.comboMoves = 1; d.comboMoveSerial = a.serial; } else if (a.serial !== d.comboMoveSerial) { d.comboMoveSerial = a.serial; d.comboMoves = (d.comboMoves || 1) + 1; } // (the decay counts attacks, not hits: a four-hit palm barrage or a three-hit lariat is one attack)
  const scale = d.combo <= 1 ? 1 : Math.max(h.superHit ? 0.5 : tech ? COMBO_FLOOR_TECH : COMBO_FLOOR, 0.9 - (tech ? COMBO_DECAY_TECH : COMBO_DECAY) * (Math.max(0, (d.comboMoves || 2) - 2) + 0.45 * Math.max(0, d.combo - (d.comboMoves || 1)))); // (extra hits inside one attack count a little under half)
  const isSup = h.superHit || (a.move && a.move.super), riseScale = (d.rises || '').length >= 2 ? (isSup ? 0.6 : a.ch.riseBonus || AFTER_TWO_RISES) : 1; // (a super at the end of a long combo still does less) // (Tetsu's riseBonus: his juggles hit harder the longer he keeps them up — the limits on lifts and bounces are the same)
  // a single attack does its full damage (all of its own hits); every attack that follows it in the same combo does half
  // the attack that starts a combo does full damage; each following attack keeps 65–95% of its damage depending on how long it takes:
  // a quick jab (about 15 frames from start to finish) keeps 72%, a heavy blow (about 40) 93%, a big technique 95%
  const cm = a.move, frames = cm ? Math.min(cm.startup, 60) + (cm.active || 0) + Math.min(cm.recovery || 0, 60) : 30;
  const comboScale = d.combo > 1 && a.serial !== d.comboSerial && !h.fullDmg ? clamp(0.6 + frames / 120, 0.65, 0.95) : 1; // (a few big, separate heavy techniques keep it all)
  let dmg = Math.max(1, Math.round(h.dmg * scale * riseScale * comboScale * (tech ? (airTech ? AIR_TECH : TECH_DMG) : 1) * (h.bounce && h.launch ? BOUNCE_DMG : 1) * (d.ch.takeMul || 1) * (d.state === 'gbreak' ? GBREAK_DMG : 1))); // (takeMul: a form that's harder to hurt — Hohen fused with his golem)
  if (isSup && !a.ch.dmgFn) { if (d.supSer !== a.serial) { d.supSer = a.serial; d.supC0 = d.combo; } // (Hohen, who has no dmgFn: what the super would do alone, x SUP_COMBO)
    if (d.supC0 > 1) { const n = d.combo - d.supC0 + 1; dmg = Math.max(1, Math.round(h.dmg * (n <= 1 ? 1 : Math.max(0.5, 0.9 - (tech ? COMBO_DECAY_TECH : COMBO_DECAY) * 0.45 * (n - 1))) * (tech ? TECH_DMG : 1) * (h.bounce && h.launch ? BOUNCE_DMG : 1) * (d.ch.takeMul || 1) * SUP_COMBO)); } }
  if (a.ch.dmgFn) dmg = a.ch.dmgFn(a, d, h, dmg); // (a fighter's own damage rule: Kuro's frame data page)
  { const rm = RISE_MULT[Math.min((d.rises || '').length, RISE_MULT.length - 1)]; if (rm < 1 && dmg > 0 && !isSup) dmg = Math.max(1, Math.round(dmg * rm)); } // (1.7.7: the more lifts and bounces the combo has used, the less every following blow does)
  dmg = Math.max(1, Math.round(dmg * cmdMul(a, h)));
  if (typeof dmgTune === 'function') dmg = dmgTune(a, h, dmg); // (js/damage-tune.js: throws 200, Lv2 280)
  if (h.noDmg) dmg = 0; // (a blow that only catches them — the devil's Hell Chain drags them in, it doesn't hurt)
  if (d.extendBonus && !isSup) { dmg += d.extendBonus; d.extendBonus = 0; popText(d.x, GROUND - d.y - 175, L('EXTENDED +', '追撃ボーナス +') + EXTEND_BONUS, '255,225,140'); } // (the second lift or bounce extends the combo: a one-time bonus)
  { const ab = d.greenHp > 0 ? Math.min(d.greenHp, dmg) : 0; if (ab) { d.greenHp -= ab; d.greenFlash = 8; } d.hp = Math.max(0, d.hp - (dmg - ab)); } /* (Uru's extra green health goes first; once it is gone he is the same as everyone) */ if (game.training) { const c = game.dmgCtr; game.dmgCtr = { side: a.side, last: dmg, total: (d.combo <= 1 || !c || c.side !== a.side ? 0 : c.total) + dmg, n: d.combo <= 1 || !c || c.side !== a.side ? 1 : c.n + 1, t: game.demo ? 600 : 240, hist: [...(d.combo <= 1 || !c || c.side !== a.side ? [] : c.hist), { l: h.label || (a.move && a.move.label) || '', dm: dmg }].slice(-40) }; } // (training: the damage counter — the last hit, and the whole combo)
  if (a.y > 0 && a.state === 'attack' && a.move && a.move.air && d.juggle && !a.move.manualY && a.move.chain && Object.values(a.move.chain).some(Boolean)) a.vy = Math.max(a.vy, 3.2); // an air combo: hitting them keeps him hanging in the air a moment
  if (a.key === 'kappa' && d.lastVenom !== a.serial) { // the kappa's claws carry river venom
    d.lastVenom = a.serial; d.venom = (d.venomT > 0 ? d.venom : 0) + 1; d.venomT = 180;
    if (d.venom >= 3 && !(d.poisonT > 0)) { d.poisonT = 480; d.venom = 0; popText(d.x, GROUND - d.y - 190, L('POISONED!', '毒！'), '120,220,90'); sfx('vanish'); }
  }
  if (h.brand && a.key === 'paladin') addBrand(d, h.brand);
  if (game.training && d.hp <= 0) d.hp = 1;
  d.flash = 7; d.move = null; d.hidden = false; d.shadow = false; d.shadowRun = false;
  a.meter = Math.min(a.ch.meterMax || 100, a.meter + dmg * MP_HIT); // MP fills by fighting: dealing damage...
  d.meter = Math.min(d.ch.meterMax || 100, d.meter + dmg * MP_TAKEN); // ...and taking it
  if (d.hp <= 0) { d.ko = true; setState(d, 'knock'); d.vy = 9; d.vx = side * 4.5; d.y = Math.max(d.y, 1); }
  else if (h.slash && d.y <= 0 && !cpl) { // (a slash that's a counter or a punish launches instead, if the move says so: cpLaunch)
    setState(d, 'slashed'); d.stun = h.iai ? 38 : 26; d.slashDir = side; d.vx = side * 1.5;
    parts.push({ type: 'slashmark', x: d.x, y: GROUND - 80 * d.ch.scale, dir: side, life: 34, max: 34, delay: h.iai ? 16 : 0 }); // after an iai the cut shows a moment later
  }
  else if (meteorBounce) { // spike them into the floor; they bounce back up off it (see land)
    d.mBounced = true; setState(d, 'knock'); d.juggle = true; d.jug = d.jug || 0; d.bounceOnLand = true; d.vy = -12; d.vx = side * 0.6; d.y = Math.max(d.y, 1);
  }
  else if (h.launch || cpl || nl) { // launcher: pop them high so they can be juggled
    const weak = h.bounce ? registerBounce(d, a) : registerUp(d, a); // (a bounce counts on its own, not as a lift)
    setState(d, 'knock'); d.juggle = true; d.relaunched = false; d.relaunchN = 0; d.vy = weak ? Math.min(d.vy, 0) : (h.launchVy || 12.5); d.vx = side * 0.4; d.y = Math.max(d.y, 1); // (same height as before: combos are timed to it)
    if (!weak) { d.jug = 0; d.jugMoves = 0; d.liftT = globalT; }
    if (h.bounce && !weak) { // a bounce slams them into the floor: a crater of dust, two shockwaves, a heavy shake and a deep boom
      dustAt(d.x, true); dustAt(d.x + 30, true); dustAt(d.x - 30, true);
      parts.push({ type: 'ering', x: d.x, y: GROUND, r: 10, vr: 11, life: 18, max: 18, col: '255,200,140' }, { type: 'ering', x: d.x, y: GROUND, r: 4, vr: 6, life: 22, max: 22, col: '255,240,200' });
      for (let i = 0; i < 10; i++) parts.push({ type: 'spark', x: d.x + rnd(-40, 40), y: GROUND - 4, vx: rnd(-6, 6), vy: -rnd(4, 10), life: 16, max: 16, col: '255,220,160' });
      game.shake = Math.max(game.shake, 11); game.freeze = Math.max(game.freeze, 4); sfx('bounce');
    }
    if (!weak) popText(cx, cy - 50, cpl ? 'COUNTER LAUNCH!' : h.bounce ? 'BOUNCE!' : 'LAUNCH!', '255,190,90');
  }
  else if (juggling && !h.kd) { // juggle hit: lift them again, a little less each time
    if (!h.hold) d.jug++; setState(d, 'knock');
    if (a.serial !== d.jugMoveSerial) { d.jugMoveSerial = a.serial; d.jugMoves = (d.jugMoves || 0) + 1; } // (juggle decay counts attacks, not hits: a four-crystal rune chain is one attack)
    const re = h.relaunch && (!d.relaunched || (a.ch.possess === 'angel' && (d.relaunchN || 0) < 2)); // (the angel can relaunch twice: a triple juggle) // Rising Kunai / Rising Dragon Fist: a fresh lift, gentler the higher they already are
    const lift = re ? clamp(12.5 - d.y / 25, 8, 11.5) : h.fixedLift ? h.jugVy : (h.jugVy || 7) * (a.key === 'ninja' ? Math.max(0.62, 1 - 0.045 * d.jug) : Math.max(0.55, 1 - 0.06 * d.jug)); // juggle attacks keep a steady lift (Kuro's fade slower)
    if (h.relaunch) { d.relaunched = true; d.relaunchN = (d.relaunchN || 0) + 1; }
    const big = re || h.relaunch || lift >= 9.5, weak = big && registerUp(d, a); // a big lift (Rising Kunai, Fire Spout, Qi Geyser...) counts as a lift — every time, so U, U, I can't keep lifting them
    const holdOver = d.liftT != null && globalT - d.liftT > JUG_HOLD_MAX && !h.relaunch && !h.bounce && !(re || big); // (U, U... has held them long enough since the last lift: from now on they only fall)
    const supJug = (isSpec(a) && a.state === 'attack' && a.move && a.move.super) ; // (Kuro's, Tetsu's and Mei's supers: every hit lands on someone in the air — no lift or hit limit cuts one short)
    if (!supJug && (d.jugMoves || 0) > (a.key === 'psychic' ? JUG_ATTACKS_MAX - 2 : JUG_ATTACKS_MAX) && !h.relaunch && !h.bounce && !h.kd && !(re || big)) { d.juggle = false; d.jugSpent = true; popText(d.x, GROUND - d.y - 200, 'LIFT LIMIT', '205,205,220'); } // (too many attacks without a new lift: they drop out)
    const liftsUsed = ((d.rises || '').match(/L/g) || []).length;
    if (weak) d.vy = Math.min(d.vy, 0); // past the rules: U, U, I doesn't raise them at all
    else if (big) { d.vy = Math.max(d.vy, lift); d.liftT = globalT; } // a lift within the rules (U, U, I, Rising Kunai...) raises them
    else if ((d.rises || '').length >= 2) { d.vy = Math.max(Math.min(d.vy, 2), 0.8); d.floatT = Math.max(d.floatT || 0, Math.max(6, 14 - 2 * (d.jugMoves || 0))); } // after the second lift or bounce, U, U only holds them where they are for a moment (never higher): enough for the finisher, no more
    else { d.vy = Math.max(d.vy, Math.min(lift, JUG_HOLD)); d.floatT = Math.max(0, JUG_FLOAT - 3 * (d.jugMoves || 0)); } // before that, U, U only holds them a moment (each attack a little less) // only a real lift raises them; other juggle hits (U, U, crystals...) just hold them in the air a moment d.vx = side * ((h.str >= 1 || h.kd) ? 1.2 : 0.6) * (h.jugVy ? 0.75 : 1); d.y = Math.max(d.y, 1); // pushed away in the air only a little (more for heavy hits), so juggles stay together
    if (h.hold) { d.vy = 0.8; d.y = Math.max(1, d.y + (35 - d.y) * 0.3); d.vx = side * 0.3; } // the beam holds a juggled opponent inside it
    if (holdOver) { d.vy = Math.min(d.vy, -2); d.floatT = 0; } // held long enough: they fall (the finisher can still catch them on the way down)
    if (!supJug && d.jug >= (a.key === 'ninja' ? 14 : a.key === 'psychic' ? 16 : a.ch.possess === 'angel' ? 18 : 10)) { d.juggle = false; d.jugSpent = true; } // Kuro (and Lyra, whose crystals each count as a hit) can juggle longer // (spent: they drop out, untouchable until they land)
  }
  else if (h.kd || d.y > 0 || d.state === 'knock') {
    const air = d.y > 0 && !h.kd, wasKnock = d.state === 'knock'; // a hit on a jumping opponent can be juggled too
    setState(d, 'knock'); d.juggle = air; d.jug = air ? (wasKnock ? Math.max(d.jug || 0, 2) : 2) : 0; // (still flying from this combo: the juggle count carries on, it doesn't start over)
    d.vy = h.kd ? (h.kdVy || 8.5) : 6.5; d.vx = side * (h.kd ? (h.kdVx || 4) : 1.4); d.y = Math.max(d.y, 1); // (hit out of the air: a smaller push unless it knocks them away)
  }
  else if (h.noStun && (['stand', 'crouch', 'walk', 'dash', 'bdash', 'guard'].includes(d.state) || (h.urLow && d.y <= 0))) { d.wasCounter = false; d.nsPush = clamp((d.nsPush || 0) + (Math.sign(d.x - a.x) || a.facing) * (a.move && a.move.str ? JE_NS_PUSH_H : JE_NS_PUSH_L), -36, 36); } // (a normal bullet of Jesse's: it hurts, but they are not stunned — they can still move; it still shoves them back a few px: U/J small, I/K more — eased in over a few frames, see state.js)
  else { if (d.repLabel === h.label && d.stuckT > 0 && !(h.superHit && a.key === 'alchemist')) d.repN = (d.repN || 0) + 1; else { d.repLabel = h.label; d.repN = 0; } setState(d, 'hitstun'); d.stun = Math.max(MIN_HITSTUN, h.stun || 16) + (counter ? counterStunOf(a) : 0); /* (a counter hit: longer — COUNTER_STUN) (no hit-stun decay: the same attack always stuns the same, however long the combo) */ d.crouchHit = low; /* (hit-stun decay: past the first few hits each one stuns less, so a string can't loop forever) */ d.vx = side * (h.push || 1) * 3 * (h.rushTag ? 1 : a.ch.pushMul || 1) * (d.ch.sturdy ? 0.5 : 1); } // knocked back by the hit (further by Mei and Lyra, except in Mei's rush strings)
  if (!h.proj) wallPush(a, d, side); // pinned at the wall: the attacker is pushed back the same way instead
  // Lightning Ball / Fire Breath: once the hit wears off they're left stunned (once until they're back on their feet)
  if (d.state === 'hitstun' && h.stunT && !d.stunUsed && d.hp > 0) { d.pendingStun = Math.max(d.pendingStun || 0, h.stunT); d.stunKind = h.stunKind; }
  else if (d.state !== 'hitstun') d.pendingStun = 0;
  if (h.slashMark) parts.push({ type: 'slashmark', x: d.x, y: GROUND - d.y - 70, dir: side, life: 34, max: 34, delay: 8 });
  if (d.combo >= 2) game.combo = { side: a.side, n: d.combo, t: 70 };
  d.wasCounter = !!counter; // (caught as they started something: they get back to guard later — GUARD_BACK_CH)
  if (punish) popText(cx, cy - 46, 'PUNISH!', '255,210,90');
  else if (counter) popText(cx, cy - 46, 'COUNTER!', '255,160,90');
  const big = h.kd || h.str >= 2 || h.heavy;
  sparks(cx, cy, big ? 'big' : 'hit'); hitSound(a, h, big); // (audio.js: each fighter's hits sound like their weapon)
  if (d.ch.orbs) psyRetaliate(d, a);
  hitFX(a, cx, cy, big, side); // each fighter's hits burst in their own style
  game.freeze = Math.max(game.freeze, h.hitstop || 6);
  if (big) game.shake = Math.max(game.shake, 6);
  trackAdv(a, d, 'hit', h.label);
  if (a.state === 'attack' && a.move && a.move.fmRec && !(a.move.normal && !a.move.air)) { a.move.recovery -= a.move.fmRec; a.move.fmRec = 0; } // (a technique's longer recovery (frameMod) is for misses and guards: a hit, by blade, shot or clone, keeps the combo's timing — a normal's hit-stun already grows with it)
  return 'hit';
}
// an attack that touches the opponent's clone or decoy breaks it; one that touches a guarding shadow is blocked
function hitDecoys(a, hb) {
  for (const p of projs) {
    if (p.dead || p.owner === a || (p.type !== 'clone' && p.type !== 'decoy' && p.type !== 'guardShadow') || (p.type === 'clone' && p.juggle)) continue;
    const pb = projBox(p);
    if (!overlap(hb, pb)) continue;
    const mx = (Math.max(hb.x0, pb.x0) + Math.min(hb.x1, pb.x1)) / 2, my = GROUND - (Math.max(hb.y0, pb.y0) + Math.min(hb.y1, pb.y1)) / 2;
    if (p.type === 'guardShadow') {
      sparks(mx, my, 'block'); sfx('block'); game.freeze = Math.max(game.freeze, 3);
      if (++p.hits >= 2) { p.dead = true; puff(p.x, 60); }
      return true;
    }
    p.dead = true; puff(p.x, 60); sparks(mx, my, 'hit'); sfx('hit');
    popText(p.x, GROUND - 160, p.type === 'clone' ? 'CLONE BROKEN' : 'DECOY!', '200,170,255');
  }
  return false;
}
// (Weapons and magic only — Mei's staff, Aldric's sword and shield, Lyra's glyphs. Everyone else's blows are fitted to the body itself by bodyFit below.)
// Hit boxes measured against the drawing (an audit that draws each blow and compares how far the picture reaches with how far the box does): a positive number lengthens the box
// forwards, a negative one shortens it. Only blows whose picture is the fighter's own limb, weapon or summoned animal are listed; rays, geysers and other effects keep their own boxes.
const HB_ADJ = { "paladin|Air Knee": 79, "paladin|Air Shield Drop": 21, "paladin|Crouching Slash": 28, "paladin|Crusader Leap": 12, "paladin|Heaven's Rise": 104, "paladin|Judgement Thrust": 75, "paladin|Low Cut 2": -13, "paladin|Shield Bash": 72, "paladin|Shield Drop": 72, "paladin|Shield Sweep": 106, "paladin|Shield Trip": 82, "paladin|Smiting Dive": -22, "staff|Back Swing (overhead)": 22, "staff|Butt Strike": 30, "staff|Low Butt Strike": 41, "staff|Sliding Staff Sweep": 14 };
// Body fit: a blow thrown with the fighter's own fist, foot, claw or tail has a box that reaches exactly as far as that limb (its tip plus a hand's width) and covers the height the
// limb is at — whatever the blow's picture adds around it (a summoned animal, a pillar of light, slash marks, sparks) is not part of the box. Blows that are thrown from afar
// (geysers, cannons, rays, chains, glyphs) and the weapon fighters keep their own boxes.
const BODY_FIT = { pad: 12, floor: 82, skipKeys: new Set(['staff', 'paladin', 'psychic', 'gunman', 'kagu', 'tamer', 'kanade', 'kourai']), skip: /Back-flip|Moon Leap|Feint Sweep|Rat Low Sweep|Rat Heel Drop|Geyser|Cannon|Gaze|Chain|Surfacing|Bubble|Wave|Spark|Burst|Ripple|Glyph|Crystal|Storm|Beam|Ray|Rain|Shot|Whip|Beckon|Bless|Parry|Ward|Trap/ };
function bodyFit(a, mv, hb) {
  if (BODY_FIT.skipKeys.has(a.key) || !a.pose || mv.proj || mv.grab || mv.super || BODY_FIT.skip.test(mv.label || '')) return hb;
  const J = solve(a.pose), s = a.ch.scale || 1, hu = a.hipUp || 0, d = a.facing > 0 ? 1 : -1; let bt = null;
  for (const q of [J.h1, J.h2, J.f1, J.f2, J.head, J.sh, J.hip]) if (!bt || q[0] > bt[0]) bt = q; // (any part of the body: a hip check or a head-butt reaches with the hip or the head)
  const reach = Math.max(s * bt[0] + BODY_FIT.pad, BODY_FIT.floor, lbContact(a)), tipY = a.y + s * (bt[1] + hu), cur = d > 0 ? hb.x1 - a.x : a.x - hb.x0; if (!(reach > 20)) return hb;
  const lo = d > 0 ? hb.x0 - a.x : a.x - hb.x1, R = Math.max(reach, lo + 24);
  const y0 = Math.min(hb.y0, tipY - 14), y1 = Math.max(hb.y1, tipY + 14);
  return d > 0 ? { x0: hb.x0, x1: a.x + R, y0, y1 } : { x0: a.x - R, x1: hb.x1, y0, y1 };
}
function bodyFitParts(a, mv, hb, boxes) { // the same fit for blows boxed in several parts (Kappa's claws, Tanaka's): no part reaches past the limb's tip
  if (BODY_FIT.skipKeys.has(a.key) || !a.pose || mv.proj || mv.grab || mv.super || mv.tail || /Tail/.test(mv.label || '') || BODY_FIT.skip.test(mv.label || '')) return [hb, boxes];
  const J = solve(a.pose), s = a.ch.scale || 1, d = a.facing > 0 ? 1 : -1; let bt = null; for (const q of [J.h1, J.h2, J.f1, J.f2, J.head, J.sh, J.hip]) if (!bt || q[0] > bt[0]) bt = q;
  const lim = a.x + d * Math.max(s * bt[0] + BODY_FIT.pad, BODY_FIT.floor, lbContact(a)); if (!(s * bt[0] > 10)) return [hb, boxes];
  const nb = boxes.map(b => d > 0 ? { ...b, x1: Math.min(b.x1, lim) } : { ...b, x0: Math.max(b.x0, lim) }).filter(b => b.x1 - b.x0 > 4); if (!nb.length) return [hb, boxes];
  return [nb.reduce((u, b) => ({ x0: Math.min(u.x0, b.x0), x1: Math.max(u.x1, b.x1), y0: Math.min(u.y0, b.y0), y1: Math.max(u.y1, b.y1) })), nb];
}
// the weapon's own height: blows whose staff or sword reaches above the box the blow was given (found by drawing each blow and looking for a weapon tip with no box beside it)
const HB_WEAPON_Y1 = { 'staff|Low Sweep': 88, 'staff|Long Low Sweep': 88, 'staff|Low Butt Strike': 76, 'staff|Back Swing (overhead)': 104, 'paladin|Low Cut': 80, 'paladin|Low Cut 2': 80 };
function weaponTall(a, mv, hb, boxes) { if (a.key === 'staff' && boxes && (mv.hfWeapon || mv.meiStaffOnly)) return [hb, boxes]; const y1 = HB_WEAPON_Y1[a.key + '|' + (mv.label || '')]; if (y1 == null) return [hb, boxes]; const top = a.y + y1; if (hb.y1 >= top) return [hb, boxes]; return [{ ...hb, y1: top }, boxes ? boxes.map(b => ({ ...b, y1: Math.max(b.y1, top) })) : boxes]; }
const WF_MEI = false;
const AL_NO_PAD = true; // (1.7.16, owner: Mei's J hit box was longer than the stick: her staff blows reach exactly as far as the drawn stick)
function weaponFloor(a, mv, hb, boxes) { // Mei's and Aldric's blows reach at least touching distance, like everyone's (the weapon's own boxes stay)
  if ((a.key !== 'staff' && a.key !== 'paladin') || mv.proj || mv.grab || mv.super) return [hb, boxes]; if (a.key === 'staff' && boxes && (mv.hfWeapon || mv.meiStaffOnly) && !WF_MEI) return [hb, boxes]; const d = a.facing > 0 ? 1 : -1, far = d > 0 ? hb.x1 : hb.x0, need = a.x + d * Math.max(BODY_FIT.floor, lbContact(a)); if (d * (need - far) <= 0) return [hb, boxes];
  let ey0 = hb.y0, ey1 = hb.y1; if (a.key === 'staff' && boxes && boxes.length && (mv.hfWeapon || mv.meiStaffOnly)) { const fb = boxes.reduce((u, b) => (d > 0 ? b.x1 > u.x1 : b.x0 < u.x0) ? b : u, boxes[0]); ey0 = fb.y0; ey1 = fb.y1; } /* (1.7.16: Mei's reach filler continues the stick at the height of its far end, not a tall rectangle) */ const ext = d > 0 ? { x0: far - 4, x1: need, y0: ey0, y1: ey1 } : { x0: need, x1: far + 4, y0: ey0, y1: ey1 }; return [d > 0 ? { ...hb, x1: need } : { ...hb, x0: need }, boxes ? boxes.concat([ext]) : boxes]; }
function hbAdjust(a, mv, hb, boxes) { if (!boxes) hb = bodyFit(a, mv, hb); else [hb, boxes] = bodyFitParts(a, mv, hb, boxes); [hb, boxes] = weaponFloor(a, mv, hb, boxes); [hb, boxes] = weaponTall(a, mv, hb, boxes); const k = HB_ADJ[a.key + '|' + (mv.label || '')]; if (!k || (a.key === 'staff' && boxes && (mv.hfWeapon || mv.meiStaffOnly)) || (AL_NO_PAD && a.key === 'paladin' && boxes)) return [hb, boxes]; // (1.7.16, owner 'hit box = drawing': Aldric's boxes are his sword / shield / knee as drawn; the old reach pads stuck out past them) /* (1.7.16, owner: Mei's J reached further than its stick: the old +30/+41/+14/+22 reach pads are for the pre-staff-box rectangles) */
  const d = a.facing > 0 ? 1 : -1, lim = d > 0 ? hb.x1 + k : hb.x0 - k;
  if (k > 0) { if (boxes) { const o = boxes.reduce((u, b) => (d > 0 ? b.x1 > u.x1 : b.x0 < u.x0) ? b : u, boxes[0]); boxes = boxes.concat([d > 0 ? { x0: o.x1 - 6, x1: lim, y0: o.y0, y1: o.y1 } : { x0: lim, x1: o.x0 + 6, y0: o.y0, y1: o.y1 }]); } hb = d > 0 ? { ...hb, x1: lim } : { ...hb, x0: lim }; }
  else { const lo = d > 0 ? Math.max(hb.x0 + 30, lim) : null, hi = d < 0 ? Math.min(hb.x1 - 30, lim) : null; hb = d > 0 ? { ...hb, x1: lo } : { ...hb, x0: hi };
    if (boxes) boxes = boxes.map(b => d > 0 ? { ...b, x1: Math.min(b.x1, lo) } : { ...b, x0: Math.max(b.x0, hi) }).filter(b => b.x1 - b.x0 > 4); }
  return [hb, boxes]; }
const HB_GROW = 20; let HB_GROW_ON = true;
function checkHits(a, o) {
  if (a.state !== 'attack' || !a.move || !a.move.hitbox) return;
  const mv = a.move;
  if (a.mf <= (mv.hitFrom != null ? mv.hitFrom : mv.startup) || a.mf > mv.startup + mv.active) return; // (hitFrom: a blow that's already dangerous before its official active frames — Meteor Fist's fist on the way down)
  const multi = mv.multi || 1;
  if (a.hitCount >= multi) return;
  if (a.hitCount > 0 && a.mf - a.lastHitMf < (mv.interval || 99)) return;
  if (typeof HB_TIGHT !== 'undefined' && HB_TIGHT && a.key === 'ninja' && mv.label === 'Rabbit Moon Leap') Object.assign(mv, { limbJoint: 'f1', sweepBox: true, limbReach: 18, limbBack: 18, limbUp: 18, limbDown: 18 }); // (the box hugs the drawn foot: height-fit.js HB_TIGHT)
  let hb = mv.kunaiBox ? kunaiBox(a) : mv.limbJoint ? limbBox(a, mv) : boxOf(a, meleeBox(a, mv.hitbox));
  let boxes = null;
  if (a.key === 'staff' && !isSpec(a) && a.pose && mv.spinStaff && mv.limbJoint) { boxes = staffBoxes(a, mv).concat([hb]); hb = boxes.reduce((u, b) => ({ x0: Math.min(u.x0, b.x0), x1: Math.max(u.x1, b.x1), y0: Math.min(u.y0, b.y0), y1: Math.max(u.y1, b.y1) })); } // (a kick with the staff twirling: both the foot and the staff hit)
  else if (a.key === 'paladin' && a.pose && !mv.super) { boxes = aldricParts(a, mv); hb = boxes.reduce((u, b) => ({ x0: Math.min(u.x0, b.x0), x1: Math.max(u.x1, b.x1), y0: Math.min(u.y0, b.y0), y1: Math.max(u.y1, b.y1) })); }
  else if (a.key === 'staff' && a.pose && mv.kAirTech && typeof lbHit === 'function') { boxes = staffBoxes(a, mv, true).concat(lbHit(a)); hb = boxes.reduce((u, b) => ({ x0: Math.min(u.x0, b.x0), x1: Math.max(u.x1, b.x1), y0: Math.min(u.y0, b.y0), y1: Math.max(u.y1, b.y1) })); } // (Mei's air technique: the staff as drawn and the leg that kicks)
  else if (a.key === 'kagu' && a.pose && typeof kaguParts === 'function' && (boxes = kaguParts(a, mv))) hb = boxes.reduce((u, b) => ({ x0: Math.min(u.x0, b.x0), x1: Math.max(u.x1, b.x1), y0: Math.min(u.y0, b.y0), y1: Math.max(u.y1, b.y1) })); // (Kagura: the katana as drawn — new-style.js)
  else if (a.key === 'salary' && a.pose && !mv.super && (boxes = tanakaParts(a, mv))) hb = boxes.reduce((u, b) => ({ x0: Math.min(u.x0, b.x0), x1: Math.max(u.x1, b.x1), y0: Math.min(u.y0, b.y0), y1: Math.max(u.y1, b.y1) }));
  else if (a.key === 'kappa' && a.pose && !mv.super && (boxes = kappaParts(a, mv))) hb = boxes.reduce((u, b) => ({ x0: Math.min(u.x0, b.x0), x1: Math.max(u.x1, b.x1), y0: Math.min(u.y0, b.y0), y1: Math.max(u.y1, b.y1) }));
  else if (a.key === 'psychic' && (boxes = lyraParts(a, mv, o))) hb = boxes.reduce((u, b) => ({ x0: Math.min(u.x0, b.x0), x1: Math.max(u.x1, b.x1), y0: Math.min(u.y0, b.y0), y1: Math.max(u.y1, b.y1) }));
  else if (a.key === 'staff' && isSpec(a) && a.pose && mv.label === 'Cyclone Cartwheel' && a.y <= 0 && a.kStaff && a.kStaff.w > 0.3) { const sb = staffBoxes(a, mv); boxes = (boxes || [hb]).concat(sb); hb = boxes.reduce((u, b) => ({ x0: Math.min(u.x0, b.x0), x1: Math.max(u.x1, b.x1), y0: Math.min(u.y0, b.y0), y1: Math.max(u.y1, b.y1) })); } // (the cartwheel's staff blows: the stick itself is hit area too)
  else if (a.key === 'staff' && isSpec(a) && a.pose && (mv.hfWeapon || mv.meiStaffOnly) && !mv.kAirTech && (a.y <= 0 || mv.meiAirStaff)) { boxes = staffBoxes(a, mv); hb = boxes.reduce((u, b) => ({ x0: Math.min(u.x0, b.x0), x1: Math.max(u.x1, b.x1), y0: Math.min(u.y0, b.y0), y1: Math.max(u.y1, b.y1) })); } // (1.7.16 height fit: Mei's staff blows are boxed along the staff as drawn)
  else if (a.key === 'staff' && !isSpec(a) && a.pose && !/kick|Kick/.test((mv.pose || '') + ' ' + (mv.label || ''))) { boxes = staffBoxes(a, mv); hb = boxes.reduce((u, b) => ({ x0: Math.min(u.x0, b.x0), x1: Math.max(u.x1, b.x1), y0: Math.min(u.y0, b.y0), y1: Math.max(u.y1, b.y1) })); }
  if (mv.iai || mv.sweepBox) hb = iaiSweepBox(a, mv, hb); // a tight box on the limb itself, swept along its own path so a fast or diagonal motion can't tunnel past someone between two frames (mv.sweepBox: any other move whose tracked limb moves fast enough to need the same thing — Vanish Drop Kick's diagonal arc, say)
  if (floodOwner(a) && !game.flood.tide) hb = { ...hb, x0: -200, x1: W + 200 }; // the flood carries the kappa's every blow: it reaches them anywhere on the stage // Mei: the staff hits along its front half, out to the tip — not at her fists
  [hb, boxes] = hbAdjust(a, mv, hb, boxes);
  if (typeof HB_TIGHT !== 'undefined' && HB_TIGHT && a.key === 'miles' && !mv.super && /^(Cutting Line|Straight Line|Charge Dash|Vertical Liner|Rising Liner|Low Pass)$/.test(mv.label || '') && typeof lbBody === 'function') { const P = (lbBody(a) || []).map(b => ({ x0: b.x0 - 6, x1: b.x1 + 6, y0: Math.max(0, b.y0 - 6), y1: b.y1 + 6 })); if (P.length) { boxes = P; hb = P.reduce((u, b) => ({ x0: Math.min(u.x0, b.x0), x1: Math.max(u.x1, b.x1), y0: Math.min(u.y0, b.y0), y1: Math.max(u.y1, b.y1) })); } } // (Miles's body dashes: he is the blow, so the box is his drawn body, not a big rectangle)
  if (mv.kGrab) { const gd = a.facing > 0 ? 1 : -1, raw = boxOf(a, meleeBox(a, mv.hitbox)), need = Math.max(gd > 0 ? raw.x1 - a.x : a.x - raw.x0, typeof lbContact === 'function' ? lbContact(a) : 0); hb = gd > 0 ? { ...raw, x1: a.x + need } : { ...raw, x0: a.x - need }; boxes = null; } // (the grab, U + I: its own box in front of the body, reaching at least to a body it is touching — never the arms of the pose that heaves them over, which point up and back)
  if (mv.tcCut && TC_FIX) { mv.dbgBoxMf = null; return; } // (Tetsu's 24F cap closed the window: no box is shown or tested any more)
  mv.dbgBox = hb; mv.dbgParts = boxes; mv.dbgBoxMf = a.mf; // training's H overlay reads this back, so it draws exactly the box just computed here — never a separate, possibly stale recomputation (iaiSweepBox in particular keeps its own frame-to-frame state, which a second call would corrupt)
  if (hitDecoys(a, hb)) { // a guarding shadow soaked up this attack
    a.hitCount = multi; a.hitConnected = true; a.lastResult = 'block'; a.vx -= (Math.sign(o.x - a.x) || a.facing) * 2;
    return;
  }
  const hu = hurtbox(o, !!mv.juggle, !!mv.low);
  if (lbHitEligible(a, mv) && !(o.state === 'knock' || (o.y > 12 && !(a.y > 12 && mv.kAirTech)))) { boxes = lbHit(a); hb = lbUnion(boxes); mv.dbgBox = hb; mv.dbgParts = boxes; }
  if (HB_GROW_ON && a.key === 'psychic' && !mv.super && !mv.grab && !mv.kGrab) { const g = HB_GROW, gw = b => ({ x0: b.x0 - g, x1: b.x1 + g, y0: b.y0, y1: b.y1 }); hb = gw(hb); if (boxes) boxes = boxes.map(gw); mv.dbgBox = hb; mv.dbgParts = boxes; } // (1.7.19, owner: 'increase the range of the hit area, for all': every melee blow's box is HB_GROW px bigger on every side; height fit below still cuts it back into its class band)
  if (typeof hfClipAll === 'function') { [hb, boxes] = hfClipAll(a, mv, hb, boxes, o); mv.dbgBox = hb; mv.dbgParts = boxes; } // (height fit: whatever made the box, it ends up inside the band of the blow's class) // (the boxes along the limb that throws the blow — against a body on the ground; a juggle in the air keeps the blow's own box)
  if (typeof bxBoxes === 'function') { const B = bxBoxes(a, mv, hb); if (B) { boxes = B; hb = B.length ? lbUnion(B) : { x0: a.x, x1: a.x, y0: -9, y1: -8 }; mv.dbgBox = hb; mv.dbgParts = B; } else if (BX_STOP[mv.label]) { [hb, boxes] = bxStop(a, o, mv, hb, boxes); mv.dbgBox = hb; mv.dbgParts = boxes; } } // (the box ends where the drawing ends: js/box-fit.js)
  if (mv.super && typeof sshBoxes === 'function') { const B = sshBoxes(a); if (B) { boxes = B; if (B.length) hb = lbUnion(B); mv.dbgBox = hb; mv.dbgParts = B; } else if (typeof bxHeld === 'function') { [hb, boxes] = bxHeld(a, o, mv, hb, boxes); mv.dbgBox = hb; mv.dbgParts = boxes; } } // (a super hits where its light is: js/super-hit.js)
  const grabbing = !!(mv.grab || mv.kGrab || mv.super || a.key === 'staff' || a.key === 'paladin'); // (a grab, a super and a swing of Mei's staff or Aldric's sword are special cases: a grab takes hold of the whole body, a super and a long weapon sweep cover an area — all are tested against the body's whole box, not the thin boxes of its parts)
  const touch = hu && (grabbing ? ((boxes ? boxes.find(b => overlap0(b, hu)) : overlap0(hb, hu) && hb)) : lbOn(o) ? lbTouch(boxes || [hb], hu) : (boxes ? boxes.find(b => overlap(b, hu)) : overlap(hb, hu) && hb)); // (Mei's staff: only the stick itself connects)
  if (!touch) {
    if (hu && hb.x0 < hu.x1 && hb.x1 > hu.x0) mv.passed = hb; // (in reach, but over or under them)
    if (mv.passed && !a.hitConnected && a.mf === mv.startup + mv.active) showHeight(o, Math.sign(o.x - a.x) || a.facing, mv.passed, { ...mv, height: fixedHeight(a, mv, mv.passed, o) }, true);
    return;
  }
  const last = a.hitCount === multi - 1;
  const hit = {
    dmg: (multi > 1 && last && mv.lastDmg) ? mv.lastDmg : mv.dmg,
    stun: mv.stun, bstun: mv.bstun, gbstun: 45,
    push: (multi > 1 && last && mv.lastPush) ? mv.lastPush : mv.push,
    kd: multi > 1 ? (last && mv.kd) : mv.kd,
    type: mv.type, low: !!mv.low, overhead: !!mv.overhead, height: mv.height, hitstop: mv.hitstop, chip: mv.chip, bpush: mv.guardPush, /* (a technique's own push on a guard: guardPush) */ guardPop: !!mv.guardPop, str: mv.str != null ? mv.str : a.str, proj: false, // (low: must be guarded crouching)
    gdrain: mv.gdrain != null ? mv.gdrain : (multi > 1 ? 2 : 8), rushTag: !!mv.rushTag, tech: isTech(mv), label: mv.label || '', slash: !!mv.slash, iai: !!mv.iai, heavy: !!(mv.normal && mv.str === 1), kdVx: mv.kdVx, kdVy: mv.kdVy, noGrace: !!mv.noGrace, launch: multi > 1 ? (last && !!mv.launch) : !!mv.launch, launchVy: mv.launchVy, bounce: multi > 1 ? (last && !!mv.bounce) : !!mv.bounce, cpLaunch: !!mv.cpLaunch, cpCarry: !!mv.cpCarry, jugVy: (multi > 1 && last && mv.lastJugVy) ? mv.lastJugVy : mv.jugVy, fixedLift: !!mv.fixedLift, meteor: !!mv.meteor, stunT: mv.stunT, stunKind: mv.stunKind, neutralLaunch: multi > 1 ? (last && !!mv.neutralLaunch) : !!mv.neutralLaunch, relaunch: !!mv.relaunch, slashMark: !!mv.slashMark, brand: mv.brand || 0, grab: !!mv.grab, fullDmg: !!mv.fullDmg, noDmg: !!mv.noDmg,
  };
  if (mv.normal && !mv.air) {
    // stun is counted from the attacker's remaining frames, so the advantage per strength is always the same
    const remaining = mv.startup + mv.active + mv.recovery - a.mf;
    hit.stun = remaining + (mv.advHit != null ? mv.advHit : 3); // (a move that doesn't say: slightly plus, like a finisher)
    hit.bstun = Math.max(4, remaining + (mv.advBlock != null ? mv.advBlock : -2));
    hit.gbstun = remaining + 30;
    hit.bpush = mv.bpush;
  }
  const res = applyHit(a, o, hit, Math.sign(o.x - a.x) || a.facing, touch, hu);
  if (res) { a.hitCount++; a.lastHitMf = a.mf; a.hitConnected = true; a.lastResult = res; }
  if (res && floodOwner(a) && !game.flood.tide && Math.abs(o.x - a.x) > 140) { const n = Math.ceil(Math.abs(o.x - a.x) / 26); for (let i = 0; i < n; i++) { const k = i / n; parts.push({ type: 'aura', x: lerp(a.x, o.x, k), y: GROUND - lerp(a.y + 90, o.y + 90, k) + Math.sin(k * Math.PI) * -20, vx: 0, vy: -0.4, life: 12 + i % 4, max: 16, r: 4, col: '150,220,255' }); } } // (a jet of water carries the blow across)
  if (res === 'block' && !mv.super && !mv.guardStalled) { mv.guardStalled = true; mv.recovery += GUARD_STALL; a.recoilT = GUARD_STALL + 8; } // guarded: he's knocked off balance — a short stall every fighter shows, before he can act again
  if (res === 'hit' && mv.hover && a.y > 0) a.vy = Math.max(a.vy, 2.5); // hang in the air a moment during air juggles
}


// a move that sets its own advantage — blockAdv when guarded, hitAdv on a hit (frames, + = the attacker acts first): once it connects,
// his remaining frames (guarded) or their hit-stun (a hit) are set to match, whatever the general rules for guarded techniques say
function fixAdv(a, d, h, r) {
  const mv = a.state === 'attack' && a.move; if (!mv || mv.startup >= 900) return;
  const left = mv.startup + (mv.active || 0) + mv.recovery - a.mf;
  if (r === 'block' && mv.blockAdv != null && d.state === 'blockstun' && (mv.advByStun || mv.untilLand)) { // (a move that carries him through the air: its end can't move, so the guard stun is set instead)
    let y = a.y, vy = a.vy, n = 0; if (mv.untilLand) while (y > 0 && n < 200) { vy -= G; y += vy; n++; } // (frames until he lands)
    const end = mv.untilLand ? n + (mv.landT || 0) : left;
    d.stun = Math.max(1, end + mv.blockAdv + (!h.proj && !mv.guardStalled && !mv.super && !mv.untilLand ? GUARD_STALL : 0)); /* (landing: no guard stall after it) */ a.guardLagUntil = 0; a.guardLagNeed = 0; mv.lagLock = false;
  }
  else if (r === 'block' && mv.blockAdv != null && d.state === 'blockstun') {
    // 1.7.13: however early the blow landed, he still plays out the rest of its active frames and its recovery (a technique is never cut short): the GUARDER's stun is set from his remaining frames so the table's minus stays exactly right;
    // where the minus is bigger than what is left of the move (the guarder would be free before the end), he is held for the difference instead
    const stall = !h.proj && !mv.guardStalled && !mv.super ? GUARD_STALL : 0, want = left + mv.blockAdv + stall;
    if (h.proj || mv.normal) { const T = d.stun - mv.blockAdv - stall; if (T < left - mv.recovery && (!h.proj || mv.cutOnGuard)) { mv.active = Math.max(0, a.mf - mv.startup); mv.recovery = Math.max(1, T); } else mv.recovery = Math.max(1, mv.recovery + T - left); } // (a shot, or a normal: as before)
    else if (want >= 1) d.stun = want;
    else { d.stun = 1; mv.recovery += 1 - want; }
    a.guardLagUntil = 0; a.guardLagNeed = 0; mv.lagLock = false;
  }
  // (1.7.13: cutOnHit no longer ends the blow early: the rest of its active frames and its recovery are played, and the hit-stun below follows from what is left)
  if (r === 'hit' && mv.hitAdv != null && d.state === 'hitstun') d.stun = Math.max(minHS(mv), left + mv.hitAdv) + (d.wasCounter ? counterStunOf(a) : 0); // (they act once their recovery after the hit-stun is over; a counter hit adds COUNTER_STUN)
}
{ const core = applyHit; applyHit = function (a, d, h, side, hb, hu) { const r = core.apply(this, arguments); if (r === 'hit' || r === 'block') fixAdv(a, d, h, r); if (r === 'hit' && a.ch.hitPlus && d.state === 'hitstun') d.stun += a.ch.hitPlus; /* (a fighter whose hits all leave him further ahead: Tetsu) */ if (r === 'hit' && a.move && a.move.recPlusAmt && (!a.move.normal || d.state !== 'hitstun' || a.ch.recRefund)) { a.move.recovery -= a.move.recPlusAmt; a.move.recPlusAmt = 0; } /* (Mei's longer recovery: given back when a technique lands, or a hit launches or knocks down — the follow-up keeps its timing) */ if (a.ch.possess === 'angel' && a.move && a.move.normal && a.move.str === 1 && (r === 'hit' || r === 'block') && a.hp > 0) { const n = r === 'block' ? 14 : 6; a.hp = Math.min(1000, a.hp + n); a.healT = 60; popText(a.x, GROUND - a.y - 200, '+' + n, '255,240,190'); } /* (the angel's I and K heal him: more when they're guarded) */ if ((r === 'hit' || r === 'block' || r === 'armor') && a.fd) fdContact(a, r); if ((r === 'hit' || r === 'block') && a.sorbs && a.sorbs.length && !h.orbRay && game.frame - (a.orbT || -99) > 10) { a.orbT = game.frame; orbAssist(a, a.move || {}); } /* (Lyra's orbs fire when one of her attacks lands or is guarded: one volley per attack) */ return r; }; } // a move's own advantage; the training frame data

// every hit: the hit-stun covers the rest of the attacker's move and then leaves him HIT_ADV ahead — +7 for light hits up to +10 for the strongest
{ const core = applyHit; applyHit = function (a, d) { const r = core.apply(this, arguments); if (r === 'hit' || r === 'block') d.contactT = game.frame; if (r === 'hit' && d.state === 'hitstun') { d.rawStun = d.stun; const mv = a.state === 'attack' && a.move, want = mv && mv.specHit != null ? mv.specHit /* (Kuro: his frame data page's own number) */ : Math.round(HIT_ADV[0] + (HIT_ADV[1] - HIT_ADV[0]) * clamp((d.stun - HITSTUN_SCALE[0]) / (HITSTUN_SCALE[1] - HITSTUN_SCALE[0]), 0, 1)), left = mv && mv.kAir ? 0 : mv && mv.startup < 900 ? Math.max(0, mv.startup + (mv.active || 0) + (mv.recovery < 90 ? mv.recovery : 0) - a.mf) : 0; /* (Kuro's jump attacks: counted from his landing only) */ /* (a move that lasts until he lands: the hold below waits for the landing) */ const plus = want + (d.wasCounter ? counterStunOf(a) : 0); /* (a counter hit: a few frames more) */ d.stun = Math.max(minHS(mv), left + plus); d.advLock = a.y > 0 || (mv && (mv.air || mv.untilLand)) ? { a, mv: a.move, plus, st: 0 } : null; /* (only an attacker in the air: on the ground the count above is already exact) */ } return r; }; }

// …and if he is still busy after that move when the hit-stun would run out (falling after an air move, landing), the hit-stun waits for him:
// it ends exactly that many frames after he is free. Starting anything else (or being hit) lets it run out as usual.
{ const base = update; update = function (f, o, inp) {
  const L = f.advLock;
  if (L && (f.state === 'hitstun' || (L.guard && f.state === 'blockstun')) && L.a === o) {
    const busy = (o.state === 'attack' && o.move === L.mv) || (!o.move && (o.state === 'jump' || o.state === 'land') && L.mv && (L.mv.air || L.mv.airFollow || L.mv.manualY || L.mv.untilLand));
    if (busy) f.stun = Math.max(f.stun, f.st + L.plus + 2); /* (+2: this runs before both their frames advance, and he is free on the frame after his last busy one) */ else f.advLock = null;
  } else if (L) f.advLock = null;
  return base.apply(this, arguments);
}; }
// (training's H overlay: the body's collision box is drawn by body-box.js, as it is this frame)

// Clashes: when two specials (techniques, supers) are active at once, the one that was started FIRST wins — the later one is voided and takes the hit — instead of whoever's blow happened to be
// checked first. (A later move that comes out faster still wins by being faster: this only settles a true clash, both moves out and hitting.)
{ const base = startMove; startMove = function (f) { const r = base.apply(this, arguments); if (f && f.state === 'attack') f.moveT = game.frame; return r; }; }
{ const base = applyHit; applyHit = function (a, d, h) {
  const ma = a && a.state === 'attack' && a.move, md = d && d.state === 'attack' && d.move;
  if (ma && md && !ma.normal && !md.normal && !ma.parry && !md.parry && !ma.aegis && !md.aegis && !(h && (h.grab || h.orbRay)) && ma.startup < 900 && md.startup < 900
      && d.mf > md.startup && d.mf <= md.startup + (md.active || 0) + 2 && !game.noClashRule && (d.moveT != null && a.moveT != null) && d.moveT < a.moveT && (d.hitConnected || (md.dbgBox && md.dbgBoxMf >= d.mf - 1 && (() => { const hu = hurtbox(a, true); return !!hu && overlap(md.dbgBox, hu); })()))) return null; // (they started first and are hitting now: the later one doesn't land)
  return base.apply(this, arguments); }; }

// the 3rd blow on an empty guard meter, guarded or not, is a guard break: if it leaves them standing in hit-stun on the ground they are stunned for 10 s (launched or knocked down, the meter is simply back at 70% when they get up)
{ const base = applyHit; applyHit = function (a, d) { const wasG = d && d.state === 'gbreak' && d.guardOutLong; const r = base.apply(this, arguments);
  if (wasG && r && d.state === 'gbreak' && d.hp > 0) d.st = d.stun; // (any hit on a guard-broken fighter ends the stun)
  if (d && d.guardOutTrip) { d.guardOutTrip = false; popText(d.x, GROUND - d.y - 165, 'GUARD BREAK!', '255,120,130'); if (r === 'hit' && d.y <= 0 && d.state === 'hitstun' && d.hp > 0) { setState(d, 'gbreak'); d.stun = GBREAK_STUN; d.vx = 0; d.move = null; } }
  return r; }; }
