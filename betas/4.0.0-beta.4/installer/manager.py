"""Run the selected beta manager without importing a global STDO package."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from stdo_toolchain.cli import main

sys.argv[0] = "stdo"
sys.exit(main())
