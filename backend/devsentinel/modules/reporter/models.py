"""
Data models for the Compliance Reporter module.

Provides structured schemas for health scores, compliance audit reports,
and export formats.
"""

from __future__ import annotations

from datetime import UTC, datetime
from enum import StrEnum
from typing import Any

from pydantic import BaseModel, ConfigDict, Field

from devsentinel.modules.analyzer.models import Severity, Violation


class HealthGrade(StrEnum):
    """Letter grades for project engineering compliance."""

    A_PLUS = "A+"
    A = "A"
    B = "B"
    C = "C"
    D = "D"
    F = "F"


class ReportFormat(StrEnum):
    """Supported export formats for compliance reports."""

    MARKDOWN = "markdown"
    HTML = "html"
    JSON = "json"


class HealthScore(BaseModel):
    """Calculated engineering health and compliance score."""

    model_config = ConfigDict(frozen=True)

    score: int = Field(..., ge=0, le=100, description="0-100 overall health score")
    grade: HealthGrade = Field(..., description="Letter grade")
    rating: str = Field(..., description="Qualitative health assessment")
    deductions: dict[str, int] = Field(
        default_factory=dict, description="Point deductions by severity"
    )

    @classmethod
    def calculate(cls, violations: list[Violation]) -> HealthScore:
        """
        Compute weighted health score:
        - Critical: 15 pts each
        - High: 5 pts each
        - Medium: 2 pts each
        - Low: 1 pt each
        """
        deductions: dict[str, int] = {
            Severity.CRITICAL.value: 0,
            Severity.HIGH.value: 0,
            Severity.MEDIUM.value: 0,
            Severity.LOW.value: 0,
            Severity.INFO.value: 0,
        }
        for v in violations:
            deductions[v.severity.value] += 1

        lost_points = (
            deductions[Severity.CRITICAL.value] * 15
            + deductions[Severity.HIGH.value] * 5
            + deductions[Severity.MEDIUM.value] * 2
            + deductions[Severity.LOW.value] * 1
        )

        final_score = max(0, 100 - lost_points)

        if final_score >= 95:
            grade = HealthGrade.A_PLUS
            rating = "Excellent"
        elif final_score >= 85:
            grade = HealthGrade.A
            rating = "Good"
        elif final_score >= 75:
            grade = HealthGrade.B
            rating = "Fair"
        elif final_score >= 60:
            grade = HealthGrade.C
            rating = "Needs Improvement"
        elif final_score >= 40:
            grade = HealthGrade.D
            rating = "At Risk"
        else:
            grade = HealthGrade.F
            rating = "Critical Risk"

        return cls(
            score=final_score,
            grade=grade,
            rating=rating,
            deductions=deductions,
        )


class ComplianceReport(BaseModel):
    """Comprehensive snapshot of workspace compliance findings and health."""

    model_config = ConfigDict(frozen=True)

    generated_at: str = Field(
        default_factory=lambda: datetime.now(UTC).isoformat(),
        description="ISO timestamp of report generation",
    )
    workspace_path: str = Field(..., description="Normalized target workspace path")
    health_score: HealthScore = Field(..., description="Calculated health score")
    total_files_scanned: int = Field(default=0, ge=0)
    total_violations: int = Field(default=0, ge=0)
    by_severity: dict[str, int] = Field(default_factory=dict)
    security_violations_count: int = Field(default=0, ge=0)
    standards_violations_count: int = Field(default=0, ge=0)
    violations: list[Violation] = Field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        """Convert report to standard serializable dictionary."""
        return self.model_dump()
