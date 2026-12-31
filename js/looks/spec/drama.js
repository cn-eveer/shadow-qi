'use strict';
/* LV3 AS THE GREAT MOMENT OF THE FIGHT (1.8.8, owner: 'make lvl 3 more dramatic for all characters'; council: contrast, not more light).
   Drawing only, except one thing: the last blow of a Lv3 that hits stops time for DR_STOP frames (guarded DR_STOPG), counted in the step, the same on both sides of an online match.
     the banner      the stage goes dark and gives way to the fighter's own WORLD, the camera goes close to them (their ritual, js/looks/show/<key>.js `open`), then back to both
     the blows       the world stays, dimmer
     the held breath the last DR_BREATH frames before the finisher: darker, the camera creeps in, the music falls silent
     the last blow   (only when it HITS) the world lights up behind the bodies, hard rays from the point of contact, a low boom, the camera is right there; time stands still
     after it        everything fades back to the stage while they fall
   Guarded or missed: the world is there, but it never lights up.
   DRAMA.add(key, { moveId: {
       paint(g)    the world, painted ONCE into a picture. Coordinates: x 0..960 = the stage (paint from -120 to 1080), y UP, 0 = the floor (paint from -80 to 600). Paint everything incl. the floor
       live(q)     what moves in it, every picture, same coordinates, on ctx, behind both bodies. A few flat shapes, no blur, no gradients per picture
       burst(q)    instead of the plain rays at the last blow (q.a = 0..: pictures since it landed; q.x, q.y = point of contact)
       col, last   'r,g,b' of the rays (else his aura); the frame of the last blow if the move has no kHits } })
   q = { f, o, d (facing), fx, fy, ox, oy (both in world coordinates, y up), t (move clock), T (last blow), u 0..1 (progress of the blows), k (how much of the world is there 0..1), b (held breath 0..1), a (pictures since the last blow HIT, else -1), hit, flash 0..1 (progress of the banner, else -1), n = picture counter } */
const DRAMA = (() => { const W0 = -120, W1 = 1080, Y0 = -80, Y1 = 600, RES = 0.8, T = {}, PIC = {}; let ON = true;
const DR_BREATH = 22, DR_STOP = 14, DR_STOPG = 6, clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v, ss = u => { u = clamp01(u); return u * u * (3 - 2 * u); }, mix = (a, b, k) => a + (b - a) * k;
const LV3 = m => m && m.super && !m.lv1 && (/Lv3(Air)?$/.test(m.id) || ['thousandFists', 'alSanctuary', 'kpGreatFlood', 'jeNoon', 'taExpress', 'alOpusMax', 'jeBarrage'].includes(m.id)); /* (jeBarrage: Jesse's Lv2, asked for by the owner: the dark, the rays and a shorter stop, no world) */
const LASTF = { thousandFists: 97, alOpusMax: 124 };
const idOf = m => (m.taForm && T[m.id + '_' + m.taForm] ? m.id + '_' + m.taForm : m.id), lastOf = m => (T[idOf(m)] || {}).last || LASTF[m.id] || (m.kHits && m.kHits.length ? m.kHits[m.kHits.length - 1].su - 1 : m.startup + m.active);
const firstOf = m => m.kHits && m.kHits.length ? m.kHits[0].su - 1 : m.startup;
/* the finisher stops time (in the step) */
{ const base = applyHit; applyHit = function (a, d) { const m = a && a.state === 'attack' && a.move, L = ON && LV3(m), r = base.apply(this, arguments);
  if (L && a.mf >= lastOf(m) - 1 && (r === 'hit' || r === 'block')) { game.freeze = Math.max(game.freeze, r === 'hit' ? (m.id === 'jeBarrage' ? 9 : DR_STOP) : DR_STOPG); if (r === 'hit' && m.drA == null) { m.drA = globalT; m.drX = Math.abs(d.x - a.x) < 70 ? d.x : d.x - a.facing * 14; m.drY = Math.min(260, d.y + 88); } } return r; }; }
/* the picture's own clock: how much of the world is there. It lives on for a moment after the move (V.end) */
const V = new WeakMap(); let cam = null;
const state = f => { const m = f.state === 'attack' && f.move, live = LV3(m); let v = V.get(f); if (live && (!v || v.m !== m)) V.set(f, v = { m, k: 0, n: 0, g: game.frame, c: -1 }); if (!v) return null;
  const c = globalT; if (v.c !== c) { const step = v.c < 0 ? 1 : Math.min(4, Math.max(1, c - v.c)); v.c = c; v.n += step; const sf = game.superFlash && game.superFlash.f === f, m2 = v.m, a = m2.drA == null ? -1 : c - m2.drA, past = (!live && a < 0) || (a > DR_STOP + 16) || (m2.drA == null && f.mf > lastOf(m2) + 8);
    const want = past ? 0 : 1; v.k += (want > v.k ? 1 / 12 : -1 / 26) * step; v.k = clamp01(v.k); if (!live && v.k <= 0) { V.delete(f); return null; } v.live = live; v.flash = sf ? clamp01(1 - (game.superFlash.t - 1) / Math.max(1, (game.superFlash.max || 45) - 1)) : -1; v.a = a; }
  return v; };
const env = (f, v) => { const m = v.m, o = other(f), L = lastOf(m), F0 = firstOf(m), t = v.live ? f.mf : L + 40; return { f, o, d: f.facing, fx: f.x, fy: f.y, ox: o.x, oy: o.y, t, T: L, u: v.flash >= 0 ? 0 : clamp01((t - F0) / Math.max(1, L - F0)), k: ss(v.k), b: v.live && v.a < 0 && v.flash < 0 ? ss((t - (L - DR_BREATH)) / (DR_BREATH - 3)) * (t <= L + 2 ? 1 : 0) : 0, a: v.a, hit: v.a >= 0, flash: v.flash, n: v.n, x: m.drX, y: m.drY }; };
const pic = id => { if (PIC[id]) return PIC[id]; const D = T[id]; if (!D || !D.paint) return null; const c = document.createElement('canvas'); c.width = Math.round((W1 - W0) * RES); c.height = Math.round((Y1 - Y0) * RES); const g = c.getContext('2d'), q = ctx; g.setTransform(RES, 0, 0, -RES, -W0 * RES, Y1 * RES); g.lineCap = g.lineJoin = 'round'; ctx = g; try { D.paint(g); } finally { ctx = q; } return PIC[id] = c; };
/* hard rays from the point of contact: one path, two tones */
const rays = (x, y, a, col, seed = 3) => { const n = 18, w = clamp01(1 - a / 16); if (w <= 0) return; for (let j = 0; j < 2; j++) { ctx.fillStyle = j ? `rgba(255,255,255,${(0.75 * w).toFixed(3)})` : `rgba(${col},${(0.9 * w).toFixed(3)})`; ctx.beginPath(); for (let i = 0; i < n; i++) { const r = LK.rnd(seed * 31 + i * 7 + j * 101), an = (i + r * 0.8) / n * 6.2832, wd = (j ? 0.012 : 0.034) * (0.5 + r) * (0.5 + w), r0 = 74 + a * 9 + 50 * LK.rnd(seed + i * 13 + j * 57), r1 = 620; ctx.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); ctx.lineTo(x + Math.cos(an - wd) * r1, y + Math.sin(an - wd) * r1); ctx.lineTo(x + Math.cos(an + wd) * r1, y + Math.sin(an + wd) * r1); ctx.closePath(); } ctx.fill(); } };
function back() { if (!ON || MENU_MODE()) return; if (game.phase === 'intro') for (const id in T) if (!PIC[id] && T[id].paint && fighters.some(f => f.key === T[id].key)) { pic(id); break; } /* (painted before the round, one per picture) */ for (const f of fighters) { const v = state(f); if (!v || v.k <= 0) continue; const q = env(f, v), id = idOf(v.m), D = T[id] || {}, col = D.col || f.ch.auraCol, P = pic(id), lit = q.hit && q.a < 40 ? 1 - ss((q.a - DR_STOP) / 26) : 0;
    ctx.save(); ctx.beginPath(); ctx.rect(WALL_L - WALL_EDGE, -400, WALL_R - WALL_L + 2 * WALL_EDGE, 1400); ctx.clip();
    if (P) { ctx.globalAlpha = q.k; ctx.imageSmoothingQuality = 'low'; ctx.drawImage(P, W0, GROUND - Y1, W1 - W0, Y1 - Y0); ctx.imageSmoothingQuality = 'high'; } ctx.globalAlpha = 1;
    const dark = P ? clamp01(0.3 + 0.38 * q.b - 0.3 * lit) : clamp01(0.66 + 0.2 * q.b - 0.42 * lit); if (dark > 0.01) { ctx.fillStyle = `rgba(5,3,12,${(dark * q.k).toFixed(3)})`; ctx.fillRect(W0, -400, W1 - W0, 1400); }
    ctx.translate(0, GROUND); ctx.scale(1, -1); ctx.lineCap = ctx.lineJoin = 'round'; ctx.globalAlpha = q.k; if (D.live) { ctx.save(); try { D.live(q); } finally { ctx.restore(); } }
    if (q.hit && q.a < 60) { ctx.save(); ctx.globalAlpha = 1; try { if (D.burst) D.burst(q); else rays(q.x, q.y, q.a, col); } finally { ctx.restore(); } } ctx.restore(); sound(v, q); } }
/* the camera: C = what the battle camera wants (js/opening.js battleCam) */
function camera(C) { let g = null; if (ON && !MENU_MODE()) for (const f of fighters) { const v = state(f); if (v && v.k > 0) { g = [f, v]; break; } } if (!g) { cam = null; return C; }
  const [f, v] = g, q = env(f, v), o = q.o, r = { z: C.z, mx: C.mx, my: C.my }, to = (z, mx, my, w) => { r.z = mix(r.z, z, w); r.mx = mix(r.mx, mx, w); r.my = mix(r.my, my, w); }, fit = Math.min(2.1, W / (Math.abs(f.x - o.x) + 250));
  if (q.flash >= 0) { const t = q.flash * 45, w = ss(t / 11) * (1 - ss((t - 33) / 12)), z = 1.95 + 0.012 * t; to(z, f.x + f.facing * 34, GROUND - f.y - 158 * (f.ch.scale || 1) + 14 / z, w); }
  else { if (q.b > 0) to(Math.max(C.z, Math.min(fit, C.z * 1.16)), (f.x + o.x) / 2, C.my, q.b); if (q.hit) { const w = q.a < DR_STOP + 4 ? 1 : 1 - ss((q.a - DR_STOP - 4) / 26); to(Math.max(C.z, Math.min(fit, C.z * 1.26)), mix((f.x + o.x) / 2, q.x, 0.35), GROUND - Math.max(95, q.y * 0.8, f.y + 172 - H / 2 / Math.max(C.z, Math.min(fit, C.z * 1.26))), w); } }
  const z = r.z, PAD = 85; r.mx = clamp(r.mx, W / 2 / z - PAD, W - W / 2 / z + PAD); r.my = clamp(r.my, H / 2 / z, H - H / 2 / z); return cam = r; }
/* silence before the last blow, and one low boom under it. Sound only */
function sound(v, q) { if (!AC || !MUS) return; const own = fighters.some(f => f.key === 'kanade'); const duck = !own && (q.b > 0.05 || (q.hit && q.a < DR_STOP)); try { if (duck !== !!v.duck) { v.duck = duck; const t = AC.currentTime; for (const [n, lv] of [[MUS, 0.42], [MUSB, 1], [MUSR, 1]]) { n.gain.cancelScheduledValues(t); n.gain.setTargetAtTime(duck ? lv * 0.06 : lv, t, duck ? 0.06 : 0.35); } }
    if (q.hit && !v.boom) { v.boom = 1; const t = AC.currentTime, s = AC.createOscillator(), g = AC.createGain(); s.type = 'sine'; s.frequency.setValueAtTime(92, t); s.frequency.exponentialRampToValueAtTime(30, t + 0.5); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.7, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); s.connect(g); g.connect(BUS); s.start(t); s.stop(t + 0.95); } } catch (e) { /* (sound never stops the game) */ } }
/* the older darkening and turning rays behind a super give way to the world */
{ const b = drawSpecSuperBG; drawSpecSuperBG = function () { const L = ON ? fighters.filter(f => f.kSupT > 0 && V.has(f)) : [], K = L.map(f => f.kSupT); for (const f of L) f.kSupT = 0; try { return b.apply(this, arguments); } finally { L.forEach((f, i) => { f.kSupT = K[i]; }); } }; }
/* full-screen fills of the older looks (their own darkening) would lie over the world like grey glass: skipped while a world is there */
const clear = fn => function (f) { const v = ON && f && V.get(f), D = v && v.k > 0.05 && T[idOf(v.m)]; if (!D || !D.paint) return fn.apply(this, arguments); const g = ctx, F = g.fillRect; g.fillRect = function (x, y, w, h) { const m = g.getTransform(), s = Math.abs(m.a) || Math.abs(m.b) || 1; if (Math.abs(w) * s >= g.canvas.width * 0.9 && Math.abs(h) * s >= g.canvas.height * 0.6) return; return F.call(g, x, y, w, h); }; try { return fn.apply(this, arguments); } finally { delete g.fillRect; } };
{ const L0 = LOOK; for (const k in L0) if (L0[k].bg) { const b = L0[k].bg; L0[k].bg = function (e) { return clear(() => b.apply(this, arguments))(e && e.f); }; } } knBack = clear(knBack);
/* one flash is enough: the older full-screen card of a last blow is left out where the world itself lights up */
if (typeof LT !== 'undefined' && LT.card) { const b = LT.card; LT.card = function (e) { const v = ON && e && e.f && V.get(e.f), D = v && v.k > 0.05 && T[idOf(v.m)]; if (D && D.paint) return; return b.apply(this, arguments); }; }
return { add(key, M) { for (const id in M) { T[id] = M[id]; T[id].key = key; } }, back, camera, rays, is: LV3, T, warm: () => { for (const id in T) if (!PIC[id]) { pic(id); return true; } return false; }, set on(v) { ON = v; }, get on() { return ON; } }; })();
