#!/usr/bin/env bash
# Build the single-file release and publish it to the GitHub Pages branch (folder architect-jackpot/ only).
set -euo pipefail
cd "$(dirname "$0")"
npm run build:single
npx vite build --mode artifact
REPO_ROOT=$(git rev-parse --show-toplevel)
PAGES_BRANCH=claude/elegant-euler-dsggt5
W=$(mktemp -d)
git -C "$REPO_ROOT" fetch -q origin "$PAGES_BRANCH"
git -C "$REPO_ROOT" worktree add -q --detach "$W" FETCH_HEAD
mkdir -p "$W/architect-jackpot"
cp release/architect-jackpot.html "$W/architect-jackpot/index.html"
git -C "$W" add architect-jackpot
git -C "$W" commit -q -m "${1:-ARCHITECT JACKPOT: update}" || echo "nothing to publish"
git -C "$W" push -q origin "HEAD:$PAGES_BRANCH"
git -C "$REPO_ROOT" worktree remove --force "$W"
echo "published to $PAGES_BRANCH"
