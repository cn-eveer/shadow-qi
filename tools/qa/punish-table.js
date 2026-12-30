// writes the table PT of js/punish.js from the measurements of tools/qa/punish.js, made with an EMPTY table (tools/qa/punish.sh does both)
const fs = require('fs'), D = process.argv[2], O = 'ninja brawler staff psychic paladin kappa gunman salary salary-angel salary-devil alchemist kagu mirai tamer miles kanade kourai'.split(' ');
const SKIP = /^Order: |Rune Seal|Gravity Pull|Possession|Trunk Seize|Hell Chain/, FIXED = new Set(['psychic']); // golem orders, traps, throws; Lyra's spells open at a fixed spot (no dash)
// overruled by hand (council's review): shots are paid by distance; two moves that end so far away that only a dash reaches them
const SET = { 'Tiger Thunder Ball': 11, 'Qi Wave': 9, 'Typhoon Core': 9, 'Back Vault Smash': 27, 'Low Pass': 22 };
const PT = {}, MID = {}, rows = [];
for (const k of O) { const key = k.replace('-', ':'); PT[key] = {}; MID[key] = [];
  for (const x of JSON.parse(fs.readFileSync(`${D}/s-${k}.json`))) { const r = JSON.parse(x), g = (r.guard || [])[0]; if (r.parry || !g || !r.label || SKIP.test(r.label) || r.plan[2] >= 40) continue;
    const now = -g[2], jug = /launch|bounce/.test(r.on), kd = r.on === 'kd' || +r.on >= 13, dash = r.c === 'dI' || FIXED.has(k) ? 0 : +r.farTrav || 0;
    const want = SET[r.label] || 9 + (jug ? 7 : kd ? 3 : 0) + (r.arm ? 3 : 0) + (dash >= 200 ? 4 : dash >= 120 ? 2 : 0), t = Math.max(now, want);
    PT[key][r.label] = t - now; if (t >= 13 && t <= 15) MID[key].push(r.label); rows.push([key, r.c, r.label, now, t, jug ? 'juggle' : kd ? 'knock-down' : '', r.arm ? 'armor' : '', dash]); } }
const J = o => JSON.stringify(o).replace(/"([a-z]+)":(?=[{[])/g, '\n  $1: ').replace(/"(salary:\w+)":/g, "\n  '$1': ").replace(/\}\}$/, '} }').replace(/\]\}$/, '] }');
let s = fs.readFileSync('js/punish.js', 'utf8'); s = s.replace(/\/\*PT\*\/[\s\S]*?\/\*END\*\//, () => '/*PT*/' + J(PT).slice(1) + '/*END*/').replace(/\/\*MID\*\/[\s\S]*?\/\*END\*\//, () => '/*MID*/' + J(MID).slice(1) + '/*END*/'); fs.writeFileSync('js/punish.js', s);
for (const r of rows) console.log(r.join(' | '));
