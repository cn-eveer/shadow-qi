'use strict';
/* The opening's showcase for Mirai and Uru: no supers — a real sample combo, a bounce combo and a juggle, played one after the other (the same step-by-step player the sample-combo mode uses).
   OpDemo.pre() runs once per filmed game step; OpDemoCtrl is the controller of the star. */
class OpDemoCtrl {
  constructor(list) { this.list = list; this.n = -1; this.st = null; this.idle = 0; this.t = 0; this.phase = 'start'; this.cut = false; }
  reset() {}
  start(f, o) { // set the next sample up: positions, bars, the stand-in's health
    this.n++; const it = this.list[this.n], d = DEMOS[f.key][it.i]; this.d = d; this.steps = it.upto ? d.steps.slice(0, it.upto) : d.steps; this.st = { i: 0, t: 0 }; this.phase = 'intro'; this.t = 0; this.idle = 0; this.cut = true;
    resetPositions(); const [a, b] = fighters; a.x = d.ax; b.x = d.bx; a.facing = 1; b.facing = -1; a.meter = d.aMeter != null ? d.aMeter : 0; a.kAwake = d.awake ? 600 : 0; projs.length = 0; for (const q of fighters) updatePose(q);
  }
  pre() { // once per step, before the game's own
    const [a, b] = fighters; if (this.phase === 'done') return;
    if (this.phase === 'start') { this.start(a, b); return; }
    this.t++;
    if (this.phase === 'intro') { if (this.t >= 14) { this.phase = 'run'; this.t = 0; } return; }
    const settled = a.state !== 'attack' && !projs.length && ['stand', 'crouch', 'guard', 'down', 'getup', 'recover'].includes(b.state);
    this.idle = ((this.st.i >= this.steps.length || this.t > 300) && settled) ? this.idle + 1 : 0;
    if (this.idle > 22 || this.t > 380) { if (this.n + 1 < this.list.length) this.start(a, b); else this.phase = 'done'; }
  }
  read(f, frame, o) {
    const out = { h: 0, down: false, up: false, btn: null, sup: false, ff: false, bb: false, tap: 0, charge: false };
    if (this.phase !== 'run') return out;
    return comboStep(f, o, this.steps, this.st, out);
  }
}
