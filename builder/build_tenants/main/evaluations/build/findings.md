# Findings: write-build, ticket 261128-192030-d29f-make-the-whole-build

Verdict: yes.

## What was judged

The design, tests and code as they stand in the folder. That is the branch at
`d82a3f0` plus five uncommitted changed files and no new file. Since the
evaluation's yes at `c1371ac`, the commits changed only the ticket. Under the
gap rule, only these five changes were judged. They answer the user's no at
`8a83bcf`.

They were tested against:

- the user's reason in the ticket: replace the assessment with the supplied
  public one, update its digest, its provenance words and the directly affected
  tests, keep the provider route, the case counts and the fail-closed controls,
  and qualify the changed bytes through the normal clean run with nothing named;
- `specification/requirements` as it now is, with REQ-ALG-007 acceptance 15 on
  the named inputs.

## Checks of form

- `tests/fixtures/context/hello/assessment.json` is byte-identical (`cmp`) to
  `.stdo-builder/local/inputs/hello-qualification/assessment.public.json`.
  Both have sha256 `3f47973d…96f3`, the digest the user gave.
- The new digest replaces the old one in three places:
  - `scripts/context_inputs.mjs:47`;
  - `design/DECISIONS.md:813` (D262, the trial);
  - `tests/fixtures/context/README.md:10`.
- No file of the tenant still holds the old digest `cc15186c…`, the old
  session id or a path on a machine. No file in `tests/fixtures/context/` and
  no added line holds a UUID-like id, a model name or a machine path.
- The assessment's index, corpus and query digests are unchanged.
  `README.md:15-21` still names them correctly.
- The design, the tests and the code each name every requirement that is not
  deferred, and none that is not stated. This was compared with
  `specification/requirements`, and the HELLO family was left out.

## The meaning

- **The assessment's authority.** `DECISIONS.md:813` and `README.md:15-21`
  now give its authority as the independent source-first assessment, and its
  `evaluator` as an assessor named by role. The new `evaluator` value matches
  that. The README no longer claims the assessment was made in the earlier
  trial; it keeps only the query's provenance. This matches the user's reason.
- **The added test assertion**, `tests/context_inputs.test.ts:116-123`, with
  its title at line 98. It changes one field of the assessment in a copied
  trial, then expects exit 2 and a diagnostic that names the new digest.
  - I judge it a directly affected test, which the user granted.
  - Without it, no test shows that the new pin is the one enforced: the
    existing assertions there change only the query.
  - It adds no behaviour to the code. It is a test of REQ-ALG-007 acceptance
    15 on the assessment the user replaced.
  - The title change at line 98 follows from it.
- **Unchanged lines.** Every changed line is required by the user's reason or
  by the digest change. No line outside them changed.

## The tests pass

`sh build_tenants/typescript/tests/run.sh`, run in this folder with no
`STDO_CONTEXT_*` input named, exited 0.

- It took the default route: the canonical RC3 provider from the Products ZIP
  in the cache, and the tests' own trial from `tests/fixtures/context`.
- The unit phase passed 1024 tests, with 1 skipped. `context_inputs.test.ts`
  ran 9 tests and all passed.
- The cuts and scenarios passed 140 of 140.
- The count line gave 17 passed, 0 skipped or not run and 0 failed. By group:
  10 of 10, 6 of 6 and 1 of 1.

The first run of this session exited 1, and the second run passed. On the
first run, one case of `tests/cut_fails.test.ts` failed: "step 4: the guide
gives as printed a line the release does not print". The cut printed the
expected diagnostic, but the cut process was stopped with status null at the
driver's 240 s timeout. At the time, the machine's 15-minute load average was
about 44. Neither the file nor the code it exercises changed in this round. A
second full run with nothing named passed. I record this as a timing failure
under load, not a finding against the content.

## Not tested by this session

The README also says the assessment supports a context that the RC3 source
provider prepares. That claim rests on both providers holding the same index,
which the earlier yes accepted. This session ran only the default, canonical
provider route.
