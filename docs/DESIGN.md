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
- Kiswahili lines under English headings. Keep them as a quiet second line.
- Visible keyboard focus ring and reduced-motion handling.

### Platform notes
Visitors use cheap Android phones on mobile data as much as iPhones. System fonts and fewer
images help both. Dark mode is not supported yet; the tokens below define dark values so it can be
added in one place later.

## Tokens

| Role | Light | Dark (later) | Contrast |
| --- | --- | --- | --- |
| Surface (page) | #ffffff | #0b1626 | |
| Grouped surface (bands, list backgrounds) | #f3f7fc | #111f33 | |
| Content (text) | #0b2545 navy | #eaf3fd | 15.4:1 on white, 14.3:1 on grouped |
| Secondary text | #3d5a80 | #a9bfd9 | 7.06:1 on white, 6.57:1 on grouped |
| Accent (primary buttons, links) | #1a5fc0 | #4fb3f6 | 6.1:1 on white; white text on it 6.1:1 |
| Signal (fills only, never text on white) | #4fb3f6 sky | | navy on sky 6.68:1; sky on white 2.3:1, so never text |
| Separator | #d3e6f6 | | decorative only |
| Field outline | #6b88ad | | 3.65:1 on white |

Type: headings in Figtree 700 (34, 28, 22 px on phones, larger on wide screens); body in the
system font at 17 px with 1.5 line height; small print 14 px; no text under 12 px. Codes in the
system monospace font.

Layout: content first, one column on phones, grouped bands for lists of choices.

```
phone                          wide screen
+----------------------+       +------------------------------------------+
| logo          search |       | logo   links ...                 search  |
|----------------------|       |------------------------------------------|
| What do you need     |       | What do you need     | [M-Pesa      >]   |
| today?               |       | today?               | [Accessories >]   |
| [M-Pesa          >]  |       | Kiswahili line       | [Repairs     >]   |
| [Accessories     >]  |       |                      | [Carpet wash >]   |
| [Repairs         >]  |       |------------------------------------------|
| [Carpet wash     >]  |       | photo cards, steps, guides, questions    |
|----------------------|       +------------------------------------------+
| [Call]  [WhatsApp]   |
+----------------------+
```

Motion: none beyond press states and a short fade between pages.
