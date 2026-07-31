# 多文档教程网页

这是一个由多个 Markdown 文件驱动的只读文档站。左侧是文档菜单，右侧是当前文档的章节目录，网页中没有正文编辑入口。

## 使用方法

1. 双击 `start.bat`。
2. 页面会自动在浏览器中打开。
3. 用 VS Code 修改 `content.md` 或 `docs` 文件夹中的其他 `.md` 文件。
4. 保存后刷新浏览器即可看到更新。

也可以在当前目录执行：

```powershell
node server.js
```

默认地址是 `http://127.0.0.1:4173`。如果端口被占用，服务会自动尝试下一个端口。

## 添加新文档

1. 在 `docs` 文件夹中新建一个 `.md` 文件。
2. 在 `docs.json` 的某个分组中添加菜单条目。

```json
{
  "slug": "new-guide",
  "title": "新教程",
  "file": "docs/new-guide.md"
}
```

- `slug`：文档在 URL 中的唯一标识。
- `title`：左侧菜单显示的名称。
- `file`：Markdown 文件的相对路径。

菜单顺序与 `docs.json` 中的顺序一致。站点品牌名称由顶层的 `brand` 字段控制。

## 文档标题信息

每篇 `.md` 文件顶部的 front matter 控制页面标题区域：

```yaml
---
title: 文档标题
description: 文档简介
product: 所属栏目
---
```

正文支持标题、列表、表格、链接、图片、引用、代码块，以及 `NOTE`、`TIP`、`IMPORTANT`、`WARNING`、`CAUTION` 提示块。
