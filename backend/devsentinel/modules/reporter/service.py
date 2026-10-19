"""
Compliance Reporter service for DevSentinel.

Orchestrates multi-engine scans, computes health scores, and formats audit reports
in Markdown, HTML, and JSON formats.
"""

from __future__ import annotations

import html
from pathlib import Path

from devsentinel.core.exceptions import AnalysisError
from devsentinel.core.logging import get_logger
from devsentinel.modules.analyzer.models import Severity, Violation
from devsentinel.modules.analyzer.service import SecurityAnalyzer
from devsentinel.modules.reporter.models import (
    ComplianceReport,
    HealthScore,
    ReportFormat,
)
from devsentinel.modules.standards.service import StandardsService

logger = get_logger(__name__)


class ReporterService:
    """Generates structured compliance reports and formatted audit documents."""

    def __init__(
        self,
        security_analyzer: SecurityAnalyzer | None = None,
        standards_service: StandardsService | None = None,
    ) -> None:
        self.security_analyzer = security_analyzer or SecurityAnalyzer()
        self.standards_service = standards_service or StandardsService()

    def generate_report(self, workspace_path: Path | str) -> ComplianceReport:
        """
        Run security analysis and standards evaluation on a workspace and compile report.

        Args:
            workspace_path: Absolute or safe relative path to workspace.

        Returns:
            ComplianceReport populated with metrics and violation lists.
        """
        path = Path(workspace_path).resolve()
        if not path.is_dir():
            raise AnalysisError(f"Target workspace is not a valid directory: {path}")

        # Execute analyzers
        sec_result = self.security_analyzer.scan_workspace(path)
        std_result = self.standards_service.evaluate_workspace(path)

        all_violations: list[Violation] = sec_result.violations + std_result.violations

        # Severity breakdown
        by_severity: dict[str, int] = {
            Severity.CRITICAL.value: 0,
            Severity.HIGH.value: 0,
            Severity.MEDIUM.value: 0,
            Severity.LOW.value: 0,
            Severity.INFO.value: 0,
        }
        for v in all_violations:
            by_severity[v.severity.value] += 1

        health_score = HealthScore.calculate(all_violations)

        total_files = max(sec_result.files_scanned, std_result.files_evaluated)

        report = ComplianceReport(
            workspace_path=str(path).replace("\\", "/"),
            health_score=health_score,
            total_files_scanned=total_files,
            total_violations=len(all_violations),
            by_severity=by_severity,
            security_violations_count=len(sec_result.violations),
            standards_violations_count=len(std_result.violations),
            violations=all_violations,
        )

        logger.info(
            "Compliance report generated",
            extra={
                "workspace": str(path),
                "health_score": health_score.score,
                "grade": health_score.grade.value,
                "total_violations": len(all_violations),
            },
        )
        return report

    def export(self, report: ComplianceReport, fmt: ReportFormat = ReportFormat.MARKDOWN) -> str:
        """Export compliance report into requested format."""
        if fmt == ReportFormat.MARKDOWN:
            return self.export_markdown(report)
        if fmt == ReportFormat.HTML:
            return self.export_html(report)
        return report.model_dump_json(indent=2)

    def export_markdown(self, report: ComplianceReport) -> str:
        """Generate GitHub-Flavored Markdown report."""
        score = report.health_score
        lines = [
            "# DevSentinel Compliance & Engineering Audit Report",
            "",
            f"**Workspace**: `{report.workspace_path}`  ",
            f"**Generated**: `{report.generated_at}`  ",
            f"**Health Score**: **{score.score}/100** (Grade: **{score.grade.value}** — {score.rating})",
            "",
            "---",
            "",
            "## Executive Summary",
            "",
            "| Metric | Value |",
            "|---|---|",
            f"| **Files Scanned** | {report.total_files_scanned} |",
            f"| **Total Violations** | {report.total_violations} |",
            f"| **Security Violations** | {report.security_violations_count} |",
            f"| **Standards Violations** | {report.standards_violations_count} |",
            f"| **Critical Severity** | {report.by_severity.get('CRITICAL', 0)} |",
            f"| **High Severity** | {report.by_severity.get('HIGH', 0)} |",
            f"| **Medium Severity** | {report.by_severity.get('MEDIUM', 0)} |",
            f"| **Low Severity** | {report.by_severity.get('LOW', 0)} |",
            "",
            "---",
            "",
            "## Detailed Findings",
            "",
        ]

        if not report.violations:
            lines.append(
                "🎉 **No violations detected! Your project meets all configured standards.**"
            )
            return "\n".join(lines)

        lines.extend(
            [
                "| # | Rule ID | Severity | File : Line | Message | Recommendation |",
                "|---|---|---|---|---|---|",
            ]
        )

        for idx, v in enumerate(report.violations, start=1):
            file_loc = f"`{v.file_path}:{v.line_number or '-'}`"
            msg = v.message.replace("|", "\\|")
            rec = (v.recommendation or "").replace("|", "\\|")
            lines.append(
                f"| {idx} | `{v.rule_id}` | **{v.severity.value}** | {file_loc} | {msg} | {rec} |"
            )

        lines.extend(
            [
                "",
                "---",
                "",
                "## Recommended Remediation Steps",
                "1. **Address Critical and High findings immediately**: Credentials and unsafe methods must never enter production.",
                "2. **Check the Reusable Code Registry**: Verify if helper utilities can replace repetitive logic.",
                "3. **Run DevSentinel checks locally**: Use `GET /violations/summary` and pre-commit hooks before opening pull requests.",
            ]
        )

        return "\n".join(lines)

    def export_html(self, report: ComplianceReport) -> str:
        """Generate standalone dark-mode HTML audit document."""
        score = report.health_score
        grade_color = {
            "A+": "#10b981",
            "A": "#10b981",
            "B": "#06b6d4",
            "C": "#f59e0b",
            "D": "#f97316",
            "F": "#ef4444",
        }.get(score.grade.value, "#64748b")

        rows = []
        for idx, v in enumerate(report.violations, start=1):
            sev_class = v.severity.value.lower()
            escaped_file = html.escape(f"{v.file_path}:{v.line_number or '-'}")
            escaped_msg = html.escape(v.message)
            escaped_rec = html.escape(v.recommendation or "—")
            rows.append(f"""
            <tr>
              <td>{idx}</td>
              <td><code>{html.escape(v.rule_id)}</code></td>
              <td><span class="badge badge-{sev_class}">{v.severity.value}</span></td>
              <td class="mono">{escaped_file}</td>
              <td>{escaped_msg}</td>
              <td class="rec">{escaped_rec}</td>
            </tr>
            """)

        violations_table = (
            "".join(rows)
            if rows
            else "<tr><td colspan='6' class='clean'>🎉 No violations found! Repository is 100% compliant.</td></tr>"
        )

        return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>DevSentinel Compliance Report</title>
  <style>
    :root {{
      --bg: #090d16;
      --card-bg: #111827;
      --border: #1f2937;
      --text: #f3f4f6;
      --text-muted: #9ca3af;
      --accent: #6366f1;
    }}
    body {{
      margin: 0;
      padding: 40px;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    }}
    .container {{
      max-width: 1200px;
      margin: 0 auto;
    }}
    .header {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid var(--border);
      padding-bottom: 24px;
      margin-bottom: 32px;
    }}
    .title h1 {{
      margin: 0 0 8px 0;
      font-size: 28px;
      font-weight: 700;
      background: linear-gradient(135deg, #a5b4fc, #6366f1);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }}
    .score-badge {{
      background: var(--card-bg);
      border: 2px solid {grade_color};
      padding: 16px 24px;
      border-radius: 12px;
      text-align: center;
    }}
    .score-val {{
      font-size: 36px;
      font-weight: 800;
      color: {grade_color};
    }}
    .stats-grid {{
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 32px;
    }}
    .stat-card {{
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 20px;
    }}
    .stat-val {{
      font-size: 28px;
      font-weight: 700;
      margin-bottom: 4px;
    }}
    .stat-label {{
      color: var(--text-muted);
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }}
    table {{
      width: 100%;
      border-collapse: collapse;
      background: var(--card-bg);
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid var(--border);
    }}
    th, td {{
      padding: 12px 16px;
      text-align: left;
      border-bottom: 1px solid var(--border);
      font-size: 14px;
    }}
    th {{
      background: #1e293b;
      color: var(--text-muted);
      font-weight: 600;
    }}
    .mono {{ font-family: monospace; font-size: 13px; color: #a5b4fc; }}
    .badge {{
      display: inline-block;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
    }}
    .badge-critical {{ background: rgba(239, 68, 68, 0.2); color: #ef4444; border: 1px solid #ef4444; }}
    .badge-high {{ background: rgba(249, 115, 22, 0.2); color: #f97316; border: 1px solid #f97316; }}
    .badge-medium {{ background: rgba(245, 158, 11, 0.2); color: #f59e0b; border: 1px solid #f59e0b; }}
    .badge-low {{ background: rgba(6, 182, 212, 0.2); color: #06b6d4; border: 1px solid #06b6d4; }}
    .badge-info {{ background: rgba(148, 163, 184, 0.2); color: #94a3b8; border: 1px solid #94a3b8; }}
    .clean {{ text-align: center; padding: 40px; color: #10b981; font-size: 16px; }}
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="title">
        <h1>DevSentinel Compliance & Audit Report</h1>
        <p style="color: var(--text-muted); margin: 0;">Workspace: <code>{html.escape(report.workspace_path)}</code> | Generated: {report.generated_at}</p>
      </div>
      <div class="score-badge">
        <div class="score-val">{score.score}</div>
        <div style="font-weight: 600; color: {grade_color};">Grade: {score.grade.value} ({score.rating})</div>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-val">{report.total_files_scanned}</div>
        <div class="stat-label">Files Scanned</div>
      </div>
      <div class="stat-card">
        <div class="stat-val" style="color: {"#10b981" if report.total_violations == 0 else "#f97316"};">{report.total_violations}</div>
        <div class="stat-label">Total Violations</div>
      </div>
      <div class="stat-card">
        <div class="stat-val" style="color: {"#10b981" if report.security_violations_count == 0 else "#ef4444"};">{report.security_violations_count}</div>
        <div class="stat-label">Security Issues</div>
      </div>
      <div class="stat-card">
        <div class="stat-val">{report.standards_violations_count}</div>
        <div class="stat-label">Standards Issues</div>
      </div>
    </div>

    <h2>Violations & Findings</h2>
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Rule</th>
          <th>Severity</th>
          <th>Location</th>
          <th>Description</th>
          <th>Recommendation</th>
        </tr>
      </thead>
      <tbody>
        {violations_table}
      </tbody>
    </table>
  </div>
</body>
</html>"""
