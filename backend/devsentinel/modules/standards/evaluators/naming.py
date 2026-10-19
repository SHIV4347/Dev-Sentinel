"""
Naming convention evaluator for Python source code.

Verifies snake_case for functions and PascalCase for classes.
"""

from __future__ import annotations

import ast
import re
from typing import Any

from devsentinel.modules.analyzer.models import Severity, Violation
from devsentinel.modules.standards.evaluators.base import BaseEvaluator

SNAKE_CASE_PATTERN = re.compile(r"^[a-z_][a-z0-9_]*$")
PASCAL_CASE_PATTERN = re.compile(r"^[A-Z][a-zA-Z0-9]*$")


class NamingEvaluator(BaseEvaluator):
    """Evaluates function and class naming conventions."""

    def evaluate(
        self,
        tree: ast.AST,
        code: str,
        file_path: str,
        rule_id: str,
        params: dict[str, Any],
    ) -> list[Violation]:
        target = params.get("target", "all")
        violations: list[Violation] = []

        for node in ast.walk(tree):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)) and target in (
                "function",
                "all",
            ):
                # Ignore dunder methods (e.g. __init__, __repr__)
                if node.name.startswith("__") and node.name.endswith("__"):
                    continue

                if not SNAKE_CASE_PATTERN.match(node.name):
                    violations.append(
                        Violation(
                            rule_id=rule_id,
                            message=f"Function '{node.name}' does not follow snake_case convention",
                            severity=Severity.MEDIUM,
                            file_path=file_path,
                            line_number=node.lineno,
                            column_number=node.col_offset,
                            snippet=f"def {node.name}(...)",
                            recommendation="Rename function to use lowercase words separated by underscores.",
                        )
                    )

            elif isinstance(node, ast.ClassDef) and target in ("class", "all"):
                if not PASCAL_CASE_PATTERN.match(node.name):
                    violations.append(
                        Violation(
                            rule_id=rule_id,
                            message=f"Class '{node.name}' does not follow PascalCase convention",
                            severity=Severity.MEDIUM,
                            file_path=file_path,
                            line_number=node.lineno,
                            column_number=node.col_offset,
                            snippet=f"class {node.name}:",
                            recommendation="Rename class to use capitalized words without underscores.",
                        )
                    )

        return violations
