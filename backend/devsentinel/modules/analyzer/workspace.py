"""
Workspace structure and dependency analyzer for DevSentinel.

Implements FR-003: language detection, framework detection via manifest files,
top-level structure mapping, and dependency file discovery.
"""

from __future__ import annotations

import json
from pathlib import Path

from devsentinel.core.exceptions import AnalysisError
from devsentinel.core.logging import get_logger
from devsentinel.modules.analyzer.models import (
    FrameworkInfo,
    LanguageStats,
    WorkspaceAnalysisResult,
)

logger = get_logger(__name__)

# Extension to language mapping
EXTENSION_LANGUAGE_MAP: dict[str, str] = {
    ".py": "Python",
    ".ts": "TypeScript",
    ".tsx": "TypeScript",
    ".js": "JavaScript",
    ".jsx": "JavaScript",
    ".mjs": "JavaScript",
    ".cjs": "JavaScript",
    ".html": "HTML",
    ".htm": "HTML",
    ".css": "CSS",
    ".scss": "CSS",
    ".sass": "CSS",
    ".json": "JSON",
    ".yaml": "YAML",
    ".yml": "YAML",
    ".md": "Markdown",
    ".sh": "Shell",
    ".bash": "Shell",
    ".ps1": "PowerShell",
    ".sql": "SQL",
    ".rs": "Rust",
    ".go": "Go",
}

# Recognized dependency manifest filenames
DEPENDENCY_MANIFEST_NAMES: set[str] = {
    "pyproject.toml",
    "requirements.txt",
    "requirements-dev.txt",
    "Pipfile",
    "package.json",
    "package-lock.json",
    "pnpm-lock.yaml",
    "yarn.lock",
    "Cargo.toml",
    "go.mod",
}

IGNORED_DIRECTORIES: set[str] = {
    ".git",
    ".venv",
    "venv",
    "node_modules",
    "__pycache__",
    "dist",
    "build",
    ".pytest_cache",
    ".ruff_cache",
}


class WorkspaceAnalyzer:
    """Analyzes repository structure, languages, frameworks, and manifests."""

    def analyze(self, workspace_path: Path | str) -> WorkspaceAnalysisResult:
        """
        Analyze a workspace directory.

        Args:
            workspace_path: Path to the target workspace root.

        Returns:
            Structured WorkspaceAnalysisResult.

        Raises:
            AnalysisError: If the directory does not exist or is not a directory.
        """
        root = Path(workspace_path).resolve()
        if not root.exists() or not root.is_dir():
            raise AnalysisError(f"Target workspace is not a valid directory: {root}")

        # Top-level directories
        top_level_dirs = sorted(
            [
                p.name
                for p in root.iterdir()
                if p.is_dir() and p.name not in IGNORED_DIRECTORIES and not p.name.startswith(".")
            ]
        )

        # File classification
        lang_counts: dict[str, list[str]] = {}
        dependency_files: list[str] = []
        total_files = 0

        for path in root.rglob("*"):
            if not path.is_file():
                continue
            if self._is_in_ignored_dir(path, root):
                continue

            total_files += 1

            # Dependency manifest check
            if path.name in DEPENDENCY_MANIFEST_NAMES:
                rel_path = str(path.relative_to(root)).replace("\\", "/")
                dependency_files.append(rel_path)

            # Language check
            ext = path.suffix.lower()
            if ext in EXTENSION_LANGUAGE_MAP:
                lang = EXTENSION_LANGUAGE_MAP[ext]
                if lang not in lang_counts:
                    lang_counts[lang] = []
                lang_counts[lang].append(ext)

        # Build language stats
        languages: list[LanguageStats] = []
        for lang_name, exts in sorted(lang_counts.items(), key=lambda x: len(x[1]), reverse=True):
            unique_exts = sorted(set(exts))
            languages.append(
                LanguageStats(
                    name=lang_name,
                    file_count=len(exts),
                    extensions=unique_exts,
                )
            )

        # Detect frameworks via manifests
        frameworks = self._detect_frameworks(root, dependency_files)

        return WorkspaceAnalysisResult(
            workspace_path=str(root).replace("\\", "/"),
            total_files=total_files,
            top_level_directories=top_level_dirs,
            languages=languages,
            frameworks=frameworks,
            dependency_files=sorted(dependency_files),
        )

    def _is_in_ignored_dir(self, path: Path, root: Path) -> bool:
        """Check if any parent component is an ignored directory."""
        try:
            rel_parts = path.relative_to(root).parts[:-1]
        except ValueError:
            return True
        return any(part in IGNORED_DIRECTORIES for part in rel_parts)

    def _detect_frameworks(self, root: Path, manifests: list[str]) -> list[FrameworkInfo]:
        """Detect web and backend frameworks by inspecting manifest contents."""
        frameworks: list[FrameworkInfo] = []

        for rel_manifest in manifests:
            manifest_path = root / rel_manifest
            if not manifest_path.is_file():
                continue

            fname = manifest_path.name
            if fname == "package.json":
                frameworks.extend(self._inspect_package_json(manifest_path, rel_manifest))
            elif fname in ("pyproject.toml", "requirements.txt"):
                frameworks.extend(self._inspect_python_manifest(manifest_path, rel_manifest))

        return frameworks

    def _inspect_package_json(self, path: Path, rel_path: str) -> list[FrameworkInfo]:
        """Detect JavaScript/TypeScript frameworks in package.json."""
        detected: list[FrameworkInfo] = []
        try:
            content = json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            return detected

        deps: dict[str, str] = {}
        deps.update(content.get("dependencies", {}))
        deps.update(content.get("devDependencies", {}))

        known_node_frameworks = {
            "react": "React",
            "next": "Next.js",
            "vue": "Vue",
            "express": "Express",
            "vite": "Vite",
            "tailwindcss": "Tailwind CSS",
            "@angular/core": "Angular",
            "svelte": "Svelte",
        }

        for pkg, name in known_node_frameworks.items():
            if pkg in deps:
                detected.append(
                    FrameworkInfo(
                        name=name,
                        language="TypeScript/JavaScript",
                        manifest_file=rel_path,
                        version=deps[pkg],
                    )
                )

        return detected

    def _inspect_python_manifest(self, path: Path, rel_path: str) -> list[FrameworkInfo]:
        """Detect Python frameworks in pyproject.toml or requirements.txt."""
        detected: list[FrameworkInfo] = []
        try:
            text = path.read_text(encoding="utf-8").lower()
        except Exception:
            return detected

        known_py_frameworks = [
            ("fastapi", "FastAPI"),
            ("django", "Django"),
            ("flask", "Flask"),
            ("starlette", "Starlette"),
            ("tornado", "Tornado"),
            ("celery", "Celery"),
        ]

        for pkg, name in known_py_frameworks:
            if pkg in text:
                detected.append(
                    FrameworkInfo(
                        name=name,
                        language="Python",
                        manifest_file=rel_path,
                    )
                )

        return detected
