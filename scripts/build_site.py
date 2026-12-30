#!/usr/bin/env python3
"""生成 JazzTown 全站共享组件，并输出可直接部署的静态 HTML、robots.txt 和 sitemap.xml。

只改导航、页脚、中英文标签、SEO 标签或页面清单时修改本文件，然后运行：
    python3 scripts/build_site.py
"""
from pathlib import Path
import re
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]
SITE_URL = 'https://jazztownsms.de5.net'

# (页面文件名, 是否英文页, 导航高亮分组, 是否显示页脚与返回顶部按钮, styles/ 下的页面样式名)
PAGES = [
    ('index.html', False, None, False, 'home'),
    ('vision.html', False, 'about', True, 'vision'),
    ('intro.html', False, 'about', True, 'intro'),
    ('contact.html', False, 'about', True, 'contact'),
    ('classes.html', False, 'classes', True, 'classes'),
    ('shares.html', False, 'learn', True, 'shares'),
    ('genres.html', False, 'learn', True, 'genres'),
    ('theory.html', False, 'learn', True, 'theory'),
    ('index.html', True, None, False, 'home'),
    ('vision.html', True, 'about', True, 'vision'),
    ('intro.html', True, 'about', True, 'intro'),
    ('contact.html', True, 'about', True, 'contact'),
    ('classes.html', True, 'classes', True, 'classes'),
    ('shares.html', True, 'learn', True, 'shares'),
    ('genres.html', True, 'learn', True, 'genres'),
    ('theory.html', True, 'learn', True, 'theory'),
]

LABELS = {
    False: {
        'about': '社团愿景与介绍', 'classes': '社课记录', 'learn': '爵士乐学习',
        'vision': '社团愿景', 'intro': '社团介绍', 'contact': '联系我们',
        'shares': '爵士乐内容分享', 'genres': '爵士乐流派知识学习', 'theory': '互动爵士乐理速查',
        'lore': '黑话、轶事与标准曲', 'top': '返回顶部', 'menu': '切换菜单',
    },
    True: {
        'about': 'Vision & About', 'classes': 'Club Classes', 'learn': 'Jazz Studies',
        'vision': 'Club Vision', 'intro': 'About Us & Members', 'contact': 'Contact Us',
        'shares': 'Music Shares & Artists', 'genres': 'Genres & Culture', 'theory': 'Interactive Theory Lab',
        'lore': 'Lore, Jargon & Standards', 'top': 'Back to top', 'menu': 'Toggle menu',
    },
}


def page_url(filename, english):
    prefix = '/en/' if english else '/'
    return f'{SITE_URL}{prefix}' if filename == 'index.html' else f'{SITE_URL}{prefix}{filename}'


def nav_html(filename, english, group):
    labels = LABELS[english]
    current = filename

    def child_link(href, label):
        active = ' active' if current == href else ''
        return f'<li><a href="{href}" class="{active.strip()}">{label}</a></li>' if active else f'<li><a href="{href}">{label}</a></li>'

    about_button_active = ' active' if group == 'about' else ''
    learn_button_active = ' active' if group == 'learn' else ''
    classes_link_active = ' class="active"' if current == 'classes.html' else ''
    zh_href = current if not english else f'../{current}'
    en_href = current if english else f'en/{current}'

    return f'''  <nav class="site-nav" data-shared-component="nav">
    <a href="index.html" class="nav-brand">JAZZTOWN</a>
    <ul class="nav-links" id="navLinks">
      <li class="nav-item has-dropdown">
        <button class="nav-dropdown-btn{about_button_active}" aria-expanded="false" type="button"><span>{labels['about']}</span> <span class="dropdown-arrow"></span></button>
        <ul class="dropdown-menu">
          {child_link('vision.html', labels['vision'])}
          {child_link('intro.html', labels['intro'])}
          {child_link('contact.html', labels['contact'])}
        </ul>
      </li>
      <li class="nav-item"><a href="classes.html"{classes_link_active}>{labels['classes']}</a></li>
      <li class="nav-item has-dropdown">
        <button class="nav-dropdown-btn{learn_button_active}" aria-expanded="false" type="button"><span>{labels['learn']}</span> <span class="dropdown-arrow"></span></button>
        <ul class="dropdown-menu">
          {child_link('shares.html', labels['shares'])}
          {child_link('genres.html', labels['genres'])}
          {child_link('theory.html', labels['theory'])}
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
  <button class="nav-toggle" id="navToggle" type="button" aria-label="{labels['menu']}"><span></span><span></span><span></span></button>'''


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


def seo_links(filename, english):
    zh_url = page_url(filename, False)
    en_url = page_url(filename, True)
    canonical = en_url if english else zh_url
    return '\n'.join([
        f'<meta property="og:url" content="{canonical}">',
        f'<link rel="canonical" href="{canonical}">',
        f'<link rel="alternate" hreflang="zh-CN" href="{zh_url}">',
        f'<link rel="alternate" hreflang="en" href="{en_url}">',
        f'<link rel="alternate" hreflang="x-default" href="{zh_url}">',
    ])


def enforce_noopener(html):
    def fix_anchor(match):
        tag = match.group(0)
        rel_match = re.search(r'\brel="([^"]*)"', tag)
        if rel_match:
            tokens = rel_match.group(1).split()
            for req in ('noopener', 'noreferrer'):
                if req not in tokens:
                    tokens.append(req)
            return tag[:rel_match.start()] + f'rel="{" ".join(tokens)}"' + tag[rel_match.end():]
        return tag[:-1] + ' rel="noopener noreferrer">'
    return re.sub(r'<a\b[^>]*\btarget="_blank"[^>]*>', fix_anchor, html)


def build_page(filename, english, group, has_footer, style_name):
    path = ROOT / ('en' if english else '.') / filename
    source = path.read_text(encoding='utf-8')
    prefix = '../' if english else ''

    # 统一导航、页脚、返回顶部、样式与脚本引用
    source = re.sub(r'\s*<button class="nav-toggle" id="navToggle".*?</button>', '', source, count=1, flags=re.S)
    source, nav_count = re.subn(r'  <nav class="site-nav"[^>]*>.*?</nav>', lambda m: nav_html(filename, english, group), source, count=1, flags=re.S)
    assert nav_count == 1, path

    source = re.sub(r'\s*<footer class="site-footer"[^>]*>.*?</footer>', '', source, count=1, flags=re.S)
    source = re.sub(r'\s*<button class="back-to-top".*?</button>', '', source, count=1, flags=re.S)
    source = re.sub(r'\s*<script src="(?:\.\./)?site(?:-fixes)?\.js"></script>', '', source)
    source = re.sub(r'\s*<link rel="stylesheet" href="(?:\.\./)?(?:site(?:-fixes)?|styles/[a-z-]+)\.css">', '', source)
    source = re.sub(r'\s*<link rel="(?:canonical|alternate)"[^>]*>', '', source)
    source = re.sub(r'\s*<meta property="og:url"[^>]*>', '', source)
    source = re.sub(r'\s*<meta http-equiv="(?:Cache-Control|Pragma|Expires)"[^>]*>', '', source, flags=re.I)

    source = enforce_noopener(source)

    head_inject = '\n'.join([
        seo_links(filename, english),
        f'<link rel="stylesheet" href="{prefix}site.css">',
        f'<link rel="stylesheet" href="{prefix}styles/{style_name}.css">',
    ])
    assert '</head>' in source, path
    source = source.replace('</head>', head_inject + '\n</head>', 1)

    if has_footer:
        footer = footer_html(english)
        assert '</main>' in source, path
        source = source.replace('</main>', '</main>\n\n  ' + footer, 1)
        back_label = LABELS[english]['top']
        back_block = f'<button class="back-to-top" id="backToTopBtn" aria-label="{back_label}" title="{back_label}">↑</button>\n'
    else:
        back_block = ''

    source = source.replace('</body>', f'{back_block}<script src="{prefix}site.js"></script>\n</body>', 1)
    source = re.sub(r'\n{3,}', '\n\n', source)
    source = '\n'.join(line.rstrip() for line in source.splitlines()) + '\n'
    path.write_text(source, encoding='utf-8')


def write_seo_files():
    (ROOT / 'robots.txt').write_text(
        f'User-agent: *\nAllow: /\nSitemap: {SITE_URL}/sitemap.xml\n', encoding='utf-8')
    urls = []
    for filename, english, _, _, _ in PAGES:
        url = escape(page_url(filename, english))
        urls.append(f'  <url>\n    <loc>{url}</loc>\n  </url>')
    sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(urls) + '\n</urlset>\n'
    (ROOT / 'sitemap.xml').write_text(sitemap, encoding='utf-8')


def main():
    assert len(PAGES) == 16 and len({(f, e) for f, e, _, _, _ in PAGES}) == 16
    for args in PAGES:
        build_page(*args)
    write_seo_files()
    print('已同步 16 个页面的共享导航、页脚、样式、脚本引用、noopener 与 SEO 标签，并生成 robots.txt 和 sitemap.xml。')


if __name__ == '__main__':
    main()
