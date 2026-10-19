"""
Data models for the Reusable Code Registry module.

Represents indexed code components, classification types, and search results.
"""

from __future__ import annotations

from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field


class ComponentType(StrEnum):
    """Classification of indexed reusable components."""

    FUNCTION = "function"
    CLASS = "class"
    HOOK = "hook"
    ENDPOINT = "endpoint"
    MODEL = "model"


class RegistryEntry(BaseModel):
    """Authoritative metadata for an indexed reusable code component."""

    model_config = ConfigDict(frozen=True)

    id: str = Field(..., description="Unique identifier (module_path:name)")
    name: str = Field(..., description="Function or class name")
    component_type: ComponentType = Field(..., description="Type of component")
    module_path: str = Field(..., description="Dot-separated import path")
    file_path: str = Field(..., description="Relative or absolute file path")
    line_number: int = Field(..., ge=1, description="1-indexed line number in source")
    signature: str = Field(..., description="Full parameter and return signature")
    docstring: str | None = Field(default=None, description="Extracted docstring if present")
    tags: list[str] = Field(default_factory=list, description="Searchable semantic keywords/tags")


class RegistrySearchResult(BaseModel):
    """Ranked search match for component discovery."""

    model_config = ConfigDict(frozen=True)

    entry: RegistryEntry
    score: float = Field(..., ge=0.0, description="Relevance ranking score")
    matched_tags: list[str] = Field(default_factory=list, description="Tags that matched query")


class IndexWorkspaceRequest(BaseModel):
    """Payload for initiating a workspace AST index scan."""

    workspace_root: str | None = Field(
        default=None,
        description="Path to workspace root. Defaults to current working directory.",
    )


class IndexWorkspaceResponse(BaseModel):
    """Result of an indexing operation."""

    workspace_root: str
    files_scanned: int
    components_indexed: int
