'use strict';
/* ================= the new menus (1.7.9): a centred main menu, and one character-select screen shared by VS CPU, Training, CPU vs CPU, Combo samples and Online =================
   Back sits top left, the grid of fighters in the middle, the chosen fighters zoomed in on the left and right of the stage, and a short note on each (style + power-up) bottom left / right.
   Pick a fighter, press OK; for the modes with an opponent the second pick follows. Quitting a match from the pause menu comes back here, not to the title. */
const SEL_INFO = { // style: two short sentences · power: one
  ninja: { style: ['A swift ninja with a sword, clones, fire and lightning. He is best at fast pressure and tricky mix-ups.', '刀・分身・炎と雷を使う素早い忍者。速い攻めと揺さぶりが得意です。'], power: ['Black Horse Gate (1 bar): a horse of ink charges and kicks them up.', '墨馬の門（1ゲージ）：墨の黒馬が突進し、相手を空へ蹴り上げます。'] },
  brawler: { style: ['A heavy-fisted brawler who fights with qi. Strong punches and qi blasts reward getting close.', '気を操る重い拳の格闘家。強いパンチと気功弾で、近づくほど有利です。'], power: ['Qi Awakening: for 10 seconds his qi flares and his attacks hit harder.', '気の覚醒：10秒間、気が燃え上がり攻撃が強くなります。'] },
  staff: { style: ['A staff prodigy with long reach and high jumps. She fights best from above, with air attacks.', '長い棍と高いジャンプの天才。空中からの攻撃が得意です。'], power: ['Awakening: for 10 seconds her staff reaches even farther.', '覚醒：10秒間、棍のリーチがさらに伸びます。'] },
  psychic: { style: ['A sage with rune circles and crystals of light. Orbs fight beside her from a distance.', '魔法陣と光の水晶を操る賢者。オーブがともに戦い、離れた間合いが得意です。'], power: ['Gravity Field: three orbs circle her for 10 seconds and fire rays.', '重力領域：10秒間、3つのオーブが周りを回り光線を放ちます。'] },
  paladin: { style: ['A slow, sturdy holy knight. He parries, holds techniques and can shelter behind the Aegis.', '遅いが頑丈な聖騎士。受け流しと長押し技、イージスで耐え抜きます。'], power: ['Oath of Light: a halo wards him for 10 seconds.', '光の誓い：10秒間、光の輪が身を守ります。'] },
  kappa: { style: ['A cute kappa with claws, a shell and a dish on his head. His water can flood the whole stage.', '頭に皿のある可愛いカッパ。爪と甲羅、ステージ全体を水没させる水が武器です。'], power: ['High Tide: the stage floods for 10 seconds.', '満ち潮：10秒間、ステージが水に沈みます。'] },
  gunman: { style: ['A gunslinger with two revolvers and a long coat. She shoots at mid-range and from the air, and never kicks.', '二丁拳銃とロングコートのガンマン。中距離とジャンプからの射撃が得意で、足技はありません。'], power: ['Lasso Reel (1 bar): she ropes them in and shoots them into the air.', '投げ縄さばき（1ゲージ）：縄でたぐり寄せ、撃って打ち上げます。'] },
  salary: { style: ['A salaryman with a briefcase and necktie. An angel and a devil on his shoulders answer his calls.', 'カバンとネクタイのサラリーマン。両肩の天使と悪魔が呼びかけに応えます。'], power: ['Approval Stamp (1 bar): a giant stamp, three times, then up they go.', '決裁印（1ゲージ）：巨大なハンコで三度押し、打ち上げます。'] },
  alchemist: { style: ['A doctor in stone armour. He calls a golem to walk, charge, guard and counter for him, and commands its follow-ups.', '石の鎧をまとう博士。ゴーレムを呼んで歩かせ、突進・防御・反撃をさせ、追撃も指示します。'], power: ['Golem Armour: he wears the golem like armour for 10 seconds.', 'ゴーレムアーマー：10秒間、ゴーレムを鎧としてまといます。'] },
  kagu: { style: ['A plain, formal wandering samurai of the Hitō style. Eleven forms of katana and fire.', '質素で礼儀正しい流浪の侍。刀と炎の十一の型で戦います。'], power: ['Flame Mantle: his blade burns for 10 seconds.', '炎の外套：10秒間、刃が燃え上がります。'] },
  mirai: { style: ['A gadget girl who steers in the air with jet boots. She fights with wind and shots from her arm gadgets.', 'ジェットブーツで空中を自在に動くガジェット少女。風と腕のガジェットの弾で戦います。'], power: ['Rocket Mallet (1 bar): a jet hammer that swings her round and hits upward.', '噴射ハンマー（1ゲージ）：ジェットのハンマーを振り回し、打ち上げます。'] },
  miles: { style: ['A runner who dashes in straight lines straight through you and kicks off the wall to come back. Quick to start, slow to recover.', '直線で相手をすり抜け、壁を蹴って戻ってくる疾走者。出は速いが、硬直は長めです。'], power: ['Top Pace: for 10 seconds his runs are quicker and he deals 10% more damage.', 'トップペース：10秒間、走りが速くなり、ダメージが10%増えます。'] },
  kanade: { style: ['A guitarist who is his whole band. Drums hit the head, guitar the body, bass the feet, the piano falls from above, and his singer puts you to sleep.', 'ひとりで全パートを鳴らすギタリスト。ドラムは頭、ギターは胴、ベースは足もと、ピアノは頭上から。歌声は相手を眠らせます。'], power: ['LIVE Concert: for 10 seconds every beat wears down an opponent close by, and three of his sounds carry further.', 'ライブコンサート：10秒間、近くの相手をビートが削り、3つの技が遠くまで届きます。'] },
  kourai: { style: ['The Dragon Emperor. His own fists and boots are quick and short; for I, K and most techniques a golden thunder dragon comes out of a magic circle and strikes for him.', '竜皇。拳と蹴りは短くて速い。IとK、そして多くの必殺技では、魔法陣から黄金の雷竜が現れて攻撃します。'], power: ['Dragon Emperor: for 10 seconds he has dragon claws, a tail and horns, and I and K are his own blows.', '竜皇化：10秒間、竜の手・尾・角が生え、IとKが自分の爪と尾の攻撃に変わります。'] },
  tamer: { style: ['An Ice Age boy with a spear. A mammoth, a sabre-toothed cat and an eagle rush in when he calls.', '槍で戦う氷河期の少年。呼びかけるとマンモス・剣歯虎・大鷲が駆けつけます。'], power: ['Bent Spear Vault (1 bar): he vaults on his spear and tusks burst from the ground.', '棒高跳び（1ゲージ）：槍で跳び、地面の牙で打ち上げます。'] },
};
const MENU_MODE = () => game.mode === 'menu' || game.mode === 'select' || game.mode === 'online';
const SEL_TWO = { cpu: true, training: true, watch: true, demo: false };
function selEnter() { // (the same things the title screen did when it opened)
  game.paused = false; game.netMenu = false; tbar.hidden = true; dbar.hidden = true; syncBar();
  if (IS_MOBILE && lastMenuView !== true) { lastMenuView = true; layoutTouch(); }
  ov.hidden = false;
}
function selGridHTML(cur, locked) {
  return CHAR_ORDER.filter(k => !HIDDEN_CHARS.has(k)).map(k => `<button class="pick ${k} ${cur === k ? 'on' : ''}" data-selc="${k}" aria-pressed="${cur === k}" ${locked ? 'disabled' : ''}><b>${nm(CHARS[k])}</b><small>${L(CHARS[k].title, CHARS[k].titleJa)}</small></button>`).join('');
}
function selInfoHTML(key, side, act) {
  const I = SEL_INFO[key]; if (!I) return '';
  return `<div class="selinfo ${side} ${act ? 'act' : ''}"><div class="sih"><b>${nm(CHARS[key])}</b><small>${L(CHARS[key].title, CHARS[key].titleJa)}</small></div><p>${L(I.style[0], I.style[1])}</p><p class="spw"><span>${/1 bar\)/.test(I.power[0]) ? L('Lv1 attack', 'Lv1の技') : L('Power-up', 'パワーアップ')}</span> ${L(I.power[0], I.power[1])}</p></div>`;
}
const SEL_TITLE = { cpu: ['VS CPU', 'CPU対戦'], training: ['TRAINING', 'トレーニング'], watch: ['CPU VS CPU', 'CPU対CPU'], demo: ['COMBO SAMPLES', 'コンボ見本'], online: ['ONLINE BATTLE', 'オンライン対戦'] };
function showSelect(kind, step) {
  if (!game.varInit) { game.varInit = 1; game.p1Var = varOf(game.p1Char); game.p2Var = varOf(game.p2Char); }
  game.mode = 'select'; game.selKind = kind; const two = SEL_TWO[kind]; game.selStep = two && step === 'p2' ? 'p2' : 'p1'; selEnter();
  const st = game.selStep, cur = st === 'p1' ? game.p1Char : game.p2Char;
  const ask = st === 'p1' ? L('Choose your fighter', 'あなたのキャラクターを選んでください') : kind === 'training' ? L('Choose the training dummy', 'トレーニング相手を選んでください') : kind === 'watch' ? L('Choose the second CPU', '2人目のCPUを選んでください') : L('Choose your opponent', '対戦相手を選んでください');
  const chip = (n, txt, on, done) => `<span class="chip ${on ? 'on' : ''} ${done ? 'done' : ''}">${done ? '✓ ' : ''}${txt}</span>`;
  const steps = two ? `<div class="selsteps">${chip(1, kind === 'watch' ? 'CPU 1' : L('You', 'あなた'), st === 'p1', st === 'p2')}${chip(2, kind === 'watch' ? 'CPU 2' : kind === 'training' ? L('Dummy', 'ダミー') : L('Opponent', '相手'), st === 'p2', false)}</div>` : '';
  const diff = st === 'p2' && kind === 'cpu' /* (CPU vs CPU always plays at 地獄: nothing to choose) */ ? `<div class="seldiff"><span>${L('Difficulty', '難易度')}</span>${DIFF_ORDER.map(k => `<button class="${game.diff === k ? 'on' : ''}" data-seldiff="${k}" aria-pressed="${game.diff === k}">${L(...DIFF_NAMES[k])}</button>`).join('')}</div>` : '';
  const okTxt = two && st === 'p1' ? L('OK', 'OK') : kind === 'demo' ? L('OK — watch', 'OK ・見る') : L('OK — fight!', 'OK ・対戦！');
  ov.innerHTML = `<div class="selscr ${kind}">
    <button class="ghost sm sback" data-sel="back">${L('‹ Back', '‹ 戻る')}</button>
    <div class="seltop"><div class="logo sm">${L(...SEL_TITLE[kind])}</div><div class="selask">${ask}</div>${steps}</div>
    <div class="selmid"><div class="selgrid">${selGridHTML(cur, false)}</div>${diff}${colorRowHTML(cur, st === 'p2' ? game.p2Var : game.p1Var)}<button class="go selok" data-sel="ok">${okTxt}</button></div>
    ${selInfoHTML(game.p1Char, 'L', st === 'p1')}${two ? selInfoHTML(game.p2Char, 'R', st === 'p2') : ''}
  </div>`;
  selBind(kind);
}
function selBind(kind) {
  ov.querySelectorAll('[data-selc]').forEach(b => b.addEventListener('click', () => { initAudio(); selPick(b.dataset.selc); }));
  ov.querySelectorAll('[data-seldiff]').forEach(b => b.addEventListener('click', () => { initAudio(); game.diff = b.dataset.seldiff; try { localStorage.setItem('sq-diff', game.diff); } catch (e) {} applyLang(); sfx('select'); showSelect(kind, game.selStep); }));
  ov.querySelectorAll('[data-selcol]').forEach(b => b.addEventListener('click', () => { initAudio(); selColor(+b.dataset.selcol); }));
  ov.querySelectorAll('[data-sel]').forEach(b => b.addEventListener('click', () => { initAudio(); if (b.dataset.sel === 'ok') selOK(); else selBack(); }));
  const ok = ov.querySelector('.selok'); if (ok) ok.focus({ preventScroll: true });
}
function selPick(k) { if (game.selStep === 'p2') { game.p2Char = k; game.p2Var = varOf(k); } else { game.p1Char = k; game.p1Var = varOf(k); } sfx('select'); showSelect(game.selKind, game.selStep); }
function selColor(i) { const p2 = game.selStep === 'p2', k = p2 ? game.p2Char : game.p1Char; if (p2) game.p2Var = i; else game.p1Var = i; varSet(k, i); sfx('select'); showSelect(game.selKind, game.selStep); }
function selCelebrate(side) { const P = SELPV[side]; if (P) { P.force = 2; P.flash = 36; P.wait = 0; } } // OK: the fighter answers with two real attacks and a flash
function selOK() {
  const kind = game.selKind; sfx('select'); selCelebrate(game.selStep === 'p2' ? 1 : 0);
  if (SEL_TWO[kind] && game.selStep === 'p1') { showSelect(kind, 'p2'); return; }
  if (game.selLock) return; game.selLock = true; // (a short beat: the fighter answers the OK before the match starts)
  setTimeout(() => { game.selLock = false; if (game.mode !== 'select') return;
    if (kind === 'cpu') startMatch(false, false);
    else if (kind === 'training') startMatch(true);
    else if (kind === 'watch') startMatch(false, true);
    else if (kind === 'demo') { game.demoSet = 'combos'; startMatch(true, false, true); } }, 520);
}
function selBack() { sfx('select'); if (SEL_TWO[game.selKind] && game.selStep === 'p2') showSelect(game.selKind, 'p1'); else showMenu(); }
function selStepChar(d) { // the arrow keys: left / right one fighter, up / down one row of the four-wide grid
  const L2 = CHAR_ORDER.filter(k => !HIDDEN_CHARS.has(k)), cur = game.selStep === 'p2' ? game.p2Char : game.p1Char, i = L2.indexOf(cur);
  selPick(L2[(i + d + L2.length) % L2.length]);
}
// where a quit-to-menu goes: back to the fighter pick of the mode you were in
function backToSelect() { const k = game.demo ? 'demo' : game.training ? 'training' : game.watch ? 'watch' : 'cpu'; showSelect(k, 'p1'); }
// the zoomed fighters on both sides of the stage. Each is fitted into its own side column (never over the buttons in the middle): the zoom comes from his drawn width and height
const SEL_EXT = { ninja: [43, 61, 128], brawler: [43, 69, 149], staff: [34, 166, 165], psychic: [37, 46, 242], paladin: [54, 117, 211], kappa: [32, 73, 99], gunman: [35, 34, 163], salary: [36, 42, 144], alchemist: [60, 60, 146], kagu: [45, 38, 144], mirai: [32, 43, 134], tamer: [85, 114, 199], miles: [40, 50, 140], kanade: [46, 78, 160], kourai: [62, 84, 188] }; // [left, right, height] at 1× facing right (measured)
// the fighters on the select screen throw real attacks at random (the game's own moves and animation, not a loop of poses)
const SELPV = {};
const SELPV_INP = [{ btn: 'lp' }, { btn: 'hp' }, { btn: 'lk' }, { btn: 'hk' }, { btn: 'lp', down: true }, { btn: 'hp', down: true }, { btn: 'lk', down: true }, { btn: 'hk', down: true },
  ...['lp', 'hp', 'lk', 'hk'].flatMap(b => [{ btn: b, ff: true }, { btn: b, bb: true }, { btn: b, bf: true }])];
function selpvPick(P) { // a random normal or technique of this fighter, as the game would start it
  const f = P.f, o = P.o, nine = SELPV_INP.slice();
  for (let n = 0; n < 12; n++) {
    const inp = nine[Math.floor(Math.random() * nine.length)];
    try {
      let mv = null;
      if (inp.ff || inp.bb || inp.bf) { const sid = resolveSpecial(f, o, { ...EMPTY, ...inp, tap: 0 }); mv = sid && specialMove(sid); }
      else mv = normalMove(f.ch, inp.btn[1] === 'p' ? 'p' : 'k', STR[inp.btn[0]], inp.down ? 'c' : 's');
      if (mv && !mv.super && mv.startup < 90 && !mv.air && !mv.grab && (mv.startup + (mv.active || 0) + (mv.recovery || 0)) < 150) return mv;
    } catch (e) {}
  }
  return null;
}
function selpvPose(key, side, fc, now) {
  let P = SELPV[side];
  if (!P || P.key !== key) {
    const f = makeFighter(key, 0, { read: () => EMPTY, consume() {} }), o = makeFighter(key === 'brawler' ? 'ninja' : 'brawler', 1, { read: () => EMPTY, consume() {} });
    try { resetFighter(f); resetFighter(o); f.x = 300; o.x = 450; f.facing = 1; o.facing = -1; } catch (e) {}
    P = SELPV[side] = { key, f, o, mv: null, wait: 50 + Math.random() * 40, last: now, acc: 0, blend: 0, from: null };
  }
  const f = P.f; f.facing = 1; P.acc += Math.min(80, now - P.last); P.last = now;
  while (P.acc >= 1000 / 60) { P.acc -= 1000 / 60;
    if (P.flash > 0) P.flash--;
    if (!P.mv) { if (--P.wait <= 0) { const mv = selpvPick(P); if (mv) { if (P.force > 0) P.force--; P.mv = mv; f.move = mv; f.mf = 0; f.pre = 0; f.state = 'attack'; f.prevPose = { ...(f.pose || POSES.idle) }; f.hitConnected = false; } else P.wait = 40; } }
    else { f.mf++; const mv = P.mv; if (f.mf > (mv.startup || 0) + (mv.active || 0) + Math.min(30, mv.recovery || 0)) { P.from = { ...f.pose }; P.blend = 10; P.mv = null; f.move = null; f.state = 'stand'; f.animDX = 0; P.wait = P.force > 0 ? 6 : 55 + Math.random() * 70; } }
    if (P.mv) { try { updatePose(f); } catch (e) { P.mv = null; f.move = null; f.state = 'stand'; P.wait = 60; } } else if (P.blend > 0) P.blend--;
  }
  if (P.mv && f.pose) return { pose: f.pose, dx: (f.animDX || 0) * fc };
  const idle = idlePose(globalT * 0.04 + (fc < 0 ? 1.7 : 0), key);
  return { pose: P.blend > 0 && P.from ? lerpPose(idle, P.from, P.blend / 10) : idle, dx: 0 };
}
function drawSelectPreview() {
  const online = game.mode === 'online', two = !online && SEL_TWO[game.selKind], p1 = game.p1Char, p2 = game.p2Char, mirror = two && p2 === p1, GY = 352;
  const one = (key, x0, x1, fc, on, alt, vr) => {
    const E = SEL_EXT[key] || [50, 60, 170], sl = fc > 0 ? E[0] : E[1], sr = fc > 0 ? E[1] : E[0] , Z = Math.min(1.62, 318 / E[2], (x1 - x0) / (sl + sr + 16)), x = x0 + ((x1 - x0) - (sl + sr) * Z) / 2 + sl * Z;
    ctx.save(); ctx.beginPath(); ctx.rect(x0 - 4, 0, x1 - x0 + 8, H); ctx.clip(); // (nothing, not even a long weapon, crosses into the middle)
    ctx.translate(x, GY); ctx.scale(Z, Z); ctx.translate(-x, -GROUND);
    const g = ctx.createRadialGradient(x, GROUND, 4, x, GROUND, 120); g.addColorStop(0, `rgba(${CHARS[key].auraCol},${on ? 0.55 : 0.25})`); g.addColorStop(1, `rgba(${CHARS[key].auraCol},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, GROUND, 120, 28, 0, 0, Math.PI * 2); ctx.fill();
    const pv = selpvPose(key, fc > 0 ? 0 : 1, fc, performance.now()); drawShadow(x, 0, CHARS[key].scale);
    opPose(key, pv.pose, x + pv.dx, GROUND, fc, { aura: on, alpha: on ? 1 : 0.55, alt: alt || vr === 1, hue: vr >= 2 ? vr : 0 });
    const Pf = SELPV[fc > 0 ? 0 : 1]; if (Pf && Pf.flash > 0) { const k = Pf.flash / 36, g2 = ctx.createRadialGradient(x, GROUND - 90, 6, x, GROUND - 90, 40 + (1 - k) * 150); g2.addColorStop(0, `rgba(255,255,255,${0.55 * k})`); g2.addColorStop(1, 'rgba(255,255,255,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(x, GROUND - 90, 40 + (1 - k) * 150, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    ctx.restore();
  };
  const st = online ? 'p1' : game.selStep;
  const v1 = online ? game.p1Var : game.p1Var, v2 = game.p2Var;
  one(p1, 6, 264, 1, st === 'p1', false, v1);
  if (two) one(p2, W - 264, W - 6, -1, st === 'p2', mirror && v1 === v2 ? true : false, v2);
}
