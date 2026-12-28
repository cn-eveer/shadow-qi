'use strict';
/* ===== Mirai's Lv3 supers: carry + gate (1.7.16, owner: "update mirai animation and super") =====
   Ground Lv3 (→ → + P + K): Catch Rush grabs them, four Jet Climbs lift BOTH up on the pack (the opponent is carried: in front of her, 30 px lower),
   Sky Spin at the top, then Dive Kick / Full Dive bring them down together (she lands exactly on the Impact hit), two Boost Stomps and the Grand Cyclone on the floor.
   Air Lv3: the Gate Pass flies into a ring in front of her and comes out of a second ring high above them (100 px behind them), a supersonic dive down onto the floor,
   then dive rushes on the ground. The hit boxes and damage are the rows in new-fighters.js; this file only moves the bodies and draws the two rings.
   MRS_ON = false to switch off. */
let MRS_ON = true;
const MRS_IDS = ['mrLv2', 'mrLv2Air', 'mrLv3', 'mrLv3Air'];
const MRS_DX = 96, MRS_DY = 30, MRS_GATE_FWD = 95, MRS_GATE_LOW = 70, MRS_GATE_TOP = 130, MRS_GATE_BACK = 100, MRS_DIVE_F = 6, MRS_HOVER = 46, MRS_TOP2 = 130;
function mrsLv3(f, o) { const mv = f.move, H = mv.kHits; if (!H || H.length < 9 || !f.hitConnected || f.lastResult !== 'hit') return;
  const k = f.hitCount, dir = f.kDir || f.facing; if (k < 1 || k > 8) return;
  if (k >= 6 && f.y > 0) { const left = Math.max(1, H[8].su - 1 - f.mf); f.y = Math.max(0, f.y - Math.max(0, f.y / left - 8)); } // (the dive lands on the Impact hit)
  o.x = clamp(f.x + dir * MRS_DX, WALL_L, WALL_R); o.y = Math.max(0, f.y - MRS_DY); o.vx = 0; o.vy = 0; if (o.state === 'hitstun') o.stun = Math.max(o.stun, o.st + 8); } // (the carried opponent)
const MRS_REACH = 340, mrsCap = (G, x) => clamp(x, G.x0 - MRS_REACH, G.x0 + MRS_REACH); // (1.8.4: a fixed flight; it followed them across the whole stage)
function mrsLunge(f, o, G, dir, mf, tEx) { const q = Math.min(1, mf / tEx), tx = clamp(mrsCap(G, o.x - dir * MRS_GATE_FWD), WALL_L, WALL_R); f.x = D1_ON ? G.x0 + Math.sign(tx - G.x0) * Math.min(Math.abs(tx - G.x0), 14 * mf) : G.x0 + (tx - G.x0) * q; f.y = G.y0 + (MRS_GATE_LOW - G.y0) * q; G.ax = f.x; G.ay = f.y; }
// air Lv2 (1.7.16): Sky Catch lunge -> Jet Lift x3 (both rise on the pack) -> Drone Strike x3 (drones circle the held opponent) -> Meteor Dive x2 (down together) -> Floor Impact -> Landing Beam
function mrsLv2Air(f, o) { const mv = f.move, H = mv.kHits; if (!H || H.length < 11) return; const dir = f.kDir || f.facing, mf = f.mf, k = f.hitCount, tEx = H[0].su - 1;
  if (!mv.mrsG) mv.mrsG = { x0: f.x, y0: f.y, ax: null, ay: 0 }; const G = mv.mrsG; f.vx = 0; f.vy = 0;
  if (mf <= tEx) { mrsLunge(f, o, G, dir, mf, tEx); return; }
  f.x = G.ax;
  if (k <= 3) f.y = Math.min(MRS_TOP2, Math.max(f.y, G.ay) + 3);
  else if (k <= 6) f.y = MRS_TOP2 + Math.sin(mf * 0.3) * 3;
  else if (k <= 8 && f.y > 0) { const left = Math.max(1, H[9].su - 1 - mf); f.y = Math.max(0, f.y - f.y / left); }
  else if (k >= 9) f.y = 0;
  if (k >= 1 && k <= 8 && f.hitConnected && f.lastResult === 'hit') { o.x = clamp(f.x + dir * MRS_DX, WALL_L, WALL_R); o.y = Math.max(0, f.y - MRS_DY); o.vx = 0; o.vy = 0; } }
function mrsLv3Air(f, o) { const mv = f.move, H = mv.kHits; if (!H || H.length < 4) return; const dir = f.kDir || f.facing, mf = f.mf, k = f.hitCount, tEx = H[0].su - 1, tp = tEx + 2;
  if (!mv.mrsG) mv.mrsG = { x0: f.x, y0: f.y, ax: null, ex: null, top: 0 }; const G = mv.mrsG; f.vx = 0; f.vy = 0;
  if (mf <= tEx) mrsLunge(f, o, G, dir, mf, tEx); // (the lunge at them: this is the Gate Pass hit; the first ring opens where it ends)
  else if (mf < tp) { f.x = G.ax; f.y = G.ay; }
  else if (f.y > 0 || mf === tp) { if (G.ex == null) { G.ex = clamp(mrsCap(G, o.x - dir * MRS_GATE_BACK), WALL_L, WALL_R); G.top = MRS_GATE_TOP; sfx('super'); } // (out of the second gate, high above and behind them)
    const q = Math.min(1, (mf - tp) / MRS_DIVE_F); f.x = G.ex; f.y = G.top * (1 - q); } } // (supersonic dive: 6F down, so the dive blows land on the floor)
function mrsLv2(f, o) { const mv = f.move, H = mv.kHits; if (!H) return; mv.manualY = true; mv.longRange = true; /* (its boxes reach 420: without this the engine cut them at 220) */ // (the strafe and the three tosses are made hovering on the pack; the beam comes down to the floor)
  if (f.hitCount < H.length - 1) { mv.mrsY = Math.min(MRS_HOVER, (mv.mrsY || 0) + 6); f.y = mv.mrsY + Math.sin(f.mf * 0.3) * 3; } else mv.mrsY = f.y; }
{ const base = update; update = function (f, o, inp) { const r = base.apply(this, arguments);
  if (MRS_ON && f && f.key === 'mirai' && isSpec(f) && f.state === 'attack' && f.move && f.move.kHits && o) { const id = f.move.id; if (MRS_IDS.includes(id) && f.hitConnected && f.lastResult === 'hit' && f.hitCount < f.move.kHits.length - 1 && o.state === 'hitstun') o.stun = Math.max(o.stun, o.st + 8); /* (the longer gaps: they stay in hit-stun until the last blow) */ if (id === 'mrLv2') mrsLv2(f, o); else if (id === 'mrLv2Air') mrsLv2Air(f, o); else if (id === 'mrLv3') mrsLv3(f, o); else if (id === 'mrLv3Air') mrsLv3Air(f, o); }
  return r; }; }
{ const base = drawFighter; drawFighter = function (f) { const r = base.apply(this, arguments);
  if (MRS_ON && f && f.key === 'mirai' && f.state === 'attack' && f.move && f.move.id === 'mrLv3Air' && f.move.mrsG && f.move.kHits) { const G = f.move.mrsG, dir = f.kDir || f.facing, mf = f.mf, tEx = f.move.kHits[0].su - 1;
    const ring = (x, y, a) => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(${i ? '235,252,255' : '120,225,255'},${a * (i ? 0.9 : 0.5)})`; ctx.lineWidth = i ? 2 : 6; ctx.beginPath(); ctx.ellipse(x, y, 12 + Math.sin(globalT * 0.5 + i) * 2, 46 - i * 5, 0, 0, Math.PI * 2); ctx.stroke(); } ctx.restore(); };
    if (G.ax != null) ring(G.ax + dir * 14, GROUND - G.ay - 70, Math.min(1, (tEx + 6 - mf) / 6)); // (the gate she flies into)
    if (G.ex != null) ring(G.ex, GROUND - G.top - 70, Math.min(1, (tEx + 14 - mf) / 8)); } // (the gate she drops out of)
  { const m = f && f.key !== 'mirai' ? other(f) : null; if (MRS_ON && m && m.key === 'mirai' && m.state === 'attack' && m.move && m.move.id === 'mrLv2Air' && m.move.kHits && m.move.kHits.length > 10 && m.hitCount >= 4 && m.hitCount <= 6) { const o = f, H = m.move.kHits, k = m.hitCount, cx = o.x, cy = GROUND - o.y - 90 * o.ch.scale, hot = m.mf >= H[k].su - 1 && m.mf <= H[k].su + 5; // (drawn after the opponent so the drones are in front of them)
    for (let i = 0; i < 3; i++) { const an = globalT * 0.12 + i * Math.PI * 2 / 3, x = cx + Math.cos(an) * 95, y = cy + Math.sin(an) * 44 - 6, fire = hot && i === k - 4;
      ctx.save(); ctx.fillStyle = '#cfd6e6'; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#8e98b0'; ctx.beginPath(); ctx.arc(x, y + 2, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ff5a8a'; ctx.beginPath(); ctx.arc(x + 4, y + 1, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(120,225,255,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 15 * Math.cos(globalT), y - 10); ctx.lineTo(x + 15 * Math.cos(globalT), y - 10); ctx.stroke();
      if (fire) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,170,235,.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(cx, cy); ctx.stroke(); ctx.strokeStyle = 'rgba(255,250,200,.95)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = 'rgba(255,250,200,.9)'; ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore(); } } }
  return r; }; }
