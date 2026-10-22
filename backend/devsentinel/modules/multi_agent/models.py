"""
Data models for the Multi-Agent Platform & Fleet Extensibility module.

Supports generating and provisioning governance policies across major AI coding
agent ecosystems: Google Antigravity, Claude Code, Cursor IDE, and GitHub Copilot.
"""

from __future__ import annotations

from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field


class AgentPlatform(StrEnum):
    """Supported AI coding agent platforms."""

    ANTIGRAVITY = "antigravity"
    CLAUDE_CODE = "claude_code"
    CURSOR = "cursor"
    COPILOT = "copilot"
    GITHUB_ACTIONS = "github_actions"


class AgentRuleFile(BaseModel):
    """A generated governance rule or configuration file."""

    model_config = ConfigDict(frozen=True)

    path: str = Field(..., description="Relative destination path in repository")
    content: str = Field(..., description="Rendered file content")
    description: str = Field(..., description="Role and purpose of this configuration file")
    platform: AgentPlatform = Field(..., description="Target platform identifier")


class FleetProvisionRequest(BaseModel):
    """Request payload to provision multi-agent governance rules."""

    model_config = ConfigDict(frozen=True)

    target_path: str = Field(default=".", description="Target workspace directory")
    project_name: str = Field(default="Project", description="Name of the governed project")
    platforms: list[AgentPlatform] = Field(
        default_factory=lambda: [
            AgentPlatform.ANTIGRAVITY,
            AgentPlatform.CLAUDE_CODE,
            AgentPlatform.CURSOR,
            AgentPlatform.COPILOT,
            AgentPlatform.GITHUB_ACTIONS,
        ],
        description="Target agent ecosystems to provision",
    )
    include_ci: bool = Field(default=True, description="Whether to include GitHub Actions CI gate")


class FleetProvisionResult(BaseModel):
    """Result summary of provisioning multi-agent governance rules."""

    model_config = ConfigDict(frozen=True)

    target_path: str = Field(..., description="Target workspace root")
    created_files: list[str] = Field(default_factory=list, description="List of generated file paths")
    platforms_configured: list[str] = Field(default_factory=list, description="Configured platforms")
    success: bool = Field(default=True)
    message: str = Field(..., description="Human-readable result summary")


class PlatformMetadata(BaseModel):
    """Metadata detailing how DevSentinel integrates with an AI agent platform."""

    model_config = ConfigDict(frozen=True)

    id: AgentPlatform = Field(..., description="Platform identifier")
    name: str = Field(..., description="Platform display name")
    description: str = Field(..., description="Integration summary")
    rules_file: str = Field(..., description="Primary rule/context manifest")
    hook_support: str = Field(..., description="Lifecycle interception mechanism")
    badge: str = Field(..., description="Display status or version badge")
