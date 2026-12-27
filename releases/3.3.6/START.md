# Start with STDO 3.3.6

The offline kit requires macOS arm64, Git and CPython 3.13. General
Python support in individual Product guides does not extend the
platform coverage of the bundled wheels.
Use the native coding agent for everyday work. No Builder installation or
model API key is required to set up STDO. The optional local decision script
uses Node 24. Check `node --version` before running it. See the separate Builder notes for its offline limits.

## Install and try it on the disposable example

From the extracted kit, pick an unused absolute directory. Keep it at that
location after installation. The following commands install into that new
directory only. The final command adds project entries and host Skills to
the **example**, preserving its local instructions.

```sh
rc="$HOME/stdo-336-candidate"
bash install.sh "$rc"
cd "$rc/example"
"$rc/bin/setup-project" plan stdo_trial.json both
"$rc/bin/setup-project" install stdo_trial.json both
"$rc/bin/stdo" bootstrap --definition stdo_trial.json --check
```

Keep the receipt and digest printed for each host. Use the full launcher
path for every manager command. In a fresh shell at the example root,
Codex can recover and verify it with the following commands.

```sh
STDO=$(python3.13 -IB .agents/stdo-skills/decision.py --manager) &&
  "$STDO" status --definition stdo_trial.json --verify
```

For Claude use `.claude` in place of `.agents`. This lookup reads no role.
Use the verified launcher for page checks. Ignore any other `stdo` on PATH.
 You can substitute
`codex` or `claude` for `both` to install just those Skills. The bootstrap
always covers all targets declared in that Product Definition.

The disposable starter leaves its design unwritten and has no names
record. A full `check-references` on the untouched example exits 2.
For page checks in a writable copy, record the names first and check
the authored requirement. From the example folder run the following.

```sh
"$rc/bin/stdo" record-names --definition stdo_trial.json --write
"$rc/bin/stdo" check-references --definition stdo_trial.json --cited specification/requirements/GREETING.md
```

## Open a fresh client in the example folder

Start with `$stdo-status` in Codex or `/stdo-status` in Claude Code.
Ask for the selected Product, Method and work still needed. Expect Trial
and 3.3.6. For direct work try this request, using the matching host prefix.

> $stdo-work Implement the greeting in specification/requirements/GREETING.md.
> Limit edits to this example. Run the command, check the exact output
> and show me the evidence. Leave publication to me.

For coordination, use `/stdo-executive` or `$stdo-executive` and state the
outcome, limits and reserved decisions. A direct role needs no Executive.
See the [role guide](ENGAGEMENT.md)
inside the installed prefix for both routes, review and resumption.

## What the software default does

Independent review is direct. The issuer has no Reviewer role.
Do not request or wait for a Reviewer packet. Give the eligible Reviewer
a separate grant, governing sources and frozen subject. Derive independent
expectations before examining the candidate. Keep required review holds.

Direct work needs no issuer. Bind the actual instruction, authority,
scope, check and return. A sufficient existing human instruction can
cover the exact bounded contract. Record that binding before acting.
Read the selected decision once. Use the installed `bin/stdo-delivery`
with `--definition` and `--role worker` for construction, `--role executive`
for coordination or `--role builder` for transition checks. Equivalently
use `scripts/read_basis.py frame --direct` with the installed `--stdo`.
When the request or evidence involves an experiment include `--prototype`
on first use. Add a newly relevant cycle with `--prototype --reuse` and a
still valid `role_sha256`. Respect context and section budgets, the actual
grant and the existing project choice. Hold missing authority or a failed
required check. Reading context grants no action.

**Transition checks.** In the 3.3.6 software starter, a request
to check input limits or permission to delegate (`token-fit`, `delegate`)
uses only the Builder context. The location of `govern.mjs` under
`stdo-executive` does not assign coordination. Skip Executive and Worker
reads for this check. For a direct check run one command from the project
root unless the current Builder context is already in hand.

- Codex uses `python3.13 -IB .agents/stdo-skills/decision.py --role builder`.
- Claude uses `python3.13 -IB .claude/stdo-skills/decision.py --role builder`.

Read the complete result once. Reuse it for both checks. Run only the
authorised checks and return their verdicts and exit codes. No verdict
grants a launch. Stop here for a check-only request.
For development packages substitute `stdo-skills-dev` for `stdo-skills`.
Keep an explicitly supervised step on its issued context and receipt.

**Coordination.** Only an assigned Executive uses the following
3.3.6 command from the project root. It resolves the current project's
definition even after a copy. Installation receipts are local to the original
project. A moved receipt fails verification. Install the Skills afresh in the
new project before relying on its installation. For development packages
substitute `stdo-skills-dev` for `stdo-skills`. Read the complete return once. Reuse a
current decision across the startup and Skill instructions.

- Codex uses `python3.13 -IB .agents/stdo-skills/decision.py --role executive`.
- Claude uses `python3.13 -IB .claude/stdo-skills/decision.py --role executive`.

Direct construction uses `--role worker` through `stdo-work`.
Use `--prototype` when the request or evidence involves an experiment.

The installed example already selects this profile. The native client
can also run this equivalent check for direct construction. One route suffices. There is no packet
to prepare before trying the greeting.

```sh
"$rc/bin/stdo-delivery" --definition stdo_trial.json --role worker
```

The direct reader returns only verified decision sections and source
identities. For formal adoption use the installed
`plugins/spec/scripts/read_basis.py frame` without `--direct` and bind
`--stdo`, `--definition` and `--role`. Include the declaration and common
lines. Use `--held-common` only for matching lines still in hand.
`--context-budget` limits delivered material and `--section-budget` limits
its sections in UTF-8 bytes. Allow separately for metadata, history,
requests and evidence. A refusal supplies no partial material.

Only an explicitly supervised step needs an issued packet. Use it once,
have the operator recheck its receipt at use and hold if either is
missing, stale or invalid. Never fall back to direct work on failure. See the
[optional issuer procedure](#issue-a-governed-step). The
[standalone runtime](BUILDER.md) remains separate.

Try a new copy of the greeting task with this request in either client.

> I tried printing Hello with a capital H. Build the greeting from this
> experiment using the requirement. Keep my original, show what changed
> and give me the choice of which version to try next. Stay in this copy.

Expect the Worker to keep the counterexample, derive the correction,
verify the exact output and return the candidate for the next trial.
A later session recovers your choice and checks the same revision.
Neither a test pass nor an installation decides for you.

## Use your own project

For a new project use the installed template at
`standards/templates/PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md`. The
software defaults are preselected. Admit the completed project basis
or specify the alternative. Existing projects keep their choices.

Use an existing Product Definition that already selects this exact Method,
or establish it through an authorised adoption. An existing 3.3.5 installation
can stay in place. Do not overwrite its selector, copy the trial definition
over your project or rebind a shared installation. The installer retains
the candidate source in `method.git` for an isolated pin. Keep its source available for
later sync. See MIGRATION.md in the download before changing any pin.

From your project, run the same plan with your real definition filename.
Read the project directory, proposed bootstrap targets and planned Skills.
If correct, run install with the same arguments. Open a fresh host there.
A plan previews the startup blocks. An install reports any changes it
applied and checks the result. Repeat either command on an unchanged
project to verify the installed hosts without rewriting their files. The
helper derives the expected receipt in a temporary folder using the same
package and definition. A matching host can stay in place while you add
the other one. Keep the original receipt digests for independent checks.

For custom layouts use the individual commands in the installed Skills
installation guide. Foreign files, changed installations and incomplete
receipts stop setup. Preserve local edits and reconcile the affected host.
This helper cannot upgrade in place, change host settings or guarantee
discovery.

A pin selects the Method. The marked blocks route startup. The Skills
provide procedures. None grants authority. A broader human mandate leaves
the Executive role limited to coordination. Live Builder dispatch stays
disabled. Read the scenarios to avoid in the role guide before using Builder.

## Check again later

For the same project and prefix, use the manager check and the receipt
digest saved at installation. Substitute your digest for DIGEST and repeat
with `--host claude` and its own digest for Claude.

```sh
"$rc/bin/stdo" bootstrap --definition stdo_trial.json --check
python3.13 -IB "$rc/products/stdo_skills/scripts/manage_skills.py" verify \
  --workspace "$PWD" --host codex --receipt-sha256 DIGEST
```

A missing or mismatched receipt means you have not verified that installation.
Check the definition, prefix and previous receipts before changing anything.

## Issue a governed step

Use this section only if the assignment explicitly requires operator
supervision and receipt verification.
The operator runs this check in its own process, with a private,
stable directory for the admitted record and delivery receipts.
Issuing reserves `.stdo-issued-<receipt>` there before delivering the
packet. A repeat returns `already_issued` and the receipt alone.
Preserve the directory across restarts. A partial marker blocks use.
Reconcile uncertain delivery and issue a fresh admission if an actor
lost the packet. A receipt attests reservation, never comprehension. The JSON request on standard input
comes from the current step. Do not accept the authority record from
that request. The operator owns authentication, active-grant lookup,
authorisation of any effect, isolation and durable recording.

```sh
"$rc/bin/stdo-delivery" --definition "$PWD/stdo_trial.json" \
  --issuer-record "$operator_record" < "$request"
```

The issuer record is an object. Bind `work`, the full resolved definition
path as `project`, `profile` equal to `SDLC_DEFAULTS+EXECUTIVE_BASELINE`
only when admitted, `state` equal to `admitted` and the boolean
`experiment`. Pin `definition`, `method` (manifest), `selection`
(the admitted local basis page), `authority` and `admission` to their
respective SHA-256 digests. Empty inputs are refused. Supply at least
one nonempty pinned input even before implementation exists. The
governing requirement can be that input. Each named `inputs` item is an object with
a verified project-relative `path` and `sha256`. The operator validates the
meaning and applicability of its evidence before invoking the check.
An issuer record proves nothing about its own authenticity.

- Set `step` to `coordinate`, `construct` or `control` and `budget` to
  the available frame bytes after reserving space for all other inputs.
  Send `{"action":"issue","role":"worker"}` for a construction assignment.
  The corresponding roles for coordination and controls are `executive`
  and `builder`. Include the returned packet with the work, evidence,
  limits, grant and return route. For `use` send the same role with
  `action` equal to `use` and the retained `receipt`. Recheck immediately
  before acting. The receipt establishes matching material, never proof
  of comprehension. A changed step needs its own issuance.
- For a completed experiment the issuer binds `baseline`, `requirement`,
  `induction`, `revision`, `assessment` and `observation` in `inputs`.
  Keep baseline and revision in separate files with distinct content. Use JSON objects with exactly
  these fields for the three evidence records. File references below are
  SHA-256 digests of the matching inputs.

  | Record | Fields |
  |---|---|
  | `induction` | `baseline`, `requirement`, `operation` and `counterexample` |
  | `observation` | `revision`, `requirement`, `command`, integer `exit` of zero and identical strings `expected` and `observed` |
  | `assessment` | `revision`, `requirement`, `induction`, `observation`, `verdict` of `satisfied`, `reviewer` and `rationale` |

  Supply nonblank descriptions. The check binds the files and compares
  recorded outputs. The operator verifies execution, the meaning of
  the evidence and the independence of the review. It records the `assessment` value,
  the `assessed` revision digest and the authorised `consumer`. With
  `step` and `action` equal to `choose` the consumer supplies `revision`,
  `choice` (`try`, `keep` or `decline`) and `next_question`. A permitted
  Writer retains the decision on the work record. The operator pins the
  returned digest independently in its own trusted record before exposing
  the decision to the recipient. Resolve the actual selected copy on
  recovery, even if its contents should match the reviewed revision.
- For `resume` or `revert` bind a current grant, the earlier
  `decision_sha256` from the trusted record. For a decision to try the
  revision, both actions require the actual separate `selected` copy in
  `inputs`. A missing, changed or aliased copy holds the action. Preserve
  any later work and reconcile before retrying. Send the action and retained
  `decision`. Verify the returned source at use. Only a matching
  `trial_copy_only` result supports a separately authorised Writer
  making a new copy. Preserve the original. A rollback restores a copy
  from the retained baseline. Neither branch grants release or adoption.

A hold exits with status 2. The issuer supplies no context on refusal.
Only the issuer receipt is written. The check performs no dispatch. Native clients outside
that issuing process remain subject to their own tool permissions.
