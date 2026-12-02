import { escapeHtml, renderPage } from "./render.js";

async function fetchJson(relPath) {
  const url = new URL(relPath, import.meta.url);
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) {
    throw new Error(`无法加载 ${relPath} (HTTP ${res.status})`);
  }
  return res.json();
}

function renderLoadError(appEl, err) {
  const isFileProto = window.location.protocol === "file:";
  const hint = isFileProto
    ? `<p>检测到当前通过 <code>file://</code> 协议直接打开页面，浏览器会阻止 <code>fetch()</code> 读取本地 JSON 模块。请在仓库根目录运行静态服务器后再访问：</p>
       <pre class="ev-code"><code>python3 -m http.server 8000</code></pre>
       <p>然后打开 <code>http://localhost:8000/mart/</code>。</p>`
    : `<p>请确认 <code>mart/data/</code> 下的 JSON 文件格式正确且可访问。</p>`;

  appEl.innerHTML = `
    <div class="state-panel state-error">
      <h2>时间线数据加载失败</h2>
      <p>错误信息：<code>${escapeHtml(err && err.message ? err.message : String(err))}</code></p>
      ${hint}
    </div>`;
}

function setupThemeToggle(themeBtn) {
  const root = document.documentElement;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const currentAttr = root.getAttribute("data-theme");
  let theme = currentAttr === "dark" || currentAttr === "light"
    ? currentAttr
    : (prefersDark ? "dark" : "light");

  const updateBtn = () => {
    themeBtn.textContent = theme === "dark" ? "浅色模式" : "深色模式";
  };
  updateBtn();

  themeBtn.addEventListener("click", () => {
    theme = theme === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("mart_theme", theme);
    } catch (_) {
      // Ignore storage errors in restricted browsing modes
    }
    updateBtn();
  });
}

function setupDensityToggle(densityBtn) {
  const syncBtn = () => {
    const isCompact = document.body.classList.contains("compact");
    densityBtn.classList.toggle("active", isCompact);
    densityBtn.textContent = isCompact ? "展开全部细节" : "仅看要点";
  };
  syncBtn();

  densityBtn.addEventListener("click", () => {
    document.body.classList.toggle("compact");
    syncBtn();
  });
}

function setupBackToNav(toolbar, backNavBtn) {
  if (!toolbar || !backNavBtn) return;
  const updateBackBtn = () => {
    const rect = toolbar.getBoundingClientRect();
    backNavBtn.classList.toggle("visible", rect.bottom < -40);
  };
  window.addEventListener("scroll", updateBackBtn, { passive: true });
  updateBackBtn();
  backNavBtn.addEventListener("click", () => {
    toolbar.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

function buildKindMatchMap(site) {
  const map = new Map();
  const kinds = (site.filters && site.filters.kinds) || [];
  kinds.forEach((k) => {
    const accepted = new Set([k.id, ...(k.aliases || [])]);
    map.set(k.id, accepted);
  });
  return map;
}

function setupFilters(site) {
  const scopeGroup = document.getElementById("scopeFilters");
  const kindGroup = document.getElementById("kindFilters");
  const searchInput = document.getElementById("searchInput");
  const countLabel = document.getElementById("countLabel");
  const emptyState = document.getElementById("emptyState");
  const resetBtn = document.getElementById("resetFiltersBtn");

  const events = Array.from(document.querySelectorAll("#timelineContainer article.event"));
  const phases = Array.from(document.querySelectorAll('#timelineContainer section.phase[id^="p"]'));
  const phasePills = new Map(
    Array.from(document.querySelectorAll(".phase-pill[data-phase-id]")).map((el) => [
      el.dataset.phaseId,
      el,
    ])
  );
  const kindMatchMap = buildKindMatchMap(site);

  let activeScope = "all";
  let activeKind = "all";

  const syncChipGroup = (group, attr, value) => {
    group.querySelectorAll(".chip").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset[attr] === value);
    });
  };

  const applyFilters = () => {
    const q = searchInput.value.trim().toLowerCase();
    const acceptedKinds = kindMatchMap.get(activeKind) || new Set([activeKind]);
    let visible = 0;

    events.forEach((ev) => {
      const scopes = (ev.dataset.scopes || "").split(/\s+/).filter(Boolean);
      const kind = ev.dataset.kind || "exp";
      const matchScope = activeScope === "all" || scopes.includes(activeScope);
      const matchKind = activeKind === "all" || acceptedKinds.has(kind);
      const matchSearch = !q || ev.textContent.toLowerCase().includes(q);

      const show = matchScope && matchKind && matchSearch;
      ev.classList.toggle("hidden", !show);
      if (show) visible++;
    });

    phases.forEach((sec) => {
      const hasVisible = sec.querySelector("article.event:not(.hidden)") !== null;
      sec.classList.toggle("hidden", !hasVisible);
      const pill = phasePills.get(sec.id);
      if (pill) pill.classList.toggle("muted", !hasVisible);
    });

    if (emptyState) {
      emptyState.classList.toggle("hidden", visible > 0);
    }
    countLabel.textContent = `显示 ${visible} / ${events.length} 节点`;
  };

  scopeGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    activeScope = btn.dataset.scope;
    syncChipGroup(scopeGroup, "scope", activeScope);
    applyFilters();
  });

  kindGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    activeKind = btn.dataset.kind;
    syncChipGroup(kindGroup, "kind", activeKind);
    applyFilters();
  });

  searchInput.addEventListener("input", applyFilters);

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      activeScope = "all";
      activeKind = "all";
      searchInput.value = "";
      syncChipGroup(scopeGroup, "scope", "all");
      syncChipGroup(kindGroup, "kind", "all");
      applyFilters();
    });
  }

  // Apply optional URL query parameters (?scope=...&kind=...&q=...&compact=1)
  const params = new URLSearchParams(window.location.search);
  const qScope = params.get("scope");
  const qKind = params.get("kind");
  const qText = params.get("q");
  const qCompact = params.get("compact");

  if (qScope && scopeGroup.querySelector(`.chip[data-scope="${CSS.escape(qScope)}"]`)) {
    activeScope = qScope;
    syncChipGroup(scopeGroup, "scope", activeScope);
  }
  if (qKind && kindGroup.querySelector(`.chip[data-kind="${CSS.escape(qKind)}"]`)) {
    activeKind = qKind;
    syncChipGroup(kindGroup, "kind", activeKind);
  }
  if (qText) {
    searchInput.value = qText;
  }
  if (qCompact === "1" || qCompact === "true") {
    document.body.classList.add("compact");
    const densityBtn = document.getElementById("densityBtn");
    if (densityBtn) {
      densityBtn.classList.add("active");
      densityBtn.textContent = "展开全部细节";
    }
  }

  applyFilters();
}

function scrollToInitialHash() {
  const hash = window.location.hash;
  if (!hash || hash.length < 2) return;
  const target = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (target) {
    requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "auto", block: "start" });
    });
  }
}

async function init() {
  const appEl = document.getElementById("app");
  try {
    const [site, leaderboard, lessons] = await Promise.all([
      fetchJson("../data/site.json"),
      fetchJson("../data/leaderboard.json"),
      fetchJson("../data/lessons.json"),
    ]);

    const phaseKeys = Array.isArray(site.phases) ? site.phases : [];
    const phases = await Promise.all(
      phaseKeys.map((key) => fetchJson(`../data/phases/${key}.json`))
    );

    document.title = site.pageTitle || site.title || document.title;
    appEl.innerHTML = renderPage({ site, leaderboard, lessons, phases });

    setupThemeToggle(document.getElementById("themeBtn"));
    setupDensityToggle(document.getElementById("densityBtn"));
    setupFilters(site);
    setupBackToNav(document.querySelector(".toolbar"), document.getElementById("backNavBtn"));
    scrollToInitialHash();
  } catch (err) {
    console.error("Failed to initialize MART timeline:", err);
    renderLoadError(appEl, err);
  }
}

init();
