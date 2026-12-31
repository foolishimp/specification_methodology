# T-039 · Offline assembly protocol

**Task 11 Writer return to the Executive.** The [orchestrator](build.mjs) and [file checks](files.mjs) are ready for independent inspection. The [disconnected preflight](preflight.txt) passed on the archived seed. Stage 5 has not run. There is no successor, acknowledged proposal intake or behaviour result from this assignment.

## Repeat the preflight

From app_builder, compare the digest of SHA256SUMS with the operator's separate handoff before trusting the files. Use the existing Darwin arm64 installation. The check runs in private temporary directories and removes its own copies.

```sh
S=build_tenants/main/studies/self-build
D="$S/04-assembly"
(cd "$D" && shasum -a 256 SHA256SUMS && shasum -a 256 -c SHA256SUMS &&
  shasum -a 256 -c fixed.sha256)
node "$D/preflight.mjs"
```

[Preflight](preflight.mjs) restores the [old baseline](../01-baseline/README.md), packs its archived HTML and exercises the old application project and packet. It never runs npm build, applies the recipe or calls intake. The comparison counterexamples use abstract values. They test the predicates only. File damage stays in scratch.

## Later operator only

Follow [Evidence before a successor](../../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md#evidence-before-a-successor). First reconcile Fable 5.2's independent findings on the frozen [App Specification](../04-spec/APP_SPECIFICATION.md), [recipe](../04-recipe/README.md), [intake](../04-intake/README.md) and assembly. Check the separate assignment and applicable permissions at use. No decision is encoded in a CLI option. There is no credential input or route to start Builder.

Use the actual four-file private export from the later authorised operator. Obtain the SHA-256 of receipt.json from that operator's separate successful export record and the SHA-256 of review.json from independent review of the exact subject. Do not self-pin from the files being checked. A synthetic exercise, missing acknowledgment, unknown delivery, expired or withdrawn permission or changed subject cannot support this step. Preserve uncertain evidence and refer back to the operator without repeating intake.

In app_builder use the following invocation with those values and a fresh absolute output path under an existing private parent. Keep it outside the checkout and intake case. Use a physical path under /private/tmp for the simplest handoff.

```sh
S=build_tenants/main/studies/self-build
node "$S/04-assembly/build.mjs" --proof "$ABS_DIR" --receipt-sha "$RECEIPT_SHA" \
  --review-sha "$REVIEW_SHA" --out "$ABS_NEW_PRIVATE_DIR"
```

For comparison with the [specification return](../04-spec/README.md), these were the supplied files at inspection. The review file digest differs from its native review ID.

| Input | SHA-256 or native ID |
|---|---|
| [Review file](../04-spec/packet/review.json) | `2e116fe954e271ce2e24d0c5265eb9a265dc3840b6072f436986036470f49218` |
| Native review ID | `38d993148b7267e930959a9d7109d5e2bfac34227aa6652773142b0e3b7e3503` |
| [Proposal](../04-spec/packet/proposal.txt) | `380ec7c5721349e1be9d8917ad52d5482a4d0ef8e8d319e75713f49b72437f20` |
| Specification | `e49c64a9eddf0d57dcb7b6d70c7ebcafe3de09c9a794cf05b57e3c11d9571dfc` |

### What must match

1. Check the nine-file baseline seal from [T-039](../../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md), [fixed inputs](fixed.sha256), native tenant code, package files, installed dependencies and external pins. Verify the canonical packet and proposal with the native reader and offline preview. Match the [history](../04-spec/packet/history.json) and [application project](../04-spec/project.json) to that single review. Match the [original models](../02-model/models.json) and [current evidence](../03-evidence/current.json) separately. The six-Tab observation and the earlier five-Tab route answer different questions.
2. Match every ticket byte. Require the exact packet and proposal in the acknowledged receipt. Run the [offline verifier](../04-intake/verify.mjs) with the review file, proposal digest, export directory and receipt digest. Its independent acknowledgment grammar applies. The four files establish historical consistency on the supplied pins. The operator must establish provenance and authority separately. These files cannot authenticate the producer, certify the current board or confer any role.
3. Resolve both cited project-keys records and compare their exact detail strings with the two specification examples. Each fresh restore moves the archived dist aside, checks the source and copies installed dependencies. The same [command](../04-recipe/apply.mjs) receives the main directory, review path, file digest and one revision in order 1, 2, 2, 1. No manual source edits. Only the declared Projects files may change. Compare every restored source file and mode with the manifest plus reported changes. Require dist absent immediately before npm run build.
4. Pack each fresh output with [the native proxy](../../../code/executive/proxy.mjs). Check kit membership, contents, page and manifest. Verify and resume the packet and project with each kit. Both empty selections must match the original HTML and kit digests in the preflight. Compare repeats first, including all five pages. Require different source deltas, resulting sources, page digests, build IDs and manifests across revisions. Recheck tools, inputs, dependencies and retained outputs. Missing or unexplained differences withhold the comparison.

### Read the result

The command creates the destination exclusively with mode 0700. Keep it private. A completed comparison requires exit 0 and `report.json` status `compared`. The final line identifies that file and its digest. A refusal after destination creation records `withheld` and the reason where possible. Bad arguments or an existing destination can fail before a report. An interrupted run or partial directory supplies no positive evidence. Preserve it and resolve uncertainty before using a fresh path.

- Compare `runs[].output` for stable identities. Follow `subject.pair` through `trace` and `changes` for the exact key, modifiers, message, source references, detail digests and file deltas. Paths, times, durations and command transcripts vary. A different key or action needs its own consistent reviewed subject, matching specification and separately evidenced intake. Never patch a run.
- `before` and `after` record tool entry points, archive, reader, recipe, specification, packet, proof and dependency identities. The command list preserves arguments, working directories, exit codes, stdout hashes and bounded diagnostics. Keep the original protected proof with its custodian.
- `seed/index.html` and `successor/index.html` belong to the complete first A and first B kits. The first B restore, including copied dependencies and fresh dist, remains at `candidate/app_builder/build_tenants/main` for separately assigned regression. Other restores and duplicate kits are temporary. The report retains all four output identities.
- Use exclusive local access. These are checkpoint comparisons on a trusted host. They cannot rule out concurrent changes reverted between checks. Child processes get a small environment, private home and cache, offline npm and no inherited credentials. No installation or server is requested. No OS network isolation or binary provenance claim follows. Tool digests identify launchers, without covering all interpreter libraries. The installed dependency digest covers sorted relative file names, bytes, executable status and relative link targets. Upstream package authenticity remains external.

## Basis and limits

Jim's explicit 29 December 2026 grant through the operator's native intake admits this direct Codex Writer for **T-039 / stage 4 / task 11 / 04-assembly** and scratch only. High effort covered proof identity, repeatability and refusal paths. The ticket carries the design reframe. This assignment enters at [working design](../../../design/DESIGN.md) and [coverage](../../../design/COVERAGE.md) for the local comparison under [Goals](../../../../../specification/GOALS.md), [Intent](../../../../../specification/INTENT.md), [Product](../../../../../specification/PRODUCT.md) and [delivery requirements](../../../../../specification/requirements/DELIVERY.md). No change to governing meaning, public interfaces, accepted design or prior evidence. Nothing superseded. The checkpoint is this directory and the repeatable disconnected checks. The operator owns further assignment.

The [definition](../../../../../stdo_app_builder.json) verified as urn:stdo:product-definition:stdo-app-builder, SHA-256 `279a115da25c545040d70fc4103a9de528863f849a2372c2598e0724ed51723f`. Installed stdo://releases/v3.3.6/ manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba` governs. The worker read with prototype returned `starter_not_selected`. Applied installed stdo-work, bootstrap, TICKETS carrier selection, ACTIVATION admission and reuse, and SPEC_METHOD change management directly under the [actual frame](../../../../../specification/REFERENCE_FRAME_BASIS.md). Purpose Context catalog `8e37b6b1a94d3fcb67552804cad0b9b3264ef7ef2466f9acb3698058b32e9a97` verified. No adopted SDLC default or pure Python refactor applies. No assessed coverage. Whole-host fit indeterminate. All twelve archived and live [working pins](../../../../../specification/requirements/STDO_4.md) matched.

```sh
export PATH="/Library/Developer/CommandLineTools/usr/bin:$PATH" GIT_OPTIONAL_LOCKS=0
. ../scripts/stdo-env.sh
STDO="$(python3.13 -IB .agents/stdo-skills/decision.py --manager)"
"$STDO" status --definition stdo_app_builder.json --verify
python3.13 -IB "$STDO_STORE/releases/v3.3.6/plugins/spec/scripts/read_basis.py" check \
  --stdo "$STDO" --store "$STDO_STORE" --definition stdo_app_builder.json
python3.13 -IB scripts/check_stdo4.py
tar -xOzf contracts/stdo4/baseline-20261229.tar.gz INPUTS.sha256 | cmp - contracts/stdo4/INPUTS.sha256
shasum -a 256 -c contracts/stdo4/INPUTS.sha256
```

QA3 report SHA-256 `c305efa41166c2eed6aa853688b979441747422ebc580978ace87237633215a7` challenged prior receipt provenance and keyboard evidence. It did not assess this script. [T-012](../../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md) B-006-F2 remains open. [T-028](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md) keeps plans, observations and consumption distinct. F_D satisfied for the recorded seed preflight only. F_P on whether the mapping determines behaviour needs independent inspection and browser evidence. F_H on retention stays with Jim. The acknowledged path, four fresh builds, browser commands, accessibility, human effort, recourse, adoption and release remain unassessed here. No independent examiner, empowered decider or remedy deadline is established. Hold disclosure and preserve lawful duties and evidence. Drift reopens affected claims. A separate Writer owns the post-test proposal.

## Work log

All times are 29 December 2026 ACDT. The retained preflight prints UTC.

| Time | Writer observation |
|---|---|
| 06:07:07 | First clock reading after assignment. The system Git shim requested Xcode licence acceptance. Used existing Command Line Tools Git without changing settings. |
| By 06:08:06 | Installed basis verified and all twelve pins matched. |
| 06:09:48 | First dependency result. 117 installed packages, 25 optional absent, 8,297 files and links. |
| 06:11:42 | npm refused two config paths both set to /dev/null. Gave the global config a distinct private path. |
| 06:12:14 | Scratch link cleanup failed with EISDIR. Switched to unlink for that link. |
| 06:12:27 | First complete disconnected pass reproduced the seed manifest and reopened the archived review and project. |
| 06:14:15 | Expanded preflight passed in 4.530 seconds. Includes exact native preview, altered bytes with a recomputed pin, input drift and refusal controls. |
| 06:16:09 | Verified all 32 local Markdown destinations. In a private baseline copy the manager found names current and zero breaches in 343 files. Its 240 notes and 22 unchecked destinations were outside this study. |
| 06:16:32 | Final syntax checks and disconnected preflight passed in a fresh directory after moving the npm version probe to scratch. The retained run took 4.795 seconds. |

For the page checks restore the baseline to a fresh private tree and copy the study and ticket into that tree only. From its app_builder directory use the verified manager. The study falls outside its page inventory, so check the relative destinations separately.

```sh
"$STDO" record-names --definition stdo_app_builder.json --write
"$STDO" check-references --definition stdo_app_builder.json
```

Writer return recorded at 06:16:45 ACDT on 29 December 2026. Independent inspection pending.
