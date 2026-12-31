# T-039 task 11 · Detached Projects keyboard recipe

**Return to the coordinating operator for Fable 5.2 preconnection review.** The [detached run](trial.txt) supports one narrow claim. For the tested states and simulated event observations, one eligible keypress yields the real Projects Back message and the same host transition. No successor was built. The real proposal has neither been read nor applied here.

## Where the decision lives

[The CLI](apply.mjs) checks the file SHA-256 supplied independently by the caller, then runs the pinned [native verifier](../../../code/executive/review.ts). It requires the exact two-space JSON plus final LF emitted for a new packet by [create](../../../code/executive/proxy.mjs) and [its writer](../../../code/executive/files.mjs). No predecessor. The review ID and raw packet digest are different identities. Both appear in the output.

[Mapping](mapping.mjs) resolves both project-keys revisions in review.models. Each needs its own exact source triple in review.brief.steps, including item bindings. The item must have kind Keyboard mapping, basis assumed and exactly one Mapping evidence entry sourced from multiverse.keys/1. Detail must equal compact JSON in the order below. These are the expected experiment inputs for the later operator to verify.

```json
{"format":"multiverse.keys/1","bindings":[]}
```

```json
{"format":"multiverse.keys/1","bindings":[{"key":"ArrowLeft","alt":true,"shift":true,"ctrl":false,"meta":false,"message":{"type":"navigate","msg":{"type":"back"}}}]}
```

The revision chooses a record. [Compilation](compile.mjs) receives only bindings and pinned source, with no revision argument. Empty means zero writes, no hint and no added handler. Otherwise it copies the decoded single binding into [the typed template](keys.ts.in) and attaches a React bubble handler on the existing main work area. The fixed grammar also accepts ArrowUp or ArrowRight and the local message `{"type":"focus","place":"search"}` for counterexamples. No multiple bindings, free selectors, arbitrary code, Save, exit, Ctrl or Meta. No fallback mapping. The button keeps its own click, accessible name and disabled condition. The Back hint and aria-keyshortcuts derive from the binding and disappear for a Search action.

This is a local convention for trusted inputs. [Native model/1](../../../code/projects/model.ts) carries evidence as text. It cannot establish this language, authority, duties, support for the proposed shortcut or a complete STDO 4 model. The compiler drops all other model information from emitted code. Keep the packet and source citations with the report. No new shared schema, Product rule or T-028 reader contract follows.

## Scope and recovery

The positive case is Mac Option+Shift+Left (Alt+Shift+ArrowLeft) from a focused data-place inside the standalone Projects work area, such as the [Evidence heading](../../../code/projects/Inspector.tsx). Require a valid nonempty project with trail, resolved members and selected and kept references. Refuse a busy, uncertain or dragging host, dialogs, paired and overlapping surfaces, inactive or unrelated focus, editable targets, selection, repeats, composition, AltGraph, noncancelable, untrusted and handled events. [Map](../../../code/projects/Map.tsx) keeps its own arrows. The header, toolbar, shelf and other scenes lie outside the listener. The [runtime](../../../code/projects/runtime.tsx) retains Save, Search and focus interpretation. Only an eligible match cancels default and dispatches once. There is no browser history call.

[Projects](../../../code/projects/Projects.tsx) sends navigate/back. [Host](../../../code/projects/host.ts) delegates to [update](../../../code/projects/state.ts), which consumes one visit and drops the departed view. The tested pop is dirty until deliberate save. Saving later can persist it. A shared visit that restores the confirmed project has separate host semantics. There is no implicit Forward. Reversal means discard the temporary variant, select the empty rule on another fresh seed and reopen untouched saved work. It cannot reverse earlier effects or recover overwritten data.

## Reproduce from app_builder

Use the [baseline](../01-baseline/README.md) on Darwin arm64 with Python 3.13.7, Node 24.7.0 and the trusted local tenant dependencies. Observed TypeScript 5.9.3, Zod 4.1.12, React 18.3.1 and esbuild 0.28.2. Package versions and lock bytes do not authenticate installed binaries. Compare the checksum list with the operator's external pin first.

```sh
S=build_tenants/main/studies/self-build
D=$S/04-recipe
(cd "$D" && shasum -a 256 -c SHA256SUMS) &&
shasum -a 256 -c "$D/inputs.sha256" &&
node "$D/test.mjs"
```

[Tests](test.mjs) make a different native brief and packet through makeReview and verifyPacket. They restore fresh private archives, copy local dependencies for tests, invoke the fixed CLI, type-check with no emit and remove those copies. [Exercise](exercise.mjs) evaluates the original button and generated JSX fragments with React, calls the generated handler with DOM doubles and compares host state and complete reducer commands. No browser, human, storage interpreter, domain, network or Builder call. The full [source pins](inputs.sha256) cover the named files. The baseline manifest binds the restore.

## Operator contract for Stage 5 only

After separate review and renewed checks of the existing grants, the Stage 5 orchestrator verifies the actual packed seed, reviewed proposal bytes, both intended details and citations, Builder evidence, QA and source freeze. A caller-provided digest alone cannot prove that chain. The recipe takes no authority decision. On a fresh `baseline.py restore` under a private temporary directory, before any instrumentation, invoke from app_builder with those independently verified values.

```sh
node "$D/apply.mjs" --main "$restore/app_builder/build_tenants/main" \
  --review "$review" --expected "$packet_sha256" --revision "$revision"
```

Use a separate untouched restore for each of 1, 2, 2, 1. Keep reports, review and any removed dist outside the restore. Use an owner-only restore root under /private/tmp or the macOS temporary directory, no symlink aliases. The checker compares regular files, modes, ownership, link counts and SHA-256 against the pinned archive manifest. Missing dist outputs and a real tenant node_modules directory are allowed. Its contents are outside the check. The CLI uses the local pinned verifier and trusted installation, never a script from the target. Assume exclusive access and a trusted operator. The check cannot establish physical provenance or resist a concurrent writer.

Exit zero prints JSON with manifest, raw packet hash, native review ID, selected Ref, citing steps, detail hash, decoded bindings and per-file before/after SHA-256. Compare the report to independently pinned inputs and read back changes. A nonzero exit, interruption, mismatch or unaccounted file stops use. Replacements are per file. Discard the whole copy on failure. Never reapply to a modified tree. See the [Writer record](RETURN.md) for the evidence limits and next checks.
