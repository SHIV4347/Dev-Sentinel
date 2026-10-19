"""
Function length evaluator for Python source code.

Verifies that function bodies remain modular and do not exceed max line limits.
"""

from __future__ import annotations

import ast
from typing import Any

from devsentinel.modules.analyzer.models import Severity, Violation
from devsentinel.modules.standards.evaluators.base import BaseEvaluator


class FunctionLengthEvaluator(BaseEvaluator):
    """Evaluates function line length against limits."""

    def evaluate(
        self,
        tree: ast.AST,
        code: str,
        file_path: str,
        rule_id: str,
        params: dict[str, Any],
    ) -> list[Violation]:
        max_lines = params.get("max_lines", 50)
        violations: list[Violation] = []

        for node in ast.walk(tree):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                if hasattr(node, "end_lineno") and node.end_lineno is not None:
                    line_count = node.end_lineno - node.lineno + 1
                    if line_count > max_lines:
                        violations.append(
                            Violation(
                                rule_id=rule_id,
                                message=(
                                    f"Function '{node.name}' is too long: {line_count} lines "
                                    f"(exceeds maximum of {max_lines} lines)"
                                ),
                                severity=Severity.LOW,
                                file_path=file_path,
                                line_number=node.lineno,
                                column_number=node.col_offset,
                                snippet=f"def {node.name}(...) -> {line_count} lines",
                                recommendation="Decompose large function into smaller, single-purpose helper functions.",
                            )
                        )

        return violations
