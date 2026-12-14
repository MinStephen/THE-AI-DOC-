#!/usr/bin/env bash
# Native 4K render (2160x3840) in frame-range chunks: scripts/render4k.sh 0-1244 a ; scripts/render4k.sh 1245-2489 b
set -euo pipefail
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
npx remotion render src/index.ts InterLinkSilent "out/4k_$2.mp4" --frames="$1" --scale=2 --gl=swangle \
  --browser-executable="$B" --concurrency=4 --timeout=240000 --codec=h264 --crf=15 --pixel-format=yuv420p --log=info
