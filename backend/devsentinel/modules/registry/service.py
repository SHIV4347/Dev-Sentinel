"""
Registry service orchestrator for DevSentinel.

Manages the catalog of reusable components, triggers workspace indexing,
and provides semantic search and duplicate detection capabilities.
"""

from __future__ import annotations

import re
from functools import lru_cache
from pathlib import Path

from devsentinel.core.exceptions import AnalysisError
from devsentinel.core.logging import get_logger
from devsentinel.modules.registry.indexer import ASTIndexer
from devsentinel.modules.registry.models import (
    ComponentType,
    RegistryEntry,
    RegistrySearchResult,
)

logger = get_logger(__name__)

# Standard directories to skip during workspace scanning
IGNORE_DIRS: set[str] = {
    ".git",
    ".hg",
    ".svn",
    ".venv",
    "venv",
    "env",
    "__pycache__",
    ".pytest_cache",
    ".ruff_cache",
    "node_modules",
    "dist",
    "build",
    ".agents",
    "tests",  # Skip test fixtures to catalog production utilities
}


class RegistryService:
    """In-memory catalog and discovery engine for shared components."""

    def __init__(self, indexer: ASTIndexer | None = None) -> None:
        self.indexer = indexer or ASTIndexer()
        self._catalog: dict[str, RegistryEntry] = {}

    def index_workspace(self, workspace_root: Path | str) -> int:
        """
        Scan all non-ignored Python files in a workspace and index their components.

        Args:
            workspace_root: Root directory of target repository or backend.

        Returns:
            Total count of new/updated components registered.
        """
        root = Path(workspace_root).resolve()
        if not root.is_dir():
            raise AnalysisError(f"Workspace path does not exist or is not a directory: {root}")

        py_files: list[Path] = []
        for path in root.rglob("*.py"):
            if not any(ignored in path.parts for ignored in IGNORE_DIRS):
                py_files.append(path)

        indexed_count = 0
        for py_file in py_files:
            entries = self.indexer.index_file(py_file, base_dir=root)
            for entry in entries:
                self._catalog[entry.id] = entry
                indexed_count += 1

        logger.info(
            "Workspace indexing completed",
            extra={
                "workspace": str(root),
                "files_scanned": len(py_files),
                "components_indexed": indexed_count,
            },
        )
        return indexed_count

    def register_entry(self, entry: RegistryEntry) -> None:
        """Manually register or update a single component entry."""
        self._catalog[entry.id] = entry

    def get_by_id(self, component_id: str) -> RegistryEntry | None:
        """Retrieve a specific component by unique id."""
        return self._catalog.get(component_id)

    def list_components(
        self,
        component_type: ComponentType | None = None,
        limit: int = 100,
        offset: int = 0,
    ) -> list[RegistryEntry]:
        """
        List registered components with optional type filtering and slicing.

        Args:
            component_type: Optional filter by ComponentType enum.
            limit: Maximum items to return.
            offset: Number of items to skip.

        Returns:
            List of matching RegistryEntry objects.
        """
        entries = list(self._catalog.values())
        if component_type:
            entries = [e for e in entries if e.component_type == component_type]

        # Sort predictably by name
        entries.sort(key=lambda x: (x.module_path, x.name))
        return entries[offset : offset + limit]

    def count(self, component_type: ComponentType | None = None) -> int:
        """Return total count of registered components."""
        if component_type:
            return sum(1 for e in self._catalog.values() if e.component_type == component_type)
        return len(self._catalog)

    def search(self, query: str, limit: int = 10) -> list[RegistrySearchResult]:
        """
        Search catalog using semantic keyword matching and scoring.

        Args:
            query: User or agent prompt string.
            limit: Maximum ranked matches to return.

        Returns:
            Ranked list of RegistrySearchResult objects.
        """
        clean_query = query.strip().lower()
        if not clean_query:
            return []

        tokens = set(re.findall(r"\b[a-zA-Z0-9_]{2,}\b", clean_query))
        results: list[RegistrySearchResult] = []

        for entry in self._catalog.values():
            score = 0.0
            matched_tags: list[str] = []

            # 1. Exact match on component name
            if entry.name.lower() == clean_query:
                score += 20.0

            # 2. Substring match on component name
            elif clean_query in entry.name.lower():
                score += 10.0

            # 3. Token-based matching on name, module, tags, docstring
            for token in tokens:
                if token in entry.name.lower():
                    score += 5.0
                if token in entry.module_path.lower():
                    score += 3.0
                if token in entry.tags:
                    score += 4.0
                    matched_tags.append(token)
                if entry.docstring and token in entry.docstring.lower():
                    score += 1.5

            if score > 0.0:
                results.append(
                    RegistrySearchResult(
                        entry=entry,
                        score=round(score, 2),
                        matched_tags=sorted(set(matched_tags)),
                    )
                )

        results.sort(key=lambda r: r.score, reverse=True)
        return results[:limit]

    def detect_duplicates(self, name: str, signature: str | None = None) -> list[RegistryEntry]:
        """
        Detect existing components that may duplicate a proposed function or class.

        Args:
            name: Proposed name for a function or class.
            signature: Optional proposed signature.

        Returns:
            List of existing RegistryEntry items with overlapping purpose.
        """
        search_results = self.search(name, limit=5)
        # Filter for close matches (score >= 5.0)
        return [res.entry for res in search_results if res.score >= 5.0]

    def clear(self) -> None:
        """Clear all registered components in catalog."""
        self._catalog.clear()


@lru_cache(maxsize=1)
def get_registry_service() -> RegistryService:
    """Cached singleton instance of RegistryService."""
    return RegistryService()
