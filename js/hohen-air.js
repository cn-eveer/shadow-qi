'use strict';
/* ================= Hohen: six air arts and the Stone Crane (1.7.23) =================
   Owner-approved table. Each move is its own stone object; the object is drawn exactly in the hit box (HA_BOX), so the picture is the hit box.
   The air arts hold him up (manualY) for start-up + active and lower him during the recovery, so every move lasts exactly its frame data.
   All of them use stones, so none comes out while a golem is standing (hwBare). No cooldowns. Loaded last. */
let HAIR_ON = true;
// box = [forward0, forward1, up0, up1] from his feet. at = blow number -> frames after start-up where it may first connect.
const HAIR = {
  '→→lp': { id: 'haFan', label: 'Shard Fan', ja: '石片扇', su: 16, ac: 15, rc: 15, at: [0, 5, 10], box: [20, 175, -45, 130], dmg: 13, blk: -8, h: {} },
  '→→lk': { id: 'haStair', label: 'Stair Dive', ja: '石段落とし', su: 16, ac: 18, rc: 18, at: [0], box: [0, 100, -35, 60], dmg: 33, blk: -14, h: { launch: true, bounce: true, launchVy: 10 } },
  '→→hk': { id: 'haWheel', label: 'Ring Wheel', ja: '環の車輪', su: 18, ac: 20, rc: 16, at: [0, 5, 10, 15], box: [-20, 135, -5, 145], dmg: 15, blk: -12, h: {}, arm: 'all' },
  '←←hp': { id: 'haAnvil', label: 'Anvil Drop', ja: '金床落とし', su: 20, ac: 16, rc: 22, at: [0], box: [-5, 115, -70, 70], dmg: 40, blk: -16, h: { launch: true, bounce: true, launchVy: 13.5, overhead: true }, ovh: true },
  '←←lk': { id: 'haGeyser', label: 'Back Geyser', ja: '後ろ噴石', su: 16, ac: 15, rc: 18, at: [0], box: [0, 120, -110, 40], dmg: 36, blk: -10, h: {} },
  '←←hk': { id: 'haGrip', label: 'Sky Grip', ja: '天掴み', su: 18, ac: 15, rc: 22, at: [0], box: [0, 170, -40, 170], dmg: 54, blk: -18, h: { launch: true, bounce: true, launchVy: 11 }, airOnly: true },
};
const HA_CRANE = { id: 'haCrane', label: 'Stone Crane', ja: '石の鶴首', su: 16, ac: 18, rc: 24, at: [0], box: [10, 160, 75, 235], dmg: 46, blk: -18, h: { launch: true, launchVy: 12.5 }, arm: 'air', ground: true };
const HA_ALL = [...Object.values(HAIR), HA_CRANE];
for (const M of HA_ALL) { HEIGHTS.alchemist[M.label] = M.ovh ? 'ovh' : 'mid'; if (typeof LABEL_JA !== 'undefined') LABEL_JA[M.label] = M.ja; }

function haMove(M) {
  return { id: M.id, label: M.label, haM: M, startup: M.su, active: M.ac, recovery: M.rc, air: !M.ground, wind: M.ground ? 'hoThrowW' : 'alBrace',
    pose: { haFan: 'hoThrow', haStair: 'gAim', haWheel: 'gTwin', haAnvil: 'gAim', haGeyser: 'alBrace', haGrip: 'gTwin', haCrane: 'gTwin' }[M.id],
    hitbox: null, noSmear: true, antiDone: true, selfMove: true, noFloor: true, flDone: true, noGuardLag: true, chain: null, launch: false, kd: false,
    onFrame: (f, o, mf) => haFrame(f, o, mf) };
}
function haBox(f, M) { const d = f.facing, [a, b, c, e] = M.box; return { x0: f.x + (d > 0 ? a : -b), x1: f.x + (d > 0 ? b : -a), y0: f.y + c, y1: f.y + e }; }
function haFrame(f, o, mf) {
  const mv = f.move, M = mv.haM, d = f.facing, k = mf - M.su, total = M.su + M.ac + M.rc;
  if (mf === 1) { mv.haDone = []; mv.haY = Math.max(f.y, 40); }
  f.vx = 0; // (all travel is by the numbers below: fixed distances)
  if (!M.ground) {
    mv.manualY = true; f.vy = 0;
    const ahead = d * (o.x - f.x), step = v => { const room = v > 0 && ahead > 0 ? Math.max(0, ahead - 60) : Infinity; f.x = clamp(f.x + d * Math.min(v, room), WALL_L, WALL_R); };
    let y = mv.haY;
    const want = o.state === 'knock' && o.juggle ? clamp(o.y + 20, 40, 190) : clamp(o.y + 45, 45, 120); // (during the start-up he drifts to the height of the one he is going for)
    if (mf <= M.su) { y = mv.haY += clamp(want - mv.haY, -11, 11); }
    else if (k <= M.ac) {
      const u = k / M.ac, top = mv.haY;
      y = top;
      if (M.id === 'haStair') { y = lerp(top, 24, u); step(7); }
      else if (M.id === 'haAnvil') { y = lerp(top, 40, Math.min(1, u * 1.6)); step(2); }
      else if (M.id === 'haWheel') step(4);
      else if (M.id === 'haGeyser') { y = top + 45 * u; f.x = clamp(f.x - d * 6, WALL_L, WALL_R); }
      else if (M.id === 'haGrip') step(3);
      mv.haEnd = y;
    } else y = lerp(mv.haEnd != null ? mv.haEnd : mv.haY, 3, Math.min(1, (k - M.ac) / M.rc)); // (down to the floor over exactly the recovery)
    f.y = Math.max(1, y);
  }
  if (k > 0 && k <= M.ac) {
    const n = M.at.findIndex((t, i) => !mv.haDone[i] && k > t && (i === M.at.length - 1 || k <= M.at[i + 1]));
    if (n >= 0) haHit(f, o, mv, M, n);
  }
  if (mf === M.su) { sfx('swing'); game.shake = Math.max(game.shake, 3); }
}
function haHit(f, o, mv, M, n) {
  if (M.airOnly && !(o.y > 24 || (o.state === 'knock' && o.juggle))) return;
  const box = haBox(f, M), hu = hurtbox(o, false); if (!hu || !overlap(box, hu)) return;
  const last = n === M.at.length - 1;
  const h = { type: M.ovh ? 'overhead' : 'mid', chip: false, proj: false, str: 1, dmg: M.dmg, stun: 26, bstun: 14, push: last ? 2.5 : 0.4, hitstop: last ? 10 : 4, gdrain: M.at.length > 1 ? 4 : 12,
    height: M.ovh ? 'ovh' : 'mid', label: M.label, heavy: true, ...(last || M.at.length === 1 ? M.h : M.ovh ? { overhead: true } : {}) };
  const res = applyHit(f, o, h, Math.sign(o.x - f.x) || f.facing, box, hu);
  if (!res) return;
  mv.haDone[n] = true; f.hitConnected = true; f.lastResult = res === 'hit' ? 'hit' : 'block';
  if (res === 'block') { f.lastMoveTech = false; const left = M.su + M.ac + M.rc - f.mf + (M.ground ? 0 : 2); o.stun = o.st + Math.max(4, left + M.blk); } // (guarded: the minus in the table, counted from the end of the whole move)
}
// ---- the commands
const haKey = inp => (inp.ff ? '→→' : inp.bb ? '←←' : '') + inp.btn;
const haFree = f => f.state === 'walk' || f.state === 'stand' || f.state === 'crouch' || f.state === 'guard' || (f.state === 'bdash' && f.st <= 8);
{ const base = update; update = function (f, o, inp) {
  if (HAIR_ON && OR_ON && f && f.key === 'alchemist' && inp && inp.btn && !inp.sup && !inp.grab && !f.ch.fused && !(typeof hwBare === 'function' && hwBare(f))) {
    let M = null;
    if (f.state === 'jump' && f.y > 24 && !f.airAttacked) M = HAIR[haKey(inp)];
    else if (f.y <= 0 && inp.bb && inp.btn === 'lk' && !inp.down && haFree(f) && !(f.atkCD > 0)) M = HA_CRANE;
    if (M) { f.airAttacked = true; f.facing = Math.sign(o.x - f.x) || f.facing; startMove(f, haMove(M), 1); arguments[2] = inp = { ...inp, btn: null, ff: false, bb: false, bf: false }; f.recBuf = null; }
  }
  return base.apply(this, arguments); }; }
{ const base = startMove; startMove = function (f, mv) {
  const r = base.apply(this, arguments), m = f && f.move;
  if (m && m.haM) { f.pre = 0; [m.startup, m.active, m.recovery] = [m.haM.su, m.haM.ac, m.haM.rc]; const d = f.fd; if (d && d.mv === m && !d.live && !d.done) { d.su = m.startup + 1; d.act = m.active; d.rec = m.recovery; } }
  return r; }; }
// ---- armour: one blow, paid from the guard meter. Ring Wheel: anything but lows and throws. Stone Crane and Sky Shard: blows from the air.
{ const base = hasArmor; hasArmor = function (f) {
  const mv = HAIR_ON && f && f.key === 'alchemist' && f.state === 'attack' && f.move;
  if (mv && mv.haM && mv.haM.arm) return f.mf >= 4 && f.mf <= mv.startup + mv.active && (mv.haM.arm === 'all' || !!(AA_CTX && AA_CTX.air));
  if (mv && mv.gKind === 'sky' && AA_CTX && AA_CTX.air && f.mf >= 3 && f.mf <= mv.startup + mv.active) return true;
  return base.apply(this, arguments); }; }
// ---- drawing: each art is its own stone object, drawn inside its hit box
function haShard(x, y, ang, len, w, pal) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = pal.body; ctx.strokeStyle = `rgba(${pal.hot},1)`; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(len / 2, 0); ctx.lineTo(0, -w); ctx.lineTo(-len / 2, 0); ctx.lineTo(0, w); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
function haDraw(f) {
  const mv = f.move, M = mv.haM, pal = golemPal(f), k = f.mf - M.su, d = f.facing;
  if (k > M.ac + 8) return;
  const B = haBox(f, M), cx = (B.x0 + B.x1) / 2, w = B.x1 - B.x0, top = GROUND - B.y1, bot = GROUND - B.y0, cy = (top + bot) / 2, hgt = bot - top;
  const g = k <= 0 ? clamp(f.mf / M.su, 0, 1) : 1, u = clamp(k / M.ac, 0, 1), back = k > M.ac ? 1 - (k - M.ac) / 8 : 1;
  const near = d > 0 ? B.x0 : B.x1, fx = v => near + d * v; // (v: forward from the near edge of the box)
  ctx.save(); ctx.globalAlpha *= (k <= 0 ? 0.35 + 0.45 * g : 1) * back; ctx.lineCap = 'round';
  if (M.id === 'haFan') { const r = k <= 0 ? w * 0.18 : w * clamp(0.35 + k / 4, 0, 1);
    for (let i = 0; i < 5; i++) { const t = i / 4 - 0.5, y = cy + t * hgt * 0.86 * clamp(r / w, 0.25, 1); haShard(fx(Math.max(16, r - 16 - Math.abs(t) * 30)), y, Math.atan2(y - cy, d * r), 34, 8, pal); }
  } else if (M.id === 'haStair') { const y = bot - 14; ctx.fillStyle = pal.body; ctx.strokeStyle = `rgba(${pal.hot},1)`; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(fx(0), y - 20); ctx.lineTo(fx(w * 0.4), y - 20); ctx.lineTo(fx(w * 0.4), y - 8); ctx.lineTo(fx(w * 0.7), y - 8); ctx.lineTo(fx(w * 0.7), y + 4); ctx.lineTo(fx(w), y + 4); ctx.lineTo(fx(w - 14), y + 14); ctx.lineTo(fx(6), y + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (M.id === 'haWheel') { const r = Math.min(w, hgt) / 2 - 8, a = f.mf * 0.45 * d;
    ctx.strokeStyle = `rgba(${pal.glow},0.8)`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx + d * 8, cy, r * g, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) { const t = a + i * Math.PI / 4; orStone(cx + d * 8 + Math.cos(t) * r * g, cy + Math.sin(t) * r * g, 13, t, pal, k > 0); }
    for (let i = 0; i < 4; i++) { const t = a + i * Math.PI / 2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + d * 8, cy); ctx.lineTo(cx + d * 8 + Math.cos(t) * r * g, cy + Math.sin(t) * r * g); ctx.stroke(); }
  } else if (M.id === 'haAnvil') { const y = k <= 0 ? top + 26 : lerp(top + 26, bot - 34, clamp(k / 6, 0, 1)), s = 0.5 + 0.5 * g;
    ctx.translate(cx, y); ctx.scale(d * s, s); ctx.fillStyle = pal.body; ctx.strokeStyle = `rgba(${pal.hot},1)`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-44, -26); ctx.lineTo(30, -26); ctx.lineTo(58, -14); ctx.lineTo(30, -6); ctx.lineTo(16, 8); ctx.lineTo(32, 32); ctx.lineTo(-34, 32); ctx.lineTo(-18, 8); ctx.lineTo(-30, -6); ctx.lineTo(-44, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = pal.light; ctx.fillRect(-38, -22, 62, 5);
  } else if (M.id === 'haGeyser') { const reach = k <= 0 ? 0.15 : clamp(0.3 + k / 4, 0, 1), sx = fx(14), sy = top + 16;
    for (let i = 0; i < 9; i++) { const t = ((i / 9 + f.mf * 0.11) % 1) * reach, spread = Math.sin(i * 2.4) * 18 * t; orStone(sx + d * t * (w - 30) + spread, sy + t * (hgt - 26), 8 + 7 * t, i + f.mf * 0.3, pal, true); }
  } else if (M.id === 'haGrip') { const close = k <= 0 ? 0 : clamp(k / 6, 0, 1), hx = fx(lerp(60, 95, g));
    for (const s of [-1, 1]) { const y = cy + s * lerp(hgt * 0.44, 30, close); ctx.fillStyle = pal.body; ctx.strokeStyle = `rgba(${pal.hot},1)`; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(hx, y, 26, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 4; i++) orStone(hx + d * (i * 17 - 8), y - s * (16 + Math.sin(i / 3 * Math.PI) * 6), 9, s * i * 0.4, pal, close > 0.8); }
  } else { // Stone Crane: a long stone neck and beak that swings up and over from behind him
    const o = other(f), L2 = 150, ox = f.x - d * 6, oy = GROUND - f.y - 78;
    if (!mv.haDone || !mv.haDone[0]) mv.haAng = clamp(Math.atan2(o.y + 75 - f.y - 78, Math.max(20, d * (o.x - f.x))), 0.3, 1.3); // (the head goes where they are; once it has struck it stays there)
    const sweep = clamp((f.mf - (M.su - 7)) / 7, 0, 1), ang = lerp(2.2, mv.haAng != null ? mv.haAng : 0.6, sweep); // (the swing is over by the first hit frame, so the stones are seen to strike)
    for (let i = 1; i <= 7; i++) { const r = L2 * i / 8; orStone(ox + d * Math.cos(ang) * r, oy - Math.sin(ang) * r - Math.sin(i / 8 * Math.PI) * 18, 9 + i * 1.1, i * 0.5, pal, k > 0 && i > 4); }
    const hx = ox + d * Math.cos(ang) * L2, hy = oy - Math.sin(ang) * L2;
    haShard(hx + d * 14, hy + 8, d > 0 ? 0.55 : Math.PI - 0.55, 52, 13, pal); orStone(hx, hy, 17, 0.3, pal, k > 0);
  }
  ctx.restore();
}
{ const base = drawFighter; drawFighter = function (f) {
  const M = HAIR_ON && f && f.key === 'alchemist' && f.state === 'attack' && f.move && f.move.haM, behind = M && (M.id === 'haWheel' || M.id === 'haCrane'); // (these two pass his head: drawn behind him, so his face is never covered)
  if (behind) haDraw(f);
  const r = base.apply(this, arguments);
  if (M && !behind) haDraw(f);
  return r; }; }
{ const base = orDrawRing; orDrawRing = function (f, g, front) { if (HAIR_ON && f && f.state === 'attack' && f.move && f.move.haM) return; return base.apply(this, arguments); }; } // (the ring's stones are the object)

/* ---- samples (owner: 'properly add samples'): one route for each new art that carries a combo ---- */
if (HAIR_ON && OR_ON) {
  const P = 'lp', H = 'hp', J = 'lk', K = 'hk', s = (key, when, btn, ex) => S(key, when, { btn, ...(ex || {}) }), ff = { ff: true }, bb = { bb: true };
  const jump = () => S('Jump', 'jump', { up: true, jump: true }), up = () => s('↓ + I', 'start', H, { down: true });
  const stairs = () => [s('U', 'air', P), s('U', 'chain', P), s('U', 'chain', P), s('K', 'chain', K)];
  const U = () => s('U', 'air', P), I = () => s('I', 'air', H), Ka = () => s('K', 'air', K), golem = () => s('→ → + I', 'air', H, ff);
  const L = [
    ['Ring Wheel juggle', '環の車輪の追撃', '↓ + I launches, jump, → → + K (Ring Wheel, 4 hits, armoured), then → → + I (the golem), I (pillar), K (comet).', '↓＋Iで浮かせてジャンプ、→→＋K（環の車輪・4ヒット・アーマー）、→→＋I（ゴーレム）、I（石柱）、K（彗星）。',
      [up(), jump(), s('(in air) → → + K', 'airAny', K, ff), golem(), I(), Ka()], 525],
    ['Shard Fan juggle', '石片扇の追撃', '↓ + I, jump, → → + U (Shard Fan, 3 hits), then U, U, → → + I (the golem comes down).', '↓＋I、ジャンプ、→→＋U（石片扇・3ヒット）、U、U、→→＋I（ゴーレム落とし）。',
      [up(), jump(), s('(in air) → → + U', 'airAny', P, ff), U(), U(), golem()], 525],
    ['Anvil Drop: the big bounce', '金床落とし：大バウンド', '↓ + I, jump, ← ← + I (Anvil Drop) bounces them, then U, U, U, K.', '↓＋I、ジャンプ、←←＋I（金床落とし）でバウンドさせ、U、U、U、K。',
      [up(), jump(), s('(in air) ← ← + I', 'airAny', H, bb), ...stairs()], 555],
    ['Stone Crane anti-air: stairs and the golem', '石の鶴首の対空から階段とゴーレム', '← ← + J catches a jump-in (armoured), then U, U, U (stone stairs) and → → + I (the golem).', '←←＋Jで飛び込みを迎え撃ち（アーマー）、U、U、U（石の階段）、→→＋I（ゴーレム）。',
      [s('← ← + J', 'start', J, bb), U(), U(), U(), golem()], 535, { at: 2, inp: { up: true, h: -1 } }],
    ['Sky Grip: catch and throw down', '天掴み：掴んで叩き落とす', '← ← + J catches a jump-in, ↓ + I lifts them again, jump, ← ← + K (Sky Grip only catches someone being juggled) throws them down, then U and the Stone Comet (K).', '←←＋Jで飛び込みを迎え撃ち、↓＋Iで打ち上げ直してジャンプ、←←＋K（天掴みは空中の相手だけを掴む）で叩き落とし、U、石の彗星（K）。',
      [s('← ← + J', 'start', J, bb), up(), jump(), s('(in air) ← ← + K', 'airAny', K, bb), U(), s('K', 'chain', K)], 535, { at: 2, inp: { up: true, h: -1 } }],
  ];
  const n0 = COMBO_SET.alchemist.length;
  const list = L.map(([n, ja, note, jnote, steps, bx, dummy], i) => { const tail = steps.map(q => q.key).filter((q, k, a) => a.indexOf(q) === k).join(', ');
    const d = { name: (n0 + i + 1) + '. ' + n, tail, note, steps, aMeter: 100, ax: 405, bx, gx: 455, ja: { n: (n0 + i + 1) + '. ' + ja, tail, note: jnote } }; if (dummy) d.dummy = dummy; return d; });
  COMBO_SET.alchemist = [...COMBO_SET.alchemist, ...list]; DEMOS.alchemist = [...DEMOS.alchemist, ...list];
}
