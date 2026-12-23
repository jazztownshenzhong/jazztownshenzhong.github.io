# JazzTown 爵士乐俱乐部官网

线上地址：https://jazztownsms.de5.net

这是一个可直接部署到 GitHub Pages 的静态网站。页面分成中文版和 `en/` 英文版，每套各 8 页。

## 共享组件与维护方式

全站导航、页脚、语言切换、返回顶部按钮和 SEO 语言标签由脚本统一生成：

```bash
python3 scripts/build_site.py
```

- 修改导航、页脚、页面清单或 `hreflang`：只改 `scripts/build_site.py`，再运行上述命令。
- 修改导航、页脚、手机抽屉或公共交互样式：只改根目录 `site.css`。
- 修改公共交互逻辑：只改根目录 `site.js`。
- 修改某页正文、图片或该页专属脚本：直接编辑对应 HTML；不要手动改 `data-shared-component` 标记的公共导航和页脚。生成脚本只替换这些公共块，不会改正文或专属脚本。
- 首页为保持极简封面设计不显示页脚，其余 14 页显示共享页脚。
- 脚本会同时生成 `robots.txt` 和 `sitemap.xml`，并写入中英文互相对应的 `hreflang` 与 canonical 地址。
- 脚本可重复运行，多次运行不会叠加组件或改变结果。提交前可运行两次确认无额外差异。

网站在仓库中保存的是生成后的完整静态 HTML，因此 GitHub Pages 无需额外构建步骤即可发布。
