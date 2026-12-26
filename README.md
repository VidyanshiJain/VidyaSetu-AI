<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="frontend/assets/logo-dark.png" />
    <img src="frontend/assets/logo.png" alt="VidyaSetu-AI Logo" width="180" />
  </picture>

  <h1>VidyaSetu-AI</h1>
  <p><strong>Multimodal Study Assistant • Extract, Visualize &amp; Revise</strong></p>
</div>

---

## Key Features

- **Multimodal Upload & Extraction**
  - Supports **Documents** (`.pdf`, `.docx`, `.pptx`, `.txt`, `.md`), **Images** (`.png`, `.jpg`, `.jpeg`, `.webp`), **Video** (`.mp4`, `.webm`, `.mov`, `.mkv`, `.avi`), **Audio** (`.mp3`, `.wav`, `.m4a`, `.ogg`, `.flac`, `.aac`), and **YouTube** lecture links.
  - Real-time NDJSON chunk streaming (`POST /extract-media-stream`) with a **Stop** control and manual **Save to Notes** (`Unsaved Draft` workflow).
  - Adaptive dense PDF handling, full-width uncropped extracted figures saved locally, and clear partial-extraction notices whenever a run is stopped or incomplete.

- **Structured Study & Revision Tools**
  - Editable Markdown + KaTeX math notes with inline diagrams and `[MM:SS]` media seeking.
  - One-click **Summary / Mindmap**, **Flashcards**, **Cheat Sheet**, and **Recall Q&A** grounded in each saved note.
  - Clean A4 **Export PDF** print layout.

- **Exam Practice**
  - **Timed MCQ Quizzes:** Build custom quizzes from one or more saved notes with server-side grading and answer explanations.
  - **Sample Papers:** Generate exam-style question papers from PYQs or saved notes with mark-weighted inline Answer Keys and print-ready Question Paper / Answer Key modes.
  - **Weak Topics Review:** Read-only deduplicated missed-questions and explanations view across quiz attempts.

- **Workspace & Organization**
  - Collapsible **Subject → Unit → Note** Explorer tree with permission-based empty-folder cleanup.
  - Instant sidebar note filtering and **`Ctrl+K` Global Search** across notes, folders, quizzes, and sample papers.

- **Accounts & Security**
  - Minimalist Home Page and Register / Log In / Log Out modals.
  - Passwords hashed with **PBKDF2-HMAC-SHA256** (200,000 iterations, random 16-byte salt) and verified in constant time.
  - `HttpOnly`, `SameSite=Lax` cookie sessions (`vidyasetu_session`) and strict per-user `user_id` isolation across all SQLite queries and extracted media.
  - Sidebar **Settings** modal for Appearance (Light/Dark), Profile (`Full Name`), and Password updates.

- **Full Light & Dark Mode**
  - Unified theme sync (`data-theme` + `localStorage`) across the Home Page, Workspace, and Modals.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Python, FastAPI, Uvicorn, SQLite (`backend/vidyasetuai.db`) |
| **AI & Media** | `google-genai`, `PyMuPDF`, `Pillow`, `python-docx`, `python-pptx`, `docx2pdf`, `youtube-transcript-api` |
| **Config & Auth** | `python-dotenv`, `python-multipart`, Python `hashlib` (`pbkdf2_hmac`) & `secrets` |
| **Frontend** | Vanilla HTML5, CSS3 (CSS Variables + Dark Mode), Vanilla JavaScript, KaTeX |

---

## Project Structure

```text
VidyaSetuAI/
├── backend/
│   ├── ai_service.py         # Gemini client, prompts, fallback models, revision & exam generation
│   ├── auth_service.py       # PBKDF2-SHA256 hashing and session token helpers
│   ├── database.py           # SQLite schema initialization, user-scoped CRUD & analytics queries
│   ├── main.py               # FastAPI app, API routes, NDJSON streaming, static frontend mount
│   ├── media_service.py      # Document/media parsing, chunking, DOCX XML & image extraction
│   ├── pdf_utils.py          # PDF page rendering & figure cropping helpers
│   └── youtube_service.py    # YouTube metadata & transcript retrieval
├── frontend/
│   ├── assets/
│   │   ├── favicon.png
│   │   ├── logo.png
│   │   ├── logo-dark.png
│   │   ├── logo-mark.png
│   │   └── logo-mark-dark.png
│   ├── app.js                # Workspace UI, Explorer tree, streaming, Phase 6–9 views, Auth & Settings
│   ├── index.html            # Home Page, App Shell, Modals
│   └── style.css             # Light/Dark CSS variables, responsive layout, print styles
├── .gitignore
├── README.md
└── requirements.txt
```

---

## Local Setup & Run Guide

### Prerequisites
- **Python 3.10+**
- A **Google Gemini API key**
- *(Optional)* **LibreOffice** (`soffice`) or **Microsoft Word** (for `.docx` → PDF visual conversion; if unavailable, the built-in XML & `word/media/` extractor runs automatically).

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd VidyaSetuAI
```

### 2. Create and activate a virtual environment

**Windows (PowerShell):**
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux:**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure environment variables
Create a `.env` file in the project root:
```env
GEMINI_API_KEY=YOUR_API_KEY_HERE

# Optional upload size limits (defaults shown)
MAX_MEDIA_UPLOAD_MB=200
MAX_DOC_IMAGE_UPLOAD_MB=50
```

### 5. Run the application
```bash
python -m uvicorn backend.main:app --reload
```

Open your browser and visit:
```text
http://127.0.0.1:8000
```

---

## Privacy & Local Data

- Your local SQLite database (`backend/vidyasetuai.db`), environment secrets (`.env`), and extracted figure images (`backend/static/extracted_images/*`) are excluded via `.gitignore` so personal study data and API keys are never committed to version control.
