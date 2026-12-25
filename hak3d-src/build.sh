#!/bin/bash
# construit hak3d/ dans le site : ./build.sh [dossier du site]
S=${1:-..}; cd "$(dirname "$0")"; mkdir -p $S/hak3d/tex; rm -f $S/hak3d/*.js
npx esbuild film.js livre.js salle.js --bundle --splitting --format=esm --minify --target=es2021 --outdir=$S/hak3d --chunk-names=trois-[hash] --log-level=warning && ls -la $S/hak3d | tail -n +4
