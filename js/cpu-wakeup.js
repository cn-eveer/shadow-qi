// The CPU against somebody getting up (1.8.8): a blow timed for the first frame they can be hit, and a blow at the open end of a roll. How often it dares depends on the level (smart()). CW_ON = false: it only waits.
const CW_ON = true;
const cwCmd = (c, f) => { const p = c.length > 1 ? c.slice(0, -1) : ''; return { btn: { U: 'lp', I: 'hp', J: 'lk', K: 'hk' }[c.slice(-1)], ff: p === 'ff', bb: p === 'bb', down: p === 'd' }; };
if (CW_ON) { const base = CPU.prototype.read; CPU.prototype.read = function (f, frame, o) { const out = base.apply(this, arguments);
  if (!f || !o || !['down', 'getup', 'roll'].includes(o.state) || !['stand', 'walk', 'crouch', 'guard'].includes(f.state) || f.y > 0 || o.ko) return out;
  const T = CPU_MV[f.key] || {}, gap = Math.abs(o.x - f.x), fwd = Math.sign(o.x - f.x) || f.facing, R = o.state === 'roll' ? rollOf(o) : null;
  if (this.cwFor !== o.kdSerial) { this.cwFor = o.kdSerial; this.cwUp = Math.random() < 0.8 * smart(); this.cwRoll = Math.random() < 0.6 * smart(); this.cwC = Math.random() < 0.6 ? ['U', 'dJ', 'J'] : ['dJ', 'U', 'J']; }
  const left = R ? R.inv + 1 - o.st : 18 + WAKE.inv - o.st + (o.state === 'down' ? 46 : 0), room = R ? R.n - R.inv - 2 : 2; // (frames until they can be hit, and for how long)
  if (!(R ? this.cwRoll : this.cwUp)) return out;
  const at = R ? o.x + o.rollDir * R.px * (o.st <= R.inv ? 1 - o.st / R.inv * 0.85 : 0.15) : o.x, g = Math.abs(at - f.x), list = R ? ['U', 'dJ', 'I', 'K', 'ffU', 'ffI', 'ffJ', 'ffK'] : this.cwC;
  if (R && Math.sign(at - f.x) !== fwd && o.st < R.inv) return { ...out, btn: null, h: 0 }; // (rolling through: wait and turn round)
  for (const c of list) { const m = T[c]; if (!m || g < m[0] - 15 || g > m[1] + 5) continue; if (left <= m[2] && left + room >= m[2]) { this.cwUp = this.cwRoll = false; return { ...out, h: 0, up: false, sup: false, grab: false, ...cwCmd(c, f) }; } return { ...out, btn: null, sup: false, h: 0, up: false }; }
  if (!R && gap > 90 && left > 8) return { ...out, btn: null, h: fwd }; // (walk up to them)
  return out; }; }
