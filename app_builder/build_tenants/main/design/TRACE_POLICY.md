# Which Trace actions can run?

[Trace](REVIEW_MAP.md#trace-an-inspection) needs an answer before opening a place or recording an inspection. For [T-022](../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md), one executable [Lean rule](../code/executive/trace/Policy.lean) supplies this decision and a bounded answer to [T-020](../../../.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md). This covers one part of [experiment containment](../../../specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments).

## Contract

The [reducer](../code/executive/trace/trace.ts) supplies six facts. It determines isolation and cursor position outside imported data. It checks identity, events, targets and bounds separately. **Refuse every operation without isolation.** Even with isolation, a grant only passes this check.

| Operation | Additional condition |
|---|---|
| `replay` | Enter or rebuild validated, inert history at the tip or in the past, even at capacity. |
| `navigate` | At the tip with space for an event. Includes Back, Keep, Next and Cancel. |
| `append` | At the tip with space for an event and a free inspection queue slot. |
| `view` | At the tip with space for an event or a valid merge into the last view adjustment. |
| `live`, `retry` | Always refuse. |

`hasSpace` accounts for any room reserved for cancellation. `queueSpace` concerns the preview of inspections. A preview slot cannot hold a live request.

## Claim and assumptions

Project a history of attempted operations to those the rule allows. Every finite prefix may contain only isolated inspections after this projection. Filtering those decisions for live work or retries must give the empty list. Include the empty prefix, refusals, replay, inspecting a Play branch, restart and fork. A rule that refuses everything would fail the positive examples.

Assume isolation **before** any recovery code can reach a handler. Start with no live work queued and let only allowed operations contribute requests. In the [lost reply example](../../../examples/self-evolution/replay-study.md#restart-with-a-missing-reply), Q7 stays unresolved. Replaying its record can succeed while an attempted retry is refused. A host that already queued Q7 violates the premise even if the receiver sees no traffic.

## From the rule to Trace

The generator evaluates the same predicate used by the proof for all 192 inputs. It emits the allowed tuples for [policy.ts](../code/executive/trace/policy.ts). The adapter matches primitive values exactly. The [offline tests](../tests/trace-policy.test.ts) check every tuple against this contract and challenge malformed inputs. Normal builds and tests use the checked-in TypeScript.

In the [reducer](../code/executive/trace/trace.ts), `openPlace` checks replay entry before parsing. `record` uses the rule when adding events and rebuilding imported history. Inside Trace, isolation is an assumption of the surrounding design. The default `true` at entry cannot detect a connected host.

### Reproduce the check

From the main tenant with Lean 4.24.0 on the path, run the following in a subshell. After an intentional rule change, inspect the new table before replacing `policy.ts`.

```sh
(
  set -eu
  src=code/executive/trace/Policy.lean
  tmp=$(mktemp -d)
  lean -DwarningAsError=true "$src"
  cp "$src" "$tmp/Check.lean"
  for name in replayEntry inspectionOnly noLivePrefix restartMissingReply
  do
    printf '\n#print axioms Trace.%s\n' "$name" >> "$tmp/Check.lean"
  done
  lean -DwarningAsError=true "$tmp/Check.lean"
  lean --run "$src" > "$tmp/policy.ts"
  cmp "$tmp/policy.ts" code/executive/trace/policy.ts
  node --test tests/trace-policy.test.ts tests/executive-trace.test.ts
)
```

On 22 December 2026, Lean 4.24.0 (`797c613e`) checked all four theorems and reported no axiom dependencies. The regenerated file matched byte for byte. With Node 24.7.0 all 12 focused tests passed, including 28 allowed and 164 refused tuples. The tenant TypeScript check passed for `code/`. Node runs the tests directly. A separate attempt to type-check the test file lacked the Node type declarations.

| Checked file | SHA-256 |
|---|---|
| `Policy.lean` | `a6352a14b91f8f5ae747b4c702498051f8c2d3a13eeca91f53e7e2c692b438e0` |
| `policy.ts` | `35c22cea51602c8fcc20405228fbcf536e292b06fb7b51c275febc7dd79ca0d6` |

**Try to break it in a copy.** Allowing `.retry` at `.tip` in Lean broke both `inspectionOnly` and `restartMissingReply`. Adding only `[true, 'tip', 'retry', true, true, true]` to the generated table failed the byte comparison and the exhaustive test on exactly that input.

### Where reliance ends

The theorem depends on Lean’s checker and the stated model. Executing the table also relies on the generator, the compiler, the JavaScript runtime and the bundle actually loaded. If the running build contains a different table or bypasses it, stop relying on this check for that build. Rebuild and compare the exact inputs and outputs before resuming.

The proof concerns the decision only. It does not validate histories, prove host isolation or cover the rest of Play. Check the decoder, actual reducer paths, initial queue, handler and receiver separately. A false approval can replay consistently. Compare it with an independent owner record and check current authority at any live boundary, including after revocation. See [the assurance goal](DESIGN.md#event-sourcing-in-multiverse).
