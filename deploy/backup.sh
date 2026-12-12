#!/bin/sh
# /etc/cron.daily/elllatech-backup: one consistent copy a day, kept 30 days.
set -eu
umask 077
mkdir -p /var/backups/elllatech
out=/var/backups/elllatech/$(date +%F).sqlite
rm -f "$out"
OUT="$out" /usr/local/bin/node -e 'const {DatabaseSync}=require("node:sqlite");new DatabaseSync("/var/lib/elllatech/elllatech.sqlite").prepare("VACUUM INTO ?").run(process.env.OUT)' 2>/dev/null
find /var/backups/elllatech -name '*.sqlite' -mtime +30 -delete
