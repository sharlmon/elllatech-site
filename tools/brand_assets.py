"""Makes the website's logo files and icons from the owners' logo (~/Desktop/ELLLATECH-detailed.svg).
The artwork itself is not changed: the files below only crop it, drop the white square behind it,
and keep the symbol on its own (the phone, gear and carpet, without the name).
Run: python3 tools/brand_assets.py   (needs Google Chrome for the PNG icons)
"""
import os, re, subprocess, tempfile

SRC = os.path.expanduser('~/Desktop/ELLLATECH-detailed.svg')
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, '..', 'public')
BRAND = os.path.join(PUB, 'brand')
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

svg = open(SRC).read()
body = re.sub(r'<rect width="1254" height="1254" fill="#FFFFFF"/>', '', svg.split('>', 1)[1].rsplit('</svg>', 1)[0])
symbol_group = re.search(r'<g transform="translate\(65 90\) scale\(\.84\)">.*?</g>', body, re.S).group(0)

def wrap(vb, inner, label):
    w, h = vb.split()[2:]
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}" role="img" aria-label="{label}">'
            f'<title>{label}</title>{inner}</svg>\n')

os.makedirs(BRAND, exist_ok=True)
for old in os.listdir(BRAND):
    os.remove(os.path.join(BRAND, old))

files = {
    'ELLLATECH-logo.svg': wrap('92 392 1072 470', body.replace('<title id="title">ELLLATECH — HORIZON LIMITED</title>', '').replace(re.search(r'<desc.*?</desc>', body, re.S).group(0), ''), 'ELLLATECH Horizon Limited'),
    # The symbol is a little wider than tall: centre it in a square for icons.
    'ELLLATECH-symbol.svg': wrap('86 368 540 540', symbol_group, 'ELLLATECH'),
}
for name, data in files.items():
    open(os.path.join(BRAND, name), 'w').write(data)

def png(svg_name, out, size, pad=0.0, bg='transparent'):
    html = (f'<!doctype html><html><body style="margin:0;background:{bg};width:{size}px;height:{size}px;display:flex;align-items:center;justify-content:center">'
            f'<img src="file://{os.path.join(BRAND, svg_name)}" style="width:{100-2*pad*100:.0f}%;height:{100-2*pad*100:.0f}%;object-fit:contain"></body></html>')
    with tempfile.NamedTemporaryFile('w', suffix='.html', delete=False) as f:
        f.write(html)
    args = [CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
            f'--window-size={size},{size}', f'--screenshot={out}', 'file://' + f.name]
    if bg == 'transparent':
        args.insert(-1, '--default-background-color=00000000')
    subprocess.run(args, check=True, capture_output=True, timeout=60)
    os.remove(f.name)

png('ELLLATECH-symbol.svg', os.path.join(PUB, 'favicon-32.png'), 32)
png('ELLLATECH-symbol.svg', os.path.join(PUB, 'apple-touch-icon.png'), 180, pad=.08, bg='#ffffff')
png('ELLLATECH-symbol.svg', os.path.join(PUB, 'icon-192.png'), 192, pad=.1, bg='#ffffff')
png('ELLLATECH-symbol.svg', os.path.join(PUB, 'icon-512.png'), 512, pad=.1, bg='#ffffff')

# Sharing preview (WhatsApp, Facebook): the full logo on white, 1200 x 630.
html = (f'<!doctype html><html><body style="margin:0;width:1200px;height:630px;background:#fff;display:flex;align-items:center;justify-content:center">'
        f'<img src="file://{os.path.join(BRAND, "ELLLATECH-logo.svg")}" style="width:980px"></body></html>')
with tempfile.NamedTemporaryFile('w', suffix='.html', delete=False) as f:
    f.write(html)
subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                '--window-size=1200,630', f'--screenshot={os.path.join(PUB, "og-default.png")}', 'file://' + f.name], check=True, capture_output=True, timeout=60)
os.remove(f.name)
print('done')
