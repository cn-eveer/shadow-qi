'use strict';
/* ================= armor effects, one look per fighter (1.7.14, owner) =================
   While armor is live (hasArmor, inside the blow's own window) the fighter glows in his own colours and sheds his own particles;
   when a hit is soaked a burst in the same style bursts out. Tetsu's cancel guard shows a shield arc. The Guard Dash keeps its own light (spec-fx.js). */
const ARMOR_FX = { // col = main, col2 = bright edge; shape = the particle that suits them
  ninja:     { col: '150,95,255',  col2: '230,210,255', shape: 'slashx' },  // Kuro: violet shadow, crossed slashes
  brawler:   { col: '255,175,60',  col2: '255,240,170', shape: 'ering'  },  // Tetsu: golden qi rings
  staff:     { col: '255,225,120', col2: '255,255,225', shape: 'star'   },  // Mei: golden cloud stars
  psychic:   { col: '185,140,255', col2: '235,225,255', shape: 'hex'    },  // Lyra: lilac crystal facets
  paladin:   { col: '170,215,255', col2: '255,255,255', shape: 'ring'   },  // Aldric: holy light rings
  kappa:     { col: '70,215,200',  col2: '200,255,245', shape: 'aura'   },  // Kappa: water bubbles
  gunman:    { col: '255,185,80',  col2: '255,235,190', shape: 'spark'  },  // Jesse: amber sparks
  salary:    { col: '165,185,215', col2: '255,245,200', shape: 'bolt'   },  // Tanaka: cold steel flashes
  alchemist: { col: '205,160,95',  col2: '255,225,170', shape: 'spark'  },  // Hohen: stone chips
  kagu:      { col: '255,105,55',  col2: '255,220,150', shape: 'spark'  },  // Kagura: flame embers
  mirai:     { col: '80,225,255',  col2: '220,255,255', shape: 'hex'    },  // Mirai: neon hexagons
  tamer:     { col: '110,215,115', col2: '235,255,200', shape: 'aura'   },  // Uru: leaf-green motes
  miles:     { col: '215,255,110', col2: '255,255,225', shape: 'speed'  },  // Miles: speed lines
  kanade:    { col: '255,154,61',  col2: '255,240,200', shape: 'ring'   },  // Kanade: the drummer's rings
  kourai:    { col: '255,205,70',  col2: '255,246,200', shape: 'hex'    },  // Kourai: golden scales
};
// armor that is live right now: armored AND inside the window where a hit is really soaked (the blow's active frames)
const armorLive = f => (f && f.cancelArmorT > 0 && f.state !== 'attack' && !(f.invul > 0)) || armorLiveMove(f);
const armorLiveMove = f => { const mv = f && f.state === 'attack' && f.move; return !!mv && !(f.airInvOn || f.invul > 0) && hasArmor(f) && (mv.startup >= 900 || f.pre > 0 || f.mf <= (mv.startup || 0) + (mv.active || 0) + (typeof ARMOR_TAIL === 'number' ? ARMOR_TAIL : 0)) && f.mf >= 2; };
function armorPuff(f, x, y, big, burst) {
  const fx = ARMOR_FX[f.key]; if (!fx) return; const n = big ? 7 : 1, dir = f.facing;
  for (let i = 0; i < n; i++) {
    const an = burst ? R() * Math.PI * 2 : -Math.PI / 2 + rnd(-0.6, 0.6), v = burst ? rnd(3, 9) : rnd(0.6, 2.2), vx = Math.cos(an) * v, vy = Math.sin(an) * v, col = i % 2 ? fx.col2 : fx.col;
    switch (fx.shape) {
      case 'slashx': parts.push({ type: 'slashx', x, y, r: burst ? 40 : 18, life: burst ? 12 : 9, max: burst ? 12 : 9, col, rot: R() * Math.PI }); break;
      case 'star': parts.push({ type: 'star', x, y, r: burst ? 22 : 9, life: burst ? 16 : 12, max: burst ? 16 : 12, col, rot: R() * Math.PI }); break;
      case 'hex': parts.push({ type: 'hex', x, y, r: burst ? 12 : 6, vr: burst ? 4 : 1.5, life: burst ? 14 : 10, max: burst ? 14 : 10, col, rot: R() * Math.PI }); break;
      case 'bolt': parts.push({ type: 'bolt', x, y, x1: x + vx * 3, y1: y + vy * 3, life: burst ? 10 : 7, max: burst ? 10 : 7, col }); break;
      case 'speed': parts.push({ type: 'speed', x, y, vx: -dir * rnd(4, 9), vy: rnd(-2, 2), life: 9, max: 9, col }); break;
      case 'ering': parts.push({ type: 'ering', x, y, r: burst ? 12 : 6, vr: burst ? 9 : 3, life: burst ? 16 : 12, max: burst ? 16 : 12, col }); break;
      case 'ring': parts.push({ type: 'ring', x, y, r: burst ? 12 : 6, vr: burst ? 7 : 3, life: burst ? 14 : 10, max: burst ? 14 : 10, col }); break;
      case 'aura': parts.push({ type: 'aura', x, y, vx, vy: vy - 1, life: burst ? 22 : 16, max: burst ? 22 : 16, r: burst ? rnd(4, 8) : rnd(3, 5), col }); break;
      default: parts.push({ type: 'spark', x, y, vx, vy, life: burst ? 18 : 12, max: burst ? 18 : 12, col });
    }
  }
}
{ const base = update; update = function (f, o, inp) { const r = base.apply(this, arguments);
  if (f && armorLive(f) && game.frame % 2 === 0) armorPuff(f, f.x + rnd(-26, 26) * f.ch.scale, GROUND - f.y - rnd(20, 150) * f.ch.scale, false, false); // (a steady shedding while the armor is up)
  return r; }; }
{ const base = applyHit; applyHit = function (a, d, h) { const r = base.apply(this, arguments);
  if (r === 'armor' && d && ARMOR_FX[d.key]) { const fx = ARMOR_FX[d.key]; armorPuff(d, d.x + d.facing * 26 * d.ch.scale, GROUND - d.y - 85 * d.ch.scale, true, true); parts.push({ type: 'ering', x: d.x, y: GROUND - d.y - 85 * d.ch.scale, r: 14, vr: 10, life: 14, max: 14, col: fx.col2 }); game.shake = Math.max(game.shake, 3); }
  return r; }; }
// INVINCIBLE (no damage at all) must read differently from armor: armor = the fighter's own SATURATED colour glow + a coloured shield arc;
// invincible = a pale, see-through white ghost that flickers, plus a motif of the fighter's own (INV_FX): shadow clones, cloud and stars, qi whirl, crystals, halo, bubbles...
const INV_FX = { // trail = ghost copies behind him; motif = what moves around him; col = the pale tint of the motif
  ninja:     { trail: 3, motif: 'smoke',  col: '215,195,255' },
  brawler:   { trail: 0, motif: 'whirl',  col: '255,240,200' },
  staff:     { trail: 1, motif: 'stars',  col: '255,250,215' },
  psychic:   { trail: 0, motif: 'gems',   col: '235,225,255' },
  paladin:   { trail: 0, motif: 'halo',   col: '235,245,255' },
  kappa:     { trail: 0, motif: 'bubbles',col: '215,255,250' },
  gunman:    { trail: 2, motif: 'dust',   col: '255,240,215' },
  salary:    { trail: 0, motif: 'cards',  col: '235,240,250' },
  alchemist: { trail: 0, motif: 'rune',   col: '255,240,215' },
  kagu:      { trail: 1, motif: 'embers', col: '255,235,210' },
  mirai:     { trail: 0, motif: 'hexes',  col: '215,250,255' },
  tamer:     { trail: 0, motif: 'leaves', col: '230,255,225' },
  miles:     { trail: 3, motif: 'speed',  col: '245,255,215' },
  kanade:    { trail: 0, motif: 'hexes',  col: '215,255,248' },
  kourai:    { trail: 0, motif: 'hexes',  col: '255,244,200' },
};
const invLive = f => !!f && f.state === 'attack' && !f.hidden && !!f.move && (f.airInvOn || f.invul > 0);
function invMotif(f, X, Y, s, fx) { // drawn over the fighter, additive light
  const cx = X, cy = Y - 80 * s, T = globalT, col = fx.col; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 2;
  const orbit = (n, rx, ry, spd, draw) => { for (let i = 0; i < n; i++) { const an = T * spd + i * Math.PI * 2 / n, x = cx + Math.cos(an) * rx * s, y = cy + Math.sin(an) * ry * s; ctx.save(); ctx.translate(x, y); draw(an, Math.sin(an) > 0 ? 1 : 0.55); ctx.restore(); } };
  switch (fx.motif) {
    case 'whirl': for (let k = 0; k < 2; k++) { const w = Math.abs(Math.cos(T * 0.09 + k * 1.4)); ctx.strokeStyle = `rgba(${col},${0.55 - k * 0.15})`; ctx.beginPath(); ctx.ellipse(cx, cy + (k ? 34 : -34) * s, (30 + w * 34) * s, 9 * s, 0, 0, Math.PI * 2); ctx.stroke(); } break;
    case 'stars': orbit(4, 50, 78, 0.06, (an, a) => { ctx.fillStyle = `rgba(${col},${a})`; ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 3 : 10, t = i * Math.PI / 4; i ? ctx.lineTo(Math.cos(t) * r, Math.sin(t) * r) : ctx.moveTo(r, 0); } ctx.closePath(); ctx.fill(); }); break;
    case 'gems': orbit(5, 52, 82, 0.07, (an, a) => { ctx.rotate(an); ctx.strokeStyle = `rgba(${col},${a})`; ctx.fillStyle = `rgba(${col},${a * 0.35})`; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6, 0); ctx.lineTo(0, 9); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); }); break;
    case 'halo': { const pulse = 0.6 + 0.3 * Math.sin(T * 0.2); ctx.strokeStyle = `rgba(${col},${pulse})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, Y - 178 * s, 26 * s, 8 * s, 0, 0, Math.PI * 2); ctx.stroke(); for (let i = -2; i <= 2; i++) { ctx.strokeStyle = `rgba(${col},${0.25 * pulse})`; ctx.beginPath(); ctx.moveTo(cx + i * 14 * s, Y - 170 * s); ctx.lineTo(cx + i * 30 * s, Y - 20 * s); ctx.stroke(); } break; }
    case 'bubbles': orbit(6, 46, 84, 0.04, (an, a) => { const r = 4 + 3 * Math.abs(Math.sin(an * 2 + 1)); ctx.strokeStyle = `rgba(${col},${a})`; ctx.fillStyle = `rgba(${col},${a * 0.2})`; ctx.beginPath(); ctx.arc(0, -((T * 0.8) % 20), r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }); break;
    case 'cards': orbit(4, 52, 80, 0.08, (an, a) => { ctx.rotate(an * 2); ctx.fillStyle = `rgba(${col},${a * 0.7})`; ctx.fillRect(-6, -8, 12, 16); ctx.fillStyle = `rgba(160,175,205,${a * 0.6})`; ctx.fillRect(-4, -5, 8, 2); }); break;
    case 'rune': { ctx.strokeStyle = `rgba(${col},0.7)`; ctx.beginPath(); ctx.ellipse(X, Y - 2, 52 * s, 13 * s, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(X, Y - 2, 36 * s, 9 * s, 0, 0, Math.PI * 2); ctx.stroke(); for (let i = 0; i < 8; i++) { const an = T * 0.05 + i * Math.PI / 4, c = Math.cos(an), n = Math.sin(an); ctx.beginPath(); ctx.moveTo(X + c * 36 * s, Y - 2 + n * 9 * s); ctx.lineTo(X + c * 52 * s, Y - 2 + n * 13 * s); ctx.stroke(); } break; }
    case 'embers': orbit(6, 44, 86, 0.05, (an, a) => { ctx.fillStyle = `rgba(${col},${a})`; ctx.beginPath(); ctx.moveTo(0, -9); ctx.quadraticCurveTo(5, 0, 0, 5); ctx.quadraticCurveTo(-5, 0, 0, -9); ctx.fill(); }); break;
    case 'hexes': { ctx.strokeStyle = `rgba(${col},0.7)`; for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let i = 0; i <= 6; i++) { const an = T * (k ? -0.03 : 0.03) + i * Math.PI / 3, x = cx + Math.cos(an) * (58 - k * 14) * s, y = cy + Math.sin(an) * (84 - k * 20) * s; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } break; }
    case 'leaves': orbit(5, 48, 82, 0.07, (an, a) => { ctx.rotate(an * 1.5); ctx.fillStyle = `rgba(${col},${a * 0.85})`; ctx.beginPath(); ctx.ellipse(0, 0, 8, 3.5, 0, 0, Math.PI * 2); ctx.fill(); }); break;
    case 'speed': for (let i = 0; i < 6; i++) { const y = Y - (14 + ((i * 41 + game.frame * 7) % 150)) * s, x0 = X - f.facing * (30 + ((i * 29 + game.frame * 9) % 40)) * s; ctx.strokeStyle = `rgba(${col},0.55)`; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 - f.facing * (40 + i * 8) * s, y); ctx.stroke(); } break;
    case 'dust': orbit(7, 42, 80, 0.12, (an, a) => { ctx.fillStyle = `rgba(${col},${a * 0.8})`; ctx.fillRect(-1.5, -1.5, 3, 3); }); break;
    default: break; // ('smoke': the shadow clones are the trail, below)
  }
  ctx.restore();
}
{ const base = update; update = function (f, o, inp) { const r = base.apply(this, arguments);
  if (invLive(f)) { const fx = INV_FX[f.key] || INV_FX.ninja; 
  }
  return r; }; }
{ const base = drawFighter; drawFighter = function (f) { // (INVINCIBLE, 1.7.14 owner: the whole body outline is filled with a steady grey highlight — no mirror flicker, no ghost trail, no orbiting motif, no text)
  if (invLive(f)) { // (1.7.16, owner: 'muteki is hard to see': the character's OWN drawing is turned grey and given a white rim, so it sits exactly on the body whatever the pose)
    return invDrawLayered(f, () => base.apply(this, arguments)); }
  return base.apply(this, arguments); }; }
{ const base = drawFighter; drawFighter = function (f) {
  const live = armorLive(f), guardUp = f && f.cancelGuardT > 0 && f.state !== 'attack';
  if ((!live && !guardUp) || f.hidden) return base.apply(this, arguments);
  const fx = ARMOR_FX[f.key] || ARMOR_FX.ninja, s = f.ch.scale, X = f.x + (f.animDX || 0), Y = GROUND - f.y, pulse = 0.55 + 0.25 * Math.sin(globalT * 0.6) + (f.armorT && game.frame - f.armorT < 10 ? (1 - (game.frame - f.armorT) / 10) * 0.6 : 0);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (live) for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) drawBody(f.key, f.pose, X + dx, Y + dy, f.facing, f.hipUp, { scale: s, tint: glowTint(fx.col), alpha: 0.3 * pulse });
  const cx = X + f.facing * 34 * s, cy = Y - 70 * s, g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 70 * s);
  g.addColorStop(0, `rgba(${fx.col},0.05)`); g.addColorStop(0.75, `rgba(${fx.col},${0.2 * pulse})`); g.addColorStop(1, `rgba(${fx.col},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, 34 * s, 72 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `rgba(${fx.col2},${0.55 * pulse})`; ctx.lineWidth = guardUp ? 3 : 2; ctx.beginPath(); ctx.ellipse(cx, cy, 30 * s, 66 * s, 0, -Math.PI / 2, Math.PI / 2, f.facing < 0); ctx.stroke();
  ctx.restore();
  return base.apply(this, arguments); }; }

// (1.7.17, owner: 'the game lags'): ctx.filter makes every stroke of the fighter run its own grey + drop-shadow pass. During supers
// (invincible for their whole, now longer, run: ~95 % of all invincible frames in CPU matches) that doubled the render time
// (measured headless, 13 CPU matches: 1.04 ms a frame without the look, 2.2 ms with it). Supers now skip the grey look;
// the short invincible techniques (Lariat, Dragon Drop, Moon Leap, Jump Shot...) keep it. (An offscreen-layer version was
// tried and measured slower: +5.6 ms a frame vs +0.3 ms for the filter on a plain pose.)
let INV_LOOK_ON = false, INV_CHEAP = true; // (1.7.18, owner: "remove the invincibility effect": OFF) // (INV_CHEAP false: the old per-stroke grey filter) // (false: no grey look at all, for measuring)
const INV_FILTER = 'grayscale(0.2) brightness(1.06) drop-shadow(0 0 2px rgba(205,210,220,0.6))';
function invDrawLayered(f, draw) {
  if (!INV_LOOK_ON || (f.move && (f.move.super || f.move.isSuper))) return draw();
  if (INV_CHEAP) { // (1.7.18, owner: 'the invincible effect makes the animation lag'): no canvas filter at all; one soft grey glow behind the body
    const sc = (f.ch && f.ch.scale) || 1, cx = f.x, cy = GROUND - f.y - 78 * sc, rx = 62 * sc, ry = 98 * sc;
    ctx.save(); const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, ry); g.addColorStop(0, 'rgba(225,230,238,0.42)'); g.addColorStop(0.6, 'rgba(205,210,220,0.22)'); g.addColorStop(1, 'rgba(205,210,220,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    return draw(); }
  ctx.save(); ctx.filter = INV_FILTER; let r; try { r = draw(); } finally { ctx.restore(); } return r;
}
