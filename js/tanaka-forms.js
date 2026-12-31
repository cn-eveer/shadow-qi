'use strict';
/* ================= Tanaka has other supers in each form (1.8.8, owner: 'different supers and different animations per possession, for lvl 1,2,3 in air and ground') =================
   The form he is in when the super STARTS decides (mv.taForm; it stays when the 10 seconds run out in the middle). Same frames, damage, range and the same answer per slot in every form
   (Lv1 jump, Lv2 duck, Lv3 jump, air Lv1 jump, air Lv2 leave the mark, air Lv3 duck), so there is nothing new to learn; name, picture, body and the shape of the blows (js/super-shapes.js 'taPaper_angel') are the form's own.
   New: an air Lv1 for the two forms ((in air) O, 1 bar), rules and numbers as on the floor (js/lv1/kit.js, C.air). Pictures: js/lv1/salary-<form>.js, js/looks/salary-<form>.js; bodies: js/looks/show/salary.js; worlds: js/looks/drama/salary-<form>.js */
const TF = {
  angel: { taPaper: ['Thousand Pardons', '千の赦し', ['Pardon', 'Last Pardon'], ['赦し', '最後の赦し']], taExpress: ['Procession of the Low Gate', '天門の行列', ['Procession', 'Gate Closes'], ['行列', '閉門']],
    taLv2Air: ['The Weighing', '天秤の裁き', ['Weighed', 'Found Wanting'], ['計量', '裁定']], taLv3Air: ["Seraph's Commute", '熾天使の通勤', ['Wing Beat', 'Arrival'], ['羽ばたき', '到着']] },
  devil: { taPaper: ['Clause Storm', '違約の嵐', ['Clause', 'Final Clause'], ['条項', '最終条項']], taExpress: ['Overtime Pit', '残業地獄', ['Overtime', 'No Way Home'], ['残業', '帰れない']],
    taLv2Air: ['Garnishment', '差し押さえの爪', ['Seizure', 'Garnished'], ['差押え', '全額没収']], taLv3Air: ['Red-Eye Repossession', '真夜中の取り立て', ['Collection', 'Paid in Full'], ['取り立て', '完済']] } };
for (const M of Object.values(TF)) for (const R of Object.values(M)) { JA_SUPER[R[0].toUpperCase()] = R[1]; LABEL_JA[R[0]] = R[1]; R[2].forEach((l, i) => { LABEL_JA[l] = R[3][i]; SPEC.salary.HT[l] = 'mid'; }); }
const tfRow = (f, m) => f && f.key === 'salary' && f.taMode && m && TF[f.taMode] && TF[f.taMode][m.id] || null;
{ const base = startMove; startMove = function (f, mv, ...z) { const r = base.call(this, f, mv, ...z), m = f && f.state === 'attack' && f.move, R = m && m.super && !m.lv1 && !m.taForm && tfRow(f, m);
  if (R) { m.taForm = f.taMode; m.taRow = R; m.label = R[0]; m.name = R[0].toUpperCase(); if (game.superFlash && game.superFlash.f === f) game.superFlash.name = m.name; if (f.fd && f.fd.mv === m) f.fd.label = R[0]; } return r; }; }
{ const base = applyHit; applyHit = function (a, d, h, ...z) { const m = a && a.state === 'attack' && a.move, R = m && m.taRow; if (R && h) h = { ...h, label: R[2][a.mf >= m.kHits[m.kHits.length - 1].su - 1 ? 1 : 0] }; return base.call(this, a, d, h, ...z); }; }
/* the air Lv1 */
{ const base = update; update = function (f, o, inp) {
  if (f && f.key === 'salary' && f.taMode && inp && inp.btn && inp.sup && !inp.ff && !inp.bb && !inp.down && f.state === 'jump' && f.y > 24 && !f.airAttacked && f.meter >= 100 && LV1.salary[f.taMode + 'Air']) { const m0 = f.meter; f.airAttacked = true; lv1Go(f, f.taMode + 'Air'); f.meter = Math.max(0, m0 - 100); f.invul = f.move.startup + 1; if (game.superFlash && game.superFlash.f === f) game.superFlash.t = game.superFlash.max = LV1_CUT; f.recBuf = null; arguments[2] = { ...inp, btn: null, sup: false }; }
  return base.apply(this, arguments); }; }
lv1Ja(); for (const k of ['angel', 'devil', 'angelAir', 'devilAir']) if (LV1.salary[k]) LABEL_JA[LV1.salary[k].n] = LV1.salary[k].j;
for (const C of Object.values(LV1.salary)) if (C && C.air) OVH_EXEMPT.add(C.n); // (he hovers, but these are no jump attacks: guarded standing or crouching, like every Lv1)
