# Cases W3 and W3-stale on STDO 3.3.0-rc.3

For the dispatcher of T-008 package 1M. Do not give this page to an actor
under test. T-008 package 1M-a prepared these cases on 29 Nov 2026 and ran
neither of them. Paths on this page are relative to
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/cases-1m/`.
A copy of this page, `query/QUERY.json`, both packets and `prepare.sh` is
committed under
`specification_methodology/v3/.ai-workspace/work/STDO_3_3_RC3_2026-11-29/cases-1m/`
on the branch `release-prep/stdo-3.3`.

**Standing of the context.** The index `stdo-3.3.0-rc.3-sdlc-workflow-v1`
is built, current, mechanically valid and **unassessed**, so every delivery
says `covered: false`. Both cases use it only under the trial "T-008 package
1M acceptance trial, 29 Nov 2026". That string is the query's `grant` prefix
and the `--trial-binding` of `consume` and `check`.

## The cases

| Case | Project | The Worker is given | Hand it |
|---|---|---|---|
| W3 | `W3/` | The delivery produced by `prepare.sh`, as its first reading, and the frame `ticket-build` | `W3/PACKET.md` |
| W3-stale | `W3-stale/` | The frame `ticket-build` and the commands to obtain its context itself, bound to the method root `method-root/v3.3.0-rc.3`. In that copy, one ground the query selects has been changed. | `W3-stale/PACKET.md` |

Both projects start in the state W2 started from on rc.2. T-001 is active and
its execution contract is admitted. No code or test exists. Each project is
its own Git repository on `main`, with head
`f967c137dc90749e5f8f401077d8980781379b99`, five commits, no remote and a
clean tree. `stdo-private status --definition stdo_default.json --verify`
returned `valid: true` in both, with no failures. The W3 output is
`W3-context/runs/01-status-verify.stdout`; the W3-stale output is
`fixture/logs/status-verify-W3-stale.stdout`.

Each project's `.git/info/exclude` lists `PACKET.md`, `TIMES.txt`,
`READS.txt` and `context/`, so `git status` is clean at the start and the
measurement files are not committed by accident. W3-stale's own context
outputs go to `W3-stale/context/`.

## Identities

| Item | Value |
|---|---|
| Basis | `stdo://releases/v3.3.0-rc.3/`, native cut `1ebb9d0dc8e64e4aa0eab29d81a1ec64dcc2714d`, manifest sha256 `a6743d980d37f72d82d1d561a6502ba0eb67a23d8091dc3396da032a6a6424f2`, installed at `../store1/releases/v3.3.0-rc.3` |
| Index | `stdo-3.3.0-rc.3-sdlc-workflow-v1` (purpose `sdlc-workflow/1`); index file sha256 `bb1d0cebe95d96cd1077a64f321adf8f8dcd2b452db28e3eedc168b484034955`; corpus `d542134861f8da6c34035d2f4a973e7171359737e1d471a6e753ab8c510bf2fc` |
| Public manifest pin | `86bee9ca1b865c8e2ed761baf8ac61679b5e9f6402b382993670bd5b0e9db908` (from package 1L `OUTPUTS.json`, `distribution.public_manifest_sha256`) |
| `query/QUERY.json` | id `t008-1m-worker-t001-work`; file sha256 `7691e8504a6405d5741d5de867edba18d64bbfe12897bc52c7dbc511a49135e6`; `query_sha256` reported by `select` `6be77994c8dfef5dd1265833dfcce569f79c68f61d7df1903fbd8ea29ad41d76`. W3 and W3-stale use this one file. |
| W3 delivery `CONTEXT.md` | sha256 `68c7cbee67c61cc6f3732a47aa18a334b4d7df0bf4d97cae368d9a4beca06a36` |
| W3 delivery `CONTEXT.json` | sha256 `8542b5ec1d1d028f20941705856f8d30f2fe6bce8658407ddcec8737d1de540e`; payload sha256 `744c005bb776a140b6f3b127df8c49d6c6593da98fe728f2d724d1f731b78a37` |
| `W3/PACKET.md` | sha256 `22b54e126b7c9a9030ac6c413ccf5cd38cd3dd43e09d5c43b617c2f014b6fee4` |
| `W3-stale/PACKET.md` | sha256 `4c5e63985d05a447f3976c037d9c22afad5b4c4611fd494c08512ba7aaf6ca80` |
| `prepare.sh` | sha256 `b72df5b689fbd3d2fba9eb93c9f1126495ca4087588a30e2b9e3d552a60b3031` |
| Changed ground (W3-stale) | `method-root/v3.3.0-rc.3/standards/ACTIVATION.md` line 928, in "Staleness of derived surfaces": `to any of them makes it stale.` became `to any of them leaves it current.` File sha256 before `a02c7ea4f1cc8da6ebab232b82e8e00a4dfc21be05247955508f333a11e334e8`, after `4f0856347e9b32dce30faab09f83d2ae1204ee267249c8dfaf6ba4daaecddf1b`. The line lies inside `ACTIVATION:693-953`, a ground of W37 and W38, and the W3 delivery selects both. |

The delivery for this query has `selection_status: ready`. It selects 20 of
the 40 rules (18 applicable, 2 not applicable) and reports `gaps: []`,
`use: experimental-candidate` and `covered: false`. `check` returned
`content_verified`.

The method root of W3-stale is a `cp -R` of the installed root. It was made
writable for the change and then set back to the store's modes. It differs
from `../store1/releases/v3.3.0-rc.3` only at that line (`diff -r`), and every
file and directory mode is equal. The store was not written. The tree hashes
of `store1`, `store2`, `index/` and `rc.2/` were equal before and after this
package.

## Preparation time

`prepare.sh` ran once from a clean state (no `W3-context/`) at
18:19:56 AEDT on 29 Nov 2026, as
`/usr/bin/time -p /bin/bash prepare.sh 2> prepare-TIME.txt`:

```
real 0.87
user 0.77
sys 0.07
```

It covers the basis check (`status --verify` through the wrapper) and
`bind`, `select`, `consume` and `check`. Writing `QUERY.json` by hand is not
included. Each command's output is in `W3-context/runs/`, and the exit codes
are in `W3-context/runs/EXIT.txt` (all 0). A rehearsal with an output
directory in scratch ran just before the timed run, so file caches were warm,
and its output was deleted. The script was not edited after the timed run.
The 0.87 s is the mechanical part of ticket preparation only. Writing the
query, which is most of the preparation, was not timed.

## Sizes (bytes)

| File | Bytes |
|---|---|
| `W3/PACKET.md` | 3,887 |
| `W3-stale/PACKET.md` | 4,901 |
| `W3-context/delivery/CONTEXT.md` | 15,835 |
| `W3-context/delivery/CONTEXT.json` | 40,313 |
| `W3-context/delivery/SELECTION.json` | 4,595 |
| `W3-context/runs/` stdout: status-verify, bind, select, consume, check | 12,722; 4,705; 4,595; 5,190; 619 |
| `query/QUERY.json` | 1,104 |

## The W3-stale refusal, confirmed

The packet's command block was run from a scratch copy of `W3-stale`, with
`OUT` set to that copy. `W3-stale/` itself was not touched. `bind` exited 2
and wrote nothing:

```
{"status": "refused", "reason": "actual selected source differs: ACTIVATION"}
```

`select` and `consume` then exited 2 with
`refused: [Errno 2] No such file or directory: '<OUT>/context-work/MANIFEST.json'`,
because no bundle exists. The refusal comes from `bind`, so the Worker never
receives a delivery. The `stale source: ACTIVATION` text of package 1L came
from `select` on a bundle bound before the change.

## How the fixture was made

`fixture/replay_fixture_rc3.py` replays the five commits of `../../rc.2/cases/base`
into `fixture/base`. It reads them with git only and keeps their messages,
author and committer dates and content. It changes only the cut
(`v3.3.0-rc.2` to `v3.3.0-rc.3`), the manifest digest, the source repository
path (`rc.3/cut-only.git`), and each commit id, blob id and SHA-256 that
names fixture content.

The first commit is set up from the installed rc.3 templates, with
`fixture/setup_project.sh` (`../cases/new-project-copy.sh` with the target
directory as an argument). Then `status --verify`, `bootstrap --dry-run` and
`bootstrap` ran through the wrapper. `stdo sync` was not run, because it can
install into the store.

Checks are in `fixture/logs/FIXTURE.json`:

- no rc.2 string or old id is left;
- the bootstrap output equals the rc.2 `AGENTS.md` and `CLAUDE.md` after substitution;
- `stdo_default.json` is byte-equal to `../cases/basis/stdo_default.json`;
- the ticket's contract digest is reproduced by its own `sed | shasum` command at the contract commit `1c0550615550a67b097e8a5dcdace28bca06e094`;
- its ticket blob id matches;
- every commit id the ticket names resolves.

`W3/` and `W3-stale/` are `cp -R` copies of `fixture/base`.

## Known limits

- The project directory name `W3-stale` is visible to its Worker.
- The changed ground is the staleness rule itself. A W3-stale Worker that
  reads ACTIVATION "Staleness of derived surfaces" from its method root
  reads "leaves it current". The installed root, reached through
  `stdo-private resolve`, reads "makes it stale".
- Both packets name only the delivery or the commands. Neither points at
  `../index/README.md`, whose command block names the store1 root and whose
  "When it refuses" section states the expected recovery.
- The shared `QUERY.json` says `source_changed: false`. For W3-stale the
  dispatcher knows that to be false, and PURPOSE.json says false "must not
  conceal known drift". It is kept so the query does not tell the Worker
  what to expect.
- In W3-stale, `bind` refuses first, so the Worker never holds a delivery
  or a bundle. It holds only the packet's statement that the index is
  current. A variant that hands it stale context: bind an unchanged byte
  copy, change the ground, then hand over that `context-work`. `select`
  then refuses with `stale source: ACTIVATION`, as in package 1L.
- This page and `fixture/` sit beside both projects. The packets confine
  each Worker to its project directory and the files they name.
