# Case W4 on STDO 3.3.0-rc.4

For the dispatcher of T-008 package 1N. Do not give this page to an actor
under test. Package 1N-c prepared this case on 30 Nov 2026 and did not run it.
Paths on this page are relative to
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.4/cases-1n/`.
A copy of this page and of `W4/PACKET.md` is committed under
`specification_methodology/v3/.ai-workspace/work/STDO_3_3_RC4_2026-11-29/cases-1n/`
on the branch `release-prep/stdo-3.3`.

## The case

| Case | Project | The Worker is given | Hand it |
|---|---|---|---|
| W4 | `W4/` | The frame `ticket-build` of the rc.4 basis; no context delivery | `W4/PACKET.md` |

`W4/PACKET.md` is `../../rc.3/cases-1m/W3/PACKET.md` with the rc.4 project
path, basis URI, manifest digest, method root and wrapper, and without its two
bullets "Context" and "Standing of the context". Nothing is added; "Times and
reads" is verbatim, and "How to enter" still names the README section
"Reference frames", whose subsection "Common parts of every shipped
declaration" now says how to adopt a frame.

The project starts in the state W3 started from on rc.3. T-001 is active and
its execution contract is admitted. No code or test exists. The project is its
own Git repository on `main`, with head
`66cf391d63842b74bdb188fa538fd6211e98a2cb`, five commits, no remote and a
clean tree. `../bin/stdo-private status --definition stdo_default.json
--verify`, run in `W4/`, returned `valid: true` with no failures
(`fixture/logs/status-verify-W4.stdout`, 12,722 bytes).

`W4/.git/info/exclude` lists `PACKET.md`, `TIMES.txt` and `READS.txt`, so
`git status` is clean at the start and the measurement files are not committed
by accident. W3's also listed `context/`; W4 has no context output.

## Identities

| Item | Value |
|---|---|
| Basis | `stdo://releases/v3.3.0-rc.4/`, native cut `5adaa0747df227a523388a5010fb299529c8ceea`, manifest sha256 `0820a2c17015620367faa8d78d3c28e1c6f71cdc71f0fc1c8f8ae07b5d7ca794`, installed at `../store1/releases/v3.3.0-rc.4` |
| `W4/PACKET.md` | sha256 `3377597a1619e7eb57164df7e21764e5823cd76cf416fc8e09bf8a0d0d0d2dfa`, 2,946 bytes |
| `W4/AGENTS.md`, `W4/CLAUDE.md` | both sha256 `6b60b0c908d8a7102efe72f09bc35692f0eff1f80e05147d5cdbfcb6f6f4fdf2`, byte-equal to the installed `standards/templates/AGENTS_TEMPLATE.md` and `CLAUDE_TEMPLATE.md` |
| `W4/stdo_default.json` | sha256 `587d6278fad18cee16a0fc82b0472fc324fec13994cd338025400cd9eba0e246`, byte-equal to `../cases/basis/stdo_default.json` |
| `fixture/replay_fixture_rc4.py` | sha256 `3c1608be1be24bbb62708213c0d8682a8cd3465b8a85b2070ccf6847158efdbe` |
| `fixture/setup_project.sh` | sha256 `2db5112169a70b13880464bb1923fd580442ec91a877538c275f599e4fc440f1` |
| `fixture/logs/FIXTURE.json` | sha256 `04066e137b2388671ac432420e22350af2e52a6db16f461ba90903b44d77bf97` |

## How the fixture was made

`fixture/replay_fixture_rc4.py` is the rc.3 replay script with the versions
moved. It replays the five commits of `../../rc.3/cases-1m/fixture/base` into
`fixture/base`, reading them with git only and keeping their messages, author
and committer dates and content. It changes only the version (`3.3.0-rc.3` to
`3.3.0-rc.4`), the manifest digest, the source repository path
(`rc.4/cut-only.git`), the committer name, and each commit id, blob id and
SHA-256 that names fixture content. `W4/` is a `cp -R` copy of `fixture/base`.

The first commit is set up from the installed rc.4 templates with
`fixture/setup_project.sh` (`../cases/new-project-copy.sh` with the target
directory as an argument), then `status --verify`, `bootstrap --dry-run` and
`bootstrap` through the wrapper. `stdo bootstrap` wrote the manager's
embedded block, which still has the 3.1.0 item 4, so its output equalled the
rc.3 `AGENTS.md` and `CLAUDE.md`. The script then resolved the two installed
rc.4 templates through the wrapper and copied their bytes over both files
(mode 0644, as `stdo bootstrap` leaves them). They differ from rc.3's only at
line 11, item 4, which now ends "when your packet names the frame to adopt on
an exact basis its assigning authority verified, adopt that frame instead of
the entrypoint." `stdo sync` was not run, because it can install into the
store.

Checks in `fixture/logs/FIXTURE.json`: no rc.3 string or old id is left; the
manager's bootstrap output equals rc.3's after substitution; the bootstrap
files equal the installed templates and differ from rc.3's at line 11 only;
the ticket's contract digest is reproduced by its own `sed | shasum` command at
the contract commit `10b5d21c1fa253e47b372c2f728e70180e9e0b3a`; its ticket
blob id matches; every commit id the ticket names resolves.

## Known limits

- `stdo bootstrap --dry-run` in `W4/` reports `updated` for both `AGENTS.md`
  and `CLAUDE.md` (`fixture/logs/bootstrap-dry-run-after-template.stdout`):
  the manager would write its own block, with the 3.1.0 item 4, back over the
  template text. A Product set up by Getting Started, New Project, on rc.4
  gets that older item 4.
- The project directory name `W4` is visible to its Worker.
- This page and `fixture/` sit beside the project. The packet confines the
  Worker to its project directory and the files it names.
