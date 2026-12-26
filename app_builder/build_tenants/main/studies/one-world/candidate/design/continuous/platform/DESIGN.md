# T-032 local Writer design

Bound to platform-01, root b87ba2489f1564ec991900dd1ecba6979cf6306d,
board baseline 9bcbc0579c1a6df4e4d5a002d3801530eeedce70e9cab8cbb9fb7a1af9a18204.
Product urn:stdo:product-definition:stdo-app-builder selects STDO 3.3.5,
manifest 7cf6d4c240011a70b9f9efe65c291e4d6626bc7517ba757eb436d662463b7ad4.
The explicit coordinating direct Writer assignment admits this local proposal,
including design, failing tests, code, checks and helper handoff. No semantic
change, landing, acceptance or independent assessment is claimed. T-032 is the
carrier; RETURN.md and evidence are the granted local continuation surfaces.
High reasoning effort is selected for recovery, history integrity and privacy;
there is no independent host attestation of the model's effort setting.

REQ-RUN-001/002, REQ-BUILD-003, the Product's one-world views, T-032 and the
v3 contract govern this implementation. Original history and commands remain
immutable; reads cannot issue domain commands. T-035 consumes exported functions.

## Structure and alternatives

1. Pure index.ts validates the exact question, active synthetic grant, causally
ordered imported history and protocol before projecting an answer. It accepts
inbox/1, observed/1 and static catalogues at the same public boundary. Dispatch
is by declared protocol, never a subject/run/example label. Explicit field
projection prevents channel metadata, hidden axes, counts and causes leaking
into participant answers. Record inspection retains declared evidence only.
2. A reusable reader holds a pending request and last confirmation. Complete
request/question/grant matching precedes application of every field. A lease
is measured with a caller-supplied monotonic local clock: notices can invalidate
but never confirm freshness. Lost notices therefore expire even on a quiet
branch. Failure preserves the last confirmation with unknown freshness.
Latest confirmations cannot move backwards; an explicit historical pin can.
Grant replacement clears displayed protected data and pending authority. A
restart is paused and requires a new grant and request. R07 retention policy
remains with the owner; clearing this display cannot retract prior disclosure.
3. host.mjs and worker.mjs provide separate local and child-process read hosts.
Only the owner harness can replace history/grants or inject transport faults.
Reader requests expose read alone. Delay occurs before a final grant check;
no answer bytes leave on a withdrawn grant. Child reads use real IPC and timers.
The existing offline MCP host is checked through parallel/platform.mjs; no new
MCP tool or live host integration is implied.

A pure adapter alone cannot prove pending-request behavior or lost-notice
recovery. A notice-only freshness flag cannot detect a lost final notice.
Recomputing simulation in a reader would violate ownership and is excluded.

## Preimplementation tests

Independent synthetic observed history: delayed knowledge, private causes,
invalid grants, bad prefixes, duplicate IDs and immutable input. Public printed
examples establish compatibility, without using checker source in code.
Exercise local and isolated hosts through actual delayed replies, superseded
times/trials/branches, changed grants, duplicate delivery, failed refresh and
lost notices. Compare owner history before/during/after; verify waiting with
no additional command, static gaps and pause on reopen. Challenge malformed
answers even when headers match. Run reference/regression, no-emit typecheck,
private offline host checks and assigned adapter seeds 4242, 815, 999983.

This design is adopted only for the explicitly admitted private proposal.
Independent design/code QA and Product integration remain pending.

## Final implementation decisions

The adapter projects only inputs cited by selected record facts; an unused
calendar input cannot cross a waiting-record answer. The record client permits
unresolved cause references when an effective-time filter excludes their facts;
that reference proves no outcome. A participant's causes must refer to permitted
facts. An effective coordinate may be later than the prefix: only knowledge is
bounded by the confirmed position. Typed nested fields and observed/1's closed
protocol prevent metadata masquerading as a role or protocol downgrade.

The exported local and process hosts expose a read-only reader capability and
separate owner controls. They clone inputs, refuse reused request IDs, and use
an authority generation internally to reject revoke-and-renew races even when
grant bytes return to the same value. No generation reaches a participant.
IPC isolation is a module/process boundary for trusted offline inputs, not an
OS security jail. Each host holds one current synthetic grant; create separate
hosts for independently governed caller sessions. Caller-supplied history remains
the source; these functions do not manufacture a simulation or authenticate it.

The real offline platform command was run in this copy. Its 17 checks failed
at MCP connection startup; a bounded loopback probe returned EPERM for listening
on 127.0.0.1. The sandbox has no escalation route. The required browser/MCP
integration claim remains blocked. Existing in-memory Follow/reconnect and
private history tests passed; they cannot close that blocked claim. T-035 must
reconcile these exports with actual producer returns and independently assess
the frozen subject. R07, host consent, unaided evaluation and acceptance remain
with their respective owners.
