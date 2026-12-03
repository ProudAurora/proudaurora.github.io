# MART / agentic_credit 研究时间线维护指南

`/mart/` 已重构为**零构建（Zero-Build）、数据驱动的模块化静态页面**，可直接部署到 GitHub Pages。

## 目录结构

```text
mart/
├── index.html          # 精简入口壳（含统一顶栏与主题防闪烁脚本）
├── README.md           # 本维护说明
├── assets/
│   ├── styles.css      # 全部样式（含响应式移动端卡片表格、明暗主题与扩展块）
│   ├── render.js       # 纯渲染模块（阶段、事件、表格、公式、图表、经验卡片）
│   └── app.js          # 控制逻辑（并行拉取 JSON、筛选检索、主题记忆、锚点定位）
├── data/
│   ├── site.json       # 页面标题、元信息、四代演进卡片、筛选配置、阶段列表、页脚
│   ├── leaderboard.json# 顶部三基准代表成绩对照总表
│   ├── lessons.json    # 底部全周期排雷与方法论教训卡片
│   └── phases/
│       └── p01.json ~ p09.json  # 各研究阶段的独立 JSON 数据
└── scripts/
    ├── validate.py     # 零依赖 JSON 结构与完整性校验脚本
    └── new_entry.py    # 快速新增阶段 / 事件骨架的 CLI 工具
```

## 本地预览

由于浏览器出于安全策略禁止在 `file://` 下通过 `fetch()` 读取本地 JSON，请在仓库根目录启动静态服务器后预览：

```bash
cd /ssd/snow/Workspace/proudaurora.github.io
python3 -m http.server 8000
```

随后访问 `http://localhost:8000/mart/`。也支持携带查询参数直达视图，例如：

- `http://localhost:8000/mart/?scope=webshop&kind=breakthrough`
- `http://localhost:8000/mart/?q=Plan%201&compact=1`

## 日常维护与扩展方式

### 1. 追加一条新实验 / 排雷节点

使用脚手架向对应阶段追加骨架，再编辑生成的 JSON：

```bash
python3 mart/scripts/new_entry.py event \
  --phase p09 \
  --date "12-02" \
  --title "WebShop Dr.GRPO-MART 150 步收口" \
  --scopes webshop,arch \
  --kind breakthrough \
  --tags "收口:green,WebShop"
```

### 2. 开启一个新研究阶段

```bash
python3 mart/scripts/new_entry.py phase \
  --id p10 --num 10 \
  --nav "12-01～ 新阶段" \
  --title "阶段十｜..." \
  --dates "2026-12-01 ～ 进行中" \
  --color blue
```

脚本会自动创建 `mart/data/phases/p10.json` 并将其注册到 `mart/data/site.json` 的 `phases` 列表中（随后需至少添加 1 条事件再运行校验）。

### 3. 更新总表、运行状态与方法论教训

- **更新顶部实时状态 / 跨度天数 / 四代概览**：编辑 `mart/data/site.json`。阶段总数与节点总数由前端自动统计，无需手改。
- **更新三基准代表成绩总表**：编辑 `mart/data/leaderboard.json`（行可选 `"tone": "hl"` 高亮或 `"bad"` 标红）。
- **追加方法论教训**：编辑 `mart/data/lessons.json` 的 `items` 数组。

### 4. 支持的内容块类型（`rows[].blocks`）

事件行既可以简写为 `{ "label": "事件", "html": "..." }`，也可以传入 `"blocks"` 数组混排以下类型（均可选 `"detailOnly": true` 在“仅看要点”模式下折叠）：

- `p`：`{ "type": "p", "html": "..." }`
- `list`：`{ "type": "list", "items": ["...", "..."] }`
- `formula`：`{ "type": "formula", "html": "..." }`
- `table`：`{ "type": "table", "headers": [...], "rows": [{ "tone": "hl", "cells": [...] }] }`（移动端自动转为堆叠卡片）
- `figure`：`{ "type": "figure", "src": "./media/example.png", "alt": "...", "caption": "..." }`（图片放 `mart/media/` 下）
- `callout`：`{ "type": "callout", "tone": "blue|green|amber|red", "html": "..." }`
- `code`：`{ "type": "code", "text": "..." }`

## 提交前校验

每次修改 `mart/data/` 后运行：

```bash
python3 mart/scripts/validate.py
```

脚本会检查 JSON 语法、字段完整性、ID 唯一性、`scopes`/`kind` 合法性、表格列数一致性以及 `figure` 引用的本地图片是否存在。
