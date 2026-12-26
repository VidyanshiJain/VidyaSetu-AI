import hashlib
import hmac
import re
import secrets
import traceback
from datetime import datetime, timedelta, timezone
from fastapi import HTTPException, Request

from backend.database import (
    create_user_session,
    delete_user_session,
    get_user_by_session_token_hash,
)

SESSION_COOKIE_NAME = "vidyasetu_session"
SESSION_TTL_DAYS = 7
PBKDF2_ITERATIONS = 200_000
EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def normalize_email(email: str) -> str:
    return (email or "").strip().lower()


def validate_email_format(email: str) -> bool:
    return bool(EMAIL_REGEX.match(normalize_email(email)))


def hash_password(password: str) -> str:
    """Hash a password with a random 16-byte hex salt using PBKDF2-HMAC-SHA256."""
    salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac(
        "sha256",
        (password or "").encode("utf-8"),
        salt.encode("utf-8"),
        PBKDF2_ITERATIONS,
    ).hex()
    return f"{salt}${dk}"


def verify_password(password: str, stored_hash: str) -> bool:
    """Verify a password against a stored 'salt$hex_hash' using constant-time comparison."""
    try:
        if not stored_hash or "$" not in stored_hash:
            return False
        salt, expected_hex = stored_hash.split("$", 1)
        computed_hex = hashlib.pbkdf2_hmac(
            "sha256",
            (password or "").encode("utf-8"),
            salt.encode("utf-8"),
            PBKDF2_ITERATIONS,
        ).hex()
        return hmac.compare_digest(computed_hex, expected_hex)
    except Exception:
        return False


def hash_session_token(raw_token: str) -> str:
    """Return SHA-256 hex digest of a raw session token."""
    return hashlib.sha256((raw_token or "").encode("utf-8")).hexdigest()


def issue_session_for_user(user_id: int) -> tuple[str, str]:
    """Create a new random session token, store its SHA-256 hash, and return (raw_token, expires_at_iso)."""
    raw_token = secrets.token_urlsafe(32)
    token_hash = hash_session_token(raw_token)
    expires_at = (datetime.now(timezone.utc) + timedelta(days=SESSION_TTL_DAYS)).isoformat()
    create_user_session(token_hash=token_hash, user_id=int(user_id), expires_at=expires_at)
    return raw_token, expires_at


def extract_raw_token_from_request(request: Request) -> str:
    """Extract session token from HttpOnly cookie or Authorization: Bearer header."""
    try:
        cookie_tok = request.cookies.get(SESSION_COOKIE_NAME)
        if cookie_tok and cookie_tok.strip():
            return cookie_tok.strip()
        auth_hdr = request.headers.get("Authorization") or ""
        if auth_hdr.lower().startswith("bearer "):
            return auth_hdr[7:].strip()
        return ""
    except Exception:
        return ""


def get_optional_current_user(request: Request):
    """Return {id, full_name, email} if request has a valid non-expired session, else None."""
    try:
        raw_token = extract_raw_token_from_request(request)
        if not raw_token:
            return None
        token_hash = hash_session_token(raw_token)
        user = get_user_by_session_token_hash(token_hash)
        if not user:
            return None
        return {
            "id": int(user["id"]),
            "full_name": str(user["full_name"]),
            "email": str(user["email"]),
        }
    except Exception as e:
        print(f"get_optional_current_user error: {e}", flush=True)
        return None


def require_current_user(request: Request) -> dict:
    """FastAPI dependency that enforces authentication and returns {id, full_name, email}."""
    user = get_optional_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required.")
    return user


def revoke_request_session(request: Request) -> None:
    """Delete the current request's session from user_sessions if present."""
    try:
        raw_token = extract_raw_token_from_request(request)
        if raw_token:
            delete_user_session(hash_session_token(raw_token))
    except Exception as e:
        traceback.print_exc()
        print(f"revoke_request_session warning: {e}", flush=True)
