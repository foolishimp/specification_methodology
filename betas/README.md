# STDO 4.0.0-beta.4

**Development beta for evaluation.** The stable release remains 3.3.6.
This branch leaves installed Method stores and consumer pins unchanged.
It brings the Lean library, Builder computations, world model guide and
moral calculus together in one kit. Start with the [user guide](4.0.0-beta.4/README.md)
or the [Lean interface](4.0.0-beta.4/INTERFACE.md).

## Try the kit

Download the [archive](stdo-4.0.0-beta.4.tar.gz) and its
[SHA-256 checksum](stdo-4.0.0-beta.4.tar.gz.sha256) into an empty directory.
A checkout already contains both files in `betas/`. Use a POSIX shell, Git,
Node 24, pnpm 10 and Python 3.13 with jsonschema 4.26.0. Use Lean and Lake
4.35.0 for the library and full checks. The beta uses no bundled host runtime.

```sh
sha256sum -c stdo-4.0.0-beta.4.tar.gz.sha256
tar -xzf stdo-4.0.0-beta.4.tar.gz
cd stdo-4.0.0-beta.4
bin/setup --online
bin/worldmodel .
bin/builder guide .
bin/check
```

Where `sha256sum` is unavailable, use `shasum -a 256 -c stdo-4.0.0-beta.4.tar.gz.sha256`.
Use `bin/setup` for an offline pnpm store. The first Lean build needs access
to the locked dependencies or a matching cache. The guide reads the
selected workspace and returns JSON. It starts no agents. For a guided
handoff see the [exchange and workflow](../specification_methodology/v3/development/guided/README.md).

## What changed

- **Common and Builder.** Import `STDO.Common` and `Procedures` in the
  [example consumer](4.0.0-beta.4/consumer/Back.lean). The two profiles
  use the same CLI. The package compares their rules with the Lean export.
- **World models.** The receiving workspace supplies the observation bytes.
  The reader identifies missing access, inconsistent JSON pointers and
  revisions. A circle of required premises leaves dependent claims open
  while independent evidence remains usable.
- **Human judgment.** A missing premise, a tie or incomparable duties send
  the particular dispute to the named human. A scoped ruling can resolve
  it without a global amendment. Execution still requires its own grant.
- **Ticket admission.** Builder checks reviewed inputs before recording
  edits. An unrelated stale review leaves ordinary authorised work available.

## Rebuild from this branch

From the repository root, use a clean checkout and an empty output directory.

```sh
output=$(mktemp -d)
python3.13 -IB betas/4.0.0-beta.4/pack.py "$output" --online
cmp "$output/stdo-4.0.0-beta.4.tar.gz" betas/stdo-4.0.0-beta.4.tar.gz
```

Omit `--online` with a populated pnpm store. For byte comparison use
the same compiler, Python and compression library. [Input identities](4.0.0-beta.4/ORIGIN.json)
distinguish the Common library, selected governance and Builder. The
packager verifies the three shared standards and a pinned receiving
requirements snapshot before assembling the runtime.

## Scope

See the [verification record](CHECKS.md) for coverage and limits.

This is a development checkpoint on `beta/stdo-4.0.0-beta.4`. The host
retains responsibility for identity, evidence, time, mandates and effects.
The examples use synthetic data. Official qualification, live agent
dispatch, an MCP deployment and adoption by any project remain separate.
