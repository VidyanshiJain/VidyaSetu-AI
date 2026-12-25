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
                if "parent_id" not in folder_cols:
                    conn.execute("ALTER TABLE folders ADD COLUMN parent_id INTEGER DEFAULT NULL")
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
                if "is_partial" not in cols:
                    conn.execute("ALTER TABLE notes ADD COLUMN is_partial INTEGER DEFAULT 0")
                if "completed_chunks" not in cols:
                    conn.execute("ALTER TABLE notes ADD COLUMN completed_chunks INTEGER DEFAULT 0")
                if "total_chunks" not in cols:
                    conn.execute("ALTER TABLE notes ADD COLUMN total_chunks INTEGER DEFAULT 0")
            except Exception as mig_err:
                print(f"Notes table migration check error: {mig_err}", flush=True)
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS flashcards (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    note_id INTEGER NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
                    front TEXT NOT NULL,
                    back TEXT NOT NULL,
                    hint TEXT DEFAULT '',
                    difficulty TEXT DEFAULT 'medium',
                    created_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS revision_cheatsheets (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    note_id INTEGER NOT NULL UNIQUE REFERENCES notes(id) ON DELETE CASCADE,
                    html_content TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS recall_questions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    note_id INTEGER NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
                    question TEXT NOT NULL,
                    answer TEXT NOT NULL,
                    topic_tag TEXT DEFAULT '',
                    difficulty TEXT DEFAULT 'medium',
                    status TEXT DEFAULT 'pending',
                    created_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS note_summaries_mindmaps (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    note_id INTEGER NOT NULL UNIQUE REFERENCES notes(id) ON DELETE CASCADE,
                    summary_html TEXT NOT NULL,
                    mindmap_json TEXT NOT NULL,
                    truncated_input INTEGER DEFAULT 0,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )
                """
            )
            conn.commit()
    except Exception as e:
        traceback.print_exc()
        raise e


def ensure_folder(subject: str, unit: str, parent_id: int = None) -> dict:
    """Insert folder if it doesn't already exist and return folder record."""
    try:
        clean_subject = (subject or "").strip() or "General"
        clean_unit = (unit or "").strip() or "Unit 1"
        now = _now_iso()
        with _get_connection() as conn:
            if parent_id is not None:
                parent_row = conn.execute("SELECT id FROM folders WHERE id = ?", (int(parent_id),)).fetchone()
                if not parent_row:
                    raise ValueError(f"Parent folder {parent_id} not found.")
            conn.execute(
                """
                INSERT OR IGNORE INTO folders (subject, unit, parent_id, created_at)
                VALUES (?, ?, ?, ?)
                """,
                (clean_subject, clean_unit, parent_id, now),
            )
            conn.commit()
            row = conn.execute(
                "SELECT id, subject, unit, parent_id, created_at FROM folders WHERE subject = ? AND unit = ?",
                (clean_subject, clean_unit),
            ).fetchone()
            return dict(row) if row else {"subject": clean_subject, "unit": clean_unit, "parent_id": parent_id}
    except Exception as e:
        traceback.print_exc()
        raise e


def list_folders() -> list:
    """Return all folders with parent_id, display name, direct note_count, and child_count."""
    try:
        with _get_connection() as conn:
            rows = conn.execute(
                """
                SELECT
                    f.id,
                    f.subject,
                    f.unit,
                    f.parent_id,
                    f.created_at,
                    COUNT(DISTINCT n.id) AS note_count,
                    (SELECT COUNT(*) FROM folders c WHERE c.parent_id = f.id) AS child_count
                FROM folders f
                LEFT JOIN notes n
                    ON f.subject = n.subject AND f.unit = n.unit
                GROUP BY f.id, f.subject, f.unit, f.parent_id, f.created_at
                ORDER BY f.subject COLLATE NOCASE ASC, f.unit COLLATE NOCASE ASC
                """
            ).fetchall()
            result = []
            for row in rows:
                d = dict(row)
                if d.get("parent_id") is not None:
                    d["name"] = d["unit"]
                elif d.get("unit") == "__root__":
                    d["name"] = d["subject"]
                else:
                    d["name"] = f"{d['subject']} / {d['unit']}"
                result.append(d)
            return result
    except Exception as e:
        traceback.print_exc()
        raise e


def update_folder(folder_id: int, name: str = None, subject: str = None, unit: str = None, parent_id: int = None, update_parent: bool = False) -> dict:
    """Rename or reparent a folder safely, preventing circular parenting and syncing note references."""
    try:
        with _get_connection() as conn:
            existing = conn.execute("SELECT * FROM folders WHERE id = ?", (folder_id,)).fetchone()
            if not existing:
                return None

            old_subject = existing["subject"]
            old_unit = existing["unit"]
            new_parent_id = parent_id if update_parent else existing["parent_id"]

            if new_parent_id is not None:
                if int(new_parent_id) == int(folder_id):
                    raise ValueError("A folder cannot be moved into itself.")
                # Check for circular ancestry
                visited = {int(folder_id)}
                curr = int(new_parent_id)
                while curr is not None:
                    if curr in visited:
                        raise ValueError("Circular folder nesting is not allowed.")
                    visited.add(curr)
                    p_row = conn.execute("SELECT parent_id FROM folders WHERE id = ?", (curr,)).fetchone()
                    if not p_row:
                        raise ValueError(f"Parent folder {curr} does not exist.")
                    curr = p_row["parent_id"]

            clean_name = (name or "").strip()
            new_subject = (subject or "").strip() or old_subject
            new_unit = (unit or "").strip() or old_unit

            if clean_name:
                if new_parent_id is not None:
                    new_unit = clean_name
                elif "/" in clean_name:
                    parts = [p.strip() for p in clean_name.split("/", 1)]
                    new_subject = parts[0] or old_subject
                    new_unit = parts[1] or old_unit
                else:
                    new_unit = clean_name

            conn.execute(
                "UPDATE folders SET subject = ?, unit = ?, parent_id = ? WHERE id = ?",
                (new_subject, new_unit, new_parent_id, folder_id),
            )
            if new_subject != old_subject or new_unit != old_unit:
                conn.execute(
                    "UPDATE notes SET subject = ?, unit = ? WHERE subject = ? AND unit = ?",
                    (new_subject, new_unit, old_subject, old_unit),
                )
            conn.commit()
            updated_row = conn.execute("SELECT id, subject, unit, parent_id, created_at FROM folders WHERE id = ?", (folder_id,)).fetchone()
            return dict(updated_row) if updated_row else None
    except ValueError:
        raise
    except Exception as e:
        traceback.print_exc()
        raise e


def _is_folder_empty_conn(conn: sqlite3.Connection, folder_id: int) -> tuple[bool, str]:
    row = conn.execute("SELECT id, subject, unit FROM folders WHERE id = ?", (folder_id,)).fetchone()
    if not row:
        return False, "Folder not found"
    note_cnt = conn.execute(
        "SELECT COUNT(*) FROM notes WHERE subject = ? AND unit = ?",
        (row["subject"], row["unit"]),
    ).fetchone()[0]
    if note_cnt > 0:
        return False, f"Folder contains {note_cnt} note(s)"
    child_cnt = conn.execute(
        "SELECT COUNT(*) FROM folders WHERE parent_id = ?",
        (folder_id,),
    ).fetchone()[0]
    if child_cnt > 0:
        return False, f"Folder contains {child_cnt} subfolder(s)"
    return True, ""


def list_empty_folders() -> list:
    """Return all currently empty leaf folders (0 direct notes and 0 child subfolders)."""
    try:
        all_folders = list_folders()
        return [
            {
                "id": f["id"],
                "name": f["name"],
                "subject": f["subject"],
                "unit": f["unit"],
                "parent_id": f["parent_id"],
            }
            for f in all_folders
            if int(f.get("note_count") or 0) == 0 and int(f.get("child_count") or 0) == 0
        ]
    except Exception as e:
        traceback.print_exc()
        raise e


def delete_folder_if_empty(folder_id: int) -> dict:
    """Delete a single folder only if it has 0 direct notes and 0 child subfolders."""
    try:
        with _get_connection() as conn:
            is_empty, reason = _is_folder_empty_conn(conn, folder_id)
            if not is_empty:
                raise ValueError(f"Cannot delete folder: {reason}.")
            conn.execute("DELETE FROM folders WHERE id = ?", (folder_id,))
            conn.commit()
            return {"deleted": True, "id": folder_id}
    except ValueError:
        raise
    except Exception as e:
        traceback.print_exc()
        raise e


def cleanup_empty_folders(folder_ids: list) -> dict:
    """Re-verify each folder is empty inside a transaction and delete only verified empty folders."""
    try:
        deleted_ids = []
        skipped = []
        with _get_connection() as conn:
            for fid in folder_ids or []:
                try:
                    fid_int = int(fid)
                    is_empty, reason = _is_folder_empty_conn(conn, fid_int)
                    if is_empty:
                        conn.execute("DELETE FROM folders WHERE id = ?", (fid_int,))
                        deleted_ids.append(fid_int)
                    else:
                        skipped.append({"id": fid_int, "reason": reason})
                except Exception as item_err:
                    skipped.append({"id": fid, "reason": str(item_err)})
            conn.commit()
        return {"deleted_ids": deleted_ids, "skipped": skipped}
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
        is_partial = 1 if payload.get("is_partial") else 0
        completed_chunks = int(payload.get("completed_chunks") or 0)
        total_chunks = int(payload.get("total_chunks") or 0)
        now = _now_iso()

        with _get_connection() as conn:
            cursor = conn.execute(
                """
                INSERT INTO notes (
                    title, subject, unit, source_type, source_ref,
                    exact_html, exact_diagrams_json, mindmap_html, mindmap_json,
                    is_partial, completed_chunks, total_chunks,
                    created_at, updated_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
                    is_partial,
                    completed_chunks,
                    total_chunks,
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
        is_partial = 1 if payload.get("is_partial") else 0
        completed_chunks = int(payload.get("completed_chunks") or 0)
        total_chunks = int(payload.get("total_chunks") or 0)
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
                    is_partial = ?,
                    completed_chunks = ?,
                    total_chunks = ?,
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
                    is_partial,
                    completed_chunks,
                    total_chunks,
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
                is_partial, completed_chunks, total_chunks,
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

            note["is_partial"] = bool(note.get("is_partial", 0))
            note["completed_chunks"] = int(note.get("completed_chunks") or 0)
            note["total_chunks"] = int(note.get("total_chunks") or 0)

            return note
    except Exception as e:
        traceback.print_exc()
        raise e


def find_latest_note_by_source(source_type: str, source_ref: str):
    """Return the most recently updated note matching a non-empty source_ref and source_type."""
    try:
        clean_ref = (source_ref or "").strip()
        clean_type = (source_type or "").strip().lower()
        if not clean_ref:
            return None
        with _get_connection() as conn:
            if clean_type:
                row = conn.execute(
                    """
                    SELECT id, title, subject, unit, source_type, source_ref, created_at, updated_at
                    FROM notes
                    WHERE LOWER(source_type) = ? AND source_ref = ?
                    ORDER BY updated_at DESC, id DESC
                    LIMIT 1
                    """,
                    (clean_type, clean_ref),
                ).fetchone()
            else:
                row = conn.execute(
                    """
                    SELECT id, title, subject, unit, source_type, source_ref, created_at, updated_at
                    FROM notes
                    WHERE source_ref = ?
                    ORDER BY updated_at DESC, id DESC
                    LIMIT 1
                    """,
                    (clean_ref,),
                ).fetchone()
            return dict(row) if row else None
    except Exception as e:
        traceback.print_exc()
        raise e


def delete_note(note_id: int) -> dict:
    """Delete a note and its associated Phase 6 records; report if its folder became empty."""
    try:
        with _get_connection() as conn:
            note_row = conn.execute("SELECT subject, unit FROM notes WHERE id = ?", (note_id,)).fetchone()
            if not note_row:
                return {"deleted": False, "emptied_folder": None}

            conn.execute("DELETE FROM flashcards WHERE note_id = ?", (note_id,))
            conn.execute("DELETE FROM revision_cheatsheets WHERE note_id = ?", (note_id,))
            conn.execute("DELETE FROM recall_questions WHERE note_id = ?", (note_id,))
            conn.execute("DELETE FROM note_summaries_mindmaps WHERE note_id = ?", (note_id,))
            cursor = conn.execute("DELETE FROM notes WHERE id = ?", (note_id,))

            emptied_folder = None
            if cursor.rowcount > 0:
                f_row = conn.execute(
                    "SELECT id, subject, unit, parent_id FROM folders WHERE subject = ? AND unit = ?",
                    (note_row["subject"], note_row["unit"]),
                ).fetchone()
                if f_row:
                    is_empty, _ = _is_folder_empty_conn(conn, f_row["id"])
                    if is_empty:
                        fname = f_row["unit"] if f_row["parent_id"] is not None else f"{f_row['subject']} / {f_row['unit']}"
                        emptied_folder = {
                            "id": f_row["id"],
                            "name": fname,
                            "subject": f_row["subject"],
                            "unit": f_row["unit"],
                            "parent_id": f_row["parent_id"],
                        }

            conn.commit()
            return {"deleted": cursor.rowcount > 0, "emptied_folder": emptied_folder}
    except Exception as e:
        traceback.print_exc()
        raise e


# ================= PHASE 6: ACTIVE REVISION TOOLKIT CRUD =================
def _compute_revision_stats(flashcards: list, recall_questions: list) -> dict:
    try:
        got_it = sum(1 for q in recall_questions if q.get("status") == "got_it")
        review_again = sum(1 for q in recall_questions if q.get("status") == "review_again")
        pending = sum(1 for q in recall_questions if q.get("status") not in {"got_it", "review_again"})
        return {
            "total_cards": len(flashcards),
            "total_questions": len(recall_questions),
            "got_it_count": got_it,
            "review_again_count": review_again,
            "pending_count": pending,
        }
    except Exception as e:
        print(f"_compute_revision_stats error: {e}", flush=True)
        return {
            "total_cards": 0,
            "total_questions": 0,
            "got_it_count": 0,
            "review_again_count": 0,
            "pending_count": 0,
        }


def get_note_revision(note_id: int) -> dict:
    """Return saved flashcards, cheatsheet, recall_questions, and computed stats for a note."""
    try:
        with _get_connection() as conn:
            fc_rows = conn.execute(
                "SELECT id, note_id, front, back, hint, difficulty, created_at FROM flashcards WHERE note_id = ? ORDER BY id ASC",
                (note_id,),
            ).fetchall()
            cs_row = conn.execute(
                "SELECT id, note_id, html_content, created_at, updated_at FROM revision_cheatsheets WHERE note_id = ?",
                (note_id,),
            ).fetchone()
            qa_rows = conn.execute(
                "SELECT id, note_id, question, answer, topic_tag, difficulty, status, created_at FROM recall_questions WHERE note_id = ? ORDER BY id ASC",
                (note_id,),
            ).fetchall()
            sm_row = conn.execute(
                "SELECT id, note_id, summary_html, mindmap_json, truncated_input, created_at, updated_at FROM note_summaries_mindmaps WHERE note_id = ?",
                (note_id,),
            ).fetchone()

            flashcards = [dict(r) for r in fc_rows]
            cheatsheet = dict(cs_row) if cs_row else None
            recall_questions = [dict(r) for r in qa_rows]
            summary_mindmap = None
            if sm_row:
                sm_dict = dict(sm_row)
                try:
                    parsed_mm = json.loads(sm_dict.get("mindmap_json") or "{}")
                except Exception:
                    parsed_mm = {}
                summary_mindmap = {
                    "id": sm_dict["id"],
                    "note_id": sm_dict["note_id"],
                    "summary_html": sm_dict["summary_html"],
                    "mindmap": parsed_mm if isinstance(parsed_mm, dict) else {},
                    "truncated_input": bool(sm_dict.get("truncated_input", 0)),
                    "created_at": sm_dict["created_at"],
                    "updated_at": sm_dict["updated_at"],
                }

            return {
                "flashcards": flashcards,
                "cheatsheet": cheatsheet,
                "recall_questions": recall_questions,
                "summary_mindmap": summary_mindmap,
                "stats": _compute_revision_stats(flashcards, recall_questions),
            }
    except Exception as e:
        traceback.print_exc()
        raise e


def replace_flashcards(note_id: int, cards: list) -> list:
    """Replace all flashcards for a note inside a single transaction and return inserted rows."""
    try:
        now = _now_iso()
        valid_diffs = {"easy", "medium", "hard"}
        with _get_connection() as conn:
            conn.execute("DELETE FROM flashcards WHERE note_id = ?", (note_id,))
            for c in cards or []:
                front = str(c.get("front") or "").strip()
                back = str(c.get("back") or "").strip()
                if not front or not back:
                    continue
                hint = str(c.get("hint") or "").strip()
                diff = str(c.get("difficulty") or "medium").strip().lower()
                if diff not in valid_diffs:
                    diff = "medium"
                conn.execute(
                    """
                    INSERT INTO flashcards (note_id, front, back, hint, difficulty, created_at)
                    VALUES (?, ?, ?, ?, ?, ?)
                    """,
                    (note_id, front, back, hint, diff, now),
                )
            conn.commit()
            rows = conn.execute(
                "SELECT id, note_id, front, back, hint, difficulty, created_at FROM flashcards WHERE note_id = ? ORDER BY id ASC",
                (note_id,),
            ).fetchall()
            return [dict(r) for r in rows]
    except Exception as e:
        traceback.print_exc()
        raise e


def add_flashcard(note_id: int, front: str, back: str, hint: str = "", difficulty: str = "medium") -> dict:
    """Insert a single custom flashcard for a note and return it."""
    try:
        clean_front = (front or "").strip()
        clean_back = (back or "").strip()
        if not clean_front or not clean_back:
            raise ValueError("Flashcard front and back cannot be empty.")
        clean_hint = (hint or "").strip()
        diff = (difficulty or "medium").strip().lower()
        if diff not in {"easy", "medium", "hard"}:
            diff = "medium"
        now = _now_iso()

        with _get_connection() as conn:
            cursor = conn.execute(
                """
                INSERT INTO flashcards (note_id, front, back, hint, difficulty, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (note_id, clean_front, clean_back, clean_hint, diff, now),
            )
            conn.commit()
            row = conn.execute(
                "SELECT id, note_id, front, back, hint, difficulty, created_at FROM flashcards WHERE id = ?",
                (int(cursor.lastrowid),),
            ).fetchone()
            return dict(row)
    except Exception as e:
        traceback.print_exc()
        raise e


def delete_flashcard(card_id: int) -> bool:
    """Delete a single flashcard by id."""
    try:
        with _get_connection() as conn:
            cursor = conn.execute("DELETE FROM flashcards WHERE id = ?", (card_id,))
            conn.commit()
            return cursor.rowcount > 0
    except Exception as e:
        traceback.print_exc()
        raise e


def upsert_cheatsheet(note_id: int, html_content: str) -> dict:
    """Insert or update the revision cheatsheet for a note."""
    try:
        clean_html = str(html_content or "").strip()
        if not clean_html:
            raise ValueError("Cheatsheet HTML content cannot be empty.")
        now = _now_iso()

        with _get_connection() as conn:
            existing = conn.execute(
                "SELECT id, created_at FROM revision_cheatsheets WHERE note_id = ?",
                (note_id,),
            ).fetchone()
            if existing:
                conn.execute(
                    "UPDATE revision_cheatsheets SET html_content = ?, updated_at = ? WHERE note_id = ?",
                    (clean_html, now, note_id),
                )
            else:
                conn.execute(
                    """
                    INSERT INTO revision_cheatsheets (note_id, html_content, created_at, updated_at)
                    VALUES (?, ?, ?, ?)
                    """,
                    (note_id, clean_html, now, now),
                )
            conn.commit()
            row = conn.execute(
                "SELECT id, note_id, html_content, created_at, updated_at FROM revision_cheatsheets WHERE note_id = ?",
                (note_id,),
            ).fetchone()
            return dict(row)
    except Exception as e:
        traceback.print_exc()
        raise e


def replace_recall_questions(note_id: int, questions: list) -> list:
    """Replace all recall questions for a note inside a single transaction."""
    try:
        now = _now_iso()
        valid_diffs = {"easy", "medium", "hard"}
        with _get_connection() as conn:
            conn.execute("DELETE FROM recall_questions WHERE note_id = ?", (note_id,))
            for q in questions or []:
                q_text = str(q.get("question") or "").strip()
                a_text = str(q.get("answer") or "").strip()
                if not q_text or not a_text:
                    continue
                topic = str(q.get("topic_tag") or "").strip()
                diff = str(q.get("difficulty") or "medium").strip().lower()
                if diff not in valid_diffs:
                    diff = "medium"
                conn.execute(
                    """
                    INSERT INTO recall_questions (note_id, question, answer, topic_tag, difficulty, status, created_at)
                    VALUES (?, ?, ?, ?, ?, 'pending', ?)
                    """,
                    (note_id, q_text, a_text, topic, diff, now),
                )
            conn.commit()
            rows = conn.execute(
                "SELECT id, note_id, question, answer, topic_tag, difficulty, status, created_at FROM recall_questions WHERE note_id = ? ORDER BY id ASC",
                (note_id,),
            ).fetchall()
            return [dict(r) for r in rows]
    except Exception as e:
        traceback.print_exc()
        raise e


def update_recall_question_status(qa_id: int, status: str) -> dict:
    """Update recall question status ('pending' | 'got_it' | 'review_again') and return updated row."""
    try:
        clean_status = (status or "").strip().lower()
        if clean_status not in {"pending", "got_it", "review_again"}:
            raise ValueError("Invalid recall status. Must be 'pending', 'got_it', or 'review_again'.")
        with _get_connection() as conn:
            cursor = conn.execute(
                "UPDATE recall_questions SET status = ? WHERE id = ?",
                (clean_status, qa_id),
            )
            conn.commit()
            if cursor.rowcount == 0:
                return None
            row = conn.execute(
                "SELECT id, note_id, question, answer, topic_tag, difficulty, status, created_at FROM recall_questions WHERE id = ?",
                (qa_id,),
            ).fetchone()
            return dict(row) if row else None
    except Exception as e:
        traceback.print_exc()
        raise e


def upsert_summary_mindmap(
    note_id: int,
    summary_html: str,
    mindmap: dict,
    truncated_input: bool = False,
) -> dict:
    """Insert or update the summary & mindmap record for a note."""
    try:
        clean_html = str(summary_html or "").strip()
        if not clean_html:
            raise ValueError("Summary HTML content cannot be empty.")
        mm_json = json.dumps(mindmap if isinstance(mindmap, dict) else {})
        trunc_int = 1 if truncated_input else 0
        now = _now_iso()

        with _get_connection() as conn:
            existing = conn.execute(
                "SELECT id FROM note_summaries_mindmaps WHERE note_id = ?",
                (note_id,),
            ).fetchone()
            if existing:
                conn.execute(
                    """
                    UPDATE note_summaries_mindmaps
                    SET summary_html = ?, mindmap_json = ?, truncated_input = ?, updated_at = ?
                    WHERE note_id = ?
                    """,
                    (clean_html, mm_json, trunc_int, now, note_id),
                )
            else:
                conn.execute(
                    """
                    INSERT INTO note_summaries_mindmaps (
                        note_id, summary_html, mindmap_json, truncated_input, created_at, updated_at
                    )
                    VALUES (?, ?, ?, ?, ?, ?)
                    """,
                    (note_id, clean_html, mm_json, trunc_int, now, now),
                )
            conn.commit()
            row = conn.execute(
                "SELECT id, note_id, summary_html, mindmap_json, truncated_input, created_at, updated_at FROM note_summaries_mindmaps WHERE note_id = ?",
                (note_id,),
            ).fetchone()
            sm_dict = dict(row)
            return {
                "id": sm_dict["id"],
                "note_id": sm_dict["note_id"],
                "summary_html": sm_dict["summary_html"],
                "mindmap": json.loads(sm_dict["mindmap_json"] or "{}"),
                "truncated_input": bool(sm_dict.get("truncated_input", 0)),
                "created_at": sm_dict["created_at"],
                "updated_at": sm_dict["updated_at"],
            }
    except Exception as e:
        traceback.print_exc()
        raise e
