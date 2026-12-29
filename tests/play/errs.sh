#!/bin/bash
# The whole thing, act by act, in three goes:  tests/play/errs.sh <mode> <style> <outdir> [run]
mode=${1:-easy}; style=${2:-good}; out=${3:-tests/out/all}; export RUN=$4; mkdir -p $out
for a in ${ACTS:-0 1 2 3 4}; do echo $a; done | SECS=${SECS:-100} xargs -P 3 -I{} bash -c "timeout 160 node tests/play/tour.mjs {} $mode $style 1 $out/a{} > $out/a{}.log 2>&1"
for a in ${ACTS:-0 1 2 3 4}; do echo "== act $a $(grep -c 'act ' $out/a$a.log) posts: $(grep 'act ' $out/a$a.log | awk '{print ($4=="secret"||$4=="run"||$4=="steer")?$5"("$6")":"."}' | tr '\n' ' ')"; grep -A4 "END\|ERROR\|CONSOLE\|rror:" $out/a$a.log | grep -v "^  \(pos\|i\|mode\)" | head -8 | cut -c1-200; done
