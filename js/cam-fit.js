'use strict';
/* The battle camera backs off as far as the move is big (1.8.6, owner: 'fix it according to the animation, zoom out maybe').
   CAM_FIT = how far a move's drawing reaches from the fighter's feet, measured on the finished picture: [behind him, in front, up from the floor]. A move without a row is filmed as before.
   Used by battleCam (js/opening.js). Picture only: no game number reads the camera. */
const CAM_FIT_ON = true, CAM_ZMIN = 0.88; // (below 1 the backdrop is drawn larger, so it still fills the screen)
const CAM_FIT = {
  kodI: [0, 215, 345], koCannon: [0, 450, 205], koTail: [0, 340, 430], koFar: [0, 435, 355], koLeap: [165, 250, 330], koRoar: [135, 205, 325],
  koaI: [115, 255, 325], koaK: [115, 155, 390], koBolt: [100, 245, 350], koTwin: [80, 170, 325], koDive: [165, 250, 400],
  koLv2: [0, 390, 405], koLv3: [250, 560, 480], koLv2Air: [90, 360, 380], koLv3Air: [250, 540, 480], kouraiO: [300, 150, 345],
  knDrop: [65, 345, 380], knRain: [60, 160, 305], knLv2: [0, 360, 160], knLv3: [215, 250, 365], knLv3Air: [140, 235, 290], kanadeO: [260, 260, 140],
};
function camFit(f) { const m = CAM_FIT_ON && f.state === 'attack' && f.move; if (!m) return null; return CAM_FIT[m.koId || m.knId || m.id] || (m.kPower && CAM_FIT[f.key + 'O']) || null; }
