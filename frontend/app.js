const API_BASE = "http://127.0.0.1:8000";

// View Containers
const extractorView = document.getElementById("extractorView");
const savedNoteView = document.getElementById("savedNoteView");

// Extractor DOM Elements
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

// Sidebar & Library Elements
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

// Extractor Save/Export Toolbar
const noteTitleInput = document.getElementById("noteTitleInput");
const noteSubjectInput = document.getElementById("noteSubjectInput");
const noteUnitInput = document.getElementById("noteUnitInput");
const subjectDatalist = document.getElementById("subjectDatalist");
const unitDatalist = document.getElementById("unitDatalist");
const saveNoteBtn = document.getElementById("saveNoteBtn");
const exportPdfBtn = document.getElementById("exportPdfBtn");

// Source Switcher, Universal Upload Hub & YouTube Elements
const sourceTabs = document.querySelectorAll(".source-tab");
const mediaCatPills = document.querySelectorAll(".media-cat-pill");
const universalDropzone = document.getElementById("universalDropzone");
const dropzoneIcon = document.getElementById("dropzoneIcon");
const dropzoneTitle = document.getElementById("dropzoneTitle");
const dropzoneFormats = document.getElementById("dropzoneFormats");
const browseFileBtn = document.getElementById("browseFileBtn");
const uploadWarningBanner = document.getElementById("uploadWarningBanner");
const selectedFileCard = document.getElementById("selectedFileCard");
const selectedFileIcon = document.getElementById("selectedFileIcon");
const selectedFileName = document.getElementById("selectedFileName");
const selectedFileSize = document.getElementById("selectedFileSize");
const removeSelectedFileBtn = document.getElementById("removeSelectedFileBtn");
const selectedMediaPreview = document.getElementById("selectedMediaPreview");
const youtubeOptionalToggleRow = document.getElementById("youtubeOptionalToggleRow");
const toggleYoutubeLinkBtn = document.getElementById("toggleYoutubeLinkBtn");
const stepProgressBar = document.getElementById("stepProgressBar");
const activeMediaPlayerSlot = document.getElementById("activeMediaPlayerSlot");
const draftStatusPill = document.getElementById("draftStatusPill");
const streamProgressStrip = document.getElementById("streamProgressStrip");
const streamStatusText = document.getElementById("streamStatusText");
const streamMetaPill = document.getElementById("streamMetaPill");
const streamStopBtn = document.getElementById("streamStopBtn");
const streamProgressFill = document.getElementById("streamProgressFill");
const streamStallBanner = document.getElementById("streamStallBanner");
const stallKeepWaitingBtn = document.getElementById("stallKeepWaitingBtn");
const stallStopBtn = document.getElementById("stallStopBtn");

const fileSourcePanel = document.getElementById("fileSourcePanel");
const youtubeSourcePanel = document.getElementById("youtubeSourcePanel");
const youtubeUrlInput = document.getElementById("youtubeUrlInput");
const fetchYtInfoBtn = document.getElementById("fetchYtInfoBtn");
const ytLanguageSelect = document.getElementById("ytLanguageSelect");
const ytPreviewCard = document.getElementById("ytPreviewCard");
const ytThumbImg = document.getElementById("ytThumbImg");
const ytVideoTitle = document.getElementById("ytVideoTitle");
const ytVideoMeta = document.getElementById("ytVideoMeta");
const ytCaptionStatus = document.getElementById("ytCaptionStatus");
const toggleManualTranscriptBtn = document.getElementById("toggleManualTranscriptBtn");
const ytManualTranscriptBox = document.getElementById("ytManualTranscriptBox");
const ytManualTranscript = document.getElementById("ytManualTranscript");

// Saved Note View Elements
const backToExtractorBtn = document.getElementById("backToExtractorBtn");
const savedNoteSourceBadge = document.getElementById("savedNoteSourceBadge");
const savedNoteWatchLink = document.getElementById("savedNoteWatchLink");
const savedNoteTimestamp = document.getElementById("savedNoteTimestamp");
const savedNoteTitle = document.getElementById("savedNoteTitle");
const savedNoteSubject = document.getElementById("savedNoteSubject");
const savedNoteUnit = document.getElementById("savedNoteUnit");
const updateSavedNoteBtn = document.getElementById("updateSavedNoteBtn");
const exportSavedPdfBtn = document.getElementById("exportSavedPdfBtn");
const deleteSavedNoteBtn = document.getElementById("deleteSavedNoteBtn");
const savedNoteStatusText = document.getElementById("savedNoteStatusText");
const savedModeTabs = document.querySelectorAll(".saved-mode-tab");
const savedVisualSlot = document.getElementById("savedVisualSlot");
const savedNotesDisplay = document.getElementById("savedNotesDisplay");

// Print Header
const printTitle = document.getElementById("printTitle");
const printMeta = document.getElementById("printMeta");

let selectedMode = "exact";
let activeSidebarNoteId = null;
let activeFolderFilter = { subject: null, unit: null };
let searchDebounceTimer = null;
let activeSourceMeta = { sourceType: "image", sourceRef: "" };
let pdfMeta = { totalPages: 0, isDigital: false };
let activeAbortController = null;
let isCancelled = false;
let activeInputSource = "file";
let activeMediaCategory = "all";
let selectedUploadFiles = [];
let selectedPreviewBlobUrl = null;
let activeMediaBlobUrl = null;
let isCurrentDraftSaved = false;
let isSavingDraft = false;
let activeStreamAbortController = null;
let streamStallTimer = null;
let currentDraft = null;
let currentYoutubeMeta = { url: "", videoId: "", title: "", thumbnailUrl: "", transcriptAvailable: true };
let ytInfoDebounceTimer = null;

const MEDIA_CATEGORIES = {
  all: {
    accept: ".pdf,.docx,.pptx,.txt,.md,.png,.jpg,.jpeg,.webp,.mp4,.webm,.mov,.mkv,.avi,.mp3,.wav,.m4a,.ogg,.flac,.aac",
    icon: "📂",
    title: "Drag & drop any study file here",
    formats: "PDF, DOCX, PPTX, TXT, MD • PNG, JPG, WEBP • MP4, WebM, MOV • MP3, WAV, M4A",
    showYoutubeToggle: true,
  },
  docs: {
    accept: ".pdf,.docx,.pptx,.txt,.md",
    icon: "📄",
    title: "Drag & drop a document here",
    formats: "Accepted: PDF, DOCX, PPTX, TXT, MD",
    showYoutubeToggle: false,
  },
  images: {
    accept: ".png,.jpg,.jpeg,.webp",
    icon: "🖼️",
    title: "Drag & drop study images here",
    formats: "Accepted: PNG, JPG, JPEG, WEBP",
    showYoutubeToggle: false,
  },
  video: {
    accept: ".mp4,.webm,.mov,.mkv,.avi",
    icon: "🎬",
    title: "Drag & drop a lecture video here",
    formats: "Accepted: MP4, WebM, MOV, MKV, AVI",
    showYoutubeToggle: true,
  },
  audio: {
    accept: ".mp3,.wav,.m4a,.ogg,.flac,.aac",
    icon: "🎧",
    title: "Drag & drop an audio lecture here",
    formats: "Accepted: MP3, WAV, M4A, OGG, FLAC, AAC",
    showYoutubeToggle: false,
  },
};

const EXT_CATEGORY_MAP = {
  ".pdf": "pdf",
  ".docx": "docx",
  ".pptx": "pptx",
  ".txt": "txt",
  ".md": "md",
  ".png": "image",
  ".jpg": "image",
  ".jpeg": "image",
  ".webp": "image",
  ".mp4": "video",
  ".webm": "video",
  ".mov": "video",
  ".mkv": "video",
  ".avi": "video",
  ".mp3": "audio",
  ".wav": "audio",
  ".m4a": "audio",
  ".ogg": "audio",
  ".flac": "audio",
  ".aac": "audio",
};

function getFileExtension(filename) {
  try {
    const name = String(filename || "").trim().toLowerCase();
    const dotIdx = name.lastIndexOf(".");
    return dotIdx >= 0 ? name.slice(dotIdx) : "";
  } catch (err) {
    return "";
  }
}

function formatBytesReadable(bytes) {
  try {
    const b = Number(bytes || 0);
    if (b < 1024) return `${b} B`;
    const kb = b / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(2)} MB`;
  } catch (err) {
    return "0 KB";
  }
}

function getSourceBadgeInfo(sourceType) {
  try {
    const t = String(sourceType || "image").toLowerCase();
    const map = {
      pdf: { icon: "📄", label: "PDF" },
      docx: { icon: "📝", label: "DOCX" },
      pptx: { icon: "📊", label: "PPTX" },
      txt: { icon: "📃", label: "TXT" },
      md: { icon: "📋", label: "MD" },
      image: { icon: "🖼️", label: "Image" },
      video: { icon: "🎬", label: "Video" },
      audio: { icon: "🎧", label: "Audio" },
      youtube: { icon: "▶️", label: "YouTube" },
    };
    return map[t] || { icon: "📄", label: t.toUpperCase() };
  } catch (err) {
    return { icon: "📄", label: "FILE" };
  }
}

function revokeSelectedPreviewUrl() {
  try {
    if (selectedPreviewBlobUrl) {
      URL.revokeObjectURL(selectedPreviewBlobUrl);
      selectedPreviewBlobUrl = null;
    }
  } catch (err) {
    console.error("revokeSelectedPreviewUrl error:", err);
  }
}

function revokeActiveMediaBlobUrl() {
  try {
    if (activeMediaBlobUrl) {
      URL.revokeObjectURL(activeMediaBlobUrl);
      activeMediaBlobUrl = null;
    }
    if (activeMediaPlayerSlot) {
      activeMediaPlayerSlot.innerHTML = "";
      activeMediaPlayerSlot.classList.add("hidden");
    }
  } catch (err) {
    console.error("revokeActiveMediaBlobUrl error:", err);
  }
}

function showUploadWarning(msg) {
  try {
    if (!uploadWarningBanner) return;
    if (!msg) {
      uploadWarningBanner.textContent = "";
      uploadWarningBanner.classList.add("hidden");
      return;
    }
    uploadWarningBanner.textContent = msg;
    uploadWarningBanner.classList.remove("hidden");
  } catch (err) {
    console.error("showUploadWarning error:", err);
  }
}

function setStepProgress(activeStep) {
  try {
    if (!stepProgressBar) return;
    if (!activeStep) {
      stepProgressBar.classList.add("hidden");
      stepProgressBar.querySelectorAll(".step-dot").forEach((dot) => {
        dot.classList.remove("active", "done");
      });
      return;
    }
    const order = ["upload", "process", "extract"];
    const activeIdx = order.indexOf(activeStep);
    stepProgressBar.classList.remove("hidden");
    stepProgressBar.querySelectorAll(".step-dot").forEach((dot) => {
      const step = dot.getAttribute("data-step");
      const idx = order.indexOf(step);
      dot.classList.toggle("done", idx >= 0 && idx < activeIdx);
      dot.classList.toggle("active", idx === activeIdx);
    });
  } catch (err) {
    console.error("setStepProgress error:", err);
  }
}

function clearStreamStallGuard() {
  try {
    if (streamStallTimer) {
      clearTimeout(streamStallTimer);
      streamStallTimer = null;
    }
    if (streamStallBanner) {
      streamStallBanner.classList.add("hidden");
    }
  } catch (err) {
    console.error("clearStreamStallGuard error:", err);
  }
}

function armStreamStallGuard() {
  try {
    clearStreamStallGuard();
    streamStallTimer = setTimeout(() => {
      try {
        if (streamStallBanner && activeStreamAbortController) {
          streamStallBanner.classList.remove("hidden");
        }
      } catch (innerErr) {
        console.error("streamStallTimer callback error:", innerErr);
      }
    }, 180000);
  } catch (err) {
    console.error("armStreamStallGuard error:", err);
  }
}

if (stallKeepWaitingBtn) {
  stallKeepWaitingBtn.addEventListener("click", () => {
    try {
      armStreamStallGuard();
    } catch (err) {
      console.error("stallKeepWaitingBtn click error:", err);
    }
  });
}

if (stallStopBtn) {
  stallStopBtn.addEventListener("click", () => {
    try {
      clearStreamStallGuard();
      if (activeStreamAbortController) {
        activeStreamAbortController.abort();
      }
    } catch (err) {
      console.error("stallStopBtn click error:", err);
    }
  });
}

function resetStreamProgressStrip() {
  try {
    clearStreamStallGuard();
    if (streamProgressStrip) streamProgressStrip.classList.add("hidden");
    if (streamStatusText) streamStatusText.textContent = "Reading document...";
    if (streamMetaPill) {
      streamMetaPill.textContent = "";
      streamMetaPill.classList.add("hidden");
    }
    if (streamProgressFill) streamProgressFill.style.width = "0%";
    if (streamStopBtn) streamStopBtn.classList.remove("hidden");
  } catch (err) {
    console.error("resetStreamProgressStrip error:", err);
  }
}

if (streamStopBtn) {
  streamStopBtn.addEventListener("click", () => {
    try {
      if (activeStreamAbortController) {
        activeStreamAbortController.abort();
      }
      if (streamStatusText) streamStatusText.textContent = "Stopping...";
    } catch (err) {
      console.error("streamStopBtn click error:", err);
    }
  });
}

function setDraftStatus(state) {
  try {
    if (state === "unsaved") {
      isCurrentDraftSaved = false;
      if (draftStatusPill) {
        draftStatusPill.textContent = "Unsaved Draft";
        draftStatusPill.className = "draft-status-pill unsaved";
      }
      if (saveNoteBtn) {
        saveNoteBtn.textContent = "💾 Save to Notes";
        saveNoteBtn.disabled = false;
      }
    } else if (state === "saved") {
      isCurrentDraftSaved = true;
      if (draftStatusPill) {
        draftStatusPill.textContent = "Saved";
        draftStatusPill.className = "draft-status-pill saved";
      }
      if (saveNoteBtn) {
        saveNoteBtn.textContent = "Saved ✓";
        saveNoteBtn.disabled = true;
      }
    } else {
      isCurrentDraftSaved = false;
      if (draftStatusPill) {
        draftStatusPill.textContent = "Unsaved Draft";
        draftStatusPill.className = "draft-status-pill hidden";
      }
      if (saveNoteBtn) {
        saveNoteBtn.textContent = "💾 Save to Notes";
        saveNoteBtn.disabled = false;
      }
    }
  } catch (err) {
    console.error("setDraftStatus error:", err);
  }
}

function formatMediaCountLabel(data) {
  try {
    if (!data || typeof data !== "object") return "";
    const srcType = String(data.source_type || "").toLowerCase();
    const count = Number(data.page_count || 0);
    const wordCount = Number(data.word_count || 0);
    const unitLabel = String(data.unit_label || "").trim();

    if (srcType === "video") return unitLabel || "Video";
    if (srcType === "audio") return unitLabel || "Audio";
    if (srcType === "image") return "1 image";
    if (srcType === "pptx") {
      const slideStr = `${count} ${count === 1 ? "slide" : "slides"}`;
      return wordCount > 0 ? `${slideStr} • ${wordCount.toLocaleString()} words` : slideStr;
    }
    if (count > 0) {
      const prefix = data.is_estimated ? "~" : "";
      const pageStr = `${prefix}${count} ${count === 1 ? "page" : "pages"}`;
      return wordCount > 0 ? `${pageStr} • ${wordCount.toLocaleString()} words` : pageStr;
    }
    return "";
  } catch (err) {
    console.error("formatMediaCountLabel error:", err);
    return "";
  }
}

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
  savedExact: `
    <div class="empty-state">
      <span class="icon">📝</span>
      <p>Is saved note mein Exact Notes save nahi hain.</p>
    </div>
  `,
  savedMindmap: `
    <div class="empty-state">
      <span class="icon">🧠</span>
      <p>Is saved note mein Mindmap & Summary save nahi hain.</p>
    </div>
  `,
};

function createEmptyExtractorState() {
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
    console.error("createEmptyExtractorState error:", err);
    return { exact: {}, mindmap: {} };
  }
}

function createEmptySavedNoteState() {
  try {
    return {
      noteId: null,
      sourceType: "image",
      sourceRef: "",
      updatedAt: "",
      activeMode: "exact",
      exact: {
        notesHtml: DEFAULT_EMPTY_NOTES.savedExact,
        diagrams: [],
        hasContent: false,
      },
      mindmap: {
        notesHtml: DEFAULT_EMPTY_NOTES.savedMindmap,
        mindmapData: null,
        hasVisual: false,
        hasContent: false,
      },
    };
  } catch (err) {
    console.error("createEmptySavedNoteState error:", err);
    return { noteId: null, activeMode: "exact", exact: {}, mindmap: {} };
  }
}

let extractorState = createEmptyExtractorState();
let savedNoteState = createEmptySavedNoteState();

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
function resolveStaticMediaUrls(htmlStr) {
  try {
    if (!htmlStr || typeof htmlStr !== "string") return htmlStr || "";
    return htmlStr.replace(/src=(["'])\/static\//gi, `src=$1${API_BASE}/static/`);
  } catch (err) {
    console.error("resolveStaticMediaUrls error:", err);
    return htmlStr || "";
  }
}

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

function sanitizeFilename(name, fallback = "vidyasetuai-export") {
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

function saveNotesFromElement(displayEl, stateObj, modeKey) {
  try {
    if (!displayEl || !stateObj || !stateObj[modeKey]) return;
    const isEmptyOrLoading =
      Boolean(displayEl.querySelector(".empty-state")) ||
      Boolean(displayEl.querySelector(".loading"));
    if (isEmptyOrLoading) return;

    const currentHtml = displayEl.innerHTML;
    stateObj[modeKey].notesHtml = currentHtml;
    if (currentHtml && currentHtml.trim()) {
      stateObj[modeKey].hasContent = true;
    }
  } catch (err) {
    console.error("saveNotesFromElement error:", err);
  }
}

function saveCurrentTabNotes() {
  try {
    saveNotesFromElement(notesDisplay, extractorState, selectedMode);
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

function markSavedTabReady(mode, isReady = true) {
  try {
    const tab = document.querySelector(`.saved-mode-tab[data-saved-mode="${mode}"]`);
    if (!tab) return;
    const badge = tab.querySelector(".saved-tab-badge");
    if (badge) {
      badge.classList.toggle("hidden", !isReady);
    }
  } catch (err) {
    console.error("markSavedTabReady error:", err);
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

    if (extractorState.mindmap.mindmapData && extractorState.mindmap.mindmapData.center) {
      noteTitleInput.value = String(extractorState.mindmap.mindmapData.center).trim().slice(0, 80);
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

function renderExtractorState(mode) {
  try {
    const state = extractorState[mode];
    if (!state) return;

    notesDisplay.innerHTML = state.notesHtml || DEFAULT_EMPTY_NOTES[mode];
    statusText.textContent = state.statusMessage || "";

    if (mode === "exact") {
      visualSlot.innerHTML = "";
      visualSlot.classList.add("hidden");
    } else if (mode === "mindmap") {
      if (state.hasVisual && state.mindmapData) {
        renderMindmapFromJson(state.mindmapData, visualSlot);
      } else if (state.hasVisual && state.visualHtml) {
        visualSlot.innerHTML = state.visualHtml;
        visualSlot.classList.remove("hidden");
      } else {
        visualSlot.innerHTML = "";
        visualSlot.classList.add("hidden");
      }
    }
  } catch (err) {
    console.error("renderExtractorState error:", err);
  }
}

function switchExtractorMode(targetMode) {
  try {
    if (!targetMode || !extractorState[targetMode]) return;

    if (targetMode !== selectedMode) {
      saveCurrentTabNotes();
      selectedMode = targetMode;
    }

    modeCards.forEach((c) => {
      const isMatch = c.getAttribute("data-mode") === selectedMode;
      c.classList.toggle("active", isMatch);
    });

    renderExtractorState(selectedMode);
  } catch (err) {
    console.error("switchExtractorMode error:", err);
  }
}

// Top 2 mode cards act as persistent tabs for Extractor View
modeCards.forEach((card) => {
  card.addEventListener("click", () => {
    try {
      const targetMode = card.getAttribute("data-mode") || "exact";
      switchExtractorMode(targetMode);
    } catch (err) {
      console.error("Mode card click error:", err);
    }
  });
});

// Generic delegated handlers for both #notesDisplay and #savedNotesDisplay
function attachNotesDelegatedHandlers(displayEl, getTargetContextFn) {
  try {
    if (!displayEl) return;

    displayEl.addEventListener("input", () => {
      try {
        const ctx = getTargetContextFn();
        saveNotesFromElement(displayEl, ctx.stateObj, ctx.modeKey);
        if (displayEl === notesDisplay && isCurrentDraftSaved) {
          setDraftStatus("unsaved");
        }
      } catch (err) {
        console.error("Display input sync error:", err);
      }
    });

    displayEl.addEventListener("click", (e) => {
      try {
        const tsLink = e.target && e.target.closest("a.yt-timestamp");
        if (tsLink && tsLink.href) {
          e.preventDefault();
          window.open(tsLink.href, "_blank", "noopener,noreferrer");
          return;
        }

        const mediaTsBtn = e.target && e.target.closest(".media-timestamp");
        if (mediaTsBtn) {
          e.preventDefault();
          if (mediaTsBtn.classList.contains("readonly") || displayEl === savedNotesDisplay) {
            return;
          }
          const targetSec = Number(mediaTsBtn.getAttribute("data-seconds") || 0);
          const player = activeMediaPlayerSlot
            ? activeMediaPlayerSlot.querySelector("video, audio")
            : null;
          if (player && Number.isFinite(targetSec)) {
            player.currentTime = Math.max(0, targetSec);
            const playPromise = player.play();
            if (playPromise && typeof playPromise.catch === "function") {
              playPromise.catch(() => {});
            }
          }
          return;
        }

        const dlBtn = e.target && e.target.closest(".inline-diagram-download-btn");
        if (dlBtn) {
          e.preventDefault();
          const card = dlBtn.closest(".inline-diagram-card");
          if (!card) return;
          const img = card.querySelector("img.inline-diagram-img");
          if (!img || !img.src) return;
          const caption = dlBtn.getAttribute("data-caption") || "extracted-diagram";
          downloadDataUrl(img.src, `${sanitizeFilename(caption, "diagram")}.png`);
          return;
        }

        const removeBtn = e.target && e.target.closest(".placeholder-remove-btn");
        if (removeBtn) {
          e.preventDefault();
          const placeholderCard = removeBtn.closest(".inline-placeholder-card");
          if (!placeholderCard) return;
          placeholderCard.remove();
          const ctx = getTargetContextFn();
          saveNotesFromElement(displayEl, ctx.stateObj, ctx.modeKey);
          return;
        }

        const replaceBtn = e.target && e.target.closest(".placeholder-replace-btn");
        if (replaceBtn) {
          e.preventDefault();
          const placeholderCard = replaceBtn.closest(".inline-placeholder-card");
          if (!placeholderCard) return;

          const titleEl = placeholderCard.querySelector(".placeholder-title");
          const caption = (titleEl && titleEl.textContent.trim()) || "Uploaded Image";

          const fileInput = document.createElement("input");
          fileInput.type = "file";
          fileInput.accept = "image/*";
          fileInput.style.display = "none";

          fileInput.addEventListener("change", () => {
            try {
              const file = fileInput.files && fileInput.files[0];
              if (!file) return;

              const reader = new FileReader();
              reader.onload = () => {
                try {
                  if (!reader.result || !placeholderCard.isConnected) return;
                  placeholderCard.outerHTML = buildInlineDiagramHtml(String(reader.result), caption);
                  const ctx = getTargetContextFn();
                  saveNotesFromElement(displayEl, ctx.stateObj, ctx.modeKey);
                } catch (loadErr) {
                  console.error("Placeholder FileReader onload error:", loadErr);
                }
              };
              reader.onerror = () => {
                console.error("Placeholder FileReader error");
              };
              reader.readAsDataURL(file);
            } catch (changeErr) {
              console.error("Placeholder fileInput change error:", changeErr);
            } finally {
              if (fileInput.parentNode) fileInput.parentNode.removeChild(fileInput);
            }
          });

          document.body.appendChild(fileInput);
          fileInput.click();
        }
      } catch (err) {
        console.error("Delegated notes click error:", err);
      }
    });
  } catch (err) {
    console.error("attachNotesDelegatedHandlers error:", err);
  }
}

attachNotesDelegatedHandlers(notesDisplay, () => ({
  stateObj: extractorState,
  modeKey: selectedMode,
}));

attachNotesDelegatedHandlers(savedNotesDisplay, () => ({
  stateObj: savedNoteState,
  modeKey: savedNoteState.activeMode,
}));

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

function redrawVisibleMindmapConnectors() {
  try {
    const isSavedVisible = !savedNoteView.classList.contains("hidden");
    const targetSlot = isSavedVisible ? savedVisualSlot : visualSlot;
    if (!targetSlot || targetSlot.classList.contains("hidden")) return;
    const canvas = targetSlot.querySelector(".mindmap-canvas");
    if (canvas) {
      requestAnimationFrame(() => drawMindmapConnectors(canvas));
    }
  } catch (err) {
    console.error("redrawVisibleMindmapConnectors error:", err);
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

function renderMindmapFromJson(data, targetSlotEl = visualSlot) {
  try {
    if (!targetSlotEl) return;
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

    targetSlotEl.innerHTML = `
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
    targetSlotEl.classList.remove("hidden");

    const dlBtn = targetSlotEl.querySelector(".mindmap-download-btn");
    if (dlBtn) {
      dlBtn.addEventListener("click", () => {
        try {
          downloadMindmapPng(data);
        } catch (err) {
          console.error("Mindmap download click error:", err);
        }
      });
    }

    const canvas = targetSlotEl.querySelector(".mindmap-canvas");
    requestAnimationFrame(() => drawMindmapConnectors(canvas));
  } catch (err) {
    console.error("renderMindmapFromJson error:", err);
    if (targetSlotEl) {
      targetSlotEl.innerHTML = `<div class="visual-error">Mindmap render karne mein error aaya: ${escapeHtml(err.message)}</div>`;
      targetSlotEl.classList.remove("hidden");
    }
  }
}

window.addEventListener("resize", () => {
  try {
    redrawVisibleMindmapConnectors();
  } catch (err) {
    console.error("Resize connector redraw error:", err);
  }
});

// ===== VIEW NAVIGATION & DEDICATED SAVED NOTE VIEW =====
function showExtractorView() {
  try {
    savedNoteView.classList.add("hidden");
    extractorView.classList.remove("hidden");
    activeSidebarNoteId = null;
    savedNotesList.querySelectorAll(".saved-note-item").forEach((el) => {
      el.classList.remove("active");
    });
    redrawVisibleMindmapConnectors();
  } catch (err) {
    console.error("showExtractorView error:", err);
  }
}

function showSavedNoteView() {
  try {
    extractorView.classList.add("hidden");
    savedNoteView.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (err) {
    console.error("showSavedNoteView error:", err);
  }
}

function renderSavedNoteTab(mode) {
  try {
    const state = savedNoteState[mode];
    if (!state) return;

    if (mode === "exact") {
      savedVisualSlot.innerHTML = "";
      savedVisualSlot.classList.add("hidden");
      savedNotesDisplay.innerHTML = state.notesHtml || DEFAULT_EMPTY_NOTES.savedExact;
    } else if (mode === "mindmap") {
      savedNotesDisplay.innerHTML = state.notesHtml || DEFAULT_EMPTY_NOTES.savedMindmap;
      if (state.hasVisual && state.mindmapData) {
        renderMindmapFromJson(state.mindmapData, savedVisualSlot);
      } else {
        savedVisualSlot.innerHTML = "";
        savedVisualSlot.classList.add("hidden");
      }
    }
  } catch (err) {
    console.error("renderSavedNoteTab error:", err);
  }
}

function switchSavedNoteMode(targetMode) {
  try {
    if (!targetMode || !savedNoteState[targetMode]) return;

    if (targetMode !== savedNoteState.activeMode) {
      saveNotesFromElement(savedNotesDisplay, savedNoteState, savedNoteState.activeMode);
      savedNoteState.activeMode = targetMode;
    }

    savedModeTabs.forEach((tab) => {
      const isMatch = tab.getAttribute("data-saved-mode") === savedNoteState.activeMode;
      tab.classList.toggle("active", isMatch);
    });

    renderSavedNoteTab(savedNoteState.activeMode);
  } catch (err) {
    console.error("switchSavedNoteMode error:", err);
  }
}

savedModeTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    try {
      const targetMode = tab.getAttribute("data-saved-mode") || "exact";
      switchSavedNoteMode(targetMode);
    } catch (err) {
      console.error("Saved mode tab click error:", err);
    }
  });
});

backToExtractorBtn.addEventListener("click", () => {
  try {
    saveNotesFromElement(savedNotesDisplay, savedNoteState, savedNoteState.activeMode);
    showExtractorView();
  } catch (err) {
    console.error("backToExtractorBtn click error:", err);
  }
});

// ===== SIDEBAR, FOLDERS, SAVED NOTES, SEARCH =====
sidebarToggleBtn.addEventListener("click", () => {
  try {
    sidebar.classList.toggle("collapsed");
    setTimeout(() => {
      try {
        redrawVisibleMindmapConnectors();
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
        const isActive = activeSidebarNoteId === n.id;
        const dateStr = n.updated_at ? new Date(n.updated_at).toLocaleDateString() : "";
        const badgeInfo = getSourceBadgeInfo(n.source_type);
        return `
          <div class="saved-note-item ${isActive ? "active" : ""}" data-note-id="${n.id}">
            <div class="saved-note-top">
              <div class="saved-note-title">${badgeInfo.icon} ${escapeHtml(n.title || "Untitled Note")}</div>
              <button type="button" class="btn-delete-note" data-delete-id="${n.id}" title="Delete Note">🗑️</button>
            </div>
            <div class="saved-note-meta">
              <span class="saved-note-tag">${escapeHtml(badgeInfo.label)} • ${escapeHtml(n.subject)} • ${escapeHtml(n.unit)}</span>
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
          if (id) openSavedNote(id);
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

          if (savedNoteState.noteId === id) {
            savedNoteState = createEmptySavedNoteState();
            showExtractorView();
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

async function openSavedNote(noteId) {
  try {
    const res = await fetch(`${API_BASE}/notes/${noteId}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.status === "error" || !data.note) {
      throw new Error(data.message || "Note load nahi ho paaya");
    }

    const note = data.note;
    activeSidebarNoteId = note.id;

    let parsedMindmapData = null;
    try {
      if (note.mindmap_data && typeof note.mindmap_data === "object") {
        parsedMindmapData = note.mindmap_data;
      } else if (typeof note.mindmap_json === "string" && note.mindmap_json.trim()) {
        parsedMindmapData = JSON.parse(note.mindmap_json);
      }
    } catch (mmParseErr) {
      console.error("mindmap_json parse error:", mmParseErr);
      parsedMindmapData = null;
    }

    const hasExact =
      Boolean(note.exact_html && note.exact_html.trim()) ||
      (Array.isArray(note.exact_diagrams) && note.exact_diagrams.length > 0);
    const hasMindmap =
      Boolean(note.mindmap_html && note.mindmap_html.trim()) ||
      Boolean(parsedMindmapData);

    let restoredExactHtml = note.exact_html || "";
    const legacyDiagrams = Array.isArray(note.exact_diagrams) ? note.exact_diagrams : [];
    if (legacyDiagrams.length > 0 && !restoredExactHtml.includes("inline-diagram-card")) {
      const legacyHtml = legacyDiagrams
        .map((d) => buildInlineDiagramHtml(d.image_data_url, d.caption))
        .join("\n");
      restoredExactHtml = restoredExactHtml ? `${restoredExactHtml}\n${legacyHtml}` : legacyHtml;
    }

    const defaultMode = hasExact ? "exact" : hasMindmap ? "mindmap" : "exact";
    const srcTypeLower = (note.source_type || "image").toLowerCase();
    const markReadonlyTimestamps = (htmlStr) => {
      try {
        if (!htmlStr || (srcTypeLower !== "video" && srcTypeLower !== "audio")) return htmlStr;
        return htmlStr.replace(
          /class="media-timestamp"/g,
          'class="media-timestamp readonly" title="Re-upload file to seek"'
        );
      } catch (err) {
        return htmlStr;
      }
    };

    savedNoteState = {
      noteId: note.id,
      sourceType: note.source_type || "image",
      sourceRef: note.source_ref || "",
      updatedAt: note.updated_at || "",
      activeMode: defaultMode,
      exact: {
        notesHtml: markReadonlyTimestamps(resolveStaticMediaUrls(restoredExactHtml)) || DEFAULT_EMPTY_NOTES.savedExact,
        diagrams: legacyDiagrams,
        hasContent: hasExact,
      },
      mindmap: {
        notesHtml: markReadonlyTimestamps(resolveStaticMediaUrls(note.mindmap_html)) || DEFAULT_EMPTY_NOTES.savedMindmap,
        mindmapData: parsedMindmapData,
        hasVisual: Boolean(parsedMindmapData),
        hasContent: hasMindmap,
      },
    };

    // Populate Saved Note View metadata & toolbar
    if (savedNoteTitle) savedNoteTitle.value = note.title || "";
    if (savedNoteSubject) savedNoteSubject.value = note.subject || "General";
    if (savedNoteUnit) savedNoteUnit.value = note.unit || "Unit 1";
    const savedBadgeInfo = getSourceBadgeInfo(savedNoteState.sourceType);
    if (savedNoteSourceBadge) {
      savedNoteSourceBadge.textContent = `${savedBadgeInfo.icon} ${savedBadgeInfo.label}`;
    }
    if (savedNoteState.sourceType === "youtube" && savedNoteState.sourceRef) {
      savedNoteWatchLink.href = savedNoteState.sourceRef;
      savedNoteWatchLink.classList.remove("hidden");
    } else {
      savedNoteWatchLink.href = "#";
      savedNoteWatchLink.classList.add("hidden");
    }
    savedNoteTimestamp.textContent = savedNoteState.updatedAt
      ? `Updated: ${new Date(savedNoteState.updatedAt).toLocaleString()}`
      : "";
    savedNoteStatusText.textContent = "";

    markSavedTabReady("exact", hasExact);
    markSavedTabReady("mindmap", hasMindmap);

    savedModeTabs.forEach((tab) => {
      const isMatch = tab.getAttribute("data-saved-mode") === defaultMode;
      tab.classList.toggle("active", isMatch);
    });

    showSavedNoteView();
    renderSavedNoteTab(defaultMode);
    await loadSavedNotes();
  } catch (err) {
    console.error("openSavedNote error:", err);
    statusText.textContent = `Note open karne mein error: ${err.message}`;
  }
}

if (newNoteBtn) {
  newNoteBtn.addEventListener("click", () => {
    try {
      activeSourceMeta = { sourceType: "image", sourceRef: "" };
      currentYoutubeMeta = { url: "", videoId: "", title: "", thumbnailUrl: "", transcriptAvailable: true };
      pdfMeta = { totalPages: 0, isDigital: false };
      selectedUploadFiles = [];
      revokeSelectedPreviewUrl();
      revokeActiveMediaBlobUrl();
      showUploadWarning("");
      setStepProgress(null);
      resetStreamProgressStrip();
      setDraftStatus(null);
      currentDraft = null;
      if (selectedFileCard) selectedFileCard.classList.add("hidden");
      if (selectedMediaPreview) {
        selectedMediaPreview.innerHTML = "";
        selectedMediaPreview.classList.add("hidden");
      }
      if (pdfRangeBar) pdfRangeBar.classList.add("hidden");
      if (progressContainer) progressContainer.classList.add("hidden");
      if (ytPreviewCard) ytPreviewCard.classList.add("hidden");
      if (ytManualTranscriptBox) ytManualTranscriptBox.classList.add("hidden");
      if (youtubeSourcePanel) youtubeSourcePanel.classList.add("hidden");
      activeInputSource = "file";
      if (youtubeUrlInput) youtubeUrlInput.value = "";
      if (ytManualTranscript) ytManualTranscript.value = "";
      extractorState = createEmptyExtractorState();
      markModeReady("exact", false);
      markModeReady("mindmap", false);
      if (notesInput) notesInput.value = "";
      if (noteTitleInput) noteTitleInput.value = "";
      if (noteSubjectInput) noteSubjectInput.value = "";
      if (noteUnitInput) noteUnitInput.value = "";
      showExtractorView();
      renderExtractorState(selectedMode);
      loadSavedNotes();
    } catch (err) {
      console.error("newNoteBtn click error:", err);
    }
  });
}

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

// Extractor Save Button (saves draft to vidyasetuai.db via POST /notes only when clicked)
if (saveNoteBtn) {
  saveNoteBtn.addEventListener("click", async () => {
    if (isSavingDraft || isCurrentDraftSaved) return;
    try {
      saveCurrentTabNotes();
      autoSuggestTitle();

      const title = (noteTitleInput ? noteTitleInput.value.trim() : "") || "Untitled Note";
      const subject = (noteSubjectInput ? noteSubjectInput.value.trim() : "") || "General";
      const unit = (noteUnitInput ? noteUnitInput.value.trim() : "") || "Unit 1";

      const hasFiles = selectedUploadFiles.length > 0 || (notesInput && notesInput.files && notesInput.files.length > 0);
      const activeFiles = selectedUploadFiles.length > 0 ? selectedUploadFiles : (notesInput && notesInput.files ? Array.from(notesInput.files) : []);
      const isYtSource = activeSourceMeta.sourceType === "youtube" || activeInputSource === "youtube";
      const fileNames = isYtSource
        ? (activeSourceMeta.sourceRef || currentYoutubeMeta.url || (youtubeUrlInput ? youtubeUrlInput.value.trim() : ""))
        : hasFiles
        ? activeFiles.map((f) => f.name).join(", ")
        : activeSourceMeta.sourceRef || "";
      const firstFileCat = hasFiles ? (EXT_CATEGORY_MAP[getFileExtension(activeFiles[0].name)] || "image") : "image";
      const detectedSourceType = isYtSource
        ? "youtube"
        : hasFiles
        ? firstFileCat
        : (activeSourceMeta.sourceType || "image");

      const exactHtmlToSave =
        extractorState.exact.hasContent &&
        extractorState.exact.notesHtml &&
        !extractorState.exact.notesHtml.includes("empty-state")
          ? extractorState.exact.notesHtml
          : "";
      const mindmapHtmlToSave =
        extractorState.mindmap.hasContent &&
        extractorState.mindmap.notesHtml &&
        !extractorState.mindmap.notesHtml.includes("empty-state")
          ? extractorState.mindmap.notesHtml
          : "";
      const mindmapJsonToSave = extractorState.mindmap.mindmapData
        ? JSON.stringify(extractorState.mindmap.mindmapData)
        : "";

      if (!exactHtmlToSave && !mindmapHtmlToSave && !mindmapJsonToSave) {
        if (statusText) statusText.textContent = "Save karne ke liye pehle notes generate karein.";
        return;
      }

      const payload = {
        title,
        subject,
        unit,
        source_type: detectedSourceType,
        source_ref: fileNames,
        exact_html: exactHtmlToSave,
        exact_diagrams: Array.isArray(extractorState.exact.diagrams) ? extractorState.exact.diagrams : [],
        mindmap_html: mindmapHtmlToSave,
        mindmap_json: mindmapJsonToSave,
        mindmap_data: extractorState.mindmap.mindmapData || null,
      };

      isSavingDraft = true;
      saveNoteBtn.disabled = true;
      saveNoteBtn.textContent = "Saving...";
      const res = await fetch(`${API_BASE}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      if (data.status === "error") throw new Error(data.message || "Save failed");

      setDraftStatus("saved");
      if (statusText) statusText.textContent = "Note saved to library!";
      await loadFolders();
      await loadSavedNotes();
    } catch (err) {
      console.error("saveNoteBtn click error:", err);
      if (statusText) statusText.textContent = `Save fail hua: ${err.message}`;
      if (saveNoteBtn) {
        saveNoteBtn.disabled = false;
        saveNoteBtn.textContent = "💾 Save to Notes";
      }
    } finally {
      isSavingDraft = false;
    }
  });
}

// Saved Note View Update Button (PUT /notes/{id})
updateSavedNoteBtn.addEventListener("click", async () => {
  try {
    if (!savedNoteState.noteId) return;
    saveNotesFromElement(savedNotesDisplay, savedNoteState, savedNoteState.activeMode);

    const title = savedNoteTitle.value.trim() || "Untitled Note";
    const subject = savedNoteSubject.value.trim() || "General";
    const unit = savedNoteUnit.value.trim() || "Unit 1";

    const exactHtmlToSave =
      savedNoteState.exact.hasContent &&
      savedNoteState.exact.notesHtml &&
      !savedNoteState.exact.notesHtml.includes("empty-state")
        ? savedNoteState.exact.notesHtml
        : "";
    const mindmapHtmlToSave =
      savedNoteState.mindmap.hasContent &&
      savedNoteState.mindmap.notesHtml &&
      !savedNoteState.mindmap.notesHtml.includes("empty-state")
        ? savedNoteState.mindmap.notesHtml
        : "";
    const mindmapJsonToSave = savedNoteState.mindmap.mindmapData
      ? JSON.stringify(savedNoteState.mindmap.mindmapData)
      : "";

    const payload = {
      title,
      subject,
      unit,
      source_type: savedNoteState.sourceType || "image",
      source_ref: savedNoteState.sourceRef || "",
      exact_html: exactHtmlToSave,
      exact_diagrams: Array.isArray(savedNoteState.exact.diagrams) ? savedNoteState.exact.diagrams : [],
      mindmap_html: mindmapHtmlToSave,
      mindmap_json: mindmapJsonToSave,
      mindmap_data: savedNoteState.mindmap.mindmapData || null,
    };

    updateSavedNoteBtn.disabled = true;
    const res = await fetch(`${API_BASE}/notes/${savedNoteState.noteId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    if (data.status === "error") throw new Error(data.message || "Update failed");

    savedNoteTimestamp.textContent = `Updated: ${new Date().toLocaleString()}`;
    savedNoteStatusText.textContent = "Saved note updated!";
    await loadFolders();
    await loadSavedNotes();
  } catch (err) {
    console.error("updateSavedNoteBtn click error:", err);
    savedNoteStatusText.textContent = `Update fail hua: ${err.message}`;
  } finally {
    updateSavedNoteBtn.disabled = false;
  }
});

// Saved Note View Delete Button
deleteSavedNoteBtn.addEventListener("click", async () => {
  try {
    if (!savedNoteState.noteId) return;
    if (!confirm("Kya aap is saved note ko delete karna chahte hain?")) return;

    deleteSavedNoteBtn.disabled = true;
    const res = await fetch(`${API_BASE}/notes/${savedNoteState.noteId}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.status === "error") throw new Error(data.message || "Delete failed");

    savedNoteState = createEmptySavedNoteState();
    showExtractorView();
    await loadFolders();
    await loadSavedNotes();
  } catch (err) {
    console.error("deleteSavedNoteBtn click error:", err);
    savedNoteStatusText.textContent = `Delete fail hua: ${err.message}`;
  } finally {
    deleteSavedNoteBtn.disabled = false;
  }
});

// ===== PRINT / PDF EXPORT (SCOPED TO VISIBLE VIEW) =====
function preparePrintHeader() {
  try {
    const isSavedVisible = !savedNoteView.classList.contains("hidden");
    if (isSavedVisible) {
      saveNotesFromElement(savedNotesDisplay, savedNoteState, savedNoteState.activeMode);
      document.body.classList.add("printing-saved");
      document.body.classList.remove("printing-extractor");

      const title = savedNoteTitle.value.trim() || "VidyaSetu-AI Study Note";
      const subject = savedNoteSubject.value.trim() || "General";
      const unit = savedNoteUnit.value.trim() || "Unit 1";
      printTitle.textContent = title;
      printMeta.textContent = `${subject} • ${unit}`;

      if (savedNoteState.activeMode === "mindmap") {
        const canvas = savedVisualSlot.querySelector(".mindmap-canvas");
        if (canvas) drawMindmapConnectors(canvas);
      }
    } else {
      saveCurrentTabNotes();
      autoSuggestTitle();
      document.body.classList.add("printing-extractor");
      document.body.classList.remove("printing-saved");

      const title = noteTitleInput.value.trim() || "VidyaSetu-AI Study Note";
      const subject = noteSubjectInput.value.trim() || "General";
      const unit = noteUnitInput.value.trim() || "Unit 1";
      printTitle.textContent = title;
      printMeta.textContent = `${subject} • ${unit}`;

      if (selectedMode === "mindmap") {
        const canvas = visualSlot.querySelector(".mindmap-canvas");
        if (canvas) drawMindmapConnectors(canvas);
      }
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

exportSavedPdfBtn.addEventListener("click", () => {
  try {
    preparePrintHeader();
    window.print();
  } catch (err) {
    console.error("exportSavedPdfBtn click error:", err);
  }
});

window.addEventListener("beforeprint", () => {
  try {
    preparePrintHeader();
  } catch (err) {
    console.error("beforeprint error:", err);
  }
});

window.addEventListener("afterprint", () => {
  try {
    document.body.classList.remove("printing-saved", "printing-extractor");
  } catch (err) {
    console.error("afterprint error:", err);
  }
});

// ===== UNIVERSAL UPLOAD HUB, PREVIEW CARD & PDF INFO =====
function setMediaCategory(categoryKey) {
  try {
    const cfg = MEDIA_CATEGORIES[categoryKey] || MEDIA_CATEGORIES.all;
    activeMediaCategory = categoryKey;

    if (mediaCatPills && mediaCatPills.length) {
      mediaCatPills.forEach((pill) => {
        pill.classList.toggle("active", pill.getAttribute("data-category") === categoryKey);
      });
    }
    if (notesInput) notesInput.setAttribute("accept", cfg.accept);
    if (dropzoneIcon) dropzoneIcon.textContent = cfg.icon;
    if (dropzoneTitle) dropzoneTitle.textContent = cfg.title;
    if (dropzoneFormats) dropzoneFormats.textContent = cfg.formats;
    if (youtubeOptionalToggleRow) {
      youtubeOptionalToggleRow.classList.toggle("hidden", !cfg.showYoutubeToggle);
    }
    if (!cfg.showYoutubeToggle && youtubeSourcePanel && !youtubeSourcePanel.classList.contains("hidden")) {
      youtubeSourcePanel.classList.add("hidden");
      activeInputSource = "file";
    }
  } catch (err) {
    console.error("setMediaCategory error:", err);
  }
}

function clearSelectedUpload() {
  try {
    selectedUploadFiles = [];
    if (notesInput) notesInput.value = "";
    revokeSelectedPreviewUrl();
    showUploadWarning("");
    pdfMeta = { totalPages: 0, isDigital: false };
    if (pdfRangeBar) pdfRangeBar.classList.add("hidden");
    if (selectedFileCard) selectedFileCard.classList.add("hidden");
    if (selectedMediaPreview) {
      selectedMediaPreview.innerHTML = "";
      selectedMediaPreview.classList.add("hidden");
    }
  } catch (err) {
    console.error("clearSelectedUpload error:", err);
  }
}

async function handleSelectedFiles(fileList) {
  try {
    const filesArr = fileList ? Array.from(fileList) : [];
    showUploadWarning("");
    revokeSelectedPreviewUrl();

    if (!filesArr.length) {
      clearSelectedUpload();
      return;
    }

    // Validate extensions
    const validFiles = [];
    for (const f of filesArr) {
      const ext = getFileExtension(f.name);
      if (ext === ".doc") {
        showUploadWarning("Legacy .doc format is not supported directly. Please convert it to .docx or .pdf and upload again.");
        clearSelectedUpload();
        return;
      }
      if (!EXT_CATEGORY_MAP[ext]) {
        showUploadWarning(`Unsupported file format "${ext || f.name}". Supported: PDF, DOCX, PPTX, TXT, MD, PNG, JPG, WEBP, MP4, WebM, MOV, MKV, AVI, MP3, WAV, M4A, OGG, FLAC, AAC.`);
        clearSelectedUpload();
        return;
      }
      validFiles.push(f);
    }

    selectedUploadFiles = validFiles;
    activeInputSource = "file";
    if (youtubeSourcePanel) youtubeSourcePanel.classList.add("hidden");

    const primaryFile = validFiles[0];
    const primaryExt = getFileExtension(primaryFile.name);
    const detectedCat = EXT_CATEGORY_MAP[primaryExt] || "image";
    const badgeInfo = getSourceBadgeInfo(detectedCat);

    if (selectedFileCard) {
      if (selectedFileIcon) selectedFileIcon.textContent = badgeInfo.icon;
      if (selectedFileName) {
        selectedFileName.textContent =
          validFiles.length > 1
            ? `${primaryFile.name} (+${validFiles.length - 1} more)`
            : primaryFile.name;
      }
      if (selectedFileSize) {
        const totalSize = validFiles.reduce((s, f) => s + (f.size || 0), 0);
        selectedFileSize.textContent = `${badgeInfo.label} • ${formatBytesReadable(totalSize)}`;
      }
      selectedFileCard.classList.remove("hidden");
    }

    // Optional compact inline preview for image / audio / video
    if (selectedMediaPreview) {
      selectedMediaPreview.innerHTML = "";
      if (validFiles.length === 1 && (detectedCat === "image" || detectedCat === "audio" || detectedCat === "video")) {
        selectedPreviewBlobUrl = URL.createObjectURL(primaryFile);
        if (detectedCat === "image") {
          selectedMediaPreview.innerHTML = `<img src="${selectedPreviewBlobUrl}" alt="Selected preview" />`;
        } else if (detectedCat === "audio") {
          selectedMediaPreview.innerHTML = `<audio controls src="${selectedPreviewBlobUrl}"></audio>`;
        } else if (detectedCat === "video") {
          selectedMediaPreview.innerHTML = `<video controls playsinline src="${selectedPreviewBlobUrl}"></video>`;
        }
        selectedMediaPreview.classList.remove("hidden");
      } else {
        selectedMediaPreview.classList.add("hidden");
      }
    }

    // PDF page-range check
    if (validFiles.length === 1 && detectedCat === "pdf") {
      if (pdfInfoBadge) pdfInfoBadge.textContent = "⏳ PDF pages check ho rahe hain...";
      if (pdfRangeBar) pdfRangeBar.classList.remove("hidden");

      const fd = new FormData();
      fd.append("file", primaryFile);

      const res = await fetch(`${API_BASE}/pdf-info`, { method: "POST", body: fd });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      if (data.status === "error") throw new Error(data.message || "PDF info error");

      const total = Number(data.total_pages || 1);
      pdfMeta = { totalPages: total, isDigital: Boolean(data.is_digital) };

      if (pdfInfoBadge) {
        pdfInfoBadge.textContent = pdfMeta.isDigital
          ? `📄 Digital PDF: ${total} pages (Fast Mode)`
          : `📄 Scanned PDF: ${total} pages`;
      }
      if (pdfStartPage) {
        pdfStartPage.min = "1";
        pdfStartPage.max = String(total);
        pdfStartPage.value = "1";
      }
      if (pdfEndPage) {
        pdfEndPage.min = "1";
        pdfEndPage.max = String(total);
        pdfEndPage.value = String(total);
      }
    } else {
      pdfMeta = { totalPages: 0, isDigital: false };
      if (pdfRangeBar) pdfRangeBar.classList.add("hidden");
    }
  } catch (err) {
    console.error("handleSelectedFiles error:", err);
    if (pdfInfoBadge) pdfInfoBadge.textContent = `⚠️ PDF info error: ${err.message}`;
  }
}

if (mediaCatPills && mediaCatPills.length) {
  mediaCatPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      try {
        const cat = pill.getAttribute("data-category") || "all";
        setMediaCategory(cat);
      } catch (err) {
        console.error("mediaCatPill click error:", err);
      }
    });
  });
}

if (browseFileBtn && notesInput) {
  browseFileBtn.addEventListener("click", (e) => {
    try {
      e.stopPropagation();
      notesInput.click();
    } catch (err) {
      console.error("browseFileBtn click error:", err);
    }
  });
}

if (universalDropzone && notesInput) {
  universalDropzone.addEventListener("click", () => {
    try {
      notesInput.click();
    } catch (err) {
      console.error("universalDropzone click error:", err);
    }
  });

  universalDropzone.addEventListener("keydown", (e) => {
    try {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        notesInput.click();
      }
    } catch (err) {
      console.error("universalDropzone keydown error:", err);
    }
  });

  universalDropzone.addEventListener("dragover", (e) => {
    try {
      e.preventDefault();
      universalDropzone.classList.add("drag-over");
    } catch (err) {
      console.error("universalDropzone dragover error:", err);
    }
  });

  universalDropzone.addEventListener("dragleave", () => {
    try {
      universalDropzone.classList.remove("drag-over");
    } catch (err) {
      console.error("universalDropzone dragleave error:", err);
    }
  });

  universalDropzone.addEventListener("drop", (e) => {
    try {
      e.preventDefault();
      universalDropzone.classList.remove("drag-over");
      const droppedFiles = e.dataTransfer && e.dataTransfer.files;
      if (droppedFiles && droppedFiles.length > 0) {
        handleSelectedFiles(droppedFiles);
      }
    } catch (err) {
      console.error("universalDropzone drop error:", err);
    }
  });
}

if (notesInput) {
  notesInput.addEventListener("change", () => {
    try {
      handleSelectedFiles(notesInput.files);
    } catch (err) {
      console.error("notesInput change error:", err);
    }
  });
}

if (removeSelectedFileBtn) {
  removeSelectedFileBtn.addEventListener("click", () => {
    try {
      clearSelectedUpload();
    } catch (err) {
      console.error("removeSelectedFileBtn click error:", err);
    }
  });
}

if (toggleYoutubeLinkBtn && youtubeSourcePanel) {
  toggleYoutubeLinkBtn.addEventListener("click", () => {
    try {
      const isHidden = youtubeSourcePanel.classList.toggle("hidden");
      activeInputSource = isHidden ? "file" : "youtube";
    } catch (err) {
      console.error("toggleYoutubeLinkBtn click error:", err);
    }
  });
}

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

// ===== YOUTUBE SOURCE SWITCHER & PREVIEW =====
sourceTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    try {
      const src = tab.getAttribute("data-source") || "file";
      activeInputSource = src;
      sourceTabs.forEach((t) => t.classList.toggle("active", t === tab));
      if (src === "youtube") {
        fileSourcePanel.classList.add("hidden");
        youtubeSourcePanel.classList.remove("hidden");
      } else {
        youtubeSourcePanel.classList.add("hidden");
        fileSourcePanel.classList.remove("hidden");
      }
    } catch (err) {
      console.error("sourceTab click error:", err);
    }
  });
});

function formatDurationReadable(totalSeconds) {
  try {
    const sec = Math.max(0, parseInt(totalSeconds, 10) || 0);
    if (!sec) return "Duration N/A";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    const h = Math.floor(m / 60);
    const remM = m % 60;
    return h > 0 ? `${h}h ${remM}m` : `${m}m ${s}s`;
  } catch (err) {
    return "";
  }
}

async function fetchYoutubeInfo() {
  try {
    const url = youtubeUrlInput.value.trim();
    if (!url) {
      ytPreviewCard.classList.add("hidden");
      ytManualTranscriptBox.classList.add("hidden");
      return;
    }

    fetchYtInfoBtn.disabled = true;
    fetchYtInfoBtn.textContent = "⏳...";

    const res = await fetch(`${API_BASE}/youtube-info`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    if (data.status === "error") throw new Error(data.message || "YouTube preview fail hua");

    currentYoutubeMeta = {
      url: data.canonical_url || url,
      videoId: data.video_id || "",
      title: data.title || "",
      thumbnailUrl: data.thumbnail_url || "",
      transcriptAvailable: Boolean(data.transcript_available),
    };

    ytThumbImg.src = data.thumbnail_url || "";
    ytVideoTitle.textContent = data.title || "YouTube Lecture";
    const durStr = formatDurationReadable(data.duration_seconds);
    ytVideoMeta.textContent = `${data.author || "YouTube"} • ${durStr}${data.language ? ` • ${data.language}` : ""}`;

    if (data.transcript_available) {
      ytCaptionStatus.textContent = "✓ Captions Ready (Fast Mode)";
      ytCaptionStatus.className = "yt-caption-pill ready";
      ytManualTranscriptBox.classList.add("hidden");
    } else {
      ytCaptionStatus.textContent = "🎥 AI Direct Watch Mode (No Captions)";
      ytCaptionStatus.className = "yt-caption-pill direct";
      ytManualTranscriptBox.classList.add("hidden");
      if (data.fallback_message) {
        statusText.textContent = data.fallback_message;
      }
    }

    ytPreviewCard.classList.remove("hidden");
    if (!noteTitleInput.value.trim() && data.title) {
      noteTitleInput.value = data.title.slice(0, 80);
    }
  } catch (err) {
    console.error("fetchYoutubeInfo error:", err);
    statusText.textContent = `YouTube Preview Error: ${err.message}`;
  } finally {
    fetchYtInfoBtn.disabled = false;
    fetchYtInfoBtn.textContent = "🔍 Preview";
  }
}

fetchYtInfoBtn.addEventListener("click", () => {
  try {
    fetchYoutubeInfo();
  } catch (err) {
    console.error("fetchYtInfoBtn click error:", err);
  }
});

toggleManualTranscriptBtn.addEventListener("click", () => {
  try {
    ytManualTranscriptBox.classList.toggle("hidden");
  } catch (err) {
    console.error("toggleManualTranscriptBtn click error:", err);
  }
});

youtubeUrlInput.addEventListener("input", () => {
  try {
    clearTimeout(ytInfoDebounceTimer);
    const val = youtubeUrlInput.value.trim();
    if (!val || (!val.includes("youtube.com") && !val.includes("youtu.be"))) return;
    ytInfoDebounceTimer = setTimeout(() => {
      try {
        fetchYoutubeInfo();
      } catch (err) {
        console.error("Debounced youtube-info error:", err);
      }
    }, 600);
  } catch (err) {
    console.error("youtubeUrlInput listener error:", err);
  }
});

// ===== MAIN AI EXTRACTION (FILES/PDF + YOUTUBE VIDEO) =====
extractBtn.addEventListener("click", async () => {
  try {
    setDraftStatus(null);
    const targetMode = selectedMode;
    const targetState = extractorState[targetMode];
    const startTime = Date.now();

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

    // ----- YOUTUBE SOURCE BRANCH -----
    if (activeInputSource === "youtube") {
      const ytUrl = youtubeUrlInput.value.trim();
      if (!ytUrl) {
        statusText.textContent = "Pehle ek valid YouTube lecture URL paste karein.";
        return;
      }

      const outputLang = ytLanguageSelect.value || "english";
      const manualTranscript = ytManualTranscript.value.trim();
      const canonicalRef = currentYoutubeMeta.url || ytUrl;
      activeSourceMeta = { sourceType: "youtube", sourceRef: canonicalRef };
      extractBtn.disabled = true;

      let textSec = null;
      let visualSec = null;
      let visualDone = false;
      let usedMethod = manualTranscript ? "manual" : (currentYoutubeMeta.transcriptAvailable ? "transcript" : "direct_video");
      const isDirectWatchLikely = !manualTranscript && !currentYoutubeMeta.transcriptAvailable;

      const formatMethodLabel = (m) => {
        if (m === "direct_video") return "Direct Video Mode";
        if (m === "manual") return "Manual Transcript";
        return "Transcript Mode";
      };

      if (targetMode === "exact") {
        targetState.hasVisual = false;
        targetState.diagrams = [];
        if (selectedMode === "exact") {
          visualSlot.innerHTML = "";
          visualSlot.classList.add("hidden");
        }

        setTargetStatus(
          isDirectWatchLikely
            ? "No captions — Gemini is watching the video directly (~15–25s)..."
            : "YouTube transcript se detailed lecture notes ban rahe hain..."
        );
        setTargetNotes('<div class="loading">YouTube lecture analyze ho raha hai...</div>', false);

        try {
          const res = await fetch(`${API_BASE}/youtube-extract-text`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              url: ytUrl,
              mode: "exact",
              output_lang: outputLang,
              manual_transcript: manualTranscript,
            }),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);

          const data = await res.json();
          textSec = ((Date.now() - startTime) / 1000).toFixed(1);
          if (data.extraction_method) usedMethod = data.extraction_method;

          if (data.status === "error") {
            setTargetNotes(data.content_html || '<div class="error-state">YouTube notes generation fail hua.</div>', false);
            if (data.suggest_manual || (data.message && data.message.toLowerCase().includes("caption"))) {
              ytManualTranscriptBox.classList.remove("hidden");
            }
          } else {
            if (data.canonical_url) {
              activeSourceMeta.sourceRef = data.canonical_url;
              currentYoutubeMeta.url = data.canonical_url;
            }
            if (!noteTitleInput.value.trim() && data.title) {
              noteTitleInput.value = data.title.slice(0, 80);
            }
            setTargetNotes(data.content_html, true);
            if (selectedMode === "exact") autoSuggestTitle();
          }
        } catch (err) {
          console.error("YouTube exact extraction error:", err);
          setTargetNotes(`<div class="error-state">YouTube notes load nahi ho paaye: ${escapeHtml(err.message)}</div>`, false);
        }

        const totalSec = ((Date.now() - startTime) / 1000).toFixed(1);
        setTargetStatus(`Complete (${totalSec}s | ${formatMethodLabel(usedMethod)})!`);
        markModeReady("exact", targetState.hasContent);
      } else {
        targetState.hasVisual = false;
        targetState.mindmapData = null;
        targetState.visualHtml = "";

        setTargetStatus(
          isDirectWatchLikely
            ? "No captions — Gemini is watching the video directly (~15–25s)..."
            : "YouTube lecture se revision sheet aur mindmap ban raha hai..."
        );
        if (selectedMode === "mindmap") {
          visualSlot.classList.remove("hidden");
          visualSlot.innerHTML = `
            <div class="visual-loader">
              ⏳ YouTube Mindmap ban raha hai...
              <span>Tab tak niche revision notes kuch hi seconds mein load ho jayenge</span>
            </div>
          `;
        }
        setTargetNotes('<div class="loading">YouTube lecture analyze ho raha hai...</div>', false);

        const ytTextPromise = (async () => {
          try {
            const res = await fetch(`${API_BASE}/youtube-extract-text`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                url: ytUrl,
                mode: "mindmap",
                output_lang: outputLang,
                manual_transcript: manualTranscript,
              }),
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);

            const data = await res.json();
            textSec = ((Date.now() - startTime) / 1000).toFixed(1);
            if (data.extraction_method) usedMethod = data.extraction_method;

            if (data.status === "error") {
              setTargetNotes(data.content_html || '<div class="error-state">YouTube notes fail hua.</div>', false);
              if (data.suggest_manual) ytManualTranscriptBox.classList.remove("hidden");
            } else {
              if (data.canonical_url) {
                activeSourceMeta.sourceRef = data.canonical_url;
                currentYoutubeMeta.url = data.canonical_url;
              }
              if (!noteTitleInput.value.trim() && data.title) {
                noteTitleInput.value = data.title.slice(0, 80);
              }
              setTargetNotes(data.content_html, true);
              if (selectedMode === "mindmap") autoSuggestTitle();
            }

            if (!visualDone) {
              setTargetStatus(`Revision notes ready (${textSec}s)! Mindmap background mein ban raha hai...`);
            }
          } catch (err) {
            console.error("YouTube mindmap text error:", err);
            setTargetNotes(`<div class="error-state">YouTube notes load nahi ho paaye: ${escapeHtml(err.message)}</div>`, false);
          }
        })();

        const ytVisualPromise = (async () => {
          try {
            const res = await fetch(`${API_BASE}/youtube-generate-visual`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                url: ytUrl,
                mode: "mindmap",
                output_lang: outputLang,
                manual_transcript: manualTranscript,
              }),
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);

            const data = await res.json();
            visualSec = ((Date.now() - startTime) / 1000).toFixed(1);
            visualDone = true;
            if (data.extraction_method) usedMethod = data.extraction_method;

            if (data.status === "error") {
              if (data.suggest_manual) ytManualTranscriptBox.classList.remove("hidden");
              const errHtml = `<div class="visual-error">Mindmap generate nahi ho paaya: ${escapeHtml(data.message)}</div>`;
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
              targetState.hasVisual = true;
              targetState.hasContent = true;
              targetState.mindmapData = data.data;
              targetState.visualHtml = "";
              if (selectedMode === "mindmap") {
                renderMindmapFromJson(data.data, visualSlot);
                autoSuggestTitle();
              }
            }
          } catch (err) {
            visualDone = true;
            console.error("YouTube mindmap visual error:", err);
            const errHtml = `<div class="visual-error">Mindmap load nahi ho paaya: ${escapeHtml(err.message)}</div>`;
            targetState.hasVisual = true;
            targetState.mindmapData = null;
            targetState.visualHtml = errHtml;
            if (selectedMode === "mindmap") {
              visualSlot.innerHTML = errHtml;
              visualSlot.classList.remove("hidden");
            }
          }
        })();

        await Promise.allSettled([ytTextPromise, ytVisualPromise]);

        const totalSec = ((Date.now() - startTime) / 1000).toFixed(1);
        const timingDetails = textSec ? ` | Notes: ${textSec}s` : "";
        const visualDetails = visualSec ? ` • Mindmap: ${visualSec}s` : "";
        setTargetStatus(`Complete (${totalSec}s | ${formatMethodLabel(usedMethod)}${timingDetails}${visualDetails})!`);
        markModeReady("mindmap", targetState.hasContent);
      }
      return;
    }

    // ----- FILE / UNIVERSAL MEDIA SOURCE BRANCH -----
    const files = selectedUploadFiles.length > 0
      ? selectedUploadFiles
      : (notesInput && notesInput.files ? Array.from(notesInput.files) : []);
    if (!files || files.length === 0) {
      statusText.textContent = "Pehle kam se kam ek file select ya drop karein.";
      return;
    }

    const primaryFile = files[0];
    const primaryExt = getFileExtension(primaryFile.name);
    const primaryCategory = EXT_CATEGORY_MAP[primaryExt] || "image";
    const isPdfUpload = hasPdfInFiles(files);
    const { startPage, endPage } = isPdfUpload ? getSelectedPageRange() : { startPage: 1, endPage: 0 };
    const selectedPageCount = isPdfUpload && endPage >= startPage ? endPage - startPage + 1 : 0;

    // Clean up any previous active media player blob URL before new extraction
    revokeActiveMediaBlobUrl();

    activeSourceMeta = {
      sourceType: files.length === 1 ? primaryCategory : (isPdfUpload ? "pdf" : "image"),
      sourceRef: files.map((f) => f.name).join(", "),
    };
    extractBtn.disabled = true;

    let textSec = null;
    let visualSec = null;
    let visualDone = false;
    let pageCount = 0;
    let sampleNotice = "";

    // Unified single-file progressive streaming route via POST /extract-media-stream
    const useChunkedPdf = files.length === 1 && isPdfUpload && targetMode === "exact" && selectedPageCount > 3;

    if (files.length === 1 && !useChunkedPdf && (targetMode === "exact" || !["pdf", "image"].includes(primaryCategory))) {
      targetState.hasVisual = false;
      targetState.diagrams = [];
      if (selectedMode === targetMode && visualSlot) {
        visualSlot.innerHTML = "";
        visualSlot.classList.add("hidden");
      }

      const isAvMedia = primaryCategory === "video" || primaryCategory === "audio";
      resetStreamProgressStrip();
      if (streamProgressStrip) streamProgressStrip.classList.remove("hidden");
      if (streamStatusText) {
        streamStatusText.textContent = isAvMedia
          ? `Uploading ${primaryCategory} file...`
          : `Reading ${primaryFile.name}...`;
      }
      setTargetStatus(
        isAvMedia
          ? `Uploading ${primaryCategory} file to AI media processor...`
          : `Streaming notes from ${primaryFile.name}...`
      );
      setTargetNotes(`<div class="loading">Preparing ${escapeHtml(primaryFile.name)}...</div>`, false);

      activeStreamAbortController = new AbortController();
      let hasAppendedChunk = false;
      let streamCompletedCount = 0;
      let streamTotalChunks = 1;
      let streamDoneEvent = null;

      currentDraft = {
        title: (noteTitleInput && noteTitleInput.value.trim()) || primaryFile.name,
        source_type: primaryCategory,
        source_ref: primaryFile.name,
        subject: (noteSubjectInput && noteSubjectInput.value.trim()) || "General",
        unit: (noteUnitInput && noteUnitInput.value.trim()) || "Unit 1",
        page_count: 0,
        html_content: "",
      };

      const handleStreamEvent = (ev) => {
        try {
          if (!ev || typeof ev !== "object") return;
          armStreamStallGuard();

          if (ev.type === "status") {
            if (streamStatusText && ev.message) streamStatusText.textContent = ev.message;
            if (ev.message) setTargetStatus(ev.message);
          } else if (ev.type === "meta") {
            streamTotalChunks = Math.max(1, Number(ev.total_chunks || 1));
            currentDraft.title = ev.title || currentDraft.title;
            currentDraft.source_type = ev.source_type || currentDraft.source_type;
            currentDraft.source_ref = ev.source_ref || currentDraft.source_ref;
            currentDraft.page_count = Number(ev.page_count || 0);

            const countLabel = formatMediaCountLabel(ev);
            if (streamMetaPill && countLabel) {
              streamMetaPill.textContent = countLabel;
              streamMetaPill.classList.remove("hidden");
            }
            if (selectedFileSize && countLabel) {
              const badgeInfo = getSourceBadgeInfo(ev.source_type || primaryCategory);
              selectedFileSize.textContent = `${badgeInfo.label} • ${formatBytesReadable(primaryFile.size)} • ${countLabel}`;
            }
            if (ev.warning) {
              showUploadWarning(ev.warning);
            }
            if (noteTitleInput && !noteTitleInput.value.trim() && ev.title) {
              noteTitleInput.value = String(ev.title).slice(0, 80);
            }
            if (isAvMedia && activeMediaPlayerSlot) {
              activeMediaBlobUrl = URL.createObjectURL(primaryFile);
              const playerTag =
                primaryCategory === "video"
                  ? `<video controls playsinline src="${activeMediaBlobUrl}"></video>`
                  : `<audio controls src="${activeMediaBlobUrl}"></audio>`;
              activeMediaPlayerSlot.innerHTML = `
                <div class="active-media-player-header">
                  <span>${primaryCategory === "video" ? "🎬" : "🎧"} ${escapeHtml(primaryFile.name)} — Click any [MM:SS] badge below to jump</span>
                </div>
                ${playerTag}
              `;
              activeMediaPlayerSlot.classList.remove("hidden");
            }
          } else if (ev.type === "chunk") {
            const cIdx = Number(ev.chunk_index || 1);
            const cTotal = Math.max(1, Number(ev.total_chunks || streamTotalChunks || 1));
            const chunkHtml = resolveStaticMediaUrls(String(ev.html_content || ""));

            if (!hasAppendedChunk) {
              hasAppendedChunk = true;
              targetState.notesHtml = "";
              if (selectedMode === targetMode && notesDisplay) {
                notesDisplay.innerHTML = "";
              }
            }

            const badgeHtml = cTotal > 1 ? `<div class="stream-chunk-badge">Part ${cIdx} / ${cTotal}</div>` : "";
            const wrappedChunk = `<div class="stream-chunk" data-chunk-index="${cIdx}">${badgeHtml}${chunkHtml}</div>`;

            targetState.notesHtml += wrappedChunk;
            targetState.hasContent = true;
            currentDraft.html_content += (currentDraft.html_content ? "\n" : "") + chunkHtml;

            if (selectedMode === targetMode && notesDisplay) {
              notesDisplay.insertAdjacentHTML("beforeend", wrappedChunk);
              if (cIdx === 1) autoSuggestTitle();
            }

            streamCompletedCount += 1;
            const pct = Math.min(100, Math.round((streamCompletedCount / cTotal) * 100));
            if (streamProgressFill) streamProgressFill.style.width = `${pct}%`;
          } else if (ev.type === "chunk_error") {
            if (!hasAppendedChunk) {
              hasAppendedChunk = true;
              targetState.notesHtml = "";
              if (selectedMode === targetMode && notesDisplay) {
                notesDisplay.innerHTML = "";
              }
            }
            const cIdx = Number(ev.chunk_index || 1);
            const errCard = `<div class="stream-chunk-error">Part ${cIdx} could not be generated: ${escapeHtml(ev.message || "Unknown error")}</div>`;
            targetState.notesHtml += errCard;
            if (selectedMode === targetMode && notesDisplay) {
              notesDisplay.insertAdjacentHTML("beforeend", errCard);
            }
          } else if (ev.type === "done") {
            streamDoneEvent = ev;
            if (streamStopBtn) streamStopBtn.classList.add("hidden");
            const doneTotal = Math.max(1, Number(ev.total_chunks || streamTotalChunks || 1));
            const doneCompleted = Number(ev.completed_chunks || streamCompletedCount);
            const doneFailed = Number(ev.failed_chunks || 0);
            if (streamProgressFill) {
              streamProgressFill.style.width = `${Math.min(100, Math.round((doneCompleted / doneTotal) * 100))}%`;
            }

            const totalSec = ((Date.now() - startTime) / 1000).toFixed(1);
            const countLabel = formatMediaCountLabel(ev);
            const countPart = countLabel ? ` | ${countLabel}` : "";
            const statusSummary = ev.partial
              ? `Partial: ${doneCompleted}/${doneTotal} sections (${doneFailed} failed)`
              : `Completed: ${doneCompleted}/${doneTotal} ${doneTotal === 1 ? "section" : "sections"}`;

            if (streamStatusText) streamStatusText.textContent = statusSummary;
            setTargetStatus(`${statusSummary} (${totalSec}s${countPart}) — click "Save to Notes" to store in library.`);
            markModeReady(targetMode, targetState.hasContent);
            if (targetState.hasContent) {
              setDraftStatus("unsaved");
            }
          }
        } catch (evErr) {
          console.error("handleStreamEvent error:", evErr);
        }
      };

      try {
        const fd = new FormData();
        fd.append("file", primaryFile);
        fd.append("subject", (noteSubjectInput && noteSubjectInput.value.trim()) || "General");
        fd.append("unit", (noteUnitInput && noteUnitInput.value.trim()) || "Unit 1");
        fd.append("custom_title", (noteTitleInput && noteTitleInput.value.trim()) || "");
        fd.append("mode", targetMode);
        fd.append("start_page", String(startPage || 1));
        fd.append("end_page", String(endPage || 0));

        armStreamStallGuard();
        const res = await fetch(`${API_BASE}/extract-media-stream`, {
          method: "POST",
          body: fd,
          signal: activeStreamAbortController.signal,
        });

        if (!res.ok) {
          let errMsg = `HTTP ${res.status}`;
          try {
            const errJson = await res.json();
            if (errJson && errJson.message) errMsg = errJson.message;
          } catch (_) {
            try {
              const txt = await res.text();
              if (txt) errMsg = txt.slice(0, 200);
            } catch (_2) {}
          }
          throw new Error(errMsg);
        }

        if (res.body && typeof res.body.getReader === "function") {
          const reader = res.body.getReader();
          const decoder = new TextDecoder("utf-8");
          let buffer = "";

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed) continue;
              try {
                handleStreamEvent(JSON.parse(trimmed));
              } catch (parseErr) {
                console.warn("Skipped malformed NDJSON line:", parseErr);
              }
            }
          }

          buffer += decoder.decode();
          if (buffer.trim()) {
            try {
              handleStreamEvent(JSON.parse(buffer.trim()));
            } catch (tailErr) {
              console.warn("Skipped trailing NDJSON line:", tailErr);
            }
          }
        } else {
          // Non-streaming fallback
          const data = await res.json();
          if (data.status === "error") throw new Error(data.message || "Extraction failed");
          handleStreamEvent({ type: "meta", ...data, total_chunks: 1 });
          handleStreamEvent({ type: "chunk", chunk_index: 1, total_chunks: 1, html_content: data.html_content || data.content_html || "" });
          handleStreamEvent({ type: "done", ...data, total_chunks: 1, completed_chunks: 1, failed_chunks: 0 });
        }

        if (!streamDoneEvent && hasAppendedChunk) {
          if (streamStopBtn) streamStopBtn.classList.add("hidden");
          setDraftStatus("unsaved");
          markModeReady(targetMode, targetState.hasContent);
        }
      } catch (err) {
        if (err && err.name === "AbortError") {
          if (streamStopBtn) streamStopBtn.classList.add("hidden");
          const partialMsg = hasAppendedChunk
            ? `Stopped by user — ${streamCompletedCount} section(s) kept.`
            : "Stopped by user.";
          if (streamStatusText) streamStatusText.textContent = partialMsg;
          setTargetStatus(partialMsg);
          if (hasAppendedChunk) {
            setDraftStatus("unsaved");
            if (draftStatusPill) draftStatusPill.textContent = "Unsaved Draft (Partial)";
            markModeReady(targetMode, targetState.hasContent);
          } else {
            setTargetNotes(DEFAULT_EMPTY_NOTES[targetMode], false);
          }
        } else {
          console.error("extract-media-stream error:", err);
          if (streamStopBtn) streamStopBtn.classList.add("hidden");
          if (streamStatusText) streamStatusText.textContent = `Error: ${err.message}`;
          if (!hasAppendedChunk) {
            setTargetNotes(`<div class="error-state">${escapeHtml(err.message)}</div>`, false);
          }
          setTargetStatus(`Error: ${err.message}`);
        }
      } finally {
        clearStreamStallGuard();
        activeStreamAbortController = null;
      }
      return;
    }

    if (targetMode === "exact") {
      targetState.hasVisual = false;
      targetState.diagrams = [];
      if (selectedMode === "exact") {
        visualSlot.innerHTML = "";
        visualSlot.classList.add("hidden");
      }

      const chunkSize = pdfMeta.isDigital ? 20 : 3;
      const chunkDelayMs = pdfMeta.isDigital ? 0 : 800;

      if (isPdfUpload && selectedPageCount > 3) {
        isCancelled = false;
        activeAbortController = new AbortController();

        targetState.notesHtml = "";
        targetState.hasContent = false;
        if (selectedMode === "exact") {
          notesDisplay.innerHTML = "";
        }

        progressContainer.classList.remove("hidden");
        progressFill.style.width = "0%";
        progressText.textContent = `Processing pages ${startPage}–${Math.min(endPage, startPage + chunkSize - 1)} of ${endPage} (0%)...`;
        setTargetStatus(
          pdfMeta.isDigital
            ? `Fast Digital extraction started (pages ${startPage}–${endPage})...`
            : `Scanned extraction started (pages ${startPage}–${endPage})...`
        );

        let processedInChunks = 0;
        let totalChunkDiagrams = 0;

        try {
          for (let chunkStart = startPage; chunkStart <= endPage; chunkStart += chunkSize) {
            if (isCancelled) break;

            const chunkEnd = Math.min(endPage, chunkStart + chunkSize - 1);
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

            if (chunkDelayMs > 0 && chunkEnd < endPage && !isCancelled) {
              await sleepMs(chunkDelayMs);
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
              renderMindmapFromJson(data.data, visualSlot);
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
function initApp() {
  try {
    setMediaCategory("all");
    loadFolders();
    loadSavedNotes();
  } catch (err) {
    console.error("initApp error:", err);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  try {
    initApp();
  } catch (err) {
    console.error("DOMContentLoaded init error:", err);
  }
});
