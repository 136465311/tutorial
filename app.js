(function () {
  "use strict";

  const state = {
    config: null,
    documents: [],
    currentDoc: null,
    markdown: "",
    headings: [],
    searchRecords: [],
    documentCache: new Map(),
    toastTimer: null,
    observer: null,
    loadToken: 0,
  };

  const elements = {
    articleContent: document.getElementById("article-content"),
    docTitle: document.getElementById("doc-title"),
    docDescription: document.getElementById("doc-description"),
    docProduct: document.getElementById("doc-product"),
    brandText: document.getElementById("brand-text"),
    mobileBrandText: document.getElementById("mobile-brand-text"),
    sidebarStatusText: document.getElementById("sidebar-status-text"),
    sideNav: document.getElementById("side-nav"),
    toc: document.getElementById("toc"),
    sidebar: document.getElementById("sidebar"),
    tocPanel: document.getElementById("toc-panel"),
    backdrop: document.getElementById("drawer-backdrop"),
    searchDialog: document.getElementById("search-dialog"),
    searchInput: document.getElementById("search-input"),
    searchResults: document.getElementById("search-results"),
    searchTrigger: document.getElementById("search-trigger"),
    openSidebar: document.getElementById("open-sidebar"),
    closeSidebar: document.getElementById("close-sidebar"),
    openToc: document.getElementById("open-toc"),
    themeToggle: document.getElementById("theme-toggle"),
    backToTop: document.getElementById("back-to-top"),
    pageProgress: document.getElementById("page-progress"),
    toast: document.getElementById("toast"),
  };

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons({ attrs: { "aria-hidden": "true" } });
    }
  }

  function parseFrontMatter(markdown) {
    const normalized = markdown.replace(/\r\n/g, "\n");
    const match = normalized.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/);
    if (!match) return { metadata: {}, body: normalized };

    const metadata = {};
    match[1].split("\n").forEach((line) => {
      const separator = line.indexOf(":");
      if (separator < 0) return;
      const key = line.slice(0, separator).trim();
      const value = line.slice(separator + 1).trim().replace(/^(["'])(.*)\1$/, "$2");
      if (key) metadata[key] = value;
    });

    return { metadata, body: normalized.slice(match[0].length) };
  }

  function stripInlineMarkdown(text) {
    return text
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/[~*_>#]/g, "")
      .trim();
  }

  function stripMarkdownForPreview(text) {
    return text
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/^---[\s\S]*?---/m, " ")
      .replace(/^\s*>\s*\[![A-Z]+\]\s*/gim, " ")
      .replace(/^\s*[-+*]\s+/gm, " ")
      .replace(/^\s*\d+\.\s+/gm, " ")
      .replace(/^\s*\|?.*\|.*$/gm, " ")
      .replace(/^#{1,6}\s+/gm, " ")
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[`~*_>#]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function slugify(text, usedSlugs) {
    const base = text
      .trim()
      .toLowerCase()
      .replace(/<[^>]+>/g, "")
      .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-")
      .replace(/^-+|-+$/g, "") || "section";

    const current = usedSlugs.get(base) || 0;
    usedSlugs.set(base, current + 1);
    return current === 0 ? base : `${base}-${current + 1}`;
  }

  function flattenDocuments(config) {
    const documents = [];
    (config.groups || []).forEach((group) => {
      (group.items || []).forEach((item) => {
        documents.push({ ...item, groupTitle: group.title || "文档" });
      });
    });
    return documents;
  }

  function getDocumentBySlug(slug) {
    return state.documents.find((doc) => doc.slug === slug) || state.documents[0];
  }

  function getSlugFromLocation() {
    return new URLSearchParams(window.location.search).get("doc") || state.documents[0]?.slug;
  }

  function buildDocumentUrl(slug, hash) {
    const params = new URLSearchParams();
    params.set("doc", slug);
    return `${window.location.pathname}?${params.toString()}${hash || ""}`;
  }

  function applySiteConfig() {
    const brand = state.config.brand || "Tutorial Docs";
    elements.brandText.textContent = brand;
    elements.mobileBrandText.textContent = brand;
    elements.sidebarStatusText.textContent = `${state.documents.length} 篇文档`;
  }

  function applyMetadata(metadata, doc) {
    const title = metadata.title || doc.title || "教程文档";
    const description = metadata.description || "";
    const product = metadata.product || doc.groupTitle || "Documentation";
    const brand = state.config.brand || metadata.brand || product;

    elements.docTitle.textContent = title;
    elements.docDescription.textContent = description;
    elements.docDescription.hidden = !description;
    elements.docProduct.textContent = product;
    document.title = `${title} · ${brand}`;
  }

  function renderDocumentMenu() {
    elements.sideNav.replaceChildren();

    state.config.groups.forEach((group) => {
      const section = document.createElement("section");
      section.className = "side-group";

      const title = document.createElement("div");
      title.className = "side-group-title";
      title.textContent = group.title;
      section.appendChild(title);

      group.items.forEach((item) => {
        const link = document.createElement("a");
        link.className = "side-link";
        link.href = buildDocumentUrl(item.slug);
        link.dataset.docSlug = item.slug;
        link.innerHTML = '<i data-lucide="file-text"></i><span></span>';
        link.querySelector("span").textContent = item.title;
        link.addEventListener("click", (event) => {
          event.preventDefault();
          navigateToDocument(item.slug, "push");
        });
        section.appendChild(link);
      });

      elements.sideNav.appendChild(section);
    });

    refreshIcons();
  }

  function updateActiveDocument(slug) {
    elements.sideNav.querySelectorAll("[data-doc-slug]").forEach((link) => {
      const isCurrent = link.dataset.docSlug === slug;
      link.classList.toggle("current", isCurrent);
      if (isCurrent) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function enhanceHeadings() {
    const usedSlugs = new Map();
    const headings = Array.from(elements.articleContent.querySelectorAll("h2, h3, h4"));

    state.headings = headings.map((heading) => {
      const text = heading.textContent.trim();
      const id = slugify(text, usedSlugs);
      const level = Number(heading.tagName.slice(1));
      heading.id = id;

      const anchor = document.createElement("a");
      anchor.className = "heading-anchor";
      anchor.href = `#${id}`;
      anchor.setAttribute("aria-label", `链接到 ${text}`);
      anchor.textContent = "#";
      heading.prepend(anchor);

      return { id, text, level, element: heading };
    });
  }

  function enhanceLinks() {
    elements.articleContent.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href");
      if (/^https?:\/\//i.test(href)) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
    });
  }

  function enhanceCallouts() {
    const calloutTitles = {
      note: "说明",
      tip: "提示",
      important: "重要",
      warning: "注意",
      caution: "警告",
    };

    elements.articleContent.querySelectorAll("blockquote").forEach((blockquote) => {
      const firstParagraph = blockquote.querySelector(":scope > p:first-child");
      if (!firstParagraph) return;
      const marker = firstParagraph.textContent.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i);
      if (!marker) return;

      const type = marker[1].toLowerCase();
      firstParagraph.innerHTML = firstParagraph.innerHTML.replace(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i, "");
      blockquote.className = `callout callout-${type}`;

      const title = document.createElement("p");
      title.className = "callout-title";
      title.textContent = calloutTitles[type];
      blockquote.insertBefore(title, firstParagraph);

      if (!firstParagraph.textContent.trim()) firstParagraph.remove();
    });
  }

  function enhanceCodeBlocks() {
    elements.articleContent.querySelectorAll("pre > code").forEach((code) => {
      const pre = code.parentElement;
      if (!pre || pre.parentElement.classList.contains("code-block")) return;

      const languageClass = Array.from(code.classList).find((name) => name.startsWith("language-"));
      const language = languageClass ? languageClass.replace("language-", "") : "text";
      const wrapper = document.createElement("div");
      wrapper.className = "code-block";

      const header = document.createElement("div");
      header.className = "code-header";

      const languageLabel = document.createElement("span");
      languageLabel.className = "code-language";
      languageLabel.textContent = language;

      const copyButton = document.createElement("button");
      copyButton.className = "code-copy";
      copyButton.type = "button";
      copyButton.title = "复制代码";
      copyButton.setAttribute("aria-label", "复制代码");
      copyButton.innerHTML = '<i data-lucide="copy"></i>';
      copyButton.addEventListener("click", async () => {
        const success = await copyText(code.textContent);
        if (!success) return;
        copyButton.innerHTML = '<i data-lucide="check"></i>';
        refreshIcons();
        showToast("代码已复制");
        window.setTimeout(() => {
          copyButton.innerHTML = '<i data-lucide="copy"></i>';
          refreshIcons();
        }, 1400);
      });

      header.append(languageLabel, copyButton);
      pre.parentNode.insertBefore(wrapper, pre);
      wrapper.append(header, pre);
    });
  }

  function enhanceTables() {
    elements.articleContent.querySelectorAll("table").forEach((table) => {
      if (table.parentElement.classList.contains("table-wrap")) return;
      const wrapper = document.createElement("div");
      wrapper.className = "table-wrap";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    });
  }

  function buildTableOfContents() {
    elements.toc.replaceChildren();

    state.headings.forEach((heading) => {
      const link = document.createElement("a");
      link.href = buildDocumentUrl(state.currentDoc.slug, `#${heading.id}`);
      link.dataset.sectionTarget = heading.id;
      link.className = `level-${heading.level}`;
      link.textContent = heading.text;
      link.addEventListener("click", (event) => {
        event.preventDefault();
        heading.element.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState({ doc: state.currentDoc.slug }, "", buildDocumentUrl(state.currentDoc.slug, `#${heading.id}`));
        closeDrawers();
      });
      elements.toc.appendChild(link);
    });
  }

  function setActiveHeading(id) {
    elements.toc.querySelectorAll("[data-section-target]").forEach((link) => {
      link.classList.toggle("active", link.dataset.sectionTarget === id);
    });
  }

  function observeHeadings() {
    if (state.observer) state.observer.disconnect();
    if (!state.headings.length) return;

    state.observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length) setActiveHeading(visible[0].target.id);
    }, { rootMargin: "-12% 0px -72% 0px", threshold: 0 });

    state.headings.forEach((heading) => state.observer.observe(heading.element));
    setActiveHeading(state.headings[0].id);
  }

  function getMarkdown(doc) {
    if (!state.documentCache.has(doc.file)) {
      const request = fetch(`./${doc.file}?time=${Date.now()}`, { cache: "no-store" })
        .then((response) => {
          if (!response.ok) throw new Error(`无法读取 ${doc.file}（${response.status}）`);
          return response.text();
        })
        .catch((error) => {
          state.documentCache.delete(doc.file);
          throw error;
        });
      state.documentCache.set(doc.file, request);
    }
    return state.documentCache.get(doc.file);
  }

  function setLoadingState(doc) {
    elements.docProduct.textContent = doc.groupTitle;
    elements.docTitle.textContent = doc.title;
    elements.docDescription.hidden = true;
    elements.articleContent.innerHTML = `
      <div class="loading-state">
        <span class="loading-bar"></span>
        <span class="loading-bar short"></span>
        <span class="loading-bar"></span>
      </div>`;
  }

  function showDocumentError(error, doc) {
    elements.docTitle.textContent = "无法读取文档";
    elements.docDescription.hidden = true;
    elements.docProduct.textContent = doc?.groupTitle || "Documentation";
    elements.articleContent.innerHTML = "";
    const message = document.createElement("div");
    message.className = "error-state";
    message.textContent = error.message;
    elements.articleContent.appendChild(message);
  }

  function scrollToDocumentTarget(hash) {
    const id = decodeURIComponent((hash || "").replace(/^#/, ""));
    if (!id) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: "auto", block: "start" });
  }

  async function loadDocument(slug, options) {
    const settings = options || {};
    const doc = getDocumentBySlug(slug);
    if (!doc) return;

    const token = ++state.loadToken;
    state.currentDoc = doc;
    updateActiveDocument(doc.slug);
    setLoadingState(doc);
    closeDrawers();

    try {
      const markdown = await getMarkdown(doc);
      if (token !== state.loadToken) return;

      state.markdown = markdown;
      const parsed = parseFrontMatter(markdown);
      applyMetadata(parsed.metadata, doc);

      window.marked.setOptions({ gfm: true, breaks: false, mangle: false, headerIds: false });
      const rendered = window.marked.parse(parsed.body);
      elements.articleContent.innerHTML = window.DOMPurify.sanitize(rendered, {
        USE_PROFILES: { html: true },
      });

      enhanceHeadings();
      enhanceLinks();
      enhanceCallouts();
      enhanceCodeBlocks();
      enhanceTables();
      buildTableOfContents();
      observeHeadings();
      refreshIcons();

      const hash = settings.hash || "";
      const url = buildDocumentUrl(doc.slug, hash);
      if (settings.historyMode === "push") history.pushState({ doc: doc.slug }, "", url);
      if (settings.historyMode === "replace") history.replaceState({ doc: doc.slug }, "", url);

      window.requestAnimationFrame(() => scrollToDocumentTarget(hash));
    } catch (error) {
      if (token !== state.loadToken) return;
      showDocumentError(error, doc);
    }
  }

  function navigateToDocument(slug, historyMode, hash) {
    loadDocument(slug, { historyMode, hash: hash || "" });
  }

  function buildSearchRecordsForDocument(doc, markdown) {
    const parsed = parseFrontMatter(markdown);
    const usedSlugs = new Map();
    const records = [];
    const lines = parsed.body.split("\n");
    let current = {
      id: "",
      title: parsed.metadata.title || doc.title,
      lines: [],
    };

    function pushCurrent() {
      const preview = stripMarkdownForPreview(current.lines.join("\n"));
      records.push({
        docSlug: doc.slug,
        docTitle: doc.title,
        id: current.id,
        title: current.title,
        preview,
        haystack: `${doc.title} ${current.title} ${preview}`.toLowerCase(),
      });
    }

    lines.forEach((line) => {
      const headingMatch = line.match(/^(#{2,4})\s+(.+?)\s*#*\s*$/);
      if (!headingMatch) {
        current.lines.push(line);
        return;
      }

      pushCurrent();
      const headingText = stripInlineMarkdown(headingMatch[2]);
      current = {
        id: slugify(headingText, usedSlugs),
        title: headingText,
        lines: [],
      };
    });

    pushCurrent();
    return records;
  }

  async function buildGlobalSearchIndex() {
    const recordGroups = await Promise.all(state.documents.map(async (doc) => {
      try {
        const markdown = await getMarkdown(doc);
        return buildSearchRecordsForDocument(doc, markdown);
      } catch (_error) {
        return [];
      }
    }));
    state.searchRecords = recordGroups.flat();
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_error) {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      textarea.remove();
      return copied;
    }
  }

  function showToast(message) {
    window.clearTimeout(state.toastTimer);
    elements.toast.textContent = message;
    elements.toast.classList.add("show");
    state.toastTimer = window.setTimeout(() => elements.toast.classList.remove("show"), 1800);
  }

  function openSearch() {
    elements.searchDialog.hidden = false;
    document.body.style.overflow = "hidden";
    elements.searchInput.value = "";
    renderSearchResults("");
    window.setTimeout(() => elements.searchInput.focus(), 0);
  }

  function closeSearch() {
    elements.searchDialog.hidden = true;
    document.body.style.overflow = "";
  }

  function renderSearchResults(query) {
    const normalized = query.trim().toLowerCase();
    elements.searchResults.replaceChildren();

    if (!normalized) {
      const empty = document.createElement("div");
      empty.className = "search-empty";
      empty.textContent = "输入关键词搜索全部文档";
      elements.searchResults.appendChild(empty);
      return;
    }

    const results = state.searchRecords.filter((record) => record.haystack.includes(normalized)).slice(0, 14);
    if (!results.length) {
      const empty = document.createElement("div");
      empty.className = "search-empty";
      empty.textContent = "没有找到相关内容";
      elements.searchResults.appendChild(empty);
      return;
    }

    results.forEach((record) => {
      const button = document.createElement("button");
      button.className = "search-result";
      button.type = "button";

      const kicker = document.createElement("span");
      kicker.className = "search-result-kicker";
      kicker.textContent = record.docTitle;

      const title = document.createElement("span");
      title.className = "search-result-title";
      title.textContent = record.title;

      const preview = document.createElement("span");
      preview.className = "search-result-preview";
      preview.textContent = record.preview || "打开这篇文档";

      button.append(kicker, title, preview);
      button.addEventListener("click", () => {
        closeSearch();
        navigateToDocument(record.docSlug, "push", record.id ? `#${record.id}` : "");
      });
      elements.searchResults.appendChild(button);
    });
  }

  function openDrawer(type) {
    closeDrawers();
    const drawer = type === "sidebar" ? elements.sidebar : elements.tocPanel;
    drawer.classList.add("open");
    elements.backdrop.hidden = false;
    document.body.classList.add("drawer-open");
  }

  function closeDrawers() {
    elements.sidebar.classList.remove("open");
    elements.tocPanel.classList.remove("open");
    elements.backdrop.hidden = true;
    document.body.classList.remove("drawer-open");
  }

  function getPreferredTheme() {
    const saved = localStorage.getItem("docs-theme");
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("docs-theme", theme);
    const icon = elements.themeToggle.querySelector("svg, i");
    if (icon) icon.outerHTML = `<i data-lucide="${theme === "dark" ? "sun" : "moon"}"></i>`;
    elements.themeToggle.title = theme === "dark" ? "切换到浅色主题" : "切换到深色主题";
    refreshIcons();
  }

  function updateProgress() {
    const root = document.documentElement;
    const scrollable = root.scrollHeight - root.clientHeight;
    const progress = scrollable > 0 ? (root.scrollTop / scrollable) * 100 : 0;
    elements.pageProgress.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  }

  function bindEvents() {
    elements.searchTrigger.addEventListener("click", openSearch);
    elements.searchInput.addEventListener("input", (event) => renderSearchResults(event.target.value));
    elements.searchDialog.addEventListener("click", (event) => {
      if (event.target === elements.searchDialog) closeSearch();
    });

    elements.openSidebar.addEventListener("click", () => openDrawer("sidebar"));
    elements.closeSidebar.addEventListener("click", closeDrawers);
    elements.openToc.addEventListener("click", () => openDrawer("toc"));
    elements.backdrop.addEventListener("click", closeDrawers);

    elements.themeToggle.addEventListener("click", () => {
      const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
    });

    elements.backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) closeDrawers();
    });
    window.addEventListener("popstate", () => {
      loadDocument(getSlugFromLocation(), { historyMode: "none", hash: window.location.hash });
    });

    document.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      }
      if (event.key === "Escape") {
        if (!elements.searchDialog.hidden) closeSearch();
        closeDrawers();
      }
    });
  }

  async function loadConfig() {
    const response = await fetch(`./docs.json?time=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`无法读取 docs.json（${response.status}）`);
    const config = await response.json();
    const documents = flattenDocuments(config);

    if (!documents.length) throw new Error("docs.json 中没有配置文档");
    const uniqueSlugs = new Set(documents.map((doc) => doc.slug));
    if (uniqueSlugs.size !== documents.length) throw new Error("docs.json 中存在重复的 slug");

    state.config = config;
    state.documents = documents;
  }

  async function init() {
    try {
      if (window.location.protocol === "file:") {
        throw new Error("请通过 start.bat 启动页面，浏览器不能直接读取本地 Markdown 文件。");
      }
      if (!window.marked || !window.DOMPurify) {
        throw new Error("Markdown 渲染组件没有加载成功。");
      }

      await loadConfig();
      applySiteConfig();
      renderDocumentMenu();

      const requestedSlug = getSlugFromLocation();
      const initialDoc = getDocumentBySlug(requestedSlug);
      await loadDocument(initialDoc.slug, {
        historyMode: "replace",
        hash: window.location.hash,
      });
      await buildGlobalSearchIndex();
    } catch (error) {
      showDocumentError(error);
    }
  }

  applyTheme(getPreferredTheme());
  bindEvents();
  refreshIcons();
  updateProgress();
  init();
})();
