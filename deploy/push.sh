#!/bin/bash
# Run on your machine: builds React and copies the app to ~/release on the server.
#   deploy/push.sh ubuntu@SERVER            copy only (first time, before setup.sh)
#   deploy/push.sh ubuntu@SERVER release    copy and go live
# Extra ssh options (such as -i key.pem) go in SSH_OPTS.
set -euo pipefail
target=${1:?usage: deploy/push.sh user@server [release]}
cd "$(dirname "$0")/.."

(cd frontend && npm ci --silent && npm run build)

# Mirror a local folder to the server, deleting files that no longer exist here.
sync() { rsync -az --delete -e "ssh ${SSH_OPTS:-}" "$@"; }
ssh ${SSH_OPTS:-} "$target" mkdir -p release
sync --exclude __pycache__ --exclude staticfiles backend/ "$target:release/backend/"
sync frontend/dist/ "$target:release/frontend_dist/"
sync deploy/ "$target:release/deploy/"

if [ "${2:-}" = release ]; then
  ssh ${SSH_OPTS:-} "$target" sudo bash release/deploy/release.sh
fi
