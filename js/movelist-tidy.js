'use strict';
/* ================= a readable move list (1.7.23, owner: "the command list is a mess") =================
   Runs over the cards after they are written (js/movelist/*.js), in both languages. It keeps every move and every word, but:
   - the command comes first, then the name, its height and tags, and ONE short line of what it does;
   - moves are grouped: normals, air, specials, supers and power-up, throw and guard dash;
   - frame numbers and long explanations are hidden until "詳しい説明 / Details" is pressed; old version numbers are removed. */
(function () {
  const css = `.card.tidy tbody tr:not(.sec){display:flex;gap:10px;align-items:flex-start}
  .card.tidy tbody tr.cols{display:grid;gap:0;grid-template-columns:104px 82px minmax(0,1fr);column-gap:8px;align-items:start}
  .card.tidy tbody tr:not(.sec):not(.cols)>td:last-child{order:-1;flex:0 0 104px;white-space:normal;text-align:left} .card.tidy tbody tr:not(.sec):not(.cols)>td:first-child{flex:1;min-width:0}
  .card.tidy tbody tr.cols>td:last-child{order:-1;box-sizing:border-box;width:auto;text-align:left;white-space:normal}
  .card.tidy tbody tr.cols>td:first-child{order:1;width:auto;min-width:0}
  .card.tidy td.lab{display:flex;flex-direction:column;gap:3px;align-items:stretch;width:auto;padding-left:0;padding-right:0}
  .card.tidy td.lab>span,.card.tidy .legend>div>span{display:block;margin:0;text-align:center;font-size:10px;font-weight:700;line-height:16px;border-radius:4px;white-space:nowrap;box-sizing:border-box}
  .card.tidy .ht{border:2px solid currentColor;line-height:14px;background:#fff} .card.tidy .ht-h{color:#1d4ed8} .card.tidy .ht-b{color:#15803d} .card.tidy .ht-m{color:#c2410c} .card.tidy .ht-l{color:#7e22ce} .card.tidy .ht-t{color:#6b7280}
  .card.tidy td.lab>.tg.aa,.card.tidy .legend .tg.aa{background:#be123c;color:#fff} .card.tidy td.lab>.tg.arm,.card.tidy .legend .tg.arm{background:#5b4330;color:#fff} .card.tidy td.lab>.tg.inv,.card.tidy .legend .tg.inv{background:#111827;color:#fff;box-shadow:none} .card.tidy td.lab>.tg.can,.card.tidy .legend .tg.can{background:#0f766e;color:#fff}
  .card.tidy td .fv{display:block;margin-top:3px;color:var(--text);opacity:1;font-weight:500;font-size:14px;line-height:1.6}
  .card.tidy .intro span{display:block;margin:3px 0;padding-left:8px;border-left:4px solid;font-size:13px;line-height:1.5} .card.tidy .intro span{color:var(--text);font-size:15px} .card.tidy .intro span{border-color:var(--cc)}
  .card.tidy td.lab>.tg.inv,.card.tidy .legend .tg.inv{outline:1px solid #9ca3af}
  body.mobile .drawer .card.tidy td .fv,body.mobile .drawer .card.tidy .intro{display:block} body.mobile .drawer .card.tidy .legend>div>p{display:block}
  .card.tidy tr.cols.num{grid-template-columns:104px 82px minmax(0,1fr) 248px} .card.tidy td.dm{order:2;width:auto;padding-left:0;padding-right:0}
  .card.tidy td.dm,.card.tidy .dmh{display:grid;grid-template-columns:repeat(4,1fr);column-gap:4px;text-align:center;font-size:13px;font-weight:700;line-height:1.3;word-break:keep-all;color:var(--text);opacity:1} .card.tidy td.dm i{display:none;font-style:normal;font-weight:400;font-size:10px}
  .card.tidy tr.sec td .dmh{float:right;width:248px;font-size:10px;font-weight:600;align-items:end;opacity:1} .card.tidy td.dm .q{color:#2563eb} .card.tidy td.dm .h{color:#dc2626} @media (prefers-color-scheme:dark){.card.tidy td.dm .q{color:#93c5fd} .card.tidy td.dm .h{color:#fca5a5}}
  @media (max-width:640px){.card.tidy tr.cols.num{grid-template-columns:104px 82px minmax(0,1fr)} .card.tidy td.dm{grid-column:1/-1;order:3;border-top:0;padding-top:0} .card.tidy td.dm i{display:block} .card.tidy tr.sec td .dmh{display:none}}
  body.mobile .drawer .card.tidy tr.cols.num{grid-template-columns:104px 82px minmax(0,1fr)} body.mobile .drawer .card.tidy td.dm{grid-column:1/-1;order:3;padding-top:0} body.mobile .drawer .card.tidy td.dm i{display:block} body.mobile .drawer .card.tidy tr.sec td .dmh{display:none}
  .card.tidy td.lab>.tg.brk,.card.tidy .legend .tg.brk{background:#b45309;color:#fff}
  .card.tidy td.lab>.tg.prj,.card.tidy .legend .tg.prj{background:#0369a1;color:#fff}
  .card.tidy .tg.jmp,.card.tidy .tg.dck,.card.tidy .tg.stp{background:#0f766e!important;color:#fff!important}
  .card.tidy .tg.fst{background:#a16207!important;color:#fff!important}
  .card.tidy .legend{border:1px solid currentColor;border-radius:8px;padding:6px 10px;margin:6px 0 10px;font-size:12px}
  .card.tidy .legend>b{display:block;margin-bottom:4px}
  .card.tidy .legend>div{display:grid;grid-template-columns:82px minmax(0,1fr);column-gap:8px;align-items:start;margin:3px 0}
  .card.tidy tr.sec td,.card.tidy tr.sec td b{color:var(--cc);border-bottom-color:var(--cc);opacity:1} .card.tidy tr.sec td .more{color:var(--text)}
  .card.tidy tr.cols>td:last-child{border-left:4px solid var(--cc)} .card.tidy .legend{border-color:var(--cc)}
  .card.tidy tr.sec td .more{font-weight:400;font-size:12px;line-height:1.5}
  .card.tidy tr.sec td{font-weight:800;font-size:13px;padding:12px 6px 4px;border-bottom:2px solid currentColor;opacity:.85}
  .card.tidy .more{display:none;opacity:.75;margin-top:2px} .card.tidy.full .more{display:block}
  .card.tidy .notes{display:none} .card.tidy.full .notes{display:block}
  .card.tidy .tidybtn{margin:4px 0 8px;padding:6px 12px;border-radius:8px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer}`;
  document.head.insertAdjacentHTML('beforeend', `<style id="tidycss">${css}</style>`);
  const HT = /^\s*(HIGH \(head\)|HIGH \(body\)|High|Mid|Low|上段（頭）|上段（胴）|上段|中段|下段)([^.。]*?(\d+ ?hits?|\d+ヒット))?[.。]\s*/i;
  const NUM = /\d+ ?F\b|\d+F|フレ|guard|ガード(時|[−+±\-]|：)|on hit|ヒット[：:+−]|damage|ダメージ|px|v1\.\d/i;
  const clean = s => s.replace(/\s*[（(]v?1\.\d+\.\d+[^）)]*[）)]/g, '').replace(/\bv?1\.\d+\.\d+[:：,、]?\s*/g, '');
  const SEC = { n: ['Normals', '通常技'], a: ['Jump attacks and air moves', '空中の技'], s: ['Special moves', '必殺技'], v: ['Supers and power-up', '超必殺技・パワーアップ'], o: ['Throw and guard dash', '投げ・ガードダッシュ'] };
  /* ---- labels in their own column, what each label means, and a playful line per move (1.7.23) ---- */
  const HEAD = { h: ['HIGH (head)', '上段（頭）', 'At face height. Block it standing; duck and it misses.', '顔の高さ。立ちガードできる。しゃがめば空振りする。'],
    b: ['HIGH (body)', '上段（胴）', 'At chest or belly height. Block it standing or crouching; ducking alone does not avoid it.', '胸やお腹の高さ。立ちでもしゃがみでもガードできる。しゃがむだけでは避けられない。'],
    m: ['Mid', '中段', 'Comes from above. Block it standing; a crouching guard fails.', '上から来る。立ってガード。しゃがみガードは通り抜ける。'],
    l: ['Low', '下段', 'At your feet. Block it crouching.', '足元を狙う。しゃがんでガード。'],
    t: ['Throw', '投げ', 'A grab. Guarding standing does not stop it; crouch, jump or stay out of reach.', 'つかみ。立ちガードでは防げない。しゃがむか、ジャンプするか、離れて避ける。'] };
  const TAG = { arm: ['Takes one hit and keeps going (you still lose health).', '一発なら殴られても技が止まらない（ダメージは受ける）。'],
    inv: ['Strikes pass through for part of the move.', '技の一部で、打撃がすり抜ける。'],
    aa: ['Good against someone jumping in.', '飛び込んでくる相手を落とすのが得意。'],
    brk: ['Smashes through armor. Very fast, but very slow to recover.', 'アーマーごと叩き割る。出はとても速いが、その後のすきがとても大きい。'],
    prj: ['A shot or a thrown thing: it hits from a distance. Jump over it or guard it.', '撃つ技・投げつける技。離れていても当たる。ジャンプで越えるか、ガードする。'],
    jmp: ['Avoid it by jumping over the attacker and landing behind. A jump on the spot does not help. Guarding works too.', '前へ跳んで、相手の後ろへ抜ければ当たらない。その場のジャンプではだめ。ガードもできる。'],
    dck: ['It flies at head height: keep crouching until it is over, or jump over the attacker. Guarding works too.', '頭の高さを飛ぶ。終わるまでしゃがみ続けるか、相手を跳び越す。ガードもできる。'],
    stp: ['It only falls on the lit spot: dash out of it and stay out. Guarding works too, except against Grand Opus.', '光った場所だけに落ちる。ダッシュで外へ出て、戻らないこと。ガードもできる（大いなる業だけはガード不能）。'],
    fst: ['Only goes on if its first hit lands. Guarded (−46) or missed, it stops at once and the user is wide open.', '最初の一撃が当たった時だけ続く。ガードされる（−46）か外れると、そこで終わって大きなすき。'],
    can: ['Press ↓ to stop the move partway.', '途中で↓を押すと技を中断できる。'] };
  const OWN = { mirai: { inv: [' Mirai’s air attacks are like this. Anti-air and armored moves still catch her.', 'ミライの空中攻撃もこれ。対空技とアーマー技は当たる。'] } };
  const BADGE = { aa: ['Anti-air', '対空'], arm: ['Armor', 'アーマー'], inv: ['Invincible', '無敵'], can: ['Cancel', 'キャンセル可'], brk: ['Armor break', '対アーマー'], prj: ['Projectile', '飛び道具'], jmp: ['Jump over', '跳び越す'], dck: ['Crouch', 'しゃがむ'], stp: ['Leave the mark', '印から出る'], fst: ['First hit decides', '初撃しだい'] };
  const BRK = { brawler: ['ffJ'], psychic: ['ffU'], kappa: ['ffI'], gunman: ['bbI'], salary: ['ffK', 'angel:ffI', 'devil:ffI'], alchemist: ['bbI'], tamer: ['ffK'], miles: ['ffK'], kanade: ['bbK'], kourai: ['bbK'] }; // (js/armor-break.js)
  // shots and thrown things: what the damage run saw as a projectile (6th number of js/move-damage.js), plus those the engine hits with a box of its own; minus Lyra's spells that appear on the spot
  const PRJ = { ninja: ['air:ffU'], psychic: ['bbO', 'air:ffU'], gunman: ['bbO', 'ffO'], alchemist: ['air:ffU'], mirai: ['bbO'] }, NOPRJ = { psychic: ['bbJ', 'bbK', 'ffI', 'ffJ'] };
  const DM = [['Hit / counter', 'Guarded', 'Guard meter', 'Their MP: hit / guard'], ['命中・<wbr>カウンター', 'ガード時', 'ガード<wbr>ゲージ', '相手のMP<br>命中/ガード']];
  const norm = x => x.replace(/(Punch ?\+ ?Kick|パンチ ?[+＋] ?キック|P ?[+＋] ?K(?![a-z]))/g, 'O').replace(/O ?\/ ?O\b/g, 'O').trim();
  const AIR = /\(in air\)|\(air\)|（空中）|（?空中）?で?\s*[：:]?|in the air\s*[:：]?|in air\s*[:：]?|^air\s/i;
  const code = cmd => { let x = norm(cmd); const air = AIR.test(x); x = x.replace(AIR, '').trim(); const m = x.match(/^(→ → \+ |← ← \+ |← → \+ |↓ \+ )?([UIJK])$/); if (!m) return null; const d = m[1] || ''; return (air ? 'air:' : '') + (d[0] === '↓' ? 'd' : d.startsWith('→') ? 'ff' : d.startsWith('← ←') ? 'bb' : d.startsWith('← →') ? 'bf' : '') + m[2]; };
  // a command as a key: 'U,U,K', 'ffU', 'air:bbK', 'dO' (used by the damage table, js/move-damage.js, and by tools/qa/move-damage.js that measures it)
  const mdCode = window.mdCode = cmd => { let x = norm(cmd); const air = AIR.test(x); x = x.replace(AIR, '').trim().replace(/^[:：]\s*/, ''); if (/^U ?\+ ?I( ?\/ ?L)?$/.test(x)) return 'G';
    if (/^[UIJK]( [UIJK])+$/.test(x)) x = x.length === 3 && !/^(.) \1$/.test(x) ? '' : x.split(' ').join(', ');
    const r = x.split(/\s*,\s*/).map(y => { const m = y.match(/^(→ → \+ |← ← \+ |← → \+ |↓ \+ )?([UIJKO])$/); if (!m) return null; const d = m[1] || ''; return (d[0] === '↓' ? 'd' : d.startsWith('→') ? 'ff' : d.startsWith('← ←') ? 'bb' : d.startsWith('← →') ? 'bf' : '') + m[2]; });
    return r.every(Boolean) && r.length < 9 ? (air ? 'air:' : '') + r.join(',') : null; };
  const formOf = tr => { const b = tr.closest('[data-form]'); return b ? b.dataset.form + ':' : ''; }; // (Tanaka's possessed forms have tables of their own: 'angel:ffU')
  const mdRow = window.mdRow = tr => { const F = formOf(tr), c0 = mdCode(tr.lastElementChild.textContent.trim()), c = c0 && F ? F + c0 : c0; if (F) return c; return c && !c.startsWith('air:') && [...tr.children[0].querySelectorAll('small')].some(s => /^(In the air|空中で)/.test(s.textContent.trim())) ? 'air:' + c : c; }; // (Lyra's air rows say it in the text, not in the command)
  const clsOf = t => /頭|head/i.test(t) ? 'h' : /胴|body/i.test(t) ? 'b' : /中段|^Mid/i.test(t) ? 'm' : /下段|^Low/i.test(t) ? 'l' : /上段|^High/i.test(t) ? 'H' : '';
  // short intros, the same shape for all 13 (owner: the long ones were hard to read): look / how to play / special rule, one line each, in three colours
  const INTRO = {
    ninja: [['A ninja who fights as the twelve zodiac animals.', 'Short, quick blows and dashes across the screen.', 'Each technique calls up its animal.'], ['十二支の動物になりきって戦う忍者。', '短く速い打撃と、画面を駆ける突進。', '技を出すと、その動物がふわっと現れる。']],
    brawler: [['A big-hearted brawler who fights with qi.', 'Heavy stomping steps, palms and fists.', 'He throws blue balls of qi from his hands.'], ['気を使う、熱血の拳士。', 'どすんと踏み込んで、掌と拳で打つ。', '手から青い気の玉を撃つ。']],
    staff: [['A kung fu fighter with a very long pole.', 'She pokes, sweeps and whirls it like a windmill.', 'Both ends of the stick get used.'], ['長い棍を操るカンフー使い。', '突いて、払って、風車みたいに回す。', '棒は先もお尻も使う。']],
    psychic: [['A quiet sage who floats just above the floor.', 'She never punches: magic circles and crystals do it.', 'Every spell comes out of her long staff.'], ['地面から少し浮いた、静かな賢者。', '拳は使わず、魔法陣と水晶で戦う。', '術はすべて長い杖から出る。']],
    paladin: [['A huge knight in full armour.', 'A shield in one arm, a big sword in the other hand.', 'A dome of light protects him from every side.'], ['全身鎧の大きな聖騎士。', '片腕に盾、片手に大剣。', '光のドームで全方向から身を守る。']],
    kappa: [['A stooping kappa with a shell and a water dish.', 'Claws, beak, belly slides and splashes of water.', 'No kicks at all.'], ['甲羅と頭のお皿の、猫背のカッパ。', '爪とくちばし、腹すべりと水しぶき。', '蹴りは一つもない。']],
    gunman: [['A gunslinger with a wide hat and two revolvers.', 'Every attack is a shot: no punches, no kicks.', 'She rolls, slides and shoots in midair.'], ['つば広帽と二丁拳銃のガンマン。', '攻撃は全部射撃。パンチもキックもない。', '転がって、滑って、跳びながら撃つ。']],
    salary: [['An office worker with a tie and a briefcase.', 'Cards, staplers and paperwork are his weapons.', 'A tiny angel and devil sit on his shoulders.'], ['ネクタイとカバンの会社員。', '名刺、ホッチキス、書類で戦う。', '両肩に小さな天使と悪魔がいる。']],
    kagu: [['A wandering swordsman with a burning blade.', 'Every attack is a sword cut.', 'Land 5 hits and the blade catches fire: the next cut is stronger.'],
      ['燃える刀を持つ、流浪の剣士。', '攻撃はすべて刀。', '5回当てると刀が燃え、次の一太刀が強くなる。']],
    mirai: [['A gadget girl with spring fists and jet boots.', '→ → rushes in on jets, ← ← uses a gadget.', 'Her air attacks are invincible, but anti-air and armor beat them.'],
      ['バネの拳とジェット靴のガジェット少女。', '→→はジェットで突っ込み、←←は道具を使う。', '空中の攻撃は無敵。対空技とアーマー技には負ける。']],
    tamer: [['A boy with a stone spear and three animal friends.', 'Don the mammoth, Garu the tiger, Sora the eagle.', 'The animals appear only while their move is out.'],
      ['石の槍の少年と、3匹の仲間。', 'マンモスのドン、虎のガル、ワシのソラ。', '仲間は、その技を出している間だけ現れる。']],
    miles: [['A runner who fights only with his legs.', 'Everything starts fast and recovers slowly.', 'He is light: he takes more damage than others.'],
      ['脚だけで戦う走り屋。', 'どの技も出は速く、戻りは遅い。', '体は軽く、受けるダメージは大きめ。']],
    kourai: [['A big man with a golden thunder dragon.', 'He punches and kicks close up; the dragon strikes from circles.', 'For one bar it carries them up into the sky.'],
      ['黄金の雷竜を従える、コートの大男。', '近くでは拳と蹴り、離れたら魔法陣の竜が攻撃。', '1ゲージで、昇る龍が相手を空へ運ぶ。']],
    kanade: [['A guitarist with a whole band made of light.', 'Drums hit high, guitar the body, bass low, piano from above.', 'His singer can put you to sleep.'],
      ['光のバンド仲間を連れた、ギター弾き。', 'ドラムは頭、ギターは胴、ベースは足元、ピアノは上から。', '歌姫の子守歌を聞くと、眠ってしまう。']],
    alchemist: [['A doctor in a white coat, circled by stones.', 'The stones turn into armour, fists and boots when he attacks.', 'On his order they become a golem.'],
      ['白衣の博士。まわりを石が回っている。', '攻撃すると、石がよろい・拳・靴になる。', '命令すると、石がゴーレムになる。']] };
  function intro(card, ja) {
    const t = INTRO[card.dataset.tab], p = card.querySelector('.blurb'); if (!t || !p) return;
    p.classList.add('intro'); p.innerHTML = t[ja ? 1 : 0].map((x, i) => `<span class="i${i}">${x}</span>`).join('');
  }
  function columns(card, ja) {
    const key = card.dataset.tab, li = ja ? 1 : 0, used = new Set(), dmg = (typeof MOVE_DMG === 'object' && MOVE_DMG[key]) || null, first = new Set();
    const seen = (typeof MOVE_HT === 'object' && MOVE_HT[key]) || {}, fv = (typeof MOVE_FLAVOR === 'object' && MOVE_FLAVOR[key] && MOVE_FLAVOR[key][ja ? 'ja' : 'en']) || {};
    for (const body of card.querySelectorAll('.scroll:not(.combo) tbody')) if (!/^\d+\./.test((body.querySelector('tr:not(.sec) td') || body).textContent.trim())) for (const tr of body.children) {
      if (tr.classList.contains('sec') || tr.children.length !== 2 || tr.children[0].tagName === 'TH') continue;
      const td = tr.children[0], cmd = tr.children[1].textContent.trim();
      const name = [...td.childNodes].filter(n => !(n.nodeType === 1 && (n.tagName === 'SMALL' || n.tagName === 'SPAN'))).map(n => n.textContent).join('').trim();
      const lab = document.createElement('td'); lab.className = 'lab';
      const chip = td.querySelector(':scope > .ht'), said = chip ? chip.textContent : '', obs = formOf(tr) ? '' : seen[code(cmd)];
      const extra = td.querySelector('.tg.ovh, .tg.low'), alt = extra ? (extra.classList.contains('ovh') ? 'm' : 'l') : ''; if (extra) extra.remove();
      let c = clsOf(said) || alt; if (c === 'H') c = obs === 'b' ? 'b' : 'h'; if (!c) c = /^U ?\+ ?I$/.test(cmd) || /^(Hell Chain|地獄の鎖)$/.test(name) ? 't' : obs || '';
      if (mdCode(cmd) === 'dO') c = 'b'; // (the Guard Dash: a body blow for everyone, guarded standing or crouching)
      if (chip) chip.remove();
      if (c) { used.add(c); const hits = said.split('·')[1]; lab.insertAdjacentHTML('beforeend', `<span class="ht ht-${c}">${HEAD[c][li]}</span>` + (hits ? `<span>${hits.trim()}</span>` : '')); }
      for (const g of td.querySelectorAll('.tg')) { const k = Object.keys(TAG).find(n => g.classList.contains(n)); if (k) used.add(k); lab.appendChild(g); }
      const ck = mdRow(tr), again = !ck || first.has(ck); if (ck) first.add(ck);
      if (!again && (BRK[key] || []).includes(ck)) { used.add('brk'); lab.insertAdjacentHTML('beforeend', `<span class="tg brk">${BADGE.brk[li]}</span>`); }
      const shots = key === 'gunman' && /^(in the air|空中)/i.test(cmd); // (her air shots share one row)
      if (shots || (!again && !(NOPRJ[key] || []).includes(ck) && ((dmg && dmg[ck] && dmg[ck][5]) || (PRJ[key] || []).includes(ck)))) { used.add('prj'); lab.insertAdjacentHTML('beforeend', `<span class="tg prj">${BADGE.prj[li]}</span>`); }
      tr.insertBefore(lab, tr.children[1]); tr.classList.add('cols');
      const D = dmg && !again && !tr.classList.contains('sub') && dmg[ck]; // (a follow-up that shares its button with a normal has no numbers of its own here)
      if (D) { const v = [D[0], D[1] < 0 ? '–' : D[1], D[2] ? '−' + D[2] : '0', '+' + Math.round(D[3]) + (D[1] < 0 ? '' : ' / +' + Math.round(D[4]))], e = document.createElement('td'); e.className = 'dm';
        e.innerHTML = v.map((x, i) => `<span class="${['h', 'g', 'g', 'q'][i]}"><i>${DM[li][i]}</i>${x}</span>`).join(''); tr.insertBefore(e, tr.lastElementChild); tr.classList.add('num'); }
      const line = fv[norm(cmd) + '|' + norm(name)];
      if (line) { const e = document.createElement('small'); e.className = 'fv'; e.textContent = line; const what = td.querySelector(':scope > small:not(.more)'); if (what) what.classList.add('more'); if (what) what.before(e); else td.appendChild(e); } // (the visible line says what it looks like; what it is for stays under Details)
    }
    if (!used.size) return;
    const box = document.createElement('div'); box.className = 'legend'; box.innerHTML = `<b>${ja ? 'ラベルの意味' : 'What the labels mean'}</b>`;
    for (const k of ['h', 'b', 'm', 'l', 't', 'aa', 'arm', 'inv', 'can', 'brk', 'prj', 'jmp', 'dck', 'stp', 'fst']) {
      if (!used.has(k)) continue;
      const own = OWN[key] && OWN[key][k], row = document.createElement('div');
      const badge = HEAD[k] ? `<span class="ht ht-${k}">${HEAD[k][li]}</span>` : `<span class="tg ${k}">${BADGE[k][li]}</span>`;
      row.innerHTML = `${badge}<p style="margin:0">${(HEAD[k] ? HEAD[k][2 + li] : TAG[k][li]) + (own ? own[li] : '')}</p>`; box.appendChild(row);
    }
    if (dmg) { for (const td of card.querySelectorAll('tr.sec td')) if (td.parentNode.nextElementSibling && td.parentNode.nextElementSibling.classList.contains('cols')) td.insertAdjacentHTML('afterbegin', `<span class="dmh">${DM[li].map(x => `<span>${x}</span>`).join('')}</span>`);
      box.insertAdjacentHTML('beforeend', `<p style="margin:8px 0 0">${ja ? '<b>数字の見方</b>（立っている相手に全段当てたときの合計）：<b>命中・カウンター</b>＝ガードされずに当たったダメージ。カウンターでもダメージは同じで、のけぞりが長くなる。<b>ガード時</b>＝ガードの上から削るダメージ（–はガードできない技）。<b>ガードゲージ</b>＝削る量（満タン100、投げは当たると削る）。<b>相手のMP</b>＝当てた／ガードされたときに相手がもらう量（1本100）。' : '<b>The numbers</b> (whole move, every blow landing on a standing opponent): <b>Hit / counter</b> = damage when it is not guarded; a counter hit does the same damage but stuns longer. <b>Guarded</b> = damage through a guard (– = cannot be guarded). <b>Guard meter</b> = how much it takes away (full = 100; a throw takes it when it lands). <b>Their MP</b> = what the opponent gets when hit / when guarding (one bar = 100).'}</p>`); }
    (card.querySelector('.tidybtn') || card.querySelector('h2')).after(box);
  }
  const group = (tr, cmd) => tr.classList.contains('super') || /Punch ?\+ ?Kick|パンチ ?\+ ?キック|P ?\+ ?K/.test(cmd) && !/↓/.test(cmd) ? 'v'
    : /↓ ?\+ ?(Punch|P ?\+|パンチ)|^U ?\+ ?I$/.test(cmd) ? 'o' : /in (the )?air|空中/i.test(cmd) ? 'a' : /[→←]/.test(cmd) ? 's' : 'n';
  for (const card of document.querySelectorAll('article.card[data-lang]')) {
    const ja = card.dataset.lang === 'ja', li = ja ? 1 : 0; card.classList.add('tidy');
    for (const el of card.querySelectorAll('.blurb, p.note, td small, h3')) if (!el.querySelector('*')) el.textContent = clean(el.textContent);
    for (const p of card.querySelectorAll('p.note')) p.classList.add('notes');
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'tidybtn';
    const label = () => { btn.textContent = card.classList.contains('full') ? (ja ? '詳しい説明を隠す' : 'Hide details') : (ja ? '詳しい説明と数値を表示' : 'Show details and frame numbers'); };
    btn.addEventListener('click', () => { card.classList.toggle('full'); label(); }); label();
    (card.querySelector('.blurb') || card.querySelector('h2')).after(btn);
    for (const body of card.querySelectorAll('.scroll:not(.combo) tbody')) {
      const rows = [...body.children].filter(tr => tr.children.length >= 2);
      if (!rows.length || /^\d+\./.test(rows[0].children[0].textContent.trim())) continue;
      for (const tr of rows) {
        const td = tr.children[0], small = td.querySelector(':scope > small'); if (!small) continue;
        let text = clean(small.textContent).trim(); const m = text.match(HT);
        if (m) { text = text.slice(m[0].length); small.insertAdjacentHTML('beforebegin', `<span class="ht">${m[1]}${m[3] ? ' · ' + m[3] : ''}</span>`); }
        const parts = text.replace(ja ? /。/g : /([.!?])\s+(?=[A-Z"(←→↓])/g, ja ? '。\n' : '$1\n').split('\n').map(s => s.trim()).filter(Boolean);
        const i = parts.findIndex(s => !NUM.test(s) && s.length <= (ja ? 90 : 170));
        small.textContent = i >= 0 ? parts[i] : '';
        const rest = parts.filter((_, k) => k !== i).join(ja ? '' : ' ');
        if (rest) { const more = document.createElement('small'); more.className = 'more'; more.textContent = rest; td.appendChild(more); }
      }
      // a table with its own headings keeps its order; a heading that is really a long instruction is cut to one line (the rest under Details)
      const heads = [...body.children].filter(tr => tr.children.length === 1 && tr.querySelector('b'));
      for (const tr of heads) {
        tr.classList.add('sec'); const td = tr.children[0], full = td.textContent.trim(); td.colSpan = 3;
        if (full.length > (ja ? 40 : 90)) { td.innerHTML = `<b>${ja ? 'ゴーレムの追撃：指示のあと U・I・J・K（2回まで）' : 'Golem follow-ups: after an order, press U, I, J or K (up to two)'}</b><small class="more"></small>`; td.querySelector('small').textContent = full; }
      }
      if (heads.length) continue;
      if (rows.length < 8 || card.dataset.tab === 'ctl') continue; // (the string tables are one list already)
      const by = { n: [], a: [], s: [], v: [], o: [] }; let g = 'n';
      for (const tr of rows) { if (!tr.classList.contains('sub')) g = group(tr, tr.children[tr.children.length - 1].textContent.trim()); by[g].push(tr); } // (a follow-up stays under its move)
      for (const k of Object.keys(by)) if (by[k].length) { body.insertAdjacentHTML('beforeend', `<tr class="sec"><td colspan="3">${k === 'v' && ['ninja', 'gunman', 'salary', 'tamer', 'mirai', 'miles', 'kourai'].includes(card.dataset.tab) ? ['Supers', '超必殺技'][li] : SEC[k][li]}</td></tr>`); for (const tr of by[k]) body.appendChild(tr); }
    }
    columns(card, ja); intro(card, ja);
  }
})();
