# ELLLATECH Horizon Limited: website

Static company website (Nuxt 4, Tailwind 4) in the blue and white brand, with the owners' logo
(`~/Desktop/ELLLATECH-detailed.svg`; `pnpm brand` remakes the web logo files and icons from it). Pages: home, services overview and one page for each of the four services
(`/services/laundry/`, `/fintech/`, `/ict/`, `/digital/`), for business, how it works, quote, questions,
two detail pages under each service (`app/data/offerings.ts`), pricing,
guides (`app/data/guides.ts`), glossary, site map, gallery, work with us, about, contact, privacy and photo
credits.

## Work on it

Needs Node 24 and pnpm 11.

```bash
pnpm install
pnpm dev          # http://localhost:3400
pnpm typecheck
pnpm generate     # static site in .output/public
```

## Phone app feel

With the booking server on, the home page is an app-style list of services (`app/components/AppHome.vue`)
and the bottom bar has a Book button. The site can be added to a phone's home screen
(`public/site.webmanifest`). Sections fade in on scroll (`app/plugins/reveal.client.ts`); visitors who
ask for reduced motion get none.

## Where things are

- `app/data/services.ts`: the wording for each service (offers, steps, questions). Edit here.
- `app/assets/css/main.css`: brand colours, the Outfit font and the shared styles (header, hero slides, cards, staff sidebar).
- `app/components/HeroSlides.vue`: the home page photo slides, one per line of work. `app/components/StaffShell.vue`: the staff sidebar.
- `public/brand/`: logo files from the brand pack.
- `public/photos/` and `app/data/photos.ts`: the photographs (free Unsplash photos, credited on `/credits/`). To use the owners' own photos, save a 1400 px wide `NAME.webp`, an 800 px wide `NAME-800.webp` and a `NAME.jpg` (for sharing previews) under the same name, and update the description in `photos.ts`.

## Settings (no code change needed)

Set these as GitHub repository variables (Settings, Secrets and variables, Actions, Variables).
Anything left empty is simply not shown on the site.

| Variable | Example | What it does |
|---|---|---|
| `SITE_BASE_PATH` | `/` or `/elllatech-site/` | `/` on the `.com`; the repository name on github.io |
| `SITE_URL` | `https://elllatech.com` | Leave empty until the domain is live: while empty, every page is `noindex` and `robots.txt` blocks crawlers |
| `WHATSAPP_NUMBER` | `+2547XXXXXXXX` | WhatsApp buttons |
| `PHONE` | `+2547XXXXXXXX` | Call buttons (falls back to the WhatsApp number) |
| `EMAIL` | `hello@elllatech.com` | Email link |
| `ADDRESS` | `Street, Town` | Address on the contact page |
| `HOURS` | `Mon to Sat, 7am to 9pm` | Opening hours on the QR page, agent page and posters |
| `ESTATE` | `Example Estate` | "Your neighbours in ..." on the QR page |
| `GOOGLE_VERIFICATION` | code | Google Search Console HTML tag |

## Going live with the .com

1. Buy the domain, point its DNS at GitHub Pages (same records as `lensharz.shop`).
2. Set `SITE_BASE_PATH` to `/` and `SITE_URL` to the new address, then run the workflow again.
3. In Search Console, add the property and submit `/sitemap.xml`.

Wording is based on the brand guide. Prices, turnaround times, areas served and opening hours are
deliberately not stated until the owners confirm them.

## QR codes and posters

- `/karibu/` is the QR landing page: one question and four big choices, built for phones on slow data.
- Each poster has its own code (`?src=gate`). The spots are listed in `app/data/scan.ts`. When a visitor
  came from a poster, their WhatsApp message ends with where they found us, so the owners can tell which
  posters work. Nothing is tracked or stored beyond the visitor's own browser tab.
- `pnpm qr` makes the codes in `public/qr/` (pointing at the github.io test address). Once the domain is
  live: `SITE_URL=https://the-domain pnpm qr`, deploy, then print `/posters/` (A4, no margins, background
  graphics on). Posters made from the test address say so in small print.

## Booking, repairs and the shop

Booking a carpet wash or a repair, and ordering from the shop, need a customer account:

- `/account/`: sign up or sign in with email and password, or with Google. Shows the customer's
  bookings and orders and their details. Confirmation and password-reset links are sent through our own
  mail server. Browsing and tracking need no account.
- The Google button and the emails need settings: see [docs/DEPLOY.md](docs/DEPLOY.md).

- `/book/carpet/`: booking form with a live estimate (price per square foot, minimum charge,
  collection fee). Gives a booking number such as `CW-7K3MPQ` and a private tracking link.
- `/book/repair/`: repair booking for phones, tablets and laptops. Gives a number such as `RP-7K3MPQ`.
  Staff check the device and send a quote; the customer approves or declines it on their tracking page.
- `/shop/`: phone and computer accessories, ordered online and collected at the shop. Pay with an
  M-Pesa prompt on the phone, or cash or M-Pesa at the counter. Gives a number such as `SH-7K3MPQ`.
- `/track/`: customers follow their booking, repair or order, or find it again with its number and phone.
- `/staff/`: **Today**, what needs doing now across carpets, repairs and the shop, with today's
  takings. Each row opens the list it counts.
- `/staff/carpets/`, `/staff/repairs/`: staff see and search carpet bookings and repairs, move them along, send repair
  quotes, set prices, add notes and send the customer a WhatsApp update. They take payment at the counter
  (cash or M-Pesa to the till, with its receipt code) and see what is still owed; admins record refunds
  and set carpet prices. The customer's tracking page shows what they have paid.
- `/staff/orders/` and `/staff/products/`: shop orders (take payment at the counter, check M-Pesa,
  money to check, refunds for admins) and products (staff add stock; admins add products and prices).
- `/staff/reports/` (admins): takings for the whole business (shop, carpet wash, repairs) by method
  and by day, finished carpet and repair work,
  best sellers, which QR posters bring customers, and a CSV of payments for the accountant.

This part needs the Node server (`pnpm build`, SQLite file in `DATA_DIR`), not GitHub Pages. On
the static site the form falls back to sending the booking by WhatsApp. Set-up:
[docs/DEPLOY.md](docs/DEPLOY.md). Security decisions and open items: [docs/SECURITY.md](docs/SECURITY.md).

```bash
NUXT_PUBLIC_BOOKING_API=1 pnpm dev   # booking, tracking and staff area on localhost:3400
pnpm staff add owner --admin         # make a staff account (asks for a password)
pnpm test                            # pricing, booking, repair, shop, M-Pesa, account and sign-in tests
```
