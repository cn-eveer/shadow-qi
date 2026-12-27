'use strict';
/* ================= Kagura and Mirai: the way they carry themselves, and what their arts leave in the air =================
   Loaded late, on top of everything shared. Nothing here changes a number of the fight: it is poses (their own guard, jump, landing, dash, walk — no other fighter stands
   like them) and drawing (the fire a form leaves behind, the lanterns of the supers). The katana and the gadgets themselves are in new-draw.js. */
SPEC_POWER.kagu = { t: 600 }; SPEC_POWER_POSE.kagu = 'kgPower'; SPEC_POWER.mirai = { t: 1200 }; SPEC_POWER_POSE.mirai = 'mrPower';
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
const NS_LANTERN = { kgLv2: [1.5, 'Ten Thousand Blossoms'], kgLv2Air: [4, 'Blossom Landing'], kgLv3: [1, 'Scarlet Sky'], kgLv3Air: [1, 'Scarlet Sky'] };
function nsKaguraFX(f) {
  const A = nfAct(f); if (!A) return;
  const cols = NS_FIRE(f), dir = f.facing, gy = GROUND, d = A.d, pw = f.kAwake > 0 ? 1.25 : 1, l = A.l;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (l === 'Fifth Form: Fire Pillar') { const g = nfBump(d, 2, A.act, 6), x = f.x + dir * KG_PILLAR_X; // a pillar of fire stands where the cut rose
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
    const R0 = fxRing(f, o), kr2 = R0 === o ? 1 : 0.6, cx = R0.x, cy = gy - R0.y - 86, spin = globalT * 0.012;
    if (!(last && burst >= 1)) for (let i = 0; i < lit; i++) { const an = -Math.PI / 2 + i * Math.PI * 2 / total + spin, kr = kr2, rx = kr * (104 + (last ? burst * 34 : 0)), ry = kr * (78 + (last ? burst * 26 : 0)), bob = Math.sin(globalT * 0.11 + i) * 3; nsLantern(cx + Math.cos(an) * rx, cy + Math.sin(an) * ry + bob, cols, 1, burst); }
    if (last && d >= 0 && d < 26) { const g = nfBump(d, 1, 8, 16); for (let i = -3; i <= 3; i++) nsTongue(cx + i * 13, gy, 30 - Math.abs(i) * 3, (300 - Math.abs(i) * 50) * (kr2 < 1 ? 0.5 : 1) * g, cols, g, i + 4); } }
  ctx.restore();
  // embers off the blade as it cuts; cinders rising from the mantle
  const S = KG_SW[l]; if (S && !S.sheath && d >= -3 && d <= 5 && globalT % 2 === 0 && !(game.lite || game.liteM)) parts.push({ type: 'aura', x: f.x + dir * vrnd(20, 78), y: gy - f.y - vrnd(40, 150), vx: dir * vrnd(-0.5, 2.2), vy: -vrnd(0.6, 2.4), life: 20, max: 20, r: vrnd(1.4, 2.8), col: Math.random() < 0.5 ? cols[1] : cols[0] });
}
{ const base = drawFighter; drawFighter = function (f) {
    const r = base.apply(this, arguments);
    if (f && !f.hidden && isSpec(f) && game.phase !== 'menu') {
      if (f.key === 'kagu') { if (f.state === 'attack' && f.move) nsKaguraFX(f); if (game.phase === 'fight' && !f.ko && game.mode !== 'opening') { if (f.kgIgnT > 0) kgIgnite(f); else if (f.kgFlame) kgBlaze(f); }
        if (f.kAwake > 0 && globalT % 5 === 0 && !f.ko && f.kgEmb !== globalT && (f.kgEmb = globalT)) parts.push({ type: 'aura', x: f.x + vrnd(-22, 22), y: GROUND - f.y - vrnd(10, 120), vx: vrnd(-0.4, 0.4), vy: -vrnd(1, 2.4), life: 24, max: 24, r: vrnd(1.4, 2.6), col: NS_FIRE(f)[1] }); }
      else if (f.key === 'mirai' && game.phase === 'fight' && !f.ko) { if (typeof mrBarrierFX === 'function') mrBarrierFX(f); }
    }
    return r;
  }; }

/* ---- the CPU: what the shared CPU has to know about them (its anti-airs, overheads, lows, dash attacks, air techniques; and which sample combos it may start from where) ---- */
AA_MOVES.kagu = [{ btn: 'hp', down: true, lo: 30, hi: 130 }, { btn: 'hk', ff: true, lo: 60, hi: 200 }]; AA_MOVES.mirai = [{ btn: 'hk', ff: true, lo: 40, hi: 200 }, { btn: 'hp', down: true, lo: 30, hi: 120 }];
OVH_MOVES.kagu = [{ btn: 'hk', bb: true, lo: 100, hi: 240 }]; OVH_MOVES.mirai = [];
LOW_MOVES.kagu = [{ btn: 'lk', ff: true, lo: 90, hi: 300 }, { btn: 'hk', down: true, lo: 40, hi: 110 }, { btn: 'lk', down: true, lo: 40, hi: 95 }]; LOW_MOVES.mirai = [{ btn: 'hk', down: true, lo: 40, hi: 110 }, { btn: 'lk', down: true, lo: 40, hi: 92 }];
DASH_MOVES.kagu = [{ btn: 'lp', ff: true }, { btn: 'lk', ff: true }, { btn: 'hp', ff: true }]; DASH_MOVES.mirai = [{ btn: 'lk', ff: true }, { btn: 'hp', ff: true }, { btn: 'lp', ff: true }];
CPU_AIR_TECH.kagu = [{ btn: 'hp', ff: true }, { btn: 'hk', bb: true }]; CPU_AIR_TECH.mirai = CPU_AIR_TECH.kagu;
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
const KG_BOX_BLADE = true; // (1.7.16, owner: the box follows the drawn blade wherever it goes; the height class is kept by hfClipAll and by the blade angles in KG_SW)
const KG_PILLAR_X = 50, KG_PILLAR_W = 22, KG_PILLAR_H = 190; // (1.8.4: the pillar of the Fifth Form burns whoever stands in it; only the blade did)
function kaguParts(a, mv) {
  if (!mv || !mv.hitbox || mv.super || mv.kGrab || mv.kTackle || mv.proj || typeof KG_SW === 'undefined') return null;
  const A = nfAct(a), S = A && KG_SW[A.l]; if (!S || S.sheath || S.hold != null) return null;
  const raw = boxOf(a, meleeBox(a, mv.hitbox)), J = solve(a.pose), s = a.ch.scale || 1, d = a.facing > 0 ? 1 : -1, cx = a.x + (a.animDX || 0), hx = J.h1[0], hy = J.h1[1] + (a.hipUp || 0);
  const hgt = (mv.kHits && mv.kHits[A.i] && mv.kHits[A.i].h) || mv.height, high = hgt === 'high' && a.y <= 0; // (a high cut keeps its height band — it still passes over a crouching fighter; any other cut is boxed wherever the blade goes)
  const r = 8 * s, y0 = high && !KG_BOX_BLADE ? raw.y0 - 8 : -1e9, y1 = high && !KG_BOX_BLADE ? raw.y1 + 8 : 1e9, back = (d > 0 ? raw.x0 - cx : cx - raw.x1) < 0, out = [{ ...raw }];
  const wn = mv.kHits ? mv.kHits[A.i] && mv.kHits[A.i].wind : mv.wind, J0 = wn && POSES[wn] && S.a ? solve(POSES[wn]) : null, h0 = J0 ? [J0.h1[0], J0.h1[1] + (a.hipUp || 0)] : [hx, hy]; // (a cut starts where the wind-up holds the hilt and ends where the hand is now)
  const blade = (deg, k, t) => { const hx = h0[0] + (J.h1[0] - h0[0]) * t, hy = h0[1] + (J.h1[1] + (a.hipUp || 0) - h0[1]) * t, th = deg * Math.PI / 180, ux = Math.cos(th), uy = Math.sin(th) * k, m = Math.max(0.3, Math.hypot(ux, uy)), L = 12 + KG_BL * m;
    for (const q of [0.3, 0.5, 0.7, 0.86, 1]) { const fx = s * (hx + ux / m * L * q), py = a.y + s * (hy + uy / m * L * q); if ((fx < 6 && !back) || py + r < y0 || py - r > y1) continue; const px = cx + d * fx;
      out.push({ x0: px - r, x1: px + r, y0: Math.max(y0, py - r, a.y <= 0 ? 0 : -1e9), y1: Math.min(y1, py + r) }); } };
  if (S.th != null) blade(S.th, 1, 1); else { const n = Math.max(1, Math.ceil(Math.abs(S.a[1] - S.a[0]) / 12)); for (let i = 0; i <= n; i++) blade(S.a[0] + (S.a[1] - S.a[0]) * i / n, S.k == null ? 1 : S.k, i / n); }
  if (KG_BOX_BLADE && out.length > 2 && a.y <= 0) out.shift(); // (the page's rectangle goes once the blade itself is boxed: it stuck out where nothing is drawn)
  const far = out.reduce((m, b) => Math.max(m, d > 0 ? b.x1 - a.x : a.x - b.x0), 0), need = Math.max(typeof BODY_FIT !== 'undefined' ? BODY_FIT.floor : 82, typeof lbContact === 'function' ? lbContact(a) : 0);
  if (A.l === 'Fifth Form: Fire Pillar' && a.y <= 0) out.push({ x0: a.x + d * KG_PILLAR_X - KG_PILLAR_W, x1: a.x + d * KG_PILLAR_X + KG_PILLAR_W, y0: 0, y1: KG_PILLAR_H });
  if (far < need) out.push(d > 0 ? { x0: a.x + far - 4, x1: a.x + need, y0: raw.y0, y1: raw.y1 } : { x0: a.x - need, x1: a.x - far + 4, y0: raw.y0, y1: raw.y1 }); // (touching distance)
  return out;
}

/* ---- Kagura: cuts that land several times (the normals, the jump attacks, the strings' second cuts: KG_MULTI in new-fighters.js; the techniques are split in their table) ---- */
{ const base = startMove; startMove = function (f) { const r = base.apply(this, arguments), mv = f && f.move; // (after the game has set the move's frames)
    if (f && MH_MULTI[f.key] && isSpec(f) && f.state === 'attack' && mv && !mv.kHits && !mv.kgMulti && MH_MULTI[f.key][mv.label] > 1 && mv.hitbox && mv.dmg > 0) { const n = MH_MULTI[f.key][mv.label], gap = mv.air ? 3 : f.key === 'mirai' ? 1 : KG_GAP, need = (n - 1) * gap + 1, per = Math.round(mv.dmg / n);
      mv.kgMulti = n; if (mv.air) { mv.kgEcho = n; return r; } // (a jump attack ends on its first hit — the game's rule — so its other hits follow by themselves, two frames apart: see kgEcho below)
      const lastDmg = mv.dmg - per * (n - 1); mv.dmg = per; mv.multi = n; mv.interval = gap; mv.lastDmg = lastDmg;
      if ((mv.active || 1) < need) { const add = need - (mv.active || 1); mv.active = need; mv.recovery = Math.max(1, (mv.recovery || 0) - add); } // (the blade stays in them a little longer; the whole move is as long as its table says)
      if (mv.push != null) { mv.lastPush = mv.push; mv.push = Math.min(mv.push, 0.15); } }
    return r; }; }

/* ---- Kagura's own rule: the burning blade ----
   Every hit he lands with the katana (a guarded one does not count) lights one of the three lights at his feet. At three the katana is engulfed in flame, and the next ONE sword
   command that touches them — hit or guarded — is stronger: +10 frames for him when it is guarded, and when it hits +7 frames and damage x1.25, on top of the command's own numbers
   (every hit of that command). Then the flame goes out and the count starts again; the hits of the flamed command do not count. The hilt ram, the grab and the shot's fire are not the blade. */
const KG_FLAME = { need: 5, guard: 7, hit: 7, dmg: 1.25 }; // (1.7.14 owner: five hits light the blade, +7 on guard AND +7 on hit; the guard bonus is added in js/kagu-flame.js, after every other wrapper has set the guard stun)
const MH_RULE = { kagu: KG_FLAME }; // (Mirai has no such rule any more: her hearts are a barrier, see new-fighters.js)
const kgSword = (a, h) => { const mv = a && a.state === 'attack' && a.move; return mv && !mv.kTackle && !mv.kGrab && !mv.kPower && !(h && h.proj) ? mv : null; };
{ const base = applyHit; applyHit = function (a, d, h) {
    if (!(a && MH_MULTI[a.key] && isSpec(a) && d && a !== d && h)) return base.apply(this, arguments);
    const R = MH_RULE[a.key];
    const mv = kgSword(a, h); let curL = h.label; if (mv && mv.kHits) { const H = mv.kHits; let q = 0; for (let i = 1; i < H.length; i++) if (a.mf >= H[i].su - 1) q = i; curL = H[q].l || curL; } // (the blow of the technique that is landing now)
    const echoN = mv && !h.kgEchoHit ? (mv.kHits ? MH_ECHO[a.key][curL] : mv.kgEcho) || 0 : 0; let echoLast = 0;
    if (echoN > 1 || (mv && !h.kgEchoHit && a.kgEcho)) kgFlush(a); // (a new cut: the hits still owed by the one before land now)
    if (echoN > 1 && h.dmg) { const per = Math.round(h.dmg / echoN); echoLast = h.dmg - per * (echoN - 1); arguments[2] = h = { ...h, dmg: per }; }
    if (mv && a.kgFlame && !mv.kgLit) mv.kgFlamed = true; // (the command that lit the blade is not the one that spends it)
    const fl = !!(mv && mv.kgFlamed);
    if (mv) { let more = false; // (a hit that is not the last of its cut: a short hit-stop, so a cut that lands three times is still one cut)
      if (h.kgEchoHit) more = !h.kgEchoEnd; else if (echoN > 1) more = true; else if (mv.kHits) { const H = mv.kHits; let q = 0; for (let i = 1; i < H.length; i++) if (a.mf >= H[i].su - 1) q = i; more = !!(H[q + 1] && H[q + 1].l === H[q].l); } else more = (mv.multi || 1) > 1 && a.hitCount < mv.multi - 1;
      if (more) arguments[2] = h = { ...h, hitstop: Math.min(h.hitstop != null ? h.hitstop : 8, 3) }; }
    if (fl && h.dmg && !h.kgEchoHit) { arguments[2] = h = { ...h, dmg: Math.round(h.dmg * R.dmg) }; echoLast = Math.round(echoLast * R.dmg); }
    const r = base.apply(this, arguments);
    if (!mv && h.kgShotFlamed && (r === 'hit' || r === 'block')) { a.kgFlame = false; a.kgHits = 0; a.kgOutT = 30; a.kgBurst = { x: d.x, y: d.y, t: 18 }; if (r === 'block' && d.state === 'blockstun') a.kgGuardPlus = game.frame; return r; }
    if (!mv) { if (r === 'hit' && h.proj && !a.kgFlame) kgCount(a, null); return r; }
    if (echoN > 1 && (r === 'hit' || r === 'block')) a.kgEcho = { mv, d, left: echoN - 1, t: KG_GAP, last: echoLast, rest: Array.prototype.slice.call(arguments, 3), // (the cut's other hits: the same blow, without its launch — the first hit has done that)
      h: { ...h, kgEchoHit: true, launch: false, bounce: false, kd: false, relaunch: false, neutralLaunch: false, meteor: false, cpLaunch: false, stunT: 0, push: 0, jugVy: 0, launchVy: 0, kdVx: 0, kdVy: 0 } };
    if (fl && (r === 'hit' || r === 'block')) { if (a.kgFlame) { a.kgFlame = false; a.kgHits = 0; a.kgOutT = 30; if (a.key === 'mirai') a.kgBurst = { x: d.x, y: d.y, t: 18 }; }
      if (r === 'hit' && d.state === 'hitstun') d.stun += R.hit; else if (r === 'block' && d.state === 'blockstun') a.kgGuardPlus = game.frame; }
    else if (r === 'hit' && !fl && !a.kgFlame) kgCount(a, mv);
    return r; }; }
function kgFlush(a) { const e = a.kgEcho; if (!e) return; a.kgEcho = null; if (e.d.ko || e.d.hp <= 0) return; while (e.left-- > 0) applyHit(a, e.d, { ...e.h, dmg: e.left === 0 ? e.last : e.h.dmg, kgEchoEnd: e.left === 0, hitstop: 0 }, ...e.rest); }
function kgCount(a, mv) { const R = MH_RULE[a.key]; if (!R) return; a.kgHits = (a.kgHits || 0) + 1; a.kgHitT = 14;
  if (a.kgHits >= R.need) { if (!a.kgFlame && a.key === 'kagu') a.kgIgnT = 26; a.kgFlame = true; a.kgHits = R.need; if (mv) mv.kgLit = true;
    popText(a.x, GROUND - a.y - 205, L('BLADE ABLAZE!', '炎刀！'), '255,150,50'); sfx('flame'); } }
{ const base = update; update = function (f, o, inp) { if (f && MH_MULTI[f.key]) { if (f.kgHitT > 0) f.kgHitT--; if (f.kgIgnT > 0) f.kgIgnT--; if (f.kgOutT > 0) f.kgOutT--; if (f.kgBurst && --f.kgBurst.t <= 0) f.kgBurst = null;
    if (f.kgBuf && !f.kgEcho) { const mb = f.state === 'attack' && f.move; // (a cancel pressed while the cut was still landing: it fires as soon as the last hit has)
      if (!mb || --f.kgBufT <= 0) f.kgBuf = null; else if (!(mb.kgMulti && f.hitCount >= 1 && f.hitCount < mb.multi && f.mf - f.lastHitMf <= mb.interval)) { const m0 = f.move, s0 = f.serial; runMove(f, o, f.kgBuf); if (f.move !== m0 || f.serial !== s0) { f.kgBuf = null; return; } } } // (it is tried every frame until it takes — a launcher's juggle starts a few frames after its last hit — for up to 10 frames)
    const e = f.kgEcho; if (e && (f.state !== 'attack' || f.move !== e.mv || e.d.ko)) { kgFlush(f); f.kgBuf = null; }
    else if (e && --e.t <= 0) { e.left--; e.t = KG_GAP; const last = e.left <= 0; if (last) f.kgEcho = null; applyHit(f, e.d, { ...e.h, dmg: last ? e.last : e.h.dmg, kgEchoEnd: last }, ...e.rest); // (the next hit of the same cut)
      if (last) { const b = f.kgBuf; f.kgBuf = null; if (b && f.state === 'attack' && f.move === e.mv && kuroCancel(f, o, b)) return; } } }
    return base.apply(this, arguments); }; }
// (Mirai: no more air techniques cancelled into once the chain's limit is reached)
{ const base = kuroCancel; kuroCancel = function (f, o, inp) { if (f && f.key === 'mirai' && isSpec(f) && f.y > 0 && typeof mrChainMax === 'function' && (f.mrChain || 0) >= mrChainMax(f) && !inp.sup) return false; return base.apply(this, arguments); }; }
// (a cancel pressed while the cut's later hits are still landing waits for the last of them)
{ const base = kuroCancel; kuroCancel = function (f, o, inp) { if (f && MH_MULTI[f.key] && f.kgEcho && f.move === f.kgEcho.mv) { f.kgBuf = { ...inp }; f.kgBufT = 14; return false; } return base.apply(this, arguments); }; }
// the blade lights itself: nothing to read off a gauge. Each hit landed warms the blade a little more (see kgBlade); at the third it bursts into flame on its own (kgIgnite),
// and while it burns Kagura stands in a carpet of fire with embers rising off her (kgBlaze)
function kgIgnite(f) { const q = 1 - f.kgIgnT / 26, cols = NS_FIRE(f), x = f.x, y = GROUND - f.y - 70 * (f.ch.scale || 1);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const r = 30 + 150 * q, a = 1 - q; ctx.strokeStyle = `rgba(255,196,64,${a})`; ctx.lineWidth = 7 * a + 1; ctx.beginPath(); ctx.ellipse(x, GROUND + 6, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = `rgba(255,38,92,${a * 0.8})`; ctx.lineWidth = 4 * a + 1; ctx.beginPath(); ctx.ellipse(x, GROUND + 6, r * 0.65, r * 0.2, 0, 0, Math.PI * 2); ctx.stroke();
  const g = ctx.createRadialGradient(x, y, 4, x, y, 90 * (0.4 + q)); g.addColorStop(0, `rgba(255,255,255,${0.6 * a})`); g.addColorStop(0.4, `rgba(255,190,70,${0.4 * a})`); g.addColorStop(1, 'rgba(255,60,90,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 90, 0, Math.PI * 2); ctx.fill();
  for (let i = -4; i <= 4; i++) nsTongue(x + i * 17 * (0.4 + q), GROUND + 6, 8, (60 + 24 * Math.sin(i * 1.9)) * (1 - q * 0.5) * Math.min(1, q * 6 + 0.3), cols, a, i + 6);
  ctx.restore(); }
function kgBlaze(f) { const cols = NS_FIRE(f), t = globalT, x = f.x, y = GROUND + 8;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = -3; i <= 3; i++) nsTongue(x + i * 15, y, 6, 12 + 11 * Math.sin(t * 0.32 + i * 1.7) ** 2, cols, 0.7, i + 4);
  ctx.restore();
  if (t % 3 === 0 && !f.ko) parts.push({ type: 'aura', x: f.x + vrnd(-24, 24), y: GROUND - f.y - vrnd(10, 130), vx: vrnd(-0.4, 0.4), vy: -vrnd(1.2, 2.6), life: 22, max: 22, r: vrnd(2, 4.5), col: Math.random() < 0.5 ? '255,196,64' : '255,60,90' }); }
// the heart shape (Mirai's hearts under her life bar, her barrier, the balloon and the beam)
function nsHeart(x, y, r, up) { ctx.beginPath(); for (let i = 0; i <= 28; i++) { const t = i / 28 * Math.PI * 2, px = 16 * Math.pow(Math.sin(t), 3), py = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); if (i) ctx.lineTo(x + px * r / 16, y - up * py * r / 16); else ctx.moveTo(x + px * r / 16, y - up * py * r / 16); } ctx.closePath(); }
// The damage rule counts the hits of a combo: every hit after the first does less. Kagura's cuts land several times each, so for him the rule counts CUTS — the hits of one cut
// all do what that cut does at that point of the combo. A cut split into three hits deals what the same cut would deal as one: his damage is on everybody's scale.
for (const mk of ['kagu', 'mirai']) { const base = CHARS[mk].dmgFn; if (base) CHARS[mk].dmgFn = function (a, d, h) {
    const mv = a && a.state === 'attack' && a.move; let key = 'p:' + ((h && h.label) || '');
    if (mv && !(h && h.proj)) { let i0 = 0; if (mv.kHits) { const H = mv.kHits; let q = 0; for (let i = 1; i < H.length; i++) if (a.mf >= H[i].su - 1) q = i; i0 = q; while (i0 > 0 && H[i0 - 1].l === H[q].l) i0--; } key = a.serial + ':' + i0; }
    const same = key === d.kgCutKey && (!mv || mv === d.kgCutMv); // (the same cut of the same move)
    if ((d.combo || 1) <= 1) d.kgCutN = 1; else if (!same) d.kgCutN = (d.kgCutN || 1) + 1;
    d.kgCutKey = key; d.kgCutMv = mv || null;
    const keep = d.combo; d.combo = d.kgCutN; try { return base.apply(this, arguments); } finally { d.combo = keep; } }; }
// A cut that lands several times cancels after its last hit, like anyone's multi-hit blow. If one of its hits has missed (a juggled body carried out of the blade's path),
// the cut still cancels: the hit that should have come next has had its frame and missed.
{ const base = kuroCancel; kuroCancel = function (f, o, inp) { const mv = f && MH_MULTI[f.key] && f.move;
    if (mv && mv.kgMulti && f.hitCount >= 1 && f.hitCount < mv.multi && f.mf - f.lastHitMf <= mv.interval) { f.kgBuf = { ...inp }; f.kgBufT = 10; return false; } // (the cut is still landing: the press waits for its last hit)
    if (!(mv && mv.kgMulti && f.hitCount >= 1 && f.hitCount < mv.multi && f.mf - f.lastHitMf > mv.interval)) return base.apply(this, arguments);
    const keep = mv.multi; mv.multi = f.hitCount; const r = base.apply(this, arguments); if (f.move === mv) mv.multi = keep; return r; }; }
// A string's next button pressed while a cut is still landing its hits (U, I · J, K · I, I) waits for the last of them: the second cut never cuts the first one short.
{ const base = update; update = function (f, o, inp) { const mv = f && MH_MULTI[f.key] && f.state === 'attack' && f.move;
    if (mv && mv.kgMulti && mv.multi > 1 && mv.chain) {
      const pending = f.hitCount < mv.multi && f.mf <= mv.startup + mv.active && !(f.hitCount >= 1 && f.mf - f.lastHitMf > mv.interval);
      if (pending) { if (f.chainQ) { mv.kgQ = f.chainQ; mv.kgBt = f.chainBt; f.chainQ = null; }
        const ck = inp && inp.btn && !inp.ff && !inp.bb && !inp.sup ? ((inp.down && mv.chain['d' + inp.btn]) ? 'd' + inp.btn : inp.btn) : null;
        if (ck && mv.chain[ck]) { if (!mv.kgQ) { mv.kgQ = mv.chain[ck]; mv.kgBt = inp.bt; } arguments[2] = inp = { ...inp, btn: null }; } }
      else if (mv.kgQ && !f.chainQ) { f.chainQ = mv.kgQ; f.chainBt = mv.kgBt; mv.kgQ = null; } }
    return base.apply(this, arguments); }; }

// ---------- 頭上段 / 対空 for Kagura ----------
// 頭上段: every blow thrown in the air (the game's own rule). 対空: armor against an air attack or an overhead (the same as the other fighters' anti-airs). Mirai has no anti-air armor of her own: her hearts guard her in the air.
Object.assign(AA_LABELS, { kagu: ['Rising Wind', 'Fifth Form: Fire Pillar'] });

// 1.7.9: the rushes that spring their fighter back up into the air when the blow is over (Mirai: Jet Knuckle, Rocket Kick, Gatling Nail, Propeller Kick; Mei: Staff Lunge, Cloud Rush) end early,
// so the guard stun — counted from the move's old recovery — no longer matched the minus the move declares. At the spring the real numbers are known: she is locked for lockT frames, so the
// guard stun left is set to lockT + blockAdv (and the lock is stretched when the minus is bigger than the lock): a guarded rush now leaves her exactly its declared minus.
{ const base = update; update = function (f, o, inp) {
    const key = f && (f.key === 'mirai' ? 'mrLockT' : f.key === 'staff' ? 'meLockT' : null);
    if (!key) return base.apply(this, arguments);
    const mv = f.state === 'attack' ? f.move : null, was = f[key] || 0, blk = mv && f.hitConnected && f.lastResult === 'block' && typeof mv.blockAdv === 'number' ? mv.blockAdv : null;
    const hitAdv = mv && f.hitConnected && f.lastResult === 'hit' && typeof mv.specHit === 'number' ? mv.specHit : null;
    const r = base.apply(this, arguments);
    if (blk != null && !was && f[key] > 0 && f.state === 'jump' && o && o.state === 'blockstun') {
      const lock = Math.max(f[key], 1 - blk); f[key] = lock; o.stun = Math.max(1, (o.st || 0) + lock + blk + SPRING_FIX); }
    if (hitAdv != null && !was && f[key] > 0 && f.state === 'jump' && o && o.state === 'hitstun' && o.y <= 0) { o.stun = Math.max(1, (o.st || 0) + f[key] + hitAdv + SPRING_FIX + (o.ctrPlus || 0)); o.advLock = null; } // (and a hit: the declared plus, counted from the end of her lock)
    return r; }; }
const SPRING_FIX = 1;
// the training readout of a spring rush (Mei, Mirai): the move ends at the spring, so its 硬直 read 0F next to a −40 guard. The 硬直 shown is now what it really takes: from the end of the blow
// (the spring) until she can act again (landed, lock over) — the same count the 硬直差 uses.
{ const m0 = fdMeasure; fdMeasure = function (f, d) { const was = d.done; m0.apply(this, arguments); if (!was && d.done && d.mv && (d.mv.meHop || d.mv.mrReb) && d.hopT == null) d.hopT = game.frame; };
  const w0 = fdWatch; fdWatch = function () { w0.apply(this, arguments); for (const f of fighters) { const d = f.fd; if (d && d.hopT != null && !d.hopSet && d.atkT != null) { d.rec = Math.max(0, d.atkT - d.hopT); d.hopSet = true; } } }; }

// 1.7.9: a hit follows the number the move declares. Strings' later blows and the air normals of some fighters still got the old "+7 to +10 on every hit" rule although they declare their own
// advantage (advHit / hitAdv / specHit): the hit-stun is now counted from the declared number (a counter hit keeps its bonus, Kagura's lit blade its +7). Launches, knockdowns and juggles are untouched.
{ const base = applyHit; applyHit = function (a, d, h) {
    const r = base.apply(this, arguments);
    const mv = a && a.state === 'attack' ? a.move : null;
    if (r === 'hit' && mv && d && d.state === 'hitstun' && d.y <= 0 && !mv.super && !mv.jug && !(h && ((h.proj && !(a.key === 'gunman' && mv.normal && mv.air)) || h.stunT))) { // (still standing in hit-stun: a blow that launched or knocked them down never gets here)
      const decl = typeof mv.specHit === 'number' ? mv.specHit : typeof mv.hitAdv === 'number' ? mv.hitAdv : typeof mv.advHit === 'number' ? mv.advHit : null;
      const plus = decl == null ? null : decl + (d.wasCounter && typeof counterStunOf === 'function' ? counterStunOf(a) : 0) + (mv.kgFlamed ? KG_FLAME.hit : 0);
      if (plus != null && mv.normal && mv.air && d.advLock && d.advLock.a === a) { d.advLock.plus = plus; d.stun = Math.max(1, plus); }
      else if (plus != null && (mv.inString || mv.chainDepth) && !mv.air && a.y <= 0) { const left = Math.max(0, mv.startup + (mv.active || 0) + mv.recovery - a.mf); d.stun = Math.max(1, left + plus); d.advLock = null; }
    }
    return r; }; }

// 1.7.9: guarded blows whose real minus was not the declared one (Kappa's Shell Slam; Hohen's Elbow Drive, Stone Sweep and his stone strings): the guard stun is counted from the declared number.
const GUARD_DECL = { kappa: /^Shell Slam$/, alchemist: /^(Elbow Drive|Stone Sweep|Stone Knuckle \/ Throw|Stone Blow)$/ }, GUARD_DECL_FIX = { kappa: 9 };
{ const base = applyHit; applyHit = function (a, d, h) {
    const r = base.apply(this, arguments);
    const mv = a && a.state === 'attack' ? a.move : null, re = mv && GUARD_DECL[a.key];
    if (r === 'block' && re && re.test(mv.label || '') && d && d.state === 'blockstun' && typeof mv.blockAdv === 'number' && !(h && h.proj)) {
      const left = Math.max(0, mv.startup + (mv.active || 0) + mv.recovery - a.mf); d.stun = Math.max(1, left + mv.blockAdv + (GUARD_DECL_FIX[a.key] || 0)); }
    return r; }; }

// A super used late in a combo: an opponent who is still in the air is kept in the air (before the first blow lands, and between the blows) so the whole super connects. Otherwise they could land and lie down mid-super, and the rest of the hits would miss.
{ const baseHit = applyHit; applyHit = function (a, d, h) { const r = baseHit.apply(this, arguments); if (a && a.move && a.move.super && r === 'hit') a.sLastHit = game.frame; return r; };
  const base = update; update = function (f, o, inp) {
    const mv = f && f.state === 'attack' && f.move;
    if (mv && mv.super && !mv.kTackle && o && o.state === 'knock') {
      if (o.y > 4 && !f.hitConnected && f.mf <= (mv.startup || 0) + 8) { if (mv.sHoldY == null) mv.sHoldY = o.y; o.y = mv.sHoldY; o.vy = 0; } // (the first blow: they wait for it)
      else if (f.sLastHit != null && game.frame - f.sLastHit <= 26 && o.vy <= 0 && o.y < 5) { o.y = 5; o.vy = 0; } // (between blows: they do not touch the ground)
    }
    return base.apply(this, arguments); }; }

// Trades (1.7.10): two blows whose boxes meet on the same frame hit each other, unless one has priority (the clash rule for techniques: the one started first wins).
// Before, whoever was checked first won every time. Here the first blow to land first lets the other one land too, then goes on as usual.
{ const base = applyHit; let busy = false;
  applyHit = function (a, d, h) {
    const ma = a && a.state === 'attack' && a.move, md = d && d.state === 'attack' && d.move;
    if (!busy && ma && md && a !== d && !game.noTrade && !(h && (h.grab || h.proj || h.superHit)) && !md.parry && !md.aegis && !md.kGrab && !ma.kGrab && !md.noTrade && !ma.noTrade
        && md.startup < 900 && typeof fdLive === 'function' && fdLive(d, md) && (d.hitCount || 0) < (md.multi || 1) && !d.hitConnected) {
      busy = true; try { checkHits(d, a); } finally { busy = false; } // (d's own blow lands now, if it reaches)
      if (a.state !== 'attack') { const keep = a.move; a.move = keep || a.move; const r = base.apply(this, arguments); return r; }
    }
    return base.apply(this, arguments); }; }

// 1.7.11: the extra active frames are for a blow that finds nothing: once it connects (hit or guard), the added frames are given back, so combos, links and advantages keep the timing they had
// 1.7.11: shot, ray and gesture techniques (a bullet, a beam, a thrown stone) used to hold their pose for only 1 to 4 frames: every blow that can hit is out for at least 8, the frames taken from its recovery (it ends when it did)
{ const MINACT = 8, base = update; update = function (f, o, inp) { const m = f && f.state === 'attack' && f.move;
    if (m && !m.minActDone && f.mf >= 2 && f.mf <= 3) { m.minActDone = 1;
      if (m.startup < 900 && m.active > 0 && m.active < MINACT && !m.super && !m.parry && !m.grab && !m.kGrab && !m.heal && !m.held && !m.mlMove && !/Aegis|Call|Trap|Heal|Parry/i.test(m.id || '')) { const x = MINACT - m.active, take = Math.min(x, Math.max(0, (m.recovery || 0) - 4)); m.active += x; m.recovery -= take; m.activeExt = (m.activeExt || 0) + take; m.activeAdd = (m.activeAdd || 0) + (x - take); } }
    return base.apply(this, arguments); }; }
// the training readout shows the whole window the blow was out for, even when a contact gave the added frames back
{ const base = fdMeasure; fdMeasure = function (f, d) { { const m0 = d.mv; if (m0 && !d.live && !d.done && !d.held && m0.active < 900 && f.state === 'attack' && f.move === m0) { d.act = Math.max(d.act0 || 0, m0.active + (m0.hitbox && m0.hitFrom != null ? m0.startup - m0.hitFrom : 0)); d.rec = m0.recovery; d.act0 = d.act; } } if (d.act0 === undefined) d.act0 = d.act; const was = d.done; base.apply(this, arguments);
    const m = d.mv, full = d.act0 == null ? null : Math.max(d.act0, m && m.actFull || 0, m && m.active < 900 ? m.active : 0); if (!was && d.done && m && (d.live || d.res) && full != null && full < 900 && d.liveN < full) { const x = full - d.liveN; d.act = full; if (m.actFull && d.rec > 0) d.rec = Math.max(m.recovery || 0, d.rec - x); } }; }
{ const base = applyHit; applyHit = function (a, d, h) { const m = a && a.state === 'attack' && a.move;
    if (m && m.activeAdd && m.normal && !m.addCut && !(h && h.proj) && (a.hitCount || 0) + 1 >= (m.kHits ? m.kHits.length : (m.multi || 1))) { m.addCut = 1; m.actFull = m.active; m.active = Math.max(a.mf - m.startup, m.active - m.activeAdd); }
    return base.apply(this, arguments); }; }
// Longer active frames (1.7.10+): every blow stays out a little longer (and holds its hitting pose) before the recovery pulls it back.
// Start-up and recovery are untouched. (Techniques built by the hit-sequence engine get theirs there, on their last hit.)
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments); const m = f && f.state === 'attack' && f.move;
    if (m && !m.activeExt && !m.kSeq && !m.super && !m.proj && !m.parry && !m.grab && !m.kGrab && !m.heal && m.startup < 900 && (m.active || 0) > 0 && m.dmg > 0) { m.activeExt = Math.min(m.normal ? 2 : 3, Math.max(0, (m.recovery || 0) - 4)); m.active += m.activeExt; m.recovery -= m.activeExt; m.activeAdd = m.normal ? 7 : 8; m.active += m.activeAdd; /* (1.7.11: on top of that, 7 more frames for a normal and 8 for a technique: the blow stays out longer, the recovery is not touched) */ /* (the move ends on the same frame as before: its guard and hit advantages, and every combo timing, stay as they were) */ }
    if (m && m.kActExt && !m.kActCut) { m.kActCut = 1; m.recovery = Math.max(2, m.recovery - m.kActExt); } // (the technique built by the hit-sequence engine: its last hit holds longer, and its recovery gives those frames up, after the frame data has set it)
    return r; }; }
