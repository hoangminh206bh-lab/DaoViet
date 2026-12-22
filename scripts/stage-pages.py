#!/usr/bin/env python3
"""Validate Pages exclusions, or stage only public runtime files outside the checkout.

Usage: python3 scripts/stage-pages.py [NEW_OUTPUT_DIRECTORY]
No network, GitHub setting change, or deployment is performed.
"""
from fnmatch import fnmatchcase
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
import re
import shutil
import subprocess
import sys
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = 'https://hoangminh206bh-lab.github.io/DaoViet/'
PREFIX = urlsplit(PUBLIC).path
ENTRY_PAGES = {
    '404.html', 'index.html', 'dalat.html', 'dalat-3d.html', 'diadanh.html', 'international.html',
    'vung-tau.html', 'hanh-trinh-ven-bien.html', 'vung-tau-3d.html', 'vung-tau-diem-den.html',
    'ha-giang.html', 'ha-giang-3d.html', 'ha-giang-diem-den.html', 'phan-thiet.html', 'phan-thiet-3d.html', 'phan-thiet-diem-den.html',
    'lap-ke-hoach.html', 'lienhe.html', 'lienhe-thanhcong.html',
}
PLANNER_ASSETS = {'prototype-trip-planner/' + name for name in (
    'coordinate-utils.js', 'planner.css', 'planner.js', 'stage3-utils.js', 'stage4-utils.js',
)}
VENDOR_ASSETS = {
    'libs/EMAILJS-BROWSER-LICENSE.txt', 'libs/emailjs-browser-5.0.3.min.js',
    'libs/three.min.js', 'libs/leaflet/LICENSE', 'libs/leaflet/leaflet.css',
    'libs/leaflet/leaflet.js',
} | {'libs/leaflet/images/' + name for name in (
    'layers-2x.png', 'layers.png', 'marker-icon-2x.png', 'marker-icon.png', 'marker-shadow.png',
)}
REQUIRED = ENTRY_PAGES | PLANNER_ASSETS | VENDOR_ASSETS | {
    'robots.txt', 'sitemap.xml', 'site.webmanifest', 'images/brand/favicon.svg',
    'images/brand/favicon-32.png', 'images/brand/apple-touch-icon.png', 'images/brand/icon-512.png',
}
DETAIL = re.compile(r'dia-danh/(dalat|vung-tau|ha-giang|phan-thiet)/[a-z0-9-]+\.html')
CODE = re.compile(r'(?:css/[a-z0-9-]+\.css|(?:data|js)/[a-z0-9-]+\.js)')
PHOTO = re.compile(r'images/(?:(?:detail-photos|detail-secondary(?:-2)?|final|vung-tau|ha-giang|phan-thiet|photo-map)/[a-z0-9-]+|love-valley-sourced)\.webp')
CSS_URL = re.compile(r'url\(\s*(?:"([^"]+)"|\x27([^\x27]+)\x27|([^\x27"\s)]+))\s*\)', re.I)
PHOTO_LITERAL = re.compile(r"""['"]((?:\./)?images/[^'"\n]+\.(?:webp|jpe?g|png))['"]""", re.I)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read(relative):
    return (ROOT / relative).read_text(encoding='utf-8')


def tracked_files():
    raw = subprocess.check_output(['git', 'ls-files', '-z'], cwd=ROOT).decode()
    return sorted(set(raw.rstrip('\0').split('\0')))


def pages_excludes():
    require(not (ROOT / '.nojekyll').exists(), '.nojekyll would bypass _config.yml exclusions')
    rows = [line.rstrip() for line in read('_config.yml').splitlines()
            if line.strip() and not line.lstrip().startswith('#')]
    require(rows and rows[0] == 'exclude:', 'Expected a single top-level exclude list in _config.yml')
    require(all(re.fullmatch(r'  - [A-Za-z0-9_.*?/-]+', row) for row in rows[1:]),
            'Review and update the local check before using more complex Jekyll configuration')
    return [row[4:] for row in rows[1:]]


def excluded(relative, rules):
    if relative == '_config.yml':
        return True  # Jekyll's build configuration is not an output file.
    return any(relative == rule or relative.startswith(rule.rstrip('/') + '/')
               or fnmatchcase(relative, rule) for rule in rules)


def site_path(raw, base):
    if not raw or raw.startswith(('#', 'data:')):
        return None
    resolved = urlsplit(urljoin(base, raw))
    if (resolved.scheme, resolved.netloc) != ('https', 'hoangminh206bh-lab.github.io'):
        return None
    require(resolved.path.startswith(PREFIX), f'Local URL escapes the project prefix: {raw!r}')
    value = unquote(resolved.path[len(PREFIX):])
    return value + ('index.html' if not value or value.endswith('/') else '')


class PageLinks(HTMLParser):
    def __init__(self, page):
        super().__init__(convert_charrefs=True)
        self.page_url = urljoin(PUBLIC, page)
        self.base = self.page_url
        self.refs = set()

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if not value:
                continue
            if tag == 'base' and key == 'href':
                self.base = urljoin(self.page_url, value)
            elif key in {'href', 'src', 'poster'}:
                self.refs.add((value, self.base))
            elif key == 'srcset' and not value.startswith('data:'):
                for item in value.split(','):
                    if item.strip():
                        self.refs.add((item.strip().split()[0], self.base))


def verify_links(allowed):
    checked = 0
    for page in sorted(allowed):
        if not page.endswith(('.html', '.js', '.css')):
            continue
        text = read(page)
        links = set()
        if page.endswith('.html'):
            parser = PageLinks(page)
            parser.feed(text)
            links.update(parser.refs)
        if page.endswith(('.css', '.html')):
            links.update((next(value for value in match.groups() if value), PUBLIC + page)
                         for match in CSS_URL.finditer(text))
        if page.startswith(('data/', 'js/')) or page.endswith('.html'):
            # Data/tours instantiate these from the public project root rather than script directory.
            links.update((match[1], PUBLIC) for match in PHOTO_LITERAL.finditer(text))
        for raw, base in sorted(links):
            target = site_path(raw, base)
            if target:
                require(target in allowed, f'{page} -> {raw} resolves to non-release path {target}')
                checked += 1
    return checked


def build(output=None):
    files = tracked_files()
    allowed = {p for p in files if p in REQUIRED or DETAIL.fullmatch(p) or CODE.fullmatch(p) or PHOTO.fullmatch(p) or re.fullmatch(r'images/coastal/[a-z0-9-]+\.(webp|avif)', p)}
    excluded_rules = pages_excludes()
    require(REQUIRED <= allowed, 'Missing required runtime files: ' + ', '.join(sorted(REQUIRED - allowed)))
    mismatches = [p for p in files if (p in allowed) == excluded(p, excluded_rules)]
    require(not mismatches, 'Pages exclusions and the release allowlist disagree:\n' + '\n'.join(mismatches))
    for p in allowed:
        src = ROOT / p
        require(src.is_file() and not src.is_symlink() and src.resolve().is_relative_to(ROOT),
                f'Missing regular runtime file inside the source checkout: {p}')
    detail_paths = {p for p in allowed if DETAIL.fullmatch(p)}
    detail_counts = {region: sum(path.startswith(f'dia-danh/{region}/') for path in detail_paths)
                     for region in ('dalat', 'vung-tau', 'ha-giang', 'phan-thiet')}
    require(detail_counts == {'dalat': 23, 'vung-tau': 16, 'ha-giang': 19, 'phan-thiet': 19}, f'Unexpected destination counts: {detail_counts}')
    sitemap = ElementTree.fromstring(read('sitemap.xml'))
    raw_urls = [e.text for e in sitemap.findall('.//{*}loc')]
    sitemap_entries = [site_path(url, PUBLIC) for url in raw_urls]
    listed = {'international.html', 'index.html', 'dalat.html', 'dalat-3d.html', 'vung-tau.html', 'ha-giang.html', 'ha-giang-3d.html', 'phan-thiet.html', 'phan-thiet-3d.html', 'lap-ke-hoach.html', 'lienhe.html'} | detail_paths
    require(set(sitemap_entries) == listed and len(sitemap_entries) == len(listed),
            'Sitemap must list the 77 destinations and the eleven public navigation entries exactly once')
    checked = verify_links(allowed)
    digest = sha256()
    total = 0
    if output:
        output = output.resolve()
        require(not output.is_relative_to(ROOT), 'Stage outside the source checkout, not inside it')
        require(not output.exists(), 'Output directory must not exist; nothing will be overwritten')
        output.mkdir(parents=True)
    for rel in sorted(allowed):
        src = ROOT / rel
        content = src.read_bytes()
        digest.update(rel.encode() + b'\0' + sha256(content).digest())
        total += len(content)
        if output:
            dest = output / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(src, dest)
            require(dest.read_bytes() == content, f'Copy verification failed: {rel}')
    print(f'PASS: {len(allowed)} runtime files, {total} bytes, {len(listed)} sitemap URLs, {checked} local references.')
    print(f'Path/content SHA-256: {digest.hexdigest()}')
    if output:
        print(f'Staged only the release files in: {output}')


if __name__ == '__main__':
    if len(sys.argv) > 2:
        raise SystemExit(__doc__)
    try:
        build(Path(sys.argv[1]) if len(sys.argv) == 2 else None)
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        raise SystemExit(str(error))
