# proudaurora.github.io UI 设计规范（Design System）

> 适用范围：全站根目录 `/`、`/betta/`、`/mart/`、`/notes/` 及其下任意层级嵌套的静态页面。  
> 技术约束：**零构建（Zero-Build）原生 HTML + CSS + ESM**，直接托管于 GitHub Pages，所有视觉令牌基于 CSS Custom Properties 实现明暗双主题与跨页统一。

---

## 1. 风格定位与现状审计（Design Identity & Audit）

### 1.1 核心风格定位：**冬雪霜纸编辑风（Nordic Winter Frost Editorial）**

整站视觉气质由「冷静克制的学术编辑感」与「高精度技术实验日志」结合而成：

- **色彩基调**：浅色模式为**冬雪霜纸（Winter Frost Paper, `#f6f8fa`）**，深色模式为**极夜黑曜板岩（Polar Night Obsidian-Slate, `#12161c`）**，主强调色采用**冰川板岩蓝（Glacial Slate Blue, `#4a6b8a` / `#8bb0d4`）**，避免高饱和纯色带来的疲劳感。
- **材质语言**：低海拔（Low-elevation）发丝级细边框（`1px solid var(--line)`）、轻柔弥散阴影（`--shadow-sm`）、`color-mix` + `backdrop-filter` 霜玻吸顶导航、1px 点阵微网格（`--dot-grid`）搭配局部柔光晕（`--hero-glow`）。
- **核心设计原则**：
  1. **阅读优先、界面退后**：页面装饰永远服务于信息层级与交互可视化；正文字距与行距保持宽松呼吸感，避免厚重阴影与多余边框嵌套。
  2. **编辑感 × 工程感三字体分工**：人文衬线体（Serif）负责标题与长文叙事，无衬线体（Sans）负责 UI 控件与表格结构，等宽字体（Mono）负责路径、日期、数值、公式与代码。
  3. **同色系双阅读密度**：全站共用同一套霜纸/极夜色板与导航壳，但根据内容类型区分**「编辑阅读模式（Editorial）」**与**「实验日志模式（Lab Log）」**，必要时允许单页开启高密度折叠视图（`body.compact`）。

### 1.2 现状差异审计（Current Divergence Audit）

对现有三个入口页（[index.html](file:///root/proudaurora.github.io/index.html)、[notes/training-batches/index.html](file:///root/proudaurora.github.io/notes/training-batches/index.html)、[mart/assets/styles.css](file:///root/proudaurora.github.io/mart/assets/styles.css)）的代码审计共发现 **6 处视觉与工程割裂**：

| 审计维度 | 首页 `/` 与 `/notes/training-batches/` | `/mart/` 研究时间线 | 统一规范决策 |
| --- | --- | --- | --- |
| **1. 色板代际** | 新版冬雪霜纸（`#f6f8fa` / `#12161c`），冰川蓝 `#4a6b8a` | 旧版暖纸色板（`#f6f4ee` / `#151715`），蓝 `#2c5b84` | 统一迁移至**冬雪霜纸 / 极夜板岩**规范色板 |
| **2. CSS Token 命名** | `--bg-elev` / `--bg-soft` / `--accent-border` / `--teal` / `--rose` / `--font-serif` / `--container` | `--surface` / `--surface-alt` / `--accent-line` / `--green` / `--red` / `--purple` / `--font-display` / `--page-max` | 以首页 & 笔记的规范命名为准，新增 `--plum` 承接原 `--purple` |
| **3. 主题持久化** | `localStorage("ps_theme")`，未设置时默认 `"light"` | `localStorage("mart_theme")`，且受 `@media (prefers-color-scheme: dark)` 影响 | 统一为 `ps_theme`，默认 `"light"`（过渡期单向兼容读取 `mart_theme`） |
| **4. 顶栏与面包屑** | 首页顶栏 `68px`；笔记顶栏 `64px`，面包屑为纯文本且 `≤640px` 直接隐藏 | 无全局顶栏、无雪花品牌标识、无返回 `/` 入口 | 抽取统一共享顶栏（`64px` / 移动端 `58px`），带可点击层级面包屑与移动端回退链接 |
| **5. 字体加载与字重** | 异步加载 `Newsreader` + `Noto Serif SC`；标题字重 `500` | 仅用系统回退字体；`h1` / `h2` 字重 `700` | 全站统一加载 `Newsreader` + `Noto Serif SC`，主标题统一 `500`（时间线卡片标题可保留 `600`） |
| **6. 容器宽度与圆角** | 首页 `1020px` / 笔记 `1000px`；卡片圆角 `10px–14px` | 容器 `1040px`；卡片圆角 `8px` | 标准内容容器统一 `1020px`（宽版看板 `1080px`），建立 `5 / 8 / 11 / 14 / 999px` 圆角阶梯 |

---

## 2. 品牌视觉元素（Brand Motifs）

### 2.1 六出几何雪花标识（Geometric Snowflake Mark）

站点视觉识别的核心图标，用于 Favicon、顶栏品牌徽标（Brand Mark）、Hero Kicker 与页脚：

- **画布规格**：`viewBox="0 0 24 24"`，`fill="none"`，`stroke="currentColor"`，`stroke-linecap="round"`，`stroke-linejoin="round"`。
- **几何结构**：3 组以 `(12, 12)` 为中心分别旋转 `0°`、`60°`、`120°` 的对称晶枝（主轴 + 两端 V 形分叉）+ 中心空心小圆（`r="1.45"`，`fill="var(--bg)"`）。
- **尺寸与线宽**：
  - 顶栏 Brand Mark：`20×20px` 容器 / `19×19px` SVG（首页可放大至 `22×22px` / `21×21px`），`stroke-width="1.55"`，颜色 `var(--accent)`。
  - Hero Kicker / 页脚小标：`12×12px`～`13×13px`，`stroke-width="1.9"`～`2`。
- **微交互**：品牌链接悬停时雪花旋转 `60°`（`transform: rotate(60deg)`，耗时 `0.65s cubic-bezier(0.22, 1, 0.36, 1)`）。

```html
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <g>
    <line x1="12" y1="2.8" x2="12" y2="21.2"></line>
    <path d="M9.7 5.2 L12 7.4 L14.3 5.2 M9.7 18.8 L12 16.6 L14.3 18.8"></path>
  </g>
  <g transform="rotate(60 12 12)">
    <line x1="12" y1="2.8" x2="12" y2="21.2"></line>
    <path d="M9.7 5.2 L12 7.4 L14.3 5.2 M9.7 18.8 L12 16.6 L14.3 18.8"></path>
  </g>
  <g transform="rotate(120 12 12)">
    <line x1="12" y1="2.8" x2="12" y2="21.2"></line>
    <path d="M9.7 5.2 L12 7.4 L14.3 5.2 M9.7 18.8 L12 16.6 L14.3 18.8"></path>
  </g>
  <circle cx="12" cy="12" r="1.45" fill="var(--bg)" stroke="currentColor" stroke-width="1.3"></circle>
</svg>
```

### 2.2 5×5 像素矩阵图标系统（Pixel Matrix Icons）

用于页面索引行、项目门户卡片与子模块入口的识别图标，以 **25 格 CSS Grid**（`28×28px` 桌面端 / `26×26px` 移动端，`gap: 2px`，`padding: 2px`）绘制：

- **四级色阶**：`0` 透明；`1` `var(--accent-light)`（浅霜蓝）；`2` `var(--accent-mid)`（中雾蓝）；`3` `var(--accent-strong)`（深冰蓝）。
- **已有内置图形**：
  - `timeline`：研究时间线（对角阶梯轨迹）
  - `steps`：知识笔记 / 逐层拆解
  - `diamond`：结构原理 / 论文解读
  - `ring`：循环闭环 / 方法谱系
  - `wave`：曲线 / 动态变化
  - `bars`：实验对比 / 评测柱状图
- **扩展规则**：为新项目（如 `/betta/` 的环境合成、Terminal-Bench 评测）新增图案时，保持中心对称或向右上方推进的视觉重心，每个图形至少留白 `35%` 以上格子（`0`），悬停时仅对 `.p2` 与 `.p3` 施加 `transform: scale(1.08)`。

### 2.3 Hero 大气背景（Hero Backdrop）

首页与项目门户页（Hub）、专题笔记页顶部 Hero 区域共用三层叠合背景，营造「霜纸上的空气感」：

1. **微点阵网格**：`radial-gradient(var(--dot-grid) 1px, transparent 1px)`，`background-size: 24px 24px`。
2. **冰川柔光晕**：`radial-gradient(ellipse 50% 70% at 75% 42%, var(--hero-glow), transparent 72%)`。
3. **底部融隐遮罩**：`.hero-wrap::after` 使用 `linear-gradient(180deg, transparent 58%, var(--bg) 100%)` 让点阵自然融入正文背景，底部以 `1px solid var(--line)` 收口。

---

## 3. 设计令牌规范（Design Tokens — Canonical CSS）

建议未来将以下变量抽离至 `/shared/tokens.css`，作为全站唯一的视觉真相源。

### 3.1 完整规范令牌定义

```css
:root {
  color-scheme: light;

  /* Surfaces (Winter Frost Paper) */
  --bg: #f6f8fa;
  --bg-elev: #ffffff;
  --bg-soft: #ecf0f5;
  --bg-hover: #eef2f7;

  /* Inks */
  --ink: #161c24;
  --ink-2: #505b6b;
  --ink-3: #838f9e;

  /* Hairline Borders */
  --line: rgba(22, 28, 36, 0.085);
  --line-strong: rgba(22, 28, 36, 0.165);

  /* Primary Accent (Glacial Slate Blue) */
  --accent: #4a6b8a;
  --accent-strong: #324e6b;
  --accent-mid: #6f8fae;
  --accent-light: #b2c6da;
  --accent-soft: rgba(74, 107, 138, 0.095);
  --accent-border: rgba(74, 107, 138, 0.26);

  /* Semantic Palettes */
  --teal: #2e6f68;        /* 成功 / 突破 / 硬件层 / Live 状态 */
  --teal-soft: rgba(46, 111, 104, 0.10);
  --teal-border: rgba(46, 111, 104, 0.26);

  --amber: #8c6222;       /* 警示 / 转向 / 权衡（Trade-off） */
  --amber-soft: rgba(140, 98, 34, 0.10);
  --amber-border: rgba(140, 98, 34, 0.26);

  --rose: #9a4545;        /* 错误 / Bug / 排坑 / 性能回退 */
  --rose-soft: rgba(154, 69, 69, 0.09);
  --rose-border: rgba(154, 69, 69, 0.24);

  --plum: #66507d;        /* 扩展分类 / 第 5 阶段色彩（承接原 purple） */
  --plum-soft: rgba(102, 80, 125, 0.095);
  --plum-border: rgba(102, 80, 125, 0.26);

  /* Atmosphere & Elevation */
  --dot-grid: rgba(22, 28, 36, 0.042);
  --hero-glow: rgba(111, 143, 174, 0.105);
  --shadow-sm: 0 2px 12px rgba(22, 28, 36, 0.045);
  --shadow-btn: 0 4px 14px rgba(22, 28, 36, 0.12);
  --shadow-float: 0 8px 24px rgba(22, 28, 36, 0.14);

  /* Typography */
  --font-serif: "Newsreader", "Iowan Old Style", Georgia, "Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", "STZhongsong", serif;
  --font-sans: "Inter", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-mono: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace;

  /* Layout, Radius & Stacking */
  --container: 1020px;
  --container-wide: 1080px;
  --header-h: 64px;
  --r-xs: 5px;
  --r-sm: 8px;
  --r-md: 11px;
  --r-lg: 14px;
  --r-pill: 999px;

  --z-toolbar: 20;
  --z-header: 30;
  --z-float: 40;
  --z-overlay: 50;
}

:root[data-theme="dark"] {
  color-scheme: dark;

  /* Surfaces (Polar Night Obsidian-Slate) */
  --bg: #12161c;
  --bg-elev: #191f28;
  --bg-soft: #212935;
  --bg-hover: #1e2631;

  /* Inks */
  --ink: #e8eef5;
  --ink-2: #a5b2c2;
  --ink-3: #707e90;

  /* Hairline Borders */
  --line: rgba(232, 238, 245, 0.09);
  --line-strong: rgba(232, 238, 245, 0.18);

  /* Primary Accent */
  --accent: #8bb0d4;
  --accent-strong: #aecbea;
  --accent-mid: #688db3;
  --accent-light: #3c5672;
  --accent-soft: rgba(139, 176, 212, 0.14);
  --accent-border: rgba(139, 176, 212, 0.30);

  /* Semantic Palettes */
  --teal: #7cc0b7;
  --teal-soft: rgba(124, 192, 183, 0.14);
  --teal-border: rgba(124, 192, 183, 0.30);

  --amber: #dfb472;
  --amber-soft: rgba(223, 180, 114, 0.14);
  --amber-border: rgba(223, 180, 114, 0.30);

  --rose: #df8d8d;
  --rose-soft: rgba(223, 141, 141, 0.14);
  --rose-border: rgba(223, 141, 141, 0.30);

  --plum: #bca3db;
  --plum-soft: rgba(188, 163, 219, 0.14);
  --plum-border: rgba(188, 163, 219, 0.30);

  /* Atmosphere & Elevation */
  --dot-grid: rgba(232, 238, 245, 0.042);
  --hero-glow: rgba(139, 176, 212, 0.095);
  --shadow-sm: 0 4px 18px rgba(0, 0, 0, 0.32);
  --shadow-btn: 0 4px 16px rgba(0, 0, 0, 0.42);
  --shadow-float: 0 8px 28px rgba(0, 0, 0, 0.48);
}

@media (max-width: 640px) {
  :root {
    --header-h: 58px;
  }
}
```

### 3.2 主题持久化与防闪烁规范

1. **统一键名**：全站统一使用 `localStorage` 键名 `ps_theme`，合法值仅限 `"light"` 与 `"dark"`。
2. **默认策略**：未存储偏好时默认以 **`"light"`（冬雪霜纸）** 渲染，不再让局部子页面擅自跟随 `prefers-color-scheme: dark` 导致跨页跳转时明暗突跳。
3. **过渡期兼容**：初始化脚本可做一次兼容回退（若 `ps_theme` 为空而旧键 `mart_theme` 存在，读取其值并在下次切换时写入 `ps_theme`）。
4. **防 FOUC 内联脚本**：每个独立 HTML 的 `<head>` 中、引入样式表前，必须同步执行内联主题恢复脚本：

```html
<script>
  (function () {
    try {
      var saved = localStorage.getItem("ps_theme") || localStorage.getItem("mart_theme");
      if (saved === "dark" || saved === "light") {
        document.documentElement.setAttribute("data-theme", saved);
      }
    } catch (e) {}
  })();
</script>
```

### 3.3 `/mart/` 旧令牌迁移对照表

后续统一 `/mart/assets/styles.css` 时，按此表替换 Token，无需改变逻辑结构：

| `/mart/` 旧 Token | 规范 Token | 说明 |
| --- | --- | --- |
| `--surface` / `--surface-alt` | `--bg-elev` / `--bg-soft` | 卡片底色与次级表面 |
| `--accent-line` | `--accent-border` | 主题描边 |
| `--green` / `--green-soft` / `--green-line` | `--teal` / `--teal-soft` / `--teal-border` | 突破、通过、Live 状态 |
| `--red` / `--red-soft` / `--red-line` | `--rose` / `--rose-soft` / `--rose-border` | Bug、回退、警示 |
| `--amber-line` | `--amber-border` | 转向 / 提示描边 |
| `--purple` / `--purple-soft` / `--purple-line` | `--plum` / `--plum-soft` / `--plum-border` | 阶段与标签紫灰调 |
| `--font-display` / `--font-body` | `--font-serif` / `--font-sans` | 字体家族名统一 |
| `--page-max` | `--container`（或 `--container-wide`） | 页面最大宽度 |

---

## 4. 字体与双模式排版系统（Typography & Reading Modes）

### 4.1 Google Fonts 异步加载规范

在 `<head>` 中统一异步加载 `Newsreader`（光学字号衬线体，英文数字极具学术编辑感）与 `Noto Serif SC`（中文字体衬线匹配），不阻塞首屏绘制：

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..500&family=Noto+Serif+SC:wght@400;500;600&display=swap" media="print" onload="this.media='all'" />
```

### 4.2 字号与层级阶梯（Type Scale）

| 角色 | 字体族 | 桌面端字号 | 移动端 `≤640px` | 字重 | 行高 | 字距（Tracking） |
| --- | --- | --- | --- | --- | --- | --- |
| Hero H1（首页 / 门户 / 笔记） | `--font-serif` | `clamp(30px, 4.4vw–4.9vw, 44px–52px)` | `clamp(28px, 8.4vw, 38px)` | `500` | `1.24` | `-0.022em ~ -0.024em` |
| 日志页 H1（时间线 / 看板） | `--font-serif` | `26px` | `21px` | `600` | `1.30` | `-0.015em` |
| 章节标题 H2 | `--font-serif` | `25px–27px`（日志阶段头 `17.5px`） | `22px–23px`（阶段头 `16px`） | `500`（阶段头 `600`） | `1.35` | `-0.018em` |
| 卡片 / 模块标题 H3 | `--font-serif` | `16.5px–17.5px` | `15.5px–16.5px` | `500`（事件 `600`） | `1.38–1.42` | `-0.01em` |
| 编辑模式正文（Editorial） | `--font-serif` | `15.5px` | `15px` | `400` | `1.75` | 默认 |
| 日志模式正文（Lab Log） | `--font-sans` | `14.5px` | `14px` | `400` | `1.68`（移动端 `1.62`） | 默认 |
| 导航 / 按钮 / 标签 / 表头 | `--font-sans` | `12.5px–14px` | `12.5px–13.5px` | `500–600` | `1.4` | `0 ~ 0.01em` |
| 元信息 / 面包屑 / KPI / 代码 | `--font-mono` | `11.5px–13.5px`（KPI `20px`） | `11px–12.5px`（KPI `17px`） | `400–600` | `1.45–1.6` | `0.02em ~ 0.06em`（Kicker） |

### 4.3 双阅读模式适用规则

- **编辑阅读模式（Editorial Reading Mode）**：用于**首页 `/`、项目门户 Hub（如 `/betta/`、`/notes/`）、深度图解与架构说明页**。正文采用 `--font-serif`，`15.5px / 1.75`，段落与章节留白充裕（`section` 顶部 `48px–56px`），营造长文沉浸阅读体验。
- **实验日志模式（Lab Log Mode）**：用于**时间线、多维消融实验表、评测看板（如 `/mart/`、`/betta/evals/`）**。标题保留 `--font-serif` 以维持品牌识别度，但正文与数据单元格切换为 `--font-sans`（`14.5px / 1.68`），提升高密度数值与中文扫描效率；建议同步支持 `body.compact`「仅看要点」密度开关（隐藏 `.detail-only`、`.src-ref`、`.phase-summary`）。

---

## 5. 页面版型与多层结构导航规范（Page Archetypes & Multi-Level Navigation）

### 5.1 统一粘性顶栏（Global Sticky Header）

所有页面共用一致的吸顶导航壳（仅首页将左侧收敛为品牌锚点 `#top`，其余所有子页展示完整层级面包屑）：

- **尺寸与玻璃质感**：
  - 高度：桌面端 `var(--header-h)`（`64px`），移动端 `≤640px` 为 `58px`。
  - 背景：`color-mix(in srgb, var(--bg) 88%, transparent)` + `backdrop-filter: blur(14px)`，底部 `1px solid var(--line)`，层级 `--z-header`（`30`）。
- **左侧区域（位置感 + 层级导航）**：
  - 品牌返回链接：六出雪花标识 + `proudsnow傲雪`，始终指向 `/`。
  - 交互式层级面包屑（`--font-mono`，`12.5px`）：由站点树动态渲染，如 `/ betta / experiments / qwen3-8b-grpo`，**每一个父级目录段均支持点击跳转**；桌面端可支持点击父段弹出同级兄弟页面下拉列表。
  - **移动端面包屑降级规范（修复原 `/notes/` 问题）**：`≤640px` 时不再直接把路径完全隐藏（`display: none`），而是折叠为紧凑的 `← 上级目录`（如 `← betta` 或 `← 首页`）胶囊链接，保证手机端随时能向上返回一层。
- **右侧区域（全局跳转 + 局部锚点 + 工具）**：
  - 页内锚点导航（`.nav-links`，可选，桌面端显示，宽度 `≤860px` 收纳或转至目录抽屉）。
  - 图标操作组（统一 `34×34px` 描边方圆按钮 `.icon-btn`，圆角 `9px`，移动端 `36×36px` 保证触控面积）：
    1. 全局搜索 / 命令面板按钮（触发 `⌘K / Ctrl+K`）
    2. 全站 / 当前项目目录树抽屉按钮（Sidebar Drawer）
    3. GitHub 仓库链接
    4. 浅色 / 深色主题切换按钮（`#themeToggle`）

### 5.2 四种标准页面版型（Page Archetypes）

#### 版型 A：全站首页（Home `/`）

```text
+-------------------------------------------------------------------+
| Sticky Header: [❄ proudsnow傲雪]       [主页] [页面索引] [GH] [☾] |
+-------------------------------------------------------------------+
| Hero (.hero-wrap · 24px dot-grid + radial glow)                   |
|   Left: Kicker pill · H1 · Intro · [↓ 浏览索引] [● 最新上线 →]    |
|   Right: Interactive 3D Möbius Dots Canvas                        |
+-------------------------------------------------------------------+
| Section 1: L1 项目空间（Projects Hub Strip · 3 列卡片）             |
|   [BETTA · 子页数 + 快捷入口] [MART · 时间线] [Notes · 知识笔记]   |
+-------------------------------------------------------------------+
| Section 2: 全站页面索引（#index）                                   |
|   Heading + Search input | Category Tabs + Counter                |
|   [5x5 Pixel Icon] Title [已上线/筹备中] · Path badge · Date →     |
+-------------------------------------------------------------------+
| Footer: ❄ © 2026 proudsnow傲雪              /betta/ /mart/ /notes/ |
+-------------------------------------------------------------------+
```

#### 版型 B：项目门户页（Project Hub — `/betta/`、`/mart/`、`/notes/`）

用于承载一个独立项目或分区的多层目录结构，作为 L1 / L2 枢纽：

- **Hero 区**：使用 `.hero-wrap` 点阵柔光底纹，展示项目 Kicker（如 `PROJECT HUB · AGENTIC TERMINAL RL`）、项目名称、定位说明及核心状态元条（`.meta-strip`：仓库链接、子模块数、最近更新日期）。
- **结构地图区（Directory Tree / Module Cards）**：
  - 按子文件夹（如 `architecture/`、`env-synthesis/`、`experiments/`、`evals/`）分栏或分组展示模块卡片。
  - 每张卡片包含 `5×5` 像素图标、标题、状态徽章（`.badge-live` / `.badge-draft`）、一句摘要、子页计数与直达链接列表。
- **跨项目关联区**：底部列出与当前项目紧密相关的笔记或时间线入口（例如 `BETTA` 关联 `/notes/training-batches/` 与 `/mart/`）。

#### 版型 C：深度专题 / 交互笔记页（Editorial Note — `/notes/*`、`/betta/architecture/`）

以 `/notes/training-batches/` 为标杆版型：

- **Hero**：Kicker + H1 + 导语 + 可选 2 列核心洞察卡（`.golden-grid`，左蓝 `--accent` 语义层 / 右青 `--teal` 硬件层）。
- **编号章节（`section.block`）**：标题带等宽序号前缀 `.sec-num`（`01`、`02`、`03`），右侧配一句灰色说明 `.sec-note`。
- **交互容器（`.sim-shell`）**：白底卡片（`--bg-elev`）+ 强描边（`--line-strong`）+ `14px` 大圆角；顶部 `.sim-topbar` 放范式切换胶囊（`.mode-switch`）与预设胶囊（`.preset-btn`）；中部 3 列滑块控制盒 + 4 列 `.kpi-grid` + 分层切分示意图。
- **多维对照与排坑**：标准桌面表格（移动端自动卡片化）+ 2 列排坑卡网格（`.pitfall-grid`）。

#### 版型 D：研究时间线 / 实验看板页（Lab Log — `/mart/`、`/betta/experiments/*`）

以 `/mart/` 为标杆版型：

- **紧凑页头（`.page-head`）**：标题 + `仅看要点` / `深色模式` 控件 + 等宽元信息条（周期、跨度、Live 绿点状态）。
- **演进概览与折叠总表**：4 列 `.overview-grid` + 可折叠 `<details class="snapshot">` 对照总表。
- **双层吸顶筛选栏（`.toolbar`）**：注意在全站统一 `64px` 顶栏接入后，`.toolbar` 的 `top` 偏移需设为 `var(--header-h)`（移动端 `≤720px` 改为静态流式 `position: static`，避免双重吸顶挤压视口）。包含横向滚动阶段胶囊（`.phase-pill`）+ 多维筛选 Chip（`.chip`）+ 实时检索框。
- **左侧轨道时间线（`.rail`）**：`1.5px` 竖线轨道 + `9px` 状态圆点（常规空心 `--accent`、突破实心 `--teal`、Bug 实心 `--rose`、转向实心 `--amber`、Live 带外环光晕），右侧 `article.event` 内部分两列 `.ev-grid`（`74px` 标签列 + 富内容列）。
- **悬浮返回目录按钮（`.back-nav-btn`）**：工具栏滚出视口 `40px` 后平滑浮出右下角。

### 5.3 多层嵌套结构跳转组件

当 `/betta/`、`/mart/` 下出现 2–3 层嵌套页面时，除顶栏面包屑外，通过两处结构组件建立「可感知的位置与跳转」：

1. **项目侧边目录树 / 移动端抽屉（Project Tree Sidebar / Drawer）**：
   - 宽屏（`≥1240px`，当页面开启侧栏布局时）：左侧固定 `220px–240px` 轻量化折叠树，高亮当前路由节点（`--accent-soft` 底色 + 左侧 `2px` `--accent` 指示条），不加厚重边框。
   - 常规宽度与移动端：收敛到顶栏右侧按钮呼出的右侧滑出抽屉（`--z-overlay: 50`），随时可展开全站树形结构。
2. **页底上下文导览栏（Context Footer Nav）**：
   - 置于正文末尾、全站 Footer 之上，统一提供三向跳转：
     - **同级顺序**：`← 上一篇：<标题>` | `↑ 返回 <父目录>` | `下一篇：<标题> →`
     - **跨项目关联（Related）**：一行等宽/无衬线标签链接（如 `相关笔记：训练过程中的 Batch 完全图解 →`、`参照项目：MART 研究时间线 →`）。

---

## 6. 核心组件规范（Component Specifications）

### 6.1 按钮与交互控件

| 组件 | 视觉定义 | 用途 |
| --- | --- | --- |
| **主行动按钮 `.cta-primary`** | 底色 `var(--ink)`、文字 `var(--bg)`、圆角 `10px`、`padding: 10px 20px`、`--shadow-btn`；悬停切换为 `var(--accent-strong)` 并上浮 `1px` | Hero 主引导按钮（移动端 `width: 100%`） |
| **胶囊导览按钮 `.cta-pill`** | 底色 `var(--bg-elev)`、边框 `1px solid var(--line-strong)`、圆角 `10px`、`--shadow-sm`，带 `6.5px` 强调色光环圆点 | Hero 次级推荐入口（如最新上线页面） |
| **工具按钮 `.btn`** | 底色 `var(--bg-elev)`、边框 `1px solid var(--line-strong)`、圆角 `6px`、`12.5px`；激活态使用 `--accent-soft` 底色与 `--accent-border` | 日志页密度切换、重置筛选、辅助操作 |
| **图标方圆按钮 `.icon-btn`** | `34×34px`（移动端 `36×36px`）、透明底、`1px solid var(--line)`、圆角 `9px`；悬停变 `--bg-soft` + `--line-strong` | 顶栏主题切换、GitHub、`⌘K`、目录抽屉 |
| **分段切换器 `.mode-switch`** | 外壳 `--bg-soft`、`padding: 3px`、圆角 `10px`；激活选项 `--bg-elev` + 圆角 `7px` + 轻投影 | 交互模拟器的模式切换（如 RL vs SFT） |
| **筛选芯片 `.chip` & 预设 `.preset-btn`** | `.chip` 矩形微圆角（`5px`）；`.preset-btn` 全圆角胶囊（`999px`）；激活态统一 `--accent-soft` + `--accent-border` + `--accent-strong` | 筛选标签、快速参数预设 |
| **悬浮返回按钮 `.back-nav-btn`** | 固定右下角安全区、`999px` 胶囊、`backdrop-filter: blur(8px)`、`--z-float`；未滚出时 `opacity: 0; pointer-events: none` | 长页面一键回到筛选工具栏或顶部 |

### 6.2 状态徽章与标签

- **页面上线状态**：
  - `.badge-live`：`--accent-soft` 底、`--accent-border` 框、`--accent-strong` 字、`font-size: 11px; font-weight: 600`、`999px` 胶囊。
  - `.badge-draft`：`--bg-soft` 底、`--line` 框、`--ink-3` 字，用于「筹备中 / 草稿」。
- **技术关键词标签（`.row-tag`）**：`--font-mono`、`11px`、`--bg-soft` 底、`--ink-3` 字、圆角 `5px`，无边框，避免抢占标题视觉权重。
- **语义胶囊（`.pill-tag` / `.tag`）**：严格按语义使用 4 种辅色（`teal` 正向/通过、`amber` 警告/权衡、`rose` 故障/排坑、`accent` 中性信息），均遵循「浅色透明底 + 低饱和描边 + 高对比文字」配方。

### 6.3 卡片与信息块

- **通用卡片表面**：背景 `var(--bg-elev)`，边框 `1px solid var(--line)`，圆角 `11px`（小卡片 `8px`、交互大容器 `14px`），轻阴影 `var(--shadow-sm)`。
- **索引列表行（`.page-row`）**：桌面端三列网格 `34px minmax(0, 1fr) auto`（像素图标 + 标题描述标签 + 日期箭头）；`≤640px` 改为两列两行，第二行满宽展示日期与箭头。
- **左边框重点提示卡（`.golden-card` / `.ev-callout`）**：普通四边 `1px solid var(--line)`，左侧 `3px solid` 强调色竖条（`--accent` / `--teal` / `--amber` / `--rose`），圆角左直角右圆角或统一 `10px`。
- **KPI 指标卡（`.kpi-card`）**：置于大容器内部时使用 `var(--bg)` 形成嵌套反差；标签 `11.5px` Sans，主数值 `20px`（移动端 `17px`）Mono `font-weight: 600`。

### 6.4 技术内容块与响应式数据表

1. **行内代码 `code`**：`--font-mono`、`0.84em`、`--bg-soft` 底、`1px solid var(--line)`、圆角 `5px`、`overflow-wrap: break-word`。
2. **公式块 `.formula`**：`--font-mono`、`--bg-soft` 底、左侧 `2.5px solid var(--accent)`。桌面端单行横向滚动（`white-space: nowrap; overflow-x: auto`）；移动端 `≤640px` **必须切换为自动折行（`white-space: normal; overflow-wrap: break-word`）**，避免窄屏出现局促滚动条。
3. **图表容器 `figure.ev-figure`**：`--bg-soft` 底边框内嵌图片（`max-width: 100%; height: auto`）+ `12px` `--ink-3` 图注。
4. **移动端自动卡片化表格（`.mobile-cards` / `.ref-table`）**：
   - 全站所有多列表格禁止在手机端出现整页横向滚动或 30px 极窄挤压列。
   - **DOM 规范**：每个 `<td>` 必须携带 `data-label="列名"` 属性，内部值由 `<div class="cell-val">...</div>` 包裹（桌面端 `display: contents`，移动端 `display: block; min-width: 0`）。
   - `≤640px` 时自动隐藏 `<thead>`，将每个 `<tr>` 渲染为独立圆角卡片：首列作为加粗卡片标题（底部 `1px solid var(--line-strong)`），其余各列变为 `grid-template-columns: 88px minmax(0, 1fr)` 的键值行；高亮行（`.hl`）与警示行（`.bad`）分别映射 `--teal-soft` 与 `--rose-soft`。

---

## 7. 动效、交互状态与无障碍（Motion, States & A11y）

### 7.1 动效曲线与时长

- **微交互（悬停变色、边框高亮、箭头位移）**：`0.15s–0.20s ease`，悬停位移不超过 `1px`（按钮上浮）或 `4px`（列表右箭头）。
- **主题切换渐变**：`body` 的 `background-color` 与 `color` 过渡 `0.22s ease`。
- **品牌雪花旋转**：`0.65s cubic-bezier(0.22, 1, 0.36, 1)`，仅在用户主动悬停品牌区时触发。
- **尊重减弱动效偏好**：所有 CSS 持续动画与 Canvas/JS 动画（如首页莫比乌斯丝带）必须检测 `@media (prefers-reduced-motion: reduce)` / `window.matchMedia("(prefers-reduced-motion: reduce)")` 并降级为静态帧或立即过渡。

### 7.2 交互状态与无障碍

- **焦点态（Focus）**：输入框聚焦统一使用 `border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft);`；按钮与链接键盘 Tab 导航须保留可见 `:focus-visible` 外框（禁止无替代方案地写 `outline: none`）。
- **ARIA 语义**：选项卡（`.tabs` / `.mode-switch`）必须使用 `role="tablist"` + `role="tab"` + `aria-selected`；装饰性 SVG、像素矩阵与纯箭头符号统一加 `aria-hidden="true"`；图标按钮必须提供 `aria-label` 与 `title`。
- **异步加载与空状态（`.state-panel`）**：
  - 数据驱动页（如 `/mart/` 或未来的项目实验看板）需内置加载态、空结果态（配「重置全部筛选」按钮）与错误态（`.state-error`，用 `--rose-soft` 底与 `--rose-border` 框）。
  - 凡使用 `fetch()` 读取 JSON 的页面，必须检测 `window.location.protocol === "file:"` 并给出清晰提示（引导在仓库根目录运行 `python3 -m http.server`）。

---

## 8. 响应式断点与新页面自查清单（Responsive & Pre-Publish Checklist）

### 8.1 统一三档响应式断点

| 断点区间 | 目标设备 | 核心布局变化 |
| --- | --- | --- |
| **`> 860px`** | 桌面端 | 双栏 Hero、3–4 列网格、完整吸顶顶栏、宽屏表格、桌面可选侧边目录树 |
| **`641px – 860px`** | 平板 / 窄窗口 | 容器左右内边距缩为 `22px`；Hero 改为单栏；3–4 列网格降为 1–2 列；`.nav-links` 收纳进抽屉 |
| **`≤ 640px`** | 移动端（含 iPhone 刘海屏） | 容器左右适配 `max(16px–18px, env(safe-area-inset-*))`；顶栏 `58px`；面包屑降级为 `← 上级目录`；`input` 字号固定 `≥16px` 防止 iOS 自动缩放；`.toolbar` 取消粘性；公式折行；表格转为堆叠卡片 |

### 8.2 防溢出铁律

- `html` 与 `body` 必须同时声明 `overflow-x: clip;`（不破坏内部 `position: sticky`）。
- 所有 Grid / Flex 子项涉及文本或滚动条容器时，必须设置 `min-width: 0; max-width: 100%;`。
- 移动端所有交互按钮最小尺寸 `36×36px`，底部 Footer 与悬浮按钮必须预留 `env(safe-area-inset-bottom)`。

### 8.3 新增页面自查清单（Pre-Publish Checklist）

每次在 `/betta/`、`/mart/` 或 `/notes/` 下新增子页面时，逐项核对：

1. [ ] 使用「目录 + `index.html`」形式，全站内链与共享资源引用均以 `/` 开头。
2. [ ] `<head>` 内在样式之前已放入 `ps_theme` 防 FOUC 内联脚本。
3. [ ] 异步加载了 `Newsreader` + `Noto Serif SC` 字体，并使用标准 Favicon 雪花图标。
4. [ ] 使用了规范 CSS Token（无硬编码色值，同时验证浅色 `light` 与深色 `dark` 两种主题对比度）。
5. [ ] 顶部接入了共享导航壳或与之一致的 `64px` 粘性顶栏，且在 `≤640px` 仍保留返回上级路径的能力。
6. [ ] 根据页面性质明确选用 **Editorial（`15.5px` Serif）** 或 **Lab Log（`14.5px` Sans）** 排版模式。
7. [ ] 所有多列表格已配置 `data-label` 与 `.cell-val`，并在 `≤640px` 视口下验证卡片化无截断。
8. [ ] 公式块在 `≤640px` 正常折行，全文在 `375px` 宽度下零水平滚动条（`document.documentElement.scrollWidth <= window.innerWidth`）。
9. [ ] 检查 Markdown / HTML 文档中不包含可能误触发 GitHub Pages Jekyll 构建报错的裸模板语法。
10. [ ] 已在站点索引 / 清单中登记页面路径、分类与关联关系（`related`），并用本地 `python3 -m http.server` 从仓库根目录实测跳转正常。
