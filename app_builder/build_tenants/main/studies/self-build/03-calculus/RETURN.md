# Writer return to the operator

**29 December 2026 ACDT · T-039 / 03-calculus / tasks 7–9.** Jim's explicit 29 December grant for the twelve local tasks, narrowed by this direct operator intake, admitted the named Writer work. Codex authored this directory only. Private test copies were authorised. The Executive coordinates, receives this result and owns the review handover. The source contributions are the frozen lab, Projects and sidecar code imported by the study. High effort was appropriate because authority, time, branch and occurrence identity can change independently even when the final screen agrees.

The [ticket](../../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md) carries the design reframe. This assignment tests a candidate reduction against frozen realisation evidence under unchanged Product meaning. It supersedes no requirement or design. Its durable result is [this study](README.md) and the [trace comparison](summary.json). The technical predicate requires identical expansions, states and ordered effects across replay and source-level distinctions across cases. Drift, unexplained differences or unaccounted effects defeat the affected claim. No public carrier or application code changed.

## Authority and inputs

Use the [Multiverse definition](../../../../../stdo_app_builder.json) and [actual frame](../../../../../specification/REFERENCE_FRAME_BASIS.md). The installed manager and compact reader verified `urn:stdo:product-definition:stdo-app-builder`, definition SHA-256 `279a115da25c545040d70fc4103a9de528863f849a2372c2598e0724ed51723f`, basis `stdo://releases/v3.3.6/`, manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. The default Git shim requested an Xcode licence. The installed Command Line Tools Git worked without changing configuration.

```sh
export PATH="/Library/Developer/CommandLineTools/usr/bin:$PATH"
. ../scripts/stdo-env.sh
STDO="$(python3.13 -IB .agents/stdo-skills/decision.py --manager)"
"$STDO" status --definition stdo_app_builder.json --verify
python3.13 -IB "$STDO_STORE/releases/v3.3.6/plugins/spec/scripts/read_basis.py" check \
  --stdo "$STDO" --store "$STDO_STORE" --definition stdo_app_builder.json
python3.13 -IB scripts/check_stdo4.py
tar -xOzf contracts/stdo4/baseline-20261229.tar.gz INPUTS.sha256 | cmp - contracts/stdo4/INPUTS.sha256
shasum -a 256 -c contracts/stdo4/INPUTS.sha256
```

The direct worker acquisition with `--prototype` returned `starter_not_selected`. Applied installed stdo-work, bootstrap, ACTIVATION admission and acquisition, TICKETS carrier rules, DESIGN_MODULE atomic functions, UX effect membrane and message replay directly. Purpose Context catalog `8e37b6b1a94d3fcb67552804cad0b9b3264ef7ef2466f9acb3698058b32e9a97` has no applicable SDLC default for this frame. The workflow family requires adoption and the Python refactor purpose does not apply. No assessed index coverage. Whole-host fit is indeterminate.

The [working interface checks](../../../../../specification/requirements/STDO_4.md#check-the-baseline) matched the embedded selection and all 12 retained and live inputs. This establishes bytes only. The [strategy](../../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md#evidence-before-a-successor), [current goal](../../../../../specification/GOALS.md), [interaction guarantees](../../../../../specification/requirements/UX.md), [T-012](../../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md) and [T-028](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md) preserve the earlier intake gap, shared reader contract and separate delivery decisions. No Builder binding is tested. No other Writer's self-model or draft is an input.

## Checks and timing

| Time | Observed result |
|---|---|
| 05:40:14 | First host timestamp after assignment. Verified the selected basis and project controls during intake. |
| 05:43:01 | First full input check matched 436 files. TypeScript initially reported no inputs while the runner preceded the source files. |
| 05:43:25 | Compilation and catalogue check passed. Revision is in the summary, with 748 subjects and 71 sources. |
| 05:45:18 | First executable comparison returned three distinct branch outcomes and their prior values. Pin and visit readings diverged as expected. |
| 05:46:44 | First Projects checks passed, including Back and lost readback. |
| 05:49:44 | Retained comparison and rerun matched 55 traces and 244 steps. Default run took 1.47 seconds including preflight and compilation. Button trace showed 8 → 7 and one focus command. |
| 05:50:19 | Recovered the 1,376-file seed in private storage. The same comparison passed in 1.46 seconds. All 67 existing lab tests passed. A space appended to runtime.mjs produced exit 1 with invalid_basis before tests. |

For a clean rerun first compare the entire [baseline](../01-baseline/README.md) to the ticket's directory digest `0444e2ed7e55ce6c5d19f4b8f81972f143746ab961d3b5f6f7d01475b9823c9f`. Then from app_builder, with the verified manager above, use a new private temporary directory. This manual recipe leaves the disposable copy available for inspection.

```sh
t=$(mktemp -d)
d=build_tenants/main/studies/self-build
python3.13 -IB "$d/01-baseline/baseline.py" restore "$t/seed"
p="$t/seed/app_builder"
mkdir -p "$p/$d/01-baseline"
cp "$d/01-baseline/manifest.json" "$p/$d/01-baseline/"
cp -R "$d/03-calculus" "$p/$d/"
ln -s "$PWD/build_tenants/main/node_modules" "$p/build_tenants/main/node_modules"
(
  cd "$p" || exit 1
  python3.13 -IB "$d/03-calculus/check.py" &&
    (cd build_tenants/main/studies/navigation-calculus-5 && node --test *.test.mjs) &&
    "$STDO" record-names --definition stdo_app_builder.json --write &&
    "$STDO" check-references --definition stdo_app_builder.json
)
```

The ticket and baseline guide are outside the seed. Their links resolve in the working checkout. The runner pins the manifest at `c41f1b69563a95fa7e8306886c084a831fffbb9a1049034acab812ea199cb3ae`. The summary SHA-256 is `0fdccd2d1074962619b1a865a73da00cdc85c57ffa496dd08e5ffe56636246d7`. A new source, policy, mapping or clock reopens the dependent observations.

**Return checkpoint 05:52:30 ACDT.** The restored run repeated all checks and the drift refusal. In the disposable copy, record-names reported current with identical bytes and check-references exited zero. External links were outside that check. All 49 relative links across the two study pages resolved in the working checkout, including the cited headings. The Executive can freeze the 14 flat files by hashing sorted lines of each file’s SHA-256, two spaces, filename and newline. The digest travels separately with the operator return.

## Decision boundary

- **F_D · satisfied** for the finite structural, reference, replay and refusal checks named in [the results](README.md). **Falsified** for the proposition that a matching subject implies one placement or that a failed readback establishes a failed write.
- **F_P · indeterminate** for general sufficiency. A rival explanation is that these three adapters already encode most distinctions. Have a separate reader supply an unfamiliar clock, withhold its mapping and swap the same citation across visits. Expect explicit refusal without a borrowed answer or extra command. Report any discrepancy with the exact grant, recipe, trace and source to the Executive for task 10.
- **F_H · unassessed** for utility, human effort, accessibility, permissions in use and adoption. Independent challenge, collection of affected people's evidence, model integration, any App Specification and local successor comparison remain with the Executive and authorised owners. No publication, live effects, deployment, commit, other agent, ticket edit or release decision.
