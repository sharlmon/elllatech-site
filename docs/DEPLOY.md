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
- Set the public HTTPS site URL and SMTP host, sender and credentials before
  relying on recovery. In staging, use a test inbox to confirm the verification
  and password reset links open the intended domain and expire after use.
  Test a disconnected mailbox too. The reset response avoids disclosing
  account membership and cannot guarantee delivery. The domain needs SPF, DKIM and DMARC records in Mailcow or the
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

The owner must select an independent SFTP destination, retention period, alert
mailbox and recovery key custodian. This procedure is inactive until configured.
Use Node 24 and OpenSSH. Keep the database small enough for several in-memory
copies and allow temporary disk space for the snapshot and two encrypted copies.

1. On an isolated recovery machine, generate an RSA key pair. Keep protected
   copies of the private key offline in two places. Only send the public PEM to
   the shop host. Check the public key fingerprint through an independent channel.
2. Install `tools/backup.mjs` alongside the deployment, outside the public directory.
   Give the backup user read access to the live database and WAL files. Use a
   dedicated SSH identity and pinned host key for an alias such as `shop-backup`.
   Restrict it to an SFTP inbox on another machine. Configure independent immutable
   snapshots and expiry on the destination, including cleanup of abandoned .part
   files. The application host must have no access to remove those snapshots.
3. Test a manual send and retrieve the resulting .ell file from the destination.
   Run the restore drill below before scheduling. Verify that failed jobs reach
   the owner through cron mail and monitor missing daily archives independently.

```sh
# Offline recovery machine
umask 077
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out private.pem
openssl pkey -in private.pem -pubout -out public.pem
```

Example backup user's crontab with a working mail relay. Replace the example
address. The command takes an online SQLite snapshot, checks integrity and
foreign keys, encrypts with AES-256-GCM and wraps the key with RSA-OAEP-SHA256.
It reads the remote file back before renaming it. Errors exit nonzero.

```cron
MAILTO=owner@example.invalid
15 2 * * * /usr/bin/node --disable-warning=ExperimentalWarning /srv/elllatech/tools/backup.mjs send /var/lib/elllatech/elllatech.sqlite /etc/elllatech/public.pem shop-backup
```

### Isolated restore drill

Use a clean, access-controlled directory on a disconnected recovery host.
Verify the archive against the independent storage record. Never overwrite a
live database or mix in old WAL files. Keep the private key off the web host.

```sh
node tools/backup.mjs restore downloaded.ell private.pem restored.sqlite
sqlite3 -readonly restored.sqlite 'PRAGMA integrity_check; PRAGMA foreign_key_check; SELECT count(*) FROM bookings;'
```

Expect `ok`, no foreign key violations and the expected booking count. Compare
recent references and payment totals against a known closing summary. Confirm
tracking and staff views in an isolated app copy with outbound access disabled.
Record archive date, recovery time and result, then securely dispose of the
drill data. Repeat after schema or key changes. For a local rehearsal replace
`send` with `snapshot` and the host alias with a new archive filename.
The automated test uses made-up data and covers WAL recovery and tampering.

## Updating

Pull, build, `rsync` the new `.output/` across, then `sudo systemctl restart elllatech`. Database
changes run by themselves on start (`server/db/migrations.ts`). Take a backup first.
