#!/bin/sh
set -eu

playwright=$(node -p 'require("./package.json").devDependencies["@playwright/test"]')
pnpm=$(node -p 'require("./package.json").packageManager')

docker run --rm --init --ipc=host --platform linux/amd64 \
  --user "$(id -u):$(id -g)" -e HOME=/tmp \
  -v "$PWD:/app" -v /app/node_modules -v /app/.astro -w /app \
  "mcr.microsoft.com/playwright:v${playwright}-noble" \
  sh -ec '
    npm install --global --prefix /tmp "$1"
    export PATH="/tmp/bin:$PATH"
    shift
    pnpm install --frozen-lockfile --ignore-scripts
    pnpm test:e2e "$@"
  ' sh "$pnpm" "$@"
