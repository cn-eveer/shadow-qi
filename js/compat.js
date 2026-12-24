'use strict';
/* ================= older iPads and iPhones (Safari before 16) ================= */
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { // one radius, or [top-left, top-right, bottom-right, bottom-left]
  const q = (Array.isArray(r) ? r : [r]).map(v => +v || 0), m = Math.min(Math.abs(w), Math.abs(h)) / 2, a = [0, 1, 2, 3].map(i => Math.min(m, q[i] != null ? q[i] : q[i - 2] != null ? q[i - 2] : q[0]));
  this.moveTo(x + a[0], y); this.arcTo(x + w, y, x + w, y + h, a[1]); this.arcTo(x + w, y + h, x, y + h, a[2]); this.arcTo(x, y + h, x, y, a[3]); this.arcTo(x, y, x + w, y, a[0]); this.closePath();
};
// the menus are sized in cqw / cqh (1 % of the stage). Where the browser doesn't know those units, the style sheet is rewritten to use two variables kept at the same size
if (!(window.CSS && CSS.supports && CSS.supports('width', '1cqw'))) (() => {
  const conv = t => t.replace(/(-?\d*\.?\d+)cq([wh])\b/g, 'calc($1 * var(--cq$2))'), stage = document.querySelector('.stage'), root = document.documentElement;
  const size = () => { if (!stage) return; root.style.setProperty('--cqw', stage.clientWidth / 100 + 'px'); root.style.setProperty('--cqh', stage.clientHeight / 100 + 'px'); };
  document.querySelectorAll('style').forEach(s => { if (/cq[wh]/.test(s.textContent)) s.textContent = conv(s.textContent); });
  document.querySelectorAll('link[rel=stylesheet][href*="css/style"]').forEach(l => fetch(l.href).then(r => r.text()).then(t => { const s = document.createElement('style'); s.textContent = conv(t); l.replaceWith(s); size(); }).catch(() => {}));
  size(); addEventListener('resize', size); if (window.ResizeObserver && stage) new ResizeObserver(size).observe(stage);
})();
