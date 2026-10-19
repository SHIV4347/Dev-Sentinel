"""
Custom exception hierarchy for DevSentinel.

All application-specific exceptions derive from DevSentinelError.
Modules must raise these exceptions rather than generic Python exceptions.
"""

from __future__ import annotations

from typing import Any


class DevSentinelError(Exception):
    """Base exception for all DevSentinel errors."""

    def __init__(self, message: str, details: dict[str, Any] | None = None) -> None:
        super().__init__(message)
        self.message = message
        self.details = details or {}

    def to_dict(self) -> dict[str, Any]:
        """Convert exception to structured dictionary."""
        return {
            "error_type": self.__class__.__name__,
            "message": self.message,
            "details": self.details,
        }


class ConfigurationError(DevSentinelError):
    """Raised when application or environment configuration is invalid."""

    pass


class ValidationError(DevSentinelError):
    """Raised when input validation fails."""

    pass


class SecurityViolationError(DevSentinelError):
    """Raised when a security rule is violated (e.g., hardcoded secret detected)."""

    pass


class AnalysisError(DevSentinelError):
    """Raised when analyzing workspace or files fails."""

    pass


class PolicyViolationError(DevSentinelError):
    """Raised when a governance policy or standard is violated."""

    pass


class NotFoundError(DevSentinelError):
    """Raised when a requested resource or registry item is not found."""

    pass
