'use strict';
/* Leo's Lv3 worlds (js/looks/spec/drama.js). Black, slate and a little yellow: always darker and quieter than the dragon.
   The Thunder Dragon Descends: his palace in the storm, a black hall open to the sky, a stair to the throne. The columns take light one after another, all go out in the held breath; at the last blow the whole sky behind the hall lights up slate-white and columns, man and dragon stand in front of it.
   Sky Thunder Dragon: a black terrace over the clouds, in the eye of the storm. Rings of cloud turn round him; lightning climbs in them from ring to ring, and at the last blow the eye opens. */
{ const G = (g, y0, y1, S) => { const q = g.createLinearGradient(0, y0, 0, y1); for (const [k, c] of S) q.addColorStop(k, c); return q; };
  const { ss, mix, clamp } = LK, YE = '#ffd21a', al = (a, fn) => { if (a <= .01) return; const o = ctx.globalAlpha; ctx.globalAlpha = o * Math.min(1, a); fn(); ctx.globalAlpha = o; };
  const fade = (q, lo) => q.a < 0 ? 0 : q.a < 16 ? 1 : mix(1, lo, ss((q.a - 16) / 24));
  /* guarded or missed: after the last blow it stays as dark as the held breath */
  const br = q => q.a < 0 && q.t > q.T ? 1 : q.b, thin = q => clamp((q.k - .6) / .4, 0, 1);
  const floor = (g, top, seam) => { g.fillStyle = G(g, -80, top, [[0, '#040406'], [1, '#1d2129']]); g.fillRect(-120, -80, 1200, 80 + top); g.strokeStyle = seam; g.lineWidth = 2; g.beginPath(); for (let i = -8; i <= 8; i++) { g.moveTo(480 + i * 78, top); g.lineTo(480 + i * 205, -80); } for (const y of [top - 9, top - 25, top - 52, top - 96]) { g.moveTo(-120, y); g.lineTo(1080, y); } g.stroke(); };
  const RID = [[-120, 150], [0, 190], [90, 140], [220, 210], [330, 150], [470, 180], [610, 140], [740, 220], [850, 150], [980, 200], [1080, 150]], hall = g => { g.fillStyle = G(g, 60, 480, [[0, '#39424f'], [.5, '#222935'], [1, '#12161e']]); g.fillRect(-120, 40, 1200, 560); g.fillStyle = '#1a202a'; g.beginPath(); g.moveTo(-120, 60); for (const [x, y] of RID) g.lineTo(x, y); g.lineTo(1080, 60); g.fill(); floor(g, 62, 'rgba(255,210,26,.16)'); };
  const COL = [172, 262, 372, 510];
  const throne = q => { const A = ctx, X = clamp(q.fx + q.d * 96, 170, 790), hit = q.hit, w = fade(q, .3);
    A.save(); A.beginPath(); A.rect(-120, 61, 1200, 560); A.clip();
    /* the sky behind the hall */
    al(w, () => { A.fillStyle = '#7f8b9f'; A.fillRect(-120, 60, 1200, 400); A.fillStyle = '#5d697d'; A.beginPath(); A.moveTo(-120, 60); for (const [x, y] of RID) A.lineTo(x, y); A.lineTo(1080, 60); A.fill(); A.fillStyle = '#4b566a'; A.beginPath(); A.moveTo(-120, 460); for (let i = 0; i <= 12; i++) A.lineTo(-120 + i * 100, 330 + (i % 2) * 38 - LK.rnd(i + 3) * 46); A.lineTo(1080, 460); A.fill(); });
    A.strokeStyle = hit ? 'rgba(235,240,248,.5)' : 'rgba(150,165,185,.22)'; A.lineWidth = 1.6; A.beginPath(); for (let i = 0; i < 34; i++) { const x = (i * 137) % 1240 - 130, y = 440 - ((q.n * 15 + i * 83) % 400); A.moveTo(x, y); A.lineTo(x - 7, y - 40); } A.stroke();
    /* the throne: a stepped black back, one yellow edge; the stair in front of it */
    const T = [[-74, 60], [-74, 214], [-54, 214], [-54, 268], [-30, 268], [-30, 316], [0, 344], [30, 316], [30, 268], [54, 268], [54, 214], [74, 214], [74, 60]]; A.fillStyle = '#07080b'; A.beginPath(); T.forEach((p, i) => i ? A.lineTo(X + p[0], p[1]) : A.moveTo(X + p[0], p[1])); A.fill(); A.lineJoin = 'miter'; al(hit ? 1 : .34 + .5 * q.b, () => { A.strokeStyle = YE; A.lineWidth = 3; A.stroke(); }); A.lineJoin = 'round';
    for (let i = 0; i < 4; i++) { const h = 132 - i * 23, W = 92 + i * 22; A.fillStyle = ['#101319', '#0d0f14', '#0a0c10', '#07080b'][i]; A.fillRect(X - W, 60, 2 * W, h - 60 + 14); al(hit ? .95 : .3, () => { A.fillStyle = YE; A.fillRect(X - W, h + 12, 2 * W, 2); }); }
    /* columns */
    A.fillStyle = '#07080b'; A.fillRect(-120, 402, 1200, 220); COL.forEach((c, i) => { const W = 17 + i * 5; for (const s of [-1, 1]) { const x = X + s * c; A.fillStyle = '#07080b'; A.fillRect(x - W, 60, 2 * W, 360); A.fillRect(x - W - 9, 60, 2 * W + 18, 16); A.fillRect(x - W - 9, 386, 2 * W + 18, 20); } });
    al(hit ? 1 : .28, () => { A.fillStyle = YE; A.fillRect(-120, 404, 1200, 3); });
    COL.forEach((c, i) => { const k = hit ? 1 : (.12 + .88 * ss(q.u * 5.2 - (3 - i))) * (1 - .92 * br(q)), W = 17 + i * 5; al(k, () => { A.fillStyle = YE; A.beginPath(); for (const s of [-1, 1]) { const x = X + s * c; A.rect(s > 0 ? x - W : x + W - 7 - i, 76, 7 + i, 310); A.rect(x - W - 4, 88, 2 * W + 8, 7); A.rect(x - W - 4, 364, 2 * W + 8, 7); } A.fill(); }); }); A.restore();
    /* what of it lies in the polished floor */
    al(hit ? .5 * w : .1 + .2 * q.u * (1 - br(q)), () => { A.fillStyle = YE; A.beginPath(); COL.forEach((c, i) => { const W = 17 + i * 5; for (const s of [-1, 1]) { const x = X + s * (c - W), z = s * 26; A.moveTo(x - 2, 60); A.lineTo(x + 2, 60); A.lineTo(x + z + 3, -30); A.lineTo(x + z - 3, -30); } }); A.fill(); }); al(.32 * w, () => { A.fillStyle = '#c3ccd8'; A.beginPath(); A.moveTo(X - 150, 62); A.lineTo(X + 150, 62); A.lineTo(X + 330, -80); A.lineTo(X - 330, -80); A.fill(); }); };

  const sky = g => { g.fillStyle = G(g, 40, 600, [[0, '#2a323e'], [.5, '#171c25'], [1, '#0b0e14']]); g.fillRect(-120, 40, 1200, 560); floor(g, 40, 'rgba(255,210,26,.14)'); g.fillStyle = '#07080b'; g.fillRect(-120, 36, 1200, 8); g.fillStyle = 'rgba(255,210,26,.55)'; g.fillRect(-120, 43, 1200, 2.5); };
  /* a ring of cloud seen from inside: rolls along an ellipse, everything under it filled */
  const RING = [[428, 232, 44, 24], [352, 322, 58, 34], [268, 430, 72, 46], [176, 560, 84, 58]];
  const eye = q => { const A = ctx, X = clamp(q.fx + q.d * 80, 220, 740), hit = q.hit, w = fade(q, .3), op = hit ? ss((q.a + 5) / 9) : 0;
    A.save(); A.beginPath(); A.rect(-120, 45, 1200, 580); A.clip();
    const C0 = ['#0d1118', '#121720', '#181e29', '#1f2733'], C1 = ['#3b4656', '#4c586a', '#5f6c80', '#76849a'];
    A.fillStyle = '#10141c'; A.fillRect(-120, 45, 1200, 580);
    /* the eye itself */
    const ex = mix(128 + 20 * q.b, 250, op), ey = mix(24 + 5 * q.b, 62, op); [[1.75, 1.9, hit ? '#6d7a8e' : '#1c232e'], [1.36, 1.42, hit ? '#a3aebd' : '#2c3542'], [1, 1, hit ? '#f4f7fb' : q.b > .3 ? '#9aa6b8' : '#5d697b']].forEach(([kx, ky, col], j) => { A.fillStyle = col; A.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832 + q.n * .004 * (j + 1), x = X + Math.cos(a) * ex * kx * .8, y = 452 + Math.sin(a) * ey * ky * .72, rr = ex * kx * (.26 + .12 * LK.rnd(k + j * 17)); A.moveTo(x + rr, y); A.ellipse(x, y, rr, rr * .3, 0, 0, 6.2832); } A.fill(); A.beginPath(); A.ellipse(X, 452, ex * kx * .84, ey * ky * .8, 0, 0, 7); A.fill(); });
    RING.forEach(([y, rx, ry, rr], i) => { const lit = hit ? w : clamp(q.u * 4.6 - (3 - i), 0, 1) * (1 - .9 * br(q)), sp = q.n * .0032 * (1.5 - i * .24), n = 10, yy = y - op * 6 * (4 - i), P = []; for (let k = 0; k <= n; k++) { const a = Math.PI + (k + (sp * n / 3.1416 % 1)) / n * Math.PI; P.push([X + Math.cos(a) * rx * 1.12, yy + Math.sin(a) * ry, rr * (.4 + .95 * LK.rnd(((k - Math.floor(sp * n / 3.1416)) % 31 + 31) % 31 + i * 7))]); }
      const edge = () => { A.moveTo(P[0][0], P[0][1]); for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k], dx = b[0] - a[0], h = a[2] * .62; A.bezierCurveTo(a[0] + dx * .06, a[1] + h, a[0] + dx * .62, b[1] + h * .9, b[0], b[1]); } }, L = P[0], R = P[P.length - 1], low = Math.max(40, yy - 135);
      A.fillStyle = hit && w > .5 ? C1[i] : C0[i]; A.beginPath(); edge(); A.lineTo(1100, R[1]); A.lineTo(1100, low); A.lineTo(-140, low); A.lineTo(-140, L[1]); A.lineTo(L[0], L[1]); A.fill(); al(Math.max(.22, lit) * thin(q), () => { A.strokeStyle = hit ? '#e9eef5' : lit > .02 ? YE : '#4a5566'; A.lineWidth = 3 + i * .7; A.beginPath(); edge(); A.stroke(); }); });
    al(.3 * w + .1 * q.b, () => { A.fillStyle = '#dfe6ef'; A.beginPath(); A.moveTo(X - ex * .7, 452); A.lineTo(X + ex * .7, 452); A.lineTo(X + ex * 1.05, 45); A.lineTo(X - ex * 1.05, 45); A.fill(); });
    /* the sea of cloud beyond the edge */
    A.fillStyle = hit ? '#94a1b4' : '#2b3441'; A.beginPath(); for (let i = 0; i < 11; i++) { const x = -140 + ((i * 121 + q.n * .5) % 1331), r = 42 + 18 * LK.rnd(i); A.moveTo(x + r * 1.7, 48); A.ellipse(x, 48, r * 1.7, r * .5, 0, 0, 7); } A.fill(); A.restore();
    al(.3 * w, () => { A.fillStyle = '#c3ccd8'; A.beginPath(); A.moveTo(X - 230, 42); A.lineTo(X + 230, 42); A.lineTo(X + 420, -80); A.lineTo(X - 420, -80); A.fill(); }); };
  DRAMA.add('kourai', { koLv3: { col: '255,210,26', paint: hall, live: throne }, koLv3Air: { col: '255,210,26', paint: sky, live: eye } }); }
