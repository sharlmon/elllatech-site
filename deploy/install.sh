#!/usr/bin/env bash
# Installs or updates ELLLATECH on the shared nginx server. Run on the server, from the uploaded folder:
#   sudo bash install.sh
# The folder holds app/ (the .output build), staff.mjs and the files beside this script.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
ip=157.173.110.122
[ "$(id -u)" = 0 ] || { echo "Run with sudo."; exit 1; }

id elllatech >/dev/null 2>&1 || adduser --system --group --no-create-home --home /srv/elllatech elllatech
install -d -m 755 /srv/elllatech
install -d -m 700 -o elllatech -g elllatech /var/lib/elllatech
rsync -a --delete --chown=root:root --chmod=D755,F644 "$here/app/" /srv/elllatech/app/
install -m 644 "$here/staff.mjs" /srv/elllatech/staff.mjs
[ -f /etc/elllatech.env ] || install -m 640 -o root -g elllatech "$here/elllatech.env" /etc/elllatech.env
install -m 644 "$here/elllatech.service" /etc/systemd/system/elllatech.service
install -m 755 "$here/backup.sh" /etc/cron.daily/elllatech-backup
systemctl daemon-reload
systemctl enable --quiet elllatech
systemctl restart elllatech
for _ in $(seq 20); do curl -fs -o /dev/null http://127.0.0.1:3400/ && break; sleep 1; done
curl -fsS -o /dev/null http://127.0.0.1:3400/ || { echo "The app did not start: journalctl -u elllatech -n 30"; exit 1; }
echo "App is running."

conf=/etc/nginx/sites-available/elllatech.conf
link=/etc/nginx/sites-enabled/elllatech.conf
if [ ! -f /etc/letsencrypt/live/elllatech.com/fullchain.pem ]; then
  for name in elllatech.com www.elllatech.com; do
    # ask the domain's own nameserver: this server's resolver can remember "no record" for a while
    ns=$(dig +short NS elllatech.com | head -1)
    got=$(dig +short A "$name" @"$ns" | head -1 || true)
    [ "$got" = "$ip" ] || { echo "$name does not point here yet (${got:-no record}). Run this again when it does."; exit 1; }
  done
  printf 'server {\n  listen 80;\n  listen [::]:80;\n  server_name elllatech.com www.elllatech.com;\n  location / { return 404; }\n}\n' > "$conf"
  ln -sfn "$conf" "$link"
  nginx -t && systemctl reload nginx
  certbot certonly --nginx --non-interactive -d elllatech.com -d www.elllatech.com
fi
install -m 644 "$here/nginx.conf" "$conf"
ln -sfn "$conf" "$link"
nginx -t || { rm -f "$link"; echo "nginx rejected the site; it was switched off again."; exit 1; }
systemctl reload nginx
echo "DONE: https://elllatech.com"
