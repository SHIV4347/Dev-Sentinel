"""
AST-based component indexer for Python code.

Extracts public functions, classes, models, and utilities along with their
signatures, docstrings, line numbers, and semantic search tags.
"""

from __future__ import annotations

import ast
import re
from pathlib import Path

from devsentinel.core.logging import get_logger
from devsentinel.modules.registry.models import ComponentType, RegistryEntry

logger = get_logger(__name__)

# Common stop words to exclude from auto-generated tags
STOP_WORDS = {
    "a",
    "an",
    "the",
    "and",
    "or",
    "in",
    "on",
    "at",
    "to",
    "for",
    "of",
    "with",
    "by",
    "from",
    "up",
    "about",
    "into",
    "over",
    "after",
    "is",
    "are",
    "was",
    "were",
    "be",
    "been",
    "being",
    "have",
    "has",
    "had",
    "do",
    "does",
    "did",
    "this",
    "that",
    "these",
    "those",
    "it",
    "its",
    "as",
    "if",
    "each",
    "all",
}


class ASTIndexer:
    """Extracts public functions, classes, and models from Python source files."""

    def __init__(self, include_private: bool = False) -> None:
        self.include_private = include_private

    def index_code(
        self,
        code: str,
        file_path: str = "<input>",
        module_path: str = "module",
    ) -> list[RegistryEntry]:
        """
        Parse Python source code and return a list of registry entries.

        Args:
            code: Source code string.
            file_path: Relative or display path of the file.
            module_path: Dot-separated module import path.

        Returns:
            List of extracted RegistryEntry items.
        """
        try:
            tree = ast.parse(code, filename=file_path)
        except SyntaxError as err:
            logger.warning(
                "Failed to parse AST due to syntax error",
                extra={"file": file_path, "error": str(err)},
            )
            return []

        entries: list[RegistryEntry] = []

        for node in tree.body:
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                if not self.include_private and node.name.startswith("_"):
                    continue
                entry = self._extract_function_entry(node, file_path, module_path)
                entries.append(entry)

            elif isinstance(node, ast.ClassDef):
                if not self.include_private and node.name.startswith("_"):
                    continue
                entry = self._extract_class_entry(node, file_path, module_path)
                entries.append(entry)

        return entries

    def index_file(
        self, file_path: Path | str, base_dir: Path | str | None = None
    ) -> list[RegistryEntry]:
        """
        Read and index an on-disk Python source file.

        Args:
            file_path: Path to the .py file.
            base_dir: Optional base directory to compute relative module path.

        Returns:
            List of extracted RegistryEntry items.
        """
        target_path = Path(file_path).resolve()
        if not target_path.is_file() or target_path.suffix != ".py":
            return []

        try:
            code = target_path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            try:
                code = target_path.read_text(encoding="latin-1")
            except Exception as exc:
                logger.warning(
                    "Failed to read file for AST indexing",
                    extra={"file": str(target_path), "error": str(exc)},
                )
                return []

        # Derive relative file path and module path
        if base_dir:
            base_path = Path(base_dir).resolve()
            try:
                rel_path = target_path.relative_to(base_path)
                # Remove suffix and convert parts to module path
                parts = list(rel_path.with_suffix("").parts)
                if parts and parts[-1] == "__init__":
                    parts.pop()
                module_path = ".".join(parts) if parts else target_path.stem
                display_file = str(rel_path).replace("\\", "/")
            except ValueError:
                module_path = target_path.stem
                display_file = str(target_path).replace("\\", "/")
        else:
            module_path = target_path.stem
            display_file = str(target_path).replace("\\", "/")

        return self.index_code(code, file_path=display_file, module_path=module_path)

    def _extract_function_entry(
        self,
        node: ast.FunctionDef | ast.AsyncFunctionDef,
        file_path: str,
        module_path: str,
    ) -> RegistryEntry:
        """Extract entry metadata for a function or async function."""
        docstring = ast.get_docstring(node)
        signature = self._build_function_signature(node)
        tags = self._generate_tags(node.name, module_path, docstring)

        comp_type = ComponentType.FUNCTION
        # Identify endpoints or hooks by decorator / naming convention
        for decorator in node.decorator_list:
            dec_name = self._get_decorator_name(decorator)
            if any(
                ep in dec_name.lower() for ep in ("get", "post", "put", "delete", "patch", "route")
            ):
                comp_type = ComponentType.ENDPOINT
                tags.append("endpoint")
                break

        return RegistryEntry(
            id=f"{module_path}:{node.name}",
            name=node.name,
            component_type=comp_type,
            module_path=module_path,
            file_path=file_path,
            line_number=node.lineno,
            signature=signature,
            docstring=docstring,
            tags=tags,
        )

    def _extract_class_entry(
        self,
        node: ast.ClassDef,
        file_path: str,
        module_path: str,
    ) -> RegistryEntry:
        """Extract entry metadata for a class definition."""
        docstring = ast.get_docstring(node)
        signature = self._build_class_signature(node)
        tags = self._generate_tags(node.name, module_path, docstring)

        # Classify as MODEL if it subclasses BaseModel, Schema, etc.
        comp_type = ComponentType.CLASS
        for base in node.bases:
            base_repr = ast.unparse(base)
            if any(m in base_repr for m in ("BaseModel", "Model", "Schema", "BaseSettings")):
                comp_type = ComponentType.MODEL
                tags.append("model")
                tags.append("pydantic")
                break

        return RegistryEntry(
            id=f"{module_path}:{node.name}",
            name=node.name,
            component_type=comp_type,
            module_path=module_path,
            file_path=file_path,
            line_number=node.lineno,
            signature=signature,
            docstring=docstring,
            tags=tags,
        )

    def _build_function_signature(self, node: ast.FunctionDef | ast.AsyncFunctionDef) -> str:
        """Render a readable parameter and return type signature string."""
        prefix = "async def " if isinstance(node, ast.AsyncFunctionDef) else "def "
        try:
            args_str = ast.unparse(node.args)
        except Exception:
            args_str = "..."

        ret_str = ""
        if node.returns is not None:
            try:
                ret_str = f" -> {ast.unparse(node.returns)}"
            except Exception:
                ret_str = ""

        return f"{prefix}{node.name}({args_str}){ret_str}"

    def _build_class_signature(self, node: ast.ClassDef) -> str:
        """Render class declaration signature with base classes."""
        if not node.bases:
            return f"class {node.name}"
        bases_str = ", ".join(ast.unparse(b) for b in node.bases)
        return f"class {node.name}({bases_str})"

    def _get_decorator_name(self, node: ast.expr) -> str:
        """Extract identifier string from a decorator AST node."""
        try:
            return ast.unparse(node)
        except Exception:
            return ""

    def _generate_tags(self, name: str, module_path: str, docstring: str | None) -> list[str]:
        """Generate deduplicated lowercase semantic search tokens."""
        raw_tokens: set[str] = set()

        # Split snake_case and camelCase
        name_words = re.sub(r"([a-z])([A-Z])", r"\1 \2", name).replace("_", " ").lower().split()
        raw_tokens.update(name_words)

        # Split module path parts
        for part in module_path.lower().split("."):
            raw_tokens.update(part.split("_"))

        # Extract words from first line of docstring
        if docstring:
            first_line = docstring.strip().splitlines()[0].lower()
            doc_words = re.findall(r"\b[a-z]{3,}\b", first_line)
            raw_tokens.update(doc_words)

        # Filter out numbers and stop words
        filtered = [
            t for t in sorted(raw_tokens) if len(t) >= 2 and t not in STOP_WORDS and not t.isdigit()
        ]
        return filtered
