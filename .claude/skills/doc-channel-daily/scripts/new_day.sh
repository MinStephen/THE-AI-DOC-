#!/usr/bin/env bash
# new_day.sh <slug> [<slug2>] [date] [root]
# Scaffold today's productions: one folder per story (each story is one hybrid video).
#   <root>/<date>/<slug>/    dossier, script, shotlist + world, sound, assets, youtube.md, build/
# Pass two slugs on a two-video day (two different stories). A date (YYYY-MM-DD) may follow.
# The channel/ files are created on first run.
set -euo pipefail
usage="usage: new_day.sh <slug> [<slug2>] [date] [root]"
slugs=()
day=""
root="docs/daily"
for arg in "$@"; do
  if [[ "$arg" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]]; then day="$arg"
  elif [ -n "$day" ]; then root="$arg"
  else slugs+=("$arg"); fi
done
[ "${#slugs[@]}" -ge 1 ] || { echo "$usage" >&2; exit 1; }
[ "${#slugs[@]}" -le 2 ] || { echo "at most two stories a day: $usage" >&2; exit 1; }
if [ "${#slugs[@]}" -eq 2 ] && [ "${slugs[0]}" = "${slugs[1]}" ]; then
  echo "the two slugs are the same story; one story makes one video" >&2; exit 1
fi
day="${day:-$(date +%F)}"
here="$(cd "$(dirname "$0")/.." && pwd)"

mkdir -p channel
[ -f channel/profile.md ] || { cp "$here/assets/channel-profile.template.md" channel/profile.md; echo "created channel/profile.md (fill the TODOs)"; }
[ -f channel/topics.md ] || { cp "$here/assets/topics.template.md" channel/topics.md; echo "created channel/topics.md"; }

for s in "${slugs[@]}"; do
  d="$root/$day/$s"
  mkdir -p "$d"
  [ -f "$d/youtube.md" ] || sed "s/<slug>/$s/" "$here/assets/youtube.template.md" > "$d/youtube.md"
  echo "ready: $d"
done

# Warn on repeats: any slug word (4+ letters) already in the log or in an earlier day's folder.
earlier=$(find "$root" -mindepth 2 -maxdepth 2 -type d ! -path "$root/$day/*" -printf '%f\n' 2>/dev/null || true)
for s in "${slugs[@]}"; do
  for w in $(echo "$s" | tr '-' '\n' | awk 'length($0) >= 4'); do
    if grep -qi -- "$w" channel/topics.md 2>/dev/null; then
      echo "note: '$w' already appears in channel/topics.md; check it is not a repeat"
    fi
    if echo "$earlier" | grep -qi -- "$w"; then
      echo "note: '$w' matches an earlier production in $root: $(echo "$earlier" | grep -i -- "$w" | tr '\n' ' ')"
    fi
  done
done
if [ "${#slugs[@]}" -eq 2 ]; then
  for w in $(echo "${slugs[0]}" | tr '-' '\n' | awk 'length($0) >= 4'); do
    if echo "${slugs[1]}" | grep -qi -- "$w"; then
      echo "note: both of today's slugs contain '$w'; today's two videos must be different stories"
    fi
  done
fi
