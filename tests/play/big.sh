#!/bin/bash
# Two pictures at a time, big, to look for mistakes.  tests/play/big.sh out.png '["a","!b"]'
cd "$(dirname "$0")/../.."; WAIT=${WAIT:-2300} tests/play/deck.sh $1 ${3:-4} ${4:-480} "$2" 412 915
