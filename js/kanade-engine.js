'use strict';
/* Kanade's own rows in tables that exist only after spec-engine.js: the power-up, the throw, how he wins and enters (1.8.6). */
SPEC_POWER.kanade = { t: 600 }; SPEC_POWER_POSE.kanade = 'knpwS';
specGrabAdd('kanade', { reach: 'knthW', throw: 'knthS' }); SPEC.kanade.HT.Grab = 'high';
WIN.kanade = {
  a: { seq: [['knpwW', 24], ['knWin', 999]], line: ['One take. That was the one.', '一発録り。今のが最高だったね。'] },
  b: { seq: [['kniW', 26], ['kniS', 60], ['knIdle', 999]], line: ['Thanks for listening.', '聴いてくれて、ありがとう。'] },
  c: { seq: [['vSlump', 60], ['knTune', 999]], line: ['A string broke... but not me.', '弦は切れた…でも、俺は切れてない。'] },
  final: { seq: [['kniW', 40], ['knWin', 95], ['knBow', 150], ['knWin', 999]], line: ['Encore? Always!', 'アンコール？もちろん！'] },
};
SHOW.kanade = { intro: [['knTune', 60], ['kniW', 88], ['kniS', 140]], introLine: ['One man, one band. Ready?', 'ひとりだけど、バンドだ。準備はいい？'], win: [['kniW', 45], ['knWin', 999]], winLine: ['Encore? Always!', 'アンコール？もちろん！'] };
