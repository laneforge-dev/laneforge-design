#!/bin/sh
# Regenerate every PNG in brand/ from its SVG (macOS only). Run from repo root: sh scripts/brand-png.sh
set -e
bin="${TMPDIR:-/tmp}/laneforge-svg2png"
swiftc -O scripts/svg2png.swift -o "$bin"
r() { "$bin" "brand/$1.svg" "brand/$2.png" "$3" "$3"; echo "brand/$2.png $3x$3"; }
r icon/dark icon/dark-400 400
r icon/dark icon/dark-1024 1024
r avatar/dark avatar/dark-400 400
r avatar/dark avatar/dark-1024 1024
r avatar/1line-dark avatar/1line-dark-400 400
r avatar/1line-dark avatar/1line-dark-1024 1024
"$bin" brand/banner/x-dark.svg brand/banner/x-dark.png 1500 500; echo "brand/banner/x-dark.png 1500x500"
