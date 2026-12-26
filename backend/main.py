import asyncio
import json
import os
import shutil
import tempfile
import time
import traceback
from pathlib import Path
from typing import Any, Optional, Union
from fastapi import Depends, FastAPI, File, Form, Request, Response, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from backend.ai_service import (
    test_gemini,
    get_pdf_info,
    extract_text_notes,
    generate_mindmap_json,
    generate_flashcards_from_note,
    generate_cheatsheet_from_note,
    generate_recall_qa_from_note,
    generate_summary_mindmap_from_note,
    generate_mcq_quiz_from_text,
    generate_sample_paper,
    generate_detailed_answer_key,
)
from backend.database import (
    init_db,
    ensure_folder,
    list_folders,
    create_note,
    update_note,
    list_notes,
    get_note_by_id,
    find_latest_note_by_source,
    delete_note,
    update_folder,
    list_empty_folders,
    delete_folder_if_empty,
    cleanup_empty_folders,
    get_note_revision,
    replace_flashcards,
    add_flashcard,
    delete_flashcard,
    upsert_cheatsheet,
    replace_recall_questions,
    update_recall_question_status,
    upsert_summary_mindmap,
    get_scope_notes_for_quiz,
    sanitize_quiz_for_play,
    create_quiz,
    get_quiz_by_id,
    list_quizzes,
    submit_quiz_attempt,
    list_quiz_attempts,
    get_quiz_attempt_detail,
    delete_quiz,
    get_notes_by_ids,
    create_sample_paper,
    list_sample_papers,
    get_sample_paper_by_id,
    delete_sample_paper,
    update_sample_paper_answer_key,
    global_search_db,
    get_weak_topics_analytics,
    get_user_by_email,
    get_user_by_id,
    create_user_and_claim_legacy_if_first,
    update_user_full_name,
    update_user_password_hash,
    verify_flashcard_owner,
    verify_recall_qa_owner,
)
from backend.auth_service import (
    SESSION_COOKIE_NAME,
    SESSION_TTL_DAYS,
    get_optional_current_user,
    hash_password,
    issue_session_for_user,
    normalize_email,
    require_current_user,
    revoke_request_session,
    validate_email_format,
    verify_password,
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
    extract_text_from_practice_upload,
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
    subject: str = "General"
    unit: str = "Unit 1"
    name: Optional[str] = None
    parent_id: Optional[int] = None


class FolderUpdate(BaseModel):
    name: Optional[str] = None
    subject: Optional[str] = None
    unit: Optional[str] = None
    parent_id: Optional[int] = None
    update_parent: bool = False


class FolderCleanupRequest(BaseModel):
    folder_ids: list[int] = []


class NotePayload(BaseModel):
    title: Optional[str] = None
    subject: Optional[str] = None
    unit: Optional[str] = None
    source_type: Optional[str] = None
    source_ref: Optional[str] = None
    exact_html: Optional[str] = None
    html_content: Optional[str] = None
    exact_diagrams: list[Any] = []
    mindmap_html: Optional[str] = None
    mindmap_json: Optional[Union[str, dict[str, Any], list[Any]]] = None
    mindmap_data: Optional[Union[str, dict[str, Any], list[Any]]] = None
    is_partial: Optional[bool] = None
    completed_chunks: Optional[int] = None
    total_chunks: Optional[int] = None


class YouTubeUrlRequest(BaseModel):
    url: str


class YouTubeExtractRequest(BaseModel):
    url: str
    mode: str = "exact"
    output_lang: str = "english"
    manual_transcript: Optional[str] = ""


class FlashcardGenerateRequest(BaseModel):
    count: int = 12
    regenerate: bool = False


class FlashcardCreateRequest(BaseModel):
    front: str
    back: str
    hint: str = ""
    difficulty: str = "medium"


class CheatsheetGenerateRequest(BaseModel):
    regenerate: bool = False


class RecallGenerateRequest(BaseModel):
    count: int = 10
    regenerate: bool = False


class RecallStatusRequest(BaseModel):
    status: str


class SummaryMindmapGenerateRequest(BaseModel):
    regenerate: bool = False


class QuizGenerateRequest(BaseModel):
    title: Optional[str] = None
    scope_type: str = "note"
    note_ids: Optional[list[int]] = None
    note_id: Optional[int] = None
    folder_id: Optional[int] = None
    subject: Optional[str] = None
    num_questions: int = 10
    difficulty: str = "mixed"
    time_limit_minutes: int = 10


class QuizSubmitRequest(BaseModel):
    answers: dict[str, Any] = {}
    time_taken_seconds: int = 0
    timed_out: bool = False

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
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


class RegisterRequest(BaseModel):
    full_name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class ProfileUpdateRequest(BaseModel):
    full_name: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


def _set_session_cookie(response: Response, raw_token: str, request: Request) -> None:
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=raw_token,
        httponly=True,
        samesite="lax",
        secure=(request.url.scheme == "https"),
        max_age=SESSION_TTL_DAYS * 24 * 60 * 60,
        path="/",
    )


@app.post("/auth/register")
def register_endpoint(payload: RegisterRequest, request: Request, response: Response):
    """Register a new user account; first registered user inherits legacy user_id IS NULL / 1 records."""
    try:
        full_name = (payload.full_name or "").strip()
        email = normalize_email(payload.email)
        password = payload.password or ""

        if len(full_name) < 2:
            return JSONResponse(status_code=400, content={"status": "error", "message": "Please enter your full name."})
        if not validate_email_format(email):
            return JSONResponse(status_code=400, content={"status": "error", "message": "Please enter a valid email address."})
        if len(password) < 6:
            return JSONResponse(status_code=400, content={"status": "error", "message": "Password must be at least 6 characters long."})

        if get_user_by_email(email):
            return JSONResponse(status_code=409, content={"status": "error", "message": "An account with this email already exists."})

        pw_hash = hash_password(password)
        user = create_user_and_claim_legacy_if_first(full_name=full_name, email=email, password_hash=pw_hash)
        raw_token, _ = issue_session_for_user(user["id"])
        _set_session_cookie(response, raw_token, request)
        return {"status": "success", "user": user}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": "Could not create account. Please try again."})


@app.post("/auth/login")
def login_endpoint(payload: LoginRequest, request: Request, response: Response):
    """Authenticate an existing user and issue an HttpOnly session cookie."""
    try:
        email = normalize_email(payload.email)
        password = payload.password or ""
        user_row = get_user_by_email(email)
        if not user_row or not verify_password(password, user_row.get("password_hash", "")):
            return JSONResponse(status_code=401, content={"status": "error", "message": "Invalid email or password."})

        user = {
            "id": int(user_row["id"]),
            "full_name": str(user_row["full_name"]),
            "email": str(user_row["email"]),
        }
        raw_token, _ = issue_session_for_user(user["id"])
        _set_session_cookie(response, raw_token, request)
        return {"status": "success", "user": user}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": "Login failed. Please try again."})


@app.post("/auth/logout")
def logout_endpoint(request: Request, response: Response):
    """Revoke the current session and clear the session cookie."""
    try:
        revoke_request_session(request)
        response.delete_cookie(key=SESSION_COOKIE_NAME, path="/", samesite="lax", httponly=True)
        return {"status": "logged_out"}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": "Logout failed."})


@app.get("/auth/me")
def auth_me_endpoint(request: Request):
    """Return current authenticated user or { authenticated: false, user: null } without 401."""
    try:
        user = get_optional_current_user(request)
        if not user:
            return {"authenticated": False, "user": None}
        return {"authenticated": True, "user": user}
    except Exception:
        return {"authenticated": False, "user": None}


@app.patch("/auth/profile")
def update_profile_endpoint(payload: ProfileUpdateRequest, current_user: dict = Depends(require_current_user)):
    """Update the authenticated user's full name."""
    try:
        clean_name = (payload.full_name or "").strip()
        if len(clean_name) < 2 or len(clean_name) > 80:
            return JSONResponse(status_code=400, content={"status": "error", "message": "Full name must be between 2 and 80 characters."})
        updated = update_user_full_name(current_user["id"], clean_name)
        if not updated:
            return JSONResponse(status_code=404, content={"status": "error", "message": "User account not found."})
        return {"status": "success", "user": updated}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": "Could not update profile."})


@app.post("/auth/change-password")
def change_password_endpoint(payload: ChangePasswordRequest, current_user: dict = Depends(require_current_user)):
    """Verify current password and update to a new password."""
    try:
        curr_pw = payload.current_password or ""
        new_pw = payload.new_password or ""
        user_row = get_user_by_id(current_user["id"])
        if not user_row or not verify_password(curr_pw, user_row.get("password_hash", "")):
            return JSONResponse(status_code=400, content={"status": "error", "message": "Current password is incorrect."})
        if len(new_pw) < 6:
            return JSONResponse(status_code=400, content={"status": "error", "message": "New password must be at least 6 characters long."})
        new_hash = hash_password(new_pw)
        update_user_password_hash(current_user["id"], new_hash)
        return {"status": "password_updated"}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": "Could not update password."})


# ================= PHASE 4: FOLDERS & NOTES CRUD =================
@app.get("/folders")
def get_folders_endpoint(current_user: dict = Depends(require_current_user)):
    try:
        folders = list_folders(user_id=current_user["id"])
        return {"status": "success", "folders": folders}
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e), "folders": []}


@app.post("/folders")
def create_folder_endpoint(payload: FolderCreate, current_user: dict = Depends(require_current_user)):
    try:
        clean_subject = (payload.subject or "").strip() or "General"
        clean_unit = (payload.name or payload.unit or "").strip() or "Unit 1"
        if payload.parent_id is not None and not payload.subject:
            clean_subject = f"Sub_{payload.parent_id}"
        folder = ensure_folder(clean_subject, clean_unit, parent_id=payload.parent_id, user_id=current_user["id"])
        return {"status": "success", "folder": folder}
    except ValueError as ve:
        return JSONResponse(status_code=400, content={"status": "error", "message": str(ve)})
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@app.get("/folders/empty")
def get_empty_folders_endpoint(current_user: dict = Depends(require_current_user)):
    try:
        empty = list_empty_folders(user_id=current_user["id"])
        return {"status": "success", "folders": empty, "count": len(empty)}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e), "folders": []})


@app.post("/folders/cleanup")
def cleanup_empty_folders_endpoint(payload: FolderCleanupRequest, current_user: dict = Depends(require_current_user)):
    try:
        res = cleanup_empty_folders(payload.folder_ids, user_id=current_user["id"])
        return {"status": "success", **res}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@app.put("/folders/{folder_id}")
def update_folder_endpoint(folder_id: int, payload: FolderUpdate, current_user: dict = Depends(require_current_user)):
    try:
        updated = update_folder(
            folder_id,
            name=payload.name,
            subject=payload.subject,
            unit=payload.unit,
            parent_id=payload.parent_id,
            update_parent=payload.update_parent,
            user_id=current_user["id"],
        )
        if not updated:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Folder {folder_id} not found."})
        return {"status": "success", "folder": updated}
    except ValueError as ve:
        return JSONResponse(status_code=400, content={"status": "error", "message": str(ve)})
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@app.delete("/folders/{folder_id}")
def delete_folder_endpoint(folder_id: int, current_user: dict = Depends(require_current_user)):
    try:
        res = delete_folder_if_empty(folder_id, user_id=current_user["id"])
        return {"status": "success", **res}
    except ValueError as ve:
        return JSONResponse(status_code=400, content={"status": "error", "message": str(ve)})
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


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
    current_user: dict = Depends(require_current_user),
):
    try:
        notes = list_notes(subject=subject, unit=unit, search_query=q, user_id=current_user["id"])
        return {"status": "success", "notes": notes}
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e), "notes": []}


@app.get("/notes-lookup")
def lookup_note_by_source_endpoint(
    source_type: str = "",
    source_ref: str = "",
    current_user: dict = Depends(require_current_user),
):
    """Find the most recently updated saved note matching a non-empty source_ref and source_type."""
    try:
        clean_ref = (source_ref or "").strip()
        if not clean_ref:
            return {"status": "success", "match": None}
        match = find_latest_note_by_source(source_type, clean_ref, user_id=current_user["id"])
        return {"status": "success", "match": match}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e), "match": None})


@app.get("/notes/{note_id}")
def get_note_endpoint(note_id: int, current_user: dict = Depends(require_current_user)):
    try:
        note = get_note_by_id(note_id, user_id=current_user["id"])
        if not note:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Note {note_id} not found."})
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
def create_note_endpoint(payload: NotePayload, current_user: dict = Depends(require_current_user)):
    try:
        note_id = create_note(payload.model_dump(), user_id=current_user["id"])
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
def update_note_endpoint(note_id: int, payload: NotePayload, current_user: dict = Depends(require_current_user)):
    try:
        existing = get_note_by_id(note_id, user_id=current_user["id"])
        if not existing:
            return JSONResponse(
                status_code=404,
                content={
                    "status": "error",
                    "message": f"Note {note_id} was not found. It may have been deleted.",
                },
            )

        data = payload.model_dump()
        merged_html = data.get("exact_html")
        if merged_html is None and data.get("html_content") is not None:
            merged_html = data.get("html_content")
        if merged_html is None:
            merged_html = existing.get("exact_html", "")

        merged_payload = {
            "title": (data.get("title") or "").strip() or existing.get("title") or "Untitled Note",
            "subject": (data.get("subject") or "").strip() or existing.get("subject") or "General",
            "unit": (data.get("unit") or "").strip() or existing.get("unit") or "Unit 1",
            "source_type": (data.get("source_type") or "").strip() or existing.get("source_type") or "image",
            "source_ref": data.get("source_ref") if data.get("source_ref") not in (None, "") else existing.get("source_ref", ""),
            "exact_html": merged_html,
            "exact_diagrams": data.get("exact_diagrams") if data.get("exact_diagrams") else existing.get("exact_diagrams", []),
            "mindmap_html": data.get("mindmap_html") if data.get("mindmap_html") is not None else existing.get("mindmap_html", ""),
            "mindmap_json": data.get("mindmap_json") if data.get("mindmap_json") is not None else existing.get("mindmap_json", ""),
            "mindmap_data": data.get("mindmap_data") if data.get("mindmap_data") is not None else existing.get("mindmap_data"),
            "is_partial": data.get("is_partial") if data.get("is_partial") is not None else existing.get("is_partial", False),
            "completed_chunks": data.get("completed_chunks") if data.get("completed_chunks") is not None else existing.get("completed_chunks", 0),
            "total_chunks": data.get("total_chunks") if data.get("total_chunks") is not None else existing.get("total_chunks", 0),
        }

        updated = update_note(note_id, merged_payload, user_id=current_user["id"])
        if not updated:
            return JSONResponse(
                status_code=404,
                content={"status": "error", "message": f"Note {note_id} was not found."},
            )

        rev = get_note_revision(note_id)
        has_revision_tools = bool(
            rev.get("flashcards")
            or rev.get("cheatsheet")
            or rev.get("recall_questions")
            or rev.get("summary_mindmap")
        )
        return {
            "status": "success",
            "id": note_id,
            "has_revision_tools": has_revision_tools,
            "message": "Note updated successfully.",
        }
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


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
def delete_note_endpoint(note_id: int, current_user: dict = Depends(require_current_user)):
    try:
        res = delete_note(note_id, user_id=current_user["id"])
        if not res.get("deleted"):
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Note {note_id} not found to delete."})
        return {
            "status": "success",
            "message": "Note deleted successfully.",
            "emptied_folder": res.get("emptied_folder"),
        }
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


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
    current_user: dict = Depends(require_current_user),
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
                raise ValueError("Uploaded media file is empty.")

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
                raise ValueError("Uploaded file is empty.")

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
    request: Request,
    file: UploadFile = File(...),
    subject: str = Form("General"),
    unit: str = Form("Unit 1"),
    custom_title: str = Form(""),
    mode: str = Form("exact"),
    start_page: int = Form(1),
    end_page: int = Form(0),
    current_user: dict = Depends(require_current_user),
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
                raise ValueError("Uploaded file is empty.")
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
                raise ValueError("Uploaded file is empty.")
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
                    f"user_{current_user['id']}_{Path(original_name).stem}",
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

            elif category == "pdf":
                pdf_info = await asyncio.to_thread(get_pdf_info, file_bytes)
                pdf_total = int(pdf_info.get("total_pages", 1))
                is_digital = bool(pdf_info.get("is_digital", False))
                s_p = max(1, min(int(start_page or 1), pdf_total))
                e_p = pdf_total if (not end_page or int(end_page) <= 0) else max(s_p, min(int(end_page), pdf_total))
                page_count = max(1, e_p - s_p + 1)
                unit_label = "pages"

                chunk_span = 10 if is_digital else 2
                page_ranges = [
                    (c_start, min(e_p, c_start + chunk_span - 1))
                    for c_start in range(s_p, e_p + 1, chunk_span)
                ]
                total_chunks = max(1, len(page_ranges))

                yield _ndjson_line({
                    "type": "meta",
                    "title": note_title,
                    "source_type": "pdf",
                    "source_ref": original_name,
                    "page_count": page_count,
                    "page_count_source": "pdf",
                    "word_count": 0,
                    "unit_label": "pages",
                    "is_estimated": False,
                    "total_chunks": total_chunks,
                    "read_ms": 0,
                })

                cancel_flag = {"cancelled": False}
                for idx, (c_start, c_end) in enumerate(page_ranges, start=1):
                    if await request.is_disconnected():
                        cancel_flag["cancelled"] = True
                        break

                    yield _ndjson_line({
                        "type": "status",
                        "stage": "extracting",
                        "chunk_index": idx,
                        "total_chunks": total_chunks,
                        "message": f"Extracting pages {c_start}–{c_end} of {e_p}...",
                    })

                    t_chunk = time.perf_counter()
                    failed_pages_in_chunk = []
                    try:
                        worker_task = asyncio.create_task(
                            asyncio.to_thread(
                                extract_text_notes,
                                [(file_bytes, resolved_mime)],
                                clean_mode,
                                c_start,
                                c_end,
                                lambda: cancel_flag["cancelled"],
                                failed_pages_in_chunk,
                            )
                        )
                        loop = asyncio.get_running_loop()
                        deadline = loop.time() + CHUNK_TIMEOUT_SECONDS
                        last_keepalive = loop.time()

                        while not worker_task.done():
                            if await request.is_disconnected():
                                cancel_flag["cancelled"] = True
                                worker_task.cancel()
                                break
                            remaining = deadline - loop.time()
                            if remaining <= 0:
                                cancel_flag["cancelled"] = True
                                worker_task.cancel()
                                raise asyncio.TimeoutError(f"Pages {c_start}–{c_end} exceeded {CHUNK_TIMEOUT_SECONDS}s.")
                            try:
                                await asyncio.wait_for(asyncio.shield(worker_task), timeout=min(3.0, remaining))
                            except asyncio.TimeoutError:
                                if (loop.time() - last_keepalive) >= 12.0 and not worker_task.done():
                                    last_keepalive = loop.time()
                                    yield _ndjson_line({
                                        "type": "status",
                                        "stage": "extracting",
                                        "chunk_index": idx,
                                        "total_chunks": total_chunks,
                                        "message": f"Pages {c_start}–{c_end} are dense — still processing...",
                                    })

                        if cancel_flag["cancelled"]:
                            break

                        text_result = await worker_task
                        elapsed_ms = int((time.perf_counter() - t_chunk) * 1000)
                        chunk_html = text_result.get("content_html", "")
                        diagram_count += int(text_result.get("diagram_count", 0))
                        if failed_pages_in_chunk:
                            failed_chunks += 1
                            yield _ndjson_line({
                                "type": "chunk_error",
                                "chunk_index": idx,
                                "total_chunks": total_chunks,
                                "message": f"{failed_pages_in_chunk[0]['page_label']} timed out — you can re-extract missing pages.",
                            })
                        if chunk_html:
                            combined_chunks.append(chunk_html)
                            completed_chunks += 1
                            yield _ndjson_line({
                                "type": "chunk",
                                "chunk_index": idx,
                                "total_chunks": total_chunks,
                                "html_content": chunk_html,
                                "elapsed_ms": elapsed_ms,
                            })
                    except Exception as pdf_err:
                        failed_chunks += 1
                        friendly_err = _friendly_chunk_error(pdf_err, CHUNK_TIMEOUT_SECONDS)
                        print(f"[PDF PART {idx}/{total_chunks}] Failed: {friendly_err}", flush=True)
                        yield _ndjson_line({
                            "type": "chunk_error",
                            "chunk_index": idx,
                            "total_chunks": total_chunks,
                            "message": friendly_err,
                        })

            elif category == "image":
                total_chunks = 1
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


# ================= PHASE 6: ACTIVE REVISION TOOLKIT ENDPOINTS =================
REVISION_AI_TIMEOUT_SECONDS = 110


def _get_note_source_html(note: dict) -> str:
    try:
        exact = str(note.get("exact_html") or "").strip()
        mindmap = str(note.get("mindmap_html") or "").strip()
        return exact or mindmap
    except Exception:
        return ""


@app.get("/notes/{note_id}/revision")
def get_note_revision_endpoint(note_id: int, current_user: dict = Depends(require_current_user)):
    """Return cached flashcards, cheatsheet, recall Q&A, and stats for a saved note."""
    try:
        note = get_note_by_id(note_id, user_id=current_user["id"])
        if not note:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Note {note_id} not found."})
        revision = get_note_revision(note_id)
        return {"status": "success", "note_id": note_id, **revision}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@app.post("/notes/{note_id}/flashcards/generate")
async def generate_flashcards_endpoint(note_id: int, payload: FlashcardGenerateRequest, current_user: dict = Depends(require_current_user)):
    """Generate (or return cached) flashcards for a saved note."""
    try:
        note = get_note_by_id(note_id, user_id=current_user["id"])
        if not note:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Note {note_id} not found."})

        existing = get_note_revision(note_id)
        if existing["flashcards"] and not payload.regenerate:
            return {"status": "success", "note_id": note_id, "cached": True, "truncated_input": False, **existing}

        source_html = _get_note_source_html(note)
        if not source_html:
            return JSONResponse(status_code=400, content={"status": "error", "message": "Note has no text content to generate flashcards from."})

        safe_count = max(5, min(int(payload.count or 12), 30))
        gen_result = await asyncio.wait_for(
            asyncio.to_thread(generate_flashcards_from_note, note.get("title", "Study Note"), source_html, safe_count),
            timeout=REVISION_AI_TIMEOUT_SECONDS,
        )
        replace_flashcards(note_id, gen_result.get("cards", []))
        updated = get_note_revision(note_id)
        return {
            "status": "success",
            "note_id": note_id,
            "cached": False,
            "truncated_input": bool(gen_result.get("truncated_input", False)),
            **updated,
        }
    except asyncio.TimeoutError:
        return JSONResponse(status_code=504, content={"status": "error", "message": "Flashcard generation timed out after 110s. Please try again."})
    except ValueError as ve:
        return JSONResponse(status_code=400, content={"status": "error", "message": str(ve)})
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@app.post("/notes/{note_id}/flashcards")
def create_custom_flashcard_endpoint(note_id: int, payload: FlashcardCreateRequest, current_user: dict = Depends(require_current_user)):
    """Add a custom user flashcard to a saved note."""
    try:
        note = get_note_by_id(note_id, user_id=current_user["id"])
        if not note:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Note {note_id} not found."})
        card = add_flashcard(note_id, payload.front, payload.back, payload.hint, payload.difficulty)
        updated = get_note_revision(note_id)
        return {"status": "success", "card": card, **updated}
    except ValueError as ve:
        return JSONResponse(status_code=400, content={"status": "error", "message": str(ve)})
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@app.delete("/flashcards/{card_id}")
def delete_flashcard_endpoint(card_id: int, current_user: dict = Depends(require_current_user)):
    """Delete a single flashcard by id."""
    try:
        if not verify_flashcard_owner(card_id, current_user["id"]):
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Flashcard {card_id} not found."})
        deleted = delete_flashcard(card_id)
        if not deleted:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Flashcard {card_id} not found."})
        return {"status": "success", "deleted_id": card_id}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@app.post("/notes/{note_id}/cheatsheet/generate")
async def generate_cheatsheet_endpoint(note_id: int, payload: CheatsheetGenerateRequest, current_user: dict = Depends(require_current_user)):
    """Generate (or return cached) Quick Revision Cheat Sheet for a saved note."""
    try:
        note = get_note_by_id(note_id, user_id=current_user["id"])
        if not note:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Note {note_id} not found."})

        existing = get_note_revision(note_id)
        if existing["cheatsheet"] and not payload.regenerate:
            return {"status": "success", "note_id": note_id, "cached": True, "truncated_input": False, **existing}

        source_html = _get_note_source_html(note)
        if not source_html:
            return JSONResponse(status_code=400, content={"status": "error", "message": "Note has no text content to generate a Cheat Sheet from."})

        gen_result = await asyncio.wait_for(
            asyncio.to_thread(generate_cheatsheet_from_note, note.get("title", "Study Note"), source_html),
            timeout=REVISION_AI_TIMEOUT_SECONDS,
        )
        upsert_cheatsheet(note_id, gen_result.get("html_content", ""))
        updated = get_note_revision(note_id)
        return {
            "status": "success",
            "note_id": note_id,
            "cached": False,
            "truncated_input": bool(gen_result.get("truncated_input", False)),
            **updated,
        }
    except asyncio.TimeoutError:
        return JSONResponse(status_code=504, content={"status": "error", "message": "Cheat Sheet generation timed out after 110s. Please try again."})
    except ValueError as ve:
        return JSONResponse(status_code=400, content={"status": "error", "message": str(ve)})
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@app.post("/notes/{note_id}/recall-qa/generate")
async def generate_recall_qa_endpoint(note_id: int, payload: RecallGenerateRequest, current_user: dict = Depends(require_current_user)):
    """Generate (or return cached) Recall Q&A items for a saved note."""
    try:
        note = get_note_by_id(note_id, user_id=current_user["id"])
        if not note:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Note {note_id} not found."})

        existing = get_note_revision(note_id)
        if existing["recall_questions"] and not payload.regenerate:
            return {"status": "success", "note_id": note_id, "cached": True, "truncated_input": False, **existing}

        source_html = _get_note_source_html(note)
        if not source_html:
            return JSONResponse(status_code=400, content={"status": "error", "message": "Note has no text content to generate Recall Q&A from."})

        safe_count = max(5, min(int(payload.count or 10), 20))
        gen_result = await asyncio.wait_for(
            asyncio.to_thread(generate_recall_qa_from_note, note.get("title", "Study Note"), source_html, safe_count),
            timeout=REVISION_AI_TIMEOUT_SECONDS,
        )
        replace_recall_questions(note_id, gen_result.get("questions", []))
        updated = get_note_revision(note_id)
        return {
            "status": "success",
            "note_id": note_id,
            "cached": False,
            "truncated_input": bool(gen_result.get("truncated_input", False)),
            **updated,
        }
    except asyncio.TimeoutError:
        return JSONResponse(status_code=504, content={"status": "error", "message": "Recall Q&A generation timed out after 110s. Please try again."})
    except ValueError as ve:
        return JSONResponse(status_code=400, content={"status": "error", "message": str(ve)})
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@app.post("/recall-qa/{qa_id}/status")
def update_recall_status_endpoint(qa_id: int, payload: RecallStatusRequest, current_user: dict = Depends(require_current_user)):
    """Update a recall question's status ('pending' | 'got_it' | 'review_again') and return stats."""
    try:
        if not verify_recall_qa_owner(qa_id, current_user["id"]):
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Recall question {qa_id} not found."})
        updated_item = update_recall_question_status(qa_id, payload.status)
        if not updated_item:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Recall question {qa_id} not found."})
        revision = get_note_revision(int(updated_item["note_id"]))
        return {"status": "success", "item": updated_item, "stats": revision["stats"]}
    except ValueError as ve:
        return JSONResponse(status_code=400, content={"status": "error", "message": str(ve)})
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@app.post("/notes/{note_id}/summary-mindmap/generate")
async def generate_summary_mindmap_endpoint(note_id: int, payload: SummaryMindmapGenerateRequest, current_user: dict = Depends(require_current_user)):
    """Generate (or return cached) Summary & Mindmap for a saved note."""
    try:
        note = get_note_by_id(note_id, user_id=current_user["id"])
        if not note:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Note {note_id} not found."})

        existing = get_note_revision(note_id)
        if existing.get("summary_mindmap") and not payload.regenerate:
            return {
                "status": "success",
                "note_id": note_id,
                "cached": True,
                "truncated_input": bool(existing["summary_mindmap"].get("truncated_input", False)),
                **existing,
            }

        source_html = _get_note_source_html(note)
        if not source_html:
            return JSONResponse(
                status_code=400,
                content={"status": "error", "message": "Note has no text content to generate a summary and mindmap from."},
            )

        gen_result = await asyncio.wait_for(
            asyncio.to_thread(generate_summary_mindmap_from_note, note.get("title", "Study Note"), source_html),
            timeout=REVISION_AI_TIMEOUT_SECONDS,
        )
        upsert_summary_mindmap(
            note_id,
            gen_result.get("summary_html", ""),
            gen_result.get("mindmap", {}),
            bool(gen_result.get("truncated_input", False)),
        )
        updated = get_note_revision(note_id)
        return {
            "status": "success",
            "note_id": note_id,
            "cached": False,
            "truncated_input": bool(gen_result.get("truncated_input", False)),
            **updated,
        }
    except asyncio.TimeoutError:
        return JSONResponse(
            status_code=504,
            content={"status": "error", "message": "Summary & Mindmap generation timed out after 110s. Please try again."},
        )
    except ValueError as ve:
        return JSONResponse(status_code=400, content={"status": "error", "message": str(ve)})
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})



# ================= PHASE 7A: TIMED MCQ QUIZZES =================
@app.post("/quizzes/generate")
async def generate_quiz_endpoint(payload: QuizGenerateRequest, current_user: dict = Depends(require_current_user)):
    """Generate a timed MCQ quiz from selected notes, a note, folder (recursive), or subject."""
    try:
        clean_scope = (payload.scope_type or "").strip().lower()
        if payload.note_ids and clean_scope in {"", "note", "selected"}:
            clean_scope = "selected"
        if clean_scope not in {"selected", "note", "folder", "subject"}:
            return JSONResponse(status_code=400, content={"status": "error", "message": "Invalid scope_type. Use 'selected', 'note', 'folder', or 'subject'."})

        safe_num = max(5, min(int(payload.num_questions or 10), 25))
        safe_diff = (payload.difficulty or "mixed").strip().lower()
        if safe_diff not in {"easy", "medium", "hard", "mixed"}:
            safe_diff = "mixed"
        safe_mins = max(0, min(int(payload.time_limit_minutes or 0), 90))
        time_limit_seconds = safe_mins * 60

        default_title, scope_notes = get_scope_notes_for_quiz(
            clean_scope,
            note_id=payload.note_id,
            folder_id=payload.folder_id,
            subject=payload.subject,
            note_ids=payload.note_ids,
            user_id=current_user["id"],
        )
        quiz_title = (payload.title or "").strip() or default_title
        if not scope_notes:
            return JSONResponse(status_code=400, content={"status": "error", "message": "No notes found for the selected quiz scope."})

        # Combine note HTMLs cleanly (preserving titles as section headers)
        combined_parts = []
        for n in scope_notes:
            n_html = _get_note_source_html(n)
            if n_html:
                n_title = str(n.get("title") or "Untitled Note")
                combined_parts.append(f"<h1>{n_title}</h1>\n{n_html}")

        combined_source = "\n\n<hr/>\n\n".join(combined_parts).strip()
        if not combined_source:
            return JSONResponse(status_code=400, content={"status": "error", "message": "The selected note(s) have no text content to generate a quiz from."})

        gen_result = await asyncio.wait_for(
            asyncio.to_thread(generate_mcq_quiz_from_text, combined_source, quiz_title, safe_num, safe_diff),
            timeout=REVISION_AI_TIMEOUT_SECONDS,
        )
        questions = gen_result.get("questions", [])
        used_note_ids = [int(n["id"]) for n in scope_notes if n.get("id") is not None]
        created = create_quiz(
            title=quiz_title,
            scope_type=clean_scope,
            note_id=payload.note_id if clean_scope == "note" else (used_note_ids[0] if len(used_note_ids) == 1 else None),
            folder_id=payload.folder_id if clean_scope == "folder" else None,
            subject=(payload.subject.strip() if (clean_scope == "subject" and payload.subject) else None),
            difficulty=safe_diff,
            num_questions=len(questions),
            time_limit_seconds=time_limit_seconds,
            questions_list=questions,
            note_ids=used_note_ids,
            user_id=current_user["id"],
        )
        return {
            "status": "success",
            "truncated_input": bool(gen_result.get("truncated_input", False)),
            "quiz": sanitize_quiz_for_play(created),
        }
    except asyncio.TimeoutError:
        return JSONResponse(status_code=504, content={"status": "error", "message": "Quiz generation timed out after 110s. Please try again."})
    except ValueError as ve:
        return JSONResponse(status_code=400, content={"status": "error", "message": str(ve)})
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=502, content={"status": "error", "message": f"Quiz generation failed: {str(e)}"})


@app.get("/quizzes")
def list_quizzes_endpoint(
    note_id: Optional[int] = None,
    folder_id: Optional[int] = None,
    subject: Optional[str] = None,
    current_user: dict = Depends(require_current_user),
):
    """List saved quizzes (newest first) with attempt counts and scores."""
    try:
        quizzes = list_quizzes(note_id=note_id, folder_id=folder_id, subject=subject, user_id=current_user["id"])
        return {"status": "success", "quizzes": quizzes}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e), "quizzes": []})


@app.get("/quizzes/{quiz_id}")
def get_quiz_endpoint(quiz_id: int, current_user: dict = Depends(require_current_user)):
    """Return quiz metadata and sanitized questions for active play."""
    try:
        quiz = get_quiz_by_id(quiz_id, user_id=current_user["id"])
        if not quiz:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Quiz {quiz_id} not found."})
        return {"status": "success", "quiz": sanitize_quiz_for_play(quiz)}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@app.post("/quizzes/{quiz_id}/submit")
def submit_quiz_endpoint(quiz_id: int, payload: QuizSubmitRequest, current_user: dict = Depends(require_current_user)):
    """Grade quiz answers server-side, save attempt, and return full review breakdown."""
    try:
        result = submit_quiz_attempt(
            quiz_id,
            answers=payload.answers,
            time_taken_seconds=payload.time_taken_seconds,
            timed_out=payload.timed_out,
            user_id=current_user["id"],
        )
        if not result:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Quiz {quiz_id} not found."})
        return {"status": "success", **result}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@app.get("/quizzes/{quiz_id}/attempts")
def list_quiz_attempts_endpoint(quiz_id: int, current_user: dict = Depends(require_current_user)):
    """Return saved attempt summaries for a quiz."""
    try:
        quiz = get_quiz_by_id(quiz_id, user_id=current_user["id"])
        if not quiz:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Quiz {quiz_id} not found."})
        attempts = list_quiz_attempts(quiz_id, user_id=current_user["id"])
        return {"status": "success", "quiz_id": quiz_id, "attempts": attempts}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e), "attempts": []})


@app.get("/quizzes/{quiz_id}/attempts/{attempt_id}")
def get_quiz_attempt_detail_endpoint(quiz_id: int, attempt_id: int, current_user: dict = Depends(require_current_user)):
    """Return full review breakdown for a specific past quiz attempt."""
    try:
        detail = get_quiz_attempt_detail(quiz_id, attempt_id, user_id=current_user["id"])
        if not detail:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Quiz attempt {attempt_id} not found."})
        return {"status": "success", **detail}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@app.delete("/quizzes/{quiz_id}")
def delete_quiz_endpoint(quiz_id: int, current_user: dict = Depends(require_current_user)):
    """Delete a quiz and its attempts."""
    try:
        deleted = delete_quiz(quiz_id, user_id=current_user["id"])
        if not deleted:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Quiz {quiz_id} not found."})
        return {"status": "success", "deleted_id": quiz_id}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


# ================= PHASE 7B: SAMPLE PAPERS =================
PRACTICE_ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg", ".webp", ".txt", ".md", ".docx"}
PRACTICE_MAX_FILE_BYTES = 20 * 1024 * 1024  # 20 MB per file


async def _extract_text_from_practice_files(upload_files: list[UploadFile]) -> tuple[str, list[str]]:
    """Safely extract text from uploaded PYQ or notes files using temp files cleaned up in finally."""
    extracted_parts = []
    filenames = []
    for uf in (upload_files or []):
        if not uf or not uf.filename:
            continue
        orig_name = Path(uf.filename).name
        ext = Path(orig_name).suffix.lower()
        if ext not in PRACTICE_ALLOWED_EXTENSIONS:
            raise ValueError(
                f"Unsupported file format '{ext}' for '{orig_name}'. Allowed: PDF, PNG, JPG, WEBP, TXT, MD, DOCX."
            )
        mime_type, _, _ = resolve_mime_and_category(orig_name, uf.content_type or "")
        tmp_path = None
        try:
            with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
                tmp_path = tmp.name
                total_bytes = 0
                while True:
                    chunk = await uf.read(1024 * 1024)
                    if not chunk:
                        break
                    total_bytes += len(chunk)
                    if total_bytes > PRACTICE_MAX_FILE_BYTES:
                        raise ValueError(f"File '{orig_name}' exceeds the 20 MB size limit.")
                    tmp.write(chunk)

            txt = await asyncio.to_thread(extract_text_from_practice_upload, tmp_path, ext, mime_type)
            if txt and txt.strip():
                extracted_parts.append(f"=== File: {orig_name} ===\n{txt.strip()}")
                filenames.append(orig_name)
        finally:
            if tmp_path and os.path.exists(tmp_path):
                try:
                    os.remove(tmp_path)
                except Exception:
                    pass
    return "\n\n".join(extracted_parts).strip(), filenames


@app.post("/sample-papers/generate")
async def generate_sample_paper_endpoint(
    source_mode: str = Form("saved_notes"),
    title: str = Form(""),
    subject: str = Form(""),
    total_marks: int = Form(50),
    duration_minutes: int = Form(90),
    exam_pattern: str = Form("auto_pyq"),
    include_answer_key: bool = Form(True),
    note_ids_json: str = Form("[]"),
    pyq_files: Optional[list[UploadFile]] = File(default=None),
    notes_files: Optional[list[UploadFile]] = File(default=None),
    current_user: dict = Depends(require_current_user),
):
    """Generate a formal sample question paper (and optional model answer key) from PYQ, uploaded notes, or saved notes."""
    try:
        clean_mode = (source_mode or "saved_notes").strip().lower()
        if clean_mode not in {"pyq", "upload_notes", "pyq_and_notes", "saved_notes"}:
            return JSONResponse(status_code=400, content={"status": "error", "message": "Invalid source_mode."})

        safe_marks = max(10, min(int(total_marks or 50), 200))
        safe_duration = max(15, min(int(duration_minutes or 90), 240))

        try:
            raw_ids = json.loads(note_ids_json or "[]")
            note_ids = [int(x) for x in raw_ids if str(x).strip().isdigit()] if isinstance(raw_ids, list) else []
        except Exception:
            note_ids = []

        valid_pyq_files = [f for f in (pyq_files or []) if f and f.filename]
        valid_notes_files = [f for f in (notes_files or []) if f and f.filename]

        if clean_mode == "pyq" and not valid_pyq_files:
            return JSONResponse(status_code=400, content={"status": "error", "message": "Please upload at least one PYQ file."})
        if clean_mode == "upload_notes" and not valid_notes_files:
            return JSONResponse(status_code=400, content={"status": "error", "message": "Please upload at least one notes file."})
        if clean_mode == "saved_notes" and not note_ids:
            return JSONResponse(status_code=400, content={"status": "error", "message": "Please select at least one saved note."})
        if clean_mode == "pyq_and_notes":
            if not valid_pyq_files:
                return JSONResponse(status_code=400, content={"status": "error", "message": "Please upload at least one PYQ file."})
            if not valid_notes_files and not note_ids:
                return JSONResponse(status_code=400, content={"status": "error", "message": "Please upload notes files or select saved notes for syllabus grounding."})

        pyq_text = ""
        pyq_names = []
        if valid_pyq_files:
            pyq_text, pyq_names = await _extract_text_from_practice_files(valid_pyq_files)

        uploaded_notes_text = ""
        notes_names = []
        if valid_notes_files:
            uploaded_notes_text, notes_names = await _extract_text_from_practice_files(valid_notes_files)

        saved_notes_text = ""
        if note_ids:
            saved_rows = get_notes_by_ids(note_ids, user_id=current_user["id"])
            saved_parts = []
            for n in saved_rows:
                n_html = _get_note_source_html(n)
                if n_html:
                    saved_parts.append(f"<h1>{n.get('title') or 'Note'}</h1>\n{n_html}")
            saved_notes_text = "\n\n".join(saved_parts).strip()

        combined_notes_text = "\n\n".join([p for p in [uploaded_notes_text, saved_notes_text] if p]).strip()
        all_filenames = pyq_names + notes_names

        gen_result = await asyncio.wait_for(
            asyncio.to_thread(
                generate_sample_paper,
                clean_mode,
                title,
                subject,
                safe_marks,
                safe_duration,
                exam_pattern,
                bool(include_answer_key),
                pyq_text,
                combined_notes_text,
            ),
            timeout=130,
        )

        final_title = (title or "").strip() or gen_result["paper"]["header"].get("title") or "Sample Question Paper"
        final_subject = (subject or "").strip() or gen_result["paper"]["header"].get("subject") or ""
        saved_paper = create_sample_paper(
            title=final_title,
            subject=final_subject,
            source_mode=clean_mode,
            source_filenames=all_filenames,
            note_ids=note_ids,
            pattern_summary=gen_result.get("pattern_summary", ""),
            total_marks=int(gen_result.get("total_marks") or safe_marks),
            duration_minutes=safe_duration,
            include_answer_key=bool(include_answer_key),
            paper=gen_result["paper"],
            answer_key=gen_result.get("answer_key", []),
            user_id=current_user["id"],
        )
        return {
            "status": "success",
            "truncated_input": bool(gen_result.get("truncated_input", False)),
            "sample_paper": saved_paper,
        }
    except asyncio.TimeoutError:
        return JSONResponse(status_code=504, content={"status": "error", "message": "Sample paper generation timed out. Please try again with fewer pages or a shorter selection."})
    except ValueError as ve:
        return JSONResponse(status_code=400, content={"status": "error", "message": str(ve)})
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=502, content={"status": "error", "message": f"Sample paper generation failed: {str(e)}"})


@app.get("/sample-papers")
def list_sample_papers_endpoint(current_user: dict = Depends(require_current_user)):
    """List saved sample papers newest first."""
    try:
        papers = list_sample_papers(user_id=current_user["id"])
        return {"status": "success", "sample_papers": papers}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e), "sample_papers": []})


@app.get("/sample-papers/{paper_id}")
def get_sample_paper_endpoint(paper_id: int, current_user: dict = Depends(require_current_user)):
    """Return full sample paper and model answer key."""
    try:
        paper = get_sample_paper_by_id(paper_id, user_id=current_user["id"])
        if not paper:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Sample paper {paper_id} not found."})
        return {"status": "success", "sample_paper": paper}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@app.post("/sample-papers/{paper_id}/expand-answer-key")
async def expand_sample_paper_answer_key_endpoint(paper_id: int, current_user: dict = Depends(require_current_user)):
    """Regenerate detailed mark-weighted model answers for an existing saved sample paper."""
    try:
        existing = get_sample_paper_by_id(paper_id, user_id=current_user["id"])
        if not existing:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Sample paper {paper_id} not found."})

        paper_obj = existing.get("paper") or {}
        if not isinstance(paper_obj, dict) or not paper_obj.get("sections"):
            return JSONResponse(status_code=400, content={"status": "error", "message": "Sample paper has no sections to generate answers for."})

        note_ids = existing.get("note_ids") or []
        source_text = ""
        if note_ids:
            saved_rows = get_notes_by_ids(note_ids, user_id=current_user["id"])
            parts = []
            for n in saved_rows:
                n_html = _get_note_source_html(n)
                if n_html:
                    parts.append(f"<h1>{n.get('title') or 'Note'}</h1>\n{n_html}")
            source_text = "\n\n".join(parts).strip()

        new_ak = await asyncio.wait_for(
            asyncio.to_thread(generate_detailed_answer_key, paper_obj, source_text),
            timeout=150,
        )
        updated = update_sample_paper_answer_key(paper_id, new_ak, user_id=current_user["id"])
        if not updated:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Sample paper {paper_id} not found."})

        return {
            "status": "success",
            "answer_key": updated.get("answer_key", []),
        }
    except asyncio.TimeoutError:
        return JSONResponse(status_code=504, content={"status": "error", "message": "Answer key expansion timed out. Please try again."})
    except ValueError as ve:
        return JSONResponse(status_code=400, content={"status": "error", "message": str(ve)})
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=502, content={"status": "error", "message": f"Could not expand answers: {str(e)}"})


@app.delete("/sample-papers/{paper_id}")
def delete_sample_paper_endpoint(paper_id: int, current_user: dict = Depends(require_current_user)):
    """Delete a saved sample paper by id."""
    try:
        deleted = delete_sample_paper(paper_id, user_id=current_user["id"])
        if not deleted:
            return JSONResponse(status_code=404, content={"status": "error", "message": f"Sample paper {paper_id} not found."})
        return {"status": "success", "deleted_id": paper_id}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


# ================= PHASE 8A: GLOBAL SEARCH & WEAK TOPICS ANALYTICS =================
@app.get("/search")
def global_search_endpoint(
    q: str = "",
    type: str = "all",
    limit: int = 8,
    current_user: dict = Depends(require_current_user),
):
    """Global search across notes, folders, quizzes, and sample papers."""
    try:
        result = global_search_db(q=q, search_type=type, limit=limit, user_id=current_user["id"])
        return {"status": "success", **result}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@app.get("/analytics/weak-topics")
def weak_topics_analytics_endpoint(limit: int = 30, current_user: dict = Depends(require_current_user)):
    """Compute weak topics accuracy and active missed questions across regular quiz attempts."""
    try:
        result = get_weak_topics_analytics(limit=limit, user_id=current_user["id"])
        return {"status": "success", **result}
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


# ================= FRONTEND STATIC MOUNT =================
@app.get("/favicon.ico", include_in_schema=False)
def favicon_no_content():
    try:
        from fastapi import Response
        return Response(status_code=204)
    except Exception:
        return JSONResponse(status_code=204, content=None)


FRONTEND_DIR = BASE_DIR.parent / "frontend"
try:
    if (FRONTEND_DIR / "index.html").exists():
        app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
    else:
        print(f"Frontend mount skipped: {FRONTEND_DIR / 'index.html'} not found.", flush=True)
except Exception as frontend_mount_err:
    print(f"Frontend StaticFiles mount warning: {frontend_mount_err}", flush=True)
