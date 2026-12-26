#!/bin/sh
set -eu

playwright=$(node -p 'require("./package.json").devDependencies["@playwright/test"]')
pnpm=$(node -p 'require("./package.json").packageManager')
uid=$(id -u)
gid=$(id -g)
cache_dir="$PWD/node_modules/.cache/docker-deps"
mkdir -p "$cache_dir"

docker run --rm --init --ipc=host --platform linux/arm64 \
  --user "$uid:$gid" -e HOME=/tmp \
  -v "$PWD:/app" -w /app \
  -v "$cache_dir:/cache" \
  --tmpfs "/app/node_modules:exec,uid=$uid,gid=$gid" \
  --tmpfs "/app/.astro:uid=$uid,gid=$gid" \
  "mcr.microsoft.com/playwright:v${playwright}-noble" \
  sh -ec '
    npm install --global --prefix /tmp --cache /cache/npm --prefer-offline "$1"
    export PATH="/tmp/bin:$PATH"
    shift
    pnpm install --frozen-lockfile --ignore-scripts --store-dir /cache/pnpm --prefer-offline
    pnpm exec playwright test "$@"
  ' sh "$pnpm" "$@"
