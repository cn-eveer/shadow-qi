'use strict';
/* ================= Hohen's golem falls apart when a shot or a spell hits it (1.8.4, owner: 'the golem can be negated when attacked by projectiles, Lyra and Jesse can use their normals, with its original animation') =================
   One hit, whatever the golem is doing (guard, Walk, Tackle, Counter, a follow-up, the Collapse, also while it holds someone: they drop free). Counts: every projectile of every fighter, bullets and
   all of Lyra's spells included. The shot stops there (a super's goes on). Fists, feet and blades still do nothing to it, but a parry of its blow breaks it too (js/parry-all.js).
   Hohen is not hurt or stunned; his stones lie on the floor until the animation is over (GC_T frames), so he is bare-handed and cannot call the next golem before that. No cooldown after it.
   The animation, 'the seal goes out' (drawing only, nothing of it hits or blocks):
     0-9   struck: the golem freezes, trembles, white cracks run from the place that was hit; the seal on its chest flares
     9-17  the seal goes out; the twelve stones let go of each other, light in the gaps
     17-36 it comes down from the feet up, each stone falls, bounces once and turns to grey chalk
     36-46 the heap becomes sand; a thread of gold dust runs along the floor back to Hohen, where the ring lights up again
   GC_ON = false: a golem nothing can break. */
let GC_ON = true;
const GC_T = 46, GC_CRACK = 9, GC_FALL = 17, GC_SAND = 36;
// the golem that is out right now: where it stands
function gcNow(f) {
  if (!GC_ON || !f || f.key !== 'alchemist' || !f.golem || !f.ch || f.ch.fused) return null;
  const w = f.gw; if (w) return w.ph === 'out' || w.ph === 'dust' || w.gone || w.t < 6 ? null : { x: w.x, y: w.y || 0, d: w.d };
  if (f.hgW) return f.hgW.age < 6 ? null : { x: f.x + f.hgW.d * HG_AHEAD, y: 0, d: f.hgW.d };
  const a = f.golem.act; if (!a || (a.kind !== 'collapse' && a.kind !== 'tackle')) return null;
  const S = mtState(f, f.golem); return S && S.m > 0.6 ? { x: S.x, y: S.y || 0, d: f.golem.facing } : null; }
const gcAt = f => { const g = gcNow(f); return g ? g.x : null; };
const gcDust = f => !!(f && f.gw && f.gw.ph === 'dust');
function gcBreak(f, hx, hy) {
  const g = gcNow(f), o = other(f); if (!g) return false; const w = f.gw;
  if (w && (w.ph === 'grab' || w.ph === 'throw') && o && !o.ko) { if (o.y > 0) { setState(o, 'jump'); o.airAttacked = true; o.juggle = false; o.vx = o.vy = 0; } else setState(o, 'stand'); } // (whoever it held)
  f.hgW = null; f.hwBuf = null; f.hwWin = 0; f.golem.queue = null; f.golem.act = null; f.golem.hold = null;
  f.gw = { kind: 'walk', d: g.d, x: clamp(g.x, WALL_L, WALL_R), from: f.x, t: 30, hp: 0, ph: 'dust', pt: 0, seen: {}, done: true, mv: null, y: 0, y0: g.y, n: 9, gone: true, hx: clamp((hx - g.x) || 0, -30, 30), hy: clamp((hy || 90) - g.y, 20, 125), seed: ++serial };
  sfx('break'); game.freeze = Math.max(game.freeze || 0, 6); game.shake = Math.max(game.shake || 0, 4); sparks(clamp(hx, g.x - 34, g.x + 34), GROUND - (hy || 90), 'heavy');
  return true; }
// Lyra's spells are not projectiles: the drawn circles are what touches it
function gcSpell(o, f) {
  const m = o.key === 'psychic' && o.state === 'attack' && !(o.pre > 0) && o.move; if (!m || !(m.psyFist || m.giantFist || m.floorGlyph || m.groundBurst) || o.mf <= m.startup || o.mf > m.startup + (m.active || 1)) return null;
  return lyraParts(o, m, f); }
{ const base = update; update = function (f, o) {
  const g = game.phase === 'fight' && o ? gcNow(f) : null;
  if (g) { const box = { x0: g.x - 40, x1: g.x + 40, y0: g.y, y1: g.y + 165 }; let done = false;
    for (const p of projs) { if (p.owner !== o || p.dead || !(p.h || p.dmg) || p.type === 'trap' || p.delay > 0) continue; const b = projBox(p); if (!b || !overlap(b, box)) continue;
      const sup = p.superHit || (p.h && p.h.superHit); gcBreak(f, p.x, p.y || 90); if (!sup) { if (p.explode) pjExplode(p); p.dead = true; if (p.boomerang) o.plateOut = false; } done = true; break; }
    if (!done) for (const b of gcSpell(o, f) || []) if (overlap(b, box)) { gcBreak(f, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2); if (!o.move.super) o.hitCount = o.move.multi || 1; break; } }
  else if (gcDust(f) && o && f.gw.pt <= GC_CRACK) { const w = f.gw, box = { x0: w.x - 40, x1: w.x + 40, y0: 0, y1: w.y0 + 165 }; // (the rest of the same volley ends in it as well)
    for (const p of projs) if (p.owner === o && !p.dead && (p.h || p.dmg) && p.type !== 'trap' && !(p.superHit || (p.h && p.h.superHit)) && overlap(projBox(p), box)) { p.dead = true; if (p.boomerang) o.plateOut = false; sparks(p.x, GROUND - (p.y || 90), 'block'); } }
  return base.apply(this, arguments); }; }
{ const base = applyHit; applyHit = function (a, d, h) { // (a spell or shot that reached the guard's side of him)
  const w = GC_ON && d && d.hgW, r = base.apply(this, arguments);
  if (w && r === 'block' && d.hgW && h && (h.proj || (a.key === 'psychic' && gcSpell(a, d)))) gcBreak(d, a.x, 90);
  return r; }; }
{ const base = checkHits; checkHits = function (a, d) { // (her spell opens on the golem: it ends there and does not reach him behind it as well)
  const g = gcNow(d), B = g && gcSpell(a, d);
  if (B && (a.hitCount || 0) < (a.move.multi || 1)) for (const b of B) if (overlap(b, { x0: g.x - 40, x1: g.x + 40, y0: g.y, y1: g.y + 165 })) { gcBreak(d, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2); if (!a.move.super) { a.hitCount = a.move.multi || 1; return null; } break; }
  return base.apply(this, arguments); }; }
{ const base = gwTick; gwTick = function (f, o) { const w = f.gw; if (w.ph !== 'dust') return base.apply(this, arguments);
  w.t++; if (++w.pt >= GC_T || f.ch.fused) f.gw = null; }; }
{ const base = resolveSpecial; resolveSpecial = function (f) { const id = base.apply(this, arguments); return id && gcDust(f) && HW_ORDERS.has(id) ? null : id; }; } // (the stones are still on the floor)

/* ---- drawing ---- */
const gcMix = (k, a, b) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`;
function gcSeal(x, y, r, k, col) { // the seal on its chest: a ring, a triangle, a bar
  if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = `rgba(${col},1)`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 3; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.moveTo(x - r * 0.5, y + r * 0.1); ctx.lineTo(x + r * 0.5, y + r * 0.1); ctx.stroke(); ctx.restore(); }
function gcStone(x, y, r, rot, k, pal, i) { // one of the twelve, from its own colour to chalk
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); for (let j = 0; j < 6; j++) { const a = j * Math.PI / 3 + (i * 7 % 5) * 0.09, q = r * (0.86 + ((i * 3 + j * 5) % 4) * 0.07); ctx[j ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath();
  ctx.fillStyle = gcMix(k, [138, 104, 72], [172, 168, 160]); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = gcMix(k, [64, 44, 30], [108, 104, 100]); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.3); ctx.lineTo(r * 0.05, r * 0.05); ctx.lineTo(r * 0.45, -r * 0.35); ctx.lineWidth = 1.5; ctx.strokeStyle = k < 0.5 ? `rgba(${pal.glow},${1 - 2 * k})` : 'rgba(90,86,82,.7)'; ctx.stroke(); ctx.restore(); }
function gcDraw(f) {
  const w = f.gw, t = w.pt, pal = golemPal(f), S = HW_SIZE, bx = w.x, by = w.y0 || 0, chest = [bx, GROUND - by - 88 * S];
  if (t < GC_FALL) { // struck, cracked; then the parts let go
    const q = clamp((t - GC_CRACK) / (GC_FALL - GC_CRACK), 0, 1), sh = t < GC_CRACK ? Math.sin(t * 2.6) * 2.5 : 0;
    if (q < 1) mtBody(f, { facing: w.d, vy: 0 }, 'shield', 14, bx + sh, by, S, 1 - q * q, 0);
    const n = clamp((t + 1) / GC_CRACK, 0, 1); ctx.save(); ctx.globalAlpha *= 1 - q; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [lw, col] of [[5, `rgba(${pal.glow},.55)`], [2, '#fff']]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); // the cracks: from the place that was hit out to the rim of the body
      for (let i = 0; i < 6; i++) { const ends = [[-20, 10], [20, 12], [-34, 62], [34, 66], [-8, 122], [14, 118]][i], x0 = bx + sh + w.hx, y0 = GROUND - by - w.hy, x1 = bx + sh + ends[0] * S, y1 = GROUND - by - ends[1] * S; ctx.moveTo(x0, y0);
        for (let j = 1; j <= 4; j++) { const u = Math.min(j / 4, n); ctx.lineTo(lerp(x0, x1, u) + (j < 4 ? ((i * 5 + j * 7) % 5 - 2) * 3.2 : 0), lerp(y0, y1, u) + (j < 4 ? ((i * 3 + j * 5) % 5 - 2) * 2.4 : 0)); if (u >= n) break; } }
      ctx.stroke(); }
    ctx.restore();
    if (q > 0) { ctx.save(); ctx.globalAlpha *= q; const gl = ctx.createRadialGradient(chest[0], chest[1], 4, chest[0], chest[1], 62); gl.addColorStop(0, `rgba(${pal.glow},${0.75 * (1 - q)})`); gl.addColorStop(1, `rgba(${pal.glow},0)`); ctx.fillStyle = gl; ctx.fillRect(chest[0] - 62, chest[1] - 62, 124, 124);
      MT_PTS.forEach(([px, py], i) => gcStone(bx + px * S * (1 + 0.28 * q), GROUND - by - py * S * (1 + 0.1 * q), 19 * S, i * 0.4, 0, pal, i)); ctx.restore(); }
    gcSeal(chest[0] + sh, chest[1], 15 + 5 * n, t < GC_CRACK ? 0.5 + 0.5 * n : (1 - q) * (t % 2 ? 1 : 0.35), pal.hot); return; }
  const sand = clamp((t - GC_SAND) / (GC_T - GC_SAND), 0, 1), chalk = clamp((t - GC_FALL) / 14, 0, 1);
  ctx.save(); ctx.globalAlpha *= Math.min(1, chalk * 1.4) * (1 - sand * sand); ctx.fillStyle = '#bdb7aa'; ctx.beginPath(); ctx.ellipse(bx, GROUND - 2, 34 + 30 * chalk + 22 * sand, 4 + 7 * chalk * (1 - 0.7 * sand), 0, 0, 7); ctx.fill(); ctx.restore(); // the heap of sand
  if (sand < 1) MT_PTS.forEach(([px, py], i) => { // the lowest let go first, one bounce
    const r = 19 * S, x0 = bx + px * S * 1.28, h0 = Math.max(0, by + py * S * 1.1 - r), v = Math.max(0, t - GC_FALL - py * 0.05), T = Math.sqrt(h0 / 0.75); let h, k = 0;
    if (v < T) h = h0 - 0.75 * v * v; else { k = v - T; const vb = Math.min(4.2, 0.6 + T * 0.35); h = Math.max(0, vb * k - 0.75 * k * k); }
    const out = Math.sign(px || (i % 2 ? 1 : -1)) * Math.min(18, k * 2.2), sz = r * (1 - sand * 0.75); ctx.save(); ctx.globalAlpha *= 1 - sand; gcStone(x0 + out, GROUND - h - sz + sand * 6, sz, i * 0.4 + out * 0.09, chalk, pal, i); ctx.restore(); });
  if (t > GC_FALL + 5) { ctx.save(); ctx.globalAlpha *= 0.4 * (1 - sand); ctx.fillStyle = '#cfc8ba'; for (let i = 0; i < 7; i++) { const u = clamp((t - GC_FALL - 5) / 18, 0, 1); ctx.beginPath(); ctx.arc(bx + (i - 3) * (14 + 13 * u), GROUND - 8 - ((i * 5) % 4) * 5 * u, 7 + 8 * u, 0, 7); ctx.fill(); } ctx.restore(); } // dust
  if (sand > 0) { ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const u = clamp(sand * 1.5 - i * 0.02, 0, 1); if (u <= 0) continue; const x = lerp(bx, f.x, u), y = GROUND - 5 - Math.sin(u * 7 + i) * 4 - (u > 0.85 ? (u - 0.85) * 6 * 70 : 0); ctx.globalAlpha = 0.9 * (1 - i / 34); ctx.fillStyle = i % 3 ? '#ffd76a' : '#fff3c4'; ctx.beginPath(); ctx.arc(x, y, 3.4 - i * 0.07, 0, 7); ctx.fill(); } ctx.restore(); } } // the gold runs home
{ const base = gwDraw; gwDraw = function (f) { return gcDust(f) ? gcDraw(f) : base.apply(this, arguments); }; }
