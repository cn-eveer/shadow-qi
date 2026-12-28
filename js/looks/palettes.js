'use strict';
/* palettes: halo (soft light), deep (shade), mid (colour), core (hot), acc (a second hue for a few sparks) */
const PAL = {
  ninja: { halo: '#ff3b2a', deep: '#170a14', mid: '#e0263a', core: '#ffe9dc', acc: '#a97bff' },
  brawler: { halo: '#2f7bff', deep: '#1a49c9', mid: '#45cdff', core: '#f3feff', acc: '#ffb066' },
  staff: { halo: '#ff9a2e', deep: '#c8641a', mid: '#ffcf33', core: '#fffbe2', acc: '#ff6f61' },
  psychic: { halo: '#c23cff', deep: '#6a1fb4', mid: '#e98bff', core: '#fff4ff', acc: '#7fe3ff' },
  gunman: { halo: '#ff6a1f', deep: '#b9400f', mid: '#ffab3d', core: '#fff6d8', acc: '#ffe08a' },
  kappa: { halo: '#17c7b4', deep: '#0c6f78', mid: '#4fe3d0', core: '#f2fffb', acc: '#c8ff9a' },
  paladin: { halo: '#ffd34a', deep: '#4a5f9e', mid: '#ffe9a0', core: '#ffffff', acc: '#7fb4ff' },
  salary: { halo: '#ff5a4a', deep: '#33405c', mid: '#ff8d6b', core: '#fff4ea', acc: '#ffd84a' },
  alchemist: { halo: '#d9a24a', deep: '#5a4632', mid: '#c9a06a', core: '#fff0cf', acc: '#ff7fd0' },
  kagu: { halo: '#ff5a1e', deep: '#a3200f', mid: '#ff8b2e', core: '#fff3d0', acc: '#ffc94a' },
  mirai: { halo: '#ff5fae', deep: '#7a2fd0', mid: '#ff9fd0', core: '#ffffff', acc: '#5fe6ff' },
  tamer: { halo: '#7fdc5a', deep: '#5b4a34', mid: '#c9e98a', core: '#fbffe6', acc: '#ffb45a' },
  miles: { halo: '#3ad0ff', deep: '#1a3f9e', mid: '#8fe9ff', core: '#ffffff', acc: '#ff9a3c' } };


if (LOOK.psychic) { LOOK.psychic.rimW = 1.2; LOOK.psychic.rimT = flatT('#c9a4ff'); }
/* the game's own wire rings, hexagons and shield ovals: gone while a look fighter is on stage (the contour glow of armor stays) */
{ const base = parts.push; parts.push = function (...a) { const on = LK_CUR ? !!LOOK[LK_CUR.key] : fighters.some(f => f && LOOK[f.key]); if (on) { a = a.filter(p => !p || !['ering', 'hex', 'ring', 'slashx'].includes(p.type)); if (!a.length) return parts.length; } return base.apply(this, a); }; }
{ const base = drawFighter; drawFighter = function (f) { if (!f || !LOOK[f.key]) return base.apply(this, arguments);
  const s = f.ch.scale, own = Object.prototype.hasOwnProperty.call(ctx, 'ellipse'), e0 = ctx.ellipse;
  ctx.ellipse = function (x, y, rx, ry, ...r) { if (Math.abs(ry - 72 * s) < .6 && Math.abs(rx - 34 * s) < .6 || Math.abs(ry - 66 * s) < .6 && Math.abs(rx - 30 * s) < .6) return; return e0.call(this, x, y, rx, ry, ...r); };
  try { return base.apply(this, arguments); } finally { if (own) ctx.ellipse = e0; else delete ctx.ellipse; } }; }
/* the game's own box of light and closing rings round a power-up are not drawn (drawing only: the flag is back before the next line of game code) */
{ const base = drawFighter; drawFighter = function (f) { const m = f && LOOK[f.key] && f.state === 'attack' && f.move; if (!m || !m.kPower) return base.apply(this, arguments); m.kPower = false; try { return base.apply(this, arguments); } finally { m.kPower = true; } }; }
/* in a super the white hit flash is DRAWN for 2 frames a blow (hit pause included), or the victim is a white cut-out all the time */
{ const base = drawFighter; drawFighter = function (f) { const o = f && fighters.find(z => z !== f); if (!f || !o || !LOOK[o.key] || !(o.move && o.move.super)) return base.apply(this, arguments);
  if ((f.flash || 0) > (f._wf || 0) || f.hp !== f._wh) f._wn = 0; f._wf = f.flash || 0; f._wh = f.hp; if (!(f.flash > 0) || ++f._wn <= 2) return base.apply(this, arguments);
  const k = f.flash; f.flash = 0; try { return base.apply(this, arguments); } finally { f.flash = k; } }; }
