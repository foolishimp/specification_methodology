# Checks for STDO 4.0.0-beta.4

This record covers the [development kit](README.md) built from source
`08fb47b03c484d0a1e6ad97cab65784163345718`. The archive includes 165
files plus their SHA-256 inventory. A second build from a fresh Git export
of the inputs produced the same [archive checksum](stdo-4.0.0-beta.4.tar.gz.sha256).
The build used Node 24.7.0, pnpm 10.16.1, Python 3.13.7 and zlib 1.2.12.

## What the checks establish

| Area | Observation | How to repeat |
|---|---|---|
| Setup | A clean extraction worked with the installed STDO environment variables unset, including a workspace with spaces in its name. The incomplete draft was withheld with no launch permission. | Follow the [starter walkthrough](4.0.0-beta.4/README.md#use-the-world-model-builder). |
| Governance | The pinned development inputs and the checkout produced identical staged files. Substituting different receiving requirements stopped staging before output. | [Staging code](../builder/build_tenants/typescript/scripts/stage-guided.mjs) |
| Lean | The downstream Lake project built. The audit reproduced all 952 Common declarations within the combined 2,092, including generated declarations. It checked 30 required dependency edges. | Run `bin/check` in the extracted kit. See the [dependency inventory](4.0.0-beta.4/INTERFACE.md). |
| Computations | Six finite tables agreed across Lean and Builder on 5,565 entries. The two procedure profiles matched the Lean export. | [Table comparison](4.0.0-beta.4/compare.mjs) |
| Human judgment | 21 Lean examples checked referral, return, conflicting rights and independent authority to act. | [Decision cases](4.0.0-beta.4/tests/Judgment.lean) |
| Guidance and maintenance | All 38 guide tests and 28 maintenance tests passed. The installed CLI and library agreed on both profiles, recovery, evidence changes and overdue review. | [Replay instructions](../specification_methodology/v3/development/guided/README.md#replay) |
| Downstream use | With this Common library, Multiverse reproduced 320 observations, 72 decisions and five scope checks. The receiving case passed four checks over time and two variants with circular premises. | The real consumer retains its own cases. The kit supplies a [synthetic consumer](4.0.0-beta.4/consumer/Back.lean) and [evidence tests](4.0.0-beta.4/tests/evidence.py). |

## Ticket admission

The [installed regression tests](4.0.0-beta.4/tests/admission.mjs) exercise
the CLI and library against disposable repositories with local stand-ins.
Changed inputs and absent members or manifests stopped a reviewed ticket
before pending work was committed. The handwritten case retained its
binding when a comparison was cleared or redirected. A substituted or
missing selection and a deleted binding were refused. The tests compare
Git references, staged and unstaged edits, settings and ticket contents
before and after refusal. Restoring the correct inputs allowed the pending
edit to be recorded. An ordinary ticket could still record a separately
authorised edit with stale evidence on another ticket.

## Builder regression run

The [tenant harness](../builder/build_tenants/typescript/tests/run.sh)
passed 1,269 tests across 96 files with zero failures. The count includes
140 packaging and integration tests, of which 17 used the real context
provider, and two scale tests. Compliance checked 166 modules against 47
requirements. The historical installation case used a local Git mirror
whose tag object and commit matched the remote tag for Method 3.1.0-rc.2.
The package manager verified its manifest.

One [qualification measure](../builder/build_tenants/typescript/tests/cases/brief.json)
is explicitly skipped. REQ-ALG-007 acceptance 24 compares time and input
tokens to the first task-specific read or test in real agent sessions.
The automated results supply no measurement for it.

## Limits

The finite comparisons exercise the declared examples. The host must still
authenticate decisions, control access and enforce grants at execution.
The consumers retain their own pins and adoption decisions. The kit was
checked on one host. No native Linux qualification, live agent performance
qualification, production deployment or release sign-off is claimed.
