'use strict';
/* JESSE: THE DUEL AT NOON. DRAWING ONLY. The hand leads and the body stays quiet: tall, one hip cocked, the gun hand loose by the holster, the other thumb in her belt.
   A blow = a short draw to the hip or a level arm, the muzzle stopped dead where the bullet leaves, the kick rolling up wrist - elbow - shoulder, and (when there is time) a road-agent spin back into her hand.
   An arm is written as two angles [upper, forearm] (0 = hanging, 90 = forward): the gun points along the forearm, so the muzzle is where the numbers put it. */
(() => {
const { clamp, mix, ss, eo, RAD } = LK, O = MO.make('gunman', { under: true, out: 8, stance: (q, e, m, V) => stance(q, e) }), V = O.V;
/* G(hip height, lean, head, front foot, back foot, front (gun) arm, back arm, extra) */
const arm = (p, n, a) => { p['a' + n + 'u'] = a[0]; p['a' + n + 'l'] = a[1]; };
const G = (H, t, hd, f1, f2, a1, a2, x) => { const p = V(H, t, hd, f1, f2, [20, H + 10], [-10, H + 10], x); arm(p, 1, a1); if (a2.h) { const s = V(H, t, hd, f1, f2, [20, H + 10], a2.h, x); p.a2u = s.a2u; p.a2l = s.a2l; } else arm(p, 2, a2); return p; };
const hit = k => Math.pow(k, 2.2), out = k => 1 - Math.pow(1 - k, 3);
const BELT = [-42, 34], LOOSE = [7, 22], HOLSTER = [-26, 24];
const F = [20], R = [-22], WIDE = [34], BACK = [-36];

/* ---------- stances ---------- */
const REST = G(69, -3, 4, [17], [-13], [9, 30], BELT, { pt: 14, tw: 6 });
const stance = (q, e) => { const f = e.f, s = e.state === 'walk' || (e.state === 'stand' && Math.abs(e.vx) > 0.6) ? 'walk' : e.state; if (e.y > 2 || (e.mv && !e.sup)) return q;
  if (s === 'stand') { const br = Math.sin(e.fr * 0.05), tw = e.fr % 190, tap = tw < 24 ? Math.sin(tw / 24 * Math.PI * 4) : 0; /* (now and then the fingers play over the grip) */
    let r = G(69 + br * 0.9, -3 + br * 0.7, 5 - br * 0.6, [17], [-13], [8 + br, 24 + br * 2 + tap * 9], [BELT[0] - br, BELT[1]], { pt: 14, tw: 6 });
    const c = e.fr % 640, bump = (k, a = 0.2) => ss(clamp(Math.min(k / a, (1 - k) / a), 0, 1));
    if (c < 46) r = O.blendW(r, G(69, -3, 4, [17], [-13], [44, 112], BELT, { pt: 14, tw: 6 }), bump(c / 46)); /* the spin */
    else if (c >= 220 && c < 262) r = O.blendW(r, G(70, -5, 12, [17], [-13], [72, 160], BELT, { pt: 14, tw: 4 }), bump((c - 220) / 42, 0.3)); /* two fingers to the brim, in front of her face */
    else if (c >= 430 && c < 462) r = O.blendW(r, G(68, -5, 8, [30, 4], [-13], [-6, 36], BELT, { pt: 14, tw: 6 }), bump((c - 430) / 32)); /* the spur */
    r.hu = hipFor(r); return e.st < 6 ? O.blendW(q, r, ss((e.st + 1) / 6)) : r; }
  if (s === 'walk') { const fw = e.vx >= 0, w = Math.sin(e.fr * 0.14), r = { ...q, t: (fw ? -4 : -7) + Math.sin(e.fr * 0.28) * 1.2, c: 0, hd: fw ? 6 : 10, tw: 8 + w * 9, pt: 10 - w * 8 }; arm(r, 1, fw ? [5 - w * 4, 24 - w * 5] : [12, 56]); arm(r, 2, BELT); delete r.hu; return r; } /* a slow saunter; backing off the gun comes up a little */
  if (s === 'guard' || s === 'blockstun') { const r = { ...q, t: -7, c: 0, hd: 9, tw: 26 }; arm(r, 1, [34, 150]); arm(r, 2, [8, 116]); delete r.hu; return r; } /* the near shoulder turned in, the barrel up beside the brim */
  return q; };

/* ---------- the blows ---------- */
const M = {};
const def = (label, K) => { M[label] = { T: 10, at: 0, ...K }; };
/* wind-up: the hand falls to the holster; contact; the kick: wrist, then elbow, then shoulder */
const W = (H, t, f1, f2, a1, a2, x) => G(H, t, 4, f1, f2, a1 || [-34, 34], a2 || BELT, x);
const kick = (C, a, b) => { const p = { ...C, a1l: C.a1l + a }; p.a1u = C.a1u + b; return p; };
const rolled = (C, frames, k = 1) => [[10, C, hit], [11.6, C], [13.2, kick(C, 34 * k, 2), out], [15.5, kick(C, 52 * k, 16 * k), out]];

/* U Hip Shot: the smallest thing she does. The hand drops, the gun is out, the elbow never leaves the ribs */
const HIP = G(70, -5, 6, [21], [-15], [58, 101], BELT, { pt: 14, tw: 10 });
def('Hip Shot', { one: 1, pre: [[3.5, W(69, -3, [19], [-13])], [7, W(68, -2, [20], [-14], [10, 70])]], X: [[10, HIP, k => k], [12, HIP], [13.5, kick(HIP, 36, 0), out], [15.5, kick(HIP, 40, 14), out]], fin: [[0.35, G(70, -3, 5, [19], [-14], [18, 92], BELT, { pt: 14 }), ss]] });
/* I Twin Shot: both guns from the hips, elbows pinned back, she sinks an inch */
const TWIN = G(57, 2, 2, [32], [-30], [14, 88], [-12, 90], { tw: 4 }), TWIN2 = G(57, -1, 4, [32], [-30], [15, 91], [-10, 90], { tw: -10 });
def('Twin Shot', { pre: [[4, W(66, -4, F, R, [-30, 38], [-40, 30])], [7.5, W(58, 3, [30], [-28], [-30, 66], [-44, 60])]], X: [[10, TWIN, hit], [12, TWIN2], [13.8, kick(TWIN2, 34, 0), out], [16, kick({ ...TWIN2, a2l: 122 }, 44, 14), out]], fin: [[0.4, G(62, -3, 5, F, R, [6, 108], [-22, 96]), ss]] });
/* K Heavy Shot: the old duel. Muzzle up beside the hat, lowered onto the mark at arm's length, the other hand behind her back */
const HVY = G(71, -7, 6, [27], [-25], [86, 93], [-52, -20], { tw: 22 });
def('Heavy Shot', { one: 1, spin: [7, 22, 1], pre: [[4, W(70, -3, [24], [-20], [20, 150], [-48, -8])], [7.6, G(71, -8, 6, [27], [-25], [58, 172], [-52, -20], { tw: 20 })]], X: [[10, HVY, hit], [12, HVY], [13.6, kick(HVY, 44, 4), out], [16.5, G(70, -13, 10, [27], [-25], [122, 172], [-52, -20], { tw: 6 }), out]], fin: [[0.3, G(70, -9, 8, [26], [-23], [84, 170], [-50, -10], { tw: 10 }), ss], [0.68, G(69, -4, 5, [20], [-16], [30, 80], BELT), ss]] });
/* J Shin Shot: a long low dip of the front knee, the arm straight down the line, the free arm thrown back for balance */
const SHIN = G(45, 22, -14, [48], [-36], [32, 61], [-56, -18], { tw: 8 });
def('Shin Shot', { one: 1, pre: [[4, W(66, -2, F, R, [-30, 34], [-50, -6])], [7.5, G(56, 10, -6, [40], [-30], [-20, 70], [-60, -20])]], X: [[10, SHIN, hit], [12, SHIN], [14, kick(SHIN, 30, 0), out], [16.5, kick(SHIN, 40, 16), out]], fin: [[0.45, G(58, 8, -4, [34], [-28], [16, 80], [-40, 10]), ss]] });
/* down U Snap Shot: a compact gunfighter's squat, a flick off the knee */
const SNAP = G(34, 5, -2, [26], [-28], [42, 70], [24, 82], {});
def('Snap Shot', { cr: 1, pre: [[4, G(38, 6, 0, [24], [-26], [24, 74], [20, 90])], [7.5, G(34, 8, -2, [26], [-28], [8, 92], [22, 86])]], X: [[10, SNAP, hit], [12, SNAP], [13.5, kick(SNAP, 40, 0), out], [15.5, kick(SNAP, 52, 12), out]], fin: [[0.4, G(36, 6, 0, [25], [-27], [20, 100], [20, 88]), ss]] });
/* down J Crouch Shot: one knee down, the reach along the floor, the free hand bracing on it */
const CRL = G(29, 26, -14, [34], [-42], [46, 58], [14, 10], {});
def('Crouch Shot', { one: 1, cr: 1, pre: [[4, G(36, 14, -6, [28], [-36], [-24, 40], [20, 30])], [7.5, G(32, 20, -10, [34], [-42], [0, 86], [16, 14])]], X: [[10, CRL, hit], [12, CRL], [14, kick(CRL, 30, 0), out], [16.5, kick(CRL, 40, 10), out]], fin: [[0.45, G(34, 14, -6, [28], [-36], [20, 92], [6, 40]), ss]] });
/* down K Ground Shot: flat and long, the butt cupped in both hands */
const GRND = G(27, 32, -18, [52], [-44], [58, 62], [56, 84], { tw: 6 });
def('Ground Shot', { cr: 1, pre: [[4, G(40, 2, 6, [30], [-34], [50, 150], [30, 130])], [7.5, G(34, 14, -4, [44], [-40], [40, 130], [34, 118])]], X: [[10, GRND, hit], [12, GRND], [14, kick(GRND, 40, 8), out], [17, G(30, 14, -6, [50], [-42], [96, 156], [80, 140]), out]], fin: [[0.35, G(30, 18, -10, [46], [-42], [70, 140], [56, 118]), ss], [0.7, G(34, 16, -8, [34], [-38], [34, 90], [28, 70]), ss]] });
/* down I Sky Shot: the barrel laid over the other forearm, sighted down into the boards */
const SKY = G(46, 12, -4, [36], [-34], [46, 66], [36, 106], { tw: -10 });
def('Sky Shot', { pre: [[3, G(60, -4, 6, F, R, [10, 120], [20, 90])], [6.5, G(48, 4, 0, [34], [-32], [44, 130], [34, 104], { tw: -14 })], [8.6, G(46, 9, -2, [36], [-34], [50, 100], [36, 106], { tw: -10 })]], X: [[10, SKY, hit], [12.5, SKY], [15, kick(SKY, 52, 8), out], [18, kick(SKY, 70, 16), out]], fin: [[0.2, G(64, -6, 2, F, R, [130, 178], [20, 90]), ss], [0.46, G(66, -7, 0, F, R, [132, 180], [8, 60])], [0.82, G(70, -3, 6, [18], [-14], [-6, 16], BELT, { pt: 14 }), ss], [1, G(70, -3, 6, [18], [-14], [-6, 16], BELT, { pt: 14 })]] });

/* ---------- strings: the other gun, crossed guns, a turn on the heel ---------- */
const SEC = G(68, -5, 6, [24], [-20], [52, 166], [68, 100], { tw: -22 });
def('Second Shot', { pre: [[5, G(68, -3, 5, [22], [-18], [46, 138], [-28, 50], { tw: 4 })], [8, G(68, -4, 5, [23], [-19], [50, 156], [10, 100], { tw: -12 })]], X: [[10, SEC, hit], [12, SEC], [14, { ...SEC, a2l: 134, a1u: 30, a1l: 120 }, out]], fin: [[0.4, G(69, -3, 5, [20], [-16], [16, 90], [40, 140]), ss]] });
const CRS = G(64, -8, 6, [28], [-26], [38, 98], [14, 76], { tw: -4 });
def('Cross Draw', { pre: [[5, G(66, 2, 0, F, R, [20, -30], [52, 160], { tw: 20 })], [7.8, G(62, 4, -2, [26], [-24], [10, -10], [30, 140], { tw: 10 })]], X: [[10, CRS, hit], [11.5, CRS], [13.5, { ...kick(CRS, 40, 4), a2l: 40 }, out]], fin: [[0.45, G(68, -4, 5, F, R, [30, 130], [-10, 60]), ss]] });
const SPN = G(40, 18, -10, [40], [-40], [36, 62], [-76, -40], { tw: 16 });
def('Spin Shot', { pre: [[4.5, G(52, -4, 8, [8], [-20], [-40, 30], [60, 110], { tw: 74, pt: 56 })], [8, G(44, 8, -2, [28], [-30], [-20, 60], [10, 60], { tw: -30, pt: -20 })]], X: [[10, SPN, hit], [12, SPN], [14, kick(SPN, 40, 8), out]], fin: [[0.45, G(56, 4, 0, [30], [-30], [24, 90], [-40, 0]), ss]] });
const BLAST = G(52, 18, -10, [56], [-52], [56, 88], [44, 92], { tw: 4 });
def('Point-Blank Blast', { pre: [[4.5, G(58, -6, 8, [18], [-30], [-40, 80], [-46, 66], { tw: -30 })], [8, G(56, -2, 6, [38], [-40], [-36, 96], [-42, 80], { tw: -20 })]], X: [[10, BLAST, hit], [12, BLAST], [14, kick(BLAST, 46, 16), out], [17.5, G(56, -10, 12, [50], [-50], [130, 176], [96, 150]), out]], fin: [[0.4, G(62, -8, 8, [34], [-36], [86, 172], [40, 120]), ss], [0.72, G(68, -4, 5, F, R, [30, 80], BELT), ss]] });
const RICO = G(60, 16, -8, [34], [-32], [18, 56], [-60, -24], {});
def('Ricochet Launcher', { one: 1, spin: [8, 20, 1], pre: [[4.5, G(68, -6, 8, F, R, [-70, -30], BELT, { tw: 50 })], [8, G(64, 4, 0, [30], [-28], [-46, -6], BELT, { tw: 20 })]], X: [[10, RICO, hit], [12.5, RICO], [15, kick(RICO, 60, 10), out]], fin: [[0.4, G(66, -2, 4, F, R, [36, 130], BELT), ss]] });
/* the finale: she fans the hammer with the flat of the other hand */
const FAN = (a, h, H = 60, t = -6, f1 = [26], f2 = [-28]) => G(H, t, 8, f1, f2, [18, a], { h }, { tw: 6 });
def('Hammer Fan Finale', { lag: { a2u: 0, a2l: 0 }, spin: [10, 22, 2], pre: [[4, W(68, -3, F, R, [-32, 34], [-20, 40])], [8, FAN(84, [6, 104])]], X: [[10, FAN(91, [34, 90]), hit], [11, FAN(104, [14, 108])], [12, FAN(90, [36, 88]), hit], [13, FAN(108, [12, 110])], [14, FAN(90, [36, 86], 58, -8), hit], [16.5, G(60, -11, 10, [28], [-30], [34, 142], [-30, 30]), out]], fin: [[0.45, G(65, -6, 6, F, R, [40, 120], BELT), ss]] });
const LOW2 = G(36, 22, -12, [46], [-38], [30, 150], [46, 60], { tw: -18 });
def('Low Shot 2', { cr: 1, pre: [[5, G(40, 14, -6, [40], [-34], [40, 120], [-30, 50])], [8, G(36, 20, -10, [46], [-38], [36, 140], [0, 90], { tw: -12 })]], X: [[10, LOW2, hit], [12, LOW2], [14, { ...LOW2, a2l: 96 }, out]], fin: [[0.45, G(40, 14, -6, [38], [-34], [20, 100], [30, 100]), ss]] });
const GUT = G(27, 34, -22, [56], [-46], [44, 66], [-70, -40], { tw: 14 });
def('Gutter Shot', { one: 1, cr: 1, pre: [[4.5, G(52, -8, 10, [20], [-28], [110, 165], [-50, -10])], [8, G(36, 20, -10, [48], [-42], [60, 140], [-60, -30])]], X: [[10, GUT, hit], [12, GUT], [14.5, kick(GUT, 40, 14), out]], fin: [[0.4, G(32, 24, -16, [50], [-44], [50, 130], [-40, 0]), ss], [0.74, G(40, 12, -6, [32], [-34], [20, 80], [-30, 20]), ss]] });

/* ---------- specials ---------- */
/* Fan the Hammer: the hip gun does not move a hair; three slaps of the palm. Then the spin */
def('Fan the Hammer', { at: 2, lag: { a2u: 0, a2l: 0 }, pre: [[3, W(68, -4, [22], [-22], [-34, 36], [0, 60])], [6.5, FAN(78, [30, 112])], [8.8, FAN(86, [2, 108])]], X: [[10, FAN(89, [36, 88]), hit], [11, FAN(96, [10, 108])], [12, FAN(89, [38, 86]), hit], [13, FAN(98, [8, 110])], [14, FAN(89, [38, 84], 59, -8), hit], [17, G(60, -10, 10, [26], [-28], [30, 138], [-30, 30]), out]], fin: [[0.3, G(70, -7, 2, F, R, [40, 164], [-40, 172]), ss], [0.66, G(70, -7, 2, F, R, [40, 164], [-40, 172])], [1, G(69, -4, 5, [20], [-16], [14, 60], BELT), ss]] });
/* Quick Draw: nothing moves but the hand. Then the road-agent spin, back into the leather, two fingers to the brim */
const QD = G(72, -3, 5, [20], [-17], [80, 93], BELT, { pt: 14, tw: 14 });
def('Quick Draw', { one: 1, spin: [5, 17, 1.5], pre: [[3, G(69, -2, 8, [18], [-14], [-22, 34], BELT, { pt: 14 })], [5.5, G(68, -1, 10, [19], [-15], [-24, 32], BELT, { pt: 14 })], [7.5, G(69, -2, 8, [19], [-15], [24, 66], BELT, { pt: 14 })]], X: [[10, QD, k => k], [13, QD], [15, kick(QD, 36, 2), out]], fin: [[0.1, G(72, -4, 6, [20], [-16], [40, 122], BELT, { pt: 14 }), out], [0.42, G(72, -4, 6, [20], [-16], [40, 122], BELT, { pt: 14 })], [0.62, G(72, -6, -12, [18], [-14], [-22, 8], BELT, { pt: 16, tw: 4 }), ss], [1, G(72, -6, -12, [18], [-14], [-22, 8], BELT, { pt: 16, tw: 4 })]] });
/* Roll Shot: tucked over her shoulder with both guns held in, up on one knee, the elbow rested on the other, one aimed shot */
const TUCK = G(30, 44, 10, [20], [-18], [48, 100], [56, 106], { c: 14 }), KNEE = G(32, 3, 2, [30], [-44], [68, 90], [50, 96], { tw: 8 });
def('Roll Shot', { tip: 1, at: 4, /* (the bullet leaves 4F after the first live frame) */ pre: [[4.2, TUCK], [6.4, TUCK], [8.2, G(30, 8, -2, [30], [-44], [40, 112], [30, 110])], [9, G(32, 3, 2, [30], [-44], [60, 92], [44, 98])]], X: [[10, KNEE, hit], [13, KNEE], [15, kick(KNEE, 34, 4), out], [18, kick(KNEE, 48, 14), out]], fin: [[0.14, G(33, 2, 4, [30], [-44], [68, 92], [44, 100]), ss], [0.42, G(33, -2, 6, [30], [-44], [30, 60], [100, 164], { tw: 6 }), ss], [0.72, G(33, -2, 6, [30], [-44], [30, 60], [100, 164], { tw: 6 })], [1, G(60, -3, 5, F, R, [14, 36], [-20, 60]), ss]] });
/* Jump Shot: a tucked somersault, opening with both guns down the line, and a soft landing with them ready */
const AIR = G(44, 22, -6, [28, 4], [-18, 8], [38, 37], [26, 30], { tw: 6 });
def('Jump Shot', { at: 3, pre: [[2.5, G(48, 16, -4, [22], [-22], [20, 60], [10, 50])], [5, G(52, 30, 8, [20, 26], [-4, 18], [30, 140], [34, 150])], [8.4, G(52, 26, 4, [22, 24], [-6, 20], [40, 120], [36, 130])]], X: [[10, AIR, hit], [13, AIR], [15.5, kick(AIR, 40, 6), out], [19, G(52, 4, 4, [30, 10], [-20, 8], [34, 118], [-30, 70]), out]], fin: [[0.6, G(48, 14, -4, F, [-26], [34, 80], [-10, 60]), ss], [0.82, G(56, 10, -2, F, R, [20, 60], [-20, 40]), ss]] });
/* Dynamite: she lights the stick at her chest, swings it down behind her and lofts it under arm; then the brim, and she watches it */
const THROW = G(66, -12, 14, [30], [-28], [126, 162], [-20, 84], { tw: 16 }), TURN = G(70, -4, -4, [14], [-20], [-10, 6], BELT, { tw: 80, pt: 60 });
def('Dynamite', { lag: { a1u: 0, a1l: 0 }, pre: [[3.2, G(66, 2, -6, F, R, [22, 90], [0, 80])], [4.8, G(60, 8, -8, [25], [-25], [-10, 46], [20, 96])], [6.6, G(55, 13, -6, [28], [-28], [-34, 12], [34, 94], { tw: -20 })], [8.6, G(52, 16, -4, [30], [-30], [-62, -34], [40, 92], { tw: -34 })]], X: [[10, THROW, hit], [12, G(68, -14, 16, [30], [-28], [146, 178], [-24, 76], { tw: 24 })], [15, G(68, -12, 16, [28], [-26], [150, 172], [-30, 60], { tw: 20 }), out], [24, TURN, ss], [40, TURN]], fin: [[0.4, TURN, ss], [1, TURN]] });
/* Breech Lance: both guns drawn back to the hip, a long slide in, both barrels together; the kick throws her arms up and she walks it off */
const LAN = G(46, 18, -12, [62], [-56], [69, 92], [56, 90], { tw: 6 });
def('Breech Lance', { pre: [[3, G(66, -6, 8, F, R, [-24, 60], [-36, 50], { tw: -20 })], [7.8, G(50, -2, 4, [30], [-46], [-42, 90], [-52, 78], { tw: -46, pt: -20 })]], X: [[10, LAN, hit], [13, LAN], [16.5, kick(LAN, 28, 8), k => k], [20, G(56, -14, 14, [46], [-48], [122, 168], [106, 158]), out]], fin: [[0.5, G(66, -8, 6, F, R, [8, 24], [20, 196], { tw: 10 }), ss], [0.88, G(66, -8, 6, F, R, [8, 24], [20, 196], { tw: 10 })]] });
/* Backflip Shot: thrown back with the guns in, the legs over, both barrels down the slope at them, landing on her feet with a gun on the mark */
const FLIP = G(52, 10, 2, [34, 12], [-10, 6], [50, 30], [34, 24], {});
def('Backflip Shot', { pre: [[2.4, G(54, 12, -4, [20], [-20], [10, 80], [-5, 85])], [5, G(56, -12, 10, [30, 22], [6, 16], [40, 150], [30, 140])], [8, G(52, 6, 4, [32, 24], [2, 18], [44, 100], [34, 96])]], X: [[10, FLIP, hit], [13, FLIP], [15.5, kick(FLIP, 44, 8), out], [19, G(56, -4, 6, [34, 14], [-18, 8], [40, 112], [-30, 60]), out]], fin: [[0.55, G(42, 16, -8, [36], [-40], [62, 92], [-60, -20]), ss], [0.82, G(54, 6, -2, [28], [-30], [36, 96], [-36, 10]), ss]] });
/* Showdown: she stops. Tall, the hip cocked, the hand an inch off the grip, the hat lowered; only the fingers move */
const SHOW = G(67, -4, 15, [32], [-30], [30, 34], [-46, -34], { pt: 16, tw: 4 }), SHOW2 = { ...SHOW, a1l: 58, a2l: -12, hd: 18 };
def('Showdown', { one: 1, pre: [[5, G(70, -3, 8, [26], [-24], [16, 30], [-40, 0], { pt: 14 })]], X: [[10, SHOW, out], [13, SHOW2], [16, SHOW], [19, SHOW2], [23, SHOW], [27, SHOW2], [31, SHOW]], fin: [[0.6, G(68, -3, 10, [28], [-26], [24, 36], [-42, -26], { pt: 14 }), ss]] });
/* the answer: both guns off the hips before the other one lands */
const DRW = G(62, -8, 8, [30], [-30], [30, 92], [6, 92], { tw: 8 });
def('Draw!', { spin: [6, 20, 1], pre: [[5, W(68, -4, F, R, [-34, 30], [-42, 30])]], X: [[10, DRW, hit], [12, DRW], [14, { ...kick(DRW, 40, 8), a2l: 120 }, out]], fin: [[0.4, G(66, -5, 6, F, R, [44, 120], [-10, 60]), ss]] });
/* Make 'em Dance: the hips stay, the two wrists walk the bullets about their boots */
const DAN = (a, b) => G(60, 6, -6, [32], [-30], [24, a], [-6, b], { tw: 2 });
def("Make 'em Dance", { lag: { a1u: 0, a2u: 0, a1l: 0, a2l: 0 }, pre: [[3, W(68, -4, F, R, [-32, 36], [-40, 30])], [5.5, DAN(70, 30)], [7, DAN(36, 66)], [8.5, DAN(74, 34)]], X: [[10, DAN(62, 56), hit], [12, DAN(58, 60)], [14, DAN(96, 90), out]], fin: [[0.45, G(66, -4, 6, F, R, [34, 120], [6, 100]), ss]] });

O.add(M, {});
/* she picks her own blows; the ten-button route keeps its recoil poses */
{ const b = LOOK.gunman.pose; LOOK.gunman.pose = function (e, p) { const f = e.f; if (e.mv && O.mem(f).mv === e.mv) O.mem(f).S = e.S; /* (a start-up stretched after the first frame) */ if (e.mv && e.mv.jbN) { const n = e.label; const k = M[n]; if (k) { M[n] = null; try { return b.apply(this, arguments); } finally { M[n] = k; } } }
  const q = b.apply(this, arguments), K = e.mv && !e.sup && !e.mv.lv1 && !e.mv.jbN ? M[e.label] : null, idle = !e.mv && e.y <= 2 && (e.state === 'stand' || e.state === 'walk' || e.state === 'guard');
  let spin = null; if (K && K.spin) { const c = Math.max(3, e.S + (K.at || 0)), a = c + K.spin[0], z = Math.min(c + K.spin[1], e.end + e.rc - 4) /* (frames after the shot) */, k = (e.t - a) / Math.max(4, z - a); if (k > 0 && k < 1) spin = K.spin[2] * Math.PI * 2 * ss(k); }
  f.jm = { fr: game.frame, one: idle || !!(K && (K.one || (K.tip && q.a2u > 80) || (e.t > e.end && q.a2u < -30))), spin }; return q; }; }
/* one gun out = the other stays in its leather; a spin turns the revolver on her finger (the arm and the muzzle's line are untouched) */
{ const b = drawGunman; drawGunman = function (J, C, o) { const f = LKF_NOW, j = f && f.key === 'gunman' && f.jm; if (!j || j.fr !== game.frame || (!j.one && j.spin == null) || (o && o.gunOut === false)) return b.apply(this, arguments);
  const dr = drawRevolver; drawRevolver = function (h, el, C2) { if (h === J.h2 && j.one) return drawHolster([J.hip[0] - 6, J.hip[1] - 4], -1, C2);
    if (h === J.h1 && j.spin != null) { const c = Math.cos(j.spin), s = Math.sin(j.spin), x = h[0] - el[0], y = h[1] - el[1]; return dr(h, [h[0] - (x * c - y * s), h[1] - (x * s + y * c)], C2); } return dr.apply(this, arguments); };
  try { return b.apply(this, arguments); } finally { drawRevolver = dr; } }; }
/* a quiet body: the old side-to-side sway and rocking are not drawn */
{ const b = drawFighter; drawFighter = function (f) { const m = f && f.key === 'gunman' && f.state === 'attack' && f.move; if (!m || m.super || !/^(Fan the Hammer|Quick Draw|Make 'em Dance|Dynamite|Showdown)$/.test(m.label || '')) return b.apply(this, arguments);
  const dx = f.animDX, r = m.kRot, h = m.kSpinH; f.animDX = 0; m.kRot = m.kSpinH = null; try { return b.apply(this, arguments); } finally { f.animDX = dx; m.kRot = r; m.kSpinH = h; } }; }
})();
