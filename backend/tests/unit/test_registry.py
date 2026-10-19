"""
Unit tests for Reusable Code Registry module and AST Indexer.
"""

from __future__ import annotations

from pathlib import Path

import pytest
from devsentinel.integrations.antigravity.hooks.registry_advisor import (
    process_advisor_query,
    process_hook_payload,
)
from devsentinel.modules.registry.indexer import ASTIndexer
from devsentinel.modules.registry.models import ComponentType, RegistryEntry
from devsentinel.modules.registry.service import RegistryService


@pytest.fixture
def sample_python_code() -> str:
    return '''"""Sample module for testing AST indexing."""

from pydantic import BaseModel

class UserProfile(BaseModel):
    """User account representation in database."""
    username: str
    email: str


def format_date_string(dt: str, format_pattern: str = "%Y-%m-%d") -> str:
    """Format an ISO date string to a human readable pattern."""
    return dt


async def fetch_remote_resource(url: str, timeout: int = 30) -> dict:
    """Download JSON resource from remote URL."""
    return {"status": "ok"}


def _private_helper():
    """This should be ignored by default."""
    pass
'''


def test_ast_indexer_extracts_components(sample_python_code: str):
    indexer = ASTIndexer()
    entries = indexer.index_code(
        sample_python_code, file_path="sample.py", module_path="sample_pkg.sample"
    )

    # 3 public components: UserProfile (MODEL), format_date_string (FUNCTION), fetch_remote_resource (FUNCTION)
    assert len(entries) == 3

    names = {e.name for e in entries}
    assert "UserProfile" in names
    assert "format_date_string" in names
    assert "fetch_remote_resource" in names
    assert "_private_helper" not in names


def test_ast_indexer_class_model_detection(sample_python_code: str):
    indexer = ASTIndexer()
    entries = indexer.index_code(sample_python_code)
    model_entry = next(e for e in entries if e.name == "UserProfile")

    assert model_entry.component_type == ComponentType.MODEL
    assert "pydantic" in model_entry.tags
    assert "model" in model_entry.tags
    assert "account" in model_entry.tags
    assert "class UserProfile(BaseModel)" in model_entry.signature


def test_ast_indexer_function_signatures(sample_python_code: str):
    indexer = ASTIndexer()
    entries = indexer.index_code(sample_python_code)
    func_entry = next(e for e in entries if e.name == "format_date_string")

    assert func_entry.component_type == ComponentType.FUNCTION
    assert "def format_date_string" in func_entry.signature
    assert "-> str" in func_entry.signature
    assert "date" in func_entry.tags
    assert "format" in func_entry.tags
    assert func_entry.docstring is not None
    assert "Format an ISO date string" in func_entry.docstring


def test_registry_service_index_and_search(tmp_path: Path, sample_python_code: str):
    # Create test package structure
    pkg_dir = tmp_path / "mypkg"
    pkg_dir.mkdir()
    (pkg_dir / "utils.py").write_text(sample_python_code, encoding="utf-8")

    service = RegistryService()
    count = service.index_workspace(tmp_path)
    assert count == 3
    assert service.count() == 3

    # Test exact search
    results = service.search("format_date_string")
    assert len(results) > 0
    assert results[0].entry.name == "format_date_string"
    assert results[0].score > 15.0

    # Test keyword search
    date_results = service.search("format date")
    assert len(date_results) > 0
    assert any(r.entry.name == "format_date_string" for r in date_results)

    # Test duplicate detection
    duplicates = service.detect_duplicates("format_date")
    assert len(duplicates) > 0
    assert duplicates[0].name == "format_date_string"


def test_registry_advisor_pre_invocation():
    service = RegistryService()
    entry = RegistryEntry(
        id="devsentinel.core.validators:resolve_safe_path",
        name="resolve_safe_path",
        component_type=ComponentType.FUNCTION,
        module_path="devsentinel.core.validators",
        file_path="backend/devsentinel/core/validators.py",
        line_number=20,
        signature="def resolve_safe_path(base_dir: Path, target: str) -> Path",
        docstring="Sanitize path against directory traversal.",
        tags=["path", "safe", "resolve", "traversal"],
    )
    service.register_entry(entry)

    # Advisor with relevant query
    result = process_advisor_query("resolve safe path traversal", service=service)
    assert "injectSteps" in result
    assert len(result["injectSteps"]) == 1
    assert "resolve_safe_path" in result["injectSteps"][0]["ephemeralMessage"]

    # Advisor with unrelated query
    unrelated = process_advisor_query("totally unrelated query 123", service=service)
    assert len(unrelated["injectSteps"]) == 0


def test_registry_advisor_payload_processing():
    payload = {"messages": [{"role": "user", "content": "I want to parse and format date strings"}]}
    # Should safely process without throwing error even if catalog is empty
    output = process_hook_payload(payload)
    assert "injectSteps" in output
