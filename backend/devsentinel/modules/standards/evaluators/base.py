"""
Abstract base class for standards policy evaluators.
"""

from __future__ import annotations

import ast
from abc import ABC, abstractmethod
from typing import Any

from devsentinel.modules.analyzer.models import Violation


class BaseEvaluator(ABC):
    """Base class for AST-based standards evaluators."""

    @abstractmethod
    def evaluate(
        self,
        tree: ast.AST,
        code: str,
        file_path: str,
        rule_id: str,
        params: dict[str, Any],
    ) -> list[Violation]:
        """
        Evaluate an AST against a specific standard rule.

        Args:
            tree: Parsed Python AST.
            code: Source code text.
            file_path: Path of the file being evaluated.
            rule_id: Unique rule ID to attach to violations.
            params: Custom rule parameters.

        Returns:
            List of detected Violation instances.
        """
        pass
