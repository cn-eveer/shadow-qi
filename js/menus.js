'use strict';
/* ================= menus & keyboard ================= */
function bindOverlay() {
  ov.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
    initAudio();
    const d = btn.dataset;
    if (d.diff) { setDiff(d.diff); sfx('select'); return; }
    if (d.char) { game.p1Char = d.char; sfx('select'); showMenu(); }
    if (d.vs) { game.p2Char = d.vs; sfx('select'); showMenu(); }
    else if (d.act === 'start') showSelect('cpu');
    else if (d.act === 'online') { NET.charOK = false; showOnline(); }
    else if (d.act === 'opening') startOpening();
    else if (d.act === 'moves') { drawerTab = game.p1Char; openDrawer(true, 'moves'); } // the selected fighter's full move list
    else if (d.act === 'skipop') { initAudio(); try { localStorage.setItem('sq-opening', '1'); } catch (x) {} showMenu(); }
    else if (d.act === 'rematch') startMatch(false, game.watch);
    else if (d.act === 'tutorial') tutStart();
    else if (d.act === 'watch') showSelect('watch');
    else if (d.act === 'demo') showSelect('demo');
    else if (d.act === 'punish') { if (d.who) game.p1Char = d.who; game.demoSet = 'punish'; startMatch(true, false, true); }
    else if (d.act === 'training') showSelect('training');
    else if (d.act === 'menu') { if (game.tutorial) tutExit(); else backToSelect(); }
    else if (d.act === 'resume') togglePause(false);
    else if (d.act === 'restart' && game.tutorial) tutLoad(TUT.c, TUT.mode);
    else if (d.act === 'restart') startMatch(game.training && !game.demo, game.watch, game.demo);
    else if (d.act === 'moves') { drawerTab = game.demo ? game.p1Char : (fighters[0] ? fighters[0].key : 'ctl'); openDrawer(true, 'moves'); }
    else if (d.act === 'sound') { toggleSound(); refreshPause(); }
    else if (d.act === 'music') { toggleMusic(); refreshPause(); }
    else if (d.act === 'lang') setLang(game.lang === 'ja' ? 'en' : 'ja'); // (redraws the menu or pause screen in the new language)
    else if (d.act === 'settings') openDrawer(true, 'settings');
    else if (d.act === 'news') openDrawer(true, 'news');
    else if (d.act === 'netLeave') { netSend({ t: 'bye' }); netEnd(); showMenu(); }
    else if (d.act === 'netBack') netMenu(false);
  }));
}
const tbar = document.getElementById('tbar');
const dbar = document.getElementById('dbar');
dbar.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { initAudio(); demoAction(b.dataset.d); b.blur(); }));
// "Watch sample combos" buttons on the fighter cards: start that fighter's sample combos and bring the game into view
document.querySelectorAll('[data-watch]').forEach(b => b.addEventListener('click', () => {
  initAudio(); openDrawer(false); game.p1Char = b.dataset.watch; startMatch(true, false, true); b.blur();
  const st = document.querySelector('.stage'); if (st) st.scrollIntoView({ behavior: 'smooth', block: 'center' });
}));
let lastBar = false;
function syncBar() { // on a phone the training / sample bar sits ABOVE the game screen, which then gives it room
  if (!IS_MOBILE) return; const on = !tbar.hidden || !dbar.hidden;
  if (on !== lastBar) { lastBar = on; document.body.classList.toggle('hasbar', on); layoutTouch(); }
}
function updateTbar() {
  dbar.hidden = !(game.mode === 'fight' && game.demo);
  tbar.hidden = !(game.mode === 'fight' && game.training && !game.demo && !game.tutorial);
  syncBar();
  tbar.querySelector('[data-t="dummy"]').textContent = L(`Dummy: ${DUMMY_LABEL[game.dummyMode]} (T)`, `ダミー：${DUMMY_LABEL[game.dummyMode]} (T)`);
  tbar.querySelector('[data-t="mp"]').textContent = L(`MP refill: ${game.mpFull ? 'on' : 'off'} (M)`, `MP回復：${game.mpFull ? 'オン' : 'オフ'} (M)`);
  const cb = tbar.querySelector('[data-t="counter"]'); cb.textContent = L(`Counter: ${game.trainCounter ? 'on' : 'off'} (N)`, `カウンター：${game.trainCounter ? 'オン' : 'オフ'} (N)`); cb.setAttribute('aria-pressed', String(!!game.trainCounter)); cb.title = L('On: your first hit on the dummy is a counter hit and can’t be guarded; from the second hit on it guards once its hit-stun is over', 'オン：ダミーへの最初の一撃はカウンターでガード不能。二撃目以降はヒット硬直が解ければガードする');
  tbar.querySelector('[data-t="reset"]').textContent = L('Reset to start position (R)', '初期位置に戻す (R)');
  const lb = tbar.querySelector('[data-t="list"]'); lb.textContent = L(`Moves: ${game.moveList ? 'on' : 'off'} (V)`, `技表：${game.moveList ? 'オン' : 'オフ'} (V)`); lb.setAttribute('aria-pressed', String(!!game.moveList));
  const hb = tbar.querySelector('[data-t="hitbox"]'); hb.textContent = L(`Hitboxes: ${game.showHitboxes ? 'on' : 'off'} (H)`, `当たり判定：${game.showHitboxes ? 'オン' : 'オフ'} (H)`); hb.setAttribute('aria-pressed', String(!!game.showHitboxes));
  const dl = game.demoSet === 'punish' ? { prev: ['Previous punish (A)', '前の反撃 (A)'], replay: ['Replay (R)', 'もう一度 (R)'], next: ['Next punish (D)', '次の反撃 (D)'], switch: ['Switch fighter (F)', 'キャラ切替 (F)'] }
    : { prev: ['Previous combo (A)', '前のコンボ (A)'], replay: ['Replay (R)', 'もう一度 (R)'], next: ['Next combo (D)', '次のコンボ (D)'], switch: ['Switch fighter (F)', 'キャラ切替 (F)'] };
  dl.auto = [`Auto replay: ${game.demoLoop ? 'on' : 'off'} (L)`, `自動リプレイ：${game.demoLoop ? 'オン' : 'オフ'} (L)`];
  dbar.querySelectorAll('button').forEach(b => { const t = dl[b.dataset.d]; if (t) b.textContent = L(t[0], t[1]); if (b.dataset.d === 'auto') b.setAttribute('aria-pressed', String(!!game.demoLoop)); });
  if (IS_MOBILE) [...tbar.children, ...dbar.children].forEach(b => { if (b.tagName === 'BUTTON') b.textContent = b.textContent.replace(/ \([A-Z]\)$/, ''); }); // no keyboard on a phone
}
function trainingAction(t) {
  if (t === 'dummy') game.dummyMode = DUMMY_MODES[(DUMMY_MODES.indexOf(game.dummyMode) + 1) % DUMMY_MODES.length];
  else if (t === 'mp') game.mpFull = !game.mpFull;
  else if (t === 'counter') game.trainCounter = !game.trainCounter;
  else if (t === 'reset') resetPositions();
  else if (t === 'list') game.moveList = !game.moveList;
  else if (t === 'hitbox') game.showHitboxes = !game.showHitboxes;
  sfx('select'); updateTbar();
}
tbar.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { initAudio(); trainingAction(b.dataset.t); b.blur(); }));
// punish training, in the 技表's 相手 tab: ▶ beside one of the dummy's own commands and it does it again and again, every 1–4 s, right where it stands (■ stops it)
// (the list: the basic attacks and strings, then every command in its move list that can be done on the ground)
const REP_EVERY = [1, 1.5, 2, 3, 4], REP_BTN = { U: 'lp', I: 'hp', J: 'lk', K: 'hk' };
const REP_BASICS = ['U', 'I', 'J', 'K', '↓ + U', '↓ + I', '↓ + J', '↓ + K'], REP_STR_FALLBACK = ['U, U', 'U, U, I', 'U, U, K', 'U, U, U, U, K', 'J, J, K', 'J, K'];
const STR_BTN = { lp: 'U', hp: 'I', lk: 'J', hk: 'K', dlp: '↓ + U', dhp: '↓ + I', dlk: '↓ + J', dhk: '↓ + K' };
function stringsOf(ch) { // every ground string a fighter has, from his own string chains: [{ cmd: 'U, U, U, U, ↓ + K', label }]
  const st = STRINGS[(CHARS[ch] && CHARS[ch].lookKey) || ch]; if (!st || !CHARS[ch]) return null;
  const start = st.$start || { p: (normalMove(CHARS[ch], 'p', 0, 's') || {}).chain, k: (normalMove(CHARS[ch], 'k', 0, 's') || {}).chain }; // (Hohen's duet strings start from his own U and J)
  const out = [], walk = (keys, chain) => { if (!chain || keys.length >= 5) return;
    for (const [b, id] of Object.entries(chain)) { const d = st[id]; if (!d || !STR_BTN[b] || d.air || d.jug) continue; const k = [...keys, STR_BTN[b]]; out.push({ cmd: k.join(', '), label: d.label }); walk(k, d.chain); } };
  walk(['U'], start.p); walk(['J'], start.k);
  if (ch === 'gunman') return out.filter(s => !s.cmd.startsWith('U,')); // (1.7.23: the Lead Storm route replaces Jesse's U strings)
  if (ch === 'psychic') return out.filter(s => !s.cmd.startsWith('J,')); // (1.7.23: the Spell Route replaces Lyra's J strings)
  return out;
}
let repCh = '', repId = 0, repMoves = [];
function repInput(tok) { // one command → its input (null: not one this can do)
  const m = tok.replace(/ \/ .*$/, '').trim().match(/^(→ → ↓ \+ |← ← ↓ \+ |← ← ↑ \+ |← ← → \+ |→ → \+ |← ← \+ |← → \+ |↓ \+ |→ → then ↓ \+ |← ← then ↓ \+ )?([UIJK])$/); if (!m) return null;
  const p = m[1] || '', inp = { btn: REP_BTN[m[2]] }; if (p.startsWith('→ →')) inp.ff = true; if (p.startsWith('← ←')) inp.bb = true; if (p.startsWith('← →')) inp.bf = true; if (p.includes('↓')) inp.down = true; if (p.includes('↑')) inp.up = true; if (p.startsWith('← ← →')) inp.fwdHold = true; // (the three-input commands: ← ← ↑ + J, ← ← → + J, → → ↓ + J…) // (← →: Kuro's and Tetsu's ← → techniques)
  return inp;
}
function repSteps(cmd) { // a command → the presses that do it (as the sample combos play them)
  cmd = cmd.replace(/\bO\b|パンチ ?\+ ?キック/g, 'Punch + Kick').replace(/（長押し）/, ' (hold)').replace(/\s+/g, ' ').trim();
  if (/^(U \+ J|Punch \+ Kick)$/.test(cmd)) return { steps: [S(cmd, 'start', { btn: 'lp', sup: true })], sup: true };
  { const sm = cmd.match(/^(← ← \+ |→ → \+ |↓ \+ )Punch \+ Kick$/); if (sm) { const inp = { btn: 'hp', sup: true }; if (sm[1].startsWith('←')) inp.bb = true; else if (sm[1].startsWith('→')) inp.ff = true; else inp.down = true; return { steps: [S(cmd, 'start', inp)], sup: true }; } } // (← ← + O, → → + O and ↓ + O: the Lv2, the Lv3 and the tackle, for the training dummy too)
  const hold = /\(hold\)/.test(cmd); cmd = cmd.replace(/ ?\(hold\)/, '');
  const [first, then] = cmd.split(/, then /);
  if (then) { const a = repInput(first), b = repInput(then); return a && b ? { steps: [S(first, 'start', a), S(then, 'follow', b)] } : null; }
  const one = repInput(cmd); if (one) { if (hold) one.holdFor = 60; return { steps: [S(cmd, 'start', one)] }; }
  const keys = cmd.split(', '), ins = keys.map(k => { const m = k.match(/^(↓ \+ )?([UIJK])$/); return m && { btn: REP_BTN[m[2]], down: !!m[1] }; }); // (a string: U, U, U, U, ↓ + K…)
  if (keys.length > 1 && ins.every(Boolean)) return { steps: ins.map((inp, i) => S(keys[i], i ? 'chain' : 'start', inp.down ? inp : { btn: inp.btn })) };
  return null;
}
function repList(ch) {
  const rows = lang => [...document.querySelectorAll(`article.card[data-tab="${ch}"][data-lang="${lang}"] .scroll:not(.combo):not([data-form]) tbody tr`)];
  const en = rows('en'), loc = rows(game.lang), same = en.length === loc.length, out = [];
  const nameOf = td => [...td.childNodes].filter(n => !(n.nodeType === 1 && (n.tagName === 'SMALL' || n.tagName === 'SPAN'))).map(n => n.textContent).join('').trim();
  for (const c of REP_BASICS) { const r = repSteps(c); if (r) out.push({ label: c, ...r }); }
  for (const [k, btn] of [['U', 'lp'], ['I', 'hp'], ['J', 'lk'], ['K', 'hk']]) out.push({ label: '↑ + ' + k, name: L('Jump attack', 'ジャンプ攻撃'), steps: [S('W', 'jump', { up: true }), S(k, 'airAny', { btn })] }); // (in-air attacks: it jumps, then attacks near the top)
  for (const [k, btn, ff] of [['I', 'hp', 1], ['K', 'hk', 0]]) out.push({ label: (ff ? '→ → ' : '← ← ') + '↑ + ' + k, name: L('Air technique', '空中技'), steps: [S('W', 'jump', { up: true }), S(k, 'airAny', ff ? { btn, ff: true } : { btn, bb: true })] });
  const own = stringsOf(ch), ownList = own && own.length ? own : null; // (1.7.14: a fighter whose strings are not in the string tables (Kuro, Tetsu, Mei, Kagura, Mirai, Uru, Miles) takes them from his move list rows below — before, an empty list hid every string)
  for (const s of ownList || (own ? [] : REP_STR_FALLBACK.map(c => ({ cmd: c })))) { const r = repSteps(s.cmd); if (r && !out.some(m => m.label === s.cmd)) out.push({ label: s.cmd, name: s.label ? L(s.label, '連続技') : '', ...r }); } // (all his strings)
  let parent = null, juggle = false;
  en.forEach((tr, i) => {
    const td = tr.querySelectorAll('td'); if (td.length < 2) { juggle = /juggle/i.test(tr.textContent); return; } // (a heading row: Hohen's juggle-only moves follow)
    if (td[0].querySelector('b')) juggle = false;
    const last = td[td.length - 1], kb = [...last.querySelectorAll('kbd')].map(k => k.textContent.trim()), name = nameOf((same ? loc[i] : tr).querySelector('td'));
    let cmd = last.textContent.replace(/\s+/g, ' ').trim();
    if (kb.length > 1 && kb.every(k => k === kb[0])) cmd = kb.join(', '); else if (kb.length === 2 && cmd.includes('+')) cmd = 'U + J';
    if (/^then /.test(cmd) && parent) cmd = parent + ', ' + cmd; else parent = cmd; // (a follow-up: the move it comes out of, then its button)
    if (juggle || name.startsWith('·')) return; // (juggle-only, or only in Hohen's armour)
    const alt = cmd.match(/^(.*, then )([UIJK](?: \/ [UIJK])+)$/); // (a choice of follow-ups: one entry each)
    const cmds = alt ? alt[2].split(' / ').map(k => alt[1] + k) : kb.length > 1 && !kb.every(k => k === kb[0]) && !cmd.includes('+') ? kb : [cmd]; // (one row, two buttons: two moves)
    const strs = ownList; // (a row whose command is a run of buttons but no string of his — the anti-air U, I, K — isn't a string)
    for (const c of cmds) { if (strs && /^[UIJK↓ +]+(, [UIJK↓ +]+)+$/.test(c) && !strs.some(s => s.cmd === c)) continue; const r = repSteps(c); if (!r) continue; const had = out.find(m => m.label === c); if (had) had.name = had.name || name; else out.push({ label: c, name, ...r }); }
  });
  if (ch === 'salary' && !SPEC.salary) { // Tanaka (before his spec rework, tanaka-style.js: no forms any more): every command can also be practised as the angel, the devil and both (the dummy takes that form before it does the command)
    const base = out.slice(), FORMS = [['angel', L('Angel', '天使憑依'), '\u200b'], ['devil', L('Devil', '悪魔憑依'), '\u200b\u200b']];
    for (const [form, fname, pad] of FORMS) for (const m of base) { if (/^← ← \+ [IK]$/.test(m.label) && form !== 'double') continue; out.push({ ...m, label: m.label + pad, name: fname + (m.name ? ' · ' + m.name : ''), form }); } // (the two calls themselves are only for the base form)
  }
  return out;
}
function repMovesFor(ch) { // (built once per fighter and language; keeps the chosen command when it can)
  if (ch + game.lang !== repCh) { repCh = ch + game.lang; const was = game.repeat && game.repeat.label; repMoves = repList(ch); game.repIdx = Math.max(0, repMoves.findIndex(m => m.label === was)); if (game.repeatOn) setRepeat(); }
  return repMoves;
}
function setRepeat() {
  const m = repMoves[game.repIdx || 0]; game.repEvery = game.repEvery || 1.5;
  game.repeat = game.repeatOn && m ? { id: ++repId, label: m.label, steps: m.steps, sup: !!m.sup, form: m.form || null, every: Math.round(game.repEvery * 60), reach: 120 } : null;
}
function toggleRepeat() { game.repeatOn = !game.repeatOn; setRepeat(); sfx('select'); updateMoveList(); }
function stepEvery(d) { const i = REP_EVERY.indexOf(game.repEvery || 1.5); game.repEvery = REP_EVERY[clamp(i + d, 0, REP_EVERY.length - 1)]; setRepeat(); sfx('select'); updateMoveList(); }
function showMenu() { // the title screen: the modes in one centred column, every button the same size
  game.mode = 'menu'; game.paused = false; game.netMenu = false; tbar.hidden = true; dbar.hidden = true; syncBar();
  if (IS_MOBILE && lastMenuView !== true) { lastMenuView = true; layoutTouch(); }
  ov.hidden = false;
  const B = (act, en, ja, cls = '') => `<button class="mbtn ${cls}" data-act="${act}"><span>${L(en, ja)}</span></button>`;
  ov.innerHTML = `${IS_MOBILE ? `<div class="mtop"><button class="ghost sm" data-act="lang" lang="${game.lang === 'ja' ? 'en' : 'ja'}">${game.lang === 'ja' ? 'English' : '日本語'}</button></div>` : ''}<div class="panel menu mainmenu">
    <div class="logo">SHADOW <span class="x">✕</span> QI</div>
    <div class="mlist">
      ${B('start', 'VS CPU', 'CPU対戦', 'p1')}
      ${B('online', 'ONLINE', 'オンライン対戦', 'p2')}
      ${B('training', 'TRAINING', 'トレーニング')}
      ${B('tutorial', 'TUTORIAL', 'チュートリアル')}
      ${B('demo', 'COMBO SAMPLES', 'コンボ見本')}
      ${B('watch', 'CPU VS CPU', 'CPU対CPU')}
      ${B('settings', 'SETTINGS', '設定')}
    </div>
    <div class="mfoot"><button class="vlink" data-act="opening">${L('Opening', 'オープニング')}</button><span>·</span><button class="vlink" data-act="news">v${APP_VERSION} · ${L('What’s new', '更新情報')}</button><span>·</span><a class="vlink" href="terms.html${L('#en', '')}" target="_blank" rel="noopener">${L('Terms', '利用規約')}</a><span>·</span><a class="vlink" href="privacy.html${L('#en', '')}" target="_blank" rel="noopener">${L('Privacy', 'プライバシー')}</a></div>
  </div>`;
  bindOverlay();
  const f = ov.querySelector('[data-act=start]'); if (f) f.focus({ preventScroll: true });
}
function showResult(w) {
  game.lastWinner = w;
  const who = w ? (game.watch ? 'CPU ' + (w.side + 1) + ' takes' : w.side === 0 ? 'You take' : 'The CPU takes') : '';
  const whoJa = w ? (game.watch ? 'CPU ' + (w.side + 1) : w.side === 0 ? 'あなた' : 'CPU') : '';
  if (NET.on || game.online) { // online: show both names; rematch when both players ask for it
    const mine = NET.rematch[NET.side], theirs = NET.rematch[1 - NET.side];
    ov.hidden = false;
    ov.innerHTML = `<div class="panel">
      <div class="logo sm">${w ? (w.netName || nm(w.ch)) + L(' WINS', 'の勝利') : L('DRAW GAME', '引き分け')}</div>
      <p class="sub">${w ? (w.side === NET.side ? L('You win!', 'あなたの勝ち！') : L('You lose.', 'あなたの負け。')) : ''} ${theirs ? L('Your opponent wants a rematch.', '相手が再戦を希望しています。') : ''}</p>
      <div class="row"><button class="go" data-act="netRematch" ${mine ? 'disabled' : ''}>${mine ? L('Waiting…', '待機中…') : L('REMATCH', '再戦')}</button><button class="ghost" data-act="netLeave">${L('Leave', '退出')}</button></div>
    </div>`;
    ov.querySelector('[data-act=netRematch]').addEventListener('click', netAskRematch);
    ov.querySelector('[data-act=netLeave]').addEventListener('click', () => { netSend({ t: 'bye' }); netEnd(); showMenu(); });
    return;
  }
  ov.hidden = false;
  ov.innerHTML = `<div class="panel">
    <div class="logo sm">${w ? L(w.ch.name + ' WINS', nm(w.ch) + 'の勝利') : L('DRAW GAME', '引き分け')}</div>
    <p class="sub">${w ? L(`${who} the match as the ${w.ch.title}.`, `${whoJa}（${w.ch.titleJa}）の勝ち。`) : L('Nobody takes the match.', '勝者なし。')}</p>
    <div class="row"><button class="go" data-act="rematch">${L('REMATCH', '再戦')}</button><button class="ghost" data-act="menu">${L('Change fighters', 'キャラ変更')}</button></div>
    ${IS_MOBILE ? '' : `<div class="hint">${L('Enter for a rematch, Esc for the menu.', 'Enterで再戦、Escでメニュー。')}</div>`}
  </div>`;
  bindOverlay();
}
function pauseMenuHTML() {
  const on = (v, en, ja) => L(en + (v ? ': on' : ': off'), ja + (v ? '：オン' : '：オフ'));
  return `<div class="panel">
      <div class="logo sm">${L('PAUSED', '一時停止')}</div>
      <div class="pmenu">
        <button class="go" data-act="resume">${L('RESUME', '再開')}</button>
        <button class="ghost" data-act="restart">${game.tutorial ? L('Restart this course', 'この講座をやり直す') : game.demo ? (game.demoSet === 'punish' ? L('Restart punishes', '反撃見本を最初から') : L('Restart combos', 'コンボを最初から')) : game.training ? L('Restart training', 'トレーニングをやり直す') : L('Restart match', '試合をやり直す')}</button>
        <button class="ghost" data-act="moves">${L('Move list', '技表')}</button>
        <div class="pmrow"><button class="ghost" data-act="sound">${on(sound, 'Sound', 'サウンド')}</button><button class="ghost" data-act="music">${on(music, 'Music', 'BGM')}</button><button class="ghost" data-act="lang" lang="${game.lang === 'ja' ? 'en' : 'ja'}">${game.lang === 'ja' ? 'English' : '日本語'}</button></div>
        <button class="ghost" data-act="menu">${L('Quit to menu', 'メニューへ')}</button>
      </div>
      <div class="hint"${IS_MOBILE ? ' hidden' : ''}>${game.training && !game.tutorial && !game.demo ? L('T changes the dummy, M turns MP refill on or off, N turns Counter on or off, R resets positions. ', 'Tでダミー切替、MでMP回復のオン・オフ、Nでカウンターのオン・オフ、Rで位置リセット。') : ''}${L('↑ ↓ to choose, Enter to select, Esc to resume.', '↑↓で選択、Enterで決定、Escで再開。')}</div>
    </div>`;
}
function refreshPause() { // redraw the pause menu (after a language or sound change) keeping the focused button
  if (!game.paused) return;
  const act = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.act : 'resume';
  ov.innerHTML = pauseMenuHTML(); bindOverlay();
  const b = ov.querySelector(`[data-act="${act}"]`) || ov.querySelector('[data-act=resume]'); if (b) b.focus();
}
function togglePause(v) {
  if (game.mode !== 'fight') return;
  game.paused = v === undefined ? !game.paused : v;
  keys.clear(); { const tp = document.getElementById('tutPanel'); if (tp) tp.style.visibility = game.paused ? 'hidden' : ''; } // (the tutorial's panel would lie over the pause menu)
  if (game.paused) {
    ov.hidden = false; ov.innerHTML = pauseMenuHTML(); bindOverlay();
    ov.querySelector('[data-act=resume]').focus();
    sfx('select');
  } else { ov.hidden = true; ov.innerHTML = ''; game.netMenu = false; }
}
function netMenu(open) { // online: the match can't stop (both games run in lockstep), so this menu shows over it
  game.netMenu = open;
  if (!open) { ov.hidden = true; ov.innerHTML = ''; return; }
  ov.hidden = false;
  ov.innerHTML = `<div class="panel">
      <div class="logo sm">${L('MENU', 'メニュー')}</div>
      <p class="sub">${L('Online matches keep running while this is open.', 'オンライン対戦は停止しません。')}</p>
      <div class="pmenu">
        <button class="go" data-act="netBack">${L('BACK TO FIGHT', '対戦に戻る')}</button>
        <button class="ghost" data-act="netLeave">${L('Leave the match', '対戦を退出')}</button>
      </div>
      ${IS_MOBILE ? '' : `<div class="hint">${L('Esc to go back.', 'Escで戻る。')}</div>`}
    </div>`;
  bindOverlay();
  ov.querySelector('[data-act=netBack]').focus();
}
function menuMove(d) { // arrow keys step through the buttons of an open menu
  const bs = [...ov.querySelectorAll('button:not([disabled])')];
  if (!bs.length) return;
  const i = bs.indexOf(document.activeElement);
  bs[i < 0 ? 0 : (i + d + bs.length) % bs.length].focus();
}
window.addEventListener('keydown', e => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return; // typing a name or room number
  if (game.mode === 'fight' && !game.paused && GAME_KEYS.has(e.code)) e.preventDefault();
  keys.add(e.code);
  if (e.repeat) return;
  pressed.add(e.code); pressT[e.code] = globalT;
  if (game.mode === 'opening') { e.preventDefault(); if (OP.soundAsked) { OP.soundAsked = false; initAudio(); return; } skipOpening(); return; } // (the first press only turns the sound on)
  if (game.mode === 'splash') { e.preventDefault(); startOpening(); return; }
  if (e.code === 'Escape' && !drawer.hidden && game.mode !== 'fight') { openDrawer(false); return; }
  if (game.mode === 'menu') {
    if (e.code === 'KeyT') showSelect('training');
    else if (e.code === 'KeyC') showSelect('watch');
    else if (e.code === 'KeyV') showSelect('demo');
    else if (e.code === 'ArrowDown' || e.code === 'ArrowUp' || e.code === 'KeyS' || e.code === 'KeyW') { e.preventDefault(); menuMove(e.code === 'ArrowUp' || e.code === 'KeyW' ? -1 : 1); }
  } else if (game.mode === 'select') {
    if (e.code === 'Escape') { e.preventDefault(); selBack(); }
    else if (['ArrowLeft', 'KeyA'].includes(e.code)) { e.preventDefault(); selStepChar(-1); }
    else if (['ArrowRight', 'KeyD'].includes(e.code)) { e.preventDefault(); selStepChar(1); }
    else if (['ArrowUp', 'KeyW'].includes(e.code)) { e.preventDefault(); selStepChar(-4); }
    else if (['ArrowDown', 'KeyS'].includes(e.code)) { e.preventDefault(); selStepChar(4); }
    else if (e.code === 'Enter') { e.preventDefault(); selOK(); }
  } else if (game.mode === 'result') {
    if (game.online) { // online: Enter asks for a rematch, Esc leaves
      if (e.code === 'Enter') { e.preventDefault(); netAskRematch(); }
      else if (e.code === 'Escape') { netSend({ t: 'bye' }); netEnd(); showMenu(); }
    }
    else if (e.code === 'Enter') { e.preventDefault(); startMatch(false, game.watch); }
    else if (e.code === 'Escape') backToSelect();
  } else if (game.mode === 'fight') {
    const menuOpen = game.paused || game.netMenu;
    if (game.tutorial && !game.paused) { if (e.code === 'Escape' && !drawer.hidden) { e.preventDefault(); openDrawer(false); return; } if (e.code === 'Escape') { e.preventDefault(); tutExit(); return; } if (e.code === 'KeyR') { e.preventDefault(); tutLoad(TUT.c, TUT.mode); return; } if (e.code === 'Tab') { e.preventDefault(); return; } }
    if (e.code === 'Escape') { e.preventDefault(); if (!drawer.hidden) openDrawer(false); else if (NET.on) netMenu(!game.netMenu); else togglePause(); }
    else if (menuOpen && ['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) { e.preventDefault(); menuMove(e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'ArrowLeft' || (e.code === 'Tab' && e.shiftKey) ? -1 : 1); }
    else if (e.code === 'Enter') { e.preventDefault(); if (menuOpen) { const b = ov.contains(document.activeElement) && document.activeElement.tagName === 'BUTTON' ? document.activeElement : ov.querySelector('.go'); if (b) b.click(); } else if (!NET.on) togglePause(); }
    else if (game.demo && !game.paused) {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') demoAction('prev');
      else if (e.code === 'KeyD' || e.code === 'ArrowRight') demoAction('next');
      else if (e.code === 'KeyR') demoAction('replay');
      else if (e.code === 'KeyF') demoAction('switch');
      else if (e.code === 'KeyL') demoAction('auto');
    }
    else if (game.training && !game.paused) {
      if (e.code === 'KeyT') trainingAction('dummy');
      else if (e.code === 'KeyM') trainingAction('mp');
      else if (e.code === 'KeyN') trainingAction('counter'); // (O is Punch + Kick now)
      else if (e.code === 'KeyR') trainingAction('reset');
      else if (e.code === 'KeyV') trainingAction('list'); // (L is the grab now)
      else if (e.code === 'KeyH') trainingAction('hitbox');
      else if (e.code === 'KeyC' && game.moveList) stepTab(); // (the 技表's tabs)
      else if (e.code === 'Comma' && game.moveList) stepMoveList(-1);
      else if (e.code === 'Period' && game.moveList) stepMoveList(1);
      else if (e.code === 'KeyB' && game.moveList && game.listTab === 'opp') toggleRepeat(); // punish training: the dummy does it again and again…
      else if ((e.code === 'Minus' || e.code === 'Equal') && game.moveList && game.listTab === 'opp') stepEvery(e.code === 'Minus' ? -1 : 1); // …this often
    }
  }
});
window.addEventListener('keyup', e => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; keys.clear(); if (game.mode === 'fight' && !game.paused && !NET.on && !game.demo && !(game.tutorial && TUT.mode === 'preview')) togglePause(true); }); // (a call, another app, a locked screen: the fight waits)
const sndBtn = document.getElementById('snd'), bgmBtn = document.getElementById('bgm'), langBtn = document.getElementById('lang'), setBtn = document.getElementById('setBtn');
const drawer = document.getElementById('drawer');
let drawerTab = 'ctl', drawerMode = 'settings'; // the drawer shows either the settings or the move list
const keepSnd = () => { try { localStorage.setItem('sq-sound', sound ? '1' : '0'); localStorage.setItem('sq-music', music ? '1' : '0'); } catch (e) {} }; // (kept for the next visit)
try { if (localStorage.getItem('sq-sound') === '1') sound = true; if (localStorage.getItem('sq-music') === '0') music = false; } catch (e) {}
function toggleSound() { sound = !sound; keepSnd(); initAudio(); if (!sound) musicStop(); else if (music) musicStart(); applyLang(); }
function toggleMusic() { music = !music; keepSnd(); initAudio(); if (music && sound) musicStart(); else musicStop(); applyLang(); }
function setLang(l) { game.lang = l; try { localStorage.setItem('sq-lang', l); } catch (e) {} applyLang(); if (game.mode === 'menu') showMenu(); else if (game.mode === 'select') showSelect(game.selKind, game.selStep); else if (game.mode === 'online') showOnline(NET.status); else if (game.mode === 'result') showResult(game.lastWinner); else if (game.paused) refreshPause(); else if (game.netMenu) netMenu(true); updateTbar(); }
function toggleHeights() { game.heights = !game.heights; try { localStorage.setItem('sq-heights', game.heights ? '1' : '0'); } catch (e) {} if (!game.heights) parts.forEach(q => { if (q.type === 'htag') q.life = 0; }); applyLang(); }
function toggleAutoGuard() { game.autoGuard = !game.autoGuard; try { localStorage.setItem('sq-autoguard', game.autoGuard ? '1' : '0'); } catch (e) {} applyLang(); }
function setDiff(k) { game.diff = k; try { localStorage.setItem('sq-diff', k); } catch (e) {} applyLang(); if (game.mode === 'menu') showMenu(); }
function applyLang() { // header, drawer, tabs and which language of the command lists shows
  if (document.documentElement) document.documentElement.lang = game.lang;
  const on = (v, en, ja) => L(en + (v ? ' on' : ' off'), ja + (v ? ' オン' : ' オフ'));
  [sndBtn, document.getElementById('sndD')].forEach(b => { b.textContent = on(sound, 'Sound', 'サウンド'); b.setAttribute('aria-pressed', String(sound)); });
  [bgmBtn, document.getElementById('bgmD')].forEach(b => { b.textContent = on(music, 'Music', 'BGM'); b.setAttribute('aria-pressed', String(music)); });
  [langBtn, document.getElementById('langD')].forEach(b => { b.textContent = game.lang === 'ja' ? 'English' : '日本語'; b.lang = game.lang === 'ja' ? 'en' : 'ja'; });
  const hgt = document.getElementById('hgtD'); hgt.textContent = L(game.heights ? 'On' : 'Off', game.heights ? 'オン' : 'オフ'); hgt.setAttribute('aria-pressed', String(game.heights));
  const ag = document.getElementById('agD'); ag.textContent = L(game.autoGuard ? 'On' : 'Off', game.autoGuard ? 'オン' : 'オフ'); ag.setAttribute('aria-pressed', String(game.autoGuard));
  setBtn.textContent = L('⚙ Settings', '⚙ 設定');
  document.getElementById('dTitle').textContent = drawerMode === 'settings' ? L('Settings', '設定') : drawerMode === 'news' ? L('What’s new', '更新情報') : L('Move list', '技表');
  if (drawerMode === 'news' && !drawer.hidden) renderNews();
  drawer.querySelectorAll('[data-l]').forEach(el => { const [en, ja] = el.dataset.l.split('|'); el.textContent = L(en, ja); });
  drawer.querySelectorAll('[data-diff]').forEach(b => { b.textContent = L(...DIFF_NAMES[b.dataset.diff]); b.classList.toggle('on', b.dataset.diff === game.diff); b.setAttribute('aria-pressed', String(b.dataset.diff === game.diff)); });
  { const row = drawer.querySelector('[data-diff]').closest('.srow'); row.style.display = game.watch && game.mode === 'fight' ? 'none' : ''; } // (CPU vs CPU always plays at 地獄)
  const tagEl = document.getElementById('tagline');
  tagEl.textContent = IS_MOBILE ? L('Fifteen fighters. Touch controls: the pad on the left, U I J K on the right.', '15人のファイター。タッチ操作：左のパッドで移動、右のU・I・J・Kで攻撃。') : L('Fifteen fighters. CPU battles on four difficulties, training, sample combos and online battles. Keyboard required.', '15人のファイター。4段階の難易度のCPU戦、トレーニング、コンボ見本、オンライン対戦。キーボードで操作します。');
  tagEl.title = tagEl.textContent; // (the whole line on hover, when it's shortened)
  const tabNames = { ctl: ['Controls', '操作'], ninja: ['Kuro', 'クロ'], brawler: ['Tetsu', 'テツ'], staff: ['Mei', 'メイ'], psychic: ['Lyra', 'ライラ'], paladin: ['Aldric', 'アルドリック'], kappa: ['Kappa', 'カッパ'], alchemist: ['Hohen', 'ホーエン'], gunman: ['Jesse', 'ジェシー'], salary: ['Tanaka', '田中'], kagu: ['Kagura', 'カグラ'], mirai: ['Mirai', 'ミライ'], tamer: ['Uru', 'ウル'], miles: ['Miles', 'マイル'], kanade: ['Casey', 'ケイシー'], kourai: ['Leo', 'レオ'] };
  drawer.querySelectorAll('.tabs button').forEach(b => { b.textContent = L(...tabNames[b.dataset.tab]); b.classList.toggle('on', b.dataset.tab === drawerTab); b.setAttribute('aria-selected', String(b.dataset.tab === drawerTab)); });
  drawer.querySelectorAll('article.card').forEach(a => { a.hidden = !(a.dataset.tab === drawerTab && a.dataset.lang === game.lang); });
}
// the move list's notes, easier to read: one sentence a line, button sequences as chips (U, U, I · ← ← + J), and a string's hits in order (a › b › c)
const ML_TOK = '(?:(?:[←→↑↓](?:\\s?[←→↑↓])*\\s?[+＋]\\s?)?[UIJK](?:\\s?[+＋]\\s?[UIJK])*|[←→↑↓](?:\\s?[←→↑↓])+)';
const ML_SEQ = new RegExp(`(${ML_TOK}(?:\\s?[、,]\\s?${ML_TOK})*)(?![A-Za-z])`, 'g');
function mlSplit(html, at) { // split at the separators found outside tags and brackets: at(html, i) gives the separator's length there (0: none)
  const out = []; let d = 0, start = 0;
  for (let i = 0; i < html.length; i++) {
    const c = html[i];
    if (c === '<') { const j = html.indexOf('>', i); d += html[i + 1] === '/' ? -1 : 1; i = j; continue; }
    if ('（(「“'.includes(c)) d++; else if ('）)」”'.includes(c)) d--;
    else if (d <= 0) { const n = at(html, i); if (n) { out.push(html.slice(start, i + n)); start = i + n; i += n - 1; } }
  }
  out.push(html.slice(start)); return out.map(t => t.trim()).filter(Boolean);
}
function mlChips(el) { // the button sequences in a note's text, as chips
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
  for (const t of nodes) {
    const v = t.nodeValue, fr = document.createDocumentFragment(); let last = 0, m; ML_SEQ.lastIndex = 0;
    while ((m = ML_SEQ.exec(v))) { if (m.index && /[A-Za-z]/.test(v[m.index - 1])) continue; fr.append(v.slice(last, m.index)); const c = document.createElement('span'); c.className = 'seq'; c.textContent = m[1]; fr.append(c); last = m.index + m[1].length; }
    if (last) { fr.append(v.slice(last)); t.replaceWith(fr); }
  }
}
for (const p of document.querySelectorAll('#info .note')) {
  const en = p.closest('[data-lang]').dataset.lang === 'en', lead = (p.innerHTML.match(/^\s*<b>.*?<\/b>\s*/) || [''])[0];
  const sents = mlSplit(p.innerHTML.slice(lead.length), (h, i) => en ? (h[i] === '.' && /^\s+[A-Z<(“"]/.test(h.slice(i + 1, i + 4)) ? 1 : 0) : (h[i] === '。' ? 1 : 0))
    .map(s => { // "U, U, U, U, K: a, b, c": the hits, one after the other
      const c = mlSplit(s, (h, i) => (h[i] === '：' || (h[i] === ':' && h[i + 1] === ' ')) ? 1 : 0); if (c.length < 2) return s;
      const head = c[0], plain = head.replace(/<[^>]+>/g, ''); ML_SEQ.lastIndex = 0; if (plain.length > 40 || !(ML_SEQ.test(plain) || /juggle|mid-air|空中追撃|空中で/i.test(plain))) return s; // (a string's buttons, or a juggle's)
      const hits = mlSplit(c.slice(1).join(' '), (h, i) => en ? (h.startsWith(', and ', i) ? 6 : h.startsWith(', ', i) ? 2 : 0) : (h[i] === '・' ? 1 : 0)).map(x => x.replace(/^(and |・)|[,・]$/g, ''));
      return hits.length < 3 ? s : `${head} ${hits.join(' <span class="arr">›</span> ')}`;
    });
  p.innerHTML = lead + (sents.length > 1 ? `<ul class="sents">${sents.map(s => `<li>${s}</li>`).join('')}</ul>` : sents.join(''));
  mlChips(p);
}
for (const sm of document.querySelectorAll('#info td small')) { // a long description in a table: one sentence a line too
  const en = sm.closest('[data-lang]').dataset.lang === 'en', ss = mlSplit(sm.innerHTML, (h, i) => en ? (h[i] === '.' && /^\s+[A-Z<(“"]/.test(h.slice(i + 1, i + 4)) ? 1 : 0) : (h[i] === '。' ? 1 : 0));
  if (ss.length >= 3) sm.innerHTML = ss.map(t => `<span class="ln">${t}</span>`).join('');
}
// the move list: each fighter's long notes and rules (between the blurb and the first table) fold away, so the moves come first
for (const card of document.querySelectorAll('#info article.card:not(.ctl)')) {
  const bl = card.querySelector(':scope > .blurb'), run = []; if (!bl) continue;
  for (let el = bl.nextElementSibling; el && !el.matches('.scroll, h3'); el = el.nextElementSibling) run.push(el);
  if (!run.length) continue;
  const d = document.createElement('details'), n = run.filter(e => e.matches('.note')).length; d.className = 'notes';
  d.innerHTML = `<summary>${card.dataset.lang === 'ja' ? '解説・ルールを読む' : 'Read the notes and rules'} <small>(${n})</small></summary>`;
  bl.after(d); d.append(...run);
}
// the controls card: every heading and every rule (a note led by its bold title) becomes its own section, open from the start (fold any, or all at once)
for (const card of document.querySelectorAll('#info article.card.ctl')) {
  const ja = card.dataset.lang === 'ja', groups = []; let g = null, rules = false;
  for (const el of [...card.children].slice(1)) {
    const lead = el.matches('p.note') && el.firstElementChild && el.firstElementChild.tagName === 'B' && (el.firstChild === el.firstElementChild || !el.firstChild.textContent.trim()) ? el.firstElementChild : null; // (a rule: the note opens with its bold title)
    if (el.matches('h3') || lead) { g = { title: el.matches('h3') ? el.textContent : lead.textContent.replace(/[。.:：\s]+$/, ''), els: [], rule: !!lead }; groups.push(g); if (el.matches('h3')) { el.remove(); continue; } lead.remove(); }
    if (g) g.els.push(el);
  }
  groups.sort((a, b) => a.rule - b.rule); // (the headed sections first, then the rules)
  for (const gr of groups) {
    const d = document.createElement('details'); d.className = 'sec'; d.open = true; // (all open from the start: nothing to tap to read it; each can still be folded)
    const s = document.createElement('summary'); s.textContent = gr.title; d.append(s, ...gr.els);
    if (gr.rule && !rules) { rules = true; const h = document.createElement('h3'); h.className = 'rules'; h.textContent = ja ? '詳しいルール' : 'More rules'; card.append(h); }
    card.append(d);
  }
  const tb = document.createElement('button'); tb.className = 'pill secall'; tb.type = 'button';
  const label = () => { const all = [...card.querySelectorAll('details.sec')].every(d => d.open); tb.textContent = all ? (ja ? 'すべて閉じる' : 'Close all') : (ja ? 'すべて開く' : 'Open all'); return all; };
  tb.addEventListener('click', () => { const all = label(); card.querySelectorAll('details.sec').forEach(d => { d.open = !all; }); label(); });
  card.addEventListener('toggle', label, true); card.querySelector('h2').append(tb); label();
}
function openDrawer(open, mode) {
  if (mode) drawerMode = mode; drawer.classList.toggle('settings', drawerMode === 'settings'); drawer.classList.toggle('news', drawerMode === 'news');
  if (open && drawerMode === 'news') renderNews(); // (release notes, newest first)
  drawer.hidden = !open; setBtn.setAttribute('aria-expanded', String(open));
  if (open && game.mode === 'fight' && !game.paused && !NET.on) togglePause(); // look things up without the fight running on
  if (open) applyLang();
  else if (game.paused) refreshPause();
}
sndBtn.addEventListener('click', toggleSound); document.getElementById('sndD').addEventListener('click', toggleSound);
bgmBtn.addEventListener('click', toggleMusic); document.getElementById('bgmD').addEventListener('click', toggleMusic);
langBtn.addEventListener('click', () => setLang(game.lang === 'ja' ? 'en' : 'ja')); document.getElementById('langD').addEventListener('click', () => setLang(game.lang === 'ja' ? 'en' : 'ja'));
setBtn.addEventListener('click', () => openDrawer(drawer.hidden || drawerMode !== 'settings', 'settings'));
document.getElementById('movesD').addEventListener('click', () => { drawerTab = fighters[0] && game.mode === 'fight' ? fighters[0].key : game.p1Char; openDrawer(true, 'moves'); });
document.getElementById('hgtD').addEventListener('click', () => { initAudio(); toggleHeights(); sfx('select'); });
document.getElementById('fdD').addEventListener('click', e => { const h = document.getElementById('fdHelp'); h.hidden = !h.hidden; e.currentTarget.setAttribute('aria-expanded', String(!h.hidden)); sfx('select'); }); // what 発生, 持続, 硬直 and 硬直差 mean
document.getElementById('agD').addEventListener('click', () => { initAudio(); toggleAutoGuard(); sfx('select'); });
document.getElementById('newsD').addEventListener('click', () => openDrawer(true, 'news'));
document.getElementById('reloadD').addEventListener('click', freshReload);
document.getElementById('eraseD').addEventListener('click', () => { if (confirm(L('Erase everything this site has saved (settings included) and reload?', 'このサイトに保存されたデータ（設定を含む）をすべて消去して、再読み込みしますか？'))) eraseSiteData(); });
document.getElementById('dClose').addEventListener('click', () => openDrawer(false));
drawer.querySelectorAll('[data-diff]').forEach(b => b.addEventListener('click', () => { initAudio(); setDiff(b.dataset.diff); sfx('select'); }));
drawer.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => { drawerTab = b.dataset.tab; applyLang(); }));
applyLang();

canvas.addEventListener('pointerdown', () => { if (game.mode === 'opening') { if (OP.soundAsked) { OP.soundAsked = false; initAudio(); return; } skipOpening(); } else if (game.mode === 'splash') startOpening(); });
startOpening(); OP.soundAsked = false; // the opening plays every time the site opens (sound is off by default: no "click for sound" prompt, any key or click skips)
// ---- phones and tablets: on-screen controls ----
const touchUI = document.getElementById('touch'), rotUI = document.getElementById('rotate');
if (IS_MOBILE) document.body.classList.add('mobile');
function vKey(code, down) { window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true })); } // the touch controls press and release the player's own keys
(() => {
  const pad = document.getElementById('tpad'), knob = document.getElementById('tknob'), M = MAPS.p1, held = { left: false, right: false, up: false, down: false };
  let pid = null;
  const setDir = (d, on) => { if (held[d] !== on) { held[d] = on; vKey(M[d], on); } };
  const move = e => { const r = pad.getBoundingClientRect(), R = r.width / 2, dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R), d = Math.hypot(dx, dy), k = Math.min(1, d / R), dz = 0.32;
    knob.style.transform = `translate(${(d ? dx / d : 0) * k * R * 0.62}px,${(d ? dy / d : 0) * k * R * 0.62}px)`;
    const nx = d ? dx / d : 0, ny = d ? dy / d : 0, on = k > dz;
    setDir('left', on && nx < -0.38); setDir('right', on && nx > 0.38); setDir('up', on && ny < -0.45); setDir('down', on && ny > 0.45); }; // 8 directions, with a dead zone in the middle
  // stick or arrow buttons (the small switch sits above the pad, away from where the thumb plays)
  const dpad = document.getElementById('tdpad'), tmode = document.getElementById('tmode');
  let dmode = false; try { dmode = localStorage.getItem('sq-pad') === 'btn'; } catch (e) {}
  const applyPad = () => { pad.hidden = dmode; dpad.hidden = !dmode; tmode.classList.toggle('btn', dmode); tmode.title = dmode ? 'Stick' : 'Buttons'; };
  window.padRefresh = applyPad;
  tmode.addEventListener('pointerdown', e => { e.preventDefault(); end(); for (const d in held) setDir(d, false); dmode = !dmode; try { localStorage.setItem('sq-pad', dmode ? 'btn' : 'stick'); } catch (er) {} applyPad(); layoutTouch(); });
  for (const b of dpad.querySelectorAll('button')) { const d = b.dataset.d;
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); setDir(d, true); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => { if (b.classList.contains('on')) { b.classList.remove('on'); setDir(d, false); } });
    b.addEventListener('contextmenu', e => e.preventDefault()); }
  const end = () => { pid = null; knob.style.transform = ''; for (const d in held) setDir(d, false); };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); pid = e.pointerId; pad.setPointerCapture(pid); move(e); });
  pad.addEventListener('pointermove', e => { if (e.pointerId === pid) move(e); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(ev, e => { if (e.pointerId === pid) end(); });
  for (const b of document.querySelectorAll('#tbtns button')) { // U I O / J K GRAB: hold works too (charges, guard-break holds); two at once (U + J) is the super; O is Punch + Kick in one; GRAB presses U and I together (a throw)
    const codes = () => b.dataset.k.split('+').map(k => MAPS.p1[k]);
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); for (const c of codes()) vKey(c, true); if (navigator.vibrate) navigator.vibrate(8); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => { if (b.classList.contains('on')) { b.classList.remove('on'); for (const c of codes()) vKey(c, false); } });
    b.addEventListener('contextmenu', e => e.preventDefault()); }
  document.getElementById('tpause').addEventListener('pointerdown', e => { e.preventDefault(); vKey('Escape', true); vKey('Escape', false); });
  applyPad();
  touchUI.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); // no scrolling or zooming while playing
})();
// phones held sideways: the pad and the buttons sit in panels beside the game (not over it), big, in the lower middle of
// each panel; the game is narrowed a little to make room — always the same size, in menus and in play. Squarer screens
// (tablets) keep them over the game, but bigger.
const stageEl = document.querySelector('.stage');
let safeProbe = null;
function safeInsets() { // the notch and rounded corners (env(safe-area-inset-*)), read through a hidden probe
  if (!safeProbe) { safeProbe = document.createElement('div'); safeProbe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)'; document.body.appendChild(safeProbe); }
  const cs = getComputedStyle(safeProbe); return { l: parseFloat(cs.paddingLeft) || 0, r: parseFloat(cs.paddingRight) || 0, t: parseFloat(cs.paddingTop) || 0, b: parseFloat(cs.paddingBottom) || 0 };
}
function layoutTouch() {
  if (!IS_MOBILE) return;
  if (touchUI.parentNode !== document.body) document.body.appendChild(touchUI); // (out of the game panel, so it can sit beside it)
  const ins = safeInsets(), vp = window.visualViewport, covR = vp && Math.abs((vp.scale || 1) - 1) < 0.01 ? Math.max(0, Math.round(innerWidth - vp.width - (vp.offsetLeft || 0))) : 0; // (a strip at the right that Chrome's own side bar or an edge panel covers: the page is wider than what is shown, so it counts as an inset, and the game screen and the buttons are centred in what is really visible)
  if (covR > 2) ins.r = Math.max(ins.r, covR); document.documentElement.style.setProperty('--insR', (ins.r) + 'px');
  const appH = Math.min(innerHeight, vp && vp.height ? Math.round(vp.height) : innerHeight), vw = innerWidth, vh0 = appH - ins.t - ins.b - 8, // (what the screen really shows: the browser's bars are taken off, and 8 px is kept clear at the bottom)
     usable = vw - ins.l - ins.r, vh = vh0 - (document.body.classList.contains('hasbar') ? 32 : 0); // (vh: the height the game screen can use — the training bar takes a strip at the top)
  const menuView = game.mode === 'menu' || game.mode === 'online' || game.mode === 'select'; // (the title screen and the online lobby have no touch controls: the game screen takes the whole phone)
  const side = !menuView && usable / vh >= 1.9 ? Math.min(usable * 0.21, Math.max((usable - vh * 16 / 9) / 2, usable * 0.17)) : 0; // width of each side panel: only on phones wider than the game (most are ~19.5:9); a 16:9 screen keeps the controls over the game
  const stH = Math.min(vh, usable * 9 / 16, !menuView && !side && vh >= 560 ? vh - 140 : 1e9), spare = !menuView && !side ? vh - stH : 0, low = spare >= 50, mainEl = stageEl.parentNode; // (tablets: a screen taller than the game. The game goes to the top, the controls into the free band under it, two rows instead of three, so they don't cover the fighters)
  stageEl.style.width = (side ? usable - side * 2 : stH * 16 / 9) + 'px';
  const pad = document.getElementById('tpad'), btns = document.getElementById('tbtns'), pause = document.getElementById('tpause'), dpad = document.getElementById('tdpad'), tmode = document.getElementById('tmode');
  if (mainEl) mainEl.style.alignItems = low ? 'flex-start' : '';
  let size, padL, btnL, top, bw, btnT; // (the buttons: 2 × 3, U I / J K / O GRAB, a small label under each — taller than the pad)
  const dia = w => w * 0.47, lab = w => Math.max(8, Math.round(dia(w) * 0.17)), SMALL = 1, GAP = 8, tall = w => (2 + SMALL) * dia(w) + 2 * GAP; // (the small label sits inside its button, so the three rows can be as tall as the screen allows) // (button width, label size, the whole block's height)
  if (side) { size = Math.min(side + 28, vh * 0.58); padL = Math.max(ins.l + 4, ins.l + side - size + 24); top = ins.t + (vh0 - vh) + vh * 0.62 - size / 2; bw = Math.min(side + 34, size * 1.4); while (tall(bw) > vh - 118 && bw > 60) bw -= 2; btnL = vw - ins.r - bw - 4; btnT = ins.t + (vh0 - vh) + Math.min(vh - 40 - tall(bw), Math.max(88, vh * 0.62 - tall(bw) / 2)); } // (40 px clear at the bottom: the training bar)
  else if (low) { const d3 = Math.max(72, Math.min(112, (spare + stH * 0.1 - GAP) / 2)); bw = d3 / 0.47; size = 2 * d3 + GAP; padL = ins.l + usable * 0.03; top = ins.t + vh0 - size - 6; btnL = vw - ins.r - usable * 0.02 - 3 * d3 - 2 * GAP; btnT = top; }
  else { const r = stageEl.getBoundingClientRect(); size = Math.min(r.width * 0.23, r.height * 0.44); padL = r.left + r.width * 0.015; top = r.bottom - r.height * 0.05 - size; bw = size * 1.08; btnL = r.right - r.width * 0.025 - bw; btnT = r.bottom - r.height * 0.05 - tall(bw); }
  Object.assign(pad.style, { left: padL + 'px', top: top + 'px', width: size + 'px', height: size + 'px', right: 'auto', bottom: 'auto' });
  Object.assign(dpad.style, { left: padL + 'px', top: top + 'px', width: size + 'px', height: size + 'px' }); // (the arrow buttons take the stick's place)
  const ms = Math.max(26, Math.min(36, size * 0.24)); Object.assign(tmode.style, { left: (padL + size / 2 - ms / 2) + 'px', top: (side ? ins.t + (vh0 - vh) + 6 : Math.max(ins.t + (vh0 - vh) + 6, top - ms - 40)) + 'px', width: ms + 'px', height: ms + 'px', fontSize: Math.round(ms * 0.5) + 'px' }); // (the switch: above the pad, small, far from the thumb)
  const d = dia(bw), lh = lab(bw);
  Object.assign(btns.style, { left: btnL + 'px', top: btnT + 'px', width: bw + 'px', height: 'auto', right: 'auto', bottom: 'auto', columnGap: (bw - 2 * d) + 'px', rowGap: GAP + 'px', paddingBottom: '0px', gridAutoRows: 'auto', gridTemplateRows: `${d}px ${d}px ${d * SMALL}px` }); // (U I J K big; O and GRAB, used less, a size smaller so the four fit larger)
  btns.querySelectorAll('button').forEach(b => { const sml = b.dataset.k === 'sp' || b.classList.contains('tgrab'), bd = sml ? d * SMALL : d; Object.assign(b.style, { width: bd + 'px', height: bd + 'px', justifySelf: 'center', paddingBottom: Math.round(bd * 0.2) + 'px' }); b.style.fontSize = Math.round(bd * (b.classList.contains('tgrab') ? (game.lang === 'ja' ? 0.28 : 0.26) : 0.42)) + 'px'; const sm = b.querySelector('small'); if (sm) Object.assign(sm.style, { fontSize: lh + 'px', top: 'auto', bottom: Math.round(bd * 0.14) + 'px', marginTop: '0' }); });
  if (low) { Object.assign(tmode.style, { left: (padL + size + 14) + 'px', top: (top + size - ms) + 'px' }); Object.assign(btns.style, { width: (3 * d + 2 * GAP) + 'px', columnGap: GAP + 'px', gridTemplateColumns: `${d}px ${d}px ${d}px`, gridTemplateRows: `${d}px ${d}px` }); } else btns.style.gridTemplateColumns = '';
  [...btns.children].forEach((b, i) => { b.style.gridArea = low ? [[1, 1], [1, 2], [2, 1], [2, 2], [1, 3], [2, 3]][i].join('/') : ''; });
  const ps = Math.max(36, Math.min(48, size * 0.36));
  Object.assign(pause.style, side ? { left: (vw - ins.r - side / 2 - ps / 2) + 'px', top: (ins.t + vh0 - vh + 6) + 'px', width: ps + 'px', height: ps + 'px', right: 'auto', fontSize: Math.round(ps * 0.38) + 'px' }
    : (() => { const r = stageEl.getBoundingClientRect(); return { left: (low ? ins.l + usable / 2 - ps / 2 : r.right - ps - 10) + 'px', top: (low ? ins.t + vh0 - ps - 8 : r.top + r.height * 0.2) + 'px', width: ps + 'px', height: ps + 'px', right: 'auto', fontSize: Math.round(ps * 0.38) + 'px' }; })());
  document.documentElement.style.setProperty('--appH', appH + 'px');
  fitCanvas();
}
if (IS_MOBILE) { layoutTouch(); addEventListener('resize', layoutTouch); if (window.visualViewport) { visualViewport.addEventListener('resize', layoutTouch); visualViewport.addEventListener('scroll', layoutTouch); } addEventListener('orientationchange', () => setTimeout(layoutTouch, 200)); }
// a menu taller (or wider) than the game screen is scaled down to fit, so nothing is ever cut off
function fitOverlay() {
  const panel = ov.querySelector(':scope > .panel'); if (!panel || ov.hidden) return;
  panel.style.zoom = ''; panel.style.transform = '';
  const cs = getComputedStyle(ov), availH = ov.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), availW = ov.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const k = Math.min(1, availH / panel.scrollHeight, availW / panel.scrollWidth); if (k >= 0.999) return;
  if ('zoom' in panel.style) panel.style.zoom = k.toFixed(3); else { panel.style.transformOrigin = 'top center'; panel.style.transform = `scale(${k.toFixed(3)})`; }
}
new MutationObserver(() => requestAnimationFrame(fitOverlay)).observe(ov, { childList: true });
addEventListener('resize', () => requestAnimationFrame(fitOverlay));
const TOUCH_KEYS = ['left', 'right', 'up', 'down', 'lp', 'hp', 'lk', 'hk', 'sp'];
const TOUCH_MAIN = { 'lp+hp': ['GRAB', 'つかみ'] }; // (a button whose big text is a word, not a key: it follows the language too)
const TOUCH_LABELS = { lp: ['Light P', '弱P'], hp: ['Heavy P', '強P'], sp: ['Super', '超必'], lk: ['Low K', '下段K'], hk: ['Mid K', '中段K'], 'lp+hp': ['U + I', 'U+I'] }; // (the small label under each touch button)
let touchLang = '';
let lastMenuView = null;
function updateTouchUI() { // shown only on a phone or tablet, during play (not in menus or pauses); watching samples or CPU vs CPU, only the pause button (the way back to the menu)
  const show = IS_MOBILE && game.mode === 'fight' && !game.paused && !game.netMenu && drawer.hidden, viewOnly = !!(game.demo || game.watch || (game.tutorial && TUT.mode === 'preview'));
  touchUI.classList.toggle('tutprev', !!game.tutorial);
  if (touchUI.classList.contains('viewonly') !== viewOnly) { touchUI.classList.toggle('viewonly', viewOnly); if (viewOnly) for (const k of TOUCH_KEYS) keys.delete(MAPS.p1[k]); }
  if (touchUI.hidden === show) { touchUI.hidden = !show; if (!show) for (const k of TOUCH_KEYS) keys.delete(MAPS.p1[k]); }
  if (show && touchLang !== game.lang) { touchLang = game.lang; for (const b of document.querySelectorAll('#tbtns button')) { const t = TOUCH_LABELS[b.dataset.k], sm = b.querySelector('small'); if (t && sm) sm.textContent = L(t[0], t[1]); const m = TOUCH_MAIN[b.dataset.k]; if (m) { b.firstChild.nodeValue = L(m[0], m[1]); b.style.fontSize = Math.round(parseFloat(b.style.height || b.offsetWidth) * (game.lang === 'ja' ? 0.28 : 0.26)) + 'px'; } } }
  if (IS_MOBILE) { const mv = game.mode === 'menu' || game.mode === 'online' || game.mode === 'select'; if (mv !== lastMenuView) { lastMenuView = mv; layoutTouch(); requestAnimationFrame(fitOverlay); } }
  const portrait = IS_MOBILE && innerHeight > innerWidth;
  if (rotUI.hidden === portrait) { rotUI.hidden = !portrait; if (portrait && game.mode === 'fight' && !game.paused && !NET.on && !game.demo) togglePause(true); } // turned upright mid-fight: pause
  if (portrait) { const ja = game.lang === 'ja'; document.getElementById('rotTxt').textContent = ja ? '画面を横向きにしてください' : 'Turn your device sideways to play'; document.getElementById('rotSub').textContent = ja ? 'Shadow ✕ Qi は横画面でプレイします' : 'Shadow ✕ Qi plays in landscape'; }
}
updateTouchUI();
// training: the 技表 over the game (L), three tabs (C, or tap them): 技 — your moves one at a time, name and command (from the move list);
// コンボ — your sample combos, their keys in order; 相手 — the dummy's commands, with ▶ to have it do one again and again (punish training).
// ◀ ▶ or , . step through the tab; B plays or stops the dummy's command, − = change how often
document.querySelectorAll('.card .scroll').forEach(d => { const c = d.querySelector('tbody td'); if (c && /^\d+\./.test(c.textContent.trim())) d.classList.add('combo'); });
const tlistUI = document.getElementById('tlist'); let tlistCh = '', tlistKey = '', tlistMoves = [], tlistIdx = 0, tcomboIdx = 0;
const TL_TABS = ['moves', 'combos', 'opp'];
function moveListOf(ch) {
  const card = document.querySelector(`article.card[data-tab="${ch}"][data-lang="${game.lang}"]`); if (!card) return [];
  const out = []; let parent = null;
  card.querySelectorAll('.scroll:not(.combo):not([data-form]) table tbody tr').forEach(tr => {
    const td = tr.querySelectorAll('td'); if (td.length < 2) return;
    const name = [...td[0].childNodes].filter(n => !(n.nodeType === 1 && (n.tagName === 'SMALL' || n.tagName === 'SPAN'))).map(n => n.textContent).join('').trim();
    const cmd = td[td.length - 1].textContent.trim();
    if (tr.classList.contains('sub') && parent) out.push({ name, cmd: `${parent.cmd}, ${cmd}` }); // a follow-up: the move it follows, then its button
    else { parent = { name, cmd }; out.push(parent); }
  });
  const at = out.findIndex(m => /[→←]/.test(m.cmd)); // (his strings go after the basic attacks, before the techniques)
  const strs = (stringsOf(ch) || []).filter(s => !out.some(m => m.cmd === s.cmd)).map(s => ({ name: L(s.label, '連続技'), cmd: s.cmd }));
  out.splice(at < 0 ? out.length : at, 0, ...strs);
  return out;
}
const comboListOf = ch => (COMBO_SET[ch] || []).map(d => ({ name: L(d.name, (d.ja || JA_DEMO[d.name] || {}).n || d.name), keys: d.steps.map(s => s.key === 'W' || s.key === 'Jump' ? L('Jump', 'ジャンプ') : s.key.replace(/\(in air\) ?/, '')) })); // (a jump: a word, not the hidden key W) // (the same combos as the sample combos)
function stepMoveList(d) {
  const tab = game.listTab || 'moves', n = tab === 'combos' ? comboListOf(fighters[0].key).length : tab === 'opp' ? repMoves.length : tlistMoves.length; if (!n) return;
  if (tab === 'combos') tcomboIdx = (tcomboIdx + d + n) % n; else if (tab === 'opp') { game.repIdx = ((game.repIdx || 0) + d + n) % n; setRepeat(); } else tlistIdx = (tlistIdx + d + n) % n;
  sfx('select'); updateMoveList();
}
function stepTab(t) { game.listTab = t || TL_TABS[(TL_TABS.indexOf(game.listTab || 'moves') + 1) % TL_TABS.length]; sfx('select'); updateMoveList(); }
tlistUI.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); e.stopPropagation();
  if (b.dataset.tab) stepTab(b.dataset.tab); else if (b.dataset.play) toggleRepeat(); else if (b.dataset.e) stepEvery(+b.dataset.e); else stepMoveList(+b.dataset.m); });
function updateMoveList() {
  const show = !!game.moveList && game.mode === 'fight' && game.training && !game.demo && !game.tutorial && !game.paused && drawer.hidden;
  if (tlistUI.hidden === show) tlistUI.hidden = !show;
  if (!show) return;
  const ch = fighters[0] ? fighters[0].key : game.p1Char, dch = fighters[1] ? fighters[1].key : game.p2Char, tab = game.listTab || 'moves';
  if (ch + '/' + dch !== tlistCh) { tlistCh = ch + '/' + dch; tlistIdx = 0; tcomboIdx = 0; tlistKey = ''; }
  const opp = repMovesFor(dch);
  const key = [ch, dch, game.lang, tab, tlistIdx, tcomboIdx, game.repIdx, game.repeatOn, game.repEvery].join('|'); if (key === tlistKey) return; tlistKey = key;
  const esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]), chips = ks => `<div class="tk">${ks.map(k => `<span>${esc(k)}</span>`).join('<i>›</i>')}</div>`;
  const TAB = { moves: L('Moves', '技'), combos: L('Combos', 'コンボ'), opp: L('Opponent', '相手') };
  const tabs = `<div class="ttabs">${TL_TABS.map(t => `<button data-tab="${t}"${t === tab ? ' class="on"' : ''}>${TAB[t]}</button>`).join('')}${IS_MOBILE ? '' : '<small>C</small>'}</div>`;
  let body = '';
  if (tab === 'combos') { const list = comboListOf(ch), c = list[tcomboIdx]; body = c ? `<b>${esc(c.name)}</b> <small>${tcomboIdx + 1}/${list.length}</small>${chips(c.keys)}` : ''; }
  else if (tab === 'opp') {
    const m = opp[game.repIdx || 0], shown = c => L(c, c.replace('ジャンプ、', 'ジャンプ、続けて ').replace(', then ', '、続けて ').replace(' then ', ' から ').replace(' (hold)', '（長押し）'));
    body = m ? `<small>${esc(nm(CHARS[dch]))} ${(game.repIdx || 0) + 1}/${opp.length}${IS_MOBILE ? '' : ` · ${L('B play / stop, − = how often', 'B 再生・停止、− = 間隔')}`}</small>${m.name ? `<b>${esc(m.name)}</b>` : ''}`
      + `<div class="trow">${chips(shown(m.label).split(/、続けて | から |, then | then |, /))}<button class="tplay${game.repeatOn ? ' on' : ''}" data-play="1" aria-label="${game.repeatOn ? L('Stop', '停止') : L('Play: the dummy repeats it', '再生：ダミーが繰り返す')}">${game.repeatOn ? '■' : '▶'}</button>`
      + `<span class="tev"><button data-e="-1" aria-label="${L('Shorter interval', '間隔を短く')}">−</button>${L(`every ${game.repEvery || 1.5} s`, `${game.repEvery || 1.5}秒ごと`)}<button data-e="1" aria-label="${L('Longer interval', '間隔を長く')}">+</button></span></div>` : '';
  } else { tlistMoves = moveListOf(ch); const m = tlistMoves[tlistIdx]; body = m ? `<b>${esc(m.name)}</b><div class="tc">${esc(m.cmd)}</div><small>${tlistIdx + 1}/${tlistMoves.length}</small>` : ''; }
  tlistUI.innerHTML = `<button data-m="-1" aria-label="${L('Previous', '前へ')}">◀</button><div class="tm">${tabs}${body}</div><button data-m="1" aria-label="${L('Next', '次へ')}">▶</button>`;
}
requestAnimationFrame(loop);
