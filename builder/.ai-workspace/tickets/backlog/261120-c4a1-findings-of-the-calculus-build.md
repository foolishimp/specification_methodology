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

## Acceptance

- Item 1 has a test that fails before its repair and passes after.
- Items 2 to 4: the code and the page agree, and the page says which side
  was corrected.
