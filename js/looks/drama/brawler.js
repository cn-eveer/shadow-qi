'use strict';
/* Tetsu's Lv3 worlds (js/looks/spec/drama.js): the two places where he trains. Only the place and its light; nothing in it reaches for anybody.
   tLv3     a gorge with one great waterfall. The blows press a cleft into the water, it slams shut in the held breath, and the last blow parts it from the floor to the brink: morning stands behind the two.
   tLv3Air  a summit above the clouds before sunrise. The first light climbs down the great peak blow by blow; at the last one the whole mountain burns gold. */
{ const { mix, ss, eo, rnd, clamp } = LK, HX = {}, rgb = c => HX[c] || (HX[c] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))), C = (a, b, k) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], k))).join(',')})`; };
  const poly = (P, c, g) => { g = g || ctx; g.fillStyle = c; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
  const grad = (g, y0, y1, S) => { const q = g.createLinearGradient(0, y0, 0, y1); for (const [k, c] of S) q.addColorStop(k, c); return q; };
  /* a sky that can be laid over the painted one: one narrow strip, stretched (bottom first; unsmoothed: a quarter of the cost) */
  const strip = S => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'); g.fillStyle = grad(g, 0, 256, S); g.fillRect(0, 0, 4, 256); return c; };
  const lay = (s, y0, y1, al) => { if (!s || al <= 0) return; ctx.save(); ctx.globalAlpha *= al; ctx.imageSmoothingEnabled = false; ctx.drawImage(s, -120, y0, 1200, y1 - y0); ctx.restore(); };
  /* the middle of the picture goes with the two fighters, slowly */
  const MID = new WeakMap(), mid = q => { const x = clamp((q.fx + q.ox) / 2, 200, 760); let m = MID.get(q.f); if (!m || q.n < m.n || q.n - m.n > 30) MID.set(q.f, m = { n: q.n, x }); if (q.n !== m.n) { m.x += (x - m.x) * (1 - Math.pow(0.93, q.n - m.n)); m.n = q.n; } return m.x; };
  const lightOf = q => q.hit ? ss((q.a + 1.5) / 4) : 0;

  /* ---------- the waterfall ---------- */
  const TOP = 452, FOOT = 58; let DAWN = null;
  const L_ROCK = [[-150, 58], [-128, 150], [-140, 226], [-116, 300], [-126, 380], [-104, TOP], [-150, 486], [-240, 520], [-330, 620], [-1100, 620], [-1100, 58]], R_ROCK = [[146, 58], [132, 128], [142, 210], [120, 286], [128, 366], [108, TOP], [160, 478], [226, 540], [300, 620], [1100, 620], [1100, 58]];
  const L_FACE = [[[-150, 58], [-128, 150], [-140, 226], [-196, 208], [-222, 58]], [[-140, 226], [-116, 300], [-126, 380], [-190, 352], [-196, 208]], [[-126, 380], [-104, TOP], [-150, 486], [-226, 456], [-190, 352]], [[-300, 58], [-280, 190], [-330, 330], [-420, 300], [-440, 58]], [[-330, 330], [-280, 440], [-340, 560], [-460, 500], [-420, 300]]];
  const R_FACE = [[[146, 58], [132, 128], [142, 210], [204, 190], [214, 58]], [[142, 210], [120, 286], [128, 366], [186, 340], [204, 190]], [[128, 366], [108, TOP], [160, 478], [232, 440], [186, 340]], [[296, 58], [270, 170], [318, 316], [410, 280], [430, 58]], [[318, 316], [276, 430], [330, 560], [450, 480], [410, 280]]];
  const sh = (P, c) => P.map(p => [c + p[0], p[1]]);
  const pine = (x, y, s, col) => { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 4; i++) { const w = (26 - i * 5) * s, b = y + (8 + i * 17) * s; ctx.moveTo(x - w, b); ctx.lineTo(x + w * 0.9, b + 2); ctx.lineTo(x + 2 * s, b + 27 * s); ctx.closePath(); } ctx.rect(x - 2 * s, y - 4, 4 * s, 16 * s); ctx.fill(); };
  const fall = { col: '150,226,255',
    paint: g => { DAWN = strip([[0, '#fff3cf'], [0.4, '#ffe0a0'], [1, '#f2b36a']]); g.fillStyle = grad(g, 58, 600, [[0, '#16323f'], [0.6, '#0f2234'], [1, '#0a1526']]); g.fillRect(-120, 40, 1200, 560);
      g.fillStyle = grad(g, -80, 60, [[0, '#0f1f2b'], [0.55, '#24414d'], [1, '#3f6a74']]); g.fillRect(-120, -80, 1200, 140); /* (wet flat rock) */
      g.strokeStyle = 'rgba(8,20,30,.55)'; g.lineWidth = 3; for (const [a, b, c, d] of [[-120, 34, 1080, 30], [-120, -14, 1080, -20]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(480 + i * 92 + (i % 2) * 14, 56); g.lineTo(480 + i * 150, 32); g.moveTo(480 + i * 170 + 40, 31); g.lineTo(480 + i * 250 + 60, -16); g.stroke(); }
      g.fillStyle = 'rgba(170,225,235,.14)'; for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(-90 + i * 77, 44 - (i * 29) % 92, 46 + i % 3 * 18, 3.2, 0, 0, 7); g.fill(); } },
    live: q => { const c = mid(q), l = lightOf(q), press = q.hit ? 1 : ss(q.u) * (1 - q.b), H = mix(90, TOP + 40, q.hit ? 1 : q.u);
      /* half the width of the cleft at height y */
      const gap = y => { const k = clamp((y - FOOT) / (H - FOOT), 0, 1), w0 = 30 * press * (1 - k) * (0.9 + 0.1 * Math.sin(y * 0.05 + q.n * 0.35)), w1 = 104 - 30 * k + 5 * Math.sin(y * 0.031 + q.n * 0.16); return mix(w0, w1, l); };
      ctx.save(); ctx.beginPath(); ctx.rect(-120, FOOT, 1200, 560); ctx.clip();
      poly([[c - 160, FOOT], [c - 160, TOP + 10], [c + 160, TOP + 10], [c + 160, FOOT]], '#0b1c2a');
      if (l > 0) { ctx.save(); ctx.beginPath(); ctx.rect(c - 160, FOOT, 320, TOP - FOOT + 14); ctx.clip(); lay(DAWN, FOOT, TOP + 20, l); ctx.restore(); }
      const Y = []; for (let i = 0; i <= 9; i++) Y.push(FOOT + (TOP + 6 - FOOT) * i / 9);
      for (const s of [-1, 1]) { const out = 156, edge = d => Y.map(y => [c + s * Math.min(out, gap(y) + d), y]); poly([[c + s * out, FOOT]].concat(edge(-1), [[c + s * out, TOP + 6]]), C('#2f6d8c', '#7cc3dc', l)); if (l > 0.02 || press > 0.05) poly(edge(-1).concat(edge(5 + 8 * l).reverse()), C('#8fd0e4', '#ffffff', l)); }
      /* the falling water: long strands, always moving */
      for (const [j, col, al] of [[0, C('#1d4d69', '#4b9cbf', l), 0.8], [1, C('#8cc8dc', '#ffffff', l), 0.55]]) { ctx.save(); ctx.globalAlpha *= al; ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, w = 1.6 + 3.4 * rnd(i + j * 40), L = 80 + 120 * rnd(i * 3 + j), y = TOP + 60 - ((q.n * (8 + 5 * rnd(i * 5 + j)) + rnd(i * 9 + j) * 640) % 640), y1 = Math.min(TOP + 4, y + L), y0 = Math.max(FOOT, y); if (y1 <= y0) continue; const u = rnd(i * 7 + j * 11), at = h => { const g = gap(h); return c + s * (g + 4 + (150 - g) * u); }; ctx.moveTo(at(y0), y0); ctx.lineTo(at((y0 + y1) / 2) + w, (y0 + y1) / 2); ctx.lineTo(at(y1), y1); ctx.lineTo(at((y0 + y1) / 2) - w, (y0 + y1) / 2); ctx.closePath(); } ctx.fill(); ctx.restore(); }
      poly(sh(L_ROCK, c), C('#0d1d2a', '#1b3340', l)); poly(sh(R_ROCK, c), C('#0d1d2a', '#1b3340', l)); L_FACE.forEach((P, i) => poly(sh(P, c), C(i % 2 ? '#173142' : '#1c3b4d', i < 3 ? '#8f7a62' : '#2f4a55', l))); R_FACE.forEach((P, i) => poly(sh(P, c), C(i % 2 ? '#1c3b4d' : '#173142', i < 3 ? '#857058' : '#294450', l)));
      pine(c - 262, 500, 1.1, '#08131c'); pine(c + 214, 520, 0.9, '#08131c'); pine(c - 372, 312, 0.8, '#08131c'); pine(c + 366, 288, 1, '#08131c');
      /* spray at the foot */
      ctx.fillStyle = C('#5f9db2', '#fff4da', l); ctx.globalAlpha *= 0.3 + 0.25 * l; ctx.beginPath(); for (let i = 0; i < 11; i++) { const x = c - 170 + i * 34, r = 15 + 9 * rnd(i) + 3 * Math.sin(q.n * 0.13 + i * 1.7) + 12 * l * Math.abs(i - 5) / 5; ctx.moveTo(x + r, FOOT); ctx.arc(x, FOOT, r, 0, Math.PI); } ctx.fill(); ctx.restore();
      if (l > 0) { ctx.save(); ctx.globalAlpha *= 0.34 * l; poly([[c - 104, FOOT + 2], [c + 104, FOOT + 2], [c + 250, -80], [c - 250, -80]], '#ffdf9c'); ctx.restore(); } } };

  /* ---------- the summit ---------- */
  let DAY = null; const K = 0.56, PEAK = 418, ML = [[0, PEAK], [-26, 372], [-44, 356], [-78, 296], [-112, 272], [-150, 206], [-206, 178], [-262, 118], [-350, 88], [-420, 40]], MR = [[0, PEAK], [20, 384], [52, 350], [74, 300], [120, 262], [146, 214], [214, 168], [250, 126], [340, 92], [430, 40]], RID = [[0, PEAK], [10, 360], [-10, 316], [22, 262], [0, 214], [36, 160], [16, 110], [44, 40]], FOLD = [[[-44, 356], [-24, 300], [-52, 240], [-40, 180], [-96, 110], [-112, 176], [-88, 236]], [[-150, 206], [-128, 150], [-170, 90], [-230, 80], [-206, 150]]], FOLR = [[[52, 350], [44, 290], [80, 230], [62, 170], [110, 100], [140, 150], [108, 236]]];
  const mount = (c, A) => { const sh = (P, c) => P.map(p => [c + p[0] * 0.66, 58 + (p[1] - 58) * K]); poly(sh(ML.concat(RID.slice().reverse()), c), A[0]); poly(sh(MR.concat(RID.slice().reverse()), c), A[1]); for (const P of FOLD) poly(sh(P, c), A[2]); for (const P of FOLR) poly(sh(P, c), A[3]); };
  const sea = (c, y, r, sp, seed, n, col) => { ctx.fillStyle = col; ctx.beginPath(); const D = r * 1.5, off = (n * sp) % (D * 9); for (let i = 0; i < Math.ceil(1400 / D) + 9; i++) { const x = -260 + i * D - off, k = 0.62 + 0.6 * rnd((i % 9) + seed); ctx.moveTo(x + r * k * 1.25, y); ctx.ellipse(x, y, r * k * 1.25, r * k * 0.72, 0, 0, Math.PI); } ctx.rect(-120, 40, 1200, y - 39); ctx.fill(); };
  const summit = { col: '255,214,150',
    paint: g => { DAY = strip([[0, '#fff0c4'], [0.22, '#ffc98a'], [0.5, '#ee8f86'], [0.78, '#8b6aa8'], [1, '#3d4a92']]); g.fillStyle = grad(g, 58, 600, [[0, '#c9767e'], [0.2, '#7a5488'], [0.5, '#343a74'], [1, '#10163c']]); g.fillRect(-120, 40, 1200, 560);
      g.fillStyle = '#dfe6ff'; for (let i = 0; i < 70; i++) { const y = 300 + 290 * rnd(i * 3 + 1); g.globalAlpha = 0.25 + 0.6 * rnd(i) * (y - 280) / 320; g.beginPath(); g.arc(-110 + 1180 * rnd(i * 7 + 2), y, 0.8 + 1.1 * rnd(i * 5), 0, 7); g.fill(); } g.globalAlpha = 1;
      g.fillStyle = grad(g, -80, 58, [[0, '#1d1a36'], [0.6, '#39345a'], [1, '#5d527a']]); g.fillRect(-120, -80, 1200, 138); poly([[-120, 58], [-60, 63], [40, 59], [150, 65], [290, 60], [430, 64], [560, 59], [700, 65], [830, 60], [960, 64], [1080, 58]], '#5d527a', g);
      for (const [x, y, w] of [[-60, 20, 210], [210, -34, 260], [520, 26, 190], [720, -22, 280], [930, 34, 170]]) { poly([[x, y], [x + w * 0.4, y + 9], [x + w, y + 3], [x + w * 0.86, y - 7], [x + w * 0.3, y - 9]], '#453e68', g); g.strokeStyle = 'rgba(20,16,44,.6)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 0.3, y - 9); g.lineTo(x + w * 0.86, y - 7); g.lineTo(x + w, y + 3); g.stroke(); } },
    live: q => { const c = mid(q), l = lightOf(q), lev = q.hit ? mix(150, 40, eo((q.a + 1) / 7)) : mix(252, 150, ss(q.u)), dim = 1 - 0.45 * q.b;
      ctx.save(); ctx.beginPath(); ctx.rect(-120, 59, 1200, 560); ctx.clip(); lay(DAY, 58, 600, l);
      /* a star falls now and then, far away */
      if (!q.hit) for (let i = 0; i < 2; i++) { const T = 46, t = (q.n + i * 23) % T, w = Math.floor((q.n + i * 23) / T), u = t / 20; if (u >= 1) continue; const x = 60 + 840 * rnd(w * 3 + i), y = 560 - 60 * rnd(w * 5 + i), X = x - 130 * u, Y = y - 92 * u, a = Math.sin(Math.PI * u); ctx.save(); ctx.globalAlpha *= a; poly([[X, Y], [X + 62 * a, Y + 45 * a], [X + 1.6, Y + 2.4]], '#eaf2ff'); ctx.restore(); }
      mount(c, ['#2b3566', '#1c2450', '#222b5a', '#151b42']);
      ctx.save(); ctx.beginPath(); ctx.moveTo(c - 460, 640); ctx.lineTo(c - 460, lev + 26); for (let i = 1; i <= 12; i++) ctx.lineTo(c - 460 + i * 76, lev + (i % 2 ? -12 : 14) + 8 * rnd(i)); ctx.lineTo(c + 460, 640); ctx.closePath(); ctx.clip(); mount(c, [C(C6(dim), '#ffe3ac', l), C('#8a4a72', '#c9667a', l), C('#b9606c', '#f7b27c', l), C('#6a3a66', '#9c4c74', l)]); ctx.restore();
      sea(c, 92, 34, 0.16, 3, q.n, C('#4a4a80', '#f3b7a0', l)); sea(c, 76, 28, 0.3, 7, q.n, C('#6b6296', '#ffdcb8', l)); sea(c, 62, 22, 0.5, 11, q.n, C('#8c80ae', '#fff3dc', l)); ctx.restore();
      if (l > 0) { ctx.save(); ctx.globalAlpha *= 0.26 * l; poly([[-120, 58], [1080, 58], [1080, -80], [-120, -80]], '#ffc48c'); ctx.restore(); } } };
  const C6 = d => '#' + [226, 134, 116].map(v => Math.round(v * d).toString(16).padStart(2, '0')).join('');
  DRAMA.add('brawler', { tLv3: fall, tLv3Air: summit }); }
