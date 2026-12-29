#!/bin/bash
# Screenshots of many posts at once, three browsers side by side.
# tests/play/deck.sh out.png cols width '["a","!b",…]' [w h]
cd "$(dirname "$0")/../.."; o=$1 c=$2 W=$3 L=$4 w=${5:-412} h=${6:-915}; p=D$RANDOM-
for k in 0 1 2; do part=$(node -e 'const L=JSON.parse(process.argv[1]),k=+process.argv[2];console.log(JSON.stringify(L.filter((_,i)=>i%3===k)))' "$L" $k); [ "$part" = "[]" ] || timeout 55 node tests/play/level.mjs $p "$part" $w $h ${WAIT:-1900} & done; wait
f=$(node -e 'for(const x of JSON.parse(process.argv[1]))console.log("tests/out/"+process.argv[2]+x.replace("!","")+".png")' "$L" $p); python3 tests/play/grid.py $o $c $W $f; rm -f tests/out/$p*
