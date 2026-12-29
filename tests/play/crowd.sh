#!/bin/bash
# Every kind of player through every act, three at a time.  tests/play/crowd.sh [speed] [players] [acts]
cd "$(dirname "$0")/../.."; mkdir -p tests/out; S=${1:-6}
for p in ${2:-still never swiper quitter poker juno shadow good}; do for a in ${3:-t 1 2 3 4}; do echo "$p $a"; done; done | xargs -P 3 -L 1 bash -c 'node tests/play/run.mjs $0 '$S' $1 > tests/out/crowd-$0-$1.txt 2>&1; echo "$0 $1 exit $? $(tail -n 1 tests/out/crowd-$0-$1.txt)"'
