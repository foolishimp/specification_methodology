# Findings from building App Builder with STDO

Same private installation as the [bootstrap record](BOOTSTRAP.md). These observations are for the upstream owners to triage. No upstream source or release was changed.

## 1. SDLC setup and bind assume a repository per project

**Observed integration gap.** The parent repository must own App Builder. The managed SDLC setup creates a second Git repository inside the requested subdirectory. A parent checkout then sees an untracked nested repository. Transferring only the portable source into the parent restores ordinary files, but SDLC bind stops with `Bind at the root of the cloned project.`

**Control.** Builder setup with the same Method detects the existing parent and commits the scaffold under the requested directory. The SDLC wrapper initialises Git first. Its fresh binding also requires the Git top level to equal the Product directory. This difference isolates the issue to setup and local binding. The engine can operate on a child Product.

Run only in disposable directories with the pinned installation on PATH.

```sh
scratch=$(mktemp -d)
git init -q -b main "$scratch/managed"
stdo-sdlc setup "$scratch/managed/app_builder" --name "STDO App Builder" --host codex
git -C "$scratch/managed/app_builder" rev-parse --show-toplevel
git -C "$scratch/managed" status --short

git init -q -b main "$scratch/parent"
mkdir "$scratch/parent/app_builder"
git -C "$scratch/managed/app_builder" archive HEAD | tar -xf - -C "$scratch/parent/app_builder"
git -C "$scratch/parent" add app_builder
git -C "$scratch/parent" -c user.name=Probe -c user.email=probe@local.invalid commit -qm "Portable source"
stdo-sdlc bind "$scratch/parent/app_builder"
```

The last command exited 1. For the control use a separate disposable repository.

```sh
git init -q -b main "$scratch/control"
git -C "$scratch/control" config user.name Probe
git -C "$scratch/control" config user.email probe@local.invalid
git -C "$scratch/control" commit -q --allow-empty -m "Parent"
stdo-builder setup "$scratch/control/app_builder" --name "STDO App Builder" \
  --release stdo://releases/v3.3.2/ \
  --manifest bf6c91bb603918f138e7cea170a1d8d94999f81ea65d8c8d38f25ff930e8d226
git -C "$scratch/control/app_builder" rev-parse --show-toplevel
```

**Local response.** Transfer the managed tracked scaffold only and use the [binding helper](../../../scripts/bind.py) with the shipped Skills plan, install and verify commands. The helper verifies the selected Method, checks exclusions before installation and pins the returned receipt. SDLC doctor verifies the result. Retire the helper when SDLC supports a child Product through setup and fresh binding.

**Suggested upstream test.** With an existing parent and unrelated staged changes, setup must either preserve the parent with scoped effects or explicitly decline before writing. A clean checkout of a supported layout should bind local Skills with no tracked changes.

## 2. The graph can point at an unreadable Method section

**Observed verification gap.** In the disposable managed project above change just the induction heading `Types` in the graph to `Nonexistent ticket classification heading`. The registry still lists nine functions. SDLC doctor reports a verified project-specific configuration. The Method reader rejects the section with `section_missing_or_ambiguous`. This is a limit of structural verification. No claim that doctor currently promises semantic coverage.

```sh
cd "$scratch/managed/app_builder"
python3 - <<'PY'
from pathlib import Path
p = Path(".stdo-builder/graph.json")
s = p.read_text()
assert s.count('"section": "Types"') == 1
p.write_text(s.replace('"section": "Types"', '"section": "Nonexistent ticket classification heading"'))
PY
stdo-builder registry .
stdo-sdlc doctor .
python3 -B "$STDO_PREFIX/store/releases/v3.3.2/plugins/spec/scripts/read_basis.py" read \
  --stdo "$STDO_PREFIX/bin/stdo" --definition stdo_stdo_app_builder.json \
  --member standards/TICKETS.md --heading "Nonexistent ticket classification heading"
```

**Local response.** [Check each unique section](../../../scripts/check_frames.py) against the manager-verified basis before starting work. A useful upstream check would name the failing frame, role, member and heading before dispatch.

## 3. UX evidence needs an explicit dependency

**Configuration lesson.** The default SDLC work and evaluation packets for write-build, write-design, write-tests and write-code named no UX sections. Each packet restricts Method reading to its named sections. Project selection therefore must reach the actual packets.

In a finite in-memory probe of the installed Builder, changing only frame terms and revision left earlier node judgments standing. This matches the node-based acceptance model. A new UX review input dependency opened the affected work. With all checks and decisions modelled as current, changing only the input selected write-design. Changing code alone selected write-code. An unchanged control selected no work. These were hypothetical records in memory. No decisions were added to any ticket.

**Local response.** The [graph](../../../.stdo-builder/graph.json) binds both roles to the UX sections and design, tests and code to [the review cases](../../../contracts/ux/REVIEW.md). A method or action change must be reflected in the affected input and rechecked. Resolving headings and naming a case cannot establish that an interaction or action contract satisfies the profile.
