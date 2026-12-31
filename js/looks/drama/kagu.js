'use strict';
/* Kagura's Lv3 worlds (js/looks/spec/drama.js).
   kgLv3     the avenue of vermilion gates in a cedar wood at night. His twelve paper lanterns (js/looks/kagu.js) hang in it; with the blows one gate after the other steps out of the dark, from the far end toward us. The last draw puts the lanterns out, and morning stands in the gates.
   kgLv3Air  an autumn hill in the last evening red. A cut lies open in the sky, wider with every blow, almost closed in the held breath; the last stroke opens it from edge to edge. */
{ const { mix, ss, eo, rnd, clamp } = LK, HX = {}, rgb = c => HX[c] || (HX[c] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))), C = (a, b, k) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], k))).join(',')})`; };
  const poly = (P, c, g) => { g = g || ctx; g.fillStyle = c; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
  const grad = (g, y0, y1, S) => { const q = g.createLinearGradient(0, y0, 0, y1); for (const [k, c] of S) q.addColorStop(k, c); return q; };
  const strip = S => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'); g.fillStyle = grad(g, 0, 256, S); g.fillRect(0, 0, 4, 256); return c; };
  const lay = (s, y0, y1, al) => { if (!s || al <= 0) return; ctx.save(); ctx.globalAlpha *= al; ctx.imageSmoothingEnabled = false; ctx.drawImage(s, -120, y0, 1200, y1 - y0); ctx.restore(); };
  const MID = new WeakMap(), mid = q => { const x = clamp((q.fx + q.ox) / 2, 200, 760); let m = MID.get(q.f); if (!m || q.n < m.n || q.n - m.n > 30) MID.set(q.f, m = { n: q.n, x }); if (q.n !== m.n) { m.x += (x - m.x) * (1 - Math.pow(0.93, q.n - m.n)); m.n = q.n; } return m.x; };
  const lightOf = q => q.hit ? ss((q.a + 1.5) / 4) : 0;
  /* one long thin stroke through the point of contact, from wall to wall, then it closes: the draw itself */
  const stroke1 = (q, tilt, y, c0, c1) => { const w = 1 - ss((q.a - 6) / 12); if (w <= 0) return; ctx.save(); ctx.translate(q.x, y); ctx.rotate(tilt * q.d); for (const [h, c] of [[15, c0], [6, c1]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-1100, 0); ctx.quadraticCurveTo(0, h * w * 2, 1100, 0); ctx.quadraticCurveTo(0, -h * w * 2, -1100, 0); ctx.fill(); } ctx.restore(); };

  /* ---------- the gates ---------- */
  const HZ = 62; let MORN = null;
  const gate = (c, s, col, side, dark) => { const w = 262 * s, h = 316 * s, y = HZ - 48 * s, p = 15 * s; for (const d of [-1, 1]) { poly([[c + d * (w + p), y], [c + d * (w - p), y], [c + d * (w - p - 10 * s), y + h], [c + d * (w + p - 12 * s), y + h]], col); poly([[c + d * (w - p), y], [c + d * (w - p + 8 * s), y], [c + d * (w - p - 3 * s), y + h], [c + d * (w - p - 10 * s), y + h]], side); poly([[c + d * (w + p + 4 * s), y], [c + d * (w - p - 4 * s), y], [c + d * (w - p - 4 * s), y + 24 * s], [c + d * (w + p + 4 * s), y + 24 * s]], dark); }
    poly([[c - w - 34 * s, y + h * 0.76], [c + w + 34 * s, y + h * 0.76], [c + w + 34 * s, y + h * 0.83], [c - w - 34 * s, y + h * 0.83]], col); poly([[c - w - 34 * s, y + h * 0.76], [c + w + 34 * s, y + h * 0.76], [c + w + 34 * s, y + h * 0.776], [c - w - 34 * s, y + h * 0.776]], side);
    const roof = (a, b, c1) => { ctx.fillStyle = c1; ctx.beginPath(); ctx.moveTo(c - w - 66 * s, y + h * a + 20 * s); ctx.quadraticCurveTo(c, y + h * a - 12 * s, c + w + 66 * s, y + h * a + 20 * s); ctx.lineTo(c + w + 72 * s, y + h * b + 22 * s); ctx.quadraticCurveTo(c, y + h * b - 12 * s, c - w - 72 * s, y + h * b + 22 * s); ctx.closePath(); ctx.fill(); }; roof(0.97, 1.05, col); roof(1.05, 1.1, dark); };
  const GATES = [[0.2, 0.06], [0.34, 0.3], [0.58, 0.55], [1, 0.8]];
  const avenue = { col: '255,190,90',
    paint: g => { MORN = strip([[0, '#fff2c0'], [0.3, '#ffd070'], [0.6, '#f58a38'], [1, '#8e2a2a']]); g.fillStyle = grad(g, 60, 600, [[0, '#2c2140'], [0.35, '#1c1633'], [1, '#0a0a1c']]); g.fillRect(-120, 40, 1200, 560); g.fillStyle = grad(g, -80, HZ, [[0, '#15101f'], [1, '#33263f']]); g.fillRect(-120, -80, 1200, HZ + 80); },
    live: q => { const c = mid(q), l = lightOf(q);
      ctx.save(); ctx.beginPath(); ctx.rect(-120, HZ - 1, 1200, 560); ctx.clip(); lay(MORN, HZ, 600, l);
      /* the cedars left and right of the avenue */
      for (const [j, col] of [[0, C('#191430', '#e58a44', l)], [1, C('#0f0c20', '#5c1c22', l)]]) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 9; i++) for (const d of [-1, 1]) { const x = c + d * (j ? 330 + i * 104 + 30 * rnd(i + (d > 0 ? 9 : 0)) : 150 + i * 62 + 22 * rnd(i * 3 + (d > 0 ? 5 : 0))), w = j ? 19 + 9 * rnd(i) : 7 + 5 * rnd(i * 5); if (x < -160 || x > 1120) continue; ctx.moveTo(x - w * 1.5, HZ - 2); ctx.lineTo(x - w * 0.8, 600); ctx.lineTo(x + w * 0.8, 600); ctx.lineTo(x + w * 1.4, HZ - 2); ctx.closePath(); } ctx.fill(); }
      ctx.restore();
      /* the stone path, and the light lying on it */
      const f = [[c - 40, HZ], [c + 40, HZ], [c + 430, -80], [c - 430, -80]]; poly(f, C('#4a3a50', '#d98a4a', l)); ctx.strokeStyle = C('#2c2136', '#8a4630', l); ctx.lineWidth = 2.4; ctx.beginPath(); for (const y of [54, 43, 28, 6, -26]) { const k = (HZ - y) / 142; ctx.moveTo(c - 40 - 390 * k, y); ctx.lineTo(c + 40 + 390 * k, y); } ctx.stroke();
      GATES.forEach(([s, at], i) => { const on = q.hit ? 1 : ss((q.u - at) / 0.07) * (1 - 0.62 * q.b), a = C('#241528', '#a8301f', on * 0.92), b = C('#170e1e', '#5c1620', on); gate(c, s, C2(a, '#d8371a', l), C2(b, i < 3 ? '#ff9a3c' : '#ffb04a', l), l > 0.5 ? '#2a0d16' : '#0d0915'); });
      /* a little mist on the ground, moving */
      ctx.fillStyle = l > 0.5 ? 'rgba(255,214,140,.2)' : 'rgba(150,130,190,.13)'; ctx.beginPath(); for (let i = 0; i < 7; i++) { const x = ((q.n * (0.5 + 0.2 * (i % 3)) + i * 211) % 1500) - 270, w = 130 + 40 * (i % 3); ctx.moveTo(x + w, 48 - i * 9); ctx.ellipse(x, 48 - i * 9, w, 5 + i % 2 * 2, 0, 0, 7); } ctx.fill(); },
    burst: q => { DRAMA.rays(q.x, q.y, q.a, '255,150,60'); stroke1(q, 0, q.y, '#ff7a2a', '#fffbe8'); } };
  const C2 = (a, b, k) => { if (k <= 0) return a; const p = a.slice(4, -1).split(',').map(Number), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], k))).join(',')})`; };

  /* ---------- the autumn hill ---------- */
  const SY = 172, lens = (c, hh, L, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(c - L, SY - 6); ctx.quadraticCurveTo(c, SY + hh * 2, c + L, SY + 10); ctx.quadraticCurveTo(c, SY - hh * 1.7, c - L, SY - 6); ctx.fill(); };
  const ridge = (c, P, col) => poly([[c - 1100, 40]].concat(P.map(p => [c + p[0], p[1]]), [[c + 1100, 40]]), col);
  const CROWN = [[-330, 352, 74], [-404, 330, 66], [-262, 372, 56], [-366, 404, 70], [-292, 424, 58], [-206, 398, 40], [-450, 392, 60], [-228, 340, 30]];
  const hill = { col: '255,160,80',
    paint: g => { g.fillStyle = grad(g, 60, 600, [[0, '#8a2b2c'], [0.3, '#6a1f30'], [0.62, '#3a1430'], [1, '#170c22']]); g.fillRect(-120, 40, 1200, 560); g.fillStyle = 'rgba(30,8,28,.34)'; for (const [x, y, w, h] of [[60, 330, 420, 13], [560, 390, 520, 17], [180, 470, 560, 20], [820, 300, 330, 10]]) poly([[x - w / 2, y], [x - w * 0.1, y + h], [x + w / 2, y + h * 0.4], [x + w * 0.1, y - h * 0.7]], 'rgba(30,8,28,.4)', g);
      g.fillStyle = grad(g, -80, 62, [[0, '#24101a'], [1, '#6b2f22']]); g.fillRect(-120, -80, 1200, 142); g.strokeStyle = 'rgba(200,110,50,.32)'; g.lineWidth = 2.2; for (let i = 0; i < 90; i++) { const x = -110 + 1190 * rnd(i * 3), y = -70 + 122 * rnd(i * 7 + 1), s = 1.3 - (y + 70) / 150; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y + 10 * s, x + 13 * s, y + 16 * s); g.stroke(); } },
    live: q => { const c = mid(q), l = lightOf(q), hh = q.hit ? mix(8, 92, eo((q.a + 1) / 6)) : mix(5, 36, ss(q.u)) * (1 - 0.86 * q.b) + 3;
      ctx.save(); ctx.beginPath(); ctx.rect(-120, 58, 1200, 560); ctx.clip();
      lens(c, hh * 1.5, 560, C('#a8362a', '#d8472a', l)); lens(c, hh * 1.12, 480, C('#e06a2c', '#ff9a3a', l)); lens(c, hh * 0.72, 410, C('#ffb24e', '#ffe39a', l)); if (l > 0) lens(c, hh * 0.36 * l, 330, '#fff2c4');
      ridge(c, [[-1100, 120], [-700, 150], [-520, 128], [-380, 158], [-210, 122], [-60, 108], [90, 104], [230, 126], [390, 172], [520, 140], [760, 160], [1100, 120]], C('#5a1c2c', '#b03a2a', l)); ridge(c, [[-1100, 100], [-560, 116], [-360, 104], [-160, 84], [60, 78], [260, 92], [430, 118], [640, 104], [1100, 96]], C('#3c1424', '#7c2724', l));
      /* the old maple */
      const T = C('#1c0b16', '#30101a', l); poly([[c - 352, 58], [c - 338, 150], [c - 356, 236], [c - 408, 330], [c - 396, 336], [c - 340, 268], [c - 316, 372], [c - 304, 372], [c - 318, 264], [c - 240, 346], [c - 232, 338], [c - 312, 226], [c - 308, 140], [c - 292, 58]], T); for (const [k, col, dx, dy] of [[1, C('#4a1220', '#8a1e1e', l), 0, 0], [0.82, C('#7a1d22', '#d23a20', l), 12, 10], [0.45, C('#a03224', '#ff7a30', l), 24, 20]]) { ctx.fillStyle = col; ctx.beginPath(); for (const [x, y, r] of CROWN) { ctx.moveTo(c + x + dx + r * k, y + dy); ctx.ellipse(c + x + dx, y + dy, r * k, r * k * 0.62, 0, 0, 7); } ctx.fill(); }
      /* silver grass along the crest, bowing in the wind; it stands still with him */
      const wind = q.hit ? 9 : 5 + 4 * Math.sin(q.n * 0.06); ctx.fillStyle = C('#2a0f1c', '#5a1c1e', l); ctx.beginPath(); for (let i = 0; i < 64; i++) { const x = -110 + i * 18.6 + 7 * rnd(i), far = clamp((Math.abs(x - c) - 110) / 160, 0, 1), h = 12 + (18 + 34 * rnd(i * 5)) * (0.25 + 0.75 * far), b = wind * (0.7 + 0.6 * rnd(i * 3)) * h / 30; ctx.moveTo(x - 3, 56); ctx.quadraticCurveTo(x, 58 + h * 0.6, x + b * 1.6, 58 + h); ctx.quadraticCurveTo(x + 4, 58 + h * 0.5, x + 3, 56); } ctx.rect(-120, 56, 1200, 6); ctx.fill(); ctx.restore();
      /* leaves on the wind */
      const n = q.hit ? q.n - q.a + Math.max(0, q.a - 14) : q.n; ctx.fillStyle = C('#c4452a', '#c22a16', l); ctx.beginPath(); for (let i = 0; i < 15; i++) { const s = 0.8 + 0.6 * rnd(i), y = 470 - ((n * (0.9 + 0.7 * rnd(i * 3)) + 470 * rnd(i * 7)) % 420), x = ((n * (1.9 + rnd(i * 5)) + 1300 * rnd(i * 11)) % 1300) - 150 + 14 * Math.sin(n * 0.05 + i), a = n * 0.06 * (i % 2 ? 1 : -1) + i, w = 6.5 * s, z = 2 + 3.4 * Math.abs(Math.sin(n * 0.045 + i * 2)), ca = Math.cos(a), sa = Math.sin(a); [[w, 0], [1.4, z], [-w, 0], [1.4, -z]].forEach((p, j) => { const X = x + p[0] * ca - p[1] * sa, Y = y + p[0] * sa + p[1] * ca; j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); } ctx.fill();
      if (l > 0) { ctx.save(); ctx.globalAlpha *= 0.3 * l; poly([[-120, 58], [1080, 58], [1080, -80], [-120, -80]], '#ff9a48'); ctx.restore(); } },
    burst: q => stroke1(q, 0.01, Math.max(118, q.y), '#ff6a24', '#fffbe8') };
  DRAMA.add('kagu', { kgLv3: avenue, kgLv3Air: hill }); }
