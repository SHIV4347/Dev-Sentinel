"""
Data models for engineering standards and policy evaluation.
"""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field

from devsentinel.modules.analyzer.models import Severity, Violation


class RuleDefinition(BaseModel):
    """Configuration for an individual standard policy rule."""

    id: str = Field(description="Unique standard rule identifier (e.g. STD001)")
    name: str = Field(description="Readable name of the standard")
    description: str = Field(description="Detailed explanation of the standard")
    rule_type: str = Field(
        description="Type identifier matching an evaluator (e.g. naming, type_annotations, function_length)"
    )
    enabled: bool = Field(default=True, description="Whether rule is evaluated")
    severity: Severity = Field(default=Severity.MEDIUM, description="Violation severity")
    params: dict[str, Any] = Field(
        default_factory=dict, description="Custom parameters passed to rule evaluator"
    )


class PolicyConfig(BaseModel):
    """Complete standards policy definition."""

    name: str = Field(description="Policy name")
    version: str = Field(default="1.0.0", description="Policy schema version")
    description: str | None = Field(default=None, description="Policy purpose")
    rules: list[RuleDefinition] = Field(default_factory=list, description="Rules in this policy")


class PolicyEvaluationResult(BaseModel):
    """Summary of policy evaluation results."""

    policy_name: str
    files_evaluated: int = 0
    total_rules_evaluated: int = 0
    violations: list[Violation] = Field(default_factory=list)
    passed: bool = True
