#!/usr/bin/env python3
"""Package only existing static runtime files for Netlify Drop. No build or upload."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import re
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
OUTPUT = ROOT / 'releases' / 'little-doggy-bowl-netlify-drop.zip'


def package():
    files = sorted(path for path in DIST.rglob('*') if path.is_file())
    names = {path.relative_to(DIST).as_posix() for path in files}
    if 'index.html' not in names:
        raise ValueError('dist/index.html is required.')
    refs = []

    class Resources(HTMLParser):
        def handle_starttag(self, tag, attrs):
            a = dict(attrs)
            if tag in ('script', 'img') and a.get('src'):
                refs.append(a['src'])
            if tag == 'link' and a.get('rel') in ('icon', 'stylesheet'):
                refs.append(a['href'])
    Resources().feed((DIST / 'index.html').read_text(encoding='utf-8'))
    for js in DIST.glob('*.mjs'):
        refs.extend(re.findall(r'\bfrom\s+[\x27\x22]([^\x27\x22]+)', js.read_text(encoding='utf-8')))
    for ref in refs:
        url = urlsplit(ref)
        if url.scheme == 'data':
            continue
        if url.scheme or url.netloc or unquote(url.path).removeprefix('./') not in names:
            raise ValueError('Missing or external runtime dependency: ' + ref)
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(OUTPUT, 'w', zipfile.ZIP_DEFLATED) as archive:
        for path in files:
            name = path.relative_to(DIST).as_posix()
            if path.is_symlink() or name.startswith('.') or '..' in path.relative_to(DIST).parts:
                raise ValueError('Unexpected static file: ' + name)
            if path.suffix not in ('.html', '.css', '.mjs', '.js', '.svg', '.png', '.jpg', '.jpeg', '.webp', '.ico', '.woff', '.woff2'):
                raise ValueError('Unexpected runtime file type: ' + name)
            archive.write(path, name)
    with zipfile.ZipFile(OUTPUT) as archive:
        assert archive.testzip() is None and 'index.html' in archive.namelist()
    print(f'{OUTPUT.relative_to(ROOT)} ({len(files)} runtime files, {OUTPUT.stat().st_size} bytes)')
    return OUTPUT


if __name__ == '__main__':
    package()
