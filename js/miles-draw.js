'use strict';
/* ================= Miles: how he is drawn (1.7.13) =================
   A tall lean sprinter: a white and sky-blue track jacket with a bright orange racing stripe, short golden spiky hair with goggles pushed up on the forehead (no scarf, no mask, no headband),
   and winged running shoes whose soles glow. A runner's arms, not a fighter's guard. While he runs a line his body fades to a thin streak (f.mlAlpha, set in miles-style.js);
   the streak itself and the ghost at the start of the run are drawn in the world, by miles-style.js. */
const ML_DEF = CHARS.miles.colors;
function drawMiles(J, C0, o) {
  const f = NF.cur, c = nfPal(C0, ML_DEF), t = globalT, td = J.td, n = [td[1], -td[0]], sk = c.skin, sh = NF.shade, hexA = NF.hexA;
  const live = f && f.key === 'miles' && !o.flash && !o.ghost, run = live ? Math.min(1, Math.abs(f.vx || 0) / 4) : 0;
  if (live && f.mlAlpha != null) ctx.globalAlpha *= f.mlAlpha; // (the body fades while he runs a line)
  const up = (p, dd, k) => [p[0] + td[0] * dd + n[0] * k, p[1] + td[1] * dd + n[1] * k];
  const shoe = (k, fo, col) => { seg(mid(k, fo, 0.3), fo, 12, col); foot(k, fo, 11, 8, col); seg(mid(k, fo, 0.2), mid(k, fo, 0.36), 13, c.stripe);
    const a = mid(k, fo, 0.74), w = 1 + (live ? Math.min(1, Math.abs(f.vx || 0) / 4) : 0) * 0.6; // (the wings: three feathers swept back from the ankle, longer when he runs)
    for (let i = 0; i < 3; i++) seg(a, [a[0] - (13 + i * 6) * w, a[1] - 6 - i * 5.5], 4 - i * 0.7, i === 1 ? c.accent : '#ffffff');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; seg([fo[0] - 9, fo[1] + 6.5], [fo[0] + 13, fo[1] + 6.5], 4.5, hexA(c.accent, 0.85)); ctx.restore()
    if (live && f.kAwake > 0) { // Top Pace: ONLY the boots change — the soles blaze, with halos, a pulse and a few sparks and flames (a flash burst when it starts)
      const pul = 0.65 + 0.35 * Math.sin(t * 0.4), age = 600 - f.kAwake, sx = fo[0] + 2, sy = fo[1] + 6; ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const R = 34 + 8 * pul, gr = ctx.createRadialGradient(sx, sy, 2, sx, sy, R); gr.addColorStop(0, `rgba(255,255,255,${0.95 * pul})`); gr.addColorStop(0.3, `rgba(150,245,255,${0.65 * pul})`); gr.addColorStop(1, 'rgba(60,200,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(sx, sy, R, 0, 7); ctx.fill();
      seg([fo[0] - 12, fo[1] + 6.5], [fo[0] + 16, fo[1] + 6.5], 7, `rgba(255,255,255,${0.9 * pul})`);
      ctx.strokeStyle = `rgba(190,250,255,${0.55 * pul})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, 18 + 5 * pul, 0, 7); ctx.stroke();
      for (let i = 0; i < 4; i++) { const ph = (t * 0.18 + i * 0.25) % 1, an = -Math.PI * 0.75 + Math.sin(t * 0.5 + i * 2.1) * 0.7, L2 = 10 + 22 * ph; ctx.strokeStyle = i % 2 ? `rgba(255,225,140,${0.85 * (1 - ph)})` : `rgba(190,250,255,${0.9 * (1 - ph)})`; ctx.lineWidth = 3 - 2 * ph; ctx.beginPath(); ctx.moveTo(sx - 6, sy); ctx.lineTo(sx - 6 + Math.cos(an) * L2, sy + Math.sin(an) * L2); ctx.stroke(); }
      if (age < 18) { const q = age / 18; ctx.strokeStyle = `rgba(255,255,255,${0.9 * (1 - q)})`; ctx.lineWidth = 6 * (1 - q) + 1; ctx.beginPath(); ctx.arc(sx, sy, 10 + q * 70, 0, 7); ctx.stroke(); ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - q)})`; ctx.beginPath(); ctx.arc(sx, sy, 24 * (1 - q) + 6, 0, 7); ctx.fill(); }
      ctx.restore(); } };
  const leg = (hip, k, fo, col) => { seg(hip, k, 10.5, col); seg(k, fo, 9, col); seg(mid(hip, k, 0.18), mid(hip, k, 0.9), 3.4, c.stripe); };
  const arm = (e, h, col) => { seg(mid(J.sh, e, 0.05), e, 10, col); seg(mid(J.sh, e, 0.2), mid(J.sh, e, 0.9), 3.4, c.stripe); seg(e, h, 9, col); seg(mid(e, h, 0.6), h, 11, c.glove); dot(h, 5, c.glove); };
  leg(J.hip, J.k2, J.f2, sh(c.bottom, -18)); shoe(J.k2, J.f2, sh(c.shoe, -22));
  arm(J.e2, J.h2, sh(c.top, -20));
  seg(J.hip, J.sh, 24, c.top);
  seg(up(J.hip, 2, 0), up(J.sh, -4, 0), 5.5, c.stripe); seg(up(J.sh, -2, 10), up(J.sh, -2, -10), 9, c.bottom); // (the racing stripe down the jacket, a sky-blue yoke over the shoulders)
  seg(up(J.hip, 3, 9), up(J.hip, 3, -9), 8, c.bottom);
  seg(J.sh, J.head, 8, sk);
  ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(-Math.atan2(td[0], td[1])); ctx.scale(1.12, 1.12);
  dot([0, 0], 11.5, sk);
  ctx.fillStyle = c.hair; ctx.beginPath(); ctx.arc(0, 1, 12.2, Math.PI * 0.05, Math.PI * 1.15); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 5; k++) { const bx = 8 - k * 4.4, lift = 9 + (k % 2) * 4 + (live ? run * 2 : 0); ctx.beginPath(); ctx.moveTo(bx + 3.4, 9.5); ctx.lineTo(bx - 5 - run * 3, 9.5 + lift); ctx.lineTo(bx - 2.6, 8.4); ctx.closePath(); ctx.fill(); } // (short spiky hair, swept back)
  seg([-11.5, 5.2], [11.5, 5.6], 3, '#2c3a4a'); dot([5.4, 9.2], 5.6, '#2c3a4a'); dot([5.4, 9.2], 4, '#7fe3ff'); dot([4, 10.4], 1.3, '#ffffff'); // (goggles pushed up on the forehead: strap, rim, lens, a glint)
  { const hurt = f && (f.state === 'hitstun' || f.state === 'knock' || f.state === 'stunned'), shout = f && f.state === 'attack';
    dot([6.6, -0.2], 3.4, '#ffffff'); dot([7.4, -0.3], 2.1, '#2a5a9a'); dot([7.8, -0.3], 1.1, '#101820'); seg([3.4, hurt ? 2.6 : 3.8], [9.6, hurt ? 4 : 3.4], 1.2, c.hair);
    if (hurt || shout) { ctx.fillStyle = '#a0505a'; ctx.beginPath(); ctx.ellipse(7, -5, 2.1, shout ? 1.7 : 2.3, 0, 0, Math.PI * 2); ctx.fill(); } else seg([5.6, -5], [8.6, -4.6], 1, '#a0505a'); }
  ctx.restore();
  leg(J.hip, J.k1, J.f1, c.bottom); shoe(J.k1, J.f1, c.shoe);
  arm(J.e1, J.h1, c.top);
}
DRAWERS.miles = drawMiles;
NF_DEF.miles = CHARS.miles.colors;
