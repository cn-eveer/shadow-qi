#!/bin/bash
# final-frames.sh [rounds]: writes the table tools/qa/final-frames.json into js/final-frames.js, measures every ground move and corrects FF_CAL until it lands on it (about a minute a round)
# final-frames.sh check: only measures and lists what is off
cd "$(dirname "$0")/../.." || exit 1
K="ninja brawler staff psychic paladin kappa gunman salary salary:angel salary:devil alchemist kagu mirai tamer miles kanade kourai"
one() { n=${1/:/-}; (echo "window.SK='$1';window.CM=['U','I','J','K','dU','dI','dJ','dK','ffU','ffI','ffJ','ffK','bbU','bbI','bbJ','bbK'];"; cat tools/qa/punish.js) > "$2/$n.js"; node tools/qa/run.js "$PWD" "$2/$n.js" > "$2/$n.json" 2> "$2/$n.err" || head -c 400 "$2/$n.err"; }
export -f one; go() { D=$(mktemp -d); echo $K | tr ' ' '\n' | xargs -P 4 -I{} bash -c "one {} $D"; }
if [ "$1" = check ]; then go; python3 tools/qa/final-frames.py check "$D"; exit; fi
[ "$1" = more ] || python3 tools/qa/final-frames.py data; [ "$1" = more ] && shift
for i in $(seq ${1:-2}); do go; python3 tools/qa/final-frames.py cal "$D" | tail -${LINES_:-200}; done
