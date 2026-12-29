#!/bin/bash
# Every encounter, one by one:  tests/play/all.sh <mode> <v> <outdir> [ids…]   (3 at a time)
mode=${1:-easy}; v=${2:-0}; out=${3:-tests/out/all-$mode-$v}; shift 3; ids="$@"; mkdir -p $out
[ -z "$ids" ] && ids=$(node -e "console.log(Object.keys(JSON.parse(require('fs').readFileSync('www/data/levels/next-week.json')).encounters).join(' '))")
echo $ids | tr ' ' '\n' | xargs -P 3 -I{} timeout 75 node tests/play/one.mjs {} $mode $v $out 2>&1 | stdbuf -oL cut -c1-420
