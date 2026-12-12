#!/bin/sh
# Baut ../gehege3d.min.js aus gehege3d.js + objekte.js und three.js (r187), verkleinert mit esbuild.
# Aufruf: sh hamster-simulation/3d/quelle/bauen.sh   (braucht Node.js; lädt three und esbuild in einen Zwischenordner)
set -e
hier=$(cd "$(dirname "$0")" && pwd)
bau=${TMPDIR:-/tmp}/hamsterheim-3d-bau
mkdir -p "$bau"
[ -d "$bau/node_modules/three" ] || npm install --prefix "$bau" --no-save --silent three@0.187.0 esbuild@0.28
"$bau/node_modules/.bin/esbuild" "$hier/gehege3d.js" --bundle --format=esm --minify --target=es2020 --legal-comments=eof \
  --alias:three="$bau/node_modules/three/build/three.module.js" --alias:three/addons="$bau/node_modules/three/examples/jsm" \
  --outfile="$hier/../gehege3d.min.js"
