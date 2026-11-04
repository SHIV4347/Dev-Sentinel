"""
Authentication and User Identity service for DevSentinel.

Implements SQLite-backed credential storage, PBKDF2-HMAC password hashing,
and cryptographically signed HMAC bearer tokens.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
from datetime import UTC, datetime
from pathlib import Path

from devsentinel.core.config import get_settings
from devsentinel.core.exceptions import DevSentinelError
from devsentinel.core.logging import get_logger
from devsentinel.modules.auth.models import (
    AuthTokenResponse,
    UserProfile,
    UserRegisterRequest,
    UserRole,
    WorkspaceItem,
)

logger = get_logger(__name__)

# Server secret for HMAC token signing (persisted in DB settings or derived)
TOKEN_SECRET_KEY = os.environ.get("DEVSENTINEL_TOKEN_SECRET", "devsentinel-governance-sign-key")


class AuthenticationError(DevSentinelError):
    """Raised on invalid credentials or malformed tokens."""


class AuthService:
    """Manages user registration, authentication, and session tokens."""

    def __init__(self, db_path: Path | str | None = None) -> None:
        settings = get_settings()
        if db_path is None:
            db_dir = settings.workspace_root
            self.db_path = Path(db_dir) / "devsentinel.db"
        else:
            self.db_path = Path(db_path)

        self._init_db()

    def _get_connection(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(self.db_path))
        conn.row_factory = sqlite3.Row
        return conn

    def _init_db(self) -> None:
        """Create users and workspaces tables if not exists and seed default personas."""
        with self._get_connection() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS users (
                    id TEXT PRIMARY KEY,
                    email TEXT UNIQUE NOT NULL,
                    password_hash TEXT NOT NULL,
                    salt TEXT NOT NULL,
                    name TEXT NOT NULL,
                    role TEXT NOT NULL,
                    workspace TEXT NOT NULL,
                    created_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS workspaces (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    name TEXT NOT NULL,
                    path TEXT NOT NULL,
                    is_active INTEGER NOT NULL DEFAULT 1,
                    created_at TEXT NOT NULL
                )
                """
            )
            conn.commit()

        # Seed demo personas if database has no users
        self._seed_default_personas()

    def _seed_default_personas(self) -> None:
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT COUNT(*) FROM users")
            count = cursor.fetchone()[0]
            if count == 0:
                demo_users = [
                    (
                        "usr_alex_architect",
                        "alex.vance@devsentinel.local",
                        "Alex Vance",
                        UserRole.LEAD_ARCHITECT.value,
                        "dev-sentinel (Primary)",
                        "password123",
                    ),
                    (
                        "usr_elena_security",
                        "elena.rostova@devsentinel.local",
                        "Elena Rostova",
                        UserRole.SECURITY_OFFICER.value,
                        "dev-sentinel (Primary)",
                        "password123",
                    ),
                    (
                        "usr_devon_ai",
                        "devon.miles@devsentinel.local",
                        "Devon Miles",
                        UserRole.AI_ENGINEER.value,
                        "dev-sentinel (Primary)",
                        "password123",
                    ),
                ]
                now_str = datetime.now(UTC).isoformat()
                ws_root = str(get_settings().workspace_root)
                for uid, email, name, role, ws, pwd in demo_users:
                    salt = secrets.token_hex(16)
                    pwd_hash = self._hash_password(pwd, salt)
                    cursor.execute(
                        """
                        INSERT INTO users (id, email, password_hash, salt, name, role, workspace, created_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (uid, email, pwd_hash, salt, name, role, ws, now_str),
                    )
                    cursor.execute(
                        """
                        INSERT OR IGNORE INTO workspaces (id, user_id, name, path, is_active, created_at)
                        VALUES (?, ?, ?, ?, 1, ?)
                        """,
                        (f"ws_{uid}", uid, "Dev Sentinel (Active Local Repository)", ws_root, now_str),
                    )
                conn.commit()
                logger.info("Seeded 3 default DevSentinel personas into SQLite")

    @staticmethod
    def _hash_password(password: str, salt: str) -> str:
        key = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000)
        return key.hex()

    def _create_token(self, user_id: str) -> str:
        """Generate a signed HMAC token encoding user_id and expiration."""
        payload = {
            "uid": user_id,
            "exp": int(time.time()) + 86400 * 7,  # 7 days
            "nonce": secrets.token_hex(8),
        }
        raw_bytes = json.dumps(payload).encode("utf-8")
        b64_payload = base64.urlsafe_b64encode(raw_bytes).decode("utf-8").rstrip("=")
        signature = hmac.new(
            TOKEN_SECRET_KEY.encode("utf-8"),
            b64_payload.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()
        return f"{b64_payload}.{signature}"

    def verify_token(self, token: str) -> UserProfile:
        """Validate bearer token and return authenticated UserProfile."""
        if not token or "." not in token:
            raise AuthenticationError("Malformed authentication token.")

        b64_payload, signature = token.split(".", 1)
        expected_sig = hmac.new(
            TOKEN_SECRET_KEY.encode("utf-8"),
            b64_payload.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        if not hmac.compare_digest(signature, expected_sig):
            raise AuthenticationError("Invalid token signature or token expired.")

        # Decode payload
        padding = "=" * (-len(b64_payload) % 4)
        try:
            payload_str = base64.urlsafe_b64decode(b64_payload + padding).decode("utf-8")
            payload = json.loads(payload_str)
        except Exception as exc:
            raise AuthenticationError("Failed to decode token payload.") from exc

        if payload.get("exp", 0) < time.time():
            raise AuthenticationError("Session token has expired.")

        user_id = payload.get("uid")
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
            row = cursor.fetchone()
            if not row:
                raise AuthenticationError("User not found.")

            return UserProfile(
                id=row["id"],
                email=row["email"],
                name=row["name"],
                role=row["role"],
                workspace=row["workspace"],
                created_at=row["created_at"],
            )

    def register_user(self, req: UserRegisterRequest) -> AuthTokenResponse:
        """Register a new user in the SQLite database."""
        email_clean = req.email.strip().lower()
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT id FROM users WHERE email = ?", (email_clean,))
            if cursor.fetchone():
                raise AuthenticationError(f"User with email '{email_clean}' already exists.")

            user_id = f"usr_{secrets.token_hex(8)}"
            salt = secrets.token_hex(16)
            pwd_hash = self._hash_password(req.password, salt)
            now_str = datetime.now(UTC).isoformat()

            cursor.execute(
                """
                INSERT INTO users (id, email, password_hash, salt, name, role, workspace, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (user_id, email_clean, pwd_hash, salt, req.name, req.role, req.workspace, now_str),
            )
            conn.commit()

        profile = UserProfile(
            id=user_id,
            email=email_clean,
            name=req.name,
            role=req.role,
            workspace=req.workspace,
            created_at=now_str,
        )
        token = self._create_token(user_id)
        return AuthTokenResponse(access_token=token, user=profile)

    def login_user(self, email: str, password: str) -> AuthTokenResponse:
        """Authenticate user by email and password."""
        email_clean = email.strip().lower()
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM users WHERE email = ?", (email_clean,))
            row = cursor.fetchone()
            if not row:
                raise AuthenticationError("Invalid email or password.")

            salt = row["salt"]
            expected_hash = self._hash_password(password, salt)
            if not hmac.compare_digest(row["password_hash"], expected_hash):
                raise AuthenticationError("Invalid email or password.")

            profile = UserProfile(
                id=row["id"],
                email=row["email"],
                name=row["name"],
                role=row["role"],
                workspace=row["workspace"],
                created_at=row["created_at"],
            )
            token = self._create_token(row["id"])
            return AuthTokenResponse(access_token=token, user=profile)

    def demo_login(self, demo_id: str) -> AuthTokenResponse:
        """Fast instant login using one of the pre-configured persona profiles."""
        persona_map = {
            "architect": "usr_alex_architect",
            "security": "usr_elena_security",
            "ai_eng": "usr_devon_ai",
        }
        uid = persona_map.get(demo_id, "usr_alex_architect")
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM users WHERE id = ?", (uid,))
            row = cursor.fetchone()
            if not row:
                # Fallback to any user
                cursor.execute("SELECT * FROM users LIMIT 1")
                row = cursor.fetchone()

            if not row:
                raise AuthenticationError("Demo user unavailable.")

            profile = UserProfile(
                id=row["id"],
                email=row["email"],
                name=row["name"],
                role=row["role"],
                workspace=row["workspace"],
                created_at=row["created_at"],
            )
            token = self._create_token(row["id"])
            return AuthTokenResponse(access_token=token, user=profile)

    def create_user_workspace(self, user_id: str, name: str, path: str) -> WorkspaceItem:
        """Register a new repository workspace directory for a user."""
        resolved = Path(path).resolve()
        if not resolved.exists():
            raise AuthenticationError(f"Directory path '{path}' does not exist on filesystem.")
        if not resolved.is_dir():
            raise AuthenticationError(f"Path '{path}' is not a directory.")

        ws_id = f"ws_{secrets.token_hex(8)}"
        now_str = datetime.now(UTC).isoformat()
        with self._get_connection() as conn:
            cursor = conn.cursor()
            # If user has no active workspaces, set this one active
            cursor.execute("SELECT COUNT(*) FROM workspaces WHERE user_id = ? AND is_active = 1", (user_id,))
            has_active = cursor.fetchone()[0] > 0
            is_active = 0 if has_active else 1

            cursor.execute(
                """
                INSERT INTO workspaces (id, user_id, name, path, is_active, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (ws_id, user_id, name.strip(), str(resolved), is_active, now_str),
            )
            if is_active:
                cursor.execute("UPDATE users SET workspace = ? WHERE id = ?", (name.strip(), user_id))
            conn.commit()

        return WorkspaceItem(
            id=ws_id,
            user_id=user_id,
            name=name.strip(),
            path=str(resolved),
            is_active=bool(is_active),
            created_at=now_str,
        )

    def list_user_workspaces(self, user_id: str) -> list[WorkspaceItem]:
        """List all registered workspaces belonging to a user."""
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                "SELECT * FROM workspaces WHERE user_id = ? ORDER BY is_active DESC, created_at DESC",
                (user_id,),
            )
            rows = cursor.fetchall()
            return [
                WorkspaceItem(
                    id=row["id"],
                    user_id=row["user_id"],
                    name=row["name"],
                    path=row["path"],
                    is_active=bool(row["is_active"]),
                    created_at=row["created_at"],
                )
                for row in rows
            ]

    def get_user_active_workspace(self, user_id: str) -> WorkspaceItem | None:
        """Return the active workspace for a user if configured."""
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                "SELECT * FROM workspaces WHERE user_id = ? AND is_active = 1 LIMIT 1",
                (user_id,),
            )
            row = cursor.fetchone()
            if not row:
                return None
            return WorkspaceItem(
                id=row["id"],
                user_id=row["user_id"],
                name=row["name"],
                path=row["path"],
                is_active=True,
                created_at=row["created_at"],
            )

    def set_active_workspace(self, user_id: str, workspace_id: str) -> WorkspaceItem:
        """Switch user's active workspace."""
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM workspaces WHERE id = ? AND user_id = ?", (workspace_id, user_id))
            row = cursor.fetchone()
            if not row:
                raise AuthenticationError(f"Workspace '{workspace_id}' not found for user.")

            cursor.execute("UPDATE workspaces SET is_active = 0 WHERE user_id = ?", (user_id,))
            cursor.execute("UPDATE workspaces SET is_active = 1 WHERE id = ?", (workspace_id,))
            cursor.execute("UPDATE users SET workspace = ? WHERE id = ?", (row["name"], user_id))
            conn.commit()

            return WorkspaceItem(
                id=row["id"],
                user_id=row["user_id"],
                name=row["name"],
                path=row["path"],
                is_active=True,
                created_at=row["created_at"],
            )

    @staticmethod
    def list_workspaces() -> list[str]:
        """Return available local repositories and workspaces."""
        settings = get_settings()
        ws_root = settings.workspace_root
        return [
            f"{ws_root.name} (Active Local Repository)",
            "devsentinel-governance-core",
            "frontend-mission-control",
        ]
