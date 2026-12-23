#!/usr/bin/env bash
# Puts the current checkout on a preview address: scripts/preview.sh <name>
#   -> https://<name>-tecxmate-preview.<account>.workers.dev
# LEARN=1 scripts/preview.sh <name> also shows TECXMATE Learn with its drafts.
# Never upload a preview to tecxmate-site: see wrangler.preview.jsonc.
set -euo pipefail
name="${1:?usage: scripts/preview.sh <name>}"
cd "$(dirname "$0")/.."
trap 'rm -rf .open-next .wrangler' EXIT
NEXT_PUBLIC_SITE_URL=https://www.tecxmate.com NEXT_PUBLIC_LEARN_DRAFTS="${LEARN:-}" pnpm -s cf:build
pnpm exec opennextjs-cloudflare upload --config wrangler.preview.jsonc -- --preview-alias "$name"
