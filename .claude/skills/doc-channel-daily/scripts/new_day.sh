#!/usr/bin/env bash
# new_day.sh <slug-A> <slug-B> [date] [root]
# Scaffold today's two productions:
#   <root>/<date>/A-<slug-A>/   cinematic (history-documentary)
#   <root>/<date>/B-<slug-B>/   vox explainer (vox-explainer)
# Each folder gets youtube.md from the template; channel/ files are created on first run.
set -euo pipefail
a="${1:?usage: new_day.sh <slug-A> <slug-B> [date] [root]}"
b="${2:?usage: new_day.sh <slug-A> <slug-B> [date] [root]}"
day="${3:-$(date +%F)}"
root="${4:-docs/daily}"
here="$(cd "$(dirname "$0")/.." && pwd)"

mkdir -p channel
[ -f channel/profile.md ] || { cp "$here/assets/channel-profile.template.md" channel/profile.md; echo "created channel/profile.md (fill the TODOs)"; }
[ -f channel/topics.md ] || { cp "$here/assets/topics.template.md" channel/topics.md; echo "created channel/topics.md"; }

for pair in "A-$a" "B-$b"; do
  d="$root/$day/$pair"
  mkdir -p "$d"
  [ -f "$d/youtube.md" ] || sed "s/<slug>/$pair/" "$here/assets/youtube.template.md" > "$d/youtube.md"
  echo "ready: $d"
done

# Warn on repeats: any slug word (4+ letters) already in the log or in an earlier day's folder.
earlier=$(find "$root" -mindepth 2 -maxdepth 2 -type d ! -path "$root/$day/*" -printf '%f\n' 2>/dev/null || true)
for s in "$a" "$b"; do
  for w in $(echo "$s" | tr '-' '\n' | awk 'length($0) >= 4'); do
    if grep -qi -- "$w" channel/topics.md 2>/dev/null; then
      echo "note: '$w' already appears in channel/topics.md; check it is not a repeat"
    fi
    if echo "$earlier" | grep -qi -- "$w"; then
      echo "note: '$w' matches an earlier production in $root: $(echo "$earlier" | grep -i -- "$w" | tr '\n' ' ')"
    fi
  done
done
