'use strict';
/* ================= Start-up order for every fighter (1.8.7, owner: 'U and J faster than I and K, I and K faster than the specials; the armor breaks as fast as I and K') =================
   The frame the first blow lands on, counted from the press, when it opens an exchange (a blow at somebody who is already reeling keeps its old frames, so the combos do not change):
     U, J, ↓ + U, ↓ + J   8   (Lyra and Miles 5, Mei 11)
     I, K, ↓ + I, ↓ + K  12   (Lyra 10, Miles 7, Mei 14; a slower ↓ version keeps its own number)
     armor breaks         = his own I (js/armor-break.js)          every other special: 16 or later (Miles 8)
   Data rows of their own: Casey and Leo (KN / KO), Tanaka's three forms (js/tanaka-modes.js), Hohen (GOLEM_ACT below, each command its own frame).
   Active, recovery and what happens on a guard or a hit are unchanged. Exempt: Mei's ↓ + K Long Low Sweep (24F, owner 1.7.16), parries, utility moves, strings.
   SO_ON = false to measure without it. The numbers are the council's. */
let SO_ON = true;
const SO = { std: [8, 12], psychic: [0, 0], miles: [5, 7], staff: [11, 14] }, SO_OWN = new Set(['kanade', 'kourai', 'salary', 'alchemist']);
for (const [k, su] of [['lp', 7], ['sky', 8], ['lowj', 9], ['skim', 10], ['palm', 11], ['upper', 12], ['ring', 13], ['lowk', 14]]) if (GOLEM_ACT[k]) GOLEM_ACT[k].su = su;
const soCur = (f, m) => (f.pre || 0) + (m.hitbox && m.hitFrom != null ? m.hitFrom : m.startup) + 1;
function soMove(f, m, to) { // the whole move earlier or later: wind-up frames first, then the start-up itself
  let d = to - soCur(f, m); if (!d) return;
  if (d > 0) { f.pre = (f.pre || 0) + d; m.flPre = (m.flPre || 0) + d; }
  else { const x = Math.min(f.pre || 0, -d); f.pre -= x; d += x; if (d < 0) { m.startup += d; if (m.hitFrom != null) m.hitFrom = Math.max(1, m.hitFrom + d); if (m.kHits) m.kHits = m.kHits.map(h => ({ ...h, su: Math.max(2, h.su + d) })); } }
  if (m.preTotal != null) m.preTotal = f.pre; if (typeof flFd === 'function') flFd(f, m); }
{ const base = startMove; startMove = function (f, mv, str) { const r = base.apply(this, arguments), m = f && f.state === 'attack' ? f.move : null;
  if (!SO_ON || !m || m.soDone || m.inString || m.super || m.grab || m.kGrab || m.parry || m.kPower || m.kTackle || m.mbN || m.orStep || !(m.startup < 900) || f.y > 0 || abReel(other(f))) return r;
  m.soDone = true;
  if (SO_OWN.has(f.key)) { // Tanaka: a dash that arrives early waits, so nothing special lands before frame 16
    if (f.key === 'salary' && m.kSeq && !m.normal && !m.abOn && (m.kSeq.go === 'dash' || m.kSeq.go === 'leap')) { const o = other(f), gap = Math.abs(o.x - f.x), n = SO_NEAR[m.label], w = n ? Math.max(0, Math.round(17 - n - Math.max(0, gap - 100) / 25)) : 0; if (w) { f.pre = (f.pre || 0) + w; if (m.preTotal != null) m.preTotal = f.pre; if (typeof flFd === 'function') flFd(f, m); } }
    return r; }
  if (!m.normal) return r;
  const hv = !!m.str, T = (SO[f.key] || SO.std)[hv ? 1 : 0]; if (!T) return r;
  const c = soCur(f, m); if (hv && c >= T) return r;
  soMove(f, m, m.label === 'Low Sweep' ? 13 : T); /* (Mei's ↓ + J knocks down: one frame before her I) */ return r; }; }
const SO_NEAR = { 'Paper Cut Dash': 10, 'Briefcase Smash': 16, 'Wet Floor Slide': 12, 'Divine Jab': 12, 'Angel Glide': 16, 'Beast Lunge': 13, 'Tail Lash': 12 }; // (label: the frame it would hit on from touching distance; one frame later for every 25 px of run)
