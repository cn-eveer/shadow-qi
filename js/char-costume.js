'use strict';
/* ================= 1.7.7: costume pieces of each fighter's own (DRAWING ONLY) =================
   Stage 2 of POSE_CONCEPT.md ("見た目と衣装"). Each fighter gets pieces that nobody else wears, drawn on top of the existing body in the model's own space (x forward, y up):
   Kuro's long scarf and vambraces · Tetsu's trailing sash · Mei's hair ribbons and waist tassels · Lyra's runes · Aldric's halo and gilded edges · Kappa's reed skirt and cucumber
   · Jesse's sheriff star and hat feather · Tanaka's ID badge · Hohen's goggles and vial belt · Kagura's obi and white ribbon · Mirai's visor and light lines.
   Nothing here touches a hit box or a frame: it is only ever drawn. */
const CO_T = () => globalT;
function coRibbon(p, len, w, col, ph, amp, up) { // a streamer that trails back from p (x is forward, so it goes to -x), thinning to a point and waving
  ctx.fillStyle = col; const n = 7, top = [], bot = [];
  for (let i = 0; i <= n; i++) { const k = i / n, x = p[0] - k * len, y = p[1] + (up || 0) * k + Math.sin(CO_T() * 0.13 + ph + k * 3.2) * amp * k, ww = w * (1 - k * 0.85) / 2; top.push([x, y + ww]); bot.push([x, y - ww]); }
  ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]); for (const q of top) ctx.lineTo(q[0], q[1]); for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]); ctx.closePath(); ctx.fill();
}
function coHead(J, fn) { const td = J.td; ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(-Math.atan2(td[0], td[1])); try { fn(); } finally { ctx.restore(); } }
const coMid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

// ---- colours: each fighter gets a scheme nobody else shares (applied once; the drawers read CHARS[key].colors every frame)
Object.assign(CHARS.ninja.colors, { cloth: '#1d1d26', back: '#101016', dark: '#08080c', wrap: '#3a3a48', glove: '#101015' });                                   // Kuro: true black, not navy
Object.assign(CHARS.brawler.colors, { vest: '#b3322a', vestB: '#8a231d', pantsB: '#1e2029', sash: '#e0a82e' });                                           // Tetsu: a red vest over bare chest, gold sash
Object.assign(CHARS.staff.colors, { jacket: '#2f6fb0', jacketB: '#1f4f86', pants: '#e8e2d0', pantsB: '#c4bda8' });                                        // Mei: a blue jacket with gold trim, cream trousers
Object.assign(CHARS.gunman.colors, { coat: '#8a4b2f', coatB: '#6a3822', vest: '#2b2118', hat: '#b08a54', hatB: '#8a6a3c' });                             // Jesse: a rust duster and a pale hat
Object.assign(CHARS.salary.colors, { suit: '#6b7488', suitB: '#4f586b' });                                                                                 // Tanaka: a lighter steel-grey suit
Object.assign(CHARS.kagu.colors, { kimono: '#2d3f86', hakama: '#5a1f24', obi: '#9d2430' });                                                                // Kagura: indigo jacket, wine hakama, crimson obi
function coPanel(x0, y0, w0, y1, w1, col, edge, sw) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0 - w0, y0); ctx.lineTo(x0 + w0, y0); ctx.lineTo(x0 + w1 + sw, y1); ctx.lineTo(x0 - w1 + sw, y1); ctx.closePath(); ctx.fill(); if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0 - w1 + sw, y1); ctx.lineTo(x0 + w1 + sw, y1); ctx.stroke(); } }
const COSTUME = {
  ninja(J) { { const h = J.hip; coPanel(h[0], h[1] + 2, 8, h[1] - 15, 12, '#1d1d26', '#3a3a48', Math.sin(CO_T() * 0.09) * 2); } // a scarf that is far too long, and steel vambraces on both forearms
    coRibbon([J.sh[0] - 4, J.sh[1] + 5], 58, 8, '#dd3a52', 0, 7, -4); coRibbon([J.sh[0] - 4, J.sh[1] + 3], 40, 6, '#a82a3e', 1.7, 6, -9);
    for (const [e, h] of [[J.e1, J.h1], [J.e2, J.h2]]) seg(coMid(e, h, 0.35), coMid(e, h, 0.82), 9.5, '#8d97b0'), seg(coMid(e, h, 0.4), coMid(e, h, 0.78), 3.2, '#d3d9e8');
  },
  brawler(J) { // a long red sash knotted at the hip, its ends flying
    const p = [J.hip[0] - 6, J.hip[1] + 6]; coRibbon(p, 44, 9, '#e0a82e', 0.4, 6, -8); coRibbon([p[0], p[1] - 3], 32, 8, '#b07d18', 2.1, 5, -14);
    dot(p, 4.6, '#8a5f10'); for (const k of [J.k1, J.k2]) { const f = k === J.k1 ? J.f1 : J.f2; seg(coMid(k, f, 0.35), coMid(k, f, 0.85), 11, '#e6dfcb'); } // the knot
  },
  staff(J) { { const h = J.hip; coPanel(h[0] + 3, h[1] + 2, 6, h[1] - 22, 8, '#1f4f86', '#f2c14e', Math.sin(CO_T() * 0.09) * 2); } // two long hair ribbons from the buns, a gold-tasselled sash at the hip
    coHead(J, () => { coRibbon([-3, 17], 40, 6, '#f2c14e', 0.5, 6, -6); coRibbon([-5, 11], 34, 5, '#c8322d', 2.3, 6, -10); });
    const b = J.hip; for (const dx of [-3, 4]) { seg([b[0] + dx, b[1] + 4], [b[0] + dx, b[1] - 14], 1.8, '#f2c14e'); dot([b[0] + dx, b[1] - 16], 3, '#f2c14e'); }
  },
  psychic(J) { for (const [e, h] of [[J.e1, J.h1], [J.e2, J.h2]]) { const d = [h[0] - e[0], h[1] - e[1]], L = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / L, d[0] / L], m = coMid(e, h, 0.25); ctx.fillStyle = '#4d2a72'; ctx.beginPath(); ctx.moveTo(m[0] + n[0] * 4, m[1] + n[1] * 4); ctx.lineTo(h[0] + n[0] * 11, h[1] + n[1] * 11); ctx.lineTo(h[0] - n[0] * 11, h[1] - n[1] * 11); ctx.lineTo(m[0] - n[0] * 4, m[1] - n[1] * 4); ctx.closePath(); ctx.fill(); seg([h[0] + n[0] * 11, h[1] + n[1] * 11], [h[0] - n[0] * 11, h[1] - n[1] * 11], 2, '#f4c6f0'); } // three runes turning round her, a lit hem
    const c = coMid(J.hip, J.sh, 0.4), t = CO_T() * 0.05; for (let i = 0; i < 3; i++) { const a = t + i * 2.094; dot([c[0] + Math.cos(a) * 30, c[1] + Math.sin(a) * 9], 2.8, '#f4c6f0'); seg([c[0] + Math.cos(a) * 30 - 3, c[1] + Math.sin(a) * 9], [c[0] + Math.cos(a) * 30 + 3, c[1] + Math.sin(a) * 9], 1.2, '#7a3bb0'); }
    const lowY = Math.min(J.k1[1], J.k2[1], J.f1[1], J.f2[1]) + 4; seg([J.hip[0] - 22, lowY], [J.hip[0] + 22, lowY], 2.4, '#f4c6f0');
  },
  paladin(J) { { const h = J.hip; coPanel(h[0] + 3, h[1] + 3, 13, h[1] - 17, 16, '#98a2b0', '#e8c25a', 0); coPanel(h[0] - 5, h[1] + 3, 9, h[1] - 14, 11, '#5c6675', '#e8c25a', 0); } // a thin gold halo behind the helm, and gilded rivets along the shoulders
    coHead(J, () => { ctx.strokeStyle = '#e8c25a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(-4, 2, 19, Math.PI * 0.2, Math.PI * 0.95); ctx.stroke(); });
    for (const s of [J.s1, J.s2]) { dot([s[0], s[1] + 2], 2.2, '#e8c25a'); dot([s[0] + 3, s[1] - 1], 1.6, '#e8c25a'); }
  },
  kappa(J) { // a skirt of river reeds and a cucumber on a string
    const p = [J.hip[0], J.hip[1] - 2]; ctx.strokeStyle = '#c9b45a'; ctx.lineWidth = 2.2; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(p[0] + i * 3.4, p[1]); ctx.lineTo(p[0] + i * 4.4 + Math.sin(CO_T() * 0.1 + i) * 1.5, p[1] - 15 - (i % 2 ? 3 : 0)); ctx.stroke(); }
    seg([p[0] + 8, p[1]], [p[0] + 9, p[1] - 6], 1.2, '#6b4a2b'); ctx.fillStyle = '#4fa14a'; ctx.beginPath(); ctx.ellipse(p[0] + 9, p[1] - 12, 3, 7, 0.1, 0, Math.PI * 2); ctx.fill(); dot([p[0] + 9, p[1] - 9], 0.9, '#2f6a2c');
  },
  gunman(J) { for (const [k, f] of [[J.hip, J.k1], [J.hip, J.k2]]) { seg(coMid(k, f, 0.12), coMid(k, f, 0.95), 12.5, '#5a3a22'); for (let i = 0; i < 4; i++) { const q = coMid(k, f, 0.3 + i * 0.2); seg([q[0] + 6, q[1]], [q[0] + 8, q[1] - 5], 1.4, '#3a2412'); } } // a sheriff's star on the vest and a red feather in the hat band
    const c = coMid(J.hip, J.sh, 0.62); ctx.fillStyle = '#f2d36b'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.8 : 6; ctx.lineTo(c[0] + Math.cos(a) * r + 5, c[1] + Math.sin(a) * r); } ctx.closePath(); ctx.fill();
    coHead(J, () => { ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-8, 10); ctx.quadraticCurveTo(-18, 22, -13, 30); ctx.stroke(); ctx.strokeStyle = '#e8e0d0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-8, 10); ctx.quadraticCurveTo(-16, 20, -13, 28); ctx.stroke(); });
  },
  salary(J) { { const h = J.hip; coPanel(h[0] + 4, h[1] + 4, 8, h[1] - 20, 10, '#6b7488', '#4f586b', Math.sin(CO_T() * 0.09) * 2); coPanel(h[0] - 6, h[1] + 4, 8, h[1] - 18, 10, '#4f586b', '#3a4152', -Math.sin(CO_T() * 0.09) * 2); } // an ID badge on a lanyard, a pen in the shirt pocket
    const a = [J.sh[0] + 1, J.sh[1] - 2], c = coMid(J.hip, J.sh, 0.58); seg(a, [c[0] + 3, c[1] + 6], 1.4, '#2f7dd0'); ctx.fillStyle = '#f4f7fb'; ctx.fillRect(c[0] + 0, c[1] - 6, 8, 11); ctx.fillStyle = '#2f7dd0'; ctx.fillRect(c[0] + 0, c[1] + 1, 8, 4); dot([c[0] + 4, c[1] - 2], 1.7, '#8a6a4a');
    seg([c[0] - 8, c[1] + 3], [c[0] - 8, c[1] + 10], 1.4, '#c0392b');
  },
  alchemist(J) { { const h = J.hip, y1 = Math.min(J.f1[1], J.f2[1]) + 10; ctx.globalAlpha = 0.94; coPanel(h[0] - 2, h[1] + 4, 11, y1, 16, '#f4f6f8', '#d4d9de', Math.sin(CO_T() * 0.09) * 2 - 4); ctx.globalAlpha = 1; } // goggles pushed up on the forehead, and a belt of glowing vials
    coHead(J, () => { ctx.strokeStyle = '#6b5a3a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-11, 11); ctx.lineTo(11, 11); ctx.stroke(); for (const x of [-4, 5]) { dot([x, 13], 4.2, '#7a6a4a'); dot([x, 13], 2.8, '#8fe8f4'); } });
    const b = J.hip, cols = ['#7ef08a', '#ff7a7a', '#8fb4ff']; for (let i = 0; i < 3; i++) { const x = b[0] - 8 + i * 7, y = b[1] - 1, glow = 0.55 + Math.sin(CO_T() * 0.08 + i * 2) * 0.25; seg([x, y + 5], [x, y - 5], 4.2, '#d9e8ee'); ctx.globalAlpha = glow; seg([x, y + 2], [x, y - 4], 3, cols[i]); ctx.globalAlpha = 1; dot([x, y + 6], 1.6, '#8a6a4a'); }
  },
  kagu(J) { for (const [k, f] of [[J.hip, J.k1], [J.k1, J.f1], [J.hip, J.k2], [J.k2, J.f2]]) seg(coMid(k, f, 0.05), coMid(k, f, 0.92), k === J.hip ? 16 : 14, '#5a1f24'); // a red obi with long trailing ends marked with flames, and a white ribbon in her ponytail
    const p = [J.hip[0] - 3, J.hip[1] + 8]; seg([p[0] - 3, p[1]], [p[0] + 12, p[1]], 7, '#b32a2a'); coRibbon([p[0] - 4, p[1]], 38, 9, '#d6402e', 0.8, 6, -10); coRibbon([p[0] - 4, p[1] - 2], 28, 8, '#8f1f1f', 2.4, 5, -16);
    dot([p[0] - 18 + Math.sin(CO_T() * 0.13 + 1.6) * 1, p[1] - 5], 2, '#ffb347');
    coHead(J, () => { coRibbon([-9, 5], 24, 4, '#f4f1ea', 1.1, 5, -8); });
  },
  mirai(J) { for (const sg of [1, -1]) { const b = coMid(J.hip, J.sh, 0.85); ctx.fillStyle = sg > 0 ? '#58e0ff' : '#f0a8c8'; ctx.beginPath(); ctx.moveTo(b[0] - 3, b[1]); ctx.lineTo(b[0] - 26, b[1] + 6 * sg + 8); ctx.lineTo(b[0] - 20, b[1] + 2 * sg - 4); ctx.lineTo(b[0] - 5, b[1] - 3); ctx.closePath(); ctx.fill(); } // a glowing visor, light lines down the suit and a ring of light at the waist
    coHead(J, () => { ctx.globalAlpha = 0.85; seg([2, 2], [12, 1.4], 4.4, '#7ef0ff'); ctx.globalAlpha = 1; seg([3, 2], [11, 1.4], 1.4, '#ffffff'); });
    const a = coMid(J.hip, J.sh, 0.1), b = coMid(J.hip, J.sh, 0.95); ctx.globalAlpha = 0.9; seg([a[0] + 5, a[1]], [b[0] + 5, b[1]], 1.6, '#7ef0ff'); seg([a[0] - 5, a[1]], [b[0] - 5, b[1]], 1.6, '#ff9ad9');
    const w = coMid(J.hip, J.sh, 0.3); ctx.strokeStyle = '#ff9ad9'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(w[0], w[1], 11, 3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
  },
};
for (const key of Object.keys(COSTUME)) { const orig = DRAWERS[key]; if (!orig) continue; DRAWERS[key] = (J, C, o) => { orig(J, C, o); if (o && (o.flash)) return; ctx.save(); try { COSTUME[key](J, C, o || {}); } finally { ctx.restore(); } }; }
