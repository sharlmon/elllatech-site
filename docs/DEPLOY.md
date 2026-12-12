# Running the booking system on a server

The public pages can stay on GitHub Pages, but carpet wash booking, tracking and the staff area
need this Node server. One small Linux VPS (1 GB RAM) is enough. These steps assume Ubuntu 24.04,
a domain pointing at the server, and Caddy in front for HTTPS.

## The shared ASUDI server (nginx)

elllatech.com runs on a server that already has nginx in front of other sites, with Node 22. Use the
files in `deploy/` instead of sections 1, 3, 4 and 5 below: build on your own machine with
`NUXT_PUBLIC_BOOKING_API=1 pnpm build`, bundle the staff tool with esbuild
(`tools/staff.ts --bundle --platform=node --format=esm --target=node22 --outfile=staff.mjs`), upload
`.output/` as `app/` with `staff.mjs` and `deploy/*` to one folder, and run `sudo bash install.sh`
there. It gets the certificate, adds the nginx site and a nightly backup, and is safe to run again
for updates. Staff accounts: `cd /srv/elllatech && sudo -u elllatech env DATA_DIR=/var/lib/elllatech node staff.mjs add owner --admin`.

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

### Customer accounts: email and Google (needed for booking)

Booking a carpet wash or repair, and ordering from the shop, need a customer account. Email and
password works with no setup; these two add the emails and the Google button:

```ini
# Our own mail server (Mailcow). Mailbox such as no-reply@the-domain, SMTP over TLS on port 465.
MAIL_HOST=mail.the-domain
MAIL_PORT=465
MAIL_USER=no-reply@the-domain
MAIL_PASS=...
MAIL_FROM=ELLLATECH <no-reply@the-domain>
# Sign in with Google: an OAuth "Web application" client id (Google Cloud console > APIs and
# Services > Credentials). Authorised JavaScript origin: https://the-domain. No secret is needed.
NUXT_PUBLIC_GOOGLE_CLIENT_ID=....apps.googleusercontent.com
```

- The client id is public (it is in the page); it is baked in at build time, so set it before building.
- Without `MAIL_HOST`, nobody gets the confirmation or reset emails (the account still works, but
  "forgot password" cannot help). The domain needs SPF, DKIM and DMARC records in Mailcow or the
  emails land in spam.
- Customer sessions last 30 days. Accounts live in the same SQLite file as everything else.

### M-Pesa for the shop (optional)

Without these the shop still works, with "pay when I collect" only. Add them to the same file:

```ini
MPESA_ENV=sandbox                      # production once Safaricom approves the app
MPESA_CONSUMER_KEY=...                 # from the app on developer.safaricom.co.ke
MPESA_CONSUMER_SECRET=...
MPESA_SHORTCODE=174379                 # paybill number, or the till's store number
MPESA_PASSKEY=...                      # the Lipa na M-Pesa Online passkey Safaricom sends
MPESA_TRANSACTION_TYPE=CustomerBuyGoodsOnline   # for a till; leave out for a paybill
MPESA_PARTY_B=123456                   # the till number (paybill: leave out)
MPESA_CALLBACK_BASE=https://the-domain
MPESA_CALLBACK_SECRET=                 # run: openssl rand -hex 32
```

- The callback address is `MPESA_CALLBACK_BASE/api/mpesa/callback/<secret>`. It is sent to
  Safaricom with each prompt; nothing to register by hand. Keep the secret out of logs and chats;
  if it leaks, set a new one and restart.
- Caddy must not log full request paths for `/api/mpesa/*` (the secret is in the path). The site
  block in section 5 does not turn on access logs; keep it that way, or filter that path.
- Test in the sandbox first with Safaricom's test numbers, then switch `MPESA_ENV=production` with
  the live keys. Prompts must be whole shillings, so product prices are whole shillings.
- Check daily in the staff Orders screen for "money to check". Those are payments M-Pesa reported
  that we could not confirm, money for cancelled orders, or amounts that differ. Compare with the
  till or paybill statement on the M-Pesa portal before marking them checked.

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
