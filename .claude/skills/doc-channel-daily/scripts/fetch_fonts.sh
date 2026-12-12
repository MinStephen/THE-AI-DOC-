#!/usr/bin/env bash
# fetch_fonts.sh [dest]
# Put the fonts both styles use into dest (default public/fonts) as woff2, from the @fontsource
# packages on npm. Licences: Bebas Neue, Courier Prime, Playfair Display, Libre Baskerville and
# Archivo Black are SIL OFL 1.1; Special Elite is Apache-2.0.
set -euo pipefail
dest="${1:-public/fonts}"
mkdir -p "$dest"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
get() { # package file...
  local pkg=$1; shift
  if ! (cd "$tmp" && npm pack --silent "@fontsource/$pkg" >/dev/null 2>&1); then
    echo "could not fetch @fontsource/$pkg (text falls back to a system face)" >&2
    return 0
  fi
  local tgz
  tgz="$(ls "$tmp"/fontsource-"$pkg"-*.tgz | head -1)"
  mkdir -p "$tmp/x-$pkg"
  tar -xzf "$tgz" -C "$tmp/x-$pkg"
  for f in "$@"; do cp "$tmp/x-$pkg/package/files/$f" "$dest/" && echo "  $f"; done
}
get bebas-neue bebas-neue-latin-400-normal.woff2
get courier-prime courier-prime-latin-400-normal.woff2 courier-prime-latin-700-normal.woff2
get playfair-display playfair-display-latin-400-normal.woff2 playfair-display-latin-700-normal.woff2 playfair-display-latin-900-normal.woff2
get libre-baskerville libre-baskerville-latin-400-normal.woff2 libre-baskerville-latin-700-normal.woff2
get special-elite special-elite-latin-400-normal.woff2
get archivo-black archivo-black-latin-400-normal.woff2
