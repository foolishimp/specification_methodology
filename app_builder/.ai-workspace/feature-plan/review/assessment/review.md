**Bounded verdict: do not file as drafted.** Findings 1–3 need fixing first; T-042, T-043 and T-048 have no blocking finding. This rests only on the 15 supplied files. I could not check the hashes (no tools), and FEATURES, EVOLUTION, INTAKE, B-008, B-009 and B-010 were not supplied. This is not assurance.

1. **High · missing preservation (MV04, MV11).**
   - MV04 is claimed only by T-047 and T-051. T-047 traces none of its ten studies; T-051 traces A11 alone and omits MV04 from its re-entry.
   - T-002, T-003, T-004, T-006, T-007 and T-023 (also T-019) are cited by no draft.
   - MV11's unaided-player prediction (C04–C06) sits only under T-048, which tests scheduling.
   - Overall, 29 of 85 studies are traced by no draft; six (D02–D07) plausibly belong to T-038.
   - *Counterexample:* both tickets pass while Feedback copy (T-004), Log (T-023) and first-difference comparison (T-007) are unreachable from the split workspace.
   - *Fix:* record a disposition per untraced study (retained with a pointer, residual, or owner-decided removal) and add one MV04 check to T-051.

2. **High · unsafe upgrade (T-051, MV12).**
   - T-051 says "Review and Play return within their own routes".
   - C22-01 is *refuted*: Back landed on start instead of the selected receipt, and changing project drops visits. MV12's evidence cell omits this.
   - *Counterexample:* the first ticket's baseline treats a refuted return as working.
   - *Fix:* state the refutation (or cite the repair), make C22-01 a regression in check 1, and carry it into MV12.

3. **High · impossible order (T-046, T-047, T-049).**
   - T-046 and T-047 are P0 and require T-038 in prose but not in `dependencies`.
   - T-038 is unprioritised, awaits owner decisions on placement and summaries plus B-009 reconciliation, and says the authoring canvas "still enumerates the full scene".
   - T-046 also needs B-008, T-047 needs T-046 for privacy claims, and T-049 needs a "frozen" T-039 that is still active.
   - *Counterexample:* T-047 starts after T-051 and cannot run checks 2–3, because the supplied evidence shows only a separate read-only trial pane.
   - *Fix:* declare these dependencies or scope both tickets to the read-only trial, and give T-038 a priority.

4. **Medium · duplicate scope.**
   - Pinned and following panes under permission change and stale replies appear in T-038 demo 2, T-046 check 2 and T-047 checks 2–3.
   - "Pinned view after restart carries no authority" is in both T-046 and T-050, with no dependency between them.
   - Withdrawal while pending is in T-045, T-046 and T-050.
   - T-047 claims MV17 with no MV17 check, and T-049 check 3 repeats T-039's "another proposal".
   - *Counterexample:* T-046 and T-050 return different verdicts on one control.
   - *Fix:* one owning ticket per control; the others cite it.

5. **Medium · T-047 baseline and test gaps.**
   - Navigation 5 parity includes E03-23 (a docked pin blocked a click, which T-047's own occlusion rule fails), E03-24 and E04-18 (combinations unchecked).
   - `controls.json` is two states at one viewport, so "fixes motion" and "disables arrangement" are inferred from absence.
   - No check names these sampled controls: Keep subject, Save place/My views, Activity, Copilot, Return to overview and the journey cards.
   - MV13 warns that a named view is not a pane layout, yet check 2 tests layout pins only.
   - *Fix:* record audit status per baseline control, treat the inventory as a floor, and add named-view and kept-subject checks or removal decisions.

6. **Medium · adverse evidence not carried.**
   - D09-25 (a false "observed" label passed through) reaches no acceptance check.
   - T-041's limit (trusted times and source truth; backdated evidence needs provenance) also reaches none.
   - *Counterexample:* T-044's late correction passes with a self-asserted effective time.
   - *Fix:* one negative control in T-042 check 3 and T-044 check 2, where unattested standing or time yields unknown.

7. **Low · list consistency.**
   - MV05 is Blocked, yet MV07 and MV09 depend on it and T-044/T-045 carry no B-010 limit.
   - Same-layer dependencies (MV10→MV19, MV13→MV14→MV15) leave `layer` unordered.
   - Cross-references disagree at MV04↔T-051, MV12↔T-046 and MV21↔T-042.
   - Eight of ten tickets at P0 does not rank them.
