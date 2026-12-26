const API_BASE =
  (window.location.protocol === "http:" || window.location.protocol === "https:") &&
  window.location.port === "8000"
    ? ""
    : `http://${window.location.hostname || "127.0.0.1"}:8000`;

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
const sidebarNavQuizzes = document.getElementById("sidebarNavQuizzes");
const sidebarNavSamplePapers = document.getElementById("sidebarNavSamplePapers");
const sidebarQuizzesCount = document.getElementById("sidebarQuizzesCount");
const sidebarPapersCount = document.getElementById("sidebarPapersCount");
const quizzesWorkspaceView = document.getElementById("quizzesWorkspaceView");
const samplePapersWorkspaceView = document.getElementById("samplePapersWorkspaceView");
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

function renderNoteMathSafely(containerEl) {
  try {
    if (!containerEl || typeof renderMathInElement !== "function") return;
    renderMathInElement(containerEl, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false },
        { left: "\\(", right: "\\)", display: false },
        { left: "\\[", right: "\\]", display: true },
      ],
      ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"],
      throwOnError: false,
    });
  } catch (err) {
    console.error("renderNoteMathSafely error:", err);
  }
}

function renderExtractorState(mode) {
  try {
    const state = extractorState[mode];
    if (!state) return;

    notesDisplay.innerHTML = state.notesHtml || DEFAULT_EMPTY_NOTES[mode];
    renderNoteMathSafely(notesDisplay);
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
function clearPracticeSidebarActive() {
  try {
    if (sidebarNavQuizzes) sidebarNavQuizzes.classList.remove("active");
    if (sidebarNavSamplePapers) sidebarNavSamplePapers.classList.remove("active");
  } catch (_) {}
}

function hidePracticeWorkspaces() {
  try {
    if (quizzesWorkspaceView) quizzesWorkspaceView.classList.add("hidden");
    if (samplePapersWorkspaceView) samplePapersWorkspaceView.classList.add("hidden");
    clearPracticeSidebarActive();
  } catch (_) {}
}

const extractorIncompleteFooter = document.getElementById("extractorIncompleteFooter");
const savedIncompleteFooter = document.getElementById("savedIncompleteFooter");

function renderIncompleteFooter(scope, opts = {}) {
  try {
    const el = scope === "saved" ? savedIncompleteFooter : extractorIncompleteFooter;
    if (!el) return;
    if (!opts || !opts.visible) {
      el.classList.add("hidden");
      el.classList.remove("is-live");
      el.innerHTML = "";
      return;
    }

    const completed = Number(opts.completed || 0);
    const total = Number(opts.total || 0);

    if (opts.isLive) {
      el.classList.remove("hidden");
      el.classList.add("is-live");
      const progressDetail =
        total > 1
          ? `Extracted ${completed} of ${total} sections so far.`
          : opts.pageCount > 1
          ? `Processing ${opts.pageCount} pages...`
          : "Processing remaining content...";
      el.innerHTML = `
        <div class="incomplete-footer-main">
          <div class="incomplete-footer-spinner" aria-hidden="true"></div>
          <div>
            <div class="incomplete-footer-title">Extraction in progress — remaining pages are still being generated...</div>
            <div class="incomplete-footer-detail">${escapeHtml(progressDetail)}</div>
          </div>
        </div>
      `;
      return;
    }

    el.classList.remove("hidden", "is-live");
    const detailMsg =
      total > 0
        ? `Extracted ${completed} of ${total} parts. Extraction stopped before completion — remaining pages have not been extracted yet.`
        : "This note was partially extracted. Remaining pages are still pending.";

    el.innerHTML = `
      <div class="incomplete-footer-main">
        <div>
          <div class="incomplete-footer-title">Extraction Incomplete — Remaining Content Pending</div>
          <div class="incomplete-footer-detail">${escapeHtml(detailMsg)}</div>
        </div>
      </div>
      ${
        opts.canReextract
          ? `<button type="button" class="btn-rev-secondary btn-incomplete-reextract">↻ Re-extract</button>`
          : ""
      }
    `;

    const reBtn = el.querySelector(".btn-incomplete-reextract");
    if (reBtn) {
      reBtn.addEventListener("click", () => {
        try {
          if (typeof opts.onReextract === "function") {
            opts.onReextract();
          } else if (scope === "saved" && reextractSavedNoteBtn) {
            reextractSavedNoteBtn.click();
          } else if (extractBtn) {
            extractBtn.click();
          }
        } catch (err) {
          console.error("btn-incomplete-reextract click error:", err);
        }
      });
    }
  } catch (err) {
    console.error("renderIncompleteFooter error:", err);
  }
}

function showExtractorView() {
  try {
    hidePracticeWorkspaces();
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
    hidePracticeWorkspaces();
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
      renderNoteMathSafely(savedNotesDisplay);
    } else if (mode === "mindmap") {
      savedNotesDisplay.innerHTML = state.notesHtml || DEFAULT_EMPTY_NOTES.savedMindmap;
      renderNoteMathSafely(savedNotesDisplay);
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
    if (typeof confirmLeaveActiveQuiz === "function" && !confirmLeaveActiveQuiz()) return;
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
              <button type="button" class="explorer-action-btn btn-quiz-folder" data-folder-id="${f.id}" title="Quiz this Folder">📝</button>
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
              <button type="button" class="explorer-action-btn btn-quiz-subject" data-subject-label="${safeLabel}" title="Quiz this Subject">📝</button>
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

    explorerTree.querySelectorAll(".btn-quiz-subject").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        try {
          e.stopPropagation();
          const subj = btn.getAttribute("data-subject-label") || "";
          if (subj && typeof openQuizCenter === "function") {
            openQuizCenter({ scope_type: "subject", subject: subj, label: subj });
          }
        } catch (err) {
          console.error("btn-quiz-subject error:", err);
        }
      });
    });

    explorerTree.querySelectorAll(".btn-quiz-folder").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        try {
          e.stopPropagation();
          const folderId = Number(btn.getAttribute("data-folder-id"));
          const folderObj = (explorerState.folders || []).find((f) => Number(f.id) === folderId);
          const label = folderObj ? getShortFolderLabel(folderObj) : `Folder #${folderId}`;
          if (folderId && typeof openQuizCenter === "function") {
            openQuizCenter({ scope_type: "folder", folder_id: folderId, label });
          }
        } catch (err) {
          console.error("btn-quiz-folder error:", err);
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
if (typeof refreshPracticeCounts === "function") refreshPracticeCounts();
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
if (typeof refreshPracticeCounts === "function") refreshPracticeCounts();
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

let _inFlightEmptyFolders = null;
async function checkEmptyFoldersBanner() {
  if (_inFlightEmptyFolders) return _inFlightEmptyFolders;
  _inFlightEmptyFolders = (async () => {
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
    } finally {
      _inFlightEmptyFolders = null;
    }
  })();
  return _inFlightEmptyFolders;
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

let _inFlightLoadFolders = null;
async function loadFolders() {
  if (_inFlightLoadFolders) return _inFlightLoadFolders;
  _inFlightLoadFolders = (async () => {
    try {
      const res = await fetch(`${API_BASE}/folders`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const folders = Array.isArray(data.folders) ? data.folders : [];
      populateFolderDatalists(folders);
      renderFoldersList(folders);
    } catch (err) {
      console.error("loadFolders error:", err);
    } finally {
      _inFlightLoadFolders = null;
    }
  })();
  return _inFlightLoadFolders;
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

let _inFlightLoadSavedNotes = null;
async function loadSavedNotes() {
  if (_inFlightLoadSavedNotes) return _inFlightLoadSavedNotes;
  _inFlightLoadSavedNotes = (async () => {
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
    } finally {
      _inFlightLoadSavedNotes = null;
    }
  })();
  return _inFlightLoadSavedNotes;
}

async function openSavedNote(noteId) {
  try {
    if (typeof confirmLeaveActiveQuiz === "function" && !confirmLeaveActiveQuiz()) {
      return;
    }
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
    renderIncompleteFooter("saved", {
      visible: Boolean(savedNoteState.isPartial),
      isLive: false,
      completed: savedNoteState.completedChunks,
      total: savedNoteState.totalChunks,
      canReextract: Boolean(savedNoteState.sourceRef),
    });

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
if (typeof refreshPracticeCounts === "function") refreshPracticeCounts();
  } catch (err) {
    console.error("openSavedNote error:", err);
    statusText.textContent = `Error opening note: ${err.message}`;
  }
}

if (newNoteBtn) {
  newNoteBtn.addEventListener("click", () => {
    try {
      if (typeof confirmLeaveActiveQuiz === "function" && !confirmLeaveActiveQuiz()) {
        return;
      }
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
      renderIncompleteFooter("extractor", { visible: false });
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
if (typeof refreshPracticeCounts === "function") refreshPracticeCounts();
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
if (typeof refreshPracticeCounts === "function") refreshPracticeCounts();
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
if (typeof refreshPracticeCounts === "function") refreshPracticeCounts();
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
if (typeof refreshPracticeCounts === "function") refreshPracticeCounts();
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
if (typeof refreshPracticeCounts === "function") refreshPracticeCounts();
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
if (typeof refreshPracticeCounts === "function") refreshPracticeCounts();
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
            renderIncompleteFooter("extractor", {
              visible: true,
              isLive: true,
              completed: 0,
              total: streamTotalChunks,
              pageCount: Number(ev.page_count || 0),
            });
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
            renderIncompleteFooter("extractor", {
              visible: true,
              isLive: true,
              completed: streamCompletedCount,
              total: cTotal,
              pageCount: currentDraft.page_count,
            });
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
            if (selectedMode === targetMode && notesDisplay) renderNoteMathSafely(notesDisplay);
            renderIncompleteFooter("extractor", {
              visible: Boolean(streamProgressMeta.isPartial),
              isLive: false,
              completed: doneCompleted,
              total: doneTotal,
              canReextract: true,
            });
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
            renderIncompleteFooter("extractor", {
              visible: true,
              isLive: false,
              completed: streamCompletedCount,
              total: streamTotalChunks,
              canReextract: true,
            });
          } else {
            renderIncompleteFooter("extractor", { visible: false });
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

// Load auth state once on page open; only load workspace data after authentication
let _appInitialized = false;
function initApp() {
  try {
    if (_appInitialized) return;
    _appInitialized = true;
    setMediaCategory("all");
    if (typeof checkAuthAndBoot === "function") {
      checkAuthAndBoot();
    }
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

    const nextTab = targetTab || "notes";
    st.activeTab = nextTab;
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

    if (st.activeTab === "quiz") {
      if (typeof renderQuizTab === "function") {
        renderQuizTab(scope, panel, st);
      }
      return;
    }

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
      ? `<div class="rev-notice-banner is-error">⚠️ ${escapeHtml(st.errorMsg)}</div>`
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


// =========================================================================
// PRACTICE WORKSPACES: QUIZZES & SAMPLE PAPERS
// =========================================================================

function getAllSavedNotesList() {
  try {
    return Array.isArray(explorerState.notes) ? explorerState.notes : [];
  } catch (_) {
    return [];
  }
}

function getNotesForFolderRecursive(folderId) {
  try {
    const folders = explorerState.folders || [];
    const byId = new Map();
    const childrenMap = new Map();
    folders.forEach((f) => {
      byId.set(Number(f.id), f);
      if (f.parent_id !== null && f.parent_id !== undefined) {
        const pid = Number(f.parent_id);
        if (!childrenMap.has(pid)) childrenMap.set(pid, []);
        childrenMap.get(pid).push(Number(f.id));
      }
    });
    const collected = new Set();
    const queue = [Number(folderId)];
    while (queue.length > 0) {
      const curr = queue.shift();
      if (collected.has(curr)) continue;
      collected.add(curr);
      (childrenMap.get(curr) || []).forEach((cid) => queue.push(cid));
    }
    const matchedIds = [];
    getAllSavedNotesList().forEach((n) => {
      if (n.folder_id && collected.has(Number(n.folder_id))) {
        matchedIds.push(Number(n.id));
        return;
      }
      for (const fid of collected) {
        const fObj = byId.get(fid);
        if (
          fObj &&
          String(n.subject || "").trim().toLowerCase() === String(fObj.subject || "").trim().toLowerCase() &&
          String(n.unit || "").trim().toLowerCase() === String(fObj.unit || "").trim().toLowerCase()
        ) {
          matchedIds.push(Number(n.id));
          break;
        }
      }
    });
    return matchedIds;
  } catch (err) {
    console.error("getNotesForFolderRecursive error:", err);
    return [];
  }
}

function getNotesForSubject(subjectName) {
  try {
    const target = String(subjectName || "").trim().toLowerCase();
    return getAllSavedNotesList()
      .filter((n) => String(n.subject || "").trim().toLowerCase() === target)
      .map((n) => Number(n.id));
  } catch (_) {
    return [];
  }
}

function renderGroupedNotePickerHtml(pickerId, selectedIdsSet, searchQuery = "") {
  try {
    const notes = getAllSavedNotesList();
    if (notes.length === 0) {
      return `
        <div class="note-picker-box">
          <div class="sidebar-empty" style="text-align:left;padding:6px 0;">
            No saved notes yet. Extract and save a note first to select it here.
          </div>
        </div>
      `;
    }

    const q = String(searchQuery || "").trim().toLowerCase();
    const filteredNotes = q
      ? notes.filter(
          (n) =>
            String(n.title || "").toLowerCase().includes(q) ||
            String(n.subject || "").toLowerCase().includes(q) ||
            String(n.unit || "").toLowerCase().includes(q)
        )
      : notes;

    // Group by Subject -> Unit
    const subjMap = new Map();
    filteredNotes.forEach((n) => {
      const subj = String(n.subject || "General").trim() || "General";
      const unit = String(n.unit || "Unit 1").trim() || "Unit 1";
      const sKey = subj.toLowerCase();
      if (!subjMap.has(sKey)) subjMap.set(sKey, { label: subj, units: new Map() });
      const sObj = subjMap.get(sKey);
      const uKey = unit.toLowerCase();
      if (!sObj.units.has(uKey)) sObj.units.set(uKey, { label: unit, notes: [] });
      sObj.units.get(uKey).notes.push(n);
    });

    const selectedCount = selectedIdsSet.size;
    const sortedSubjects = Array.from(subjMap.values()).sort((a, b) =>
      a.label.localeCompare(b.label, undefined, { sensitivity: "base" })
    );

    const treeHtml =
      sortedSubjects.length === 0
        ? `<div class="sidebar-empty" style="text-align:left;padding:6px 0;">No notes match "${escapeHtml(searchQuery)}".</div>`
        : sortedSubjects
            .map((sObj) => {
              const allSubjNoteIds = [];
              sObj.units.forEach((uObj) => uObj.notes.forEach((n) => allSubjNoteIds.push(Number(n.id))));
              const allSubjChecked =
                allSubjNoteIds.length > 0 && allSubjNoteIds.every((id) => selectedIdsSet.has(id));

              const unitsHtml = Array.from(sObj.units.values())
                .sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: "base" }))
                .map((uObj) => {
                  const uNoteIds = uObj.notes.map((n) => Number(n.id));
                  const allUnitChecked = uNoteIds.length > 0 && uNoteIds.every((id) => selectedIdsSet.has(id));
                  const notesHtml = [...uObj.notes]
                    .sort((a, b) => String(a.title || "").localeCompare(String(b.title || ""), undefined, { sensitivity: "base" }))
                    .map((n) => {
                      const nid = Number(n.id);
                      const checked = selectedIdsSet.has(nid);
                      return `
                        <label class="note-picker-note-row">
                          <input type="checkbox" class="np-note-cb" data-note-id="${nid}" ${checked ? "checked" : ""} />
                          <span>${escapeHtml(n.title || "Untitled Note")}</span>
                        </label>
                      `;
                    })
                    .join("");

                  return `
                    <div class="note-picker-unit-block">
                      <label class="note-picker-unit-row">
                        <input type="checkbox" class="np-unit-cb" data-note-ids="${uNoteIds.join(",")}" ${allUnitChecked ? "checked" : ""} />
                        <span>${escapeHtml(uObj.label)} (${uNoteIds.length})</span>
                      </label>
                      <div class="note-picker-notes-list">${notesHtml}</div>
                    </div>
                  `;
                })
                .join("");

              return `
                <div class="note-picker-group">
                  <label class="note-picker-group-row">
                    <input type="checkbox" class="np-subj-cb" data-note-ids="${allSubjNoteIds.join(",")}" ${allSubjChecked ? "checked" : ""} />
                    <span>${escapeHtml(sObj.label)} (${allSubjNoteIds.length})</span>
                  </label>
                  ${unitsHtml}
                </div>
              `;
            })
            .join("");

    return `
      <div class="note-picker-box" id="${escapeHtml(pickerId)}">
        <div class="note-picker-toolbar">
          <input
            type="text"
            class="note-picker-search"
            placeholder="Filter saved notes..."
            value="${escapeHtml(searchQuery)}"
          />
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="quiz-scope-badge">${selectedCount} ${selectedCount === 1 ? "note" : "notes"} selected</span>
            <button type="button" class="btn-rev-secondary np-select-all" style="font-size:12px;padding:4px 8px;">Select All</button>
            <button type="button" class="btn-rev-secondary np-clear-all" style="font-size:12px;padding:4px 8px;">Clear</button>
          </div>
        </div>
        <div class="note-picker-tree">${treeHtml}</div>
      </div>
    `;
  } catch (err) {
    console.error("renderGroupedNotePickerHtml error:", err);
    return "";
  }
}

function bindGroupedNotePickerEvents(containerEl, selectedIdsSet, onUpdate, onSearchChange) {
  try {
    if (!containerEl) return;

    const searchInput = containerEl.querySelector(".note-picker-search");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        if (typeof onSearchChange === "function") onSearchChange(searchInput.value);
      });
    }

    const selectAllBtn = containerEl.querySelector(".np-select-all");
    if (selectAllBtn) {
      selectAllBtn.addEventListener("click", () => {
        getAllSavedNotesList().forEach((n) => selectedIdsSet.add(Number(n.id)));
        if (typeof onUpdate === "function") onUpdate();
      });
    }

    const clearAllBtn = containerEl.querySelector(".np-clear-all");
    if (clearAllBtn) {
      clearAllBtn.addEventListener("click", () => {
        selectedIdsSet.clear();
        if (typeof onUpdate === "function") onUpdate();
      });
    }

    containerEl.querySelectorAll(".np-subj-cb, .np-unit-cb").forEach((cb) => {
      cb.addEventListener("change", () => {
        const ids = String(cb.getAttribute("data-note-ids") || "")
          .split(",")
          .map((x) => Number(x.trim()))
          .filter((x) => x > 0);
        ids.forEach((id) => {
          if (cb.checked) selectedIdsSet.add(id);
          else selectedIdsSet.delete(id);
        });
        if (typeof onUpdate === "function") onUpdate();
      });
    });

    containerEl.querySelectorAll(".np-note-cb").forEach((cb) => {
      cb.addEventListener("change", () => {
        const id = Number(cb.getAttribute("data-note-id"));
        if (id > 0) {
          if (cb.checked) selectedIdsSet.add(id);
          else selectedIdsSet.delete(id);
        }
        if (typeof onUpdate === "function") onUpdate();
      });
    });
  } catch (err) {
    console.error("bindGroupedNotePickerEvents error:", err);
  }
}

async function refreshPracticeCounts() {
  try {
    const [qRes, spRes] = await Promise.all([
      fetch(`${API_BASE}/quizzes`).catch(() => null),
      fetch(`${API_BASE}/sample-papers`).catch(() => null),
    ]);
    if (qRes && qRes.ok) {
      const qData = await qRes.json();
      const qCount = Array.isArray(qData.quizzes) ? qData.quizzes.length : 0;
      if (sidebarQuizzesCount) {
        sidebarQuizzesCount.textContent = String(qCount);
        sidebarQuizzesCount.classList.toggle("hidden", qCount === 0);
      }
    }
    if (spRes && spRes.ok) {
      const spData = await spRes.json();
      const spCount = Array.isArray(spData.sample_papers) ? spData.sample_papers.length : 0;
      if (sidebarPapersCount) {
        sidebarPapersCount.textContent = String(spCount);
        sidebarPapersCount.classList.toggle("hidden", spCount === 0);
      }
    }
  } catch (err) {
    console.error("refreshPracticeCounts error:", err);
  }
}

// =========================================================================
// QUIZZES WORKSPACE (REUSING & EXTENDING PHASE 7A)
// =========================================================================

const quizState = {
  subTab: "create", // "create" | "saved"
  view: "setup", // "setup" | "runner" | "results" | "attempts"
  selectedNoteIds: new Set(),
  noteSearch: "",
  customTitle: "",
  setupConfig: {
    num_questions: 10,
    difficulty: "mixed",
    time_limit_minutes: 10,
  },
  savedQuizzes: [],
  loadingList: false,
  generating: false,
  errorMsg: "",
  activeQuiz: null,
  currentIdx: 0,
  answers: {},
  remainingSeconds: 0,
  elapsedSeconds: 0,
  timerId: null,
  submitting: false,
  lastAttemptResult: null,
  reviewFilter: "all",
  attemptsQuizId: null,
  attemptsQuizTitle: "",
  attemptsList: [],
};

function clearQuizTimer() {
  try {
    if (quizState.timerId !== null) {
      clearInterval(quizState.timerId);
      quizState.timerId = null;
    }
  } catch (err) {
    console.error("clearQuizTimer error:", err);
  }
}

function formatQuizSeconds(totalSec) {
  try {
    const s = Math.max(0, Math.floor(Number(totalSec) || 0));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  } catch (_) {
    return "00:00";
  }
}

function isQuizRunnerActive() {
  return quizState.view === "runner" && Boolean(quizState.activeQuiz);
}

function confirmLeaveActiveQuiz() {
  try {
    if (!isQuizRunnerActive()) return true;
    const ok = confirm("Quiz in progress. Leave without submitting?");
    if (ok) {
      clearQuizTimer();
      quizState.activeQuiz = null;
      quizState.view = "setup";
    }
    return ok;
  } catch (err) {
    console.error("confirmLeaveActiveQuiz error:", err);
    return true;
  }
}

async function openQuizzesWorkspace(opts = {}) {
  try {
    if (!confirmLeaveActiveQuiz()) return;

    if (Array.isArray(opts.preselectNoteIds) && opts.preselectNoteIds.length > 0) {
      quizState.selectedNoteIds = new Set(opts.preselectNoteIds.map((x) => Number(x)));
      quizState.subTab = "create";
    }
    if (opts.subTab) quizState.subTab = opts.subTab;
    quizState.view = "setup";
    quizState.errorMsg = "";

    if (extractorView) extractorView.classList.add("hidden");
    if (savedNoteView) savedNoteView.classList.add("hidden");
    if (samplePapersWorkspaceView) samplePapersWorkspaceView.classList.add("hidden");
    if (quizzesWorkspaceView) quizzesWorkspaceView.classList.remove("hidden");

    activeSidebarNoteId = null;
    if (explorerTree) {
      explorerTree.querySelectorAll(".explorer-note-row").forEach((el) => el.classList.remove("active"));
    }
    clearPracticeSidebarActive();
    if (sidebarNavQuizzes) sidebarNavQuizzes.classList.add("active");

    window.scrollTo({ top: 0, behavior: "smooth" });
    renderQuizzesWorkspace();
    await Promise.all([
      fetchAllQuizzes(),
      typeof fetchWeakTopicsAnalytics === "function" ? fetchWeakTopicsAnalytics() : Promise.resolve(),
    ]);
    renderQuizzesWorkspace();
  } catch (err) {
    console.error("openQuizzesWorkspace error:", err);
  }
}

function openQuizCenter(scopeOverride = null) {
  try {
    let preselect = [];
    if (scopeOverride && scopeOverride.scope_type === "folder" && scopeOverride.folder_id) {
      preselect = getNotesForFolderRecursive(scopeOverride.folder_id);
    } else if (scopeOverride && scopeOverride.scope_type === "subject" && scopeOverride.subject) {
      preselect = getNotesForSubject(scopeOverride.subject);
    } else if (scopeOverride && scopeOverride.scope_type === "note" && scopeOverride.note_id) {
      preselect = [Number(scopeOverride.note_id)];
    }
    openQuizzesWorkspace({ preselectNoteIds: preselect, subTab: "create" });
  } catch (err) {
    console.error("openQuizCenter error:", err);
  }
}

if (sidebarNavQuizzes) {
  sidebarNavQuizzes.addEventListener("click", () => openQuizzesWorkspace());
  sidebarNavQuizzes.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openQuizzesWorkspace();
    }
  });
}

async function fetchAllQuizzes() {
  try {
    quizState.loadingList = true;
    const res = await fetch(`${API_BASE}/quizzes`);
    const data = await res.json();
    if (!res.ok || data.status === "error") {
      throw new Error(data.detail || data.message || `HTTP ${res.status}`);
    }
    quizState.savedQuizzes = Array.isArray(data.quizzes) ? data.quizzes : [];
    if (sidebarQuizzesCount) {
      sidebarQuizzesCount.textContent = String(quizState.savedQuizzes.length);
      sidebarQuizzesCount.classList.toggle("hidden", quizState.savedQuizzes.length === 0);
    }
  } catch (err) {
    console.error("fetchAllQuizzes error:", err);
    quizState.errorMsg = err.message || "Could not load quizzes.";
  } finally {
    quizState.loadingList = false;
  }
}

function renderQuizzesWorkspace() {
  try {
    if (!quizzesWorkspaceView) return;
    if (quizState.view === "runner" && quizState.activeQuiz) {
      renderQuizRunnerView(quizzesWorkspaceView);
      return;
    }
    if (quizState.view === "results" && quizState.lastAttemptResult) {
      renderQuizResultsView(quizzesWorkspaceView);
      return;
    }
    if (quizState.view === "attempts") {
      renderQuizAttemptsView(quizzesWorkspaceView);
      return;
    }

    const totalSaved = quizState.savedQuizzes.length;
    const missedCount =
      quizState.weakAnalytics && Array.isArray(quizState.weakAnalytics.missed_questions)
        ? quizState.weakAnalytics.missed_questions.length
        : 0;
    const errHtml = quizState.errorMsg
      ? `<div class="rev-notice-banner is-error">⚠️ ${escapeHtml(quizState.errorMsg)}</div>`
      : "";

    let bodyHtml = "";
    if (quizState.subTab === "weak" && typeof renderWeakTopicsBodyHtml === "function") {
      bodyHtml = renderWeakTopicsBodyHtml();
    } else if (quizState.subTab === "create") {
      const cfg = quizState.setupConfig;
      const pickerHtml = renderGroupedNotePickerHtml("quizNotePicker", quizState.selectedNoteIds, quizState.noteSearch);
      bodyHtml = `
        <div class="quiz-setup-card">
          <div style="margin-bottom:10px;">
            <label style="display:block;font-size:12px;font-weight:600;color:var(--text-muted);margin-bottom:6px;">Select Notes for Quiz</label>
            ${pickerHtml}
          </div>
          <div class="quiz-controls-grid" style="margin-top:12px;">
            <div class="quiz-field">
              <label for="quizCustomTitleInput">Quiz Title (Optional)</label>
              <input type="text" id="quizCustomTitleInput" placeholder="Auto-generated if blank" value="${escapeHtml(quizState.customTitle)}" />
            </div>
            <div class="quiz-field">
              <label for="quizNumSelect">Questions</label>
              <select id="quizNumSelect">
                ${[5, 10, 15, 20]
                  .map((n) => `<option value="${n}" ${cfg.num_questions === n ? "selected" : ""}>${n} Questions</option>`)
                  .join("")}
              </select>
            </div>
            <div class="quiz-field">
              <label for="quizDiffSelect">Difficulty</label>
              <select id="quizDiffSelect">
                ${[
                  { v: "easy", l: "Easy" },
                  { v: "medium", l: "Medium" },
                  { v: "hard", l: "Hard" },
                  { v: "mixed", l: "Mixed" },
                ]
                  .map((d) => `<option value="${d.v}" ${cfg.difficulty === d.v ? "selected" : ""}>${d.l}</option>`)
                  .join("")}
              </select>
            </div>
            <div class="quiz-field">
              <label for="quizTimerSelect">Timer</label>
              <select id="quizTimerSelect">
                ${[
                  { v: 0, l: "No Timer" },
                  { v: 5, l: "5 min" },
                  { v: 10, l: "10 min" },
                  { v: 15, l: "15 min" },
                  { v: 20, l: "20 min" },
                  { v: 30, l: "30 min" },
                ]
                  .map((t) => `<option value="${t.v}" ${cfg.time_limit_minutes === t.v ? "selected" : ""}>${t.l}</option>`)
                  .join("")}
              </select>
            </div>
          </div>
          <div style="margin-top:14px;display:flex;gap:10px;align-items:center;">
            <button type="button" id="btnGenerateQuiz" class="btn-rev-primary" ${quizState.generating ? "disabled" : ""}>
              ${quizState.generating ? "⏳ Generating Quiz..." : "✨ Generate Quiz"}
            </button>
          </div>
        </div>
      `;
    } else {
      bodyHtml = quizState.loadingList
        ? `<div class="loading">Loading saved quizzes...</div>`
        : totalSaved === 0
        ? `<div class="rev-empty-card"><p>No saved quizzes yet. Switch to "Create Quiz" to generate one from your notes.</p></div>`
        : `<div class="quiz-saved-list">
            ${quizState.savedQuizzes
              .map((q) => {
                const timerText = q.time_limit_seconds > 0 ? `${Math.round(q.time_limit_seconds / 60)} min` : "Untimed";
                const noteCount = Array.isArray(q.note_ids) && q.note_ids.length > 0 ? `${q.note_ids.length} ${q.note_ids.length === 1 ? "note" : "notes"}` : q.scope_type;
                const scoreText =
                  q.attempt_count > 0
                    ? `Best: ${Math.round(q.best_score_pct)}% · Last: ${Math.round(q.last_score_pct)}% (${q.attempt_count} ${q.attempt_count === 1 ? "attempt" : "attempts"})`
                    : "Not attempted yet";
                return `
                  <div class="quiz-saved-item" data-quiz-id="${q.id}">
                    <div class="quiz-saved-info">
                      <div class="quiz-saved-title">${escapeHtml(q.title)}</div>
                      <div class="quiz-saved-meta">
                        ${escapeHtml(noteCount)} · ${q.num_questions} Qs · ${escapeHtml(q.difficulty)} · ${escapeHtml(timerText)} · ${escapeHtml(scoreText)}
                      </div>
                    </div>
                    <div class="quiz-saved-actions">
                      <button type="button" class="btn-rev-primary btn-start-quiz" data-quiz-id="${q.id}">
                        ${q.attempt_count > 0 ? "Retake" : "Start"}
                      </button>
                      ${
                        q.last_attempt_id
                          ? `<button type="button" class="btn-rev-secondary btn-last-result" data-quiz-id="${q.id}" data-attempt-id="${q.last_attempt_id}">Last Result</button>`
                          : ""
                      }
                      ${
                        q.attempt_count > 0
                          ? `<button type="button" class="btn-rev-secondary btn-view-attempts" data-quiz-id="${q.id}" data-quiz-title="${escapeHtml(q.title)}">Attempts</button>`
                          : ""
                      }
                      <button type="button" class="btn-rev-secondary btn-delete-quiz" data-quiz-id="${q.id}" title="Delete Quiz">🗑️</button>
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>`;
    }

    quizzesWorkspaceView.innerHTML = `
      <div class="practice-workspace-header">
        <div>
          <h2 class="practice-workspace-title">Quizzes</h2>
          <p class="practice-workspace-subtitle">Generate timed MCQ practice quizzes grounded in your saved study notes.</p>
        </div>
        <div class="practice-subtabs" role="tablist">
          <button type="button" class="practice-subtab-btn ${quizState.subTab === "create" ? "active" : ""}" data-q-tab="create">Create Quiz</button>
          <button type="button" class="practice-subtab-btn ${quizState.subTab === "saved" ? "active" : ""}" data-q-tab="saved">Saved Quizzes (${totalSaved})</button>
          <button type="button" class="practice-subtab-btn ${quizState.subTab === "weak" ? "active" : ""}" data-q-tab="weak">
            Weak Topics${missedCount > 0 ? ` <span class="rev-tab-badge">${missedCount}</span>` : ""}
          </button>
        </div>
      </div>
      ${errHtml}
      ${bodyHtml}
    `;

    quizzesWorkspaceView.querySelectorAll("[data-q-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        quizState.subTab = btn.getAttribute("data-q-tab") || "create";
        quizState.errorMsg = "";
        if (quizState.subTab === "weak" && typeof fetchWeakTopicsAnalytics === "function" && !quizState.weakAnalytics) {
          fetchWeakTopicsAnalytics().then(() => renderQuizzesWorkspace());
        }
        renderQuizzesWorkspace();
      });
    });

    if (quizState.subTab === "weak" && typeof bindWeakTopicsEvents === "function") {
      bindWeakTopicsEvents(quizzesWorkspaceView);
    }

    const pickerEl = quizzesWorkspaceView.querySelector("#quizNotePicker");
    if (pickerEl) {
      bindGroupedNotePickerEvents(
        pickerEl,
        quizState.selectedNoteIds,
        () => renderQuizzesWorkspace(),
        (val) => {
          quizState.noteSearch = val;
          renderQuizzesWorkspace();
          const newInput = quizzesWorkspaceView.querySelector(".note-picker-search");
          if (newInput) {
            newInput.focus();
            newInput.setSelectionRange(val.length, val.length);
          }
        }
      );
    }

    const titleIn = quizzesWorkspaceView.querySelector("#quizCustomTitleInput");
    const numSel = quizzesWorkspaceView.querySelector("#quizNumSelect");
    const diffSel = quizzesWorkspaceView.querySelector("#quizDiffSelect");
    const timerSel = quizzesWorkspaceView.querySelector("#quizTimerSelect");
    if (titleIn) titleIn.addEventListener("input", () => { quizState.customTitle = titleIn.value; });
    if (numSel) numSel.addEventListener("change", () => { quizState.setupConfig.num_questions = Number(numSel.value) || 10; });
    if (diffSel) diffSel.addEventListener("change", () => { quizState.setupConfig.difficulty = diffSel.value || "mixed"; });
    if (timerSel) timerSel.addEventListener("change", () => { quizState.setupConfig.time_limit_minutes = Number(timerSel.value) || 0; });

    const genBtn = quizzesWorkspaceView.querySelector("#btnGenerateQuiz");
    if (genBtn) genBtn.addEventListener("click", generateAndOpenQuiz);

    quizzesWorkspaceView.querySelectorAll(".btn-start-quiz").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qId = Number(btn.getAttribute("data-quiz-id"));
        if (qId) startQuizById(qId);
      });
    });
    quizzesWorkspaceView.querySelectorAll(".btn-last-result").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qId = Number(btn.getAttribute("data-quiz-id"));
        const aId = Number(btn.getAttribute("data-attempt-id"));
        if (qId && aId) viewAttemptDetail(qId, aId);
      });
    });
    quizzesWorkspaceView.querySelectorAll(".btn-view-attempts").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qId = Number(btn.getAttribute("data-quiz-id"));
        const qTitle = btn.getAttribute("data-quiz-title") || "Quiz";
        if (qId) openQuizAttempts(qId, qTitle);
      });
    });
    quizzesWorkspaceView.querySelectorAll(".btn-delete-quiz").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qId = Number(btn.getAttribute("data-quiz-id"));
        if (qId) deleteQuizById(qId);
      });
    });
  } catch (err) {
    console.error("renderQuizzesWorkspace error:", err);
  }
}

async function generateAndOpenQuiz() {
  try {
    if (quizState.generating) return;
    const selectedIds = Array.from(quizState.selectedNoteIds);
    if (selectedIds.length === 0) {
      quizState.errorMsg = "Please select at least one note to generate a quiz.";
      renderQuizzesWorkspace();
      return;
    }

    quizState.generating = true;
    quizState.errorMsg = "";
    renderQuizzesWorkspace();

    const payload = {
      title: quizState.customTitle.trim() || null,
      scope_type: "selected",
      note_ids: selectedIds,
      num_questions: quizState.setupConfig.num_questions,
      difficulty: quizState.setupConfig.difficulty,
      time_limit_minutes: quizState.setupConfig.time_limit_minutes,
    };

    const res = await fetch(`${API_BASE}/quizzes/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || data.status === "error" || !data.quiz) {
      throw new Error(data.detail || data.message || `HTTP ${res.status}`);
    }

    quizState.generating = false;
    await fetchAllQuizzes();
    beginQuizSession(data.quiz);
  } catch (err) {
    console.error("generateAndOpenQuiz error:", err);
    quizState.generating = false;
    quizState.errorMsg = err.message || "Could not generate quiz. Please try again.";
    renderQuizzesWorkspace();
  }
}

async function startQuizById(quizId) {
  try {
    quizState.errorMsg = "";
    const res = await fetch(`${API_BASE}/quizzes/${quizId}`);
    const data = await res.json();
    if (!res.ok || data.status === "error" || !data.quiz) {
      throw new Error(data.detail || data.message || `HTTP ${res.status}`);
    }
    beginQuizSession(data.quiz);
  } catch (err) {
    console.error("startQuizById error:", err);
    quizState.errorMsg = err.message || "Could not start quiz.";
    renderQuizzesWorkspace();
  }
}

function beginQuizSession(quiz) {
  try {
    clearQuizTimer();
    quizState.activeQuiz = quiz;
    quizState.currentIdx = 0;
    quizState.answers = {};
    quizState.elapsedSeconds = 0;
    quizState.remainingSeconds = Number(quiz.time_limit_seconds) || 0;
    quizState.submitting = false;
    quizState.view = "runner";
    startQuizTimer();
    renderQuizzesWorkspace();
  } catch (err) {
    console.error("beginQuizSession error:", err);
  }
}

function startQuizTimer() {
  try {
    clearQuizTimer();
    if (!quizState.activeQuiz) return;
    const hasCountdown = Number(quizState.activeQuiz.time_limit_seconds) > 0;

    quizState.timerId = setInterval(() => {
      try {
        if (!isQuizRunnerActive()) {
          clearQuizTimer();
          return;
        }
        quizState.elapsedSeconds += 1;
        if (hasCountdown) {
          quizState.remainingSeconds = Math.max(0, quizState.remainingSeconds - 1);
          const badge = quizzesWorkspaceView ? quizzesWorkspaceView.querySelector("#quizTimerBadge") : null;
          if (badge) {
            badge.textContent = `⏱ ${formatQuizSeconds(quizState.remainingSeconds)}`;
            badge.classList.remove("timer-amber", "timer-red");
            if (quizState.remainingSeconds < 30) badge.classList.add("timer-red");
            else if (quizState.remainingSeconds < 120) badge.classList.add("timer-amber");
          }
          if (quizState.remainingSeconds <= 0) {
            clearQuizTimer();
            if (typeof showToast === "function") {
              showToast("Time's up! Submitting your quiz...", "info");
            }
            submitActiveQuiz(true);
          }
        }
      } catch (tickErr) {
        console.error("Quiz timer tick error:", tickErr);
      }
    }, 1000);
  } catch (err) {
    console.error("startQuizTimer error:", err);
  }
}

function renderQuizRunnerView(panel) {
  try {
    const quiz = quizState.activeQuiz;
    if (!quiz || !Array.isArray(quiz.questions) || quiz.questions.length === 0) {
      quizState.view = "setup";
      renderQuizzesWorkspace();
      return;
    }

    const total = quiz.questions.length;
    if (quizState.currentIdx >= total) quizState.currentIdx = total - 1;
    if (quizState.currentIdx < 0) quizState.currentIdx = 0;

    const q = quiz.questions[quizState.currentIdx];
    const selectedOpt = quizState.answers[String(q.id)];
    const answeredCount = quiz.questions.filter(
      (item) => quizState.answers[String(item.id)] !== undefined && quizState.answers[String(item.id)] !== null
    ).length;

    const hasTimer = Number(quiz.time_limit_seconds) > 0;
    let timerClass = "";
    if (hasTimer) {
      if (quizState.remainingSeconds < 30) timerClass = "timer-red";
      else if (quizState.remainingSeconds < 120) timerClass = "timer-amber";
    }

    const letters = ["A", "B", "C", "D"];

    panel.innerHTML = `
      <div class="quiz-runner-header">
        <div>
          <div class="quiz-runner-title">${escapeHtml(quiz.title)}</div>
          <div class="quiz-runner-progress">Question ${quizState.currentIdx + 1} of ${total} · ${answeredCount} answered</div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          ${
            hasTimer
              ? `<span id="quizTimerBadge" class="quiz-timer-badge ${timerClass}">⏱ ${formatQuizSeconds(quizState.remainingSeconds)}</span>`
              : `<span class="quiz-timer-badge">Untimed</span>`
          }
          <button type="button" id="btnSubmitQuizTop" class="btn-rev-primary" ${quizState.submitting ? "disabled" : ""}>
            ${quizState.submitting ? "Submitting..." : "Submit Quiz"}
          </button>
          <button type="button" id="btnExitQuiz" class="btn-rev-secondary">Exit</button>
        </div>
      </div>

      <div class="quiz-nav-strip">
        ${quiz.questions
          .map((item, idx) => {
            const isAns = quizState.answers[String(item.id)] !== undefined && quizState.answers[String(item.id)] !== null;
            const isCurr = idx === quizState.currentIdx;
            return `<button type="button" class="quiz-nav-dot ${isAns ? "answered" : ""} ${isCurr ? "current" : ""}" data-q-idx="${idx}">${idx + 1}</button>`;
          })
          .join("")}
      </div>

      <div class="quiz-question-card">
        <div class="quiz-question-top">
          <span>Question ${quizState.currentIdx + 1}</span>
          ${q.topic ? `<span class="quiz-scope-badge">${escapeHtml(q.topic)}</span>` : ""}
        </div>
        <div class="quiz-question-text">${escapeHtml(q.question)}</div>
        <div class="quiz-options-list">
          ${(q.options || [])
            .map((optText, oIdx) => {
              const isSelected = selectedOpt === oIdx;
              return `
                <button type="button" class="quiz-option-row ${isSelected ? "selected" : ""}" data-opt-idx="${oIdx}">
                  <span class="quiz-option-letter">${letters[oIdx] || oIdx + 1}</span>
                  <span class="quiz-option-text">${escapeHtml(optText)}</span>
                </button>
              `;
            })
            .join("")}
        </div>
      </div>

      <div class="quiz-runner-footer">
        <div style="display:flex;gap:8px;">
          <button type="button" id="btnQuizPrev" class="btn-rev-secondary" ${quizState.currentIdx === 0 ? "disabled" : ""}>← Previous</button>
          <button type="button" id="btnQuizClear" class="btn-rev-secondary" ${selectedOpt === undefined || selectedOpt === null ? "disabled" : ""}>Clear Choice</button>
        </div>
        <div style="display:flex;gap:8px;">
          ${
            quizState.currentIdx < total - 1
              ? `<button type="button" id="btnQuizNext" class="btn-rev-primary">Next →</button>`
              : `<button type="button" id="btnSubmitQuizBottom" class="btn-rev-primary" ${quizState.submitting ? "disabled" : ""}>Finish & Submit</button>`
          }
        </div>
      </div>
    `;

    panel.querySelectorAll(".quiz-nav-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        const idx = Number(dot.getAttribute("data-q-idx"));
        if (!Number.isNaN(idx)) {
          quizState.currentIdx = idx;
          renderQuizzesWorkspace();
        }
      });
    });

    panel.querySelectorAll(".quiz-option-row").forEach((row) => {
      row.addEventListener("click", () => {
        const oIdx = Number(row.getAttribute("data-opt-idx"));
        if (!Number.isNaN(oIdx)) {
          quizState.answers[String(q.id)] = oIdx;
          renderQuizzesWorkspace();
        }
      });
    });

    const prevBtn = panel.querySelector("#btnQuizPrev");
    if (prevBtn) prevBtn.addEventListener("click", () => { if (quizState.currentIdx > 0) { quizState.currentIdx -= 1; renderQuizzesWorkspace(); } });

    const nextBtn = panel.querySelector("#btnQuizNext");
    if (nextBtn) nextBtn.addEventListener("click", () => { if (quizState.currentIdx < total - 1) { quizState.currentIdx += 1; renderQuizzesWorkspace(); } });

    const clearBtn = panel.querySelector("#btnQuizClear");
    if (clearBtn) clearBtn.addEventListener("click", () => { delete quizState.answers[String(q.id)]; renderQuizzesWorkspace(); });

    const exitBtn = panel.querySelector("#btnExitQuiz");
    if (exitBtn) exitBtn.addEventListener("click", () => { if (confirmLeaveActiveQuiz()) renderQuizzesWorkspace(); });

    const submitHandler = () => {
      const unanswered = total - answeredCount;
      if (unanswered > 0 && !confirm(`You have ${unanswered} unanswered question${unanswered === 1 ? "" : "s"}. Submit anyway?`)) {
        return;
      }
      submitActiveQuiz(false);
    };
    const subTop = panel.querySelector("#btnSubmitQuizTop");
    const subBot = panel.querySelector("#btnSubmitQuizBottom");
    if (subTop) subTop.addEventListener("click", submitHandler);
    if (subBot) subBot.addEventListener("click", submitHandler);
  } catch (err) {
    console.error("renderQuizRunnerView error:", err);
  }
}

async function submitActiveQuiz(timedOut = false) {
  try {
    if (!quizState.activeQuiz || quizState.submitting) return;
    quizState.submitting = true;
    clearQuizTimer();

    const quizId = quizState.activeQuiz.id;
    const res = await fetch(`${API_BASE}/quizzes/${quizId}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        answers: quizState.answers,
        time_taken_seconds: quizState.elapsedSeconds,
        timed_out: Boolean(timedOut),
      }),
    });
    const data = await res.json();
    if (!res.ok || data.status === "error") {
      throw new Error(data.detail || data.message || `HTTP ${res.status}`);
    }

    quizState.activeQuiz = null;
    quizState.lastAttemptResult = data;
    quizState.reviewFilter = "all";
    quizState.view = "results";
    await Promise.all([
      fetchAllQuizzes(),
      typeof fetchWeakTopicsAnalytics === "function" ? fetchWeakTopicsAnalytics() : Promise.resolve(),
    ]);
    renderQuizzesWorkspace();
  } catch (err) {
    console.error("submitActiveQuiz error:", err);
    quizState.errorMsg = err.message || "Could not submit quiz.";
    renderQuizzesWorkspace();
  } finally {
    quizState.submitting = false;
  }
}

function renderQuizResultsView(panel) {
  try {
    const res = quizState.lastAttemptResult;
    if (!res || !Array.isArray(res.results)) {
      quizState.view = "setup";
      renderQuizzesWorkspace();
      return;
    }

    const filter = quizState.reviewFilter || "all";
    const filtered = res.results.filter((r) => {
      if (filter === "correct") return r.is_correct;
      if (filter === "unanswered") return r.selected_index === null || r.selected_index === undefined;
      if (filter === "wrong") return !r.is_correct && r.selected_index !== null && r.selected_index !== undefined;
      return true;
    });

    const letters = ["A", "B", "C", "D"];

    panel.innerHTML = `
      <div class="quiz-results-summary">
        <div>
          <div style="font-size:12px;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.04em;">Quiz Results${res.timed_out ? " · Timed Out" : ""}</div>
          <h3 style="margin:4px 0 8px 0;">${escapeHtml(res.quiz_title || "Quiz")}</h3>
          <div class="quiz-stats-pills">
            <span class="quiz-scope-badge" style="color:#16a34a;">✓ Correct: ${res.correct_count}</span>
            <span class="quiz-scope-badge" style="color:#dc2626;">✕ Incorrect: ${res.wrong_count}</span>
            <span class="quiz-scope-badge" style="color:#d97706;">○ Unanswered: ${res.unanswered_count}</span>
            <span class="quiz-scope-badge">⏱ Time: ${formatQuizSeconds(res.time_taken_seconds)}</span>
          </div>
        </div>
        <div class="quiz-score-big">${res.score} / ${res.total_questions} <span>(${Math.round(res.percentage)}%)</span></div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin:14px 0;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${[
            { k: "all", l: `All (${res.results.length})` },
            { k: "wrong", l: `Incorrect (${res.wrong_count})` },
            { k: "unanswered", l: `Unanswered (${res.unanswered_count})` },
            { k: "correct", l: `Correct (${res.correct_count})` },
          ]
            .map(
              (f) =>
                `<button type="button" class="${filter === f.k ? "btn-rev-primary" : "btn-rev-secondary"} btn-filter-review" data-filter="${f.k}" style="font-size:12px;padding:5px 10px;">${f.l}</button>`
            )
            .join("")}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="btnRetakeQuiz" class="btn-rev-primary">↻ Retake Quiz</button>
          <button type="button" id="btnViewAllAttempts" class="btn-rev-secondary">View Attempts</button>
          <button type="button" id="btnBackToQuizzes" class="btn-rev-secondary">Back to Quizzes</button>
        </div>
      </div>

      <div class="quiz-review-list">
        ${
          filtered.length === 0
            ? `<div class="sidebar-empty" style="text-align:left;">No questions match this filter.</div>`
            : filtered
                .map((item, idx) => {
                  const isUnanswered = item.selected_index === null || item.selected_index === undefined;
                  const cardCls = item.is_correct ? "rev-correct" : isUnanswered ? "rev-unanswered" : "rev-wrong";
                  return `
                    <div class="quiz-review-card ${cardCls}">
                      <div class="quiz-question-top">
                        <span>Question ${idx + 1} ${item.is_correct ? "· Correct" : isUnanswered ? "· Unanswered" : "· Incorrect"}</span>
                        ${item.topic ? `<span class="quiz-scope-badge">${escapeHtml(item.topic)}</span>` : ""}
                      </div>
                      <div class="quiz-question-text">${escapeHtml(item.question)}</div>
                      <div class="quiz-options-list">
                        ${(item.options || [])
                          .map((optText, oIdx) => {
                            const isCorrectOpt = oIdx === item.correct_index;
                            const isUserOpt = oIdx === item.selected_index;
                            let optCls = "";
                            let tag = "";
                            if (isCorrectOpt) {
                              optCls = "opt-correct";
                              tag = isUserOpt ? "Your answer · Correct" : "Correct answer";
                            } else if (isUserOpt) {
                              optCls = "opt-wrong";
                              tag = "Your answer";
                            }
                            return `
                              <div class="quiz-review-opt ${optCls}">
                                <span class="quiz-option-letter">${letters[oIdx] || oIdx + 1}</span>
                                <span style="flex:1;">${escapeHtml(optText)}</span>
                                ${tag ? `<span style="font-size:11px;font-weight:600;">${escapeHtml(tag)}</span>` : ""}
                              </div>
                            `;
                          })
                          .join("")}
                      </div>
                      ${item.explanation ? `<div class="quiz-explanation-box"><strong>Explanation:</strong> ${escapeHtml(item.explanation)}</div>` : ""}
                      ${item.source_excerpt ? `<div class="quiz-source-excerpt">Source: "${escapeHtml(item.source_excerpt)}"</div>` : ""}
                    </div>
                  `;
                })
                .join("")
        }
      </div>
    `;

    panel.querySelectorAll(".btn-filter-review").forEach((btn) => {
      btn.addEventListener("click", () => {
        quizState.reviewFilter = btn.getAttribute("data-filter") || "all";
        renderQuizzesWorkspace();
      });
    });

    const retakeBtn = panel.querySelector("#btnRetakeQuiz");
    if (retakeBtn) retakeBtn.addEventListener("click", () => startQuizById(res.quiz_id));

    const attemptsBtn = panel.querySelector("#btnViewAllAttempts");
    if (attemptsBtn) attemptsBtn.addEventListener("click", () => openQuizAttempts(res.quiz_id, res.quiz_title || "Quiz"));

    const backBtn = panel.querySelector("#btnBackToQuizzes");
    if (backBtn) {
      backBtn.addEventListener("click", () => {
        quizState.view = "setup";
        quizState.subTab = "saved";
        renderQuizzesWorkspace();
      });
    }
  } catch (err) {
    console.error("renderQuizResultsView error:", err);
  }
}

async function viewAttemptDetail(quizId, attemptId) {
  try {
    const res = await fetch(`${API_BASE}/quizzes/${quizId}/attempts/${attemptId}`);
    const data = await res.json();
    if (!res.ok || data.status === "error") {
      throw new Error(data.detail || data.message || `HTTP ${res.status}`);
    }
    quizState.lastAttemptResult = data;
    quizState.reviewFilter = "all";
    quizState.view = "results";
    renderQuizzesWorkspace();
  } catch (err) {
    console.error("viewAttemptDetail error:", err);
    quizState.errorMsg = err.message || "Could not load attempt.";
    renderQuizzesWorkspace();
  }
}

async function openQuizAttempts(quizId, quizTitle) {
  try {
    const res = await fetch(`${API_BASE}/quizzes/${quizId}/attempts`);
    const data = await res.json();
    if (!res.ok || data.status === "error") {
      throw new Error(data.detail || data.message || `HTTP ${res.status}`);
    }
    quizState.attemptsQuizId = quizId;
    quizState.attemptsQuizTitle = quizTitle;
    quizState.attemptsList = Array.isArray(data.attempts) ? data.attempts : [];
    quizState.view = "attempts";
    renderQuizzesWorkspace();
  } catch (err) {
    console.error("openQuizAttempts error:", err);
  }
}

function renderQuizAttemptsView(panel) {
  try {
    const list = quizState.attemptsList || [];
    panel.innerHTML = `
      <div class="quiz-setup-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
          <h3 style="margin:0;font-size:16px;">Attempt History: ${escapeHtml(quizState.attemptsQuizTitle)}</h3>
          <button type="button" id="btnBackFromAttempts" class="btn-rev-secondary">← Back to Quizzes</button>
        </div>
        ${
          list.length === 0
            ? `<div class="sidebar-empty" style="text-align:left;">No attempts recorded yet.</div>`
            : `<div class="quiz-saved-list">
                ${list
                  .map(
                    (a, idx) => `
                  <div class="quiz-saved-item">
                    <div class="quiz-saved-info">
                      <div class="quiz-saved-title">Attempt #${list.length - idx} · ${a.score}/${a.total_questions} (${Math.round(a.percentage)}%)</div>
                      <div class="quiz-saved-meta">⏱ ${formatQuizSeconds(a.time_taken_seconds)}${a.timed_out ? " · Timed Out" : ""} · ${escapeHtml(a.submitted_at || "")}</div>
                    </div>
                    <div class="quiz-saved-actions">
                      <button type="button" class="btn-rev-secondary btn-open-attempt" data-attempt-id="${a.id}">Review</button>
                    </div>
                  </div>
                `
                  )
                  .join("")}
              </div>`
        }
      </div>
    `;

    const backBtn = panel.querySelector("#btnBackFromAttempts");
    if (backBtn) {
      backBtn.addEventListener("click", () => {
        quizState.view = "setup";
        quizState.subTab = "saved";
        renderQuizzesWorkspace();
      });
    }

    panel.querySelectorAll(".btn-open-attempt").forEach((btn) => {
      btn.addEventListener("click", () => {
        const aId = Number(btn.getAttribute("data-attempt-id"));
        if (aId && quizState.attemptsQuizId) viewAttemptDetail(quizState.attemptsQuizId, aId);
      });
    });
  } catch (err) {
    console.error("renderQuizAttemptsView error:", err);
  }
}

async function deleteQuizById(quizId) {
  try {
    if (!confirm("Delete this quiz and its attempt history?")) return;
    const res = await fetch(`${API_BASE}/quizzes/${quizId}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok || data.status === "error") {
      throw new Error(data.detail || data.message || `HTTP ${res.status}`);
    }
    await Promise.all([
      fetchAllQuizzes(),
      typeof fetchWeakTopicsAnalytics === "function" ? fetchWeakTopicsAnalytics() : Promise.resolve(),
    ]);
    renderQuizzesWorkspace();
  } catch (err) {
    console.error("deleteQuizById error:", err);
    quizState.errorMsg = err.message || "Could not delete quiz.";
    renderQuizzesWorkspace();
  }
}

// Scoped keyboard shortcuts for Active Quiz Runner (1-4 / A-D, ArrowLeft / ArrowRight)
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
    if (!quizzesWorkspaceView || quizzesWorkspaceView.classList.contains("hidden")) return;
    if (!isQuizRunnerActive()) return;

    const quiz = quizState.activeQuiz;
    const q = quiz.questions[quizState.currentIdx];
    if (!q) return;

    const keyLower = String(e.key || "").toLowerCase();
    const keyMap = { "1": 0, a: 0, "2": 1, b: 1, "3": 2, c: 2, "4": 3, d: 3 };
    if (Object.prototype.hasOwnProperty.call(keyMap, keyLower)) {
      const optIdx = keyMap[keyLower];
      if (q.options && optIdx < q.options.length) {
        e.preventDefault();
        quizState.answers[String(q.id)] = optIdx;
        renderQuizzesWorkspace();
      }
    } else if (e.key === "ArrowLeft" && quizState.currentIdx > 0) {
      e.preventDefault();
      quizState.currentIdx -= 1;
      renderQuizzesWorkspace();
    } else if (e.key === "ArrowRight" && quizState.currentIdx < quiz.questions.length - 1) {
      e.preventDefault();
      quizState.currentIdx += 1;
      renderQuizzesWorkspace();
    }
  } catch (err) {
    console.error("Quiz keydown handler error:", err);
  }
});

// =========================================================================
// SAMPLE PAPERS WORKSPACE
// =========================================================================

const samplePaperState = {
  subTab: "generate", // "generate" | "saved"
  view: "setup", // "setup" | "viewer"
  sourceChoice: "pyq", // "pyq" | "upload_notes" | "saved_notes"
  attachNotesWithPyq: false,
  pyqFiles: [],
  notesFiles: [],
  selectedNoteIds: new Set(),
  noteSearch: "",
  title: "",
  subject: "",
  examPattern: "auto_pyq",
  totalMarks: 50,
  durationMinutes: 90,
  includeAnswerKey: true,
  generating: false,
  errorMsg: "",
  savedPapers: [],
  loadingList: false,
  activePaper: null,
  showAnswerKey: false,
  isExpandingAnswerKey: false,
  expandingActionSource: "",
};

async function openSamplePapersWorkspace(opts = {}) {
  try {
    if (!confirmLeaveActiveQuiz()) return;

    if (opts.subTab) samplePaperState.subTab = opts.subTab;
    samplePaperState.view = "setup";
    samplePaperState.errorMsg = "";

    if (extractorView) extractorView.classList.add("hidden");
    if (savedNoteView) savedNoteView.classList.add("hidden");
    if (quizzesWorkspaceView) quizzesWorkspaceView.classList.add("hidden");
    if (samplePapersWorkspaceView) samplePapersWorkspaceView.classList.remove("hidden");

    activeSidebarNoteId = null;
    if (explorerTree) {
      explorerTree.querySelectorAll(".explorer-note-row").forEach((el) => el.classList.remove("active"));
    }
    clearPracticeSidebarActive();
    if (sidebarNavSamplePapers) sidebarNavSamplePapers.classList.add("active");

    window.scrollTo({ top: 0, behavior: "smooth" });
    renderSamplePapersWorkspace();
    await fetchAllSamplePapers();
    renderSamplePapersWorkspace();
  } catch (err) {
    console.error("openSamplePapersWorkspace error:", err);
  }
}

if (sidebarNavSamplePapers) {
  sidebarNavSamplePapers.addEventListener("click", () => openSamplePapersWorkspace());
  sidebarNavSamplePapers.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openSamplePapersWorkspace();
    }
  });
}

async function fetchAllSamplePapers() {
  try {
    samplePaperState.loadingList = true;
    const res = await fetch(`${API_BASE}/sample-papers`);
    const data = await res.json();
    if (!res.ok || data.status === "error") {
      throw new Error(data.detail || data.message || `HTTP ${res.status}`);
    }
    samplePaperState.savedPapers = Array.isArray(data.sample_papers) ? data.sample_papers : [];
    if (sidebarPapersCount) {
      sidebarPapersCount.textContent = String(samplePaperState.savedPapers.length);
      sidebarPapersCount.classList.toggle("hidden", samplePaperState.savedPapers.length === 0);
    }
  } catch (err) {
    console.error("fetchAllSamplePapers error:", err);
    samplePaperState.errorMsg = err.message || "Could not load sample papers.";
  } finally {
    samplePaperState.loadingList = false;
  }
}

function formatFileSizeShort(bytes) {
  const b = Number(bytes) || 0;
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(1)} MB`;
}

function renderSamplePapersWorkspace() {
  try {
    if (!samplePapersWorkspaceView) return;
    if (samplePaperState.view === "viewer" && samplePaperState.activePaper) {
      renderSamplePaperViewer(samplePapersWorkspaceView);
      return;
    }

    const totalSaved = samplePaperState.savedPapers.length;
    const errHtml = samplePaperState.errorMsg
      ? `<div class="rev-notice-banner is-error">⚠️ ${escapeHtml(samplePaperState.errorMsg)}</div>`
      : "";

    let bodyHtml = "";
    if (samplePaperState.subTab === "generate") {
      const sc = samplePaperState.sourceChoice;
      const pyqChipsHtml = samplePaperState.pyqFiles
        .map(
          (f, idx) =>
            `<span class="sp-file-chip">${escapeHtml(f.name)} (${formatFileSizeShort(f.size)}) <button type="button" class="sp-file-chip-remove sp-rm-pyq" data-idx="${idx}" title="Remove">×</button></span>`
        )
        .join("");
      const notesChipsHtml = samplePaperState.notesFiles
        .map(
          (f, idx) =>
            `<span class="sp-file-chip">${escapeHtml(f.name)} (${formatFileSizeShort(f.size)}) <button type="button" class="sp-file-chip-remove sp-rm-notes" data-idx="${idx}" title="Remove">×</button></span>`
        )
        .join("");

      let sourceInputHtml = "";
      if (sc === "pyq") {
        sourceInputHtml = `
          <div>
            <div class="sp-dropzone" id="spPyqDropzone">
              <input type="file" id="spPyqInput" class="hidden-file-input" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.docx" multiple />
              <div style="font-weight:600;margin-bottom:4px;">Drop Previous Year Question Paper (PYQ) files here or browse</div>
              <div style="font-size:12px;color:var(--text-muted);">Supports PDF, PNG, JPG, WEBP, TXT, DOCX (max 20 MB per file)</div>
            </div>
            ${pyqChipsHtml ? `<div class="sp-file-chips">${pyqChipsHtml}</div>` : ""}
            <div style="margin-top:12px;">
              <label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:600;cursor:pointer;">
                <input type="checkbox" id="spAttachNotesToggle" ${samplePaperState.attachNotesWithPyq ? "checked" : ""} />
                + Also attach notes for syllabus grounding
              </label>
            </div>
            ${
              samplePaperState.attachNotesWithPyq
                ? `<div style="margin-top:10px;display:flex;flex-direction:column;gap:10px;">
                    <div class="sp-dropzone" id="spNotesDropzone">
                      <input type="file" id="spNotesInput" class="hidden-file-input" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.docx" multiple />
                      <div style="font-weight:600;margin-bottom:4px;">Optional: Upload syllabus/notes files</div>
                      <div style="font-size:12px;color:var(--text-muted);">Files uploaded here are used only for this paper and are not added to your sidebar notes</div>
                    </div>
                    ${notesChipsHtml ? `<div class="sp-file-chips">${notesChipsHtml}</div>` : ""}
                    ${renderGroupedNotePickerHtml("spNotePicker", samplePaperState.selectedNoteIds, samplePaperState.noteSearch)}
                  </div>`
                : ""
            }
          </div>
        `;
      } else if (sc === "upload_notes") {
        sourceInputHtml = `
          <div>
            <div class="sp-dropzone" id="spNotesDropzone">
              <input type="file" id="spNotesInput" class="hidden-file-input" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.docx" multiple />
              <div style="font-weight:600;margin-bottom:4px;">Drop syllabus or study notes files here or browse</div>
              <div style="font-size:12px;color:var(--text-muted);">Supports PDF, PNG, JPG, WEBP, TXT, DOCX (not saved into sidebar notes)</div>
            </div>
            ${notesChipsHtml ? `<div class="sp-file-chips">${notesChipsHtml}</div>` : ""}
          </div>
        `;
      } else {
        sourceInputHtml = renderGroupedNotePickerHtml("spNotePicker", samplePaperState.selectedNoteIds, samplePaperState.noteSearch);
      }

      bodyHtml = `
        <div class="quiz-setup-card">
          <div style="margin-bottom:12px;">
            <label style="display:block;font-size:12px;font-weight:600;color:var(--text-muted);margin-bottom:8px;">Source Mode</label>
            <div class="sp-source-pills">
              <button type="button" class="sp-source-pill ${sc === "pyq" ? "active" : ""}" data-sp-source="pyq">Upload PYQ</button>
              <button type="button" class="sp-source-pill ${sc === "upload_notes" ? "active" : ""}" data-sp-source="upload_notes">Upload Notes</button>
              <button type="button" class="sp-source-pill ${sc === "saved_notes" ? "active" : ""}" data-sp-source="saved_notes">Saved Notes</button>
            </div>
          </div>

          ${sourceInputHtml}

          <div class="quiz-controls-grid" style="margin-top:14px;">
            <div class="quiz-field">
              <label for="spTitleInput">Paper Title (Optional)</label>
              <input type="text" id="spTitleInput" placeholder="e.g., Mid-Term Practice Paper" value="${escapeHtml(samplePaperState.title)}" />
            </div>
            <div class="quiz-field">
              <label for="spSubjectInput">Subject (Optional)</label>
              <input type="text" id="spSubjectInput" placeholder="e.g., Operating Systems" value="${escapeHtml(samplePaperState.subject)}" />
            </div>
            <div class="quiz-field">
              <label for="spPatternSelect">Exam Pattern</label>
              <select id="spPatternSelect">
                ${sc === "pyq" ? `<option value="auto_pyq" ${samplePaperState.examPattern === "auto_pyq" ? "selected" : ""}>Auto from PYQ</option>` : ""}
                <option value="university_standard" ${samplePaperState.examPattern === "university_standard" ? "selected" : ""}>University Standard (2M / 5M / 10M)</option>
                <option value="mixed_objective_subjective" ${samplePaperState.examPattern === "mixed_objective_subjective" ? "selected" : ""}>Mixed (MCQ + Short + Long)</option>
              </select>
            </div>
            <div class="quiz-field">
              <label for="spMarksInput">Total Marks</label>
              <div style="display:flex;gap:6px;align-items:center;">
                <input type="number" id="spMarksInput" min="10" max="200" value="${samplePaperState.totalMarks}" />
                <div style="display:flex;gap:4px;flex-wrap:wrap;">
                  ${[20, 30, 50, 70, 100]
                    .map(
                      (m) =>
                        `<button type="button" class="btn-rev-secondary sp-mark-preset" data-marks="${m}" style="font-size:11px;padding:4px 7px;">${m}</button>`
                    )
                    .join("")}
                </div>
              </div>
            </div>
            <div class="quiz-field">
              <label for="spDurationSelect">Duration</label>
              <select id="spDurationSelect">
                ${[45, 60, 90, 120, 180]
                  .map((d) => `<option value="${d}" ${samplePaperState.durationMinutes === d ? "selected" : ""}>${d} min</option>`)
                  .join("")}
              </select>
            </div>
          </div>

          <div style="margin-top:12px;">
            <label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
              <input type="checkbox" id="spIncludeAkCheckbox" ${samplePaperState.includeAnswerKey ? "checked" : ""} />
              Generate Model Answer Key
            </label>
          </div>

          <div style="margin-top:14px;display:flex;gap:10px;align-items:center;">
            <button type="button" id="btnGenerateSamplePaper" class="btn-rev-primary" ${samplePaperState.generating ? "disabled" : ""}>
              ${samplePaperState.generating ? "⏳ Analyzing source and building paper..." : "✨ Generate Sample Paper"}
            </button>
          </div>
        </div>
      `;
    } else {
      const modeLabels = {
        pyq: "PYQ",
        pyq_and_notes: "PYQ + Notes",
        upload_notes: "Uploaded Notes",
        saved_notes: "Saved Notes",
      };
      bodyHtml = samplePaperState.loadingList
        ? `<div class="loading">Loading saved sample papers...</div>`
        : totalSaved === 0
        ? `<div class="rev-empty-card"><p>No saved sample papers yet. Switch to "Generate Paper" to create one.</p></div>`
        : `<div class="quiz-saved-list">
            ${samplePaperState.savedPapers
              .map(
                (p) => `
              <div class="quiz-saved-item">
                <div class="quiz-saved-info">
                  <div class="quiz-saved-title">${escapeHtml(p.title)}</div>
                  <div class="quiz-saved-meta">
                    <span class="quiz-scope-badge">${escapeHtml(modeLabels[p.source_mode] || p.source_mode)}</span>
                    ${p.subject ? ` · ${escapeHtml(p.subject)}` : ""} · ${p.total_marks} Marks · ${p.duration_minutes} min · ${escapeHtml((p.created_at || "").slice(0, 10))}
                  </div>
                </div>
                <div class="quiz-saved-actions">
                  <button type="button" class="btn-rev-primary btn-open-paper" data-paper-id="${p.id}">Open</button>
                  <button type="button" class="btn-rev-secondary btn-delete-paper" data-paper-id="${p.id}" title="Delete Paper">🗑️</button>
                </div>
              </div>
            `
              )
              .join("")}
          </div>`;
    }

    samplePapersWorkspaceView.innerHTML = `
      <div class="practice-workspace-header">
        <div>
          <h2 class="practice-workspace-title">Sample Papers</h2>
          <p class="practice-workspace-subtitle">Build exam-pattern practice papers from PYQs, uploaded files, or your saved notes.</p>
        </div>
        <div class="practice-subtabs" role="tablist">
          <button type="button" class="practice-subtab-btn ${samplePaperState.subTab === "generate" ? "active" : ""}" data-sp-tab="generate">Generate Paper</button>
          <button type="button" class="practice-subtab-btn ${samplePaperState.subTab === "saved" ? "active" : ""}" data-sp-tab="saved">Saved Papers (${totalSaved})</button>
        </div>
      </div>
      ${errHtml}
      ${bodyHtml}
    `;

    samplePapersWorkspaceView.querySelectorAll("[data-sp-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        samplePaperState.subTab = btn.getAttribute("data-sp-tab") || "generate";
        samplePaperState.errorMsg = "";
        renderSamplePapersWorkspace();
      });
    });

    samplePapersWorkspaceView.querySelectorAll("[data-sp-source]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextSrc = btn.getAttribute("data-sp-source") || "pyq";
        samplePaperState.sourceChoice = nextSrc;
        samplePaperState.errorMsg = "";
        if (nextSrc !== "pyq" && samplePaperState.examPattern === "auto_pyq") {
          samplePaperState.examPattern = "university_standard";
        } else if (nextSrc === "pyq") {
          samplePaperState.examPattern = "auto_pyq";
        }
        renderSamplePapersWorkspace();
      });
    });

    const attachToggle = samplePapersWorkspaceView.querySelector("#spAttachNotesToggle");
    if (attachToggle) {
      attachToggle.addEventListener("change", () => {
        samplePaperState.attachNotesWithPyq = attachToggle.checked;
        renderSamplePapersWorkspace();
      });
    }

    const bindDropzone = (dzId, inputId, targetArr) => {
      const dz = samplePapersWorkspaceView.querySelector(dzId);
      const inp = samplePapersWorkspaceView.querySelector(inputId);
      if (!dz || !inp) return;
      dz.addEventListener("click", () => inp.click());
      dz.addEventListener("dragover", (e) => {
        e.preventDefault();
        dz.classList.add("drag-over");
      });
      dz.addEventListener("dragleave", () => dz.classList.remove("drag-over"));
      dz.addEventListener("drop", (e) => {
        e.preventDefault();
        dz.classList.remove("drag-over");
        if (e.dataTransfer && e.dataTransfer.files) {
          Array.from(e.dataTransfer.files).forEach((f) => targetArr.push(f));
          renderSamplePapersWorkspace();
        }
      });
      inp.addEventListener("change", () => {
        if (inp.files) {
          Array.from(inp.files).forEach((f) => targetArr.push(f));
          renderSamplePapersWorkspace();
        }
      });
    };
    bindDropzone("#spPyqDropzone", "#spPyqInput", samplePaperState.pyqFiles);
    bindDropzone("#spNotesDropzone", "#spNotesInput", samplePaperState.notesFiles);

    samplePapersWorkspaceView.querySelectorAll(".sp-rm-pyq").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx"));
        samplePaperState.pyqFiles.splice(idx, 1);
        renderSamplePapersWorkspace();
      });
    });
    samplePapersWorkspaceView.querySelectorAll(".sp-rm-notes").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx"));
        samplePaperState.notesFiles.splice(idx, 1);
        renderSamplePapersWorkspace();
      });
    });

    const spPicker = samplePapersWorkspaceView.querySelector("#spNotePicker");
    if (spPicker) {
      bindGroupedNotePickerEvents(
        spPicker,
        samplePaperState.selectedNoteIds,
        () => renderSamplePapersWorkspace(),
        (val) => {
          samplePaperState.noteSearch = val;
          renderSamplePapersWorkspace();
          const newInput = samplePapersWorkspaceView.querySelector(".note-picker-search");
          if (newInput) {
            newInput.focus();
            newInput.setSelectionRange(val.length, val.length);
          }
        }
      );
    }

    const tIn = samplePapersWorkspaceView.querySelector("#spTitleInput");
    const sIn = samplePapersWorkspaceView.querySelector("#spSubjectInput");
    const pSel = samplePapersWorkspaceView.querySelector("#spPatternSelect");
    const mIn = samplePapersWorkspaceView.querySelector("#spMarksInput");
    const dSel = samplePapersWorkspaceView.querySelector("#spDurationSelect");
    const akCb = samplePapersWorkspaceView.querySelector("#spIncludeAkCheckbox");
    if (tIn) tIn.addEventListener("input", () => { samplePaperState.title = tIn.value; });
    if (sIn) sIn.addEventListener("input", () => { samplePaperState.subject = sIn.value; });
    if (pSel) pSel.addEventListener("change", () => { samplePaperState.examPattern = pSel.value; });
    if (mIn) mIn.addEventListener("change", () => { samplePaperState.totalMarks = Math.max(10, Math.min(200, Number(mIn.value) || 50)); });
    if (dSel) dSel.addEventListener("change", () => { samplePaperState.durationMinutes = Number(dSel.value) || 90; });
    if (akCb) akCb.addEventListener("change", () => { samplePaperState.includeAnswerKey = akCb.checked; });

    samplePapersWorkspaceView.querySelectorAll(".sp-mark-preset").forEach((btn) => {
      btn.addEventListener("click", () => {
        samplePaperState.totalMarks = Number(btn.getAttribute("data-marks")) || 50;
        renderSamplePapersWorkspace();
      });
    });

    const genBtn = samplePapersWorkspaceView.querySelector("#btnGenerateSamplePaper");
    if (genBtn) genBtn.addEventListener("click", generateSamplePaperAction);

    samplePapersWorkspaceView.querySelectorAll(".btn-open-paper").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = Number(btn.getAttribute("data-paper-id"));
        if (pid) openSamplePaperById(pid);
      });
    });
    samplePapersWorkspaceView.querySelectorAll(".btn-delete-paper").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = Number(btn.getAttribute("data-paper-id"));
        if (pid) deleteSamplePaperById(pid);
      });
    });
  } catch (err) {
    console.error("renderSamplePapersWorkspace error:", err);
  }
}

async function generateSamplePaperAction() {
  try {
    if (samplePaperState.generating) return;

    const sc = samplePaperState.sourceChoice;
    let backendMode = sc;
    if (sc === "pyq") {
      if (samplePaperState.pyqFiles.length === 0) {
        samplePaperState.errorMsg = "Please upload at least one PYQ file.";
        renderSamplePapersWorkspace();
        return;
      }
      if (
        samplePaperState.attachNotesWithPyq &&
        (samplePaperState.notesFiles.length > 0 || samplePaperState.selectedNoteIds.size > 0)
      ) {
        backendMode = "pyq_and_notes";
      }
    } else if (sc === "upload_notes") {
      if (samplePaperState.notesFiles.length === 0) {
        samplePaperState.errorMsg = "Please upload at least one notes file.";
        renderSamplePapersWorkspace();
        return;
      }
    } else if (sc === "saved_notes") {
      if (samplePaperState.selectedNoteIds.size === 0) {
        samplePaperState.errorMsg = "Please select at least one saved note.";
        renderSamplePapersWorkspace();
        return;
      }
    }

    samplePaperState.generating = true;
    samplePaperState.errorMsg = "";
    renderSamplePapersWorkspace();

    const fd = new FormData();
    fd.append("source_mode", backendMode);
    fd.append("title", samplePaperState.title.trim());
    fd.append("subject", samplePaperState.subject.trim());
    fd.append("total_marks", String(samplePaperState.totalMarks));
    fd.append("duration_minutes", String(samplePaperState.durationMinutes));
    fd.append("exam_pattern", samplePaperState.examPattern);
    fd.append("include_answer_key", samplePaperState.includeAnswerKey ? "true" : "false");
    fd.append("note_ids_json", JSON.stringify(Array.from(samplePaperState.selectedNoteIds)));

    samplePaperState.pyqFiles.forEach((f) => fd.append("pyq_files", f));
    samplePaperState.notesFiles.forEach((f) => fd.append("notes_files", f));

    const res = await fetch(`${API_BASE}/sample-papers/generate`, {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    if (!res.ok || data.status === "error" || !data.sample_paper) {
      throw new Error(data.detail || data.message || `HTTP ${res.status}`);
    }

    samplePaperState.generating = false;
    samplePaperState.activePaper = data.sample_paper;
    samplePaperState.showAnswerKey = false;
    samplePaperState.view = "viewer";
    await fetchAllSamplePapers();
    renderSamplePapersWorkspace();
  } catch (err) {
    console.error("generateSamplePaperAction error:", err);
    samplePaperState.generating = false;
    samplePaperState.errorMsg = err.message || "Could not generate sample paper. Please try again.";
    renderSamplePapersWorkspace();
  }
}

async function openSamplePaperById(paperId) {
  try {
    samplePaperState.errorMsg = "";
    const res = await fetch(`${API_BASE}/sample-papers/${paperId}`);
    const data = await res.json();
    if (!res.ok || data.status === "error" || !data.sample_paper) {
      throw new Error(data.detail || data.message || `HTTP ${res.status}`);
    }
    samplePaperState.activePaper = data.sample_paper;
    samplePaperState.showAnswerKey = false;
    samplePaperState.view = "viewer";
    renderSamplePapersWorkspace();
  } catch (err) {
    console.error("openSamplePaperById error:", err);
    samplePaperState.errorMsg = err.message || "Could not open sample paper.";
    renderSamplePapersWorkspace();
  }
}

async function deleteSamplePaperById(paperId) {
  try {
    if (!confirm("Delete this saved sample paper?")) return;
    const res = await fetch(`${API_BASE}/sample-papers/${paperId}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok || data.status === "error") {
      throw new Error(data.detail || data.message || `HTTP ${res.status}`);
    }
    if (samplePaperState.activePaper && Number(samplePaperState.activePaper.id) === Number(paperId)) {
      samplePaperState.activePaper = null;
      samplePaperState.view = "setup";
    }
    await fetchAllSamplePapers();
    renderSamplePapersWorkspace();
  } catch (err) {
    console.error("deleteSamplePaperById error:", err);
    samplePaperState.errorMsg = err.message || "Could not delete sample paper.";
    renderSamplePapersWorkspace();
  }
}

function normalizeQuestionNumber(val) {
  return String(val || "")
    .toLowerCase()
    .replace(/^q(?:uestion)?\s*/i, "")
    .replace(/[\s.:()\-]+/g, "")
    .trim();
}

function findAnswerForQuestion(answerKey, sec, sIdx, q, globalIdx) {
  try {
    if (!Array.isArray(answerKey) || answerKey.length === 0) return null;
    const secNameNorm = String((sec && sec.name) || "").trim().toLowerCase();
    const qNoRaw = String((q && q.q_no) || "").trim().toLowerCase();
    const qNoNorm = normalizeQuestionNumber(q && q.q_no);

    // 1. Exact section + q_no match
    let found = answerKey.find((ak) => {
      const akSec = String(ak.section || "").trim().toLowerCase();
      const akSecIdx = ak.section_index !== undefined && ak.section_index !== null ? Number(ak.section_index) : null;
      const secMatches = (secNameNorm && akSec === secNameNorm) || (akSecIdx !== null && akSecIdx === sIdx);
      return secMatches && (String(ak.q_no || "").trim().toLowerCase() === qNoRaw || (qNoNorm && normalizeQuestionNumber(ak.q_no) === qNoNorm));
    });
    if (found) return found;

    // 2. Normalized q_no match across paper
    found = answerKey.find(
      (ak) => String(ak.q_no || "").trim().toLowerCase() === qNoRaw || (qNoNorm && normalizeQuestionNumber(ak.q_no) === qNoNorm)
    );
    if (found) return found;

    // 3. Ordered index fallback
    if (globalIdx >= 0 && globalIdx < answerKey.length) {
      return answerKey[globalIdx];
    }
    return null;
  } catch (_) {
    return null;
  }
}

function formatModelAnswerHtml(rawText) {
  try {
    const text = String(rawText || "").replace(/\r\n/g, "\n").trim();
    if (!text) return "";

    // Extract fenced code blocks safely before escaping prose
    const codePlaceholders = [];
    const withPlaceholders = text.replace(/```([a-zA-Z0-9_+-]*)\n([\s\S]*?)```/g, (_, _lang, code) => {
      const idx = codePlaceholders.length;
      codePlaceholders.push(`<pre><code>${escapeHtml(code.trimEnd())}</code></pre>`);
      return `\n@@CODE_BLOCK_${idx}@@\n`;
    });

    const formatInline = (line) => {
      let esc = escapeHtml(line);
      esc = esc.replace(/`([^`]+)`/g, "<code>$1</code>");
      esc = esc.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      return esc;
    };

    const lines = withPlaceholders.split("\n");
    const out = [];
    let inUl = false;
    let inOl = false;

    const closeLists = () => {
      if (inUl) { out.push("</ul>"); inUl = false; }
      if (inOl) { out.push("</ol>"); inOl = false; }
    };

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed) {
        closeLists();
        continue;
      }
      const codeMatch = trimmed.match(/^@@CODE_BLOCK_(\d+)@@$/);
      if (codeMatch) {
        closeLists();
        out.push(codePlaceholders[Number(codeMatch[1])] || "");
        continue;
      }
      if (/^#{1,4}\s+/.test(trimmed)) {
        closeLists();
        out.push(`<h4>${formatInline(trimmed.replace(/^#{1,4}\s+/, ""))}</h4>`);
        continue;
      }
      if (/^\*\*[^*]+\*\*:?$/.test(trimmed)) {
        closeLists();
        out.push(`<h4>${formatInline(trimmed.replace(/^\*\*|\*\*:?$/g, ""))}</h4>`);
        continue;
      }
      if (/^[-*•]\s+/.test(trimmed)) {
        if (inOl) { out.push("</ol>"); inOl = false; }
        if (!inUl) { out.push("<ul>"); inUl = true; }
        out.push(`<li>${formatInline(trimmed.replace(/^[-*•]\s+/, ""))}</li>`);
        continue;
      }
      if (/^\d+[.)]\s+/.test(trimmed)) {
        if (inUl) { out.push("</ul>"); inUl = false; }
        if (!inOl) { out.push("<ol>"); inOl = true; }
        out.push(`<li>${formatInline(trimmed.replace(/^\d+[.)]\s+/, ""))}</li>`);
        continue;
      }
      closeLists();
      out.push(`<p>${formatInline(trimmed)}</p>`);
    }
    closeLists();
    return out.join("");
  } catch (err) {
    console.error("formatModelAnswerHtml error:", err);
    return `<p>${escapeHtml(String(rawText || ""))}</p>`;
  }
}

function buildInlineAnswerBlockHtml(labelText, marks, answerText, markingPoints, isOr = false) {
  const depthClass = Number(marks || 1) <= 3 ? "sp-inline-answer-short" : "sp-inline-answer-long";
  const orClass = isOr ? "sp-inline-or-answer" : "";
  const ptsHtml =
    Array.isArray(markingPoints) && markingPoints.length > 0
      ? `<div class="sp-inline-marking-scheme">
           <strong>Marking Scheme:</strong>
           <ul>${markingPoints.map((pt) => `<li>${escapeHtml(pt)}</li>`).join("")}</ul>
         </div>`
      : "";
  return `
    <div class="sp-inline-answer ${depthClass} ${orClass}">
      <div class="sp-inline-answer-header">
        <span class="sp-inline-answer-badge">${escapeHtml(labelText)}</span>
        <span class="sp-inline-answer-marks">${marks} ${Number(marks) === 1 ? "Mark" : "Marks"}</span>
      </div>
      <div class="sp-inline-answer-body">${formatModelAnswerHtml(answerText)}</div>
      ${ptsHtml}
    </div>
  `;
}

function needsDetailedAnswerExpansion(paper, answerKey) {
  try {
    const sections = paper && Array.isArray(paper.sections) ? paper.sections : [];
    const totalQuestions = sections.reduce(
      (sum, s) => sum + (Array.isArray(s && s.questions) ? s.questions.length : 0),
      0
    );
    if (totalQuestions === 0) return false;
    if (!Array.isArray(answerKey) || answerKey.length === 0) return true;

    const countWords = (txt) =>
      String(txt || "")
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;

    let globalQIdx = 0;
    for (let sIdx = 0; sIdx < sections.length; sIdx += 1) {
      const sec = sections[sIdx];
      const qs = Array.isArray(sec && sec.questions) ? sec.questions : [];
      for (let qIdx = 0; qIdx < qs.length; qIdx += 1) {
        const q = qs[qIdx];
        const ak = findAnswerForQuestion(answerKey, sec, sIdx, q, globalQIdx);
        globalQIdx += 1;

        if (!ak || !String(ak.answer || "").trim()) {
          return true;
        }

        const marks = Number(q.marks || 1);
        const wc = countWords(ak.answer);
        if (marks >= 7 && wc < 100) return true;
        if (marks >= 4 && wc < 45) return true;

        if (q.or_choice && String(q.or_choice.text || "").trim()) {
          if (!ak.or_answer || !String(ak.or_answer.answer || "").trim()) {
            return true;
          }
          const orWc = countWords(ak.or_answer.answer);
          if (marks >= 7 && orWc < 100) return true;
          if (marks >= 4 && orWc < 45) return true;
        }
      }
    }
    return false;
  } catch (err) {
    console.error("needsDetailedAnswerExpansion error:", err);
    return false;
  }
}

async function ensureDetailedAnswerKeyReady(rec, actionSource = "toggle") {
  try {
    if (!rec || !rec.id) return false;
    if (!needsDetailedAnswerExpansion(rec.paper, rec.answer_key)) {
      return true;
    }
    if (samplePaperState.isExpandingAnswerKey) {
      return false;
    }

    samplePaperState.isExpandingAnswerKey = true;
    samplePaperState.expandingActionSource = actionSource;
    samplePaperState.errorMsg = "";
    renderSamplePaperViewer(samplePapersWorkspaceView);

    const res = await fetch(`${API_BASE}/sample-papers/${rec.id}/expand-answer-key`, {
      method: "POST",
    });
    const data = await res.json();
    if (!res.ok || data.status === "error") {
      throw new Error(data.detail || data.message || `HTTP ${res.status}`);
    }

    if (samplePaperState.activePaper && Number(samplePaperState.activePaper.id) === Number(rec.id)) {
      samplePaperState.activePaper.answer_key = Array.isArray(data.answer_key) ? data.answer_key : [];
      samplePaperState.activePaper.include_answer_key = true;
    }
    return true;
  } catch (err) {
    console.error("ensureDetailedAnswerKeyReady error:", err);
    if (typeof showToast === "function") {
      showToast("Could not expand legacy answers right now. Showing saved key.", "error");
    }
    return false;
  } finally {
    samplePaperState.isExpandingAnswerKey = false;
    samplePaperState.expandingActionSource = "";
  }
}

function renderSamplePaperViewer(panel) {
  try {
    const rec = samplePaperState.activePaper;
    if (!rec || !rec.paper) {
      samplePaperState.view = "setup";
      renderSamplePapersWorkspace();
      return;
    }

    const paper = rec.paper;
    const header = paper.header || {};
    const sections = Array.isArray(paper.sections) ? paper.sections : [];
    const answerKey = Array.isArray(rec.answer_key) ? rec.answer_key : [];
    const letters = ["A", "B", "C", "D"];
    const errHtml = samplePaperState.errorMsg
      ? `<div class="rev-notice-banner is-error">⚠️ ${escapeHtml(samplePaperState.errorMsg)}</div>`
      : "";

    let globalQIdx = 0;
    const sectionsHtml = sections
      .map((sec, sIdx) => {
        const qsHtml = (sec.questions || [])
          .map((q) => {
            const matchedAk = findAnswerForQuestion(answerKey, sec, sIdx, q, globalQIdx);
            globalQIdx += 1;

            const optsHtml =
              q.type === "mcq" && Array.isArray(q.options) && q.options.length > 0
                ? `<div class="sp-mcq-grid">${q.options
                    .map((o, idx) => `<div><strong>${letters[idx] || idx + 1}.</strong> ${escapeHtml(o)}</div>`)
                    .join("")}</div>`
                : "";

            const mainInlineAkHtml =
              samplePaperState.showAnswerKey && matchedAk && (matchedAk.answer || (matchedAk.marking_points && matchedAk.marking_points.length))
                ? buildInlineAnswerBlockHtml(
                    `Answer (${q.q_no})`,
                    q.marks,
                    matchedAk.answer,
                    matchedAk.marking_points,
                    false
                  )
                : "";

            const orInlineAkHtml =
              samplePaperState.showAnswerKey && matchedAk && matchedAk.or_answer && matchedAk.or_answer.answer
                ? buildInlineAnswerBlockHtml(
                    `Answer (${q.q_no} — OR)`,
                    q.marks,
                    matchedAk.or_answer.answer,
                    matchedAk.or_answer.marking_points,
                    true
                  )
                : "";

            const orHtml =
              q.or_choice && q.or_choice.text
                ? `<div class="sp-or-divider">— OR —</div>
                   <div style="margin-left:22px;">${escapeHtml(q.or_choice.text)}</div>
                   ${
                     Array.isArray(q.or_choice.options) && q.or_choice.options.length > 0
                       ? `<div class="sp-mcq-grid">${q.or_choice.options
                           .map((o, idx) => `<div><strong>${letters[idx] || idx + 1}.</strong> ${escapeHtml(o)}</div>`)
                           .join("")}</div>`
                       : ""
                   }
                   ${orInlineAkHtml}`
                : "";

            return `
              <div class="sp-question-item">
                <div class="sp-question-row">
                  <div><strong>${escapeHtml(q.q_no)}.</strong> ${escapeHtml(q.text)}</div>
                  <div class="sp-question-marks">[${q.marks} ${q.marks === 1 ? "Mark" : "Marks"}]</div>
                </div>
                ${optsHtml}
                ${mainInlineAkHtml}
                ${orHtml}
              </div>
            `;
          })
          .join("");

        return `
          <div class="sp-section-block">
            <div class="sp-section-heading">
              <h3>${escapeHtml(sec.name)}${sec.title ? ` — ${escapeHtml(sec.title)}` : ""}</h3>
              ${sec.instructions ? `<span style="font-size:12px;color:var(--text-muted);">${escapeHtml(sec.instructions)}</span>` : ""}
            </div>
            ${qsHtml}
          </div>
        `;
      })
      .join("");

    const isBusy = Boolean(samplePaperState.isExpandingAnswerKey);
    const toggleLabel =
      isBusy && samplePaperState.expandingActionSource === "toggle"
        ? "Preparing Answer Key..."
        : samplePaperState.showAnswerKey
        ? "Hide Answer Key"
        : "Show Answer Key";
    const printAkLabel =
      isBusy && samplePaperState.expandingActionSource === "print"
        ? "Preparing Answer Key..."
        : "🖨️ Print with Answer Key";

    panel.innerHTML = `
      ${errHtml}
      <div class="sp-paper-toolbar">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="btnSpBack" class="btn-rev-secondary">← Back to Saved Papers</button>
          <button type="button" id="btnSpToggleAk" class="btn-rev-primary" ${isBusy ? "disabled" : ""}>${toggleLabel}</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="btnSpPrintPaper" class="btn-rev-secondary">🖨️ Print Question Paper</button>
          <button type="button" id="btnSpPrintWithAk" class="btn-rev-secondary" ${isBusy ? "disabled" : ""}>${printAkLabel}</button>
          <button type="button" id="btnSpDelete" class="btn-rev-secondary">🗑️ Delete</button>
        </div>
      </div>

      <div class="sp-paper-sheet">
        <div class="sp-paper-header">
          <h2>${escapeHtml(header.title || rec.title || "Sample Question Paper")}</h2>
          ${header.subject || rec.subject ? `<div class="sp-paper-subject">${escapeHtml(header.subject || rec.subject)}</div>` : ""}
          ${rec.pattern_summary ? `<div style="font-size:12px;color:var(--text-muted);">${escapeHtml(rec.pattern_summary)}</div>` : ""}
          <div class="sp-paper-meta-bar">
            <span>Time Allowed: ${escapeHtml(header.time_allowed || `${rec.duration_minutes} Minutes`)}</span>
            <span>Maximum Marks: ${header.max_marks || rec.total_marks}</span>
          </div>
        </div>

        ${
          Array.isArray(header.instructions) && header.instructions.length > 0
            ? `<div class="sp-instructions-box">
                <strong>General Instructions:</strong>
                <ul>${header.instructions.map((inst) => `<li>${escapeHtml(inst)}</li>`).join("")}</ul>
              </div>`
            : ""
        }

        ${sectionsHtml}
      </div>
    `;

    const backBtn = panel.querySelector("#btnSpBack");
    if (backBtn) {
      backBtn.addEventListener("click", () => {
        samplePaperState.view = "setup";
        samplePaperState.subTab = "saved";
        renderSamplePapersWorkspace();
      });
    }

    const toggleAkBtn = panel.querySelector("#btnSpToggleAk");
    if (toggleAkBtn) {
      toggleAkBtn.addEventListener("click", async () => {
        try {
          if (samplePaperState.isExpandingAnswerKey) return;
          if (samplePaperState.showAnswerKey) {
            samplePaperState.showAnswerKey = false;
            renderSamplePaperViewer(panel);
            return;
          }
          await ensureDetailedAnswerKeyReady(rec, "toggle");
          samplePaperState.showAnswerKey = true;
          renderSamplePaperViewer(panel);
        } catch (err) {
          console.error("btnSpToggleAk click error:", err);
        }
      });
    }

    const printPaperBtn = panel.querySelector("#btnSpPrintPaper");
    if (printPaperBtn) {
      printPaperBtn.addEventListener("click", () => {
        document.body.classList.add("print-hide-answer-key");
        window.print();
        setTimeout(() => document.body.classList.remove("print-hide-answer-key"), 500);
      });
    }

    const printAkBtn = panel.querySelector("#btnSpPrintWithAk");
    if (printAkBtn) {
      printAkBtn.addEventListener("click", async () => {
        try {
          if (samplePaperState.isExpandingAnswerKey) return;
          const prev = samplePaperState.showAnswerKey;
          await ensureDetailedAnswerKeyReady(rec, "print");
          samplePaperState.showAnswerKey = true;
          renderSamplePaperViewer(panel);
          document.body.classList.remove("print-hide-answer-key");
          window.print();
          if (!prev) {
            setTimeout(() => {
              samplePaperState.showAnswerKey = false;
              renderSamplePaperViewer(panel);
            }, 500);
          }
        } catch (err) {
          console.error("btnSpPrintWithAk click error:", err);
        }
      });
    }

    const delBtn = panel.querySelector("#btnSpDelete");
    if (delBtn) delBtn.addEventListener("click", () => deleteSamplePaperById(rec.id));
  } catch (err) {
    console.error("renderSamplePaperViewer error:", err);
  }
}


// =========================================================================
// PHASE 8A: WEAK TOPICS ANALYTICS & MISSED-QUESTION RETRY
// =========================================================================

quizState.weakAnalytics = null;
quizState.loadingWeak = false;
quizState.weakFilter = "all"; // "all" | "wrong" | "unanswered"
quizState.weakTopicFilter = "all";

async function fetchWeakTopicsAnalytics() {
  try {
    quizState.loadingWeak = true;
    const res = await fetch(`${API_BASE}/analytics/weak-topics?limit=30`);
    const data = await res.json();
    if (!res.ok || data.status === "error") {
      throw new Error(data.detail || data.message || `HTTP ${res.status}`);
    }
    quizState.weakAnalytics = data;
  } catch (err) {
    console.error("fetchWeakTopicsAnalytics error:", err);
  } finally {
    quizState.loadingWeak = false;
  }
}

function renderWeakTopicsBodyHtml() {
  try {
    if (quizState.loadingWeak && !quizState.weakAnalytics) {
      return `<div class="loading">Analyzing quiz performance...</div>`;
    }
    const data = quizState.weakAnalytics;
    if (!data || Number(data.total_attempts || 0) === 0) {
      return `
        <div class="rev-empty-card">
          <p>No quiz attempts recorded yet. Take a quiz first to see your topic accuracy and missed questions.</p>
          <div class="rev-empty-actions">
            <button type="button" id="btnWeakGoCreate" class="btn-rev-primary">Create a Quiz</button>
          </div>
        </div>
      `;
    }

    const topics = Array.isArray(data.weak_topics) ? data.weak_topics : [];
    const missed = Array.isArray(data.missed_questions) ? data.missed_questions : [];

    const topicsHtml =
      topics.length === 0
        ? ""
        : `<div class="quiz-saved-section-title" style="margin-top:4px;">Topic Breakdown</div>
           <div class="quiz-saved-list" style="margin-bottom:18px;">
             ${topics
               .map((t) => {
                 const acc = Number(t.accuracy_pct || 0);
                 const barCls = acc < 50 ? "wt-red" : acc < 75 ? "wt-amber" : "wt-green";
                 const missedInTopic =
                   t.missed_count !== undefined
                     ? Number(t.missed_count || 0)
                     : Number(t.wrong_count || 0) + Number(t.unanswered_count || 0);
                 const isTopicSelected =
                   quizState.weakTopicFilter !== "all" &&
                   String(quizState.weakTopicFilter).trim().toLowerCase() === String(t.topic || "").trim().toLowerCase();
                 const statusPill =
                   missedInTopic === 0
                     ? `<span class="wt-status-pill wt-mastered">Mastered</span>`
                     : `<span class="wt-status-pill wt-needs-review">Needs Review</span>`;
                 return `
                   <div class="wt-topic-card wt-topic-clickable ${isTopicSelected ? "active" : ""}" data-topic-filter="${escapeHtml(t.topic)}" title="Click to filter missed questions by this topic">
                     <div class="wt-topic-info">
                       <div class="wt-topic-title-row">
                         <span>${escapeHtml(t.topic)}</span>
                         <span>${Math.round(acc)}% (${t.correct_count}/${t.total_count} correct · ${missedInTopic} missed)</span>
                       </div>
                       <div class="wt-progress-track">
                         <div class="wt-progress-fill ${barCls}" style="width:${Math.max(4, Math.min(100, acc))}%;"></div>
                       </div>
                     </div>
                     <div>${statusPill}</div>
                   </div>
                 `;
               })
               .join("")}
           </div>`;

    let missedSectionHtml = "";
    if (missed.length === 0) {
      missedSectionHtml = `
        <div class="rev-empty-card">
          <p>All caught up — no missed questions to review.</p>
        </div>
      `;
    } else {
      const uniqueTopics = Array.from(new Set(missed.map((m) => String(m.topic || "").trim()).filter(Boolean)));
      const filteredMissed = missed.filter((m) => {
        if (quizState.weakFilter === "wrong" && m.was_unanswered) return false;
        if (quizState.weakFilter === "unanswered" && !m.was_unanswered) return false;
        if (quizState.weakTopicFilter !== "all" && String(m.topic || "").trim().toLowerCase() !== quizState.weakTopicFilter.toLowerCase()) {
          return false;
        }
        return true;
      });
      const isFiltered = quizState.weakFilter !== "all" || quizState.weakTopicFilter !== "all";
      const letters = ["A", "B", "C", "D"];

      missedSectionHtml = `
        <div class="wt-action-bar">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            ${[
              { k: "all", l: `All (${missed.length})` },
              { k: "wrong", l: `Wrong (${missed.filter((m) => !m.was_unanswered).length})` },
              { k: "unanswered", l: `Unanswered (${missed.filter((m) => m.was_unanswered).length})` },
            ]
              .map(
                (f) =>
                  `<button type="button" class="${quizState.weakFilter === f.k ? "btn-rev-primary" : "btn-rev-secondary"} btn-wt-filter" data-wt-filter="${f.k}" style="font-size:12px;padding:5px 10px;">${f.l}</button>`
              )
              .join("")}
            ${
              uniqueTopics.length > 0
                ? `<select id="wtTopicFilterSelect" style="padding:5px 8px;border-radius:6px;border:1.5px solid #cbd5e1;font-size:12px;">
                    <option value="all" ${quizState.weakTopicFilter === "all" ? "selected" : ""}>All Topics</option>
                    ${uniqueTopics
                      .map((tp) => `<option value="${escapeHtml(tp)}" ${quizState.weakTopicFilter.toLowerCase() === tp.toLowerCase() ? "selected" : ""}>${escapeHtml(tp)}</option>`)
                      .join("")}
                  </select>`
                : ""
            }
            ${
              isFiltered
                ? `<button type="button" id="btnWtClearFilter" class="btn-rev-secondary" style="font-size:12px;padding:5px 10px;">Clear filter</button>`
                : ""
            }
          </div>
        </div>

        <div class="quiz-review-list">
          ${
            filteredMissed.length === 0
              ? `<div class="sidebar-empty" style="text-align:left;">No missed questions match this filter.</div>`
              : filteredMissed
                  .map((m) => {
                    const isUnans = Boolean(m.was_unanswered || m.last_selected_index === null || m.last_selected_index === undefined);
                    const statusBadge = isUnans
                      ? `<span class="wt-status-pill wt-unanswered-badge">Unanswered</span>`
                      : `<span class="wt-status-pill wt-wrong-badge">Wrong</span>`;
                    const dateStr = m.last_attempted_at ? String(m.last_attempted_at).slice(0, 10) : "";

                    return `
                      <div class="quiz-review-card ${isUnans ? "rev-unanswered" : "rev-wrong"} wt-missed-card">
                        <div class="quiz-question-top">
                          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                            <span class="quiz-scope-badge">${escapeHtml(m.topic || "General")}</span>
                            ${statusBadge}
                          </div>
                          <span style="font-size:11.5px;color:var(--text-muted);">
                            ${escapeHtml(m.quiz_title || "Quiz")}${dateStr ? ` · ${escapeHtml(dateStr)}` : ""}
                          </span>
                        </div>
                        <div class="quiz-question-text">${escapeHtml(m.question)}</div>
                        ${isUnans ? `<div style="font-size:12px;font-weight:600;color:#d97706;margin-bottom:6px;">Not answered</div>` : ""}
                        <div class="quiz-options-list">
                          ${(m.options || [])
                            .map((optText, oIdx) => {
                              const isCorrectOpt = oIdx === m.correct_index;
                              const isUserOpt = !isUnans && oIdx === m.last_selected_index;
                              let optCls = "";
                              let tag = "";
                              if (isCorrectOpt) {
                                optCls = "opt-correct";
                                tag = "Correct answer";
                              } else if (isUserOpt) {
                                optCls = "opt-wrong";
                                tag = "Your answer";
                              }
                              return `
                                <div class="quiz-review-opt ${optCls}">
                                  <span class="quiz-option-letter">${letters[oIdx] || oIdx + 1}</span>
                                  <span style="flex:1;">${escapeHtml(optText)}</span>
                                  ${tag ? `<span style="font-size:11px;font-weight:600;">${escapeHtml(tag)}</span>` : ""}
                                </div>
                              `;
                            })
                            .join("")}
                        </div>
                        ${
                          m.explanation
                            ? `<div class="quiz-explanation-box"><strong>Explanation:</strong> ${escapeHtml(m.explanation)}</div>`
                            : ""
                        }
                        ${
                          m.source_excerpt
                            ? `<div class="quiz-source-excerpt">Source: "${escapeHtml(m.source_excerpt)}"</div>`
                            : ""
                        }
                      </div>
                    `;
                  })
                  .join("")
          }
        </div>
      `;
    }

    return `
      <div class="wt-stats-grid">
        <div class="wt-stat-card">
          <div class="wt-stat-label">Attempts</div>
          <div class="wt-stat-value">${data.total_attempts}</div>
        </div>
        <div class="wt-stat-card">
          <div class="wt-stat-label">Overall Accuracy</div>
          <div class="wt-stat-value">${Math.round(Number(data.overall_accuracy_pct || 0))}%</div>
        </div>
        <div class="wt-stat-card">
          <div class="wt-stat-label">Missed Questions</div>
          <div class="wt-stat-value">${missed.length}</div>
        </div>
      </div>
      ${topicsHtml}
      <div class="quiz-saved-section-title">Missed Questions</div>
      ${missedSectionHtml}
    `;
  } catch (err) {
    console.error("renderWeakTopicsBodyHtml error:", err);
    return "";
  }
}

function bindWeakTopicsEvents(panel) {
  try {
    if (!panel) return;
    const goCreate = panel.querySelector("#btnWeakGoCreate");
    if (goCreate) {
      goCreate.addEventListener("click", () => {
        quizState.subTab = "create";
        renderQuizzesWorkspace();
      });
    }

    panel.querySelectorAll(".wt-topic-clickable").forEach((card) => {
      card.addEventListener("click", () => {
        const tp = card.getAttribute("data-topic-filter") || "all";
        if (quizState.weakTopicFilter.toLowerCase() === tp.toLowerCase()) {
          quizState.weakTopicFilter = "all";
        } else {
          quizState.weakTopicFilter = tp;
        }
        renderQuizzesWorkspace();
      });
    });

    panel.querySelectorAll(".btn-wt-filter").forEach((btn) => {
      btn.addEventListener("click", () => {
        quizState.weakFilter = btn.getAttribute("data-wt-filter") || "all";
        renderQuizzesWorkspace();
      });
    });

    const topicSel = panel.querySelector("#wtTopicFilterSelect");
    if (topicSel) {
      topicSel.addEventListener("change", () => {
        quizState.weakTopicFilter = topicSel.value || "all";
        renderQuizzesWorkspace();
      });
    }

    const clearBtn = panel.querySelector("#btnWtClearFilter");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        quizState.weakFilter = "all";
        quizState.weakTopicFilter = "all";
        renderQuizzesWorkspace();
      });
    }
  } catch (err) {
    console.error("bindWeakTopicsEvents error:", err);
  }
}

// =========================================================================
// PHASE 8A: GLOBAL SEARCH COMMAND PALETTE (Ctrl+K)
// =========================================================================

const globalSearchTriggerBtn = document.getElementById("globalSearchTriggerBtn");
const globalSearchModal = document.getElementById("globalSearchModal");
const globalSearchInput = document.getElementById("globalSearchInput");
const globalSearchFilters = document.getElementById("globalSearchFilters");
const globalSearchResults = document.getElementById("globalSearchResults");

const globalSearchState = {
  isOpen: false,
  query: "",
  type: "all",
  loading: false,
  flatItems: [],
  activeIndex: 0,
  debounceTimer: null,
  abortController: null,
};

function highlightMatchEscaped(rawText, query) {
  try {
    const text = String(rawText || "");
    const q = String(query || "").trim();
    if (!q) return escapeHtml(text);
    const lowerText = text.toLowerCase();
    const lowerQ = q.toLowerCase();
    const idx = lowerText.indexOf(lowerQ);
    if (idx === -1) return escapeHtml(text);
    const before = escapeHtml(text.slice(0, idx));
    const match = escapeHtml(text.slice(idx, idx + q.length));
    const after = escapeHtml(text.slice(idx + q.length));
    return `${before}<mark>${match}</mark>${after}`;
  } catch (_) {
    return escapeHtml(rawText || "");
  }
}

function openGlobalSearchPalette() {
  try {
    if (!globalSearchModal) return;
    globalSearchState.isOpen = true;
    globalSearchModal.classList.remove("hidden");
    if (globalSearchInput) {
      globalSearchInput.focus();
      globalSearchInput.select();
    }
  } catch (err) {
    console.error("openGlobalSearchPalette error:", err);
  }
}

function closeGlobalSearchPalette() {
  try {
    if (!globalSearchModal) return;
    globalSearchState.isOpen = false;
    globalSearchModal.classList.add("hidden");
    if (globalSearchState.abortController) {
      try {
        globalSearchState.abortController.abort();
      } catch (_) {}
      globalSearchState.abortController = null;
    }
  } catch (err) {
    console.error("closeGlobalSearchPalette error:", err);
  }
}

async function runGlobalSearchFetch(query, type) {
  try {
    if (globalSearchState.abortController) {
      try {
        globalSearchState.abortController.abort();
      } catch (_) {}
    }
    const cleanQ = String(query || "").trim();
    if (!cleanQ) {
      globalSearchState.flatItems = [];
      globalSearchState.activeIndex = 0;
      if (globalSearchResults) {
        globalSearchResults.innerHTML = `<div class="cmd-palette-empty">Search notes, folders, quizzes, and sample papers...</div>`;
      }
      return;
    }

    const controller = new AbortController();
    globalSearchState.abortController = controller;
    globalSearchState.loading = true;
    if (globalSearchResults) {
      globalSearchResults.innerHTML = `<div class="cmd-palette-empty">Searching...</div>`;
    }

    const params = new URLSearchParams({ q: cleanQ, type: type || "all", limit: "8" });
    const res = await fetch(`${API_BASE}/search?${params.toString()}`, {
      signal: controller.signal,
    });
    const data = await res.json();
    if (!res.ok || data.status === "error") {
      throw new Error(data.detail || data.message || `HTTP ${res.status}`);
    }
    renderGlobalSearchResults(data, cleanQ);
  } catch (err) {
    if (err && err.name === "AbortError") return;
    console.error("runGlobalSearchFetch error:", err);
    if (globalSearchResults) {
      globalSearchResults.innerHTML = `<div class="cmd-palette-empty">Could not complete search. Please try again.</div>`;
    }
  } finally {
    globalSearchState.loading = false;
  }
}

function renderGlobalSearchResults(data, query) {
  try {
    if (!globalSearchResults) return;
    const flat = [];
    const groups = [
      { key: "notes", label: "Notes", icon: "📄", items: data.notes || [] },
      { key: "folders", label: "Folders", icon: "📁", items: data.folders || [] },
      { key: "quizzes", label: "Quizzes", icon: "📝", items: data.quizzes || [] },
      { key: "sample_papers", label: "Sample Papers", icon: "📋", items: data.sample_papers || [] },
    ];

    let html = "";
    groups.forEach((grp) => {
      if (!grp.items || grp.items.length === 0) return;
      html += `<div class="cmd-palette-group-label">${grp.label}</div>`;
      grp.items.forEach((item) => {
        const flatIdx = flat.length;
        flat.push({ kind: grp.key, item });

        let titleHtml = "";
        let metaText = "";
        let snippetHtml = "";

        if (grp.key === "notes") {
          titleHtml = highlightMatchEscaped(item.title, query);
          metaText = `${item.subject} / ${item.unit}`;
          if (item.snippet) {
            snippetHtml = `<div class="cmd-palette-item-snippet">${highlightMatchEscaped(item.snippet, query)}</div>`;
          }
        } else if (grp.key === "folders") {
          titleHtml = highlightMatchEscaped(`${item.subject} / ${item.unit}`, query);
          metaText = `${item.note_count} ${item.note_count === 1 ? "note" : "notes"}`;
        } else if (grp.key === "quizzes") {
          titleHtml = highlightMatchEscaped(item.title, query);
          const mins = item.time_limit_seconds > 0 ? `${Math.round(item.time_limit_seconds / 60)} min` : "Untimed";
          metaText = `${item.num_questions} MCQs · ${item.difficulty} · ${mins}`;
        } else if (grp.key === "sample_papers") {
          titleHtml = highlightMatchEscaped(item.title, query);
          metaText = `${item.subject ? item.subject + " · " : ""}${item.total_marks}M · ${item.duration_minutes} min`;
        }

        html += `
          <div class="cmd-palette-item ${flatIdx === 0 ? "active" : ""}" data-gs-idx="${flatIdx}" role="option">
            <span class="cmd-palette-item-icon">${grp.icon}</span>
            <div class="cmd-palette-item-main">
              <div class="cmd-palette-item-title">${titleHtml}</div>
              <div class="cmd-palette-item-meta">${escapeHtml(metaText)}</div>
              ${snippetHtml}
            </div>
          </div>
        `;
      });
    });

    globalSearchState.flatItems = flat;
    globalSearchState.activeIndex = 0;

    if (flat.length === 0) {
      globalSearchResults.innerHTML = `<div class="cmd-palette-empty">No matches found for "${escapeHtml(query)}"</div>`;
      return;
    }

    globalSearchResults.innerHTML = html;
    globalSearchResults.querySelectorAll(".cmd-palette-item").forEach((el) => {
      el.addEventListener("click", () => {
        const idx = Number(el.getAttribute("data-gs-idx"));
        if (!Number.isNaN(idx)) activateGlobalSearchItem(idx);
      });
    });
  } catch (err) {
    console.error("renderGlobalSearchResults error:", err);
  }
}

function updateGlobalSearchActiveSelection() {
  try {
    if (!globalSearchResults) return;
    const rows = globalSearchResults.querySelectorAll(".cmd-palette-item");
    rows.forEach((el, idx) => {
      const isAct = idx === globalSearchState.activeIndex;
      el.classList.toggle("active", isAct);
      if (isAct) el.scrollIntoView({ block: "nearest" });
    });
  } catch (_) {}
}

async function activateGlobalSearchItem(idx) {
  try {
    const entry = globalSearchState.flatItems[idx];
    if (!entry) return;
    closeGlobalSearchPalette();

    if (entry.kind === "notes") {
      await openSavedNote(entry.item.id);
    } else if (entry.kind === "folders") {
      if (!confirmLeaveActiveQuiz()) return;
      showExtractorView();
      const folderId = Number(entry.item.id);
      const subj = String(entry.item.subject || "").trim();
      if (subj) explorerState.expandedKeys.add(`subject:${subj.toLowerCase()}`);
      let curr = (explorerState.folders || []).find((f) => Number(f.id) === folderId);
      while (curr) {
        explorerState.expandedKeys.add(`folder:${curr.id}`);
        curr = curr.parent_id ? (explorerState.folders || []).find((f) => Number(f.id) === Number(curr.parent_id)) : null;
      }
      savePersistedExpandedIds(explorerState.expandedKeys);
      renderExplorerTree();
      if (explorerTree) {
        const row = explorerTree.querySelector(`.explorer-folder-row[data-folder-id="${folderId}"]`);
        if (row) row.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    } else if (entry.kind === "quizzes") {
      await openQuizzesWorkspace({ subTab: "saved" });
      if (quizzesWorkspaceView) {
        const card = quizzesWorkspaceView.querySelector(`.quiz-saved-item[data-quiz-id="${entry.item.id}"]`);
        if (card) card.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    } else if (entry.kind === "sample_papers") {
      await openSamplePapersWorkspace({ subTab: "saved" });
      await openSamplePaperById(entry.item.id);
    }
  } catch (err) {
    console.error("activateGlobalSearchItem error:", err);
  }
}

if (globalSearchTriggerBtn) {
  globalSearchTriggerBtn.addEventListener("click", openGlobalSearchPalette);
}

if (globalSearchModal) {
  globalSearchModal.addEventListener("click", (e) => {
    if (e.target === globalSearchModal) closeGlobalSearchPalette();
  });
}

if (globalSearchFilters) {
  globalSearchFilters.querySelectorAll(".cmd-filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      globalSearchState.type = pill.getAttribute("data-gs-type") || "all";
      globalSearchFilters.querySelectorAll(".cmd-filter-pill").forEach((p) =>
        p.classList.toggle("active", p === pill)
      );
      if (globalSearchInput && globalSearchInput.value.trim()) {
        runGlobalSearchFetch(globalSearchInput.value, globalSearchState.type);
      }
    });
  });
}

if (globalSearchInput) {
  globalSearchInput.addEventListener("input", () => {
    globalSearchState.query = globalSearchInput.value;
    clearTimeout(globalSearchState.debounceTimer);
    globalSearchState.debounceTimer = setTimeout(() => {
      runGlobalSearchFetch(globalSearchState.query, globalSearchState.type);
    }, 180);
  });

  globalSearchInput.addEventListener("keydown", (e) => {
    const len = globalSearchState.flatItems.length;
    if (e.key === "ArrowDown" && len > 0) {
      e.preventDefault();
      globalSearchState.activeIndex = (globalSearchState.activeIndex + 1) % len;
      updateGlobalSearchActiveSelection();
    } else if (e.key === "ArrowUp" && len > 0) {
      e.preventDefault();
      globalSearchState.activeIndex = (globalSearchState.activeIndex - 1 + len) % len;
      updateGlobalSearchActiveSelection();
    } else if (e.key === "Enter" && len > 0) {
      e.preventDefault();
      activateGlobalSearchItem(globalSearchState.activeIndex);
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeGlobalSearchPalette();
    }
  });
}

document.addEventListener("keydown", (e) => {
  try {
    if ((e.ctrlKey || e.metaKey) && String(e.key || "").toLowerCase() === "k") {
      e.preventDefault();
      if (globalSearchState.isOpen) closeGlobalSearchPalette();
      else openGlobalSearchPalette();
      return;
    }
    if (e.key === "Escape" && globalSearchState.isOpen) {
      e.preventDefault();
      closeGlobalSearchPalette();
    }
  } catch (err) {
    console.error("Global search shortcut error:", err);
  }
});


// =========================================================================
// HOME PAGE, USER AUTHENTICATION & WORKSPACE ACCOUNT BAR
// =========================================================================

const homePageView = document.getElementById("homePageView");
const appShell = document.getElementById("appShell");
const homeNavGuestActions = document.getElementById("homeNavGuestActions");
const homeNavAuthActions = document.getElementById("homeNavAuthActions");
const homeUserPill = document.getElementById("homeUserPill");
const homeLoginBtn = document.getElementById("homeLoginBtn");
const homeGetStartedBtn = document.getElementById("homeGetStartedBtn");
const homeOpenWorkspaceBtn = document.getElementById("homeOpenWorkspaceBtn");
const homeLogoutBtn = document.getElementById("homeLogoutBtn");
const heroPrimaryBtn = document.getElementById("heroPrimaryBtn");
const heroSecondaryBtn = document.getElementById("heroSecondaryBtn");
const workspaceBrandHomeBtn = document.getElementById("workspaceBrandHomeBtn");
const sidebarBrandHomeBtn = document.getElementById("sidebarBrandHomeBtn");
const sidebarUserInitials = document.getElementById("sidebarUserInitials");
const sidebarUserName = document.getElementById("sidebarUserName");
const sidebarUserEmail = document.getElementById("sidebarUserEmail");
const sidebarSettingsBtn = document.getElementById("sidebarSettingsBtn");
const sidebarLogoutBtn = document.getElementById("sidebarLogoutBtn");

const settingsModal = document.getElementById("settingsModal");
const closeSettingsModalBtn = document.getElementById("closeSettingsModalBtn");
const themeLightBtn = document.getElementById("themeLightBtn");
const themeDarkBtn = document.getElementById("themeDarkBtn");
const settingsFullNameInput = document.getElementById("settingsFullNameInput");
const settingsEmailInput = document.getElementById("settingsEmailInput");
const settingsProfileMsg = document.getElementById("settingsProfileMsg");
const settingsSaveProfileBtn = document.getElementById("settingsSaveProfileBtn");
const settingsCurrPwInput = document.getElementById("settingsCurrPwInput");
const settingsNewPwInput = document.getElementById("settingsNewPwInput");
const settingsConfirmPwInput = document.getElementById("settingsConfirmPwInput");
const settingsPwMsg = document.getElementById("settingsPwMsg");
const settingsUpdatePwBtn = document.getElementById("settingsUpdatePwBtn");

const authModal = document.getElementById("authModal");
const authModalTitle = document.getElementById("authModalTitle");
const closeAuthModalBtn = document.getElementById("closeAuthModalBtn");
const authTabLogin = document.getElementById("authTabLogin");
const authTabRegister = document.getElementById("authTabRegister");
const authFullNameGroup = document.getElementById("authFullNameGroup");
const authFullNameInput = document.getElementById("authFullNameInput");
const authEmailInput = document.getElementById("authEmailInput");
const authPasswordInput = document.getElementById("authPasswordInput");
const authTogglePasswordBtn = document.getElementById("authTogglePasswordBtn");
const authConfirmPasswordGroup = document.getElementById("authConfirmPasswordGroup");
const authConfirmPasswordInput = document.getElementById("authConfirmPasswordInput");
const authErrorBox = document.getElementById("authErrorBox");
const authSubmitBtn = document.getElementById("authSubmitBtn");

const authState = {
  user: null,
  mode: "login", // "login" | "register"
  submitting: false,
  workspaceLoaded: false,
  handling401: false,
};

function updateAccountUi() {
  try {
    const u = authState.user;
    const isLoggedIn = Boolean(u && u.id);
    const label = u ? (u.full_name || u.email || "Account") : "";

    if (homeNavGuestActions) homeNavGuestActions.classList.toggle("hidden", isLoggedIn);
    if (homeNavAuthActions) homeNavAuthActions.classList.toggle("hidden", !isLoggedIn);
    if (homeUserPill) homeUserPill.textContent = label;

    const fullName = u && u.full_name ? String(u.full_name).trim() : "";
    const email = u && u.email ? String(u.email).trim() : "";
    const displayName = fullName || email || "Student";
    const parts = displayName.split(/\s+/).filter(Boolean);
    const initials = parts.length >= 2
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : displayName.slice(0, 2).toUpperCase();

    if (sidebarUserInitials) sidebarUserInitials.textContent = initials || "U";
    if (sidebarUserName) sidebarUserName.textContent = displayName;
    if (sidebarUserEmail) sidebarUserEmail.textContent = email;

    if (heroPrimaryBtn) {
      heroPrimaryBtn.textContent = isLoggedIn ? "Open Workspace" : "Get Started Free";
    }
    if (heroSecondaryBtn) {
      heroSecondaryBtn.classList.toggle("hidden", isLoggedIn);
    }
  } catch (err) {
    console.error("updateAccountUi error:", err);
  }
}

function showHomePageView() {
  try {
    if (appShell) appShell.classList.add("hidden");
    if (homePageView) homePageView.classList.remove("hidden");
    updateAccountUi();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (err) {
    console.error("showHomePageView error:", err);
  }
}

function showWorkspaceShellView() {
  try {
    if (homePageView) homePageView.classList.add("hidden");
    if (appShell) appShell.classList.remove("hidden");
    updateAccountUi();
    loadWorkspaceDataOnce();
  } catch (err) {
    console.error("showWorkspaceShellView error:", err);
  }
}

function loadWorkspaceDataOnce() {
  try {
    if (authState.workspaceLoaded) return;
    authState.workspaceLoaded = true;
    loadFolders();
    loadSavedNotes();
    if (typeof refreshPracticeCounts === "function") refreshPracticeCounts();
    checkEmptyFoldersBanner();
  } catch (err) {
    console.error("loadWorkspaceDataOnce error:", err);
  }
}

function setAuthModalMode(mode) {
  try {
    authState.mode = mode === "register" ? "register" : "login";
    const isReg = authState.mode === "register";
    if (authTabLogin) authTabLogin.classList.toggle("active", !isReg);
    if (authTabRegister) authTabRegister.classList.toggle("active", isReg);
    if (authFullNameGroup) authFullNameGroup.classList.toggle("hidden", !isReg);
    if (authConfirmPasswordGroup) authConfirmPasswordGroup.classList.toggle("hidden", !isReg);
    if (authModalTitle) {
      authModalTitle.textContent = isReg ? "Create Your VidyaSetu-AI Account" : "Log In to VidyaSetu-AI";
    }
    if (authSubmitBtn) {
      authSubmitBtn.textContent = isReg ? "Create Account" : "Log In";
    }
    if (authErrorBox) {
      authErrorBox.textContent = "";
      authErrorBox.classList.add("hidden");
    }
  } catch (err) {
    console.error("setAuthModalMode error:", err);
  }
}

function openAuthModal(mode = "login") {
  try {
    if (!authModal) return;
    setAuthModalMode(mode);
    authModal.classList.remove("hidden");
    if (mode === "register" && authFullNameInput) {
      authFullNameInput.focus();
    } else if (authEmailInput) {
      authEmailInput.focus();
    }
  } catch (err) {
    console.error("openAuthModal error:", err);
  }
}

function closeAuthModal() {
  try {
    if (authModal) authModal.classList.add("hidden");
  } catch (_) {}
}

function showAuthError(msg) {
  try {
    if (!authErrorBox) return;
    authErrorBox.textContent = msg || "Authentication failed.";
    authErrorBox.classList.remove("hidden");
  } catch (_) {}
}

async function submitAuthForm() {
  try {
    if (authState.submitting) return;
    const isReg = authState.mode === "register";
    const fullName = authFullNameInput ? authFullNameInput.value.trim() : "";
    const email = authEmailInput ? authEmailInput.value.trim() : "";
    const password = authPasswordInput ? authPasswordInput.value : "";
    const confirmPw = authConfirmPasswordInput ? authConfirmPasswordInput.value : "";

    if (isReg && fullName.length < 2) {
      showAuthError("Please enter your full name.");
      return;
    }
    if (!email || !email.includes("@")) {
      showAuthError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      showAuthError("Password must be at least 6 characters long.");
      return;
    }
    if (isReg && password !== confirmPw) {
      showAuthError("Passwords do not match.");
      return;
    }

    authState.submitting = true;
    if (authErrorBox) authErrorBox.classList.add("hidden");
    if (authSubmitBtn) {
      authSubmitBtn.disabled = true;
      authSubmitBtn.textContent = isReg ? "Creating Account..." : "Logging In...";
    }

    const endpoint = isReg ? `${API_BASE}/auth/register` : `${API_BASE}/auth/login`;
    const body = isReg ? { full_name: fullName, email, password } : { email, password };

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok || data.status === "error" || !data.user) {
      throw new Error(data.message || data.detail || "Authentication failed.");
    }

    authState.user = data.user;
    authState.workspaceLoaded = false;
    if (authPasswordInput) authPasswordInput.value = "";
    if (authConfirmPasswordInput) authConfirmPasswordInput.value = "";
    closeAuthModal();
    showWorkspaceShellView();
    if (typeof showToast === "function") {
      showToast(isReg ? "Account created successfully." : "Welcome back!", "success");
    }
  } catch (err) {
    console.error("submitAuthForm error:", err);
    showAuthError(err.message || "Could not complete request.");
  } finally {
    authState.submitting = false;
    if (authSubmitBtn) {
      authSubmitBtn.disabled = false;
      authSubmitBtn.textContent = authState.mode === "register" ? "Create Account" : "Log In";
    }
  }
}

function clearWorkspaceInMemoryState() {
  try {
    clearQuizTimer();
    authState.user = null;
    authState.workspaceLoaded = false;
    explorerState.folders = [];
    explorerState.notes = [];
    explorerState.emptyFolders = [];
    quizState.savedQuizzes = [];
    quizState.activeQuiz = null;
    quizState.lastAttemptResult = null;
    quizState.weakAnalytics = null;
    quizState.selectedNoteIds.clear();
    samplePaperState.savedPapers = [];
    samplePaperState.activePaper = null;
    samplePaperState.selectedNoteIds.clear();
    if (explorerTree) explorerTree.innerHTML = "";
    if (notesDisplay) notesDisplay.innerHTML = DEFAULT_EMPTY_NOTES.exact;
    if (savedNotesDisplay) savedNotesDisplay.innerHTML = "";
    if (sidebarQuizzesCount) sidebarQuizzesCount.classList.add("hidden");
    if (sidebarPapersCount) sidebarPapersCount.classList.add("hidden");
    closeGlobalSearchPalette();
    closeAuthModal();
    closeSettingsModal();
  } catch (err) {
    console.error("clearWorkspaceInMemoryState error:", err);
  }
}

async function handleLogout() {
  try {
    if (!confirmLeaveActiveQuiz()) return;
    await fetch(`${API_BASE}/auth/logout`, { method: "POST" }).catch(() => null);
    clearWorkspaceInMemoryState();
    showHomePageView();
    if (typeof showToast === "function") {
      showToast("You have been logged out.", "info");
    }
  } catch (err) {
    console.error("handleLogout error:", err);
  }
}

async function checkAuthAndBoot() {
  try {
    const res = await fetch(`${API_BASE}/auth/me`);
    if (res.ok) {
      const data = await res.json();
      if (data && data.authenticated && data.user) {
        authState.user = data.user;
        showWorkspaceShellView();
        return;
      }
    }
    authState.user = null;
    showHomePageView();
  } catch (err) {
    console.error("checkAuthAndBoot error:", err);
    authState.user = null;
    showHomePageView();
  }
}

// Wrap window.fetch to always include credentials on API calls and handle 401 expiry cleanly
const _nativeFetch = window.fetch.bind(window);
window.fetch = async (input, init = {}) => {
  const urlStr = typeof input === "string" ? input : (input && input.url) || "";
  const isApiCall = (API_BASE && urlStr.startsWith(API_BASE)) || urlStr.startsWith("/");
  const nextInit = isApiCall ? { credentials: "include", ...init } : init;

  const response = await _nativeFetch(input, nextInit);
  try {
    const isAuthEndpoint = urlStr.includes("/auth/");
    if (
      response.status === 401 &&
      isApiCall &&
      !isAuthEndpoint &&
      authState.user !== null &&
      !authState.handling401
    ) {
      authState.handling401 = true;
      clearWorkspaceInMemoryState();
      showHomePageView();
      openAuthModal("login");
      if (typeof showToast === "function") {
        showToast("Session expired. Please log in again.", "error");
      }
      setTimeout(() => {
        authState.handling401 = false;
      }, 1000);
    }
  } catch (_) {}
  return response;
};

// Event listeners for Home Page & Auth Modal
if (homeLoginBtn) homeLoginBtn.addEventListener("click", () => openAuthModal("login"));
if (homeGetStartedBtn) homeGetStartedBtn.addEventListener("click", () => openAuthModal("register"));
if (heroPrimaryBtn) {
  heroPrimaryBtn.addEventListener("click", () => {
    if (authState.user) showWorkspaceShellView();
    else openAuthModal("register");
  });
}
if (heroSecondaryBtn) heroSecondaryBtn.addEventListener("click", () => openAuthModal("login"));
if (homeOpenWorkspaceBtn) homeOpenWorkspaceBtn.addEventListener("click", showWorkspaceShellView);
if (homeLogoutBtn) homeLogoutBtn.addEventListener("click", handleLogout);
if (sidebarBrandHomeBtn) {
  sidebarBrandHomeBtn.addEventListener("click", () => {
    try {
      if (!confirmLeaveActiveQuiz()) return;
      showHomePageView();
    } catch (err) {
      console.error("sidebarBrandHomeBtn click error:", err);
    }
  });
  sidebarBrandHomeBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      sidebarBrandHomeBtn.click();
    }
  });
}
if (workspaceBrandHomeBtn) {
  workspaceBrandHomeBtn.addEventListener("click", () => {
    if (!confirmLeaveActiveQuiz()) return;
    showHomePageView();
  });
}
if (sidebarLogoutBtn) sidebarLogoutBtn.addEventListener("click", handleLogout);
if (closeAuthModalBtn) closeAuthModalBtn.addEventListener("click", closeAuthModal);
if (authModal) {
  authModal.addEventListener("click", (e) => {
    if (e.target === authModal) closeAuthModal();
  });
}
if (authTabLogin) authTabLogin.addEventListener("click", () => setAuthModalMode("login"));
if (authTabRegister) authTabRegister.addEventListener("click", () => setAuthModalMode("register"));
if (authTogglePasswordBtn && authPasswordInput) {
  authTogglePasswordBtn.addEventListener("click", () => {
    const isPw = authPasswordInput.type === "password";
    authPasswordInput.type = isPw ? "text" : "password";
    authTogglePasswordBtn.textContent = isPw ? "Hide" : "Show";
  });
}
if (authSubmitBtn) authSubmitBtn.addEventListener("click", submitAuthForm);
[authFullNameInput, authEmailInput, authPasswordInput, authConfirmPasswordInput].forEach((inp) => {
  if (inp) {
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        submitAuthForm();
      }
    });
  }
});

// =========================================================================
// THEME & SETTINGS MODAL
// =========================================================================
const THEME_STORAGE_KEY = "vidyasetu_theme";
const homeThemeToggleBtn = document.getElementById("homeThemeToggleBtn");

function applyTheme(theme) {
  try {
    const isDark = theme === "dark";
    document.body.classList.toggle("dark-mode", isDark);
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
    } catch (_) {}
    if (themeLightBtn) themeLightBtn.classList.toggle("active", !isDark);
    if (themeDarkBtn) themeDarkBtn.classList.toggle("active", isDark);
    if (homeThemeToggleBtn) {
      homeThemeToggleBtn.textContent = isDark ? "☀ Light" : "🌙 Dark";
      homeThemeToggleBtn.setAttribute("aria-pressed", isDark ? "true" : "false");
    }
  } catch (err) {
    console.error("applyTheme error:", err);
  }
}

if (homeThemeToggleBtn) {
  homeThemeToggleBtn.addEventListener("click", () => {
    try {
      const isCurrentlyDark = document.documentElement.getAttribute("data-theme") === "dark";
      applyTheme(isCurrentlyDark ? "light" : "dark");
    } catch (err) {
      console.error("homeThemeToggleBtn click error:", err);
    }
  });
}

(function initSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    applyTheme(saved === "dark" ? "dark" : "light");
  } catch (_) {
    applyTheme("light");
  }
})();

function setSettingsMsg(el, text, isError = false) {
  try {
    if (!el) return;
    if (!text) {
      el.textContent = "";
      el.classList.add("hidden");
      el.classList.remove("is-error", "is-success");
      return;
    }
    el.textContent = text;
    el.classList.remove("hidden", "is-error", "is-success");
    el.classList.add(isError ? "is-error" : "is-success");
  } catch (_) {}
}

function openSettingsModal() {
  try {
    if (!settingsModal) return;
    const u = authState.user || {};
    if (settingsFullNameInput) settingsFullNameInput.value = u.full_name || "";
    if (settingsEmailInput) settingsEmailInput.value = u.email || "";
    if (settingsCurrPwInput) settingsCurrPwInput.value = "";
    if (settingsNewPwInput) settingsNewPwInput.value = "";
    if (settingsConfirmPwInput) settingsConfirmPwInput.value = "";
    setSettingsMsg(settingsProfileMsg, "");
    setSettingsMsg(settingsPwMsg, "");
    const isDark = document.body.classList.contains("dark-mode");
    if (themeLightBtn) themeLightBtn.classList.toggle("active", !isDark);
    if (themeDarkBtn) themeDarkBtn.classList.toggle("active", isDark);
    settingsModal.classList.remove("hidden");
  } catch (err) {
    console.error("openSettingsModal error:", err);
  }
}

function closeSettingsModal() {
  try {
    if (settingsModal) settingsModal.classList.add("hidden");
  } catch (_) {}
}

async function handleSaveProfile() {
  try {
    if (!settingsFullNameInput || !settingsSaveProfileBtn) return;
    const fullName = settingsFullNameInput.value.trim();
    if (fullName.length < 2 || fullName.length > 80) {
      setSettingsMsg(settingsProfileMsg, "Full name must be between 2 and 80 characters.", true);
      return;
    }
    settingsSaveProfileBtn.disabled = true;
    settingsSaveProfileBtn.textContent = "Saving...";
    setSettingsMsg(settingsProfileMsg, "");

    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name: fullName }),
    });
    const data = await res.json();
    if (!res.ok || !data.user) {
      throw new Error(data.detail || data.message || "Failed to update profile.");
    }
    authState.user = data.user;
    updateAccountUi();
    setSettingsMsg(settingsProfileMsg, "Profile updated successfully.", false);
    if (typeof showToast === "function") showToast("Profile updated.", "success");
  } catch (err) {
    console.error("handleSaveProfile error:", err);
    setSettingsMsg(settingsProfileMsg, err.message || "Failed to update profile.", true);
  } finally {
    if (settingsSaveProfileBtn) {
      settingsSaveProfileBtn.disabled = false;
      settingsSaveProfileBtn.textContent = "Save Profile";
    }
  }
}

async function handleChangePassword() {
  try {
    if (!settingsCurrPwInput || !settingsNewPwInput || !settingsConfirmPwInput || !settingsUpdatePwBtn) return;
    const currentPassword = settingsCurrPwInput.value;
    const newPassword = settingsNewPwInput.value;
    const confirmPassword = settingsConfirmPwInput.value;

    if (!currentPassword) {
      setSettingsMsg(settingsPwMsg, "Please enter your current password.", true);
      return;
    }
    if (newPassword.length < 6) {
      setSettingsMsg(settingsPwMsg, "New password must be at least 6 characters long.", true);
      return;
    }
    if (newPassword !== confirmPassword) {
      setSettingsMsg(settingsPwMsg, "New passwords do not match.", true);
      return;
    }

    settingsUpdatePwBtn.disabled = true;
    settingsUpdatePwBtn.textContent = "Updating...";
    setSettingsMsg(settingsPwMsg, "");

    const res = await fetch(`${API_BASE}/auth/change-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword,
      }),
    });
    const data = await res.json();
    if (!res.ok || data.status !== "password_updated") {
      throw new Error(data.detail || data.message || "Failed to update password.");
    }
    settingsCurrPwInput.value = "";
    settingsNewPwInput.value = "";
    settingsConfirmPwInput.value = "";
    setSettingsMsg(settingsPwMsg, "Password updated successfully.", false);
    if (typeof showToast === "function") showToast("Password updated.", "success");
  } catch (err) {
    console.error("handleChangePassword error:", err);
    setSettingsMsg(settingsPwMsg, err.message || "Failed to update password.", true);
  } finally {
    if (settingsUpdatePwBtn) {
      settingsUpdatePwBtn.disabled = false;
      settingsUpdatePwBtn.textContent = "Update Password";
    }
  }
}

if (sidebarSettingsBtn) sidebarSettingsBtn.addEventListener("click", openSettingsModal);
if (closeSettingsModalBtn) closeSettingsModalBtn.addEventListener("click", closeSettingsModal);
if (settingsModal) {
  settingsModal.addEventListener("click", (e) => {
    if (e.target === settingsModal) closeSettingsModal();
  });
}
if (themeLightBtn) themeLightBtn.addEventListener("click", () => applyTheme("light"));
if (themeDarkBtn) themeDarkBtn.addEventListener("click", () => applyTheme("dark"));
if (settingsSaveProfileBtn) settingsSaveProfileBtn.addEventListener("click", handleSaveProfile);
if (settingsUpdatePwBtn) settingsUpdatePwBtn.addEventListener("click", handleChangePassword);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && settingsModal && !settingsModal.classList.contains("hidden")) {
    closeSettingsModal();
  }
});
