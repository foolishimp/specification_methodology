# Current Skills design

One shared adapter verifies the Purpose Context manifest and delegates CLI calls.
Purpose Context owns the entire index/runtime mechanism and canonical authoring
skill. `skills/stdo-context/scripts/provider.py` performs dependency identity and
subprocess forwarding only. Its `BINDING.json` locates the exact source or installed
configuration. Source dependency roots are relative to the composition file;
installed roots and interpreter are explicit absolute pins.

`scripts/package.py` copies current public Skills source into a
fresh directory and records every member in INVENTORY.json. The selected package's
`scripts/manage_skills.py` validates its full population, exact native method
manifest/plugin and all selected external Product members before writing. It
creates native core wrappers with original frontmatter and canonical references,
one thin context adapter, current Getting Started/installation guides and a
configuration/receipt. Native wrappers link to the installed current guide for
package setup and purpose selection; their native workflow reference remains
unchanged. The guide copies are included in the existing receipt-owned bundle.
Claude also binds the native refresh workflow.

The dependency configuration pins only Purpose Context. Its identity and
runtime remain separate from Skills and the native method. The installer
refuses additional components. Verification checks the native manager, store
and Purpose Context. Verification and removal require the recorded installer
and unchanged owned files. Removal needs no provider.

Installation targets fresh workspace roots and refuses collisions. A failure
after effects retains partial files for reconciliation; it does not claim rollback.
The caller supplies the exact receipt digest for verification/removal. There is
no global installation, automatic update or legacy receipt migration.

For SK-21, `skills/stdo-executive/references/EXECUTIVE.md` is the shared
procedure. Its small skill entry and the installed `stdo-work` wrapper link
there. Both hosts copy the same two files and verify them through the existing
receipt. The assigned Executive can read the procedure directly during a
handoff. The selected Method owns sequencing and grants. The existing work
record holds decisions. Neither Builder nor a host trigger is required.

The hook, direct handoff and return all use that procedure. Reuse a
result only while its subject, basis, authority and evidence still apply.
Read the current controls and the deciding sources for unresolved facts.
A host may allow a test command and still prevent its setup. Attribute
each observation to the actor, inputs and cases actually exercised. This
uses native handoff and evaluation with no extra process or cache. Changes
to the grant, host capabilities or inputs reopen affected decisions only.
Installation tests check the routes and source identity. Q19 observes
the decisions and runnable work separately.

For [SK-22 and SK-23](requirements/README.md) the two hosts use the same
verified native reader and procedure. Follow the selected Product basis
after intake. The admitted software starter selects the three delivery
contexts without an extra host flag. Supply one assigned role to the
reader. Add the experiment cycle on the first read when relevant.
If it becomes relevant later, extend the retained role input only while
its identities and authority still hold. Reacquire after invalidation.
Use Purpose Context for its applicable constraints and preserve unknowns.

For direct work, carry the host request and its bounded grant through
normal intake. Let the actor select the role and experiment branch without
preloading either in a test prompt. The installed entry supplies a runnable
reader command. A direct assignment requires no operator. On a separately
supervised step use the received context once and recheck the receipt
before use. Keep missing authority or a required failed check on hold.
The reviewer has a separate grant and reads directly. Test both first
requests from the installed guide with native client tools. Compare the
same requests on the previous kit and record actual changes, first reads,
host usage and unmet obligations even when the client refuses.

For the Builder context, `skills/stdo-executive/scripts/govern.mjs`
takes a single supported question. A local check cannot authorise a
launch or prove workspace isolation. Keep the external runtime
separate. Compare ordinary work, a coordinated handoff and a resumed
experiment under [Q20 through Q22](requirements/SCENARIOS.md). Retain
the actual requests, returned sections, costs, evidence, holds and
consumer decisions. Measure discovery, activation and execution separately.

Both hosts use `scripts/manage_skills.py` for their bindings.

The wrappers route relevant SDLC decisions to the same Purpose Context adapter
after native intake. The canonical Product skill chooses the declared workflow
purpose, distinguishes actual decision facts from future evidence, and preserves
the selected default's source routes. There is no second review state machine in
Skills. A development-source context binding is forwarded through the existing
CLI just like a released-source binding, while the native installation remains
separately verified. Exact-file use of changed native source instructions and
local installed adapter use are recorded separately in candidate qualification.

## Exact release package mode

Release packaging requires an explicit version and actual native manifest/root.
It emits `stdo-skills.release-package/1` with the exact method URI/digest. The
installer requires the consumer Product's verified basis to equal that binding.
Its release runtime and receipt retain the same identity and use the owned
`stdo-skills/` bundle; development mode retains `stdo-skills-dev/`. Both modes
share validation, native wrapper creation, external dependency checks and exact
receipt-owned removal. The supplied receipt digest selects one exact receipt,
never another installation. Shared skill destinations still refuse collisions.

Neither package mode changes a Product basis, refreshes global registrations or
authors an assessment. A released package's publication and qualification are
external evidence; an installation proves only its stated binding checks.
