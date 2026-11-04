"""
Data models for the Authentication and User Identity module.
"""

from __future__ import annotations

from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field


class UserRole(StrEnum):
    """User roles within the DevSentinel governance platform."""

    LEAD_ARCHITECT = "Lead Architect"
    SECURITY_OFFICER = "Security Officer"
    AI_ENGINEER = "AI Engineer"
    GUEST_DEVELOPER = "Guest Developer"


class UserProfile(BaseModel):
    """Public profile for an authenticated user."""

    model_config = ConfigDict(frozen=True)

    id: str = Field(..., description="Unique user identifier")
    email: str = Field(..., description="User's email address")
    name: str = Field(..., description="Full display name")
    role: str = Field(..., description="Assigned governance role")
    workspace: str = Field(..., description="Current primary workspace")
    created_at: str = Field(..., description="ISO 8601 registration timestamp")


class UserRegisterRequest(BaseModel):
    """Payload to register a new user."""

    model_config = ConfigDict(frozen=True)

    email: str = Field(..., min_length=3, description="Work email address")
    password: str = Field(..., min_length=6, description="User password (min 6 chars)")
    name: str = Field(..., min_length=2, description="Full display name")
    role: str = Field(default=UserRole.LEAD_ARCHITECT, description="User governance role")
    workspace: str = Field(default="dev-sentinel", description="Primary workspace name")


class UserLoginRequest(BaseModel):
    """Payload to authenticate an existing user."""

    model_config = ConfigDict(frozen=True)

    email: str = Field(..., min_length=3, description="User email address")
    password: str = Field(..., description="User password")


class DemoLoginRequest(BaseModel):
    """Payload to request an instant demo persona session."""

    model_config = ConfigDict(frozen=True)

    demo_id: str = Field(
        default="architect",
        description="Demo persona identifier ('architect', 'security', 'ai_eng')",
    )


class AuthTokenResponse(BaseModel):
    """Standard authentication token response."""

    model_config = ConfigDict(frozen=True)

    access_token: str = Field(..., description="Signed bearer authorization token")
    token_type: str = Field(default="Bearer")
    user: UserProfile = Field(..., description="Authenticated user profile")


class WorkspaceItem(BaseModel):
    """User registered project workspace."""

    model_config = ConfigDict(frozen=True)

    id: str = Field(..., description="Unique workspace identifier")
    user_id: str = Field(..., description="User ID owner of workspace")
    name: str = Field(..., description="Human-friendly project workspace name")
    path: str = Field(..., description="Filesystem directory path of repository")
    is_active: bool = Field(default=True, description="Whether this is the currently active workspace")
    created_at: str = Field(..., description="ISO timestamp")


class CreateWorkspaceRequest(BaseModel):
    """Payload to register a new project workspace directory."""

    model_config = ConfigDict(frozen=True)

    name: str = Field(..., min_length=1, description="Repository or project name")
    path: str = Field(..., min_length=1, description="Directory path on disk")
