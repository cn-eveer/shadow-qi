#!/bin/bash
# Guarded specials: measures every special and ↓ + I with the table of js/punish.js EMPTY, writes the table, measures again (about a minute). usage: bash tools/qa/punish.sh   (after changing a special)
# then: guard numbers in js/movelist/*.js, the 4th column of CPU_MV (tools/qa/cpu-moves.js)
cd "$(dirname "$0")/../.." || exit 1
T=$(mktemp -d); mkdir "$T/a" "$T/b"; K="ninja brawler staff psychic paladin kappa gunman salary salary:angel salary:devil alchemist kagu mirai tamer miles kanade kourai"
one() { n=${1/:/-}; (echo "window.SK='$1';"; cat tools/qa/punish.js) > "$2/s-$n.js"; node tools/qa/run.js "$PWD" "$2/s-$n.js" > "$2/s-$n.json"; }
export -f one
node -e "const fs=require('fs');let s=fs.readFileSync('js/punish.js','utf8');fs.writeFileSync('js/punish.js',s.replace(/\/\*(PT|MID)\*\/[\s\S]*?\/\*END\*\//g,'/*\$1*/}/*END*/'))"
echo $K | tr ' ' '\n' | xargs -P 4 -I{} bash -c "one {} $T/a"
node tools/qa/punish-table.js "$T/a"
echo $K | tr ' ' '\n' | xargs -P 4 -I{} bash -c "one {} $T/b"
echo "measured with the table: $T/b"
