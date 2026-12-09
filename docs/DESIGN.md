# Design review and system

Reviewed with the Apple design skill (Apple's Human Interface Guidelines, `~/.claude/skills/apple-design`).
The site is a mobile-first website, so the guidelines' principles and foundations apply
(accessibility, colour, type, layout, writing); Apple's app-only conventions do not. Most visitors
arrive on a phone after scanning a QR code in the estate.

## Design review: ELLLATECH website (December 2026)

### Summary
Needs work. The colours already pass contrast and the phone layout puts Call and WhatsApp within
thumb reach. But the home page tells visitors about the four services three times. The page headers
use a dark gradient with decorative circles and glowing text that could belong to any tech startup.
Form fields are hard to see, and text sizes ignore the reader's own font setting. The thing worth
being remembered by is already in the product: the counter question "What do you need today?" and
booking numbers people read out over the phone, like an M-Pesa code.

### Critical
- **What**: form field borders are #d3e6f6 on white, 1.28:1. On a sunny day in the estate the fields
  disappear.
  **Why**: `accessibility.md › Vision`: "ensure all information in your app is legible ... enough
  contrast between foreground text and icons and background colors". Applying that to field
  outlines (the WCAG 3:1 rule for controls) is our judgment.
  **Fix**: a new `field` colour, #6b88ad (3.65:1 on white, 3.39:1 on the grouped background), for
  every input, select and text area.
- **What**: body text is fixed at 16px, so a phone's larger-text setting has no effect.
  **Why**: `accessibility.md › Vision`: "Support larger text sizes ... by at least 200 percent";
  `typography.md › Ensuring legibility`: default 17 pt on phones.
  **Fix**: body 1.0625rem (17px at the default), set in rem so it follows the reader's setting.

### Improvements
- **High: buttons have no press state.** `buttons.md › Best practices`: "Always include a press state
  for a custom button." Fix: buttons darken and shrink to 97% while pressed; hover lift removed.
- **High: content that moves by itself.** The scrolling text band, floating photos and fade-in on
  scroll. `accessibility.md › Cognitive`: "Be cautious with fast-moving and blinking animations."
  Fade-in also hides content until the script runs. Fix: remove all three; keep only the short fade
  between pages.
- **Medium: the see-through header and bottom bar have no plain version.** `liquid-glass.md ›
  Which variant`: blur must still read when people "turn on Reduce Transparency". Fix: solid white
  under `prefers-reduced-transparency`, and a plain-white fallback where blur is not supported.
- **Medium: the back-to-top button floats over content next to the Call and WhatsApp bar.**
  `designing-for-ios.md › Best practices`: "limiting the number of onscreen controls". Fix: remove
  it; the header stays at the top on every page.
- **Medium: the QR page shows the logo twice, in the header and again large.** `branding.md › Best
  practices`: "Resist the temptation to display your logo throughout". Fix: drop the large one.

### Craft notes
- **High: the page headers are a template.** The headers use a navy gradient with glows, two
  decorative circles, a "Based in Kenya" pill and a gradient-filled headline on every page. The
  skill names the "gradient accent" hero as a default. `branding.md › Best practices`: "Ensure
  branding always defers to content." Fix: inner pages get a light header: large navy title on a
  pale blue band. The home page keeps the one navy header, in solid navy, with no glow or circles.
- **High: the home page repeats itself.** The hero photo mosaic, a "What do you need today?" grid,
  then large service cards all list the same four services. `layout.md › Visual hierarchy`: "Use
  progressive disclosure". Fix: the hero carries the counter question with the four services as
  large rows, the same pattern as the QR page. The photo cards stay below; the mosaic and the
  separate grid go.
- **Medium: typography.** Figtree everywhere. `branding.md › Best practices`: "use a custom font for
  headlines and subheadings while using system fonts for body copy". Fix: Figtree for headings
  only; body text and controls in the phone's own font (Roboto on Android, San Francisco on iPhone).
  This is also lighter on data.
- **Signature: the code chip.** Booking numbers (`CW-7K3MPQ`, `RP-7K3MPQ`) are set like an M-Pesa
  confirmation code: monospaced, spaced, in a navy chip. Every Kenyan reads those codes daily. That
  is the one bold element. Everything around it stays quiet.

### What works
- Colour pairs already pass: navy on white 15.4:1, secondary text 7.06:1, button blue 6.1:1,
  white on button blue 6.1:1, navy on sky 6.68:1.
- Call and WhatsApp in a bottom bar on phones (`designing-for-ios.md › Best practices`: controls
  "in the middle or bottom area of the display").
- Sentence case used consistently on buttons and headings (`writing.md › Best practices`: choose a
  rule "and apply them consistently"). Keep it.
- English only: the Kiswahili lines and page were removed at the owners' request (December 2026).
- Visible keyboard focus ring and reduced-motion handling.

### Platform notes
Visitors use cheap Android phones on mobile data as much as iPhones. System fonts and fewer
images help both. Dark mode is not supported yet; the tokens below define dark values so it can be
added in one place later.

## AstraeHomes look (December 2026)

The owners asked for the layout and feel of the AstraeHomes site (astraehomes.com) in ELLLATECH's
blue and white. What was carried over, and how its colours were mapped:

- **Type:** Outfit for everything (served from the site, SIL Open Font License). Large headlines
  at weight 400 with tight letter spacing (-0.035em); section headings 500; card titles 600.
  Uppercase, widely spaced eyebrows above section titles. This replaces Figtree headings with
  system-font body text from the review above.
- **Colour mapping:** AstraeHomes' navy is ELLLATECH navy (#0b2545) and button blue (#1a5fc0);
  its lilac accent is ELLLATECH sky (#4fb3f6), used for fills and for text only on navy
  (6.68:1). Eyebrows on white are text blue (#1b66cc).
- **Public pages:** a 78 px white header that blurs what scrolls under it, with pill links
  (the current page outlined in blue) and a 44 px menu button. The home page opens with full-width photo slides (one per line of work, dark shade,
  sky "next step" pill and a see-through pill, round arrow buttons and dots), then the counter
  question, photo cards, numbered steps under a blue rule, one navy band, guides, questions as
  cards with icon tiles, and a closing photo band. The footer is white with a top rule. The phone menu is short: four tiles (carpet wash, repair, shop, track), five plain links and "Get a quote"; everything else is in the footer and search.
- **Staff:** a navy sidebar (266 px, slides in on phones) grouped as Work, Shop and Business, the
  current page marked with a sky bar; a slim white bar with who is signed in; pages on the pale
  band. Sign in is a split card with a photograph. Today opens with four headline figures
  (takings, jobs due, money to check, new today; money to check turns amber when there is any),
  then the work lists, two columns on wide screens.
- **Booking and tracking:** the carpet and repair forms go in three steps with a "Step X of 3"
  bar; Next checks only the step on screen and moves focus to the first field that needs fixing,
  marked with a red outline and a message under it. The last step shows a summary with Change
  buttons. Tracking shows the job as a timeline: an icon track across the top, then each step with
  its time, "Now" and "Next" pills, and the planned day under the step it applies to. Booking and
  shop pages have their own bottom bar, so the "Get a quote" bar is hidden there.
- **Kept from the review:** 17 px body in rem, field outlines at 3.65:1, press states, solid
  bars when the reader asks for less transparency, no automatic movement when they ask for
  reduced motion (the slides then stay still and pause on hover or focus anyway).

## Horizon Counter look (December 2026)

The owners asked for a unique, premium design instead of the AstraeHomes layout. The idea: a quiet
ledger for four trades under one counter, with one bold element that only ELLLATECH has.

- **Horizon:** the home page opens on deep navy (`abyss`, #061529) with a fine grid and a sky glow
  along the foot, ending in a thin glowing horizon line. Page headers on inner pages end in the same
  hairline. The closing band and footer reuse the glow (`.glow-band`), and the footer carries a
  large outlined ELLLATECH wordmark.
- **The ticket:** the home hero shows an example booking ticket (code chip, progress dots, "Follow
  your own booking"), the code-chip idea from the earlier review made the centrepiece. It is
  labelled "Example booking" and is an illustration only.
- **Service index:** the four services are numbered rows (`.index-row`) with a small photo and a
  round arrow, not cards. Phones drop the photo to save data.
- **Type:** still Outfit. Headlines are larger and lighter with tighter spacing; eyebrows get a
  short sky tick in front; numerals and codes use the monospace stack; the steps use large outlined
  numerals.
- **Lists:** guides and questions are hairline rows. Questions open with a plus that turns to a cross.
- **Buttons:** primary is navy (blue on hover); on navy bands it stays sky with navy text.
- **Header:** quiet text links, a sky dot under the current page, "Track" as a plain link.
- **Kept:** contrast pairs, 17 px rem body, field outlines, press states, reduced-motion handling,
  no automatic movement. The home photo slides are no longer used on the home page (`HeroSlides.vue`
  remains for reuse).

## Tokens

| Role | Light | Contrast |
| --- | --- | --- |
| Surface (page) | #ffffff | |
| Grouped surface (bands, staff workspace) | #f4f7fb | |
| Content (text) | #0b2545 navy | 15.4:1 on white |
| Secondary text | #4a5d78 | 6.6:1 on white |
| Accent (primary buttons, links) | #1a5fc0 | 6.1:1 on white; white text on it 6.1:1 |
| Signal (fills, text on navy) | #4fb3f6 sky | navy on sky 6.68:1; sky on white 2.3:1, so never text on white |
| Separator | #dbe5f0 | decorative only |
| Field outline | #6b88ad | 3.65:1 on white |

Type: Outfit; headlines 400, section headings 500, card titles 600; body 17 px with 1.55 line
height; small print 14 px; no text under 12 px. Codes in the system monospace font.

Motion: press states, a short fade between pages, and the home page slides (every 7 seconds, not at all with reduced motion, paused on hover or focus).
