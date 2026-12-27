#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
if [ -x "$HOME/.blood/toolchains/v0.0.24/blood" ]; then
  PATH="$HOME/.blood/toolchains/v0.0.24:$PATH"
fi
if [ "$(uname)" = Darwin ]; then
  for path in /opt/homebrew/opt /usr/local/opt; do
    if [ -x "$path/llvm@22/bin/clang" ]; then
      export BLOOD_CC="${BLOOD_CC:-$path/llvm@22/bin/clang}"
      export BLOOD_WASM_LD="${BLOOD_WASM_LD:-$path/lld@22/bin/wasm-ld}"
      break
    fi
  done
fi
blood --version | grep -F 'blood 0.0.24 '
export BLOOD_CACHE_DIR="${BLOOD_CACHE_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/museum-small-apocalypses/blood}"
mkdir -p docs/play
(
  cd sim
  blood check
  blood lint
  blood build sim --release --opt s --emit cdylib --target wasm32-unknown-unknown -o ../docs/play/game.wasm
  chmod 644 ../docs/play/game.wasm
)
node tools/bind.mjs
node tools/manifest.mjs
node tools/fonts.mjs
