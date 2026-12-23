# What can the browser and the panel share?

Open **Projects → Sidecar calculus**. Revision 2 uses the shared patterns from the [3.3.5 investigation](../build-chain/SOURCES.md) and the [updated interaction model](interaction-model.json). The two ledger routes and the credit decision still refer to their original [review history](../self-evolution/challenge-project.json). The saved place compares a local **Follow** with a conversational **Show me**. Press **Back** to see the preceding route. Under **Kept**, open **What can the two surfaces share?** Follow **match an existing pattern** to the [shared patterns in the build chain](../build-chain/SOURCES.md). Follow **challenge the match** to see what each application still has to check.

## From observations to an expression

The [study](../../build_tenants/main/tests/sidecar-study.mjs) runs the real session update and interchange service with a controlled clock. It uses five supplied subjects. Two are project selections in the build chain and the oil application. Two reach the same ledger proposal through different links in the construction review. The last is **Agree a credit**. Each goes through a host request, local Follow, withdrawal, connection loss and a rejected receipt in separate trials.

For a finite recording, fold the typed messages in order from the initial state. At each step retain the new state and the optional command. A live interpreter routes the command and receives a result. Replay takes the recorded input and performs no network operation. The [compressor](../../build_tenants/main/code/executive/sidecar/calculus.ts) gives an argument slot to each distinct item projection and opaque ID, preserving repeated uses. It interns equal sequences of messages, states and commands. Case names and expected outcomes stay outside that comparison. Expansion must recover every field and the exact order.

The [comparison](comparison.json) contains the five forms, source pins, limits and subject bindings. The 25 trials contain 245 transitions. The in-memory JSON recording takes 231,236 UTF-8 bytes. The five expressions and their arguments take 37,583 bytes. This measures these repeated test records only. It says nothing about network cost, model tokens or arbitrary projects. The persisted comparison omits transient identifiers. Recreate a complete run to test exact expansion.

## Matching existing operations

| Source | Match on this subject | Counterexample or limit |
|---|---|---|
| Pure update | Given state and message, recover the same next state and commands. | A clock read inside the reducer would introduce an unrecorded input. |
| Route a command | Pair one share with a live peer. Confirm each request against that share. | Swapping an acknowledgement changes the ordered effects even when the final screen agrees. |
| Replay messages | Compare every expanded step with replay, including ignored messages. | A late Show after loss causes no visit. Counting incoming messages as successful moves fails. |
| Ordered traversal | Keep every step of a finite recording in order, including refusals. | A live subscription has no declared final element. A batch cannot stand in for it. |
| Decide after a read | Use the confirmed reply to continue. A refusal or loss stops dependent work. | The same visited item via a different route cannot consume this answer. |

The [interaction model](interaction-model.json) specialises these with **Choice**, **Sequence** and **Return**. The host path sends three acknowledgements for selection, citation and guided movement. The local path sends two and an explicit Follow. Both return to the preceding visit without another command. They cannot substitute for one another. Neither path implies a queued action or approval.

**Residual rule.** Multiverse owns the match between the live project, current share, receipt and permission for a single move. The service permits one pending request, a 128 KiB message, a two-minute invitation, a 30-second lease and a four-second confirmation. Acknowledgement establishes receipt. The [surface checks](../../build_tenants/main/tests/workspace-interchange.mjs) independently compare the observed command sequence, evidence and restored visit. No additional universal primitive or acceptance follows from these finite cases.

The [revision 1 comparison](rev-1/comparison.json), [model pair](rev-1/models.json) and [opening project](rev-1/project.json) retain the original result. The [earlier interaction model](../self-evolution/interaction-model.json) belongs to that study. Keep its original sources when replaying that history.

## Reproduce

From the [main tenant](../../build_tenants/main/tests/README.md), run the following after installing its pinned dependencies.

```sh
npm run build
npm run calculus
node --test tests/interchange-calculus.test.ts tests/workspace-interchange.mjs
```

The study reads only the examples. With an authorised change to the observations, review the pattern pins before using `node tests/sidecar-study.mjs --write` to refresh [models](models.json), [project](project.json) and the comparison. Recheck the source and consumers before adopting changed meaning.
