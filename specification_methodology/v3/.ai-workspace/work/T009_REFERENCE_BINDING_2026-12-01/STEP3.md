# T-009 step 3: what is proved by script and what rests on reading

Step 3 rewrote the payload's section references from the step 2 head
`b9d4d141f` in two passes. This record separates what a script proves from
what rests on reading. It adds no proof and redoes none.

## Proved by script

- The scripted pass, commit `6cda1c87b` (`rewrite.py` with `RETITLES.json`).
  `PROOF.json`, `proof.py compare` of the trees before and after that commit,
  shows 0 lines and 0 target sections differing, with 307 references
  unresolved on both sides and left for reading. It covers that commit
  only.
- Of those 307, `crosscheck.py` (commit `108327663`) resolves 271 through the
  before tree's numbering and finds the same section, or a subsection of it,
  among the after line's targets. That check takes an after target that
  contains the before section as a match.

## Rests on reading

- The reading commits, from `d0ae15e30` (EXECUTIVE_BASELINE read) to
  `2b163efd6` (RELEASE, the plugin references and skills read), with
  `6d1160db5`: the hand edits. No script compares them with the text before.
- 36 of the 307 that `crosscheck.py` could not pair (plain-form pages, "every
  section" ranges, signs whose member the link before them names), read by
  the Worker, each recorded in commit `108327663` as keeping its target.
- The "0 unresolved" figures recorded after the reading count only the tree
  after the change: every reference resolves there, which does not show
  that it resolves to the target it had before.

## The review's counts

The independent review reran `proof.py` from `b9d4d141f` to `be7f1ef17`:
500 differing blocks (1,809 lines before), 209 differing target sections
and 307 signs resolved by hand. It read all 54 signs its own mechanical
check could not pair, over about 40 blocks, against the text before, and
found that each resolves to the same element. The other differing blocks
rest on the Worker's reading alone.
