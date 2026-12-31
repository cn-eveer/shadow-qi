#!/bin/bash
# js/box-shapes.js: hit boxes of the ordinary attacks fitted to their drawing (4 fighters at a time, under a minute; name fighters to redo only those: bash box-shapes.sh staff kourai)
# Run it again after changing a pose, an effect or a hit box; check with box-look.js.
cd "$(dirname "$0")"; export NODE_PATH=${NODE_PATH:-$(npm root -g)}; T=$(mktemp -d)
echo "${*:-ninja brawler staff psychic paladin kappa gunman salary salary:angel salary:devil alchemist kagu mirai tamer miles kanade kourai}" | tr ' ' '\n' | xargs -P4 -I{} sh -c "timeout 170 node box-shapes.js {} > $T/{}.txt"
python3 - $T ../../js/box-shapes.js <<'PY'
import sys,json,glob,re,os
SKIP={'ninja|Tiger Claw Descent','miles|Rising Heel','miles|Air Cut Kick','miles|Air Back-flip Kick','mirai|Air Typhoon Core','devil:salary|Hell Chain','ninja|Rat Kunai Rain','ninja|Dragon Drop Kick','ninja|Rabbit Moon Leap','ninja|Monkey Stoop Slash','devil:salary|Hellfire Geyser'} # (kept as they are: the chain's box is shorter than the chain already, the kunai fly through theirs)
LYRA={'Guard Dash','Sky Fist','Air Tap','Air Glyph Drop','Air Glyph Spin','Falling Glyph'} # (her only attacks that keep their distance from her; the others open on the opponent)
R={}
if os.path.exists(sys.argv[2]):
    for l in open(sys.argv[2],encoding='utf8'):
        m=re.match(r'  ("[^"]+"): ',l)
        if m: R[json.loads(m.group(1))]=l.rstrip().rstrip(',')
n=0
for f in sorted(glob.glob(sys.argv[1]+'/*.txt')):
    for l in open(f,encoding='utf8'):
        k,bad,tot,worst,rows=json.loads(l); R.pop(k,None)
        if k in SKIP or k.startswith('psychic|') and k.split('|')[1] not in LYRA or not(bad>=3 or bad*4>=tot): continue
        n+=1; R[k]='  %s: %s'%(json.dumps(k,ensure_ascii=False),json.dumps(rows,ensure_ascii=False,separators=(',',':')))
open(sys.argv[2],'w',encoding='utf8').write("'use strict';\n// Made by tools/qa/box-shapes.sh: do not edit. 'fighter|attack': per hit [first frame counted from the start of its live window, one entry per frame], an entry = boxes 'x width y height' in px from the user's feet, forward is +.\nconst BOX_SHAPES = {\n"+',\n'.join(R[k] for k in sorted(R))+"\n};\n")
print(n,'fitted,',len(R),'rows')
PY
rm -r "$T"
