#!/usr/bin/env bash
# Rebuild the project page and the demo app into a gh-pages checkout.
# Usage: scripts/build-pages.sh PATH_TO_GH_PAGES_CHECKOUT
# Keeps deck/ and evals/; replaces the root page, assets/, app/ and 404.html.
# Use a separate worktree (git worktree add ../ghp gh-pages): gh-pages has no .gitignore.
set -euo pipefail
out="${1:?usage: scripts/build-pages.sh PATH_TO_GH_PAGES_CHECKOUT}"
root="$(cd "$(dirname "$0")/.." && pwd)"

(cd "$root/frontend" && npm run build:pages)

rm -rf "$out/index.html" "$out/404.html" "$out/assets" "$out/app"
cp -r "$root/site/." "$out/"
mkdir "$out/app"
cp -r "$root/frontend/dist/." "$out/app/"
# GitHub Pages only reads the root 404.html: it serves the app for deep links like /app/history.
mv "$out/app/404.html" "$out/404.html"
echo "Built into $out. Review, then commit and push gh-pages."
