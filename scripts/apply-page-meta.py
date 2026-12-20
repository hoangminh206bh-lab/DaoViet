#!/usr/bin/env python3
"""Chèn khối metadata chuẩn (favicon, manifest, canonical, Open Graph, Twitter)
vào `<head>` của các trang HTML cấp gốc.

- Idempotent: khối nằm giữa `<!-- dv:page-meta -->` và `<!-- /dv:page-meta -->`
  sẽ được thay thế, không nhân đôi thẻ.
- Chạy lại sau `node scripts/build-destinations.cjs` (script đó sinh lại
  `lap-ke-hoach.html` từ prototype, nên khối trong prototype được giữ riêng).

Cách dùng:  python3 scripts/apply-page-meta.py
"""
import html
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://hoangminh206bh-lab.github.io/DaoViet/'
START = '  <!-- dv:page-meta -->'
END = '  <!-- /dv:page-meta -->'
BLOCK_RE = re.compile(r'[ \t]*<!-- dv:page-meta -->[\s\S]*?<!-- /dv:page-meta -->\n?')

ICONS = [
    ('icon', 'images/brand/favicon.svg', 'image/svg+xml', None),
    ('icon', 'images/brand/favicon-32.png', 'image/png', '32x32'),
    ('apple-touch-icon', 'images/brand/apple-touch-icon.png', None, None),
]

# page -> (canonical path, og:image, og:image:alt, indexable)
PAGES = {
    'index.html': ('', 'images/final/dalat-mist-region.webp',
                   'Sương trên rừng thông Đà Lạt và hoàng hôn trên biển Vũng Tàu', True),
    'dalat.html': ('dalat.html', 'images/final/dalat-mist-region.webp',
                   'Rừng thông trong sương ở Đà Lạt', True),
    'vung-tau.html': ('vung-tau.html', 'images/final/vung-tau-sunset-region.webp',
                      'Hoàng hôn trên biển Vũng Tàu', True),
    'dalat-3d.html': ('dalat-3d.html', 'images/final/dalat-mist-desktop.webp',
                      'Toàn cảnh Đà Lạt trong sương', True),
    'lap-ke-hoach.html': ('lap-ke-hoach.html', 'images/final/dalat-mist-region.webp',
                          'Lên kế hoạch chuyến đi Đà Lạt và Vũng Tàu cùng Dạo Việt', True),
    'lienhe.html': ('lienhe.html', 'images/final/vung-tau-sunset-region.webp',
                    'Liên hệ Dạo Việt', True),
    'international.html': ('international.html', 'images/final/dalat-mist-region.webp',
                           'Da Lat pine forest in the mist', True),
    # Trang vỏ ứng dụng (render địa danh phía client) và trang cảm ơn: không đưa vào chỉ mục.
    'diadanh.html': (None, None, None, False),
    'vung-tau-diem-den.html': (None, None, None, False),
    'lienhe-thanhcong.html': (None, None, None, False),
    'hanh-trinh-ven-bien.html': (None, None, None, False),
    'vung-tau-3d.html': (None, None, None, False),
}


def read(path):
    with open(path, encoding='utf-8') as fh:
        return fh.read()


def write(path, text):
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write(text)


def pick(pattern, text, default=''):
    m = re.search(pattern, text)
    return html.unescape(m.group(1)).strip() if m else default


def build_block(page, text, canonical_path, image, image_alt, indexable):
    # Bỏ khối cũ trước khi dò: tránh đọc lại chính thẻ robots do lần chạy trước chèn.
    text = BLOCK_RE.sub('', text)
    url = BASE + (canonical_path or '')
    title = pick(r'<title>([^<]+)</title>', text)
    description = pick(r'<meta name="description" content="([^"]*)"', text)
    lines = [START]

    for rel, href, mime, sizes in ICONS:
        attrs = f'rel="{rel}" href="{href}"'
        if mime:
            attrs += f' type="{mime}"'
        if sizes:
            attrs += f' sizes="{sizes}"'
        lines.append(f'  <link {attrs}>')
    lines.append('  <link rel="manifest" href="site.webmanifest">')

    if indexable:
        lines.append(f'  <link rel="canonical" href="{url}">')
        lines.append('  <meta property="og:site_name" content="Dạo Việt">')
        lines.append('  <meta property="og:type" content="website">')
        lines.append(f'  <meta property="og:title" content="{html.escape(title, quote=True)}">')
        lines.append(f'  <meta property="og:description" content="{html.escape(description, quote=True)}">')
        lines.append(f'  <meta property="og:url" content="{url}">')
        if image:
            lines.append(f'  <meta property="og:image" content="{BASE}{image}">')
            lines.append(f'  <meta property="og:image:alt" content="{html.escape(image_alt, quote=True)}">')
        lines.append('  <meta property="og:locale" content="vi_VN">')
        lines.append('  <meta name="twitter:card" content="summary_large_image">')
        lines.append(f'  <meta name="twitter:title" content="{html.escape(title, quote=True)}">')
        lines.append(f'  <meta name="twitter:description" content="{html.escape(description, quote=True)}">')
        if image:
            lines.append(f'  <meta name="twitter:image" content="{BASE}{image}">')
    elif not re.search(r'<meta name="robots"', text):
        lines.append('  <meta name="robots" content="noindex, follow">')

    lines.append(END)
    return '\n'.join(lines)


def main():
    changed, skipped = [], []
    for page, (canonical_path, image, image_alt, indexable) in PAGES.items():
        path = os.path.join(ROOT, page)
        if not os.path.exists(path):
            skipped.append((page, 'missing file'))
            continue
        text = read(path)
        if '</head>' not in text:
            skipped.append((page, 'no </head>'))
            continue
        block = build_block(page, text, canonical_path, image, image_alt, indexable)
        if BLOCK_RE.search(text):
            new = BLOCK_RE.sub(block + '\n', text, count=1)
        else:
            new = text.replace('</head>', block + '\n</head>', 1)
        if new != text:
            write(path, new)
            changed.append(page)

    print('updated:', ', '.join(changed) or '(none)')
    for page, why in skipped:
        print('skipped:', page, '-', why)
    return 0


if __name__ == '__main__':
    sys.exit(main())
