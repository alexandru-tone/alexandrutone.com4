#!/bin/bash
# Prepares a fresh Ubuntu 24.04 server. Safe to run again. Run as root, after deploy/push.sh has copied the files.
set -euo pipefail
# Only the copy that push.sh puts on the server has frontend_dist next to deploy/.
[ -d "$(dirname "$0")/../frontend_dist" ] || { echo "Run this on the server, from ~/release (see DEPLOY.md), not on your own machine." >&2; exit 1; }
[ "$(id -u)" = 0 ] || { echo "Run with sudo." >&2; exit 1; }
here=$(cd "$(dirname "$0")" && pwd)
. /etc/os-release
[ "$VERSION_ID" = 24.04 ] || { echo "Written for Ubuntu 24.04, found $VERSION_ID." >&2; exit 1; }
export DEBIAN_FRONTEND=noninteractive

echo "== swap"
if ! systemd-detect-virt -cq && [ ! -f /swapfile ]; then
  fallocate -l 1G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
  echo 'vm.swappiness=10' > /etc/sysctl.d/99-swap.conf
  sysctl -q --system
fi

echo "== package sources"
apt-get update -q
apt-get install -yq ca-certificates curl gnupg
install -d -m 755 /etc/apt/keyrings
curl -fsSL https://repo.mysql.com/RPM-GPG-KEY-mysql-2025 | gpg --dearmor --yes -o /etc/apt/keyrings/mysql.gpg
echo "deb [signed-by=/etc/apt/keyrings/mysql.gpg] https://repo.mysql.com/apt/ubuntu/ $VERSION_CODENAME mysql-8.4-lts" \
  > /etc/apt/sources.list.d/mysql.list
curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /etc/apt/keyrings/caddy.gpg
echo "deb [signed-by=/etc/apt/keyrings/caddy.gpg] https://dl.cloudsmith.io/public/caddy/stable/deb/debian any-version main" \
  > /etc/apt/sources.list.d/caddy.list
chmod 644 /etc/apt/keyrings/*.gpg
apt-get update -q

echo "== packages"
apt-get install -yq --no-install-recommends mysql-community-server mysql-community-client libmysqlclient-dev libssl-dev zlib1g-dev \
  python3-venv python3-dev build-essential pkg-config caddy cron

echo "== MySQL"
install -m 644 "$here/mysql-small.cnf" /etc/mysql/mysql.conf.d/zz-small.cnf
systemctl enable -q mysql
systemctl restart mysql

echo "== application user, settings and database"
id app >/dev/null 2>&1 || useradd --system --home-dir /srv/alexandrutone --shell /usr/sbin/nologin app
install -d -m 755 /srv/alexandrutone
if [ ! -f /etc/alexandrutone.env ]; then
  # A new random value for a key or password.
  secret() { python3 -c 'import secrets; print(secrets.token_urlsafe(48))'; }
  (umask 027; cat > /etc/alexandrutone.env <<ENV
DJANGO_SECRET_KEY=$(secret)
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
DJANGO_SECURE_COOKIES=0
DJANGO_CSRF_TRUSTED_ORIGINS=
FRONTEND_DIST=/srv/alexandrutone/frontend_dist
DB_NAME=alexandrutone
DB_USER=app
DB_PASSWORD=$(secret)
DB_HOST=localhost
ENV
  )
  chgrp app /etc/alexandrutone.env
fi
db_password=$(sed -n 's/^DB_PASSWORD=//p' /etc/alexandrutone.env)
# Passed on stdin, so the password never shows up in the process list.
mysql <<SQL
CREATE DATABASE IF NOT EXISTS alexandrutone CHARACTER SET utf8mb4;
CREATE USER IF NOT EXISTS 'app'@'localhost' IDENTIFIED BY '$db_password';
ALTER USER 'app'@'localhost' IDENTIFIED BY '$db_password';
GRANT ALL PRIVILEGES ON alexandrutone.* TO 'app'@'localhost';
SQL

echo "== services"
install -m 644 "$here/gunicorn.service" /etc/systemd/system/alexandrutone.service
install -m 755 "$here/site-manage" /usr/local/bin/site-manage
[ -f /etc/caddy/site.env ] || echo 'SITE_ADDRESS=:80' > /etc/caddy/site.env
install -d /etc/systemd/system/caddy.service.d
printf '[Service]\nEnvironmentFile=/etc/caddy/site.env\n' > /etc/systemd/system/caddy.service.d/site.conf
install -m 644 "$here/Caddyfile" /etc/caddy/Caddyfile
install -m 755 "$here/backup.sh" /usr/local/sbin/alexandrutone-backup
echo '0 3 * * * root /usr/local/sbin/alexandrutone-backup' > /etc/cron.d/alexandrutone-backup
systemctl daemon-reload
systemctl enable -q alexandrutone caddy cron
systemctl restart caddy cron

echo "Server ready. Next: sudo bash $here/release.sh"
