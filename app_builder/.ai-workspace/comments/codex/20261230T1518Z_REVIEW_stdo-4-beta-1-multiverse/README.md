# Evidence · STDO beta.1 as a Multiverse dependency

[Review and decisions](../20261230T1518Z_REVIEW_stdo-4-beta-1-multiverse.md) · [Assignment](ASSIGNMENT.md) · [Inputs](INPUTS.sha256) · [Receiving replay](recheck.log)

The assessment used the local private archive in T-053. Its 155 files, including the 154 manifest entries and the manifest itself, matched the local staged copy including execution bits. I verified the archive SHA-256 and 72 upstream evidence pins, unpacked a new copy, checked all nine Git revisions and used an offline dependency install. The earlier Multiverse definition verified under Method 3.3.6, manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. The [trial context](check-context.log) provides no semantic coverage.

## Results

- **Satisfied for the selected regressions.** [Packaged checks](check.log) and the [corrected Back readback](corrections.log) passed on Lean 4.35.0 and Node 24.7.0. [Common consumer](consumer.log) reproduced 320 queries, 72 navigation decisions and five scope probes. The [guided consumer](recheck.log) independently reproduced the queries and decisions. The Lean answer bytes matched the retained Lean bytes. JavaScript serialises object keys in a different order, so comparison to the host uses parsed values.
- **Satisfied for a restricted model.** [Observe.lean](Observe.lean) imports `STDO.Common` and `Procedures`, checks the versioned modelling binding and uses `WorldModel.factorsThrough_iff_unique_reader`. The constant public observation in the two-visit model cannot determine private Back. The identity observation on those two visits suffices. The [older host control](../../../work/T-051-architecture-red-team/projection.mjs) supplies the actual equal-view example. This proves no browser or authentication property.
- **Falsified as a sufficient condition.** Neither a matching supplied field nor membership in `unaffected` alone establishes a supported, authorised claim. See `self-consistent-substitution` and `cycle-withdrawn` in [the CLI results](results.json). Every valid draft in this study was withheld with no permission. No false authorisation was observed.
- **Indeterminate beyond the tested scope.** The [draft](observe-draft.json) uses an experimental structured mapping in the value of a JSON observation and an ordinary grounded reference. The exchange alone has no trusted external attestations here. [review.py](review.py) builds each synthetic register locally and passes it to the beta with its calculated digest. This tests the procedure assuming a trusted register. It cannot establish the trust premise. The original finding link, native rows and source-owner label are an explicit fixture. The retained G7 answers and selection are genuine local study outputs.
- **Bounded timing and delivery.** [Clock draft](clock-draft.json) and [circular variant](cycle-draft.json) exercise field measurement and change propagation on a single stipulated clock. [Visits](visits.mjs) checks two existing Projects states, an in-memory adapter and an ordered text input, including an unpermitted reader and a changed source. The read path never calls an engine. These checks do not instrument the UI, a remote provider or a real access service.
- **Bounded computation.** [Six examples](g7.log) compare amount cents, price per MMBtu, due day, displayed work order and branch results across [the actual host](../../../../build_tenants/main/code/trade.ts), [explicit expected values](g7.mjs) and [Lean results](g7.json). Local branch failures preserve independent work. Only Lean tests the reordered, duplicated and missing prerequisite sequences. The host API fixes order. Cost, complete command trace and receiver effects remain unverified.
- **Retained limitations.** The [cold receiver probe](cold.json) confirms the unresolved root and locator case. The [live comparison](drift.log) intentionally exits 1 against the older stored inputs. [Four changes](drift.json) are recorded for review. No live source files replaced retained inputs.

## Reproduce

Use the shared checkout on the review Mac, its existing tenant dependencies and the locked cache. The archive is the review subject. The following builds a disposable copy. The final command compares the results with the retained receiving evidence.

```sh
export PATH="/Library/Developer/CommandLineTools/usr/bin:$PWD/../stdo-world-model-lean/elan/toolchains/leanprover--lean4---v4.35.0/bin:$PATH"
. scripts/stdo-env.sh
export GIT_ALLOW_PROTOCOL=file GIT_OPTIONAL_LOCKS=0 MATHLIB_NO_CACHE_ON_UPDATE=1
unset LEAN_PATH
ev="$PWD/app_builder/.ai-workspace/comments/codex/20261230T1518Z_REVIEW_stdo-4-beta-1-multiverse"
b="$PWD/specification_methodology/v3/.ai-workspace/work/T-053/day/beta"
cache="$PWD/../stdo-world-model-lean/.lake/packages"
stage=$(mktemp -d)
kit="$stage/stdo-4.0.0-beta.1"
arc="$b/stdo-4.0.0-beta.1.tar.gz"
( set -e
  (cd "$ev" && shasum -a 256 -c SHA256SUMS)
  shasum -a 256 -c "$ev/INPUTS.sha256"
  tar -xzf "$arc" -C "$stage"
  (cd "$kit" && bin/setup && mkdir -p consumer/.lake && cp -cR "$cache" consumer/.lake/packages && bin/check)
  mkdir "$stage/replay"
  sh "$b/consumer-replay.sh" "$stage/replay" "$cache" "$arc"
  sh "$ev/recheck.sh" "$kit"
)
```

Remove the disposable stage after inspection. The tests never invoke a real Builder intake. This comparison is independent of the STDO Writer's implementation. The same Multiverse agent helped prepare the earlier consumer evidence. No independent certification of that prior work is implied.
