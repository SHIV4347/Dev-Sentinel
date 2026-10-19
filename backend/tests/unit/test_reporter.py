"""
Unit tests for Compliance Reporter models and service.
"""

from __future__ import annotations

from devsentinel.modules.analyzer.models import Severity, Violation
from devsentinel.modules.reporter.models import HealthGrade, HealthScore, ReportFormat
from devsentinel.modules.reporter.service import ReporterService


def test_health_score_calculation_clean():
    """Verify clean workspace produces 100 A+ score."""
    score = HealthScore.calculate([])
    assert score.score == 100
    assert score.grade == HealthGrade.A_PLUS
    assert score.rating == "Excellent"


def test_health_score_calculation_with_violations():
    """Verify points deduction for various severities."""
    violations = [
        Violation(
            rule_id="SEC001",
            severity=Severity.CRITICAL,
            message="Hardcoded secret key",
            file_path="auth.py",
        ),
        Violation(
            rule_id="SEC004",
            severity=Severity.HIGH,
            message="Hardcoded password",
            file_path="config.py",
        ),
        Violation(
            rule_id="STD001",
            severity=Severity.MEDIUM,
            message="Function naming convention",
            file_path="utils.py",
        ),
    ]
    # Expected deductions: 15 (Critical) + 5 (High) + 2 (Medium) = 22 -> Score = 78 (B)
    score = HealthScore.calculate(violations)
    assert score.score == 78
    assert score.grade == HealthGrade.B
    assert score.rating == "Fair"


def test_reporter_export_markdown():
    """Verify Markdown export contains essential sections."""
    service = ReporterService()
    violations = [
        Violation(
            rule_id="SEC001",
            severity=Severity.CRITICAL,
            message="Hardcoded OpenAI API key",
            file_path="app.py",
            line_number=12,
            recommendation="Use env vars",
        )
    ]
    score = HealthScore.calculate(violations)
    from devsentinel.modules.reporter.models import ComplianceReport

    report = ComplianceReport(
        workspace_path="/test/workspace",
        health_score=score,
        total_files_scanned=5,
        total_violations=1,
        by_severity={"CRITICAL": 1},
        security_violations_count=1,
        standards_violations_count=0,
        violations=violations,
    )

    md = service.export(report, fmt=ReportFormat.MARKDOWN)
    assert "# DevSentinel Compliance & Engineering Audit Report" in md
    assert "Health Score" in md
    assert "SEC001" in md
    assert "Hardcoded OpenAI API key" in md


def test_reporter_export_html():
    """Verify HTML export produces valid HTML5 structure with dark mode styles."""
    service = ReporterService()
    score = HealthScore.calculate([])
    from devsentinel.modules.reporter.models import ComplianceReport

    report = ComplianceReport(
        workspace_path="/test/workspace",
        health_score=score,
        total_files_scanned=2,
        total_violations=0,
        by_severity={},
        security_violations_count=0,
        standards_violations_count=0,
        violations=[],
    )

    html_out = service.export(report, fmt=ReportFormat.HTML)
    assert "<!DOCTYPE html>" in html_out
    assert "DevSentinel Compliance & Audit Report" in html_out
    assert "100" in html_out
    assert "Grade: A+" in html_out
