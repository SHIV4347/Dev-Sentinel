"""
Antigravity lifecycle hook runner for DevSentinel security gate.
Delegates to backend/devsentinel/integrations/antigravity/hooks/security_gate.py.
"""
import sys
from pathlib import Path

hook_script = Path(__file__).resolve().parents[2] / "backend" / "devsentinel" / "integrations" / "antigravity" / "hooks" / "security_gate.py"
if not hook_script.exists():
    # Fallback to local sibling if any
    hook_script = Path(__file__).resolve().parent / "security_gate.py"

with open(hook_script, "rb") as f:
    code = compile(f.read(), str(hook_script), "exec")
    exec(code, {"__name__": "__main__", "__file__": str(hook_script)})