'use strict';
/* ================= 1.7.7: costume pieces of each fighter's own (DRAWING ONLY) =================
   Stage 2 of POSE_CONCEPT.md ("見た目と衣装"). Each fighter gets pieces that nobody else wears, drawn on top of the existing body in the model's own space (x forward, y up):
   Kuro's long scarf and vambraces · Tetsu's trailing sash · Mei's hair ribbons and waist tassels · Lyra's runes · Aldric's halo and gilded edges · Kappa's reed skirt and cucumber
   · Jesse's sheriff star and hat feather · Tanaka's ID badge · Hohen's vial belt · Kagura's obi and white ribbon · Mirai's visor and light lines.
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
// the mirror (second palette): every fighter whose first palette moved gets a second one that is clearly another colour family
Object.assign(CHARS.ninja.altColors, { cloth: '#dfe3ee', back: '#b4bacb', dark: '#8a91a8', wrap: '#f4f5fa', glove: '#9aa1b6', accent: '#2a6bd8', metal: '#d9b45a' });  // Kuro: a white-silver shinobi with a blue scarf
Object.assign(CHARS.brawler.altColors, { vest: '#2f7d5c', vestB: '#235c44', pants: '#2b3652', pantsB: '#1c2439', band: '#2a5290', sash: '#e8e2d0', bead: '#2a3f6a' });  // Tetsu: a green vest, a cream sash
Object.assign(CHARS.staff.altColors, { jacket: '#c8322d', jacketB: '#9a231f', trim: '#f2c14e', pants: '#2c2430', pantsB: '#1d171f', cap: '#f2c14e' });  // Mei: a red jacket, dark trousers
Object.assign(CHARS.gunman.altColors, { coat: '#3a3a42', coatB: '#2a2a30', vest: '#5a1f1f', hat: '#2b2b2b', hatB: '#1a1a1a', scarf: '#2a6bb8' });  // Jesse: a black duster, a blue bandana
Object.assign(CHARS.salary.altColors, { suit: '#2f6a4a', suitB: '#204d36', shirt: '#f6efd8', tie: '#f0c040', bag: '#2b2b33' });  // Tanaka: a deep green suit, a gold tie
Object.assign(CHARS.alchemist.altColors, { coat: '#2f3a68', coatB: '#1f2848', shirt: '#e8c27a', pants: '#6a4a2a', pantsB: '#4a3220', hair: '#4a3b2e' });  // Hohen: an indigo lab coat, brown trousers
Object.assign(CHARS.kagu.altColors, { kimono: '#c9b690', hakama: '#2f3340', obi: '#1e1f27', trim: '#9ad0ff', flame: '#6ab8ff' });  // Kagura: a sand jacket, slate hakama, a black obi, blue flame
function coPanel(x0, y0, w0, y1, w1, col, edge, sw) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0 - w0, y0); ctx.lineTo(x0 + w0, y0); ctx.lineTo(x0 + w1 + sw, y1); ctx.lineTo(x0 - w1 + sw, y1); ctx.closePath(); ctx.fill(); if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0 - w1 + sw, y1); ctx.lineTo(x0 + w1 + sw, y1); ctx.stroke(); } }
const COSTUME = {
  ninja(J, C) { { const h = J.hip; coPanel(h[0], h[1] + 2, 8, h[1] - 15, 12, C.cloth || '#1d1d26', C.wrap || '#3a3a48', Math.sin(CO_T() * 0.09) * 2); } coRibbon([J.sh[0] - 5, J.sh[1] + 5], 30, 5, C.accent || '#dd3a52', 0, 5, -6); /* (one slim scarf tail, a short tunic: nothing else) */ },
  brawler(J, C) { { const p = [J.hip[0] - 5, J.hip[1] + 5]; coRibbon(p, 22, 6, C.sash || '#7a4b2a', 0.4, 4, -6); dot(p, 3.4, C.belt || '#3e2812'); } /* (a short sash end, nothing else) */ },
  staff(J, C) { { const h = J.hip; coPanel(h[0] + 3, h[1] + 2, 6, h[1] - 22, 8, C.jacketB || '#1f4f86', C.trim || '#f2c14e', Math.sin(CO_T() * 0.09) * 2); for (const dx of [-3, 4]) { seg([h[0] + dx, h[1] + 4], [h[0] + dx, h[1] - 14], 1.8, C.trim || '#f2c14e'); dot([h[0] + dx, h[1] - 16], 3, C.trim || '#f2c14e'); } } /* (a short front panel and tassels at the waist: no ribbons on the head) */ },
  psychic(J, C) { for (const [e, h] of [[J.e1, J.h1], [J.e2, J.h2]]) { const d = [h[0] - e[0], h[1] - e[1]], L = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / L, d[0] / L], m = coMid(e, h, 0.25); ctx.fillStyle = C.robe || '#4d2a72'; ctx.beginPath(); ctx.moveTo(m[0] + n[0] * 4, m[1] + n[1] * 4); ctx.lineTo(h[0] + n[0] * 11, h[1] + n[1] * 11); ctx.lineTo(h[0] - n[0] * 11, h[1] - n[1] * 11); ctx.lineTo(m[0] - n[0] * 4, m[1] - n[1] * 4); ctx.closePath(); ctx.fill(); seg([h[0] + n[0] * 11, h[1] + n[1] * 11], [h[0] - n[0] * 11, h[1] - n[1] * 11], 2, (C.trim || '#f4c6f0')); } // three runes turning round her, a lit hem
    const c = coMid(J.hip, J.sh, 0.4), t = CO_T() * 0.05; for (let i = 0; i < 3; i++) { const a = t + i * 2.094; dot([c[0] + Math.cos(a) * 30, c[1] + Math.sin(a) * 9], 2.8, (C.trim || '#f4c6f0')); seg([c[0] + Math.cos(a) * 30 - 3, c[1] + Math.sin(a) * 9], [c[0] + Math.cos(a) * 30 + 3, c[1] + Math.sin(a) * 9], 1.2, C.sash || '#7a3bb0'); }
    const lowY = Math.min(J.k1[1], J.k2[1], J.f1[1], J.f2[1]) + 4; seg([J.hip[0] - 22, lowY], [J.hip[0] + 22, lowY], 2.4, (C.trim || '#f4c6f0'));
  },
  paladin(J, C) { for (const s of [J.s1, J.s2]) { dot([s[0], s[1] + 2], 2.2, C.trim || '#e8c25a'); dot([s[0] + 3, s[1] - 1], 1.6, C.trim || '#e8c25a'); } { const h = J.hip; coPanel(h[0] + 3, h[1] + 3, 13, h[1] - 17, 16, C.plateB || '#98a2b0', C.trim || '#e8c25a', 0); coPanel(h[0] - 5, h[1] + 3, 9, h[1] - 14, 11, C.plateD || '#5c6675', C.trim || '#e8c25a', 0); } /* (gilded rivets and tassets: no halo on the helm) */ },
  kappa(J, C) { // a skirt of river reeds and a cucumber on a string
    const p = [J.hip[0], J.hip[1] - 2]; ctx.strokeStyle = '#c9b45a'; ctx.lineWidth = 2.2; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(p[0] + i * 3.4, p[1]); ctx.lineTo(p[0] + i * 4.4 + Math.sin(CO_T() * 0.1 + i) * 1.5, p[1] - 15 - (i % 2 ? 3 : 0)); ctx.stroke(); }
    seg([p[0] + 8, p[1]], [p[0] + 9, p[1] - 6], 1.2, '#6b4a2b'); ctx.fillStyle = '#4fa14a'; ctx.beginPath(); ctx.ellipse(p[0] + 9, p[1] - 12, 3, 7, 0.1, 0, Math.PI * 2); ctx.fill(); dot([p[0] + 9, p[1] - 9], 0.9, '#2f6a2c');
  },
  gunman(J, C) { for (const [k, f] of [[J.hip, J.k1], [J.hip, J.k2]]) { seg(coMid(k, f, 0.12), coMid(k, f, 0.95), 12.5, C.coatB || '#5a3a22'); for (let i = 0; i < 4; i++) { const q = coMid(k, f, 0.3 + i * 0.2); seg([q[0] + 6, q[1]], [q[0] + 8, q[1] - 5], 1.4, '#3a2412'); } } // a sheriff's star on the vest and a red feather in the hat band
    const c = coMid(J.hip, J.sh, 0.62); ctx.fillStyle = '#f2d36b'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.8 : 6; ctx.lineTo(c[0] + Math.cos(a) * r + 5, c[1] + Math.sin(a) * r); } ctx.closePath(); ctx.fill();
    coHead(J, () => { ctx.strokeStyle = '#f4f1ea'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-8, 10); ctx.quadraticCurveTo(-18, 22, -13, 30); ctx.stroke(); ctx.strokeStyle = '#b8b0a0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-8, 10); ctx.quadraticCurveTo(-16, 20, -13, 28); ctx.stroke(); });
  },
  salary(J, C) { { const h = J.hip; coPanel(h[0] + 4, h[1] + 4, 8, h[1] - 20, 10, C.suit || '#6b7488', C.suitB || '#4f586b', Math.sin(CO_T() * 0.09) * 2); coPanel(h[0] - 6, h[1] + 4, 8, h[1] - 18, 10, C.suitB || '#4f586b', C.dark || '#2a2f3b', -Math.sin(CO_T() * 0.09) * 2); } // an ID badge on a lanyard, a pen in the shirt pocket
    const a = [J.sh[0] + 1, J.sh[1] - 2], c = coMid(J.hip, J.sh, 0.58); seg(a, [c[0] + 3, c[1] + 6], 1.4, C.tie || '#2f7dd0'); ctx.fillStyle = '#f4f7fb'; ctx.fillRect(c[0] + 0, c[1] - 6, 8, 11); ctx.fillStyle = C.tie || '#2f7dd0'; ctx.fillRect(c[0] + 0, c[1] + 1, 8, 4); dot([c[0] + 4, c[1] - 2], 1.7, '#8a6a4a');
    seg([c[0] - 8, c[1] + 3], [c[0] - 8, c[1] + 10], 1.4, '#c0392b');
  },
  alchemist(J, C, o) { const AR = o && !o.tint ? o.armor : 0; if (AR && AR !== 'skin' && AR > 0) { if (AR > 3) return; /* (the golem armour is on: the white coat tail and the vial belt would lie over the stone) */ } else if (false) return; if (!(AR && AR !== 'skin')) { const h = J.hip, y1 = Math.min(J.f1[1], J.f2[1]) + 10; ctx.globalAlpha = 0.94; coPanel(h[0] - 2, h[1] + 4, 11, y1, 16, C.coat || '#f4f6f8', C.coatB || '#d4d9de', Math.sin(CO_T() * 0.09) * 2 - 4); ctx.globalAlpha = 1; } // a belt of glowing vials
    const b = J.hip, cols = ['#7ef08a', '#ff7a7a', '#8fb4ff']; for (let i = 0; i < 3; i++) { const x = b[0] - 8 + i * 7, y = b[1] - 1, glow = 0.55 + Math.sin(CO_T() * 0.08 + i * 2) * 0.25; seg([x, y + 5], [x, y - 5], 4.2, '#d9e8ee'); ctx.globalAlpha = glow; seg([x, y + 2], [x, y - 4], 3, cols[i]); ctx.globalAlpha = 1; dot([x, y + 6], 1.6, '#8a6a4a'); }
  },
  kagu(J, C) { for (const [k, f] of [[J.hip, J.k1], [J.k1, J.f1], [J.hip, J.k2], [J.k2, J.f2]]) seg(coMid(k, f, 0.05), coMid(k, f, 0.92), k === J.hip ? 16 : 14, C.hakama || '#5a1f24'); // a red obi with long trailing ends marked with flames, and a white ribbon in her ponytail
    const p = [J.hip[0] - 3, J.hip[1] + 8]; seg([p[0] - 3, p[1]], [p[0] + 12, p[1]], 7, C.obi || '#9d2430'); coRibbon([p[0] - 4, p[1]], 16, 6, C.obi || '#9d2430', 0.8, 3, -4);
    dot([p[0] - 18 + Math.sin(CO_T() * 0.13 + 1.6) * 1, p[1] - 5], 2, C.flame || '#ffb347');
  },
  mirai(J, C) { for (const sg of [1, -1]) { const b = coMid(J.hip, J.sh, 0.85); ctx.fillStyle = sg > 0 ? (C.glow || '#58e0ff') : (C.top || '#f0a8c8'); ctx.beginPath(); ctx.moveTo(b[0] - 3, b[1]); ctx.lineTo(b[0] - 26, b[1] + 6 * sg + 8); ctx.lineTo(b[0] - 20, b[1] + 2 * sg - 4); ctx.lineTo(b[0] - 5, b[1] - 3); ctx.closePath(); ctx.fill(); } // a glowing visor, light lines down the suit and a ring of light at the waist
    coHead(J, () => { ctx.globalAlpha = 0.85; seg([2, 2], [12, 1.4], 4.4, (C.glow || '#7ef0ff')); ctx.globalAlpha = 1; seg([3, 2], [11, 1.4], 1.4, '#ffffff'); });
    const a = coMid(J.hip, J.sh, 0.1), b = coMid(J.hip, J.sh, 0.95); ctx.globalAlpha = 0.9; seg([a[0] + 5, a[1]], [b[0] + 5, b[1]], 1.6, (C.glow || '#7ef0ff')); seg([a[0] - 5, a[1]], [b[0] - 5, b[1]], 1.6, (C.top || '#ff9ad9'));
    const w = coMid(J.hip, J.sh, 0.3); ctx.strokeStyle = (C.top || '#ff9ad9'); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(w[0], w[1], 11, 3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
  },
};
for (const key of Object.keys(COSTUME)) { const orig = DRAWERS[key]; if (!orig) continue; DRAWERS[key] = (J, C, o) => { orig(J, C, o); if (o && (o.flash)) return; ctx.save(); try { COSTUME[key](J, C, o || {}); } finally { ctx.restore(); } }; }
