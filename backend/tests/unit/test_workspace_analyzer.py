"""
Unit tests for WorkspaceAnalyzer.
"""

from pathlib import Path

from devsentinel.modules.analyzer.workspace import WorkspaceAnalyzer


def test_workspace_analyzer_structure(tmp_path: Path):
    """Verify directory structure and language discovery."""
    workspace = tmp_path / "sample_project"
    workspace.mkdir()

    # Create dummy files
    (workspace / "src").mkdir()
    (workspace / "src" / "main.py").write_text("print('hello')\n", encoding="utf-8")
    (workspace / "src" / "app.ts").write_text("console.log('hi');\n", encoding="utf-8")
    (workspace / "docs").mkdir()
    (workspace / "docs" / "README.md").write_text("# Docs\n", encoding="utf-8")
    (workspace / "package.json").write_text(
        '{"name": "test", "dependencies": {"react": "^18.0.0"}}\n', encoding="utf-8"
    )
    (workspace / "requirements.txt").write_text("fastapi>=0.100.0\n", encoding="utf-8")

    analyzer = WorkspaceAnalyzer()
    result = analyzer.analyze(workspace)

    assert result.total_files == 5
    assert "src" in result.top_level_directories
    assert "docs" in result.top_level_directories

    # Languages
    lang_names = [lang.name for lang in result.languages]
    assert "Python" in lang_names
    assert "TypeScript" in lang_names
    assert "Markdown" in lang_names

    # Frameworks
    fw_names = [fw.name for fw in result.frameworks]
    assert "React" in fw_names
    assert "FastAPI" in fw_names

    # Dependency manifests
    assert any("package.json" in d for d in result.dependency_files)
    assert any("requirements.txt" in d for d in result.dependency_files)
