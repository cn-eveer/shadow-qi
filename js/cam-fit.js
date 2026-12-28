'use strict';
/* The battle camera makes room for a big move (1.8.6, owner: 'zoom out maybe', then: 'do not show the entire stage, smoother, only the characters, just more height').
   CAM_FIT = how far a move's drawing reaches from the fighter's feet, measured on the finished picture: [behind him, in front, up from the floor]. A move without a row is filmed as before.
   The camera stays on the two fighters, backs off to CAM_ZFIT at most and shows less floor, so the room it gains is height. Used by battleCam (js/opening.js). Picture only. */
const CAM_FIT_ON = true, CAM_ZFIT = 1.2, CAM_FLOOR = 24;
const CAM_FIT = {
  kodI: [0, 215, 345], koCannon: [0, 450, 205], koTail: [0, 340, 430], koFar: [0, 435, 355], koLeap: [165, 250, 330], koRoar: [135, 205, 325],
  koaI: [115, 255, 325], koaK: [115, 155, 390], koBolt: [100, 245, 350], koTwin: [80, 170, 325], koDive: [165, 250, 400],
  koLv2: [0, 390, 405], koLv3: [160, 450, 410], koLv2Air: [90, 360, 380], koLv3Air: [160, 440, 410], kouraiO: [300, 150, 345],
  knDrop: [65, 345, 380], knRain: [60, 160, 305], knLv2: [0, 360, 160], knLv3: [215, 250, 365], knLv3Air: [140, 235, 290], kanadeO: [260, 260, 140],
};
function camFit(f) { const m = CAM_FIT_ON && f.state === 'attack' && f.move; if (!m) return null; return CAM_FIT[m.koId || m.knId || m.id] || (m.kPower && CAM_FIT[f.key + 'O']) || null; }
