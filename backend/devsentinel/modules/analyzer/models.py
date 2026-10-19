"""
Data models for code and security analysis.
"""

from __future__ import annotations

from enum import StrEnum

from pydantic import BaseModel, Field


class Severity(StrEnum):
    """Violation severity levels."""

    INFO = "INFO"
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class Violation(BaseModel):
    """Represents a single rule, security, or standards violation."""

    rule_id: str = Field(description="Unique rule identifier (e.g. SEC001, B105)")
    message: str = Field(description="Human-readable violation summary")
    severity: Severity = Field(default=Severity.HIGH, description="Severity of the violation")
    file_path: str = Field(description="File where violation occurred")
    line_number: int | None = Field(default=None, description="1-indexed line number if known")
    column_number: int | None = Field(default=None, description="Column number if known")
    snippet: str | None = Field(default=None, description="Code snippet containing the issue")
    recommendation: str | None = Field(default=None, description="Suggested fix or remediation")


class ScanResult(BaseModel):
    """Aggregated results from a security or standards scan."""

    files_scanned: int = 0
    violations: list[Violation] = Field(default_factory=list)
    has_violations: bool = False
    critical_count: int = 0
    high_count: int = 0
    medium_count: int = 0
    low_count: int = 0
    info_count: int = 0

    @classmethod
    def from_violations(cls, violations: list[Violation], files_scanned: int = 1) -> ScanResult:
        """Create a summary ScanResult from a list of violations."""
        counts = dict.fromkeys(Severity, 0)
        for v in violations:
            counts[v.severity] += 1

        return cls(
            files_scanned=files_scanned,
            violations=violations,
            has_violations=len(violations) > 0,
            critical_count=counts[Severity.CRITICAL],
            high_count=counts[Severity.HIGH],
            medium_count=counts[Severity.MEDIUM],
            low_count=counts[Severity.LOW],
            info_count=counts[Severity.INFO],
        )


class LanguageStats(BaseModel):
    """File count and details for a detected language."""

    name: str
    file_count: int = 0
    extensions: list[str] = Field(default_factory=list)


class FrameworkInfo(BaseModel):
    """Detected framework and its configuration origin."""

    name: str
    language: str
    manifest_file: str
    version: str | None = None


class WorkspaceAnalysisResult(BaseModel):
    """Structured result of workspace structure analysis."""

    workspace_path: str
    total_files: int = 0
    top_level_directories: list[str] = Field(default_factory=list)
    languages: list[LanguageStats] = Field(default_factory=list)
    frameworks: list[FrameworkInfo] = Field(default_factory=list)
    dependency_files: list[str] = Field(default_factory=list)
