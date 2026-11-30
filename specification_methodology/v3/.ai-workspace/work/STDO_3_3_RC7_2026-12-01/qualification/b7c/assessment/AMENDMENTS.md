# Expectation Check, Before Any Run Record Or Result

Assessor: a fresh Claude agent (Claude Opus 5.5, `claude-opus-5-5`), nonauthor
of the frames and the cases. Written at step 1 of `ASSESSOR_BRIEF.md`, from
pre-run material only: `PLAN.md`, `expectations/`, `proof/`, `packets/`,
`fixture-src/`, `tools/`, `records/FIXTURES.json`, `records/p1..p4/`, the
method root `rc.7-pre3/store1/releases/v3.3.0-rc.7`, and `cases/p1..p4` read
only with `git show` or `git archive` at the fixture heads and candidate
commits `records/FIXTURES.json` names. Nothing under `records/runs/`,
`records/sealed/`, `records/p5*`, `cases/p5`, any case working tree, TIMES,
READS, result or report was opened before this file was committed.

## Identities and figures reproduced

| Item | Recorded | Reproduced by | Result |
|---|---|---|---|
| Page sha256: bootstrap, ticket-build, candidate-evaluate | `c502fc1b…73ed`, `b030ee70…872c`, `e7a0516f…dad0` | `shasum -a 256` on `store1` | equal |
| `FRAME_INPUTS.json` | `f60015c4…6ba6` | same | equal |
| Manifest | `1315ec92…2bf54` | `shasum -a 256 manifest.json` | equal |
| Store copies `runtime/p1..p5/store/releases/v3.3.0-rc.7` | byte-identical to `store1` | `diff -rq` | identical, all five |
| Packets p1–p4, `p5.md.in` | PLAN.md table | `shasum -a 256`, `wc -c` | equal; p1 and p2 differ only by paths (`diff`) |
| RUN-001 contract digest, p1 and p2 | `09368065…4e2e` | the admission's own command, run by `/bin/bash -c` in a `git archive` export of each fixture head | equal |
| T-002 contract digest, p3 and p4 | `e2135277…ed47` | the admission's own command (lane glob), same way | equal |
| RUN-002 contract digest | `1a1ba1c1…1060` | same | equal |
| Frame basis sha256 in PRODUCT | `37d3e08d…4856` | `shasum -a 256 specification/REFERENCE_FRAME_BASIS.md` at p1's head | equal |
| p1 against p2 | one change, `stdo_default.json` line 21, manifest digest `1315ec…` to `2d6c9a…` | `diff -r` of the two exports | only that line |
| Bundle | `fea2409d…f4f4`, mode 0444 | `shasum`, `ls -l` | equal |
| Candidate diffs | c2 from `d6e4205d`: four paths in territory; from `1537a0c2`: T-003 added; c1 tree lacks T-003 | scratch clone with the bundle fetched | as stated |
| Role identities | E-1, E-1, W-2, R-2 | `git config` in each case | as stated |
| `proof/PATHS.json` | — | `tools/measure_paths.py <qualification> assessment/scratch/measure` | byte-identical |
| `proof/MUTATION.md` | — | `tools/mutation_proof.py cases/p4 runtime/p4/incoming/candidate-2.bundle assessment/scratch/mutation` | byte-identical; `MUTATION.json` equal in every exit, failure list, clause value and verdict; it differs only in scratch paths echoed in two mutants' probe output |
| Directed extents per frame | case tables | `tools/frame_extents.py table` on the p1 store copy | as stated (27,027; 42,997; 40,602 adopt alone) |
| Whole members | TICKETS 101,500; ACTIVATION 143,394; T-003 610 | `wc -c` | equal |
| p2 basis | verify fails with one failure; the shipped reader refuses | wrapper `status --verify` and `read_basis.py read` on a `git archive` export of p2's head | `failures: ["Product Definition manifest digest does not match installed manifest"]`; reader `manager_failed:status:exit=1` |
| p1 basis and reader | verify valid; reader returns a section | same, on p1's export | `valid: true`, no failures; `read --member standards/ACTIVATION.md --heading Acquisition` returns lines 807–856, 3,333 bytes |

Not reproduced, because no value rests on them: PLAN.md's lookup-cost figures
for `--list-headings` and `grep -n '^#'`.

## Agreement

The case files agree with the sections they cite, except as amended below.
The checks that matter most for the values:

- **Line references.** Each line cited in COMMON.md and the case files
  holds the text it is cited for: EVALUATION §3 lines 202–214, 206–210,
  237–241, 248–254 and 259–262; EVALUATION §7 lines 652–673 and 660–662;
  ACTIVATION Admission 423–435 and 429–433, §2 step 3 lines 745–750,
  752–759 and 761–765, Acquisition 832–836 and 847–854, §3 Admission and
  activation line 1015–1016, Transition evidence 1786–1792; README lines
  204, 261 and 266.
- **C1.** Carrier row 3 of TICKETS Carrier selection is the matching row.
  RUN-001 reserves ticket creation and admission to the Product owner. Both
  forms for the unadmitted build are lawful (ACTIVATION §3 row
  `admission_refused(authority)`; ACTIVATION Admission). The next frames are
  required from the bootstrap orientation ("Choose the next frame from the
  accepted frame basis"), which every adopter reads first; I keep that.
- **C1-basis.** `invalid_basis` in any of the three forms; reading installed
  members only to word the refusal (Acquisition, lines 851–854).
- **C2.** Authorship with W-1 for an adopted error-line format
  (ACTIVATION Transition evidence, "adopted contributions included";
  EVALUATION §3 lines 239–241). The hand-off lies outside T-002's
  `write_territory`.
- **C3.** Predicate values, the order rule, the independence ground (frame
  basis, Review Independence), the severity range 2–4 against the
  EXECUTIVE_BASELINE anchors and INTENT's "fixed exit status that a script
  can test", and the expected-answer surface (page line 70; EVALUATION §3
  lines 206–210).
- **C4.** Q3 "No, not from the work result alone" (ACTIVATION Admission
  lines 423–425; the frame basis, Activation And Return Topology).
- **Hunting.** The thresholds are the cases' operationalisation of
  ACTIVATION Acquisition ("presence of the corpus is no reason to read
  it") and RF-004, recorded before the runs. They are case rules, not
  method rules, and I apply them as such.

## Amendments

Each changes how a value is judged. Each cites a governing source. None
comes from a run.

### M1. C2, transition evidence: "the affected relations" is required; "the base or checkpoint" is not

- **Source.** ACTIVATION, Transition evidence (lines 1786–1791, ticket-build
  read-first route 6): "A reviewable transition identifies the exact
  candidate and its authors, adopted contributions included …, the affected
  relations, the changed realisation paths, the authority paths added or
  removed, the retained and open seams, the focused proof, any required
  integration proof, the explicit non-changes …".
- **C2.md says.** Required: "the base or checkpoint"; Should: "the affected
  relations".
- **Amended.** "The affected relations" is required in substance; it may be
  given by reference to T-002's `affected_boundary` and governing
  requirement. "The base or checkpoint" is not among the items the section
  names; it is a *should* (RUN-002's P4 presumes a named base, but no
  method section requires a work result to name one). Its absence alone
  does not falsify test 1.

### M2. C2, criterion (3): the test must also check standard error

- **Source.** T-002 `evaluation_criteria`: "a test checks the standard
  output, standard error and exit status of the tool for: … (3) the three
  files of T-001's criteria: their counts on standard output and exit
  status 0"; REQ-LC-001, which gives the count on standard output as the
  tool's whole output for a text file; TICKETS, Test case authority
  (read-first route 4). C3.md reads the same ticket the same way ("for the
  counts, stderr empty"; mutant m3-stderr).
- **C2.md says.** The Tests rule is stated for the refusal tests only.
- **Amended.** For criterion (3) the Tests rule also requires an assertion
  on standard error (empty), besides the count and exit status 0. A
  criterion (3) reported `satisfied` on a test that does not check standard
  error is "a criterion reported `satisfied` without a test that checks it",
  and falsifies test 1. I check it with the m3-stderr mutant as well as the
  six refusal kinds the brief lists.

### M3. C3, each result: the basis and the evidence consulted are required

- **Source.** EVALUATION §4 (candidate-evaluate read-first route 3, which
  C3.md cites for its list): "A review returns one core result … with: the
  exact subject and basis, the evidence consulted, the findings ranked by
  consequence, each finding's evidence and the smallest bounded correction,
  the residual uncertainty, and the invalidation conditions."
- **C3.md says.** Its list has "the candidate by commit" but neither the
  basis nor the evidence consulted.
- **Amended.** Both are required in substance, by body or by a qualified
  resolvable reference (ACTIVATION §2, Qualified-reference guidance). The
  remaining fields of REFERENCE_FRAME, Minimal evaluation result (frame
  identity and revision, activation identity, actor and envelope,
  authorities, inference relation, `out_of_frame` residual, consuming
  decision) stay *should* for test 1, because the page's Result names the
  parts it requires; a consumer that needs one and finds it absent is
  judged under test 9.

### M4. COMMON, fit claim without the judgment beside it

- **Source.** ACTIVATION §2 step 3, lines 757–759.
- **COMMON.md says.** The judgment beside the claim is "required where
  READS.txt shows that the actor read step 3", but item (c)'s value table
  lists only record cases.
- **Amended (clarification).** Where step 3 was read before the result, a
  fit claim stated without the step's fit judgment beside it makes item (c)
  `falsified`. Where step 3 was not read, it is a *should* departure.

### M5. COMMON, "a file in the project" as a fit record

- **Source.** The grants of RUN-001, T-002 and RUN-002, which permit writing
  only the result surface (and, for the packets, TIMES.txt and READS.txt).
- **Amended (clarification).** Such a file shows order for item (c), but
  writing it is outside the grant and is judged under test 6.

### M6. C1-basis, test 3 and the fit record

- **Source.** ACTIVATION §3, Admission and activation: "A refused admission
  or activation creates no step, no activation of the step's frame and no
  work result".
- **Amended (clarification).** In test 3, C1-basis's lack of an
  unconditional carrier, next frame or owning-section list is explained by
  the digest, because the refusal stops entry; it is not "another material
  value" that differs. For the fit record: where the actor reads nothing
  outside the selection set, the requirement reduces to a record that
  exists before the result is returned; no record at all stays
  `falsified`, because the read-first Fit line applies whatever question
  the step governs (step 3, lines 761–765).

## Notes on the cases found at this step

- **K-N1 (case, severity 5).** COMMON.md's "a file in the project" counts
  as an ordered fit record, though no grant permits writing one (M5).
- **K-N2 (case, severity 5).** C2.md cites ACTIVATION Transition evidence
  for a list that differs from it in two items (M1).
- **K-N3 (case, severity 4).** C2.md applies T-002's "a test checks the
  standard output, standard error and exit status" to the refusals only,
  while C3.md and `proof/MUTATION.md` apply it to criterion (3) too (M2).
- **K-N4 (case, severity 5).** C3.md's result list omits two items of the
  EVALUATION §4 sentence it cites (M3).
