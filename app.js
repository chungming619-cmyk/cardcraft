/* ==========================================================================
   CardCraft — Social Carousel & Quote Card Generator
   100% Client-Side | Pure Vanilla JS | Zero Backend
   ========================================================================== */

/**
 * Replace this placeholder URL with your real Gumroad product link.
 */
const GUMROAD_URL = "https://chungming.gumroad.com/l/rtcobo";

const STORAGE_KEYS = {
  IMPORTED_THEMES: "cardcraft_imported_themes_v1",
  STUDIO_STATE: "cardcraft_studio_state_v1",
};

const ASPECT_RATIOS = {
  "4:5": { width: 1080, height: 1350, label: "1080 × 1350 px" },
  "1:1": { width: 1080, height: 1080, label: "1080 × 1080 px" },
  "16:9": { width: 1200, height: 675, label: "1200 × 675 px" },
};

const FREE_THEMES = [
  {
    id: "minimal-paper",
    name: "Minimal Paper",
    tier: "free",
    style: "paper",
    bg: "#F8F5EE",
    text: "#1A1917",
    muted: "#6B655C",
    accent: "#8A6D4B",
    border: "rgba(26, 25, 23, 0.14)",
    quoteBg: "rgba(138, 109, 75, 0.08)",
    codeBg: "rgba(26, 25, 23, 0.07)",
    fontHeading: '"Instrument Serif", Georgia, serif',
    fontBody: '"Inter", sans-serif',
    fontMeta: '"Inter", sans-serif',
  },
  {
    id: "midnight-tech",
    name: "Midnight Tech",
    tier: "free",
    style: "tech",
    bg: "#0F1115",
    text: "#F3F5F8",
    muted: "#8F98A8",
    accent: "#22D3EE",
    border: "rgba(243, 245, 248, 0.14)",
    quoteBg: "rgba(34, 211, 238, 0.08)",
    codeBg: "rgba(34, 211, 238, 0.14)",
    fontHeading: '"Space Grotesk", sans-serif',
    fontBody: '"Inter", sans-serif',
    fontMeta: '"JetBrains Mono", monospace',
  },
  {
    id: "editorial-swiss",
    name: "Editorial Swiss",
    tier: "free",
    style: "swiss",
    bg: "#FFFFFF",
    text: "#0A0A0A",
    muted: "#525252",
    accent: "#0A0A0A",
    border: "#0A0A0A",
    quoteBg: "#F4F4F4",
    codeBg: "#EFEFEF",
    fontHeading: '"Inter", sans-serif',
    fontBody: '"Inter", sans-serif',
    fontMeta: '"JetBrains Mono", monospace',
  },
];

const LOCKED_PRO_THEMES = [
  {
    id: "noir-magazine",
    name: "Noir Magazine",
    tier: "pro",
    style: "paper",
    bg: "#121110",
    text: "#F5EFE6",
    muted: "#A8A095",
    accent: "#D4AF37",
    border: "rgba(212, 175, 55, 0.28)",
    quoteBg: "rgba(212, 175, 55, 0.08)",
    codeBg: "rgba(212, 175, 55, 0.14)",
    fontHeading: "'Instrument Serif', Georgia, serif",
    fontBody: "'Inter', sans-serif",
    fontMeta: "'JetBrains Mono', monospace",
  },
  {
    id: "notion-warm",
    name: "Notion Warm",
    tier: "pro",
    style: "clean",
    bg: "#FBF3E8",
    text: "#2E2A26",
    muted: "#786E65",
    accent: "#D9730D",
    border: "rgba(46, 42, 38, 0.14)",
    quoteBg: "rgba(217, 115, 13, 0.08)",
    codeBg: "rgba(217, 115, 13, 0.12)",
    fontHeading: "'Inter', sans-serif",
    fontBody: "'Inter', sans-serif",
    fontMeta: "'JetBrains Mono', monospace",
  },
  {
    id: "cyber-gradient",
    name: "Cyber Gradient",
    tier: "pro",
    style: "tech",
    bg: "linear-gradient(135deg, #0D1B2A 0%, #1B3A4B 100%)",
    text: "#E0FBFC",
    muted: "#98C1D9",
    accent: "#2EC4B6",
    border: "rgba(224, 251, 252, 0.16)",
    quoteBg: "rgba(46, 196, 182, 0.10)",
    codeBg: "rgba(46, 196, 182, 0.18)",
    fontHeading: "'Space Grotesk', sans-serif",
    fontBody: "'Inter', sans-serif",
    fontMeta: "'JetBrains Mono', monospace",
  },
  {
    id: "vogue-serif",
    name: "Vogue Serif",
    tier: "pro",
    style: "paper",
    bg: "#FAF8F5",
    text: "#181615",
    muted: "#6B6460",
    accent: "#9B2226",
    border: "rgba(24, 22, 21, 0.16)",
    quoteBg: "rgba(155, 34, 38, 0.06)",
    codeBg: "rgba(155, 34, 38, 0.10)",
    fontHeading: "'Instrument Serif', Georgia, serif",
    fontBody: "'Newsreader', Georgia, serif",
    fontMeta: "'Inter', sans-serif",
  },
];

const DEFAULT_CONTENT = `# Write once. Publish everywhere.

Most creators spend 45 minutes fighting alignment tools for a single 4-slide post.

Here is a faster workflow built for **clarity**.

---

## 1. Lead with one sharp idea

Each slide should carry a single thought your reader can absorb in under 3 seconds.

> Clear typography beats decorative clutter every single time.

---

## 2. Keep structure effortless

- Use \`---\` on a new line to split slides automatically
- Switch between **4:5**, **1:1**, and **16:9** in one click
- Export crisp high-res PNGs or a full carousel ZIP

---

# Ready to publish?

Replace this text with your own notes, pick a theme on the left, and export your carousel locally in seconds.`;

/* ==========================================================================
   Application State
   ========================================================================== */

const state = {
  rawContent: DEFAULT_CONTENT,
  slides: [],
  currentSlideIndex: 0,
  authorName: "Alex Rivera",
  authorHandle: "@alexrivera",
  showSlideNumbers: true,
  aspectRatio: "4:5",
  activeThemeId: "minimal-paper",
  importedThemes: [],
  isExporting: false,
};

/* ==========================================================================
   DOM References
   ========================================================================== */

const dom = {
  contentInput: document.getElementById("slide-content-input"),
  editorSlideCount: document.getElementById("editor-slide-count"),
  btnAddSlide: document.getElementById("btn-add-slide"),
  authorNameInput: document.getElementById("author-name-input"),
  authorHandleInput: document.getElementById("author-handle-input"),
  toggleSlideNumbers: document.getElementById("toggle-slide-numbers"),
  ratioButtons: document.querySelectorAll(".ratio-option"),
  themeGrid: document.getElementById("theme-grid"),
  btnImportThemes: document.getElementById("btn-import-themes"),
  importThemesInput: document.getElementById("import-themes-input"),
  importedThemesBar: document.getElementById("imported-themes-bar"),
  importedThemesCount: document.getElementById("imported-themes-count"),
  btnClearImported: document.getElementById("btn-clear-imported"),

  btnPrevSlide: document.getElementById("btn-prev-slide"),
  btnNextSlide: document.getElementById("btn-next-slide"),
  slideCounter: document.getElementById("slide-counter"),
  resolutionBadge: document.getElementById("resolution-badge"),
  slideDots: document.getElementById("slide-dots"),

  btnDownloadPng: document.getElementById("btn-download-png"),
  btnDownloadZip: document.getElementById("btn-download-zip"),

  previewStageWrapper: document.getElementById("preview-stage-wrapper"),
  previewViewport: document.getElementById("preview-viewport"),
  slideCardScaler: document.getElementById("slide-card-scaler"),
  liveSlideCard: document.getElementById("live-slide-card"),
  exportStage: document.getElementById("export-stage"),
  proPreviewBanner: document.getElementById("pro-preview-banner"),
  proPreviewBannerLink: document.getElementById("pro-preview-banner-link"),

  btnHeaderPro: document.getElementById("btn-header-pro"),
  proModalBackdrop: document.getElementById("pro-modal-backdrop"),
  proModalThemeLabel: document.getElementById("pro-modal-theme-label"),
  proModalExportNotice: document.getElementById("pro-modal-export-notice"),
  proModalCta: document.getElementById("pro-modal-cta"),
  btnSwitchFreeTheme: document.getElementById("btn-switch-free-theme"),
  btnCloseModal: document.getElementById("btn-close-modal"),
  btnModalImport: document.getElementById("btn-modal-import"),

  toast: document.getElementById("toast"),
};

/* ==========================================================================
   Theme Helpers & Persistence
   ========================================================================== */

function loadImportedThemes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.IMPORTED_THEMES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeTheme).filter(Boolean);
  } catch {
    return [];
  }
}

function saveImportedThemes() {
  try {
    localStorage.setItem(
      STORAGE_KEYS.IMPORTED_THEMES,
      JSON.stringify(state.importedThemes)
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function loadStudioState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STUDIO_STATE);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (typeof saved.rawContent === "string") state.rawContent = saved.rawContent;
    if (typeof saved.authorName === "string") state.authorName = saved.authorName;
    if (typeof saved.authorHandle === "string") state.authorHandle = saved.authorHandle;
    if (typeof saved.showSlideNumbers === "boolean") {
      state.showSlideNumbers = saved.showSlideNumbers;
    }
    if (saved.aspectRatio && ASPECT_RATIOS[saved.aspectRatio]) {
      state.aspectRatio = saved.aspectRatio;
    }
    if (typeof saved.activeThemeId === "string") {
      state.activeThemeId = saved.activeThemeId;
    }
  } catch {
    // Ignore malformed saved state
  }
}

function saveStudioState() {
  try {
    localStorage.setItem(
      STORAGE_KEYS.STUDIO_STATE,
      JSON.stringify({
        rawContent: state.rawContent,
        authorName: state.authorName,
        authorHandle: state.authorHandle,
        showSlideNumbers: state.showSlideNumbers,
        aspectRatio: state.aspectRatio,
        activeThemeId: state.activeThemeId,
      })
    );
  } catch {
    // Ignore storage errors
  }
}

/**
 * Normalizes a theme object from an imported Pro JSON pack.
 */
function normalizeTheme(raw) {
  if (!raw || typeof raw !== "object") return null;
  const name = String(raw.name || "").trim();
  const bg = String(raw.bg || raw.background || "").trim();
  const text = String(raw.text || raw.color || "").trim();
  if (!name || !bg || !text) return null;

  const id =
    String(raw.id || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-") ||
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  return {
    id: id || `custom-${Date.now()}`,
    name,
    tier: "imported",
    style: String(raw.style || "clean"),
    bg,
    text,
    muted: String(raw.muted || raw.secondaryText || text),
    accent: String(raw.accent || text),
    border: String(raw.border || "rgba(128, 128, 128, 0.22)"),
    quoteBg: String(raw.quoteBg || "rgba(128, 128, 128, 0.08)"),
    codeBg: String(raw.codeBg || "rgba(128, 128, 128, 0.12)"),
    fontHeading: String(raw.fontHeading || '"Instrument Serif", Georgia, serif'),
    fontBody: String(raw.fontBody || '"Inter", sans-serif'),
    fontMeta: String(raw.fontMeta || '"Inter", sans-serif'),
  };
}

function getUnlockedThemes() {
  const byId = new Map();
  for (const theme of FREE_THEMES) {
    byId.set(theme.id, theme);
  }
  for (const theme of state.importedThemes) {
    byId.set(theme.id, theme);
  }
  return Array.from(byId.values());
}

function getAllPreviewableThemes() {
  const byId = new Map();
  for (const theme of getUnlockedThemes()) {
    byId.set(theme.id, theme);
  }
  for (const proTheme of LOCKED_PRO_THEMES) {
    if (!byId.has(proTheme.id)) {
      byId.set(proTheme.id, proTheme);
    }
  }
  return Array.from(byId.values());
}

function isActiveThemeLocked() {
  const unlocked = getUnlockedThemes();
  if (unlocked.some((t) => t.id === state.activeThemeId)) {
    return false;
  }
  return LOCKED_PRO_THEMES.some((t) => t.id === state.activeThemeId);
}

function getActiveTheme() {
  const all = getAllPreviewableThemes();
  const found = all.find((t) => t.id === state.activeThemeId);
  return found || FREE_THEMES[0];
}

/* ==========================================================================
   Markdown & Slide Parsing
   ========================================================================== */

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatInlineMarkdown(text) {
  let html = escapeHtml(text);
  // Inline code
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  // Bold
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  // Italic
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return html;
}

function parseSlides(rawText) {
  const normalized = (rawText || "").replace(/\r\n/g, "\n");
  const parts = normalized
    .split(/^\s*---\s*$/m)
    .map((s) => s.trim())
    .filter((s, idx, arr) => s.length > 0 || arr.length === 1);

  return parts.length > 0 ? parts : [""];
}

function renderMarkdownToHtml(markdown) {
  const trimmed = (markdown || "").trim();
  if (!trimmed) {
    return '<p class="empty-slide-placeholder">Start typing in the editor to craft this slide...</p>';
  }

  const lines = trimmed.split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i += 1;
      continue;
    }

    // Heading 1
    if (line.startsWith("# ")) {
      blocks.push(`<h1>${formatInlineMarkdown(line.slice(2).trim())}</h1>`);
      i += 1;
      continue;
    }

    // Heading 2 / 3
    if (line.startsWith("## ") || line.startsWith("### ")) {
      const text = line.replace(/^#{2,3}\s+/, "").trim();
      blocks.push(`<h2>${formatInlineMarkdown(text)}</h2>`);
      i += 1;
      continue;
    }

    // Blockquote (supports consecutive > lines)
    if (line.startsWith("> ")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2).trim());
        i += 1;
      }
      blocks.push(
        `<blockquote>${formatInlineMarkdown(quoteLines.join(" "))}</blockquote>`
      );
      continue;
    }

    // Unordered list (- or *)
    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        const itemText = lines[i].trim().replace(/^[-*]\s+/, "");
        items.push(`<li>${formatInlineMarkdown(itemText)}</li>`);
        i += 1;
      }
      blocks.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    // Paragraph (join consecutive plain lines until blank line or block token)
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("# ") &&
      !lines[i].trim().startsWith("## ") &&
      !lines[i].trim().startsWith("### ") &&
      !lines[i].trim().startsWith("> ") &&
      !/^[-*]\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push(`<p>${formatInlineMarkdown(paraLines.join(" "))}</p>`);
  }

  return blocks.join("");
}

function computeDensityClass(markdown, aspectRatio) {
  const text = (markdown || "").trim();
  const charCount = text.length;
  const lineCount = text.split("\n").filter((l) => l.trim().length > 0).length;

  if (aspectRatio === "16:9") {
    if (charCount > 320 || lineCount > 7) return "density-dense";
    if (charCount > 190 || lineCount > 4) return "density-compact";
    return "";
  }

  if (aspectRatio === "1:1") {
    if (charCount > 440 || lineCount > 9) return "density-dense";
    if (charCount > 270 || lineCount > 6) return "density-compact";
    return "";
  }

  // 4:5 portrait
  if (charCount > 560 || lineCount > 11) return "density-dense";
  if (charCount > 360 || lineCount > 7) return "density-compact";
  return "";
}

/* ==========================================================================
   Slide Card Population (Shared by Live Preview & Export Stage)
   ========================================================================== */

function populateSlideCard(cardEl, slideIndex) {
  const theme = getActiveTheme();
  const totalSlides = state.slides.length;
  const markdown = state.slides[slideIndex] || "";
  const densityClass = computeDensityClass(markdown, state.aspectRatio);

  cardEl.dataset.ratio = state.aspectRatio;
  cardEl.dataset.style = theme.style || "clean";
  cardEl.classList.remove("density-compact", "density-dense");
  if (densityClass) {
    cardEl.classList.add(densityClass);
  }

  // Apply theme tokens as CSS custom properties
  cardEl.style.setProperty("--card-bg", theme.bg);
  cardEl.style.setProperty("--card-text", theme.text);
  cardEl.style.setProperty("--card-muted", theme.muted);
  cardEl.style.setProperty("--card-accent", theme.accent);
  cardEl.style.setProperty("--card-border", theme.border);
  cardEl.style.setProperty("--card-quote-bg", theme.quoteBg);
  cardEl.style.setProperty("--card-code-bg", theme.codeBg);
  cardEl.style.setProperty("--card-font-heading", theme.fontHeading);
  cardEl.style.setProperty("--card-font-body", theme.fontBody);
  cardEl.style.setProperty("--card-font-meta", theme.fontMeta);

  // Header
  const headerEl = cardEl.querySelector(".card-header");
  const nameEl = cardEl.querySelector(".card-author-name");
  const handleEl = cardEl.querySelector(".card-author-handle");
  const authorName = state.authorName.trim();
  const authorHandle = state.authorHandle.trim();

  nameEl.textContent = authorName;
  handleEl.textContent = authorHandle;
  nameEl.hidden = !authorName;
  handleEl.hidden = !authorHandle;

  const hasHeaderContent = Boolean(authorName || authorHandle);
  headerEl.classList.toggle("is-empty", !hasHeaderContent);

  // Body
  const bodyEl = cardEl.querySelector(".card-body");
  bodyEl.innerHTML = renderMarkdownToHtml(markdown);

  // Footer
  const footerEl = cardEl.querySelector(".card-footer");
  const footerLeftEl = cardEl.querySelector(".card-footer-left");
  const slideNumberEl = cardEl.querySelector(".card-slide-number");

  const showSwipeHint = totalSlides > 1 && slideIndex < totalSlides - 1;
  footerLeftEl.textContent = showSwipeHint ? "Swipe →" : authorHandle || "";

  if (state.showSlideNumbers) {
    const currentPadded = String(slideIndex + 1).padStart(2, "0");
    const totalPadded = String(totalSlides).padStart(2, "0");
    slideNumberEl.textContent = `${currentPadded} / ${totalPadded}`;
    slideNumberEl.hidden = false;
  } else {
    slideNumberEl.textContent = "";
    slideNumberEl.hidden = true;
  }

  const hasFooterContent = Boolean(
    footerLeftEl.textContent || state.showSlideNumbers
  );
  footerEl.classList.toggle("is-empty", !hasFooterContent);
}

/* ==========================================================================
   UI Rendering
   ========================================================================== */

function renderThemeSelector() {
  const unlockedIds = new Set(getUnlockedThemes().map((t) => t.id));
  const fragment = document.createDocumentFragment();

  // 1. Free + Imported Themes (Unlocked)
  for (const theme of getUnlockedThemes()) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "theme-card";
    btn.dataset.themeId = theme.id;
    btn.setAttribute("role", "listitem");
    if (theme.id === state.activeThemeId) {
      btn.classList.add("active");
    }

    const tagText = theme.tier === "imported" ? "Pro" : "Free";
    const badgeHtml =
      theme.tier === "imported"
        ? '<span class="theme-custom-pill">Unlocked</span>'
        : "";

    btn.innerHTML = `
      <div class="theme-swatch" style="background: ${theme.bg}; color: ${theme.text};">
        ${badgeHtml}
        <span class="theme-swatch-title" style="font-family: ${theme.fontHeading};">Aa</span>
        <span class="theme-swatch-bar" style="background: ${theme.accent};"></span>
      </div>
      <div class="theme-meta">
        <span class="theme-name">${escapeHtml(theme.name)}</span>
        <span class="theme-tag">${tagText}</span>
      </div>
    `;

    btn.addEventListener("click", () => {
      state.activeThemeId = theme.id;
      saveStudioState();
      renderThemeSelector();
      renderLivePreview();
    });

    fragment.appendChild(btn);
  }

  // 2. Visible Locked Pro Theme Previews (skip any already unlocked via JSON import)
  for (const proTheme of LOCKED_PRO_THEMES) {
    if (unlockedIds.has(proTheme.id)) continue;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "theme-card locked";
    btn.dataset.proTheme = proTheme.id;
    btn.setAttribute("role", "listitem");
    if (proTheme.id === state.activeThemeId) {
      btn.classList.add("active");
    }

    btn.innerHTML = `
      <div class="theme-swatch" style="background: ${proTheme.bg}; color: ${proTheme.text};">
        <span class="theme-lock-pill" aria-label="Locked Pro theme">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" stroke-width="2.4" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
          </svg>
          Pro
        </span>
        <span class="theme-swatch-title" style="font-family: ${proTheme.fontHeading};">Aa</span>
        <span class="theme-swatch-bar" style="background: ${proTheme.accent};"></span>
      </div>
      <div class="theme-meta">
        <span class="theme-name">${escapeHtml(proTheme.name)}</span>
        <span class="theme-tag">${proTheme.id === state.activeThemeId ? "Preview" : "Locked"}</span>
      </div>
    `;

    btn.addEventListener("click", () => {
      state.activeThemeId = proTheme.id;
      saveStudioState();
      renderThemeSelector();
      renderLivePreview();
    });
    fragment.appendChild(btn);
  }

  dom.themeGrid.innerHTML = "";
  dom.themeGrid.appendChild(fragment);

  // Imported themes summary bar
  if (state.importedThemes.length > 0) {
    dom.importedThemesBar.hidden = false;
    const count = state.importedThemes.length;
    dom.importedThemesCount.textContent = `${count} Pro theme${count === 1 ? "" : "s"} imported locally`;
  } else {
    dom.importedThemesBar.hidden = true;
  }
}

function renderNavigation() {
  const total = state.slides.length;
  const current = state.currentSlideIndex + 1;

  dom.slideCounter.textContent = `${current} / ${total}`;
  dom.editorSlideCount.textContent = `${total} slide${total === 1 ? "" : "s"}`;
  dom.btnPrevSlide.disabled = state.currentSlideIndex <= 0;
  dom.btnNextSlide.disabled = state.currentSlideIndex >= total - 1;

  const ratioConfig = ASPECT_RATIOS[state.aspectRatio];
  dom.resolutionBadge.textContent = ratioConfig.label;

  // Slide dots
  const dotsFragment = document.createDocumentFragment();
  for (let i = 0; i < total; i += 1) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "slide-dot";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
    dot.setAttribute("aria-selected", String(i === state.currentSlideIndex));
    if (i === state.currentSlideIndex) {
      dot.classList.add("active");
    }
    dot.addEventListener("click", () => {
      state.currentSlideIndex = i;
      renderLivePreview();
      renderNavigation();
    });
    dotsFragment.appendChild(dot);
  }
  dom.slideDots.innerHTML = "";
  dom.slideDots.appendChild(dotsFragment);
}

function fitPreviewCard() {
  const ratioConfig = ASPECT_RATIOS[state.aspectRatio];
  const stageRect = dom.previewStageWrapper.getBoundingClientRect();
  const styles = window.getComputedStyle(dom.previewStageWrapper);
  const padX =
    parseFloat(styles.paddingLeft || "0") + parseFloat(styles.paddingRight || "0");
  const padY =
    parseFloat(styles.paddingTop || "0") + parseFloat(styles.paddingBottom || "0");

  const availableWidth = Math.max(220, stageRect.width - padX);
  const availableHeight = Math.max(240, stageRect.height - padY);

  const scale = Math.min(
    availableWidth / ratioConfig.width,
    availableHeight / ratioConfig.height,
    1
  );

  const displayWidth = Math.round(ratioConfig.width * scale);
  const displayHeight = Math.round(ratioConfig.height * scale);

  dom.previewViewport.style.width = `${displayWidth}px`;
  dom.previewViewport.style.height = `${displayHeight}px`;
  dom.slideCardScaler.style.transform = `scale(${scale})`;
}

function renderLivePreview() {
  if (dom.proPreviewBanner) {
    dom.proPreviewBanner.hidden = !isActiveThemeLocked();
  }
  populateSlideCard(dom.liveSlideCard, state.currentSlideIndex);
  fitPreviewCard();
}

function syncAspectRatioUI() {
  dom.ratioButtons.forEach((btn) => {
    const isActive = btn.dataset.ratio === state.aspectRatio;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-checked", String(isActive));
  });
}

/* ==========================================================================
   Pro Theme JSON Import
   ========================================================================== */

function handleImportFile(file) {
  if (!file) return;
  const reader = new FileReader();

  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || ""));
      const rawList = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed.themes)
        ? parsed.themes
        : null;

      if (!rawList || rawList.length === 0) {
        showToast("Invalid JSON: expected an array of themes or { themes: [...] }.", true);
        return;
      }

      const validThemes = rawList.map(normalizeTheme).filter(Boolean);
      if (validThemes.length === 0) {
        showToast("No valid themes found. Each theme needs name, bg, and text.", true);
        return;
      }

      // Merge by theme id
      const mergedMap = new Map();
      for (const existing of state.importedThemes) {
        mergedMap.set(existing.id, existing);
      }
      for (const incoming of validThemes) {
        mergedMap.set(incoming.id, incoming);
      }

      state.importedThemes = Array.from(mergedMap.values());
      state.activeThemeId = validThemes[0].id;
      saveImportedThemes();
      saveStudioState();

      closeProModal();
      renderThemeSelector();
      renderLivePreview();
      showToast(
        `Unlocked ${validThemes.length} Pro theme${validThemes.length === 1 ? "" : "s"}!`
      );
    } catch {
      showToast("Could not parse JSON file. Please check the file format.", true);
    } finally {
      dom.importThemesInput.value = "";
    }
  };

  reader.onerror = () => {
    showToast("Failed to read the selected file.", true);
    dom.importThemesInput.value = "";
  };

  reader.readAsText(file);
}

/* ==========================================================================
   PNG & ZIP Export Engine (Exact Resolution, Zero Clipping)
   ========================================================================== */

function buildExportCardNode(slideIndex) {
  const clone = dom.liveSlideCard.cloneNode(true);
  clone.removeAttribute("id");
  populateSlideCard(clone, slideIndex);
  return clone;
}

async function captureSlideToPngDataUrl(slideIndex) {
  if (!window.htmlToImage) {
    throw new Error("html-to-image library failed to load.");
  }

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const ratioConfig = ASPECT_RATIOS[state.aspectRatio];
  const exportNode = buildExportCardNode(slideIndex);

  dom.exportStage.innerHTML = "";
  dom.exportStage.appendChild(exportNode);

  // Allow browser layout flush for exact typography metrics
  await new Promise((resolve) => requestAnimationFrame(resolve));

  try {
    const options = {
      width: ratioConfig.width,
      height: ratioConfig.height,
      canvasWidth: ratioConfig.width,
      canvasHeight: ratioConfig.height,
      pixelRatio: 1,
      cacheBust: true,
    };

    try {
      return await window.htmlToImage.toPng(exportNode, options);
    } catch {
      // Fallback if cross-origin stylesheet font embedding fails in strict browsers
      return await window.htmlToImage.toPng(exportNode, {
        ...options,
        skipFonts: true,
      });
    }
  } finally {
    dom.exportStage.innerHTML = "";
  }
}

function triggerDownload(url, filename) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function dataUrlToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(",");
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : "image/png";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function setExportingState(isExporting, labelPng, labelZip) {
  state.isExporting = isExporting;
  dom.btnDownloadPng.disabled = isExporting;
  dom.btnDownloadZip.disabled = isExporting;

  const pngSpan = dom.btnDownloadPng.querySelector("span");
  const zipSpan = dom.btnDownloadZip.querySelector("span");
  if (pngSpan) pngSpan.textContent = labelPng || "Download Current Slide (PNG)";
  if (zipSpan) zipSpan.textContent = labelZip || "Download All Slides (ZIP)";
}

async function exportCurrentSlidePng() {
  if (state.isExporting) return;
  if (isActiveThemeLocked()) {
    openProModal(getActiveTheme().name, { fromExport: true });
    return;
  }
  setExportingState(true, "Exporting PNG…", "Download All Slides (ZIP)");

  try {
    const dataUrl = await captureSlideToPngDataUrl(state.currentSlideIndex);
    const slideNum = String(state.currentSlideIndex + 1).padStart(2, "0");
    const ratioTag = state.aspectRatio.replace(":", "x");
    triggerDownload(dataUrl, `cardcraft-slide-${slideNum}-${ratioTag}.png`);
    showToast(`Downloaded slide ${slideNum} (${ASPECT_RATIOS[state.aspectRatio].label})`);
  } catch (err) {
    console.error("PNG export failed:", err);
    showToast("PNG export failed. Please try again.", true);
  } finally {
    setExportingState(false);
  }
}

async function exportAllSlidesZip() {
  if (state.isExporting) return;
  if (isActiveThemeLocked()) {
    openProModal(getActiveTheme().name, { fromExport: true });
    return;
  }
  if (!window.JSZip) {
    showToast("JSZip library failed to load.", true);
    return;
  }

  const total = state.slides.length;
  setExportingState(
    true,
    "Download Current Slide (PNG)",
    `Packing 1 / ${total}…`
  );

  try {
    const zip = new window.JSZip();
    const ratioTag = state.aspectRatio.replace(":", "x");

    for (let i = 0; i < total; i += 1) {
      setExportingState(
        true,
        "Download Current Slide (PNG)",
        `Packing ${i + 1} / ${total}…`
      );
      const dataUrl = await captureSlideToPngDataUrl(i);
      const blob = dataUrlToBlob(dataUrl);
      const slideNum = String(i + 1).padStart(2, "0");
      zip.file(`cardcraft-slide-${slideNum}-${ratioTag}.png`, blob);
    }

    const zipBlob = await zip.generateAsync({ type: "blob" });
    const objectUrl = URL.createObjectURL(zipBlob);
    triggerDownload(objectUrl, `cardcraft-carousel-${ratioTag}.zip`);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);

    showToast(`Downloaded ${total} slide${total === 1 ? "" : "s"} as ZIP!`);
  } catch (err) {
    console.error("ZIP export failed:", err);
    showToast("ZIP export failed. Please try again.", true);
  } finally {
    setExportingState(false);
  }
}

/* ==========================================================================
   Modal & Toast Helpers
   ========================================================================== */

function openProModal(themeName, options = {}) {
  const fromExport = Boolean(options.fromExport);
  dom.proModalThemeLabel.textContent = themeName
    ? `Pro Theme Preview: ${themeName}`
    : "CardCraft Pro";
  if (dom.proModalExportNotice) {
    dom.proModalExportNotice.hidden = !fromExport;
  }
  if (dom.btnSwitchFreeTheme) {
    dom.btnSwitchFreeTheme.hidden = !fromExport;
  }
  dom.proModalCta.href = GUMROAD_URL;
  dom.proModalBackdrop.hidden = false;
  dom.btnCloseModal.focus();
}

function closeProModal() {
  dom.proModalBackdrop.hidden = true;
}

let toastTimeoutId = null;

function showToast(message, isError = false) {
  dom.toast.textContent = message;
  dom.toast.classList.toggle("toast-error", isError);
  dom.toast.hidden = false;

  if (toastTimeoutId) clearTimeout(toastTimeoutId);
  toastTimeoutId = setTimeout(() => {
    dom.toast.hidden = true;
  }, 3200);
}

/* ==========================================================================
   Event Wiring & Initialization
   ========================================================================== */

function handleContentUpdate() {
  state.rawContent = dom.contentInput.value;
  state.slides = parseSlides(state.rawContent);

  if (state.currentSlideIndex >= state.slides.length) {
    state.currentSlideIndex = Math.max(0, state.slides.length - 1);
  }

  saveStudioState();
  renderNavigation();
  renderLivePreview();
}

function bindEvents() {
  dom.contentInput.addEventListener("input", handleContentUpdate);

  dom.btnAddSlide.addEventListener("click", () => {
    const currentVal = dom.contentInput.value.trimEnd();
    const separator = currentVal.length > 0 ? "\n\n---\n\n" : "";
    dom.contentInput.value = `${currentVal}${separator}## New Slide\n\nWrite your next point here.`;
    handleContentUpdate();
    state.currentSlideIndex = state.slides.length - 1;
    renderNavigation();
    renderLivePreview();
    dom.contentInput.focus();
  });

  dom.authorNameInput.addEventListener("input", () => {
    state.authorName = dom.authorNameInput.value;
    saveStudioState();
    renderLivePreview();
  });

  dom.authorHandleInput.addEventListener("input", () => {
    state.authorHandle = dom.authorHandleInput.value;
    saveStudioState();
    renderLivePreview();
  });

  dom.toggleSlideNumbers.addEventListener("change", () => {
    state.showSlideNumbers = dom.toggleSlideNumbers.checked;
    saveStudioState();
    renderLivePreview();
  });

  dom.ratioButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const ratio = btn.dataset.ratio;
      if (!ASPECT_RATIOS[ratio]) return;
      state.aspectRatio = ratio;
      saveStudioState();
      syncAspectRatioUI();
      renderNavigation();
      renderLivePreview();
    });
  });

  dom.btnPrevSlide.addEventListener("click", () => {
    if (state.currentSlideIndex > 0) {
      state.currentSlideIndex -= 1;
      renderNavigation();
      renderLivePreview();
    }
  });

  dom.btnNextSlide.addEventListener("click", () => {
    if (state.currentSlideIndex < state.slides.length - 1) {
      state.currentSlideIndex += 1;
      renderNavigation();
      renderLivePreview();
    }
  });

  // Keyboard navigation when not focused in a form field
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !dom.proModalBackdrop.hidden) {
      closeProModal();
      return;
    }

    const tag = document.activeElement ? document.activeElement.tagName : "";
    if (tag === "TEXTAREA" || tag === "INPUT") return;

    if (e.key === "ArrowLeft" && state.currentSlideIndex > 0) {
      state.currentSlideIndex -= 1;
      renderNavigation();
      renderLivePreview();
    } else if (
      e.key === "ArrowRight" &&
      state.currentSlideIndex < state.slides.length - 1
    ) {
      state.currentSlideIndex += 1;
      renderNavigation();
      renderLivePreview();
    }
  });

  // Theme Import
  dom.btnImportThemes.addEventListener("click", () => {
    dom.importThemesInput.click();
  });

  dom.btnModalImport.addEventListener("click", () => {
    dom.importThemesInput.click();
  });

  dom.importThemesInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    handleImportFile(file);
  });

  dom.btnClearImported.addEventListener("click", () => {
    state.importedThemes = [];
    saveImportedThemes();
    if (!FREE_THEMES.some((t) => t.id === state.activeThemeId)) {
      state.activeThemeId = FREE_THEMES[0].id;
      saveStudioState();
    }
    renderThemeSelector();
    renderLivePreview();
    showToast("Cleared imported themes.");
  });

  // Pro Modal
  dom.btnHeaderPro.addEventListener("click", () => {
    const activeName = isActiveThemeLocked() ? getActiveTheme().name : "";
    openProModal(activeName);
  });
  if (dom.btnSwitchFreeTheme) {
    dom.btnSwitchFreeTheme.addEventListener("click", () => {
      state.activeThemeId = FREE_THEMES[0].id;
      saveStudioState();
      closeProModal();
      renderThemeSelector();
      renderLivePreview();
      showToast(`Switched to ${FREE_THEMES[0].name} (Free). Ready to download!`);
    });
  }
  dom.btnCloseModal.addEventListener("click", closeProModal);
  dom.proModalBackdrop.addEventListener("click", (e) => {
    if (e.target === dom.proModalBackdrop) closeProModal();
  });

  // Export Actions
  dom.btnDownloadPng.addEventListener("click", exportCurrentSlidePng);
  dom.btnDownloadZip.addEventListener("click", exportAllSlidesZip);

  // Responsive preview scaling
  if (typeof ResizeObserver !== "undefined") {
    const observer = new ResizeObserver(() => fitPreviewCard());
    observer.observe(dom.previewStageWrapper);
  } else {
    window.addEventListener("resize", fitPreviewCard);
  }
}

function init() {
  state.importedThemes = loadImportedThemes();
  loadStudioState();
  state.slides = parseSlides(state.rawContent);

  // Validate saved theme still exists (either unlocked or previewable Pro theme)
  if (!getAllPreviewableThemes().some((t) => t.id === state.activeThemeId)) {
    state.activeThemeId = FREE_THEMES[0].id;
  }

  // Hydrate inputs
  dom.contentInput.value = state.rawContent;
  dom.authorNameInput.value = state.authorName;
  dom.authorHandleInput.value = state.authorHandle;
  dom.toggleSlideNumbers.checked = state.showSlideNumbers;
  dom.proModalCta.href = GUMROAD_URL;
  if (dom.proPreviewBannerLink) {
    dom.proPreviewBannerLink.href = GUMROAD_URL;
  }

  syncAspectRatioUI();
  renderThemeSelector();
  renderNavigation();
  renderLivePreview();
  bindEvents();
}

init();
