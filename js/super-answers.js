'use strict';
/* How each super is avoided (js/super-rules.js): jump over the user | duck | step off the mark. Its own small file because the move list (js/super-list.js) is built before the game code. */
const SR_LIST = {
  kLv2: 'jump', kLv3: 'duck', kLv2Air: 'step', kLv3Air: 'jump', tLv2: 'jump', tLv3: 'duck', tLv2Air: 'step', tLv3Air: 'jump', mLv2: 'duck', mLv3: 'jump', mLv2Air: 'step', mLv3Air: 'jump',
  lyraPrism: 'duck', thousandFists: 'jump', lyLv2Air: 'duck', lyLv3Air: 'step', jeBarrage: 'duck', jeNoon: 'jump', jeLv2Air: 'step', jeLv3Air: 'duck', kpRapids: 'jump', kpGreatFlood: 'jump', kpLv2Air: 'duck', kpLv3Air: 'step',
  alOath: 'step', alSanctuary: 'jump', alLv2Air: 'duck', alLv3Air: 'step', taPaper: 'duck', taExpress: 'jump', taLv2Air: 'step', taLv3Air: 'duck', alcLv2Air: 'step', alcLv3Air: 'jump',
  kgLv2: 'duck', kgLv3: 'jump', kgLv2Air: 'step', kgLv3Air: 'duck', mrLv2: 'duck', mrLv3: 'jump', mrLv2Air: 'step', mrLv3Air: 'duck', urLv2: 'jump', urLv3: 'jump', urLv2Air: 'duck', urLv3Air: 'step',
  mlLv2: 'duck', mlLv3: 'jump', mlLv2Air: 'jump', mlLv3Air: 'duck', knLv2: 'duck', knLv3: 'jump', knLv2Air: 'step', knLv3Air: 'jump', koLv2: 'step', koLv3: 'jump', koLv2Air: 'duck', koLv3Air: 'step', alOpus: 'jump', afCannon2: 'duck', afCannon: 'duck' }; // (afCannon2 / afCannon: Hohen's two cannons in the golem armour)
