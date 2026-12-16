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
};
// armor that is live right now: armored AND inside the window where a hit is really soaked (the blow's active frames)
const armorLive = f => { const mv = f && f.state === 'attack' && f.move; return !!mv && !mv.kTackle && !(f.airInvOn || f.invul > 0) && hasArmor(f) && (mv.startup >= 900 || f.pre > 0 || f.mf <= (mv.startup || 0) + (mv.active || 0)) && f.mf >= 2; };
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
// INVINCIBLE (no damage at all) must read differently from armor: armor = the fighter's own colour glow + a coloured shield arc + coloured particles;
// invincible = a pale, see-through white ghost that flickers, with a trailing ghost behind and a turning dashed white ring (the same for everybody).
const invLive = f => !!f && f.state === 'attack' && !f.hidden && !!f.move && (f.airInvOn || f.invul > 0);
{ const base = update; update = function (f, o, inp) { const r = base.apply(this, arguments);
  if (invLive(f)) { if (!f.move.invShown) { f.move.invShown = true; popText(f.x, GROUND - f.y - 200, L('INVINCIBLE', '無敵'), '235,250,255'); }
    if (game.frame % 3 === 0) parts.push({ type: 'ring', x: f.x, y: GROUND - f.y - 80 * f.ch.scale, r: 10, vr: 5, life: 12, max: 12, col: '235,250,255' }); }
  return r; }; }
{ const base = drawFighter; drawFighter = function (f) {
  if (invLive(f)) { const s = f.ch.scale, X = f.x + (f.animDX || 0), Y = GROUND - f.y, fl = globalT % 6 < 3 ? 0.55 : 0.3;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    drawBody(f.key, f.pose, X - f.facing * 14 * s, Y + 3, f.facing, f.hipUp, { scale: s, tint: glowTint('200,235,255'), alpha: 0.22 }); // (the ghost behind)
    drawBody(f.key, f.pose, X - f.facing * 28 * s, Y + 6, f.facing, f.hipUp, { scale: s, tint: glowTint('200,235,255'), alpha: 0.12 });
    ctx.restore();
    const r = base.apply(this, arguments);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    drawBody(f.key, f.pose, X, Y, f.facing, f.hipUp, { scale: s, tint: glowTint('235,250,255'), alpha: fl }); // (a white flicker laid over him)
    ctx.strokeStyle = 'rgba(235,250,255,0.75)'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]); ctx.lineDashOffset = -globalT * 1.5;
    ctx.beginPath(); ctx.ellipse(X, Y - 80 * s, 56 * s, 96 * s, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    return r; }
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
