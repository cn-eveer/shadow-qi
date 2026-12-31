'use strict';
/* ================= Training: the command list (1.8.2, owner: "update the command in training mode") =================
   One list for both the 技 tab (yours) and the 相手 tab (what the dummy repeats). It is read from the game and the move-list cards, so a new move shows up by itself.
   Before: names were paired with the cards by row number, so most of the opponent's names came out in English; air techniques stopped at two; follow-ups and the ten-input routes
   were missing; "U, I" was listed for fighters who no longer have it. TL_ON = false brings the old lists back. Loaded after o-key.js. */
const TL_ON = true;
(function () {
  if (!TL_ON) return;
  const J = (en, ja) => L(en, ja), BT = { U: 'lp', I: 'hp', J: 'lk', K: 'hk' };
  const nameOf = td => [...td.childNodes].filter(n => !(n.nodeType === 1 && (n.tagName === 'SMALL' || n.tagName === 'SPAN'))).map(n => n.textContent).join('').replace(/\s+/g, ' ').trim();
  // a card's command, the way this file writes it: { air, c: '→ → + U' }  (null: not one command)
  function norm(s, name) {
    let c = s.replace(/[＋]/g, '+').replace(/[／]/g, '/').replace(/、/g, ', ').replace(/Punch ?\+ ?Kick|パンチ ?\+ ?キック|P ?\+ ?K(?![a-z])/g, 'O');
    const airRe = /in the air:?|\(in air\)|\(air\)|空中で|（空中）|空中：?/gi, air = airRe.test(c) || /（空中）|\(air\)|\(in air\)/i.test(name || '');
    c = c.replace(airRe, ' ').replace(/→ ?→/g, '→ →').replace(/← ?←/g, '← ←').replace(/← ?→/g, '← →').replace(/ ?\+ ?/g, ' + ').replace(/\s+/g, ' ').trim();
    return { air, c };
  }
  function cards(ch, lang) { // command → the name on that language's card
    const m = new Map(); let runMove = null;
    for (const tr of document.querySelectorAll(`article.card[data-tab="${ch}"][data-lang="${lang}"] .scroll:not(.combo):not([data-form]) tbody tr`)) {
      const td = tr.querySelectorAll('td'); if (td.length < 2) continue;
      const nm = nameOf(td[0]).replace(/^U[,、] ?U → /, ''), kb = [...td[td.length - 1].querySelectorAll('kbd')].map(k => k.textContent.trim());
      let { air, c } = norm(td[td.length - 1].textContent, nm); if (/^[·・]/.test(nm) || /see note|注を参照|after|後に/.test(c) || !c) continue;
      if (/^[UIJK]( [UIJK])+$/.test(c)) c = c.replace(/ /g, ', '); // (keys side by side: a string)
      const k = (air ? 'air ' : '') + c; if (!m.has(k)) m.set(k, nm);
    }
    return m;
  }
  const isCmd = c => /^((→ →|← ←|← →|↓) \+ )?([UIJKO])$/.test(c) || /^↓ \+ (→ →|← ←) \+ [UIJK]$/.test(c);
  const inpOf = c => { const b = c.slice(-1), i = b === 'O' ? { btn: 'hp', sup: true } : { btn: BT[b] }; if (c.includes('→ →')) i.ff = true; if (c.includes('← ←')) i.bb = true; if (c.includes('← →')) i.bf = true; if (c.startsWith('↓')) i.down = true; return i; };
  const NO_UI = ch => typeof NOUI_ON !== 'undefined' && NOUI_ON && !['psychic', 'alchemist'].includes(ch); // (U, I is no string: js/no-ui-string.js)
  const FOLLOW = { // technique → what can be pressed after it, and how the dummy presses it
    ninja: [['→ → + J', ['J', 'U', 'I'], 'chain'], ['→ → + K', ['J', 'K'], 'chain'], ['→ → + I', ['I'], 'chain']],
    miles: [['→ → + K', ['U', 'I', 'J', 'K'], 'utPress']],
    alchemist: [['→ → + J', ['U', 'I', 'J', 'K'], 'gwUp']],
    mirai: [['air → → + U', ['K', 'I'], 'jetF']] };
  const FNAME = { miles: { U: 'Slingshot Knee', I: 'Hairpin Heel', J: 'Skid Trip', K: 'Return Lap' }, alchemist: { U: 'Golem Sky Breaker' }, mirai: { K: 'Jet Landing Axe', I: 'Jet Landing Sweep' } };
  const ORDER = { alchemist: { I: 'Order: Shoulder Break', J: 'Order: Lunge Grab', K: 'Order: Quake Stomp' } };
  const ROUTE = /Sprint Barrage|Spell Route|Lead Storm|Orrery Route|Set List|Thunder Procession/;
  function trainList(ch) {
    const own = cards(ch, game.lang), en = cards(ch, 'en'), out = [], has = new Set(), C = CHARS[ch], ja = game.lang === 'ja';
    const name = k => { const n = own.get(k) || (ja ? '' : en.get(k)); return n || ''; };
    const lab = l => { if (!l) return ''; const n = moveName(l); return ja && n === l && /[A-Za-z]{3,}/.test(l) ? '' : n; };
    const add = (id, cmd, nm, steps, ex) => { if (has.has(id) || !steps) return; has.add(id); out.push({ label: cmd, cmd, name: nm || '', steps, ...(ex || {}) }); };
    const one = c => [S(c, 'start', inpOf(c))], jump = () => S('W', 'jump', { up: true });
    const airCmd = c => J('Jump, ', 'ジャンプ、') + c;
    // normals: standing, crouching
    for (const st of ['s', 'c']) for (const b of 'UIJK') { const kind = BT[b][1], str = BT[b][0] === 'h' ? 1 : 0, mv = normalMove(C, kind, str, st), c = (st === 'c' ? '↓ + ' : '') + b; if (mv) add(c, c, (st === 's' || own.has(c)) && name(c) || lab(mv.label), one(c)); }
    // strings
    const strs = []; for (const s of stringsOf(ch) || []) strs.push([s.cmd, lab(s.label)]);
    for (const k of en.keys()) if (/^(↓ \+ )?[UIJK](, (↓ \+ )?[UIJK])+$/.test(k) && !/^air/.test(k) && k.split(', ').length <= 5) strs.push([k, '']);
    for (const [c, n] of strs) { if (c === 'U, I' && NO_UI(ch)) continue; if (ch === 'alchemist' && !/^U, [UJ]/.test(c)) continue;
      add(c, c, name(c) || n || J('String', '連続技'), c.split(', ').map((q, i) => S(q, i ? 'chain' : 'start', inpOf(q)))); }
    // the ten-input routes
    for (const d of COMBO_SET[ch] || []) if (ROUTE.test(d.name)) add('route', d.steps.map(s => cmdShow(s.key)).join(', '), J(d.name, (d.ja || JA_DEMO[d.name] || {}).n || d.name).replace(/^\d+\.\s/, ''), d.steps, { long: true });
    // ground techniques, supers, the throw
    for (const k of en.keys()) if (isCmd(k) && !/^(↓ \+ )?[UIJK]$/.test(k)) add(k, k, name(k), one(k), /O$/.test(k) ? { sup: true } : k === '↓ + → → + K' ? { own: true } : null); // (own: only works from behind them, so the dummy can't show it)
    if (ch === 'alchemist') for (const [c, d] of [['O', ''], ['← ← + O', '← ← + '], ['→ → + O', '→ → + '], ['↓ + O', '↓ + ']]) if (en.has(d + 'U + J')) add(c, c, name(d + 'U + J'), one(c), { sup: true });
    if (en.has('U + I') || (SPEC[ch] && SPEC[ch].grab)) add('U + I', 'U + I', name('U + I') || J('Throw', 'つかみ技'), [S('U + I', 'near', { btn: 'lp', grab: true, reach: 70 })]);
    // in the air: normals, then techniques and supers
    if (ch !== 'psychic') /* (Lyra's come out in a juggle only) */ for (const b of 'UIJK') { const mv = normalMove(C, BT[b][1], BT[b][0] === 'h' ? 1 : 0, 'j'); add('air ' + b, airCmd(b), name('air ' + b) || lab(AIRN(ch, b) || (mv && mv.label)), [jump(), S(b, 'airAny', { btn: BT[b] })]); }
    const air = [...en.keys()].filter(k => k.startsWith('air ') && isCmd(k.slice(4)) && !/^air [UIJK]$/.test(k)), AT = (SPEC[ch] && SPEC[ch].airTech) || {};
    for (const k of air) add(k, airCmd(k.slice(4)), name(k), [jump(), S(k.slice(4), 'airAny', inpOf(k.slice(4)))], /O$/.test(k) ? { sup: true } : null);
    for (const [q, id] of Object.entries(AT)) { const c = { ff: '→ → + ', bb: '← ← + ', bf: '← → + ' }[q.slice(0, 2)] + { lp: 'U', hp: 'I', lk: 'J', hk: 'K' }[q.slice(2)]; add('air ' + c, airCmd(c), lab((KSEQ[id] || {}).label) || J('Air technique', '空中技'), [jump(), S(c, 'airAny', inpOf(c))]); }
    // what follows a technique
    for (const [c, bs, w] of FOLLOW[ch] || []) for (const b of bs) { const air = c.startsWith('air '), t = air ? c.slice(4) : c, k = t + ', ' + b;
      add(c + b, (air ? airCmd(t) : t) + ', ' + b, name(k) || lab((FNAME[ch] || {})[b]) || lab((ORDER[ch] || {})[b]).replace(/^指示：/, '石人の').replace(/^Order: /, 'Golem '), [...(air ? [S('W', 'jumpUp', { up: true }), S(t, 'airDown', inpOf(t))] : one(t)), S(b, w, { btn: BT[b] })]); }
    // Tanaka possessed: the angel's and the devil's own moves (their tables on the card); the dummy takes the form by itself (js/input-cpu.js)
    for (const [form, call] of ch === 'salary' ? [['angel', '← ← + I'], ['devil', '← ← + K']] : []) for (const tr of document.querySelectorAll(`article.card[data-tab="${ch}"][data-lang="${game.lang}"] [data-form="${form}"] tbody tr`)) {
      if (tr.children.length < 2) continue; const { air, c } = norm(tr.lastElementChild.textContent, ''); if (!isCmd(c)) continue;
      add(form + (air ? 'air ' : '') + c, call + ' → ' + (air ? airCmd(c) : c), J(form === 'angel' ? 'Angel: ' : 'Devil: ', form === 'angel' ? '天使：' : '悪魔：') + nameOf(tr.children[0]), air ? [jump(), S(c, 'airAny', inpOf(c))] : one(c), /O$/.test(c) ? { form, sup: true } : { form }); }
    return out;
  }
  const AIRN = (ch, b) => { const S0 = SPEC[ch], e = S0 && S0.KA && S0.KA[b]; return e && (e.label || e.l); };
  Object.assign(LABEL_JA, { 'Air Catch': 'エアキャッチ', 'Jet Landing Axe': 'ジェットランディングアックス', 'Jet Landing Sweep': 'ジェットランディングスイープ' });
  // the dummy gives up a command that cannot go on (a string that was avoided), instead of standing there
  { const base = Dummy.prototype.repeat; Dummy.prototype.repeat = function (f, frame, o) {
      const s = this.rst; if (s && game.repeat && this.rid === game.repeat.id) { if (game.repeat.steps.length > 5 && s.i < game.repeat.steps.length) this.rt0 = Math.max(this.rt0, frame - 400); // (ten inputs take longer than the usual limit)
        s.idle = s.i > 0 && f.state === 'stand' ? (s.idle || 0) + 1 : 0; if (s.idle > ((game.repeat.steps[s.i] || {}).when === 'gwUp' ? 160 : 45)) { this.rst = null; this.next = frame + game.repeat.every; } }
      return base.apply(this, arguments); }; }
  window.trainList = trainList;
  repList = ch => trainList(ch).filter(m => !m.own);
  moveListOf = ch => trainList(ch).map(m => ({ name: m.name, cmd: m.cmd }));
})();
