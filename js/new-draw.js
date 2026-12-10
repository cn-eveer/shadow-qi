'use strict';
/* ================= Kagutsuchi and Mirai: how they are drawn (the design they were given: A — the wandering swordsman, the hoodie girl) =================
   Both draw on the game's skeleton (solve → J) with the brush helpers (seg, dot, foot, mid). What a move shows besides the pose — the sword drawn or sheathed, the flame on
   the blade, the jets on the boots, the glow of the gauntlet — is read from the fighter being drawn (NF.cur, set by drawFighter below). */
NF.cur = null; NF.openingFlame = 0.9; // (the opening's group shot has no fighter to read: Kagutsuchi's blade burns steadily there)
{ const base = drawFighter; drawFighter = function (f) { const keep = NF.cur; NF.cur = f; try { return base.apply(this, arguments); } finally { NF.cur = keep; } }; }
// a palette that never fails: a ghost or flash tint gives the colour for everything, a missing entry falls back
const nfPal = (C, def) => new Proxy({}, { get: (_, k) => { const v = C[k]; return typeof v === 'string' ? v : def[k]; } });
const NF_DEF = { kagu: CHARS.kagu.colors, mirai: CHARS.mirai.colors };
const nfFlick = (t, k) => 0.75 + 0.25 * Math.sin(t * 0.35 + k * 1.7);

/* ---- what the fighter is doing, for the drawers ---- */
const KG_UNARMED = new Set(['kgHeel', 'kgHeelWheel', 'kgSlide']); // (kicks: the hand stays on the hilt)
const kgArmed = f => { // the blade is out: guarding, in a blade move, or in the power-up
  if (!f) return false;
  if (f.kAwake > 0 || f.state === 'guard' || f.state === 'blockstun' || f.state === 'win') return true;
  const mv = f.state === 'attack' && f.move; if (!mv) return false;
  if (mv.normal) return !(mv.kind === 'k' || mv.str === 0);
  return !KG_UNARMED.has(mv.id);
};
const kgFlame = f => { // how brightly the blade burns
  if (!f) return NF.openingFlame || 0;
  if (f.kAwake > 0) return 1.3 + (f.heat ? f.heat * 0.15 : 0);
  const mv = f.state === 'attack' && f.move; if (!mv) return f.state === 'win' ? 0.6 : 0;
  return mv.normal ? 0.2 : mv.super ? 1.6 : 0.95;
};
const MR_JET = new Set(['mrJetKick', 'mrUpper', 'mrAirDash', 'mrFlip', 'mrBack', 'mrMill', 'mrLv2']);
const mrJet = f => !!f && (f.y > 8 || f.kAwake > 0 || (f.state === 'attack' && f.move && (MR_JET.has(f.move.id) || (f.move.normal && f.move.kind === 'k' && f.move.str === 1))) || f.state === 'dash');
const mrCannon = f => !!f && (f.state === 'attack' && !!f.move && !(f.move.normal && f.move.kind === 'k') && !/Boot|Kick|Heel/.test(f.move.label || '')) || (f && f.kAwake > 0);

/* ---------------------------------------------------------------- Kagutsuchi ---------------------------------------------------------------- */
function drawKagu(J, C0, o) {
  const f = NF.cur, o0 = C0, c = nfPal(C0, NF_DEF.kagu), t = globalT, td = J.td, n = [td[1], -td[0]], sk = c.skin, sh = NF.shade, hexA = NF.hexA;
  const drawn = o.flash ? false : (o.armed && !f) || (kgArmed(f) && !(f && f.key !== 'kagu')), fl = drawn ? kgFlame(f) : 0, sw = f && f.vx ? Math.max(-3, Math.min(3, f.vx * f.facing * 0.4)) : 0;
  const up = (p, d, k) => [p[0] + td[0] * d + n[0] * k, p[1] + td[1] * d + n[1] * k];
  const hb = up(J.hip, 7, -2);
  const scabbard = () => { const tip = [hb[0] - 38, hb[1] - 14], hilt = [hb[0] + 10, hb[1] + 3];
    seg(tip, hilt, 5.4, c.saya); seg([tip[0] + 2, tip[1] + 1], [tip[0] + 9, tip[1] + 3.6], 3, c.trim);
    if (!drawn) { seg(hilt, [hilt[0] + 14, hilt[1] + 5], 4.6, '#2f2a2a'); seg([hilt[0] + 1, hilt[1] - 4], [hilt[0] + 1, hilt[1] + 7], 3, '#c9a227'); for (let i = 0; i < 3; i++) dot([hilt[0] + 5 + i * 3.4, hilt[1] + 1.6 + i * 1.2], 1.2, '#e8e0cc'); } };
  const hakama = (hip, k, fo, w1, w2, col, colB) => { seg(hip, k, w1, col); seg(k, fo, w2, colB || col); };
  const tabi = (k, fo) => { seg(mid(k, fo, 0.72), fo, 7, c.tabi); foot(k, fo, 8, 6, sh(c.tabi, -18)); seg(mid(k, fo, 0.9), mid(k, fo, 0.95), 7.5, '#5a3f2a'); };
  // back leg and arm
  hakama(J.hip, J.k2, J.f2, 17, 14, c.hakama, sh(c.hakama, -14)); tabi(J.k2, J.f2);
  seg(J.sh, J.e2, 10, sh(c.kimono, -18)); seg(J.e2, J.h2, 9, sh(c.kimono, -18)); dot(J.h2, 4.6, sk);
  scabbard();
  // the hakama skirt over the thighs
  { ctx.fillStyle = c.hakama; ctx.beginPath(); const hw = 12, a1 = up(J.hip, 2, hw), a2 = up(J.hip, 2, -hw), m1 = mid(J.hip, J.k1, 0.95), m2 = mid(J.hip, J.k2, 0.95), b1 = [m1[0] + n[0] * 14, m1[1] + n[1] * 14], b2 = [m2[0] - n[0] * 14, m2[1] - n[1] * 14];
    ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); ctx.lineTo(b2[0], b2[1]); ctx.lineTo(b1[0], b1[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = sh(c.hakama, -22); ctx.lineWidth = 1.2; for (let i = -1; i <= 1; i++) { const q = up(J.hip, 0, i * 6), r = [m1[0] + n[0] * (i * 9 + 3), m1[1] + n[1] * (i * 9 + 3)]; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(r[0], r[1]); ctx.stroke(); } }
  // torso, collar, sash
  seg(J.hip, J.sh, 24, c.kimono);
  seg(up(J.hip, 4, -5), up(J.sh, -1, -4), 3, sh(c.kimono, -24));
  seg(J.sh, up(J.sh, -12, 2), 7, '#ece6da'); seg(up(J.sh, 1, 5), up(J.sh, -13, 0), 3, '#f4efe4');
  { const bp = up(J.hip, 5, 0); seg([bp[0] - n[0] * 12, bp[1] - n[1] * 12], [bp[0] + n[0] * 12, bp[1] + n[1] * 12], 8, c.obi); seg(bp, [bp[0] - n[0] * 14 - 5 - sw, bp[1] - n[1] * 14 - 17 + Math.sin(t * 0.14) * 1.5], 3.4, c.obi); }
  // neck and head
  seg(J.sh, J.head, 8.5, sk);
  ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(-Math.atan2(td[0], td[1]));
  { const tail = (ax, ay, len, w, col) => { let pv = [ax, ay]; for (let i = 1; i <= len; i++) { const q = [ax - i * 6.2 - sw * i * 0.5, ay - i * 1.8 + Math.sin(t * 0.2 + i * 0.7) * i * 0.7]; seg(pv, q, Math.max(2.2, w - i * 1.1), col); pv = q; } }; tail(-8, 5, 5, 7, c.hair); }
  dot([0, 0], 11.6, sk);
  ctx.fillStyle = c.hair; ctx.beginPath(); ctx.arc(0, 0.6, 12.4, Math.PI * 0.1, Math.PI * 1.22); ctx.closePath(); ctx.fill();
  seg([6.5, 7.5], [11.5, 3], 2.6, c.hair); seg([2, 9], [8, 6.6], 2.4, c.hair); // the fringe
  { const hurt = f && (f.state === 'hitstun' || f.state === 'knock' || f.state === 'stunned'); dot([7.3, 1], 2, '#fffaf2'); dot([8, 1], 1.2, '#1a1418'); seg([4.4, hurt ? 3 : 4.2], [10.4, hurt ? 4.6 : 3.4], 1.5, sh(c.hair, 12));
    if (hurt) { ctx.fillStyle = '#5a2a2a'; ctx.beginPath(); ctx.ellipse(7.2, -5.4, 2, 2.2, 0, 0, Math.PI * 2); ctx.fill(); } else seg([5.4, -5], [8.6, -5.2], 1.1, '#8a5a4a'); }
  ctx.restore();
  // front leg
  hakama(J.hip, J.k1, J.f1, 17, 14, c.hakama); tabi(J.k1, J.f1);
  // front arm (the wide sleeve), and the blade in hand
  seg(J.sh, J.e1, 11, c.kimono); seg(J.e1, J.h1, 10, c.kimono); seg(mid(J.e1, J.h1, 0.4), mid(J.e1, J.h1, 0.62), 12.5, sh(c.kimono, -10)); seg(mid(J.e1, J.h1, 0.78), J.h1, 8, '#ece6da'); dot(J.h1, 5.2, sk);
  if (drawn) {
    const dx = J.h1[0] - J.e1[0], dy = J.h1[1] - J.e1[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, tip = [J.h1[0] + ux * 66, J.h1[1] + uy * 66];
    seg([J.h1[0] - ux * 11, J.h1[1] - uy * 11], J.h1, 4.6, '#2f2a2a'); seg([J.h1[0] - uy * 5.6, J.h1[1] + ux * 5.6], [J.h1[0] + uy * 5.6, J.h1[1] - ux * 5.6], 3.2, '#c9a227');
    seg(J.h1, tip, 3.6, '#e8edf6'); seg(J.h1, tip, 1.4, '#ffffff');
    if (fl > 0 && !o.flash) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
      seg(mid(J.h1, tip, 0.1), tip, 7 * fl, hexA(c.flame, 0.35)); seg(mid(J.h1, tip, 0.2), tip, 3.6 * fl, hexA(c.flame, 0.9));
      for (let i = 0; i < 6; i++) { const q = mid(J.h1, tip, 0.2 + i * 0.14), h = (7 + 7 * nfFlick(t, i)) * fl; ctx.fillStyle = hexA(c.flame, 0.55); ctx.beginPath(); ctx.moveTo(q[0] - uy * 3, q[1] + ux * 3); ctx.quadraticCurveTo(q[0] - uy - ux * 4, q[1] - h * 0.6 + ux, q[0] - ux * 5, q[1] - h); ctx.quadraticCurveTo(q[0] + uy * 3, q[1] - h * 0.3, q[0] + uy * 3, q[1] - ux * 3); ctx.closePath(); ctx.fill(); }
      ctx.restore(); }
  }
}

/* ---------------------------------------------------------------- Mirai ---------------------------------------------------------------- */
function drawMirai(J, C0, o) {
  const f = NF.cur, c = nfPal(C0, NF_DEF.mirai), t = globalT, td = J.td, n = [td[1], -td[0]], sk = c.skin, big = 1.12, sh = NF.shade, hexA = NF.hexA;
  const jet = !o.flash && mrJet(f), cannon = !o.flash && mrCannon(f), sp = f && f.vx ? Math.max(-3, Math.min(3, f.vx * f.facing * 0.4)) : 0;
  const bat = f ? Math.max(0, Math.min(1, f.mBat != null ? f.mBat / 100 : f.meter / 300)) : 0.7;
  const up = (p, d, k) => [p[0] + td[0] * d + n[0] * k, p[1] + td[1] * d + n[1] * k];
  const jetFlame = (k, fo) => { if (!jet) return; const dx = fo[0] - k[0], dy = fo[1] - k[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, hl = 14 + 7 * nfFlick(t, 2);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const hx = [fo[0] - ux * 6 - uy * 5, fo[1] - uy * 6 + ux * 5];
    seg(hx, [hx[0], hx[1] - hl], 9, hexA(c.glow, 0.28)); seg(hx, [hx[0], hx[1] - hl * 0.7], 5, hexA(c.glow, 0.7)); seg(hx, [hx[0], hx[1] - hl * 0.4], 2.4, 'rgba(255,255,255,.9)'); ctx.restore(); };
  const boot = (k, fo, col) => { seg(mid(k, fo, 0.34), fo, 12, col); foot(k, fo, 10, 8, col); seg(mid(k, fo, 0.3), mid(k, fo, 0.42), 14, hexA(c.glow, 0.9)); dot([fo[0], fo[1]], 2.2, c.glow); };
  const sock = (hip, k, fo, col) => { seg(hip, k, 9, col); seg(k, fo, 8, col); };
  const gaunt = (e, h, col, front) => { const dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    seg(mid(e, h, 0.34), h, 12.5, col); seg(mid(e, h, 0.72), mid(e, h, 0.82), 14, c.accent); const m = [h[0] + ux * 7, h[1] + uy * 7]; seg(h, m, 9, sh(col, -20), 9); dot(m, 3.4, c.glow);
    if (front && cannon) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; dot(m, 6 + 3 * nfFlick(t, 4), hexA(c.glow, 0.5)); dot(m, 3, 'rgba(255,255,255,.9)'); ctx.restore(); } };
  const skirt = () => { const w = 14, hm = mid(J.hip, J.k1, 0.58), hm2 = mid(J.hip, J.k2, 0.58); ctx.fillStyle = c.bottom; ctx.beginPath(); const a = up(J.hip, 3, 10), b = up(J.hip, 3, -10);
    ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(hm2[0] - n[0] * w, hm2[1] - n[1] * w); ctx.lineTo(hm[0] + n[0] * w, hm[1] + n[1] * w); ctx.closePath(); ctx.fill(); };
  // back arm and leg
  sock(J.hip, J.k2, J.f2, '#2a2f4a'); boot(J.k2, J.f2, sh(c.boot, -22)); jetFlame(J.k2, J.f2);
  seg(J.sh, J.e2, 11, sh(c.top, -18)); seg(J.e2, J.h2, 10, sh(c.top, -18)); gaunt(J.e2, J.h2, sh(c.gauntlet, -24), false);
  // the battery pack on her back: four lamps show how full it is
  { const cc = [J.sh[0] - n[0] * 15 - td[0] * 12, J.sh[1] - n[1] * 15 - td[1] * 12]; seg(up(cc, -12, 0), up(cc, 10, 0), 15, c.pack); seg(up(cc, -9, 1), up(cc, 8, 1), 3, sh(c.pack, 30));
    for (let i = 0; i < 4; i++) dot(up(cc, -7 + i * 5, 4), 1.6, i / 4 < bat ? c.glow : '#2b2f45'); }
  // torso: the oversized hoodie
  seg(J.hip, J.sh, 25, c.top);
  seg(up(J.hip, 4, 8), up(J.hip, 4, -8), 8, sh(c.top, -14)); seg(up(J.sh, -3, 4), up(J.hip, 14, 4), 2, '#ffffff'); seg(up(J.sh, -3, -3), up(J.hip, 14, -3), 2, '#ffffff');
  skirt();
  // head: cat-ear hood, goggles on the forehead, twin tails
  seg(J.sh, J.head, 8, sk);
  ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(-Math.atan2(td[0], td[1])); ctx.scale(big, big);
  const tail = (ax, ay, len, w, col, dir) => { let pv = [ax, ay]; for (let i = 1; i <= len; i++) { const q = [ax - i * 3.4 * dir[0] - sp * i * 0.5, ay + (-i * 4.4) * dir[1] + Math.sin(t * 0.18 + i * 0.8) * i * 0.8]; seg(pv, q, Math.max(2, w - i * 0.9), col); pv = q; } };
  ctx.fillStyle = sh(c.top, -10); ctx.beginPath(); ctx.moveTo(-12, 4); ctx.lineTo(-13, 20); ctx.lineTo(-3, 13); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(3, 13); ctx.lineTo(9, 20); ctx.lineTo(12, 5); ctx.closePath(); ctx.fill(); // the ears
  tail(-8, 6, 5, 7.5, c.hair, [1.2, 1]); tail(-5, 8, 5, 6.5, sh(c.hair, -10), [0.8, 1.2]);
  dot([0, 0], 12, sk);
  ctx.fillStyle = c.hair; ctx.beginPath(); ctx.arc(0, 0.8, 12.9, Math.PI * 0.04, Math.PI * 1.2); ctx.closePath(); ctx.fill();
  seg([6.5, 8], [12, 3], 2.8, c.hair); seg([2, 10], [8.6, 7], 2.6, c.hair);
  { const hurt = f && (f.state === 'hitstun' || f.state === 'knock' || f.state === 'stunned'), shout = f && f.state === 'attack';
    dot([7.2, 0.6], 3.6, '#ffffff'); dot([8, 0.4], 2.4, c.glow); dot([8.4, 0.5], 1.3, '#1a1830'); dot([7, 1.8], 0.9, '#ffffff'); seg([4, hurt ? 3.6 : 4.8], [10, hurt ? 5 : 4.4], 1.2, sh(c.hair, 10));
    dot([4.4, -3.2], 2.2, 'rgba(255,120,140,.35)');
    if (hurt || shout) { ctx.fillStyle = '#a0505a'; ctx.beginPath(); ctx.ellipse(7.2, -5.2, 2.2, shout ? 1.8 : 2.4, 0, 0, Math.PI * 2); ctx.fill(); } else seg([6, -5.2], [8.6, -5.2], 1, '#a0505a'); }
  seg([-12, 7], [12, 7], 2.6, '#3a3f50'); dot([-3, 9.5], 4.8, '#3a3f50'); dot([-3, 9.5], 3.4, hexA(c.glow, 0.85)); dot([5, 9.8], 4.8, '#3a3f50'); dot([5, 9.8], 3.4, hexA(c.glow, 0.85)); // the goggles
  ctx.restore();
  // front leg and arm
  sock(J.hip, J.k1, J.f1, '#2a2f4a'); boot(J.k1, J.f1, c.boot); jetFlame(J.k1, J.f1);
  seg(J.sh, J.e1, 11.5, c.top); seg(J.e1, J.h1, 10.5, c.top); seg(mid(J.e1, J.h1, 0.3), mid(J.e1, J.h1, 0.5), 12.4, sh(c.top, -12)); gaunt(J.e1, J.h1, c.gauntlet, true);
}
DRAWERS.kagu = drawKagu; DRAWERS.mirai = drawMirai;
