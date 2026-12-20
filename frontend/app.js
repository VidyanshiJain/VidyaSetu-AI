const API_BASE = "http://127.0.0.1:8000";

const notesInput = document.getElementById("notesInput");
const extractBtn = document.getElementById("extractBtn");
const statusText = document.getElementById("statusText");
const visualSlot = document.getElementById("visualSlot");
const notesDisplay = document.getElementById("notesDisplay");
const modeCards = document.querySelectorAll(".mode-card");

// PDF Page Range & Progress Elements
const pdfRangeBar = document.getElementById("pdfRangeBar");
const pdfInfoBadge = document.getElementById("pdfInfoBadge");
const pdfStartPage = document.getElementById("pdfStartPage");
const pdfEndPage = document.getElementById("pdfEndPage");
const presetAllBtn = document.getElementById("presetAllBtn");
const presetFirst15Btn = document.getElementById("presetFirst15Btn");
const presetNext15Btn = document.getElementById("presetNext15Btn");
const progressContainer = document.getElementById("progressContainer");
const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");
const stopExtractBtn = document.getElementById("stopExtractBtn");

// Phase 4 Sidebar & Toolbar Elements
const sidebar = document.getElementById("sidebar");
const sidebarToggleBtn = document.getElementById("sidebarToggleBtn");
const newNoteBtn = document.getElementById("newNoteBtn");
const searchNotesInput = document.getElementById("searchNotesInput");
const toggleFolderFormBtn = document.getElementById("toggleFolderFormBtn");
const newFolderForm = document.getElementById("newFolderForm");
const folderSubjectInput = document.getElementById("folderSubjectInput");
const folderUnitInput = document.getElementById("folderUnitInput");
const addFolderBtn = document.getElementById("addFolderBtn");
const foldersList = document.getElementById("foldersList");
const savedNotesList = document.getElementById("savedNotesList");
const notesCountBadge = document.getElementById("notesCountBadge");

const noteTitleInput = document.getElementById("noteTitleInput");
const noteSubjectInput = document.getElementById("noteSubjectInput");
const noteUnitInput = document.getElementById("noteUnitInput");
const subjectDatalist = document.getElementById("subjectDatalist");
const unitDatalist = document.getElementById("unitDatalist");
const saveNoteBtn = document.getElementById("saveNoteBtn");
const exportPdfBtn = document.getElementById("exportPdfBtn");
const printTitle = document.getElementById("printTitle");
const printMeta = document.getElementById("printMeta");

let selectedMode = "exact";
let activeNoteId = null;
let activeFolderFilter = { subject: null, unit: null };
let searchDebounceTimer = null;
let activeSourceMeta = { sourceType: "image", sourceRef: "" };
let pdfMeta = { totalPages: 0, isDigital: false };
let activeAbortController = null;
let isCancelled = false;

const DEFAULT_EMPTY_NOTES = {
  exact: `
    <div class="empty-state">
      <span class="icon">📝</span>
      <p>Notes upload karke "Exact Words & Recreated Diagram" mode mein "Generate Output" par click karein.</p>
    </div>
  `,
  mindmap: `
    <div class="empty-state">
      <span class="icon">🧠</span>
      <p>Notes upload karke "Efficient Notes & Mindmap" mode mein "Generate Output" par click karein.</p>
    </div>
  `,
};

function createEmptyTabState() {
  try {
    return {
      exact: {
        notesHtml: DEFAULT_EMPTY_NOTES.exact,
        diagrams: [],
        hasVisual: false,
        hasContent: false,
        statusMessage: "",
      },
      mindmap: {
        notesHtml: DEFAULT_EMPTY_NOTES.mindmap,
        visualHtml: "",
        mindmapData: null,
        hasVisual: false,
        hasContent: false,
        statusMessage: "",
      },
    };
  } catch (err) {
    console.error("createEmptyTabState error:", err);
    return { exact: {}, mindmap: {} };
  }
}

let tabState = createEmptyTabState();

// Card color themes aur unke curved connector strokes
const CARD_THEMES = [
  { cls: "theme-blue", stroke: "#2563eb", bg: "#f0f7ff", tagBg: "#dbeafe", tagColor: "#1e3a8a" },
  { cls: "theme-amber", stroke: "#d97706", bg: "#fffbeb", tagBg: "#fef3c7", tagColor: "#78350f" },
  { cls: "theme-green", stroke: "#059669", bg: "#ecfdf5", tagBg: "#d1fae5", tagColor: "#064e3b" },
  { cls: "theme-purple", stroke: "#7c3aed", bg: "#f5f3ff", tagBg: "#ede9fe", tagColor: "#4c1d95" },
  { cls: "theme-rose", stroke: "#e11d48", bg: "#fff1f2", tagBg: "#ffe4e6", tagColor: "#881337" },
  { cls: "theme-teal", stroke: "#0d9488", bg: "#f0fdfa", tagBg: "#ccfbf1", tagColor: "#134e4a" },
];

// Safe HTML escaping
function escapeHtml(text) {
  try {
    return String(text ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  } catch (err) {
    console.error("escapeHtml error:", err);
    return "";
  }
}

function sanitizeFilename(name, fallback = "mockmind-export") {
  try {
    const cleaned = String(name || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\-_]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return cleaned || fallback;
  } catch (err) {
    console.error("sanitizeFilename error:", err);
    return fallback;
  }
}

function hasPdfInFiles(files) {
  try {
    if (!files || files.length === 0) return false;
    return Array.from(files).some(
      (f) => f.type === "application/pdf" || (f.name && f.name.toLowerCase().endsWith(".pdf"))
    );
  } catch (err) {
    console.error("hasPdfInFiles error:", err);
    return false;
  }
}

function buildFormData(files, mode, startPage = 1, endPage = 0) {
  try {
    const formData = new FormData();
    for (const file of files) {
      formData.append("files", file);
    }
    formData.append("mode", mode);
    formData.append("start_page", String(startPage || 1));
    formData.append("end_page", String(endPage || 0));
    return formData;
  } catch (err) {
    console.error("buildFormData error:", err);
    throw err;
  }
}

function sleepMs(ms) {
  try {
    return new Promise((resolve) => setTimeout(resolve, ms));
  } catch (err) {
    console.error("sleepMs error:", err);
    return Promise.resolve();
  }
}

function getSelectedPageRange() {
  try {
    const maxP = pdfMeta.totalPages || 0;
    let s = Math.max(1, parseInt(pdfStartPage.value, 10) || 1);
    let e = parseInt(pdfEndPage.value, 10) || maxP || 0;
    if (maxP > 0) {
      s = Math.min(s, maxP);
      e = Math.max(s, Math.min(e, maxP));
    }
    return { startPage: s, endPage: e };
  } catch (err) {
    console.error("getSelectedPageRange error:", err);
    return { startPage: 1, endPage: 0 };
  }
}

function saveCurrentTabNotes() {
  try {
    if (!tabState[selectedMode]) return;
    tabState[selectedMode].notesHtml = notesDisplay.innerHTML;
  } catch (err) {
    console.error("saveCurrentTabNotes error:", err);
  }
}

function markModeReady(mode, isReady = true) {
  try {
    const card = document.querySelector(`.mode-card[data-mode="${mode}"]`);
    if (!card) return;
    const badge = card.querySelector(".mode-ready-badge");
    if (badge) {
      badge.classList.toggle("hidden", !isReady);
    }
  } catch (err) {
    console.error("markModeReady error:", err);
  }
}

function autoSuggestTitle() {
  try {
    if (noteTitleInput.value.trim()) return;

    const heading = notesDisplay.querySelector("h1, h2");
    if (heading && heading.textContent.trim()) {
      noteTitleInput.value = heading.textContent.trim().slice(0, 80);
      return;
    }

    if (tabState.mindmap.mindmapData && tabState.mindmap.mindmapData.center) {
      noteTitleInput.value = String(tabState.mindmap.mindmapData.center).trim().slice(0, 80);
    }
  } catch (err) {
    console.error("autoSuggestTitle error:", err);
  }
}

function downloadDataUrl(dataUrl, filename) {
  try {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch (err) {
    console.error("downloadDataUrl error:", err);
  }
}

function renderCroppedDiagrams(diagrams) {
  try {
    if (!Array.isArray(diagrams) || diagrams.length === 0) {
      visualSlot.innerHTML = "";
      visualSlot.classList.add("hidden");
      return;
    }

    const cardsHtml = diagrams
      .map((diag, idx) => {
        const caption = escapeHtml(diag.caption || "Extracted Diagram");
        const src = escapeHtml(diag.image_data_url || "");
        if (!src) return "";
        return `
          <div class="cropped-diagram-card">
            <div class="cropped-diagram-header">
              <div class="cropped-diagram-caption">${caption}</div>
              <button type="button" class="btn-download-visual" data-diag-idx="${idx}">⬇ Download PNG</button>
            </div>
            <img src="${src}" alt="${caption}" />
          </div>
        `;
      })
      .join("");

    if (!cardsHtml.trim()) {
      visualSlot.innerHTML = "";
      visualSlot.classList.add("hidden");
      return;
    }

    visualSlot.innerHTML = `<div class="cropped-diagrams-grid">${cardsHtml}</div>`;
    visualSlot.classList.remove("hidden");

    const downloadBtns = visualSlot.querySelectorAll(".btn-download-visual[data-diag-idx]");
    downloadBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        try {
          const idx = Number(btn.getAttribute("data-diag-idx"));
          const diag = diagrams[idx];
          if (!diag || !diag.image_data_url) return;
          const filename = `${sanitizeFilename(diag.caption, `diagram-${idx + 1}`)}.png`;
          downloadDataUrl(diag.image_data_url, filename);
        } catch (err) {
          console.error("Diagram download click error:", err);
        }
      });
    });
  } catch (err) {
    console.error("renderCroppedDiagrams error:", err);
    visualSlot.innerHTML = `<div class="visual-error">Diagram render karne mein error aaya: ${escapeHtml(err.message)}</div>`;
    visualSlot.classList.remove("hidden");
  }
}

function buildInlineDiagramHtml(imageDataUrl, caption) {
  try {
    const safeCaption = escapeHtml(caption || "Extracted Diagram");
    const safeUrl = escapeHtml(imageDataUrl || "");
    if (!safeUrl) return "";
    return `
      <figure class="inline-diagram-card" contenteditable="false">
        <div class="inline-diagram-header">
          <span class="inline-diagram-caption">${safeCaption}</span>
          <button type="button" class="inline-diagram-download-btn" data-caption="${safeCaption}">⬇ Download PNG</button>
        </div>
        <img src="${safeUrl}" alt="${safeCaption}" class="inline-diagram-img" />
      </figure>
    `;
  } catch (err) {
    console.error("buildInlineDiagramHtml error:", err);
    return "";
  }
}

function renderTabState(mode) {
  try {
    const state = tabState[mode];
    if (!state) return;

    notesDisplay.innerHTML = state.notesHtml || DEFAULT_EMPTY_NOTES[mode];
    statusText.textContent = state.statusMessage || "";

    if (mode === "exact") {
      // Exact-mode diagrams are rendered inline inside #notesDisplay
      visualSlot.innerHTML = "";
      visualSlot.classList.add("hidden");
    } else if (mode === "mindmap") {
      if (state.hasVisual && state.mindmapData) {
        renderMindmapFromJson(state.mindmapData);
      } else if (state.hasVisual && state.visualHtml) {
        visualSlot.innerHTML = state.visualHtml;
        visualSlot.classList.remove("hidden");
      } else {
        visualSlot.innerHTML = "";
        visualSlot.classList.add("hidden");
      }
    }
  } catch (err) {
    console.error("renderTabState error:", err);
  }
}

function switchModeAndTab(targetMode) {
  try {
    if (!targetMode || !tabState[targetMode]) return;

    if (targetMode !== selectedMode) {
      saveCurrentTabNotes();
      selectedMode = targetMode;
    }

    modeCards.forEach((c) => {
      const isMatch = c.getAttribute("data-mode") === selectedMode;
      c.classList.toggle("active", isMatch);
    });

    renderTabState(selectedMode);
  } catch (err) {
    console.error("switchModeAndTab error:", err);
  }
}

// Top 2 mode cards act as persistent tabs
modeCards.forEach((card) => {
  card.addEventListener("click", () => {
    try {
      const targetMode = card.getAttribute("data-mode") || "exact";
      switchModeAndTab(targetMode);
    } catch (err) {
      console.error("Mode card click error:", err);
    }
  });
});

// Keep live edits synced into current tabState
notesDisplay.addEventListener("input", () => {
  try {
    saveCurrentTabNotes();
  } catch (err) {
    console.error("notesDisplay input sync error:", err);
  }
});

// Delegated click listener for inline diagram PNG downloads inside #notesDisplay
notesDisplay.addEventListener("click", (e) => {
  try {
    const btn = e.target && e.target.closest(".inline-diagram-download-btn");
    if (!btn) return;
    e.preventDefault();
    const card = btn.closest(".inline-diagram-card");
    if (!card) return;
    const img = card.querySelector("img.inline-diagram-img");
    if (!img || !img.src) return;
    const caption = btn.getAttribute("data-caption") || "extracted-diagram";
    downloadDataUrl(img.src, `${sanitizeFilename(caption, "diagram")}.png`);
  } catch (err) {
    console.error("Inline diagram download click error:", err);
  }
});

// ===== JSON-TO-UI MINDMAP BUILDER & STANDALONE EXPORT =====
function createBranchCardHtml(branch, themeIndex, side) {
  try {
    const theme = CARD_THEMES[themeIndex % CARD_THEMES.length];
    const points = Array.isArray(branch.points) ? branch.points : [];
    const pointsHtml = points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join("");

    return `
      <div class="mindmap-card ${theme.cls}" data-side="${side}" data-stroke="${theme.stroke}">
        <div class="mindmap-card-header">
          <div class="mindmap-card-icon">${escapeHtml(branch.icon || "📌")}</div>
          ${branch.tag ? `<span class="mindmap-card-tag">${escapeHtml(branch.tag)}</span>` : ""}
        </div>
        <h3>${escapeHtml(branch.title || "Concept")}</h3>
        <ul>${pointsHtml}</ul>
      </div>
    `;
  } catch (err) {
    console.error("createBranchCardHtml error:", err);
    return "";
  }
}

function drawMindmapConnectors(canvasEl) {
  try {
    if (!canvasEl) return;
    const svg = canvasEl.querySelector(".mindmap-connectors");
    const centerCard = canvasEl.querySelector(".mindmap-center-card");
    const cards = canvasEl.querySelectorAll(".mindmap-card");

    if (!svg || !centerCard || cards.length === 0) return;

    const canvasRect = canvasEl.getBoundingClientRect();
    const centerRect = centerCard.getBoundingClientRect();

    if (canvasRect.width < 700 || canvasRect.height === 0) {
      svg.innerHTML = "";
      return;
    }

    const svgNS = "http://www.w3.org/2000/svg";
    svg.setAttribute("viewBox", `0 0 ${canvasRect.width} ${canvasRect.height}`);
    svg.innerHTML = "";

    const centerLeftX = centerRect.left - canvasRect.left;
    const centerRightX = centerRect.right - canvasRect.left;
    const centerMidY = centerRect.top + centerRect.height / 2 - canvasRect.top;

    cards.forEach((card) => {
      const side = card.getAttribute("data-side");
      const strokeColor = card.getAttribute("data-stroke") || "#64748b";
      const cardRect = card.getBoundingClientRect();

      const startX = side === "left" ? centerLeftX : centerRightX;
      const startY = centerMidY;
      const endX =
        side === "left"
          ? cardRect.right - canvasRect.left
          : cardRect.left - canvasRect.left;
      const endY = cardRect.top + cardRect.height / 2 - canvasRect.top;
      const midX = (startX + endX) / 2;

      const path = document.createElementNS(svgNS, "path");
      path.setAttribute(
        "d",
        `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`
      );
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", strokeColor);
      path.setAttribute("stroke-width", "2.2");
      path.setAttribute("stroke-linecap", "round");
      svg.appendChild(path);

      [
        [startX, startY],
        [endX, endY],
      ].forEach(([cx, cy]) => {
        const dot = document.createElementNS(svgNS, "circle");
        dot.setAttribute("cx", cx);
        dot.setAttribute("cy", cy);
        dot.setAttribute("r", "4");
        dot.setAttribute("fill", strokeColor);
        svg.appendChild(dot);
      });
    });
  } catch (err) {
    console.error("drawMindmapConnectors error:", err);
  }
}

function buildStandaloneMindmapSvg(data) {
  try {
    const branches = Array.isArray(data.branches) ? data.branches : [];
    const mid = Math.ceil(branches.length / 2);
    const leftBranches = branches.slice(0, mid);
    const rightBranches = branches.slice(mid);

    const maxRows = Math.max(leftBranches.length, rightBranches.length, 1);
    const cardW = 310;
    const cardH = 148;
    const gapY = 22;
    const padX = 36;
    const padY = 36;
    const centerW = 240;
    const centerH = 176;
    const colGap = 70;

    const totalW = padX * 2 + cardW * 2 + centerW + colGap * 2;
    const colTotalH = maxRows * cardH + (maxRows - 1) * gapY;
    const totalH = Math.max(padY * 2 + colTotalH, padY * 2 + centerH);

    const centerX = padX + cardW + colGap;
    const centerY = (totalH - centerH) / 2;
    const centerMidY = centerY + centerH / 2;

    const parts = [];

    const renderBranchSvg = (branch, themeIdx, x, y, side) => {
      const theme = CARD_THEMES[themeIdx % CARD_THEMES.length];
      const startX = side === "left" ? centerX : centerX + centerW;
      const endX = side === "left" ? x + cardW : x;
      const endY = y + cardH / 2;
      const midX = (startX + endX) / 2;

      parts.push(
        `<path d="M ${startX} ${centerMidY} C ${midX} ${centerMidY}, ${midX} ${endY}, ${endX} ${endY}" fill="none" stroke="${theme.stroke}" stroke-width="2.5" stroke-linecap="round"/>`
      );
      parts.push(`<circle cx="${startX}" cy="${centerMidY}" r="4.5" fill="${theme.stroke}"/>`);
      parts.push(`<circle cx="${endX}" cy="${endY}" r="4.5" fill="${theme.stroke}"/>`);

      const points = (Array.isArray(branch.points) ? branch.points : [])
        .map((pt) => `<li style="margin-bottom:3px;">• ${escapeHtml(pt)}</li>`)
        .join("");

      parts.push(`
        <rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="14" fill="${theme.bg}" stroke="${theme.stroke}" stroke-width="2"/>
        <foreignObject x="${x}" y="${y}" width="${cardW}" height="${cardH}">
          <div xmlns="http://www.w3.org/1999/xhtml" style="padding:12px 14px; font-family:'Segoe UI',sans-serif; color:#0f172a; box-sizing:border-box; height:100%; overflow:hidden;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <span style="font-size:15px;">${escapeHtml(branch.icon || "📌")}</span>
              ${branch.tag ? `<span style="font-size:10px; font-weight:700; padding:2px 8px; border-radius:999px; background:${theme.tagBg}; color:${theme.tagColor};">${escapeHtml(branch.tag)}</span>` : ""}
            </div>
            <div style="font-size:14px; font-weight:700; margin-bottom:5px; color:#0f172a;">${escapeHtml(branch.title || "Concept")}</div>
            <ul style="list-style:none; padding:0; margin:0; font-size:11.5px; line-height:1.35; color:#0f172a;">${points}</ul>
          </div>
        </foreignObject>
      `);
    };

    const leftStartY = (totalH - (leftBranches.length * cardH + Math.max(0, leftBranches.length - 1) * gapY)) / 2;
    leftBranches.forEach((b, i) => {
      renderBranchSvg(b, i, padX, leftStartY + i * (cardH + gapY), "left");
    });

    const rightStartY = (totalH - (rightBranches.length * cardH + Math.max(0, rightBranches.length - 1) * gapY)) / 2;
    rightBranches.forEach((b, i) => {
      renderBranchSvg(b, i + mid, centerX + centerW + colGap, rightStartY + i * (cardH + gapY), "right");
    });

    parts.push(`
      <rect x="${centerX}" y="${centerY}" width="${centerW}" height="${centerH}" rx="16" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <foreignObject x="${centerX}" y="${centerY}" width="${centerW}" height="${centerH}">
        <div xmlns="http://www.w3.org/1999/xhtml" style="height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:16px; box-sizing:border-box; font-family:'Segoe UI',sans-serif; color:#ffffff;">
          <div style="font-size:22px; margin-bottom:6px;">${escapeHtml(data.icon || "🧠")}</div>
          <div style="font-size:16px; font-weight:800; line-height:1.25; margin-bottom:5px;">${escapeHtml(data.center || "Main Topic")}</div>
          ${data.subtitle ? `<div style="font-size:11.5px; color:#e2e8f0; margin-bottom:8px;">${escapeHtml(data.subtitle)}</div>` : ""}
          <span style="font-size:9.5px; font-weight:700; letter-spacing:0.6px; text-transform:uppercase; padding:3px 9px; border-radius:999px; background:rgba(255,255,255,0.16); color:#ffffff;">${escapeHtml(data.badge || "CORE CONCEPT")}</span>
        </div>
      </foreignObject>
    `);

    return {
      width: totalW,
      height: totalH,
      svgString: `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}" style="background:#f8fafc;">${parts.join("")}</svg>`,
    };
  } catch (err) {
    console.error("buildStandaloneMindmapSvg error:", err);
    return null;
  }
}

function downloadMindmapPng(data) {
  try {
    const built = buildStandaloneMindmapSvg(data);
    if (!built) return;

    const baseName = `${sanitizeFilename(data.center, "study")}-mindmap`;
    const svgBlob = new Blob([built.svgString], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      try {
        const scale = 2;
        const canvas = document.createElement("canvas");
        canvas.width = built.width * scale;
        canvas.height = built.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0);

        const pngUrl = canvas.toDataURL("image/png");
        downloadDataUrl(pngUrl, `${baseName}.png`);
      } catch (canvasErr) {
        console.warn("Canvas PNG export failed, falling back to SVG:", canvasErr);
        downloadDataUrl(svgUrl, `${baseName}.svg`);
      } finally {
        setTimeout(() => URL.revokeObjectURL(svgUrl), 1000);
      }
    };
    img.onerror = () => {
      try {
        downloadDataUrl(svgUrl, `${baseName}.svg`);
      } finally {
        setTimeout(() => URL.revokeObjectURL(svgUrl), 1000);
      }
    };
    img.src = svgUrl;
  } catch (err) {
    console.error("downloadMindmapPng error:", err);
  }
}

function renderMindmapFromJson(data) {
  try {
    const branches = Array.isArray(data.branches) ? data.branches : [];
    const mid = Math.ceil(branches.length / 2);
    const leftBranches = branches.slice(0, mid);
    const rightBranches = branches.slice(mid);

    const leftHtml = leftBranches
      .map((b, idx) => createBranchCardHtml(b, idx, "left"))
      .join("");
    const rightHtml = rightBranches
      .map((b, idx) => createBranchCardHtml(b, idx + mid, "right"))
      .join("");

    visualSlot.innerHTML = `
      <div class="mindmap-canvas">
        <button type="button" class="btn-download-visual mindmap-download-btn">⬇ Download Mindmap</button>
        <svg class="mindmap-connectors" xmlns="http://www.w3.org/2000/svg"></svg>
        <div class="mindmap-grid">
          <div class="mindmap-col">${leftHtml}</div>
          <div class="mindmap-center-card">
            <div class="mindmap-center-icon">${escapeHtml(data.icon || "🧠")}</div>
            <h2>${escapeHtml(data.center || "Main Topic")}</h2>
            ${data.subtitle ? `<p class="mindmap-center-subtitle">${escapeHtml(data.subtitle)}</p>` : ""}
            <span class="mindmap-center-badge">${escapeHtml(data.badge || "CORE CONCEPT")}</span>
          </div>
          <div class="mindmap-col">${rightHtml}</div>
        </div>
      </div>
    `;
    visualSlot.classList.remove("hidden");

    const dlBtn = visualSlot.querySelector(".mindmap-download-btn");
    if (dlBtn) {
      dlBtn.addEventListener("click", () => {
        try {
          downloadMindmapPng(data);
        } catch (err) {
          console.error("Mindmap download click error:", err);
        }
      });
    }

    const canvas = visualSlot.querySelector(".mindmap-canvas");
    requestAnimationFrame(() => drawMindmapConnectors(canvas));
  } catch (err) {
    console.error("renderMindmapFromJson error:", err);
    visualSlot.innerHTML = `<div class="visual-error">Mindmap render karne mein error aaya: ${escapeHtml(err.message)}</div>`;
    visualSlot.classList.remove("hidden");
  }
}

window.addEventListener("resize", () => {
  try {
    const canvas = visualSlot.querySelector(".mindmap-canvas");
    if (canvas) drawMindmapConnectors(canvas);
  } catch (err) {
    console.error("Resize connector redraw error:", err);
  }
});

// ===== PHASE 4: SIDEBAR, FOLDERS, SAVED NOTES, SEARCH & PDF EXPORT =====
sidebarToggleBtn.addEventListener("click", () => {
  try {
    sidebar.classList.toggle("collapsed");
    setTimeout(() => {
      try {
        const canvas = visualSlot.querySelector(".mindmap-canvas");
        if (canvas) drawMindmapConnectors(canvas);
      } catch (err) {
        console.error("Sidebar toggle redraw error:", err);
      }
    }, 260);
  } catch (err) {
    console.error("sidebarToggleBtn click error:", err);
  }
});

toggleFolderFormBtn.addEventListener("click", () => {
  try {
    newFolderForm.classList.toggle("hidden");
  } catch (err) {
    console.error("toggleFolderFormBtn click error:", err);
  }
});

function populateFolderDatalists(folders) {
  try {
    const subjects = [...new Set(folders.map((f) => f.subject).filter(Boolean))];
    const units = [...new Set(folders.map((f) => f.unit).filter(Boolean))];

    subjectDatalist.innerHTML = subjects
      .map((s) => `<option value="${escapeHtml(s)}"></option>`)
      .join("");
    unitDatalist.innerHTML = units
      .map((u) => `<option value="${escapeHtml(u)}"></option>`)
      .join("");
  } catch (err) {
    console.error("populateFolderDatalists error:", err);
  }
}

function renderFoldersList(folders) {
  try {
    const totalCount = folders.reduce((sum, f) => sum + Number(f.note_count || 0), 0);
    const isAllActive = !activeFolderFilter.subject && !activeFolderFilter.unit;

    const grouped = new Map();
    folders.forEach((f) => {
      if (!grouped.has(f.subject)) grouped.set(f.subject, []);
      grouped.get(f.subject).push(f);
    });

    let html = `
      <div class="folder-pill ${isAllActive ? "active" : ""}" data-filter-type="all">
        <span>📚 All Notes</span>
        <span class="folder-count">${totalCount}</span>
      </div>
    `;

    grouped.forEach((unitItems, subjectName) => {
      const subjCount = unitItems.reduce((s, u) => s + Number(u.note_count || 0), 0);
      const isSubjActive = activeFolderFilter.subject === subjectName && !activeFolderFilter.unit;
      html += `
        <div class="folder-pill ${isSubjActive ? "active" : ""}" data-filter-type="subject" data-subject="${escapeHtml(subjectName)}">
          <span>📁 ${escapeHtml(subjectName)}</span>
          <span class="folder-count">${subjCount}</span>
        </div>
      `;

      unitItems.forEach((u) => {
        const isUnitActive =
          activeFolderFilter.subject === u.subject && activeFolderFilter.unit === u.unit;
        html += `
          <div class="folder-pill folder-unit-pill ${isUnitActive ? "active" : ""}" data-filter-type="unit" data-subject="${escapeHtml(u.subject)}" data-unit="${escapeHtml(u.unit)}">
            <span>📄 ${escapeHtml(u.unit)}</span>
            <span class="folder-count">${Number(u.note_count || 0)}</span>
          </div>
        `;
      });
    });

    foldersList.innerHTML = html;

    foldersList.querySelectorAll(".folder-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        try {
          const type = pill.getAttribute("data-filter-type");
          if (type === "all") {
            activeFolderFilter = { subject: null, unit: null };
          } else if (type === "subject") {
            activeFolderFilter = {
              subject: pill.getAttribute("data-subject"),
              unit: null,
            };
          } else if (type === "unit") {
            activeFolderFilter = {
              subject: pill.getAttribute("data-subject"),
              unit: pill.getAttribute("data-unit"),
            };
          }
          renderFoldersList(folders);
          loadSavedNotes();
        } catch (err) {
          console.error("Folder filter click error:", err);
        }
      });
    });
  } catch (err) {
    console.error("renderFoldersList error:", err);
  }
}

async function loadFolders() {
  try {
    const res = await fetch(`${API_BASE}/folders`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const folders = Array.isArray(data.folders) ? data.folders : [];
    populateFolderDatalists(folders);
    renderFoldersList(folders);
  } catch (err) {
    console.error("loadFolders error:", err);
  }
}

addFolderBtn.addEventListener("click", async () => {
  try {
    const subject = folderSubjectInput.value.trim();
    const unit = folderUnitInput.value.trim() || "Unit 1";
    if (!subject) {
      statusText.textContent = "Folder add karne ke liye Subject name likhein.";
      return;
    }

    const res = await fetch(`${API_BASE}/folders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, unit }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    if (data.status === "error") throw new Error(data.message || "Folder error");

    folderSubjectInput.value = "";
    folderUnitInput.value = "";
    newFolderForm.classList.add("hidden");
    await loadFolders();
  } catch (err) {
    console.error("addFolderBtn click error:", err);
    statusText.textContent = `Folder add nahi ho paaya: ${err.message}`;
  }
});

function renderSavedNotesList(notes) {
  try {
    notesCountBadge.textContent = String(notes.length);
    if (!notes.length) {
      savedNotesList.innerHTML = `<div class="sidebar-empty">Koi saved note nahi mila.</div>`;
      return;
    }

    savedNotesList.innerHTML = notes
      .map((n) => {
        const isActive = activeNoteId === n.id;
        const dateStr = n.updated_at ? new Date(n.updated_at).toLocaleDateString() : "";
        return `
          <div class="saved-note-item ${isActive ? "active" : ""}" data-note-id="${n.id}">
            <div class="saved-note-top">
              <div class="saved-note-title">${escapeHtml(n.title || "Untitled Note")}</div>
              <button type="button" class="btn-delete-note" data-delete-id="${n.id}" title="Delete Note">🗑️</button>
            </div>
            <div class="saved-note-meta">
              <span class="saved-note-tag">${escapeHtml(n.subject)} • ${escapeHtml(n.unit)}</span>
              <span>${escapeHtml(dateStr)}</span>
            </div>
          </div>
        `;
      })
      .join("");

    savedNotesList.querySelectorAll(".saved-note-item").forEach((item) => {
      item.addEventListener("click", (e) => {
        try {
          if (e.target && e.target.closest(".btn-delete-note")) return;
          const id = Number(item.getAttribute("data-note-id"));
          if (id) loadNoteIntoWorkspace(id);
        } catch (err) {
          console.error("Saved note item click error:", err);
        }
      });
    });

    savedNotesList.querySelectorAll(".btn-delete-note").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        try {
          e.stopPropagation();
          const id = Number(btn.getAttribute("data-delete-id"));
          if (!id) return;
          if (!confirm("Kya aap is saved note ko delete karna chahte hain?")) return;

          const res = await fetch(`${API_BASE}/notes/${id}`, { method: "DELETE" });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          if (data.status === "error") throw new Error(data.message);

          if (activeNoteId === id) {
            activeNoteId = null;
            saveNoteBtn.textContent = "💾 Save Note";
          }
          await loadFolders();
          await loadSavedNotes();
        } catch (err) {
          console.error("Delete note error:", err);
          statusText.textContent = `Delete fail hua: ${err.message}`;
        }
      });
    });
  } catch (err) {
    console.error("renderSavedNotesList error:", err);
  }
}

async function loadSavedNotes() {
  try {
    const params = new URLSearchParams();
    if (activeFolderFilter.subject) params.set("subject", activeFolderFilter.subject);
    if (activeFolderFilter.unit) params.set("unit", activeFolderFilter.unit);
    const q = searchNotesInput.value.trim();
    if (q) params.set("q", q);

    const qs = params.toString();
    const url = qs ? `${API_BASE}/notes?${qs}` : `${API_BASE}/notes`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    const notes = Array.isArray(data.notes) ? data.notes : [];
    renderSavedNotesList(notes);
  } catch (err) {
    console.error("loadSavedNotes error:", err);
  }
}

async function loadNoteIntoWorkspace(noteId) {
  try {
    const res = await fetch(`${API_BASE}/notes/${noteId}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.status === "error" || !data.note) {
      throw new Error(data.message || "Note load nahi ho paaya");
    }

    const note = data.note;
    activeNoteId = note.id;
    activeSourceMeta = {
      sourceType: note.source_type || "image",
      sourceRef: note.source_ref || "",
    };
    noteTitleInput.value = note.title || "";
    noteSubjectInput.value = note.subject || "General";
    noteUnitInput.value = note.unit || "Unit 1";
    saveNoteBtn.textContent = "💾 Update Note";

    const hasExact = Boolean(note.exact_html && note.exact_html.trim()) ||
      (Array.isArray(note.exact_diagrams) && note.exact_diagrams.length > 0);
    const hasMindmap = Boolean(note.mindmap_html && note.mindmap_html.trim()) ||
      Boolean(note.mindmap_data);

    let restoredExactHtml = note.exact_html || "";
    const legacyDiagrams = Array.isArray(note.exact_diagrams) ? note.exact_diagrams : [];
    if (legacyDiagrams.length > 0 && !restoredExactHtml.includes("inline-diagram-card")) {
      const legacyHtml = legacyDiagrams
        .map((d) => buildInlineDiagramHtml(d.image_data_url, d.caption))
        .join("\n");
      restoredExactHtml = restoredExactHtml ? `${restoredExactHtml}\n${legacyHtml}` : legacyHtml;
    }

    tabState = createEmptyTabState();
    tabState.exact = {
      notesHtml: restoredExactHtml || DEFAULT_EMPTY_NOTES.exact,
      diagrams: [],
      hasVisual: false,
      hasContent: hasExact,
      statusMessage: hasExact ? "Saved Exact note loaded." : "",
    };
    tabState.mindmap = {
      notesHtml: note.mindmap_html || DEFAULT_EMPTY_NOTES.mindmap,
      visualHtml: "",
      mindmapData: note.mindmap_data || null,
      hasVisual: Boolean(note.mindmap_data),
      hasContent: hasMindmap,
      statusMessage: hasMindmap ? "Saved Mindmap note loaded." : "",
    };

    markModeReady("exact", hasExact);
    markModeReady("mindmap", hasMindmap);

    if (!tabState[selectedMode].hasContent) {
      selectedMode = hasExact ? "exact" : hasMindmap ? "mindmap" : "exact";
    }
    switchModeAndTab(selectedMode);
    await loadSavedNotes();
  } catch (err) {
    console.error("loadNoteIntoWorkspace error:", err);
    statusText.textContent = `Note open karne mein error: ${err.message}`;
  }
}

newNoteBtn.addEventListener("click", () => {
  try {
    activeNoteId = null;
    activeSourceMeta = { sourceType: "image", sourceRef: "" };
    pdfMeta = { totalPages: 0, isDigital: false };
    pdfRangeBar.classList.add("hidden");
    progressContainer.classList.add("hidden");
    tabState = createEmptyTabState();
    markModeReady("exact", false);
    markModeReady("mindmap", false);
    notesInput.value = "";
    noteTitleInput.value = "";
    noteSubjectInput.value = "";
    noteUnitInput.value = "";
    saveNoteBtn.textContent = "💾 Save Note";
    renderTabState(selectedMode);
    loadSavedNotes();
  } catch (err) {
    console.error("newNoteBtn click error:", err);
  }
});

searchNotesInput.addEventListener("input", () => {
  try {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
      try {
        loadSavedNotes();
      } catch (err) {
        console.error("Debounced search error:", err);
      }
    }, 280);
  } catch (err) {
    console.error("searchNotesInput error:", err);
  }
});

saveNoteBtn.addEventListener("click", async () => {
  try {
    saveCurrentTabNotes();
    autoSuggestTitle();

    const title = noteTitleInput.value.trim() || "Untitled Note";
    const subject = noteSubjectInput.value.trim() || "General";
    const unit = noteUnitInput.value.trim() || "Unit 1";

    const hasFiles = notesInput.files && notesInput.files.length > 0;
    const fileNames = hasFiles
      ? Array.from(notesInput.files).map((f) => f.name).join(", ")
      : activeSourceMeta.sourceRef || "";
    const detectedSourceType = hasFiles
      ? (hasPdfInFiles(notesInput.files) ? "pdf" : "image")
      : (activeSourceMeta.sourceType || "image");

    const payload = {
      title,
      subject,
      unit,
      source_type: detectedSourceType,
      source_ref: fileNames,
      exact_html: tabState.exact.hasContent ? tabState.exact.notesHtml : "",
      exact_diagrams: Array.isArray(tabState.exact.diagrams) ? tabState.exact.diagrams : [],
      mindmap_html: tabState.mindmap.hasContent ? tabState.mindmap.notesHtml : "",
      mindmap_data: tabState.mindmap.mindmapData || null,
    };

    saveNoteBtn.disabled = true;
    const isUpdate = Boolean(activeNoteId);
    const url = isUpdate ? `${API_BASE}/notes/${activeNoteId}` : `${API_BASE}/notes`;
    const method = isUpdate ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    if (data.status === "error") throw new Error(data.message || "Save failed");

    if (!isUpdate && data.id) {
      activeNoteId = data.id;
    }
    saveNoteBtn.textContent = "💾 Update Note";
    statusText.textContent = isUpdate ? "Note updated in library!" : "Note saved to library!";

    await loadFolders();
    await loadSavedNotes();
  } catch (err) {
    console.error("saveNoteBtn click error:", err);
    statusText.textContent = `Save fail hua: ${err.message}`;
  } finally {
    saveNoteBtn.disabled = false;
  }
});

function preparePrintHeader() {
  try {
    saveCurrentTabNotes();
    autoSuggestTitle();
    const title = noteTitleInput.value.trim() || "MockMind Study Note";
    const subject = noteSubjectInput.value.trim() || "General";
    const unit = noteUnitInput.value.trim() || "Unit 1";
    printTitle.textContent = title;
    printMeta.textContent = `${subject} • ${unit}`;

    if (selectedMode === "mindmap") {
      const canvas = visualSlot.querySelector(".mindmap-canvas");
      if (canvas) drawMindmapConnectors(canvas);
    }
  } catch (err) {
    console.error("preparePrintHeader error:", err);
  }
}

exportPdfBtn.addEventListener("click", () => {
  try {
    preparePrintHeader();
    window.print();
  } catch (err) {
    console.error("exportPdfBtn click error:", err);
  }
});

window.addEventListener("beforeprint", () => {
  try {
    preparePrintHeader();
  } catch (err) {
    console.error("beforeprint error:", err);
  }
});

// ===== PDF INFO & RANGE SELECTOR =====
notesInput.addEventListener("change", async () => {
  try {
    const files = notesInput.files;
    if (!files || files.length !== 1 || !hasPdfInFiles(files)) {
      pdfMeta = { totalPages: 0, isDigital: false };
      pdfRangeBar.classList.add("hidden");
      return;
    }

    pdfInfoBadge.textContent = "⏳ PDF pages check ho rahe hain...";
    pdfRangeBar.classList.remove("hidden");

    const fd = new FormData();
    fd.append("file", files[0]);

    const res = await fetch(`${API_BASE}/pdf-info`, { method: "POST", body: fd });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    if (data.status === "error") throw new Error(data.message || "PDF info error");

    const total = Number(data.total_pages || 1);
    pdfMeta = { totalPages: total, isDigital: Boolean(data.is_digital) };

    const typeLabel = pdfMeta.isDigital ? "Digital" : "Scanned";
    pdfInfoBadge.textContent = `📄 PDF detected: ${total} pages (${typeLabel})`;
    pdfStartPage.min = "1";
    pdfStartPage.max = String(total);
    pdfEndPage.min = "1";
    pdfEndPage.max = String(total);
    pdfStartPage.value = "1";
    pdfEndPage.value = String(total);
  } catch (err) {
    console.error("notesInput pdf-info error:", err);
    pdfInfoBadge.textContent = `⚠️ PDF info error: ${err.message}`;
  }
});

presetAllBtn.addEventListener("click", () => {
  try {
    if (!pdfMeta.totalPages) return;
    pdfStartPage.value = "1";
    pdfEndPage.value = String(pdfMeta.totalPages);
  } catch (err) {
    console.error("presetAllBtn error:", err);
  }
});

presetFirst15Btn.addEventListener("click", () => {
  try {
    if (!pdfMeta.totalPages) return;
    pdfStartPage.value = "1";
    pdfEndPage.value = String(Math.min(15, pdfMeta.totalPages));
  } catch (err) {
    console.error("presetFirst15Btn error:", err);
  }
});

presetNext15Btn.addEventListener("click", () => {
  try {
    if (!pdfMeta.totalPages) return;
    const currentEnd = parseInt(pdfEndPage.value, 10) || 0;
    const nextStart = Math.min(pdfMeta.totalPages, currentEnd + 1);
    const nextEnd = Math.min(pdfMeta.totalPages, nextStart + 14);
    pdfStartPage.value = String(nextStart);
    pdfEndPage.value = String(nextEnd);
  } catch (err) {
    console.error("presetNext15Btn error:", err);
  }
});

stopExtractBtn.addEventListener("click", () => {
  try {
    isCancelled = true;
    if (activeAbortController) {
      activeAbortController.abort();
    }
    progressText.textContent = "Stopping gracefully...";
  } catch (err) {
    console.error("stopExtractBtn error:", err);
  }
});

// ===== MAIN AI EXTRACTION (CHUNKED PDF + SMART FAST PATH + MINDMAP PARALLEL) =====
extractBtn.addEventListener("click", async () => {
  try {
    const files = notesInput.files;
    if (!files || files.length === 0) {
      statusText.textContent = "Pehle kam se kam ek photo ya PDF select karein.";
      return;
    }

    const targetMode = selectedMode;
    const targetState = tabState[targetMode];
    const startTime = Date.now();
    const isPdfUpload = hasPdfInFiles(files);
    const { startPage, endPage } = isPdfUpload ? getSelectedPageRange() : { startPage: 1, endPage: 0 };
    const selectedPageCount = isPdfUpload && endPage >= startPage ? endPage - startPage + 1 : 0;

    activeSourceMeta = {
      sourceType: isPdfUpload ? "pdf" : "image",
      sourceRef: Array.from(files).map((f) => f.name).join(", "),
    };
    extractBtn.disabled = true;

    let textSec = null;
    let visualSec = null;
    let visualDone = false;
    let pageCount = 0;
    let sampleNotice = "";

    const setTargetStatus = (msg) => {
      try {
        targetState.statusMessage = msg;
        if (selectedMode === targetMode) {
          statusText.textContent = msg;
        }
      } catch (err) {
        console.error("setTargetStatus error:", err);
      }
    };

    const setTargetNotes = (html, markContent = false) => {
      try {
        targetState.notesHtml = html;
        if (markContent) targetState.hasContent = true;
        if (selectedMode === targetMode) {
          notesDisplay.innerHTML = html;
        }
      } catch (err) {
        console.error("setTargetNotes error:", err);
      }
    };

    if (targetMode === "exact") {
      targetState.hasVisual = false;
      targetState.diagrams = [];
      if (selectedMode === "exact") {
        visualSlot.innerHTML = "";
        visualSlot.classList.add("hidden");
      }

      if (isPdfUpload && selectedPageCount > 5) {
        // CHUNKED LIVE EXECUTION (5 pages per chunk with AbortController)
        isCancelled = false;
        activeAbortController = new AbortController();

        targetState.notesHtml = "";
        targetState.hasContent = false;
        if (selectedMode === "exact") {
          notesDisplay.innerHTML = "";
        }

        progressContainer.classList.remove("hidden");
        progressFill.style.width = "0%";
        progressText.textContent = `Processing pages ${startPage}–${Math.min(endPage, startPage + 4)} of ${endPage} (0%)...`;
        setTargetStatus(`Chunked extraction started (pages ${startPage}–${endPage})...`);

        const CHUNK_SIZE = 5;
        let processedInChunks = 0;
        let totalChunkDiagrams = 0;

        try {
          for (let chunkStart = startPage; chunkStart <= endPage; chunkStart += CHUNK_SIZE) {
            if (isCancelled) break;

            const chunkEnd = Math.min(endPage, chunkStart + CHUNK_SIZE - 1);
            const pctBefore = Math.round((processedInChunks / selectedPageCount) * 100);
            progressFill.style.width = `${pctBefore}%`;
            progressText.textContent = `Processing pages ${chunkStart}–${chunkEnd} of ${endPage} (${pctBefore}%)...`;

            try {
              const res = await fetch(`${API_BASE}/extract-text`, {
                method: "POST",
                body: buildFormData(files, "exact", chunkStart, chunkEnd),
                signal: activeAbortController.signal,
              });
              if (!res.ok) throw new Error(`HTTP ${res.status}`);

              const data = await res.json();
              if (data.status === "error") {
                throw new Error(data.content_html || "Chunk extraction failed");
              }

              const chunkHtml = data.content_html || "";
              targetState.notesHtml += chunkHtml;
              targetState.hasContent = true;
              totalChunkDiagrams += Number(data.diagram_count || 0);
              if (selectedMode === "exact") {
                notesDisplay.insertAdjacentHTML("beforeend", chunkHtml);
                autoSuggestTitle();
              }
            } catch (chunkErr) {
              if (chunkErr.name === "AbortError" || isCancelled) {
                break;
              }
              console.error(`Chunk ${chunkStart}-${chunkEnd} error:`, chunkErr);
              const errNotice = `<div class="error-state" style="text-align:left;padding:10px 14px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;margin:10px 0;"><strong>Pages ${chunkStart}–${chunkEnd} Error:</strong> ${escapeHtml(chunkErr.message)}</div>`;
              targetState.notesHtml += errNotice;
              if (selectedMode === "exact") {
                notesDisplay.insertAdjacentHTML("beforeend", errNotice);
              }
            }

            processedInChunks += chunkEnd - chunkStart + 1;
            const pctAfter = Math.round((processedInChunks / selectedPageCount) * 100);
            progressFill.style.width = `${pctAfter}%`;

            if (chunkEnd < endPage && !isCancelled) {
              await sleepMs(800);
            }
          }
        } finally {
          activeAbortController = null;
          progressContainer.classList.add("hidden");
        }

        const totalSec = ((Date.now() - startTime) / 1000).toFixed(1);
        if (isCancelled) {
          setTargetStatus(`Stopped by user (${totalSec}s | ${processedInChunks} pages kept | ${totalChunkDiagrams} inline diagram(s))!`);
        } else {
          setTargetStatus(`Done (${totalSec}s | ${processedInChunks} pages processed | ${totalChunkDiagrams} inline diagram(s))!`);
        }
        markModeReady("exact", targetState.hasContent);
      } else {
        // Single call (images or PDF <= 5 pages)
        setTargetStatus(
          isPdfUpload
            ? "PDF pages convert aur read ho rahe hain..."
            : "Exact notes aur diagrams extract ho rahe hain..."
        );
        setTargetNotes('<div class="loading">Notes read ho rahe hain...</div>', false);

        let diagramCount = 0;
        try {
          const res = await fetch(`${API_BASE}/extract-text`, {
            method: "POST",
            body: buildFormData(files, "exact", startPage, endPage),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);

          const data = await res.json();
          textSec = ((Date.now() - startTime) / 1000).toFixed(1);
          pageCount = Number(data.page_count || 0);
          diagramCount = Number(data.diagram_count || 0);

          if (data.status === "error") {
            setTargetNotes(data.content_html || '<div class="error-state">Text extraction fail hua.</div>', false);
          } else {
            setTargetNotes(data.content_html, true);
            if (selectedMode === "exact") {
              visualSlot.innerHTML = "";
              visualSlot.classList.add("hidden");
              autoSuggestTitle();
            }
          }
        } catch (err) {
          console.error("Exact single-call extraction error:", err);
          setTargetNotes(`<div class="error-state">Text load nahi ho paaya: ${escapeHtml(err.message)}</div>`, false);
        }

        const totalSec = ((Date.now() - startTime) / 1000).toFixed(1);
        const pageInfo = pageCount > 0 ? ` | ${pageCount} ${pageCount === 1 ? "page" : "pages"} processed` : "";
        const diagramInfo = diagramCount > 0 ? ` | ${diagramCount} inline diagram(s)` : " | No diagram detected";
        setTargetStatus(`Done (${totalSec}s${pageInfo}${diagramInfo})!`);
        markModeReady("exact", targetState.hasContent);
      }
    } else {
      targetState.hasVisual = false;
      targetState.mindmapData = null;
      targetState.visualHtml = "";

      setTargetStatus(
        isPdfUpload
          ? "PDF pages read ho rahe hain (aur mindmap background mein ban raha hai)..."
          : "Notes extract ho rahe hain (aur mindmap background mein ban raha hai)..."
      );
      if (selectedMode === "mindmap") {
        visualSlot.classList.remove("hidden");
        visualSlot.innerHTML = `
          <div class="visual-loader">
            ⏳ Visual Mindmap ban raha hai...
            <span>Tab tak niche notes kuch hi seconds mein load ho jayenge</span>
          </div>
        `;
      }
      setTargetNotes('<div class="loading">Notes read ho rahe hain...</div>', false);

      const textPromise = (async () => {
        try {
          const res = await fetch(`${API_BASE}/extract-text`, {
            method: "POST",
            body: buildFormData(files, "mindmap", startPage, endPage),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);

          const data = await res.json();
          textSec = ((Date.now() - startTime) / 1000).toFixed(1);
          pageCount = Number(data.page_count || 0);
          if (data.was_sampled && data.sample_notice) {
            sampleNotice = data.sample_notice;
          }

          if (data.status === "error") {
            setTargetNotes(data.content_html || '<div class="error-state">Text extraction fail hua.</div>', false);
          } else {
            setTargetNotes(data.content_html, true);
            if (selectedMode === "mindmap") autoSuggestTitle();
          }

          if (!visualDone) {
            setTargetStatus(`Notes ready (${textSec}s)! Visual mindmap background mein ban raha hai...`);
          }
        } catch (err) {
          console.error("Call 1 (Mindmap Text) error:", err);
          setTargetNotes(`<div class="error-state">Text load nahi ho paaya: ${escapeHtml(err.message)}</div>`, false);
        }
      })();

      const visualPromise = (async () => {
        try {
          const res = await fetch(`${API_BASE}/generate-visual`, {
            method: "POST",
            body: buildFormData(files, "mindmap", startPage, endPage),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);

          const data = await res.json();
          visualSec = ((Date.now() - startTime) / 1000).toFixed(1);
          visualDone = true;

          if (data.status === "error") {
            const errHtml = `<div class="visual-error">Visual generate nahi ho paaya: ${escapeHtml(data.message)}</div>`;
            targetState.hasVisual = true;
            targetState.mindmapData = null;
            targetState.visualHtml = errHtml;
            if (selectedMode === "mindmap") {
              visualSlot.innerHTML = errHtml;
              visualSlot.classList.remove("hidden");
            }
            return;
          }

          if (data.visual_type === "mindmap_json" && data.has_visual && data.data) {
            if (data.data._sample_notice && !sampleNotice) {
              sampleNotice = data.data._sample_notice;
            }
            targetState.hasVisual = true;
            targetState.hasContent = true;
            targetState.mindmapData = data.data;
            targetState.visualHtml = "";
            if (selectedMode === "mindmap") {
              renderMindmapFromJson(data.data);
              autoSuggestTitle();
            }
          } else {
            targetState.hasVisual = false;
            targetState.mindmapData = null;
            targetState.visualHtml = "";
            if (selectedMode === "mindmap") {
              visualSlot.innerHTML = "";
              visualSlot.classList.add("hidden");
            }
          }
        } catch (err) {
          visualDone = true;
          console.error("Call 2 (Mindmap Visual) error:", err);
          const errHtml = `<div class="visual-error">Visual load nahi ho paaya: ${escapeHtml(err.message)}</div>`;
          targetState.hasVisual = true;
          targetState.mindmapData = null;
          targetState.visualHtml = errHtml;
          if (selectedMode === "mindmap") {
            visualSlot.innerHTML = errHtml;
            visualSlot.classList.remove("hidden");
          }
        }
      })();

      await Promise.allSettled([textPromise, visualPromise]);

      const totalSec = ((Date.now() - startTime) / 1000).toFixed(1);
      const pageInfo = pageCount > 0 ? ` | ${pageCount} ${pageCount === 1 ? "page" : "pages"} processed` : "";
      const timingDetails = textSec ? ` | Notes: ${textSec}s` : "";
      const visualDetails = visualSec ? ` • Mindmap: ${visualSec}s` : "";
      const noticePart = sampleNotice ? ` ${sampleNotice}` : "";
      setTargetStatus(`Done (${totalSec}s${pageInfo}${timingDetails}${visualDetails})!${noticePart}`);
      markModeReady("mindmap", targetState.hasContent);
    }
  } catch (error) {
    console.error("Unexpected frontend error:", error);
    statusText.textContent = "Error aaya — check karein ki Python server chal raha hai ya nahi.";
  } finally {
    extractBtn.disabled = false;
  }
});

// Load folders and saved notes automatically on page open
document.addEventListener("DOMContentLoaded", () => {
  try {
    loadFolders();
    loadSavedNotes();
  } catch (err) {
    console.error("DOMContentLoaded init error:", err);
  }
});
