#!/bin/bash
# Final renders: 256 samples, full resolution
cd "$(dirname "$0")"
PY=${PY:-/tmp/claude-0/s/331361341907/scratchpad/bvenv/bin/python}
for s in s01_hero s02_cold s03_lineup s04_carton s05_fridge s06_flatlay; do
  echo "== $s $(date +%T)"
  SAMPLES=${SAMPLES:-256} $PY $s.py 2>&1 | grep -E "WROTE|Error|Trace"
done
echo "ALL DONE $(date +%T)"
