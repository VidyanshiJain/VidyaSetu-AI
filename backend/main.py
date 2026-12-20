import traceback
from typing import Any, Optional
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

app = FastAPI(title="MockMind API")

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
    exact_html: str = ""
    exact_diagrams: list[Any] = []
    mindmap_html: str = ""
    mindmap_data: Optional[dict[str, Any]] = None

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
            "message": "MockMind Python Backend Connected!"
        }
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}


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


@app.post("/notes")
def create_note_endpoint(payload: NotePayload):
    try:
        note_id = create_note(payload.model_dump())
        return {"status": "success", "id": note_id, "message": "Note saved successfully."}
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}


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
