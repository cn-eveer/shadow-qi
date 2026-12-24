// 1.7.16 (owner: 'the golem's frames, not Hohen's: it must follow its frame data and not be delayed').
// Before: Hohen gestured for his own start-up (10-16F after the frame limits) and only THEN the golem began its own
// wind-up, so a golem blow landed 10-17 frames after what the readout said (Jab: readout 10, hit on frame 20).
// Now the order goes out on the press (alchemist.js, GOLEM_NOW) and Hohen's order move takes the golem's numbers:
// start-up = the golem's start-up, active = the golem's active, no wind-up frames from the frame limits, so the
// training readout plans the golem's real first hit. His own recovery after it is kept.
let GOLEM_NOW = true, GF_T0 = 0;
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments); const m = f && f.move;
  if (GOLEM_NOW && m && f.key === 'alchemist' && m.gKind && !m.super && !m.punchNow) {
    const g = f.golem, o = other(f);
    let k = m.gKind; if (g && g.hold && (k === 'hp' || k === 'palm' || k === 'palmS' || k === 'upper')) k = 'heave';
    if (m.id === 'alGolemTackle' && o && o.state === 'knock' && o.juggle) k = 'meteor';
    const A = GOLEM_ACT[k];
    const prev = g && g.act, P = prev && GOLEM_ACT[prev.kind], spent = prev && P && !P.leap && prev.by !== f.serial && (prev.hit || prev.t >= P.su + P.ac); // (1.7.23: a blow that has landed or is past its active frames never delays the next order of a string)
    if (A && g && !g.broken && (!g.act || spent) && !(g.hold && k !== 'heave')) { if (spent) g.act = null; f.pre = 0; m.flPre = 0; if (m.preTotal != null) m.preTotal = 0; m.startup = A.su; m.gfSet = k;
      if (k === 'meteor') { golemStart(f, 'meteor', f.serial); m.label = 'Order: Golem Meteor'; } else { golemOrder(f, k === 'heave' ? m.gKind : k); if (g.queue && !g.hold) golemStart(f, g.queue); else if (g.hold && g.queue === 'heave') golemStart(f, 'heave'); }
      if (g.act) g.act.t = GF_T0; m.gfDone = true; // (the golem's clock starts on the press, like any fighter's move)
      const d = f.fd; if (d && d.mv === m && !d.live && !d.done) { d.su = A.su + 1; d.act = A.ac; d.rec = m.recovery; } }
  }
  return r; }; }
