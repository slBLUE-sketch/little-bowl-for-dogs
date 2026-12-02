#!/usr/bin/env python3
"""Bundle existing static files into one standalone HTML; no network or deployment."""
import argparse
import base64
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_URL = 'https://dogbowl-howtoeat.netlify.app/'


def build(public_url=DEFAULT_URL):
    parsed = urlsplit(public_url)
    if parsed.scheme != 'https' or not parsed.netloc or parsed.username or parsed.password:
        raise ValueError('Use an HTTPS public website URL without credentials.')
    dist = ROOT / 'dist'
    html = (dist / 'index.html').read_text(encoding='utf-8')
    css = (dist / 'styles.css').read_text(encoding='utf-8')
    engine = re.sub(r'^export\s+', '', (dist / 'calculations.mjs').read_text(encoding='utf-8'), flags=re.MULTILINE)
    app = re.sub(r'^import\s+.*?;\s*', '', (dist / 'app.mjs').read_text(encoding='utf-8'), count=1)
    app = app.replace('location.origin+location.pathname', 'PUBLIC_URL')
    code = '(() => {\nconst PUBLIC_URL = ' + json.dumps(public_url) + ';\n' + engine + '\n' + app + '\n})();'
    if '</script' in code.lower() or '</style' in css.lower():
        raise ValueError('Embedded assets contain an unsafe closing tag.')
    html = html.replace('<link rel="stylesheet" href="styles.css">', '<style>\n' + css + '\n</style>')
    html = html.replace('<script type="module" src="app.mjs"></script>', '')

    def svg(match):
        attr, name = match.groups()
        path = dist / name
        if not path.resolve().is_relative_to(dist.resolve()):
            raise ValueError('Asset path leaves dist.')
        return attr + '="data:image/svg+xml;base64,' + base64.b64encode(path.read_bytes()).decode('ascii') + '"'

    html = re.sub(r'(src|href)="(assets/[^\"]+\.svg)"', svg, html)
    html = html.replace('</body>', '<script>\n' + code + '\n</script>\n</body>')
    html = html.replace('<title>小狗饭碗 · Little Doggy Bowl</title>', '<title>小狗饭碗 · Little Doggy Bowl（离线版）</title>')
    html = html.replace('本网页不设置账户、不收集表单数据', '此离线版已内联全部代码、样式和插画，计算无需联网。分享只使用公开网站链接，不含本地路径。参考资料链接需要联网。本网页不设置账户、不收集表单数据')

    class Resources(HTMLParser):
        def handle_starttag(self, tag, attrs):
            values = dict(attrs)
            if values.get('src') and not values['src'].startswith('data:'):
                raise ValueError('External runtime asset remains.')
            if tag == 'link' and values.get('rel') == 'stylesheet':
                raise ValueError('External stylesheet remains.')
    Resources().feed(html)
    if re.search(r'^\s*(import|export)\s', code, flags=re.MULTILINE):
        raise ValueError('Module import/export remains.')
    output = ROOT / 'offline' / 'little-doggy-bowl-offline.html'
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(html, encoding='utf-8')
    print(f'{output.relative_to(ROOT)} ({output.stat().st_size} bytes)')
    return output


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--public-url', default=DEFAULT_URL, help='URL used by offline sharing; defaults to the existing Netlify website.')
    build(parser.parse_args().public_url)
