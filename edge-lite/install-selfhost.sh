#!/usr/bin/env bash
set -euo pipefail
[[ $# -eq 1 && "$1" = /* && ! -e "$1" ]] || { echo 'usage: bash edge-lite/install-selfhost.sh /absolute/new-directory' >&2; exit 2; }
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
dest="$1"
command -v cargo >/dev/null; command -v node >/dev/null
node -e 'if(Number(process.versions.node.split(".")[0])<22)process.exit(1)'
mkdir -- "$dest"
cd "$here"
export CARGO_TARGET_DIR="$dest/target"
cargo +1.97.0 test --locked --offline
cargo +1.97.0 build --locked --offline --release --bin glossa-edge-api
RUSTFLAGS='-C link-arg=--max-memory=16777216' cargo +1.97.0 build --locked --offline --release --lib --target wasm32-unknown-unknown
mkdir -- "$dest/worker"
cp worker/{api.mjs,worker.mjs,server.mjs,server.test.mjs,wrangler.toml,.gitignore,Dockerfile,.dockerignore} "$dest/worker/"
cp "$CARGO_TARGET_DIR/wasm32-unknown-unknown/release/glossa_edge_api.wasm" "$dest/worker/glossa_edge.wasm"
GLOSSA_WASM="$dest/worker/glossa_edge.wasm" node tests/authenticated-api.mjs
node "$dest/worker/server.test.mjs"
if [[ -n "${MINIFLARE_MODULE:-}" ]]; then GLOSSA_WASM="$dest/worker/glossa_edge.wasm" node tests/workerd-api.mjs; fi
printf 'Installed bounded API into %s/worker; disabled until configured.\n' "$dest"
