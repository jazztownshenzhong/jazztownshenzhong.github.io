#!/usr/bin/env python3
"""生成 JazzTown 全站共享组件，并输出可直接部署的静态 HTML、robots.txt 和 sitemap.xml。

只改导航、页脚、中英文标签或页面清单时修改本文件，然后运行：
    python3 scripts/build_site.py
"""
from pathlib import Path
import re
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]
SITE_URL = 'https://jazztownsms.de5.net'

# (页面文件名, 是否英文页, 导航高亮分组, 是否显示页脚；首页保持极简封面，不放页脚)
PAGES = [
    ('index.html', False, None, False),
    ('vision.html', False, 'about', True),
    ('intro.html', False, 'about', True),
    ('contact.html', False, 'about', True),
    ('classes.html', False, 'classes', True),
    ('shares.html', False, 'learn', True),
    ('genres.html', False, 'learn', True),
    ('theory.html', False, 'learn', True),
    ('index.html', True, None, False),
    ('vision.html', True, 'about', True),
    ('intro.html', True, 'about', True),
    ('contact.html', True, 'about', True),
    ('classes.html', True, 'classes', True),
    ('shares.html', True, 'learn', True),
    ('genres.html', True, 'learn', True),
    ('theory.html', True, 'learn', True),
]

LABELS = {
    False: {
        'about': '社团愿景与介绍', 'classes': '社课记录', 'learn': '爵士乐学习',
        'vision': '社团愿景', 'intro': '社团介绍', 'contact': '联系我们',
        'shares': '爵士乐内容分享', 'genres': '爵士乐流派知识学习', 'theory': '互动爵士乐理速查',
        'lore': '黑话、轶事与标准曲', 'top': '返回顶部',
    },
    True: {
        'about': 'Vision & About', 'classes': 'Club Classes', 'learn': 'Jazz Studies',
        'vision': 'Club Vision', 'intro': 'About Us & Members', 'contact': 'Contact Us',
        'shares': 'Music Shares & Artists', 'genres': 'Genres & Culture', 'theory': 'Interactive Theory Lab',
        'lore': 'Lore, Jargon & Standards', 'top': 'Back to top',
    },
}


def page_url(filename, english):
    prefix = '/en/' if english else '/'
    return f'{SITE_URL}{prefix}' if filename == 'index.html' else f'{SITE_URL}{prefix}{filename}'


def nav_html(filename, english, group):
    labels = LABELS[english]
    rel = '../' if english else ''
    current = filename

    def child_link(href, label, page_key):
        active = ' active' if current == href else ''
        return f'<li><a href="{href}" class="{active.strip()}">{label}</a></li>' if active else f'<li><a href="{href}">{label}</a></li>'

    about_button_active = ' active' if group == 'about' else ''
    learn_button_active = ' active' if group == 'learn' else ''
    classes_link_active = ' class="active"' if current == 'classes.html' else ''
    zh_href = current if not english else f'../{current}'
    en_href = current if english else f'en/{current}'

    return f'''  <nav class="site-nav" data-shared-component="nav">
    <a href="{rel}index.html" class="nav-brand">JAZZTOWN</a>
    <ul class="nav-links" id="navLinks">
      <li class="nav-item has-dropdown">
        <button class="nav-dropdown-btn{about_button_active}" aria-expanded="false" type="button"><span>{labels['about']}</span> <span class="dropdown-arrow"></span></button>
        <ul class="dropdown-menu">
          {child_link('vision.html', labels['vision'], 'vision.html')}
          {child_link('intro.html', labels['intro'], 'intro.html')}
          {child_link('contact.html', labels['contact'], 'contact.html')}
        </ul>
      </li>
      <li class="nav-item"><a href="classes.html"{classes_link_active}>{labels['classes']}</a></li>
      <li class="nav-item has-dropdown">
        <button class="nav-dropdown-btn{learn_button_active}" aria-expanded="false" type="button"><span>{labels['learn']}</span> <span class="dropdown-arrow"></span></button>
        <ul class="dropdown-menu">
          {child_link('shares.html', labels['shares'], 'shares.html')}
          {child_link('genres.html', labels['genres'], 'genres.html')}
          {child_link('theory.html', labels['theory'], 'theory.html')}
          <li><a href="genres.html#column-6">{labels['lore']}</a></li>
        </ul>
      </li>
      <li class="nav-item nav-lang-item">
        <div class="lang-switch-box">
          <a href="{zh_href}" class="lang-opt{' active' if not english else ''}">中</a>
          <span class="lang-sep">/</span>
          <a href="{en_href}" class="lang-opt{' active' if english else ''}">EN</a>
        </div>
      </li>
    </ul>
  </nav>
  <button class="nav-toggle" id="navToggle" type="button" aria-label="切换菜单"><span></span><span></span><span></span></button>'''


def footer_html(english):
    links = [
        ('vision.html', '社团愿景' if not english else 'Club Vision'),
        ('intro.html', '社团介绍' if not english else 'About Us'),
        ('classes.html', '社课记录' if not english else 'Club Classes'),
        ('shares.html', '内容分享' if not english else 'Music Shares'),
        ('genres.html', '流派与文化' if not english else 'Genres &amp; Culture'),
        ('theory.html', '乐理速查卡' if not english else 'Theory Lab'),
        ('contact.html', '联系我们' if not english else 'Contact Us'),
    ]
    link_html = ''.join(f'<a href="{href}">{label}</a>' for href, label in links)
    secondary = '' if english else '<div>深圳中学 JazzTown 爵士乐俱乐部</div>'
    return f'''<footer class="site-footer" data-shared-component="footer">
    <div class="site-footer-brand">JAZZTOWN JAZZ CLUB OF SHENZHEN MIDDLE SCHOOL</div>
    {secondary}
    <div class="site-footer-links">{link_html}</div>
    <div class="site-footer-copy">© 2026 JazzTown Jazz Club of Shenzhen Middle School</div>
  </footer>'''


def clean_script_body(body):
    markers = ('initBackToTop', 'initHeroQuote', 'initCopyEmail', 'initJazzLoreAndStandards', 'initJazzTheoryCheatSheet')
    if 'const navToggle' in body:
        positions = [body.find('(function ' + marker) for marker in markers if body.find('(function ' + marker) >= 0]
        body = body[min(positions):] if positions else ''
    back_start = body.find('(function initBackToTop')
    if back_start >= 0:
        closing = '\n  })();'
        back_end = body.find(closing, back_start)
        assert back_end >= 0, '找不到返回顶部代码块的结束位置'
        body = body[:back_start] + body[back_end + len(closing):]
    return body


def clean_inline_scripts(source):
    def clean(match):
        original = match.group(0)
        body = match.group(1)
        cleaned = clean_script_body(body)
        if not cleaned.strip():
            return ''
        if cleaned == body:
            return original
        return '<script>' + cleaned + '\n  </script>'
    return re.sub(r'<script(?![^>]*src=)[^>]*>(.*?)</script>', clean, source, flags=re.S)


def seo_links(filename, english):
    zh_url = page_url(filename, False)
    en_url = page_url(filename, True)
    canonical = en_url if english else zh_url
    return '\n'.join([
        f'<link rel="canonical" href="{canonical}">',
        f'<link rel="alternate" hreflang="zh-CN" href="{zh_url}">',
        f'<link rel="alternate" hreflang="en" href="{en_url}">',
        f'<link rel="alternate" hreflang="x-default" href="{zh_url}">',
    ])


def build_page(filename, english, group, has_footer):
    path = ROOT / ('en' if english else '.') / filename
    source = path.read_text(encoding='utf-8')
    prefix = '../' if english else ''

    # 只移除旧的公共组件与补丁引用，保留每页正文和专属脚本。
    source = re.sub(r'\s*<button class="nav-toggle" id="navToggle".*?</button>', '', source, count=1, flags=re.S)
    source, nav_count = re.subn(r'  <nav class="site-nav"[^>]*>.*?</nav>', lambda m: nav_html(filename, english, group), source, count=1, flags=re.S)
    assert nav_count == 1, path

    source = re.sub(r'\s*<footer class="site-footer"[^>]*>.*?</footer>', '', source, count=1, flags=re.S)
    source = re.sub(r'[ \t]*<button class="back-to-top".*?</button>', '', source, count=1, flags=re.S)
    source = clean_inline_scripts(source)
    source = re.sub(r'\s*<script src="(?:\.\./)?site(?:-fixes)?\.js"></script>', '', source)
    source = re.sub(r'\s*<link rel="stylesheet" href="(?:\.\./)?site(?:-fixes)?\.css">', '', source)
    source = re.sub(r'\s*<link rel="(?:canonical|alternate)"[^>]*>', '', source)

    back_label = LABELS[english]['top']
    back_button = f'<button class="back-to-top" id="backToTopBtn" aria-label="{back_label}" title="{back_label}">↑</button>'
    if has_footer:
        footer = footer_html(english)
        assert '</main>' in source, path
        source = source.replace('</main>', '</main>\n\n  ' + footer, 1)

    shared_links = f'<link rel="stylesheet" href="{prefix}site.css">\n{seo_links(filename, english)}\n'
    source = source.replace('<style>', shared_links + '<style>', 1)
    source = source.replace('</body>', f'{back_button}\n<script src="{prefix}site.js"></script>\n</body>', 1)
    source = re.sub(r'\n{3,}(?=<button class="back-to-top")', '\n', source)
    source = '\n'.join(line.rstrip() for line in source.splitlines()) + '\n'
    path.write_text(source, encoding='utf-8')


def write_seo_files():
    (ROOT / 'robots.txt').write_text(
        f'User-agent: *\nAllow: /\nSitemap: {SITE_URL}/sitemap.xml\n', encoding='utf-8')
    urls = []
    for filename, english, _, _ in PAGES:
        url = escape(page_url(filename, english))
        urls.append(f'  <url>\n    <loc>{url}</loc>\n  </url>')
    sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(urls) + '\n</urlset>\n'
    (ROOT / 'sitemap.xml').write_text(sitemap, encoding='utf-8')


def main():
    assert len(PAGES) == 16 and len({(f, e) for f, e, _, _ in PAGES}) == 16
    for args in PAGES:
        build_page(*args)
    write_seo_files()
    print('已同步 16 个页面的共享导航、页脚、脚本引用与 hreflang，并生成 robots.txt 和 sitemap.xml。')


if __name__ == '__main__':
    main()
