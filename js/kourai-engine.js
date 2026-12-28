'use strict';
/* Kourai's own rows in tables that exist only after spec-engine.js: the power-up, the throw, how he wins and enters (1.8.6). */
SPEC_POWER.kourai = { t: 600 }; SPEC_POWER_POSE.kourai = 'kopwS';
specGrabAdd('kourai', { reach: 'kothW', throw: 'kothS' }); SPEC.kourai.HT.Grab = 'high';
WIN.kourai = {
  a: { seq: [['kocK', 26], ['kowin', 999]], line: ['Kneel. The storm is over.', 'ひざまずけ。嵐は去った。'] },
  b: { seq: [['kouW', 20], ['kouS', 60], ['kowin', 999]], line: ['My own two fists were enough.', '俺の拳だけで足りたな。'] },
  c: { seq: [['vSlump', 60], ['kolook', 999]], line: ['You made the dragon bleed. Remember that.', '竜に血を流させたか。誇っていい。'] },
  final: { seq: [['kocK', 40], ['kocU', 110], ['kobow', 160], ['kowin', 999]], line: ['The sky has one emperor.', '天に竜皇は、ただひとり。'] },
};
SHOW.kourai = { intro: [['kolook', 60], ['kocK', 90], ['kocU', 140]], introLine: ['Look up. That is my dragon.', '見上げろ。あれが俺の竜だ。'], win: [['kocU', 45], ['kowin', 999]], winLine: ['The sky has one emperor.', '天に竜皇は、ただひとり。'] };
