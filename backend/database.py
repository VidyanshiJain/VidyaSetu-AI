import json
import os
import shutil
import sqlite3
import traceback
from datetime import datetime, timezone
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "vidyasetuai.db"
LEGACY_DB_PATH = BASE_DIR / "mockmind.db"


def _now_iso() -> str:
    try:
        return datetime.now(timezone.utc).isoformat()
    except Exception as e:
        print(f"_now_iso error: {e}", flush=True)
        return ""


def _get_connection() -> sqlite3.Connection:
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        return conn
    except Exception as e:
        print(f"_get_connection error: {e}", flush=True)
        raise e


def init_db() -> None:
    """Migrate legacy DB if needed, then create folders and notes tables if they do not exist."""
    try:
        try:
            if not DB_PATH.exists() and LEGACY_DB_PATH.exists():
                shutil.copy2(LEGACY_DB_PATH, DB_PATH)
                print(
                    f"Migrated legacy database from {LEGACY_DB_PATH.name} to {DB_PATH.name}.",
                    flush=True,
                )
        except Exception as copy_err:
            print(f"Legacy DB migration error: {copy_err}", flush=True)

        with _get_connection() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS folders (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    subject TEXT NOT NULL,
                    unit TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    UNIQUE(subject, unit)
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS notes (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    title TEXT NOT NULL,
                    subject TEXT NOT NULL DEFAULT 'General',
                    unit TEXT NOT NULL DEFAULT 'Unit 1',
                    source_type TEXT NOT NULL DEFAULT 'image',
                    source_ref TEXT DEFAULT '',
                    exact_html TEXT DEFAULT '',
                    exact_diagrams_json TEXT DEFAULT '[]',
                    mindmap_html TEXT DEFAULT '',
                    mindmap_json TEXT DEFAULT '',
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )
                """
            )
            # Safe migration for older database files
            try:
                folder_cols = {
                    row["name"]
                    for row in conn.execute("PRAGMA table_info(folders)").fetchall()
                }
                if "user_id" not in folder_cols:
                    conn.execute("ALTER TABLE folders ADD COLUMN user_id INTEGER NOT NULL DEFAULT 1")
            except Exception as f_mig_err:
                print(f"Folders table migration check error: {f_mig_err}", flush=True)

            try:
                cols = {
                    row["name"]
                    for row in conn.execute("PRAGMA table_info(notes)").fetchall()
                }
                if "mindmap_html" not in cols:
                    conn.execute("ALTER TABLE notes ADD COLUMN mindmap_html TEXT DEFAULT ''")
                if "mindmap_json" not in cols:
                    conn.execute("ALTER TABLE notes ADD COLUMN mindmap_json TEXT DEFAULT ''")
                if "user_id" not in cols:
                    conn.execute("ALTER TABLE notes ADD COLUMN user_id INTEGER NOT NULL DEFAULT 1")
            except Exception as mig_err:
                print(f"Notes table migration check error: {mig_err}", flush=True)
            conn.commit()
    except Exception as e:
        traceback.print_exc()
        raise e


def ensure_folder(subject: str, unit: str) -> dict:
    """Insert folder if it doesn't already exist and return normalized subject/unit."""
    try:
        clean_subject = (subject or "").strip() or "General"
        clean_unit = (unit or "").strip() or "Unit 1"
        now = _now_iso()
        with _get_connection() as conn:
            conn.execute(
                """
                INSERT OR IGNORE INTO folders (subject, unit, created_at)
                VALUES (?, ?, ?)
                """,
                (clean_subject, clean_unit, now),
            )
            conn.commit()
        return {"subject": clean_subject, "unit": clean_unit}
    except Exception as e:
        traceback.print_exc()
        raise e


def list_folders() -> list:
    """Return all Subject/Unit folders along with their saved note counts."""
    try:
        with _get_connection() as conn:
            rows = conn.execute(
                """
                SELECT
                    f.id,
                    f.subject,
                    f.unit,
                    f.created_at,
                    COUNT(n.id) AS note_count
                FROM folders f
                LEFT JOIN notes n
                    ON f.subject = n.subject AND f.unit = n.unit
                GROUP BY f.id, f.subject, f.unit, f.created_at
                ORDER BY f.subject COLLATE NOCASE ASC, f.unit COLLATE NOCASE ASC
                """
            ).fetchall()
            return [dict(row) for row in rows]
    except Exception as e:
        traceback.print_exc()
        raise e


def _serialize_diagrams(payload: dict) -> str:
    try:
        if "exact_diagrams" in payload and isinstance(payload["exact_diagrams"], list):
            return json.dumps(payload["exact_diagrams"])
        raw = payload.get("exact_diagrams_json", "[]")
        if isinstance(raw, list):
            return json.dumps(raw)
        return str(raw or "[]")
    except Exception as e:
        print(f"_serialize_diagrams error: {e}", flush=True)
        return "[]"


def _serialize_mindmap(payload: dict) -> str:
    try:
        raw_json = payload.get("mindmap_json")
        if raw_json is not None and raw_json != "":
            if isinstance(raw_json, (dict, list)):
                return json.dumps(raw_json)
            if isinstance(raw_json, str) and raw_json.strip():
                return raw_json.strip()

        raw_data = payload.get("mindmap_data")
        if raw_data is not None and raw_data != "":
            if isinstance(raw_data, (dict, list)):
                return json.dumps(raw_data)
            if isinstance(raw_data, str) and raw_data.strip():
                return raw_data.strip()

        return ""
    except Exception as e:
        print(f"_serialize_mindmap error: {e}", flush=True)
        return ""


def create_note(payload: dict) -> int:
    """Ensure folder exists, insert a new note, and return its id."""
    try:
        title = (payload.get("title") or "").strip() or "Untitled Note"
        folder = ensure_folder(payload.get("subject", "General"), payload.get("unit", "Unit 1"))
        source_type = (payload.get("source_type") or "image").strip()
        source_ref = str(payload.get("source_ref") or "")
        exact_html = str(payload.get("exact_html") or "")
        exact_diagrams_json = _serialize_diagrams(payload)
        mindmap_html = str(payload.get("mindmap_html") or "")
        mindmap_json = _serialize_mindmap(payload)
        now = _now_iso()

        with _get_connection() as conn:
            cursor = conn.execute(
                """
                INSERT INTO notes (
                    title, subject, unit, source_type, source_ref,
                    exact_html, exact_diagrams_json, mindmap_html, mindmap_json,
                    created_at, updated_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    title,
                    folder["subject"],
                    folder["unit"],
                    source_type,
                    source_ref,
                    exact_html,
                    exact_diagrams_json,
                    mindmap_html,
                    mindmap_json,
                    now,
                    now,
                ),
            )
            conn.commit()
            return int(cursor.lastrowid)
    except Exception as e:
        traceback.print_exc()
        raise e


def update_note(note_id: int, payload: dict) -> bool:
    """Update an existing note's title, folder, HTML, visuals, and updated_at."""
    try:
        title = (payload.get("title") or "").strip() or "Untitled Note"
        folder = ensure_folder(payload.get("subject", "General"), payload.get("unit", "Unit 1"))
        source_type = (payload.get("source_type") or "image").strip()
        source_ref = str(payload.get("source_ref") or "")
        exact_html = str(payload.get("exact_html") or "")
        exact_diagrams_json = _serialize_diagrams(payload)
        mindmap_html = str(payload.get("mindmap_html") or "")
        mindmap_json = _serialize_mindmap(payload)
        now = _now_iso()

        with _get_connection() as conn:
            cursor = conn.execute(
                """
                UPDATE notes
                SET title = ?,
                    subject = ?,
                    unit = ?,
                    source_type = ?,
                    source_ref = ?,
                    exact_html = ?,
                    exact_diagrams_json = ?,
                    mindmap_html = ?,
                    mindmap_json = ?,
                    updated_at = ?
                WHERE id = ?
                """,
                (
                    title,
                    folder["subject"],
                    folder["unit"],
                    source_type,
                    source_ref,
                    exact_html,
                    exact_diagrams_json,
                    mindmap_html,
                    mindmap_json,
                    now,
                    note_id,
                ),
            )
            conn.commit()
            return cursor.rowcount > 0
    except Exception as e:
        traceback.print_exc()
        raise e


def list_notes(subject: str = None, unit: str = None, search_query: str = None) -> list:
    """List lightweight note metadata filtered by subject, unit, and search_query."""
    try:
        sql = """
            SELECT
                id, title, subject, unit, source_type, source_ref,
                created_at, updated_at
            FROM notes
            WHERE 1=1
        """
        params = []

        if subject and subject.strip():
            sql += " AND subject = ?"
            params.append(subject.strip())

        if unit and unit.strip():
            sql += " AND unit = ?"
            params.append(unit.strip())

        if search_query and search_query.strip():
            like_pattern = f"%{search_query.strip()}%"
            sql += (
                " AND (title LIKE ? OR subject LIKE ? OR unit LIKE ? "
                "OR exact_html LIKE ? OR mindmap_html LIKE ?)"
            )
            params.extend([like_pattern] * 5)

        sql += " ORDER BY updated_at DESC, id DESC"

        with _get_connection() as conn:
            rows = conn.execute(sql, tuple(params)).fetchall()
            return [dict(row) for row in rows]
    except Exception as e:
        traceback.print_exc()
        raise e


def get_note_by_id(note_id: int):
    """Return full note record with parsed exact_diagrams and mindmap_data."""
    try:
        with _get_connection() as conn:
            row = conn.execute("SELECT * FROM notes WHERE id = ?", (note_id,)).fetchone()
            if not row:
                return None

            note = dict(row)
            try:
                parsed_diagrams = json.loads(note.get("exact_diagrams_json") or "[]")
                note["exact_diagrams"] = parsed_diagrams if isinstance(parsed_diagrams, list) else []
            except Exception:
                note["exact_diagrams"] = []

            try:
                raw_mm = note.get("mindmap_json") or ""
                parsed_mm = json.loads(raw_mm) if raw_mm.strip() else None
                note["mindmap_data"] = parsed_mm if isinstance(parsed_mm, dict) else None
            except Exception:
                note["mindmap_data"] = None

            return note
    except Exception as e:
        traceback.print_exc()
        raise e


def delete_note(note_id: int) -> bool:
    """Delete a note by id."""
    try:
        with _get_connection() as conn:
            cursor = conn.execute("DELETE FROM notes WHERE id = ?", (note_id,))
            conn.commit()
            return cursor.rowcount > 0
    except Exception as e:
        traceback.print_exc()
        raise e
