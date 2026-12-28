#!/bin/bash
# Re-measures the damage table of the move list: writes js/move-damage.js (about a minute). usage: bash tools/qa/move-damage.sh   (after ANY change to damage, guard or MP numbers)
cd "$(dirname "$0")/../.." || exit 1
T=$(mktemp -d); K="ninja brawler staff psychic paladin kappa gunman salary alchemist kagu mirai tamer miles kanade kourai"
one() { (echo "window.MD_ONLY='$1';"; cat tools/qa/move-damage.js) > "$2/$1.js"; node tools/qa/run.js "$PWD" "$2/$1.js" > "$2/$1.out"; }
export -f one; echo $K | tr ' ' '\n' | xargs -P 4 -I{} bash -c "one {} $T"
python3 - "$T" $K <<'P'
import sys,json
T,K=sys.argv[1],sys.argv[2:];o={k:json.load(open(f'{T}/{k}.out',encoding='utf8')) for k in K}
s="'use strict';\n/* measured by tools/qa/move-damage.sh: command -> [damage when it lands, damage through a guard (-1: cannot be guarded), guard meter it takes, MP the opponent gets when hit, when guarding, 1 = a projectile] */\nconst MOVE_DMG = {\n"+',\n'.join(f"  {k}: "+json.dumps(o[k],separators=(',',':')) for k in K)+" };\n"
open('js/move-damage.js','w',encoding='utf8').write(s)
for k in K: print(k,len(o[k]))
P
rm -r "$T"
