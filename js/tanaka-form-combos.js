'use strict';
/* ================= Tanaka possessed: combos that start in the angel / the devil (1.8.4, owner: 'Tanaka should be able to use different forms properly') =================
   The CPU had one single combo while possessed. Found by search in the real loop (about 9,500 played, the opponent guards the moment they can). CPU only: the samples on the card stay as they are.
   Route: _ = on the falling target, ~ = as soon as free, * = jump and press, nothing = cancel. ← ← + I / K inside a route = the change to the angel / the devil.
   Rows of CPU_OK come from tools/qa/cpu-routes.js. Loaded before cpu-combos.js. */
{ const T = [
    ['Angel: ascension, halo, devil', '天使：昇天から悪魔へ', '→ → + K, ↓ + I, → → + J, ← ← + K, → → + K_, I_'],
    ['Angel: bow uppercut, devil', '天使：土下座アッパーから悪魔へ', '← → + K, ↓ + I~, ← ← + K, J_, K_'],
    ['Angel: two halos, glide, devil', '天使：光輪二つから悪魔へ', '↓ + I, ↓ + I~, → → + J, ↓ + U, ← ← + K, ← → + K_, ↓ + U_'],
    ['Angel: glide and two halos', '天使：滑空と光輪二つ', '→ → + J, ↓ + I, ↓ + I, ↓ + K'],
    ['Devil: tail, pitchfork, geyser, angel', '悪魔：尾・三叉・間欠泉から天使へ', '→ → + J, ↓ + I, → → + K, ← ← + I, ↓ + K_'],
    ['Devil: tail, pitchfork, bow, angel', '悪魔：尾・三叉・土下座から天使へ', '→ → + J, ↓ + I, ← → + K, ← ← + I, ↓ + J_'],
    ['Devil: bow, pitchfork, claws', '悪魔：土下座・三叉・爪', '← → + K, ↓ + I, → → + I'],
    ['Devil: hook into geyser', '悪魔：フックから間欠泉', 'I, → → + K'],
  ], BT = { U: 'lp', I: 'hp', J: 'lk', K: 'hk' }, WH = { '*': 'airHit', _: 'air', '~': 'linkBuf' };
  for (const [en, ja, route] of T) { const steps = [];
    route.split(', ').forEach((t, i) => { const m = /[*_~]$/.test(t) ? t.slice(-1) : '', key = m ? t.slice(0, -1) : t, inp = { btn: BT[key.slice(-1)] };
      if (/^→ →/.test(key)) inp.ff = true; if (/^← ←/.test(key)) inp.bb = true; if (/^← →/.test(key)) inp.bf = true; if (/^↓/.test(key)) inp.down = true;
      if (m === '*') steps.push(S('W', 'jump', { up: true })); steps.push(S(key, i ? WH[m] || 'cancel' : 'start', inp)); });
    DEMOS.salary.push({ name: en, tail: '', note: route + '.', steps, ax: 400, bx: 480, ja: { n: ja, tail: '', note: route } }); } }
