// 1.7.17 (owner: 'remove all popup text'): no floating pop-up text during a fight — COUNTER!, PUNISH!, STUNNED!, GUARD BREAK!,
// power-up / stance names, Tanaka's lines, the golem's GRABBED! / GOLEM DOWN!, heal numbers… (everything that went through popText).
// Kept: the HUD (names, gauges, timer, RELOAD), the combo counter, the super name cut-in, the round / K.O. / winner banners,
// and the training tools (frame-data readout, the height tags, which are their own 'htag' particles).
let POPUPS_OFF = true;
{ const base = popText; popText = function () { if (POPUPS_OFF) return; return base.apply(this, arguments); }; }
