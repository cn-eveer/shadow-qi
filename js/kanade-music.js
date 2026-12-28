'use strict';
/* ================= Kanade's music (1.8.6) =================
   He really plays: every attack has its own short phrase on the instrument that strikes, every super its own piece, and the LIVE Concert its own ten-second song.
   While he plays, the game's music is silent (it comes back softly KM_BACK seconds after his last note); during the Concert his song takes its place and the attacks are played over it.
   A new attack takes over from the phrase before it; being hit stops the music. One track, assets/kanade.mp3, made by tools/opening/band.py (KM_MAP = its band.json: name -> [start, length]);
   it is only fetched when he is in a match. Phrases follow the Sound button, the Concert's song and the silence of the game's music also the Music button. Sound only: nothing here is game state. */
let KM_ON = true;
const KM_VOL = 0.9, KM_SONG = 1, KM_BACK = 0.7, KM_MUS = 0.42; // (KM_MUS: the level of the game's music in js/audio.js)
const KM_MAP = {"knU":[0.4,1.1],"knU2":[1.55,1.2],"knI":[2.8,1.7],"knWave":[4.55,1.7],"knSmash":[6.3,1.8],"knaU":[8.15,0.8],"knaI":[9.0,1.2],"knaK":[10.25,1.15],"knJ":[11.45,1.1],"knJ2":[12.6,1.2],"knJ3":[13.85,1.4],"kndU":[15.3,0.8],"kndJ":[16.15,1.15],"kndK":[17.3499,1.5],"knSlide":[18.8999,1.5],"knaJ":[20.4499,0.9],"knStage":[21.3999,1.7],"knK":[23.1499,1.1],"knUK":[24.2999,1.35],"knJK":[25.6999,1.35],"knIK":[27.0999,1.6],"knKK":[28.7499,1.55],"kndI":[30.3499,1.1],"knRoll":[31.4999,1.5],"knTom":[33.0499,1.0],"knLid":[34.0999,1.8],"knDrop":[35.9499,2.0],"knRain":[37.9999,1.6],"knSing":[39.6499,3.0],"knRest":[42.6999,1.5],"kGd":[44.2499,1.5],"grab":[45.7999,2.9],"knLv2":[48.7499,5.4],"knLv2Air":[54.1999,4.8],"knLv3":[59.0499,7.4],"knLv3Air":[66.4999,6.2],"live":[72.7499,10.2]};
const KMU = { buf: null, off: 0, busy: false, asked: false, raw: null, cur: null, song: null, until: 0, duck: false, log: null };
const kmReady = () => KM_ON && !!KMU.buf && !!AC && sound && !OP.muted;
function kmLoad() {
  if (!KM_ON) return;
  if (!KMU.asked) { KMU.asked = true; const inl = document.getElementById('kmsnd');
    if (inl) { const s = atob(inl.textContent.trim()), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); KMU.raw = u.buffer; }
    else if (/^http/.test(location.protocol)) fetch('assets/kanade.mp3?v=' + (typeof APP_VERSION === 'string' ? APP_VERSION : '')).then(q => q.ok ? q.arrayBuffer() : null).then(b => { KMU.raw = b; kmLoad(); }, () => { KMU.asked = false; }); }
  if (KMU.raw && AC && !KMU.buf && !KMU.busy) { KMU.busy = true; const raw = KMU.raw; KMU.raw = null;
    AC.decodeAudioData(raw, b => { const d = b.getChannelData(0), n = Math.min(d.length, b.sampleRate * 0.35 | 0); let m = 0, at = 0; for (let i = 0; i < n; i++) if (Math.abs(d[i]) > m) { m = Math.abs(d[i]); at = i; }
      KMU.off = at / b.sampleRate - 0.1; KMU.buf = b; KMU.busy = false; }, () => { KMU.busy = false; }); } }
function kmVoice(name, vol, from = 0) { const c = KM_MAP[name]; if (!c) return null;
  const s = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime; s.buffer = KMU.buf; g.gain.setValueAtTime(from ? 0.0001 : vol, t); if (from) g.gain.linearRampToValueAtTime(vol, t + 0.08); s.connect(g); g.connect(BUS);
  s.start(t, KMU.off + c[0] + from, c[1] - from); const v = { s, g, name, vol, end: t + c[1] - from }; s.onended = () => { v.done = true; }; return v; }
function kmStop(v, fade = 0.06) { if (!v || v.done) return; const t = AC.currentTime; try { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, fade / 3); v.s.stop(t + fade * 2); } catch (e) { /* already over */ } v.done = true; }
function kmPlay(f, name) { if (!KM_MAP[name] || !kmReady()) return false; kmStop(KMU.cur); KMU.cur = kmVoice(name, KM_VOL); KMU.cur.side = f.side; KMU.cur.sup = /Lv/.test(name); if (KMU.log) KMU.log.push([game.frame, name]); return true; }
/* which piece a move plays */
function kmName(f) { const m = f.move; if (!m) return null; if (m.kTackle) return 'kGd'; if (m.grab || m.kGrab) return 'grab'; if (m.label === 'Finale') return 'knKK'; const R = knOf(m); return R ? m.knId || R.id : null; }
/* once per drawn picture: the Concert's song, the silence of the game's music, and quiet when he is hit, paused or the round is over */
function kmTick() {
  if (!AC || !MUS) return; const here = game.mode === 'fight' && !game.paused && fighters.length > 1, ks = here ? fighters.filter(f => f.key === 'kanade') : [];
  if (ks.length && !KMU.buf) kmLoad();
  const t = AC.currentTime, live = kmReady() && music && game.phase === 'fight' ? ks.find(f => f.kAwake > 0 && !f.ko) : null;
  if (KMU.cur && !KMU.cur.done) { const f = ks.find(q => q.side === KMU.cur.side); if (!f || !sound || ['hitstun', 'knock', 'stunned', 'gbreak', 'down'].includes(f.state)) kmStop(KMU.cur, 0.1); }
  if (live && (!KMU.song || KMU.song.done)) { const L = KM_MAP.live; if (L && live.kAwake > 20) KMU.song = kmVoice('live', KM_SONG, Math.min(L[1] - 2.2, Math.max(0, (600 - live.kAwake) / 60))); }
  if (!live && KMU.song && !KMU.song.done) kmStop(KMU.song, 0.5);
  const playing = KMU.cur && !KMU.cur.done && t < KMU.cur.end, on = playing || (KMU.song && !KMU.song.done);
  if (KMU.song && !KMU.song.done) { const w = KM_SONG * (playing ? KMU.cur.sup ? 0.1 : 0.5 : 1); if (w !== KMU.song.want) { KMU.song.want = w; KMU.song.g.gain.cancelScheduledValues(t); KMU.song.g.gain.setTargetAtTime(w, t, 0.06); } }
  if (on) KMU.until = t + KM_BACK; const duck = !!on || t < KMU.until && here;
  if (duck !== KMU.duck) { KMU.duck = duck; for (const [n, v] of [[MUS, KM_MUS], [MUSB, 1], [MUSR, 1]]) { n.gain.cancelScheduledValues(t); n.gain.setTargetAtTime(duck ? 0 : v, t, duck ? 0.03 : 0.45); } }
}
if (KM_ON) {
  makeFighter = (base => function (k, ...r) { if (k === 'kanade') kmLoad(); return base(k, ...r); })(makeFighter);
  startMove = (base => function (f, ...r) { const q = base(f, ...r); if (f && f.key === 'kanade') { const m = f.move, n = kmName(f); f.kmCue = null;
    if (m && n) { if (m.super) kmPlay(f, n); else f.kmCue = { m, n }; } } return q; })(startMove);
  update = (base => function (f, ...r) { const q = base(f, ...r), c = f && f.kmCue;
    if (c) { if (f.move !== c.m) f.kmCue = null; else if (c.n === 'grab' ? f.hitConnected : !f.pre && f.mf >= (c.m.startup || 0)) { f.kmCue = null; kmPlay(f, c.n); } } return q; })(update);
  resetFighter = (base => function (f) { if (f && f.key === 'kanade') { f.kmCue = null; if (AC) { kmStop(KMU.cur); kmStop(KMU.song); } } return base.apply(this, arguments); })(resetFighter); // (a new round starts in silence)
  fsPlay = (base => function (f, kind, vol) { if (f && f.key === 'kanade' && kmReady() && ['sw', 'sh', 't1', 't2', 'su'].includes(kind)) return true; return base(f, kind, vol); })(fsPlay); // (his swings and techniques ARE the music)
  render = (base => function () { const r = base.apply(this, arguments); kmTick(); return r; })(render);
}
