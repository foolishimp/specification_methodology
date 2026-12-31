Reviewed by reading only; nothing was executed. Locations are file and statement; the packet has no line numbers.

## Reuse in the next local build

| Piece | Verdict |
|---|---|
| `exchange.py` byte, no-grant and peer-refusal controls; fixtures; `pins.json` | Reuse as regression fixtures |
| `transfer.mjs` | Reuse only as tamper detection against its own digests |
| `Amount.lean` with `amount.mjs` | Reuse as a bounded oracle for the fixed contract |
| `receiver.py` `accept`, `inspect`, `reconcile`; `replay`; `no_sender_answer` | Reuse for the two-history comparison |
| `challenge`, `duty`, `check_lean` | Hold until findings 1, 2 and 7 are rechecked |
| `compare.mjs`, `profiles.mjs` | Reuse as negative fixtures only |
| `Identity.lean`, `Valuation.lean` | Hold: no build log or host link in the packet |

Do not carry forward the exchange workspace, any minted identity, the `hearing` constant, `charges` or `aspectCount`.

## Flaws in what was claimed

**1. High: T-050 AC2–3, "Earlier overdue case preserved" (`receiver.py` `challenge`, `duty`, `accept`).** Time is a caller argument; the ledger is not monotonic. After the script's sequence, an appeal-desk correction stamped 8 would be accepted (dispute at 7), and `duty(officeB, request, 10)['overdue']` would turn false. `accept` likewise takes `now=4` plus the sender's own `authenticated`, `mandated` and `grant` values, and the positive control admits the pre-withdrawal approval once `execute` is switched back on. *Recheck:* add the backdated and stale-time calls and require refusal; bind approval to a policy epoch.

**2. High: T-050 AC3 (`experiment.py`, loop `for revision in ['changed', …]`).** `eligible(…, now=10)` is `withheld` for the unchanged request too, because 10 is past expiry 6, and `duty` reads only `request['id']`. No pinned file changes. If one does, `challenge` compares against a re-hashed `proposal()` and refuses every dispute, protection and correction on the accepted request, leaving a pending duty nobody can clear. *Recheck:* repeat at `now=4`; alter a copy of one pinned file, then attempt dispute and correction.

**3. High: T-042 AC3, D09-25 (`exchange.py`, final block and `draft()`).** The comment says pins reject the false `observed` label. The only assertion is `forged!=receipt`, true by construction. `pins.json` is never compared with the wrapped `rows.json` the checker read, and the retained row is identical to the genuine `trading` row. `draft()` also marks every claim `kind='observed'` with "No independent attestation", over sources marked `"reading": "simulation"`. *Recheck:* compare each `rows.json` value with the pinned fixture; assert the forged one fails; confirm what guided/2 means by `observed`.

**4. Medium: T-042 AC1 (`exchange.py` `trade=draft(…)`; `profiles.mjs` `target()`).** Trial `run-51/hard@1` becomes the Trading *revision* `run-51-hard-1`, the subject loses `@2`, and owner `Trading` replaces the receipt's `G7 local replay`. `transfer.log` reports that as the revision. `profiles.mjs` puts desk revision `valuation-5` in the `trial` slot. *Recheck:* carry the fixture's own owner and revision; assert each slot's origin.

**5. Medium: T-042 AC3, rows `*-withdrawn` and `exact-peer` (`exchange.py` `inspect()`, `relate()`).** "Withdrawn" is a self-issued, self-pinned register whose access ends at `--at`; the earlier register is never replayed. `exact-peer` links the finding to the kit's inbox example with `standing` forced to `published`, while the Multiverse-to-Trading link was refused both times. Despite the "in-memory" comment, `peer.json` is written, beside an `authority.json` valid to 2000 for the forged draft. *Recheck:* present the old pin after the new register; clear the workspace.

**6. Medium: T-043 AC1–2 (`amount.mjs` `q`, `adapt`; `Amount.lean`).** Lean receives four harness-computed booleans, so 40 host cases are 16 Lean inputs, and barrel, unbound and cycle refusals are indistinguishable. `units` and `commands` are literals on all three sides. `amount.mjs` never reads `INPUTS.sha256`, and the consumer kit is unpinned. `interruption_preserves_prefix` is only a one-step lemma. *Recheck:* encode inputs in Lean, read units from the host, verify the manifest.

**7. Medium: T-050, "Matched 1024 … Moral.mayUse" (`check_lean`; `Recourse.lean` `basis`, `hearing`).** The comparison is one bit with 2 positives against a symmetric conjunction. With positional construction, swapped same-typed fields cannot be detected, and refusal kinds are never compared. `hearing` is a constant, satisfied `.F_H` decision supplied on every call, and the receiver recomputes `approval()` itself. *Recheck:* name the fields, compare refusal kinds, vary decision and use.

**8. Medium: owner agreement step 3 (`occurrence.mjs` `bind`).** It rejects only a key named `run`; a measurement carrying `trial` or `invocation`, the file's own simulation fields, would still bind. *Recheck:* allow-list the measurement shape.

## Missing future qualification, not claim flaws

- **T-044.** The consumer computes the valuation; the desk supplies only a limit. The desk clock is the trade clock plus 90, the relabelling the ticket excludes. `charges` echo fixture constants.
- **T-045.** Missing and withheld answers have the same shape. The reader epoch ignores mapping changes. A claim with empty support would be released to anyone, in JS and Lean.
- **T-046.** No grant or answer existed at save, so the recall and six-token leak checks never test revocation. `recall_is_private` restates its own definition.
- **T-042.** No unit change or ancestry. Reader and writer share `project()`, digests and directory. Status fields and `aspectCount` report literals and self-written placeholders. Tampered bytes are overwritten.
- **Evidence.** The valuation manifest, and any earlier runs behind `rec3` and `profiles2`, are absent here. T-050 traces lived in a deleted temporary directory.