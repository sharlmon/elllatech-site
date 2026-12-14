# Security notes

What the carpet wash booking system does to protect customers and staff, and what is still open.
Keep this file current when a decision changes.

## What it holds

- **Customers:** name, phone number, where to collect carpets, carpet sizes, notes; for repairs, the
  device make and model and what is wrong with it. This is personal
  data under the Kenya Data Protection Act 2019.
- **Staff:** username, a scrypt password hash, sign-in times.
- **Shop orders:** name, phone number, what was bought. M-Pesa prompts and Safaricom's callback
  bodies (phone number, amount, receipt code). No card details, PINs or ID numbers ever reach us:
  the customer types the M-Pesa PIN on their own phone. Money is whole cents in integers.

## Decisions

**Booking form (public)**
- Every field is checked on the server (zod `strictObject`: unknown fields are refused). Lengths,
  sizes (0.5 to 40 ft, at most 10 carpets) and the date (today to 30 days ahead, Nairobi time)
  are limited. Kenyan phone numbers are normalised to `+2547...` or `+2541...`.
- A hidden field catches simple bots. 5 bookings per 10 minutes per address.
- The estimate is worked out again on the server; the browser's figure is never trusted.

**Tracking a booking (customers)**
- The tracking link holds a random 24-byte token. Only its sha256 hash is stored, so a copy of the
  database cannot open anyone's tracking page.
- The tracking page shows status, dates and carpet sizes only: no phone number, staff notes or
  staff names.
- A lost link can be got back with booking number plus phone number. That makes a new token (the
  old link stops working). 5 tries per 15 minutes per address. The answer is the same whether the
  number or the phone was wrong.
- Tracking and staff pages send `x-robots-tag: noindex` and are never prerendered.
- On the booking server no page is prerendered: each shows who is signed in. A page drawn for a
  signed-in customer is sent with `cache-control: private, no-store`.

**Repairs**
- Same protections as carpet bookings: checked fields (unknown fields refused), hidden bot field,
  5 bookings per 10 minutes per address, `RP-` references, tracking token stored only as a hash.
- The form never asks for a PIN, passcode, password or IMEI, and tells customers not to write them.
  Staff ask the customer to unlock the device in the shop.
- The customer approves or declines the quote from the tracking link. The link is the proof of who
  they are; there is no cookie, so another site cannot answer for them. Only a quote waiting for an
  answer can be answered, once (10 tries per 10 minutes per address). Changing it afterwards takes a
  call to the shop; staff record that answer, marked as recorded by staff.
- A changed quote asks the customer again. Every quote, answer and change is in `repair_events`,
  which the database refuses to edit or delete.

**Staff sign-in**
- Passwords: at least 12 characters, hashed with scrypt (N=2^15, random salt) from Node's own crypto.
  Unknown usernames are checked against a dummy hash so timing does not reveal which names exist.
  One message for every failure: "Wrong username or password."
- Lockout after 8 failed tries for 15 minutes. Rate limits: 5 tries per 5 minutes per username,
  20 per 15 minutes per address.
- Sessions live on the server. The cookie holds a random id; the database holds only its hash.
  Cookie: `__Host-elt_staff`, `HttpOnly`, `Secure`, `SameSite=Strict`, path `/`. Ends after 2 hours
  without use or 12 hours in all. Signing out deletes it on the server.
- Every change needs the session's CSRF token in the `X-CSRF-Token` header.
- Two roles. Staff can see and update bookings. Only admins can change prices. Checked on the server
  on every request.
- Staff accounts are made and disabled only from the server's command line (`pnpm staff`), so there
  is no sign-up page to attack.

**Records**
- Every status change, price, quote and note is written to `booking_events` or `repair_events` with
  the staff member's id (empty for the customer's own actions).
  Database triggers refuse to change or delete those rows.
- Security events (sign-ins, lockouts, refused requests, failed checks) are written as JSON lines to
  standard output, with no names, phone numbers, passwords or tokens. systemd's journal keeps them.

**Headers** (set for every response in `nuxt.config.ts` route rules, so prerendered pages get them too)
- `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy:
  strict-origin-when-cross-origin`, `Permissions-Policy` turning off camera, microphone, location
  and payment.
- `Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'`.
- API answers: `Cache-Control: no-store`.
- Server text is shown with Vue's escaping only; no `v-html` in the booking or staff pages.

**Database**
- SQLite with only bound parameters (no SQL built from input). Search text is escaped for `LIKE`.
- The file lives in `DATA_DIR`, outside the web root, readable only by the service user.

**Shop and M-Pesa** (`server/utils/shop.ts`, `server/utils/mpesa.ts`)
- Prices and stock come from the database at the moment of ordering; the browser sends only product
  ids and quantities. Stock is held when the order is placed and put back on cancel or expiry.
- An order is marked paid only when our own STK Query to Safaricom (over our authenticated outbound
  connection) says the prompt was paid, for the amount we asked for in that prompt. A callback alone
  never marks anything paid.
- The callback is only reachable at a secret address (32+ random characters, compared in constant
  time); anything else is a plain 404 and is logged. Bodies are capped at 20 KB, stored as received
  (`mpesa_callbacks`, append-only) and deduplicated by checkout id.
- Money that does not add up waits for a person (`needs_review`): a payment we could not confirm,
  money for a cancelled order, more than the total, a different amount, a repeated receipt. Orders
  with a payment we could not confirm are never cancelled automatically.
- `payments`, `order_events`, `stock_movements` and `mpesa_callbacks` are append-only (triggers).
  Mistakes are fixed with a new row: refunds are negative payments, recorded by admins only, after
  the money is actually returned. An order with money in it cannot be cancelled.
- A receipt code can be counted once (`UNIQUE`). Counter M-Pesa payments need the receipt code, and
  staff are told to check the till statement, not the customer's phone message (fake SMS is common).
- Prompts go only to the phone on the order, at most 3 per 10 minutes per order and 30 seconds
  apart; the endpoints are rate limited per address.
- Staff can only record stock arriving; prices, product details and count corrections are admin-only.

**Carpet and repair payments** (`server/utils/payments.ts`)
- Money taken at the counter for a carpet wash or a repair is a row in `job_payments`, append-only
  (triggers), tied to exactly one job (CHECK), with the staff member who took it. Whole shillings only.
- Counter M-Pesa needs the receipt code; a code is counted once across the whole business (shop
  orders, carpets and repairs).
- Refunds are negative rows, admin-only (checked on the server, refusals logged), never more than was
  paid. A job with money in it cannot be cancelled until it is refunded; a cancelled job takes no money.
- Recording is rate limited (60 per 10 minutes) and logged. Customers see the amount paid, never who
  took it or the receipt codes.

**Reports** (`server/utils/reports.ts`)
- Today is for all staff; reports and the payments CSV are admin-only, checked on the server.
- The CSV export is rate limited (10 per 10 minutes), logged with who and which period, never
  cached, and defuses cells that a spreadsheet would read as a formula (CSV injection).
- Periods are whole Nairobi days, validated as real dates, at most a year.

## Open items (most important first)

1. **Backups.** Before real bookings, configure the encrypted nightly transfer,
   alerting and remote expiry. Verify a restore from off-server storage and record
   the result. The local test does not prove that production is backed up. See `docs/DEPLOY.md`.
2. **Privacy notice and retention.** `/privacy/` must say what the booking form collects, why, for
   how long and who to ask for deletion (Kenya Data Protection Act). Suggested: delete or anonymise
   finished bookings after 12 months. Not built yet.
3. **HTTPS and HSTS.** Must be set at the reverse proxy (Caddy does HTTPS on its own). Add
   `Strict-Transport-Security: max-age=31536000` once HTTPS works on the domain.
4. **Script sources in the CSP.** Not locked down because Nuxt adds inline scripts. Next step:
   nonces through a Nitro plugin, or hashes for the prerendered pages.
5. **Admin two-step sign-in (MFA).** Not done. Until then: long unique passwords, few admins.
6. **Rate limits reset on restart.** They are kept in memory. Fine for one small server; the account
   lockout is stored in the database and does survive restarts.
7. **Real client address behind the proxy.** Set `TRUST_PROXY=1` only when a proxy on the same
   machine sets `X-Forwarded-For`; otherwise anyone could fake their address to dodge rate limits.
8. **M-Pesa not yet tested against Safaricom.** The flow is covered by tests with a pretend
   Safaricom. Before taking real money: run it in the Daraja sandbox end to end, then one small live
   payment and one reversal.
9. **M-Pesa callback address IPs.** Safaricom publishes the addresses callbacks come from. Adding an
   allow-list at Caddy would be a second lock on the callback; not done because the list changes.
10. **Dependencies.** Run `pnpm audit --prod` before each release. Nuxt was raised to 4.6.4 for
   fixes that affect the server (route rules skipped for odd letter case, encoded slashes, error
   text leaking). Still reported (7 December 2026): `tar` (high) and `minimatch` (moderate), both
   used only while building (Nitro's file tracer), not shipped in `.output/server`; `esbuild` (low,
   Windows dev server only). Clear them when Nuxt's dependencies update.
