"""
Antigravity lifecycle hook runner for DevSentinel standards and doc reminder.
Delegates to backend/devsentinel/integrations/antigravity/hooks/standards_reminder.py.
"""
from pathlib import Path

hook_script = Path(__file__).resolve().parents[2] / "backend" / "devsentinel" / "integrations" / "antigravity" / "hooks" / "standards_reminder.py"
if not hook_script.exists():
    hook_script = Path(__file__).resolve().parent / "standards_reminder.py"

with open(hook_script, "rb") as f:
    code = compile(f.read(), str(hook_script), "exec")
    exec(code, {"__name__": "__main__", "__file__": str(hook_script)})
