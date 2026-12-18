#!/usr/bin/env bash
# Rebuild the claude.ai Projects knowledge files from the repo (run after any rule or story change).
# Usage: bash projects/make_kit.sh        -> projects/knowledge/*.md
set -euo pipefail
R="$(cd "$(dirname "$0")/.." && pwd)"; K="$R/projects/knowledge"; mkdir -p "$K"
SK="$R/.claude/skills/doc-channel-daily"
cat_files() { for f in "$@"; do printf '\n\n<!-- ===== %s ===== -->\n\n' "${f#$R/}"; cat "$f"; done; }
hdr() { printf '# %s\n\n%s\n' "$1" "$2"; }
{ hdr "01 · Channel brief (CLAUDE.md)" "The standing brief. In Projects, the pipeline steps 4–10 (voice, music, build, render, master) run in Claude Code: see 08."; cat_files "$R/CLAUDE.md"; } > "$K/01_channel_brief.md"
{ hdr "02 · The hybrid format" "Beat spine, joins, retention toolkit, music by act. Source: doc-channel-daily/references/hybrid-format.md"; cat_files "$SK/references/hybrid-format.md"; } > "$K/02_hybrid_format.md"
{ hdr "03 · Sound mix rules" "The one set of sound rules. Plan every storyboard's sound column with them."; cat_files "$SK/references/sound-mix.md"; } > "$K/03_sound_mix.md"
{ hdr "04 · Channel rules and YouTube packaging" "Originality, AI disclosure, copyright, sensitive history; titles, descriptions, captions; the youtube.md template."; cat_files "$SK/references/channel-rules.md" "$SK/references/youtube-packaging.md" "$SK/assets/youtube.template.md"; } > "$K/04_rules_and_packaging.md"
{ hdr "05 · Channel profile, topic log, pitch slate" "Score new stories on the rubric in topics.md; never repeat a story within 90 days."; cat_files "$R/channel/profile.md" "$R/channel/topics.md" "$R/channel/pitches-ancient-secrets.md"; } > "$K/05_channel_topics_pitches.md"
P="$R/docs/daily/2026-12-14/river-built-pyramids"
{ hdr "06 · Worked example: The River That Built the Pyramids" "A finished, delivered video: its script, storyboard, YouTube package and the sound fix. Copy its shape, not its words."; cat_files "$P/script.md" "$P/storyboard.md" "$P/youtube.md" "$P/sound_v2.md"; } > "$K/06_example_pyramids.md"
A="$R/docs/daily/2026-12-17/computer-from-the-shipwreck"
{ hdr "07 · Current job: The Computer From the Shipwreck (Antikythera)" "Status: dossier, script and storyboard APPROVED by the owner; the build (voice, music, render) is next, in Claude Code."; cat_files "$A/dossier.md" "$A/script.md" "$A/storyboard.md"; } > "$K/07_current_antikythera.md"
cp "$R/projects/08_handoff_to_claude_code.md" "$K/08_handoff_to_claude_code.md"
cp "$A/storyboard.png" "$K/antikythera_storyboard.png"
wc -w "$K"/*.md
