#!/bin/bash
# every super's hit shape from its own drawing -> js/super-shapes.js (4 fighters at a time; name fighters to redo only those: bash super-shapes.sh ninja kourai)
cd "$(dirname "$0")"; export NODE_PATH=${NODE_PATH:-$(npm root -g)}; T=$(mktemp -d)
echo "${*:-ninja brawler staff psychic paladin kappa gunman salary salary:angel salary:devil alchemist kagu mirai tamer miles kanade kourai}" | tr ' ' '\n' | xargs -P4 -I{} sh -c "timeout 170 node super-shapes.js {} > $T/{}.txt"
python3 - $T ../../js/super-shapes.js <<'PY'
import sys,json,glob
D={}
for f in sorted(glob.glob(sys.argv[1]+'/*.txt')):
    for l in open(f):
        i,g,c,s=json.loads(l);D.setdefault(i,{})[g]=[c,s]
for i in ('taLv2Air_devil', 'mlLv2'): D.pop(i, None) # (kept by hand: the claw closes from both sides round an empty middle, Miles's lane of light only shows on a hit; without a row the plain form's shape is used)
import re
R={re.match(r'  (\w+): ',l).group(1):l.rstrip().rstrip(',') for l in open(sys.argv[2]) if re.match(r'  \w+: ',l)}
R.update({i:'  %s: { %s }'%(i,', '.join('%d: [%d, %s]'%(g,v[0],json.dumps(v[1])) for g,v in sorted(d.items()))) for i,d in D.items()})
open(sys.argv[2],'w').write("'use strict';\n// Made by tools/qa/super-shapes.sh: do not edit. id: { distance: [first frame, shapes per 6 frames] }, a shape = boxes 'x y w h' in 20 px cells (base 36) from where the user stood.\nconst SUPER_SHAPES = {\n"+',\n'.join(R[i] for i in sorted(R))+"\n};\n")
print(len(D),'redone,',len(R),'supers')
PY
rm -r "$T"
