#!/bin/bash
# Searching players, three at a time. tests/play/hunters.sh speed "finder:medium:1 waiter:hard:2 …"
cd "$(dirname "$0")/../.."; mkdir -p tests/out; S=$1; shift
for x in $*; do echo ${x//:/ }; done | xargs -P 3 -L 1 bash -c 'o=tests/out/hunter-$0-$1-$2.txt; timeout 170 node tests/play/hunt.mjs $0 $1 $2 '$S' > $o 2>&1; c=$?; echo "$0 $1 $2 exit $c $(grep -o "{\"met.*" $o | tail -n 1) $(tail -n 1 $o | cut -c1-140) $(grep -oE "ENDING.*" $o)"; grep -E "PANIC|NOTHING|SEARCHING|CIRCLES|SWIPES|PAGE ERROR|DID NOT" $o | head -4'
