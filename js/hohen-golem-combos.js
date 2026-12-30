'use strict';
/* ================= Hohen: the golem's combos (1.8.2, owner: 'the Golem Walk's hit leads to no combo, connect the follow-ups to juggles and two bounces') =================
   The rules are in js/hohen-golems.js (gwLanded, gwAirTick, gwThrow). Here: the sample combos and the CPU's use of them. */
if (HW_ON && OR_ON) {
  const P = 'lp', H = 'hp', J = 'lk', K = 'hk', ff = { ff: true }, s = (key, when, btn, ex) => S(key, when, { btn, ...(ex || {}) });
  const g = (key, btn) => s(key, 'gwUp', btn), end = () => [s('U', 'gwOwn', P), s('U', 'chain', P), s('U', 'chain', P)];
  const L = [
    ['Golem Walk: two bounces', '石人の歩み：2回バウンド', '→ → + J grabs and slams them (bounce), U lifts them, J catches them in the air and hurls them down in front of Hohen (second bounce), then his own U, U, U. Press U while the golem still holds them.', '→→＋Jで掴んで叩きつけ（バウンド）、Uで打ち上げ、Jで空中の相手を掴んで博士の前へ叩き落とし（2回目のバウンド）、博士のU、U、U。Uはゴーレムが掴んでいる間に押せる。',
      [s('→ → + J', 'start', J, ff), g('U', P), g('J', J), ...end()], 600],
    ['Golem Tackle: two bounces', '石人タックル：2回バウンド', '→ → + I launches, I rams them into the floor (bounce), J hurls them down in front of Hohen (second bounce), then U, U, U.', '→→＋Iで打ち上げ、Iで床へ叩きつけ（バウンド）、Jで博士の前へ投げ落とし（2回目のバウンド）、U、U、U。',
      [s('→ → + I', 'start', H, ff), g('I', H), g('J', J), ...end()], 600],
    ['Collapse: stomp and lift', '圧潰：踏みつけと打ち上げ', '← ← + U bounces them, K stamps them back into the floor (second bounce), U lifts them, then Hohen’s U, U, U.', '←←＋Uでバウンド、Kで踏みつけ（2回目のバウンド）、Uで打ち上げ、博士のU、U、U。',
      [s('← ← + U', 'start', P, { bb: true }), g('K', K), g('U', P), ...end()], 595],
    ['Jab, golem charge, two bounces', '小石から石人の突撃：2回バウンド', 'U, then → → + I at once: inside a combo the golem’s charge lifts them. J hurls them down in front of Hohen (bounce), I rams them into the floor (second bounce), Hohen’s own K ends it.', 'Uが当たったらすぐ→→＋I。コンボの中なら石人の突撃で打ち上がる。Jで博士の前へ投げ落とし（バウンド）、Iで床へ叩きつけ（2回目のバウンド）、最後に博士のK。',
      [s('U', 'start', P), s('→ → + I', 'orHit', H, ff), g('J', J), g('I', H), s('K', 'gwOwn', K)], 500],
    ['Thrust, golem charge, stomp', '突きから石人の突撃と地鳴らし', 'J, then → → + I at once (lifts them), J hurls them down (bounce), K stamps them back into the floor (second bounce), then ↓ + I.', 'Jが当たったらすぐ→→＋I（打ち上げ）、Jで投げ落とし（バウンド）、Kで踏みつけ（2回目のバウンド）、最後に↓＋I。',
      [s('J', 'start', J), s('→ → + I', 'orHit', H, ff), g('J', J), g('K', K), s('↓ + I', 'gwOwn', H, { down: true })], 500],
  ];
  const n0 = COMBO_SET.alchemist.length;
  const list = L.map(([n, ja, note, jnote, steps, bx], i) => { const tail = steps.map(q => q.key).filter((q, k, a) => a.indexOf(q) === k).join(', ');
    return { name: (n0 + i + 1) + '. ' + n, tail, note, steps, aMeter: 100, ax: 405, bx, gx: 455, ja: { n: (n0 + i + 1) + '. ' + ja, tail, note: jnote } }; });
  COMBO_SET.alchemist = [...COMBO_SET.alchemist, ...list]; DEMOS.alchemist = [...DEMOS.alchemist, ...list];

  // the CPU: once the golem has them, it nearly always goes on (U, then J, I or K; after a charge that lifted them J, then I or K)
  const base = hohenPlan; hohenPlan = function (f, o) {
    const w = hwOwn(f) && f.gw;
    if (w && f.hwWin > 0 && !f.hwBuf && (w.n || 0) < HW_CHAIN && (w.hit || w.ph === 'grab')) {
      if (w.cpu == null) w.cpu = Math.random();
      if (w.cpu < 0.92) { const u = w.used || {}, k = o.state === 'hitstun' ? (u.hp ? null : 'hp') : (w.kind === 'tackle' || u.lk ? ['lk', w.cpu < 0.5 ? 'hp' : 'hk'] : ['lp', w.cpu < 0.4 ? 'lk' : w.cpu < 0.7 ? 'hp' : 'hk', 'lk']).find(b => !u[b]); if (k) return { btn: k }; } }
    return base.apply(this, arguments); };
}
