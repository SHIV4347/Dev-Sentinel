"""
Policy configuration loader for DevSentinel Standards Engine.

Loads and validates YAML policy files into typed PolicyConfig models.
"""

from __future__ import annotations

from pathlib import Path

import yaml

from devsentinel.core.exceptions import ConfigurationError
from devsentinel.modules.analyzer.models import Severity
from devsentinel.modules.standards.models import PolicyConfig, RuleDefinition


def get_default_policy() -> PolicyConfig:
    """Return the default built-in DevSentinel standards policy."""
    return PolicyConfig(
        name="DevSentinel Engineering Standards",
        version="1.0.0",
        description="Standard engineering rules for Python development.",
        rules=[
            RuleDefinition(
                id="STD001",
                name="Function Naming Convention",
                description="Functions must use snake_case naming.",
                rule_type="naming",
                severity=Severity.MEDIUM,
                params={"target": "function", "pattern": "snake_case"},
            ),
            RuleDefinition(
                id="STD002",
                name="Class Naming Convention",
                description="Classes must use PascalCase naming.",
                rule_type="naming",
                severity=Severity.MEDIUM,
                params={"target": "class", "pattern": "PascalCase"},
            ),
            RuleDefinition(
                id="STD003",
                name="Type Annotations Required",
                description="Public functions must have type annotations for parameters and return types.",
                rule_type="type_annotations",
                severity=Severity.HIGH,
                params={"check_public_only": True},
            ),
            RuleDefinition(
                id="STD004",
                name="Function Length Limit",
                description="Functions should remain focused and under the maximum line limit.",
                rule_type="function_length",
                severity=Severity.LOW,
                params={"max_lines": 50},
            ),
        ],
    )


def load_policy_from_yaml(yaml_path_or_str: str | Path) -> PolicyConfig:
    """
    Load a policy definition from a YAML file or raw YAML string.

    Args:
        yaml_path_or_str: Path to .yaml file or raw YAML text.

    Returns:
        Validated PolicyConfig instance.

    Raises:
        ConfigurationError: If YAML is invalid or fails schema validation.
    """
    path_candidate = Path(yaml_path_or_str)
    if path_candidate.is_file():
        try:
            content = path_candidate.read_text(encoding="utf-8")
        except Exception as exc:
            raise ConfigurationError(f"Failed to read policy file {path_candidate}: {exc}") from exc
    else:
        content = str(yaml_path_or_str)

    try:
        raw_data = yaml.safe_load(content)
    except yaml.YAMLError as exc:
        raise ConfigurationError(f"Invalid YAML syntax in policy: {exc}") from exc

    if not isinstance(raw_data, dict):
        raise ConfigurationError("Policy YAML root must be a mapping/object")

    try:
        return PolicyConfig.model_validate(raw_data)
    except Exception as exc:
        raise ConfigurationError(f"Policy failed schema validation: {exc}") from exc
