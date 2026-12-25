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
const explorerTree = document.getElementById("explorerTree");
const notesCountBadge = document.getElementById("notesCountBadge");
const emptyFoldersBanner = document.getElementById("emptyFoldersBanner");
const emptyFoldersCountText = document.getElementById("emptyFoldersCountText");
const reviewEmptyFoldersBtn = document.getElementById("reviewEmptyFoldersBtn");
const dismissEmptyBannerBtn = document.getElementById("dismissEmptyBannerBtn");
const emptyFoldersModal = document.getElementById("emptyFoldersModal");
const emptyFoldersChecklist = document.getElementById("emptyFoldersChecklist");
const cancelEmptyFoldersModalBtn = document.getElementById("cancelEmptyFoldersModalBtn");
const confirmDeleteEmptyFoldersBtn = document.getElementById("confirmDeleteEmptyFoldersBtn");
const singleEmptyFolderModal = document.getElementById("singleEmptyFolderModal");
const singleEmptyFolderBody = document.getElementById("singleEmptyFolderBody");
const keepSingleEmptyFolderBtn = document.getElementById("keepSingleEmptyFolderBtn");
const deleteSingleEmptyFolderBtn = document.getElementById("deleteSingleEmptyFolderBtn");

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
const saveChoiceBanner = document.getElementById("saveChoiceBanner");
const saveChoiceTitle = document.getElementById("saveChoiceTitle");
const saveChoiceBody = document.getElementById("saveChoiceBody");
const btnUpdateExistingNote = document.getElementById("btnUpdateExistingNote");
const btnSaveAsNewNote = document.getElementById("btnSaveAsNewNote");
const btnKeepSavedVersion = document.getElementById("btnKeepSavedVersion");
const appToast = document.getElementById("appToast");
const reextractTargetBanner = document.getElementById("reextractTargetBanner");
const reextractTargetTitle = document.getElementById("reextractTargetTitle");
const reextractTargetHint = document.getElementById("reextractTargetHint");
const cancelReextractBtn = document.getElementById("cancelReextractBtn");
const savedNotePartialPill = document.getElementById("savedNotePartialPill");
const reextractSavedNoteBtn = document.getElementById("reextractSavedNoteBtn");
const savedPartialBanner = document.getElementById("savedPartialBanner");
const savedPartialBody = document.getElementById("savedPartialBody");
const completeSavedNoteBtn = document.getElementById("completeSavedNoteBtn");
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

function showToast(message) {
  try {
    if (!appToast || !message) return;
    if (appToastTimer) clearTimeout(appToastTimer);
    appToast.textContent = String(message);
    appToast.classList.remove("hidden");
    appToastTimer = setTimeout(() => {
      try {
        if (appToast) appToast.classList.add("hidden");
      } catch (_) {}
    }, 4500);
  } catch (err) {
    console.error("showToast error:", err);
  }
}

function hideSaveChoiceBanner() {
  try {
    saveChoiceScenario = null;
    if (saveChoiceBanner) saveChoiceBanner.classList.add("hidden");
    if (btnUpdateExistingNote) btnUpdateExistingNote.classList.remove("hidden");
    if (btnKeepSavedVersion) btnKeepSavedVersion.classList.remove("hidden");
  } catch (err) {
    console.error("hideSaveChoiceBanner error:", err);
  }
}

function showSaveChoiceBanner(scenario, metaObj = null) {
  try {
    if (!saveChoiceBanner || !saveChoiceTitle || !saveChoiceBody) return;
    saveChoiceScenario = scenario;
    saveChoiceTitle.textContent = "Save updated content";

    if (scenario === "A") {
      saveChoiceBody.textContent =
        "A fuller version of this note has finished generating. Would you like to update the existing note or save this version as a new note?";
    } else if (scenario === "B") {
      const existingTitle = (metaObj && metaObj.title) ? String(metaObj.title) : "this source";
      const dateStr = metaObj && metaObj.updated_at ? ` (updated ${new Date(metaObj.updated_at).toLocaleDateString()})` : "";
      saveChoiceBody.textContent =
        `A saved note already exists for "${existingTitle}"${dateStr}. Choose whether to update it or save this version as a new note.`;
    } else if (scenario === "404") {
      saveChoiceTitle.textContent = "Saved note no longer exists";
      saveChoiceBody.textContent =
        "The previously saved note could not be found (it may have been deleted). Save this version as a new note instead.";
      if (btnUpdateExistingNote) btnUpdateExistingNote.classList.add("hidden");
      saveChoiceBanner.classList.remove("hidden");
      return;
    }

    if (btnUpdateExistingNote) btnUpdateExistingNote.classList.remove("hidden");
    if (btnKeepSavedVersion) btnKeepSavedVersion.classList.remove("hidden");
    saveChoiceBanner.classList.remove("hidden");
  } catch (err) {
    console.error("showSaveChoiceBanner error:", err);
  }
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
    } else if (state === "updates") {
      isCurrentDraftSaved = false;
      if (draftStatusPill) {
        draftStatusPill.textContent = "Unsaved updates";
        draftStatusPill.className = "draft-status-pill updates";
      }
      if (saveNoteBtn) {
        saveNoteBtn.textContent = "💾 Save Changes";
        saveNoteBtn.disabled = false;
      }
    } else if (state === "saving_progress") {
      isCurrentDraftSaved = true;
      if (draftStatusPill) {
        draftStatusPill.textContent = "Saved (extraction in progress)";
        draftStatusPill.className = "draft-status-pill saving-progress";
      }
      if (saveNoteBtn) {
        saveNoteBtn.textContent = "Saved ✓";
        saveNoteBtn.disabled = true;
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
      <p>Upload a file or paste a YouTube link, then click "Generate Notes".</p>
    </div>
  `,
  mindmap: `
    <div class="empty-state">
      <span class="icon">🧠</span>
      <p>Upload a file or paste a YouTube link, then click "Generate Notes".</p>
    </div>
  `,
  savedExact: `
    <div class="empty-state">
      <span class="icon">📝</span>
      <p>No notes content saved for this item yet.</p>
    </div>
  `,
  savedMindmap: `
    <div class="empty-state">
      <span class="icon">🧠</span>
      <p>No summary or mindmap saved for this item yet.</p>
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
  // No-op: mode cards removed in favor of unified Notes + Phase 6 Revision tabs
}

function markSavedTabReady(mode, isReady = true) {
  // No-op: saved mode tabs removed in favor of unified Notes + Phase 6 Revision tabs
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
    renderExtractorState(selectedMode);
  } catch (err) {
    console.error("switchExtractorMode error:", err);
  }
}

// Generic delegated handlers for both #notesDisplay and #savedNotesDisplay
function attachNotesDelegatedHandlers(displayEl, getTargetContextFn) {
  try {
    if (!displayEl) return;

    displayEl.addEventListener("input", () => {
      try {
        const ctx = getTargetContextFn();
        saveNotesFromElement(displayEl, ctx.stateObj, ctx.modeKey);
        if (displayEl === notesDisplay && isCurrentDraftSaved) {
          setDraftStatus(linkedSavedNoteId ? "updates" : "unsaved");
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
      targetSlotEl.innerHTML = `<div class="visual-error">Could not render mindmap: ${escapeHtml(err.message)}</div>`;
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
    if (explorerTree) {
      explorerTree.querySelectorAll(".explorer-note-row").forEach((el) => {
        el.classList.remove("active");
      });
    }
    if (savedNotesList) {
      savedNotesList.querySelectorAll(".saved-note-item").forEach((el) => {
        el.classList.remove("active");
      });
    }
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
    renderSavedNoteTab(savedNoteState.activeMode);
  } catch (err) {
    console.error("switchSavedNoteMode error:", err);
  }
}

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

// ===== VS CODE / ANTIGRAVITY-STYLE EXPLORER TREE & EMPTY CLEANUP =====
const EXPLORER_EXPANDED_STORAGE_KEY = "vidyasetu_explorer_expanded_v1";

function loadPersistedExpandedIds() {
  try {
    const raw = localStorage.getItem(EXPLORER_EXPANDED_STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return new Set();
    return new Set(
      arr
        .map((x) => {
          if (typeof x === "number") return `folder:${x}`;
          const s = String(x || "").trim();
          if (/^\d+$/.test(s)) return `folder:${s}`;
          return s;
        })
        .filter((s) => s.startsWith("subject:") || s.startsWith("folder:"))
    );
  } catch (err) {
    return new Set();
  }
}

function savePersistedExpandedIds(keySet) {
  try {
    localStorage.setItem(EXPLORER_EXPANDED_STORAGE_KEY, JSON.stringify(Array.from(keySet)));
  } catch (err) {}
}

const EXPLORER_SVG_CHEVRON = `<svg class="explorer-chevron-svg" width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const EXPLORER_SVG_FOLDER_CLOSED = `<svg class="explorer-folder-svg" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M1.75 3.5C1.75 2.81 2.31 2.25 3 2.25H6.1L7.55 3.75H13C13.69 3.75 14.25 4.31 14.25 5V12.25C14.25 12.94 13.69 13.5 13 13.5H3C2.31 13.5 1.75 12.94 1.75 12.25V3.5Z" fill="#f59e0b" fill-opacity="0.2" stroke="#d97706" stroke-width="1.2"/></svg>`;
const EXPLORER_SVG_FOLDER_OPEN = `<svg class="explorer-folder-svg" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M1.75 3.5C1.75 2.81 2.31 2.25 3 2.25H6.1L7.55 3.75H13C13.69 3.75 14.25 4.31 14.25 5V6.25H3.3L1.75 12.25V3.5Z" fill="#f59e0b" fill-opacity="0.22" stroke="#d97706" stroke-width="1.2"/><path d="M1.9 12.5L3.35 6.5H14.25L12.8 12.5C12.66 13.08 12.14 13.5 11.54 13.5H2.85C2.21 13.5 1.75 12.92 1.9 12.5Z" fill="#fbbf24" fill-opacity="0.28" stroke="#d97706" stroke-width="1.2"/></svg>`;

function getShortFolderLabel(folder) {
  try {
    if (!folder) return "Folder";
    const unit = String(folder.unit || "").trim();
    const subj = String(folder.subject || "").trim();
    if (unit && unit !== "__root__") {
      return unit.includes(" / ") ? unit.split(" / ").pop().trim() : unit;
    }
    return subj || "Folder";
  } catch (err) {
    return "Folder";
  }
}

const explorerState = {
  folders: [],
  notes: [],
  expandedKeys: loadPersistedExpandedIds(),
  emptyFolders: [],
  emptyBannerDismissed: false,
  pendingSingleEmptyFolder: null,
};

function renderFoldersList(folders) {
  try {
    explorerState.folders = Array.isArray(folders) ? folders : [];
    renderExplorerTree();
  } catch (err) {
    console.error("renderFoldersList error:", err);
  }
}

function renderSavedNotesList(notes) {
  try {
    explorerState.notes = Array.isArray(notes) ? notes : [];
    if (notesCountBadge) notesCountBadge.textContent = String(explorerState.notes.length);
    renderExplorerTree();
  } catch (err) {
    console.error("renderSavedNotesList error:", err);
  }
}

function renderExplorerTree() {
  try {
    if (!explorerTree) return;
    const folders = explorerState.folders || [];
    const notes = explorerState.notes || [];
    const searchQuery = searchNotesInput ? searchNotesInput.value.trim().toLowerCase() : "";

    const folderById = new Map();
    const childrenByParent = new Map();
    const folderByKey = new Map();

    folders.forEach((f) => {
      folderById.set(Number(f.id), f);
      const pid = f.parent_id ? Number(f.parent_id) : 0;
      if (!childrenByParent.has(pid)) childrenByParent.set(pid, []);
      childrenByParent.get(pid).push(f);
      folderByKey.set(`${String(f.subject || "").trim().toLowerCase()}|||${String(f.unit || "").trim().toLowerCase()}`, f);
    });

    const notesByFolderId = new Map();
    const unfiledNotes = [];
    notes.forEach((n) => {
      let matchFolder = null;
      if (n.folder_id && folderById.has(Number(n.folder_id))) {
        matchFolder = folderById.get(Number(n.folder_id));
      } else {
        matchFolder = folderByKey.get(
          `${String(n.subject || "").trim().toLowerCase()}|||${String(n.unit || "").trim().toLowerCase()}`
        );
      }
      if (matchFolder) {
        if (!notesByFolderId.has(matchFolder.id)) notesByFolderId.set(matchFolder.id, []);
        notesByFolderId.get(matchFolder.id).push(n);
      } else {
        unfiledNotes.push(n);
      }
    });

    // Sort notes alphabetically (case-insensitive) inside each folder and at root
    const sortByTitle = (a, b) =>
      String(a.title || "").localeCompare(String(b.title || ""), undefined, { sensitivity: "base" });
    notesByFolderId.forEach((arr) => arr.sort(sortByTitle));
    unfiledNotes.sort(sortByTitle);

    const countNestedNotes = (fid) => {
      let total = (notesByFolderId.get(fid) || []).length;
      const kids = childrenByParent.get(fid) || [];
      kids.forEach((k) => {
        total += countNestedNotes(k.id);
      });
      return total;
    };

    // Group root folders (parent_id == null) into virtual Subject nodes when subject & unit are distinct
    const subjectGroupsMap = new Map(); // lowerSubject -> { key, label, folders: [] }
    const directRootFolders = [];

    (childrenByParent.get(0) || []).forEach((f) => {
      const subj = String(f.subject || "").trim();
      const unit = String(f.unit || "").trim();
      if (subj && unit && unit !== "__root__" && unit.toLowerCase() !== subj.toLowerCase()) {
        const sLower = subj.toLowerCase();
        if (!subjectGroupsMap.has(sLower)) {
          subjectGroupsMap.set(sLower, {
            key: `subject:${sLower}`,
            subjectKey: sLower,
            label: subj,
            folders: [],
          });
        }
        subjectGroupsMap.get(sLower).folders.push(f);
      } else {
        directRootFolders.push(f);
      }
    });

    // When searching, auto-expand matching Subject groups and ancestor folders without overwriting localStorage
    const searchExpandedKeys = new Set();
    if (searchQuery) {
      notes.forEach((n) => {
        let f =
          n.folder_id && folderById.has(Number(n.folder_id))
            ? folderById.get(Number(n.folder_id))
            : folderByKey.get(
                `${String(n.subject || "").trim().toLowerCase()}|||${String(n.unit || "").trim().toLowerCase()}`
              );
        while (f) {
          searchExpandedKeys.add(`folder:${f.id}`);
          if (!f.parent_id) {
            const sLower = String(f.subject || "").trim().toLowerCase();
            if (subjectGroupsMap.has(sLower)) {
              searchExpandedKeys.add(`subject:${sLower}`);
            }
          }
          f = f.parent_id ? folderById.get(Number(f.parent_id)) : null;
        }
      });
    }

    const renderNoteRowHtml = (n) => {
      const isActive = activeSidebarNoteId === n.id;
      const badgeInfo = getSourceBadgeInfo(n.source_type);
      const safeTitle = escapeHtml(n.title || "Untitled Note");
      return `
        <div class="explorer-row explorer-note-row ${isActive ? "active" : ""}" role="treeitem" tabindex="0" data-note-id="${n.id}" title="${safeTitle}">
          <div class="explorer-row-main">
            <span class="explorer-chevron-spacer" aria-hidden="true"></span>
            <span class="explorer-icon">${badgeInfo.icon}</span>
            <span class="explorer-label">${safeTitle}</span>
          </div>
          <div class="explorer-actions">
            <button type="button" class="explorer-action-btn btn-delete-note" data-delete-id="${n.id}" title="Delete Note">🗑️</button>
          </div>
        </div>
      `;
    };

    const renderFolderNodeHtml = (f) => {
      const childFolders = (childrenByParent.get(f.id) || []).sort((a, b) =>
        getShortFolderLabel(a).localeCompare(getShortFolderLabel(b), undefined, { sensitivity: "base" })
      );
      const directNotes = notesByFolderId.get(f.id) || [];
      const totalNested = countNestedNotes(f.id);

      if (searchQuery && totalNested === 0) {
        return "";
      }

      const nodeKey = `folder:${f.id}`;
      const isExpanded = searchQuery
        ? searchExpandedKeys.has(nodeKey)
        : explorerState.expandedKeys.has(nodeKey);
      const iconSvg = isExpanded ? EXPLORER_SVG_FOLDER_OPEN : EXPLORER_SVG_FOLDER_CLOSED;
      const shortLabel = escapeHtml(getShortFolderLabel(f));

      const childrenHtml =
        childFolders.map((cf) => renderFolderNodeHtml(cf)).join("") +
        directNotes.map((n) => renderNoteRowHtml(n)).join("");

      return `
        <div class="explorer-node" data-folder-node-id="${f.id}">
          <div class="explorer-row explorer-folder-row ${isExpanded ? "expanded" : ""}" role="treeitem" aria-expanded="${isExpanded ? "true" : "false"}" tabindex="0" data-node-key="${nodeKey}" data-folder-id="${f.id}" title="${shortLabel}">
            <div class="explorer-row-main">
              <span class="explorer-chevron">${EXPLORER_SVG_CHEVRON}</span>
              <span class="explorer-icon">${iconSvg}</span>
              <span class="explorer-label">${shortLabel}</span>
            </div>
            ${!isExpanded && totalNested > 0 ? `<span class="explorer-count-badge">${totalNested}</span>` : ""}
            <div class="explorer-actions">
              <button type="button" class="explorer-action-btn btn-add-subfolder" data-parent-id="${f.id}" title="New Subfolder">+</button>
              <button type="button" class="explorer-action-btn btn-rename-folder" data-folder-id="${f.id}" title="Rename Folder">✎</button>
              <button type="button" class="explorer-action-btn btn-delete-folder" data-folder-id="${f.id}" title="Delete Folder">🗑️</button>
            </div>
          </div>
          <div class="explorer-children ${isExpanded ? "" : "hidden"}" role="group">
            ${childrenHtml || `<div class="sidebar-empty" style="padding:4px 6px;font-size:11px;text-align:left;">Empty folder</div>`}
          </div>
        </div>
      `;
    };

    const renderSubjectGroupHtml = (group) => {
      const sortedFolders = [...group.folders].sort((a, b) =>
        getShortFolderLabel(a).localeCompare(getShortFolderLabel(b), undefined, { sensitivity: "base" })
      );
      const totalNested = sortedFolders.reduce((sum, f) => sum + countNestedNotes(f.id), 0);

      if (searchQuery && totalNested === 0) {
        return "";
      }

      const isExpanded = searchQuery
        ? searchExpandedKeys.has(group.key)
        : explorerState.expandedKeys.has(group.key);
      const iconSvg = isExpanded ? EXPLORER_SVG_FOLDER_OPEN : EXPLORER_SVG_FOLDER_CLOSED;
      const safeLabel = escapeHtml(group.label);
      const childrenHtml = sortedFolders.map((f) => renderFolderNodeHtml(f)).join("");

      return `
        <div class="explorer-node" data-subject-key="${escapeHtml(group.key)}">
          <div class="explorer-row explorer-folder-row explorer-subject-row ${isExpanded ? "expanded" : ""}" role="treeitem" aria-expanded="${isExpanded ? "true" : "false"}" tabindex="0" data-node-key="${escapeHtml(group.key)}" data-subject-label="${safeLabel}" title="${safeLabel}">
            <div class="explorer-row-main">
              <span class="explorer-chevron">${EXPLORER_SVG_CHEVRON}</span>
              <span class="explorer-icon">${iconSvg}</span>
              <span class="explorer-label">${safeLabel}</span>
            </div>
            ${!isExpanded && totalNested > 0 ? `<span class="explorer-count-badge">${totalNested}</span>` : ""}
            <div class="explorer-actions">
              <button type="button" class="explorer-action-btn btn-add-unit-to-subject" data-subject-label="${safeLabel}" title="New Folder in ${safeLabel}">+</button>
            </div>
          </div>
          <div class="explorer-children ${isExpanded ? "" : "hidden"}" role="group">
            ${childrenHtml}
          </div>
        </div>
      `;
    };

    const sortedGroups = Array.from(subjectGroupsMap.values()).sort((a, b) =>
      a.label.localeCompare(b.label, undefined, { sensitivity: "base" })
    );
    const sortedDirectRoots = [...directRootFolders].sort((a, b) =>
      getShortFolderLabel(a).localeCompare(getShortFolderLabel(b), undefined, { sensitivity: "base" })
    );

    const treeHtml =
      sortedGroups.map((g) => renderSubjectGroupHtml(g)).join("") +
      sortedDirectRoots.map((f) => renderFolderNodeHtml(f)).join("") +
      unfiledNotes.map((n) => renderNoteRowHtml(n)).join("");

    explorerTree.innerHTML =
      treeHtml || `<div class="sidebar-empty">No folders or notes found.</div>`;

    bindExplorerEvents();
  } catch (err) {
    console.error("renderExplorerTree error:", err);
  }
}

function expandNoteAncestors(note) {
  try {
    if (!note) return;
    const folders = explorerState.folders || [];
    const folderById = new Map();
    folders.forEach((f) => folderById.set(Number(f.id), f));

    let matchFolder = null;
    if (note.folder_id && folderById.has(Number(note.folder_id))) {
      matchFolder = folderById.get(Number(note.folder_id));
    } else {
      const sLower = String(note.subject || "").trim().toLowerCase();
      const uLower = String(note.unit || "").trim().toLowerCase();
      matchFolder = folders.find(
        (f) =>
          String(f.subject || "").trim().toLowerCase() === sLower &&
          String(f.unit || "").trim().toLowerCase() === uLower
      );
    }

    let changed = false;
    let curr = matchFolder;
    while (curr) {
      const fKey = `folder:${curr.id}`;
      if (!explorerState.expandedKeys.has(fKey)) {
        explorerState.expandedKeys.add(fKey);
        changed = true;
      }
      if (!curr.parent_id) {
        const subj = String(curr.subject || "").trim();
        const unit = String(curr.unit || "").trim();
        if (subj && unit && unit !== "__root__" && unit.toLowerCase() !== subj.toLowerCase()) {
          const sKey = `subject:${subj.toLowerCase()}`;
          if (!explorerState.expandedKeys.has(sKey)) {
            explorerState.expandedKeys.add(sKey);
            changed = true;
          }
        }
      }
      curr = curr.parent_id ? folderById.get(Number(curr.parent_id)) : null;
    }

    if (changed) {
      savePersistedExpandedIds(explorerState.expandedKeys);
      renderExplorerTree();
    }
  } catch (err) {
    console.error("expandNoteAncestors error:", err);
  }
}

function toggleExplorerNode(nodeKey, forceState = null) {
  try {
    const key = String(nodeKey || "").trim();
    if (!key) return;
    const isCurrentlyExpanded = explorerState.expandedKeys.has(key);
    const nextState = forceState === null ? !isCurrentlyExpanded : Boolean(forceState);
    if (nextState) explorerState.expandedKeys.add(key);
    else explorerState.expandedKeys.delete(key);
    savePersistedExpandedIds(explorerState.expandedKeys);
    renderExplorerTree();
  } catch (err) {
    console.error("toggleExplorerNode error:", err);
  }
}

function bindExplorerEvents() {
  try {
    if (!explorerTree) return;

    explorerTree.querySelectorAll(".explorer-folder-row").forEach((row) => {
      row.addEventListener("click", (e) => {
        try {
          if (e.target && e.target.closest(".explorer-actions")) return;
          toggleExplorerNode(row.getAttribute("data-node-key"));
        } catch (err) {
          console.error("Folder row click error:", err);
        }
      });

      row.addEventListener("keydown", (e) => {
        try {
          const nKey = row.getAttribute("data-node-key");
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggleExplorerNode(nKey);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            toggleExplorerNode(nKey, true);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            toggleExplorerNode(nKey, false);
          }
        } catch (err) {
          console.error("Folder row keydown error:", err);
        }
      });
    });

    explorerTree.querySelectorAll(".btn-add-unit-to-subject").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        try {
          e.stopPropagation();
          const subj = btn.getAttribute("data-subject-label") || "";
          if (newFolderForm) newFolderForm.classList.remove("hidden");
          if (folderSubjectInput) folderSubjectInput.value = subj;
          if (folderUnitInput) {
            folderUnitInput.value = "";
            folderUnitInput.focus();
          }
        } catch (err) {
          console.error("btn-add-unit-to-subject error:", err);
        }
      });
    });

    explorerTree.querySelectorAll(".explorer-note-row").forEach((row) => {
      row.addEventListener("click", (e) => {
        try {
          if (e.target && e.target.closest(".explorer-actions")) return;
          const id = Number(row.getAttribute("data-note-id"));
          if (id) openSavedNote(id);
        } catch (err) {
          console.error("Note row click error:", err);
        }
      });

      row.addEventListener("keydown", (e) => {
        try {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            const id = Number(row.getAttribute("data-note-id"));
            if (id) openSavedNote(id);
          }
        } catch (err) {
          console.error("Note row keydown error:", err);
        }
      });
    });

    explorerTree.querySelectorAll(".btn-add-subfolder").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        try {
          e.stopPropagation();
          const parentId = Number(btn.getAttribute("data-parent-id"));
          const subName = prompt("Enter subfolder name:");
          if (!subName || !subName.trim()) return;
          const parentFolder = explorerState.folders.find((f) => Number(f.id) === parentId);
          const subj = parentFolder ? `${parentFolder.subject} / ${parentId}` : `Sub_${parentId}`;
          const res = await fetch(`${API_BASE}/folders`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ subject: subj, unit: subName.trim(), name: subName.trim(), parent_id: parentId }),
          });
          const data = await res.json();
          if (!res.ok || data.status === "error") throw new Error(data.message || `HTTP ${res.status}`);
          explorerState.expandedKeys.add(`folder:${parentId}`);
          savePersistedExpandedIds(explorerState.expandedKeys);
          await loadFolders();
          await checkEmptyFoldersBanner();
        } catch (err) {
          console.error("btn-add-subfolder error:", err);
          showToast(`Could not create subfolder: ${err.message}`);
        }
      });
    });

    explorerTree.querySelectorAll(".btn-rename-folder").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        try {
          e.stopPropagation();
          const fid = Number(btn.getAttribute("data-folder-id"));
          const folder = explorerState.folders.find((f) => Number(f.id) === fid);
          const currentLabel = folder ? (folder.parent_id ? folder.unit : folder.name) : "";
          const newName = prompt("Rename folder:", currentLabel);
          if (!newName || !newName.trim() || newName.trim() === currentLabel) return;
          const res = await fetch(`${API_BASE}/folders/${fid}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: newName.trim() }),
          });
          const data = await res.json();
          if (!res.ok || data.status === "error") throw new Error(data.message || `HTTP ${res.status}`);
          await loadFolders();
          await loadSavedNotes();
        } catch (err) {
          console.error("btn-rename-folder error:", err);
          showToast(`Could not rename folder: ${err.message}`);
        }
      });
    });

    explorerTree.querySelectorAll(".btn-delete-folder").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        try {
          e.stopPropagation();
          const fid = Number(btn.getAttribute("data-folder-id"));
          const folder = explorerState.folders.find((f) => Number(f.id) === fid);
          const fname = (folder && folder.name) || "this folder";
          if (!confirm(`Delete "${fname}"? (Only empty folders can be deleted.)`)) return;
          const res = await fetch(`${API_BASE}/folders/${fid}`, { method: "DELETE" });
          const data = await res.json();
          if (!res.ok || data.status === "error") throw new Error(data.message || `HTTP ${res.status}`);
          await loadFolders();
          await checkEmptyFoldersBanner();
          showToast("Folder deleted.");
        } catch (err) {
          console.error("btn-delete-folder error:", err);
          showToast(err.message);
        }
      });
    });

    explorerTree.querySelectorAll(".btn-delete-note").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        try {
          e.stopPropagation();
          const id = Number(btn.getAttribute("data-delete-id"));
          if (!id) return;
          if (!confirm("Are you sure you want to delete this saved note?")) return;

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
          if (data.emptied_folder) {
            promptSingleEmptyFolder(data.emptied_folder);
          } else {
            await checkEmptyFoldersBanner();
          }
        } catch (err) {
          console.error("Delete note error:", err);
          if (statusText) statusText.textContent = `Delete failed: ${err.message}`;
        }
      });
    });
  } catch (err) {
    console.error("bindExplorerEvents error:", err);
  }
}

async function checkEmptyFoldersBanner() {
  try {
    if (!emptyFoldersBanner || explorerState.emptyBannerDismissed) return;
    const res = await fetch(`${API_BASE}/folders/empty`);
    if (!res.ok) return;
    const data = await res.json();
    const folders = Array.isArray(data.folders) ? data.folders : [];
    explorerState.emptyFolders = folders;
    if (folders.length > 0) {
      if (emptyFoldersCountText) {
        emptyFoldersCountText.textContent = `${folders.length} empty ${folders.length === 1 ? "folder" : "folders"}`;
      }
      emptyFoldersBanner.classList.remove("hidden");
    } else {
      emptyFoldersBanner.classList.add("hidden");
    }
  } catch (err) {
    console.error("checkEmptyFoldersBanner error:", err);
  }
}

function promptSingleEmptyFolder(folderObj) {
  try {
    if (!folderObj || !singleEmptyFolderModal || !singleEmptyFolderBody) return;
    explorerState.pendingSingleEmptyFolder = folderObj;
    singleEmptyFolderBody.textContent = `"${folderObj.name || "This folder"}" is now empty. Would you like to delete it?`;
    singleEmptyFolderModal.classList.remove("hidden");
  } catch (err) {
    console.error("promptSingleEmptyFolder error:", err);
  }
}

if (dismissEmptyBannerBtn && emptyFoldersBanner) {
  dismissEmptyBannerBtn.addEventListener("click", () => {
    try {
      explorerState.emptyBannerDismissed = true;
      emptyFoldersBanner.classList.add("hidden");
    } catch (err) {}
  });
}

if (reviewEmptyFoldersBtn && emptyFoldersModal && emptyFoldersChecklist) {
  reviewEmptyFoldersBtn.addEventListener("click", async () => {
    try {
      await checkEmptyFoldersBanner();
      const empty = explorerState.emptyFolders || [];
      if (!empty.length) {
        showToast("No empty folders found.");
        return;
      }
      emptyFoldersChecklist.innerHTML = empty
        .map(
          (f) => `
          <label class="empty-folder-check-item">
            <input type="checkbox" class="empty-folder-checkbox" value="${f.id}" checked />
            <span>📁 ${escapeHtml(f.name || f.unit)}</span>
          </label>`
        )
        .join("");
      emptyFoldersModal.classList.remove("hidden");
    } catch (err) {
      console.error("reviewEmptyFoldersBtn error:", err);
    }
  });
}

if (cancelEmptyFoldersModalBtn && emptyFoldersModal) {
  cancelEmptyFoldersModalBtn.addEventListener("click", () => {
    try {
      explorerState.emptyBannerDismissed = true;
      emptyFoldersModal.classList.add("hidden");
      if (emptyFoldersBanner) emptyFoldersBanner.classList.add("hidden");
    } catch (err) {}
  });
}

if (confirmDeleteEmptyFoldersBtn && emptyFoldersModal && emptyFoldersChecklist) {
  confirmDeleteEmptyFoldersBtn.addEventListener("click", async () => {
    try {
      const checkedIds = Array.from(emptyFoldersChecklist.querySelectorAll(".empty-folder-checkbox:checked"))
        .map((cb) => Number(cb.value))
        .filter(Boolean);
      if (!checkedIds.length) {
        emptyFoldersModal.classList.add("hidden");
        return;
      }
      confirmDeleteEmptyFoldersBtn.disabled = true;
      const res = await fetch(`${API_BASE}/folders/cleanup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder_ids: checkedIds }),
      });
      const data = await res.json();
      if (!res.ok || data.status === "error") throw new Error(data.message || `HTTP ${res.status}`);
      emptyFoldersModal.classList.add("hidden");
      await loadFolders();
      await checkEmptyFoldersBanner();
      const delCount = Array.isArray(data.deleted_ids) ? data.deleted_ids.length : 0;
      showToast(`Deleted ${delCount} empty ${delCount === 1 ? "folder" : "folders"}.`);
    } catch (err) {
      console.error("confirmDeleteEmptyFoldersBtn error:", err);
      showToast(`Cleanup failed: ${err.message}`);
    } finally {
      confirmDeleteEmptyFoldersBtn.disabled = false;
    }
  });
}

if (keepSingleEmptyFolderBtn && singleEmptyFolderModal) {
  keepSingleEmptyFolderBtn.addEventListener("click", () => {
    try {
      explorerState.pendingSingleEmptyFolder = null;
      singleEmptyFolderModal.classList.add("hidden");
    } catch (err) {}
  });
}

if (deleteSingleEmptyFolderBtn && singleEmptyFolderModal) {
  deleteSingleEmptyFolderBtn.addEventListener("click", async () => {
    try {
      const target = explorerState.pendingSingleEmptyFolder;
      if (!target || !target.id) return;
      deleteSingleEmptyFolderBtn.disabled = true;
      const res = await fetch(`${API_BASE}/folders/${target.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || data.status === "error") throw new Error(data.message || `HTTP ${res.status}`);
      explorerState.pendingSingleEmptyFolder = null;
      singleEmptyFolderModal.classList.add("hidden");
      await loadFolders();
      await checkEmptyFoldersBanner();
      showToast("Empty folder deleted.");
    } catch (err) {
      console.error("deleteSingleEmptyFolderBtn error:", err);
      showToast(err.message);
    } finally {
      deleteSingleEmptyFolderBtn.disabled = false;
    }
  });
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
      statusText.textContent = "Please enter a Subject name to add a folder.";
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
    await checkEmptyFoldersBanner();
  } catch (err) {
    console.error("addFolderBtn click error:", err);
    statusText.textContent = `Could not add folder: ${err.message}`;
  }
});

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
    if (isExtracting) {
      if (!confirm("Extraction is still running. Switch notes and stop the current extraction?")) {
        return;
      }
      try {
        if (activeStreamAbortController) activeStreamAbortController.abort();
        if (activeAbortController) activeAbortController.abort();
      } catch (_) {}
      isExtracting = false;
    }

    const res = await fetch(`${API_BASE}/notes/${noteId}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.status === "error" || !data.note) {
      throw new Error(data.message || "Could not load note");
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
      title: note.title || "Untitled Note",
      subject: note.subject || "General",
      unit: note.unit || "Unit 1",
      sourceType: note.source_type || "image",
      sourceRef: note.source_ref || "",
      updatedAt: note.updated_at || "",
      isPartial: Boolean(note.is_partial),
      completedChunks: Number(note.completed_chunks || 0),
      totalChunks: Number(note.total_chunks || 0),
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

    // Partial-note pill, banner, and Re-extract button
    if (savedNotePartialPill) {
      if (savedNoteState.isPartial) {
        const partsInfo =
          savedNoteState.totalChunks > 0
            ? ` (${savedNoteState.completedChunks} / ${savedNoteState.totalChunks} parts saved)`
            : "";
        savedNotePartialPill.textContent = `Partial note${partsInfo}`;
        savedNotePartialPill.classList.remove("hidden");
      } else {
        savedNotePartialPill.classList.add("hidden");
      }
    }
    if (savedPartialBanner && savedPartialBody) {
      if (savedNoteState.isPartial) {
        if (savedNoteState.sourceType === "youtube") {
          savedPartialBody.textContent =
            "This note was saved before extraction finished. You can re-run extraction to update it with the full content.";
        } else {
          const refLabel = savedNoteState.sourceRef || "the original file";
          savedPartialBody.textContent =
            `This note was saved before extraction finished. Re-select "${refLabel}" to generate the full version and update this note.`;
        }
        savedPartialBanner.classList.remove("hidden");
      } else {
        savedPartialBanner.classList.add("hidden");
      }
    }
    if (reextractSavedNoteBtn) {
      reextractSavedNoteBtn.classList.toggle("hidden", !savedNoteState.sourceRef);
    }

    markSavedTabReady("exact", hasExact);
    markSavedTabReady("mindmap", hasMindmap);

    showSavedNoteView();
    renderSavedNoteTab(defaultMode);
    expandNoteAncestors(note);
    if (typeof resetRevisionScope === "function") {
      resetRevisionScope("saved", note.id);
      switchRevisionTab("saved", "notes");
      fetchNoteRevision("saved", note.id);
    }
    await loadSavedNotes();
  } catch (err) {
    console.error("openSavedNote error:", err);
    statusText.textContent = `Error opening note: ${err.message}`;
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
      hideSaveChoiceBanner();
      clearReextractTarget();
      currentDraft = null;
      lastSavedExtractorNoteId = null;
      linkedSavedNoteId = null;
      linkedSavedNoteMeta = null;
      streamProgressMeta = { isPartial: false, completedChunks: 0, totalChunks: 0 };
      if (typeof resetRevisionScope === "function") {
        resetRevisionScope("extractor", null);
        switchRevisionTab("extractor", "notes");
      }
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

function buildExtractorNotePayload() {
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

  return {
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
    is_partial: isExtracting || Boolean(streamProgressMeta.isPartial),
    completed_chunks: Number(streamProgressMeta.completedChunks || 0),
    total_chunks: Number(streamProgressMeta.totalChunks || 0),
  };
}

function setSaveButtonsDisabled(disabled) {
  try {
    if (saveNoteBtn) saveNoteBtn.disabled = disabled;
    if (btnUpdateExistingNote) btnUpdateExistingNote.disabled = disabled;
    if (btnSaveAsNewNote) btnSaveAsNewNote.disabled = disabled;
  } catch (err) {
    console.error("setSaveButtonsDisabled error:", err);
  }
}

async function performSaveAsNewNote() {
  if (isSavingDraft) return;
  try {
    const payload = buildExtractorNotePayload();
    if (!payload.exact_html && !payload.mindmap_html && !payload.mindmap_json) {
      if (statusText) statusText.textContent = "Please generate notes first before saving.";
      return;
    }

    isSavingDraft = true;
    setSaveButtonsDisabled(true);
    if (saveNoteBtn) saveNoteBtn.textContent = "Saving...";

    const res = await fetch(`${API_BASE}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.status === "error") throw new Error(data.message || "Save failed");

    const newId = Number(data.id);
    linkedSavedNoteId = newId || null;
    linkedSavedNoteMeta = newId ? { id: newId, title: payload.title, updated_at: new Date().toISOString() } : null;
    lastSavedExtractorNoteId = newId || null;

    hideSaveChoiceBanner();
    if (isExtracting) {
      setDraftStatus("saving_progress");
      if (statusText) statusText.textContent = "Partial snapshot saved — extraction is still running...";
      showToast("Partial note saved. Extraction continues in the background.");
    } else {
      clearReextractTarget();
      setDraftStatus("saved");
      if (statusText) statusText.textContent = "Note saved to library!";
      showToast("Saved as a new note.");
    }

    await loadFolders();
    await loadSavedNotes();
    if (newId && typeof revisionState !== "undefined" && revisionState.extractor) {
      revisionState.extractor.noteId = newId;
      if (pendingRevisionTabAfterSave) {
        const nextTab = pendingRevisionTabAfterSave;
        pendingRevisionTabAfterSave = null;
        await switchRevisionTab("extractor", nextTab);
      } else {
        fetchNoteRevision("extractor", newId);
      }
    }
  } catch (err) {
    console.error("performSaveAsNewNote error:", err);
    if (statusText) statusText.textContent = `Save failed: ${err.message}`;
    setSaveButtonsDisabled(false);
    if (saveNoteBtn) saveNoteBtn.textContent = "💾 Save to Notes";
  } finally {
    isSavingDraft = false;
    if (btnUpdateExistingNote) btnUpdateExistingNote.disabled = false;
    if (btnSaveAsNewNote) btnSaveAsNewNote.disabled = false;
  }
}

async function performUpdateExistingNote() {
  if (isSavingDraft || !linkedSavedNoteId) return;
  try {
    const payload = buildExtractorNotePayload();
    if (!payload.exact_html && !payload.mindmap_html && !payload.mindmap_json) {
      if (statusText) statusText.textContent = "Please generate notes first before saving.";
      return;
    }

    isSavingDraft = true;
    setSaveButtonsDisabled(true);
    if (btnUpdateExistingNote) btnUpdateExistingNote.textContent = "Updating...";
    if (saveNoteBtn) saveNoteBtn.textContent = "Updating...";

    const res = await fetch(`${API_BASE}/notes/${linkedSavedNoteId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.status === 404) {
      linkedSavedNoteId = null;
      linkedSavedNoteMeta = null;
      showSaveChoiceBanner("404");
      setDraftStatus("unsaved");
      showToast("Saved note was not found — save as a new note instead.");
      return;
    }

    const data = await res.json();
    if (!res.ok || data.status === "error") throw new Error(data.message || `HTTP ${res.status}`);

    lastSavedExtractorNoteId = linkedSavedNoteId;
    hideSaveChoiceBanner();
    if (isExtracting) {
      setDraftStatus("saving_progress");
      if (statusText) statusText.textContent = "Partial snapshot updated — extraction is still running...";
      showToast("Partial note updated. Extraction continues in the background.");
    } else {
      clearReextractTarget();
      setDraftStatus("saved");
      if (statusText) statusText.textContent = "Note updated in library!";
      showToast(
        data.has_revision_tools
          ? "Note updated. Regenerate Summary, Flashcards, or Cheat Sheet to include the new content."
          : "Note updated successfully."
      );
    }

    await loadFolders();
    await loadSavedNotes();
  } catch (err) {
    console.error("performUpdateExistingNote error:", err);
    if (statusText) statusText.textContent = `Update failed: ${err.message}`;
    setSaveButtonsDisabled(false);
    if (saveNoteBtn) saveNoteBtn.textContent = "💾 Save Changes";
  } finally {
    isSavingDraft = false;
    if (btnUpdateExistingNote) {
      btnUpdateExistingNote.disabled = false;
      btnUpdateExistingNote.textContent = "Update Existing Note";
    }
    if (btnSaveAsNewNote) btnSaveAsNewNote.disabled = false;
  }
}

async function checkDuplicateSourceMatch(sourceType, sourceRef) {
  try {
    const cleanRef = (sourceRef || "").trim();
    if (!cleanRef) return null;
    const params = new URLSearchParams({
      source_type: sourceType || "",
      source_ref: cleanRef,
    });
    const res = await fetch(`${API_BASE}/notes-lookup?${params.toString()}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data && data.match ? data.match : null;
  } catch (err) {
    console.error("checkDuplicateSourceMatch error:", err);
    return null;
  }
}

if (btnUpdateExistingNote) {
  btnUpdateExistingNote.addEventListener("click", () => {
    try {
      performUpdateExistingNote();
    } catch (err) {
      console.error("btnUpdateExistingNote click error:", err);
    }
  });
}

if (btnSaveAsNewNote) {
  btnSaveAsNewNote.addEventListener("click", () => {
    try {
      performSaveAsNewNote();
    } catch (err) {
      console.error("btnSaveAsNewNote click error:", err);
    }
  });
}

function clearReextractTarget() {
  try {
    pendingReextractNote = null;
    if (reextractTargetBanner) reextractTargetBanner.classList.add("hidden");
    if (reextractTargetTitle) reextractTargetTitle.textContent = "";
    if (reextractTargetHint) reextractTargetHint.textContent = "";
  } catch (err) {
    console.error("clearReextractTarget error:", err);
  }
}

async function startReextractForSavedNote() {
  try {
    if (!savedNoteState || !savedNoteState.noteId) return;
    const targetInfo = {
      id: savedNoteState.noteId,
      title: (savedNoteTitle && savedNoteTitle.value.trim()) || savedNoteState.title || "Untitled Note",
      subject: (savedNoteSubject && savedNoteSubject.value.trim()) || savedNoteState.subject || "General",
      unit: (savedNoteUnit && savedNoteUnit.value.trim()) || savedNoteState.unit || "Unit 1",
      sourceType: savedNoteState.sourceType || "image",
      sourceRef: savedNoteState.sourceRef || "",
      updatedAt: savedNoteState.updatedAt || "",
    };

    pendingReextractNote = targetInfo;
    linkedSavedNoteId = targetInfo.id;
    linkedSavedNoteMeta = {
      id: targetInfo.id,
      title: targetInfo.title,
      updated_at: targetInfo.updatedAt,
    };

    if (noteTitleInput) noteTitleInput.value = targetInfo.title;
    if (noteSubjectInput) noteSubjectInput.value = targetInfo.subject;
    if (noteUnitInput) noteUnitInput.value = targetInfo.unit;

    showExtractorView();

    if (reextractTargetBanner && reextractTargetTitle && reextractTargetHint) {
      reextractTargetTitle.textContent = `Updating: "${targetInfo.title}"`;
      reextractTargetHint.textContent =
        targetInfo.sourceType === "youtube"
          ? `YouTube source: ${targetInfo.sourceRef}`
          : `Please select "${targetInfo.sourceRef || "the original file"}" below to generate the full version.`;
      reextractTargetBanner.classList.remove("hidden");
    }

    if (targetInfo.sourceType === "youtube" && targetInfo.sourceRef) {
      setMediaCategory("video");
      if (youtubeSourcePanel) youtubeSourcePanel.classList.remove("hidden");
      activeInputSource = "youtube";
      if (youtubeUrlInput) youtubeUrlInput.value = targetInfo.sourceRef;
      await fetchYoutubeInfo();
      if (confirm(`Re-extract full notes from this YouTube video to update "${targetInfo.title}"?`)) {
        if (extractBtn) extractBtn.click();
      }
    } else {
      setMediaCategory("all");
      if (youtubeSourcePanel) youtubeSourcePanel.classList.add("hidden");
      activeInputSource = "file";
      if (universalDropzone) {
        universalDropzone.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      if (notesInput) {
        notesInput.click();
      }
    }
  } catch (err) {
    console.error("startReextractForSavedNote error:", err);
  }
}

if (completeSavedNoteBtn) {
  completeSavedNoteBtn.addEventListener("click", () => {
    try {
      startReextractForSavedNote();
    } catch (err) {
      console.error("completeSavedNoteBtn click error:", err);
    }
  });
}

if (reextractSavedNoteBtn) {
  reextractSavedNoteBtn.addEventListener("click", () => {
    try {
      startReextractForSavedNote();
    } catch (err) {
      console.error("reextractSavedNoteBtn click error:", err);
    }
  });
}

if (cancelReextractBtn) {
  cancelReextractBtn.addEventListener("click", () => {
    try {
      clearReextractTarget();
      linkedSavedNoteId = null;
      linkedSavedNoteMeta = null;
      hideSaveChoiceBanner();
    } catch (err) {
      console.error("cancelReextractBtn click error:", err);
    }
  });
}

if (btnKeepSavedVersion) {
  btnKeepSavedVersion.addEventListener("click", () => {
    try {
      if (saveChoiceBanner) saveChoiceBanner.classList.add("hidden");
    } catch (err) {
      console.error("btnKeepSavedVersion click error:", err);
    }
  });
}

// Extractor Save Button (explicit user action: handles Scenario A updates, Scenario B duplicate check, or new save)
if (saveNoteBtn) {
  saveNoteBtn.addEventListener("click", async () => {
    if (isSavingDraft || isCurrentDraftSaved) return;
    try {
      const payload = buildExtractorNotePayload();
      if (!payload.exact_html && !payload.mindmap_html && !payload.mindmap_json) {
        if (statusText) statusText.textContent = "Please generate notes first before saving.";
        return;
      }

      if (linkedSavedNoteId) {
        showSaveChoiceBanner(saveChoiceScenario || "A", linkedSavedNoteMeta);
        return;
      }

      const match = await checkDuplicateSourceMatch(payload.source_type, payload.source_ref);
      if (match && match.id) {
        linkedSavedNoteId = Number(match.id);
        linkedSavedNoteMeta = match;
        showSaveChoiceBanner("B", match);
        return;
      }

      await performSaveAsNewNote();
    } catch (err) {
      console.error("saveNoteBtn click error:", err);
      if (statusText) statusText.textContent = `Save failed: ${err.message}`;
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
    savedNoteStatusText.textContent = `Update failed: ${err.message}`;
  } finally {
    updateSavedNoteBtn.disabled = false;
  }
});

// Saved Note View Delete Button
deleteSavedNoteBtn.addEventListener("click", async () => {
  try {
    if (!savedNoteState.noteId) return;
    if (!confirm("Are you sure you want to delete this saved note?")) return;

    deleteSavedNoteBtn.disabled = true;
    const res = await fetch(`${API_BASE}/notes/${savedNoteState.noteId}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.status === "error") throw new Error(data.message || "Delete failed");

    savedNoteState = createEmptySavedNoteState();
    showExtractorView();
    await loadFolders();
    await loadSavedNotes();
    if (data.emptied_folder) {
      promptSingleEmptyFolder(data.emptied_folder);
    } else {
      await checkEmptyFoldersBanner();
    }
  } catch (err) {
    console.error("deleteSavedNoteBtn click error:", err);
    savedNoteStatusText.textContent = `Delete failed: ${err.message}`;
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
    document.body.classList.remove("printing-saved", "printing-extractor", "printing-cheatsheet", "printing-summary-mindmap");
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
    if (!pendingReextractNote) {
      linkedSavedNoteId = null;
      linkedSavedNoteMeta = null;
      hideSaveChoiceBanner();
    }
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
    if (!pendingReextractNote) {
      linkedSavedNoteId = null;
      linkedSavedNoteMeta = null;
      hideSaveChoiceBanner();
    }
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
      if (pdfInfoBadge) pdfInfoBadge.textContent = "⏳ Checking PDF pages...";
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
    if (data.status === "error") throw new Error(data.message || "YouTube preview failed");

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
    hideSaveChoiceBanner();
    lastSavedExtractorNoteId = pendingReextractNote ? pendingReextractNote.id : null;
    linkedSavedNoteId = pendingReextractNote ? pendingReextractNote.id : null;
    linkedSavedNoteMeta = pendingReextractNote
      ? { id: pendingReextractNote.id, title: pendingReextractNote.title, updated_at: pendingReextractNote.updatedAt }
      : null;
    streamProgressMeta = { isPartial: false, completedChunks: 0, totalChunks: 0 };
    isExtracting = true;
    if (typeof resetRevisionScope === "function") {
      resetRevisionScope("extractor", null);
      switchRevisionTab("extractor", "notes");
    }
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
        statusText.textContent = "Please paste a valid YouTube lecture URL first.";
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
            : "Generating detailed lecture notes from YouTube transcript..."
        );
        setTargetNotes('<div class="loading">Analyzing YouTube lecture...</div>', false);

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
            setTargetNotes(data.content_html || '<div class="error-state">YouTube notes generation failed.</div>', false);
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
          setTargetNotes(`<div class="error-state">Could not load YouTube notes: ${escapeHtml(err.message)}</div>`, false);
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
            : "Generating revision notes and mindmap from YouTube lecture..."
        );
        if (selectedMode === "mindmap") {
          visualSlot.classList.remove("hidden");
          visualSlot.innerHTML = `
            <div class="visual-loader">
              ⏳ Generating YouTube mindmap...
              <span>Your revision notes will load below in a few seconds</span>
            </div>
          `;
        }
        setTargetNotes('<div class="loading">Analyzing YouTube lecture...</div>', false);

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
              setTargetNotes(data.content_html || '<div class="error-state">YouTube notes failed.</div>', false);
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
              setTargetStatus(`Revision notes ready (${textSec}s)! Building mindmap in the background...`);
            }
          } catch (err) {
            console.error("YouTube mindmap text error:", err);
            setTargetNotes(`<div class="error-state">Could not load YouTube notes: ${escapeHtml(err.message)}</div>`, false);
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
              const errHtml = `<div class="visual-error">Could not generate mindmap: ${escapeHtml(data.message)}</div>`;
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
            const errHtml = `<div class="visual-error">Could not load mindmap: ${escapeHtml(err.message)}</div>`;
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
      statusText.textContent = "Please select or drop at least one file first.";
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
            streamProgressMeta.totalChunks = streamTotalChunks;
            streamProgressMeta.isPartial = streamTotalChunks > 1;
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
            streamProgressMeta.completedChunks = streamCompletedCount;
            streamProgressMeta.totalChunks = cTotal;
            streamProgressMeta.isPartial = streamCompletedCount < cTotal;
            const pct = Math.min(100, Math.round((streamCompletedCount / cTotal) * 100));
            if (streamProgressFill) streamProgressFill.style.width = `${pct}%`;
            if (linkedSavedNoteId && !pendingReextractNote) {
              setDraftStatus("updates");
            } else if (!linkedSavedNoteId && !isCurrentDraftSaved) {
              setDraftStatus("unsaved");
            }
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
            streamProgressMeta.completedChunks = doneCompleted;
            streamProgressMeta.totalChunks = doneTotal;
            streamProgressMeta.isPartial = Boolean(ev.partial) || doneFailed > 0 || doneCompleted < doneTotal;
            isExtracting = false;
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
              if (linkedSavedNoteId) {
                setDraftStatus("updates");
                showSaveChoiceBanner("A", linkedSavedNoteMeta);
              } else {
                setDraftStatus("unsaved");
                checkDuplicateSourceMatch(ev.source_type || primaryCategory, ev.source_ref || primaryFile.name)
                  .then((match) => {
                    if (match && match.id && !linkedSavedNoteId && !isCurrentDraftSaved) {
                      linkedSavedNoteId = Number(match.id);
                      linkedSavedNoteMeta = match;
                      showSaveChoiceBanner("B", match);
                    }
                  })
                  .catch(() => {});
              }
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
          isExtracting = false;
          streamProgressMeta.isPartial = true;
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
        isExtracting = false;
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
            ? "Converting and reading PDF pages..."
            : "Extracting exact notes and diagrams..."
        );
        setTargetNotes('<div class="loading">Reading notes...</div>', false);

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
            setTargetNotes(data.content_html || '<div class="error-state">Text extraction failed.</div>', false);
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
          setTargetNotes(`<div class="error-state">Could not load text: ${escapeHtml(err.message)}</div>`, false);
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
          ? "Reading PDF pages (and building mindmap in the background)..."
          : "Extracting notes (and building mindmap in the background)..."
      );
      if (selectedMode === "mindmap") {
        visualSlot.classList.remove("hidden");
        visualSlot.innerHTML = `
          <div class="visual-loader">
            ⏳ Generating visual mindmap...
            <span>Your notes will load below in a few seconds</span>
          </div>
        `;
      }
      setTargetNotes('<div class="loading">Reading notes...</div>', false);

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
            setTargetNotes(data.content_html || '<div class="error-state">Text extraction failed.</div>', false);
          } else {
            setTargetNotes(data.content_html, true);
            if (selectedMode === "mindmap") autoSuggestTitle();
          }

          if (!visualDone) {
            setTargetStatus(`Notes ready (${textSec}s)! Building visual mindmap in the background...`);
          }
        } catch (err) {
          console.error("Call 1 (Mindmap Text) error:", err);
          setTargetNotes(`<div class="error-state">Could not load text: ${escapeHtml(err.message)}</div>`, false);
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
            const errHtml = `<div class="visual-error">Could not generate visual: ${escapeHtml(data.message)}</div>`;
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
          const errHtml = `<div class="visual-error">Could not load visual: ${escapeHtml(err.message)}</div>`;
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
    statusText.textContent = "An error occurred — please verify the Python backend server is running.";
  } finally {
    isExtracting = false;
    extractBtn.disabled = false;
  }
});

// Load folders and saved notes automatically on page open
function initApp() {
  try {
    setMediaCategory("all");
    loadFolders();
    loadSavedNotes();
    checkEmptyFoldersBanner();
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


// ================= PHASE 6: ACTIVE REVISION TOOLKIT =================
const extractorRevisionTabsBar = document.getElementById("extractorRevisionTabsBar");
const extractorRevisionPanel = document.getElementById("extractorRevisionPanel");
const extractorNotesContentPanel = document.getElementById("extractorNotesContentPanel");
const extractorFcBadge = document.getElementById("extractorFcBadge");

const savedRevisionTabsBar = document.getElementById("savedRevisionTabsBar");
const savedRevisionPanel = document.getElementById("savedRevisionPanel");
const savedNotesContentPanel = document.getElementById("savedNotesContentPanel");
const savedFcBadge = document.getElementById("savedFcBadge");

let lastSavedExtractorNoteId = null;
let linkedSavedNoteId = null;
let linkedSavedNoteMeta = null;
let saveChoiceScenario = null;
let appToastTimer = null;
let isExtracting = false;
let streamProgressMeta = { isPartial: false, completedChunks: 0, totalChunks: 0 };
let pendingReextractNote = null;
let pendingRevisionTabAfterSave = null;

function createEmptyRevisionScopeState(noteId = null) {
  try {
    return {
      noteId,
      activeTab: "notes",
      flashcards: [],
      cheatsheet: null,
      recall_questions: [],
      summary_mindmap: null,
      stats: { total_cards: 0, total_questions: 0, got_it_count: 0, review_again_count: 0, pending_count: 0 },
      fcIndex: 0,
      fcFlipped: false,
      fcShowHint: false,
      fcShowAll: false,
      fcShowAddForm: false,
      fcCount: 12,
      qaFilter: "all",
      qaCount: 10,
      qaRevealedIds: new Set(),
      truncatedWarning: false,
      loading: false,
      errorMsg: "",
      loadedNoteId: null,
    };
  } catch (err) {
    console.error("createEmptyRevisionScopeState error:", err);
    return { noteId: null, activeTab: "notes", flashcards: [], recall_questions: [], qaRevealedIds: new Set() };
  }
}

const revisionState = {
  extractor: createEmptyRevisionScopeState(null),
  saved: createEmptyRevisionScopeState(null),
};

function getRevisionDom(scope) {
  if (scope === "saved") {
    return {
      tabsBar: savedRevisionTabsBar,
      panel: savedRevisionPanel,
      notesContent: savedNotesContentPanel,
      fcBadge: savedFcBadge,
    };
  }
  return {
    tabsBar: extractorRevisionTabsBar,
    panel: extractorRevisionPanel,
    notesContent: extractorNotesContentPanel,
    fcBadge: extractorFcBadge,
  };
}

function resetRevisionScope(scope, noteId = null) {
  try {
    revisionState[scope] = createEmptyRevisionScopeState(noteId);
    updateRevisionBadges(scope);
  } catch (err) {
    console.error("resetRevisionScope error:", err);
  }
}

function updateRevisionBadges(scope) {
  try {
    const st = revisionState[scope];
    const dom = getRevisionDom(scope);
    if (!st || !dom || !dom.fcBadge) return;
    const count = Array.isArray(st.flashcards) ? st.flashcards.length : 0;
    dom.fcBadge.textContent = String(count);
    dom.fcBadge.classList.toggle("hidden", count === 0);
  } catch (err) {
    console.error("updateRevisionBadges error:", err);
  }
}

function applyRevisionPayload(scope, data) {
  try {
    const st = revisionState[scope];
    if (!st || !data) return;
    st.flashcards = Array.isArray(data.flashcards) ? data.flashcards : [];
    st.cheatsheet = data.cheatsheet || null;
    st.recall_questions = Array.isArray(data.recall_questions) ? data.recall_questions : [];
    if ("summary_mindmap" in data) {
      st.summary_mindmap = data.summary_mindmap || null;
    }
    st.stats = data.stats || st.stats;
    st.loadedNoteId = st.noteId;
    if (typeof data.truncated_input === "boolean") {
      st.truncatedWarning = data.truncated_input;
    }
    if (st.fcIndex >= st.flashcards.length) {
      st.fcIndex = Math.max(0, st.flashcards.length - 1);
    }
    updateRevisionBadges(scope);
  } catch (err) {
    console.error("applyRevisionPayload error:", err);
  }
}

async function fetchNoteRevision(scope, noteId) {
  try {
    if (!noteId) return;
    const st = revisionState[scope];
    if (!st) return;
    st.noteId = noteId;
    const res = await fetch(`${API_BASE}/notes/${noteId}/revision`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.status === "error") throw new Error(data.message || "Revision load failed");
    applyRevisionPayload(scope, data);
    if (st.activeTab !== "notes") {
      renderRevisionPanel(scope);
    }
  } catch (err) {
    console.error("fetchNoteRevision error:", err);
  }
}

async function switchRevisionTab(scope, targetTab) {
  try {
    const st = revisionState[scope];
    const dom = getRevisionDom(scope);
    if (!st || !dom) return;

    st.activeTab = targetTab || "notes";
    if (dom.tabsBar) {
      dom.tabsBar.querySelectorAll(".revision-tab-pill").forEach((pill) => {
        pill.classList.toggle("active", pill.getAttribute("data-rev-tab") === st.activeTab);
      });
    }

    if (st.activeTab === "notes") {
      if (dom.panel) dom.panel.classList.add("hidden");
      if (dom.notesContent) dom.notesContent.classList.remove("hidden");
      return;
    }

    if (dom.notesContent) dom.notesContent.classList.add("hidden");
    if (dom.panel) dom.panel.classList.remove("hidden");

    const effectiveNoteId = scope === "saved" ? savedNoteState.noteId : lastSavedExtractorNoteId;
    st.noteId = effectiveNoteId || null;

    if (st.noteId && st.loadedNoteId !== st.noteId && !st.loading) {
      st.loading = true;
      renderRevisionPanel(scope);
      try {
        await fetchNoteRevision(scope, st.noteId);
      } finally {
        st.loading = false;
      }
    }

    renderRevisionPanel(scope);
  } catch (err) {
    console.error("switchRevisionTab error:", err);
  }
}

function renderRevisionPanel(scope) {
  try {
    const st = revisionState[scope];
    const dom = getRevisionDom(scope);
    if (!st || !dom || !dom.panel) return;
    const panel = dom.panel;

    if (!st.noteId) {
      const draftMsg =
        st.activeTab === "summary_mindmap"
          ? "Save this draft to Notes first to generate a summary and mindmap."
          : "Save this draft to Notes first to generate and track revision tools.";
      panel.innerHTML = `
        <div class="rev-empty-card">
          <p>${escapeHtml(draftMsg)}</p>
          <div class="rev-empty-actions">
            <button type="button" class="btn-rev-primary rev-save-draft-btn">💾 Save to Notes</button>
          </div>
        </div>
      `;
      const saveDraftBtn = panel.querySelector(".rev-save-draft-btn");
      if (saveDraftBtn && saveNoteBtn) {
        saveDraftBtn.addEventListener("click", () => {
          try {
            pendingRevisionTabAfterSave = st.activeTab;
            saveNoteBtn.click();
          } catch (err) {
            console.error("rev-save-draft-btn error:", err);
          }
        });
      }
      return;
    }

    if (st.loading) {
      panel.innerHTML = `<div class="loading">Generating / loading ${escapeHtml(st.activeTab)}...</div>`;
      return;
    }

    const errBanner = st.errorMsg
      ? `<div class="rev-notice-banner" style="background:#fef2f2;border-color:#fecaca;color:#b91c1c;">⚠️ ${escapeHtml(st.errorMsg)}</div>`
      : "";
    const truncBanner = st.truncatedWarning
      ? `<div class="rev-notice-banner">ℹ️ This note is very long (>45,000 chars), so revision items were generated from a balanced beginning/middle/end sample.</div>`
      : "";

    if (st.activeTab === "summary_mindmap") {
      renderSummaryMindmapTab(scope, panel, st, errBanner + truncBanner);
    } else if (st.activeTab === "flashcards") {
      renderFlashcardsTab(scope, panel, st, errBanner + truncBanner);
    } else if (st.activeTab === "cheatsheet") {
      renderCheatsheetTab(scope, panel, st, errBanner + truncBanner);
    } else if (st.activeTab === "recall") {
      renderRecallQaTab(scope, panel, st, errBanner + truncBanner);
    }
  } catch (err) {
    console.error("renderRevisionPanel error:", err);
  }
}

function buildHierarchicalMindmapHtml(mindmap) {
  try {
    if (!mindmap || typeof mindmap !== "object") return "";
    const rootTitle = escapeHtml(mindmap.title || "Main Topic");
    const branches = Array.isArray(mindmap.children) ? mindmap.children : [];

    const branchColors = ["#2563eb", "#059669", "#d97706", "#7c3aed", "#e11d48", "#0d9488", "#0284c7"];
    const branchesHtml = branches
      .map((branch, idx) => {
        const color = branchColors[idx % branchColors.length];
        const children = Array.isArray(branch.children) ? branch.children : [];
        const leavesHtml = children
          .map((child) => {
            const subChildren = Array.isArray(child.children) ? child.children : [];
            const subHtml = subChildren.length
              ? `<div class="mm-sub-children">${subChildren
                  .map((sc) => `<div>• ${escapeHtml(sc.title || "")}</div>`)
                  .join("")}</div>`
              : "";
            return `<li class="mm-leaf-item"><div>${escapeHtml(child.title || "")}</div>${subHtml}</li>`;
          })
          .join("");
        return `
          <div class="mm-branch-card" style="border-top-color:${color};">
            <div class="mm-branch-title">${escapeHtml(branch.title || "Branch")}</div>
            <ul class="mm-leaf-list">${leavesHtml}</ul>
          </div>
        `;
      })
      .join("");

    return `
      <div class="mm-tree">
        <div class="mm-root-node">${rootTitle}</div>
        <div class="mm-branches-grid">${branchesHtml}</div>
      </div>
    `;
  } catch (err) {
    console.error("buildHierarchicalMindmapHtml error:", err);
    return "";
  }
}

function renderSummaryMindmapTab(scope, panel, st, bannersHtml) {
  try {
    const sm = st.summary_mindmap;
    if (!sm || !sm.summary_html) {
      panel.innerHTML = `
        ${bannersHtml}
        <div class="rev-empty-card">
          <p>Generate a structured Summary and hierarchical Mindmap strictly from this note.</p>
          <div class="rev-empty-actions">
            <button type="button" class="btn-rev-primary sm-generate-btn">🧠 Generate Summary & Mindmap</button>
          </div>
        </div>
      `;
    } else {
      const mmHtml = buildHierarchicalMindmapHtml(sm.mindmap);
      const smTruncBanner =
        sm.truncated_input && !bannersHtml.includes("45,000")
          ? `<div class="rev-notice-banner">ℹ️ This note is very long (>45,000 chars), so the summary and mindmap were generated from a balanced beginning/middle/end sample.</div>`
          : "";
      panel.innerHTML = `
        ${bannersHtml}
        ${smTruncBanner}
        <div class="rev-toolbar">
          <div class="rev-toolbar-left">
            <span class="rev-progress-label">🧠 Summary & Mindmap</span>
          </div>
          <div class="rev-toolbar-right">
            <button type="button" class="btn-rev-secondary sm-regenerate-btn">↻ Regenerate</button>
            <button type="button" class="btn-rev-primary sm-print-btn">🖨️ Print Summary & Mindmap</button>
          </div>
        </div>
        <div class="sm-stack">
          <div class="sm-summary-card">
            <div class="sm-section-title">Summary</div>
            <div class="sm-summary-body">${sm.summary_html}</div>
          </div>
          ${
            mmHtml
              ? `<div class="sm-mindmap-card">
                  <div class="sm-section-title">Hierarchical Mindmap</div>
                  ${mmHtml}
                </div>`
              : ""
          }
        </div>
      `;
    }

    const genBtn = panel.querySelector(".sm-generate-btn");
    if (genBtn) {
      genBtn.addEventListener("click", () => generateRevisionResource(scope, "summary_mindmap", false));
    }

    const regenBtn = panel.querySelector(".sm-regenerate-btn");
    if (regenBtn) {
      regenBtn.addEventListener("click", () => {
        if (confirm("Regenerate the Summary & Mindmap from the note?")) {
          generateRevisionResource(scope, "summary_mindmap", true);
        }
      });
    }

    const printBtn = panel.querySelector(".sm-print-btn");
    if (printBtn) {
      printBtn.addEventListener("click", () => {
        try {
          const isSaved = scope === "saved";
          document.body.classList.add("printing-summary-mindmap");
          document.body.classList.toggle("printing-saved", isSaved);
          document.body.classList.toggle("printing-extractor", !isSaved);
          const titleEl = isSaved ? savedNoteTitle : noteTitleInput;
          const subjEl = isSaved ? savedNoteSubject : noteSubjectInput;
          const unitEl = isSaved ? savedNoteUnit : noteUnitInput;
          if (printTitle) printTitle.textContent = `${(titleEl && titleEl.value.trim()) || "VidyaSetu-AI"} — Summary & Mindmap`;
          if (printMeta) printMeta.textContent = `${(subjEl && subjEl.value.trim()) || "General"} • ${(unitEl && unitEl.value.trim()) || "Unit 1"}`;
          window.print();
        } catch (err) {
          console.error("sm-print-btn error:", err);
        }
      });
    }
  } catch (err) {
    console.error("renderSummaryMindmapTab error:", err);
  }
}

function renderFlashcardsTab(scope, panel, st, bannersHtml) {
  try {
    const cards = st.flashcards || [];
    const addFormHtml = st.fcShowAddForm
      ? `
        <div class="fc-add-form">
          <input type="text" class="fc-new-front" placeholder="Front (Question / Term)" />
          <textarea class="fc-new-back" rows="2" placeholder="Back (Answer / Definition)"></textarea>
          <input type="text" class="fc-new-hint" placeholder="Optional Hint" />
          <div class="rev-empty-actions" style="justify-content:flex-start;">
            <select class="fc-new-diff rev-select">
              <option value="easy">Easy</option>
              <option value="medium" selected>Medium</option>
              <option value="hard">Hard</option>
            </select>
            <button type="button" class="btn-rev-primary fc-save-custom-btn">Save Card</button>
            <button type="button" class="btn-rev-secondary fc-cancel-custom-btn">Cancel</button>
          </div>
        </div>
      `
      : "";

    if (!cards.length) {
      panel.innerHTML = `
        ${bannersHtml}
        <div class="rev-empty-card">
          <p>No flashcards yet for this note. Generate exam-ready cards strictly from your notes or add your own.</p>
          <div class="rev-empty-actions">
            <select class="rev-select fc-count-select" aria-label="Flashcard Count">
              <option value="8" ${st.fcCount === 8 ? "selected" : ""}>8 cards</option>
              <option value="12" ${st.fcCount === 12 ? "selected" : ""}>12 cards</option>
              <option value="20" ${st.fcCount === 20 ? "selected" : ""}>20 cards</option>
            </select>
            <button type="button" class="btn-rev-primary fc-generate-btn">🃏 Generate Flashcards</button>
            <button type="button" class="btn-rev-secondary fc-toggle-add-btn">+ Add Card</button>
          </div>
        </div>
        ${addFormHtml}
      `;
    } else {
      const idx = Math.max(0, Math.min(st.fcIndex, cards.length - 1));
      st.fcIndex = idx;
      const card = cards[idx];
      const diffCls = `diff-${escapeHtml(card.difficulty || "medium")}`;
      const hintHtml = card.hint
        ? (st.fcShowHint
            ? `<div class="fc-hint-box">💡 ${escapeHtml(card.hint)}</div>`
            : `<button type="button" class="btn-rev-secondary fc-hint-btn" style="margin-top:10px;">💡 Show Hint</button>`)
        : "";

      const allListHtml = st.fcShowAll
        ? `<div class="fc-list-grid">${cards
            .map(
              (c, i) => `
              <div class="fc-list-item">
                <div class="fc-list-text">
                  <strong>#${i + 1}: ${escapeHtml(c.front)}</strong><br/>
                  <span>${escapeHtml(c.back)}</span>
                </div>
                <button type="button" class="btn-rev-secondary fc-delete-id-btn" data-card-id="${c.id}" title="Delete card">🗑️</button>
              </div>`
            )
            .join("")}</div>`
        : "";

      panel.innerHTML = `
        ${bannersHtml}
        <div class="rev-toolbar">
          <div class="rev-toolbar-left">
            <span class="rev-progress-label">Card ${idx + 1} / ${cards.length}</span>
            <span class="diff-pill ${diffCls}">${escapeHtml(card.difficulty || "medium")}</span>
          </div>
          <div class="rev-toolbar-right">
            <button type="button" class="btn-rev-secondary fc-shuffle-btn">🔀 Shuffle</button>
            <button type="button" class="btn-rev-secondary fc-toggle-add-btn">+ Add Card</button>
            <button type="button" class="btn-rev-secondary fc-toggle-all-btn">${st.fcShowAll ? "Hide List" : "Show All Cards"}</button>
            <button type="button" class="btn-rev-secondary fc-regenerate-btn">↻ Regenerate</button>
          </div>
        </div>
        ${addFormHtml}
        <div class="fc-stage">
          <div class="fc-card ${st.fcFlipped ? "flipped" : ""}" role="button" tabindex="0" aria-label="Flip flashcard">
            <div class="fc-face fc-front">
              <div class="fc-face-top">
                <span class="fc-side-label">Front • Question</span>
                <button type="button" class="btn-rev-secondary fc-delete-id-btn" data-card-id="${card.id}" title="Delete this card">🗑️</button>
              </div>
              <div class="fc-face-body">
                <div>${escapeHtml(card.front)}</div>
                ${hintHtml}
              </div>
              <div class="fc-face-footer">
                <span>Click card or press Space to flip</span>
                <span>← Prev • Next →</span>
              </div>
            </div>
            <div class="fc-face fc-back">
              <div class="fc-face-top">
                <span class="fc-side-label">Back • Answer</span>
                <span class="diff-pill ${diffCls}">${escapeHtml(card.difficulty || "medium")}</span>
              </div>
              <div class="fc-face-body">${escapeHtml(card.back)}</div>
              <div class="fc-face-footer">
                <span>Click card or press Space to flip back</span>
              </div>
            </div>
          </div>
        </div>
        <div class="fc-controls-row">
          <button type="button" class="btn-rev-secondary fc-prev-btn">← Prev</button>
          <button type="button" class="btn-rev-primary fc-flip-btn">Flip Card</button>
          <button type="button" class="btn-rev-secondary fc-next-btn">Next →</button>
        </div>
        ${allListHtml}
      `;
    }

    bindFlashcardsEvents(scope, panel, st);
  } catch (err) {
    console.error("renderFlashcardsTab error:", err);
  }
}

function bindFlashcardsEvents(scope, panel, st) {
  try {
    const countSel = panel.querySelector(".fc-count-select");
    if (countSel) {
      countSel.addEventListener("change", () => {
        st.fcCount = Number(countSel.value || 12);
      });
    }

    const genBtn = panel.querySelector(".fc-generate-btn");
    if (genBtn) {
      genBtn.addEventListener("click", () => generateRevisionResource(scope, "flashcards", false));
    }

    const regenBtn = panel.querySelector(".fc-regenerate-btn");
    if (regenBtn) {
      regenBtn.addEventListener("click", () => {
        if (confirm("Replace existing flashcards with newly generated ones?")) {
          generateRevisionResource(scope, "flashcards", true);
        }
      });
    }

    const toggleAddBtn = panel.querySelector(".fc-toggle-add-btn");
    if (toggleAddBtn) {
      toggleAddBtn.addEventListener("click", () => {
        st.fcShowAddForm = !st.fcShowAddForm;
        renderRevisionPanel(scope);
      });
    }

    const cancelAddBtn = panel.querySelector(".fc-cancel-custom-btn");
    if (cancelAddBtn) {
      cancelAddBtn.addEventListener("click", () => {
        st.fcShowAddForm = false;
        renderRevisionPanel(scope);
      });
    }

    const saveCustomBtn = panel.querySelector(".fc-save-custom-btn");
    if (saveCustomBtn) {
      saveCustomBtn.addEventListener("click", async () => {
        try {
          const fEl = panel.querySelector(".fc-new-front");
          const bEl = panel.querySelector(".fc-new-back");
          const hEl = panel.querySelector(".fc-new-hint");
          const dEl = panel.querySelector(".fc-new-diff");
          const front = fEl ? fEl.value.trim() : "";
          const back = bEl ? bEl.value.trim() : "";
          if (!front || !back) {
            st.errorMsg = "Please enter both Front and Back for the custom card.";
            renderRevisionPanel(scope);
            return;
          }
          saveCustomBtn.disabled = true;
          const res = await fetch(`${API_BASE}/notes/${st.noteId}/flashcards`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              front,
              back,
              hint: hEl ? hEl.value.trim() : "",
              difficulty: dEl ? dEl.value : "medium",
            }),
          });
          const data = await res.json();
          if (!res.ok || data.status === "error") throw new Error(data.message || `HTTP ${res.status}`);
          st.errorMsg = "";
          st.fcShowAddForm = false;
          applyRevisionPayload(scope, data);
          st.fcIndex = Math.max(0, st.flashcards.length - 1);
          renderRevisionPanel(scope);
        } catch (err) {
          console.error("saveCustomBtn error:", err);
          st.errorMsg = err.message;
          renderRevisionPanel(scope);
        }
      });
    }

    const cardEl = panel.querySelector(".fc-card");
    if (cardEl) {
      cardEl.addEventListener("click", (e) => {
        if (e.target && (e.target.closest(".fc-hint-btn") || e.target.closest(".fc-delete-id-btn"))) return;
        st.fcFlipped = !st.fcFlipped;
        cardEl.classList.toggle("flipped", st.fcFlipped);
      });
    }

    const flipBtn = panel.querySelector(".fc-flip-btn");
    if (flipBtn && cardEl) {
      flipBtn.addEventListener("click", () => {
        st.fcFlipped = !st.fcFlipped;
        cardEl.classList.toggle("flipped", st.fcFlipped);
      });
    }

    const hintBtn = panel.querySelector(".fc-hint-btn");
    if (hintBtn) {
      hintBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        st.fcShowHint = true;
        renderRevisionPanel(scope);
      });
    }

    const prevBtn = panel.querySelector(".fc-prev-btn");
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (!st.flashcards.length) return;
        st.fcIndex = (st.fcIndex - 1 + st.flashcards.length) % st.flashcards.length;
        st.fcFlipped = false;
        st.fcShowHint = false;
        renderRevisionPanel(scope);
      });
    }

    const nextBtn = panel.querySelector(".fc-next-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (!st.flashcards.length) return;
        st.fcIndex = (st.fcIndex + 1) % st.flashcards.length;
        st.fcFlipped = false;
        st.fcShowHint = false;
        renderRevisionPanel(scope);
      });
    }

    const shuffleBtn = panel.querySelector(".fc-shuffle-btn");
    if (shuffleBtn) {
      shuffleBtn.addEventListener("click", () => {
        const arr = [...st.flashcards];
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        st.flashcards = arr;
        st.fcIndex = 0;
        st.fcFlipped = false;
        st.fcShowHint = false;
        renderRevisionPanel(scope);
      });
    }

    const toggleAllBtn = panel.querySelector(".fc-toggle-all-btn");
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener("click", () => {
        st.fcShowAll = !st.fcShowAll;
        renderRevisionPanel(scope);
      });
    }

    panel.querySelectorAll(".fc-delete-id-btn").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        try {
          e.stopPropagation();
          const cardId = Number(btn.getAttribute("data-card-id"));
          if (!cardId) return;
          const res = await fetch(`${API_BASE}/flashcards/${cardId}`, { method: "DELETE" });
          const data = await res.json();
          if (!res.ok || data.status === "error") throw new Error(data.message || `HTTP ${res.status}`);
          st.flashcards = st.flashcards.filter((c) => Number(c.id) !== cardId);
          if (st.fcIndex >= st.flashcards.length) st.fcIndex = Math.max(0, st.flashcards.length - 1);
          st.fcFlipped = false;
          updateRevisionBadges(scope);
          renderRevisionPanel(scope);
        } catch (err) {
          console.error("delete flashcard error:", err);
          st.errorMsg = err.message;
          renderRevisionPanel(scope);
        }
      });
    });
  } catch (err) {
    console.error("bindFlashcardsEvents error:", err);
  }
}

function renderCheatsheetTab(scope, panel, st, bannersHtml) {
  try {
    const cs = st.cheatsheet;
    if (!cs || !cs.html_content) {
      panel.innerHTML = `
        ${bannersHtml}
        <div class="rev-empty-card">
          <p>Generate a concise, A4-printable Quick Revision Cheat Sheet strictly from this note.</p>
          <div class="rev-empty-actions">
            <button type="button" class="btn-rev-primary cs-generate-btn">📋 Generate Quick Revision Sheet</button>
          </div>
        </div>
      `;
    } else {
      panel.innerHTML = `
        ${bannersHtml}
        <div class="rev-toolbar">
          <div class="rev-toolbar-left">
            <span class="rev-progress-label">📋 Quick Revision Cheat Sheet</span>
          </div>
          <div class="rev-toolbar-right">
            <button type="button" class="btn-rev-secondary cs-regenerate-btn">↻ Regenerate</button>
            <button type="button" class="btn-rev-primary cs-print-btn">🖨️ Print Cheat Sheet</button>
          </div>
        </div>
        <div class="cheatsheet-body">${cs.html_content}</div>
      `;
    }

    const genBtn = panel.querySelector(".cs-generate-btn");
    if (genBtn) {
      genBtn.addEventListener("click", () => generateRevisionResource(scope, "cheatsheet", false));
    }

    const regenBtn = panel.querySelector(".cs-regenerate-btn");
    if (regenBtn) {
      regenBtn.addEventListener("click", () => {
        if (confirm("Regenerate the Cheat Sheet from the note?")) {
          generateRevisionResource(scope, "cheatsheet", true);
        }
      });
    }

    const printBtn = panel.querySelector(".cs-print-btn");
    if (printBtn) {
      printBtn.addEventListener("click", () => {
        try {
          const isSaved = scope === "saved";
          document.body.classList.add("printing-cheatsheet");
          document.body.classList.toggle("printing-saved", isSaved);
          document.body.classList.toggle("printing-extractor", !isSaved);
          const titleEl = isSaved ? savedNoteTitle : noteTitleInput;
          const subjEl = isSaved ? savedNoteSubject : noteSubjectInput;
          const unitEl = isSaved ? savedNoteUnit : noteUnitInput;
          if (printTitle) printTitle.textContent = `${(titleEl && titleEl.value.trim()) || "VidyaSetu-AI"} — Cheat Sheet`;
          if (printMeta) printMeta.textContent = `${(subjEl && subjEl.value.trim()) || "General"} • ${(unitEl && unitEl.value.trim()) || "Unit 1"}`;
          window.print();
        } catch (err) {
          console.error("cs-print-btn error:", err);
        }
      });
    }
  } catch (err) {
    console.error("renderCheatsheetTab error:", err);
  }
}

function renderRecallQaTab(scope, panel, st, bannersHtml) {
  try {
    const allQs = st.recall_questions || [];
    if (!allQs.length) {
      panel.innerHTML = `
        ${bannersHtml}
        <div class="rev-empty-card">
          <p>Generate viva & short-answer active recall questions strictly from your note.</p>
          <div class="rev-empty-actions">
            <select class="rev-select qa-count-select" aria-label="Recall Q&A Count">
              <option value="6" ${st.qaCount === 6 ? "selected" : ""}>6 questions</option>
              <option value="10" ${st.qaCount === 10 ? "selected" : ""}>10 questions</option>
              <option value="15" ${st.qaCount === 15 ? "selected" : ""}>15 questions</option>
            </select>
            <button type="button" class="btn-rev-primary qa-generate-btn">🎯 Generate Recall Q&A</button>
          </div>
        </div>
      `;
    } else {
      const gotItCount = allQs.filter((q) => q.status === "got_it").length;
      const reviewCount = allQs.filter((q) => q.status === "review_again").length;
      const pendingCount = allQs.length - gotItCount - reviewCount;

      const filtered = allQs.filter((q) => {
        if (st.qaFilter === "all") return true;
        return (q.status || "pending") === st.qaFilter;
      });
      const allRevealed = filtered.length > 0 && filtered.every((q) => st.qaRevealedIds.has(q.id));

      const cardsHtml = filtered.length
        ? filtered
            .map((q, i) => {
              const isRev = st.qaRevealedIds.has(q.id);
              const qStatus = q.status || "pending";
              const diffCls = `diff-${escapeHtml(q.difficulty || "medium")}`;
              return `
                <div class="qa-card status-${escapeHtml(qStatus)}" data-qa-id="${q.id}">
                  <div class="qa-card-header">
                    <div class="qa-question-text">Q${i + 1}. ${escapeHtml(q.question)}</div>
                    <div class="qa-badges">
                      ${q.topic_tag ? `<span class="qa-topic-tag">${escapeHtml(q.topic_tag)}</span>` : ""}
                      <span class="diff-pill ${diffCls}">${escapeHtml(q.difficulty || "medium")}</span>
                    </div>
                  </div>
                  ${isRev ? `<div class="qa-answer-box">${escapeHtml(q.answer)}</div>` : ""}
                  <div class="qa-card-actions">
                    <button type="button" class="btn-rev-secondary qa-toggle-ans-btn" data-qa-id="${q.id}">
                      ${isRev ? "Hide Answer" : "Show Answer"}
                    </button>
                    <div class="qa-status-btns">
                      <button type="button" class="qa-status-btn ${qStatus === "got_it" ? "active-got-it" : ""}" data-qa-id="${q.id}" data-status="got_it">✓ Got It</button>
                      <button type="button" class="qa-status-btn ${qStatus === "review_again" ? "active-review" : ""}" data-qa-id="${q.id}" data-status="review_again">↻ Review Again</button>
                    </div>
                  </div>
                </div>
              `;
            })
            .join("")
        : `<div class="sidebar-empty">No questions match this filter.</div>`;

      panel.innerHTML = `
        ${bannersHtml}
        <div class="rev-toolbar">
          <div class="rev-toolbar-left">
            <span class="rev-progress-label">Got It: ${gotItCount} • Review Again: ${reviewCount} • Pending: ${pendingCount}</span>
          </div>
          <div class="rev-toolbar-right">
            <div class="qa-filter-pills">
              <button type="button" class="qa-filter-pill ${st.qaFilter === "all" ? "active" : ""}" data-filter="all">All</button>
              <button type="button" class="qa-filter-pill ${st.qaFilter === "review_again" ? "active" : ""}" data-filter="review_again">Review Again</button>
              <button type="button" class="qa-filter-pill ${st.qaFilter === "pending" ? "active" : ""}" data-filter="pending">Pending</button>
              <button type="button" class="qa-filter-pill ${st.qaFilter === "got_it" ? "active" : ""}" data-filter="got_it">Got It</button>
            </div>
            <button type="button" class="btn-rev-secondary qa-reveal-all-btn">${allRevealed ? "Hide All" : "Reveal All"}</button>
            <button type="button" class="btn-rev-secondary qa-regenerate-btn">↻ Regenerate</button>
          </div>
        </div>
        <div class="qa-list">${cardsHtml}</div>
      `;
    }

    const countSel = panel.querySelector(".qa-count-select");
    if (countSel) {
      countSel.addEventListener("change", () => {
        st.qaCount = Number(countSel.value || 10);
      });
    }

    const genBtn = panel.querySelector(".qa-generate-btn");
    if (genBtn) {
      genBtn.addEventListener("click", () => generateRevisionResource(scope, "recall", false));
    }

    const regenBtn = panel.querySelector(".qa-regenerate-btn");
    if (regenBtn) {
      regenBtn.addEventListener("click", () => {
        if (confirm("Replace existing Recall Q&A with newly generated questions?")) {
          generateRevisionResource(scope, "recall", true);
        }
      });
    }

    panel.querySelectorAll(".qa-filter-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        st.qaFilter = pill.getAttribute("data-filter") || "all";
        renderRevisionPanel(scope);
      });
    });

    const revAllBtn = panel.querySelector(".qa-reveal-all-btn");
    if (revAllBtn) {
      revAllBtn.addEventListener("click", () => {
        const visibleIds = allQs
          .filter((q) => st.qaFilter === "all" || (q.status || "pending") === st.qaFilter)
          .map((q) => q.id);
        const allShown = visibleIds.length > 0 && visibleIds.every((id) => st.qaRevealedIds.has(id));
        if (allShown) {
          visibleIds.forEach((id) => st.qaRevealedIds.delete(id));
        } else {
          visibleIds.forEach((id) => st.qaRevealedIds.add(id));
        }
        renderRevisionPanel(scope);
      });
    }

    panel.querySelectorAll(".qa-toggle-ans-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qaId = Number(btn.getAttribute("data-qa-id"));
        if (st.qaRevealedIds.has(qaId)) st.qaRevealedIds.delete(qaId);
        else st.qaRevealedIds.add(qaId);
        renderRevisionPanel(scope);
      });
    });

    panel.querySelectorAll(".qa-status-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try {
          const qaId = Number(btn.getAttribute("data-qa-id"));
          const newStatus = btn.getAttribute("data-status") || "pending";
          const res = await fetch(`${API_BASE}/recall-qa/${qaId}/status`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus }),
          });
          const data = await res.json();
          if (!res.ok || data.status === "error") throw new Error(data.message || `HTTP ${res.status}`);
          const target = st.recall_questions.find((q) => Number(q.id) === qaId);
          if (target && data.item) target.status = data.item.status;
          if (data.stats) st.stats = data.stats;
          renderRevisionPanel(scope);
        } catch (err) {
          console.error("qa-status-btn error:", err);
          st.errorMsg = err.message;
          renderRevisionPanel(scope);
        }
      });
    });
  } catch (err) {
    console.error("renderRecallQaTab error:", err);
  }
}

async function generateRevisionResource(scope, kind, regenerate = false) {
  const st = revisionState[scope];
  if (!st || !st.noteId || st.loading) return;
  try {
    st.loading = true;
    st.errorMsg = "";
    renderRevisionPanel(scope);

    let endpoint = "";
    let bodyObj = { regenerate };
    if (kind === "summary_mindmap") {
      endpoint = `${API_BASE}/notes/${st.noteId}/summary-mindmap/generate`;
    } else if (kind === "flashcards") {
      endpoint = `${API_BASE}/notes/${st.noteId}/flashcards/generate`;
      bodyObj.count = st.fcCount || 12;
    } else if (kind === "cheatsheet") {
      endpoint = `${API_BASE}/notes/${st.noteId}/cheatsheet/generate`;
    } else if (kind === "recall") {
      endpoint = `${API_BASE}/notes/${st.noteId}/recall-qa/generate`;
      bodyObj.count = st.qaCount || 10;
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bodyObj),
    });
    const data = await res.json();
    if (!res.ok || data.status === "error") {
      throw new Error(data.message || `HTTP ${res.status}`);
    }
    applyRevisionPayload(scope, data);
    if (kind === "flashcards") {
      st.fcIndex = 0;
      st.fcFlipped = false;
      st.fcShowHint = false;
    }
  } catch (err) {
    console.error(`generateRevisionResource(${kind}) error:`, err);
    st.errorMsg = err.message || "Generation failed.";
  } finally {
    st.loading = false;
    renderRevisionPanel(scope);
  }
}

// Wire tab clicks for both Extractor and Saved Note views
document.querySelectorAll(".revision-tab-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    try {
      const scope = pill.getAttribute("data-rev-scope") || "saved";
      const tab = pill.getAttribute("data-rev-tab") || "notes";
      switchRevisionTab(scope, tab);
    } catch (err) {
      console.error("revision-tab-pill click error:", err);
    }
  });
});

// Scoped keyboard shortcuts for Flashcards (Space = flip, Left/Right = prev/next)
document.addEventListener("keydown", (e) => {
  try {
    const activeEl = document.activeElement;
    if (
      activeEl &&
      (activeEl.tagName === "INPUT" ||
        activeEl.tagName === "TEXTAREA" ||
        activeEl.tagName === "SELECT" ||
        activeEl.isContentEditable)
    ) {
      return;
    }

    const isSavedVisible = savedNoteView && !savedNoteView.classList.contains("hidden");
    const scope = isSavedVisible ? "saved" : "extractor";
    const st = revisionState[scope];
    if (!st || st.activeTab !== "flashcards" || !st.flashcards || !st.flashcards.length) {
      return;
    }

    if (e.code === "Space") {
      e.preventDefault();
      st.fcFlipped = !st.fcFlipped;
      const dom = getRevisionDom(scope);
      const cardEl = dom.panel ? dom.panel.querySelector(".fc-card") : null;
      if (cardEl) cardEl.classList.toggle("flipped", st.fcFlipped);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      st.fcIndex = (st.fcIndex - 1 + st.flashcards.length) % st.flashcards.length;
      st.fcFlipped = false;
      st.fcShowHint = false;
      renderRevisionPanel(scope);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      st.fcIndex = (st.fcIndex + 1) % st.flashcards.length;
      st.fcFlipped = false;
      st.fcShowHint = false;
      renderRevisionPanel(scope);
    }
  } catch (err) {
    console.error("Flashcards keydown handler error:", err);
  }
});
