"""
Standards evaluation service for DevSentinel.

Coordinates AST parsing, policy loading, and rule evaluation across codebase files.
"""

from __future__ import annotations

import ast
from pathlib import Path

from devsentinel.core.exceptions import AnalysisError
from devsentinel.core.logging import get_logger
from devsentinel.modules.analyzer.models import Violation
from devsentinel.modules.standards.evaluators import (
    BaseEvaluator,
    FunctionLengthEvaluator,
    NamingEvaluator,
    TypeAnnotationEvaluator,
)
from devsentinel.modules.standards.models import PolicyConfig, PolicyEvaluationResult
from devsentinel.modules.standards.policy_loader import get_default_policy

logger = get_logger(__name__)


class StandardsService:
    """Evaluates Python code against engineering policies and standards."""

    def __init__(self) -> None:
        self._evaluators: dict[str, BaseEvaluator] = {
            "naming": NamingEvaluator(),
            "type_annotations": TypeAnnotationEvaluator(),
            "function_length": FunctionLengthEvaluator(),
        }

    def register_evaluator(self, rule_type: str, evaluator: BaseEvaluator) -> None:
        """Register a custom rule evaluator."""
        self._evaluators[rule_type] = evaluator

    def evaluate_code(
        self,
        code: str,
        file_path: str = "<input>",
        policy: PolicyConfig | None = None,
    ) -> list[Violation]:
        """
        Evaluate a Python code string against a policy.

        Args:
            code: Source code text.
            file_path: Virtual or real path for reporting.
            policy: Optional custom PolicyConfig; uses default policy if None.

        Returns:
            List of detected Violation instances.
        """
        effective_policy = policy or get_default_policy()

        try:
            tree = ast.parse(code, filename=file_path)
        except SyntaxError as err:
            logger.warning(
                "Failed to parse AST for standards check",
                extra={"file": file_path, "error": str(err)},
            )
            return []

        violations: list[Violation] = []

        for rule in effective_policy.rules:
            if not rule.enabled:
                continue

            evaluator = self._evaluators.get(rule.rule_type)
            if not evaluator:
                continue

            rule_violations = evaluator.evaluate(
                tree=tree,
                code=code,
                file_path=file_path,
                rule_id=rule.id,
                params=rule.params,
            )
            violations.extend(rule_violations)

        return violations

    def evaluate_file(
        self,
        file_path: Path | str,
        policy: PolicyConfig | None = None,
    ) -> list[Violation]:
        """
        Evaluate a single Python file on disk.

        Args:
            file_path: Path to target Python file.
            policy: Optional policy override.

        Returns:
            List of detected Violation instances.
        """
        path = Path(file_path).resolve()
        if not path.is_file():
            raise AnalysisError(f"Target file does not exist: {path}")

        try:
            code = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            code = path.read_text(encoding="latin-1")

        return self.evaluate_code(code=code, file_path=str(path), policy=policy)

    def evaluate_workspace(
        self,
        workspace_root: Path | str,
        policy: PolicyConfig | None = None,
    ) -> PolicyEvaluationResult:
        """
        Evaluate all Python files in a workspace against policy.

        Args:
            workspace_root: Base workspace folder.
            policy: Optional policy override.

        Returns:
            PolicyEvaluationResult summary.
        """
        root = Path(workspace_root).resolve()
        if not root.is_dir():
            raise AnalysisError(f"Workspace directory not found: {root}")

        effective_policy = policy or get_default_policy()
        all_violations: list[Violation] = []
        ignored_names = {
            ".venv",
            "venv",
            ".git",
            "__pycache__",
            "node_modules",
            "dist",
            "build",
            "tests",
            ".pytest_cache",
            ".ruff_cache",
        }

        py_files = [
            p
            for p in root.rglob("*.py")
            if not any(part in ignored_names for part in p.relative_to(root).parts)
        ]

        for py_file in py_files:
            file_violations = self.evaluate_file(py_file, policy=effective_policy)
            all_violations.extend(file_violations)

        return PolicyEvaluationResult(
            policy_name=effective_policy.name,
            files_evaluated=len(py_files),
            total_rules_evaluated=len([r for r in effective_policy.rules if r.enabled]),
            violations=all_violations,
            passed=len(all_violations) == 0,
        )
