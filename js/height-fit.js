'use strict';
/* ================= hit area = animation = declared height (1.7.16, owner) =================
   Every ground blow has a declared height class (js/heights.js): 'high' = 上段 head, 'mid' = 上段 body, 'low' = 下段, 'ovh' = 中段.
   This file makes the PICTURE and the BOX follow it, for every fighter:
   - the hit box of a blow (the rectangle in mv.hitbox) is clamped into its band of the opponent's body (head / body / shins);
   - the throwing limb (the forward-most hand or foot) is reached, by a two-bone IK on the pose, to a tip height of the band (head: face height,
     body: chest, low: ankle), blended in through the start-up, held through the active frames and let go in the recovery;
   - a 下段 blow is thrown from a crouch (`mv.crouch`, the same drawing and low hurt box as every ↓ + button blow);
   - a grab reaches at chest height (body band).
   Limb-following boxes (ninja, brawler, kappa, salary, mirai: lbHit) then sit on the limb; weapon / part boxes follow the weapon as drawn.
   Not covered: overheads ('ovh'), air blows, supers, shots, parries, Uru and Hohen (their bodies are a mount / a golem). HF_ON = false to switch off. */
const HF_RISE_KEYS = new Set(['ninja', 'brawler', 'kappa', 'salary', 'mirai', 'gunman', 'miles']); let HF_CSKIP = false, HF_CL = false, HF_CT = false, HF_RISE = true, HF_RISE_MAX = 24, HF_WEAP = true, HF_IKON = true, HF_BOX = true, HF_CR = true; let HF_ON = true, HF_SKIP = new Set([]), HF_BLEND_IN = 3, HF_OUT = 6;
function hfZones(f) { const p = f.ch && POSES[f.ch.idle]; if (!p) return null; const J = solve(p), s = f.ch.scale || 1, hu = hipFor(p);
  return { hip: s * (J.hip[1] + hu), sh: s * (J.sh[1] + hu), top: s * (J.head[1] + hu + SEG.HEAD + 2) }; }
function hfClassOf(f, mv) { if (!mv || mv.super || mv.proj || mv.parry || mv.air || mv.kAir || mv.kAirTech || mv.tackle || mv.kTackle || mv.trap || mv.heal) return null;
  if (mv.grab || mv.kGrab) return 'mid'; const c = typeof heightOfLabel === 'function' ? heightOfLabel(f.key, mv.label) : null; return c === 'high' || c === 'mid' || c === 'low' ? c : null; }
// the top of the opponent's body while CROUCHING (hurt boxes and fitted parts): a head blow has to clear it to pass over them
function hfCrouchTop(o) { try { const t = { ...o, state: 'crouch', inp: { ...(o.inp || {}), down: true }, invul: 0, hidden: false, loopGuard: 0 }; let y = 0; const hb = hurtbox(t, false, false); if (hb) y = hb.y1; if (typeof lbOn === 'function' && lbOn(o)) { const ps = lbHurtParts(t); if (ps) for (const b of ps) y = Math.max(y, b.y1); } return y; } catch (e) { return 0; } }
function hfBand(c, z) { return c === 'high' ? { lo: z.sh - 6, hi: z.top + 8, tip: z.sh + 0.55 * (z.top - z.sh) } : c === 'mid' ? { lo: z.hip - 10, hi: z.sh + 6, tip: (z.hip + z.sh) / 2 + 4 } : { lo: 0, hi: z.hip * 0.75, tip: z.hip * 0.25 }; }
/* Kappa ducks every 上段（頭） blow while he is on his feet (1.7.16, owner: 'he does not have to crouch'): a head blow aimed at him is aimed, drawn and boxed at the head height of a
   standard-height fighter (Kuro, KP_REF), above his body, and applyHit makes it miss him (js/hits.js, KP_DUCK). His hurt box is unchanged. */
let KP_DUCK = false; /* (1.8.4, owner: Kappa is tall now, 上段 blows hit him; he crouches to avoid them like everyone) */ const KP_REF = 'ninja';
function hfTgtZ(o, c) { if (KP_DUCK && o && o.key === 'kappa' && c === 'high' && CHARS[KP_REF]) return hfZones({ ch: CHARS[KP_REF] }); return hfZones(o); }
// shots: a projectile whose label (or the move that fired it) is 上段（頭） flies through Kappa instead of stopping on him (js/strings.js, the two projectile loops); the class is read once, near the spawn
function kpPass(p, d) { if (!KP_DUCK || !p || p.superHit || (p.owner && p.owner.move && p.owner.move.super) || !d || d.key !== 'kappa' || d.y > 12 || ['knock', 'down', 'launched'].includes(d.state) || d.kJug || !p.owner) return false;
  if (p.kpCls === undefined) { const k = p.owner.key, mv = p.owner.move, L = [p.label, p.h && p.h.label, mv && mv.label]; p.kpCls = L.some(l => l && heightOfLabel(k, l) === 'high') ? 'high' : null; } return p.kpCls === 'high'; }
function hfOpp(f) { const o = typeof other === 'function' ? other(f) : null; return o && o !== f ? o : null; }
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
    try { if (HF_ON && f && mv && !HF_SKIP.has(f.key) && f.y <= 0 && f.ch) { const c = hfClassOf(f, mv), z = c && (hfTgtZ(hfOpp(f) || f, c) || hfZones(f));
        if (c && z) { mv.hfClass = c; if ((f.key === 'staff' && !/Kick|Cartwheel|Somersault|Vault|Cyclone|Hop|Dive|Rush|Whirl|Cloud|Lunge/.test(mv.label || '') && !mv.air && !mv.kAirTech) || (f.key === 'paladin' && !/Shield|Bash|Punch|Elbow|Knee|Kick|Pommel|Rampart|Aegis|Trip|Leap/.test((mv.label || '') + ' ' + (mv.pose || '')) && !mv.air)) mv.hfWeapon = true; if (f.key === 'staff' && mv.floorSpin && c === 'low') { mv.spinStaff = null; mv.floorSpin = null; mv.spinWind = null; mv.hfWeapon = true; } /* (the flat spin of the low sweep is a blur that no box can follow: it is a plain low staff sweep now, the tip along the floor) */ if (mv.hfWeapon && typeof mv.poseFn === 'function' && !mv.spinStaff) { const pf = mv.poseFn; mv.hfPF = true; mv.poseFn = function (ff, m) { return hfWeaponPose(ff, mv, pf.apply(this, arguments)); }; }  const b = hfBand(c, z), s = f.ch.scale || 1;
          if (HF_CR && c === 'low' && !mv.crouch && !mv.grab) mv.crouch = true; // (a 下段 blow is thrown from a crouch)
          const op = hfOpp(f), onFeet = !op || (op.y <= 0 && ['stand', 'crouch', 'guard', 'block', 'walk', 'dash', 'attack', 'recover'].includes(op.state)); // (a juggled / knocked-down / stunned target is hit by the blow's own box)
          if (HF_BOX && onFeet && Array.isArray(mv.hitbox) && mv.hitbox.length >= 4) { let [x0, x1, y0, y1] = mv.hitbox; const lo = b.lo / s, hi = b.hi / s;
            if (y1 < lo || y0 > hi) { const h = Math.max(24, Math.min(y1 - y0, hi - lo)), m = (lo + hi) / 2; y0 = m - h / 2; y1 = m + h / 2; } else { y0 = Math.max(y0, lo); y1 = Math.min(y1, hi); if (y1 - y0 < 24) { const m = (y0 + y1) / 2; y0 = m - 12; y1 = m + 12; } }
            mv.hitbox = [x0, x1, y0, y1]; } } } } catch (e) {}
    return r; }; }
// two-bone IK in pose space: angles (a: upper, b: lower; 0 = down, 90 = forward) that put the tip of a limb rooted at r at (tx, ty)
function hfIK(r, L1, L2, tx, ty, cur) { let dx = tx - r[0], dy = ty - r[1], d = Math.hypot(dx, dy); const reach = (L1 + L2) * 0.985; if (d > reach) { dx *= reach / d; dy *= reach / d; d = reach; } if (d < Math.abs(L1 - L2) + 1) d = Math.abs(L1 - L2) + 1;
  const base = Math.atan2(dx, -dy), ca = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))), a = Math.acos(ca), best = [];
  for (const sg of [1, -1]) { const u = base + sg * a, ex = Math.sin(u) * L1, ey = -Math.cos(u) * L1, v = Math.atan2(dx - ex, -(dy - ey)); best.push([u / RAD, v / RAD]); }
  const diff = q => Math.abs(wrap180(q[0] - cur[0])) + Math.abs(wrap180(q[1] - cur[1])); return diff(best[0]) <= diff(best[1]) ? best[0] : best[1]; }
// a weapon blow: the WEAPON'S TIP belongs in the class band, so the hand(s) holding it move until it is there (the weapon points along the forearm / the two hands, so a few damped passes)
function hfWeaponPose(f, mv, p0) {
  try { if (!HF_ON || !HF_WEAP || !p0 || f.y > 0) return p0; const S = mv.startup || 0, A = Math.max(mv.active || 1, 8), mf = f.mf; let w = mf < S ? Math.min(1, Math.max(0, (mf - 1) / Math.max(1, S - HF_BLEND_IN))) : mf <= S + A ? 1 : Math.max(0, 1 - (mf - S - A) / HF_OUT); if (w <= 0.01) return p0; w = w * w * (3 - 2 * w);
    const o = hfOpp(f), z = hfTgtZ(o || f, mv.hfClass) || hfZones(f); if (!z) return p0; const b = hfBand(mv.hfClass, z), s = f.ch.scale || 1, hu = f.hipUp || 0, p = { ...p0 }, arms = f.key === 'staff' ? ['a1', 'a2'] : ['a1'], cur0 = {}; for (const a of arms) cur0[a] = [p[a + 'u'], p[a + 'l']];
    const tgt = (b.tip - f.y) / s - hu, ext = typeof staffExtAt === 'function' ? staffExtAt(f, mv) : 0;
    const tipY = pp => { const JJ = solve(pp); if (f.key === 'staff') return staffLine(JJ, ext, null, false)[1][1]; const u = swordDir(JJ, mv.wrist != null ? mv.wrist : 0.25, null); return JJ.h1[1] + u[1] * (12 + 104 + ext); };
    for (let it = 0; it < 8; it++) { const dy = tgt - tipY(p); if (Math.abs(dy) < 3) break; const JJ = solve(p), Gx = { a1: [JJ.s1, JJ.h1], a2: [JJ.s2, JJ.h2] };
      for (const a of arms) { const [rt, hd] = Gx[a], zz = p['za' + a[1]] || 0, kk = zz ? Math.cos(zz * RAD) : 1, c2 = [p[a + 'u'], p[a + 'l']], q2 = hfIK(rt, SEG.UA * kk, SEG.LA * kk, hd[0], hd[1] + Math.max(-14, Math.min(14, dy * 0.6)), c2); p[a + 'u'] = q2[0]; p[a + 'l'] = q2[1]; } }
    if (f.key === 'paladin' && Math.abs(tgt - tipY(p)) > 4) { const JJ = solve(p), L = 12 + 104 + ext, th0 = Math.atan2(JJ.h1[1] - JJ.e1[1], JJ.h1[0] - JJ.e1[0]), th = Math.asin(Math.max(-1, Math.min(1, (tgt - JJ.h1[1]) / L))), nw = Math.max(-1.3, Math.min(1.3, th - th0)), cw = mv.wrist != null ? mv.wrist : 0.25; mv.wrist = cw + (nw - cw) * w; } // (Aldric's blade can still point too high or low: tilt it at the wrist, the drawing reads the same number)
    for (const a of arms) { p[a + 'u'] = cur0[a][0] + wrap180(p[a + 'u'] - cur0[a][0]) * w; p[a + 'l'] = cur0[a][1] + wrap180(p[a + 'l'] - cur0[a][1]) * w; }
    return p; } catch (e) { return p0; } }
{ const base = updatePose; updatePose = function (f) { base.apply(this, arguments);
    try { const mv = f.state === 'attack' && f.move; if (!HF_ON || !HF_IKON || !mv || !mv.hfClass || !f.pose || f.y > 0 || HF_SKIP.has(f.key)) return;
      if (HF_WEAP && mv.hfWeapon && !mv.spinStaff) { if (!mv.hfPF) f.pose = hfWeaponPose(f, mv, f.pose); return; } // (a weapon blow: see hfWeaponPose)
      const S = mv.startup || 0, A = mv.active || 1, mf = f.mf; let w = mf < S ? Math.min(1, Math.max(0, (mf - 1) / Math.max(1, S - HF_BLEND_IN))) : mf <= S + A ? 1 : Math.max(0, 1 - (mf - S - A) / HF_OUT); if (w <= 0.01) return; w = w * w * (3 - 2 * w);
      const o = hfOpp(f), z = hfTgtZ(o || f, mv.hfClass) || hfZones(f); if (!z) return; const b = hfBand(mv.hfClass, z), s = f.ch.scale || 1, p = { ...f.pose }, J = solve(p), hu = f.hipUp || 0;
      const G = { a1: [J.s1, J.h1, SEG.UA, SEG.LA, 'za1'], a2: [J.s2, J.h2, SEG.UA, SEG.LA, 'za2'], l1: [J.p1, J.f1, SEG.TH, SEG.SH, 'zl1'], l2: [J.p2, J.f2, SEG.TH, SEG.SH, 'zl2'] };
      const lbF = typeof LB_HIT !== 'undefined' && LB_HIT.has(f.key); // (limb-box fighters: the blow is thrown by the limb reaching furthest forward, the one lbHit boxes: aim that one)
      const kKick = HF_RISE_KEYS.has(f.key) && /Kick|Heel|Stomp|Shin|Knee/.test(mv.label || '');
      if (kKick && !mv.hfG && typeof mv.poseFn === 'function') { try { const JA = solve(mv.poseFn(f, S + 1) || f.pose); mv.hfG = JA.f1[0] + JA.f1[1] >= JA.f2[0] + JA.f2[1] ? 'l1' : 'l2'; } catch (e) {} } // (Kuro's kicks: the kicking leg is the one that is forward and up in the active pose)
      if (!mv.hfG || (!kKick && mf < (lbF ? S + 2 : S - 2))) { const J0 = solve(POSES[f.ch.idle]); const T0 = { a1: J0.h1, a2: J0.h2, l1: J0.f1, l2: J0.f2 }; let best = null; // (the throwing limb: the hand or foot that has moved furthest from the idle stance, the one reaching furthest forward on a tie)
        for (const g of f.key === 'ninja' && /Kick/.test(mv.label || '') ? ['l1', 'l2'] : ['a1', 'a2', 'l1', 'l2']) { const t = G[g][1], sc = kKick ? t[1] : lbF ? t[0] : Math.hypot(t[0] - T0[g][0], t[1] - T0[g][1]) + 0.3 * t[0]; if (!best || sc > best.x) best = { g, x: sc }; } mv.hfG = best.g; }
      if (mv.hfClass === 'high' && o && HF_CT) { const ct = hfCrouchTop(o); if (ct) b.tip = Math.min(z.top + 2, Math.max(b.tip, ct + 8)); } // (head blows are aimed above the crouching head)
      const [root, tip, L1, L2, zk] = G[mv.hfG], zz = p[zk] || 0, k = zz ? Math.cos(zz * RAD) : 1, g = mv.hfG;
      // Kuro is short: a head blow from his hunched stance runs out of arm / leg, so he rises onto his toes (hipUp) as far as needed, up to HF_RISE_MAX
      let lift = 0, tipT = b.tip; if (HF_RISE && HF_RISE_KEYS.has(f.key) && mv.hfClass === 'high') { tipT = HF_CT ? Math.max(z.sh + 6, b.tip > z.sh + 6 ? b.tip : 0) : z.sh + 6; const t0 = (tipT - f.y) / s - hu, reach = (L1 + L2) * k * 0.985, dx = tip[0] - root[0]; lift = Math.max(0, Math.min(HF_RISE_MAX, t0 - root[1] - Math.sqrt(Math.max(0, reach * reach - dx * dx)))) * w; }
      const ty = (tipT - f.y) / s - hu - lift;
      const cur = [p[g + 'u'], p[g + 'l']], q = hfIK(root, L1 * k, L2 * k, tip[0], ty, cur);
      p[g + 'u'] = cur[0] + wrap180(q[0] - cur[0]) * w; p[g + 'l'] = cur[1] + wrap180(q[1] - cur[1]) * w; f.pose = p; if (lift > 0) f.hipUp = hu + lift;
    } catch (e) {} }; }
// Uru: his blows are the mammoth's and the wolf's, boxed by their own parts (js/tamer-style.js, tamer-draw.js): the final boxes are pulled into the class band too (a low one stays below the hip, a high one starts at the hip and reaches the head)
const UR_TRIM_ONLY = true;
{ const base = hbAdjust; hbAdjust = function (a, mv, hb, boxes) { const r = base.apply(this, arguments);
    try { if (HF_ON && HF_BOX && a && a.key === 'tamer' && mv && mv.hfClass && a.y <= 0) { const o = hfOpp(a), z = hfZones(o || a); const lo = mv.hfClass === 'low' ? 0 : mv.hfClass === 'high' ? z.hip * 0.9 : -1e9, hi = mv.hfClass === 'low' ? z.hip * 0.8 : 1e9;
        const fix = b => { if (!b) return b; let y0 = Math.max(b.y0, lo), y1 = Math.min(b.y1, hi); if (UR_TRIM_ONLY) return y1 - y0 >= 8 ? { ...b, y0, y1 } : b; /* (1.7.16, owner 'hit box = drawing': only trim the animal's own box, never stretch it up to a head it does not reach) */ if (mv.hfClass === 'high' && y1 < z.sh + 10) y1 = z.sh + 10; if (y1 - y0 < 14) { if (mv.hfClass === 'low') { y0 = 0; y1 = Math.max(14, Math.min(b.y1, hi)); } else y1 = y0 + 14; } return { ...b, y0, y1 }; };
        const h2 = fix(r[0]), b2 = r[1] ? r[1].map(fix) : r[1]; return [h2, b2]; } } catch (e) {}
    return r; }; }

// Every fighter (1.7.16, owner: 'for all the attacks'): whatever built the hit box (limb chain, staff, sword, a single rectangle), it is clipped into the band of
// the blow's class so a 上段（頭） blow hits the head, a 上段（胴） blow the body and a 下段 blow the legs. Only against a target on their feet; the original
// is kept when nothing would be left (the limb never got there), Lyra's spells and Uru / Hohen (their own parts) are left alone.
const HF_CLIP_SKIP = new Set(['psychic', 'alchemist', 'tamer', 'kanade', 'kourai']); // (1.7.16, owner 'hit box = drawing': Uru's blows are his animals' own drawn parts; clipping them to the opponent's band left boxes floating above the tusk / the tiger)
let HF_STRICT = new Set(['staff']);
function hfClipAll(a, mv, hb, boxes, o) {
  try {
    if (!HF_ON || !HF_BOX || !a || HF_CLIP_SKIP.has(a.key) || !mv || !mv.hfClass || a.y > 0 || !o || o.y > 0 || ['knock', 'down'].includes(o.state) || !hb) return [hb, boxes];
    if ((HF_CSKIP || mv.hfClass === 'low') && (o.state === 'crouch' || (o.inp && o.inp.down && ['stand', 'guard', 'blockstun', 'recover', 'hitstun'].includes(o.state)))) return [hb, boxes]; // (a crouching target is lower: the standing bands do not apply, the blow keeps its own box)
    if (a.key === 'staff' && (mv.hfWeapon || mv.meiStaffOnly || mv.spinStaff)) return [hb, boxes]; // (1.7.16, owner: Mei's boxes cover the WHOLE staff; the IK already aims the tip into the class band, the rest of the stick keeps its box)
    const z = hfTgtZ(o, mv.hfClass); if (!z) return [hb, boxes]; let lo = -1e9, hi = 1e9;
    if (mv.hfClass === 'low') hi = z.hip * 0.8; else if (mv.hfClass === 'mid') { lo = z.hip * 0.9; hi = z.sh + 5; } else { lo = z.sh - 9; if (HF_STRICT.has(a.key)) hi = z.top + 12; /* (Mei: no hit area far above the head) */ const ct = hfCrouchTop(o); if (HF_CL && ct + 1 > lo && ct + 1 < z.top - 4) lo = ct + 1; if (KP_DUCK && o.key === 'kappa') { let t = 0; try { const h = hurtbox(o, false, false); if (h) t = h.y1; if (typeof lbHurtParts === 'function') { const ps = lbHurtParts(o); if (ps) for (const q of ps) t = Math.max(t, q.y1); } } catch (e) {} lo = Math.max(lo, t + 2); } } // (a head blow must clear the crouching head: that is what a crouch ducks)
    const fix = b => { const y0 = Math.max(b.y0, lo), y1 = Math.min(b.y1, hi); return y1 - y0 >= 8 ? { ...b, y0, y1 } : null; };
    if (boxes && boxes.length) { const out = boxes.map(fix).filter(Boolean); if (!out.length) return HF_STRICT.has(a.key) && mv.hfWeapon ? [{ x0: hb.x0, x1: hb.x0, y0: -999, y1: -999 }, []] : [hb, boxes]; /* (Mei: a blow whose staff is outside its own band this frame hits nothing: the label, the drawn staff and the hit area agree) */ return [out.reduce((u, b) => ({ x0: Math.min(u.x0, b.x0), x1: Math.max(u.x1, b.x1), y0: Math.min(u.y0, b.y0), y1: Math.max(u.y1, b.y1) })), out]; }
    const r = fix(hb); return r ? [r, boxes] : [hb, boxes];
  } catch (e) { return [hb, boxes]; }
}

/* A crouching fighter is lower than a head blow's band (1.7.16, owner: 'a crouch guard must make a head blow whiff, not be guarded'): the hurt box and parts of a crouching fighter
   (crouch, crouch guard, crouched hit-stun) are cut at just under the shoulder line, where the 上段（頭） band starts (hfClipAll: shoulder - 9). A head blow passes over; body and low blows still hit. */
let HF_CROUCH_CAP = true;
{ const base = hurtbox; hurtbox = function (d) { const hb = base.apply(this, arguments); if (!hb || !HF_ON || !HF_CROUCH_CAP || d.y > 0) return hb;
    const cr = d.state === 'crouch' || (d.state === 'blockstun' && d.cguard) || (d.state === 'hitstun' && d.crouchHit); if (!cr) return hb;
    const z = hfZones(d); if (!z) return hb; const cap = z.sh - 12, r = { ...hb };
    if (r.y1 > cap) r.y1 = Math.max(cap, (r.y0 || 0) + 10);
    if (r.parts) r.parts = r.parts.filter(b => b.y0 < cap).map(b => b.y1 > cap ? { ...b, y1: cap } : b);
    return r; }; }
// the fitted body parts (drawn in the H view, tested by every limb blow) get the same crouch cap as the hurt box
function hfCrouchBase(d) { const z = hfZones(d); return z ? z.sh - 12 : null; }
function hfCrouchCapOf(d) { if (!HF_ON || !HF_CROUCH_CAP || d.y > 0) return null; if (!(d.state === 'crouch' || (d.state === 'blockstun' && d.cguard) || (d.state === 'hitstun' && d.crouchHit))) return null; const z = hfZones(d); if (!z) return null; let c = z.sh - 12; if (typeof hfLbRaw === 'function') { try { const ps = hfLbRaw(d); if (ps) for (const b of ps) c = Math.max(c, b.y1); } catch (e) {} } return c; } // (the cap is never under the body as it is really drawn)
let hfLbRaw = lbHurtParts;
{ const base = lbHurtParts; hfLbRaw = base; lbHurtParts = function (d) { const ps = base.apply(this, arguments), cap = ps && hfCrouchCapOf(d); if (cap == null) return ps; return ps.filter(b => b.y0 < cap).map(b => b.y1 > cap ? { ...b, y1: cap } : b); }; }

/* The crouch is drawn LOW enough to match the cap (1.7.16, owner: 'the hurt box changed but the pose of Tetsu did not'): while a fighter crouches (crouch, crouch guard, crouched hit-stun)
   the torso leans forward (pose.t, up to HF_CROUCH_T_MAX) until the top of the drawn head is under the crouch cap, so the picture, the hurt parts and a head blow's band agree. */
// (owner: 'we should be able to move forward while crouching, the animation does not show it': ↓ + → already moves him (state.js, 0.45 x walk); the pose was one still frame. A low shuffle: the two feet trade places, the lifted foot clears the floor, the body stays low and level.)
let HF_CWALK = false; // (the owner withdrew the crouch-walk animation: 'no crouching forward')
function hfCrouchWalk(f, p) { if (!HF_CWALK) { f.hfCw = 0; return; } if (Math.abs(f.vx) < 0.1 || f.state !== 'crouch') { f.hfCw = 0; return; } f.hfCw = (f.hfCw || 0) + 0.32; const ph = Math.sin(f.hfCw), a = Math.max(0, ph), b = Math.max(0, -ph);
  p.l1u += 16 * ph; p.l2u += 16 * ph; p.l1l += 18 * a - 8 * b; p.l2l += 18 * b - 8 * a; } // (thighs swing together = the pair of feet trade places; the knee of the foot that is passing folds up)
let HF_CROUCH_POSE = true, HF_CROUCH_T_MAX = 24, HF_T0 = 12, HF_DEEP = { hd: 0, l1u: 95, l1l: -40, l2u: -45, l2l: -105, a1u: 40, a1l: 120, a2u: 15, a2l: 100 }; // (a deep squat on the heels, then the lean)
{ const base = updatePose; updatePose = function (f) { base.apply(this, arguments);
    try { f.hfCrouchT = null; if (!HF_CROUCH_POSE || !f.pose || f.y > 0 || f.state === 'attack') return; const cap = hfCrouchCapOf(f) == null ? null : hfCrouchBase(f); if (cap == null) return;
      let p = { ...f.pose }; const keepP = f.pose, keepH = f.hipUp; // (the TOP of the drawn body = the highest fitted part of this pose, measured with the cap switched off)
      const top = q => { f.pose = q; f.hipUp = hipFor(q); const ps = hfLbRaw(f); let y = 0; if (ps) for (const b of ps) y = Math.max(y, b.y1); else { const z = hfZones(f); y = z ? z.top : 0; } return y; };
      Object.assign(p, HF_DEEP); if (f.state === 'guard' || f.state === 'blockstun') Object.assign(p, HF_SFG); hfCrouchWalk(f, p); let t = Math.min(p.t || 0, HF_T0); for (; t < HF_CROUCH_T_MAX && top({ ...p, t }) > cap; t += 3); p.t = t; f.pose = keepP; f.hipUp = keepH; f.pose = p; f.hipUp = hipFor(p); f.hfCrouchT = { t, hd: p.hd, l1u: p.l1u, l1l: p.l1l, l2u: p.l2u, l2l: p.l2l, a1u: p.a1u, a1l: p.a1l, a2u: p.a2u, a2l: p.a2l }; } catch (e) {} }; }
// (what is DRAWN is the fighter's signature on top of f.pose, and the signature's crouch torso (t 30) would stand him up again: keep the lean)
// (Street Fighter reference, Ryu: guard = both fists up in front of the chest / chin, elbows in, the FACE stays visible above the fists. Owner: no hand across the face in any ground pose; arms only, fix only where it crosses.)
let HF_LOW = { a1: [20, 70], a2: [8, 60] };
const near2 = (J, q) => Math.hypot(q[0] - J.head[0], q[1] - J.head[1]) < SEG.HEAD + HF_FACE_R;
// (legs of the standing guard, from the fighting-stance geometry: feet about 50 px apart, front knee bent 50 deg, back knee bent 15 deg, BOTH feet on the floor: thigh 36 x cos + shin 37 x cos = 64 px on each side, so the hips drop 9 px and neither foot floats)
let HF_SFG_LEG = { l1u: 40, l1l: -12, l2u: -35, l2l: -22 };
let HF_SFG = { a1u: 55, a1l: 150, a2u: 28, a2l: 135 }, HF_SFG_STAND = true, HF_FACE = true, HF_FACE_R = 7;
function hfFaceFix(f, r) { // (a hand or the middle of a forearm inside the head circle -> that arm goes to the guard position, below the chin)
  try { if (!r || f.y > 0 || !SIG_GROUND[f.state]) return r; const mv = f.move; if (f.state === 'attack' && mv && f.mf > (mv.hitFrom ?? mv.startup) && f.mf <= mv.startup + mv.active) return r; // (a live blow keeps its drawn arm: picture = hit box)
    const J = solve(r), R = SEG.HEAD + HF_FACE_R, near = (q) => Math.hypot(q[0] - J.head[0], q[1] - J.head[1]) < R; let o = null;
    const mid = (e, h) => [(e[0] + h[0]) / 2, (e[1] + h[1]) / 2];
    if (near(J.h1) || near(mid(J.e1, J.h1))) o = { ...(o || r), a1u: HF_SFG.a1u, a1l: HF_SFG.a1l, za1: 0 };
    if (near(J.h2) || near(mid(J.e2, J.h2))) o = { ...(o || r), a2u: HF_SFG.a2u, a2l: HF_SFG.a2l, za2: 0 };
    if (o) { const K = solve(o); // (a hunched body keeps its head next to the guard arm: lower that arm step by step, never more than the hang position)
      for (const [k, h, e, lo] of [[1, K.h1, K.e1, HF_LOW.a1], [2, K.h2, K.e2, HF_LOW.a2]]) { if (!(near2(K, h) || near2(K, mid(e, h)))) continue; o = { ...o, ['a' + k + 'u']: lo[0], ['a' + k + 'l']: lo[1] }; } }
    return o || r; } catch (e) { return r; } }
{ const base = sigDisplayPose; sigDisplayPose = function (f) { const r = base.apply(this, arguments); if (f.hfCrouchT != null && r) return { ...r, ...f.hfCrouchT };
    if (HF_SFG_STAND && r && f.y <= 0 && (f.state === 'guard' || f.state === 'blockstun')) return { ...r, ...HF_SFG, ...HF_SFG_LEG };
    return HF_FACE ? hfFaceFix(f, r) : r; }; }
// (owner: 'keep the face looking at the opponent, always, crouching and standing': the head's own direction is torso lean + chest bend + head turn. A hunched torso with a negative head turn (Kappa) or a low crouch with a forward turn looked up or DOWN. The head is kept level, tipped 0-10 deg toward the opponent, in every ground stand / walk / crouch / guard pose.)
let HF_HEAD = true, HF_HEAD_LO = 0, HF_HEAD_HI = 10;
{ const base = sigDisplayPose; sigDisplayPose = function (f) { const r = base.apply(this, arguments); try { if (!HF_HEAD || !r || f.y > 0 || !(f.state === 'stand' || f.state === 'crouch' || f.state === 'guard' || f.state === 'blockstun')) return r; const dir = (r.t || 0) + (r.c || 0) + (r.hd || 0), want = Math.max(HF_HEAD_LO, Math.min(HF_HEAD_HI, dir)); return want === dir ? r : { ...r, hd: (r.hd || 0) + (want - dir) }; } catch (e) { return r; } }; }

/* ===== Mei's power-up lengthens the staff of her staff blows (1.7.16, owner: 'Mei hitbox should be along the stick, and on power-up adjusted as well') =====
   The weapon blows (mv.hfWeapon: their box is staffBoxes along the DRAWN staff) lost the power-up's +50 px: the staff was drawn the same length, so the box was too.
   Now the staff itself is drawn SPEC_POWER.staff.reach longer (mv.staffExt, which drawStaff, staffSeg and hfWeaponPose all read), and the box follows it. */
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.key === 'staff' && f.state === 'attack' ? f.move : null;
  if (m && f.key === 'staff' && m.label === 'Long Low Sweep') { m.meiStaffOnly = true; m.meiReachPlus = 60; } // (1.7.16: the long sweep reaches 60 px further (meiStaffNow aims the drawn staff there); the box follows the drawn stick)
  if (m && MEI_AIR_STAFF_BOX && f.key === 'staff' && /^Air (Tap|Butt Strike|Long Thrust)$/.test(m.label || '')) { m.meiStaffOnly = true; m.meiAirStaff = true; if (!m.staffExt) m.staffExt = 0.001; } // (1.7.16: Mei's air staff normals are boxed along the drawn stick, not a forward rectangle)
  if (m && /^(Sliding Staff Sweep|Cloud Rising Upper|Long Staff Lunge)$/.test(m.label || '')) { m.meiStaffOnly = true; if (!m.staffExt) m.staffExt = 0.001; } // (the staff IS the blow: its box runs along the drawn staff)
  if (m && (m.hfWeapon || m.spinStaff || m.meiStaffOnly) && !m.meiPowExt && typeof meiPowerReach === 'function' && meiPowerReach(f) > 0) { m.meiPowExt = true; m.staffExt = (m.staffExt || 0) + meiPowerReach(f); }
  return r; }; }

/* Mei's K, Windmill Swing (1.7.16, owner: 'K and the effects are wrong'): it was a static horizontal staff with a big orange arc far in front and boxes in a disc round her.
   Now the pole turns round her hand (angle: staffSpinAt), the box runs along it every frame, and the effect is a fading arc along the path of the TIP (drawn below). */
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.key === 'staff' && f.state === 'attack' ? f.move : null;
  if (m && m.label === 'Windmill Swing' && !m.mwDone) { m.mwDone = true; m.trail = null; m.noSmear = true; m.spinStaff = true; }
  return r; }; }
{ const base = drawFighter; drawFighter = function (f) { const r = base.apply(this, arguments);
  const mv = f && f.key === 'staff' && f.state === 'attack' && f.move;
  if (!mv || mv.label !== 'Windmill Swing' || f.hidden || f.mf <= mv.startup - 2 || f.mf > mv.startup + mv.active + 4) return r;
  try { const s = f.ch.scale, d = f.facing, hu = f.hipUp || 0, J = solve(f.pose), ext = staffExtAt(f, mv) || 0, R = 92 + ext, hx = f.x + (f.animDX || 0) + d * s * J.h1[0], hy = f.y + s * (J.h1[1] + hu);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (const end of [1, -1]) for (let k = 0; k < 6; k++) { const k0 = f.mf - mv.startup - k, a0 = 3.0 - 0.32 * k0, a1 = a0 - 0.32; // (the tip's last six steps, fading)
      const p = a => [hx + d * s * Math.cos(a) * R * end, GROUND - (hy + s * Math.sin(a) * R * end)];
      const [x0, y0] = p(a0), [x1, y1] = p(a1); ctx.strokeStyle = `rgba(255,215,120,${0.5 * (1 - k / 6) * (end > 0 ? 1 : 0.6)})`; ctx.lineWidth = (end > 0 ? 7 : 5) * (1 - k / 8); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    ctx.restore(); } catch (e) {}
  return r; }; }

const MEI_AIR_STAFF_BOX = true;
// (1.7.16, owner 'hit box = drawing'): two blows drawn at body height were tabled as head blows, so their (now honest) boxes hit a crouching target: tabled as 上段（胴）
if (typeof HEIGHTS !== 'undefined') { if (HEIGHTS.kagu) HEIGHTS.kagu['Fifth Form: Fire Pillar'] = 'mid'; if (HEIGHTS.tamer) HEIGHTS.tamer['Don: Tusk Uppercut'] = 'mid'; if (HEIGHTS.tamer && UR_TALON_BODY) HEIGHTS.tamer['Sora: Sky Talon'] = 'high'; }
// (1.7.16, owner 'hit box = drawing, every fighter'): Miles's kicks (normals, string steps, air normals) are boxed along the drawn leg like Kuro's / Tetsu's,
// not by the page's rectangles (Rising Heel's box sat above his head while the heel stayed at his knee); his dash techniques keep their body boxes.
const ML_LIMB_BOX = true;
if (ML_LIMB_BOX && typeof LB_HIT !== 'undefined' && typeof lbHitEligible === 'function') { LB_HIT.add('miles');
  const base = lbHitEligible; lbHitEligible = function (a, mv) { if (a && a.key === 'miles' && mv && !(mv.normal || mv.inString || (mv.air && !mv.kAirTech && !mv.super))) return false; return base.apply(this, arguments); }; }
// Hit boxes on the drawn limb / blade (1.7.16, owner: 'fix the rest'): Kuro's Rabbit Moon Leap box hugs the kicking foot (it ran 55 px ahead of it,
// into empty air); Aldric's Crusader Leap hits with the sword in front of him and the impact at his feet, not with a box over his whole body and behind him.
const HB_TIGHT = true;
if (HB_TIGHT) { const base = startMove; startMove = function (f) { const r = base.apply(this, arguments); const m = f && f.move;
  if (m && f.key === 'ninja' && m.label === 'Rabbit Moon Leap' && m.limbJoint) { m.limbReach = 18; m.limbBack = 18; m.limbUp = 18; m.limbDown = 18; }
  if (m && f.key === 'paladin' && m.label === 'Crusader Leap') { const B = [10, 165, 0, 110]; if (m.kHits) m.kHits.forEach(h => { if (h.a) h.a = B.slice(); }); if (m.hitbox) m.hitbox = B.slice(); }
  return r; }; }

/* ===== Kappa: short, bent legs and eyes forward (1.7.16, owner: 'keep Kappa's hurt box, make him look forward or give him smaller legs; he does not have to crouch, he avoids 上段（頭） by himself') =====
   Look only: the drawn stance bends his knees deeply (the legs look short, the drawFighter wrapper in js/char-signature.js puts the feet back on the floor) and keeps his
   head level toward the opponent, in stand / walk / guard / blockstun. f.pose, and so his hurt box and parts, are unchanged. Head blows miss him: KP_DUCK (top of this file, js/hits.js). */
let KP_LOOK = false /* (1.8.4: no short bent legs any more) */, KP_LEGS = { l1u: 72, l1l: -82, l2u: 40, l2l: -98 }, KP_T = 30, KP_HEAD = 8;
{ const base = sigDisplayPose; sigDisplayPose = function (f) { const r = base.apply(this, arguments);
    try { if (!KP_LOOK || !r || f.key !== 'kappa' || f.y > 0 || !(f.state === 'stand' || f.state === 'guard' || f.state === 'blockstun') || f.hfCrouchT != null || f.crouchHeld || (f.state === 'blockstun' && f.cguard)) return r;
      const q = { ...r, ...KP_LEGS, t: Math.min(r.t || 0, KP_T) }; q.hd = KP_HEAD - (q.t || 0) - (q.c || 0);
      const w = f.kpDuckW || 0; if (w > 0.01) { for (const k in KP_DUCK_POSE) q[k] = (q[k] || 0) + (KP_DUCK_POSE[k] - (q[k] || 0)) * w; } return q; } catch (e) { return r; } }; }
// (a head blow or a head-height shot about to reach him: he ducks his head down to the shell, picture only; eased in over 3F, out over 6F, f.kpDuckW 0..1)
let KP_DUCK_POSE = { t: 50, c: 16, hd: -6, a1u: 35, a1l: 100, a2u: 20, a2l: 90, l1u: 92, l1l: -118, l2u: 55, l2l: -122 };
function kpThreat(f) { const o = hfOpp(f); if (!o) return false;
  if (o.state === 'attack' && o.move && !o.move.proj && Math.abs(o.x - f.x) < 340) { const m = o.move, c = m.hfClass || heightOfLabel(o.key, m.label); if (c === 'high' && o.mf >= (m.startup || 0) - 6 && o.mf <= (m.startup || 0) + (m.active || 1) + 2) return true; }
  for (const p of projs) if (p.owner !== f && !p.dead && Math.abs(p.x - f.x) < 170 && (!p.vx || Math.sign(f.x - p.x) === Math.sign(p.vx) || Math.abs(p.x - f.x) < 50) && kpPass(p, f)) return true; return false; }
{ const base = update; update = function (f) { const r = base.apply(this, arguments); try { if (KP_LOOK && f && f.key === 'kappa') { const on = KP_DUCK && f.y <= 0 && kpThreat(f); f.kpDuckW = Math.max(0, Math.min(1, (f.kpDuckW || 0) + (on ? 0.34 : -0.17))); } } catch (e) {} return r; }; }
