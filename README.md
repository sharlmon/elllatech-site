# ELLLATECH Horizon Limited: website

Static company website (Nuxt 4, Tailwind 4), built from the ELLLATECH brand pack
(`~/Desktop/work/ELLLATECH-Branding`). Pages: home, services overview and one page for each of the four services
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

## Where things are

- `app/data/services.ts`: the wording for each service (offers, steps, questions). Edit here.
- `app/assets/css/main.css`: brand colours and the Figtree font.
- `app/components/TileMosaic.vue`: four photos cut into the logo's four shapes, as the home page navigation.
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
| `GOOGLE_VERIFICATION` | code | Google Search Console HTML tag |

## Going live with the .com

1. Buy the domain, point its DNS at GitHub Pages (same records as `lensharz.shop`).
2. Set `SITE_BASE_PATH` to `/` and `SITE_URL` to the new address, then run the workflow again.
3. In Search Console, add the property and submit `/sitemap.xml`.

Wording is based on the brand guide. Prices, turnaround times, areas served and opening hours are
deliberately not stated until the owners confirm them.
