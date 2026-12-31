# Stage: independent review of the PoC inventory, second closed subject (comparison, A and C evidence)

Subject manifest: `ec3ac4b1c9126f1f4d4a652a628c641c902fff2e06cc6ca4cd122a80594d4831  INPUTS.sha256` (preserved as given; I had no shell to recompute hashes).

**Result: usable as exploratory evidence for deciding what to formalise, with two rows to correct first.** The scope-versus-run distinction is defensible (`comparison.md:15-17`, `coverage.md:11`) except in findings 1 and 2. I found no irreducible pattern claim.

## Findings

**1. Severity 3: C18-11 "Test interventions" mixes specification and pre-integration evidence into an integration row.**
- **Claim:** `03-play.json:2332-2339`, used at `comparison.md:89`.
- **Counterexample:** "Immediate delivery still missed close" and "restoring an unrelated worker" appear only in the contract's expected-trials table (`T-028-one-world-contract.md:53-54`) and a private-lane test title on unmodified returns (`one-world/evidence/unmodified-private.log:3`).
- **First cited source:** `one-world-review/README.md:47` mentions neither.
- **What the candidate log supports:** only the 16:28 start and the withheld wait (`r5-r6/candidate/proof.log:1,6`).
- **Why it matters:** the audit's own C18-01 refutes treating private passes as joint proof.

**2. Severity 3: D04-03 and D04-07 omit a recorded scope correction (adjacent to the shared-reader claims).**
- **Claim:** `04-canvas.json:506-511` and `576-581`, both "observed"; `comparison.md:104`.
- **Counterexample:** `T-037-build-and-run-apps-on-one-canvas.md:114` records that all 26 projections finish before listening and that the process comparison used precomputed histories. The six tests still passed with a full scan, and a 34-of-3,900 window received totals for all 3,900.
- **Consequence:** the tests behind both rows were non-discriminating for bounded reads and execution independence.
- **Omission:** no audit record cites line 114. B-009 (linked at `trial/README.md:3`) is not cited and was not supplied.

**3. Severity 4: C22-02 "four readers" are roles, not reader processes.**
- **Claim:** `comparison.md:5` and `:93`.
- **Evidence:** `project-play/comparison.json:18-22` shows one simulation, no commands, and four roles (record, controller, desk, observer) at five times in one comparator.
- **Holds:** "simulated once for 20 reads".
- **Unclear:** the source does not say what the 20 answers are identical to. The digests differ by time (`comparison.json:24,36,49`), and `project-play/README.md:34` binds two adapters.

**4. Severity 4: D05-08 "A at 6, B at 1 after reconnect" cannot show per-reader recovery.**
- **Claim:** `comparison.md:105`.
- **Evidence:** B is also at 1 on first load (`trial/boundary.test.mjs:83,88,113`), so the test cannot separate a recovered pin from the default.
- **Related:** D05-07, D05-08 and C23-20 paraphrase test assertions backed only by pass lines (`boundary.test.mjs:88-117`, `check-panel.mjs:108-115`, `chromium-panel.log:1`). That is acceptable if labelled as test semantics plus a pass.
- **Ticket narrative:** `T-037:122` gives different details (position 3 to 6, second pane at 3).

**5. Severity 5: the `satisfied` Harbour predicate rests on Writer evidence plus the Executive's rerun.**
- **Claim:** `checks.md:44`.
- **Evidence:** `trial/README.md:80` leaves the independent recheck open, and the byte-identical row (`README.md:57`) is the 3.3.5 record.
- **Action:** state that bound on the predicate.

## Sampled and confirmed

- **A16-01 and A16-02:** `T-009-two-domains-one-interface.md:58-64`; the withheld and supported counts sum to 446.
- **A06-07:** `scripts/t001-transfer/README.md:44-49`; the Tab totals are 78 and 149, and the human-effort caveat is kept.
- **A07:** the same-family advisory caveat is present (`features.txt:61` against the transfer `README.md:3`).
- **A02-01:** `tests/trade.test.ts:13-19` with `suite.log:233`.
- **C23:**
  - `interchange.json:9-21` and `23-96` match; I counted 84 visits and three returns.
  - `observations.json:15` states pure functions on synthetic boards.
  - `stdo-builder-induction/README.md:26-32` matches.
- **C18-08 and C18-10:** `proof.log:3,6,11`.
- **C15-01 to C15-03:** `unmodified-private.log:43-63`. These are pre-repair lane tests, which the C15 limits do not say.
- **C10-04:** `parallel/work/platform/RETURN.md:149-150` and `one-world-review/README.md:81`; the withheld T-032 closure is carried at `coverage.md:74`.
- **`checks.md:46`:** `indeterminate` is correct (`T-028:51-52`).
- **Catalogue:** standings are composition, reuse or candidate. P15 is a candidate matched to the manifest first, with a challenge (`catalogue.json:564-570`).

## Residual limitations

- **Method:** static read only, about a dozen tool rounds; nothing was rerun.
- **Not opened:**
  - `round.json`
  - `evidence-v3.3.6.json`
  - the WebKit logs
  - `T-036:60`
  - the oil sources behind A17
  - the lifecycle timings behind C09
- **Unsampled here:** families B, E and F.
- **Independence:** cross-family as declared in the assignment. The expectations are my challenge criteria, not Product law.
- **Unassessed:** conformance, promotion, human trials and any combined test of multiple observers, private HUDs and multiple instances.
