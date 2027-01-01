#!/usr/bin/env bash
# Builds the site and packs it into one file that runs on the server with Node alone.
set -euo pipefail
out=$(realpath -m "${1:-site.tar.gz}")
SERVER_BUILD=1 npx next build
app=.next/standalone
cp -r public "$app/"
cp -r .next/static "$app/.next/"
cp deploy/panel-login.mjs deploy/database-setup.sh "$app/"
rm -rf "$app/.data"
tar -czf "$out" -C "$app" .
