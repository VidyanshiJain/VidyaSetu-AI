import json
import os
import sqlite3
import traceback
from datetime import datetime, timezone
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "vidyasetuai.db"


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
    """Create database tables, columns, and indexes if they do not exist."""
    try:
        with _get_connection() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS folders (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    subject TEXT NOT NULL,
                    unit TEXT NOT NULL,
                    user_id INTEGER NOT NULL DEFAULT 1,
                    created_at TEXT NOT NULL,
                    UNIQUE(user_id, subject, unit)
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
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS quizzes (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    title TEXT NOT NULL,
                    scope_type TEXT NOT NULL,
                    note_id INTEGER DEFAULT NULL,
                    folder_id INTEGER DEFAULT NULL,
                    subject TEXT DEFAULT NULL,
                    difficulty TEXT NOT NULL DEFAULT 'mixed',
                    num_questions INTEGER NOT NULL,
                    time_limit_seconds INTEGER NOT NULL DEFAULT 0,
                    questions_json TEXT NOT NULL,
                    note_ids_json TEXT DEFAULT NULL,
                    created_at TEXT NOT NULL
                )
                """
            )
            try:
                q_cols = {
                    row["name"]
                    for row in conn.execute("PRAGMA table_info(quizzes)").fetchall()
                }
                if "note_ids_json" not in q_cols:
                    conn.execute("ALTER TABLE quizzes ADD COLUMN note_ids_json TEXT DEFAULT NULL")
            except Exception as q_mig_err:
                print(f"Quizzes table migration check error: {q_mig_err}", flush=True)
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS quiz_attempts (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    quiz_id INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
                    answers_json TEXT NOT NULL,
                    score INTEGER NOT NULL,
                    total_questions INTEGER NOT NULL,
                    percentage REAL NOT NULL,
                    time_taken_seconds INTEGER NOT NULL DEFAULT 0,
                    timed_out INTEGER NOT NULL DEFAULT 0,
                    submitted_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    full_name TEXT NOT NULL,
                    email TEXT UNIQUE NOT NULL,
                    password_hash TEXT NOT NULL,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS user_sessions (
                    token_hash TEXT PRIMARY KEY,
                    user_id INTEGER NOT NULL,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                    expires_at TEXT NOT NULL,
                    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS sample_papers (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    title TEXT NOT NULL,
                    subject TEXT DEFAULT '',
                    source_mode TEXT NOT NULL,
                    source_filenames_json TEXT DEFAULT '[]',
                    note_ids_json TEXT DEFAULT '[]',
                    pattern_summary TEXT DEFAULT '',
                    total_marks INTEGER NOT NULL,
                    duration_minutes INTEGER NOT NULL,
                    include_answer_key INTEGER NOT NULL DEFAULT 1,
                    paper_json TEXT NOT NULL,
                    answer_key_json TEXT NOT NULL,
                    user_id INTEGER DEFAULT NULL,
                    created_at TEXT NOT NULL
                )
                """
            )
            for tbl_name in (
                "folders",
                "notes",
                "quizzes",
                "quiz_attempts",
                "sample_papers",
                "flashcards",
                "revision_cheatsheets",
                "recall_questions",
                "note_summaries_mindmaps",
            ):
                try:
                    t_cols = {
                        row["name"]
                        for row in conn.execute(f"PRAGMA table_info({tbl_name})").fetchall()
                    }
                    if "user_id" not in t_cols:
                        conn.execute(f"ALTER TABLE {tbl_name} ADD COLUMN user_id INTEGER DEFAULT NULL")
                except Exception as uid_mig_err:
                    print(f"user_id migration check warning ({tbl_name}): {uid_mig_err}", flush=True)
            conn.commit()
    except Exception as e:
        traceback.print_exc()
        raise e


def ensure_folder(subject: str, unit: str, parent_id: int = None, user_id: int = None) -> dict:
    """Insert folder if it doesn't already exist for user_id and return folder record."""
    try:
        clean_subject = (subject or "").strip() or "General"
        clean_unit = (unit or "").strip() or "Unit 1"
        now = _now_iso()
        with _get_connection() as conn:
            if parent_id is not None:
                if user_id is not None:
                    parent_row = conn.execute(
                        "SELECT id FROM folders WHERE id = ? AND user_id = ?",
                        (int(parent_id), int(user_id)),
                    ).fetchone()
                else:
                    parent_row = conn.execute("SELECT id FROM folders WHERE id = ?", (int(parent_id),)).fetchone()
                if not parent_row:
                    raise ValueError(f"Parent folder {parent_id} not found.")

            if user_id is not None:
                existing = conn.execute(
                    "SELECT id, subject, unit, parent_id, user_id, created_at FROM folders WHERE subject = ? AND unit = ? AND user_id = ?",
                    (clean_subject, clean_unit, int(user_id)),
                ).fetchone()
                if existing:
                    return dict(existing)

            try:
                if user_id is not None:
                    conn.execute(
                        """
                        INSERT INTO folders (subject, unit, parent_id, user_id, created_at)
                        VALUES (?, ?, ?, ?, ?)
                        """,
                        (clean_subject, clean_unit, parent_id, int(user_id), now),
                    )
                else:
                    conn.execute(
                        """
                        INSERT OR IGNORE INTO folders (subject, unit, parent_id, created_at)
                        VALUES (?, ?, ?, ?)
                        """,
                        (clean_subject, clean_unit, parent_id, now),
                    )
                conn.commit()
            except sqlite3.IntegrityError:
                pass

            if user_id is not None:
                row = conn.execute(
                    "SELECT id, subject, unit, parent_id, user_id, created_at FROM folders WHERE subject = ? AND unit = ? AND user_id = ?",
                    (clean_subject, clean_unit, int(user_id)),
                ).fetchone()
            else:
                row = conn.execute(
                    "SELECT id, subject, unit, parent_id, created_at FROM folders WHERE subject = ? AND unit = ?",
                    (clean_subject, clean_unit),
                ).fetchone()
            return dict(row) if row else {"subject": clean_subject, "unit": clean_unit, "parent_id": parent_id}
    except Exception as e:
        traceback.print_exc()
        raise e


def list_folders(user_id: int = None) -> list:
    """Return folders scoped to user_id with parent_id, display name, direct note_count, and child_count."""
    try:
        with _get_connection() as conn:
            if user_id is not None:
                rows = conn.execute(
                    """
                    SELECT
                        f.id,
                        f.subject,
                        f.unit,
                        f.parent_id,
                        f.created_at,
                        COUNT(DISTINCT n.id) AS note_count,
                        (SELECT COUNT(*) FROM folders c WHERE c.parent_id = f.id AND c.user_id = f.user_id) AS child_count
                    FROM folders f
                    LEFT JOIN notes n
                        ON f.subject = n.subject AND f.unit = n.unit AND n.user_id = f.user_id
                    WHERE f.user_id = ?
                    GROUP BY f.id, f.subject, f.unit, f.parent_id, f.created_at
                    ORDER BY f.subject COLLATE NOCASE ASC, f.unit COLLATE NOCASE ASC
                    """,
                    (int(user_id),),
                ).fetchall()
            else:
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


def update_folder(folder_id: int, name: str = None, subject: str = None, unit: str = None, parent_id: int = None, update_parent: bool = False, user_id: int = None) -> dict:
    """Rename or reparent a folder safely, preventing circular parenting and syncing note references."""
    try:
        with _get_connection() as conn:
            if user_id is not None:
                existing = conn.execute("SELECT * FROM folders WHERE id = ? AND user_id = ?", (folder_id, int(user_id))).fetchone()
            else:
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
                    if user_id is not None:
                        p_row = conn.execute("SELECT parent_id FROM folders WHERE id = ? AND user_id = ?", (curr, int(user_id))).fetchone()
                    else:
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
                if user_id is not None:
                    conn.execute(
                        "UPDATE notes SET subject = ?, unit = ? WHERE subject = ? AND unit = ? AND user_id = ?",
                        (new_subject, new_unit, old_subject, old_unit, int(user_id)),
                    )
                else:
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


def _is_folder_empty_conn(conn: sqlite3.Connection, folder_id: int, user_id: int = None) -> tuple[bool, str]:
    if user_id is not None:
        row = conn.execute("SELECT id, subject, unit FROM folders WHERE id = ? AND user_id = ?", (folder_id, int(user_id))).fetchone()
    else:
        row = conn.execute("SELECT id, subject, unit FROM folders WHERE id = ?", (folder_id,)).fetchone()
    if not row:
        return False, "Folder not found"
    if user_id is not None:
        note_cnt = conn.execute(
            "SELECT COUNT(*) FROM notes WHERE subject = ? AND unit = ? AND user_id = ?",
            (row["subject"], row["unit"], int(user_id)),
        ).fetchone()[0]
    else:
        note_cnt = conn.execute(
            "SELECT COUNT(*) FROM notes WHERE subject = ? AND unit = ?",
            (row["subject"], row["unit"]),
        ).fetchone()[0]
    if note_cnt > 0:
        return False, f"Folder contains {note_cnt} note(s)"
    if user_id is not None:
        child_cnt = conn.execute(
            "SELECT COUNT(*) FROM folders WHERE parent_id = ? AND user_id = ?",
            (folder_id, int(user_id)),
        ).fetchone()[0]
    else:
        child_cnt = conn.execute(
            "SELECT COUNT(*) FROM folders WHERE parent_id = ?",
            (folder_id,),
        ).fetchone()[0]
    if child_cnt > 0:
        return False, f"Folder contains {child_cnt} subfolder(s)"
    return True, ""


def list_empty_folders(user_id: int = None) -> list:
    """Return all currently empty leaf folders (0 direct notes and 0 child subfolders)."""
    try:
        all_folders = list_folders(user_id=user_id)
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


def delete_folder_if_empty(folder_id: int, user_id: int = None) -> dict:
    """Delete a single folder only if it has 0 direct notes and 0 child subfolders."""
    try:
        with _get_connection() as conn:
            is_empty, reason = _is_folder_empty_conn(conn, folder_id, user_id=user_id)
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


def cleanup_empty_folders(folder_ids: list, user_id: int = None) -> dict:
    """Re-verify each folder is empty inside a transaction and delete only verified empty folders."""
    try:
        deleted_ids = []
        skipped = []
        with _get_connection() as conn:
            for fid in folder_ids or []:
                try:
                    fid_int = int(fid)
                    is_empty, reason = _is_folder_empty_conn(conn, fid_int, user_id=user_id)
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


def create_note(payload: dict, user_id: int = None) -> int:
    """Ensure folder exists, insert a new note, and return its id."""
    try:
        eff_uid = int(user_id) if user_id is not None else int(payload.get("user_id") or 1)
        title = (payload.get("title") or "").strip() or "Untitled Note"
        folder = ensure_folder(payload.get("subject", "General"), payload.get("unit", "Unit 1"), user_id=eff_uid)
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
                    is_partial, completed_chunks, total_chunks, user_id,
                    created_at, updated_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
                    eff_uid,
                    now,
                    now,
                ),
            )
            conn.commit()
            return int(cursor.lastrowid)
    except Exception as e:
        traceback.print_exc()
        raise e


def update_note(note_id: int, payload: dict, user_id: int = None) -> bool:
    """Update an existing note's title, folder, HTML, visuals, and updated_at."""
    try:
        title = (payload.get("title") or "").strip() or "Untitled Note"
        folder = ensure_folder(payload.get("subject", "General"), payload.get("unit", "Unit 1"), user_id=user_id)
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
            if user_id is not None:
                cursor = conn.execute(
                    """
                    UPDATE notes
                    SET title = ?, subject = ?, unit = ?, source_type = ?, source_ref = ?,
                        exact_html = ?, exact_diagrams_json = ?, mindmap_html = ?, mindmap_json = ?,
                        is_partial = ?, completed_chunks = ?, total_chunks = ?, updated_at = ?
                    WHERE id = ? AND user_id = ?
                    """,
                    (
                        title, folder["subject"], folder["unit"], source_type, source_ref,
                        exact_html, exact_diagrams_json, mindmap_html, mindmap_json,
                        is_partial, completed_chunks, total_chunks, now, note_id, int(user_id),
                    ),
                )
            else:
                cursor = conn.execute(
                    """
                    UPDATE notes
                    SET title = ?, subject = ?, unit = ?, source_type = ?, source_ref = ?,
                        exact_html = ?, exact_diagrams_json = ?, mindmap_html = ?, mindmap_json = ?,
                        is_partial = ?, completed_chunks = ?, total_chunks = ?, updated_at = ?
                    WHERE id = ?
                    """,
                    (
                        title, folder["subject"], folder["unit"], source_type, source_ref,
                        exact_html, exact_diagrams_json, mindmap_html, mindmap_json,
                        is_partial, completed_chunks, total_chunks, now, note_id,
                    ),
                )
            conn.commit()
            return cursor.rowcount > 0
    except Exception as e:
        traceback.print_exc()
        raise e


def list_notes(subject: str = None, unit: str = None, search_query: str = None, user_id: int = None) -> list:
    """List lightweight note metadata filtered by user_id, subject, unit, and search_query."""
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

        if user_id is not None:
            sql += " AND user_id = ?"
            params.append(int(user_id))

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


def get_note_by_id(note_id: int, user_id: int = None):
    """Return full note record with parsed exact_diagrams and mindmap_data."""
    try:
        with _get_connection() as conn:
            if user_id is not None:
                row = conn.execute("SELECT * FROM notes WHERE id = ? AND user_id = ?", (note_id, int(user_id))).fetchone()
            else:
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


def find_latest_note_by_source(source_type: str, source_ref: str, user_id: int = None):
    """Return the most recently updated note matching a non-empty source_ref and source_type."""
    try:
        clean_ref = (source_ref or "").strip()
        clean_type = (source_type or "").strip().lower()
        if not clean_ref:
            return None
        with _get_connection() as conn:
            uid_clause = " AND user_id = ?" if user_id is not None else ""
            if clean_type:
                params = (clean_type, clean_ref, int(user_id)) if user_id is not None else (clean_type, clean_ref)
                row = conn.execute(
                    f"""
                    SELECT id, title, subject, unit, source_type, source_ref, created_at, updated_at
                    FROM notes
                    WHERE LOWER(source_type) = ? AND source_ref = ?{uid_clause}
                    ORDER BY updated_at DESC, id DESC
                    LIMIT 1
                    """,
                    params,
                ).fetchone()
            else:
                params = (clean_ref, int(user_id)) if user_id is not None else (clean_ref,)
                row = conn.execute(
                    f"""
                    SELECT id, title, subject, unit, source_type, source_ref, created_at, updated_at
                    FROM notes
                    WHERE source_ref = ?{uid_clause}
                    ORDER BY updated_at DESC, id DESC
                    LIMIT 1
                    """,
                    params,
                ).fetchone()
            return dict(row) if row else None
    except Exception as e:
        traceback.print_exc()
        raise e


def delete_note(note_id: int, user_id: int = None) -> dict:
    """Delete a note and its associated Phase 6 records; report if its folder became empty."""
    try:
        with _get_connection() as conn:
            if user_id is not None:
                note_row = conn.execute("SELECT subject, unit FROM notes WHERE id = ? AND user_id = ?", (note_id, int(user_id))).fetchone()
            else:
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
                if user_id is not None:
                    f_row = conn.execute(
                        "SELECT id, subject, unit, parent_id FROM folders WHERE subject = ? AND unit = ? AND user_id = ?",
                        (note_row["subject"], note_row["unit"], int(user_id)),
                    ).fetchone()
                else:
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



# ================= PHASE 7A: TIMED MCQ QUIZZES CRUD =================
def get_scope_notes_for_quiz(
    scope_type: str,
    note_id: int = None,
    folder_id: int = None,
    subject: str = None,
    note_ids: list[int] = None,
    user_id: int = None,
) -> tuple[str, list[dict]]:
    """Collect notes for 'selected', 'note', 'folder' (including recursive subfolders), or 'subject' scope."""
    try:
        clean_scope = (scope_type or "").strip().lower()
        uid_clause = " AND user_id = ?" if user_id is not None else ""
        with _get_connection() as conn:
            if clean_scope == "selected":
                clean_ids = []
                for nid in (note_ids or []):
                    try:
                        val = int(nid)
                        if val > 0 and val not in clean_ids:
                            clean_ids.append(val)
                    except Exception:
                        continue
                if not clean_ids:
                    raise ValueError("Please select at least one note.")
                placeholders = ",".join("?" for _ in clean_ids)
                params = tuple(clean_ids) + ((int(user_id),) if user_id is not None else ())
                rows = conn.execute(
                    f"SELECT * FROM notes WHERE id IN ({placeholders}){uid_clause} ORDER BY updated_at DESC, id DESC",
                    params,
                ).fetchall()
                matched = [dict(r) for r in rows]
                if not matched:
                    raise ValueError("None of the selected notes were found.")
                if len(matched) == 1:
                    default_title = f"{matched[0].get('title') or 'Note'} Quiz"
                else:
                    default_title = f"{len(matched)} Selected Notes Quiz"
                return default_title, matched

            if clean_scope == "note":
                if not note_id:
                    raise ValueError("note_id is required for 'note' quiz scope.")
                params = (int(note_id), int(user_id)) if user_id is not None else (int(note_id),)
                row = conn.execute(f"SELECT * FROM notes WHERE id = ?{uid_clause}", params).fetchone()
                if not row:
                    raise ValueError(f"Note {note_id} not found.")
                n = dict(row)
                return str(n.get("title") or "Note Quiz"), [n]

            if clean_scope == "folder":
                if not folder_id:
                    raise ValueError("folder_id is required for 'folder' quiz scope.")
                if user_id is not None:
                    all_folders = [dict(r) for r in conn.execute("SELECT id, subject, unit, parent_id FROM folders WHERE user_id = ?", (int(user_id),)).fetchall()]
                else:
                    all_folders = [dict(r) for r in conn.execute("SELECT id, subject, unit, parent_id FROM folders").fetchall()]
                by_id = {int(f["id"]): f for f in all_folders}
                target_folder = by_id.get(int(folder_id))
                if not target_folder:
                    raise ValueError(f"Folder {folder_id} not found.")

                children_map: dict[int, list[int]] = {}
                for f in all_folders:
                    pid = f.get("parent_id")
                    if pid is not None:
                        children_map.setdefault(int(pid), []).append(int(f["id"]))

                queue = [int(folder_id)]
                collected_ids = set()
                while queue:
                    curr = queue.pop(0)
                    if curr in collected_ids:
                        continue
                    collected_ids.add(curr)
                    queue.extend(children_map.get(curr, []))

                matched_notes = []
                for fid in collected_ids:
                    f_obj = by_id.get(fid)
                    if not f_obj:
                        continue
                    params = (f_obj["subject"], f_obj["unit"], int(user_id)) if user_id is not None else (f_obj["subject"], f_obj["unit"])
                    rows = conn.execute(
                        f"SELECT * FROM notes WHERE subject = ? AND unit = ?{uid_clause} ORDER BY updated_at DESC, id DESC",
                        params,
                    ).fetchall()
                    matched_notes.extend(dict(r) for r in rows)

                folder_label = (
                    target_folder["unit"]
                    if target_folder.get("parent_id") is not None
                    else f"{target_folder['subject']} — {target_folder['unit']}"
                )
                return f"{folder_label} Quiz", matched_notes

            if clean_scope == "subject":
                clean_subj = (subject or "").strip()
                if not clean_subj:
                    raise ValueError("subject is required for 'subject' quiz scope.")
                params = (clean_subj.lower(), int(user_id)) if user_id is not None else (clean_subj.lower(),)
                rows = conn.execute(
                    f"SELECT * FROM notes WHERE LOWER(TRIM(subject)) = ?{uid_clause} ORDER BY updated_at DESC, id DESC",
                    params,
                ).fetchall()
                return f"{clean_subj} Quiz", [dict(r) for r in rows]

            raise ValueError("Invalid scope_type. Must be 'selected', 'note', 'folder', or 'subject'.")
    except ValueError:
        raise
    except Exception as e:
        traceback.print_exc()
        raise e


def sanitize_quiz_for_play(quiz: dict) -> dict:
    """Strip correct_index, explanation, and source_excerpt from quiz questions for active play."""
    try:
        questions = quiz.get("questions")
        if not isinstance(questions, list):
            questions = json.loads(quiz.get("questions_json") or "[]")
        sanitized_qs = [
            {
                "id": int(q.get("id", idx + 1)),
                "question": str(q.get("question") or ""),
                "options": list(q.get("options") or []),
                "topic": str(q.get("topic") or ""),
            }
            for idx, q in enumerate(questions)
        ]
        raw_note_ids = quiz.get("note_ids")
        if not isinstance(raw_note_ids, list):
            try:
                raw_note_ids = json.loads(quiz.get("note_ids_json") or "[]")
            except Exception:
                raw_note_ids = []
        return {
            "id": int(quiz["id"]),
            "title": str(quiz.get("title") or "Quiz"),
            "scope_type": str(quiz.get("scope_type") or "note"),
            "note_id": quiz.get("note_id"),
            "note_ids": raw_note_ids,
            "folder_id": quiz.get("folder_id"),
            "subject": quiz.get("subject"),
            "difficulty": str(quiz.get("difficulty") or "mixed"),
            "num_questions": int(quiz.get("num_questions") or len(sanitized_qs)),
            "time_limit_seconds": int(quiz.get("time_limit_seconds") or 0),
            "created_at": str(quiz.get("created_at") or ""),
            "questions": sanitized_qs,
        }
    except Exception as e:
        traceback.print_exc()
        raise e


def create_quiz(
    title: str,
    scope_type: str,
    note_id: int,
    folder_id: int,
    subject: str,
    difficulty: str,
    num_questions: int,
    time_limit_seconds: int,
    questions_list: list[dict],
    note_ids: list[int] = None,
    user_id: int = None,
) -> dict:
    """Insert a new quiz into quizzes and return the stored record."""
    try:
        now = _now_iso()
        q_json = json.dumps(questions_list or [], ensure_ascii=False)
        clean_note_ids = [int(x) for x in (note_ids or []) if x is not None]
        if not clean_note_ids and note_id is not None:
            clean_note_ids = [int(note_id)]
        nids_json = json.dumps(clean_note_ids) if clean_note_ids else None
        with _get_connection() as conn:
            cursor = conn.execute(
                """
                INSERT INTO quizzes (
                    title, scope_type, note_id, folder_id, subject,
                    difficulty, num_questions, time_limit_seconds, questions_json, note_ids_json, user_id, created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    (title or "Study Quiz").strip(),
                    scope_type,
                    note_id,
                    folder_id,
                    subject,
                    difficulty,
                    len(questions_list),
                    max(0, int(time_limit_seconds or 0)),
                    q_json,
                    nids_json,
                    int(user_id) if user_id is not None else None,
                    now,
                ),
            )
            conn.commit()
            quiz_id = int(cursor.lastrowid)
        return get_quiz_by_id(quiz_id, user_id=user_id)
    except Exception as e:
        traceback.print_exc()
        raise e


def get_quiz_by_id(quiz_id: int, user_id: int = None):
    """Return full quiz record with parsed questions list (or None)."""
    try:
        with _get_connection() as conn:
            if user_id is not None:
                row = conn.execute("SELECT * FROM quizzes WHERE id = ? AND user_id = ?", (int(quiz_id), int(user_id))).fetchone()
            else:
                row = conn.execute("SELECT * FROM quizzes WHERE id = ?", (int(quiz_id),)).fetchone()
            if not row:
                return None
            q = dict(row)
            try:
                q["questions"] = json.loads(q.get("questions_json") or "[]")
            except Exception:
                q["questions"] = []
            return q
    except Exception as e:
        traceback.print_exc()
        raise e


def list_quizzes(note_id: int = None, folder_id: int = None, subject: str = None, user_id: int = None) -> list[dict]:
    """List saved quizzes (newest first) with attempt stats, without answer keys."""
    try:
        sql = """
            SELECT
                q.id, q.title, q.scope_type, q.note_id, q.folder_id, q.subject,
                q.difficulty, q.num_questions, q.time_limit_seconds, q.note_ids_json, q.created_at,
                COUNT(a.id) AS attempt_count,
                MAX(a.percentage) AS best_score_pct,
                (
                    SELECT a2.percentage
                    FROM quiz_attempts a2
                    WHERE a2.quiz_id = q.id
                    ORDER BY a2.submitted_at DESC, a2.id DESC
                    LIMIT 1
                ) AS last_score_pct,
                (
                    SELECT a3.id
                    FROM quiz_attempts a3
                    WHERE a3.quiz_id = q.id
                    ORDER BY a3.submitted_at DESC, a3.id DESC
                    LIMIT 1
                ) AS last_attempt_id
            FROM quizzes q
            LEFT JOIN quiz_attempts a ON a.quiz_id = q.id
            WHERE 1=1
        """
        params = []
        if user_id is not None:
            sql += " AND q.user_id = ?"
            params.append(int(user_id))
        if note_id is not None:
            sql += " AND q.note_id = ?"
            params.append(int(note_id))
        if folder_id is not None:
            sql += " AND q.folder_id = ?"
            params.append(int(folder_id))
        if subject is not None and subject.strip():
            sql += " AND LOWER(TRIM(q.subject)) = ?"
            params.append(subject.strip().lower())

        sql += " GROUP BY q.id ORDER BY q.created_at DESC, q.id DESC"
        with _get_connection() as conn:
            rows = conn.execute(sql, tuple(params)).fetchall()
            out = []
            for r in rows:
                d = dict(r)
                try:
                    d["note_ids"] = json.loads(d.get("note_ids_json") or "[]") if d.get("note_ids_json") else ([] if d.get("note_id") is None else [int(d["note_id"])])
                except Exception:
                    d["note_ids"] = []
                d["attempt_count"] = int(d.get("attempt_count") or 0)
                d["best_score_pct"] = round(float(d["best_score_pct"]), 1) if d.get("best_score_pct") is not None else None
                d["last_score_pct"] = round(float(d["last_score_pct"]), 1) if d.get("last_score_pct") is not None else None
                out.append(d)
            return out
    except Exception as e:
        traceback.print_exc()
        raise e


def _grade_quiz_answers(questions: list[dict], answers: dict) -> dict:
    """Compute server-side score and per-question review results."""
    score = 0
    correct_count = 0
    wrong_count = 0
    unanswered_count = 0
    results = []
    safe_answers = answers if isinstance(answers, dict) else {}

    for idx, q in enumerate(questions):
        qid = int(q.get("id", idx + 1))
        raw_sel = safe_answers.get(str(qid), safe_answers.get(qid, None))
        selected_idx = int(raw_sel) if isinstance(raw_sel, (int, float)) and not isinstance(raw_sel, bool) and 0 <= int(raw_sel) <= 3 else None
        if selected_idx is None and isinstance(raw_sel, str) and raw_sel.strip().isdigit():
            val = int(raw_sel.strip())
            if 0 <= val <= 3:
                selected_idx = val

        correct_idx = int(q.get("correct_index", 0))
        is_correct = selected_idx is not None and selected_idx == correct_idx

        if selected_idx is None:
            unanswered_count += 1
        elif is_correct:
            correct_count += 1
            score += 1
        else:
            wrong_count += 1

        results.append({
            "id": qid,
            "question": str(q.get("question") or ""),
            "options": list(q.get("options") or []),
            "topic": str(q.get("topic") or ""),
            "selected_index": selected_idx,
            "correct_index": correct_idx,
            "is_correct": is_correct,
            "explanation": str(q.get("explanation") or ""),
            "source_excerpt": str(q.get("source_excerpt") or ""),
        })

    total = len(questions)
    percentage = round((score / total) * 100.0, 1) if total > 0 else 0.0
    return {
        "score": score,
        "total_questions": total,
        "percentage": percentage,
        "correct_count": correct_count,
        "wrong_count": wrong_count,
        "unanswered_count": unanswered_count,
        "results": results,
    }


def submit_quiz_attempt(
    quiz_id: int,
    answers: dict,
    time_taken_seconds: int = 0,
    timed_out: bool = False,
    user_id: int = None,
):
    """Grade answers on the server, persist quiz_attempts row, and return full review payload."""
    try:
        quiz = get_quiz_by_id(quiz_id, user_id=user_id)
        if not quiz:
            return None
        questions = quiz.get("questions") or []
        graded = _grade_quiz_answers(questions, answers)
        now = _now_iso()
        clean_time = max(0, int(time_taken_seconds or 0))
        timed_out_int = 1 if timed_out else 0
        ans_json = json.dumps({str(k): v for k, v in (answers or {}).items()})
        eff_uid = int(user_id) if user_id is not None else quiz.get("user_id")

        with _get_connection() as conn:
            cursor = conn.execute(
                """
                INSERT INTO quiz_attempts (
                    quiz_id, answers_json, score, total_questions, percentage,
                    time_taken_seconds, timed_out, user_id, submitted_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    int(quiz_id),
                    ans_json,
                    graded["score"],
                    graded["total_questions"],
                    graded["percentage"],
                    clean_time,
                    timed_out_int,
                    int(eff_uid) if eff_uid is not None else None,
                    now,
                ),
            )
            conn.commit()
            attempt_id = int(cursor.lastrowid)

        return {
            "attempt_id": attempt_id,
            "quiz_id": int(quiz_id),
            "quiz_title": str(quiz.get("title") or "Quiz"),
            "time_taken_seconds": clean_time,
            "timed_out": bool(timed_out),
            "submitted_at": now,
            **graded,
        }
    except Exception as e:
        traceback.print_exc()
        raise e


def list_quiz_attempts(quiz_id: int, user_id: int = None) -> list[dict]:
    """Return attempt summaries (newest first) for a quiz."""
    try:
        with _get_connection() as conn:
            if user_id is not None:
                rows = conn.execute(
                    """
                    SELECT id, quiz_id, score, total_questions, percentage, time_taken_seconds, timed_out, submitted_at
                    FROM quiz_attempts
                    WHERE quiz_id = ? AND user_id = ?
                    ORDER BY submitted_at DESC, id DESC
                    """,
                    (int(quiz_id), int(user_id)),
                ).fetchall()
            else:
                rows = conn.execute(
                    """
                    SELECT id, quiz_id, score, total_questions, percentage, time_taken_seconds, timed_out, submitted_at
                    FROM quiz_attempts
                    WHERE quiz_id = ?
                    ORDER BY submitted_at DESC, id DESC
                    """,
                    (int(quiz_id),),
                ).fetchall()
            out = []
            for r in rows:
                d = dict(r)
                d["timed_out"] = bool(d.get("timed_out", 0))
                out.append(d)
            return out
    except Exception as e:
        traceback.print_exc()
        raise e


def get_quiz_attempt_detail(quiz_id: int, attempt_id: int, user_id: int = None):
    """Return full review breakdown for a specific past quiz attempt."""
    try:
        quiz = get_quiz_by_id(quiz_id, user_id=user_id)
        if not quiz:
            return None
        with _get_connection() as conn:
            if user_id is not None:
                row = conn.execute(
                    "SELECT * FROM quiz_attempts WHERE id = ? AND quiz_id = ? AND user_id = ?",
                    (int(attempt_id), int(quiz_id), int(user_id)),
                ).fetchone()
            else:
                row = conn.execute(
                    "SELECT * FROM quiz_attempts WHERE id = ? AND quiz_id = ?",
                    (int(attempt_id), int(quiz_id)),
                ).fetchone()
            if not row:
                return None
            att = dict(row)
        try:
            answers = json.loads(att.get("answers_json") or "{}")
        except Exception:
            answers = {}
        graded = _grade_quiz_answers(quiz.get("questions") or [], answers)
        return {
            "attempt_id": int(att["id"]),
            "quiz_id": int(quiz_id),
            "quiz_title": str(quiz.get("title") or "Quiz"),
            "time_taken_seconds": int(att.get("time_taken_seconds") or 0),
            "timed_out": bool(att.get("timed_out", 0)),
            "submitted_at": str(att.get("submitted_at") or ""),
            **graded,
        }
    except Exception as e:
        traceback.print_exc()
        raise e


def delete_quiz(quiz_id: int, user_id: int = None) -> bool:
    """Delete a quiz and its quiz_attempts explicitly inside a transaction."""
    try:
        with _get_connection() as conn:
            if user_id is not None:
                own = conn.execute("SELECT id FROM quizzes WHERE id = ? AND user_id = ?", (int(quiz_id), int(user_id))).fetchone()
                if not own:
                    return False
            conn.execute("DELETE FROM quiz_attempts WHERE quiz_id = ?", (int(quiz_id),))
            cursor = conn.execute("DELETE FROM quizzes WHERE id = ?", (int(quiz_id),))
            conn.commit()
            return cursor.rowcount > 0
    except Exception as e:
        traceback.print_exc()
        raise e


# =========================================================================
# SAMPLE PAPERS CRUD HELPERS
# =========================================================================


def get_notes_by_ids(note_ids: list[int], user_id: int = None) -> list[dict]:
    """Fetch saved notes matching a list of IDs."""
    try:
        clean_ids = []
        for nid in (note_ids or []):
            try:
                val = int(nid)
                if val > 0 and val not in clean_ids:
                    clean_ids.append(val)
            except Exception:
                continue
        if not clean_ids:
            return []
        placeholders = ",".join("?" for _ in clean_ids)
        uid_clause = " AND user_id = ?" if user_id is not None else ""
        params = tuple(clean_ids) + ((int(user_id),) if user_id is not None else ())
        with _get_connection() as conn:
            rows = conn.execute(
                f"SELECT * FROM notes WHERE id IN ({placeholders}){uid_clause} ORDER BY updated_at DESC, id DESC",
                params,
            ).fetchall()
            return [dict(r) for r in rows]
    except Exception as e:
        traceback.print_exc()
        raise e


def create_sample_paper(
    title: str,
    subject: str,
    source_mode: str,
    source_filenames: list[str],
    note_ids: list[int],
    pattern_summary: str,
    total_marks: int,
    duration_minutes: int,
    include_answer_key: bool,
    paper: dict,
    answer_key: list[dict],
    user_id: int = None,
) -> dict:
    """Insert a new sample paper into sample_papers and return the full record."""
    try:
        now = _now_iso()
        fn_json = json.dumps(list(source_filenames or []), ensure_ascii=False)
        nids_json = json.dumps([int(x) for x in (note_ids or []) if x is not None])
        paper_json = json.dumps(paper or {}, ensure_ascii=False)
        ak_json = json.dumps(answer_key or [], ensure_ascii=False)

        with _get_connection() as conn:
            cursor = conn.execute(
                """
                INSERT INTO sample_papers (
                    title, subject, source_mode, source_filenames_json, note_ids_json,
                    pattern_summary, total_marks, duration_minutes, include_answer_key,
                    paper_json, answer_key_json, user_id, created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    (title or "Sample Question Paper").strip(),
                    (subject or "").strip(),
                    source_mode,
                    fn_json,
                    nids_json,
                    (pattern_summary or "").strip(),
                    int(total_marks or 50),
                    int(duration_minutes or 90),
                    1 if include_answer_key else 0,
                    paper_json,
                    ak_json,
                    int(user_id) if user_id is not None else None,
                    now,
                ),
            )
            conn.commit()
            paper_id = int(cursor.lastrowid)
        return get_sample_paper_by_id(paper_id, user_id=user_id)
    except Exception as e:
        traceback.print_exc()
        raise e


def list_sample_papers(user_id: int = None) -> list[dict]:
    """List saved sample papers (newest first) with summary metadata."""
    try:
        with _get_connection() as conn:
            if user_id is not None:
                rows = conn.execute(
                    """
                    SELECT id, title, subject, source_mode, source_filenames_json, note_ids_json,
                           pattern_summary, total_marks, duration_minutes, include_answer_key, created_at
                    FROM sample_papers
                    WHERE user_id = ?
                    ORDER BY created_at DESC, id DESC
                    """,
                    (int(user_id),),
                ).fetchall()
            else:
                rows = conn.execute(
                    """
                    SELECT id, title, subject, source_mode, source_filenames_json, note_ids_json,
                           pattern_summary, total_marks, duration_minutes, include_answer_key, created_at
                    FROM sample_papers
                    ORDER BY created_at DESC, id DESC
                    """
                ).fetchall()
            out = []
            for r in rows:
                d = dict(r)
                try:
                    d["source_filenames"] = json.loads(d.get("source_filenames_json") or "[]")
                except Exception:
                    d["source_filenames"] = []
                try:
                    d["note_ids"] = json.loads(d.get("note_ids_json") or "[]")
                except Exception:
                    d["note_ids"] = []
                d["include_answer_key"] = bool(d.get("include_answer_key", 1))
                out.append(d)
            return out
    except Exception as e:
        traceback.print_exc()
        raise e


def get_sample_paper_by_id(paper_id: int, user_id: int = None):
    """Return full sample paper record including parsed paper and answer_key (or None)."""
    try:
        with _get_connection() as conn:
            if user_id is not None:
                row = conn.execute(
                    "SELECT * FROM sample_papers WHERE id = ? AND user_id = ?",
                    (int(paper_id), int(user_id)),
                ).fetchone()
            else:
                row = conn.execute(
                    "SELECT * FROM sample_papers WHERE id = ?",
                    (int(paper_id),),
                ).fetchone()
            if not row:
                return None
            d = dict(row)
            try:
                d["source_filenames"] = json.loads(d.get("source_filenames_json") or "[]")
            except Exception:
                d["source_filenames"] = []
            try:
                d["note_ids"] = json.loads(d.get("note_ids_json") or "[]")
            except Exception:
                d["note_ids"] = []
            try:
                d["paper"] = json.loads(d.get("paper_json") or "{}")
            except Exception:
                d["paper"] = {}
            try:
                d["answer_key"] = json.loads(d.get("answer_key_json") or "[]")
            except Exception:
                d["answer_key"] = []
            d["include_answer_key"] = bool(d.get("include_answer_key", 1))
            return d
    except Exception as e:
        traceback.print_exc()
        raise e


def delete_sample_paper(paper_id: int, user_id: int = None) -> bool:
    """Delete a sample paper by id. Returns True if deleted."""
    try:
        with _get_connection() as conn:
            if user_id is not None:
                cursor = conn.execute("DELETE FROM sample_papers WHERE id = ? AND user_id = ?", (int(paper_id), int(user_id)))
            else:
                cursor = conn.execute("DELETE FROM sample_papers WHERE id = ?", (int(paper_id),))
            conn.commit()
            return cursor.rowcount > 0
    except Exception as e:
        traceback.print_exc()
        raise e


def update_sample_paper_answer_key(paper_id: int, answer_key: list[dict], user_id: int = None):
    """Update only answer_key_json and include_answer_key=1 for an existing sample paper."""
    try:
        ak_json = json.dumps(answer_key or [], ensure_ascii=False)
        with _get_connection() as conn:
            if user_id is not None:
                cursor = conn.execute(
                    """
                    UPDATE sample_papers
                    SET answer_key_json = ?, include_answer_key = 1
                    WHERE id = ? AND user_id = ?
                    """,
                    (ak_json, int(paper_id), int(user_id)),
                )
            else:
                cursor = conn.execute(
                    """
                    UPDATE sample_papers
                    SET answer_key_json = ?, include_answer_key = 1
                    WHERE id = ?
                    """,
                    (ak_json, int(paper_id)),
                )
            conn.commit()
            if cursor.rowcount == 0:
                return None
        return get_sample_paper_by_id(paper_id, user_id=user_id)
    except Exception as e:
        traceback.print_exc()
        raise e


# =========================================================================
# PHASE 8A: GLOBAL SEARCH & WEAK TOPICS ANALYTICS
# =========================================================================


def _escape_like(val: str) -> str:
    """Escape SQLite LIKE wildcards (\\, %, _) for safe ESCAPE '\\' queries."""
    return (
        str(val or "")
        .replace("\\", "\\\\")
        .replace("%", "\\%")
        .replace("_", "\\_")
    )


def _strip_html_plain(raw_html: str) -> str:
    """Strip HTML tags and collapse whitespace to plain text for search snippets."""
    import html as _html
    import re as _re

    text = _re.sub(r"<(script|style)[^>]*>[\s\S]*?</\1>", " ", str(raw_html or ""), flags=_re.IGNORECASE)
    text = _re.sub(r"<[^>]+>", " ", text)
    text = _html.unescape(text)
    text = _re.sub(r"\s+", " ", text).strip()
    return text


def _build_snippet(plain_text: str, query: str, radius: int = 58) -> str:
    """Build a ~120-char plain-text snippet centered around the first case-insensitive match."""
    if not plain_text:
        return ""
    idx = plain_text.lower().find(query.lower())
    if idx == -1:
        return plain_text[:130] + ("..." if len(plain_text) > 130 else "")
    start = max(0, idx - radius)
    end = min(len(plain_text), idx + len(query) + radius)
    prefix = "..." if start > 0 else ""
    suffix = "..." if end < len(plain_text) else ""
    return f"{prefix}{plain_text[start:end].strip()}{suffix}"


def global_search_db(q: str, search_type: str = "all", limit: int = 8, user_id: int = None) -> dict:
    """Search across notes, folders, quizzes, and sample_papers scoped to user_id."""
    try:
        clean_q = (q or "").strip()
        if not clean_q:
            return {
                "query": "",
                "total_hits": 0,
                "notes": [],
                "folders": [],
                "quizzes": [],
                "sample_papers": [],
            }

        clean_type = (search_type or "all").strip().lower()
        if clean_type not in {"all", "notes", "quizzes", "papers"}:
            clean_type = "all"
        safe_limit = max(1, min(int(limit or 8), 25))
        like_pat = f"%{_escape_like(clean_q.lower())}%"
        uid_clause = " AND user_id = ?" if user_id is not None else ""
        uid_arg = (int(user_id),) if user_id is not None else ()

        notes_out = []
        folders_out = []
        quizzes_out = []
        papers_out = []

        with _get_connection() as conn:
            if clean_type in {"all", "notes"}:
                note_rows = conn.execute(
                    f"""
                    SELECT id, title, subject, unit, source_type, exact_html, updated_at
                    FROM notes
                    WHERE (LOWER(title) LIKE ? ESCAPE '\\'
                       OR LOWER(subject) LIKE ? ESCAPE '\\'
                       OR LOWER(unit) LIKE ? ESCAPE '\\'
                       OR LOWER(exact_html) LIKE ? ESCAPE '\\'){uid_clause}
                    ORDER BY updated_at DESC, id DESC
                    LIMIT ?
                    """,
                    (like_pat, like_pat, like_pat, like_pat) + uid_arg + (safe_limit,),
                ).fetchall()

                q_lower = clean_q.lower()
                for r in note_rows:
                    d = dict(r)
                    title_str = str(d.get("title") or "Untitled Note")
                    subj_str = str(d.get("subject") or "General")
                    unit_str = str(d.get("unit") or "Unit 1")
                    plain = _strip_html_plain(d.get("exact_html") or "")
                    if q_lower in title_str.lower():
                        match_field = "title"
                    elif q_lower in subj_str.lower() or q_lower in unit_str.lower():
                        match_field = "folder"
                    else:
                        match_field = "content"
                    notes_out.append({
                        "id": int(d["id"]),
                        "title": title_str,
                        "subject": subj_str,
                        "unit": unit_str,
                        "source_type": str(d.get("source_type") or "image"),
                        "match_field": match_field,
                        "snippet": _build_snippet(plain, clean_q) if match_field == "content" else "",
                        "updated_at": str(d.get("updated_at") or ""),
                    })

                f_uid_clause = " AND f.user_id = ?" if user_id is not None else ""
                n_uid_clause = " AND n.user_id = f.user_id" if user_id is not None else ""
                folder_rows = conn.execute(
                    f"""
                    SELECT f.id, f.subject, f.unit, f.parent_id,
                           (SELECT COUNT(*) FROM notes n WHERE LOWER(TRIM(n.subject)) = LOWER(TRIM(f.subject)) AND LOWER(TRIM(n.unit)) = LOWER(TRIM(f.unit)){n_uid_clause}) AS note_count
                    FROM folders f
                    WHERE (LOWER(f.subject) LIKE ? ESCAPE '\\'
                       OR LOWER(f.unit) LIKE ? ESCAPE '\\'){f_uid_clause}
                    ORDER BY f.subject ASC, f.unit ASC
                    LIMIT ?
                    """,
                    (like_pat, like_pat) + uid_arg + (safe_limit,),
                ).fetchall()
                for fr in folder_rows:
                    fd = dict(fr)
                    folders_out.append({
                        "id": int(fd["id"]),
                        "subject": str(fd.get("subject") or "General"),
                        "unit": str(fd.get("unit") or "Unit 1"),
                        "parent_id": fd.get("parent_id"),
                        "note_count": int(fd.get("note_count") or 0),
                    })

            if clean_type in {"all", "quizzes"}:
                quiz_rows = conn.execute(
                    f"""
                    SELECT id, title, scope_type, subject, difficulty, num_questions, time_limit_seconds, created_at
                    FROM quizzes
                    WHERE (LOWER(title) LIKE ? ESCAPE '\\'
                       OR LOWER(COALESCE(subject, '')) LIKE ? ESCAPE '\\'
                       OR LOWER(difficulty) LIKE ? ESCAPE '\\'
                       OR LOWER(questions_json) LIKE ? ESCAPE '\\'){uid_clause}
                    ORDER BY created_at DESC, id DESC
                    LIMIT ?
                    """,
                    (like_pat, like_pat, like_pat, like_pat) + uid_arg + (safe_limit,),
                ).fetchall()
                for qr in quiz_rows:
                    qd = dict(qr)
                    quizzes_out.append({
                        "id": int(qd["id"]),
                        "title": str(qd.get("title") or "Quiz"),
                        "subject": str(qd.get("subject") or ""),
                        "difficulty": str(qd.get("difficulty") or "mixed"),
                        "num_questions": int(qd.get("num_questions") or 0),
                        "time_limit_seconds": int(qd.get("time_limit_seconds") or 0),
                    })

            if clean_type in {"all", "papers"}:
                paper_rows = conn.execute(
                    f"""
                    SELECT id, title, subject, source_mode, pattern_summary, total_marks, duration_minutes, created_at
                    FROM sample_papers
                    WHERE (LOWER(title) LIKE ? ESCAPE '\\'
                       OR LOWER(COALESCE(subject, '')) LIKE ? ESCAPE '\\'
                       OR LOWER(source_mode) LIKE ? ESCAPE '\\'
                       OR LOWER(COALESCE(pattern_summary, '')) LIKE ? ESCAPE '\\'){uid_clause}
                    ORDER BY created_at DESC, id DESC
                    LIMIT ?
                    """,
                    (like_pat, like_pat, like_pat, like_pat) + uid_arg + (safe_limit,),
                ).fetchall()
                for pr in paper_rows:
                    pd = dict(pr)
                    papers_out.append({
                        "id": int(pd["id"]),
                        "title": str(pd.get("title") or "Sample Paper"),
                        "subject": str(pd.get("subject") or ""),
                        "source_mode": str(pd.get("source_mode") or "saved_notes"),
                        "total_marks": int(pd.get("total_marks") or 50),
                        "duration_minutes": int(pd.get("duration_minutes") or 90),
                    })

        total_hits = len(notes_out) + len(folders_out) + len(quizzes_out) + len(papers_out)
        return {
            "query": clean_q,
            "total_hits": total_hits,
            "notes": notes_out,
            "folders": folders_out,
            "quizzes": quizzes_out,
            "sample_papers": papers_out,
        }
    except Exception as e:
        traceback.print_exc()
        raise e


def _normalize_question_key(text: str) -> str:
    """Normalize question text across quizzes & retry quizzes: lowercase, trim, collapse spaces, strip trailing punctuation."""
    import re as _re

    cleaned = _re.sub(r"\s+", " ", str(text or "").strip().lower())
    cleaned = _re.sub(r"[?.!,;:]+$", "", cleaned).strip()
    return cleaned


def get_weak_topics_analytics(limit: int = 30, user_id: int = None) -> dict:
    """Compute per-topic accuracy and active missed questions from the latest outcome per unique question."""
    try:
        safe_limit = max(1, min(int(limit or 30), 100))
        uid_clause = " AND q.user_id = ?" if user_id is not None else ""
        uid_params = (int(user_id),) if user_id is not None else ()
        with _get_connection() as conn:
            rows = conn.execute(
                f"""
                SELECT
                    a.id AS attempt_id,
                    a.quiz_id,
                    a.answers_json,
                    a.submitted_at,
                    q.title AS quiz_title,
                    q.subject AS quiz_subject,
                    q.note_id,
                    q.note_ids_json,
                    q.questions_json
                FROM quiz_attempts a
                JOIN quizzes q ON q.id = a.quiz_id
                WHERE LOWER(TRIM(q.title)) NOT LIKE 'weak topics review:%'
                  AND LOWER(TRIM(q.title)) NOT LIKE 'missed questions retry%'{uid_clause}
                ORDER BY a.submitted_at ASC, a.id ASC
                """,
                uid_params,
            ).fetchall()

        if not rows:
            return {
                "total_attempts": 0,
                "total_answered": 0,
                "overall_accuracy_pct": 0.0,
                "weak_topics": [],
                "missed_questions": [],
            }

        latest_by_q = {}

        for r in rows:
            d = dict(r)
            try:
                questions = json.loads(d.get("questions_json") or "[]")
                answers = json.loads(d.get("answers_json") or "{}")
            except Exception:
                continue
            if not isinstance(questions, list):
                continue
            if not isinstance(answers, dict):
                answers = {}

            quiz_id = int(d["quiz_id"])
            quiz_title = str(d.get("quiz_title") or "Quiz")
            fallback_topic = str(d.get("quiz_subject") or quiz_title or "General").strip()
            try:
                note_ids = json.loads(d.get("note_ids_json") or "[]") if d.get("note_ids_json") else ([] if d.get("note_id") is None else [int(d["note_id"])])
            except Exception:
                note_ids = []

            for idx, q in enumerate(questions):
                if not isinstance(q, dict):
                    continue
                qid = int(q.get("id", idx + 1))
                q_text = str(q.get("question") or "").strip()
                q_key = _normalize_question_key(q_text) or f"quiz:{quiz_id}:q:{qid}"
                topic_label = str(q.get("topic") or "").strip() or fallback_topic

                raw_sel = answers.get(str(qid), answers.get(qid, None))
                sel_idx = None
                if isinstance(raw_sel, (int, float)) and not isinstance(raw_sel, bool) and 0 <= int(raw_sel) <= 3:
                    sel_idx = int(raw_sel)
                elif isinstance(raw_sel, str) and raw_sel.strip().isdigit():
                    val = int(raw_sel.strip())
                    if 0 <= val <= 3:
                        sel_idx = val

                correct_idx = int(q.get("correct_index", 0))
                is_unanswered = sel_idx is None
                is_correct = (not is_unanswered) and (sel_idx == correct_idx)

                prev = latest_by_q.get(q_key)
                times_attempted = (prev["times_attempted"] if prev else 0) + 1
                times_missed = (prev["times_missed"] if prev else 0) + (0 if is_correct else 1)
                merged_note_ids = set(prev["note_ids"] if prev else [])
                for nid in note_ids:
                    merged_note_ids.add(int(nid))
                merged_titles = set(prev["quiz_titles"] if prev else [])
                merged_titles.add(quiz_title)

                # Chronological overwrite: latest outcome per unique normalized question
                latest_by_q[q_key] = {
                    "quiz_id": quiz_id,
                    "quiz_title": quiz_title,
                    "question_id": qid,
                    "question": q_text,
                    "options": list(q.get("options") or []),
                    "correct_index": correct_idx,
                    "last_selected_index": sel_idx,
                    "is_unanswered": is_unanswered,
                    "was_unanswered": is_unanswered,
                    "is_correct": is_correct,
                    "explanation": str(q.get("explanation") or ""),
                    "source_excerpt": str(q.get("source_excerpt") or ""),
                    "topic": topic_label,
                    "last_attempted_at": str(d.get("submitted_at") or ""),
                    "note_ids": sorted(merged_note_ids),
                    "quiz_titles": sorted(merged_titles),
                    "times_attempted": times_attempted,
                    "times_missed": times_missed,
                }

        topic_stats = {}
        total_unique = len(latest_by_q)
        total_correct = 0

        for item in latest_by_q.values():
            if item["is_correct"]:
                total_correct += 1
            t_label = item["topic"]
            t_key = t_label.lower()
            if t_key not in topic_stats:
                topic_stats[t_key] = {
                    "topic": t_label,
                    "attempts_seen": 0,
                    "correct_count": 0,
                    "wrong_count": 0,
                    "unanswered_count": 0,
                    "missed_count": 0,
                    "total_count": 0,
                    "related_note_ids": set(),
                    "quiz_titles": set(),
                }
            ts = topic_stats[t_key]
            ts["total_count"] += 1
            ts["attempts_seen"] += item["times_attempted"]
            if item["is_correct"]:
                ts["correct_count"] += 1
            elif item["is_unanswered"]:
                ts["unanswered_count"] += 1
                ts["missed_count"] += 1
            else:
                ts["wrong_count"] += 1
                ts["missed_count"] += 1
            for nid in item["note_ids"]:
                ts["related_note_ids"].add(nid)
            for qt in item["quiz_titles"]:
                ts["quiz_titles"].add(qt)

        weak_topics = []
        for ts in topic_stats.values():
            tot = ts["total_count"]
            acc = round((ts["correct_count"] / tot) * 100.0, 1) if tot > 0 else 0.0
            weak_topics.append({
                "topic": ts["topic"],
                "attempts_seen": ts["attempts_seen"],
                "correct_count": ts["correct_count"],
                "wrong_count": ts["wrong_count"],
                "unanswered_count": ts["unanswered_count"],
                "missed_count": ts["missed_count"],
                "total_count": tot,
                "accuracy_pct": acc,
                "related_note_ids": sorted(ts["related_note_ids"]),
                "quiz_titles": sorted(ts["quiz_titles"]),
            })

        weak_topics.sort(
            key=lambda x: (x["accuracy_pct"], -x["missed_count"])
        )

        missed_questions = [
            {k: v for k, v in item.items() if k not in {"is_correct", "quiz_titles"}}
            for item in latest_by_q.values()
            if not item.get("is_correct")
        ]
        missed_questions.sort(key=lambda x: str(x.get("last_attempted_at") or ""), reverse=True)

        overall_acc = round((total_correct / total_unique) * 100.0, 1) if total_unique > 0 else 0.0
        return {
            "total_attempts": len(rows),
            "total_answered": total_unique,
            "overall_accuracy_pct": overall_acc,
            "weak_topics": weak_topics[:safe_limit],
            "missed_questions": missed_questions,
        }
    except Exception as e:
        traceback.print_exc()
        raise e


# =========================================================================
# USER AUTHENTICATION, SESSIONS & OWNERSHIP HELPERS
# =========================================================================


def count_users() -> int:
    try:
        with _get_connection() as conn:
            return int(conn.execute("SELECT COUNT(*) FROM users").fetchone()[0])
    except Exception as e:
        traceback.print_exc()
        raise e


def get_user_by_email(email: str):
    try:
        clean = (email or "").strip().lower()
        if not clean:
            return None
        with _get_connection() as conn:
            row = conn.execute("SELECT * FROM users WHERE LOWER(email) = ?", (clean,)).fetchone()
            return dict(row) if row else None
    except Exception as e:
        traceback.print_exc()
        raise e


def create_user_and_claim_legacy_if_first(full_name: str, email: str, password_hash: str) -> dict:
    """Create a new user with an empty isolated workspace (no legacy data inheritance)."""
    try:
        clean_name = (full_name or "").strip()
        clean_email = (email or "").strip().lower()
        now = _now_iso()
        with _get_connection() as conn:
            cursor = conn.execute(
                """
                INSERT INTO users (full_name, email, password_hash, created_at)
                VALUES (?, ?, ?, ?)
                """,
                (clean_name, clean_email, password_hash, now),
            )
            new_user_id = int(cursor.lastrowid)
            conn.commit()
            return {
                "id": new_user_id,
                "full_name": clean_name,
                "email": clean_email,
            }
    except Exception as e:
        traceback.print_exc()
        raise e


def create_user_session(token_hash: str, user_id: int, expires_at: str) -> None:
    try:
        now = _now_iso()
        with _get_connection() as conn:
            conn.execute(
                """
                INSERT OR REPLACE INTO user_sessions (token_hash, user_id, created_at, expires_at)
                VALUES (?, ?, ?, ?)
                """,
                (token_hash, int(user_id), now, expires_at),
            )
            conn.commit()
    except Exception as e:
        traceback.print_exc()
        raise e


def get_user_by_session_token_hash(token_hash: str):
    """Return {id, full_name, email} if session exists and is not expired; else None."""
    try:
        if not token_hash:
            return None
        with _get_connection() as conn:
            row = conn.execute(
                """
                SELECT u.id, u.full_name, u.email, s.expires_at
                FROM user_sessions s
                JOIN users u ON u.id = s.user_id
                WHERE s.token_hash = ?
                """,
                (token_hash,),
            ).fetchone()
            if not row:
                return None

            raw_exp = str(row["expires_at"] or "").strip()
            is_expired = False
            try:
                exp_dt = datetime.fromisoformat(raw_exp.replace("Z", "+00:00"))
                if exp_dt.tzinfo is None:
                    exp_dt = exp_dt.replace(tzinfo=timezone.utc)
                is_expired = exp_dt <= datetime.now(timezone.utc)
            except Exception:
                is_expired = raw_exp <= _now_iso()

            if is_expired:
                conn.execute("DELETE FROM user_sessions WHERE token_hash = ?", (token_hash,))
                conn.commit()
                return None
            return {
                "id": int(row["id"]),
                "full_name": str(row["full_name"]),
                "email": str(row["email"]),
            }
    except Exception as e:
        traceback.print_exc()
        return None


def delete_user_session(token_hash: str) -> None:
    try:
        if not token_hash:
            return
        with _get_connection() as conn:
            conn.execute("DELETE FROM user_sessions WHERE token_hash = ?", (token_hash,))
            conn.commit()
    except Exception as e:
        traceback.print_exc()
        raise e


def verify_flashcard_owner(card_id: int, user_id: int) -> bool:
    try:
        with _get_connection() as conn:
            row = conn.execute(
                """
                SELECT 1
                FROM flashcards f
                JOIN notes n ON n.id = f.note_id
                WHERE f.id = ? AND n.user_id = ?
                """,
                (int(card_id), int(user_id)),
            ).fetchone()
            return row is not None
    except Exception:
        return False


def verify_recall_qa_owner(qa_id: int, user_id: int) -> bool:
    try:
        with _get_connection() as conn:
            row = conn.execute(
                """
                SELECT 1
                FROM recall_questions r
                JOIN notes n ON n.id = r.note_id
                WHERE r.id = ? AND n.user_id = ?
                """,
                (int(qa_id), int(user_id)),
            ).fetchone()
            return row is not None
    except Exception:
        return False


def get_user_by_id(user_id: int):
    try:
        with _get_connection() as conn:
            row = conn.execute("SELECT * FROM users WHERE id = ?", (int(user_id),)).fetchone()
            return dict(row) if row else None
    except Exception as e:
        traceback.print_exc()
        raise e


def update_user_full_name(user_id: int, full_name: str):
    try:
        clean_name = (full_name or "").strip()
        with _get_connection() as conn:
            cursor = conn.execute(
                "UPDATE users SET full_name = ? WHERE id = ?",
                (clean_name, int(user_id)),
            )
            conn.commit()
            if cursor.rowcount == 0:
                return None
            row = conn.execute("SELECT id, full_name, email FROM users WHERE id = ?", (int(user_id),)).fetchone()
            return dict(row) if row else None
    except Exception as e:
        traceback.print_exc()
        raise e


def update_user_password_hash(user_id: int, password_hash: str) -> bool:
    try:
        with _get_connection() as conn:
            cursor = conn.execute(
                "UPDATE users SET password_hash = ? WHERE id = ?",
                (password_hash, int(user_id)),
            )
            conn.commit()
            return cursor.rowcount > 0
    except Exception as e:
        traceback.print_exc()
        raise e
