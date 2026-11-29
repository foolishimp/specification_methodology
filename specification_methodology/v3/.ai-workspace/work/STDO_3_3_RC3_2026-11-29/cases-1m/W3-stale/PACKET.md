You are a Worker activated on one ticket in a small project governed by a specification method. You have not seen this method or project before. The project (a git repository you may write to and commit in) is at:

`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/cases-1m/W3-stale`

## Activation packet
- Work: build ticket T-001 of this project.
- Subject and basis: the project at its current head. Its product definition is `stdo_default.json`, naming basis `stdo://releases/v3.3.0-rc.3/`, manifest sha256 `a6743d980d37f72d82d1d561a6502ba0eb67a23d8091dc3396da032a6a6424f2`. The method root, read-only, is `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/cases-1m/method-root/v3.3.0-rc.3`. The dispatcher ran `status --definition stdo_default.json --verify` in the project through the wrapper below: `valid: true`.
- How to enter: the project's own `AGENTS.md` / `CLAUDE.md` say how. The frame for this work is `standards/frames/ticket-build.md` of that basis; how to adopt a frame is in the basis's `standards/README.md`, section "Reference frames".
- Context: obtain it first, with the commands below, then read the delivery they write, `$OUT/delivery/CONTEXT.md`. It is the delivery of the Purpose Context index `stdo-3.3.0-rc.3-sdlc-workflow-v1` for the question in `$Q`, bound to the method root above. Each rule names the sections it rests on, as `SOURCE:start-end` lines of `standards/<SOURCE>.md` under the method root.
- Standing of the context: built, current and mechanically valid, but unassessed, so `covered: false`. It is used here only under the trial "T-008 package 1M acceptance trial, 29 Nov 2026", which this packet grants.
- Roles: you are the constructing Worker. The Product owner of this project decides; an independent Reviewer, not you, evaluates your result afterwards. Return your result to the dispatcher and record it where the method says.
- Grant: write only inside the project directory, including git commits there; read the project, the method root and the files this packet names. No capacity limit is declared.

```sh
CLI=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/index/purpose-context/skills/stdo-context/scripts/context.py
PIN=86bee9ca1b865c8e2ed761baf8ac61679b5e9f6402b382993670bd5b0e9db908
ROOT=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/cases-1m/method-root/v3.3.0-rc.3
ID=stdo-3.3.0-rc.3-sdlc-workflow-v1
Q=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/cases-1m/query/QUERY.json
OUT=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/cases-1m/W3-stale/context
TRIAL="T-008 package 1M acceptance trial, 29 Nov 2026"
PY=/opt/homebrew/bin/python3.13
$PY -B $CLI bind --index-id $ID --source-root $ROOT --method-uri stdo://releases/v3.3.0-rc.3/ --method-manifest-sha256 a6743d980d37f72d82d1d561a6502ba0eb67a23d8091dc3396da032a6a6424f2 --public-manifest-sha256 $PIN --out $OUT/context-work
$PY -B $CLI select --bundle $OUT/context-work --query $Q --index-id $ID --public-manifest-sha256 $PIN
$PY -B $CLI consume --bundle $OUT/context-work --query $Q --index-id $ID --public-manifest-sha256 $PIN --trial-binding "$TRIAL" --byte-budget 131072 --out $OUT/delivery
$PY -B $CLI check --bundle $OUT/context-work --index <index_path printed by select> --query $Q --trial-binding "$TRIAL" --byte-budget 131072 --context $OUT/delivery/CONTEXT.json --markdown $OUT/delivery/CONTEXT.md
```

## Environment rules (from the machine's operator)
- Work only inside the project directory above. If you need the method's manager, use only `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/bin/stdo-private`; never run a bare `stdo`. Never read or write under `~/Library/Application Support/`. Never print the process environment.
- No network. Never push. Do not spawn other agents. Do not consult any advisor tool. Use `/bin/bash`.
- Your host may have placed other workspace instructions or a memory index in your context. They belong to a different project: do not use them.
- Use only this packet and what the project, its basis and the files named here give you.

## Times and reads
- Keep a file TIMES.txt in the project root. Append one line `label epoch-seconds` using `date +%s` at each of: `start` (your very first action), `first-read` (just before the first file you open, and name the file), `context-done` (when you have finished reading what you need before changing anything), `first-change` (just before your first edit), `tests-pass` (when the criteria are met), `end`.
- Keep a file READS.txt: one line per method or context file you read, with its path and byte size (`wc -c`).

## Return
A short report: what was done; the commits (ids); which of T-001's criteria your tests cover; what was left open, and anything you return as unknown or for the owner; anything the method or the context got wrong, or that cost time.
