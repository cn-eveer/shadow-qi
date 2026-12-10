'use strict';
/* ================= デザインラボ: new fighters (カグヅチ, ミライ) — several looks and several ways of moving, to choose from and adjust =================
   Not part of the game (index.html never loads this file): tools/build-single.js --lab adds it after menus.js and covers the game with this page.
   It draws with the game's own skeleton (solve), poses (POSES) and brush helpers (seg, dot, foot, mid), so what is chosen here is what the game will show. */
(() => {
  if (typeof solve !== 'function' || typeof POSES === 'undefined') return;
  const RAD_ = Math.PI / 180, lerpN = (a, b, t) => a + (b - a) * t, clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const ALLK = [...PK, ...XK];
  const mk = (...v) => P(...v);
  const withX = (p, x) => Object.assign({ ...p }, x);

  /* ---------------------------------------------------------------- looks ---------------------------------------------------------------- */
  const KAGU_LOOKS = [
    { id: 'A', name: '旅の浪人', desc: '藍の着物にねずみ色の袴、低い位置で結んだ髪。いちばん質素で、ごく普通の旅の侍。',
      o: { kimono: '#3d4d72', hakama: '#6c717c', obi: '#2b2b33', hair: '#2a1a14', trim: '#d9633a', flame: '#ff7a2e', saya: '#241a14', skin: '#e6c19b', hairStyle: 'pony', hairLen: 4, haori: false, haoriCol: '#2f3548', hat: false, hatCol: '#c9b27a', headband: false, scar: false, tabi: true } },
    { id: 'B', name: '羽織の剣士', desc: '黒い羽織を着て、裾にだけ小さく炎の柄。鉢巻きをして、少し引き締まった印象。',
      o: { kimono: '#6a4a3a', hakama: '#2b2d38', obi: '#d8c9a0', hair: '#1c1416', trim: '#e0572e', flame: '#ff5a2a', saya: '#16100d', skin: '#e6c19b', hairStyle: 'pony', hairLen: 5, haori: true, haoriCol: '#1e1f27', hat: false, hatCol: '#c9b27a', headband: true, scar: false, tabi: true } },
    { id: 'C', name: '編み笠の旅人', desc: '編み笠を深くかぶって顔の半分が隠れる。ミステリアスで、笠を脱ぐ演出もできる。',
      o: { kimono: '#5b5546', hakama: '#3a3a40', obi: '#7a2f23', hair: '#3a2a22', trim: '#ee8a3a', flame: '#ffa23a', saya: '#2a2018', skin: '#dcb68f', hairStyle: 'short', hairLen: 2, haori: false, haoriCol: '#3a3a40', hat: true, hatCol: '#cdb67c', headband: false, scar: true, tabi: false } },
    { id: 'D', name: '正装の若侍', desc: '紋付の黒い着物に白い袴。髪を高く結ぶ。いちばん礼儀正しく、きりっとした侍。',
      o: { kimono: '#1f2230', hakama: '#e8e6e0', obi: '#8a2f2a', hair: '#15121a', trim: '#c9a227', flame: '#ff6a2a', saya: '#0f0c0b', skin: '#e9c7a3', hairStyle: 'topknot', hairLen: 3, haori: false, haoriCol: '#1f2230', hat: false, hatCol: '#c9b27a', headband: false, scar: false, tabi: true } }
  ];
  const MIRAI_LOOKS = [
    { id: 'A', name: 'パーカー少女', desc: 'ぶかぶかの猫耳パーカーに、おでこのゴーグル。ツインテール。元気で親しみやすい。',
      o: { top: '#f0a8c8', bottom: '#3a3f6a', hair: '#5a3a8a', boot: '#e8eef7', glow: '#58e0ff', accent: '#ffe066', pack: '#2c3050', skin: '#f6d2b8', hairStyle: 'twin', head: 'goggles', outfit: 'hoodie', ear: true, gauntlet: '#bcd0e6' } },
    { id: 'B', name: 'セーラー服メカ', desc: 'セーラー服にヘッドホン。ショートヘアに触角のようなアホ毛。背中の電池パックが目立つ。',
      o: { top: '#f4f6fb', bottom: '#27386e', hair: '#2a2f55', boot: '#d9dde6', glow: '#7dffb0', accent: '#ff5d73', pack: '#3a4466', skin: '#f6d2b8', hairStyle: 'bob', head: 'phones', outfit: 'sailor', ear: false, gauntlet: '#e0e4ee' } },
    { id: 'C', name: 'アニメ好きコス', desc: '大きなリボンとケープ風のジャケット。ネオンカラーのガジェットで、アニメのヒロインっぽい。',
      o: { top: '#7b5cff', bottom: '#ff7ac8', hair: '#ffd04a', boot: '#fefefe', glow: '#ff8cf0', accent: '#58e0ff', pack: '#2a2250', skin: '#f6d2b8', hairStyle: 'pony', head: 'bow', outfit: 'cape', ear: false, gauntlet: '#ffffff' } },
    { id: 'D', name: '作業着ガジェット', desc: 'つなぎにバンダナ、腰の工具ベルト。背中の大きなファンが回る。発明家っぽい。',
      o: { top: '#e8a03a', bottom: '#4a4f5c', hair: '#3a2a22', boot: '#69707f', glow: '#ffd25e', accent: '#58e0ff', pack: '#5a4a38', skin: '#f2c9a8', hairStyle: 'pony', head: 'bandana', outfit: 'jumpsuit', ear: false, gauntlet: '#8a93a6' } }
  ];

  /* ---------------------------------------------------------------- drawers ---------------------------------------------------------------- */
  const flick = (t, k) => 0.75 + 0.25 * Math.sin(t * 0.35 + k * 1.7);
  function tipOut(p) { const m = ctx.getTransform(); return [m.a * p[0] + m.c * p[1] + m.e, m.b * p[0] + m.d * p[1] + m.f]; }

  function drawKagu(J, o, st) {
    const t = st.t, td = J.td, n = [td[1], -td[0]], sk = o.skin;
    const up = (p, d, k) => [p[0] + td[0] * d + n[0] * k, p[1] + td[1] * d + n[1] * k];
    // sword: the scabbard rides at the hip with the hilt toward the front; when the blade is drawn, the blade runs from the front hand along the forearm
    const drawn = !!st.drawn;
    const hb = up(J.hip, 7, -2);
    const scabbard = () => { const tip = [hb[0] - 38, hb[1] - 14], hilt = [hb[0] + 10, hb[1] + 3];
      seg(tip, hilt, 5.4, o.saya); seg([tip[0] + 2, tip[1] + 1], [tip[0] + 9, tip[1] + 3.6], 3, o.trim); // saya, with a bright kojiri at the tip
      if (!drawn) { seg(hilt, [hilt[0] + 14, hilt[1] + 5], 4.6, '#2f2a2a'); seg([hilt[0] + 1, hilt[1] - 4], [hilt[0] + 1, hilt[1] + 7], 3, '#c9a227'); for (let i = 0; i < 3; i++) dot([hilt[0] + 5 + i * 3.4, hilt[1] + 1.6 + i * 1.2], 1.2, '#e8e0cc'); } };
    const hakama = (hip, k, f, w1, w2, col, colB) => { seg(hip, k, w1, col); seg(k, f, w2, colB || col); };
    const tabi = (k, f) => { seg(mid(k, f, 0.72), f, 7, o.tabi ? '#ece6da' : sk); foot(k, f, 8, 6, o.tabi ? '#d9d2c2' : '#7a5a3a'); seg(mid(k, f, 0.9), mid(k, f, 0.95), 7.5, o.tabi ? '#5a3f2a' : '#3a2a1e'); };
    // back leg + back arm
    hakama(J.hip, J.k2, J.f2, 17, 14, o.hakama, shade(o.hakama, -14)); tabi(J.k2, J.f2);
    seg(J.sh, J.e2, 10, shade(o.kimono, -18)); seg(J.e2, J.h2, 9, shade(o.kimono, -18)); dot(J.h2, 4.6, sk);
    scabbard();
    // hakama skirt over the thighs (a wide pleated trapezoid)
    ctx.fillStyle = o.hakama; ctx.beginPath(); const hw = 12; const a1 = up(J.hip, 2, hw), a2 = up(J.hip, 2, -hw), b1 = [mid(J.hip, J.k1, 0.95)[0] + n[0] * 14, mid(J.hip, J.k1, 0.95)[1] + n[1] * 14], b2 = [mid(J.hip, J.k2, 0.95)[0] - n[0] * 14, mid(J.hip, J.k2, 0.95)[1] - n[1] * 14];
    ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); ctx.lineTo(b2[0], b2[1]); ctx.lineTo(b1[0], b1[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(o.hakama, -22); ctx.lineWidth = 1.2; for (let i = -1; i <= 1; i++) { const q = up(J.hip, 0, i * 6), r = [mid(J.hip, J.k1, 0.95)[0] + n[0] * (i * 9 + 3), mid(J.hip, J.k1, 0.95)[1] + n[1] * (i * 9 + 3)]; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(r[0], r[1]); ctx.stroke(); }
    // torso, collar, sash
    seg(J.hip, J.sh, 24, o.kimono);
    seg(up(J.hip, 4, -5), up(J.sh, -1, -4), 3, shade(o.kimono, -24)); // the front fold of the kimono
    seg(J.sh, up(J.sh, -12, 2), 7, '#ece6da'); seg(up(J.sh, 1, 5), up(J.sh, -13, 0), 3, o.hat ? '#d9d2c2' : '#f4efe4');
    const bp = up(J.hip, 5, 0); seg([bp[0] - n[0] * 12, bp[1] - n[1] * 12], [bp[0] + n[0] * 12, bp[1] + n[1] * 12], 8, o.obi);
    seg(bp, [bp[0] - n[0] * 14 - 5, bp[1] - n[1] * 14 - 17 + Math.sin(t * 0.14) * 1.5], 3.4, o.obi); // the knot's tails
    if (o.haori) { // a long jacket: open at the front, the hem swaying behind
      const sway = Math.sin(t * 0.16) * 3 + (st.speed || 0) * 2.4, hs = up(J.sh, -2, -9), he = [J.hip[0] - n[0] * 12 - td[0] * 30 - sway, J.hip[1] - n[1] * 12 - td[1] * 30];
      seg(hs, he, 15, o.haoriCol); seg(up(J.sh, -2, 8), [J.hip[0] + n[0] * 9 - td[0] * 22 + sway * 0.4, J.hip[1] + n[1] * 9 - td[1] * 22], 8, o.haoriCol);
      for (let i = 0; i < 4; i++) { const q = mid(he, [he[0] + sway * 0.4, he[1] + 4], i / 3); dot([q[0] + (i - 1.5) * 2.4, q[1] + 1], 2.2, o.trim); } // little flames along the hem
      seg(he, [he[0] - 2, he[1] - 2], 15.4, shade(o.trim, -18)); }
    // neck + head
    seg(J.sh, J.head, 8.5, sk);
    ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(-Math.atan2(td[0], td[1]));
    // hair behind the head
    const sw = (st.speed || 0) * 2;
    if (o.hairStyle === 'pony' || o.hairStyle === 'topknot') {
      const tail = (ax, ay, len, w, col) => { let pv = [ax, ay]; for (let i = 1; i <= len; i++) { const q = [ax - i * (o.hairStyle === 'topknot' ? 2.4 : 6.2) - sw * i * 0.4, ay - i * (o.hairStyle === 'topknot' ? -3.4 : 1.8) + Math.sin(t * 0.2 + i * 0.7) * i * 0.7]; seg(pv, q, Math.max(2.2, w - i * 1.1), col); pv = q; } };
      if (o.hairStyle === 'pony') tail(-8, 5, o.hairLen + 1, 7, o.hair); else { seg([-1, 10], [-2, 17], 4.6, o.hair); dot([-3, 19.5], 4.2, o.hair); tail(-10, 3, 2, 5, o.hair); }
    }
    dot([0, 0], 11.6, sk);
    ctx.fillStyle = o.hair; ctx.beginPath(); ctx.arc(0, 0.6, 12.4, Math.PI * (o.hairStyle === 'short' ? 0.02 : 0.1), Math.PI * 1.22); ctx.closePath(); ctx.fill();
    if (o.hairStyle === 'short') { dot([-9, 2], 4.5, o.hair); dot([-4, 11], 4, o.hair); }
    seg([6.5, 7.5], [11.5, 3], 2.6, o.hair); seg([2, 9], [8, 6.6], 2.4, o.hair); // fringe
    if (o.headband) { ctx.fillStyle = '#e8e0cc'; ctx.fillRect(-12.2, 4, 24.4, 3.4); seg([-12, 5.6], [-21 - sw, 2 + Math.sin(t * 0.2) * 1.6], 2.4, '#e8e0cc'); }
    // face: calm eyes, a closed mouth
    dot([7.3, 1], 2, '#fffaf2'); dot([8, 1], 1.2, '#1a1418'); seg([4.4, 4.2], [10.4, 3.4], 1.5, shade(o.hair, 12)); seg([5.4, -5], [8.6, -5.2], 1.1, '#8a5a4a');
    if (o.scar) seg([5, -2.6], [9.4, 0.6], 1.1, '#b86a5a');
    if (o.hat) { ctx.fillStyle = o.hatCol; ctx.beginPath(); ctx.moveTo(-26, 5); ctx.quadraticCurveTo(0, 30, 27, 4); ctx.quadraticCurveTo(0, 8, -26, 5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = shade(o.hatCol, -30); ctx.lineWidth = 1; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 4, 13 + Math.abs(i)); ctx.lineTo(i * 9, 6); ctx.stroke(); } seg([-6, 5], [-7, -9], 1.2, '#4a2a22'); seg([8, 5], [7, -9], 1.2, '#4a2a22'); }
    ctx.restore();
    // front leg
    hakama(J.hip, J.k1, J.f1, 17, 14, o.hakama); tabi(J.k1, J.f1);
    // front arm (wide sleeve) + the sword in hand
    seg(J.sh, J.e1, 11, o.kimono); seg(J.e1, J.h1, 10, o.kimono); seg(mid(J.e1, J.h1, 0.4), mid(J.e1, J.h1, 0.62), 12.5, shade(o.kimono, -10)); seg(mid(J.e1, J.h1, 0.78), J.h1, 8, '#ece6da'); dot(J.h1, 5.2, sk);
    if (drawn) {
      const dx = J.h1[0] - J.e1[0], dy = J.h1[1] - J.e1[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, tip = [J.h1[0] + ux * 64, J.h1[1] + uy * 64];
      seg([J.h1[0] - ux * 11, J.h1[1] - uy * 11], J.h1, 4.6, '#2f2a2a'); seg([J.h1[0] - uy * 5.6, J.h1[1] + ux * 5.6], [J.h1[0] + uy * 5.6, J.h1[1] - ux * 5.6], 3.2, '#c9a227');
      seg(J.h1, tip, 3.6, '#e8edf6'); seg(J.h1, tip, 1.4, '#ffffff');
      if (st.flame > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const fl = st.flame;
        seg(mid(J.h1, tip, 0.1), tip, 7 * fl, hexA(o.flame, 0.35)); seg(mid(J.h1, tip, 0.2), tip, 3.6 * fl, hexA(o.flame, 0.9));
        for (let i = 0; i < 6; i++) { const q = mid(J.h1, tip, 0.2 + i * 0.14), h = (7 + 7 * flick(t, i)) * fl; ctx.fillStyle = hexA(o.flame, 0.55); ctx.beginPath(); ctx.moveTo(q[0] - uy * 3, q[1] + ux * 3); ctx.quadraticCurveTo(q[0] - uy * 1 - ux * 4 + (-ux) * 0, q[1] - h * 0.6 + ux, q[0] - uy * 2 * 0 - ux * 5, q[1] - h); ctx.quadraticCurveTo(q[0] + uy * 3, q[1] - h * 0.3, q[0] + uy * 3, q[1] + ux * -3); ctx.closePath(); ctx.fill(); }
        ctx.restore(); }
      st.tip = tipOut(tip);
    } else st.tip = null;
  }

  function drawMirai(J, o, st) {
    const t = st.t, td = J.td, n = [td[1], -td[0]], sk = o.skin, big = 1.12;
    const up = (p, d, k) => [p[0] + td[0] * d + n[0] * k, p[1] + td[1] * d + n[1] * k];
    const jetFlame = (k, f) => { if (!st.jet) return; const dx = f[0] - k[0], dy = f[1] - k[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, hl = (st.jetLen || 1) * (14 + 7 * flick(t, 2));
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const hx = [f[0] - ux * 6 - uy * 5, f[1] - uy * 6 + ux * 5];
      seg(hx, [hx[0] - uy * 0 + 0, hx[1] - hl], 9, hexA(o.glow, 0.28)); seg(hx, [hx[0], hx[1] - hl * 0.7], 5, hexA(o.glow, 0.7)); seg(hx, [hx[0], hx[1] - hl * 0.4], 2.4, 'rgba(255,255,255,.9)'); ctx.restore(); };
    const boot = (k, f, col) => { seg(mid(k, f, 0.34), f, 12, col); foot(k, f, 10, 8, col); seg(mid(k, f, 0.3), mid(k, f, 0.42), 14, hexA(o.glow, 0.9)); seg(mid(k, f, 0.62), mid(k, f, 0.7), 5, hexA(o.glow, 0.0)); dot([f[0], f[1]], 2.2, o.glow); };
    const sock = (hip, k, f, col) => { seg(hip, k, 9, col); seg(k, f, 8, col); };
    const gaunt = (e, h, col, cannon) => { const dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      seg(mid(e, h, 0.34), h, 12.5, col); seg(mid(e, h, 0.72), mid(e, h, 0.82), 14, o.accent); const m = [h[0] + ux * 7, h[1] + uy * 7]; seg(h, m, 9, shade(col, -20)); dot(m, 3.4, o.glow);
      if (st.cannon) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; dot(m, 6 + 3 * flick(t, 4), hexA(o.glow, 0.5)); dot(m, 3, 'rgba(255,255,255,.9)'); ctx.restore(); st.muzzle = tipOut(m); } else if (cannon) st.muzzle = null; };
    const skirt = () => { if (o.outfit === 'jumpsuit') return; const w = o.outfit === 'sailor' ? 16 : 14, hm = mid(J.hip, J.k1, 0.58), hm2 = mid(J.hip, J.k2, 0.58); ctx.fillStyle = o.bottom; ctx.beginPath(); const a = up(J.hip, 3, 10), b = up(J.hip, 3, -10); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(hm2[0] - n[0] * w, hm2[1] - n[1] * w); ctx.lineTo(hm[0] + n[0] * w, hm[1] + n[1] * w); ctx.closePath(); ctx.fill(); };
    // back arm and leg
    sock(J.hip, J.k2, J.f2, o.outfit === 'jumpsuit' ? shade(o.bottom, -10) : '#2a2f4a'); boot(J.k2, J.f2, shade(o.boot, -22)); jetFlame(J.k2, J.f2);
    seg(J.sh, J.e2, 11, shade(o.top, -18)); seg(J.e2, J.h2, 10, shade(o.top, -18)); gaunt(J.e2, J.h2, shade(o.gauntlet, -24), false);
    // backpack (battery) and wings of the fan, behind the body
    { const c = [J.sh[0] - n[0] * 15 - td[0] * 12, J.sh[1] - n[1] * 15 - td[1] * 12]; seg(up(c, -12, 0), up(c, 10, 0), 15, o.pack); seg(up(c, -9, 1), up(c, 8, 1), 3, shade(o.pack, 30));
      const lv = st.battery == null ? 0.7 : st.battery; for (let i = 0; i < 4; i++) { const on = i / 4 < lv; dot(up(c, -7 + i * 5, 4), 1.6, on ? o.glow : '#2b2f45'); }
      if (o.outfit === 'jumpsuit') { ctx.save(); ctx.translate(...up(c, 2, -9)); ctx.rotate(t * 0.45); ctx.strokeStyle = o.accent; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI * 2 / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(9, 0); ctx.stroke(); } ctx.restore(); }
      if (o.outfit === 'cape') { ctx.fillStyle = shade(o.top, -12); ctx.beginPath(); const a = up(J.sh, -2, -9), b = up(J.hip, 0, -12), s = Math.sin(t * 0.15) * 3 + (st.speed || 0) * 3; ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0] - 12 - s, b[1] - 6); ctx.lineTo(b[0] - 3, b[1] + 3); ctx.closePath(); ctx.fill(); } }
    // torso
    seg(J.hip, J.sh, 25, o.top);
    if (o.outfit === 'hoodie') { seg(up(J.hip, 4, 8), up(J.hip, 4, -8), 8, shade(o.top, -14)); seg(up(J.sh, -3, 4), up(J.hip, 14, 4), 2, '#ffffff'); seg(up(J.sh, -3, -3), up(J.hip, 14, -3), 2, '#ffffff'); }
    if (o.outfit === 'sailor') { seg(up(J.sh, 1, -10), up(J.sh, -12, 0), 7, '#27386e'); seg(up(J.sh, 1, 9), up(J.sh, -12, 0), 7, '#27386e'); dot(up(J.sh, -12, 0), 3.4, o.accent); }
    if (o.outfit === 'cape') { seg(up(J.sh, 1, -10), up(J.sh, -9, 6), 6, '#ffffff'); dot(up(J.sh, -9, 0), 3, o.accent); }
    if (o.outfit === 'jumpsuit') { seg(up(J.hip, 4, 11), up(J.hip, 4, -11), 5, '#6a4a2a'); dot(up(J.hip, 4, 6), 2.4, '#d9d9d9'); dot(up(J.hip, 4, -2), 2.4, '#d9d9d9'); }
    skirt();
    // head
    seg(J.sh, J.head, 8, sk);
    ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(-Math.atan2(td[0], td[1])); ctx.scale(big, big);
    const swv = (st.speed || 0) * 2;
    const tail = (ax, ay, len, w, col, dir) => { let pv = [ax, ay]; for (let i = 1; i <= len; i++) { const q = [ax - i * 3.4 * dir[0] - swv * i * 0.5, ay + (-i * 4.4 + 0) * dir[1] + Math.sin(t * 0.18 + i * 0.8) * i * 0.8]; seg(pv, q, Math.max(2, w - i * 0.9), col); pv = q; } };
    if (o.ear && o.head === 'goggles') { ctx.fillStyle = shade(o.top, -10); ctx.beginPath(); ctx.moveTo(-12, 4); ctx.lineTo(-13, 20); ctx.lineTo(-3, 13); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(3, 13); ctx.lineTo(9, 20); ctx.lineTo(12, 5); ctx.closePath(); ctx.fill(); }
    if (o.hairStyle === 'twin') { tail(-8, 6, 5, 7.5, o.hair, [1.2, 1]); tail(-5, 8, 5, 6.5, shade(o.hair, -10), [0.8, 1.2]); }
    if (o.hairStyle === 'pony') { tail(-9, 9, 6, 8, o.hair, [1.6, 0.6]); }
    dot([0, 0], 12, sk);
    ctx.fillStyle = o.hair; ctx.beginPath(); ctx.arc(0, 0.8, 12.9, Math.PI * 0.04, Math.PI * 1.2); ctx.closePath(); ctx.fill();
    if (o.hairStyle === 'bob') { dot([-9, -1], 5, o.hair); dot([-8, -6], 4, o.hair); seg([-1, 12], [2 + swv, 21 + Math.sin(t * 0.25) * 1.5], 1.8, o.hair); dot([2 + swv, 21], 2, o.hair); } // the ahoge
    seg([6.5, 8], [12, 3], 2.8, o.hair); seg([2, 10], [8.6, 7], 2.6, o.hair);
    // face: big bright eyes
    dot([7.2, 0.6], 3.6, '#ffffff'); dot([8, 0.4], 2.4, o.glow); dot([8.4, 0.5], 1.3, '#1a1830'); dot([7, 1.8], 0.9, '#ffffff'); seg([4, 4.8], [10, 4.4], 1.2, shade(o.hair, 10));
    dot([4.4, -3.2], 2.2, 'rgba(255,120,140,.35)'); seg([6, -5.2], [8.6, -5.2], 1, '#a0505a');
    if (o.head === 'goggles') { ctx.save(); seg([-12, 7], [12, 7], 2.6, '#3a3f50'); dot([-3, 9.5], 4.8, '#3a3f50'); dot([-3, 9.5], 3.4, hexA(o.glow, 0.85)); dot([5, 9.8], 4.8, '#3a3f50'); dot([5, 9.8], 3.4, hexA(o.glow, 0.85)); ctx.restore(); }
    if (o.head === 'phones') { ctx.strokeStyle = '#d9dde6'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 1, 13.4, Math.PI * 0.05, Math.PI * 1.0); ctx.stroke(); dot([-9, 0], 5, '#d9dde6'); dot([-9, 0], 2.8, o.accent); }
    if (o.head === 'bow') { dot([-3, 13.5], 4.2, o.accent); ctx.fillStyle = o.accent; ctx.beginPath(); ctx.moveTo(-3, 13.5); ctx.lineTo(-14, 19); ctx.lineTo(-13, 9); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-3, 13.5); ctx.lineTo(8, 19); ctx.lineTo(8, 9); ctx.closePath(); ctx.fill(); }
    if (o.head === 'bandana') { ctx.fillStyle = o.accent; ctx.fillRect(-12.6, 5.6, 25.2, 4.6); seg([-12, 8], [-22 - swv, 4 + Math.sin(t * 0.22) * 2], 3, o.accent); seg([-12, 7], [-20 - swv, 11 + Math.sin(t * 0.25) * 2], 2.6, shade(o.accent, -15)); }
    ctx.restore();
    // front leg and arm
    sock(J.hip, J.k1, J.f1, o.outfit === 'jumpsuit' ? o.bottom : '#2a2f4a'); boot(J.k1, J.f1, o.boot); jetFlame(J.k1, J.f1);
    seg(J.sh, J.e1, 11.5, o.top); seg(J.e1, J.h1, 10.5, o.top); seg(mid(J.e1, J.h1, 0.3), mid(J.e1, J.h1, 0.5), 12.4, shade(o.top, -12)); gaunt(J.e1, J.h1, o.gauntlet, true);
  }

  function shade(hex, d) { const v = parseInt(hex.slice(1), 16), r = clampN((v >> 16) + d, 0, 255), g = clampN(((v >> 8) & 255) + d, 0, 255), b = clampN((v & 255) + d, 0, 255); return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1); }
  function hexA(hex, a) { const v = parseInt(hex.slice(1), 16); return `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${a})`; }

  /* ---------------------------------------------------------------- motions ---------------------------------------------------------------- */
  // keyframes: [frame, pose, extras]; extras (held until the next keyframe that sets them): drawn, flame, jet, cannon, fx
  const K = {
    kagu: {
      idle: [[0, mk(3, 32, 118, 14, 112, 12, 2, -14, -6), { drawn: false }], [60, mk(5, 34, 120, 14, 112, 12, 3, -14, -6)], [120, mk(3, 32, 118, 14, 112, 12, 2, -14, -6)]],
      walk: [[0, mk(7, 34, 120, 14, 112, 36, 20, -30, -42)], [14, mk(7, 34, 120, 14, 112, 4, -6, -6, -10)], [28, mk(7, 34, 120, 14, 112, -30, -42, 36, 20)], [42, mk(7, 34, 120, 14, 112, -6, -10, 4, -6)], [56, mk(7, 34, 120, 14, 112, 36, 20, -30, -42)]],
      jump: [[0, mk(2, 30, 110, 15, 100, 55, 20, -20, -50), { drawn: false }], [40, mk(8, 50, 100, 30, 95, 95, 20, 40, -35)], [80, mk(2, 30, 110, 15, 100, 55, 20, -20, -50)]],
      guard: [[0, mk(0, 62, 82, 40, 78, 22, 5, -26, -12), { drawn: true, flame: 0 }], [50, mk(2, 66, 84, 44, 80, 22, 5, -26, -12)], [100, mk(0, 62, 82, 40, 78, 22, 5, -26, -12)]],
      hit: [[0, mk(2, 30, 118, 14, 112, 12, 2, -14, -6)], [4, mk(-24, -25, 15, -45, 0, 22, 6, -30, -12)], [26, mk(-14, -10, 40, -30, 20, 20, 6, -26, -12)], [52, mk(2, 30, 118, 14, 112, 12, 2, -14, -6)]],
      U: [[0, mk(3, 32, 118, 14, 112, 12, 2, -14, -6), { drawn: false }], [5, withX(mk(8, 20, 125, 14, 112, 18, 4, -22, -10), { tw: -12 })], [9, mk(18, 90, 92, 14, 112, 26, 6, -30, -12)], [14, mk(18, 90, 92, 14, 112, 26, 6, -30, -12)], [26, mk(3, 32, 118, 14, 112, 12, 2, -14, -6)], [60, mk(3, 32, 118, 14, 112, 12, 2, -14, -6)]],
      I: [[0, mk(3, 32, 118, 14, 112, 12, 2, -14, -6), { drawn: true, flame: 0.2 }], [10, mk(-10, 150, 168, 125, 150, 14, 2, -26, -14), { drawn: true }], [15, mk(32, 75, 78, 60, 72, 44, 10, -34, -16), { fx: 'arc' }], [24, mk(30, 78, 80, 60, 72, 44, 10, -34, -16)], [40, mk(3, 32, 118, 14, 112, 12, 2, -14, -6), { drawn: false }], [80, mk(3, 32, 118, 14, 112, 12, 2, -14, -6)]],
      K: [[0, mk(3, 32, 118, 14, 112, 12, 2, -14, -6), { drawn: false }], [8, mk(-5, 40, 125, 15, 115, 75, -30, -8, -4)], [13, mk(-15, 40, 120, 10, 110, 92, 90, -8, -4)], [20, mk(-15, 40, 120, 10, 110, 92, 90, -8, -4)], [34, mk(3, 32, 118, 14, 112, 12, 2, -14, -6)], [70, mk(3, 32, 118, 14, 112, 12, 2, -14, -6)]],
      spA: [[0, mk(3, 32, 118, 14, 112, 12, 2, -14, -6), { drawn: false, flame: 0 }], [14, withX(mk(24, 42, 112, 20, 105, 62, 14, -38, -16), { c: 8 }), { drawn: false }], [18, withX(mk(30, 90, 92, 30, 102, 66, 16, -42, -18), { tw: -10 }), { drawn: true, flame: 1, fx: 'arc' }], [26, withX(mk(28, 100, 100, 30, 102, 66, 16, -42, -18), { tw: -10 }), { drawn: true, flame: 1 }], [40, mk(14, 70, 96, 22, 104, 40, 10, -30, -14), { drawn: true, flame: 0.4 }], [52, mk(3, 40, 118, 14, 112, 12, 2, -14, -6), { drawn: false, flame: 0 }], [100, mk(3, 32, 118, 14, 112, 12, 2, -14, -6)]],
      spB: [[0, mk(3, 32, 118, 14, 112, 12, 2, -14, -6), { drawn: true, flame: 0.3 }], [12, withX(mk(40, 20, 90, 20, 100, 85, 25, -20, -40), { c: 10 }), { drawn: true, flame: 0.6 }], [16, mk(-8, 168, 172, 120, 150, 70, 8, -14, -10), { drawn: true, flame: 1, fx: 'arc' }], [28, mk(-12, 170, 175, 120, 150, 40, 5, -14, -10), { drawn: true, flame: 1 }], [46, mk(3, 40, 118, 14, 112, 12, 2, -14, -6), { drawn: false, flame: 0 }], [90, mk(3, 32, 118, 14, 112, 12, 2, -14, -6)]],
      spC: [[0, mk(2, 30, 110, 15, 100, 55, 20, -20, -50), { drawn: true, flame: 0.5 }], [16, mk(-6, 165, 172, 125, 150, 60, 10, 30, -25), { drawn: true, flame: 1 }], [22, mk(36, 70, 72, 62, 70, 48, 8, -30, -50), { drawn: true, flame: 1, fx: 'arc' }], [36, mk(36, 74, 76, 62, 70, 48, 8, -30, -50)], [60, mk(8, 30, 110, 15, 100, 55, 20, -20, -50), { drawn: false, flame: 0 }], [100, mk(2, 30, 110, 15, 100, 55, 20, -20, -50)]],
      sup: [[0, mk(3, 32, 118, 14, 112, 12, 2, -14, -6), { drawn: false, flame: 0 }], [20, mk(14, 40, 112, 20, 106, 40, 8, -34, -14), { drawn: true, flame: 0.6 }], [46, mk(-6, 170, 176, 150, 170, 20, 0, -30, -10), { drawn: true, flame: 1.4, fx: 'flash' }], [60, mk(-6, 172, 178, 150, 170, 20, 0, -30, -10), { flame: 1.6 }], [68, mk(40, 70, 70, 62, 70, 50, 10, -34, -10), { drawn: true, flame: 1.6, fx: 'arc' }], [90, mk(38, 72, 72, 62, 70, 50, 10, -34, -10)], [120, mk(3, 32, 118, 14, 112, 12, 2, -14, -6), { drawn: false, flame: 0 }], [170, mk(3, 32, 118, 14, 112, 12, 2, -14, -6)]],
      win: [[0, mk(3, 32, 118, 14, 112, 12, 2, -14, -6), { drawn: true, flame: 0.5 }], [30, mk(6, 60, 100, 20, 106, 14, 2, -14, -6), { drawn: true, flame: 0.8 }], [60, mk(4, 40, 118, 14, 112, 12, 2, -14, -6), { drawn: false, flame: 0 }], [120, mk(4, 40, 118, 14, 112, 12, 2, -14, -6)]]
    },
    mirai: {
      idle: [[0, mk(6, 40, 125, 24, 112, 14, 4, -22, -8)], [30, mk(8, 42, 127, 24, 112, 14, 6, -22, -8)], [60, mk(6, 40, 125, 24, 112, 14, 4, -22, -8)]],
      walk: [[0, mk(10, 44, 120, 26, 108, 36, 20, -30, -42)], [12, mk(10, 44, 120, 26, 108, 4, -6, -6, -10)], [24, mk(10, 44, 120, 26, 108, -30, -42, 36, 20)], [36, mk(10, 44, 120, 26, 108, -6, -10, 4, -6)], [48, mk(10, 44, 120, 26, 108, 36, 20, -30, -42)]],
      jump: [[0, mk(6, 40, 125, 24, 112, 14, 4, -22, -8), { jet: false }], [10, mk(2, 60, 140, 30, 120, 6, -12, -6, -20), { jet: true }], [50, mk(8, 70, 130, 40, 120, 10, -6, -12, -26), { jet: true }], [80, mk(6, 40, 125, 24, 112, 14, 4, -22, -8), { jet: false }]],
      guard: [[0, mk(2, 70, 70, 60, 64, 20, 4, -28, -12), { cannon: false }], [40, mk(4, 72, 72, 62, 66, 20, 4, -28, -12)], [80, mk(2, 70, 70, 60, 64, 20, 4, -28, -12)]],
      hit: [[0, mk(6, 40, 125, 24, 112, 14, 4, -22, -8)], [4, mk(-26, -30, 10, -50, -5, 22, 6, -30, -12)], [26, mk(-14, -10, 40, -30, 20, 20, 6, -26, -12)], [52, mk(6, 40, 125, 24, 112, 14, 4, -22, -8)]],
      U: [[0, mk(6, 40, 125, 24, 112, 14, 4, -22, -8)], [4, withX(mk(10, 30, 128, 24, 112, 18, 4, -26, -10), { tw: -14 })], [7, mk(16, 90, 90, 24, 112, 26, 6, -30, -12), { cannon: true }], [12, mk(16, 90, 90, 24, 112, 26, 6, -30, -12), { cannon: true }], [22, mk(6, 40, 125, 24, 112, 14, 4, -22, -8), { cannon: false }], [50, mk(6, 40, 125, 24, 112, 14, 4, -22, -8)]],
      I: [[0, mk(6, 40, 125, 24, 112, 14, 4, -22, -8)], [10, withX(mk(-4, 20, 150, 20, 150, 22, 4, -28, -12), { c: -6 })], [15, mk(24, 90, 92, 86, 90, 34, 8, -36, -16), { cannon: true, fx: 'ring' }], [26, mk(24, 90, 92, 86, 90, 34, 8, -36, -16), { cannon: true }], [44, mk(6, 40, 125, 24, 112, 14, 4, -22, -8), { cannon: false }], [80, mk(6, 40, 125, 24, 112, 14, 4, -22, -8)]],
      K: [[0, mk(6, 40, 125, 24, 112, 14, 4, -22, -8)], [8, mk(-5, 40, 125, 15, 115, 75, -30, -8, -4)], [12, mk(-15, 40, 120, 10, 110, 95, 92, -8, -4), { jet: true }], [20, mk(-15, 40, 120, 10, 110, 95, 92, -8, -4), { jet: true }], [32, mk(6, 40, 125, 24, 112, 14, 4, -22, -8), { jet: false }], [60, mk(6, 40, 125, 24, 112, 14, 4, -22, -8)]],
      spA: [[0, mk(6, 40, 125, 24, 112, 14, 4, -22, -8), { cannon: false }], [10, withX(mk(0, 30, 140, 30, 138, 18, 4, -28, -12), { c: -8 })], [14, mk(18, 88, 90, 84, 88, 26, 6, -30, -12), { cannon: true, fx: 'ring' }], [26, mk(18, 88, 90, 84, 88, 26, 6, -30, -12), { cannon: true, fx: 'ring' }], [46, mk(6, 40, 125, 24, 112, 14, 4, -22, -8), { cannon: false }], [90, mk(6, 40, 125, 24, 112, 14, 4, -22, -8)]],
      spB: [[0, mk(6, 40, 125, 24, 112, 14, 4, -22, -8), { jet: false }], [10, mk(-6, 110, 110, 100, 100, 30, 20, -10, -30), { jet: true }], [14, withX(mk(-60, 130, 120, 120, 110, 104, 100, 80, 70), { c: 0 }), { jet: true, fx: 'speed' }], [34, withX(mk(-62, 132, 122, 122, 112, 106, 102, 82, 72), { c: 0 }), { jet: true, fx: 'speed' }], [48, mk(6, 40, 125, 24, 112, 14, 4, -22, -8), { jet: false }], [90, mk(6, 40, 125, 24, 112, 14, 4, -22, -8)]],
      spC: [[0, mk(2, 60, 140, 30, 120, 6, -12, -6, -20), { jet: true }], [14, mk(10, 100, 100, 90, 95, 30, 8, -14, -20), { jet: true, cannon: true }], [20, mk(30, 88, 90, 80, 86, 40, 14, -36, -16), { jet: true, cannon: true, fx: 'ring' }], [44, mk(28, 88, 90, 80, 86, 40, 14, -36, -16), { jet: true, cannon: true }], [70, mk(2, 60, 140, 30, 120, 6, -12, -6, -20), { jet: true, cannon: false }], [110, mk(6, 40, 125, 24, 112, 14, 4, -22, -8), { jet: false }]],
      sup: [[0, mk(6, 40, 125, 24, 112, 14, 4, -22, -8), { jet: false, cannon: false }], [20, mk(0, 120, 150, 120, 150, 14, 2, -22, -8), { jet: true }], [46, mk(-8, 172, 176, 170, 174, 14, 2, -22, -8), { jet: true, fx: 'flash' }], [62, mk(-8, 174, 178, 172, 176, 14, 2, -22, -8)], [70, mk(26, 88, 90, 86, 90, 36, 10, -36, -16), { cannon: true, jet: true, fx: 'ring' }], [100, mk(26, 88, 90, 86, 90, 36, 10, -36, -16), { cannon: true, fx: 'ring' }], [130, mk(6, 40, 125, 24, 112, 14, 4, -22, -8), { cannon: false, jet: false }], [180, mk(6, 40, 125, 24, 112, 14, 4, -22, -8)]],
      win: [[0, mk(6, 40, 125, 24, 112, 14, 4, -22, -8)], [20, mk(4, 168, 172, 30, 120, 14, 4, -22, -8), { jet: false }], [50, mk(4, 165, 172, 30, 120, 14, 4, -22, -8)], [90, mk(6, 40, 125, 24, 112, 14, 4, -22, -8)], [120, mk(6, 40, 125, 24, 112, 14, 4, -22, -8)]]
    }
  };
  const ACTS = {
    kagu: [['idle', '待機'], ['walk', '歩き'], ['jump', 'ジャンプ'], ['guard', 'ガード'], ['hit', 'やられ'], ['U', '通常技 U（柄打ち）'], ['I', '通常技 I（抜刀の大振り）'], ['K', '通常技 K（蹴り）'], ['spA', '火花（居合）'], ['spB', '昇り火（斬り上げ）'], ['spC', '落とし火（空中の斬り下ろし）'], ['sup', '超必殺技 火之迦具土'], ['win', '勝利']],
    mirai: [['idle', '待機'], ['walk', '歩き'], ['jump', 'ジャンプ'], ['guard', 'ガード'], ['hit', 'やられ'], ['U', '通常技 U（腕）'], ['I', '通常技 I（チャージ弾）'], ['K', '通常技 K（ブーツ）'], ['spA', 'エアキャノン'], ['spB', 'ジェットキック'], ['spC', '空中ブースト'], ['sup', '超必殺技 ハイパー台風キャノン'], ['win', '勝利']]
  };
  // the ways of moving (the same keyframes, played with a different character): lean/spread = stance, amp = how big the poses are, tempo = speed, bob = body bounce, steps = hold each pose N frames (stop-motion), hover = float off the ground
  const STYLES = {
    kagu: [
      { id: 'sei', name: '静', desc: '背筋を伸ばして、動きは小さく静か。構えたまま動かず、斬る瞬間だけ速い。いちばん礼儀正しい印象。', lean: -2, spread: 0, amp: 0.85, tempo: 0.85, bob: 0.3, sway: 0, flame: 0.55, trail: 0.6, hold: 1.3 },
      { id: 'ryu', name: '流', desc: '少し低く構えて、流れるようにつながる。体が揺れて、斬撃が大きな弧になる。', lean: 6, spread: 8, amp: 1.0, tempo: 1.0, bob: 1.4, sway: 2.2, flame: 0.85, trail: 1.3, hold: 1.0 },
      { id: 'netsu', name: '熱', desc: '前のめりに足を開き、動きは大きく激しい。刀が燃えて火花が散る。いちばん派手。', lean: 12, spread: 14, amp: 1.25, tempo: 1.15, bob: 2.0, sway: 1.2, flame: 1.25, trail: 1.0, hold: 0.8 }
    ],
    mirai: [
      { id: 'genki', name: '元気', desc: 'いつも跳ねている。ポーズが大げさで、アニメのヒロインのように決めポーズをする。', lean: 4, spread: 4, amp: 1.2, tempo: 1.15, bob: 3.2, hover: 0, steps: 1, jetAlways: false, hold: 1.0 },
      { id: 'meka', name: 'メカ', desc: 'ロボットのようにカクカク動く（コマ送り）。ポーズは正確で、ブースターは短く鋭く噴く。', lean: 0, spread: 2, amp: 1.0, tempo: 1.0, bob: 0.6, hover: 0, steps: 5, jetAlways: false, hold: 1.0 },
      { id: 'fuyu', name: '浮遊', desc: 'ブーツで少し浮いて、地面を滑るように動く。足は垂れ下がり、ゆっくり揺れる。', lean: -2, spread: -10, amp: 0.95, tempo: 0.85, bob: 1.0, hover: 16, steps: 1, jetAlways: true, hold: 1.2 }
    ]
  };

  const ease = x => x * x * (3 - 2 * x);
  function sampleAct(charKey, act, style, time) {
    const kf = K[charKey][act], tempo = style.tempo || 1, total = kf[kf.length - 1][0] * (style.hold || 1) + 22;
    let tt = (time * tempo) % total; if (style.steps > 1) tt = Math.floor(tt / style.steps) * style.steps;
    const sc = (style.hold || 1); let i = 0; const T = j => kf[j][0] * sc;
    while (i < kf.length - 1 && T(i + 1) <= tt) i++;
    const a = kf[i], b = kf[Math.min(i + 1, kf.length - 1)], span = Math.max(1, T(Math.min(i + 1, kf.length - 1)) - T(i)), u = i >= kf.length - 1 ? 0 : ease(clampN((tt - T(i)) / span, 0, 1));
    const p = {}; for (const k of ALLK) p[k] = lerpN(a[1][k] || 0, b[1][k] || 0, u);
    const ex = {}; for (let j = 0; j <= i; j++) if (kf[j][2]) Object.assign(ex, kf[j][2]);
    // keep an effect only for the interval it was set in (fx fires once per keyframe)
    ex.fx = (a[2] && a[2].fx) || null;
    const I = K[charKey].idle[0][1]; // a style's amplitude: how far a pose goes from the neutral one
    const amp = style.amp || 1; if (amp !== 1) for (const k of PK) p[k] = I[k] + (p[k] - I[k]) * amp;
    p.t += style.lean || 0; const sp = (style.spread || 0) * (act === 'jump' ? 0.4 : 1); p.l1u += sp; p.l2u -= sp * 0.8; p.l1l -= sp * 0.2; p.l2l += sp * 0.2;
    if (style.bob && (act === 'idle' || act === 'walk')) { const w = Math.sin(time * 0.22 * tempo * (act === 'walk' ? 1.6 : 1)); p.l1l -= Math.abs(w) * style.bob * 3; p.l2l -= Math.abs(w) * style.bob * 3; p.t += w * style.bob * 0.8; p.a1u += w * style.bob; p.a2u -= w * style.bob; }
    if (style.sway) p.t += Math.sin(time * 0.05) * style.sway;
    return { pose: p, ex, tt, total };
  }

  /* ---------------------------------------------------------------- rendering ---------------------------------------------------------------- */
  function drawChar(c2d, charKey, look, style, act, time, box, facing, hist) {
    const { x, y, s } = box, S = sampleAct(charKey, act, style, time), pose = S.pose, ex = S.ex;
    const keep = ctx; ctx = c2d;
    const st = { t: time, drawn: !!ex.drawn, flame: ex.drawn ? (ex.flame || 0) * (charKey === 'kagu' ? (style.flame || 1) : 1) : 0, jet: !!ex.jet || (style.jetAlways && act !== 'guard' && act !== 'hit'), cannon: !!ex.cannon, battery: 0.5 + 0.4 * Math.sin(time * 0.01), speed: 0, jetLen: style.id === 'meka' ? 0.6 : 1 };
    const hover = (style.hover || 0) * (1 + 0.15 * Math.sin(time * 0.06)) * (act === 'jump' || act === 'spB' || act === 'spC' ? 0.4 : 1);
    const hip = hipFor(pose), J = solve(pose);
    c2d.save(); c2d.translate(x, y - hover * s); c2d.scale(facing * s, -s); c2d.translate(0, hip);
    c2d.lineCap = 'round'; c2d.lineJoin = 'round';
    (charKey === 'kagu' ? drawKagu : drawMirai)(J, look, st);
    // remember where the hands/blade are (screen space) for the trail and the effects
    const m = c2d.getTransform(); const toScr = p => [m.a * p[0] + m.c * p[1] + m.e, m.b * p[0] + m.d * p[1] + m.f];
    const hand = toScr(J.h1), feet = [toScr(J.f1), toScr(J.f2)];
    c2d.restore();
    ctx = keep;
    const fxPt = st.tip || st.muzzle || hand;
    if (hist) { hist.push({ p: st.tip, t: time }); while (hist.length > 14) hist.shift(); }
    return { st, hand, feet, fxPt, ex, S };
  }
  function drawTrail(c2d, hist, col, wMul) {
    if (!hist || hist.length < 2) return;
    c2d.save(); c2d.globalCompositeOperation = 'lighter'; c2d.lineCap = 'round';
    for (let i = 1; i < hist.length; i++) { const a = hist[i - 1].p, b = hist[i].p; if (!a || !b) continue; const k = i / hist.length; c2d.strokeStyle = hexA(col, 0.6 * k); c2d.lineWidth = (2 + 9 * k) * wMul; c2d.beginPath(); c2d.moveTo(a[0], a[1]); c2d.lineTo(b[0], b[1]); c2d.stroke(); }
    c2d.restore();
  }
  function drawFx(c2d, charKey, look, style, r, time, box, facing, fxState) {
    const ex = r.ex; const key = r.S.tt | 0;
    c2d.save(); c2d.globalCompositeOperation = 'lighter';
    if (ex.fx === 'ring' && r.st.cannon) { const k = (time * 0.2) % 1; for (let i = 0; i < 3; i++) { const q = (k + i / 3) % 1; c2d.strokeStyle = hexA(look.glow, 0.7 * (1 - q)); c2d.lineWidth = 3; c2d.beginPath(); c2d.ellipse(r.fxPt[0] + facing * q * 110 * box.s, r.fxPt[1], 6 + 22 * q * box.s, 10 + 36 * q * box.s, 0, 0, Math.PI * 2); c2d.stroke(); } }
    if (ex.fx === 'speed') { for (let i = 0; i < 6; i++) { const yy = r.hand[1] - 30 * box.s + i * 12 * box.s, x0 = r.hand[0] - facing * (40 + i * 14) * box.s; c2d.strokeStyle = hexA(look.glow, 0.5); c2d.lineWidth = 2; c2d.beginPath(); c2d.moveTo(x0, yy); c2d.lineTo(x0 - facing * 60 * box.s, yy); c2d.stroke(); } }
    if (ex.fx === 'flash') { const g = c2d.createRadialGradient(r.hand[0], r.hand[1], 4, r.hand[0], r.hand[1], 130 * box.s); const col = charKey === 'kagu' ? look.flame : look.glow; g.addColorStop(0, hexA(col, 0.55)); g.addColorStop(1, hexA(col, 0)); c2d.fillStyle = g; c2d.beginPath(); c2d.arc(r.hand[0], r.hand[1], 130 * box.s, 0, Math.PI * 2); c2d.fill(); }
    if (charKey === 'kagu' && style.flame > 1 && r.st.drawn && r.st.tip) { for (let i = 0; i < 4; i++) { const ph = ((time * 0.05) + i * 0.27) % 1; c2d.fillStyle = hexA(look.flame, 0.7 * (1 - ph)); c2d.beginPath(); c2d.arc(r.st.tip[0] - facing * ph * 20 * box.s, r.st.tip[1] - ph * 40 * box.s, 2.4 * (1 - ph) * box.s + 0.6, 0, Math.PI * 2); c2d.fill(); } }
    if (charKey === 'mirai' && style.id === 'genki' && (time % 60) < 6) { for (let i = 0; i < 3; i++) { c2d.fillStyle = hexA(look.accent, 0.8); c2d.beginPath(); c2d.arc(r.hand[0] + (i - 1) * 18 * box.s, r.hand[1] - 18 * box.s - i * 4, 2.4, 0, Math.PI * 2); c2d.fill(); } }
    c2d.restore();
  }
  function drawGround(c2d, w, h, y, scheme) {
    c2d.fillStyle = scheme; c2d.fillRect(0, y, w, h - y); c2d.fillStyle = 'rgba(255,255,255,.07)'; c2d.fillRect(0, y, w, 2);
  }

  /* ---------------------------------------------------------------- the page ---------------------------------------------------------------- */
  const store = { get(k, d) { try { const v = localStorage.getItem('dlab.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('dlab.' + k, JSON.stringify(v)); } catch (e) {} } };
  const LOOKS = { kagu: KAGU_LOOKS, mirai: MIRAI_LOOKS }, NAMES = { kagu: 'カグヅチ（炎の侍）', mirai: 'ミライ（ガジェット少女）' };
  const FIELDS = {
    kagu: [['kimono', '着物', 'color'], ['hakama', '袴', 'color'], ['obi', '帯', 'color'], ['hair', '髪', 'color'], ['trim', '差し色', 'color'], ['flame', '炎', 'color'], ['hairStyle', '髪型', ['pony:ポニーテール', 'topknot:高く結う', 'short:短髪']], ['hairLen', '髪の長さ', 'range:1:8'], ['haori', '羽織', 'bool'], ['headband', '鉢巻き', 'bool'], ['hat', '編み笠', 'bool'], ['scar', '傷', 'bool'], ['tabi', '足袋', 'bool']],
    mirai: [['top', '上着', 'color'], ['bottom', 'スカート/ズボン', 'color'], ['hair', '髪', 'color'], ['boot', 'ブーツ', 'color'], ['gauntlet', '腕のガジェット', 'color'], ['glow', '光の色', 'color'], ['accent', '差し色', 'color'], ['pack', '背中の電池', 'color'], ['hairStyle', '髪型', ['twin:ツインテール', 'pony:ポニーテール', 'bob:ショート']], ['head', '頭の飾り', ['goggles:ゴーグル', 'phones:ヘッドホン', 'bow:リボン', 'bandana:バンダナ']], ['outfit', '服', ['hoodie:パーカー', 'sailor:セーラー服', 'cape:ケープ', 'jumpsuit:つなぎ']], ['ear', '猫耳フード', 'bool']]
  };
  const SCALE = { kagu: 1.0, mirai: 0.9 };
  let S = store.get('state', null) || {};
  S.char = S.char || 'kagu'; S.look = S.look || { kagu: 'A', mirai: 'A' }; S.mods = S.mods || { kagu: {}, mirai: {} }; S.style = S.style || { kagu: 'sei', mirai: 'genki' }; S.act = S.act || 'idle'; S.speed = S.speed || 1; S.note = S.note || { kagu: '', mirai: '' }; S.facing = S.facing || 1;
  const save = () => store.set('state', S);
  const curLook = (ck, id) => { const base = LOOKS[ck].find(l => l.id === (id || S.look[ck])); return Object.assign({}, base.o, S.mods[ck][base.id] || {}); };
  const curStyle = ck => STYLES[ck].find(s => s.id === S.style[ck]);

  // cover the game
  try { window.loop = function () {}; } catch (e) {}
  const css = document.createElement('style');
  css.textContent = `
  #dlab{position:fixed;inset:0;z-index:99999;overflow:auto;background:#0f0c1d;color:#ece8f7;font:14px/1.55 system-ui,-apple-system,'Hiragino Sans','Noto Sans JP',sans-serif;padding:0 16px 80px}
  #dlab *{box-sizing:border-box}
  #dlab h1{font-size:20px;margin:18px 0 4px}#dlab h2{font-size:16px;margin:26px 0 8px;padding-top:6px;border-top:1px solid #2a2547}
  #dlab p.s{margin:2px 0 10px;color:#a9a3c4;font-size:13px}
  #dlab .wrap{max-width:1000px;margin:0 auto}
  #dlab .tabs{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
  #dlab button,#dlab select{font:inherit;color:inherit;background:#1d1838;border:1px solid #3a3366;border-radius:8px;padding:7px 12px;cursor:pointer}
  #dlab button.on{background:#5b3fd0;border-color:#8b74ff}
  #dlab .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
  #dlab .card{background:#17132e;border:2px solid #2a2547;border-radius:10px;padding:8px;cursor:pointer;text-align:center}
  #dlab .card.on{border-color:#ff9a4a;background:#221a3a}
  #dlab .card canvas{width:100%;height:auto;display:block;background:#0b0916;border-radius:6px}
  #dlab .card b{display:block;margin-top:4px}#dlab .card small{display:block;color:#a9a3c4;text-align:left;margin-top:2px}
  #dlab .row{display:flex;gap:14px;flex-wrap:wrap}
  #dlab .big{flex:1 1 360px;min-width:280px}
  #dlab .big canvas{width:100%;height:auto;display:block;background:#0b0916;border-radius:10px}
  #dlab .ctl{flex:1 1 280px;min-width:240px}
  #dlab .ctl label{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:4px 0;border-bottom:1px solid #221d3d}
  #dlab input[type=color]{width:44px;height:26px;border:1px solid #3a3366;background:none;padding:0}
  #dlab input[type=range]{width:55%}
  #dlab textarea{width:100%;min-height:90px;background:#120f26;color:inherit;border:1px solid #3a3366;border-radius:8px;padding:8px;font:inherit}
  #dlab .chips{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
  #dlab .chips button{padding:5px 9px;font-size:13px}
  #dlab .three{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
  #dlab .out{white-space:pre-wrap;background:#120f26;border:1px solid #3a3366;border-radius:8px;padding:10px;font-size:13px}
  #dlab a.back{color:#a9a3c4;font-size:12px}`;
  document.head.appendChild(css);
  const root = document.createElement('div'); root.id = 'dlab'; document.body.appendChild(root);
  for (const el of document.body.children) if (el !== root && el.tagName !== 'SCRIPT') el.style.visibility = 'hidden';

  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const views = []; // every animated canvas: {c, kind, ...}
  let tick = 0;
  function build() {
    views.length = 0; const ck = S.char;
    const looks = LOOKS[ck], sty = STYLES[ck];
    root.innerHTML = '';
    const wrap = document.createElement('div'); wrap.className = 'wrap'; root.appendChild(wrap);
    wrap.insertAdjacentHTML('beforeend', `<h1>デザインラボ：新キャラの見た目と動き</h1><p class="s">見た目を4案、動きを3案から選んで、色や飾りを調整できます。決めた内容は一番下の「決定メモ」にまとまるので、それをそのまま送ってください。</p>`);
    const tabs = document.createElement('div'); tabs.className = 'tabs'; wrap.appendChild(tabs);
    for (const k of ['kagu', 'mirai']) { const b = document.createElement('button'); b.textContent = NAMES[k]; if (k === ck) b.className = 'on'; b.onclick = () => { S.char = k; save(); build(); }; tabs.appendChild(b); }
    // 1. looks
    wrap.insertAdjacentHTML('beforeend', `<h2>1. 見た目（4案）</h2><p class="s">気に入った案を選んでください（選ぶと下で色や飾りを調整できます）。</p>`);
    const grid = document.createElement('div'); grid.className = 'grid'; wrap.appendChild(grid);
    for (const l of looks) { const card = document.createElement('div'); card.className = 'card' + (S.look[ck] === l.id ? ' on' : ''); const c = cv(300, 340); card.appendChild(c); card.insertAdjacentHTML('beforeend', `<b>${l.id}. ${l.name}</b><small>${l.desc}</small>`);
      card.onclick = () => { S.look[ck] = l.id; save(); build(); }; grid.appendChild(card); views.push({ c, kind: 'look', look: l.id }); }
    // 2. adjust
    wrap.insertAdjacentHTML('beforeend', `<h2>2. 調整（選んだ案：${S.look[ck]}）</h2><p class="s">色・髪型・飾りを変えられます。右の絵がそのまま変わります。</p>`);
    const row = document.createElement('div'); row.className = 'row'; wrap.appendChild(row);
    const big = document.createElement('div'); big.className = 'big'; const bc = cv(640, 520); big.appendChild(bc); row.appendChild(big); views.push({ c: bc, kind: 'big' });
    const ctl = document.createElement('div'); ctl.className = 'ctl'; row.appendChild(ctl);
    const base = looks.find(l => l.id === S.look[ck]); S.mods[ck][base.id] = S.mods[ck][base.id] || {};
    const setMod = (k, v) => { S.mods[ck][base.id][k] = v; save(); };
    for (const [k, label, type] of FIELDS[ck]) { const cur = curLook(ck)[k]; const lab = document.createElement('label'); lab.append(label);
      let inp;
      if (type === 'color') { inp = document.createElement('input'); inp.type = 'color'; inp.value = cur; inp.oninput = () => setMod(k, inp.value); }
      else if (type === 'bool') { inp = document.createElement('input'); inp.type = 'checkbox'; inp.checked = !!cur; inp.onchange = () => setMod(k, inp.checked); }
      else if (Array.isArray(type)) { inp = document.createElement('select'); for (const o of type) { const [v, t] = o.split(':'); const op = document.createElement('option'); op.value = v; op.textContent = t; if (v === cur) op.selected = true; inp.appendChild(op); } inp.onchange = () => setMod(k, inp.value); }
      else { const [, a, b] = type.split(':'); inp = document.createElement('input'); inp.type = 'range'; inp.min = a; inp.max = b; inp.value = cur; inp.oninput = () => setMod(k, +inp.value); }
      lab.appendChild(inp); ctl.appendChild(lab); }
    const rb = document.createElement('div'); rb.className = 'chips'; ctl.appendChild(rb);
    const reset = document.createElement('button'); reset.textContent = 'この案の調整を元に戻す'; reset.onclick = () => { S.mods[ck][base.id] = {}; save(); build(); }; rb.appendChild(reset);
    const fl = document.createElement('button'); fl.textContent = '向きを反転'; fl.onclick = () => { S.facing *= -1; save(); }; rb.appendChild(fl);
    // 3. motion
    wrap.insertAdjacentHTML('beforeend', `<h2>3. 動き（3案）</h2><p class="s">同じ技を、3つの動きの方向性で見比べられます。技を選んで、気に入った動きを決めてください。</p>`);
    const chips = document.createElement('div'); chips.className = 'chips'; wrap.appendChild(chips);
    for (const [id, name] of ACTS[ck]) { const b = document.createElement('button'); b.textContent = name; if (S.act === id) b.className = 'on'; b.onclick = () => { S.act = id; save(); for (const x of chips.children) x.classList.toggle('on', x === b); }; chips.appendChild(b); }
    const sp = document.createElement('label'); sp.style.cssText = 'display:flex;gap:8px;align-items:center;margin:6px 0'; sp.append('再生の速さ'); const spi = document.createElement('input'); spi.type = 'range'; spi.min = 0.3; spi.max = 1.6; spi.step = 0.1; spi.value = S.speed; spi.oninput = () => { S.speed = +spi.value; save(); }; sp.appendChild(spi); wrap.appendChild(sp);
    const three = document.createElement('div'); three.className = 'three'; wrap.appendChild(three);
    for (const s of sty) { const card = document.createElement('div'); card.className = 'card' + (S.style[ck] === s.id ? ' on' : ''); const c = cv(420, 340); card.appendChild(c); card.insertAdjacentHTML('beforeend', `<b>${s.name}</b><small>${s.desc}</small>`); card.onclick = () => { S.style[ck] = s.id; save(); build(); }; three.appendChild(card); views.push({ c, kind: 'style', style: s.id, hist: [] }); }
    // 4. memo
    wrap.insertAdjacentHTML('beforeend', `<h2>4. 決定メモ</h2><p class="s">選んだ内容がここにまとまります。直したい点（例：もっと地味に、髪を長く、炎を大きく）を下に書いて、全部そのまま送ってください。</p>`);
    const note = document.createElement('textarea'); note.placeholder = 'ここに直したい点や好みを自由に書いてください'; note.value = S.note[ck] || ''; note.oninput = () => { S.note[ck] = note.value; save(); renderOut(); }; wrap.appendChild(note);
    const out = document.createElement('div'); out.className = 'out'; wrap.appendChild(out);
    const cp = document.createElement('div'); cp.className = 'chips'; wrap.appendChild(cp); const cb = document.createElement('button'); cb.textContent = 'メモをコピー'; cb.onclick = () => { const txt = out.textContent; try { navigator.clipboard.writeText(txt).then(() => { cb.textContent = 'コピーしました'; }, () => sel()); } catch (e) { sel(); } function sel() { const r = document.createRange(); r.selectNodeContents(out); const g = getSelection(); g.removeAllRanges(); g.addRange(r); cb.textContent = '選択しました（長押しでコピー）'; } }; cp.appendChild(cb);
    function renderOut() { out.textContent = summary(); }
    window.__renderOut = renderOut; renderOut();
  }
  const NAME_ON = { true: 'あり', false: 'なし' };
  function summary() {
    const lines = [];
    for (const ck of ['kagu', 'mirai']) { const l = LOOKS[ck].find(x => x.id === S.look[ck]), m = S.mods[ck][l.id] || {}, st = curStyle(ck);
      const ch = Object.keys(m).map(k => { const f = FIELDS[ck].find(x => x[0] === k); if (!f) return null; const v = m[k]; let vs = typeof v === 'boolean' ? NAME_ON[v] : v; if (Array.isArray(f[2])) { const o = f[2].find(q => q.split(':')[0] === v); if (o) vs = o.split(':')[1]; } return `${f[1]}=${vs}`; }).filter(Boolean);
      lines.push(`【${NAMES[ck]}】`, `見た目：${l.id}案「${l.name}」${ch.length ? '／調整：' + ch.join('、') : '（調整なし）'}`, `動き：「${st.name}」${st.desc.split('。')[0]}`, `メモ：${S.note[ck] || '（なし）'}`, ''); }
    return lines.join('\n');
  }

  function frame() {
    tick++;
    for (const v of views) { const c = v.c, c2 = c.getContext('2d'), W2 = c.width, H2 = c.height; c2.clearRect(0, 0, W2, H2);
      const ck = S.char; const gy = H2 * 0.88; const grd = c2.createLinearGradient(0, 0, 0, H2); grd.addColorStop(0, '#171230'); grd.addColorStop(1, '#0b0916'); c2.fillStyle = grd; c2.fillRect(0, 0, W2, H2);
      drawGround(c2, W2, H2, gy, '#14102a');
      let look, style, act, time = tick * S.speed, scale;
      if (v.kind === 'look') { look = curLook(ck, v.look); style = STYLES[ck][0]; act = 'idle'; scale = SCALE[ck] * 2.0; time = tick * 0.8; }
      else if (v.kind === 'big') { look = curLook(ck); style = curStyle(ck); act = S.act; scale = SCALE[ck] * 2.7; }
      else { look = curLook(ck); style = STYLES[ck].find(s => s.id === v.style); act = S.act; scale = SCALE[ck] * 1.9; }
      const box = { x: W2 / 2 - (act === 'spB' && ck === 'mirai' ? 20 : 30), y: gy, s: scale }; const r = drawChar(c2, ck, look, style, act, time, box, S.facing, v.hist);
      if (ck === 'kagu' && v.hist && r.st.drawn) drawTrail(c2, v.hist, look.flame, (style.trail || 1) * scale * 0.7);
      drawFx(c2, ck, look, style, r, time, box, S.facing);
    }
    requestAnimationFrame(frame);
  }
  build(); requestAnimationFrame(frame);
  window.DESIGN_LAB = { S, summary, K, STYLES, LOOKS, drawChar, sampleAct, build };
})();
