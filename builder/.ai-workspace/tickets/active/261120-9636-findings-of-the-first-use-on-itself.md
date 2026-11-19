# Findings of the first use of Builder on itself

- kind: fault
- from: the run that built `261119-b20d-minor-findings-of-the-first-build`,
  19 and 20 November 2026

1. Set-up, in a folder that lies inside another git repository, makes a second
   repository inside it. It refuses, or works in the folder as it is.
2. `answer` runs every check, the tests' command among them, before it records
   the answer. On Builder that is five minutes.
3. What a failed session printed is not kept, so the user cannot see why it
   failed.
4. When an evaluating session fails, a working session is started in its
   place, and work already done is done again.
5. A `traced` check has no way to leave out names that belong to another
   product's data held in the same place. The pattern was bent to do it.
6. Two placings of the same ticket, by two sessions, entered at different
   nodes.

## Acceptance

- Each of 1 to 5 has a test that fails before its repair and passes after.
- For 6, the product owner says whether it matters.

## Placing

- class: requirement_reprice
- enters: requirements
- small: yes

The kind is the user's, `fault`; the method's ticket type for it is `bug`.

Entry. The work enters at the highest node that any item must change. Three
items change what the requirements say:

1. REQ-FLOW-002, step 1, puts the workspace under git "if it is not", and
   does not say what a folder inside another repository is. Set-up has no
   refusal. The requirements choose one of the two repairs the ticket offers.
3. REQ-FLOW-001 lists every effect a flow may have, and keeping what a
   session printed is not one. REQ-FLOW-007 keeps it out of the event log.
   The requirements add the effect and say where the output is kept.
5. REQ-METHOD-005 says that nothing in the design, the tests or the code
   names a requirement that is not there. Names in another product's data
   held in the same place break that as written. The requirements say which
   names are left out; the design (D7) gives the `traced` check the means.

The other two are repaired below the requirements, which already say what
is wanted.

2. REQ-FLOW-006, step 3, asks only that the answer be written with the
   content identities it was given on. The design (D74) has the answer flow
   gather the checkout, which runs every check. The design and the code
   change.
4. REQ-FLOW-005, step 1: where the asset is there and its verdict does not
   stand, the evaluation is made again, and a working session follows only
   for the causes that step lists. A failed session is not one of them. The
   cause lies below the requirements; the tests step shows where.

Why no lower. The tests' vector needs only the requirements, and only that
vector may write the tests the acceptance asks for. An entry at the design
would leave the tests closed. The requirements step must change the
requirements for 1, 3 and 5; if it changed nothing, nothing below would open.

Why no higher. Nothing here changes the intent or the product definition.
Item 3 keeps what a session printed in the workspace (guard rail 4) and out
of the event log (guard rail 6). A session's output is not the workspace's
content, so guard rail 5 is not touched.

Small. Only the requirements named above change, each by what its item asks.

For the user:

- Item 1 offers two repairs: set-up refuses, or works in the folder as it
  is. The requirements step writes one, and you accept it there. A yes to
  this placing does not choose.
- Item 3 rests on reading guard rail 5 as not covering what a session
  prints, though that output may hold file content the session read. If
  you read guard rail 5 as covering it, say no: the work then needs the
  intent.
- Item 6 is not built here. You say whether it matters. If it does, it is a
  requirement on placing (REQ-FLOW-004 step 2, REQ-METHOD-002), which enters
  at the same node: say no to this placing, give that as the reason, and the
  ticket is placed again with it. This placing states the rule it used, the
  highest node any item must change, so a second placing can be checked
  against it.
