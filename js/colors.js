'use strict';
/* ================= colour choices (1.7.9): two colourways per fighter for now (the code for a third and fourth is kept) =================
   0: the original · 1: the second palette (hand made) · 2 and 3: the original palette turned round the colour wheel (skin and greys stay as they are). Picked on the select screen. */
const COLOR_N = 2, COLOR_DEG = [0, 0, 130, 250];
game.p1Var = 0; game.p2Var = 0;
try { const sv = JSON.parse(localStorage.getItem('sq-colors') || '{}'); game.varPref = sv && typeof sv === 'object' ? sv : {}; } catch (e) { game.varPref = {}; }
function varOf(key) { const v = game.varPref[key] | 0; return v >= 0 && v < COLOR_N ? v : 0; }
function varSet(key, v) { game.varPref[key] = v; try { localStorage.setItem('sq-colors', JSON.stringify(game.varPref)); } catch (e) {} }
function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; const d = mx - mn;
  if (d) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
function hsl2rgb(h, s, l) { const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)].map(v => Math.round(v * 255)); }
function hueStr(c, deg) { // one colour string turned round the wheel (skin tones, greys, near-black and near-white stay)
  let m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c), rgb = null, a = null;
  if (m) { const h = m[1].length === 3 ? m[1].replace(/./g, x => x + x) : m[1]; rgb = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }
  else if ((m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(c))) { rgb = [+m[1], +m[2], +m[3]]; a = m[4]; }
  if (!rgb) return c;
  const [h, s, l] = rgb2hsl(...rgb), skin = h >= 8 && h <= 48 && s < 0.78 && l > 0.28 && l < 0.86;
  if (s < 0.14 || l < 0.08 || l > 0.94 || skin) return c;
  const o = hsl2rgb((h + deg) % 360, s, l);
  return a != null ? `rgba(${o.join(',')},${a})` : '#' + o.map(v => v.toString(16).padStart(2, '0')).join('');
}
const HUEPAL = new WeakMap();
function huePal(ch, v) { // the fighter's colours in colourway v (2 or 3)
  let tab = HUEPAL.get(ch); if (!tab) HUEPAL.set(ch, tab = {}); let m = tab[v]; if (m) return m;
  m = {}; for (const [n, c] of Object.entries(ch.colors || {})) m[n] = typeof c === 'string' ? hueStr(c, COLOR_DEG[v]) : c;
  tab[v] = m; return m;
}
function applyVariants(fs, v0, v1) { // set when a match starts: a mirror match never has the same colours on both sides
  v0 = v0 | 0; v1 = v1 | 0; const sw = fs[0].key === fs[1].key && v0 === v1; if (sw) v1 = (v1 + 1) % COLOR_N; fs[0].colSwap = false; fs[1].colSwap = sw; // (online the one who joined gives way: both devices work it out the same way)
  [[fs[0], v0], [fs[1], v1]].forEach(([f, v]) => { f.variant = v; f.alt = v === 1; });
  if (fs[0].key === fs[1].key && fs[0].variant === 0 && fs[1].variant === 0) fs[1].alt = true;
}
// the swatch for colourway v of a fighter (the aura colour, turned round the wheel for 1–3)
function swatchCol(key, v) { const base = CHARS[key].auraCol || '200,200,220', [r, g, b] = base.split(',').map(Number); if (v === 0) return `rgb(${base})`;
  const [h, s, l] = rgb2hsl(r, g, b), o = hsl2rgb((h + (v === 1 ? 165 : COLOR_DEG[v])) % 360, Math.max(s, 0.5), Math.min(Math.max(l, 0.45), 0.65)); return `rgb(${o.join(',')})`; }
function colorRowHTML(key, v) {
  return `<div class="selcol"><span>${L('Color', 'カラー')}</span>${Array.from({ length: COLOR_N }, (_, i) => `<button class="sw ${v === i ? 'on' : ''}" data-selcol="${i}" aria-label="${L('Color', 'カラー')} ${i + 1}" aria-pressed="${v === i}" style="--c:${swatchCol(key, i)}"></button>`).join('')}</div>`;
}
