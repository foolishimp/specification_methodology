# STDO 4.0.0-beta.4

**Development beta for evaluation.** Use this kit to construct and inspect
a world model, check a software handoff, or build a Lean extension. The
installed STDO Method and project pins stay unchanged. The stable release
remains 3.3.6.

For a source checkout, unpack the sibling archive first following the
instructions in `betas/README.md`. Run the commands below from the
unpacked `stdo-4.0.0-beta.4` directory.

| Entry | Purpose |
|---|---|
| `bin/builder --help` | The common CLI. Run `bin/builder guide .` to see both procedures. |
| `bin/worldmodel .` | The same CLI with the world model profile selected. |
| [Lean interface](INTERFACE.md) | Common, Builder, decision support and Moral Calculus. |
| [Human judgment](tests/Judgment.lean) | Reproduce the decision, referral and return cases. |

## Use the world model builder

Use Node 24, pnpm 10 and Python 3.13 with jsonschema 4.26.0. Activate
your Python environment or set `STDO_BETA_PYTHON_BIN` to its bin directory.
The launcher also recognises an existing STDO manager environment. Run
`bin/setup --online` on first use if the locked Node dependencies are
absent from your local pnpm store. `bin/setup` uses the local store only.

```sh
bin/setup
bin/worldmodel .
work=$(mktemp -d)
cp starter/*.json "$work/"
bin/worldmodel "$work" --request start.json > "$work/work.json"
bin/worldmodel "$work" --request inspect.json --reader reviewer --at 1
```

The last command **should exit 1** on this draft. Read `assessment.next`
and `measured.gaps`. Before creating a real model, edit a fresh copy of
[start.json](starter/start.json). Use stable identifiers without spaces.
Give a question or omit it to begin discovery. Save the result in a new
file. Keep prior revisions intact. The CLI reads paths relative to the
workspace. Use your authorised reader identity and a time in the same
units as the evidence.

| Exit | What it means here |
|---|---|
| 0 | A catalog, new exchange or supported inspection result was returned. Check its standing and scope. |
| 1 | An inspection is withheld. Recover the open work and required evidence. |
| 2 | The request, input, references, runtime or authority check failed. Read the reported reason. |

**Discover → observe → interpret → construct → challenge → assure → maintain.**
Use the exchange schema in `builder/dist/src/method/standards/candidate/development/guided/`
and [worked draft](back/work.json) to map typed entities, eight aspects,
claims, evidence and open questions. Keep unassessed aspects unknown. An
independent authority supplies a register and a separately trusted digest
when assessment is warranted. Absent grants leave evidence access withheld.
A maintenance request requires the owner's portfolio record and its pin.
The program cannot grant access, dispatch work or approve a decision.

```sh
bin/worldmodel back --request inspect.json --reader reviewer --at 1
bin/worldmodel example --request inspect.json --reader reader --at 420 --pin "$(cat example/demo.pin)"
```

The first returns a withheld draft. The second runs a **synthetic** positive
control. Seven stages are assessed, a duty is breached and permission is
false. The colocated example pin is a test fixture. Never trust it for a
different model. The archive includes the selected governance inputs under
`builder/dist/src/method/standards/`.

### Reading evidence on another machine

The directory after `bin/worldmodel` is the evidence root, even when the
request is in a subdirectory. Send the authorised JSON observation to the
reader under that root and use an exact pointer such as `/counts/0`. Bind
the revision to those JSON bytes. Record the source occurrence separately
so the recipient can verify the observation against the original. A hash
of a source file alone cannot identify a value inside it.

Inspect `measured.fields` and `measured.guidance` for missing access,
unavailable files, invalid pointers and changed observations. A cycle
in the model is representable. A circular chain of required premises
leaves those claims and their dependants in `measured.ungrounded` and
`measured.reopen`. An independent receipt can remain usable. The
`unaffected` list describes changes against the supplied premises.
Its contents carry no independent assurance of factual truth.

## Build a model in Lean

Use Lean **4.35.0** with the supplied lock and its nine external dependencies.
The [consumer](consumer/lakefile.toml) is a real Lake project. For another
project put the unpacked directory next to it and add the following to
its `lakefile.toml`, adjusting the relative path as needed.

```toml
[[require]]
name = "guided"
path = "../stdo-4.0.0-beta.4"
```

Use `lake update guided` in that project's own working copy when resolving
the new path. Review the lock for conflicts with its other dependencies.
Import the two layers directly.

```lean
import STDO.Common
import Procedures

#check STDO.Ref
#check STDO.Cut
#check STDO.Builder.offer
#check STDO.Builder.Binding.modelling
#check STDO.Builder.Computation.firstMatch
#check STDO.Builder.Workflow.takeUp
#check STDO.Moral.route
#check STDO.Moral.resume
#check STDO.Moral.mayProceed
```

Use [Back.lean](consumer/Back.lean) as a starting point. It distinguishes
a count in one scripted journey from effort and shortest path. It shows
the effect of withholding evidence or changing a revision and the
difference between a stage and a permission. [The exchange](back/work.json)
and the Lean extension use the same scoped reference. The check matches
the transcription and identifiers. Translating an arbitrary model into
Lean still requires a domain interpretation.

A Common-only user can require `stdo` at the `stdo` subdirectory and
import `STDO.Common`. The guided route already includes that dependency.
Use one copy. Keep Multiverse domain types, mappings, canvas, storage,
execution and grants in the consuming project.

## Human adjudication

[Adjudication](lean/Procedures/Adjudication.lean) takes one material
conflict about an act. Supply the exact use, judge and evidence for both
directions of the governing preorder. Missing grounds, a tie or incomparable
duties yield a referral to the named human. A strict ordering resolves
that question. No global ordering or new axiom is required for a case ruling.

`resume` checks the returned event against that case. A refusal settles
the question and leaves permission false. `mayProceed` covers acts with
a separate human reservation. It rechecks that reservation, the objective,
means, protections and execution grant. A host must bind the case revision
to the evidence and the actual mandate, authenticate events, arrange the
hearing and uphold deadlines. Unrelated duties continue.

## Verify a clean copy

Run `bin/setup` first. Use Git, Lean 4.35.0 and Lake on PATH. Lake may
fetch the pinned sources. For an offline build supply a matching dependency
cache at `consumer/.lake/packages` before running the checks.

`bin/check` builds the downstream consumer, audits the proof graph,
replays the workflow comparisons, evaluates the typed references and
exercises the installed CLI. Its ticket checks use disposable Git
repositories and stand-ins. For a quick check use `python3 -IB smoke.py`.

## Version boundary

[Origin](ORIGIN.json) identifies the input versions. The shared Common
library retains its RC.5 identity. RC.4 supplies the selected governance
pages. Use `STDO.Builder.Binding.modelling` and `.software` for the two
executable profiles. Existing assessments bind to their original reader.
Reassess affected models with the new reader before relying on them.
This beta includes no live agent service, MCP deployment, new Method
installation, qualified release or automatic consumer adoption.
