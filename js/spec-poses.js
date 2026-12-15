'use strict';
/* Poses for the fighters built from the frame data page (spec-engine.js).
   From the page: Kuro's ninjutsu kamae (ku…: low wide stance, weight on the bent rear leg, lead hand out, rear hand by the face; every normal sinks back
   into a coil, then lunges), Tetsu's Bajiquan (te…: upright horse stance, gather the arms and lift the knee, then stamp down and open the arms) and
   Mei's staff stances (me…). Same angles as POSES: t torso, a1/a2 arms, l1/l2 legs, upper / lower; 0 down, 90 forward, 180 up. */
Object.assign(POSES, {
  kuIdle: {t:16,a1u:75,a1l:95,a2u:60,a2l:150,l1u:48,l1l:-2,l2u:-14,l2l:-62},
  kuCoil: {t:2,a1u:35,a1l:150,a2u:25,a2l:70,l1u:34,l1l:-12,l2u:8,l2l:-82},
  kuCoilK: {t:-4,a1u:60,a1l:140,a2u:40,a2l:150,l1u:100,l1l:-20,l2u:6,l2l:-80},
  kuCoilLow: {t:38,a1u:35,a1l:145,a2u:25,a2l:70,l1u:88,l1l:0,l2u:72,l2l:-42},
  kuCrouch: {t:34,a1u:70,a1l:95,a2u:55,a2l:150,l1u:85,l1l:0,l2u:66,l2l:-34},
  teKameC: {t:-8,a1u:20,a1l:70,a2u:15,a2l:75,l1u:75,l1l:-10,l2u:-8,l2l:-20},
  teKame: {t:10,a1u:90,a1l:90,a2u:88,a2l:90,l1u:56,l1l:-2,l2u:-48,l2l:-10},
  tePalmW: {t:-4,a1u:30,a1l:80,a2u:40,a2l:130,l1u:40,l1l:5,l2u:10,l2l:-35},
  tePalm: {t:18,a1u:92,a1l:92,a2u:40,a2l:125,l1u:45,l1l:8,l2u:5,l2l:-35},
  tePower: {t:0,a1u:70,a1l:20,a2u:70,a2l:20,l1u:60,l1l:0,l2u:20,l2l:-45},
  teDPW: {t:40,a1u:20,a1l:60,a2u:30,a2l:120,l1u:80,l1l:0,l2u:60,l2l:-30},
  teDP: {t:-6,a1u:170,a1l:178,a2u:-50,a2l:-80,l1u:100,l1l:15,l2u:8,l2l:-5},
  teIdle: {t:-2,a1u:80,a1l:135,a2u:-45,a2l:-60,l1u:46,l1l:-6,l2u:-42,l2l:-4},
  teCrouch: {t:26,a1u:75,a1l:140,a2u:-40,a2l:-55,l1u:80,l1l:0,l2u:60,l2l:-30},
  teTuck: {t:6,a1u:70,a1l:100,a2u:50,a2l:110,l1u:95,l1l:20,l2u:50,l2l:-40},
  teLand: {t:24,a1u:70,a1l:100,a2u:50,a2l:110,l1u:70,l1l:-5,l2u:30,l2l:-55},
  teJabC: {t:-6,a1u:25,a1l:55,a2u:55,a2l:110,l1u:38,l1l:6,l2u:-30,l2l:-38},
  teJab: {t:24,a1u:93,a1l:85,a2u:55,a2l:110,l1u:50,l1l:6,l2u:-34,l2l:-40},
  teHkC: {t:-6,a1u:70,a1l:100,a2u:120,a2l:150,l1u:105,l1l:30,l2u:-4,l2l:-12},
  teHk: {t:-16,a1u:80,a1l:110,a2u:130,a2l:160,l1u:100,l1l:94,l2u:-4,l2l:-10},
  teCpC: {t:42,a1u:45,a1l:70,a2u:60,a2l:115,l1u:84,l1l:0,l2u:-34,l2l:-34},
  teCp: {t:50,a1u:92,a1l:85,a2u:60,a2l:115,l1u:84,l1l:0,l2u:-34,l2l:-34},
  teCkC: {t:30,a1u:70,a1l:100,a2u:50,a2l:110,l1u:78,l1l:-8,l2u:40,l2l:-35},
  teCk: {t:34,a1u:60,a1l:100,a2u:120,a2l:120,l1u:98,l1l:96,l2u:40,l2l:-35},
  teSwpC: {t:52,a1u:60,a1l:90,a2u:70,a2l:100,l1u:60,l1l:-10,l2u:100,l2l:-30},
  teSwp: {t:62,a1u:40,a1l:25,a2u:50,a2l:30,l1u:90,l1l:88,l2u:100,l2l:-30},
  teAjC: {t:22,a1u:40,a1l:70,a2u:150,a2l:170,l1u:100,l1l:15,l2u:30,l2l:-45},
  teAj: {t:28,a1u:94,a1l:88,a2u:150,a2l:170,l1u:100,l1l:15,l2u:30,l2l:-45},
  teAjD: {t:34,a1u:40,a1l:30,a2u:150,a2l:170,l1u:100,l1l:15,l2u:30,l2l:-45},
  teAkC: {t:-12,a1u:70,a1l:100,a2u:130,a2l:160,l1u:120,l1l:-10,l2u:50,l2l:-60},
  teAk: {t:-22,a1u:80,a1l:110,a2u:130,a2l:160,l1u:100,l1l:96,l2u:50,l2l:-60},
  teAkD: {t:-10,a1u:80,a1l:110,a2u:130,a2l:160,l1u:46,l1l:32,l2u:50,l2l:-60},
  teAhW: {t:-6,a1u:140,a1l:170,a2u:60,a2l:110,l1u:105,l1l:15,l2u:55,l2l:-35},
  teAh: {t:14,a1u:94,a1l:92,a2u:60,a2l:110,l1u:105,l1l:15,l2u:55,l2l:-35},
  teAhD: {t:26,a1u:50,a1l:40,a2u:60,a2l:110,l1u:105,l1l:15,l2u:55,l2l:-35},
  teGath: {t:-6,a1u:45,a1l:160,a2u:70,a2l:150,l1u:75,l1l:-10,l2u:-8,l2l:-20},
  teGathL: {t:0,a1u:50,a1l:150,a2u:60,a2l:140,l1u:42,l1l:-2,l2u:-30,l2l:-8},
  teStompP: {t:4,a1u:92,a1l:88,a2u:-70,a2l:-100,l1u:54,l1l:-2,l2u:-46,l2l:-10},
  teDPalm: {t:8,a1u:86,a1l:98,a2u:96,a2l:72,l1u:56,l1l:-2,l2u:-48,l2l:-10},
  teStampK: {t:-6,a1u:80,a1l:130,a2u:-50,a2l:-70,l1u:62,l1l:48,l2u:-8,l2l:-10},
  teAxeS: {t:-10,a1u:120,a1l:150,a2u:-60,a2l:-80,l1u:110,l1l:70,l2u:5,l2l:-30},
  teCpG: {t:30,a1u:45,a1l:150,a2u:60,a2l:140,l1u:80,l1l:0,l2u:60,l2l:-30},
  teCpS: {t:36,a1u:92,a1l:88,a2u:-60,a2l:-90,l1u:80,l1l:0,l2u:60,l2l:-30},
  teLowSt: {t:24,a1u:70,a1l:120,a2u:-40,a2l:-60,l1u:85,l1l:70,l2u:60,l2l:-30},
  teKao: {t:26,a1u:12,a1l:-15,a2u:125,a2l:205,l1u:62,l1l:0,l2u:-52,l2l:-14},
  teDash: {t:14,a1u:40,a1l:150,a2u:60,a2l:150,l1u:50,l1l:-5,l2u:-40,l2l:-10},
  meStance: {t:8,a1u:60,a1l:120,a2u:30,a2l:100,l1u:74,l1l:8,l2u:-24,l2l:-20},
  meCham: {t:-4,a1u:40,a1l:90,a2u:25,a2l:90,l1u:74,l1l:8,l2u:-24,l2l:-20},
  meThr: {t:18,a1u:90,a1l:90,a2u:85,a2l:90,l1u:80,l1l:0,l2u:-36,l2l:-36},
  meThrL: {t:22,a1u:92,a1l:90,a2u:88,a2l:90,l1u:88,l1l:-2,l2u:-42,l2l:-40},
  meSwW: {t:-5,a1u:150,a1l:200,a2u:140,a2l:195,l1u:40,l1l:5,l2u:10,l2l:-35},
  meSw: {t:20,a1u:95,a1l:80,a2u:90,a2l:85,l1u:80,l1l:0,l2u:-36,l2l:-36},
  meLowW: {t:40,a1u:40,a1l:90,a2u:25,a2l:90,l1u:80,l1l:0,l2u:60,l2l:-30},
  meLow: {t:48,a1u:85,a1l:90,a2u:80,a2l:90,l1u:80,l1l:0,l2u:60,l2l:-30},
  meUpW: {t:30,a1u:30,a1l:70,a2u:20,a2l:60,l1u:80,l1l:0,l2u:60,l2l:-30},
  meUp: {t:-8,a1u:140,a1l:175,a2u:130,a2l:170,l1u:40,l1l:5,l2u:10,l2l:-35},
  meSwpW: {t:40,a1u:150,a1l:200,a2u:140,a2l:195,l1u:80,l1l:0,l2u:60,l2l:-30},
  meSwp: {t:52,a1u:70,a1l:95,a2u:65,a2l:95,l1u:80,l1l:0,l2u:60,l2l:-30},
  meAirW: {t:25,a1u:60,a1l:100,a2u:40,a2l:95,l1u:110,l1l:20,l2u:40,l2l:-40},
  meAir: {t:30,a1u:90,a1l:90,a2u:85,a2l:90,l1u:110,l1l:20,l2u:40,l2l:-40},
  meAirD: {t:36,a1u:60,a1l:45,a2u:45,a2l:45,l1u:110,l1l:20,l2u:40,l2l:-40},
  meAirHW: {t:15,a1u:170,a1l:200,a2u:160,a2l:195,l1u:110,l1l:20,l2u:40,l2l:-40},
  meAirH: {t:25,a1u:92,a1l:90,a2u:88,a2l:90,l1u:110,l1l:20,l2u:40,l2l:-40},
  meAirHD: {t:30,a1u:60,a1l:55,a2u:50,a2l:55,l1u:110,l1l:20,l2u:40,l2l:-40},
  meDropW: {t:10,a1u:150,a1l:190,a2u:140,a2l:185,l1u:110,l1l:20,l2u:40,l2l:-40},
  meDrop: {t:30,a1u:50,a1l:15,a2u:40,a2l:15,l1u:110,l1l:20,l2u:40,l2l:-40},
  meThrowW: {t:0,a1u:150,a1l:200,a2u:140,a2l:195,l1u:40,l1l:5,l2u:10,l2l:-35},
  meThrow: {t:14,a1u:90,a1l:90,a2u:85,a2l:90,l1u:80,l1l:0,l2u:-36,l2l:-36},
  meRide: {t:35,a1u:70,a1l:90,a2u:60,a2l:90,l1u:70,l1l:-10,l2u:-30,l2l:-60},
  meRise: {t:-10,a1u:150,a1l:175,a2u:140,a2l:170,l1u:40,l1l:5,l2u:10,l2l:-35},
  meDive: {t:30,a1u:80,a1l:45,a2u:70,a2l:45,l1u:50,l1l:40,l2u:-30,l2l:-40},
  meParry: {t:0,a1u:100,a1l:180,a2u:90,a2l:175,l1u:40,l1l:5,l2u:10,l2l:-35},
  meCrDown: {t:55,a1u:60,a1l:20,a2u:45,a2l:20,l1u:80,l1l:0,l2u:60,l2l:-30},
  meSpin: {t:10,a1u:100,a1l:130,a2u:90,a2l:125,l1u:110,l1l:20,l2u:40,l2l:-40},
  meSeal: {t:4,a1u:60,a1l:120,a2u:40,a2l:105,l1u:40,l1l:5,l2u:10,l2l:-35},
  meCat: {t:-6,a1u:30,a1l:95,a2u:22,a2l:92,l1u:34,l1l:-28,l2u:6,l2l:-62},
  meCatHi: {t:-8,a1u:150,a1l:200,a2u:140,a2l:195,l1u:34,l1l:-28,l2u:6,l2l:-62},
});
Object.assign(POSES, {
  kU: {t:14,a1u:56.1,a1l:109.5,a2u:10,a2l:120,l1u:28,l1l:6,l2u:-28,l2l:-12}, // jab: h1 at 55,102
  kJ: {t:-25,a1u:35,a1l:110,a2u:-10,a2l:100,l1u:161.5,l1l:99.9,l2u:-12,l2l:-6}, // highKick: f1 at 40,98
  kI: {t:9.4,a1u:104.9,a1l:90.4,a2u:-40,a2l:30,l1u:55,l1l:5,l2u:-45,l2l:-50}, // slash: h1 at 56,106
  kK: {t:-35,a1u:-50,a1l:0,a2u:40,a2l:100,l1u:157,l1l:102.4,l2u:-15,l2l:-6}, // crescent: f1 at 42,98
  kdU: {t:53.6,a1u:29.1,a1l:28,a2u:40,a2l:130,l1u:85,l1l:-15,l2u:20,l2l:-90}, // cPunch: h1 at 62,22
  kdJ: {t:30,a1u:60,a1l:140,a2u:40,a2l:130,l1u:45,l1l:95.8,l2u:20,l2l:-90}, // cKick: f1 at 52,14
  kdI: {t:24.6,a1u:60.5,a1l:214.8,a2u:-30,a2l:20,l1u:30,l1l:0,l2u:-10,l2l:-40}, // uppercut: h1 at 28,112
  kdK: {t:45,a1u:20,a1l:10,a2u:40,a2l:20,l1u:44.4,l1l:92.8,l2u:0,l2l:-90}, // sweep: f1 at 52,14
  kSnakeLow: {t:53.6,a1u:29.1,a1l:28,a2u:-15,a2l:20,l1u:85,l1l:-15,l2u:20,l2l:-90}, // Snake Strike (low): kdU with the guard hand tucked down, so the only fist on show is the low one: h1 at 62,22
  kJab2: {t:20.5,a1u:71.3,a1l:102,a2u:-5,a2l:125,l1u:32,l1l:8,l2u:-30,l2l:-14}, // straight: h1 at 64,102
  kThrust: {t:9,a1u:94,a1l:99,a2u:-40,a2l:30,l1u:55,l1l:5,l2u:-45,l2l:-50}, // slash: h1 at 56,105
  kRise: {t:-6,a1u:68.9,a1l:124.8,a2u:-30,a2l:30,l1u:35,l1l:0,l2u:-15,l2l:-35}, // kunaiRise: h1 at 38,112
  kSweep2: {t:45,a1u:20,a1l:10,a2u:40,a2l:20,l1u:67.3,l1l:70.3,l2u:0,l2l:-90}, // sweep: f1 at 62,10
  kPassCut: {t:6,a1u:126.3,a1l:71.6,a2u:-40,a2l:30,l1u:55,l1l:5,l2u:-45,l2l:-50}, // slash: h1 at 48,107
  kFlipHeel: {t:25,a1u:30,a1l:110,a2u:-30,a2l:40,l1u:147,l1l:26,l2u:-20,l2l:-10}, // axe: f1 at 30,60
  kaU: {t:39.8,a1u:39.6,a1l:43,a2u:30,a2l:130,l1u:100,l1l:15,l2u:60,l2l:-35}, // jPunch: h1 at 63,55
  kaJ: {t:0,a1u:70,a1l:150,a2u:30,a2l:130,l1u:79.3,l1l:34.8,l2u:100,l2l:10}, // jKick: f1 at 47,24
  kaI: {t:25,a1u:131.9,a1l:27.6,a2u:95,a2l:35,l1u:100,l1l:15,l2u:60,l2l:-35}, // jPunchH: h1 at 50,94
  kaK: {t:-15,a1u:40,a1l:130,a2u:-20,a2l:60,l1u:34.8,l1l:116.1,l2u:40,l2l:-40}, // jKickH: f1 at 45,44
  kPalm: {t:22.1,a1u:89,a1l:94.5,a2u:-60,a2l:-20,l1u:45,l1l:5,l2u:-45,l2l:-30}, // palm: h1 at 67,102
  kElbow: {t:44,a1u:165.9,a1l:58.8,a2u:40,a2l:70,l1u:46,l1l:6,l2u:-44,l2l:-24}, // tElbow: h1 at 60,102
  kBurst: {t:14,a1u:58.4,a1l:112.9,a2u:84,a2l:88,l1u:35,l1l:8,l2u:-35,l2l:-18}, // blast: h1 at 55,102
  kCut: {t:30,a1u:107.9,a1l:36.4,a2u:-40,a2l:30,l1u:55,l1l:5,l2u:-45,l2l:-50}, // slash: h1 at 62,82
  kCutR: {t:38,a1u:24,a1l:112.3,a2u:110,a2l:90,l1u:40,l1l:4,l2u:-40,l2l:-14}, // kReverse: h1 at 62,82
  kRush: {t:17.5,a1u:70.9,a1l:66,a2u:-5,a2l:125,l1u:32,l1l:8,l2u:-30,l2l:-14}, // straight: h1 at 60,88
  kFin: {t:-9.5,a1u:96.5,a1l:106.4,a2u:-30,a2l:20,l1u:30,l1l:0,l2u:-10,l2l:-40}, // uppercut: h1 at 40,118
});
Object.assign(POSES, { kKnee: {t: -14, a1u: 75, a1l: 145, a2u: 30, a2l: 125, l1u: 98.8, l1l: -30, l2u: -1.5, l2l: -6} }); // (Lv1's Shadow Knee: the knee driven up and forward)
// fitted to the page's hit areas: Tetsu's Bajiquan poses and every jump attack's two versions (G: down at a grounded opponent, A: level with an airborne one)
Object.assign(POSES, {
  teU: {t:2.9,a1u:93.9,a1l:82.8,a2u:-70,a2l:-100,l1u:54,l1l:-2,l2u:-46,l2l:-10}, // teStompP: h1 at 51,102
  teJ: {t:-6,a1u:80,a1l:130,a2u:-50,a2l:-70,l1u:171.9,l1l:97.5,l2u:-8,l2l:-10}, // teStampK: f1 at 35,98
  teI: {t:26,a1u:109.3,a1l:95,a2u:96,a2l:72,l1u:56,l1l:-2,l2u:-48,l2l:-10}, // teDPalm: h1 at 69,108
  teK: {t:-10,a1u:120,a1l:150,a2u:-60,a2l:-80,l1u:166.3,l1l:105.3,l2u:5,l2l:-30}, // teAxeS: f1 at 37,98
  ted_U: {t:62.6,a1u:25.6,a1l:14.5,a2u:-60,a2l:-90,l1u:80,l1l:0,l2u:60,l2l:-30}, // teCpS: h1 at 60,22
  ted_J: {t:24,a1u:70,a1l:120,a2u:-40,a2l:-60,l1u:77.9,l1l:34.8,l2u:60,l2l:-30}, // teLowSt: f1 at 47,14
  ted_I: {t:-28.5,a1u:93.5,a1l:94,a2u:-50,a2l:-80,l1u:100,l1l:15,l2u:8,l2l:-5}, // teDP: h1 at 26,110
  ted_K: {t:62,a1u:40,a1l:25,a2u:50,a2l:30,l1u:36,l1l:108.6,l2u:100,l2l:-30}, // teSwp: f1 at 47,14
  teUp: {t:-6,a1u:71.8,a1l:103.4,a2u:-50,a2l:-80,l1u:100,l1l:15,l2u:8,l2l:-5}, // teDP: h1 at 42,110
  teAxe2: {t:-10,a1u:120,a1l:150,a2u:-60,a2l:-80,l1u:153.1,l1l:27.6,l2u:5,l2l:-30}, // teAxeS: f1 at 28,60
  teL1a: {t:5.8,a1u:84.5,a1l:95,a2u:96,a2l:72,l1u:56,l1l:-2,l2u:-48,l2l:-10}, // teDPalm: h1 at 54,102
  teL1c: {t:5.5,a1u:89.3,a1l:90,a2u:88,a2l:90,l1u:56,l1l:-2,l2u:-48,l2l:-10}, // teKame: h1 at 54,102
  teL2a: {t:24.6,a1u:72.9,a1l:61,a2u:-70,a2l:-100,l1u:54,l1l:-2,l2u:-46,l2l:-10}, // teStompP: h1 at 65,80
  teL2b: {t:24.5,a1u:62,a1l:74,a2u:96,a2l:72,l1u:56,l1l:-2,l2u:-48,l2l:-10}, // teDPalm: h1 at 65,80
  teL2c: {t:-6,a1u:64.6,a1l:110.5,a2u:-50,a2l:-80,l1u:100,l1l:15,l2u:8,l2l:-5}, // teDP: h1 at 40,110
  teL3a: {t:28,a1u:38,a1l:113.1,a2u:-70,a2l:-100,l1u:54,l1l:-2,l2u:-46,l2l:-10}, // teStompP: h1 at 60,88
  teL3b: {t:15.5,a1u:75.1,a1l:73.3,a2u:96,a2l:72,l1u:56,l1l:-2,l2u:-48,l2l:-10}, // teDPalm: h1 at 60,88
  teL3c: {t:26,a1u:112.9,a1l:41.6,a2u:125,a2l:205,l1u:62,l1l:0,l2u:-52,l2l:-14}, // teKao: h1 at 60,88
  teL3f: {t:-2,a1u:134.3,a1l:84,a2u:88,a2l:90,l1u:56,l1l:-2,l2u:-48,l2l:-10}, // teKame: h1 at 40,118
  teDrv: {t:30.9,a1u:111.9,a1l:96.9,a2u:96,a2l:72,l1u:56,l1l:-2,l2u:-48,l2l:-10}, // teDPalm: h1 at 72,108
  teChopRun: {t:6,a1u:150,a1l:168,a2u:60,a2l:150,l1u:50,l1l:-5,l2u:-40,l2l:-10}, // the run in: the lead hand already raised over the head
  teChopW: {t:-12,a1u:158,a1l:170,a2u:62,a2l:120,l1u:70,l1l:-8,l2u:-30,l2l:-18}, // → → + I: the lead hand raised high over the head, held flat like a blade
  teChop: {t:30,a1u:62,a1l:44,a2u:60,a2l:118,l1u:56,l1l:-2,l2u:-48,l2l:-10}, // …and chopped down and forward on them (手刀)
  kap0G: {t:60.8,a1u:24.1,a1l:24,a2u:30,a2l:160,l1u:110,l1l:20,l2u:40,l2l:-40}, // kuAjD: limb at 63,31, // kaU: h1 at 63,31
  kap0A: {t:54,a1u:3.6,a1l:69.9,a2u:30,a2l:160,l1u:110,l1l:20,l2u:40,l2l:-40}, // kuAj: limb at 63,50, // kaU: h1 at 63,50
  kak0G: {t:-12,a1u:60,a1l:150,a2u:30,a2l:160,l1u:48.8,l1l:49,l2u:50,l2l:-60}, // kuAkD: limb at 47,14, // kaJ: f1 at 47,14
  kak0A: {t:-25,a1u:60,a1l:150,a2u:30,a2l:160,l1u:44.1,l1l:122.4,l2u:50,l2l:-60}, // kuAk: limb at 47,50, // kaJ: f1 at 47,50
  kap1G: {t:48.8,a1u:20.4,a1l:20.3,a2u:30,a2l:160,l1u:105,l1l:15,l2u:55,l2l:-35}, // kuAhD: limb at 58,27, // kaI: h1 at 58,27
  kap1A: {t:34.8,a1u:33.9,a1l:35,a2u:30,a2l:160,l1u:105,l1l:15,l2u:55,l2l:-35}, // kuAh: limb at 58,50, // kaI: h1 at 58,50
  kak1G: {t:-4,a1u:60,a1l:150,a2u:30,a2l:160,l1u:96.9,l1l:30.8,l2u:50,l2l:-50}, // kuAeD: limb at 46,32, // kaK: f1 at 46,32
  kak1A: {t:-12,a1u:60,a1l:150,a2u:30,a2l:160,l1u:41.4,l1l:124.3,l2u:50,l2l:-50}, // kuAe: limb at 46,50, // kaK: f1 at 46,50
  teap0G: {t:58.8,a1u:19,a1l:18.8,a2u:150,a2l:170,l1u:100,l1l:15,l2u:30,l2l:-45}, // teAjD: limb at 58,29, // teAj: h1 at 63,31
  teap0A: {t:52,a1u:1,a1l:56.5,a2u:150,a2l:170,l1u:100,l1l:15,l2u:30,l2l:-45}, // teAj: limb at 58,46, // teAj: h1 at 63,50
  teak0G: {t:-10,a1u:80,a1l:110,a2u:130,a2l:160,l1u:54.3,l1l:38,l2u:50,l2l:-60}, // teAkD: limb at 44,13, // teAk: f1 at 47,14
  teak0A: {t:-22,a1u:80,a1l:110,a2u:130,a2l:160,l1u:34.4,l1l:121.1,l2u:50,l2l:-60}, // teAk: limb at 44,46, // teAk: f1 at 47,50
  teap1G: {t:50.8,a1u:15.5,a1l:15.6,a2u:60,a2l:110,l1u:105,l1l:15,l2u:55,l2l:-35}, // teAhD: limb at 53,25, // teAh: h1 at 58,27
  teap1A: {t:38.8,a1u:26.1,a1l:27.5,a2u:60,a2l:110,l1u:105,l1l:15,l2u:55,l2l:-35}, // teAh: limb at 53,46, // teAh: h1 at 58,50
  teak1G: {t:-4,a1u:60,a1l:150,a2u:30,a2l:160,l1u:95.8,l1l:23.3,l2u:50,l2l:-50}, // kuAeD: limb at 42,30, // teAkD: f1 at 46,32
  teak1A: {t:-12,a1u:60,a1l:150,a2u:30,a2l:160,l1u:124.3,l1l:34.3,l2u:50,l2l:-50}, // kuAe: limb at 42,46, // teAkD: f1 at 46,50
});
// the frame data page's air poses (Kuro; Tetsu borrows the heel drop, the wheel and the dive kick, as on the page)
Object.assign(POSES, {
  kuTuck: {t:10,a1u:60,a1l:140,a2u:30,a2l:160,l1u:100,l1l:15,l2u:60,l2l:-35}, // page tuck
  kuLand: {t:22,a1u:55,a1l:135,a2u:25,a2l:150,l1u:55,l1l:-15,l2u:30,l2l:-60}, // page land
  kuAjC: {t:25,a1u:40,a1l:135,a2u:30,a2l:160,l1u:110,l1l:20,l2u:40,l2l:-40}, // page ajabC
  kuAj: {t:30,a1u:94,a1l:92,a2u:30,a2l:160,l1u:110,l1l:20,l2u:40,l2l:-40}, // page ajab
  kuAjD: {t:36,a1u:26,a1l:24,a2u:30,a2l:160,l1u:110,l1l:20,l2u:40,l2l:-40}, // page ajabD
  kuAkC: {t:-15,a1u:60,a1l:150,a2u:30,a2l:160,l1u:120,l1l:-10,l2u:50,l2l:-60}, // page akickC
  kuAk: {t:-25,a1u:60,a1l:150,a2u:30,a2l:160,l1u:100,l1l:98,l2u:50,l2l:-60}, // page akick
  kuAkD: {t:-12,a1u:60,a1l:150,a2u:30,a2l:160,l1u:48,l1l:34,l2u:50,l2l:-60}, // page akickD
  kuAhW: {t:-6,a1u:-30,a1l:40,a2u:30,a2l:160,l1u:105,l1l:15,l2u:55,l2l:-35}, // page ahslashW
  kuAh: {t:10,a1u:92,a1l:95,a2u:30,a2l:160,l1u:105,l1l:15,l2u:55,l2l:-35}, // page ahslash
  kuAhD: {t:24,a1u:50,a1l:42,a2u:30,a2l:160,l1u:105,l1l:15,l2u:55,l2l:-35}, // page ahslashD
  kuAeW: {t:-15,a1u:60,a1l:150,a2u:30,a2l:160,l1u:165,l1l:175,l2u:50,l2l:-50}, // page aheelW
  kuAe: {t:-12,a1u:60,a1l:150,a2u:30,a2l:160,l1u:104,l1l:98,l2u:50,l2l:-50}, // page aheel
  kuAeD: {t:-4,a1u:60,a1l:150,a2u:30,a2l:160,l1u:32,l1l:12,l2u:50,l2l:-50}, // page aheelD
  kuAkunW: {t:15,a1u:165,a1l:215,a2u:30,a2l:160,l1u:105,l1l:15,l2u:55,l2l:-35}, // page akunW
  kuAkun: {t:35,a1u:65,a1l:57,a2u:30,a2l:160,l1u:105,l1l:15,l2u:55,l2l:-35}, // page akun
  kuCslash: {t:55,a1u:95,a1l:92,a2u:30,a2l:160,l1u:80,l1l:0,l2u:60,l2l:-30}, // page cslash
  kuWheel: {t:10,a1u:40,a1l:150,a2u:30,a2l:160,l1u:95,l1l:95,l2u:30,l2l:-50}, // page wheel
  kuAround: {t:-22,a1u:60,a1l:150,a2u:30,a2l:160,l1u:95,l1l:95,l2u:50,l2l:-50}, // page around
  kuMeteorC: {t:-5,a1u:60,a1l:150,a2u:30,a2l:160,l1u:110,l1l:10,l2u:60,l2l:-35}, // page meteorC
  kuMeteor: {t:-20,a1u:60,a1l:150,a2u:30,a2l:160,l1u:40,l1l:40,l2u:100,l2l:0}, // page meteor
});
// jump attacks: the page's air poses, the striking limb fitted into the page's box (A: on an airborne opponent, G: down at a grounded one)
Object.assign(POSES, {
  kap0A: {t:54,a1u:3.6,a1l:69.9,a2u:30,a2l:160,l1u:110,l1l:20,l2u:40,l2l:-40}, // kuAj: limb at 63,50
  kap0G: {t:60.8,a1u:24.1,a1l:24,a2u:30,a2l:160,l1u:110,l1l:20,l2u:40,l2l:-40}, // kuAjD: limb at 63,31
  kak0A: {t:-25,a1u:60,a1l:150,a2u:30,a2l:160,l1u:44.1,l1l:122.4,l2u:50,l2l:-60}, // kuAk: limb at 47,50
  kak0G: {t:-12,a1u:60,a1l:150,a2u:30,a2l:160,l1u:48.8,l1l:49,l2u:50,l2l:-60}, // kuAkD: limb at 47,14
  kap1A: {t:34.8,a1u:33.9,a1l:35,a2u:30,a2l:160,l1u:105,l1l:15,l2u:55,l2l:-35}, // kuAh: limb at 58,50
  kap1G: {t:48.8,a1u:20.4,a1l:20.3,a2u:30,a2l:160,l1u:105,l1l:15,l2u:55,l2l:-35}, // kuAhD: limb at 58,27
  kak1A: {t:-12,a1u:60,a1l:150,a2u:30,a2l:160,l1u:41.4,l1l:124.3,l2u:50,l2l:-50}, // kuAe: limb at 46,50
  kak1G: {t:-4,a1u:60,a1l:150,a2u:30,a2l:160,l1u:96.9,l1l:30.8,l2u:50,l2l:-50}, // kuAeD: limb at 46,32
  teap0A: {t:52,a1u:1,a1l:56.5,a2u:150,a2l:170,l1u:100,l1l:15,l2u:30,l2l:-45}, // teAj: limb at 58,46
  teap0G: {t:58.8,a1u:19,a1l:18.8,a2u:150,a2l:170,l1u:100,l1l:15,l2u:30,l2l:-45}, // teAjD: limb at 58,29
  teak0A: {t:-22,a1u:80,a1l:110,a2u:130,a2l:160,l1u:34.4,l1l:121.1,l2u:50,l2l:-60}, // teAk: limb at 44,46
  teak0G: {t:-10,a1u:80,a1l:110,a2u:130,a2l:160,l1u:54.3,l1l:38,l2u:50,l2l:-60}, // teAkD: limb at 44,13
  teap1A: {t:38.8,a1u:26.1,a1l:27.5,a2u:60,a2l:110,l1u:105,l1l:15,l2u:55,l2l:-35}, // teAh: limb at 53,46
  teap1G: {t:50.8,a1u:15.5,a1l:15.6,a2u:60,a2l:110,l1u:105,l1l:15,l2u:55,l2l:-35}, // teAhD: limb at 53,25
  teak1A: {t:-12,a1u:60,a1l:150,a2u:30,a2l:160,l1u:124.3,l1l:34.3,l2u:50,l2l:-50}, // kuAe: limb at 42,46
  teak1G: {t:-4,a1u:60,a1l:150,a2u:30,a2l:160,l1u:95.8,l1l:23.3,l2u:50,l2l:-50}, // kuAeD: limb at 42,30
});
