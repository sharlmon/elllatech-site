# Running the booking system on a server

The public pages can stay on GitHub Pages, but carpet wash booking, tracking and the staff area
need this Node server. One small Linux VPS (1 GB RAM) is enough. These steps assume Ubuntu 24.04,
a domain pointing at the server, and Caddy in front for HTTPS.

## 1. Prepare the server

```bash
sudo adduser --system --group --home /srv/elllatech elllatech
sudo mkdir -p /var/lib/elllatech && sudo chown elllatech:elllatech /var/lib/elllatech && sudo chmod 700 /var/lib/elllatech
```

Install Node 24 (from NodeSource or nvm) and pnpm 11. SSH keys only, no root login, firewall open
for 22, 80 and 443 only.

## 2. Build

On the server (or build elsewhere and copy `.output/` across):

```bash
git clone https://github.com/sharlmon/elllatech-site.git && cd elllatech-site
pnpm install --frozen-lockfile
NUXT_PUBLIC_BOOKING_API=1 NUXT_PUBLIC_SITE_URL=https://the-domain \
NUXT_PUBLIC_WHATSAPP_NUMBER=+2547XXXXXXXX NUXT_PUBLIC_HOURS="..." NUXT_PUBLIC_ESTATE="..." \
pnpm build
sudo rsync -a --delete .output/ /srv/elllatech/app/
```

## 3. Settings

`/etc/elllatech.env`, owned by root, mode 640, group `elllatech`:

```ini
NODE_ENV=production
HOST=127.0.0.1
PORT=3400
DATA_DIR=/var/lib/elllatech
TRUST_PROXY=1
NUXT_PUBLIC_BOOKING_API=1
NUXT_PUBLIC_SITE_URL=https://the-domain
NUXT_PUBLIC_WHATSAPP_NUMBER=+2547XXXXXXXX
```

`HOST=127.0.0.1` keeps the app off the internet; only Caddy talks to it. `TRUST_PROXY=1` is right
only because Caddy runs on the same machine.

## 4. systemd service

`/etc/systemd/system/elllatech.service`:

```ini
[Unit]
Description=ELLLATECH website and bookings
After=network.target

[Service]
User=elllatech
Group=elllatech
EnvironmentFile=/etc/elllatech.env
ExecStart=/usr/bin/node /srv/elllatech/app/server/index.mjs
Restart=on-failure
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=/var/lib/elllatech

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now elllatech
journalctl -u elllatech -f      # security events appear here as JSON lines
```

## 5. Caddy (HTTPS)

`/etc/caddy/Caddyfile`:

```
the-domain {
  encode gzip
  header Strict-Transport-Security "max-age=31536000"
  header -Server
  reverse_proxy 127.0.0.1:3400
}
```

## 6. First admin and staff

```bash
cd elllatech-site   # the cloned repository from step 2
sudo -u elllatech env DATA_DIR=/var/lib/elllatech pnpm staff add owner --admin
sudo -u elllatech env DATA_DIR=/var/lib/elllatech pnpm staff add wanjiru
```

Each asks for a password (at least 12 characters). Other commands: `pnpm staff list`,
`pnpm staff password <name>`, `pnpm staff disable <name>`, `pnpm staff enable <name>`.
Then sign in at `https://the-domain/staff/` and set the price per square foot under Prices.
Until a price is set, the booking form takes bookings without showing an estimate.

## 7. Backups

Nightly copy, kept for 30 days, then copied off the server (another machine or cloud storage):

```bash
# /etc/cron.daily/elllatech-backup
#!/bin/sh
set -e
mkdir -p /var/backups/elllatech && chmod 700 /var/backups/elllatech
sqlite3 /var/lib/elllatech/elllatech.sqlite ".backup /var/backups/elllatech/$(date +%F).sqlite"
find /var/backups/elllatech -name '*.sqlite' -mtime +30 -delete
```

Restore once to check it works: stop the service, copy a backup to
`/var/lib/elllatech/elllatech.sqlite` (owned by `elllatech`), start the service.

## Updating

Pull, build, `rsync` the new `.output/` across, then `sudo systemctl restart elllatech`. Database
changes run by themselves on start (`server/db/migrations.ts`). Take a backup first.
