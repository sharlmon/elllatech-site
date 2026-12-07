# Security notes

What the carpet wash booking system does to protect customers and staff, and what is still open.
Keep this file current when a decision changes.

## What it holds

- **Customers:** name, phone number, where to collect carpets, carpet sizes, notes; for repairs, the
  device make and model and what is wrong with it. This is personal
  data under the Kenya Data Protection Act 2019.
- **Staff:** username, a scrypt password hash, sign-in times.
- No payment details, ID numbers or M-Pesa data. Prices are whole cents in integers.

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

## Open items (most important first)

1. **Backups.** Nothing is backed up yet. Before real bookings: a nightly `sqlite3 .backup` copy
   off the server, and one test restore. See `docs/DEPLOY.md`.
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
8. **Dependencies.** Run `pnpm audit --prod` before each release. Nuxt was raised to 4.6.4 for
   fixes that affect the server (route rules skipped for odd letter case, encoded slashes, error
   text leaking). Still reported (7 December 2026): `tar` (high) and `minimatch` (moderate), both
   used only while building (Nitro's file tracer), not shipped in `.output/server`; `esbuild` (low,
   Windows dev server only). Clear them when Nuxt's dependencies update.
