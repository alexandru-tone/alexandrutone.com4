#!/bin/bash
# Installs the files copied by push.sh and restarts the app. Run as root.
set -euo pipefail
# Only the copy that push.sh puts on the server has frontend_dist next to deploy/.
[ -d "$(dirname "$0")/../frontend_dist" ] || { echo "Run this on the server, from ~/release (see DEPLOY.md), not on your own machine." >&2; exit 1; }
[ "$(id -u)" = 0 ] || { echo "Run with sudo." >&2; exit 1; }
release=$(cd "$(dirname "$0")/.." && pwd)
venv=/srv/alexandrutone/venv

# Paths to remove are written out in full, so no empty variable can widen them.
rm -rf /srv/alexandrutone/backend.new /srv/alexandrutone/frontend_dist.new
cp -r "$release/backend" /srv/alexandrutone/backend.new
cp -r "$release/frontend_dist" /srv/alexandrutone/frontend_dist.new
chmod -R u=rwX,go=rX /srv/alexandrutone/backend.new /srv/alexandrutone/frontend_dist.new

[ -x "$venv/bin/pip" ] || python3 -m venv "$venv"
"$venv/bin/pip" install -q --no-cache-dir -r /srv/alexandrutone/backend.new/requirements.txt
(cd /srv/alexandrutone/backend.new && DJANGO_SECRET_KEY=build-only "$venv/bin/python" manage.py collectstatic --noinput -v 0)

# Swap in the new code, keeping the previous one for a manual rollback.
rm -rf /srv/alexandrutone/backend.old /srv/alexandrutone/frontend_dist.old
if [ -d /srv/alexandrutone/backend ]; then mv /srv/alexandrutone/backend /srv/alexandrutone/backend.old; fi
if [ -d /srv/alexandrutone/frontend_dist ]; then mv /srv/alexandrutone/frontend_dist /srv/alexandrutone/frontend_dist.old; fi
mv /srv/alexandrutone/backend.new /srv/alexandrutone/backend
mv /srv/alexandrutone/frontend_dist.new /srv/alexandrutone/frontend_dist

site-manage migrate --noinput
systemctl restart alexandrutone

for _ in $(seq 30); do
  if curl -fs -o /dev/null http://127.0.0.1:8000/api/tutorials; then echo "Released."; exit 0; fi
  sleep 1
done
echo "The app did not come up. See: sudo journalctl -u alexandrutone -n 50" >&2
exit 1
