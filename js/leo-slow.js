/* 1.8.8 (owner: 'make Leo a bit slower start frame for everything since it's too strong'): every attack he STARTS with comes out LEO_LATE frames later: normals, jump attacks, the later hits of a string, specials, air specials and supers.
   His ground attacks as openers are slowed in the final frame table (tools/qa/final-frames.json, js/final-frames.js); this file does the rest: strings, jump attacks, air specials, Lv1 - Lv3.
   A blow at a juggled / knocked opponent keeps its timing (his combos would break), so do the ten-button route's later steps; the throw, the Guard Dash and the counter stance are the same for every fighter. Loaded before lv3-first.js. */
let LEO_ON = true; const LEO_LATE = 2;
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments), m = LEO_ON && f && f.key === 'kourai' && f.state === 'attack' ? f.move : null;
  if (!m || m.leoDone) return r; m.leoDone = true; if (m.ffR || m.lv1 || m.klN || m.grab || m.kGrab || m.parry || m.kPower || m.kTackle || !(m.startup < 900)) return r;
  const o = other(f), R = m.koId && KO[m.koId]; if (!R || R.counter || R.reply || (m.inString ? o.juggle || o.state === 'knock' || o.state === 'down' : abReel(o))) return r;
  if (!m.super && !m.inString && !R.air) return r;
  const n = LEO_LATE; f.pre = (f.pre || 0) + n; m.flPre = (m.flPre || 0) + n; m.antiPre = m.antiPre || n; m.preTotal = f.pre; if (m.super && f.invul > 0) f.invul += n; if (typeof flFd === 'function') flFd(f, m); return r; }; }
{ const base = runMove; runMove = function (f) { const w = f && f.key === 'kourai' && f.state === 'attack' && f.pre > 0 && f.y > 0 && f.move.leoDone, vx = f && f.vx, r = base.apply(this, arguments); if (w) f.vx = vx; return r; }; } // (the wind-up does not brake his jump)
if (typeof lv1Go === 'function') { const base = lv1Go; lv1Go = function (f) { const late = LEO_ON && f && f.key === 'kourai' && !abReel(other(f)), r = base.apply(this, arguments); if (late && f.move && f.move.lv1) f.pre = (f.pre || 0) + LEO_LATE; return r; }; }
