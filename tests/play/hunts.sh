#!/bin/bash
# tests/play/hunts.sh out.png cols width '["stop:medium:0",…]' [w h]   (MARKS=1 for touch areas, WAIT=ms)
cd "$(dirname "$0")/../.."; o=$1 c=$2 W=$3 L=$4 w=${5:-412} h=${6:-915}; p=H$RANDOM-
for k in 0 1 2; do part=$(node -e 'const L=JSON.parse(process.argv[1]),k=+process.argv[2];console.log(JSON.stringify(L.filter((_,i)=>i%3===k)))' "$L" $k); [ "$part" = "[]" ] || timeout 90 node tests/play/hunts.mjs $p "$part" $w $h ${WAIT:-900} ${MARKS:-0} & done; wait
m=; [ -n "$MARKS" ] && m=-m; f=$(node -e 'for(const x of JSON.parse(process.argv[1]))console.log("tests/out/"+process.argv[2]+x.replace(/@.*/,"").replace(/:/g,"-")+process.argv[3]+".png")' "$L" $p "$m"); python3 tests/play/grid.py $o $c $W $f; rm -f tests/out/$p*
