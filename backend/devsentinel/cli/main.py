"""
DevSentinel Unified CLI.

Provides command-line governance, scanning, and initialization tools for local
developers and CI/CD automation pipelines.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from devsentinel.core.logging import configure_logging, get_logger
from devsentinel.modules.analyzer.service import SecurityAnalyzer
from devsentinel.modules.analyzer.workspace import WorkspaceAnalyzer
from devsentinel.modules.docs_manager.service import DocumentationManager
from devsentinel.modules.multi_agent.models import AgentPlatform, FleetProvisionRequest
from devsentinel.modules.multi_agent.service import MultiAgentService
from devsentinel.modules.reporter.service import ReporterService

logger = get_logger("devsentinel.cli")


def build_parser() -> argparse.ArgumentParser:
    """Construct CLI argument parser with subcommands."""
    parser = argparse.ArgumentParser(
        prog="devsentinel",
        description="DevSentinel AI Engineering Governance Platform CLI",
    )
    subparsers = parser.add_subparsers(dest="command", help="Available commands")

    # Command: audit
    audit_parser = subparsers.add_parser("audit", help="Run full compliance audit on workspace")
    audit_parser.add_argument("path", nargs="?", default=".", help="Workspace path to audit")
    audit_parser.add_argument(
        "--fail-on-critical",
        action="store_true",
        help="Exit with non-zero exit code if CRITICAL violations are found (for CI gates)",
    )
    audit_parser.add_argument(
        "--format",
        choices=["text", "json"],
        default="text",
        help="Output format (default: text)",
    )

    # Command: scan
    scan_parser = subparsers.add_parser("scan", help="Run rapid security scan on workspace")
    scan_parser.add_argument("path", nargs="?", default=".", help="Workspace path to scan")
    scan_parser.add_argument(
        "--security-only",
        action="store_true",
        default=True,
        help="Scan strictly for secret leaks and security vulnerabilities",
    )

    # Command: init
    init_parser = subparsers.add_parser("init", help="Provision multi-agent governance rules")
    init_parser.add_argument("path", nargs="?", default=".", help="Target workspace path")
    init_parser.add_argument(
        "--project-name",
        default="Project",
        help="Display name for the governed project",
    )
    init_parser.add_argument(
        "--platform",
        choices=["all", "antigravity", "claude_code", "cursor", "copilot"],
        default="all",
        help="Target platform to provision rules for",
    )

    # Command: docs
    docs_parser = subparsers.add_parser("docs", help="Documentation governance commands")
    docs_subparsers = docs_parser.add_subparsers(dest="docs_command", help="Docs subcommands")
    docs_check_parser = docs_subparsers.add_parser("check", help="Check documentation freshness")
    docs_check_parser.add_argument("path", nargs="?", default=".", help="Workspace path")

    # Command: serve
    serve_parser = subparsers.add_parser("serve", help="Launch DevSentinel API server")
    serve_parser.add_argument("--port", type=int, default=8000, help="Port to listen on")
    serve_parser.add_argument("--host", default="127.0.0.1", help="Host address to bind")

    return parser


def handle_audit(args: argparse.Namespace) -> int:
    """Execute full governance audit."""
    target_path = Path(args.path).resolve()
    print(f"\n[DevSentinel] Auditing workspace: {target_path}")

    reporter = ReporterService()
    report = reporter.generate_report(str(target_path))

    health = report.health_score
    print("\n" + "=" * 50)
    print(f" DEVSENTINEL COMPLIANCE REPORT — GRADE {health.grade.value}")
    print(f" Overall Score: {health.score}/100")
    print(f" Total Violations: {report.total_violations}")
    print(f" Critical: {report.by_severity.get('CRITICAL', 0)} | High: {report.by_severity.get('HIGH', 0)} | Medium: {report.by_severity.get('MEDIUM', 0)} | Low: {report.by_severity.get('LOW', 0)}")
    print("=" * 50)

    if report.violations:
        print("\nTop Violations:")
        for v in report.violations[:5]:
            print(f"  • [{v.severity.value}] {v.file_path}:{v.line_number or 1} - {v.message}")
            if v.recommendation:
                print(f"    Suggested Fix: {v.recommendation}")

    critical_count = report.by_severity.get("CRITICAL", 0)
    if args.fail_on_critical and critical_count > 0:
        print(f"\n[ERROR] CI GATE BLOCKED: {critical_count} CRITICAL violation(s) found.")
        return 1

    print("\n[SUCCESS] Governance audit completed.")
    return 0


def handle_scan(args: argparse.Namespace) -> int:
    """Execute fast security scan."""
    target_path = Path(args.path).resolve()
    print(f"\n[DevSentinel] Scanning security rules: {target_path}")

    ws_analyzer = WorkspaceAnalyzer()
    ws_result = ws_analyzer.analyze(target_path)

    sec_analyzer = SecurityAnalyzer()
    scan_result = sec_analyzer.scan_workspace(target_path)

    print(f"  • Files Scanned: {ws_result.total_files}")
    if ws_result.languages:
        langs = [f"{lang_item.name} ({lang_item.file_count})" for lang_item in ws_result.languages[:3]]
        print(f"  • Primary Languages: {', '.join(langs)}")
    print(f"  • Security Violations: {len(scan_result.violations)}")

    if scan_result.violations:
        for v in scan_result.violations[:5]:
            print(f"    • [{v.severity.value}] {v.file_path}:{v.line_number or 1} - {v.message}")

    print("\n[SUCCESS] Security scan completed.")
    return 0


def handle_init(args: argparse.Namespace) -> int:
    """Provision multi-agent governance rules into workspace."""
    target_path = Path(args.path).resolve()
    service = MultiAgentService()

    if args.platform == "all":
        platforms = [
            AgentPlatform.ANTIGRAVITY,
            AgentPlatform.CLAUDE_CODE,
            AgentPlatform.CURSOR,
            AgentPlatform.COPILOT,
            AgentPlatform.GITHUB_ACTIONS,
        ]
    else:
        platforms = [AgentPlatform(args.platform)]

    req = FleetProvisionRequest(
        target_path=str(target_path),
        project_name=args.project_name,
        platforms=platforms,
    )
    result = service.provision_fleet(req)

    print(f"\n[SUCCESS] {result.message}")
    for f in result.created_files:
        print(f"  + Created: {f}")
    return 0


def handle_docs(args: argparse.Namespace) -> int:
    """Check documentation currency."""
    target_path = Path(args.path).resolve()
    manager = DocumentationManager()
    audit = manager.audit_workspace(str(target_path))

    print(f"\n[DevSentinel] Documentation Audit: {target_path}")
    print(f"  • Fresh: {audit.fresh_count}")
    print(f"  • Stale: {audit.stale_count}")
    print(f"  • Missing: {audit.missing_count}")
    print(f"  • Changelog Up-To-Date: {'YES' if audit.changelog_updated else 'NO (Update docs/project/changelog.md)'}")

    if audit.stale_count > 0 or audit.missing_count > 0:
        print("\n  Warnings:")
        for item in audit.items:
            if item.status.value in ["stale", "missing"]:
                print(f"    - [{item.status.value.upper()}] {item.source_path}: {item.recommendation}")

    return 0


def handle_serve(args: argparse.Namespace) -> int:
    """Launch uvicorn server programmatically."""
    import uvicorn

    print(f"\n[DevSentinel] Starting API server on http://{args.host}:{args.port}")
    uvicorn.run("devsentinel.api.main:app", host=args.host, port=args.port, reload=True)
    return 0


def main(argv: list[str] | None = None) -> int:
    """CLI entrypoint."""
    configure_logging(level="INFO")
    parser = build_parser()
    args = parser.parse_args(argv)

    if not args.command:
        parser.print_help()
        return 0

    if args.command == "audit":
        return handle_audit(args)
    if args.command == "scan":
        return handle_scan(args)
    if args.command == "init":
        return handle_init(args)
    if args.command == "docs":
        return handle_docs(args)
    if args.command == "serve":
        return handle_serve(args)

    parser.print_help()
    return 0


if __name__ == "__main__":
    sys.exit(main())
