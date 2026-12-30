'use strict';
/* ================= Tutorial (1.7.9) =================
   A list of numbered courses on the left; the right side of the screen is the live stage. Preview plays the course by itself (a scripted fighter, looping),
   Try gives you the controls on the same stage, with the goals of the course ticking off as you do them. Nothing changes page: pick another course any time. */
const TUT_KEYS = { A: 'KeyA', D: 'KeyD', W: 'KeyW', S: 'KeyS', U: 'KeyU', I: 'KeyI', J: 'KeyJ', K: 'KeyK', O: 'KeyO', L: 'KeyL' };
const tcomboSteps = (key, pick) => { const L2 = (typeof DEMOS !== 'undefined' && DEMOS[key]) || []; const d = pick(L2) || L2[0]; return d ? { steps: d.steps, ax: d.ax, bx: d.bx, meter: d.aMeter } : null; };
const tutDemo = n => l => l.find(d => ccBareName(d.name) === n); const ccBareName = n => String(n).replace(/^\d+\.\s*/, ''); // (the sample is found by its name: the list's order changes)
const TUT_COURSES = [
  { t: ['Move and jump', '移動とジャンプ'], steps: [['A D', 'Walk left and right.', '左右に歩く。'], ['W', 'Jump. Hold A or D with it to jump sideways.', 'ジャンプ。A・Dと同時に押すと横へ跳ぶ。']], script: [[10, 50, { h: 1 }], [70, 50, { h: -1 }], [140, 1, { up: true }], [215, 1, { up: true, h: 1 }]], len: 290, gap: 300,
    goals: [['walk', ['Walk about 100 px', '歩いて移動する'], (f, o, T) => Math.abs(f.x - T.x0) > 100], ['jump', ['Jump', 'ジャンプする'], (f) => f.y > 30]] },
  { t: ['Dash and back-step', 'ダッシュとバックステップ'], steps: [['D D', 'Tap forward twice: a quick dash toward them.', '前を2回素早く押す：相手へのダッシュ。'], ['A A', 'Tap back twice: a back-step away from them.', '後ろを2回素早く押す：後ろへ下がる。']], script: [[10, 1, { dashTap: 1 }], [70, 1, { dashTap: -1 }], [130, 1, { dashTap: 1 }], [190, 1, { dashTap: -1 }]], len: 260, gap: 220,
    goals: [['dash', ['Dash forward', 'ダッシュする'], (f) => f.state === 'dash'], ['bdash', ['Back-step', 'バックステップする'], (f) => f.state === 'bdash']] },
  { t: ['Guarding', 'ガード'], steps: [['A', 'Hold back (away from them) to guard a standing attack.', '相手と反対（後ろ）を押し続けると、立ち攻撃をガード。'], ['S + A', 'Hold down and back to guard low attacks.', '下＋後ろで、下段攻撃をガード。']], script: [[30, 85, { h: -1 }], [135, 85, { h: -1, down: true }]], dsc: [[45, { btn: 'hp' }], [150, { btn: 'lk', down: true }]], dper: 280, len: 280, gap: 100,
    goals: [['guard', ['Guard an attack', '攻撃をガードする'], (f) => f.state === 'blockstun']] },
  { t: ['Standing attacks', '立ち攻撃'], steps: [['U', 'Light punch: quick and safe.', '弱パンチ：速くて安全。'], ['I', 'Heavy punch: slower, stronger, pushes them away.', '強パンチ：遅いが強く、相手を押し返す。'], ['J', 'Light kick: quick, and it starts strings.', '弱キック：素早く、連携の始動になる。'], ['K', 'Mid kick: long reach.', '中段キック：リーチが長い。']], script: [[20, 1, { btn: 'lp' }], [80, 1, { btn: 'hp' }], [150, 1, { btn: 'lk' }], [220, 1, { btn: 'hk' }]], len: 300, gap: 90,
    goals: [['U', ['Press U', 'Uを押す'], (f, o, T) => T.k.has('KeyU')], ['I', ['Press I', 'Iを押す'], (f, o, T) => T.k.has('KeyI')], ['J', ['Press J', 'Jを押す'], (f, o, T) => T.k.has('KeyJ')], ['K', ['Press K', 'Kを押す'], (f, o, T) => T.k.has('KeyK')]] },
  { t: ['Crouching attacks', 'しゃがみ攻撃'], steps: [['S + U I J K', 'Hold down and press an attack. Crouching attacks have their own moves, and ↓ + I launches them.', '下を押しながら攻撃。しゃがみ攻撃は別の技で、↓＋Iは相手を打ち上げる。']], script: [[20, 1, { btn: 'lp', down: true }], [80, 1, { btn: 'lk', down: true }], [150, 1, { btn: 'hk', down: true }], [220, 1, { btn: 'hp', down: true }]], len: 310, gap: 90,
    goals: [['dn', ['Attack while holding S', 'Sを押しながら攻撃する'], (f, o, T) => T.crouchAtk], ['launch', ['Launch them with S + I', 'S＋Iで打ち上げる'], (f, o) => o.state === 'knock']] },
  { t: ['Air attacks', '空中攻撃'], steps: [['W', 'Jump, then press an attack button in the air.', 'ジャンプして、空中で攻撃ボタン。'], ['U I J K', 'Each air attack is different: some hit down, some far in front.', '空中攻撃は技ごとに違い、下や遠くに強いものがある。']], script: [[10, 1, { up: true, h: 1 }], [26, 1, { btn: 'lp' }], [100, 1, { up: true, h: 1 }], [116, 1, { btn: 'hk' }]], len: 220, gap: 130,
    goals: [['air', ['Attack in the air', '空中で攻撃する'], (f) => f.state === 'attack' && f.y > 10]] },
  { t: ['Strings', '連続攻撃（連携）'], steps: [['J → J → K', 'Press the next button while the first move is still going: the next blow of the string comes out by itself.', '技が出ている間に次のボタンを押す：続けて次の攻撃が出る。']], steps2: () => [{ key: 'J', when: 'start', inp: { btn: 'lk' } }, { key: 'J', when: 'chain', inp: { btn: 'lk' } }, { key: 'K', when: 'chain', inp: { btn: 'hk' } }], len: 260, gap: 90,
    goals: [['chain', ['Land the second blow of a string', '連携の2発目を当てる'], (f) => f.state === 'attack' && f.move && f.move.inString && f.lastResult === 'hit' && f.hitCount > 0]] },
  { t: ['Special moves', '必殺技（コマンド技）'], steps: [['D D + U/I/J/K', 'Forward, forward + a button.', '前・前＋ボタン。'], ['A A + U/I/J/K', 'Back, back + a button.', '後ろ・後ろ＋ボタン。'], ['A D + U/I/J/K', 'Back, then forward + a button.', '後ろ→前＋ボタン。']], steps2: () => [{ key: '→→', when: 'start', inp: { btn: 'hp', ff: true } }, { key: '←←', when: 'start', inp: { btn: 'lp', bb: true } }, { key: '←→', when: 'start', inp: { btn: 'lp', bf: true } }, { key: '→→K', when: 'start', inp: { btn: 'hk', ff: true } }], len: 330, gap: 200,
    goals: [['sp', ['Do a special move', '必殺技を出す'], (f) => f.state === 'attack' && f.move && !f.move.normal]] },
  { t: ['Grab', 'つかみ'], steps: [['U + I  (or L)', 'Press both punches together up close: a grab. Guarding does not stop it.', 'パンチ2つ同時押し（またはL）：つかみ。ガードされない。']], steps2: () => [{ key: 'U+I', when: 'start', inp: { btn: 'lp', grab: true } }], len: 140, gap: 60,
    goals: [['grab', ['Try a grab (U + I or L) up close', '近づいてつかむ（U＋IかL）'], (f, o, T) => T.k.has('KeyL') || (T.k.has('KeyU') && T.k.has('KeyI'))]] },
  { t: ['Launch and juggle', '打ち上げと空中コンボ'], steps: [['S + I', 'Launch them with the crouching heavy punch.', 'しゃがみ強パンチで打ち上げる。'], ['W + attack', 'Jump and keep hitting them while they are in the air.', 'ジャンプして、空中の相手に追撃。']], combo: tutDemo('Rising Fist air chain'), len: 400,
    goals: [['j3', ['Launch them and land a 3-hit combo', '打ち上げて3ヒットのコンボを当てる'], () => game.combo && game.combo.n >= 3]] },
  { t: ['Bounce', 'バウンド'], steps: [['(air) A A + K', 'Launch them (S + I), jump, hit with U, then back + back + K: it slams them into the floor and they bounce.', 'S＋Iで打ち上げ、ジャンプしてU、続けて 後ろ・後ろ＋K：地面に叩きつけてバウンドさせる。']], combo: tutDemo('Rising Fist juggle'), len: 460,
    goals: [['j4', ['Bounce them off the floor in a combo', 'コンボで地面にバウンドさせる'], (f, o) => game.combo && game.combo.n >= 2 && o.bounces > 0]] },
  { t: ['Power-up', 'パワーアップ'], steps: [['O  (P + K)', 'Spend 1 bar of MP to power up for a while: your moves get stronger and change (what changes depends on the fighter). For Kuro, Jesse, Tanaka, Uru, Mirai, Miles and Leo it is an attack that throws them into the air.', 'MPを1本使って一定時間パワーアップ。技が強くなり、変化する。キャラごとに違う。クロ・ジェシー・田中・ウル・ミライ・マイル・レオは、相手を打ち上げる攻撃になる。']], script: [[20, 1, { btn: 'hp', sup: true }]], len: 320, gap: 200, meter: 300,
    goals: [['pw', ['Power up (O)', 'パワーアップする（O）'], (f, o, T) => T.k.has('KeyO')]] },
  { t: ['Super moves', '超必殺技'], steps: [['A A + O', 'Lv2 super: 2 bars of MP.', 'Lv2超必殺：MP2本。'], ['D D + O', 'Lv3 super: 3 bars of MP.', 'Lv3超必殺：MP3本。'], ['', 'Use them to finish a combo for big damage.', 'コンボの締めに使うと大ダメージ。'], ['', 'When the opponent does one: jump over them, crouch, or leave the mark on the floor. The move list says which. Guarding works too.', '相手の超必殺技は、跳び越す・しゃがむ・床の印から出る、のどれかでよけられる（技表のラベルを見よう）。ガードもできる。']], steps2: () => [{ key: '←←+O', when: 'start', inp: { btn: 'hp', sup: true, bb: true } }], len: 320, gap: 110, meter: 300,
    goals: [['sup', ['Do a super (A A + O or D D + O)', '超必殺技を出す（A A+O か D D+O）'], (f, o, T) => T.sup]] },
];
const TUT = { c: 0, mode: 'preview', t: 0, k: new Set(), done: {}, x0: 0, crouchAtk: false, sup: false, ok: {} };
try { TUT.done = JSON.parse(localStorage.getItem('sq-tut') || '{}') || {}; } catch (e) { TUT.done = {}; }
class TutCtrl { // the scripted fighter of the preview
  constructor() { this.st = null; }
  reset() { this.st = null; }
  read(f, frame, o) {
    const c = TUT_COURSES[TUT.c], out = { h: 0, down: false, up: false, btn: null, sup: false, ff: false, bb: false, tap: 0, charge: false };
    const st2 = c.steps2 ? c.steps2() : c.combo ? (TUT.cs || (TUT.cs = tcomboSteps(f.key, c.combo))) : null;
    if (st2) { const steps = Array.isArray(st2) ? st2 : st2.steps; this.st = this.st || { i: 0, t: 0 }; return comboStep(f, o, steps, this.st, out); }
    for (const [s, d, inp] of c.script) if (TUT.t >= s && TUT.t < s + d) { Object.assign(out, inp); if (inp.btn && TUT.t !== s) out.btn = null; if (inp.dashTap && TUT.t !== s) out.dashTap = 0; if (inp.up && TUT.t !== s) out.up = false; }
    return out;
  }
}
class TutDummy extends Dummy { // the partner: still, guarding or attacking on a loop, as the course needs
  read(f, frame, o) {
    const c = TUT_COURSES[TUT.c];
    if (c.dsc) { const t = TUT.t % (c.dper || 200); for (const [s, inp] of c.dsc) if (t === s) return { h: 0, down: false, up: false, btn: null, sup: false, ff: false, bb: false, charge: false, ...inp }; }
    return super.read(f, frame, o);
  }
}
function tutPlace() { // positions, health, MP for the start of a course (or a loop of the preview)
  const c = TUT_COURSES[TUT.c], [a, b] = fighters; resetPositions();
  let ax = 330, bx = 330 + (c.gap || 120);
  if (c.combo || c.steps2 && !c.gap) { const cs = TUT.cs || (TUT.cs = c.combo ? tcomboSteps(a.key, c.combo) : null); if (cs) { ax = cs.ax; bx = cs.bx; } }
  a.x = ax; b.x = bx; a.facing = 1; b.facing = -1; a.hp = b.hp = 1000; a.meter = c.meter || 300; b.meter = 0; a.kAwake = 0; projs.length = 0; fighters.forEach(updatePose);
  TUT.t = 0; TUT.x0 = a.x; if (a.ctrl.reset) a.ctrl.reset(); game.combo = null; game.camSnap = true;
}
function tutLoad(i, mode) { // (the page stays: the same screen, a new course or the other mode)
  initAudio(); TUT.c = i; TUT.mode = mode || TUT.mode; if (TUT.mode === 'preview' || i !== TUT.c0) TUT.open = false; TUT.c0 = i; TUT.cs = null; TUT.k = new Set(); TUT.crouchAtk = false; TUT.sup = false; TUT.ok = {};
  const p1 = 'brawler', p2 = 'ninja', c = TUT_COURSES[i]; // (the basics are the same for everyone: one practice fighter, not per character)
  game.liteM = p1 === p2; game.demo = false; game.training = true; game.watch = false; game.tutorial = true; game.demoUpto = null;
  fighters = [makeFighter(p1, 0, TUT.mode === 'preview' ? new TutCtrl() : new Human(MAPS.p1)), makeFighter(p2, 1, new TutDummy())];
  game.mode = 'fight'; game.paused = false; game.dummyMode = 'stand'; game.mpFull = true; game.showHitboxes = false;
  updateTbar(); ov.hidden = true; ov.innerHTML = '';
  startRound(1); game.phase = 'fight'; game.phaseT = 0; game.timer = 99 * 60; tutPlace(); pressed.clear(); keys.clear();
  tutRender();
}
function tutPre() { // before each game step: the preview's clock and loop, the Try goals
  const [a, b] = fighters; if (game.phase !== 'fight') { game.phase = 'fight'; } game.timer = 99 * 60; a.hp = Math.max(a.hp, 200); b.hp = Math.max(b.hp, 200);
  TUT.t++; const c = TUT_COURSES[TUT.c];
  if (TUT.mode === 'preview') {
    const steps = a.ctrl && a.ctrl.st, n = c.steps2 ? c.steps2().length : (TUT.cs ? TUT.cs.steps.length : 0);
    const settled = a.state !== 'attack' && !projs.length && ['stand', 'crouch', 'guard', 'down', 'getup', 'recover'].includes(b.state);
    if (steps) { TUT.idle = (steps.i >= n && settled) ? (TUT.idle || 0) + 1 : 0; if (TUT.idle > 50 || TUT.t > 520) { TUT.idle = 0; tutPlace(); } }
    else if (TUT.t > c.len) tutPlace();
    return;
  }
  if (!TUT.ok) TUT.ok = {};
  for (const code of pressed) TUT.k.add(code);
  if (keys.has('KeyS') && ['KeyU', 'KeyI', 'KeyJ', 'KeyK'].some(k => pressed.has(k))) TUT.crouchAtk = true;
  if (game.superFlash) TUT.sup = true;
  let changed = false;
  for (const [id, , test] of c.goals) if (!TUT.ok[id]) { let r = false; try { r = !!test(a, b, TUT); } catch (e) {} if (r) { TUT.ok[id] = true; changed = true; } }
  if (changed) { tutRefreshGoals(); if (c.goals.every(g => TUT.ok[g[0]]) && !TUT.done[TUT.c]) { TUT.done[TUT.c] = 1; try { localStorage.setItem('sq-tut', JSON.stringify(TUT.done)); } catch (e) {} sfx('select'); tutRender(); } }
  if (c.dsc && TUT.t > 4000) TUT.t = 0;
}
{ const base = tick; tick = function () { if (game.tutorial && game.mode === 'fight' && !game.paused) { if (!(game.freeze > 0) || TUT.mode === 'try') tutPre(); } return base.apply(this, arguments); }; }
{ const bs = startMatch; startMatch = function () { tutHide(); game.tutorial = false; return bs.apply(this, arguments); }; }
{ const sl = setLang; setLang = function () { const r = sl.apply(this, arguments); if (game.tutorial) tutRender(); return r; }; }
function tutHide() { const p = document.getElementById('tutPanel'); if (p) p.remove(); }
function tutStart() { game.tutorial = true; tutLoad(TUT.c || 0, 'preview'); }
function tutExit() { tutHide(); game.tutorial = false; fighters.length = 0; showMenu(); }
function tutRefreshGoals() {
  const c = TUT_COURSES[TUT.c], el = document.getElementById('tutGoals'); if (!el) return;
  el.innerHTML = c.goals.map(g => `<li class="${TUT.ok[g[0]] ? 'ok' : ''}"><span>${TUT.ok[g[0]] ? '✓' : '○'}</span>${tutTxt(L(g[1][0], g[1][1]))}</li>`).join('');
}
const TUT_ARW = { A: '←', D: '→', W: '↑', S: '↓' }; // (a phone or tablet has no A, D, W, S: the stick's arrows)
const tutTxt = s => IS_MOBILE ? s.replace(/\b([ADWS])\b/g, (m, k) => TUT_ARW[k]) : s;
const tutKbd = s => tutTxt(s).split(' ').map(x => /^[+/→←()]|^or$/.test(x) ? x : x ? `<kbd>${x}</kbd>` : '').join(' ');
function tutRender() {
  let p = document.getElementById('tutPanel');
  if (!p) { p = document.createElement('div'); p.id = 'tutPanel'; p.className = 'tutpanel'; (ov.parentNode || document.body).appendChild(p); }
  const c = TUT_COURSES[TUT.c], prev = p.querySelector('.tutlist'), sc = prev ? prev.scrollTop : 0;
  p.classList.toggle('compact', IS_MOBILE && TUT.mode === 'try' && !TUT.open); p.innerHTML = `<div class="tuthead"><button class="ghost sm" data-tut="back">${L('‹ Back', '‹ 戻る')}</button>${IS_MOBILE ? `<button class="ghost sm" data-tut="list">${L('☰ Courses', '☰ 講座')}</button>` : ''}<div class="tuttitle">${L('TUTORIAL', 'チュートリアル')}</div><div class="tutchar">${L('Basics for everyone', '全キャラ共通の基本')}</div></div>
    <div class="tutlist" role="list">${TUT_COURSES.map((x, i) => `<button class="tutitem ${i === TUT.c ? 'on' : ''} ${TUT.done[i] ? 'done' : ''}" data-tutc="${i}"><span class="tn">${i + 1}</span><b>${L(x.t[0], x.t[1])}</b><i>${TUT.done[i] ? '✓' : ''}</i></button>`).join('')}</div>
    <div class="tutdetail"><div class="tutdh"><span class="tn">${TUT.c + 1}</span><b>${L(c.t[0], c.t[1])}</b></div>
      <ul class="tutsteps">${c.steps.map(s => `<li>${s[0] ? `<span class="tk">${tutKbd(s[0])}</span>` : ''}<span>${tutTxt(L(s[1], s[2]))}</span></li>`).join('')}</ul>
      <div class="tutmode"><button class="${TUT.mode === 'preview' ? 'on' : ''}" data-tut="preview">${L('▶ Preview', '▶ お手本')}</button><button class="${TUT.mode === 'try' ? 'on' : ''}" data-tut="try">${L('✋ Try it', '✋ 試す')}</button><button data-tut="restart">${IS_MOBILE ? L('↺ Restart', '↺ やり直し') : L('↺ Restart (R)', '↺ やり直し (R)')}</button></div>
      ${TUT.mode === 'try' ? `<ul class="tutgoals" id="tutGoals"></ul>` : `<div class="tuthint">${L('Watching the demo. Press “Try it” to play it yourself on the right.', 'お手本を再生中。「試す」で右の画面で自分で操作できます。')}</div>`}
    </div>`;
  p.querySelector('.tutlist').scrollTop = sc;
  p.querySelectorAll('[data-tutc]').forEach(b => b.addEventListener('click', () => { initAudio(); sfx('select'); tutLoad(+b.dataset.tutc, TUT.mode); b.blur(); }));
  p.querySelectorAll('[data-tut]').forEach(b => b.addEventListener('click', () => { initAudio(); sfx('select'); const a = b.dataset.tut;
    if (a === 'back') tutExit(); else if (a === 'list') { TUT.open = !TUT.open; tutRender(); } else if (a === 'preview' || a === 'try') tutLoad(TUT.c, a); else if (a === 'restart') tutLoad(TUT.c, TUT.mode);
    b.blur(); }));
  if (TUT.mode === 'try') tutRefreshGoals();
  const on = p.querySelector('.tutitem.on'); if (on && !prev) on.scrollIntoView({ block: 'nearest' });
}
