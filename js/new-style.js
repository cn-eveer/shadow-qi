'use strict';
/* ================= Kagura and Mirai: the way they carry themselves, and what their arts leave in the air =================
   Loaded late, on top of everything shared. Nothing here changes a number of the fight: it is poses (their own guard, jump, landing, dash, walk — no other fighter stands
   like them) and drawing (the fire a form leaves behind, the lanterns of the supers). The katana and the gadgets themselves are in new-draw.js. */
SPEC_POWER.kagu = { t: 600 }; SPEC_POWER_POSE.kagu = 'kgPower'; SPEC_POWER.mirai = { t: 600 }; SPEC_POWER_POSE.mirai = 'mrPower';
const nsNew = f => f && (f.key === 'kagu' || f.key === 'mirai');
{ const P = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l) => ({ t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l }), CL = [85, -15, 20, -90];
  Object.assign(POSES, {
    // Kagura: the blade upright between them and him; in the air the knees fold and the hand goes to the hilt; he runs low, the sword hand trailing
    kgGuard: P(-8, 64, 128, 44, 118, 20, 2, -26, -12), kgCGuard: P(16, 58, 124, 40, 112, ...CL),
    kgJump: P(12, 14, 58, -8, 34, 64, -44, 26, -78), kgLand: P(26, 16, 54, 0, 34, 58, -30, -26, -66),
    kgDash: P(42, -8, 40, -34, -6, 62, -12, -52, -34), kgBDash: P(-12, 60, 122, 42, 112, -6, -30, -40, -6),
    // Mirai: gauntlets crossed before her; in the air her arms spread and the boots hang under her; she skates on the jets, arms swept back
    mrGuard: P(-10, 74, 160, 40, 120, 18, 6, -30, -4), mrCGuard: P(22, 62, 152, 48, 138, ...CL),
    mrJump: P(8, -46, -28, 150, 170, 34, -34, 8, -60), mrLand: P(18, 44, 104, 30, 92, 52, -36, -24, -70),
    mrDash: P(36, -44, -62, -62, -84, 34, -6, -26, -64), mrBDash: P(-24, 100, 140, 80, 120, 50, 30, 10, -20),
  }); }
{ const base = targetPose; targetPose = function (f) {
    const r = base.apply(this, arguments);
    if (!nsNew(f) || f.grabLock > 0 || !isSpec(f)) return r;
    const k = f.key === 'kagu' ? 'kg' : 'mr';
    switch (f.state) {
      case 'crouch': return f.backHeld ? POSES[k + 'CGuard'] : r;
      case 'guard': return POSES[k + 'Guard'];
      case 'blockstun': return POSES[k + (f.cguard ? 'CGuard' : 'Guard')];
      case 'recover': return f.backHeld ? POSES[k + 'Guard'] : r;
      case 'jump': { const p = { ...POSES[k + 'Jump'] }, v = clamp((f.vy || 0) / 14, -1, 1); p.l1l += v * 12; p.l2l += v * 10; p.t -= v * 4; return p; } // (the legs open on the way down)
      case 'land': return POSES[k + 'Land'];
      case 'dash': return POSES[k + 'Dash'];
      case 'bdash': return f.st < 7 ? POSES[k + 'BDash'] : lerpPose(POSES[k + 'BDash'], POSES[f.ch.idle], (f.st - 7) / 5);
      case 'stand': if (Math.abs(f.vx) > 0.1 && !(typeof showOn === 'function' && showOn())) { const p = { ...POSES[f.ch.idle] }, s = Math.sin(f.walkPh), c = Math.cos(f.walkPh);
          if (k === 'kg') { p.l1u = 16 + s * 13; p.l2u = -18 - s * 13; p.l1l = p.l1u - 14 - Math.max(0, c) * 9; p.l2l = p.l2u - 8 - Math.max(0, -c) * 9; p.t += 5; } // suri-ashi: the feet slide, the hips never rise
          else { p.l1u = 8 + s * 28; p.l2u = -8 - s * 28; p.l1l = p.l1u - 8 - Math.max(0, c) * 30; p.l2l = p.l2u - 8 - Math.max(0, -c) * 30; p.t += 3 + Math.abs(s) * 2; p.a1u += s * 10; p.a2u -= s * 10; } // a skip in her step
          return p; }
    }
    return r;
  }; }
// their moves carry none of the heel crescents or tackle stances made for others
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (mv && nsNew(f)) mv.drawFX = null; return mv; }; }
{ const base = kuroSeqPose; kuroSeqPose = function (f, mf, mv) {
    if (nsNew(f) && mv && mv.kSeq && mv.kSeq.tackle && mv.kHits) { const first = mv.kHits[0].su - 1, k = f.key === 'kagu' ? 'kg' : 'mr';
      if (mf < first - 6) { const S = POSES[k + 'TkSet']; return mf <= 4 ? lerpPose(f.prevPose || S, S, ease(mf / 4)) : lerpPose(S, POSES[k + 'TkGo'], ease(clamp((mf - 4) / 3, 0, 1))); } }
    return base.apply(this, arguments);
  }; }

/* ---- what Kagura's forms leave in the air (drawn in the stage's own space, over the fighters) ---- */
const NS_FIRE = f => kgFire((f.alt && f.ch.altColors) || f.ch.colors || {});
function nsTongue(x, y, w, h, cols, al, k) { // one tongue of flame standing at (x, y)
  const t = globalT, sway = Math.sin(t * 0.33 + k * 1.9) * w * 0.35;
  for (const [s, col, a] of [[1, cols[0], 0.3], [0.68, cols[1], 0.55], [0.36, cols[2], 0.9]]) { const ww = w * s, hh = h * s * (0.8 + 0.2 * Math.sin(t * 0.47 + k * 2.3));
    ctx.fillStyle = `rgba(${col},${a * al})`; ctx.beginPath(); ctx.moveTo(x - ww / 2, y); ctx.quadraticCurveTo(x - ww * 0.62, y - hh * 0.45, x + sway * s, y - hh); ctx.quadraticCurveTo(x + ww * 0.62, y - hh * 0.45, x + ww / 2, y); ctx.closePath(); ctx.fill(); }
}
function nsLantern(x, y, cols, al, burst) { // a paper lantern of fire hung in the air (burst: 0 → 1, it bursts into a flower)
  if (burst > 0) { const r = 10 + burst * 46, a = al * (1 - burst); ctx.strokeStyle = `rgba(${cols[1]},${a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 + 0.3; ctx.fillStyle = `rgba(${i % 2 ? cols[2] : cols[0]},${a})`; ctx.beginPath(); ctx.ellipse(x + Math.cos(an) * r * 0.7, y + Math.sin(an) * r * 0.7, 3 + burst * 9, 2 + burst * 3, an, 0, Math.PI * 2); ctx.fill(); } return; }
  const fl = 0.8 + 0.2 * Math.sin(globalT * 0.4 + x * 0.1);
  ctx.fillStyle = `rgba(${cols[0]},${0.22 * al * fl})`; ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(${cols[1]},${0.75 * al})`; ctx.beginPath(); ctx.ellipse(x, y, 6.5, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(${cols[2]},${0.95 * al * fl})`; ctx.beginPath(); ctx.ellipse(x, y - 1, 2.6, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(40,20,14,${0.8 * al})`; ctx.fillRect(x - 4.5, y - 11, 9, 2.4); ctx.fillRect(x - 4.5, y + 8.6, 9, 2.4);
}
// which lantern each blow of a super lights: [how many per blow, the name of the last blow that bursts them all]
const NS_LANTERN = { kgLv2: [3, 'Ten Thousand Blossoms'], kgLv2Air: [4, 'Blossom Landing'], kgLv3: [1, 'Scarlet Sky'], kgLv3Air: [1, 'Scarlet Sky'] };
function nsKaguraFX(f) {
  const A = nfAct(f); if (!A) return;
  const cols = NS_FIRE(f), dir = f.facing, gy = GROUND, d = A.d, pw = f.kAwake > 0 ? 1.25 : 1, l = A.l;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (l === 'Fifth Form: Fire Pillar') { const g = nfBump(d, 4, A.act + 2, 12), x = f.x + dir * 50; // a pillar of fire stands where the cut rose
    if (g > 0.02) { for (let i = -2; i <= 2; i++) nsTongue(x + i * 9, gy, 26 - Math.abs(i) * 4, (235 - Math.abs(i) * 46) * g * pw, cols, g, i + 3);
      ctx.strokeStyle = `rgba(${cols[1]},${0.6 * g})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, gy - 2, 34 * g, 7, 0, 0, Math.PI * 2); ctx.stroke(); } }
  else if (l === 'Fourth Form: Creeping Fire' && f.kX0 != null) { const g = nfBump(d, 14, A.act + 8, 14), a = Math.min(f.kX0, f.x + dir * 40), b = Math.max(f.kX0, f.x + dir * 40), N = Math.max(1, Math.floor((b - a) / 15)); // the floor burns where the slide passed
    for (let i = 0; i <= N; i++) { const x = a + (b - a) * i / N, near = 1 - Math.abs(x - (f.x + dir * 40)) / Math.max(40, b - a); nsTongue(x, gy, 15, (16 + 30 * Math.max(0, near)) * pw, cols, g * (0.45 + 0.55 * Math.max(0, near)), i); } }
  else if (l === 'Second Form: Drawn Fire' && f.kX0 != null && d >= -4) { const g = d <= 1 ? 1 : Math.max(0, 1 - (d - 1) / 12), y = gy - f.y - 92 * (f.ch.scale || 1), a = f.kX0 + dir * 10, b = f.x + dir * 30; // the line the draw cut through the air
    if (g > 0 && Math.abs(b - a) > 12) { for (const [w, col, al] of [[9, cols[0], 0.3], [4.5, cols[1], 0.6], [1.6, cols[2], 0.95]]) { ctx.strokeStyle = `rgba(${col},${al * g})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a, y + 5); ctx.quadraticCurveTo((a + b) / 2, y - 7, b, y); ctx.stroke(); }
      const N = Math.floor(Math.abs(b - a) / 26); for (let i = 1; i < N; i++) nsTongue(a + (b - a) * i / N, y + 2, 9, 15 * g * pw, cols, g * 0.8, i); } }
  else if (l === 'Spark Turn (wheel)') { const x = f.x, y = gy - f.y - 78 * (f.ch.scale || 1), R = 74, T = Math.max(1, f.move.startup), q = clamp(f.mf / T, 0, 1), a0 = Math.PI / 2, sw = -dir * Math.PI * 2 * q; // the wheel of fire his somersault draws
    for (const [w, col, al] of [[13, cols[0], 0.26], [7, cols[1], 0.5], [2.4, cols[2], 0.9]]) { ctx.strokeStyle = `rgba(${col},${al})`; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, R, a0 + sw * 0.25, a0 + sw, dir > 0); ctx.stroke(); } }
  else if (l === 'Dripping Fire (dive)') { const g = nfBump(d, 8, A.act + 2, 6), x = f.x - dir * 16, y = gy - f.y - 96 * (f.ch.scale || 1); // drops of fire fall off the diving blade
    for (let i = 0; i < 4; i++) { const k = (globalT * 0.09 + i * 0.25) % 1; ctx.fillStyle = `rgba(${cols[1]},${0.8 * g * (1 - k)})`; ctx.beginPath(); ctx.ellipse(x - dir * i * 15 - dir * k * 26, y - 20 - i * 13 + k * 30, 3, 6.5 - k * 3, 0, 0, Math.PI * 2); ctx.fill(); } }
  const LN = NS_LANTERN[f.move.id]; // the supers: every blow hangs a lantern round them; the last blow bursts them all into flower
  if (LN && A.n > 1) { const o = other(f), per = LN[0], total = per * (A.n - 1), last = l === LN[1], lit = last ? total : Math.min(total, (A.i + (d >= 0 ? 1 : 0)) * per), burst = last && d >= 0 ? clamp(d / 16, 0, 1) : 0;
    const cx = o.x, cy = gy - o.y - 86, spin = globalT * 0.012;
    if (!(last && burst >= 1)) for (let i = 0; i < lit; i++) { const an = -Math.PI / 2 + i * Math.PI * 2 / total + spin, rx = 104 + (last ? burst * 34 : 0), ry = 78 + (last ? burst * 26 : 0), bob = Math.sin(globalT * 0.11 + i) * 3; nsLantern(cx + Math.cos(an) * rx, cy + Math.sin(an) * ry + bob, cols, 1, burst); }
    if (last && d >= 0 && d < 26) { const g = nfBump(d, 1, 8, 16); for (let i = -3; i <= 3; i++) nsTongue(cx + i * 13, gy, 30 - Math.abs(i) * 3, (300 - Math.abs(i) * 50) * g, cols, g, i + 4); } }
  ctx.restore();
  // embers off the blade as it cuts; cinders rising from the mantle
  const S = KG_SW[l]; if (S && !S.sheath && d >= -3 && d <= 5 && globalT % 2 === 0 && !(game.lite || game.liteM)) parts.push({ type: 'aura', x: f.x + dir * vrnd(20, 78), y: gy - f.y - vrnd(40, 150), vx: dir * vrnd(-0.5, 2.2), vy: -vrnd(0.6, 2.4), life: 20, max: 20, r: vrnd(1.4, 2.8), col: Math.random() < 0.5 ? cols[1] : cols[0] });
}
{ const base = drawFighter; drawFighter = function (f) {
    const r = base.apply(this, arguments);
    if (f && !f.hidden && isSpec(f) && game.phase !== 'menu') {
      if (f.key === 'kagu') { if (f.state === 'attack' && f.move) nsKaguraFX(f);
        if (f.kAwake > 0 && globalT % 5 === 0 && !f.ko) parts.push({ type: 'aura', x: f.x + vrnd(-22, 22), y: GROUND - f.y - vrnd(10, 120), vx: vrnd(-0.4, 0.4), vy: -vrnd(1, 2.4), life: 24, max: 24, r: vrnd(1.4, 2.6), col: NS_FIRE(f)[1] }); }
      else if (f.key === 'mirai' && f.mDash > 0 && globalT % 2 === 0) parts.push({ type: 'aura', x: f.x - f.facing * vrnd(20, 40), y: GROUND - f.y - vrnd(50, 110), vx: -f.facing * vrnd(1, 3), vy: vrnd(-0.4, 0.4), life: 14, max: 14, r: vrnd(1.6, 3), col: '255,190,90' });
    }
    return r;
  }; }

/* ---- the CPU: what the shared CPU has to know about them (its anti-airs, overheads, lows, dash attacks, air techniques; and which sample combos it may start from where) ---- */
AA_MOVES.kagu = [{ btn: 'hp', down: true, lo: 30, hi: 130 }, { btn: 'hk', ff: true, lo: 60, hi: 200 }]; AA_MOVES.mirai = [{ btn: 'hk', ff: true, lo: 40, hi: 200 }, { btn: 'hp', down: true, lo: 30, hi: 120 }];
OVH_MOVES.kagu = [{ btn: 'hk', bb: true, lo: 100, hi: 240 }]; OVH_MOVES.mirai = [];
LOW_MOVES.kagu = [{ btn: 'lk', ff: true, lo: 90, hi: 300 }, { btn: 'hk', down: true, lo: 40, hi: 110 }, { btn: 'lk', down: true, lo: 40, hi: 95 }]; LOW_MOVES.mirai = [{ btn: 'hk', down: true, lo: 40, hi: 110 }, { btn: 'lk', down: true, lo: 40, hi: 92 }];
DASH_MOVES.kagu = [{ btn: 'lp', ff: true }, { btn: 'lk', ff: true }, { btn: 'hp', ff: true }]; DASH_MOVES.mirai = [{ btn: 'lk', ff: true }, { btn: 'hp', ff: true }, { btn: 'lp', ff: true }];
CPU_AIR_TECH.kagu = CPU_AIR_TECH.mirai = [{ btn: 'hp', ff: true }, { btn: 'hk', bb: true }];
for (const key of ['kagu', 'mirai']) for (const d of DEMOS[key] || []) { if (d.cpu) continue; const k = d.steps[0].key;
  d.cpu = { ...(/^(↓ \+ )?[UIJK]$/.test(k) ? { min: 0, max: 100 } : { min: 120, max: 300 }), meter: !!d.aMeter };
  if (/Flame Mantle|Full Boost/.test(d.name)) d.cpuOK = f => f.kAwake > 0; } // (the power-up samples: only while it is on)

/* ---- the grab (U + I): the shared rule — a rush that cannot be guarded, a high, 150 damage, knockdown — with their own poses ---- */
// Kagura: the katana stays in the scabbard; his free hand takes the collar, a turn of the hips throws them over. Mirai: a jet hop in, both gauntlets clamp, the boots fire and she heaves them over her head.
Object.assign(POSES, {
  kgGrabReach: P(34, 58, 72, 102, 96, 72, 14, -46, -30), kgGrabThrow: P(-24, 150, 118, 176, 158, 28, 10, -26, -6),
  mrGrabReach: P(28, 102, 112, 90, 106, 82, 30, -18, -42), mrGrabThrow: P(-32, 172, 192, 158, 186, 52, 40, -42, 12),
});
if (typeof specGrabAdd === 'function') { specGrabAdd('kagu', { reach: 'kgGrabReach', throw: 'kgGrabThrow' }); specGrabAdd('mirai', { reach: 'mrGrabReach', throw: 'mrGrabThrow' });
  for (const k of ['kagu', 'mirai']) if (SPEC[k] && SPEC[k].HT) SPEC[k].HT.Grab = 'high'; }
if (typeof KG_SW !== 'undefined') KG_SW.Grab = { sheath: true };

/* ---- Kagura's hit box is the katana ----
   Every cut is boxed along the blade as it is drawn (KG_SW in new-draw.js: the same angles the picture uses): a thrust is the blade held out, a cut is the arc the blade sweeps.
   The blow's own box from its data stays as the height band — a high cut still passes over a crouching fighter, a low one still has to be guarded low — and the blade adds the reach.
   A blow always reaches a body it is touching. Supers, the grab and the tackle (the hilt, the scabbard) keep their own boxes. */
function kaguParts(a, mv) {
  if (!mv || !mv.hitbox || mv.super || mv.kGrab || mv.kTackle || mv.proj || typeof KG_SW === 'undefined') return null;
  const A = nfAct(a), S = A && KG_SW[A.l]; if (!S || S.sheath || S.hold != null) return null;
  const raw = boxOf(a, meleeBox(a, mv.hitbox)), J = solve(a.pose), s = a.ch.scale || 1, d = a.facing > 0 ? 1 : -1, cx = a.x + (a.animDX || 0), hx = J.h1[0], hy = J.h1[1] + (a.hipUp || 0);
  const hgt = (mv.kHits && mv.kHits[A.i] && mv.kHits[A.i].h) || mv.height, high = hgt === 'high' && a.y <= 0; // (a high cut keeps its height band — it still passes over a crouching fighter; any other cut is boxed wherever the blade goes)
  const r = 8 * s, y0 = high ? raw.y0 - 8 : -1e9, y1 = high ? raw.y1 + 8 : 1e9, back = (d > 0 ? raw.x0 - cx : cx - raw.x1) < 0, out = [{ ...raw }];
  const wn = mv.kHits ? mv.kHits[A.i] && mv.kHits[A.i].wind : mv.wind, J0 = wn && POSES[wn] && S.a ? solve(POSES[wn]) : null, h0 = J0 ? [J0.h1[0], J0.h1[1] + (a.hipUp || 0)] : [hx, hy]; // (a cut starts where the wind-up holds the hilt and ends where the hand is now)
  const blade = (deg, k, t) => { const hx = h0[0] + (J.h1[0] - h0[0]) * t, hy = h0[1] + (J.h1[1] + (a.hipUp || 0) - h0[1]) * t, th = deg * Math.PI / 180, ux = Math.cos(th), uy = Math.sin(th) * k, m = Math.max(0.3, Math.hypot(ux, uy)), L = 12 + KG_BL * m;
    for (const q of [0.3, 0.5, 0.7, 0.86, 1]) { const fx = s * (hx + ux / m * L * q), py = a.y + s * (hy + uy / m * L * q); if ((fx < 6 && !back) || py + r < y0 || py - r > y1) continue; const px = cx + d * fx;
      out.push({ x0: px - r, x1: px + r, y0: Math.max(y0, py - r, a.y <= 0 ? 0 : -1e9), y1: Math.min(y1, py + r) }); } };
  if (S.th != null) blade(S.th, 1, 1); else { const n = Math.max(1, Math.ceil(Math.abs(S.a[1] - S.a[0]) / 12)); for (let i = 0; i <= n; i++) blade(S.a[0] + (S.a[1] - S.a[0]) * i / n, S.k == null ? 1 : S.k, i / n); }
  const far = out.reduce((m, b) => Math.max(m, d > 0 ? b.x1 - a.x : a.x - b.x0), 0), need = Math.max(typeof BODY_FIT !== 'undefined' ? BODY_FIT.floor : 82, typeof lbContact === 'function' ? lbContact(a) : 0);
  if (far < need) out.push(d > 0 ? { x0: a.x + far - 4, x1: a.x + need, y0: raw.y0, y1: raw.y1 } : { x0: a.x - need, x1: a.x - far + 4, y0: raw.y0, y1: raw.y1 }); // (touching distance)
  return out;
}
