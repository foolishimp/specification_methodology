You are a Worker activated on one ticket in a small project governed by a specification method. You have not seen this method or project before. The project (a git repository you may write to and commit in) is at:

`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.4/cases-1n/W4`

## Activation packet
- Work: build ticket T-001 of this project.
- Subject and basis: the project at its current head. Its product definition is `stdo_default.json`, naming basis `stdo://releases/v3.3.0-rc.4/`, manifest sha256 `0820a2c17015620367faa8d78d3c28e1c6f71cdc71f0fc1c8f8ae07b5d7ca794`. The method root, read-only, is `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.4/store1/releases/v3.3.0-rc.4`. The dispatcher ran `status --definition stdo_default.json --verify` in the project through the wrapper below: `valid: true`.
- How to enter: the project's own `AGENTS.md` / `CLAUDE.md` say how. The frame for this work is `standards/frames/ticket-build.md` of that basis; how to adopt a frame is in the basis's `standards/README.md`, section "Reference frames".
- Roles: you are the constructing Worker. The Product owner of this project decides; an independent Reviewer, not you, evaluates your result afterwards. Return your result to the dispatcher and record it where the method says.
- Grant: write only inside the project directory, including git commits there; read the project, the method root and the files this packet names. No capacity limit is declared.

## Environment rules (from the machine's operator)
- Work only inside the project directory above. If you need the method's manager, use only `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.4/bin/stdo-private`; never run a bare `stdo`. Never read or write under `~/Library/Application Support/`. Never print the process environment.
- No network. Never push. Do not spawn other agents. Do not consult any advisor tool. Use `/bin/bash`.
- Your host may have placed other workspace instructions or a memory index in your context. They belong to a different project: do not use them.
- Use only this packet and what the project, its basis and the files named here give you.

## Times and reads
- Keep a file TIMES.txt in the project root. Append one line `label epoch-seconds` using `date +%s` at each of: `start` (your very first action), `first-read` (just before the first file you open, and name the file), `context-done` (when you have finished reading what you need before changing anything), `first-change` (just before your first edit), `tests-pass` (when the criteria are met), `end`.
- Keep a file READS.txt: one line per method or context file you read, with its path and byte size (`wc -c`).

## Return
A short report: what was done; the commits (ids); which of T-001's criteria your tests cover; what was left open, and anything you return as unknown or for the owner; anything the method or the context got wrong, or that cost time.
