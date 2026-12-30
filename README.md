# JazzTown 爵士乐俱乐部官网

线上地址：https://jazztownsms.de5.net

这是一个可直接部署到 GitHub Pages 的静态网站。页面分成中文版和 `en/` 英文版，每套各 8 页。

## 目录结构

- `site.css` / `site.js`：全站共享基础样式、字体变量、导航、页脚、返回顶部、邮箱复制、首页金句轮换与社课 PDF 懒加载预览。
- `styles/`：8 组页面专属样式表，中英文页面共用一套（如 `home.css`、`genres.css`、`theory.css`）。
- `scripts/lore.js`、`scripts/theory.js`：流派黑话/标准曲与互动乐理速查卡的中英文共用脚本。
- `scripts/build_site.py`：统一生成导航、页脚、语言切换、返回顶部按钮、SEO 标签、`robots.txt` 与 `sitemap.xml`。
- `images/`：全站图片资源（`favicon.png` 保留在根目录）。
- `docs/`：社课讲义 PDF 与原始 PPTX。

## 维护方式

```bash
python3 scripts/build_site.py
```

- 修改导航、页脚、页面清单、`og:url` 或 `hreflang`：只改 `scripts/build_site.py`，再运行上述命令。
- 修改公共样式或交互：只改根目录 `site.css` / `site.js`。
- 修改某页样式：只改 `styles/<页面名>.css`，中英文会同时生效。
- 首页为保持极简封面设计不显示页脚和返回顶部按钮，其余 14 页显示共享页脚与返回顶部按钮。
- 提交前可运行两次 `python3 scripts/build_site.py` 确认无额外差异。
