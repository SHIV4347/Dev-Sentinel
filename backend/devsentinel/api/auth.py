"""
Authentication and User Identity API endpoints for DevSentinel.
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Header, HTTPException

from devsentinel.core.responses import success_response
from devsentinel.modules.auth.models import (
    CreateWorkspaceRequest,
    DemoLoginRequest,
    UserLoginRequest,
    UserRegisterRequest,
)
from devsentinel.modules.auth.service import AuthenticationError, AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register")
def register(request: UserRegisterRequest) -> dict[str, Any]:
    """Register a new user account and receive authentication token."""
    service = AuthService()
    try:
        token_res = service.register_user(request)
        return success_response(data=token_res.model_dump())
    except AuthenticationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/login")
def login(request: UserLoginRequest) -> dict[str, Any]:
    """Authenticate with email and password."""
    service = AuthService()
    try:
        token_res = service.login_user(request.email, request.password)
        return success_response(data=token_res.model_dump())
    except AuthenticationError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc


@router.post("/demo-login")
def demo_login(request: DemoLoginRequest) -> dict[str, Any]:
    """One-click instant login into verified demo personas."""
    service = AuthService()
    try:
        token_res = service.demo_login(request.demo_id)
        return success_response(data=token_res.model_dump())
    except AuthenticationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/me")
def get_current_user(authorization: str | None = Header(None)) -> dict[str, Any]:
    """Validate bearer token and return the active user profile."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or malformed Authorization header.")

    token = authorization.split("Bearer ", 1)[1].strip()
    service = AuthService()
    try:
        profile = service.verify_token(token)
        return success_response(data=profile.model_dump())
    except AuthenticationError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc


@router.get("/workspaces")
def get_workspaces(authorization: str | None = Header(None)) -> dict[str, Any]:
    """List registered local repositories and monitored workspaces for the user."""
    service = AuthService()
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split("Bearer ", 1)[1].strip()
        try:
            profile = service.verify_token(token)
            user_ws = service.list_user_workspaces(profile.id)
            return success_response(data=[w.model_dump() for w in user_ws])
        except AuthenticationError:
            pass

    workspaces = service.list_workspaces()
    return success_response(
        data=[
            {"id": f"ws_default_{idx}", "name": w, "path": ".", "is_active": idx == 0}
            for idx, w in enumerate(workspaces)
        ]
    )


@router.post("/workspaces")
def add_workspace(
    request: CreateWorkspaceRequest,
    authorization: str | None = Header(None),
) -> dict[str, Any]:
    """Register a new repository workspace path for the current user."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or malformed Authorization header.")

    token = authorization.split("Bearer ", 1)[1].strip()
    service = AuthService()
    try:
        profile = service.verify_token(token)
        ws_item = service.create_user_workspace(profile.id, request.name, request.path)
        return success_response(data=ws_item.model_dump())
    except AuthenticationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/workspaces/{workspace_id}/activate")
def activate_workspace(
    workspace_id: str,
    authorization: str | None = Header(None),
) -> dict[str, Any]:
    """Switch active workspace for the current user."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or malformed Authorization header.")

    token = authorization.split("Bearer ", 1)[1].strip()
    service = AuthService()
    try:
        profile = service.verify_token(token)
        activated = service.set_active_workspace(profile.id, workspace_id)
        return success_response(data=activated.model_dump())
    except AuthenticationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
