/**
 * Pure HTML renderers for the modular MART research timeline.
 */

const ENTITY_MAP = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, (ch) => ENTITY_MAP[ch]);
}

function stripHtml(html) {
  return String(html ?? "")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function renderTable(tableSpec) {
  const headers = tableSpec.headers || [];
  const plainHeaders = headers.map((h) => stripHtml(h));
  const detailCls = tableSpec.detailOnly ? " detail-only" : "";

  const thead = `<thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>`;
  const tbodyRows = (tableSpec.rows || [])
    .map((row) => {
      const rowCls = row.tone ? ` class="${escapeHtml(row.tone)}"` : "";
      const tds = (row.cells || [])
        .map((cellHtml, idx) => {
          const label = plainHeaders[idx]
            ? ` data-label="${escapeHtml(plainHeaders[idx])}"`
            : "";
          return `<td${label}><div class="cell-val">${cellHtml}</div></td>`;
        })
        .join("");
      return `<tr${rowCls}>${tds}</tr>`;
    })
    .join("");

  return `<table class="mini mobile-cards${detailCls}">${thead}<tbody>${tbodyRows}</tbody></table>`;
}

export function renderBlock(block) {
  const detailCls = block.detailOnly ? " detail-only" : "";
  switch (block.type) {
    case "p":
      return `<p${detailCls ? ' class="detail-only"' : ""}>${block.html}</p>`;
    case "list": {
      const items = (block.items || []).map((item) => `<li>${item}</li>`).join("");
      return `<ul${detailCls ? ' class="detail-only"' : ""}>${items}</ul>`;
    }
    case "formula":
      return `<div class="formula${detailCls}">${block.html}</div>`;
    case "table":
      return renderTable(block);
    case "figure": {
      const alt = escapeHtml(block.alt || block.caption || "");
      const caption = block.caption ? `<figcaption>${block.caption}</figcaption>` : "";
      return `<figure class="ev-figure${detailCls}"><img src="${escapeHtml(block.src)}" alt="${alt}" loading="lazy">${caption}</figure>`;
    }
    case "callout": {
      const tone = block.tone ? ` c-${escapeHtml(block.tone)}` : " c-blue";
      return `<div class="ev-callout${tone}${detailCls}">${block.html}</div>`;
    }
    case "code":
      return `<pre class="ev-code${detailCls}"><code>${escapeHtml(block.text)}</code></pre>`;
    default:
      return "";
  }
}

function renderTag(tag) {
  const toneCls = tag.tone ? ` t-${escapeHtml(tag.tone)}` : "";
  return `<span class="tag${toneCls}">${tag.label}</span>`;
}

export function renderEvent(ev) {
  const scopesAttr = escapeHtml((ev.scopes || []).join(" "));
  const kindAttr = escapeHtml(ev.kind || "exp");
  const tagsHtml = (ev.tags || []).map(renderTag).join("");

  const rowsHtml = (ev.rows || [])
    .map((row) => {
      const valueHtml = Array.isArray(row.blocks)
        ? row.blocks.map(renderBlock).join("")
        : (row.html ?? "");
      return `<div class="ev-k">${row.label}</div><div class="ev-v">${valueHtml}</div>`;
    })
    .join("");

  const sourcesHtml =
    ev.sources && ev.sources.length
      ? `<div class="src-ref">${ev.sources.map((s) => escapeHtml(s)).join(" · ")}</div>`
      : "";

  return `
    <article class="event" id="${escapeHtml(ev.id)}" data-scopes="${scopesAttr}" data-kind="${kindAttr}">
      <div class="ev-top">
        <div class="ev-title-wrap">
          <span class="ev-date">${escapeHtml(ev.date)}</span>
          <h3 class="ev-title">${ev.title}</h3>
        </div>
        <div class="tags">${tagsHtml}</div>
      </div>
      <div class="ev-grid">${rowsHtml}</div>
      ${sourcesHtml}
    </article>`;
}

export function renderPhase(phase) {
  const colorAttr = escapeHtml(phase.color || "blue");
  const summaryHtml = phase.summary
    ? `<p class="phase-summary">${phase.summary}</p>`
    : "";
  const eventsHtml = (phase.events || []).map(renderEvent).join("");

  return `
    <section class="phase" id="${escapeHtml(phase.id)}" data-color="${colorAttr}">
      <div class="phase-head">
        <h2>${phase.title}</h2>
        <span class="phase-dates">${escapeHtml(phase.dates)}</span>
      </div>
      ${summaryHtml}
      <div class="rail">${eventsHtml}</div>
    </section>`;
}

function renderHeader(site, phases, totalEvents) {
  const meta = site.meta || {};
  const benchmarks = (meta.benchmarks || []).join(" / ");
  const live = meta.liveStatus;
  const liveSpan =
    live && live.active
      ? `<span><span class="live-dot"></span>${escapeHtml(live.text)}</span>`
      : "";

  return `
    <section class="hero-wrap">
      <div class="container page-head">
        <div class="kicker">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <g><line x1="12" y1="3" x2="12" y2="21"></line><path d="M9.8 5.6 L12 7.7 L14.2 5.6 M9.8 18.4 L12 16.3 L14.2 18.4"></path></g>
            <g transform="rotate(60 12 12)"><line x1="12" y1="3" x2="12" y2="21"></line><path d="M9.8 5.6 L12 7.7 L14.2 5.6 M9.8 18.4 L12 16.3 L14.2 18.4"></path></g>
            <g transform="rotate(120 12 12)"><line x1="12" y1="3" x2="12" y2="21"></line><path d="M9.8 5.6 L12 7.7 L14.2 5.6 M9.8 18.4 L12 16.3 L14.2 18.4"></path></g>
          </svg>
          <span>RESEARCH TIMELINE · AGENTIC RL</span>
        </div>
        <div class="head-top">
          <div>
            <h1>${site.title}</h1>
            <p class="subtitle">${site.subtitle}</p>
          </div>
          <div class="head-controls">
            <button class="btn" id="densityBtn" type="button" title="切换精简视图/完整数据表">仅看要点</button>
          </div>
        </div>
        <div class="meta-strip">
          <span>周期：${escapeHtml(meta.period || "")}</span>
          <span>跨度：${escapeHtml(meta.spanDays ?? "")} 天 · ${phases.length} 大阶段 · ${totalEvents} 个关键节点</span>
          <span>基准：${escapeHtml(benchmarks)}</span>
          ${liveSpan}
        </div>
      </div>
    </section>`;
}

function renderEvolution(evolution) {
  if (!evolution || !evolution.length) return "";
  const cards = evolution
    .map(
      (item) => `
      <div class="evo-card">
        <div class="evo-step">${escapeHtml(item.step)}</div>
        <div class="evo-title">${item.title}</div>
        <div class="evo-desc">${item.desc}</div>
      </div>`
    )
    .join("");
  return `<div class="overview-grid" id="overview">${cards}</div>`;
}

function renderLeaderboard(leaderboard) {
  const openAttr = leaderboard.defaultOpen ? " open" : "";
  return `
    <details class="snapshot" id="leaderboard"${openAttr}>
      <summary>
        <span>${leaderboard.title}</span>
        <span class="hint">${escapeHtml(leaderboard.hint || "点击展开 / 收起对照总表")}</span>
      </summary>
      <div class="snap-body">
        ${renderTable(leaderboard)}
      </div>
    </details>`;
}

function renderToolbar(site, phases) {
  const pills = phases
    .map(
      (p) =>
        `<a class="phase-pill" data-phase-id="${escapeHtml(p.id)}" href="#${escapeHtml(p.id)}"><b>${escapeHtml(p.num)}</b>${escapeHtml(p.navLabel)}</a>`
    )
    .join("");

  const filters = site.filters || {};
  const scopeChips = (filters.scopes || [])
    .map(
      (s, i) =>
        `<button class="chip${i === 0 ? " active" : ""}" type="button" data-scope="${escapeHtml(s.id)}">${escapeHtml(s.label)}</button>`
    )
    .join("");
  const kindChips = (filters.kinds || [])
    .map(
      (k, i) =>
        `<button class="chip${i === 0 ? " active" : ""}" type="button" data-kind="${escapeHtml(k.id)}">${escapeHtml(k.label)}</button>`
    )
    .join("");
  const placeholder = escapeHtml(filters.searchPlaceholder || "搜索关键词");

  return `
    <nav class="toolbar" aria-label="阶段跳转与筛选">
      <div class="phase-nav">${pills}</div>
      <div class="filter-row">
        <div class="filter-group" id="scopeFilters">${scopeChips}</div>
        <div class="filter-group" id="kindFilters">${kindChips}</div>
        <div class="search-box">
          <input type="search" id="searchInput" placeholder="${placeholder}" aria-label="搜索时间线节点">
          <span class="count-label" id="countLabel"></span>
        </div>
      </div>
    </nav>`;
}

function renderLessons(lessons) {
  const items = lessons.items || [];
  const subtitle = (lessons.subtitle || "").replace("{count}", String(items.length));
  const cards = items
    .map(
      (item) => `
      <div class="lesson-card">
        <h4>${item.title}</h4>
        <p>${item.html}</p>
      </div>`
    )
    .join("");

  return `
    <section class="phase" id="${escapeHtml(lessons.id || "lessons")}" data-color="${escapeHtml(lessons.color || "red")}">
      <div class="phase-head">
        <h2>${lessons.title}</h2>
        <span class="phase-dates">${escapeHtml(subtitle)}</span>
      </div>
      <div class="lessons-grid">${cards}</div>
    </section>`;
}

function renderFooter(footer) {
  if (!footer) return "";
  return `
    <footer class="site-footer">
      <div class="container footer-inner">
        <span class="footer-brand">
          <span class="footer-flake" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <g><line x1="12" y1="3" x2="12" y2="21"></line><path d="M9.8 5.6 L12 7.7 L14.2 5.6 M9.8 18.4 L12 16.3 L14.2 18.4"></path></g>
              <g transform="rotate(60 12 12)"><line x1="12" y1="3" x2="12" y2="21"></line><path d="M9.8 5.6 L12 7.7 L14.2 5.6 M9.8 18.4 L12 16.3 L14.2 18.4"></path></g>
              <g transform="rotate(120 12 12)"><line x1="12" y1="3" x2="12" y2="21"></line><path d="M9.8 5.6 L12 7.7 L14.2 5.6 M9.8 18.4 L12 16.3 L14.2 18.4"></path></g>
            </svg>
          </span>
          <span>${footer.leftHtml || ""}</span>
        </span>
        <span class="footer-right">${footer.rightHtml || ""}</span>
      </div>
    </footer>`;
}

export function renderPage({ site, leaderboard, lessons, phases }) {
  const totalEvents = phases.reduce((sum, p) => sum + (p.events ? p.events.length : 0), 0);
  const phasesHtml = phases.map(renderPhase).join("");

  return [
    renderHeader(site, phases, totalEvents),
    '<div class="container wrap">',
    renderEvolution(site.evolution),
    renderLeaderboard(leaderboard),
    renderToolbar(site, phases),
    `<div id="timelineContainer">${phasesHtml}</div>`,
    `<div class="state-panel hidden" id="emptyState">
      <p>当前筛选条件下没有匹配的节点。</p>
      <button class="btn" id="resetFiltersBtn" type="button">重置全部筛选</button>
    </div>`,
    renderLessons(lessons),
    "</div>",
    renderFooter(site.footer),
  ].join("\n");
}
