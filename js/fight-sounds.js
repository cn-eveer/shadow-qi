'use strict';
/* ================= every fighter's own sounds in a fight (1.7.23) =================
   Nine recorded sounds for each fighter (and for Tanaka's angel and devil), plus the voices of Uru's three animals: one track, assets/fight.mp3, made with
   tools/opening/fight.py. sfx() and hitSound() (audio.js) ask for a sound by kind; here the kind becomes the acting fighter's own clip.
   Swings and techniques sound just before the blow comes out, not when the button is pressed. Until the track is loaded (or if it can't be) the old synthesised sounds play.
   sw light swing, sh heavy swing, hl light hit, hh heavy hit, gd guard, st footwork, t1 / t2 techniques, su super. FS_ON = false: the old sounds everywhere. */
const FS_ON = true;
const FS_MAP = {"ninja_sw":[0.4,0.25,0.17],"ninja_sh":[0.7,0.439,0.3],"ninja_hl":[1.1889,0.36,0.9],"ninja_hh":[1.5989,0.634,1.6],"ninja_gd":[2.2825,0.427,0.7],"ninja_st":[2.7595,0.28,0.13],"ninja_t1":[3.0895,0.67,0.48],"ninja_t2":[3.8095,0.421,0.62],"ninja_su":[4.2805,1.347,1.4],"brawler_sw":[5.6779,0.267,0.17],"brawler_sh":[5.9948,0.364,0.3],"brawler_hl":[6.4092,0.369,0.9],"brawler_hh":[6.8277,0.7,1.6],"brawler_gd":[7.5777,0.45,0.7],"brawler_st":[8.0777,0.335,0.13],"brawler_t1":[8.463,0.556,0.48],"brawler_t2":[9.069,0.691,0.62],"brawler_su":[9.8104,1.896,1.4],"staff_sw":[11.7561,0.305,0.17],"staff_sh":[12.1106,0.515,0.3],"staff_hl":[12.676,0.247,0.9],"staff_hh":[12.9729,0.702,1.6],"staff_gd":[13.7246,0.277,0.7],"staff_st":[14.0511,0.309,0.13],"staff_t1":[14.4101,0.499,0.48],"staff_t2":[14.9588,0.715,0.62],"staff_su":[15.7237,1.91,1.4],"psychic_sw":[17.6832,0.379,0.17],"psychic_sh":[18.1125,0.569,0.3],"psychic_hl":[18.732,0.473,0.9],"psychic_hh":[19.2547,0.755,1.6],"psychic_gd":[20.0598,0.548,0.7],"psychic_st":[20.6574,0.36,0.13],"psychic_t1":[21.0669,0.816,0.48],"psychic_t2":[21.933,0.7,0.62],"psychic_su":[22.683,1.915,1.4],"paladin_sw":[24.6477,0.304,0.17],"paladin_sh":[25.0018,0.491,0.3],"paladin_hl":[25.5424,0.405,0.9],"paladin_hh":[25.9973,0.7,1.6],"paladin_gd":[26.7473,0.566,0.7],"paladin_st":[27.3635,0.34,0.13],"paladin_t1":[27.7534,0.7,0.48],"paladin_t2":[28.5032,0.799,0.62],"paladin_su":[29.352,1.92,1.4],"kappa_sw":[31.3219,0.279,0.17],"kappa_sh":[31.6508,0.385,0.3],"kappa_hl":[32.0859,0.36,0.9],"kappa_hh":[32.4959,0.7,1.6],"kappa_gd":[33.2459,0.401,0.7],"kappa_st":[33.697,0.24,0.13],"kappa_t1":[33.987,0.673,0.48],"kappa_t2":[34.7103,0.717,0.62],"kappa_su":[35.4771,1.487,1.4],"gunman_sw":[37.014,0.28,0.17],"gunman_sh":[37.344,0.379,0.3],"gunman_hl":[37.7727,0.38,0.9],"gunman_hh":[38.2023,0.7,1.6],"gunman_gd":[38.9523,0.417,0.7],"gunman_st":[39.419,0.321,0.13],"gunman_t1":[39.7898,0.565,0.48],"gunman_t2":[40.4047,0.764,0.62],"gunman_su":[41.2185,1.764,1.4],"salary_sw":[43.0329,0.24,0.17],"salary_sh":[43.3229,0.381,0.3],"salary_hl":[43.7543,0.276,0.9],"salary_hh":[44.0806,0.7,1.6],"salary_gd":[44.8302,0.27,0.7],"salary_st":[45.1499,0.249,0.13],"salary_t1":[45.4488,0.326,0.48],"salary_t2":[45.8243,0.446,0.62],"salary_su":[46.3202,1.836,1.4],"angel_sw":[48.2059,0.345,0.17],"angel_sh":[48.6008,0.477,0.3],"angel_hl":[49.1278,0.425,0.9],"angel_hh":[49.6024,0.715,1.6],"angel_gd":[50.3673,0.539,0.7],"angel_st":[50.9568,0.306,0.13],"angel_t1":[51.3124,0.763,0.48],"angel_t2":[52.1255,0.771,0.62],"angel_su":[52.9461,2.015,1.4],"devil_sw":[55.0107,0.288,0.17],"devil_sh":[55.349,0.478,0.3],"devil_hl":[55.8768,0.372,0.9],"devil_hh":[56.2988,0.7,1.6],"devil_gd":[57.0488,0.458,0.7],"devil_st":[57.5572,0.334,0.13],"devil_t1":[57.9409,0.67,0.48],"devil_t2":[58.6609,0.639,0.62],"devil_su":[59.35,1.7,1.4],"alchemist_sw":[61.1,0.364,0.17],"alchemist_sh":[61.5143,0.464,0.3],"alchemist_hl":[62.0285,0.384,0.9],"alchemist_hh":[62.4623,0.7,1.6],"alchemist_gd":[63.2123,0.334,0.7],"alchemist_st":[63.5964,0.325,0.13],"alchemist_t1":[63.9712,0.627,0.48],"alchemist_t2":[64.6485,0.841,0.62],"alchemist_su":[65.5393,1.898,1.4],"kagu_sw":[67.487,0.279,0.17],"kagu_sh":[67.8159,0.476,0.3],"kagu_hl":[68.3419,0.36,0.9],"kagu_hh":[68.7519,0.698,1.6],"kagu_gd":[69.5003,0.53,0.7],"kagu_st":[70.0808,0.297,0.13],"kagu_t1":[70.4275,0.713,0.48],"kagu_t2":[71.19,0.602,0.62],"kagu_su":[71.8425,1.787,1.4],"mirai_sw":[73.6794,0.25,0.17],"mirai_sh":[73.9794,0.52,0.3],"mirai_hl":[74.5489,0.36,0.9],"mirai_hh":[74.9589,0.699,1.6],"mirai_gd":[75.7084,0.326,0.7],"mirai_st":[76.0846,0.359,0.13],"mirai_t1":[76.4938,0.461,0.48],"mirai_t2":[77.0046,0.77,0.62],"mirai_su":[77.8246,1.615,1.4],"tamer_sw":[79.4892,0.358,0.17],"tamer_sh":[79.8967,0.371,0.3],"tamer_hl":[80.3172,0.363,0.9],"tamer_hh":[80.7303,0.704,1.6],"tamer_gd":[81.4844,0.45,0.7],"tamer_st":[81.9841,0.297,0.13],"tamer_t1":[82.3315,0.573,0.48],"tamer_t2":[82.9543,0.659,0.62],"tamer_su":[83.6637,1.9,1.4],"tamer_eagle":[85.6137,0.662,0.5],"tamer_tiger":[86.3259,0.823,0.6],"tamer_mammoth":[87.1993,0.957,0.6],"miles_sw":[88.2059,0.23,0.17],"miles_sh":[88.4859,0.407,0.3],"miles_hl":[88.9434,0.36,0.9],"miles_hh":[89.3534,0.7,1.6],"miles_gd":[90.1033,0.343,0.7],"miles_st":[90.4964,0.334,0.13],"miles_t1":[90.8802,0.478,0.48],"miles_t2":[91.4085,0.559,0.62],"miles_su":[92.0172,1.896,1.4],"kanade_sw":[93.9632,0.25,0.17],"kanade_sh":[94.2632,0.419,0.3],"kanade_hl":[94.7326,0.479,0.9],"kanade_hh":[95.2612,0.743,1.6],"kanade_gd":[96.0547,0.303,0.7],"kanade_st":[96.4078,0.24,0.13],"kanade_t1":[96.6976,0.727,0.48],"kanade_t2":[97.4749,0.876,0.62],"kanade_su":[98.4006,1.963,1.4],"kourai_sw":[100.4141,0.316,0.17],"kourai_sh":[100.7801,0.447,0.3],"kourai_hl":[101.2775,0.392,0.9],"kourai_hh":[101.7192,0.7,1.6],"kourai_gd":[102.4687,0.477,0.7],"kourai_st":[102.9955,0.32,0.13],"kourai_t1":[103.3652,0.74,0.48],"kourai_t2":[104.1552,0.8,0.62],"kourai_su":[105.0052,1.9,1.4]};
const FS = { buf: null, off: 0, raw: null, busy: false, cur: null, inStart: false, last: {}, voices: 0, log: null };
const FS_KIND = { slash: 'sh', throw: 'sh', rise: 'st', vanish: 'st', land: 'st', draw: 't1', qi: 't1', orb: 't1', zap: 't1', clone: 't1', charge: 't1', splash: 't1', palm: 't2', beam: 't2', flame: 't2', shot: 't2',
  hitL: 'hl', hit: 'hl', hitH: 'hh', heavy: 'hh', block: 'gd', super: 'su' }; // (bounce, break, K.O., the round calls and the menu sounds are nobody's own: they stay)
const fsKey = f => { const k = f.fsK || f.key; return k === 'salary' && f.ch && f.ch.possess ? (f.ch.possess === 'angel' ? 'angel' : 'devil') : k; }; // (fsK: some moves borrow another fighter's key for a moment)
const fsFriend = f => { if (f.key !== 'tamer' || !f.move) return null; const l = f.move.label || ''; return /Garu|Tiger/i.test(l) ? 'tiger' : /Sora|Eagle|Talon/i.test(l) ? 'eagle' : /Don|Mammoth|Tusk/i.test(l) ? 'mammoth' : null; };
function fsPlay(f, kind, vol = 1) { // true: played (or left out because the same sound has only just begun)
  const id = fsKey(f) + '_' + kind, c = FS_MAP[id]; if (!FS.buf || !c) return false;
  const tech = kind === 't1' || kind === 't2', k = f.side + (tech ? '_t' : '_' + kind), now = game.frame, was = FS.last[k];
  if (was != null && now >= was && now - was < (tech ? 12 : 5)) return true; FS.last[k] = now;
  if (FS.log) FS.log.push([now, id]);
  if (FS.voices > 18) return true;
  const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = FS.buf; s.playbackRate.value = 0.96 + Math.random() * 0.08; g.gain.value = c[2] * vol * FS_VOL;
  s.connect(g); if (AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = clamp((f.x - W / 2) / W, -0.5, 0.5) * 0.8; g.connect(p); p.connect(BUS); } else g.connect(BUS);
  FS.voices++; s.onended = () => { FS.voices--; }; s.start(AC.currentTime, FS.off + c[0], c[1]); return true;
}
const FS_VOL = 1.0;
const fsReady = () => FS_ON && sound && AC && !OP.muted;
function fsDecode() { if (FS.buf || FS.busy || !FS.raw || !AC) return; FS.busy = true;
  AC.decodeAudioData(FS.raw, b => { const d = b.getChannelData(0), n = Math.min(d.length, b.sampleRate * 0.35 | 0); let m = 0, at = 0; for (let i = 0; i < n; i++) if (Math.abs(d[i]) > m) { m = Math.abs(d[i]); at = i; } // (the click at 0.1 s: how far this browser's decoder shifted the track)
    FS.off = at / b.sampleRate - 0.1; FS.buf = b; FS.raw = null; FS.busy = false; }, () => { FS.raw = null; FS.busy = false; }); }
if (FS_ON) {
  const inl = document.getElementById('fssnd');
  if (inl) { const s = atob(inl.textContent.trim()), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); FS.raw = u.buffer; }
  else if (/^http/.test(location.protocol)) setTimeout(() => fetch('assets/fight.mp3?v=' + (typeof APP_VERSION === 'string' ? APP_VERSION : '')).then(q => q.ok ? q.arrayBuffer() : null).then(b => { FS.raw = b; fsDecode(); }, () => {}), 1500);
  initAudio = (base => function () { base(); if (sound) fsDecode(); })(initAudio);

  sfx = (base => function (n) {
    const f = FS.cur; if (!f || !fsReady() || !FS.buf) return base(n);
    if (n === 'swing') { if (FS.inStart) return; if (fsPlay(f, f.state === 'attack' ? 'sw' : 'st')) return; return base(n); } // (in startMove the swing waits for the blow: fsCue)
    if (n === 'charge' && FS.inStart) return;
    if (n === 'land' && (f.state === 'down' || f.state === 'knock')) return base(n);
    const k = FS_KIND[n]; if (!k || !fsPlay(f, k)) base(n);
  })(sfx);
  hitSound = (base => function (a, h, big) { if (!fsReady() || !fsPlay(a, big ? 'hh' : 'hl')) base(a, h, big); })(hitSound);

  makeFighter = (base => function (k, ...r) { const f = base(k, ...r); f.fsK = k; return f; })(makeFighter);
  startMove = (base => function (f, mv, ...r) {
    const c = FS.cur, s = FS.inStart; FS.cur = f; FS.inStart = true; let q; try { q = base(f, mv, ...r); } finally { FS.cur = c; FS.inStart = s; }
    const m = f.move; f.fsCue = null;
    if (m && !m.super) { const heavy = m.str === 1 || r[0] === 1;
      let k = 'sw', id = m.id || m.label || ''; if (m.normal) { if (heavy) k = 'sh'; } else { let h = 0; for (const x of id) h = (h * 31 + x.charCodeAt(0)) | 0; k = m.parry ? 'st' : m.grab || m.kGrab ? 'sh' : h & 1 ? 't1' : 't2'; }
      f.fsCue = { m, k }; }
    return q;
  })(startMove);
  update = (base => function (f, ...r) {
    const c = FS.cur; FS.cur = f; let q; try { q = base(f, ...r); } finally { FS.cur = c; }
    const u = f.fsCue; if (u) { if (f.move !== u.m) f.fsCue = null; else if (!f.pre && f.mf >= Math.min(u.m.startup || 0, 900) - 5) { f.fsCue = null; if (fsReady()) { const w = fsFriend(f); if (!(w && fsPlay(f, w))) { if (!fsPlay(f, u.k) ) sfx('swing'); } } } }
    return q;
  })(update);
  applyHit = (base => function (a, d, ...r) { const c = FS.cur; FS.cur = d; try { return base(a, d, ...r); } finally { FS.cur = c; } })(applyHit); // (inside a hit, 'block' is the guarder's own guard; the blow itself is hitSound's)
}
