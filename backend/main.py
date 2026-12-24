import asyncio
import json
import os
import shutil
import tempfile
import time
import traceback
from pathlib import Path
from typing import Any, Optional, Union
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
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
from backend.media_service import (
    MAX_DOC_IMAGE_UPLOAD_MB,
    MAX_MEDIA_UPLOAD_MB,
    MediaSizeLimitError,
    convert_docx_to_temp_pdf,
    extract_document_details,
    extract_text_from_document,
    generate_document_chunk_notes,
    generate_notes_from_document_text,
    get_chunk_overlap_context,
    get_max_upload_bytes,
    inject_docx_images_html,
    process_uploaded_media_with_gemini,
    resolve_mime_and_category,
    split_text_into_chunks,
)


CHUNK_TIMEOUT_SECONDS = 150


def _friendly_chunk_error(err: Exception, timeout_sec: int = CHUNK_TIMEOUT_SECONDS) -> str:
    try:
        if isinstance(err, (asyncio.TimeoutError, TimeoutError)):
            return f"Timed out after {timeout_sec}s waiting for AI model."
        raw = str(err or "").strip()
        upper = raw.upper()
        if "429" in upper or "RESOURCE_EXHAUSTED" in upper:
            return "Rate limit (429) exceeded — please wait a moment and try again."
        if "503" in upper or "UNAVAILABLE" in upper:
            return "AI server busy (503) — fallback models were also unavailable."
        if "SAFETY" in upper or "BLOCKED" in upper:
            return "Content blocked by safety filter."
        if "TIMEOUT" in upper or "TIMED OUT" in upper or "DEADLINE_EXCEEDED" in upper:
            return f"AI request timed out ({raw})."
        return raw or "Unknown processing error"
    except Exception:
        return "Chunk processing failed."


def _cleanup_temp_pdf(pdf_path: str) -> None:
    try:
        if not pdf_path:
            return
        if os.path.exists(pdf_path):
            os.remove(pdf_path)
        parent_dir = os.path.dirname(pdf_path)
        if os.path.basename(parent_dir).startswith("vs_lo_pdf_") and os.path.isdir(parent_dir):
            shutil.rmtree(parent_dir, ignore_errors=True)
    except Exception as err:
        print(f"Temp PDF cleanup warning ({pdf_path}): {err}", flush=True)

app = FastAPI(title="VidyaSetu-AI API")

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
STATIC_IMAGES_DIR = STATIC_DIR / "extracted_images"
try:
    os.makedirs(STATIC_IMAGES_DIR, exist_ok=True)
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")
except Exception as static_err:
    print(f"StaticFiles mount warning: {static_err}", flush=True)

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
            "message": "VidyaSetu-AI Python Backend Connected!"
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


# ================= PHASE 5.5: UNIVERSAL MEDIA UPLOADER =================
@app.post("/extract-media")
async def extract_media_endpoint(
    file: UploadFile = File(...),
    subject: str = Form("General"),
    unit: str = Form("Unit 1"),
    custom_title: str = Form(""),
    mode: str = Form("exact"),
    start_page: int = Form(1),
    end_page: int = Form(0),
    auto_save: bool = Form(False),
):
    """Unified media extraction endpoint for PDF, DOCX, PPTX, TXT, MD, Images, Video, and Audio."""
    temp_path = None
    try:
        original_name = (file.filename or "uploaded_file").strip()
        ext, category, resolved_mime = resolve_mime_and_category(original_name, file.content_type or "")
        max_bytes = get_max_upload_bytes(category)
        max_mb = MAX_MEDIA_UPLOAD_MB if category in {"video", "audio"} else MAX_DOC_IMAGE_UPLOAD_MB

        clean_subject = (subject or "").strip() or "General"
        clean_unit = (unit or "").strip() or "Unit 1"
        clean_mode = "mindmap" if (mode or "").strip().lower() == "mindmap" else "exact"

        html_content = ""
        diagram_count = 0
        page_count = 0
        page_count_source = category
        is_estimated = False
        word_count = 0
        unit_label = "pages"
        warning_message = ""

        if category in {"video", "audio"}:
            # Stream chunks directly to disk so large media never loads fully into RAM
            total_bytes = 0
            with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
                temp_path = tmp.name
                while True:
                    chunk = await file.read(1024 * 1024)
                    if not chunk:
                        break
                    total_bytes += len(chunk)
                    if total_bytes > max_bytes:
                        raise MediaSizeLimitError(
                            f"File size exceeds the {max_mb} MB limit for {category} uploads."
                        )
                    tmp.write(chunk)

            if total_bytes == 0:
                raise ValueError("Uploaded media file khali hai.")

            html_content = process_uploaded_media_with_gemini(
                file_path=temp_path,
                mime_type=resolved_mime,
                source_kind=category,
                original_name=original_name,
                subject=clean_subject,
                unit=clean_unit,
                mode=clean_mode,
            )
            page_count = 0
            page_count_source = category
            is_estimated = False
            unit_label = "Video" if category == "video" else "Audio"
        else:
            # Docs & Images (<= 50 MB)
            chunks = []
            total_bytes = 0
            while True:
                chunk = await file.read(1024 * 1024)
                if not chunk:
                    break
                total_bytes += len(chunk)
                if total_bytes > max_bytes:
                    raise MediaSizeLimitError(
                        f"File size exceeds the {max_mb} MB limit for {category} uploads."
                    )
                chunks.append(chunk)

            file_bytes = b"".join(chunks)
            if not file_bytes:
                raise ValueError("Uploaded file khali hai.")

            if category in {"pdf", "image"}:
                text_result = extract_text_notes(
                    [(file_bytes, resolved_mime)],
                    mode=clean_mode,
                    start_page=start_page,
                    end_page=end_page,
                )
                html_content = text_result.get("content_html", "")
                diagram_count = int(text_result.get("diagram_count", 0))
                meta = text_result.get("meta", {})
                page_count = int(meta.get("processed_pages", 0))
                page_count_source = "pdf" if category == "pdf" else "image"
                is_estimated = False
                unit_label = "pages" if category == "pdf" else "image"
            else:
                with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
                    temp_path = tmp.name
                    tmp.write(file_bytes)

                temp_pdf_path = ""
                try:
                    converted = False
                    if category == "docx":
                        temp_pdf_path, converter_used, fallback_notice = convert_docx_to_temp_pdf(temp_path)
                        if temp_pdf_path:
                            with open(temp_pdf_path, "rb") as pdf_f:
                                pdf_bytes = pdf_f.read()
                            text_result = extract_text_notes(
                                [(pdf_bytes, "application/pdf")],
                                mode=clean_mode,
                                start_page=start_page,
                                end_page=end_page,
                            )
                            html_content = text_result.get("content_html", "")
                            diagram_count = int(text_result.get("diagram_count", 0))
                            meta = text_result.get("meta", {})
                            page_count = int(meta.get("processed_pages", 0))
                            page_count_source = f"pdf_{converter_used}"
                            is_estimated = False
                            unit_label = "pages"
                            converted = True
                        elif fallback_notice:
                            warning_message = fallback_notice

                    if not converted:
                        doc_details = extract_document_details(
                            temp_path,
                            ext,
                            image_output_dir=str(STATIC_IMAGES_DIR) if category == "docx" else "",
                            doc_prefix=Path(original_name).stem,
                        )
                        extracted_text = doc_details["text"]
                        image_map = doc_details.get("image_map", {})
                        diagram_count = int(doc_details.get("extracted_image_count", 0))
                        page_count = int(doc_details.get("page_count", 1))
                        page_count_source = str(doc_details.get("page_count_source", "estimated"))
                        is_estimated = bool(doc_details.get("is_estimated", False))
                        word_count = int(doc_details.get("word_count", 0))
                        unit_label = str(doc_details.get("unit_label", "pages"))
                        if not warning_message:
                            warning_message = str(doc_details.get("warning_message", ""))

                        html_content = generate_notes_from_document_text(
                            extracted_text=extracted_text,
                            original_name=original_name,
                            subject=clean_subject,
                            unit=clean_unit,
                            ext=ext,
                            mode=clean_mode,
                        )
                        if image_map:
                            html_content = inject_docx_images_html(html_content, image_map)
                finally:
                    _cleanup_temp_pdf(temp_pdf_path)

        note_title = (custom_title or "").strip() or Path(original_name).stem or "Untitled Note"
        note_id = None
        saved_note = None
        is_saved = False

        if auto_save:
            note_payload = {
                "title": note_title,
                "subject": clean_subject,
                "unit": clean_unit,
                "source_type": category,
                "source_ref": original_name,
                "exact_html": html_content if clean_mode == "exact" else "",
                "exact_diagrams": [],
                "mindmap_html": html_content if clean_mode == "mindmap" else "",
                "mindmap_json": "",
            }
            note_id = create_note(note_payload)
            saved_note = get_note_by_id(note_id)
            is_saved = True

        return {
            "status": "success",
            "saved": is_saved,
            "id": note_id,
            "note": saved_note,
            "html_content": html_content,
            "content_html": html_content,
            "source_type": category,
            "source_ref": original_name,
            "title": note_title,
            "subject": clean_subject,
            "unit": clean_unit,
            "diagram_count": diagram_count,
            "page_count": page_count,
            "page_count_source": page_count_source,
            "is_estimated": is_estimated,
            "word_count": word_count,
            "unit_label": unit_label,
            "warning_message": warning_message,
            "mode": clean_mode,
        }
    except MediaSizeLimitError as size_err:
        return JSONResponse(
            status_code=413,
            content={"status": "error", "message": str(size_err)},
        )
    except Exception as e:
        traceback.print_exc()
        return {
            "status": "error",
            "message": str(e),
            "content_html": f"<p style='color:#dc2626;'><strong>Media Extraction Error:</strong> {str(e)}</p>",
        }
    finally:
        if temp_path and os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except Exception as rm_err:
                print(f"Temp file cleanup warning ({temp_path}): {rm_err}", flush=True)


@app.post("/extract-media-stream")
async def extract_media_stream_endpoint(
    file: UploadFile = File(...),
    subject: str = Form("General"),
    unit: str = Form("Unit 1"),
    custom_title: str = Form(""),
    mode: str = Form("exact"),
    start_page: int = Form(1),
    end_page: int = Form(0),
):
    """Progressive NDJSON streaming endpoint for documents, images, audio, and video."""
    temp_path = None
    try:
        original_name = (file.filename or "uploaded_file").strip()
        ext, category, resolved_mime = resolve_mime_and_category(original_name, file.content_type or "")
        max_bytes = get_max_upload_bytes(category)
        max_mb = MAX_MEDIA_UPLOAD_MB if category in {"video", "audio"} else MAX_DOC_IMAGE_UPLOAD_MB

        clean_subject = (subject or "").strip() or "General"
        clean_unit = (unit or "").strip() or "Unit 1"
        clean_mode = "mindmap" if (mode or "").strip().lower() == "mindmap" else "exact"
        note_title = (custom_title or "").strip() or Path(original_name).stem or "Untitled Note"

        # Stream uploaded file to disk/memory before starting generator so HTTP 413/400 are clean
        total_bytes = 0
        file_bytes = b""
        if category in {"video", "audio", "docx", "pptx", "txt", "md"}:
            with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
                temp_path = tmp.name
                while True:
                    chunk = await file.read(1024 * 1024)
                    if not chunk:
                        break
                    total_bytes += len(chunk)
                    if total_bytes > max_bytes:
                        raise MediaSizeLimitError(
                            f"File size exceeds the {max_mb} MB limit for {category} uploads."
                        )
                    tmp.write(chunk)
            if total_bytes == 0:
                raise ValueError("Uploaded file khali hai.")
        else:
            chunks_buf = []
            while True:
                chunk = await file.read(1024 * 1024)
                if not chunk:
                    break
                total_bytes += len(chunk)
                if total_bytes > max_bytes:
                    raise MediaSizeLimitError(
                        f"File size exceeds the {max_mb} MB limit for {category} uploads."
                    )
                chunks_buf.append(chunk)
            file_bytes = b"".join(chunks_buf)
            if not file_bytes:
                raise ValueError("Uploaded file khali hai.")
    except MediaSizeLimitError as size_err:
        if temp_path and os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except Exception:
                pass
        return JSONResponse(status_code=413, content={"status": "error", "message": str(size_err)})
    except Exception as pre_err:
        if temp_path and os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except Exception:
                pass
        return JSONResponse(status_code=400, content={"status": "error", "message": str(pre_err)})

    def _ndjson_line(payload: dict) -> str:
        return json.dumps(payload, ensure_ascii=False) + "\n"

    async def event_generator():
        nonlocal temp_path
        temp_pdf_path = ""
        combined_chunks = []
        completed_chunks = 0
        failed_chunks = 0
        total_chunks = 1
        page_count = 0
        page_count_source = category
        is_estimated = False
        word_count = 0
        unit_label = "pages"
        warning_message = ""
        diagram_count = 0

        try:
            yield _ndjson_line({
                "type": "status",
                "stage": "reading",
                "message": "Reading document locally..." if category in {"docx", "pptx", "txt", "md", "pdf"} else f"Preparing {category}...",
            })

            docx_converted_to_pdf = False
            if category == "docx":
                yield _ndjson_line({
                    "type": "status",
                    "stage": "reading",
                    "message": "Converting .docx to PDF for exact visual & text fidelity...",
                })
                t_conv = time.perf_counter()
                temp_pdf_path, converter_used, fallback_notice = await asyncio.to_thread(convert_docx_to_temp_pdf, temp_path)
                conv_ms = int((time.perf_counter() - t_conv) * 1000)

                if temp_pdf_path:
                    docx_converted_to_pdf = True
                    with open(temp_pdf_path, "rb") as pdf_f:
                        pdf_bytes = pdf_f.read()
                    pdf_info = await asyncio.to_thread(get_pdf_info, pdf_bytes)
                    pdf_total = int(pdf_info.get("total_pages", 1))
                    is_digital = bool(pdf_info.get("is_digital", False))
                    s_p = max(1, min(int(start_page or 1), pdf_total))
                    e_p = pdf_total if (not end_page or int(end_page) <= 0) else max(s_p, min(int(end_page), pdf_total))
                    page_count = max(1, e_p - s_p + 1)
                    page_count_source = f"pdf_{converter_used}"
                    unit_label = "pages"
                    is_estimated = False

                    chunk_span = 10 if is_digital else 3
                    page_ranges = [
                        (c_start, min(e_p, c_start + chunk_span - 1))
                        for c_start in range(s_p, e_p + 1, chunk_span)
                    ]
                    total_chunks = max(1, len(page_ranges))

                    yield _ndjson_line({
                        "type": "meta",
                        "title": note_title,
                        "source_type": "docx",
                        "source_ref": original_name,
                        "page_count": page_count,
                        "page_count_source": page_count_source,
                        "word_count": 0,
                        "unit_label": "pages",
                        "is_estimated": False,
                        "total_chunks": total_chunks,
                        "read_ms": conv_ms,
                    })

                    for idx, (c_start, c_end) in enumerate(page_ranges, start=1):
                        yield _ndjson_line({
                            "type": "status",
                            "stage": "processing",
                            "chunk_index": idx,
                            "total_chunks": total_chunks,
                            "message": f"Extracting pages {c_start}–{c_end} of {e_p}...",
                        })
                        t_chunk = time.perf_counter()
                        try:
                            text_result = await asyncio.wait_for(
                                asyncio.to_thread(
                                    extract_text_notes,
                                    [(pdf_bytes, "application/pdf")],
                                    clean_mode,
                                    c_start,
                                    c_end,
                                ),
                                timeout=CHUNK_TIMEOUT_SECONDS,
                            )
                            elapsed_ms = int((time.perf_counter() - t_chunk) * 1000)
                            chunk_html = text_result.get("content_html", "")
                            diagram_count += int(text_result.get("diagram_count", 0))
                            combined_chunks.append(chunk_html)
                            completed_chunks += 1
                            yield _ndjson_line({
                                "type": "chunk",
                                "chunk_index": idx,
                                "total_chunks": total_chunks,
                                "html_content": chunk_html,
                                "elapsed_ms": elapsed_ms,
                            })
                        except Exception as pdf_chunk_err:
                            failed_chunks += 1
                            friendly_err = _friendly_chunk_error(pdf_chunk_err, CHUNK_TIMEOUT_SECONDS)
                            print(f"[PART {idx}/{total_chunks}] Failed: {friendly_err}", flush=True)
                            yield _ndjson_line({
                                "type": "chunk_error",
                                "chunk_index": idx,
                                "total_chunks": total_chunks,
                                "message": friendly_err,
                            })
                elif fallback_notice:
                    warning_message = fallback_notice

            if not docx_converted_to_pdf and category in {"docx", "pptx", "txt", "md"}:
                doc_details = await asyncio.to_thread(
                    extract_document_details,
                    temp_path,
                    ext,
                    str(STATIC_IMAGES_DIR) if category == "docx" else "",
                    Path(original_name).stem,
                )
                extracted_text = doc_details["text"]
                image_map = doc_details.get("image_map", {})
                diagram_count = int(doc_details.get("extracted_image_count", 0))
                page_count = int(doc_details.get("page_count", 1))
                page_count_source = str(doc_details.get("page_count_source", "estimated"))
                is_estimated = bool(doc_details.get("is_estimated", False))
                word_count = int(doc_details.get("word_count", 0))
                unit_label = str(doc_details.get("unit_label", "pages"))
                warning_message = str(doc_details.get("warning_message", ""))
                read_ms = int(doc_details.get("read_ms", 0))

                text_chunks = await asyncio.to_thread(split_text_into_chunks, extracted_text, 26000, 400)
                total_chunks = max(1, len(text_chunks))

                meta_event = {
                    "type": "meta",
                    "title": note_title,
                    "source_type": category,
                    "source_ref": original_name,
                    "page_count": page_count,
                    "page_count_source": page_count_source,
                    "word_count": word_count,
                    "unit_label": unit_label,
                    "is_estimated": is_estimated,
                    "total_chunks": total_chunks,
                    "read_ms": read_ms,
                }
                if warning_message:
                    meta_event["warning"] = warning_message
                yield _ndjson_line(meta_event)

                for idx, chunk_text in enumerate(text_chunks, start=1):
                    yield _ndjson_line({
                        "type": "status",
                        "stage": "processing",
                        "chunk_index": idx,
                        "total_chunks": total_chunks,
                        "message": f"Generating notes for section {idx} of {total_chunks}...",
                    })

                    t_chunk = time.perf_counter()
                    try:
                        prev_ctx = get_chunk_overlap_context(text_chunks[idx - 2], 400) if idx > 1 else ""
                        loop = asyncio.get_running_loop()
                        status_q: asyncio.Queue = asyncio.Queue()

                        def _on_status(msg: str):
                            try:
                                loop.call_soon_threadsafe(status_q.put_nowait, msg)
                            except Exception:
                                pass

                        worker_task = asyncio.create_task(
                            asyncio.to_thread(
                                generate_document_chunk_notes,
                                chunk_text,
                                idx,
                                total_chunks,
                                original_name,
                                clean_subject,
                                clean_unit,
                                ext,
                                clean_mode,
                                prev_ctx,
                                _on_status,
                            )
                        )

                        deadline = loop.time() + CHUNK_TIMEOUT_SECONDS
                        while not worker_task.done():
                            remaining = deadline - loop.time()
                            if remaining <= 0:
                                worker_task.cancel()
                                raise asyncio.TimeoutError(f"Chunk {idx}/{total_chunks} exceeded {CHUNK_TIMEOUT_SECONDS}s.")
                            try:
                                live_msg = await asyncio.wait_for(status_q.get(), timeout=min(1.0, remaining))
                                if live_msg:
                                    yield _ndjson_line({
                                        "type": "status",
                                        "stage": "processing",
                                        "chunk_index": idx,
                                        "total_chunks": total_chunks,
                                        "message": f"Section {idx}/{total_chunks}: {live_msg}",
                                    })
                            except asyncio.TimeoutError:
                                continue

                        chunk_html = await worker_task
                        if image_map:
                            chunk_html = inject_docx_images_html(chunk_html, image_map, chunk_text)
                        elapsed_ms = int((time.perf_counter() - t_chunk) * 1000)
                        combined_chunks.append(chunk_html)
                        completed_chunks += 1
                        yield _ndjson_line({
                            "type": "chunk",
                            "chunk_index": idx,
                            "total_chunks": total_chunks,
                            "html_content": chunk_html,
                            "elapsed_ms": elapsed_ms,
                        })
                    except Exception as chunk_err:
                        failed_chunks += 1
                        friendly_err = _friendly_chunk_error(chunk_err, CHUNK_TIMEOUT_SECONDS)
                        print(f"[PART {idx}/{total_chunks}] Failed: {friendly_err}", flush=True)
                        yield _ndjson_line({
                            "type": "chunk_error",
                            "chunk_index": idx,
                            "total_chunks": total_chunks,
                            "message": friendly_err,
                        })
                        err_upper = friendly_err.upper()
                        if "API_KEY" in err_upper or "PERMISSION_DENIED" in err_upper:
                            break

            elif category in {"pdf", "image"}:
                total_chunks = 1
                if category == "pdf":
                    try:
                        info = await asyncio.to_thread(get_pdf_info, file_bytes)
                        pdf_total = int(info.get("total_pages", 1))
                        s_p = max(1, int(start_page or 1))
                        e_p = pdf_total if (not end_page or int(end_page) <= 0) else min(int(end_page), pdf_total)
                        page_count = max(1, e_p - s_p + 1)
                    except Exception:
                        page_count = 1
                    unit_label = "pages"
                else:
                    page_count = 1
                    unit_label = "image"

                yield _ndjson_line({
                    "type": "meta",
                    "title": note_title,
                    "source_type": category,
                    "source_ref": original_name,
                    "page_count": page_count,
                    "page_count_source": category,
                    "word_count": 0,
                    "unit_label": unit_label,
                    "is_estimated": False,
                    "total_chunks": 1,
                    "read_ms": 0,
                })
                yield _ndjson_line({
                    "type": "status",
                    "stage": "extracting",
                    "chunk_index": 1,
                    "total_chunks": 1,
                    "message": f"Extracting notes from {original_name}...",
                })

                t_chunk = time.perf_counter()
                try:
                    text_result = await asyncio.wait_for(
                        asyncio.to_thread(
                            extract_text_notes,
                            [(file_bytes, resolved_mime)],
                            clean_mode,
                            start_page,
                            end_page,
                        ),
                        timeout=CHUNK_TIMEOUT_SECONDS,
                    )
                    elapsed_ms = int((time.perf_counter() - t_chunk) * 1000)
                    chunk_html = text_result.get("content_html", "")
                    diagram_count = int(text_result.get("diagram_count", 0))
                    meta = text_result.get("meta", {})
                    if meta.get("processed_pages"):
                        page_count = int(meta["processed_pages"])
                    combined_chunks.append(chunk_html)
                    completed_chunks = 1
                    yield _ndjson_line({
                        "type": "chunk",
                        "chunk_index": 1,
                        "total_chunks": 1,
                        "html_content": chunk_html,
                        "elapsed_ms": elapsed_ms,
                    })
                except Exception as pdf_err:
                    failed_chunks = 1
                    yield _ndjson_line({
                        "type": "chunk_error",
                        "chunk_index": 1,
                        "total_chunks": 1,
                        "message": str(pdf_err),
                    })

            else:
                # Audio / Video single-shot via Gemini Files API
                total_chunks = 1
                unit_label = "Video" if category == "video" else "Audio"
                yield _ndjson_line({
                    "type": "meta",
                    "title": note_title,
                    "source_type": category,
                    "source_ref": original_name,
                    "page_count": 0,
                    "page_count_source": category,
                    "word_count": 0,
                    "unit_label": unit_label,
                    "is_estimated": False,
                    "total_chunks": 1,
                    "read_ms": 0,
                })
                yield _ndjson_line({
                    "type": "status",
                    "stage": "uploading",
                    "chunk_index": 1,
                    "total_chunks": 1,
                    "message": f"Uploading & processing {category} on Gemini...",
                })

                t_chunk = time.perf_counter()
                try:
                    chunk_html = await asyncio.wait_for(
                        asyncio.to_thread(
                            process_uploaded_media_with_gemini,
                            temp_path,
                            resolved_mime,
                            category,
                            original_name,
                            clean_subject,
                            clean_unit,
                            clean_mode,
                        ),
                        timeout=260,
                    )
                    elapsed_ms = int((time.perf_counter() - t_chunk) * 1000)
                    combined_chunks.append(chunk_html)
                    completed_chunks = 1
                    yield _ndjson_line({
                        "type": "chunk",
                        "chunk_index": 1,
                        "total_chunks": 1,
                        "html_content": chunk_html,
                        "elapsed_ms": elapsed_ms,
                    })
                except Exception as av_err:
                    failed_chunks = 1
                    yield _ndjson_line({
                        "type": "chunk_error",
                        "chunk_index": 1,
                        "total_chunks": 1,
                        "message": str(av_err),
                    })

            combined_html = (
                combined_chunks[0]
                if len(combined_chunks) == 1
                else "\n<hr class=\"section-divider\" />\n".join(combined_chunks)
            )
            yield _ndjson_line({
                "type": "done",
                "saved": False,
                "status": "success" if completed_chunks > 0 else "error",
                "title": note_title,
                "source_type": category,
                "source_ref": original_name,
                "subject": clean_subject,
                "unit": clean_unit,
                "page_count": page_count,
                "page_count_source": page_count_source,
                "word_count": word_count,
                "unit_label": unit_label,
                "is_estimated": is_estimated,
                "diagram_count": diagram_count,
                "total_chunks": total_chunks,
                "completed_chunks": completed_chunks,
                "failed_chunks": failed_chunks,
                "partial": failed_chunks > 0 and completed_chunks > 0,
                "html_content": combined_html,
            })
        except (asyncio.CancelledError, GeneratorExit):
            print(f"[MEDIA_STREAM] Client disconnected/cancelled stream for '{original_name}'.", flush=True)
            raise
        except Exception as stream_err:
            traceback.print_exc()
            yield _ndjson_line({
                "type": "chunk_error",
                "chunk_index": completed_chunks + 1,
                "total_chunks": total_chunks,
                "message": str(stream_err),
            })
        finally:
            _cleanup_temp_pdf(temp_pdf_path)
            temp_pdf_path = ""
            if temp_path and os.path.exists(temp_path):
                try:
                    os.remove(temp_path)
                    temp_path = None
                except Exception as rm_err:
                    print(f"Stream temp file cleanup warning: {rm_err}", flush=True)

    return StreamingResponse(
        event_generator(),
        media_type="application/x-ndjson",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )
