import traceback
from typing import Any, Optional, Union
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from backend.ai_service import (
    test_gemini,
    get_pdf_info,
    extract_text_notes,
    generate_mindmap_json,
)
from backend.database import (
    init_db,
    ensure_folder,
    list_folders,
    create_note,
    update_note,
    list_notes,
    get_note_by_id,
    delete_note,
)
from backend.youtube_service import (
    extract_video_id,
    fetch_youtube_metadata,
    fetch_youtube_transcript,
    extract_youtube_notes,
    generate_youtube_mindmap_json,
    extract_youtube_notes_from_video_url,
    generate_youtube_mindmap_from_video_url,
)

app = FastAPI(title="VidyaSetuAI API")

try:
    init_db()
except Exception as db_init_err:
    print(f"Database init error: {db_init_err}", flush=True)


class FolderCreate(BaseModel):
    subject: str
    unit: str


class NotePayload(BaseModel):
    title: str
    subject: str = "General"
    unit: str = "Unit 1"
    source_type: str = "image"
    source_ref: str = ""
    exact_html: Optional[str] = ""
    exact_diagrams: list[Any] = []
    mindmap_html: Optional[str] = ""
    mindmap_json: Optional[Union[str, dict[str, Any], list[Any]]] = ""
    mindmap_data: Optional[Union[str, dict[str, Any], list[Any]]] = None


class YouTubeUrlRequest(BaseModel):
    url: str


class YouTubeExtractRequest(BaseModel):
    url: str
    mode: str = "exact"
    output_lang: str = "english"
    manual_transcript: Optional[str] = ""

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/test")
def test_connection():
    try:
        return {
            "status": "success",
            "message": "VidyaSetuAI Python Backend Connected!"
        }
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}


# ================= PHASE 5: YOUTUBE VIDEO-TO-NOTES =================
@app.post("/youtube-info")
def youtube_info_endpoint(payload: YouTubeUrlRequest):
    try:
        meta = fetch_youtube_metadata(payload.url)
        transcript_available = False
        duration_seconds = 0
        language = ""
        fallback_mode = ""
        fallback_message = ""

        try:
            tr = fetch_youtube_transcript(meta["video_id"])
            transcript_available = True
            duration_seconds = tr.get("duration_seconds", 0)
            language = tr.get("language", "")
        except Exception:
            transcript_available = False
            fallback_mode = "direct_video"
            fallback_message = (
                "No captions found — AI will watch the video directly "
                "(public videos up to ~45 min, takes ~15–25s)."
            )

        return {
            "status": "success",
            "video_id": meta["video_id"],
            "title": meta["title"],
            "author": meta["author"],
            "thumbnail_url": meta["thumbnail_url"],
            "canonical_url": meta["canonical_url"],
            "transcript_available": transcript_available,
            "duration_seconds": duration_seconds,
            "language": language,
            "fallback_mode": fallback_mode,
            "fallback_message": fallback_message,
        }
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}


@app.post("/youtube-extract-text")
def youtube_extract_text_endpoint(payload: YouTubeExtractRequest):
    try:
        meta = fetch_youtube_metadata(payload.url)
        video_id = meta["video_id"]
        manual_text = (payload.manual_transcript or "").strip()

        if manual_text:
            extraction_method = "manual"
            content_html = extract_youtube_notes(
                video_id=video_id,
                transcript_text=manual_text[:75000],
                mode=payload.mode,
                output_lang=payload.output_lang,
            )
        else:
            try:
                tr = fetch_youtube_transcript(video_id)
                extraction_method = "transcript"
                content_html = extract_youtube_notes(
                    video_id=video_id,
                    transcript_text=tr["transcript_text"],
                    mode=payload.mode,
                    output_lang=payload.output_lang,
                )
            except Exception as tr_err:
                print(f"Transcript unavailable for {video_id}, falling back to direct video: {tr_err}", flush=True)
                extraction_method = "direct_video"
                content_html = extract_youtube_notes_from_video_url(
                    video_id=video_id,
                    mode=payload.mode,
                    output_lang=payload.output_lang,
                )

        return {
            "status": "success",
            "mode": payload.mode,
            "extraction_method": extraction_method,
            "title": meta["title"],
            "video_id": video_id,
            "canonical_url": meta["canonical_url"],
            "content_html": content_html,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "suggest_manual": True,
            "content_html": f"<p style='color:#dc2626;'><strong>YouTube Extraction Error:</strong> {str(e)}</p>",
            "message": str(e),
        }


@app.post("/youtube-generate-visual")
def youtube_generate_visual_endpoint(payload: YouTubeExtractRequest):
    try:
        video_id = extract_video_id(payload.url)
        manual_text = (payload.manual_transcript or "").strip()

        if manual_text:
            extraction_method = "manual"
            mindmap_data = generate_youtube_mindmap_json(
                transcript_text=manual_text[:75000],
                output_lang=payload.output_lang,
            )
        else:
            try:
                tr = fetch_youtube_transcript(video_id)
                extraction_method = "transcript"
                mindmap_data = generate_youtube_mindmap_json(
                    transcript_text=tr["transcript_text"],
                    output_lang=payload.output_lang,
                )
            except Exception as tr_err:
                print(f"Transcript unavailable for Mindmap {video_id}, falling back to direct video: {tr_err}", flush=True)
                extraction_method = "direct_video"
                mindmap_data = generate_youtube_mindmap_from_video_url(
                    video_id=video_id,
                    output_lang=payload.output_lang,
                )

        return {
            "status": "success",
            "visual_type": "mindmap_json",
            "has_visual": True,
            "extraction_method": extraction_method,
            "data": mindmap_data,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "has_visual": False,
            "suggest_manual": True,
            "message": str(e),
        }


@app.get("/test-ai")
def check_ai():
    try:
        return {
            "status": "success",
            "reply": test_gemini()
        }
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}


# ================= PHASE 5: YOUTUBE VIDEO-TO-NOTES =================
@app.post("/youtube-info")
def youtube_info_endpoint(payload: YouTubeUrlRequest):
    try:
        meta = fetch_youtube_metadata(payload.url)
        transcript_available = False
        duration_seconds = 0
        language = ""
        fallback_mode = ""
        fallback_message = ""

        try:
            tr = fetch_youtube_transcript(meta["video_id"])
            transcript_available = True
            duration_seconds = tr.get("duration_seconds", 0)
            language = tr.get("language", "")
        except Exception:
            transcript_available = False
            fallback_mode = "direct_video"
            fallback_message = (
                "No captions found — AI will watch the video directly "
                "(public videos up to ~45 min, takes ~15–25s)."
            )

        return {
            "status": "success",
            "video_id": meta["video_id"],
            "title": meta["title"],
            "author": meta["author"],
            "thumbnail_url": meta["thumbnail_url"],
            "canonical_url": meta["canonical_url"],
            "transcript_available": transcript_available,
            "duration_seconds": duration_seconds,
            "language": language,
            "fallback_mode": fallback_mode,
            "fallback_message": fallback_message,
        }
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}


@app.post("/youtube-extract-text")
def youtube_extract_text_endpoint(payload: YouTubeExtractRequest):
    try:
        meta = fetch_youtube_metadata(payload.url)
        video_id = meta["video_id"]
        manual_text = (payload.manual_transcript or "").strip()

        if manual_text:
            extraction_method = "manual"
            content_html = extract_youtube_notes(
                video_id=video_id,
                transcript_text=manual_text[:75000],
                mode=payload.mode,
                output_lang=payload.output_lang,
            )
        else:
            try:
                tr = fetch_youtube_transcript(video_id)
                extraction_method = "transcript"
                content_html = extract_youtube_notes(
                    video_id=video_id,
                    transcript_text=tr["transcript_text"],
                    mode=payload.mode,
                    output_lang=payload.output_lang,
                )
            except Exception as tr_err:
                print(f"Transcript unavailable for {video_id}, falling back to direct video: {tr_err}", flush=True)
                extraction_method = "direct_video"
                content_html = extract_youtube_notes_from_video_url(
                    video_id=video_id,
                    mode=payload.mode,
                    output_lang=payload.output_lang,
                )

        return {
            "status": "success",
            "mode": payload.mode,
            "extraction_method": extraction_method,
            "title": meta["title"],
            "video_id": video_id,
            "canonical_url": meta["canonical_url"],
            "content_html": content_html,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "suggest_manual": True,
            "content_html": f"<p style='color:#dc2626;'><strong>YouTube Extraction Error:</strong> {str(e)}</p>",
            "message": str(e),
        }


@app.post("/youtube-generate-visual")
def youtube_generate_visual_endpoint(payload: YouTubeExtractRequest):
    try:
        video_id = extract_video_id(payload.url)
        manual_text = (payload.manual_transcript or "").strip()

        if manual_text:
            extraction_method = "manual"
            mindmap_data = generate_youtube_mindmap_json(
                transcript_text=manual_text[:75000],
                output_lang=payload.output_lang,
            )
        else:
            try:
                tr = fetch_youtube_transcript(video_id)
                extraction_method = "transcript"
                mindmap_data = generate_youtube_mindmap_json(
                    transcript_text=tr["transcript_text"],
                    output_lang=payload.output_lang,
                )
            except Exception as tr_err:
                print(f"Transcript unavailable for Mindmap {video_id}, falling back to direct video: {tr_err}", flush=True)
                extraction_method = "direct_video"
                mindmap_data = generate_youtube_mindmap_from_video_url(
                    video_id=video_id,
                    output_lang=payload.output_lang,
                )

        return {
            "status": "success",
            "visual_type": "mindmap_json",
            "has_visual": True,
            "extraction_method": extraction_method,
            "data": mindmap_data,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "has_visual": False,
            "suggest_manual": True,
            "message": str(e),
        }


@app.post("/pdf-info")
async def pdf_info_endpoint(file: UploadFile = File(...)):
    """Instant PDF page count + digital-vs-scanned detection (< 0.2s)."""
    try:
        file_bytes = await file.read()
        info = get_pdf_info(file_bytes)
        return {
            "status": "success",
            "total_pages": info.get("total_pages", 0),
            "is_digital": bool(info.get("is_digital", False)),
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "total_pages": 0,
            "is_digital": False,
            "message": str(e),
        }


@app.post("/extract-text")
async def extract_text_endpoint(
    files: list[UploadFile] = File(...),
    mode: str = Form("exact"),
    start_page: int = Form(1),
    end_page: int = Form(0),
):
    """Call 1: Exact mode mein smart digital/scanned page-range + auto-crop, Mindmap mode mein revision notes."""
    try:
        files_data = []
        for file in files:
            file_bytes = await file.read()
            files_data.append((file_bytes, file.content_type))

        text_result = extract_text_notes(
            files_data,
            mode=mode,
            start_page=start_page,
            end_page=end_page,
        )
        meta = text_result.get("meta", {})
        if mode == "exact":
            return {
                "status": "success",
                "mode": "exact",
                "content_html": text_result.get("content_html", ""),
                "has_diagram": bool(text_result.get("has_diagram", False)),
                "diagrams": [],
                "diagram_count": int(text_result.get("diagram_count", 0)),
                "page_count": meta.get("processed_pages", 0),
                "total_pages": meta.get("total_pages", 0),
                "was_truncated": False,
            }

        return {
            "status": "success",
            "mode": mode,
            "content_html": text_result.get("content_html", ""),
            "has_diagram": True,
            "page_count": meta.get("processed_pages", 0),
            "total_pages": meta.get("total_pages", 0),
            "was_truncated": False,
            "was_sampled": bool(meta.get("was_sampled", False)),
            "sample_notice": meta.get("sample_notice", ""),
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "has_diagram": False,
            "diagrams": [],
            "page_count": 0,
            "total_pages": 0,
            "was_truncated": False,
            "content_html": f"<p style='color:#dc2626;'><strong>Text Extraction Error:</strong> {str(e)}</p>",
        }


@app.post("/generate-visual")
async def generate_visual_endpoint(
    files: list[UploadFile] = File(...),
    mode: str = Form("mindmap"),
    start_page: int = Form(1),
    end_page: int = Form(0),
):
    """Call 2: Mindmap mode mein JSON-to-UI payload bhejta hai."""
    try:
        if mode != "mindmap":
            return {
                "status": "success",
                "visual_type": "none",
                "has_visual": False,
            }

        files_data = []
        for file in files:
            file_bytes = await file.read()
            files_data.append((file_bytes, file.content_type))

        mindmap_data = generate_mindmap_json(
            files_data,
            start_page=start_page,
            end_page=end_page,
        )
        return {
            "status": "success",
            "visual_type": "mindmap_json",
            "has_visual": True,
            "data": mindmap_data,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "has_visual": False,
            "message": str(e),
        }


# ================= PHASE 4: FOLDERS & NOTES CRUD =================
@app.get("/folders")
def get_folders_endpoint():
    try:
        folders = list_folders()
        return {"status": "success", "folders": folders}
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e), "folders": []}


@app.post("/folders")
def create_folder_endpoint(payload: FolderCreate):
    try:
        folder = ensure_folder(payload.subject, payload.unit)
        return {"status": "success", "folder": folder}
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}


# ================= PHASE 5: YOUTUBE VIDEO-TO-NOTES =================
@app.post("/youtube-info")
def youtube_info_endpoint(payload: YouTubeUrlRequest):
    try:
        meta = fetch_youtube_metadata(payload.url)
        transcript_available = False
        duration_seconds = 0
        language = ""
        fallback_mode = ""
        fallback_message = ""

        try:
            tr = fetch_youtube_transcript(meta["video_id"])
            transcript_available = True
            duration_seconds = tr.get("duration_seconds", 0)
            language = tr.get("language", "")
        except Exception:
            transcript_available = False
            fallback_mode = "direct_video"
            fallback_message = (
                "No captions found — AI will watch the video directly "
                "(public videos up to ~45 min, takes ~15–25s)."
            )

        return {
            "status": "success",
            "video_id": meta["video_id"],
            "title": meta["title"],
            "author": meta["author"],
            "thumbnail_url": meta["thumbnail_url"],
            "canonical_url": meta["canonical_url"],
            "transcript_available": transcript_available,
            "duration_seconds": duration_seconds,
            "language": language,
            "fallback_mode": fallback_mode,
            "fallback_message": fallback_message,
        }
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}


@app.post("/youtube-extract-text")
def youtube_extract_text_endpoint(payload: YouTubeExtractRequest):
    try:
        meta = fetch_youtube_metadata(payload.url)
        video_id = meta["video_id"]
        manual_text = (payload.manual_transcript or "").strip()

        if manual_text:
            extraction_method = "manual"
            content_html = extract_youtube_notes(
                video_id=video_id,
                transcript_text=manual_text[:75000],
                mode=payload.mode,
                output_lang=payload.output_lang,
            )
        else:
            try:
                tr = fetch_youtube_transcript(video_id)
                extraction_method = "transcript"
                content_html = extract_youtube_notes(
                    video_id=video_id,
                    transcript_text=tr["transcript_text"],
                    mode=payload.mode,
                    output_lang=payload.output_lang,
                )
            except Exception as tr_err:
                print(f"Transcript unavailable for {video_id}, falling back to direct video: {tr_err}", flush=True)
                extraction_method = "direct_video"
                content_html = extract_youtube_notes_from_video_url(
                    video_id=video_id,
                    mode=payload.mode,
                    output_lang=payload.output_lang,
                )

        return {
            "status": "success",
            "mode": payload.mode,
            "extraction_method": extraction_method,
            "title": meta["title"],
            "video_id": video_id,
            "canonical_url": meta["canonical_url"],
            "content_html": content_html,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "suggest_manual": True,
            "content_html": f"<p style='color:#dc2626;'><strong>YouTube Extraction Error:</strong> {str(e)}</p>",
            "message": str(e),
        }


@app.post("/youtube-generate-visual")
def youtube_generate_visual_endpoint(payload: YouTubeExtractRequest):
    try:
        video_id = extract_video_id(payload.url)
        manual_text = (payload.manual_transcript or "").strip()

        if manual_text:
            extraction_method = "manual"
            mindmap_data = generate_youtube_mindmap_json(
                transcript_text=manual_text[:75000],
                output_lang=payload.output_lang,
            )
        else:
            try:
                tr = fetch_youtube_transcript(video_id)
                extraction_method = "transcript"
                mindmap_data = generate_youtube_mindmap_json(
                    transcript_text=tr["transcript_text"],
                    output_lang=payload.output_lang,
                )
            except Exception as tr_err:
                print(f"Transcript unavailable for Mindmap {video_id}, falling back to direct video: {tr_err}", flush=True)
                extraction_method = "direct_video"
                mindmap_data = generate_youtube_mindmap_from_video_url(
                    video_id=video_id,
                    output_lang=payload.output_lang,
                )

        return {
            "status": "success",
            "visual_type": "mindmap_json",
            "has_visual": True,
            "extraction_method": extraction_method,
            "data": mindmap_data,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "has_visual": False,
            "suggest_manual": True,
            "message": str(e),
        }


@app.get("/notes")
def list_notes_endpoint(
    subject: Optional[str] = None,
    unit: Optional[str] = None,
    q: Optional[str] = None,
):
    try:
        notes = list_notes(subject=subject, unit=unit, search_query=q)
        return {"status": "success", "notes": notes}
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e), "notes": []}


@app.get("/notes/{note_id}")
def get_note_endpoint(note_id: int):
    try:
        note = get_note_by_id(note_id)
        if not note:
            return {"status": "error", "message": f"Note {note_id} nahi mila."}
        return {"status": "success", "note": note}
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}


# ================= PHASE 5: YOUTUBE VIDEO-TO-NOTES =================
@app.post("/youtube-info")
def youtube_info_endpoint(payload: YouTubeUrlRequest):
    try:
        meta = fetch_youtube_metadata(payload.url)
        transcript_available = False
        duration_seconds = 0
        language = ""
        fallback_mode = ""
        fallback_message = ""

        try:
            tr = fetch_youtube_transcript(meta["video_id"])
            transcript_available = True
            duration_seconds = tr.get("duration_seconds", 0)
            language = tr.get("language", "")
        except Exception:
            transcript_available = False
            fallback_mode = "direct_video"
            fallback_message = (
                "No captions found — AI will watch the video directly "
                "(public videos up to ~45 min, takes ~15–25s)."
            )

        return {
            "status": "success",
            "video_id": meta["video_id"],
            "title": meta["title"],
            "author": meta["author"],
            "thumbnail_url": meta["thumbnail_url"],
            "canonical_url": meta["canonical_url"],
            "transcript_available": transcript_available,
            "duration_seconds": duration_seconds,
            "language": language,
            "fallback_mode": fallback_mode,
            "fallback_message": fallback_message,
        }
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}


@app.post("/youtube-extract-text")
def youtube_extract_text_endpoint(payload: YouTubeExtractRequest):
    try:
        meta = fetch_youtube_metadata(payload.url)
        video_id = meta["video_id"]
        manual_text = (payload.manual_transcript or "").strip()

        if manual_text:
            extraction_method = "manual"
            content_html = extract_youtube_notes(
                video_id=video_id,
                transcript_text=manual_text[:75000],
                mode=payload.mode,
                output_lang=payload.output_lang,
            )
        else:
            try:
                tr = fetch_youtube_transcript(video_id)
                extraction_method = "transcript"
                content_html = extract_youtube_notes(
                    video_id=video_id,
                    transcript_text=tr["transcript_text"],
                    mode=payload.mode,
                    output_lang=payload.output_lang,
                )
            except Exception as tr_err:
                print(f"Transcript unavailable for {video_id}, falling back to direct video: {tr_err}", flush=True)
                extraction_method = "direct_video"
                content_html = extract_youtube_notes_from_video_url(
                    video_id=video_id,
                    mode=payload.mode,
                    output_lang=payload.output_lang,
                )

        return {
            "status": "success",
            "mode": payload.mode,
            "extraction_method": extraction_method,
            "title": meta["title"],
            "video_id": video_id,
            "canonical_url": meta["canonical_url"],
            "content_html": content_html,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "suggest_manual": True,
            "content_html": f"<p style='color:#dc2626;'><strong>YouTube Extraction Error:</strong> {str(e)}</p>",
            "message": str(e),
        }


@app.post("/youtube-generate-visual")
def youtube_generate_visual_endpoint(payload: YouTubeExtractRequest):
    try:
        video_id = extract_video_id(payload.url)
        manual_text = (payload.manual_transcript or "").strip()

        if manual_text:
            extraction_method = "manual"
            mindmap_data = generate_youtube_mindmap_json(
                transcript_text=manual_text[:75000],
                output_lang=payload.output_lang,
            )
        else:
            try:
                tr = fetch_youtube_transcript(video_id)
                extraction_method = "transcript"
                mindmap_data = generate_youtube_mindmap_json(
                    transcript_text=tr["transcript_text"],
                    output_lang=payload.output_lang,
                )
            except Exception as tr_err:
                print(f"Transcript unavailable for Mindmap {video_id}, falling back to direct video: {tr_err}", flush=True)
                extraction_method = "direct_video"
                mindmap_data = generate_youtube_mindmap_from_video_url(
                    video_id=video_id,
                    output_lang=payload.output_lang,
                )

        return {
            "status": "success",
            "visual_type": "mindmap_json",
            "has_visual": True,
            "extraction_method": extraction_method,
            "data": mindmap_data,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "has_visual": False,
            "suggest_manual": True,
            "message": str(e),
        }


@app.post("/notes")
def create_note_endpoint(payload: NotePayload):
    try:
        note_id = create_note(payload.model_dump())
        return {"status": "success", "id": note_id, "message": "Note saved successfully."}
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}


# ================= PHASE 5: YOUTUBE VIDEO-TO-NOTES =================
@app.post("/youtube-info")
def youtube_info_endpoint(payload: YouTubeUrlRequest):
    try:
        meta = fetch_youtube_metadata(payload.url)
        transcript_available = False
        duration_seconds = 0
        language = ""
        fallback_mode = ""
        fallback_message = ""

        try:
            tr = fetch_youtube_transcript(meta["video_id"])
            transcript_available = True
            duration_seconds = tr.get("duration_seconds", 0)
            language = tr.get("language", "")
        except Exception:
            transcript_available = False
            fallback_mode = "direct_video"
            fallback_message = (
                "No captions found — AI will watch the video directly "
                "(public videos up to ~45 min, takes ~15–25s)."
            )

        return {
            "status": "success",
            "video_id": meta["video_id"],
            "title": meta["title"],
            "author": meta["author"],
            "thumbnail_url": meta["thumbnail_url"],
            "canonical_url": meta["canonical_url"],
            "transcript_available": transcript_available,
            "duration_seconds": duration_seconds,
            "language": language,
            "fallback_mode": fallback_mode,
            "fallback_message": fallback_message,
        }
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}


@app.post("/youtube-extract-text")
def youtube_extract_text_endpoint(payload: YouTubeExtractRequest):
    try:
        meta = fetch_youtube_metadata(payload.url)
        video_id = meta["video_id"]
        manual_text = (payload.manual_transcript or "").strip()

        if manual_text:
            extraction_method = "manual"
            content_html = extract_youtube_notes(
                video_id=video_id,
                transcript_text=manual_text[:75000],
                mode=payload.mode,
                output_lang=payload.output_lang,
            )
        else:
            try:
                tr = fetch_youtube_transcript(video_id)
                extraction_method = "transcript"
                content_html = extract_youtube_notes(
                    video_id=video_id,
                    transcript_text=tr["transcript_text"],
                    mode=payload.mode,
                    output_lang=payload.output_lang,
                )
            except Exception as tr_err:
                print(f"Transcript unavailable for {video_id}, falling back to direct video: {tr_err}", flush=True)
                extraction_method = "direct_video"
                content_html = extract_youtube_notes_from_video_url(
                    video_id=video_id,
                    mode=payload.mode,
                    output_lang=payload.output_lang,
                )

        return {
            "status": "success",
            "mode": payload.mode,
            "extraction_method": extraction_method,
            "title": meta["title"],
            "video_id": video_id,
            "canonical_url": meta["canonical_url"],
            "content_html": content_html,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "suggest_manual": True,
            "content_html": f"<p style='color:#dc2626;'><strong>YouTube Extraction Error:</strong> {str(e)}</p>",
            "message": str(e),
        }


@app.post("/youtube-generate-visual")
def youtube_generate_visual_endpoint(payload: YouTubeExtractRequest):
    try:
        video_id = extract_video_id(payload.url)
        manual_text = (payload.manual_transcript or "").strip()

        if manual_text:
            extraction_method = "manual"
            mindmap_data = generate_youtube_mindmap_json(
                transcript_text=manual_text[:75000],
                output_lang=payload.output_lang,
            )
        else:
            try:
                tr = fetch_youtube_transcript(video_id)
                extraction_method = "transcript"
                mindmap_data = generate_youtube_mindmap_json(
                    transcript_text=tr["transcript_text"],
                    output_lang=payload.output_lang,
                )
            except Exception as tr_err:
                print(f"Transcript unavailable for Mindmap {video_id}, falling back to direct video: {tr_err}", flush=True)
                extraction_method = "direct_video"
                mindmap_data = generate_youtube_mindmap_from_video_url(
                    video_id=video_id,
                    output_lang=payload.output_lang,
                )

        return {
            "status": "success",
            "visual_type": "mindmap_json",
            "has_visual": True,
            "extraction_method": extraction_method,
            "data": mindmap_data,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "has_visual": False,
            "suggest_manual": True,
            "message": str(e),
        }


@app.put("/notes/{note_id}")
def update_note_endpoint(note_id: int, payload: NotePayload):
    try:
        updated = update_note(note_id, payload.model_dump())
        if not updated:
            return {"status": "error", "message": f"Note {note_id} update karne ke liye nahi mila."}
        return {"status": "success", "id": note_id, "message": "Note updated successfully."}
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}


# ================= PHASE 5: YOUTUBE VIDEO-TO-NOTES =================
@app.post("/youtube-info")
def youtube_info_endpoint(payload: YouTubeUrlRequest):
    try:
        meta = fetch_youtube_metadata(payload.url)
        transcript_available = False
        duration_seconds = 0
        language = ""
        fallback_mode = ""
        fallback_message = ""

        try:
            tr = fetch_youtube_transcript(meta["video_id"])
            transcript_available = True
            duration_seconds = tr.get("duration_seconds", 0)
            language = tr.get("language", "")
        except Exception:
            transcript_available = False
            fallback_mode = "direct_video"
            fallback_message = (
                "No captions found — AI will watch the video directly "
                "(public videos up to ~45 min, takes ~15–25s)."
            )

        return {
            "status": "success",
            "video_id": meta["video_id"],
            "title": meta["title"],
            "author": meta["author"],
            "thumbnail_url": meta["thumbnail_url"],
            "canonical_url": meta["canonical_url"],
            "transcript_available": transcript_available,
            "duration_seconds": duration_seconds,
            "language": language,
            "fallback_mode": fallback_mode,
            "fallback_message": fallback_message,
        }
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}


@app.post("/youtube-extract-text")
def youtube_extract_text_endpoint(payload: YouTubeExtractRequest):
    try:
        meta = fetch_youtube_metadata(payload.url)
        video_id = meta["video_id"]
        manual_text = (payload.manual_transcript or "").strip()

        if manual_text:
            extraction_method = "manual"
            content_html = extract_youtube_notes(
                video_id=video_id,
                transcript_text=manual_text[:75000],
                mode=payload.mode,
                output_lang=payload.output_lang,
            )
        else:
            try:
                tr = fetch_youtube_transcript(video_id)
                extraction_method = "transcript"
                content_html = extract_youtube_notes(
                    video_id=video_id,
                    transcript_text=tr["transcript_text"],
                    mode=payload.mode,
                    output_lang=payload.output_lang,
                )
            except Exception as tr_err:
                print(f"Transcript unavailable for {video_id}, falling back to direct video: {tr_err}", flush=True)
                extraction_method = "direct_video"
                content_html = extract_youtube_notes_from_video_url(
                    video_id=video_id,
                    mode=payload.mode,
                    output_lang=payload.output_lang,
                )

        return {
            "status": "success",
            "mode": payload.mode,
            "extraction_method": extraction_method,
            "title": meta["title"],
            "video_id": video_id,
            "canonical_url": meta["canonical_url"],
            "content_html": content_html,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "suggest_manual": True,
            "content_html": f"<p style='color:#dc2626;'><strong>YouTube Extraction Error:</strong> {str(e)}</p>",
            "message": str(e),
        }


@app.post("/youtube-generate-visual")
def youtube_generate_visual_endpoint(payload: YouTubeExtractRequest):
    try:
        video_id = extract_video_id(payload.url)
        manual_text = (payload.manual_transcript or "").strip()

        if manual_text:
            extraction_method = "manual"
            mindmap_data = generate_youtube_mindmap_json(
                transcript_text=manual_text[:75000],
                output_lang=payload.output_lang,
            )
        else:
            try:
                tr = fetch_youtube_transcript(video_id)
                extraction_method = "transcript"
                mindmap_data = generate_youtube_mindmap_json(
                    transcript_text=tr["transcript_text"],
                    output_lang=payload.output_lang,
                )
            except Exception as tr_err:
                print(f"Transcript unavailable for Mindmap {video_id}, falling back to direct video: {tr_err}", flush=True)
                extraction_method = "direct_video"
                mindmap_data = generate_youtube_mindmap_from_video_url(
                    video_id=video_id,
                    output_lang=payload.output_lang,
                )

        return {
            "status": "success",
            "visual_type": "mindmap_json",
            "has_visual": True,
            "extraction_method": extraction_method,
            "data": mindmap_data,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "has_visual": False,
            "suggest_manual": True,
            "message": str(e),
        }


@app.delete("/notes/{note_id}")
def delete_note_endpoint(note_id: int):
    try:
        deleted = delete_note(note_id)
        if not deleted:
            return {"status": "error", "message": f"Note {note_id} delete karne ke liye nahi mila."}
        return {"status": "success", "message": "Note deleted successfully."}
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}


# ================= PHASE 5: YOUTUBE VIDEO-TO-NOTES =================
@app.post("/youtube-info")
def youtube_info_endpoint(payload: YouTubeUrlRequest):
    try:
        meta = fetch_youtube_metadata(payload.url)
        transcript_available = False
        duration_seconds = 0
        language = ""
        fallback_mode = ""
        fallback_message = ""

        try:
            tr = fetch_youtube_transcript(meta["video_id"])
            transcript_available = True
            duration_seconds = tr.get("duration_seconds", 0)
            language = tr.get("language", "")
        except Exception:
            transcript_available = False
            fallback_mode = "direct_video"
            fallback_message = (
                "No captions found — AI will watch the video directly "
                "(public videos up to ~45 min, takes ~15–25s)."
            )

        return {
            "status": "success",
            "video_id": meta["video_id"],
            "title": meta["title"],
            "author": meta["author"],
            "thumbnail_url": meta["thumbnail_url"],
            "canonical_url": meta["canonical_url"],
            "transcript_available": transcript_available,
            "duration_seconds": duration_seconds,
            "language": language,
            "fallback_mode": fallback_mode,
            "fallback_message": fallback_message,
        }
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}


@app.post("/youtube-extract-text")
def youtube_extract_text_endpoint(payload: YouTubeExtractRequest):
    try:
        meta = fetch_youtube_metadata(payload.url)
        video_id = meta["video_id"]
        manual_text = (payload.manual_transcript or "").strip()

        if manual_text:
            extraction_method = "manual"
            content_html = extract_youtube_notes(
                video_id=video_id,
                transcript_text=manual_text[:75000],
                mode=payload.mode,
                output_lang=payload.output_lang,
            )
        else:
            try:
                tr = fetch_youtube_transcript(video_id)
                extraction_method = "transcript"
                content_html = extract_youtube_notes(
                    video_id=video_id,
                    transcript_text=tr["transcript_text"],
                    mode=payload.mode,
                    output_lang=payload.output_lang,
                )
            except Exception as tr_err:
                print(f"Transcript unavailable for {video_id}, falling back to direct video: {tr_err}", flush=True)
                extraction_method = "direct_video"
                content_html = extract_youtube_notes_from_video_url(
                    video_id=video_id,
                    mode=payload.mode,
                    output_lang=payload.output_lang,
                )

        return {
            "status": "success",
            "mode": payload.mode,
            "extraction_method": extraction_method,
            "title": meta["title"],
            "video_id": video_id,
            "canonical_url": meta["canonical_url"],
            "content_html": content_html,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "suggest_manual": True,
            "content_html": f"<p style='color:#dc2626;'><strong>YouTube Extraction Error:</strong> {str(e)}</p>",
            "message": str(e),
        }


@app.post("/youtube-generate-visual")
def youtube_generate_visual_endpoint(payload: YouTubeExtractRequest):
    try:
        video_id = extract_video_id(payload.url)
        manual_text = (payload.manual_transcript or "").strip()

        if manual_text:
            extraction_method = "manual"
            mindmap_data = generate_youtube_mindmap_json(
                transcript_text=manual_text[:75000],
                output_lang=payload.output_lang,
            )
        else:
            try:
                tr = fetch_youtube_transcript(video_id)
                extraction_method = "transcript"
                mindmap_data = generate_youtube_mindmap_json(
                    transcript_text=tr["transcript_text"],
                    output_lang=payload.output_lang,
                )
            except Exception as tr_err:
                print(f"Transcript unavailable for Mindmap {video_id}, falling back to direct video: {tr_err}", flush=True)
                extraction_method = "direct_video"
                mindmap_data = generate_youtube_mindmap_from_video_url(
                    video_id=video_id,
                    output_lang=payload.output_lang,
                )

        return {
            "status": "success",
            "visual_type": "mindmap_json",
            "has_visual": True,
            "extraction_method": extraction_method,
            "data": mindmap_data,
        }
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "has_visual": False,
            "suggest_manual": True,
            "message": str(e),
        }
