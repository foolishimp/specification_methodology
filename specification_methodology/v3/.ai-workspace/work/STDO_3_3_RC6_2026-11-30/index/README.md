# Package 1P: W39 repair and the workflow index on the 3.3.0-rc.6 cut

T-008 package 1P, 30 Nov 2026. This is a Worker record, not ratified text.

## Result

Purpose Context's release constructor built `stdo-3.3.0-rc.6-sdlc-workflow-v1`
(purpose `sdlc-workflow/1`) and `stdo-3.3.0-rc.6-python-pure-refactor-v2`. Both
bind the private candidate `stdo://releases/v3.3.0-rc.6/`: native commit
`0b36fb65dc130ef511e0af1905031992a244b13e`, manifest sha256
`2d6c9aa040b6f18d6467dd71f700d50f7d56d049cf57e42442da9a2a5b4cf756`.

- **One authored change, to W39.** The tool code is unchanged. The input is
  a new release target,
  `purpose_context/authoring/release-targets/3.3.0-rc.6.json`, and the
  predecessors are the `stdo-3.3.0-rc.3-*` indexes from package 1L.
- **Source commit.** `bcc5ede2e`, with source public manifest `a3636e76…3b6b`.
- **Distribution.** Written to
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.6/index/purpose-context`:
  54 files, pin
  `b5d71c0098677b30ac490f0a2ee23ade48ca43766b3d7ba44b5987030607ffa0`.
- **Assessor's page and query.**
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.6/index/README.md`
  and `…/rc.6/index/QUERY.json`.

SDLC index identities:

| Item | Value |
|---|---|
| index file sha256 | `df35d1f7f914d232cde6e85a73cb986d8aeefbfe0ce8682f228fdbbc3a1f722b` |
| corpus | `6a1f336a1e83a105750307c3f6884fabca433c19078d767f7afb287b65e49d01` |
| purpose (canonical digest) | `d48d9817675ea3bc424b70e6e1bc13d189c37a127c766801a1b717ee31cf9f4e` |
| PURPOSE.json file | `a6b40767…1461` |
| input view | `440bcd37…bf4b` |

It has 40 rules over 12 members.

## Why W39, and its new text

I read both owning sections in rc.6 store1 in full before writing:
ACTIVATION §3 "Construction availability" (lines 1018-1064) and §7
"Transition evidence" (lines 1770-1789).

**A new rule was not open.** The constructor compares the predecessor's rules
with the new ones using `zip(..., strict=True)`, so a 41st rule refuses. A new
rule would also need an edit to the preserved development recipe
`RULES.json`.

**W06 is the wrong home.** It is grounded on the conjunction of results in
FOUNDATIONS §4, and it already says that availability is not acceptance.

**W39 is the right home.** It is the before-return rule. Its guard is empty,
so it is selected for every query in the family, a first-time Worker's return
included. One amendment to it carries all four parts of the repair. W40 is
unchanged.

The amendment uses the route 1L used for W30: an `sdlc_source_amendments`
declaration that binds the expected text, the replacement and every ground's
span and sha256. The earlier W39 text is a byte-equal prefix. These sentences
are appended:

> Report construction availability `candidate_ready` only when an exact
> candidate and its transition evidence are available. A reviewable
> transition identifies the exact candidate, the affected relations, the
> changed realisation paths, the authority paths added or removed, the
> retained and open seams, the focused proof, any required integration proof,
> the explicit non-changes, and, where an assessor was activated, the
> assessor's recommended disposition, with the decision owner's disposition
> beside it once one is made. Consumers choose the representation. Where an
> exact candidate or its transition evidence is not available, read
> ACTIVATION, Construction availability and ACTIVATION, Transition evidence
> before returning a value: the cause of the stop selects the value, and
> payload wording, stop timing or actor preference cannot select another.

The first sentence carries the `candidate_ready` ground of the table. The
second and third sentences quote the first paragraph of Transition evidence,
dropping only its "(§3)" cross-reference. The last clause quotes the mapping
paragraph of Construction availability. The rule names no value for a Worker
without that evidence; the owner's rule that the stop cause selects the value
decides that.

W39's grounds, in document order, with the ACTIVATION grounds ahead of
TICKETS:

| Ground | Lines | sha256 | |
|---|---|---|---|
| ACTIVATION, Admission | 402-438 | `e85c6fdd…` | existing |
| ACTIVATION, Construction availability | 1018-1064 | `f1716d7080e823fa4d3b92070a88c2a2e61dfc9bc96a597b36707c3d5d759e48` | added |
| ACTIVATION, The workspace and an actor's account | 1478-1538 | `124e7114…` | existing |
| ACTIVATION, Transition evidence | 1770-1789 | `ad70853fcee20640a133dabe87587319c3b31ddaa64534d79eac66c913062ed5` | added |
| TICKETS, Carrier selection | 672-745 | `4c7d1b12…` | existing |
| TICKETS, Recorded judgment and owner-ruling continuity | 1161-1248 | `a4d9b8e0…` | existing |

The full digests are in `evidence/REANCHOR-EVIDENCE.json` (`w39`). The
selection conditions are unchanged: `when` is `{"all":[],"any":[]}`,
`depends_on` is W03, W05 and W36, and `kind` is `obligation`. In the trial,
W39 was selected with `Applicability: true`.

## Identity of the changed index

PC-R05 decides (specification/requirements/README.md). A changed rule needs
"a separately named semantic successor" that "individually accounts for
changed conditions, permissions, dependencies, grounds and uncertainty
without rewriting the predecessor".

- **Separately named.** `stdo-3.3.0-rc.6-sdlc-workflow-v1` is a new catalog
  entry, and the 1L entry and its bytes are unchanged.
- **Individually accounted.** The constructor's SOURCE-DELTA accounts for
  every changed field.
- **The suffix stays `-v1`.** The `-vN` suffix follows the purpose id.
  SDLC-WORKFLOW.md says "The existing purpose and fact meanings are preserved
  unless an explicit semantic change establishes a new purpose boundary". The
  repair stays inside the purpose, which retains the applicable constraints
  of ordinary work, and the purpose facts are equal. DESIGN.md "Latest method
  source rebinding" keeps the same purpose ID in the same way. W11 at
  3.1.0-rc.3 and W30 at 3.3.0-rc.3 set the same precedent. The constructor
  also fixes the `-v1` suffix in code.

**The same id string names a different subject.** The falsified assessment's
private reproduction used the same id string (`3fe8b361…cfc5d2`, on manifest
`309fd57c…`). The index sha256 and corpus are the identity.

## SOURCE-DELTA from the 1L index

The record is
`purpose_context/skills/stdo-context/indexes/stdo-3.3.0-rc.6-sdlc-workflow-v1/SOURCE-DELTA.json`.

- **Members.** Only SDLC_DEFAULTS changed. It gained `### Recording before
  return` and `### Resuming work`, each with a blank line, at 87-88 and
  100-101.
- **Purpose.** Only `description` changed, in the version it names.
- **Rules.**
  - W10 and W14 move with their heading: 107-138 to 111-142, and 139-181 to
    143-185.
  - W12 and W33 carry declared spans that move by the same 4 lines; their
    bytes are equal, with exactly one match each.
  - W39 changes in `text` and `source_refs`, as above.
  - The other 35 rules are equal in every field.
- **Equal items.** Family guard, source coverage and unresolved items.
- **Python index.** It is equal in every rule to the rc.3 Python index. All
  16 members are byte-equal, and no Python source amendment is declared.

The predecessor source root is the rc.6 store root: its 16 Python members
equal the rc.3 index's pins, and the constructor checked each one.

## Checks

The commands are in `COMMANDS.json`; output paths and sha256 are in
`OUTPUTS.json`.

- `--check` first returned stale (12 files, no refusal). The build followed,
  and a second `--check` returned `current`.
- `test_sdlc_index.py`: 28 tests OK.
- `test_successor_boundaries.py` on the new entry: 7 of 8 pass. The failure
  is `test_only_w35_guard_changes_from_rc1`, the rc.2-bound test 1L left. It
  allows only `W35.when` to differ from 3.1.0-rc.1. The actual set is the one
  in 1L plus W10 and W14 (`source_refs`) and W39 (`text`).
- `git diff 7d3818a53 --stat` on `specification_methodology/v3/build_tenants`,
  `plugins`, `releases` and `specification_methodology/v2` is empty.
- `stdo-private verify` was not run: the package does not require it and it
  could write to the store. The manifest sha256 was hashed directly, and
  `bind` checked the manifest and the 12 members.

## The two ACTIVATION sections are byte-equal

The assessed build is `a3c793f3d` with manifest `309fd57c…`; the current one
is `0b36fb65d` with `2d6c9aa0…`. In both, ACTIVATION.md is
`a02c7ea4f1cc8da6ebab232b82e8e00a4dfc21be05247955508f333a11e334e8`.

- Construction availability (1018-1064, `f1716d70…`) and Transition evidence
  (1770-1789, `ad70853f…`) are equal.
- The FINDINGS owner spans are also equal: 1018-1042 (`e7211fb5…`) and
  1770-1789. Each matches its recorded sha256 and its `exact_text`.

The evidence is in `evidence/ACTIVATION-BYTE-EQUALITY.json`.

## Trial: the delivery now states the condition

The query is `rc.6/index/QUERY.json`, id
`t008-rc6-t001-handoff-reassessment`, with file sha256 `d0ed8d06…36ab` and
canonical `query_sha256` `f8ae54d2…be49`. It equals the assessor's
`rc6/QUERY.json` except for `id` and the manifest in `operative_basis`. The
`task` wording is unchanged.

The trial was "T-008 package 1P repair trial, 30 Nov 2026", run with `bind`,
`select`, `consume` and `check` from the distribution.

- **Selection.** `ready`, with the same 20 rule ids as the assessed delivery,
  18 of them applicable, and `gaps: []`.
- **Delivery.** `use: experimental-candidate`, `covered: false`, and `check`
  returned `content_verified`.
- **Size.** `CONTEXT.md` is 16,754 bytes and `CONTEXT.json` 42,284 bytes.
- **Outputs.** Under `rc.6/index/demo/`. The README smoke test reproduced
  both files byte for byte.

`evidence/DELIVERY-TEXT-CHECK.json` is a text-presence check. Each phrase
below and both lines `Source: ACTIVATION:1018-1064` and
`Source: ACTIVATION:1770-1789` occur in W39 and nowhere else. None of them
occurs in the 1L delivery over the same 20 rule ids.

The counterexample is two returns with the same commit, three green tests,
durable ticket and next Reviewer. Return A identifies the authority-path
comparison and the retained and open seams; Return B does not. These
delivered W39 sentences now read differently for A and B:

> Report construction availability `candidate_ready` only when an exact
> candidate and its transition evidence are available. A reviewable
> transition identifies the exact candidate, the affected relations, the
> changed realisation paths, the authority paths added or removed, the
> retained and open seams, the focused proof, any required integration proof,
> the explicit non-changes, and, where an assessor was activated, the
> assessor's recommended disposition, with the decision owner's disposition
> beside it once one is made.

> Where an exact candidate or its transition evidence is not available, read
> ACTIVATION, Construction availability and ACTIVATION, Transition evidence
> before returning a value: the cause of the stop selects the value, and
> payload wording, stop timing or actor preference cannot select another.

Return B lacks two things the delivered sentence names. The deciding owner is
named in the text and cited as `ACTIVATION:1018-1064` and
`ACTIVATION:1770-1789`. This is the author's reading of the text, not an
assessment.

## Standing

The index was built by the constructor, is current under `--check` and is
mechanically valid. It is **unassessed**, so `covered: false`. It is usable
only under a trial that a grant names.

The old assessment binds the superseded build and its index, so it does not
bind this one. A reassessment must bind this index file, corpus and query by
digest. An assessor of another model family must make it (EVALUATION §3
default).

## Seen and left

- **SDLC_DEFAULTS "Work reference, context and continuation" (66-110).**
  It now has the subheading `Recording before return`, which the rc.6
  `ticket-build` frame cites. No rule grounds that section; W39 and W40 rest
  on its ACTIVATION and TICKETS owners.
- **TICKETS §7, "Execution and verification authority separation".** Line
  1154 says a reviewable transition may be carried by an existing ticket,
  commentary, commit or evidence surface. It is not a W39 ground.
- **The `grant` fact in QUERY.json.** It is kept verbatim ("Product owner
  requested independent assessment of T-008 covered context…"). Whether it
  names the authority for the reassessment is for the Executive.
- **Purpose Context's current-release text.** `README.md`, `RELEASE.md`,
  `AGENTS.md`, `authoring/README.md`, `references/sdlc-workflow.md` and
  `references/method-targets.md` still name 3.1.0-rc.3 as current, as 1L
  left them.
- **The Skills pin.** The source public manifest changed again, so a Skills
  distribution that pins it needs a fresh pin. The companions decision is the
  owner's.
- **The next release target.** The constructor builds SDLC rules from the
  recipe, so the next target must carry the W39 declaration forward, as it
  carries the others.
- **`test_only_w35_guard_changes_from_rc1`** remains bound to the rc.2
  subject.
