#!/usr/bin/env python3
"""
Convenience entry point for the DevSentinel standalone CLI.

Usage:
    python scripts/devsentinel_cli.py audit .
    python scripts/devsentinel_cli.py init . --platform claude_code
"""

import sys
from pathlib import Path

# Ensure backend root is on sys.path
backend_root = Path(__file__).resolve().parent.parent / "backend"
if str(backend_root) not in sys.path:
    sys.path.insert(0, str(backend_root))

from devsentinel.cli.main import main

if __name__ == "__main__":
    sys.exit(main())
