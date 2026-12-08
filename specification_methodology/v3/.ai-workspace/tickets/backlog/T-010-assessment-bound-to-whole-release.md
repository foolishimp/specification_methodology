# T-010 An assessment of a context query is voided by every release, affected or not

| Field | Value |
|---|---|
| id | T-010 |
| title | An assessment of a context query is voided by every release, affected or not |
| type | bug |
| status | backlog; triaged 8 Dec 2026; scheduled first after 3.3.0 |
| severity | high for operating cost, none for correctness: no wrong result is accepted, a right one is thrown away |
| priority | first ticket after 3.3.0; not in 3.3.0 (the owner, 8 Dec 2026, T-009 row 12v) |
| owner | Jim |
| assigned | none |
| change_class | `design_reframe` in Purpose Context and in Builder (proposed) |
| re_entry_point | Purpose Context's design of what an assessment is bound to; then Builder's design decisions D262, D265, D266, D271 |
| intake_source | Found 8 Dec 2026 while running Builder ticket `261206-130536-78cc-a-run-that-stopped` on the private candidate 3.3.0-rc.24: Builder's check "the tests pass" cannot pass. Owner, same day: "it should always be at the finest grain possible, and then the dependencies downstream of that to be walked, with a proportionality"; "proportionality also means severity and priority"; "we already had this - this is just bug / feature / triage /root cause / new ticket item / schedule for work" |
| parent | T-009, binding strategy: "Evidence (a verdict, a qualification) binds exactly, but to the digests of the sections it rests on, so an unrelated change does not void it"; owner ruling 3 there left this to be sized because it changes another Product |

## What happens

Builder's full check runs 17 cases through the real context provider on the Hello query
(`builder/build_tenants/typescript/tests/fixtures/context/hello/query.json`). The provider
takes an assessment of that query only where it is bound to the digests of the index, the
corpus and the query. Builder's design stops the check until the owner accepts an
independent assessor's file (D265).

Each move of Builder to a new method release rewrites the query and voids the assessment.
The query was rewritten at rc.6, rc.7, rc.10, rc.12, rc.13, rc.14, rc.18, rc.20 and rc.24.
No assessment has been held through any of them, so the full check has passed on no 3.3
candidate, and no Builder ticket can close "the tests pass".

## Root cause

The assessment's identity is the whole release, not what the answer reads.

1. Purpose Context's purpose `sdlc-workflow/1` requires the fact `operative_basis`: the
   release's name and manifest digest. So the query's digest changes with every release.
2. The corpus and the index are the release's, so their digests change with every release.
3. Builder pins the query and the assessment byte for byte and requires an outside
   assessor and the owner's acceptance for each.

A release that changes none of the sections the answer cites still voids the assessment.

## Repair, by the binding strategy T-009 already states

- The query names its basis by reference, not by digest.
- An assessment is bound to the sections its answer cites. A change is walked from the
  changed section to the assessments that cite it; the rest stand.
- What is done at each assessment reached follows its severity and priority: a release
  gate is re-assessed in full; a test fixture on a private candidate is marked stale.

## Stopgap proposed for 3.3.0, not approved

While Builder is bound to a candidate (a version with `-rc`), the 17 real-provider cases
report "not run: no assessment accepted" and the rest of the suite decides the check. On a
release binding the gate stays as it is. One independent assessment is made, at the
candidate that goes to final review. This amends D265, and a Builder ticket for it cannot
close under the rule it changes, so it would be made once outside Builder.

It changes a requirement, so it is the owner's: Builder's REQ-ALG-007-A15 says of the
real-provider cases that the full check "fails where a group of them is skipped or not
found". The Executive's ruling of 8 Dec that the stopgap was a design choice was wrong and
is withdrawn.

## Not verified

"Bound to the digests of the index, the corpus and the query" is taken from Builder's
fixture note and design decisions. Purpose Context's provider code was not read.

## Related, found in the same run

The fourth scenario file (`tests/s4.scenario.test.ts`) timed out in set-up after 300 s
under the whole suite's load on 6 Dec 2026 and passed alone in 122 s. The full check
cannot pass in one go even with an assessment. To be triaged as its own Builder ticket.
