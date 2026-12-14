#!/usr/bin/env bash
# new_hybrid_build.sh <dir> [--no-fonts]
# Assemble a Remotion project for one hybrid film: the cinematic components (history-documentary)
# in src/cine/, the paper-world components (vox-explainer) in src/vox/, and the Hybrid composition
# from assets/hybrid/. Both style skills must sit next to this one. Then: npm install, edit
# src/sampleProps.ts (or write src/props.ts and import it in Root.tsx), npm run still, npm run render.
set -euo pipefail
out="${1:?usage: new_hybrid_build.sh <dir> [--no-fonts]}"
here="$(cd "$(dirname "$0")/.." && pwd)"
skills="$(cd "$here/.." && pwd)"
cine="$skills/history-documentary/assets/remotion"
vox="$skills/vox-explainer/assets/remotion"
if [ ! -d "$cine/src" ] || [ ! -d "$vox/src" ]; then
  echo "needs the history-documentary and vox-explainer skills next to doc-channel-daily" >&2
  exit 1
fi
mkdir -p "$out/src/cine" "$out/src/vox" "$out/public/fonts" "$out/public/vo" "$out/public/music" "$out/public/sfx" "$out/public/img"
cp "$here/assets/hybrid/package.json" "$here/assets/hybrid/README.md" "$out/"
cp "$cine/tsconfig.json" "$cine/remotion.config.ts" "$cine/.gitignore" "$out/"
cp "$cine/src/HistoryDoc.tsx" "$cine/src/components.tsx" "$cine/src/theme.ts" "$out/src/cine/"
cp "$vox/src/VoxDoc.tsx" "$vox/src/pieces.tsx" "$vox/src/illo.tsx" "$vox/src/world.tsx" "$vox/src/theme.ts" "$vox/src/ancient.tsx" "$out/src/vox/"
cp "$here/assets/hybrid/src/"*.ts "$here/assets/hybrid/src/"*.tsx "$out/src/"
if command -v ffmpeg >/dev/null; then
  bash "$cine/make_placeholders.sh" "$out/public/demo" >/dev/null
  bash "$vox/make_placeholders.sh" "$out/public/demo" >/dev/null
else
  echo "ffmpeg not found: no placeholder images, so the sample will not render until public/demo exists" >&2
fi
if [ "${2:-}" != "--no-fonts" ]; then
  echo "fonts:"
  bash "$here/scripts/fetch_fonts.sh" "$out/public/fonts"
fi
echo "ready: $out"
echo "next: cd $out && npm install && npm run still"
