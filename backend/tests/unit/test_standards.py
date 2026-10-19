"""
Unit tests for DevSentinel Standards Engine.
"""

from pathlib import Path

import pytest
from devsentinel.core.exceptions import ConfigurationError
from devsentinel.modules.standards.policy_loader import (
    get_default_policy,
    load_policy_from_yaml,
)
from devsentinel.modules.standards.service import StandardsService


def test_default_policy_loads():
    """Verify default policy contains expected core rules."""
    policy = get_default_policy()
    assert policy.name == "DevSentinel Engineering Standards"
    rule_ids = [r.id for r in policy.rules]
    assert "STD001" in rule_ids
    assert "STD002" in rule_ids
    assert "STD003" in rule_ids
    assert "STD004" in rule_ids


def test_load_policy_from_yaml_valid():
    """Verify custom policy YAML parsing and validation."""
    yaml_text = """
name: "Custom Policy"
version: "2.0.0"
rules:
  - id: "RULE01"
    name: "Custom Rule"
    description: "Test rule description"
    rule_type: "naming"
    enabled: true
    severity: "HIGH"
    params:
      target: "function"
"""
    policy = load_policy_from_yaml(yaml_text)
    assert policy.name == "Custom Policy"
    assert len(policy.rules) == 1
    assert policy.rules[0].id == "RULE01"


def test_load_policy_invalid_yaml():
    """Verify malformed YAML raises ConfigurationError."""
    with pytest.raises(ConfigurationError):
        load_policy_from_yaml("invalid: [yaml: broken")


def test_standards_naming_evaluator():
    """Verify detection of non-snake_case functions and non-PascalCase classes."""
    service = StandardsService()
    code = """
class bad_class_name:
    pass

def BadFunctionName():
    pass

class GoodClass:
    def good_function_name(self) -> None:
        pass
"""
    violations = service.evaluate_code(code)
    rule_ids = [v.rule_id for v in violations]
    assert "STD001" in rule_ids
    assert "STD002" in rule_ids
    assert any("BadFunctionName" in v.message for v in violations)
    assert any("bad_class_name" in v.message for v in violations)


def test_standards_type_annotations_evaluator():
    """Verify detection of missing parameter and return type annotations."""
    service = StandardsService()
    code = """
def unannotated_function(a, b):
    return a + b

def annotated_function(a: int, b: int) -> int:
    return a + b
"""
    violations = service.evaluate_code(code)
    type_violations = [v for v in violations if v.rule_id == "STD003"]
    assert len(type_violations) == 1
    assert "unannotated_function" in type_violations[0].message


def test_standards_function_length_evaluator():
    """Verify detection of functions exceeding max line length."""
    service = StandardsService()
    # Create function with 60 lines
    lines = ["def long_function() -> None:"]
    for i in range(55):
        lines.append(f"    x_{i} = {i}")
    lines.append("    return None\n")
    code = "\n".join(lines)

    violations = service.evaluate_code(code)
    length_violations = [v for v in violations if v.rule_id == "STD004"]
    assert len(length_violations) == 1
    assert "long_function" in length_violations[0].message


def test_standards_evaluate_workspace(tmp_path: Path):
    """Verify evaluate_workspace iterates over project files."""
    workspace = tmp_path / "proj"
    workspace.mkdir()
    (workspace / "clean.py").write_text(
        "def add(a: int, b: int) -> int:\n    return a + b\n",
        encoding="utf-8",
    )
    (workspace / "dirty.py").write_text(
        "def BadFunction(x):\n    return x\n",
        encoding="utf-8",
    )

    service = StandardsService()
    result = service.evaluate_workspace(workspace)

    assert result.files_evaluated == 2
    assert result.passed is False
    assert len(result.violations) >= 2
