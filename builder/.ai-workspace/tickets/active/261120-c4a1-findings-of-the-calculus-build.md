# Findings of the calculus build

- kind: defect
- from: the code evaluation of the ticket
  `261120-e8b1-every-flow-goes-through-the-calculus`, findings F9 to F12

1. A fault in writing a run's first or last log entry, or in opening the
   workspace, is no longer one of the four endings: it gives exit 4. The
   `run` term of the calculus page and decision D75 differ. One is corrected
   and the page says which (F9, severity 4).
2. The `repeat` of the steps carries neither the bound nor the measure its
   term names (F10).
3. The check of how a flow is written passes `x .pipe (1)`, `x["pipe"](1)`
   and `Array.prototype.push.call(xs, 1)` (F11).
4. The clock is read by a plain call inside the pure part of a decision, and
   the page does not say so (F12).
5. REQ-INTERFACE-002: a workspace reached through a service is deferred. The
   product owner accepted this on 20 November 2026 ("go with
   recommendations"). The requirement says so, its acceptance keeps the
   mounted file system only, and nothing else of the requirements changes.
   The S1 test's note that the service half has no test then points to it.

## Acceptance

- Item 1 has a test that fails before its repair and passes after.
- Items 2 to 4: the code and the page agree, and the page says which side
  was corrected.
- Item 5: the requirement states the deferral, and the traced checks still
  pass with REQ-INTERFACE-002 named as before.

## Placing

- class: requirement_reprice
- enters: requirements
- small: yes

The kind is the user's, `defect`; the method's ticket type for it is `bug`,
which the method pairs with this class (`standards/TICKETS.md`, "Change
class").

Entry. This placing uses the rule of the earlier placings: the work enters
at the highest node that any item must change, judged against main.

1. Item 5 changes REQ-INTERFACE-002. On main the requirements are those the
   user accepted (identity `cafc439`), and its acceptance there asks for
   scenario S1 on a workspace reached through a service.
2. Items 1 to 4 correct the calculus page
   (`build_tenants/typescript/design/CALCULUS.md`) or D75, and the code
   (`scripts/compliance.mjs` for item 3). Both lie below the requirements.
3. Item 1's test and the S1 test's note
   (`build_tenants/typescript/tests/s1.scenario.test.ts:9-10`) are tests.

Why no lower. An entry at the design has the class `design_reframe`, which
says the requirements stay as they are. Item 5 changes one.

Why no higher. Nothing here changes the intent or the product definition.
The product definition still says a workspace may be reached through a
service. A part not yet built is marked as deferred in the requirements
(REQ-METHOD-005), as REQ-ALG-013 is deferred while the product definition
says several tickets may be active at once. The work does not end at the
product definition, so no end is given.

Small. Only REQ-INTERFACE-002 changes, by what item 5 says. The design, the
tests and the code cover the five items and no more.

What follows:

- The requirements open: at their vector the ticket now differs from the one
  their answer was given on (REQ-ALG-005). A session writes item 5.
- The user is asked once, after the requirements are written
  (REQ-METHOD-003).
- The design, the tests and the code then open, because the requirements
  they need have changed.

For the user:

- Item 1 lets either D75 or the page's `run` term be corrected. D75 reads
  REQ-FLOW-003: a run ends in exactly one of four ways. Correcting D75
  towards the term would leave a fault outside the four endings, and item 5
  says no other requirement changes. Item 1's acceptance also asks for a
  test that fails before the repair. This placing reads item 1 as the term
  and the code corrected towards D75. If you meant otherwise, say no and
  give that as the reason.
- A traced check does not require a requirement to be named where its
  section holds the word `Deferred`, with a capital, anywhere
  (`build_tenants/typescript/src/services/checks.ts:86-97`, `176`). If
  REQ-INTERFACE-002's section holds it, its mounted half is no longer
  traced, though the checks still pass.
