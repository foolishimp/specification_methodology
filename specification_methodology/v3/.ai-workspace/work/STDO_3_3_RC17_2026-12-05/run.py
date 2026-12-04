#!/usr/bin/env python3
"""Run one recorded command: writes <dir>/<name>.stdout/.stderr and appends to <dir>/COMMANDS.json.

usage: run.py <record-dir> <name> <cwd> [--env-file F] -- argv...
--env-file: JSON object used as the complete environment (env -i equivalent); without it the
caller's environment is inherited. The environment is never printed or recorded, only its keys.
"""
import json, subprocess, sys
from pathlib import Path
args = sys.argv[1:]
record, name, cwd = Path(args[0]), args[1], args[2]
rest = args[3:]
env = None; env_keys = None
if rest and rest[0] == '--env-file':
    env = json.loads(Path(rest[1]).read_text()); env_keys = sorted(env); rest = rest[2:]
assert rest[0] == '--'
argv = rest[1:]
record.mkdir(parents=True, exist_ok=True)
p = subprocess.run(argv, cwd=cwd, capture_output=True, env=env)
(record / f'{name}.stdout').write_bytes(p.stdout)
(record / f'{name}.stderr').write_bytes(p.stderr)
cpath = record / 'COMMANDS.json'
commands = json.loads(cpath.read_text()) if cpath.exists() else []
entry = {'name': name, 'argv': argv, 'cwd': cwd, 'exit': p.returncode}
if env_keys is not None:
    entry['environment'] = {'mode': 'complete replacement (env -i)', 'keys': env_keys}
commands.append(entry)
cpath.write_text(json.dumps(commands, indent=2) + '\n')
print(name, 'exit', p.returncode)
sys.exit(0)
