'use strict';
/* ================= Tanaka's devil: the pillar of Hellfire Geyser (1.8.8) =================
   The blow came up out of the floor without a picture of its own. DRAWING ONLY: a solid column of hellfire that fills the move's hit area (60-120 px in front of him, 170 px high) from the first live frame to the last. */
{ const base = drawFighter, X = 90, HW = 27, HT = 166, T2 = Math.PI * 2, c01 = v => Math.max(0, Math.min(1, v));
  const tongue = (w, h, t, s, col, lean) => { // one flame: wide foot, waisted, licking tip; s = its own rhythm
    const L = [], R = []; for (let i = 0; i <= 12; i++) { const u = i / 12, half = w * (0.86 + 0.14 * Math.cos(u * 5 - t * 0.5 + s)) * Math.pow(1 - Math.pow(u, 3.2), 0.8), sway = Math.sin(u * 4.2 - t * 0.42 + s) * 5 * u + lean * u * u; L.push([X - half + sway, h * u]); R.push([X + half + sway, h * u]); }
    ctx.fillStyle = col; LK.path(L.concat(R.reverse()), true); ctx.fill(); };
  drawFighter = function (f) { const r = base.apply(this, arguments), m = f && f.key === 'salary' && !f.hidden && f.state === 'attack' && f.move;
    if (!m || m.label !== 'Hellfire Geyser') return r;
    const S = m.startup || 0, a = f.mf - S, A = m.active || 10; if (a < -9 || a > A + 7) return r;
    ctx.save(); try { ctx.translate(f.x + (f.animDX || 0), GROUND - f.y); const s = f.ch.scale || 1; ctx.scale(f.facing * s, -s); const g = c01((a + 9) / 8);
      ctx.fillStyle = '#3a0508'; ctx.beginPath(); ctx.ellipse(X, 1, 40 * g, 7 * g, 0, 0, T2); ctx.fill(); ctx.fillStyle = '#ff5a1e'; ctx.beginPath(); ctx.ellipse(X, 1.5, 31 * g, 4.4 * g, 0, 0, T2); ctx.fill(); // (the floor splits and glows: where it will rise)
      if (a >= 0) { const up = c01((a + 1.2) / 1.6), out = c01((a - A) / 7), h = HT * up * (1 - out * 0.35), k = 1 - out, t = f.mf; ctx.globalAlpha *= 1 - out * out;
        tongue(HW * k + 3, h, t, 0, '#4a060c', 0); tongue(HW * 0.55 * k, h * 0.8, t, 2.1, '#4a060c', 20); tongue(HW * 0.55 * k, h * 0.72, t, 4.4, '#4a060c', -20);
        tongue(HW * k, h * 0.95, t, 0, '#c4161c', 0); tongue(HW * 0.7 * k, h * 0.8, t, 1.2, '#ff5a1e', 3); tongue(HW * 0.42 * k, h * 0.62, t, 2.6, '#ffb03a', -2); tongue(HW * 0.2 * k, h * 0.42, t, 3.9, '#fff0c0', 0);
        for (let i = 0; i < 7; i++) { const u = ((t * 0.055 + i * 0.37) % 1), x = X + Math.sin(i * 2.4 + t * 0.2) * (HW + 5), y = 14 + u * (h - 20); ctx.fillStyle = i % 2 ? '#ff8a2a' : '#ffd070'; ctx.beginPath(); ctx.moveTo(x, y + 5 * (1 - u)); ctx.lineTo(x + 2.4, y); ctx.lineTo(x, y - 5); ctx.lineTo(x - 2.4, y); ctx.fill(); } }
    } finally { ctx.restore(); } return r; }; }
