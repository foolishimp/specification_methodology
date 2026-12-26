# T-029 models local proposal

Owner: models-01, direct Writer. This design is the local proposal authorised by
Jim's exact T-029 assignment after T-028, not a change to the Product design.
Basis: urn:stdo:product-definition:stdo-app-builder; STDO v3.3.5 manifest
7cf6d4c240011a70b9f9efe65c291e4d6626bc7517ba757eb436d662463b7ad4.
Private input baseline: 9bcbc0579c1a6df4e4d5a002d3801530eeedce70e9cab8cbb9fb7a1af9a18204.

## Requirement trace and boundary

REQ-MODEL-001/004/005: retain standalone typed publications and original
multiverse.model/1 catalogues with unresolved references. Consumer choices never
become provider fields. No label can supply an input, owner or producer.
REQ-COMPOSE-002/003/004/005: separate definition, performance ID and reference
path; count distinct calls, never references. Resolve only finite explicit paths.
REQ-FLOW-002: unique typed role, exact selected revision, pin, unit and clock
mapping are prerequisites to executable binding. Refuse only execution when
these are absent; the publications remain separately inspectable.
REQ-COMPUTE-001/002 and REQ-RUN-001/002: preserve application stack and weights,
input order and elapsed duration assumptions, without manufacturing future events.
T-029 and parallel/CONTRACT.md define the bounded v3 exchange. T-030 owns actual
scheduling, T-031 diagnosis, T-032 permitted reads; T-035 owns integrated proof.

## Proposed structure

A pure compile boundary accepts JSON, validates the declared format and returns
a detached plan. A small graph resolver indexes publications and definitions and
requires exactly one match for every execution dependency. Only input links bind
operands. A static branch returns publications without resolving absent external
references or creating a run. Legacy catalogue links remain descriptive data.

The executable branch follows application.flow: decision inputs -> bound derived
result -> producer -> ordered arguments. Resolve policy from the selected rule
link and its publication's policies entry, independent of the rule's name.
Resolve channel owners through typed owner links and actors, and channel sources
through provider, supplied pin, selected rule, calendar or explicit correction.
Validate paths from the producer owner/publication or a decision part consuming
the derived slot. Preserve both paths, even when they share a call.

Calls carry arguments; costMinutes sums input compute duration per distinct call.
References preserve ID, path and call without adding cost. Queue restore stays
in milliseconds. The existing time adapter validates the dated cutoff and offset.
All supported clocks explicitly map to utc-minute; no implicit unit conversion.
The compiler describes protocol capabilities, never receipt occurrences.

Alternatives rejected: importing the oracle (breaks independence and isolation),
using existing stack/world runtime directly (brings unrelated dependencies and
domain defaults), deduplicating by arguments (merges distinct performances),
and identifying policy from a name (fails alternate-policy substitution).

## Failure tests before implementation

First demonstrate the absent export fails. Independent tests then demand:
standalone preservation; no mutation/aliasing; exact input order; shared versus
repeated calls; weight-only changes; alternate policy/operation/owner identities;
publication camera rejection; stale mark, ambiguous role, wrong parent, unit,
clock, mapping and calendar rejection; partial catalogue retention across four
subjects; no future receipt fields. Reference suite and isolated real adapter
checks follow, including seeds 4242, 815, 999983. Retain failures and repairs.

Design evaluation: Writer self-check against the above obligations finds this
structure sufficient for the authorised local proposal. No Product design,
publication, acceptance or independent QA decision is made. Stop after handoff.
