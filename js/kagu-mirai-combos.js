'use strict';
/* ================= Kagura and Mirai: more combos for the CPU, some of them also in the sample list (1.8.3, owner: 'add more CPU combos for Mirai and Kagura') =================
   Found by letting the CPU play move sequences in the real loop and keeping those where every blow lands on an opponent who guards the moment they can.
   A route: the first press, then * = jump and press, ^ = the next air attack of the same jump, _ = on the falling target after landing, ~ = as soon as he / she is free, nothing = cancel.
   1 = also a sample. After changing a route run tools/qa/cpu-routes.js and update CPU_OK in js/cpu-combos.js. Loaded after every fighter's file, before cpu-combos.js. */
{ const L = {
  kagu: [
    ['Pillar, wind and grass', '火柱・風・草の太刀', 'K, → → + K, ↓ + I_, U*, K^, ↓ + K_, → → + U', 1],
    ['Pillar and shin reaps', '火柱・脛払いの太刀', 'K, → → + K, ↓ + I_, J*, K^, J_, → → + U_', 0],
    ['Three rising winds', '三度の逆風', '↓ + I, I*, ↓ + I_, U*, K^, ↓ + I_, → → + U', 1],
    ['Two winds and a kesa', '二度の逆風と袈裟', '↓ + I, I*, ↓ + I_, J*, K^, I_, → → + U', 0],
    ['Guard Dash: drawn fire', 'ガードダッシュ・抜き火', '↓ + Punch + Kick, I*, ↓ + I_, K*, I^, → → + U_', 1],
    ['Guard Dash: spark turn', 'ガードダッシュ・火の粉返し', '↓ + Punch + Kick, I*, ↓ + I_, K*, J^, ← ← + K', 1],
    ['Fire Pillar opener', '立ち火柱の先手', '→ → + K, ↓ + I_, U*, I^, J_, K_', 0],
    ['Leaping spark, dripping fire', '飛び火・火垂れ', '← ← + K, ↓ + I_, U*, K^, → → + I', 1],
    ['Leaping spark, fire pillar', '飛び火・立ち火柱', '← ← + K, ↓ + I_, U*, I^, → → + K_', 0],
    ['Kesa, pillar, dripping fire', '袈裟・火柱・火垂れ', 'I, → → + K, ↓ + I_, U*, K^, → → + I', 0],
    ['Shin reap, pillar, creeping fire', '脛薙ぎ・火柱・地這い火', 'J, → → + K, ↓ + I_, U*, I^, → → + J_', 0],
    ['Pillar into Thousand Lanterns', '火柱から千灯万華', 'K, → → + K, ↓ + I_, U*, K^, ← ← + Punch + Kick', 0],
    ['Rising wind into Thousand Lanterns', '逆風から千灯万華', '↓ + I, I*, ↓ + I_, U*, K^, ← ← + Punch + Kick', 0],
    ['Fire Pillar into Thousand Lanterns', '立ち火柱から千灯万華', '→ → + K, ↓ + I_, U*, K^, ← ← + Punch + Kick', 0],
    ['Leaping spark into Thousand Lanterns', '飛び火から千灯万華', '← ← + K, ↓ + I_, U*, K^, ← ← + Punch + Kick', 0],
    ['Kesa into Thousand Lanterns', '袈裟から千灯万華', 'I, → → + K, ↓ + I_, U*, K^, ← ← + Punch + Kick', 0],
    ['Guard Dash into Thousand Lanterns', 'ガードダッシュから千灯万華', '↓ + Punch + Kick, I*, ↓ + I_, K*, ← ← + Punch + Kick', 0],
    ['Guard Dash into Twelve Lanterns', 'ガードダッシュから十二灯', '↓ + Punch + Kick, I*, ↓ + I_, K*, → → + Punch + Kick', 0],
    ['Pillar into Twelve Lanterns', '火柱から十二灯', 'K, → → + K, ↓ + I_, U*, K^, → → + Punch + Kick', 0],
  ],
  mirai: [
    ['Roller Kick, plunge and heels', 'ローラー・急降下・かかと', 'K, → → + K, I^, → → + K, J_, U*', 1],
    ['Roller Kick, double charge', 'ローラー・二段チャージ', 'K, → → + K, K^, → → + K, → → + K_, I^, J^', 0],
    ['Roller Kick, heel, propeller', 'ローラー・かかと・プロペラ', 'K, → → + K, J^, ← ← + K_, U^', 0],
    ['Jet Heel, dive, air catch', 'ジェットヒール・ダイブ・キャッチ', 'J, → → + K, I^, ← ← + K, → → + I, ← ← + I_', 0],
    ['Jet Heel, propeller, late catch', 'ジェットヒール・プロペラ・キャッチ', 'J, ← ← + K, K^, → → + K, I^, ↓ + I_, → → + I*', 0],
    ['Typhoon stun, charge, catch', 'タイフーン気絶・突撃・キャッチ', 'I, ← ← + I, K~, → → + K, U^, ← ← + K, → → + I', 1],
    ['Jet Charge, propeller, heel dive', 'ジェットチャージ・プロペラ', '→ → + K, K^, → → + K, ← ← + K_, J^, → → + J', 0],
    ['Jet Charge, catch, air triple', 'ジェットチャージ・空中三段', '→ → + K, K^, ← ← + K, → → + I, K_, U*, I^', 1],
    ['Jet Charge, sky whirlwind', 'ジェットチャージ・空中旋風', '→ → + K, K^, ← ← + I, ← ← + K', 0],
    ['Jet Charge, balloon, roller', 'ジェットチャージ・風船・ローラー', '→ → + K, K^, → → + K, ↓ + I_, K_, U*, I^', 0],
    ['Twin balloons, charge, jet rush', '風船二つ・突撃・ジェットラッシュ', '↓ + I, ↓ + I_, K*, K^, → → + K_, I^, → → + U', 1],
    ['Twin balloons, stomp, heel', '風船二つ・踏みつけ', '↓ + I, ↓ + I_, K*, U^, J_', 0],
    ['Propeller, plunge, balloon', 'プロペラ・急降下・風船', '← ← + K, K^, → → + K, I^, ↓ + I_, K*, U^', 0],
    ['Twin balloons, jet knuckle', '風船二つ・ジェットナックル', '↓ + I, ↓ + I_, I*, I^, J_, K_, → → + U', 0],
    ['Guard Dash: jet air rave', 'ガードダッシュ・空中乱舞', '↓ + Punch + Kick, → → + K, I^, U^, J^', 1],
    ['Guard Dash: balloon and dive', 'ガードダッシュ・風船とダイブ', '↓ + Punch + Kick, ↓ + I_, I*, U_, → → + K_', 0],
    ['Guard Dash: balloons and whirlwind', 'ガードダッシュ・風船と旋風', '↓ + Punch + Kick, K*, ↓ + I_, K*, I^, ↓ + I_, ← ← + I', 0],
    ['Guard Dash: balloon and loop', 'ガードダッシュ・風船と宙返り', '↓ + Punch + Kick, K*, ↓ + I_, J_, I*, ← ← + K', 0],
    ['Roller Kick into Magical Beam', 'ローラーから魔法少女ビーム', 'K, → → + K, I^, → → + K, ← ← + Punch + Kick', 0],
    ['Jet Charge into Magical Beam', 'ジェットチャージから魔法少女ビーム', '→ → + K, K^, ← ← + Punch + Kick', 0],
    ['Jet Heel into Magical Beam', 'ジェットヒールから魔法少女ビーム', 'J, → → + K, K^, ← ← + Punch + Kick', 0],
    ['Twin balloons into Magical Beam', '風船二つから魔法少女ビーム', '↓ + I, ↓ + I_, K*, ← ← + Punch + Kick', 0],
    ['Guard Dash into Magical Beam', 'ガードダッシュから魔法少女ビーム', '↓ + Punch + Kick, → → + K, I^, ← ← + Punch + Kick', 0],
    ['Typhoon stun into Full Course', 'タイフーンからフルコース', 'I, ← ← + I, K~, → → + K, U^, → → + Punch + Kick', 0],
  ] };
  const BT = { U: 'lp', I: 'hp', J: 'lk', K: 'hk' }, WH = { '*': 'airHit', '^': 'airChain', _: 'air', '~': 'linkBuf' };
  for (const k in L) { const all = [], show = []; let n = COMBO_SET[k].length;
    for (const [en, ja, route, sample] of L[k]) { const steps = [], tE = [], tJ = []; let air = false, bars = 0, nE = '', nJ = '';
      route.split(', ').forEach((t, i) => { const m = /[*^_~]$/.test(t) ? t.slice(-1) : '', key = m ? t.slice(0, -1) : t, when = i ? WH[m] || 'cancel' : 'start', sup = /Punch \+ Kick$/.test(key), inp = sup ? { btn: 'hp', sup: true } : { btn: BT[key.slice(-1)] };
        if (/^→ →/.test(key)) inp.ff = true; if (/^← ←/.test(key)) inp.bb = true; if (/^↓/.test(key)) inp.down = true;
        if (m === '*') steps.push(S('W', 'jump', { up: true })); air = m === '*' || m === '^' || (air && i > 0 && !m); if (sup && !inp.down) bars = inp.ff ? 3 : 2;
        steps.push(S(key, when, inp));
        const R = SPEC_DATA[k], r = (air && R.find(q => q.c === '(in air) ' + key)) || R.find(q => q.c === key), l = sup && inp.down ? 'Guard Dash' : k === 'mirai' && air && key === '→ → + I' ? 'Air Catch' : r ? r.nm.replace(/^Lv\d Super: /, '') : key; tE.push(l); tJ.push({ 'Guard Dash': 'ガードダッシュ', 'Air Catch': 'エアキャッチ' }[l] || LABEL_JA[l] || l);
        nE += (i ? (m === '*' ? ', jump, ' : when === 'cancel' ? ' xx ' : when === 'air' ? ', then ' : ' ▸ ') : '') + (air ? 'air ' : '') + key; nJ += (i ? (m === '*' ? '、ジャンプ・' : when === 'cancel' ? '→' : when === 'air' ? '、' : '▸') : '') + (air ? '空中' : '') + key.replace('Punch + Kick', 'パンチ+キック').replace(/ /g, ''); });
      const pre = sample ? ++n + '. ' : '', d = { name: pre + en, tail: tE.join(', '), note: nE + '.', steps, ax: 400, bx: 480, ja: { n: pre + ja, tail: tJ.join('、'), note: nJ + '。' } };
      if (bars) d.aMeter = bars * 100; all.push(d); if (sample) show.push(d); }
    DEMOS[k] = [...DEMOS[k], ...all]; COMBO_SET[k] = [...COMBO_SET[k], ...show]; } }
{ const d = COMBO_SET.mirai[0], j = JA_DEMO[d.name] || {}; d.ja = { n: '1. ローラーキックからジェット連携', tail: (j.tail || '').replace('メテオパンチ', 'エアキャッチ'), note: j.note || '' }; d.tail = d.tail.replace('Meteor Punch', 'Air Catch'); } // (her first sample still had an English title in Japanese)
