'use strict';
/* Air supers for those who had none (owner: 'please include the air supers'): Kuro Lv3; Lyra, Jesse, Kappa, Aldric, Tanaka, Hohen Lv2 and Lv3. (in air) ← ← + O = Lv2 (280), → → + O = Lv3 (385, like the others').
   Built like the other air supers (spec-engine sequences, 'float': js/super-air-home.js brings them down to body height, 330 px at most). Names, numbers: a proposal. */
const SA_ON = true, SA_DEF = {
  kLv3Air: { key: 'ninja', sup: 3, n: 'Shadow Stitch', j: '影縫い', N: 'SHADOW STITCH', h: ['Shadow Blade', 'Shadow Rise'], jh: ['影刃', '影昇り'], k: 14, gap: 10, box: [0, 190, -40, 170], poses: ['kThrust', 'kaI'], wind: 'jump', fin: 'kFin' },
  lyLv2Air: { key: 'psychic', sup: 2, n: 'Hanging Chandelier', j: '水晶の振り子', N: 'HANGING CHANDELIER', h: ['Crystal Swing', 'Chandelier Fall'], jh: ['水晶の振り', 'シャンデリア落とし'], k: 7, gap: 10, box: [0, 190, -40, 190], poses: ['lyCall', 'lyCon'], wind: 'lyOverW', fin: 'lyPower' },
  lyLv3Air: { key: 'psychic', sup: 3, n: 'Eclipse Lens', j: '月食レンズ', N: 'ECLIPSE LENS', h: ['Moon Ray', 'Eclipse'], jh: ['月の光', '月食'], k: 14, gap: 10, box: [0, 190, -40, 190], poses: ['lyPower', 'lyAsc'], wind: 'lyOverW', fin: 'lyPower' },
  jeLv2Air: { key: 'gunman', sup: 2, n: 'Silver Dollar', j: '銀貨の跳弾', N: 'SILVER DOLLAR', h: ['Ricochet Rain', 'Last Dollar'], jh: ['跳弾の雨', '最後の一枚'], k: 9, gap: 6, box: [0, 190, -40, 180], poses: ['jeAirRain', 'jeAirRico'], wind: 'jeAirW', fin: 'jeAirRain' },
  jeLv3Air: { key: 'gunman', sup: 3, n: 'Sundown Lasso', j: '夕焼けの投げ縄', N: 'SUNDOWN LASSO', h: ['Lasso Shot', 'Sundown'], jh: ['投げ縄撃ち', '日没'], k: 14, gap: 10, box: [0, 190, -40, 180], poses: ['jeAirRain', 'jeAirRico'], wind: 'jeAirW', fin: 'jeAirRain' },
  kpLv2Air: { key: 'kappa', sup: 2, n: 'Skipping Shell', j: '水切り甲羅', N: 'SKIPPING SHELL', h: ['Shell Skip', 'Shell Splash'], jh: ['甲羅はね', '甲羅しぶき'], k: 5, gap: 10, box: [-10, 190, -40, 180], poses: ['kpAirBall', 'kpAirX'], wind: 'kpAirW', fin: 'kpAirBall' },
  kpLv3Air: { key: 'kappa', sup: 3, n: 'Cloudburst Bowl', j: '皿の大雨', N: 'CLOUDBURST BOWL', h: ['Cloudburst', 'Bowl Fall'], jh: ['大雨', '皿の滝'], k: 11, gap: 10, box: [0, 190, -40, 200], poses: ['kpAirX', 'kpAirW'], wind: 'kpAirW', fin: 'kpAirX' },
  alLv2Air: { key: 'paladin', sup: 2, n: 'Homeward Shield', j: '帰る大盾', N: 'HOMEWARD SHIELD', h: ['Shield Flight', 'Shield Return'], jh: ['盾の飛翔', '盾の帰還'], k: 4, gap: 11, box: [0, 190, -40, 180], poses: ['alAirBash', 'alAirSmite'], wind: 'alAirW', fin: 'alAirBash' },
  alLv3Air: { key: 'paladin', sup: 3, n: 'Sword of Dawn', j: '夜明けの大剣', N: 'SWORD OF DAWN', h: ['Dawn Blade', 'Daybreak'], jh: ['暁の刃', '夜明け'], k: 11, gap: 10, box: [0, 190, -40, 200], poses: ['alAirSmite', 'alRaiseArms'], wind: 'alAirW', fin: 'alCrossFall' },
  taLv2Air: { key: 'salary', sup: 2, n: 'Stamp of Approval', j: '承認印ラッシュ', N: 'STAMP OF APPROVAL', h: ['Approved', 'Final Approval'], jh: ['承認', '最終承認'], k: 4, gap: 11, box: [0, 190, -40, 180], poses: ['taAirCase', 'taAirCard'], wind: 'taAirW', fin: 'taAirMeteor' },
  taLv3Air: { key: 'salary', sup: 3, n: 'Red-Eye Flight', j: '深夜便', N: 'RED-EYE FLIGHT', h: ['Boarding Call', 'Takeoff'], jh: ['搭乗案内', '離陸'], k: 11, gap: 10, box: [0, 190, -40, 200], poses: ['taAirCard', 'taAirCase'], wind: 'taAirW', fin: 'taAirKnee' } };
for (const [id, D] of Object.entries(SA_DEF)) { const lv3 = D.sup === 3, hits = [];
  for (let i = 0; i < D.k; i++) hits.push({ l: D.h[0], h: 'mid', su: i ? D.gap : 22, ac: 3, rc: 0, g: null, ht: null, a: D.box, dm: 20 });
  hits.push({ l: D.h[1], h: 'mid', su: 16, ac: 4, rc: lv3 ? 36 : 24, g: lv3 ? -40 : -18, ht: 'hit:kd', a: D.box, dm: 60 });
  const q = specSeqDef({ nm: `Lv${D.sup} Super: ${D.n} (air)`, hits }, { go: 'air', air: 'float', winds: [D.wind], poses: D.poses }, { owner: D.key, sup: D.sup, name: D.N, gap: -1 });
  const F = q.hits[q.hits.length - 1]; if (POSES[D.fin]) F.pose = D.fin;
  KSEQ[id] = q; SPEC[D.key].ids.add(id); SPEC[D.key].sup[D.sup + 'a'] = id; D.h.forEach(l => { SPEC[D.key].HT[l] = 'mid'; });
  if (typeof LABEL_JA !== 'undefined') { D.h.forEach((l, i) => { LABEL_JA[l] = D.jh[i]; }); LABEL_JA[q.label] = `Lv${D.sup}超必殺技：${D.j}（空中）`; } JA_SUPER[D.N] = D.j; }
{ const base = kuroSuperId; kuroSuperId = function (f, inp) { if (SA_ON && f && f.y > 0 && (inp.ff || inp.bb)) for (const id in SA_DEF) { const D = SA_DEF[id]; if (D.key === f.key && D.sup === (inp.ff ? 3 : 2)) return f.meter >= D.sup * 100 ? id : null; } return base.apply(this, arguments); }; }
const SA_TOTAL = { alcLv2Air: 280, alcLv3Air: 385, alLv2Air: 280, alLv3Air: 385, taLv2Air: 280, taLv3Air: 385, kLv3Air: 385, lyLv2Air: 280, lyLv3Air: 385, jeLv2Air: 280, jeLv3Air: 385, kpLv2Air: 280, kpLv3Air: 385 }, SA_RAW = { alcLv2Air: 253, alcLv3Air: 286, alLv2Air: 116, alLv3Air: 224, taLv2Air: 143, taLv3Air: 287, kLv3Air: 340, lyLv2Air: 200, lyLv3Air: 340, jeLv2Air: 240, jeLv3Air: 340, kpLv2Air: 160, kpLv3Air: 287 }, SA_REACH = 440; // (what the raw rows land for on a standing opponent; measured)
{ const base = dmgTune; dmgTune = function (a, h, dmg) { const id = a.move && a.move.id; if (!SA_TOTAL[id] || !SA_RAW[id] || !(dmg > 0)) return base.apply(this, arguments);
  if (a.dtSerial !== a.serial) { a.dtSerial = a.serial; a.dtCarry = 0; } const w = dmg * SA_TOTAL[id] / SA_RAW[id] + a.dtCarry, out = Math.max(1, Math.round(w)); a.dtCarry = w - out; return out; }; }
// fixed range: nothing further than SA_REACH px from where the super began
{ const base = applyHit; applyHit = function (a, d, h, ...z) { const m = a && a.state === 'attack' && a.move; if (SA_ON && m && SA_DEF[m.id] && !d.juggle && !(m.sr && m.sr.got) && Math.abs(d.x - (a.sahX0 == null ? a.x : a.sahX0)) > SA_REACH) return null; return base.call(this, a, d, h, ...z); }; }

/* Hohen's: stones, like his air arts (js/hohen-air.js), in the same frame the others have. Falling Obelisk (Lv2, on a mark), Stone Tide (Lv3, a low tide of rocks along the floor). */
const SA_HO = { alcLv2Air: { n: 'Falling Obelisk', j: '落ちる石碑', N: 'FALLING OBELISK', h: ['Obelisk', 'Last Obelisk'], jh: ['石碑', '最後の石碑'], k: 6, gap: 12, su: 20, rc: 28, cost: 200, d: 34, e: 76, blk: -18 },
  alcLv3Air: { n: 'Stone Tide', j: '石の大波', N: 'STONE TIDE', h: ['Rock Wave', 'Great Rock Wave'], jh: ['岩波', '大岩波'], k: 13, gap: 13, su: 20, rc: 40, cost: 300, d: 23, e: 86, blk: -39 } };
for (const [id, D] of Object.entries(SA_HO)) { AL_COST[id] = D.cost; HEIGHTS.alchemist[D.n] = 'mid'; D.h.forEach((l, i) => { HEIGHTS.alchemist[l] = 'mid'; OVH_EXEMPT.add(l); /* (guarded crouching too) */ LABEL_JA[l] = D.jh[i]; }); LABEL_JA[D.n] = D.j; JA_SUPER[D.N] = D.j; }
function saHoMove(id) { const D = SA_HO[id], kHits = []; for (let i = 0; i <= D.k; i++) kHits.push({ su: D.su + 2 + i * D.gap + (i === D.k ? 6 : 0), act: 3 }); const z = kHits[D.k].su + 3;
  return { id, super: true, name: D.N, label: D.n, kHits, startup: D.su, active: z - D.su, recovery: D.rc, air: true, wind: 'alBrace', pose: 'gTwin', hitbox: null, noSmear: true, antiDone: true, selfMove: true, noFloor: true, flDone: true, noGuardLag: true, chain: null, launch: false, kd: false, manualY: true,
    onStart(f) { f.invul = z + 4; f.saN = 0; f.sahX0 = f.x; },
    onFrame(f, o, mf) { const mv = f.move, dir = Math.sign(o.x - f.x) || f.facing, gap = Math.abs(o.x - f.x); f.vx = f.vy = 0; f.invul = Math.max(f.invul || 0, mf < z ? 2 : 0);
      if (mf >= 2 && mf < z - 8 && gap > 100 && Math.abs(f.x - f.sahX0) < (id === 'alcLv3Air' ? 480 : 330)) f.x = clamp(f.x + dir * Math.min(14, gap - 100), WALL_L, WALL_R);
      if (mf < z) f.y = Math.max(30, f.y > 30 ? f.y - 12 : 30); else f.y = Math.max(1, 30 * (1 - (mf - z) / D.rc));
      const n = f.saN; if (n > D.k || mf < kHits[n].su) return; if (mf > kHits[n].su + 2) { f.saN++; return; }
      const real = other(f), hu = hurtbox(real, false), d = f.facing, box = { x0: f.x + (d > 0 ? 0 : -190), x1: f.x + (d > 0 ? 190 : 0), y0: f.y - 40, y1: f.y + 170 }; if (!hu || !(typeof sshBoxes === 'function' && sshBoxes(f)) && !overlap(box, hu) || Math.abs(real.x - f.sahX0) > SA_REACH && !(mv.sr && mv.sr.got)) return;
      const last = n === D.k, res = applyHit(f, real, { type: 'mid', chip: true, proj: false, str: 1, dmg: last ? D.e : D.d, stun: 30, bstun: 20, push: last ? 3 : 0, hitstop: last ? 12 : 4, gdrain: 5, height: 'mid', label: D.h[last ? 1 : 0], heavy: true, superHit: true, ...(last ? { kd: true, kdVx: 7, kdVy: 11 } : {}) }, d, box, hu);
      if (!res) return; f.saN++; f.hitConnected = true; f.lastResult = res === 'hit' ? 'hit' : 'block';
      if (res === 'block') real.stun = real.st + (last ? Math.max(4, z + D.rc - mf + D.blk) : D.gap + 12); else if (!last) real.stun = Math.max(real.stun, real.st + D.gap + 12); } }; }
{ const base = update; update = function (f, o, inp) {
  if (SA_ON && f && f.key === 'alchemist' && inp && inp.btn && inp.sup && (inp.ff || inp.bb) && f.state === 'jump' && f.y > 24 && !f.airAttacked && !f.ch.fused && !(typeof hwBare === 'function' && hwBare(f))) { const id = inp.ff ? 'alcLv3Air' : 'alcLv2Air';
    if (f.meter >= AL_COST[id]) { f.airAttacked = true; f.facing = Math.sign(o.x - f.x) || f.facing; const m0 = f.meter; startMove(f, saHoMove(id), 1); f.meter = Math.max(0, m0 - AL_COST[id]); arguments[2] = inp = { ...inp, btn: null, sup: false, ff: false, bb: false }; f.recBuf = null; } }
  return base.apply(this, arguments); }; }
