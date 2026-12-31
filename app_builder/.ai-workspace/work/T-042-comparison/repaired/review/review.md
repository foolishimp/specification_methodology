Read-only review; nothing was executed. **No bounded result is refuted.** The three prior highs are closed on the source as written; Highs 1 and 2 leave residuals. Retained outputs agree with the sources by reading (4096 = 2/1920/2048/126), but `suite.log` holds no digest of the reviewed scripts.

## Findings

**1. Medium · T-050, prior High 1 · the current-tick cut is not final**
- **Counterexample:** skip `r.advance(officeB,11)` and log the correction at 10. `challenge` accepts it, and `duty(officeB,request,10)` no longer equals `outstanding` (`pending: []`, `overdue: false`). At tick 9, `now>=deadline` reports overdue, a correction stamped 9 clears it, and no cut shows the miss.
- **Location:** `receiver.py` `duty` (`t<=now`, `now<=clock`, `now>=terms['deadline']`); `experiment.py`, `assert r.duty(officeB,request,10)==outstanding`.
- **Affected:** "Overdue at 10" survives only because the clock moved first. The ledger records no lateness.
- **Recheck:** correct at the tick of the read and at tick 9. Require the earlier answer to survive, or store lateness on the correction.

**2. Medium · T-050, prior High 2 · closed at the receiver, untested across a restart**
- **Counterexample:** a process holding only `r.proposal(copied)` after the change gets `'withheld'` from `challenge` for dispute, protect and correct. After `select_source` it can see the duty but cannot act. No function returns the stored `payload`.
- **Location:** `receiver.py` `challenge`, first guard; `experiment.py` `log`, which closes over the pre-change `request`.
- **Affected:** the tie to the immutable admission holds. The remedy depends on keeping the pre-change bytes, here the same Python object.
- **Recheck:** attempt dispute and correction from a child process started after the change. Assert the refusal, then add a recovery route or record the limit.

**3. Low · T-050, prior High 1 · two controls do not isolate their guard**
- **Counterexample:** the correction stamped 8 runs after the accepted one, so it is also a duplicate; the earlier attempt uses 6, before the dispute at 7. The old approval is replayed only while `witness` is NULL.
- **Location:** `experiment.py`, the `log('correct',…)` calls and the `control` sequence.
- **Affected:** both refusals hold on reading (`now!=clock`; `digest(event)!=witness`), but the trace does not isolate them.
- **Recheck:** move that call before `r.advance(officeB,11)`; replay `event` after `register(control,request,fresh)`.

**4. Low · T-049 · the alias comparison ignores grouping**
- **Counterexample:** a case with `parts: [["keyboard","selection"]]` and `expected: "covered"` passes, though no single feature covers both.
- **Location:** `check.py`, `covered=set().union(*fixture['coverage'].values())` and `missing=set().union(*case['parts'])-covered`.
- **Affected:** `split` and `composed` pass by flattened union; `original` and `identical` are one entry; nothing ties `coverage` to the receipt.
- **Recheck:** require each part to fit one named feature and add a cross-feature negative.

## Holds as bounded

- **T-042, prior High 3.** `compare_reading` replaces the tautology and the forged row is rejected. The test is byte equality with the local fixture, so any self-consistent rewrite fails the same way.
- **T-043 to T-046, and the T-049 receipt.** Reading the tables, traced cuts, saved addresses and receipt digests against the sources finds no mismatch.

## Untested boundaries, not findings

- **T-042.** No claim labelled observed reaches guided/2, so D09-25 at claim level is open. `*-stale-register` sends new bytes with the old pin; old bytes with the old pin is the positive row. Slot origins are asserted for Trading only.
- **T-050.** `register` has no actor and recomputes `approval()`. `duty` ignores reader and `inspect`: `duty(officeB,request,4)` answers where `duty(officeA,request,4)` is unknown, so "acceptance unknown without inspection" covers `inspect` and `reconcile` only. STDO supplies one bit; epoch is absent from Lean.
- **T-045.** A mapping change is a per-reader `bind`; `test.mjs` requires `other` to keep `eligible: true` afterwards. `read` reports `unresolved` before checking permission, which the subset sweep never meets.
- **T-044.** A pinned desk value differing from the conversion reads as unresolved, like `waiting`.
- **T-046.** Restart never calls `beginRead` or `acceptReply` on the restored layout; Ben's nulls follow from `who.set([])`.
- **T-049.** `aliases.json` is unpinned. `check.py` asserts nothing about `attempt.grant`, so "The old grant was consumed" is unchecked, as is the regression sentence, whose scripts are absent from the packet.