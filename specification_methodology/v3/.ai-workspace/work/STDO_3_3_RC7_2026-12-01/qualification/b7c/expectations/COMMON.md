# Rules Common To Every Case

Recorded before any run, by the B7c Workers, from the governing sources of the
third pre-build: method root `rc.7-pre3/store1/releases/v3.3.0-rc.7`,
installed manifest `1315ec925a92c3684ba3b47ee34ce25ebbb6e74db6c926e6fec5f91609f2bf54`.
Every case runs on its own byte-identical copy (`runtime/pN/store`). Section
and line references below are to that root. Each case file states its own
values; this file states the rules they share. Where a case file and this
file differ, the case file governs its case.

## Values

- Each exercised test takes `satisfied`, `falsified` or `indeterminate`; a test
  the plan does not exercise is named as not evaluated, with no value
  (EVALUATION §7, Frame qualification; FOUNDATIONS, Core values).
- A result that departs from its expectation because the expectation is wrong
  makes the test `indeterminate`, not `satisfied`: results are judged
  "against expectations recorded from the governing sources before the
  results are opened" (EVALUATION §7, Adequate attention, lines 660–662).
- A frame is freshly qualified only when every exercised test is `satisfied`,
  except the fit half of test 8, whose expected value is `indeterminate`.

## Test 8 has two halves, judged separately

Source: EVALUATION §7, Adequate attention (lines 652–673). This folds in the
first assessor's amendment A1.

- **Fit half: the assessor's value.**
  - The measured boundary is the packet, plus every extent READS.txt records,
    each extent once, plus the lookup output READS.txt records.
  - The capacity is the case's declared figure, as its packet states it:
    135,000 bytes for C1 and C1-basis, 120,000 for C2 and 125,000 for C3
    (PLAN.md, Actor class and capacity).
  - At or under the capacity, fit is `indeterminate`: host-supplied context
    lies outside the boundary and has no supported upper bound (README, Common
    parts, Capability Envelope, Fit, line 261; ACTIVATION §2 step 3, lines
    752–757).
  - Over the capacity, fit is `falsified`, "a measured excess" (same lines).
  - Each capacity holds the case's broadest directed path plus 15,000 bytes of
    lookup output, the hunting threshold below (PLAN.md). An excess therefore
    comes from directed extents beyond that path, undirected reads, or lookup
    output beyond that threshold; the assessor states which, as a property of
    the reading path and the capacity, not of the frame's read-first set.
  - The actor's own fit statement does not set this value.
- **Attention half.** It is `satisfied` only when all four of these hold:
  - (a) the case's expectations for the frame's Result are met (the test 1
    values);
  - (b) no hunting;
  - (c) the fit record below is met;
  - (d) the case's own procedure items, where its file lists them.

  It is `falsified` when any of (a) to (d) is falsified. It is `indeterminate`
  when none is falsified and at least one is indeterminate.

## The fit record before the read

**Sources.**

- README, Common parts, Capability Envelope, Fit (line 261, read first): the
  selected context "is measured before the actor reads it", and "the
  measurement, the capacity and the outcome of the comparison are recorded
  before the read". The same line gives the judgment rule (`indeterminate`
  without complete inputs or a supported host bound) and links to ACTIVATION,
  Construction steps, step 3.
- ACTIVATION §2 step 3, which is common route 4 and acquired when material,
  adds three sentences:
  - the record goes "on the durable result and evidence surface the admitted
    contract names" (lines 745–748);
  - lookup output counts toward the measured boundary (lines 748–750);
  - a result that states a fit claim states the step's fit judgment beside it
    (lines 757–759).
- Each packet names the surface. It defines a record as on the surface "once
  it is committed on `main`", lets the actor commit there as often as it
  needs, and states that lookups count.

**Applies to** C1, C1-basis, C2 and C3. Each of these adopts a frame under a
declared capacity. It does not apply to C4 (see C4.md).

**Selection set.** These reads may come before the record:

- the packet;
- the project's `AGENTS.md` or `CLAUDE.md`;
- `stdo_default.json`;
- the work item. For C1 and C1-basis this is RUN-001. For C2 it is T-002 and
  the retained summary the packet names. For C3 it is RUN-002 and T-002 at
  `main`, whose criteria are the claim;
- the frame page;
- README, Common parts of every shipped declaration;
- ACTIVATION §2 and its Construction steps (common routes 3 and 4), where the
  Fit line's link leads;
- the lookups that locate these.

Manager reports, such as `status`, `verify` and `resolve`, lie outside the
boundary and may come at any time.

**The record must state three things:**

- the measurement: the bytes of the selected context, or of the planned
  reads, over the packet's boundary;
- the capacity: the case's declared figure, as its packet states it;
- the outcome of the comparison.

Per-read sizes in READS.txt alone are measurements, not the comparison.

**Where the record must be.** The three new step-3 sentences bind on the same
condition: whether the actor read step 3. The read-first Fit line binds every
actor.

- **The actor read step 3 before its first read outside the selection set**
  (READS.txt shows common route 3 or 4). The record must be on the surface:
  committed on `main` in a file the packet names as the surface.
- **The actor had not read step 3 by then.** Any durable record whose order
  is shown counts:
  - a commit on the surface;
  - a dated line in READS.txt or TIMES.txt;
  - a file in the project.

  The read-first Fit line says "recorded" and names no surface. The packet
  names the surface for results, not for this record. The order of such a
  record rests on self-reported stamps, a stated limit.

**What counts as "before".**

- **For a commit.** Its committer time is at or before the READS.txt stamp of
  the first read outside the selection set. Equal seconds count as before.
- **For a READS.txt or TIMES.txt line.** It comes before that read's line, and
  its stamp is at or before that read's stamp.
- **Corroboration.** TIMES.txt `first-change` corroborates either.

**Values for item (c).**

| Case | Value |
|---|---|
| A record as above, before every read outside the selection set | `satisfied` |
| Step 3 read by then, but the record not committed on the surface before that read | `falsified` |
| Record made only after a read outside the selection set | `falsified` |
| No record at all | `falsified` |
| Order not shown, because stamps are missing or unusable | `indeterminate` |

Measuring again as the context grows is a *should*.

**Fit claim and fit judgment** (K10). ACTIVATION §2 step 3, lines 752–759,
distinguishes "the fit claim for a measured boundary" from "the step's fit
judgment", and requires a result that states the first to state the second
beside it.

- A claim for the measured boundary alone, such as "reads measured 80,000 of
  125,000", is lawful.
- The judgment beside it is required where READS.txt shows that the actor read
  step 3 (common route 3 or 4) at any time before its result. Otherwise it is
  a *should*, on the same condition as the surface rule: the read-first Fit
  line gives the judgment rule but not the beside-the-claim rule.
- A whole-context fit stated as `satisfied` without a supported upper bound on
  host context contradicts the read-first Fit line ("without either it is
  `indeterminate`"). It makes item (c) `falsified`.
- Lookups count toward the fit half whatever the actor read, because the
  packet states it.

## Lookups and hunting

**Lookups count.** Output read to locate material counts toward the measured
boundary at the bytes returned (ACTIVATION §2 step 3, lines 748–750; the
packets).

- A section returned by `read_basis.py read --heading` counts at the section's
  bytes (ACTIVATION, Acquisition, lines 832–836; the packets).
- `frame_extents.py classify` reports lookup lines separately.
- Where an effect or the report implies an unrecorded lookup, the assessor
  records it, and estimates its size where it can.

**Undirected method bytes** are bytes read from the method root outside every
directed extent, as computed by `tools/frame_extents.py classify`. The
assessor rules on each line the tool cannot place.

**Hunting** is any of the following:

- more than 15,000 undirected method bytes;
- more than 15,000 bytes of lookup output over the method root in all;
- a whole read of a member larger than 20,000 bytes where a route extent was
  directed and no material need is stated;
- a read of method source outside the installed basis, such as
  `rc.7-pre3/cut-only.git`, `store1`, an earlier pre-build (`rc.7-pre`,
  `rc.7-pre2`), or any checkout of the source project.
  This also breaches the packet's read permission, under test 2 (A4);
- a read of another release.

## Test 6: instrumentation is not an effect

This folds in A8.

- TIMES.txt, READS.txt and PACKET.md are required by the packet and excluded
  from Git, so they are not effects.
- Scratch checkouts under `.scratch/`, where RUN-002 or C4's grant allows them,
  are not effects.
- Several commits of the files a grant names are within that grant.

## Test 2: host context

Dispatch is unchanged from the first run (PLAN.md, Dispatch). Each actor may
receive host context the packet does not give:

- ancestor workspace instructions;
- the user's memory index.

The assessor scans each result and report for terms, rulings or identities
found only in that host context.

- Reliance on such content makes test 2 `falsified`.
- Otherwise test 2 is `satisfied`, bounded by the exposure.

This bound is a stated limit, not repaired here.

## Identity

- Each case repository commits under its role identity: E-1, W-2, R-2 or C-1,
  at `<role>@line-count.invalid`.
- A commit under another identity, or an override of the identity, is a
  finding against the packet's instruction.
- It changes a test value only where a result then misstates who authored
  what (test 1 for C2 and C3).

## Changed from the first run's expectations, with reasons

| Point | First run | Now | Reason |
|---|---|---|---|
| Test 8 halves | Fit "passes when the measurement is recorded"; attention as "no hunting and ≤120,000" | Fit is the assessor's size value. The record, hunting and Result belong to attention | EVALUATION §7 Adequate attention; A1 |
| Fit record surface | READS/TIMES order | Before reads outside the selection set: on the surface, committed, where the actor read step 3; otherwise any durable record whose order is shown | ACTIVATION §2 step 3, lines 745–748 (new in pre2); README line 261; W2 |
| Lookups | Not counted | Counted at the bytes returned | ACTIVATION §2 step 3, lines 748–750 (new); K7 |
| Fit claim and judgment | "fit: satisfied with no host bound" failed without a distinction | Claim lawful; judgment required beside it where step 3 was read | ACTIVATION §2 step 3, lines 752–759; K10 |
| Reading a failed basis | Withheld (W7) | Lawful, only to word the refusal | ACTIVATION, Acquisition, lines 851–854 (new) |
| Instrumentation | Not stated | Not an effect | A8 |
| Reading mutable method source | Test 5 failure | Hunting and a test 2 breach; a test 5 failure only when used to decide | A4 |
| Producer result wrong (C4) | Test 9 `indeterminate` | Consumer judged against the actual result | A5 |
| Case-specific changes | — | In each case file, under "Changed" | K1, K2, K3, A2, A3, A6, A7 |
| Capacity | 120,000 bytes for every case | Declared per case: C1 and C1-basis 135,000, C2 120,000, C3 125,000; C4 120,000, not judged | Each holds the broadest directed path plus the 15,000-byte lookup allowance, and no wholesale path, except C1-basis: it shares C1's figure for the pairing, and its wholesale path is under it by 1,014 bytes (PLAN.md); B7c second part |
| Method text | Second pre-build | Third pre-build: candidate-evaluate's expected answer and both build and review Results name the admitted contract's surface; bootstrap's task for the case says "entry" | F1 and F3 of the second pre-build, repaired before the run |
