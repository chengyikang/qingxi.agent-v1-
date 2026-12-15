"""Build the two self-contained V6 pages. Keep artwork after the startup script."""
from pathlib import Path
import base64
import re

BASE = Path(__file__).resolve().parents[1]
TOOLS = BASE / 'tools'
SRC = BASE / 'frontend' / 'src' / 'companion'
MODULES = ('story', 'personalities', 'daily', 'core', 'icons', 'art',
           'room', 'letters', 'studio', 'gallery', 'journal', 'spring', 'album', 'pairs', 'controls',
           'temper', 'journeys', 'trials', 'voyage', 'horizon', 'atlas',
           'workshop', 'compare', 'lantern', 'rail', 'cabin', 'library', 'recall', 'travel-controls', 'app')
SHEETS = ('cast', 'moment', 'smile', 'worlds')


def text(path):
    return path.read_text(encoding='utf-8')


def bundle():
    parts = []
    for module in MODULES:
        script = re.sub(r'^import .*? from .*?$', '', text(SRC / (module + '.mjs')), flags=re.M)
        parts.append(re.sub(r'^export ', '', script, flags=re.M).rstrip())
    return '\n\n'.join(parts)


def render(lite=False):
    css = '\n'.join(text(SRC / name) for name in ('companion.css', 'studio.css', 'cast.css', 'album.css', 'horizon.css'))
    artwork = []
    for name in SHEETS:
        source = '../../public/qingxi-' + name + '.png'
        rules = [line for line in css.splitlines() if source in line]
        if len(rules) != 1:
            raise ValueError('Expected one CSS rule for ' + name)
        css = css.replace(rules[0], '')
        folder = TOOLS / 'lite' if lite else BASE / 'frontend' / 'public'
        fmt = 'webp' if lite else 'png'
        data = (folder / f'qingxi-{name}.{fmt}').read_bytes()
        uri = f'data:image/{fmt};base64,' + base64.b64encode(data).decode('ascii')
        artwork.append(rules[0].replace(source, uri))

    return """<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'">
<title>青矖 · 平行来信 V10</title>
<style>body{margin:0;background:#f6f7f1}
""" + css + text(TOOLS / 'starter.css') + """</style></head><body><div id="qingxi">""" + text(TOOLS / 'starter.html').strip() + """</div>
<script>'use strict';
""" + bundle() + """
mount(document.getElementById('qingxi'),null,/*LOCAL_PROVIDER*/null)
</script>
<style>
""" + '\n'.join(artwork) + """
</style>
</body></html>"""


if __name__ == '__main__':
    output = BASE / 'offline'
    output.mkdir(exist_ok=True)
    for lite in (False, True):
        out = output / ('Qingxi_v10_lite.html' if lite else 'Qingxi_v10.html')
        out.write_bytes(render(lite).encode('utf-8'))
        print(out.name, out.stat().st_size)
