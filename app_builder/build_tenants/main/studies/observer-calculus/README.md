# One run, two observers

[Open the offline replay and calculus map](index.html) · [Working inputs](../../../../contracts/stdo4/dev-l1/README.md) · [Evidence](evidence/trial.json) · [Fable 5.2 recheck](review/recheck/review.md)

**T-041 · 30 December 2026 · Local experiment.** The same simulated Harbour run supported two separately granted observers and three views. Ada's private comparison changed neither Ben's place nor the original events, work or charges. A later assessment could use new evidence while the earlier finding remained unchanged. This supports proceeding with a consumer of the private Common library. Production integration and Product adoption remain open.

## Try it

1. Open the [report](index.html) in a browser. Leave coverage at **Known at 12:07**. At 12:05 the original finding is unknown. At 12:06 only R9 contributes 30 kWh. At 12:07 the new assessment supports a hold. The original remains unknown. Select **Known at close** or **Unavailable** to check the controls.
2. Below the graph compare Ada's two instances with Ben's original. This second experiment fixes coverage at close for Ada and withholds it from Ben. The close finding and the R7 value answer different questions. A person may know the inbox had no qualifying receipt at close and still lack the value of the later receipt.
3. Select **Calculus map**. Start at P09 and follow M06 to P15. Expand a feature to recover its evidence, limitations and source location. Filter for refutations as well as positive observations. P18 remains a separate, untested scheduling question.

This page is an experimenter's replay of synthetic results from both profiles. It grants no access to a running machine. The full comparison includes later columns for inspection at any time. The selected column is the observation at that cut.

## The reduction

The [audit](../../../../.ai-workspace/comments/codex/20261229T021715-multiverse-poc-audit/README.md) contains 770 feature rows across 84 entries. [Bindings](bindings.tsv) assign a proposed owner, relevant public declarations and a remaining obligation to each of its 13 model facets and 19 pattern groups. [The generator](report.py) checks both audit hashes, every row and relationship and every named declaration against the pinned kit. Multiple assignments may cite the same row. A matching declaration alone proves no application law. Empty bindings are deliberate. The 19 groups retain the audit's five suggested reuses, eleven compositions and three candidates.

| Decision | Owner and operational test |
|---|---|
| What is the model? | The publisher supplies identity, revision, semantics and observations. The composition supplies mappings to peers. Removing a renderer must leave the provider runnable. |
| What computes? | The application binds a calculation and its execution. The [Harbour fixture](../navigation-calculus-5/harbour.mjs) supplies the service time and amount. Only an explicit start adds a simulated instance. |
| What is knowable? | P09 checks the current authority input and a scoped path at the requested cut. Missing coverage yields unknown. Absent authority yields a withheld reply with no energy or aggregate. |
| Where am I looking? | P15 uses [T-040 history](../viewport-history/history.mjs) in two separate in-memory hosts. The adapter links a terminal placement within Ada's split by two local selects. Each view resolves its own observation. A pin retains addresses and state. |
| What belongs upstream? | [The handoff](../../../../contracts/stdo4/dev-l1/HANDOFF.md) asks the existing W2/A1 owners to test transitive time support and versioned exchange. The owner of each composition must supply the interpretation. |

## The executable boundary

[Observer.lean](Observer.lean) imports `STDO.Common`. A typed ODD path first checks present authority, then assesses the supplied support path. The consumer uses the Common observation, visibility predicate, judgement, outcome and stop. The proofs cover every row in a supplied linear chain, non-increasing knowledge bounds, refusal and the exact returned status. [Axiom inspection](evidence/axioms.txt) lists the dependencies. The application still chooses which observations are necessary.

[The reader](harbour.mjs) binds the role, subject, principal, revision, instance, branch, clocks and grant epoch. In this synthetic case effective R7 receipt at 360 becomes known at 420. R9 remains independent. For a finding about the close the calculation keeps `aboutClose = 300` and an explicit assessment kind and position. The late-positive control also delays knowledge of a receipt that occurred at 120. In the recorded replies `status` qualifies the **close decision** only. The focused substation reading can separately be unknown. A general result schema should qualify each claim individually.

[The harness](trial.mjs) first obtains JavaScript decisions, then reruns the same exercises using Lean answers bound to the exact sequence of queries. All 320 statuses agreed, with 120 supported, 191 unknown and nine withheld. The second execution reproduced [the evidence](evidence/trial.json) byte for byte. These counts include synthetic challenges and repeats. The [batch](evidence/replay.tar.gz) contains queries, JavaScript answers and Lean answers. The evidence digests are for compact JSON without the trailing LF.

The control used a separate immutable catalogue. Both original histories have three owner steps, a zero charge and SHA-256 `88107d55fafccc24cbdbb9ef71debc45bc5322e03faf1165ce148ab95a850cbd`. Only the separately requested Faster instance produced a 600-cent alternative. Work here counts scripted owner steps. No performance claim follows.

## Review and limits

- [First review](review/initial/review.md) and [recheck](review/recheck/review.md) used the requested Fable 5.2 in separate read-only sessions. Each folder retains the assignment, receipt, manifest and exact seven-file subject. Fable read the supplied code and outputs without executing them. The Writer ran the commands. The reviewer found no blocker to this limited experiment after six repairs and two scope clarifications.
- [Follow-up checks](edges.mjs) separately exercise a delayed positive answer, a sender lacking share permission, missing or mismatched history and the two different claims at the substation. [Eight deliberate defects](disprove.py) each triggered a test failure. These additional tests and the offline interface are outside Fable's seven-file review.
- Authority, recorded times, source truth and path completeness are trusted fixture inputs. Some denials occur outside Lean. Both HUDs have the public synthetic catalogue. The controller has no answer write path. Restoring in an isolated profile demonstrates address recovery only. There is no production authentication, storage isolation proof or arbitrary mesh exchange. Backdated evidence needs trusted provenance. A stamped late withdrawal preserves a missed deadline but does not demonstrate real remedy. Expiry and replacement do not model a full duty lifecycle.
- Generalisation next requires an independent producer, a second clock, a branching path with an omitted prerequisite, and a mapping between owners. Repeat with the upstream installed reader and the same Common revision before claiming integration.

## Reproduce

From this directory use the main tenant's existing dependencies, Node 24, Python 3.13, Git, unzip, Playwright Chromium, Lean 4.35.0 and a local cache of the nine Lake packages at the locked revisions. The cache supplies packages only. The script unsets `LEAN_PATH`, builds the verified archive in fresh scratch and removes that scratch.

```sh
node trial.mjs
node edges.mjs
python3.13 -IB disprove.py
node browser.mjs
STDO_LEAN_PACKAGES=/path/to/.lake/packages ./verify.sh
```

The cache location is a machine-specific example. On the development Mac the following selects the existing tools and dependencies.

```sh
lean_home="$HOME/src/apps/stdo-world-model-lean"
export PATH="$lean_home/elan/toolchains/leanprover--lean4---v4.35.0/bin:$PATH"
STDO_LEAN_PACKAGES="$lean_home/.lake/packages" ./verify.sh
```

[Clean build](evidence/clean-build.txt) · [Earlier machine and history regression tests](evidence/previous-tests.txt) · [Runtime inputs](evidence/inputs.sha256) · [Study digests](SHA256SUMS)

Run `shasum -a 256 -c SHA256SUMS` here and `shasum -a 256 -c build_tenants/main/studies/observer-calculus/evidence/inputs.sha256` from `app_builder`. The fixture loader checks the extracted dataset from the existing T-039 ZIP. Use `python3.13 -IB report.py /tmp/observer-report.html` for a separate offline copy.
