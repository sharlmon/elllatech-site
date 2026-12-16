// The look of every email: the site's light blue theme. Mail apps ignore stylesheets and SVG, so this
// is plain tables with inline styles and a PNG logo. Each message is written once, as content, and
// turned into both the HTML and the plain-text version, so the two cannot drift apart.

export interface Letter {
  heading: string
  /** Paragraphs, in order. */
  lines: string[]
  /** One large figure, such as a price. */
  figure?: { label: string; value: string }
  reference?: string
  action?: { label: string; url: string }
  /** Small print under the button. */
  note?: string
  greeting?: string
}

const SIGN = 'ELLLATECH Horizon Limited'
const NAVY = '#102845'
const BLUE = '#1a5fc0'
const SOFT = '#4a5d78'
const SKY = '#d6eaff'
const PAGE = '#f4f7fb'
const LINE = '#dbe5f0'
const FONT = "Outfit,'Avenir Next',Avenir,'Segoe UI',Roboto,Arial,sans-serif"

const esc = (v: string) => v.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)

const paragraph = (v: string, size = 16, color = NAVY) =>
  `<p style="margin:0 0 16px;font-size:${size}px;line-height:1.55;color:${color}">${esc(v)}</p>`

/** `site` is the public address of the website; without it the logo and website link are left out. */
export function renderLetter(letter: Letter, site: string) {
  const { heading, lines, figure, reference, action, note, greeting } = letter

  const text = [
    greeting,
    ...lines,
    figure && `${figure.label}: ${figure.value}`,
    reference && `Reference: ${reference}`,
    action && `${action.label}:\n${action.url}`,
    note,
    SIGN
  ].filter(Boolean).join('\n\n')

  const logo = site
    ? `<td style="padding-right:12px"><img src="${esc(site)}/icon-192.png" width="52" height="52" alt="" style="display:block;border:0;border-radius:14px;background:#ffffff"></td>`
    : ''

  const card = figure || reference
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 24px;background:${PAGE};border:1px solid ${LINE};border-radius:16px"><tr><td style="padding:16px 20px">${
      figure ? `<p style="margin:0;font-size:13px;color:${SOFT}">${esc(figure.label)}</p><p style="margin:2px 0 0;font-size:30px;font-weight:700;line-height:1.2;color:${NAVY}">${esc(figure.value)}</p>` : ''
    }${
      reference ? `<p style="margin:${figure ? '12px' : '0'} 0 0;font-size:13px;color:${SOFT}">Reference</p><p style="margin:2px 0 0;font-size:19px;font-weight:700;letter-spacing:0.04em;color:${NAVY}">${esc(reference)}</p>` : ''
    }</td></tr></table>`
    : ''

  const button = action
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 20px"><tr><td style="border-radius:999px;background:${BLUE}"><a href="${esc(action.url)}" style="display:inline-block;padding:14px 28px;border-radius:999px;font-family:${FONT};font-size:16px;font-weight:600;color:#ffffff;text-decoration:none">${esc(action.label)}</a></td></tr></table>
<p style="margin:0 0 16px;font-size:13px;line-height:1.5;color:${SOFT}">Button not working? Copy this link into your browser:<br><a href="${esc(action.url)}" style="color:${BLUE};word-break:break-all">${esc(action.url)}</a></p>`
    : ''

  const website = site ? `<br><a href="${esc(site)}/" style="color:${BLUE};text-decoration:none">${esc(site.replace(/^https?:\/\//, ''))}</a>` : ''

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(heading)}</title>
</head>
<body style="margin:0;padding:0;background:${PAGE};font-family:${FONT};-webkit-text-size-adjust:100%">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${PAGE}" style="background:${PAGE}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid ${LINE};border-radius:24px;font-family:${FONT}">
<tr><td bgcolor="${SKY}" style="background:${SKY};border-radius:23px 23px 0 0;padding:22px 28px">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>${logo}<td>
<p style="margin:0;font-size:20px;font-weight:700;letter-spacing:0.02em;color:${NAVY}">ELLLATECH</p>
<p style="margin:2px 0 0;font-size:10px;font-weight:600;letter-spacing:0.22em;color:${SOFT}">HORIZON LIMITED</p>
</td></tr></table>
</td></tr>
<tr><td style="padding:30px 28px 14px">
<h1 style="margin:0 0 20px;font-size:28px;line-height:1.15;font-weight:700;letter-spacing:-0.02em;color:${NAVY}">${esc(heading)}</h1>
${greeting ? paragraph(greeting) : ''}${lines.map(l => paragraph(l)).join('')}
${card}${button}${note ? paragraph(note, 14, SOFT) : ''}
</td></tr>
<tr><td style="padding:18px 28px 24px;border-top:1px solid ${LINE}">
<p style="margin:0;font-size:13px;line-height:1.6;color:${SOFT}">${SIGN}${website}</p>
</td></tr>
</table>
</td></tr></table>
</body>
</html>`

  return { text, html }
}
