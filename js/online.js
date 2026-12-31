'use strict';
/* ================= online play (WebRTC through PeerJS; lockstep with input delay) ================= */
// Both players run the same deterministic game. Each frame, every player sends their buttons for a frame a few
// frames ahead (the input delay); a frame is simulated only once both players' buttons for it have arrived.
const NETV = 11, NET_PREFIX = 'shadowqi-v' + NETV + '-', RAND_SLOTS = 8; // (a new version number = a fresh set of names on the matchmaking server: no leftovers of old versions or crashed tabs)
const NBIT = { left: 1, right: 2, up: 4, down: 8, lp: 16, hp: 32, lk: 64, hk: 128, charge: 256, sp: 512, grab: 1024 };
const NET = { on: false, peer: null, conn: null, host: false, side: 0, delay: 4, tick: 0, cur: 0, local: {}, remote: {}, sentUpTo: -1,
  name: '', oppName: '', names: ['', ''], rtt: 0, stallT: 0, status: '', mode: null, busy: false, ck: {}, rematch: [false, false], joinTimer: null, phase: 'idle', roomSlot: -1, roomTitle: '', draftTitle: '', rooms: [], probe: null, refT: null };
function netLocalMask() { // this player's buttons right now
  let m = 0; const k = c => keys.has(MAPS.p1[c]) || (ALT[c] && keys.has(ALT[c])) || (ALT2[c] && keys.has(ALT2[c]));
  for (const c in NBIT) if (k(c) || netTap.has(MAPS.p1[c]) || (ALT[c] && netTap.has(ALT[c])) || (ALT2[c] && netTap.has(ALT2[c]))) m |= NBIT[c];
  netTap.clear(); return m;
}
const netTap = new Set(); { const add = pressed.add; pressed.add = function (c) { if (NET.on) netTap.add(c); return add.call(this, c); }; } // (a tap shorter than a frame, pressed and let go between two reads, still counts)
class NetHuman { // turns a player's button history into the same inputs the keyboard controller produces
  constructor(side) { this.side = side; this.reset(); }
  reset() { this.held = null; this.lastP = -99; this.lastK = -199; this.tapDir = 0; this.tapT = -99; this.ffDir = 0; this.ffT = -99; this.lastTick = -1; this.lastTap = null; this.bfT = -99; this.lastJ = -99; this.lastKk = -199; this.lastLp = -99; this.lastHp = -199; }
  consume() { this.held = null; }
  consumeIf(t) { if (this.held && this.held.t === t) this.held = null; }
  read(f, frame, o) {
    const mask = t => (this.side === NET.side ? NET.local : NET.remote)[t] || 0;
    const cur = NET.cur, from = this.lastTick < 0 || cur - this.lastTick > 20 ? cur : this.lastTick + 1;
    let press = 0; for (let t = from; t <= cur; t++) press |= mask(t) & ~mask(t - 1); // presses since the last read, even during a hit pause
    this.lastTick = cur;
    const m = mask(cur), has = b => !!(m & b), pr = b => !!(press & b);
    const h = (has(NBIT.right) ? 1 : 0) - (has(NBIT.left) ? 1 : 0), toward0 = Math.sign(o.x - f.x) || f.facing;
    for (const [bit, dir] of [[NBIT.left, -1], [NBIT.right, 1]]) {
      if (!pr(bit)) continue;
      if (dir === toward0 && this.lastTap && this.lastTap.dir === -toward0 && frame - this.lastTap.t <= 16) this.bfT = frame; // ← then →
      if (this.tapDir === dir && frame - this.tapT <= 14) { this.ffDir = dir; this.ffT = frame; this.tapT = -99; } else { this.tapDir = dir; this.tapT = frame; }
      this.lastTap = { dir, t: frame };
    }
    const toward = Math.sign(o.x - f.x) || f.facing;
    const tap = this.lastTap && frame - this.lastTap.t <= 6 ? this.lastTap.dir : 0;
    const ff = this.ffDir === toward && frame - this.ffT <= 12, bb = this.ffDir === -toward && frame - this.ffT <= 18; // (← ← then → + button: a little longer to fit the → in)
    let btn = null; for (const b of BTN_ORDER) if (pr(NBIT[b])) { btn = b; break; }
    const spKey = pr(NBIT.sp); if (spKey && !btn) btn = 'hp'; // (O: Punch + Kick in one key)
    const grabKey = pr(NBIT.grab); if (grabKey && !btn) btn = 'lp'; // (L: the grab in one key)
    if (btn) {
      if (pr(NBIT.lp) || pr(NBIT.hp)) this.lastP = frame;
      if (pr(NBIT.lk) || pr(NBIT.hk)) this.lastK = frame;
      if (pr(NBIT.lp)) this.lastLp = frame; if (pr(NBIT.hp)) this.lastHp = frame;
      if (pr(NBIT.lk)) this.lastJ = frame; if (pr(NBIT.hk)) this.lastKk = frame;
      this.held = { btn, sup: spKey || Math.abs(this.lastP - this.lastK) <= 4, grab: grabKey || !spKey && (pr(NBIT.lp) || pr(NBIT.hp)) && Math.abs(this.lastLp - this.lastHp) <= 4 && Math.abs(this.lastP - this.lastK) > 4, fuse: Math.abs(this.lastJ - this.lastKk) <= 4 && frame - this.bfT <= 20, bf: frame - this.bfT <= 20, ff, bb, t: frame }; // (bf: ← then → before the button)
    }
    const hb = this.held && frame - this.held.t <= 5 ? this.held : null;
    return { held: { lp: has(NBIT.lp), hp: has(NBIT.hp), lk: has(NBIT.lk), hk: has(NBIT.hk) }, h, down: has(NBIT.down), up: has(NBIT.up), upPress: pr(NBIT.up), btn: hb ? hb.btn : null, sup: hb ? hb.sup : false, grab: hb ? !!hb.grab : false, fuse: hb ? !!hb.fuse : false, bf: hb ? !!hb.bf && !hb.fuse : false, ff: hb ? hb.ff : false, bb: hb ? hb.bb : false, bt: hb ? hb.t : -1,
      ffNow: this.ffDir === toward && frame - this.ffT <= 2, bbNow: this.ffDir === -toward && frame - this.ffT <= 2, tap, charge: has(NBIT.charge), downTap: pr(NBIT.down),
      dashTap: this.ffT === frame ? (this.ffDir === toward ? 1 : -1) : 0 };
  }
}
function netSend(msg) { try { if (NET.conn && NET.conn.open) NET.conn.send(msg); } catch (e) { /* the connection may be closing */ } }
// The line may deliver messages out of order (a late packet then holds up nothing behind it), so every message carries all frames the opponent hasn't confirmed yet.
// a: the newest frame of theirs we have; n: our clock; g: how far our clock looks ahead of theirs; w: how often we had to wait for them; s: the smallest reserve of their frames we had lately
function netSendInputs() {
  let hi = NET.sentUpTo; const lo = clamp(NET.ack + 1, Math.max(0, hi - 40), hi), m = [];
  for (let t = lo; t <= hi; t++) m.push(NET.local[t] || 0);
  netSend({ t: 'in', mid: NET.mid, f: lo, m, a: NET.remoteHi, n: NET.tick, g: NET.gap, w: NET.waits, s: NET.spareOut });
}
// The input delay follows the line while the match runs: each player's own buttons are sent just far enough ahead for the other side. Two waits within two seconds: a frame more; frames to spare for two seconds: a frame less.
function netAdapt(msg) {
  if (msg.n < NET.seenN) return; NET.seenN = msg.n; // (an old packet that came late)
  const raw = NET.tick - msg.n; NET.gap = NET.gap == null ? raw : NET.gap * 0.95 + raw * 0.05; // (both sides see the travel time in this number, so half the difference of the two is how far apart the clocks are)
  NET.lead = msg.g == null ? 0 : (NET.gap - msg.g) / 2;
  if (msg.w > NET.theirWaits) { NET.theirWaits = msg.w; NET.waitAt.push(NET.tick); NET.spareT = NET.tick; }
  while (NET.waitAt.length && NET.waitAt[0] < NET.tick - 120) NET.waitAt.shift();
  if (msg.s < 2) NET.spareT = NET.tick;
  if (NET.waitAt.length >= 2 && NET.delay < 12) { NET.delay++; NET.waitAt = []; NET.holdT = NET.tick + (NET.tick < 600 ? 180 : 600); NET.spareT = NET.tick; } // (and not down again for ten seconds; sooner at the start, where the first frames are uneven)
  else if (NET.delay > 1 && NET.tick > NET.holdT && NET.tick - NET.spareT > 120) { NET.delay--; NET.spareT = NET.tick; }
}
function netRate() { // the player whose clock runs ahead slows down a touch (at most 2 %, not visible) until both are level: otherwise that side waits for the other again and again
  const d = NET.lead || 0; return Math.abs(d) < 0.6 ? 1 : 1 - clamp(d * 0.01, -0.02, 0.02);
}
function netHash() { // a quick fingerprint of the game state, to notice if the two games ever drift apart
  let h = 0; for (const f of fighters) for (const v of [f.x, f.y, f.hp, f.meter, f.guard]) h = (Math.imul(h, 31) + Math.round(v * 10)) | 0;
  return h;
}
function netStep() { // one frame of an online match; false = still waiting for the opponent's buttons
  const tf = NET.tick + NET.delay;
  if (NET.sentUpTo < tf) { const m = netLocalMask(); while (NET.sentUpTo < tf) NET.local[++NET.sentUpTo] = m; netSendInputs(); NET.sentFor = NET.tick; } // (the delay went up: the new frames in between hold the same buttons)
  else if (NET.sentFor !== NET.tick) { NET.sentFor = NET.tick; netSendInputs(); } // (it went down: this frame is already sent, a tap waits for the next one)
  if (NET.remote[NET.tick] == null) { if (!NET.stallT++) NET.waits++; if (NET.stallT % 4 === 0) netSendInputs(); const now = performance.now(); if (NET.stallT === 1) NET.stallAt = now; if (now - NET.stallAt > 10000) netEnd(L('The connection timed out.', '接続がタイムアウトしました。')); return false; }
  NET.stallT = 0; NET.cur = NET.tick; NET.spare[NET.tick % 60] = NET.remoteHi - NET.tick; NET.spareOut = Math.min(...NET.spare);
  try { tick(); } catch (e) { setTimeout(() => { throw e; }); } // (an error in one frame must not hold the match up for ever)
  if (NET.tick % 120 === 0 && game.mode === 'fight') { const h = netHash(); NET.ck[NET.tick] = h; netSend({ t: 'ck', mid: NET.mid, tick: NET.tick, h }); if (NET.host) netSend({ t: 'fix', mid: NET.mid, tick: NET.tick, s: netState() }); }
  delete NET.local[NET.tick - 60]; delete NET.remote[NET.tick - 60]; delete NET.ck[NET.tick - 1200];
  NET.tick++;
  return true;
}
function netState() { return fighters.map(f => [f.x, f.y, f.vx, f.vy, f.hp, f.meter, f.guard, f.facing]); }
function netReceive(msg) {
  if (!msg || typeof msg !== 'object') return;
  if ((msg.t === 'in' || msg.t === 'ck' || msg.t === 'fix') && msg.mid !== NET.mid) return; // left over from the previous match
  switch (msg.t) {
    case 'hello': if (msg.v !== netVer()) { netEnd(L('Your opponent is on a different version. Reload the page (Ctrl/Cmd + Shift + R) and try again.', '相手のバージョンが違います。ページを再読み込みして（Ctrl/Cmd + Shift + R）もう一度。')); break; }
      NET.oppName = String(msg.name || '?').slice(0, 12); NET.oppChar = CHARS[msg.char] ? msg.char : 'ninja'; NET.oppVar = ((msg.col | 0) >= 0 && (msg.col | 0) < COLOR_N) ? msg.col | 0 : 0;
      if (NET.host && !NET.on) { if (NET.mode && game.mode === 'online') { NET.rtts = []; for (let i = 0; i < 4; i++) setTimeout(() => netSend({ t: 'ping', at: performance.now() }), i * 30); /* (a quick look at the line; the delay then follows it during the match) */ clearTimeout(NET.startT); NET.startT = setTimeout(() => { if (NET.host && !NET.on && NET.conn && NET.mode) netStartAsHost(); }, 200); } else netEnd(); } break;
    case 'busy': if (NET.mode !== 'random') netStatus(L('That player is already in a match.', 'その相手はすでに対戦中です。'), 'idle'); break; // (a random search just moves on)
    case 'start': netBegin(msg); break;
    case 'in': for (let i = 0; i < msg.m.length; i++) if (NET.remote[msg.f + i] == null && msg.f + i >= NET.tick) NET.remote[msg.f + i] = msg.m[i];
      while (NET.remote[NET.remoteHi + 1] != null) NET.remoteHi++;
      if (msg.a > NET.ack) NET.ack = msg.a; netAdapt(msg); break;
    case 'ping': netSend({ t: 'pong', at: msg.at }); break;
    case 'pong': { const r = performance.now() - msg.at; NET.rtt = r; (NET.rtts = NET.rtts || []).push(r); if (NET.rtts.length > 8) NET.rtts.shift(); break; } // (the last few round trips: the input delay is set from the best of them, not from one slow first ping)
    case 'fix': // the host's numbers win if the two games ever drift apart
      if (!NET.host && NET.ck[msg.tick] != null && NET.fixWanted) { msg.s.forEach((v, i) => { const f = fighters[i]; if (f) [f.x, f.y, f.vx, f.vy, f.hp, f.meter, f.guard, f.facing] = v; }); NET.fixWanted = false; }
      break;
    case 'ck': if (NET.ck[msg.tick] != null && NET.ck[msg.tick] !== msg.h) NET.fixWanted = true; break;
    case 'rematch': NET.rematch[1 - NET.side] = true; netTryRematch(); if (game.mode === 'result') showResult(game.lastWinner); break;
    case 'bye': netEnd(L('Your opponent left.', '相手が退出しました。')); break;
  }
}
function netStartAsHost() { // the host decides the seed and the input delay, then both games start together
  const rtt = (NET.rtts && NET.rtts.length ? Math.min(...NET.rtts) : NET.rtt) || 120, delay = clamp(Math.round(rtt / 2 / STEP) + 1, 2, 9); // (a frame less padding than before: the controls answer sooner; a stall is caught up quickly)
  const cfg = { t: 'start', mid: (NET.mid || 0) + 1, seed: (Math.random() * 4294967296) >>> 0, chars: [game.p1Char, NET.oppChar], names: [NET.name, NET.oppName], vars: [game.p1Var | 0, NET.oppVar | 0], delay };
  netSend(cfg); netBegin(cfg);
}
function netBegin(cfg) {
  initAudio();
  NET.on = true; NET.side = NET.host ? 0 : 1; NET.delay = cfg.delay; NET.names = cfg.names; NET.mid = cfg.mid;
  NET.oppChar = cfg.chars[1 - NET.side]; NET.oppName = cfg.names[1 - NET.side]; game.p1Char = cfg.chars[NET.side]; NET.name = cfg.names[NET.side]; NET.tick = 0; NET.cur = 0; NET.local = {}; NET.remote = {}; NET.ck = {}; NET.stallT = 0; NET.rematch = [false, false];
  for (let t = 0; t < NET.delay; t++) { NET.local[t] = 0; NET.remote[t] = 0; }
  Object.assign(NET, { sentUpTo: NET.delay - 1, remoteHi: NET.delay - 1, ack: NET.delay - 1, sentFor: -1, seenN: -1, gap: null, lead: 0, waits: 0, theirWaits: 0, waitAt: [], spare: Array(60).fill(NET.delay), spareOut: NET.delay, spareT: 0, holdT: 0 }); netTap.clear();
  stopProbes(); for (const p of [NET.peer, NET.probe]) if (p && !p.disconnected) try { p.disconnect(); } catch (e) {} // free the room or random slot; the match connection stays open
  rngState = cfg.seed >>> 0; globalT = 0; serial = 0;
  game.demo = false; game.training = false; game.watch = false; game.online = true;
  fighters = [makeFighter(cfg.chars[0], 0, new NetHuman(0)), makeFighter(cfg.chars[1], 1, new NetHuman(1))];
  fighters.forEach((f, i) => { f.netName = cfg.names[i]; });
  if (cfg.chars[0] === cfg.chars[1]) fighters[1].alt = true; // mirror match: the right-hand player wears the second palette
  applyVariants(fighters, (cfg.vars || [])[0] | 0, (cfg.vars || [])[1] | 0);
  game.mode = 'fight'; game.paused = false; game.netMenu = false; game.frame = 0;
  updateTbar(); ov.hidden = true; ov.innerHTML = '';
  startRound(1);
  clearInterval(NET.pingT); NET.pingT = setInterval(() => netSend({ t: 'ping', at: performance.now() }), 2000);
}
function netAskRematch() { // this player wants a rematch; the match starts once both do
  if (game.mode !== 'result' || NET.rematch[NET.side]) return;
  NET.rematch[NET.side] = true; netSend({ t: 'rematch' }); netTryRematch();
  if (game.mode === 'result') showResult(game.lastWinner); // still waiting for the other player (if it started, the result panel is gone)
}
function netTryRematch() { if (NET.host && NET.rematch[0] && NET.rematch[1]) { NET.on = false; netStartAsHost(); } }
function netEnd(msg) { // leave online play and go back to the title screen
  const wasOn = NET.on || NET.conn;
  NET.on = false; game.online = false; clearInterval(NET.pingT); clearTimeout(NET.joinTimer);
  try { if (NET.conn) NET.conn.close(); } catch (e) {}
  try { if (NET.peer) NET.peer.destroy(); } catch (e) {}
  try { if (NET.probe) NET.probe.destroy(); } catch (e) {}
  clearInterval(NET.refT); NET.conn = null; NET.peer = null; NET.probe = null; NET.mode = null; NET.waitMsg = null; NET.phase = 'idle'; NET.roomTitle = ''; NET.roomSlot = -1;
  if (wasOn && msg) { showMenu(); showOnline(msg); } else if (msg) { NET.status = msg; if (game.mode === 'online') showOnline(msg); }
}
// the lobby's state: 'idle' (free), 'search' / 'wait' (random match), 'room' (waiting in your own room), 'join' (joining a room), 'link' (connected, starting). Anything but 'idle' locks the fighter and the name.
function netStatus(t, ph) { NET.status = t; if (ph && ph !== NET.phase) { NET.phase = ph; if (game.mode === 'online') { showOnline(t); return; } } const el = document.getElementById('netStatus'); if (el) { const tx = el.querySelector('.nst'); (tx || el).textContent = t; } }
function loadPeer() { // PeerJS (WebRTC helper) is loaded only when online play is opened
  return new Promise((res, rej) => {
    if (window.Peer) return res();
    const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
    sc.onload = () => res(); sc.onerror = () => rej(new Error('peerjs')); document.head.appendChild(sc);
  });
}
const PEER_OPTS = { config: { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:global.stun.twilio.com:3478'] },
  // PeerJS's own public relays (they are in its defaults; leaving them out meant a PC on home internet and a phone on mobile data could often not reach each other at all)
  { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478', 'turn:eu-0.turn.peerjs.com:3478?transport=tcp', 'turn:us-0.turn.peerjs.com:3478?transport=tcp'], username: 'peerjs', credential: 'peerjsp' }], sdpSemantics: 'unified-plan' } };
function netWire(conn) { // a connected opponent: say hello, listen for messages
  NET.conn = conn;
  conn.on('data', netReceive);
  conn.on('close', () => {
    if (NET.conn !== conn) return;
    if (!NET.on && NET.waitMsg && NET.peer && !NET.peer.destroyed) { NET.conn = null; netStatus(NET.waitMsg, NET.mode === 'room' ? 'room' : 'wait'); return; } // (it fell through before the match started: still waiting in our slot or room)
    netEnd(L('The connection was closed.', '接続が切れました。'));
  });
  const hello = () => { netSend({ t: 'hello', name: NET.name, char: game.p1Char, col: game.p1Var | 0, v: netVer() }); netSend({ t: 'ping', at: performance.now() }); };
  if (conn.open) hello(); else conn.on('open', hello);
}
function hostAs(id) { // try to take this id and wait for someone to connect; resolves true (taken by us), false (somebody else has this id) or 'error' (the matchmaking server couldn't be reached — NOT the same as "taken")
  return new Promise(res => {
    const peer = new Peer(id, PEER_OPTS);
    let done = false;
    const giveUp = setTimeout(() => { if (!done) { done = true; try { peer.destroy(); } catch (x) {} res('error'); } }, 10000); // (the server never answered)
    peer.on('open', () => { if (done) return; done = true; clearTimeout(giveUp); NET.peer = peer; NET.host = true; res(true); });
    peer.on('disconnected', () => { if (done && !peer.destroyed && !NET.on) setTimeout(() => { try { if (!peer.destroyed && peer.disconnected) peer.reconnect(); } catch (e) {} }, 500); }); // (the free signalling server drops idle waiters: a dropped one is nobody's opponent — take the name back)
    peer.on('error', e => { if (!done) { done = true; clearTimeout(giveUp); try { peer.destroy(); } catch (x) {} res(e && e.type === 'unavailable-id' ? false : 'error'); } else if (e.type !== 'peer-unavailable') netStatus(L('Connection problem: ', '接続エラー：') + e.type); });
    peer.on('connection', c => {
      if (c.metadata && c.metadata.q) { // (somebody is reading the list: our card goes back the same way)
        try { c.close(); } catch (e) {}
        if (c.metadata.q === 'probe' && done && NET.peer === peer) setTimeout(netCard(peer, c.peer, { q: 'info', title: NET.roomTitle || '', name: NET.name || '', char: game.p1Char, busy: !!(NET.conn || NET.on), ver: netVer() }), 4000);
        return;
      }
      let decided = false;
      c.on('data', function first(d) { // (the first message makes them an opponent)
        if (decided) return; decided = true;
        if (!NET.on && (!NET.mode || game.mode !== 'online')) { try { c.close(); } catch (e) {} return; } // (not looking for a match any more — left the lobby, or never searched: nobody gets matched to us)
        if (NET.conn) { try { c.send({ t: 'busy' }); } catch (e) {} setTimeout(() => c.close(), 300); return; } // (already in a match, or already connecting to someone)
        netStatus(L('Connecting to an opponent…', '対戦相手と接続中…'), 'link'); netWire(c); netReceive(d);
        const giveUp = setTimeout(() => { if (NET.conn === c && !NET.on) { NET.conn = null; try { c.close(); } catch (e) {} if (NET.waitMsg) netStatus(NET.waitMsg, NET.mode === 'room' ? 'room' : 'wait'); } }, 15000); // (WebRTC can be slow, on an iPad especially — but a connection that never opens mustn't hold the slot)
        c.on('open', () => clearTimeout(giveUp)); if (c.open) clearTimeout(giveUp);
        netStatus(L('Opponent found! Starting…', '相手が見つかりました！開始します…'), 'link');
      });
    });
  });
}
function joinId(id, guestPeer) { // try to connect to a host; resolves true once connected
  return new Promise(res => {
    let done = false, c = null; NET.lastBusy = false; NET.lastGone = false;
    const fin = v => { if (done) return; done = true; guestPeer.off && guestPeer.off('error', onErr);
      if (v) NET.host = false; else { if (NET.conn === c) NET.conn = null; try { c && c.close(); } catch (e) {} } // (given up on: closed, so the other side stops waiting for it)
      res(v); };
    const onErr = e => { if (e.type === 'peer-unavailable' && String(e.message || '').includes(id)) { NET.lastGone = true; fin(false); } };
    guestPeer.on('error', onErr);
    c = guestPeer.connect(id, { reliable: false }); // (not kept in order: see netSendInputs)
    c.on('data', d => { if (d && d.t === 'busy') { NET.lastBusy = true; fin(false); } else if (d && d.t === 'hello') fin(true); }); // (connected only once they say hello — a busy host isn't a match)
    c.on('open', () => { if (done) { try { c.close(); } catch (e) {} return; } if (!NET.conn) netWire(c); else fin(false); }); // (too late, or we found someone meanwhile)
    setTimeout(() => fin(false), 20000); // (an empty slot answers at once: this only waits on a real, slow connection)
  });
}
// One line to the matchmaking server is opened as soon as the online screen shows and used for everything: the list, joining, searching. (Each new line costs up to a second.)
let guestP = null;
async function guestPeer() {
  if (NET.probe && !NET.probe.destroyed && !NET.probe.disconnected) return NET.probe;
  if (guestP) return guestP;
  guestP = (async () => { await loadPeer(); if (NET.probe) { try { NET.probe.destroy(); } catch (e) {} NET.probe = null; } const p = await newGuestPeer(); if (game.mode !== 'online') { p.destroy(); throw new Error('left'); } return NET.probe = p; })();
  try { return await guestP; } finally { guestP = null; }
}
let probeStops = new Set(); const stopProbes = () => { for (const s of [...probeStops]) s(); }; // (forty open questions would slow the real connection down)
addEventListener('pagehide', () => { if (NET.on) netSend({ t: 'bye' }); }); // (closed or reloaded the page: the other player hears it at once instead of after the time-out)
function newGuestPeer() { return new Promise((res, rej) => { const p = new Peer(PEER_OPTS); p.on('open', () => res(p)); p.on('error', e => rej(e)); }); }
async function hostFirstFree(ids, still) { // take the first free id of the list: true (the one we got is in NET.hostedId) | 'full' (every id belongs to somebody else) | 'error' (the server is unreachable). A server hiccup is retried, never mistaken for a full list.
  let errs = 0; NET.hostTaken = 0;
  for (let i = 0; i < ids.length && still(); i++) {
    const r = await hostAs(ids[i]); if (r === false) NET.hostTaken++;
    if (r === true) { NET.hostedId = ids[i]; return true; }
    if (r === 'error') { if (++errs >= 3) return 'error'; await new Promise(z => setTimeout(z, 700 * errs)); i--; } // (the same id again)
  }
  return 'full';
}
// Who is waiting is asked through the matchmaking server alone: the question and the answer (a card) travel in the "metadata" of an ordinary PeerJS offer, so the two devices need no connection to each other yet, and a PC sees
// the rooms of phones and iPads (and the other way round) on any network. (The public server hangs up on any message that isn't an ordinary offer: tested, don't invent kinds.) An empty name never answers. onFound: called as each card arrives.
function netCard(peer, dst, card) { let c = null; try { c = peer.connect(dst, { metadata: card, reliable: true }); } catch (e) {} return () => { try { if (c) c.close(); } catch (e) {} }; }
const netVer = () => NETV + '-' + (typeof APP_VERSION === 'string' ? APP_VERSION : ''); // both players must run the same release, or the two games would drift apart
function probeIds(peer, ids, onFound, still, wait) {
  return new Promise(done => {
    if (still && !still()) return done([]);
    const found = [], open = new Map();
    const onCard = c => { const d = c.metadata; if (!d || d.q !== 'info') return; try { c.close(); } catch (e) {} if (!open.has(c.peer)) return;
      open.get(c.peer)(); open.delete(c.peer);
      found.push({ id: c.peer, title: String(d.title || '').slice(0, 24), name: String(d.name || '').slice(0, 12), char: d.char, busy: !!d.busy, ver: String(d.ver || '') });
      if (onFound) onFound(found.slice());
    };
    peer.on('connection', onCard);
    for (const id of ids) open.set(id, netCard(peer, id, { q: 'probe' }));
    const end = () => { if (!probeStops.delete(end)) return; clearTimeout(tm); try { peer.off('connection', onCard); } catch (e) {} open.forEach(close => close()); done(found); }, tm = setTimeout(end, wait || 3000);
    probeStops.add(end);
  });
}
async function randomJoin(guest, ids, still) { // probe every random name at once and join the first one with somebody waiting as soon as it answers (a host that was taken meanwhile says "busy": on to the next one)
  const queue = [], seen = new Set(), bad = NET.badIds = NET.badIds || {}; let allDone = false, wake = null;
  const poke = () => { if (wake) { const w = wake; wake = null; w(); } };
  probeIds(guest, ids, l => { NET.taken = l.map(c => c.id); for (const c of l) if (!c.busy && c.ver === netVer() && !seen.has(c.id) && !(bad[c.id] > Date.now())) { seen.add(c.id); queue.push(c); } poke(); }, still, 1800).then(() => { allDone = true; poke(); });
  for (;;) {
    if (!still()) return false;
    if (queue.length) { const c = queue.shift(); stopProbes(); if (await joinId(c.id, guest)) return true; if (!NET.lastBusy && !NET.lastGone) { bad[c.id] = Date.now() + 60000; NET.noPath = true; } continue; } // (seen, but no way through between the two networks: leave them alone for a minute)
    if (allDone) return false;
    await new Promise(r => { wake = r; });
  }
}
async function netRandom() { // random match: join someone waiting, or wait in a free slot yourself
  NET.mode = 'random'; NET.waitMsg = null; NET.noPath = false; NET.badIds = {}; netStatus(L('Looking for an opponent…', '対戦相手を探しています…'), 'search');
  try {
    stopProbes(); const guest = await guestPeer(); NET.taken = [];
    const allIds = Array.from({ length: RAND_SLOTS }, (_, k) => NET_PREFIX + 'rand-' + k);
    if (await randomJoin(guest, allIds, () => NET.mode === 'random')) return netStatus(L('Opponent found! Starting…', '相手が見つかりました！開始します…'), 'link');
    if (NET.mode !== 'random') return;
    const rids = Array.from({ length: RAND_SLOTS }, (_, k) => NET_PREFIX + 'rand-' + k), hr = await hostFirstFree(rids.filter(id => !NET.taken.includes(id)), // (names that just answered are somebody's: not tried again)
      () => NET.mode === 'random');
    if (NET.mode !== 'random') return;
    {
      if (hr === true) { const k = rids.indexOf(NET.hostedId);
        NET.waitMsg = NET.noPath ? L('Someone is waiting, but your two networks could not connect. Waiting for another opponent… (the same Wi-Fi works best)', '相手はいますが、お互いの回線がつながりませんでした。ほかの相手を待っています…（同じWi-Fiだとつながりやすいです）') : L('Waiting for an opponent… (share the page with a friend!)', '対戦相手を待っています…（友だちにページを共有しよう！）'); netStatus(NET.waitMsg, 'wait');
        const myK = k, retry = async () => { // meanwhile, check now and then whether someone is waiting in an earlier slot
          if (NET.on || NET.mode !== 'random' || myK === 0) return;
          if (NET.conn) { NET.joinTimer = setTimeout(retry, 5000); return; } // (someone is connecting to us: look again later, in case it falls through)
          try { const g2 = await newGuestPeer(); if (await randomJoin(g2, rids.slice(0, myK), () => !NET.on && NET.mode === 'random' && !NET.conn)) { const old = NET.peer; NET.peer = g2; NET.waitMsg = null; try { old.destroy(); } catch (e) {} return; } /* (we joined them: no longer waiting in our own slot) */ g2.destroy(); } catch (e) {} // (the waiting slot keeps looking for somebody in an earlier one)
          NET.joinTimer = setTimeout(retry, 2500 + Math.random() * 2000);
        };
        NET.joinTimer = setTimeout(retry, 1200 + Math.random() * 1500);
        return;
      }
    }
    NET.mode = null; netStatus(hr === 'error' ? L('Could not reach the matchmaking server. Check your connection and try again.', 'マッチングサーバーに接続できません。通信を確認してもう一度お試しください。') : L('All match slots are busy. Try again in a moment.', '空きがありません。少し待ってからもう一度。'), 'idle');
  } catch (e) { NET.mode = null; netStatus(L('Could not reach the matchmaking server.', 'マッチングサーバーに接続できませんでした。'), 'idle'); }
}
setInterval(() => { if (!NET.on && (NET.mode || NET.peer || NET.conn || NET.probe) && game.mode !== 'online') netEnd(); }, 1000); // (a search, a waiting slot or the room-list peer never outlives the online lobby, however it was left)

// ---- rooms: no codes. A room is one of ROOM_SLOTS fixed names on the matchmaking server; its host answers a "probe" with a card (title, name, fighter, busy), so everyone in the lobby sees the list.
const ROOM_SLOTS = 40, roomId = k => NET_PREFIX + 'room-' + k;
async function netCreateRoom(title) {
  NET.mode = 'room'; NET.waitMsg = null; NET.roomTitle = title; netStatus(L('Opening your room…', 'ルームを作成中…'), 'room');
  try {
    await loadPeer();
    const off = Math.floor(Math.random() * ROOM_SLOTS), order = Array.from({ length: ROOM_SLOTS }, (_, n) => (off + n) % ROOM_SLOTS); // (from a random slot: abandoned names a crashed tab left behind don't pile up at the front)
    const hr = await hostFirstFree(order.map(roomId), () => NET.mode === 'room');
    if (NET.mode !== 'room') return;
    if (hr === true) { NET.roomSlot = order[order.map(roomId).indexOf(NET.hostedId)]; NET.waitMsg = L('Room open. Waiting for an opponent…', 'ルームを公開しました。相手を待っています…'); netStatus(NET.waitMsg, 'room'); return; }
    NET.mode = null; netStatus(hr === 'error' ? L('Could not reach the matchmaking server. Check your connection and try again.', 'マッチングサーバーに接続できません。通信を確認してもう一度お試しください。') : L('All rooms are in use (' + NET.hostTaken + '/' + ROOM_SLOTS + '). Join one from the list, or try again in a moment.', 'ルームがいっぱいです（' + NET.hostTaken + '/' + ROOM_SLOTS + '）。一覧から参加するか、少し待ってからもう一度。'), 'idle');
  } catch (e) { NET.mode = null; netStatus(L('Could not reach the matchmaking server.', 'マッチングサーバーに接続できませんでした。'), 'idle'); }
}
async function netJoinRoom(slot) {
  NET.mode = 'room'; NET.waitMsg = null; netStatus(L('Joining the room…', 'ルームに参加中…'), 'join');
  try {
    stopProbes(); const guest = await guestPeer();
    if (!(await joinId(roomId(slot), guest))) { const busy = NET.lastBusy, gone = NET.lastGone; NET.mode = null; netStatus(busy ? L('That room is already in a match.', 'そのルームはすでに対戦中です。') : !gone ? L('The two networks could not connect. Try the same Wi-Fi, or turn off a VPN.', 'お互いの回線がつながりませんでした。同じWi-Fiにするか、VPNを切って試してください。') : L('That room is gone. Pick another one.', 'そのルームはもうありません。別のルームを選んでください。'), 'idle'); netRefreshRooms(); }
    else netStatus(L('Connected! Starting…', '接続しました！開始します…'), 'link');
  } catch (e) { NET.mode = null; netStatus(L('Could not reach the matchmaking server.', 'マッチングサーバーに接続できませんでした。'), 'idle'); }
}
async function netListRooms(onFound) { // every open room: [{ slot, title, name, char, busy }] — asked all at once; onFound(list) is called as each room answers, so rooms show up as soon as they reply
  await guestPeer(); // (a line the server dropped is replaced: otherwise the list would stay empty for good)
  const slots = Array.from({ length: ROOM_SLOTS }, (_, k) => k).filter(k => !(k === NET.roomSlot && NET.mode === 'room')), conv = l => l.map(r => ({ slot: +r.id.slice(r.id.lastIndexOf('-') + 1), title: r.title, name: r.name, char: r.char, busy: r.busy, other: r.ver !== netVer() })).sort((a, b) => a.slot - b.slot);
  const all = await probeIds(NET.probe, slots.map(roomId), onFound ? l => onFound(conv(l)) : null);
  return conv(all);
}
let roomsBusy = false;
async function netRefreshRooms() { // redraw the room list in place (the rest of the lobby stays as it is); the old list stays on screen until the new one is in, and rooms appear as they answer
  if (roomsBusy || game.mode !== 'online' || NET.phase !== 'idle') return;
  roomsBusy = true; NET.roomsLoading = true; if (!(NET.rooms && NET.rooms.length)) { const el = document.getElementById('roomList'); if (el) el.classList.add('loading'); } else drawRooms();
  try { NET.rooms = await netListRooms(l => { if (game.mode === 'online' && NET.phase === 'idle') { NET.rooms = l; NET.roomsErr = false; drawRooms(); } }); NET.roomsErr = false; } catch (e) { NET.rooms = []; NET.roomsErr = true; }
  roomsBusy = false; NET.roomsLoading = false; if (game.mode === 'online') drawRooms();
}
function drawRooms() {
  const el = document.getElementById('roomList'); if (!el) return; el.classList.remove('loading');
  const rooms = NET.rooms || [], ja = game.lang === 'ja';
  const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  el.innerHTML = NET.roomsErr ? `<div class="rempty">${L('Could not load the room list.', 'ルーム一覧を読み込めませんでした。')}</div>`
    : !rooms.length && NET.roomsLoading ? `<div class="rempty">${L('Looking for open rooms…', 'ルームを探しています…')}</div>`
    : !rooms.length ? `<div class="rempty">${L('No open rooms yet. Create one!', 'まだルームがありません。作ってみよう！')}</div>`
    : rooms.map(r => `<div class="room ${r.busy ? 'busy' : ''}"><div class="rinfo"><b>${esc(r.title || L('(no title)', '（無題）'))}</b><small>${esc(r.name || '?')} · ${CHARS[r.char] ? esc(nm(CHARS[r.char])) : ''}</small></div><button class="go sm" data-room="${r.slot}" ${r.busy || r.other ? 'disabled' : ''}>${r.other ? L('Other version', '別バージョン') : r.busy ? L('In a match', '対戦中') : L('Join', '参加')}</button></div>`).join('');
  el.querySelectorAll('[data-room]').forEach(b => b.addEventListener('click', () => { initAudio(); if (!lobbyName()) return; if (NET.mode) netEnd(); netJoinRoom(+b.dataset.room); }));
}
function lobbyName() { const e = document.getElementById('netName'), v = e ? e.value.trim() : (NET.name || ''); if (!v) { netStatus(L('Please enter your username first.', '先にユーザー名を入力してください。')); if (e) e.focus(); return false; }
  NET.name = v.slice(0, 12); try { localStorage.setItem('sq-name', NET.name); } catch (e2) {} return true; }
function showOnline(msg) { // the online lobby: username and fighter on the left; Random match (the big blue button), your own room and the room list on the right
  game.mode = 'online'; ov.hidden = false; if (IS_MOBILE && lastMenuView !== true) { lastMenuView = true; layoutTouch(); }
  clearInterval(NET.refT); guestPeer().catch(() => {});
  const ph = NET.phase || 'idle', busy = ph !== 'idle', c = game.p1Char;
  const saved = NET.name || (() => { try { return localStorage.getItem('sq-name') || ''; } catch (e) { return ''; } })();
  const draftTitle = NET.draftTitle || '', esc = t => String(t).replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const wait = ph === 'search' || ph === 'wait' || ph === 'room' || ph === 'join' || ph === 'link';
  const text = msg || NET.status || '';
  const randBtn = ph === 'search' || ph === 'wait' ? `<button class="go online big waiting" disabled><span class="spin"></span><span>${L('Searching…', '対戦相手を探し中…')}</span></button>`
    : ph === 'link' ? `<button class="go online big waiting" disabled><span class="spin"></span><span>${L('Connecting…', '接続中…')}</span></button>`
    : `<button class="go online big" data-net="random" ${busy ? 'disabled' : ''}><span>${L('Random match', 'ランダムマッチ')}</span><small>${L('Find an opponent now', 'すぐに相手を探す')}</small></button>`;
  const roomBox = ph === 'room' ? `<div class="roombox waiting"><span class="spin"></span><div><b>${esc(NET.roomTitle || '')}</b><small>${L('Your room is open — waiting for an opponent', 'ルーム公開中 — 参加を待っています')}</small></div></div>`
    : ph === 'join' ? `<div class="roombox waiting"><span class="spin"></span><div><b>${L('Joining the room…', 'ルームに参加中…')}</b></div></div>`
    : `<div class="roomnew"><input id="netTitle" class="netin" maxlength="24" placeholder="${L('Room title / comment (required)', 'ルーム名・コメント（必須）')}" value="${esc(draftTitle)}" ${busy ? 'disabled' : ''}><button class="go sm" data-net="create" ${busy ? 'disabled' : ''}>${L('Create room', 'ルーム作成')}</button></div>`;
  const ok = !!NET.charOK || busy;
  const rightHTML = ok ? `<div class="sra">
        <div class="lbl">${L('Username (required)', 'ユーザー名（必須）')}</div>
        <input id="netName" class="netin" maxlength="12" autocomplete="nickname" placeholder="${L('Your name', 'あなたの名前')}" value="${esc(saved)}" ${busy ? 'disabled' : ''}>
        ${randBtn}
        ${roomBox}
        ${wait ? `<button class="ghost cancel" data-net="cancel">${L('Cancel', 'キャンセル')}</button>` : ''}</div>${wait ? '' : `<div class="srb"><div class="roomhead"><span>${L('Open rooms', 'ルーム一覧')}</span><button class="ghost sm" data-net="refresh">${L('Refresh', '更新')}</button></div><div class="roomlist loading" id="roomList"><div class="rempty">${L('Looking for rooms…', 'ルームを探しています…')}</div></div></div>`}
        <div class="netstat ${ph} ${text || wait ? '' : 'empty'}" id="netStatus" role="status" aria-live="polite">${wait ? '<span class="spin"></span>' : ''}<span class="nst">${esc(text)}</span></div>`
    : `<div class="rwait"><b>${L('Choose your fighter first', 'まずキャラクターを選んでください')}</b><span>${L('Press OK to confirm. Then you can start a random match, create a room or join one.', 'OKで確定すると、ランダムマッチ・ルーム作成・ルーム参加ができます。')}</span></div>`;
  ov.innerHTML = `<div class="selscr online ${ok ? 'confirmed' : ''} ${busy ? 'busy' : ''}">
    <button class="ghost sm sback" data-net="back">${L('‹ Back', '‹ 戻る')}</button>
    <div class="seltop"><div class="logo sm">${L('ONLINE BATTLE', 'オンライン対戦')}</div><div class="selask">${ok ? (busy ? L('Fighter locked while you wait', '待機中はキャラを変更できません') : L('Ready — find a match', '準備OK — 対戦相手を探そう')) : L('Choose your fighter', 'あなたのキャラクターを選んでください')}</div></div>
    <div class="selmid"><div class="selgrid">${selGridHTML(c, ok)}</div>${ok ? '' : colorRowHTML(c, game.p1Var)}${ok ? `<button class="go selok" data-net="change" ${busy ? 'disabled' : ''}>${L('Change fighter', 'キャラを変更')}</button>` : `<button class="go selok" data-net="ok">OK</button>`}</div>
    ${selInfoHTML(c, 'L', !ok)}
    <div class="selright ${ok ? '' : 'off'} ${wait ? 'waits' : ''}">${rightHTML}</div>
  </div>`;
  const nameEl = document.getElementById('netName'), titleEl = document.getElementById('netTitle');
  if (nameEl) nameEl.addEventListener('input', () => { NET.name = nameEl.value.slice(0, 12); });
  if (titleEl) titleEl.addEventListener('input', () => { NET.draftTitle = titleEl.value; });
  ov.querySelectorAll('[data-selc]').forEach(b => b.addEventListener('click', () => { initAudio(); if (NET.charOK || NET.phase !== 'idle') return; game.p1Char = b.dataset.selc; game.p1Var = varOf(game.p1Char); sfx('select'); showOnline(NET.status); }));
  ov.querySelectorAll('[data-selcol]').forEach(b => b.addEventListener('click', () => { initAudio(); if (NET.charOK || NET.phase !== 'idle') return; game.p1Var = +b.dataset.selcol; varSet(game.p1Char, game.p1Var); sfx('select'); showOnline(NET.status); }));
  ov.querySelectorAll('[data-net]').forEach(b => b.addEventListener('click', () => {
    initAudio(); const a = b.dataset.net;
    if (a === 'ok') { NET.charOK = true; sfx('select'); selCelebrate(0); showOnline(NET.status); return; }
    if (a === 'change') { if (NET.phase !== 'idle') return; NET.charOK = false; sfx('select'); showOnline(NET.status); return; }
    if (a === 'back') { netEnd(); NET.phase = 'idle'; NET.status = ''; showMenu(); return; }
    if (a === 'cancel') { netEnd(); NET.phase = 'idle'; NET.status = L('Cancelled.', 'キャンセルしました。'); showOnline(NET.status); return; }
    if (a === 'refresh') { netRefreshRooms(); return; }
    if (NET.phase !== 'idle') return;
    if (!lobbyName()) return;
    if (a === 'random') { if (NET.mode) netEnd(); netRandom(); }
    else if (a === 'create') { const t = (document.getElementById('netTitle').value || '').trim(); if (!t) { netStatus(L('Please give your room a title or comment first.', '先にルーム名かコメントを入力してください。')); document.getElementById('netTitle').focus(); return; } NET.draftTitle = t; if (NET.mode) netEnd(); netCreateRoom(t.slice(0, 24)); }
  }));
  if (ph === 'idle' && ok) { drawRooms(); netRefreshRooms(); NET.refT = setInterval(() => { if (game.mode !== 'online' || NET.phase !== 'idle') clearInterval(NET.refT); else netRefreshRooms(); }, 8000); }
}
