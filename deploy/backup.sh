#!/bin/bash
# Keeps one database dump per weekday.
set -euo pipefail
umask 077
mkdir -p /var/backups/alexandrutone
out=/var/backups/alexandrutone/db-$(date +%u).sql.gz
mysqldump --no-tablespaces --single-transaction alexandrutone | gzip > "$out.tmp"
mv "$out.tmp" "$out"
