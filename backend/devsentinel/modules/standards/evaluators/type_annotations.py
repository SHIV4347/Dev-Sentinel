"""
Type annotations evaluator for Python source code.

Verifies that functions have explicit parameter and return type annotations.
"""

from __future__ import annotations

import ast
from typing import Any

from devsentinel.modules.analyzer.models import Severity, Violation
from devsentinel.modules.standards.evaluators.base import BaseEvaluator


class TypeAnnotationEvaluator(BaseEvaluator):
    """Evaluates presence of type annotations on function signatures."""

    def evaluate(
        self,
        tree: ast.AST,
        code: str,
        file_path: str,
        rule_id: str,
        params: dict[str, Any],
    ) -> list[Violation]:
        check_public_only = params.get("check_public_only", True)
        violations: list[Violation] = []

        for node in ast.walk(tree):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                if check_public_only and node.name.startswith("_"):
                    continue

                missing_param_annotations: list[str] = []
                # Check args (ignoring self and cls)
                for arg in node.args.args:
                    if arg.arg in ("self", "cls"):
                        continue
                    if arg.annotation is None:
                        missing_param_annotations.append(arg.arg)

                # Check return type annotation (except for __init__)
                missing_return = node.returns is None and node.name != "__init__"

                if missing_param_annotations or missing_return:
                    issues: list[str] = []
                    if missing_param_annotations:
                        issues.append(
                            f"parameters without types: {', '.join(missing_param_annotations)}"
                        )
                    if missing_return:
                        issues.append("missing return type annotation")

                    details_str = "; ".join(issues)
                    violations.append(
                        Violation(
                            rule_id=rule_id,
                            message=f"Function '{node.name}' has incomplete type annotations: {details_str}",
                            severity=Severity.HIGH,
                            file_path=file_path,
                            line_number=node.lineno,
                            column_number=node.col_offset,
                            snippet=f"def {node.name}(...)",
                            recommendation="Add explicit type annotations to all parameters and specify return type.",
                        )
                    )

        return violations
