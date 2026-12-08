function run() {
  const workspace = () => document.getElementById("tnx-chat-workspace");
  const sidebar = () => document.getElementById("conv-settings-panel");
  const sources = () => document.getElementById("chat-info-panel");
  const sourceButton = () => document.getElementById("tnx-source-toggle");
  const sidebarButton = () => document.getElementById("tnx-sidebar-toggle");
  const mobile = matchMedia("(max-width: 780px)");
  const dockedSources = matchMedia("(min-width: 1180px)");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const preparedSources = new WeakSet();
  let activeDrawer = "";
  let drawerOpener = null;
  let sidebarCollapsed = false;
  let evidenceCollapsed = false;
  let pendingCitation = null;

  const evidenceDocked = () => dockedSources.matches &&
    !workspace()?.classList.contains("tnx-demo");
  const evidenceVisible = () => evidenceDocked() ?
    !evidenceCollapsed : activeDrawer === "sources";

  const modalDrawer = () => activeDrawer === "sidebar" ||
    (activeDrawer === "sources" && !dockedSources.matches);

  const readStorage = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const writeStorage = (key, value) => {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {
      // Local storage may be unavailable in a restricted browser context.
    }
  };

  globalThis.setStorage = (key, value) => writeStorage(key, value);
  globalThis.getStorage = (key, fallback) => readStorage(key) || fallback;
  globalThis.removeFromStorage = (key) => writeStorage(key, null);

  function syncDrawer() {
    const shell = workspace();
    if (!shell) return;
    const drawer = activeDrawer === "sources" ? sources() : sidebar();
    const isModal = modalDrawer();
    shell.dataset.drawer = activeDrawer;
    shell.classList.toggle("tnx-sidebar-collapsed", sidebarCollapsed);
    shell.classList.toggle("tnx-show-evidence", evidenceVisible());
    document.body.classList.toggle("tnx-drawer-open", isModal);

    const sideVisible = mobile.matches ? activeDrawer === "sidebar" : !sidebarCollapsed;
    sidebarButton()?.setAttribute("aria-expanded", String(sideVisible));
    sourceButton()?.setAttribute("aria-expanded", String(evidenceVisible()));

    for (const el of [sidebar(), sources()]) {
      if (!el) continue;
      const dialog = isModal && el === drawer;
      const panel = el === sources() ? evidenceVisible() : sideVisible;
      if (panel) {
        el.setAttribute("role", dialog ? "dialog" : "region");
        if (dialog) el.setAttribute("aria-modal", "true");
        else el.removeAttribute("aria-modal");
        el.setAttribute("aria-labelledby", el === sources() ?
          "tnx-sources-heading" : "tnx-library-heading");
      } else {
        el.removeAttribute("role");
        el.removeAttribute("aria-modal");
        el.removeAttribute("aria-labelledby");
      }
    }

    sidebar().inert = (activeDrawer === "sources" && isModal) || !sideVisible;
    sources().inert = !evidenceVisible() || (activeDrawer === "sidebar" && isModal);
    document.getElementById("chat-area").inert = isModal;
    document.getElementById("tnx-app-header").inert = isModal;
    document.getElementById("tnx-drawer-backdrop").hidden = !isModal;
  }

  function setDrawer(name, opener = null, restoreFocus = true) {
    const previousOpener = drawerOpener;
    if (activeDrawer === "sources" && name !== "sources") {
      const preview = document.getElementById("pdf-modal");
      if (preview?.style.display === "block") preview.querySelector("#modal-close")?.click();
      pendingCitation = null;
    }
    activeDrawer = name;
    if (name === "sources") evidenceCollapsed = false;
    drawerOpener = opener;
    syncDrawer();

    if (name) {
      workspace()?.querySelector('[data-tnx-close="' + name + '"]')?.focus();
    } else if (restoreFocus && previousOpener?.getClientRects().length) {
      previousOpener.focus({ preventScroll: true });
    }
  }

  function closeEvidence() {
    evidenceCollapsed = true;
    if (activeDrawer === "sources") {
      setDrawer("");
    } else {
      const preview = document.getElementById("pdf-modal");
      if (preview?.style.display === "block") preview.querySelector("#modal-close")?.click();
      syncDrawer();
      sourceButton()?.focus();
    }
  }

  globalThis.focusChatInput = () => {
    if (activeDrawer === "sidebar") setDrawer("", null, false);
    if (!modalDrawer()) document.querySelector("#chat-input textarea")?.focus();
  };

  mobile.addEventListener("change", () => {
    if (activeDrawer === "sidebar") {
      setDrawer("");
      return;
    }
    syncDrawer();
  });
  dockedSources.addEventListener("change", syncDrawer);

  function navTab(id) {
    const tabs = document.querySelector("#tnx-workspace-tabs > .tab-nav");
    if (!tabs) return null;
    return tabs.querySelector('button[id="' + id + '-button"]') ||
      tabs.querySelector('button[aria-controls="' + id + '"]');
  }

  function normalizeSources(info) {
    for (const detail of info.querySelectorAll("details.evidence")) {
      if (preparedSources.has(detail)) continue;
      const summary = detail.querySelector(":scope > summary");
      const title = summary?.querySelector(":scope > i");
      if (!title) continue;
      preparedSources.add(detail);
      detail.open = false;
      if (detail.querySelector(":scope > .markmap")) {
        detail.parentElement.append(detail);
        continue;
      }

      for (const child of summary.childNodes) {
        if (child.nodeType === Node.TEXT_NODE && /^\s*\[score:[^\]]+\]\s*$/.test(child.textContent)) {
          child.remove();
          break;
        }
      }
      const preview = summary.querySelector(".pdf-link");
      if (preview) {
        preview.textContent = "Open PDF";
        if (preview.dataset.src) {
          preview.href = preview.dataset.src + "#page=" + encodeURIComponent(preview.dataset.page || "1");
          preview.target = "_blank";
          preview.rel = "noopener";
        }
        detail.append(preview);
      }
      for (const advanced of detail.querySelectorAll(":scope > details.evidence")) {
        const heading = advanced.querySelector(":scope > summary");
        if (heading?.textContent.includes("Relevance score")) {
          const score = document.createElement("p");
          score.textContent = heading.textContent.trim();
          advanced.classList.add("tnx-source-diagnostics");
          heading.textContent = "Retrieval details";
          heading.after(score);
        }
      }
    }

    for (const heading of info.querySelectorAll("h5")) {
      if (!/^(Answer confidence:|WARNING! Context relevance)/.test(heading.textContent)) continue;
      if (heading.closest(".tnx-source-diagnostics")) continue;
      const details = document.createElement("details");
      details.className = "tnx-source-diagnostics";
      const summary = document.createElement("summary");
      summary.textContent = "Answer diagnostics";
      heading.replaceWith(details);
      details.append(summary, heading);
    }
  }

  function refreshIntroduction(focusHeading = false) {
    const welcome = document.getElementById("login-tab");
    const signIn = document.getElementById("tnx-intro-login");
    if (!welcome || !signIn) return;

    const welcomeVisible = welcome.getClientRects().length > 0;
    const formRequested = location.hash === "#tnx-login-shell";
    const formVisible = welcomeVisible && formRequested;
    welcome.classList.toggle("tnx-sign-in-view", formVisible);
    signIn.closest(".tnx-header")?.classList.toggle("tnx-public-header", welcomeVisible);
    signIn.hidden = !welcomeVisible || formVisible;

    const username = document.querySelector("#tnx-login-usn input");
    if (username) username.autocomplete = "username";
    const password = document.querySelector("#tnx-login-pwd input");
    if (password) {
      password.id = "tnx-sign-in-password";
      password.autocomplete = "current-password";
      if (!formVisible) {
        password.type = "password";
        document.querySelector("[data-tnx-password-toggle]")?.setAttribute("aria-pressed", "false");
      }
    }
    const status = document.getElementById("tnx-login-status");
    if (status) status.setAttribute("aria-live", "polite");

    if (formRequested && document.getElementById("chat-tab")?.getClientRects().length) {
      history.replaceState(history.state, "", location.pathname + location.search);
    }

    if (focusHeading && welcomeVisible) {
      if (formVisible) document.getElementById("tnx-sign-in-title")?.focus();
      else if (location.hash === "#tnx-example") {
        document.getElementById("tnx-example-title")?.focus({ preventScroll: true });
      } else if (["", "#tnx-introduction"].includes(location.hash)) {
        document.getElementById("tnx-introduction-title")?.focus();
      }
    }
  }

  function refreshWorkspace() {
    refreshIntroduction();
    const shell = workspace();
    if (!shell) return;

    const chat = document.getElementById("chat-tab");
    const chatIsActive = chat?.getClientRects().length > 0;
    document.getElementById("tnx-workspace-tabs")?.classList.toggle("tnx-in-chat", chatIsActive);
    const skip = document.querySelector(".tnx-skip");
    if (skip) skip.hidden = !chatIsActive;
    if (!chatIsActive && activeDrawer) setDrawer("", null, false);

    for (const link of shell.querySelectorAll("[data-tnx-tab]")) {
      const tab = navTab(link.dataset.tnxTab);
      const available = tab && !tab.hidden && !tab.disabled && getComputedStyle(tab).display !== "none";
      link.hidden = !available;
    }

    const history = sidebar()?.querySelector("#conversation-dropdown input");
    if (history && !history.placeholder) history.placeholder = "Browse conversation";
    const composer = document.getElementById("chat-input");
    const attach = document.querySelector(".tnx-start-upload");
    if (attach) attach.hidden = !composer?.querySelector(".upload-button:not(:disabled)");
    for (const [selector, label] of [
      ["textarea", "Chat input"],
      [".upload-button", "Attach files"],
      [".submit-button", "Send"],
    ]) {
      const control = composer?.querySelector(selector);
      if (control && !control.hasAttribute("aria-label")) control.setAttribute("aria-label", label);
    }

    for (const button of tabs?.querySelectorAll("button.label-wrap") || []) {
      button.setAttribute("aria-expanded", String(button.classList.contains("open")));
    }

    const info = document.getElementById("html-info-panel");
    if (info) normalizeSources(info);
    const hasContent = info?.textContent.trim() || info?.querySelector("img,svg,iframe");
    const plot = document.getElementById("tnx-source-plot");
    const hasPlot = plot && !plot.hidden && getComputedStyle(plot).display !== "none" &&
      plot.querySelector(".plot-container, .js-plotly-plot, img, canvas, svg");
    const waitingForEvidence = !hasContent && !hasPlot;
    const empty = document.getElementById("tnx-evidence-empty");
    if (empty) empty.hidden = !waitingForEvidence;
    const trigger = sourceButton();
    if (trigger) trigger.hidden = shell.classList.contains("tnx-demo") && waitingForEvidence;
    if (activeDrawer === "sources" && trigger?.hidden && !pendingCitation) setDrawer("");
  }

  let refreshQueued = false;
  function scheduleRefresh() {
    if (refreshQueued) return;
    refreshQueued = true;
    requestAnimationFrame(() => {
      refreshQueued = false;
      refreshWorkspace();
    });
  }

  function refreshTheme() {
    const toggle = document.getElementById("toggle-dark-button");
    toggle?.setAttribute("aria-pressed", String(document.body.classList.contains("dark")));
  }

  if (readStorage("trinexis-dark") === "true") document.body.classList.add("dark");
  if (readStorage("trinexis-dark") === "false") document.body.classList.remove("dark");
  const tabs = document.getElementById("tnx-workspace-tabs");
  refreshTheme();
  syncDrawer();
  refreshWorkspace();
  window.addEventListener("hashchange", () => refreshIntroduction(true));

  if (tabs) {
    new MutationObserver(scheduleRefresh).observe(tabs, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["style", "aria-selected", "disabled"],
    });
  }

  function revealCitation() {
    if (!pendingCitation || activeDrawer !== "sources") return;
    const id = pendingCitation;
    pendingCitation = null;
    const info = document.getElementById("html-info-panel");
    if (info) normalizeSources(info);
    const match = Array.from(sources().querySelectorAll("mark[id]")).find((mark) => mark.id === id);
    if (!match) {
      if (sourceButton()?.hidden) setDrawer("");
      return;
    }
    sources().querySelector(".tnx-cited")?.classList.remove("tnx-cited");
    match.classList.add("tnx-cited");
    for (let detail = match.closest("details"); detail; detail = detail.parentElement.closest("details")) {
      detail.open = true;
    }
    requestAnimationFrame(() =>
      match.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "center" })
    );
  }

  globalThis.revealPendingCitation = revealCitation;

  document.addEventListener("click", (event) => {
    const citation = event.target.closest("#main-chat-bot a.citation");
    if (!citation) return;
    event.preventDefault();
    const id = citation.id;
    if (!id) return;
    pendingCitation = id;
    setDrawer("sources", citation);
    // History selection refreshes the excerpts before resolving the citation.
    if (workspace()?.classList.contains("tnx-demo")) revealCitation();
  }, true);

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (target.closest(".tnx-skip")) {
      event.preventDefault();
      focusChatInput();
    } else if (target.closest("#toggle-dark-button")) {
      const dark = document.body.classList.toggle("dark");
      writeStorage("trinexis-dark", String(dark));
      refreshTheme();
    } else if (target.closest("#tnx-sidebar-toggle")) {
      if (mobile.matches) {
        setDrawer("sidebar", sidebarButton());
      } else {
        sidebarCollapsed = !sidebarCollapsed;
        syncDrawer();
      }
    } else if (target.closest("#tnx-source-toggle")) {
      if (evidenceVisible()) closeEvidence();
      else setDrawer("sources", sourceButton());
    } else if (target.closest('[data-tnx-close="sources"]')) {
      closeEvidence();
    } else if (target.closest("[data-tnx-close], #tnx-drawer-backdrop")) {
      setDrawer("");
    } else if (target.closest("[data-tnx-tab]")) {
      const targetTab = navTab(target.closest("[data-tnx-tab]").dataset.tnxTab);
      if (targetTab) {
        setDrawer("", null, false);
        targetTab.click();
        requestAnimationFrame(() => targetTab.focus());
      }
    } else if (target.closest(".tnx-suggest")) {
      const lang = document.documentElement.lang === "vi" ? "vi" : "en";
      const text = target.closest(".tnx-suggest").querySelector(".tnx-suggest-text .t-" + lang);
      if (text) fillChatInput(text.textContent.trim());
    } else if (target.closest(".tnx-start-upload")) {
      document.querySelector("#chat-input .upload-button:not(:disabled)")?.click();
    } else if (target.closest("[data-tnx-password-toggle]")) {
      const password = document.getElementById("tnx-sign-in-password");
      if (!password) return;
      const visible = password.type === "password";
      password.type = visible ? "text" : "password";
      target.closest("[data-tnx-password-toggle]").setAttribute("aria-pressed", String(visible));
    } else if (target.closest("button.label-wrap")) {
      scheduleRefresh();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!activeDrawer || event.defaultPrevented) return;
    const drawer = activeDrawer === "sources" ? sources() : sidebar();

    if (event.key === "Escape") {
      const preview = document.getElementById("pdf-modal");
      if (preview?.style.display === "block") {
        preview.querySelector("#modal-close")?.click();
      } else {
        if (activeDrawer === "sources") closeEvidence();
        else setDrawer("");
      }
      event.preventDefault();
    }

    if (event.key === "Tab" && modalDrawer()) {
      const focusable = Array.from(drawer.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), select, textarea, summary, iframe, [tabindex="0"]'
      )).filter((el) => el.tabIndex >= 0 && el.getClientRects().length && !el.closest("[inert]"));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first) return;
      if (event.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  function fillChatInput(text) {
    const input = document.querySelector("#chat-input textarea");
    if (!input) return;
    input.value = text;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();
  }

  globalThis.fillChatInput = (event) => fillChatInput("Explain " + event.target.textContent);

  globalThis.fullTextSearch = () => {
    const botRows = document.querySelectorAll("#main-chat-bot .bot-row");
    const row = botRows[botRows.length - 1];
    if (!row || row.classList.contains("text_selection") ||
        typeof MiniSearch !== "function" || !Intl.Segmenter) return;

    row.classList.add("text_selection");
    row.onmouseup = () => {
      if (!row.classList.contains("text_selection") || activeDrawer !== "sources") return;
      const selected = window.getSelection()?.toString().trim();
      if (!selected) return;
      const paragraphs = Array.from(sources().querySelectorAll(
        "details.evidence .evidence-content :is(p, li)"
      )).filter((paragraph) => !paragraph.closest(".markmap"));
      const segmenter = new Intl.Segmenter(document.documentElement.lang, { granularity: "sentence" });
      const entries = paragraphs.flatMap((paragraph, index) =>
        Array.from(segmenter.segment(paragraph.textContent), ({ segment }, part) => ({
          id: index + "-" + part,
          text: segment.trim(),
          index,
        }))
      );
      const search = new MiniSearch({ fields: ["text"], storeFields: ["index"] });
      search.addAll(entries);
      const result = search.search(selected)[0];
      if (!result) return;
      const paragraph = paragraphs[result.index];
      paragraph.closest("details").open = true;
      sources().querySelector(".tnx-cited")?.classList.remove("tnx-cited");
      paragraph.classList.add("tnx-cited");
      paragraph.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "center" });
    };
  };

  globalThis.spawnDocument = (content, options) => {
    const { window: features = "", closeChild = true, childId = "_blank" } = options;
    if (!content) return;
    const child = window.open("", childId, features);
    if (!child) return;
    child.document.write(content.toString());
    if (closeChild) child.document.close();
    return child;
  };
}
