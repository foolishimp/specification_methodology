# Using STDO

Start with the Product outcome you need and the evidence that would establish
it. Resolve the exact method and existing work grant, then use the smallest
sufficient work or review path. This guide and the skills route attention;
the selected installed standards and Product-owned authority decide.

This guide belongs to the exact native cut that ships it, which the
[release note](../../../release/release-note.md) names. It includes the
adoptable SDLC default and separate Skills/Purpose Context setup. An existing
Product retains its selected complete method and frame basis until its own
authorized adoption. An existing Product that moves its basis to this release
is measured by `stdo check-references`, repairs its breaches and reads its
notes once under its own work item, and then records its adoption of SPEC_METHOD, Reference binding, in
its Product Definition, at `constitution.stdo.adopted`; from then on, after
editing pages, it runs `stdo record-names --definition <definition> --write`,
then `stdo check-references --definition <definition>`. From another version
line it first sets
`constitution.stdo.selector` to this line by hand, since `adopt` resolves
within the selector's line, and it rewrites each citation of a numbered
anchor of its earlier release, which keeps no alias, to the heading that the
[heading map](HEADING_MAP.md) gives. The release note's
[Moving an existing Product](../../../release/release-note.md#moving-an-existing-product)
gives the order of that work. [New Project](#new-project) is the fixed
bootstrap for a Product explicitly selecting this release.

Use the private candidate's offline kit for installation. The public release
recipe requires a published release and its verified record. For a new pin
[check the project entries](#check-project-startup) before opening the client.

## How to use STDO

**Start in the project with Codex or Claude.** Give the agent a named
outcome, the files or ticket it may work on, a completion check and any
decisions you reserve. Use the [default delivery contexts](../../../standards/SDLC_DEFAULTS.md#delivery-contexts)
on new software work. The standalone Builder runtime is optional.

| What you want | Codex | Claude Code | What you get |
|---|---|---|---|
| Understand the project | `$stdo-help` | `/stdo-help` | A route to the selected Method and project |
| Record a request | `$stdo-ticket` | `/stdo-ticket` | A scoped work record |
| Make a bounded change | `$stdo-work` | `/stdo-work` | A change and its verification under the work grant |
| Coordinate delivery | `$stdo-executive` | `/stdo-executive` | Ownership, sequencing, decisions and follow-up |
| Check progress | `$stdo-status` | `/stdo-status` | Current evidence, gaps and next action |
| Assess a frozen result | `$stdo-review` | `/stdo-review` | Findings against the specified claim |

Use `stdo-context` for scoped governing material after intake. Claude also
has a manual `stdo-refresh` Skill. If the host does not list a Skill, verify the
installation and open the corresponding `SKILL.md` directly.

### Work directly with the native coding agent

For one bounded fix, start here. Codex or Claude uses its own editing and
testing tools with the STDO Skills. The agent can work without Builder,
a supervisor, a model server or an Executive session.

> $stdo-work Fix the empty CSV export in T-123. You may edit the exporter
> and its tests. Run the export tests and show me the result. Leave publishing to me.

For an assessment, give a separate eligible reviewer the exact change,
the acceptance criterion and the evidence. Keep the review read-only.

### Ask an Executive to coordinate

> /stdo-executive Take T-123 through verification. Coordinate the change
> and a separate review. Retain the API. Return the evidence, risks and
> anything that needs my decision. Do not publish.

The human delegates authority for an outcome. The Executive is the role
used by that proxy to coordinate. Establish the mandate and reference
frame, assemble the relevant context, check the proposed action, then
coordinate within the frame. A wider grant cannot add writing, independent
review, approval or worker launch to that role. Use a separately granted
Writer for edits. A handoff can be manual. To resume, name the same ticket
and ask for the last verified result, outstanding effects and next step.

Use a deterministic check when it suffices. Otherwise keep the client's
model unless explicitly configured. Choose effort within that model for
this assignment. Start low for routine work, medium for implementation
and high for complex design. Record why maximum is warranted before using
it. An explicit project constraint governs. Reassess on retries.

### Add Builder when you need recorded controls

Use the separate Builder preview for workspace setup, tickets, graph
inspection and repeatable admission checks. It can reject a missing effort
choice, conflicting settings or a stale assignment in the supported checks.
Its offline exercise uses fixtures. **Live model dispatch is disabled.**
A held step leaves the work unfinished. Inspect the reason and the ticket.
Use an authorised direct handoff for work that fits the native route.
Preserve the hold and record what actually ran. Direct work carries no
Builder enforcement or whole-session spending guarantee.

### Scenarios to avoid

- Do not enable live Builder model dispatch or promise a provider input limit.
- For controlled work start a fresh supported client in the intended, trusted
  project. Do not claim the same controls for old sessions, shell children,
  legacy clients or sessions started elsewhere.
- Do not inherit maximum effort for routine work.
- Keep delegation and provider overrides out of Builder commands, including
  `features.multi_agent`, `--enable`, `agents.*`, `model_provider` and `--oss`.
- Treat prompt fit as a check on that material alone. Later requests, tools,
  retries and context added by the client can consume more.

## Check project startup

A verified Product pin and a current host entry are separate results. With
the selected Product Definition in place, run the following from its folder.
Use its actual filename in place of `stdo_default.json`.

```sh
stdo status --definition stdo_default.json --verify
stdo bootstrap --definition stdo_default.json --dry-run
stdo bootstrap --definition stdo_default.json
stdo bootstrap --definition stdo_default.json --check
```

The third command writes only the targets declared in
`constitution.agent_bootstrap.targets`, relative to `product.source_project`.
For both clients declare `./AGENTS.md` and `./CLAUDE.md`. Inspect the plan first.
The manager copies the common marked block from the verified Method templates.
It preserves text outside the block and refuses malformed markers. Run the
read-only check after creation, adoption or recovery. A zero exit means every
declared block matches. Inspect the returned targets as well. A single declared
host cannot establish coverage of both. A changed or absent block needs repair.
A missing basis needs verification or sync. An interrupted multi-file write
may leave only one file current. Check again before relying on it.

Keep local instructions and role assignments outside the block. Open a fresh
client in the selected project and verify its intended Skill separately.
Installing tools, setting the pin and checking files do not grant an Executive
role or establish that a client has loaded the entry.

## Contents

- [How to use STDO](#how-to-use-stdo)
- [Check project startup](#check-project-startup)
- [The Operating Loop](#the-operating-loop)
- [Keep The Ticket And Context In Step](#keep-the-ticket-and-context-in-step)
- [Coordinate Work And Review](#coordinate-work-and-review)
- [Get Ready To Work](#get-ready-to-work)
- [Install Current Host Bindings](#install-current-host-bindings)
- [Choose And Consume Task Context](#choose-and-consume-task-context)
- [New Project](#new-project)
- [Iterate Requirements](#iterate-requirements)
- [Start Code Development And Testing](#start-code-development-and-testing)
- [Monitor And Help Triage](#monitor-and-help-triage)
- [Read The Installed Documentation](#read-the-installed-documentation)
- [Common Stops](#common-stops)
- [Owning References](#owning-references)

## The Operating Loop

Bind the actual claim before work: incremental QA, bounded repair/work closure,
or a named Product acceptance, qualification or release. A local test result
supports its tested predicate; it does not establish a larger boundary.

New governed software projects start with the
[Executive, Worker and Builder contexts](../../../standards/SDLC_DEFAULTS.md#delivery-contexts).
For a small change the Worker can act directly. For a prototype use
[the experiment cycle](../../../standards/SDLC_DEFAULTS.md#from-a-proof-of-concept-to-the-next-experiment)
on the same work route. Builder execution needs a separately selected
runtime and grant. Keep explicit alternatives on already bound projects.

The [SDLC default](../../../standards/SDLC_DEFAULTS.md) projects existing law:

1. **Work and check.** Use the existing admitted carrier and a sufficient direct
   Writer where the accepted frame basis permits it. Derive the smallest
   adequate falsifier from the requirement and accepted design.
2. **Diagnose a discrepancy.** Use observations to distinguish the causes
   the Supported cause table names; preserve uncertainty when the evidence cannot decide.
3. **Re-enter its owner.** Admit any changed requirement, design, model, outcome
   or territory before dependent work. Reuse the existing carrier when it
   still covers the work; an unrelated finding does not enlarge the grant.
4. **Verify the affected claims.** Reconcile the changed owners, implementation,
   tests and displaced paths. Check the applicability of retained evidence;
   rerun or reassess what the change invalidates.
5. **Continue or close within the grant.** Close only when applicable conditions
   are satisfied, required judgments exist and no active non-closure condition
   remains. Return the exact result and residuals at the activation boundary.

| Supported cause | Next route |
|---|---|
| Defective realisation under adequate unchanged law | Repair the realised surface and verify no upstream drift. |
| Inadequate requirement or design | Re-enter the first inadequate owner; derive downstream work from its admitted change. |
| Inaccurate predictive model | Re-enter its owner with the failed prediction and observation; reassess dependent claims. |
| Insufficient observation | Obtain the missing admissible evidence or retain `indeterminate` and withhold the dependent claim. |

Repeated failure, increasing repair cost or a capability limit calls for the
frame diagnostic order of REFERENCE_FRAME, Diagnostic order:
check frame family, exact subject/basis, actor capability and evidence before
adding variables, joins or frames. The observation does not itself authorize
another code patch or a requirement change.

For a basis adopting the Executive QA cadence of
EXECUTIVE_BASELINE, QA cadence and repair rechecks,
a mechanically decidable repair may close on its failing-before/passing-after
reproduction, declared suite and other applicable conditions. An independent
bounded recheck remains required when the boundary requires or claims
independence, the repair concerns a hard stop or material capture fidelity,
there is no reproducing test, or selected review left coverage incomplete.
Other accepted configurations retain their own conditions. No fresh review,
coordinator, ticket or numeric policy follows merely from making a repair.

A review binds one exact claim, subject, coverage population, exclusions and
stopping condition. Return finite findings and gaps; a later material finding
receives a new bounded disposition. Reviewer severity and causal confidence
are evidence. Product priority, boundary effect and `accept`, `local_repair`,
`re_enter` or `reject` remain the authorized decision owner's responsibility.
The [worked cases](../../../standards/examples/SDLC_DEFAULTS.md) explain these
routes; they are not actual-use evidence.

The [frame-basis template](../../../standards/templates/PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md#sdlc-default-selection)
preselects the flow and Executive profile together for new software work.
An existing Product selects it through
its authorized frame-basis change, binding exact projection identity and the
operative method. Merely finding this guide or installing a skill selects
nothing. Preserve the Product's accepted alternatives, optional profiles,
explicit gates and policy choices. Follow the
[selected review flow](COORDINATED_HANDOFF.md#review-flow-from-the-selected-basis)
against the actual basis; do not import newer law into an older installation.

## Keep The Ticket And Context In Step

The constitutional application belongs to
TICKETS, From carrier to execution,
with generic context/restart owned by ACTIVATION. The selected default frames
project those owners; native Skills apply them. This guide explains their use
and is not the authority that makes them binding.

The ticket record of TICKETS, Ticket records, is the durable
source of truth for its unit of work. After the actor's own named control intake,
resolve the current ticket through the Product Definition and use its admitted
scope, linked sources and evidence to reconstruct the next task. The ticket owns
its work state; governing specifications own meaning and current workspace
evidence decides what has actually happened. An active label is not execution
admission, and a ticket claim cannot overrule contrary evidence.

Keep continuation information in the existing ticket and its linked records:
outcome and scope, basis and grant, closure criteria, current checkpoint,
applicable decisions and owner rulings, observed verification, surviving
obligations, uncertain effects and the next already-authorized action/owner.
Record facts and evidence rather than replacing them with a passing summary.
Use existing fields and qualified links instead of duplicating every source or
log. A Reviewer returns its granted report; the authorized Writer performs any
ticket-state update. Where the selected work law permits a sufficient sprint
entry or run contract, no redundant durable ticket is required.

Context construction, ACTIVATION, Context construction under an envelope,
projects the material needed for the next decision. Use the matching Purpose
Context index and follow deciding source/evidence references when the derived
surface is stale or insufficient. References must be accessible and retain the
consumer's required distinctions; names and hashes alone are not meaning.
Keep irrelevant corpus material out without dropping coupled obligations.
Measure fit before acquisition where the selected envelope declares a context
capacity, naming the measured boundary and unmeasured host inputs. If material
does not fit, refine or sequence the work, use a preserving compression or the
applicable envelope/actor re-entry. Recover clipped windows; do not treat a
saved file or truncated response as complete receipt.

Work state and restart, ACTIVATION, Work state and restart,
require step-produced facts and results to survive the actor. Persist those facts,
decisions, evidence links, residuals and effect uncertainty through the granted
work-record update before returning or handing off. A handoff points to the
current ticket and linked results; it does not become a rival status authority.
The next actor reacquires relevant actual state, checks invalidators and reopens
only affected support. Resolve uncertain effects before a dependent retry.

The actor's account, under ACTIVATION, The workspace and an actor's account,
is disposable. Replacing a context does not reset the workspace, erase valid work
or require replaying the full conversation. Purpose Context supplies reusable
constraints within this cycle; it does not replace the durable work record.

## Coordinate Work And Review

The same skill supports direct work, issuing a bounded activation and receiving
its packet. Choose from the actual frame/grant and task boundary. A sufficient
direct task keeps its ordinary path; invoking a skill adds no actor or ticket.

For a coordinating request, identify the existing admitted carrier and unit:

```text
Use stdo-work to issue W1 from <carrier at exact identity> to a separate Worker.
Keep my coordinating frame and evaluate its return under that contract.
```

The skill follows [Coordinated Skill Handoff](COORDINATED_HANDOFF.md): it binds
exact source references, permissions, result destination and stops, checks
recipient acquisition, then uses the host's supported dispatch mechanism. The
recipient invokes `stdo-work`, validates the packet before subject reads and
executes the ordinary path. The issuer evaluates the closed result and issues
`stdo-review` when the governing boundary requires it. If the host cannot
perform the required dispatch, it returns a prepared, not-dispatched packet.

Begin with the actor's own named control contract, before directory discovery
or other project reads. The [verified section reader](COORDINATED_HANDOFF.md#compact-source-acquisition)
uses the existing manager and explicit store to return compact verification
and named source sections. A strict acquisition requirement also needs a
compatible [host binding](HOST_BINDING.md); the opt-in Claude policy adapter
gates exact native tool calls, while its unmeasured context and approved
programs' internal behavior remain explicit limitations.

Use the host's installed invocation syntax; the packaged Codex prompt uses
`$spec:stdo-work`. In another host, select its installed `stdo-work` skill or
open the exact installed `SKILL.md`. The
[host binding](COORDINATED_HANDOFF.md#host-binding) records the actual context
inheritance, tools and return mechanism; skill names alone establish none of
those properties.

`stdo-status` can obtain permitted read-only evidence through another actor;
`stdo-ticket` can issue a carrier update to its authorized Writer;
`stdo-help` checks existing rulings and routes a material missing question.
These use the same handoff, with their own operation and result boundaries.
For example, a status request cannot silently run a proof or edit a ticket.

## Get Ready To Work

### Prerequisites

The manager and the New Project recipe need one CPython: the version that the
[release note, Distribution](../../../release/release-note.md#distribution)
names. Get it once:

- on macOS, from the python.org installer of that version or with Homebrew,
  `brew install python@<version>`; the system `/usr/bin/python3` is older and
  does not run the manager;
- on Linux, from the distribution's package of that version where it has one,
  or with `uv python install <version>` or `pyenv install <version>`.

Git must also be on the path: `stdo install` fetches the cut with it, and
[New Project](#new-project) and [Monitor And Help Triage](#monitor-and-help-triage)
run it in the Product's directory.

Set `STDO_PYTHON` to that interpreter in the shell that runs the recipe, and
check that it prints the version the release note names; where no such
interpreter is on the path, the block stops first and names it:

```sh
STDO_PYTHON="$(command -v python<version>)"
"${STDO_PYTHON:?python<version> is not on PATH; get CPython <version> as Prerequisites says, from the python.org installer, Homebrew (brew install python@<version>), uv or pyenv}" --version
```

### Existing STDO-Governed Project

Locate the one Product Definition that applies to the requested Product scope.
Directory nesting does not imply governance. Require exactly one applicable
`stdo_<label>.json`.

Start read-only, setting `STDO_DEFINITION` to the actual selected file:

```sh
STDO_DEFINITION='/absolute/path/to/stdo_definition.json'
python3 -B <plugin-root>/scripts/read_basis.py check \
  --stdo <existing-manager> --store <selected-store> \
  --definition "$STDO_DEFINITION"
```

`<plugin-root>` is the root of the `spec` plugin that holds this guide.
`<existing-manager>` and `<selected-store>` are the manager and the store
that hold the selected cut, and `stdo` below is that same manager. For an
install that [New Project](#new-project) made, first run its block that
reaches the install; `<existing-manager>` is then `"$STDO_LAUNCHER"`, which
fixes the store, so leave out `--store <selected-store>`.
Require `"status": "checked"`, as the verification step of
[Product Basis Selection](PRODUCT_BASIS.md#procedure) states; the [compact source reader](COORDINATED_HANDOFF.md#compact-source-acquisition)
prints the verified identities and not the basis's member inventory.

If the selected cut is absent and installation is authorized, synchronize that
exact pinned basis and verify it again:

```sh
stdo sync --definition "$STDO_DEFINITION"
python3 -B <plugin-root>/scripts/read_basis.py check \
  --stdo <existing-manager> --store <selected-store> \
  --definition "$STDO_DEFINITION"
```

`sync` may install bytes. It never follows the moving selector or edits the
Product Definition. The shell command
`stdo status --definition "$STDO_DEFINITION" --verify` reports basis and
install health; it is not a Product-delivery status report.

Before acting, resolve:

1. the Product Definition bootstrap entrypoint, or the frame a packet names
   on an exact basis its assigning authority verified, unless the procedure
   governing the work requires the entrypoint, as the basis's
   SPEC_METHOD, Procedures, does when bootstrapping a project
   or repricing a requirement surface;
2. the Product-owned accepted Project Reference-Frame Basis;
3. current Goals;
4. Intent and Product;
5. only the affected requirements and accepted design;
6. the admitted ticket, sprint entry, or equivalent work carrier; and
7. only the exact owning standard needed for the action.

Acquire the exact owning standard under the basis's ACTIVATION, Acquisition: a
derived surface whose sources are current where one serves the task,
otherwise the owning sections that decide it. Do not bulk-load the
standards corpus. A new LLM should be able to state this
compact basis before it changes anything:

```text
Product definition: <identity and path>
STDO basis: <immutable cut and manifest digest>
Current outcome: <Goal or Product outcome>
Work authority: <carrier and re-entry point>
Role and grant: <actor, operation, subject, write territory>
Proof boundary: <claim and required evidence>
Stop/re-entry conditions: <conditions>
ACTION: <one bounded requested action>
```

The action comes last. The preceding context qualifies the work without
prescribing irrelevant internal procedure.

### Verify The Host's Plugin Copy

Basis verification checks the selected installed method. If the host loads a
separate copy of this plugin, also compare that actual loaded root against
`auxiliary.plugin.members` in the verified installed-release manifest. Check
every managed member's relative path and SHA-256, including both host plugin
manifests and all referenced skill and guidance files. Missing, changed or
unexpected managed files are a mismatch. A matching plugin version string,
name, repository or advertised install location does not establish identity.
Record the host-selected plugin root and the exact manifest used for this
comparison; if the host cannot identify that root, installed-plugin identity
is unresolved. Keep host-managed caches or metadata outside the compared
plugin member tree.

Use [Product Basis Selection](PRODUCT_BASIS.md#read-a-member-from-that-basis)
to resolve the actual method members and anchors before following a skill's
route. Neither a plugin installation nor a skill name changes the Product's
selected method basis.

### Install Current Host Bindings

Obtain an independently selected **STDO Skills release distribution** that
binds the selected cut, and its pinned **Purpose Context** Product. In that
Skills distribution, read `scripts/INSTALLATION.md` for package/host setup and
`GETTING_STARTED.md` for first use. These are distribution-relative paths: an installed native plugin
does not assume a sibling source checkout. In the source repository only,
the corresponding paths begin `stdo_skills/`.

The installer also retains those guides at its receipt-owned workspace
location. Follow that installed `GETTING_STARTED.md` for the selected
independent Product setup, including when a native release contains an older
first-use guide.

The Skills installer binds the selected Product Definition, actual native
method root, manager/store, interpreter and Purpose Context public manifest.
For an install that [New Project](#new-project) made, the manager is the
launcher it writes, `"$STDO_LAUNCHER"`, which fixes the store.
Use its `plan`, then `install` with the same selected inputs for `codex` or
`claude`, retaining the returned receipt path and digest. Its receipt owns
subsequent verification/removal; use that exact installer and receipt. The
independent installation guide provides the complete commands and refusal
conditions. Installing a host adapter neither changes the Product's
constitution nor replaces the selected native workflow text.

The five core bindings enter that verified native plugin. `stdo-context` follows
the independent Purpose Context skill. Current host setup excludes the
retired visual tools.
Current context use needs no Graphify or Lean. Historical combined `setup.py`
and formal-support routes in the historical archive that the release note names are not this installer.
Existing historical installs keep their original receipts and owner tools.
Keep the two companion archives with the same native cut. If moving from
an earlier installation, verify and retain the old receipt before using
its own installer for any authorised removal. Check the new package's
dependency pin before installing into fresh host directories.

### Use The Selected Native Skills

Resolve the plugin from the **verified Product basis**, substituting its exact
URI in this section's commands, in a shell where `stdo` reaches the store that
holds it, as [New Project](#new-project) shows. Preserve the complete release layout and the plugin's relative
references:

```sh
STDO_BASIS_URI='stdo://releases/<selected-immutable-cut>/'
STDO_PLUGIN_ROOT="$(
  stdo resolve "${STDO_BASIS_URI}plugins/spec/.codex-plugin/plugin.json" |
    python3 -c 'import json,pathlib,sys; print(pathlib.Path(json.load(sys.stdin)["path"]).parent.parent)'
)"
```

For explicit native use, load the resolved `skills/stdo-work/SKILL.md` or the
other applicable skill and follow its relative references. This file-loading
route does not require host registration. A selected Claude plugin can be
loaded with `claude --plugin-dir "$STDO_PLUGIN_ROOT"`. Codex discovery bindings
are supplied by the independent Skills installer of
[Install Current Host Bindings](#install-current-host-bindings). A skill name or version
string alone does not establish which bytes the host loaded.

| Outcome needed | Native skill | Claude plugin | Codex Skills binding |
|---|---|---|---|
| Next lawful step or missing binding | `stdo-help` | `/spec:stdo-help` | `$stdo-help` |
| Authorized durable carrier change | `stdo-ticket` | `/spec:stdo-ticket` | `$stdo-ticket` |
| Admitted construction, repair or verification | `stdo-work` | `/spec:stdo-work` | `$stdo-work` |
| Scoped QA or named boundary assessment | `stdo-review` | `/spec:stdo-review` | `$stdo-review` |
| Read-only Product/work status and triage | `stdo-status` | `/spec:stdo-status` | `$stdo-status` |

The native work/review source exposes the adoptable SDLC default.
An older native install retains its original text and basis; a context query
cannot replace those files or establish their deployment. Required acquisition
or isolation constraints still need the declared [host binding](HOST_BINDING.md).

In chat, `stdo status` requests Product/work status through the skill. In a
shell, `stdo status --definition "$STDO_DEFINITION" --verify` checks
installed-basis health.

### Choose And Consume Task Context

After Skills installation, run its actual `stdo-context` provider's `describe`
command with the selected interpreter. For example, using a Codex workspace:

```sh
/absolute/selected/python3 -B /absolute/workspace/.agents/skills/stdo-context/scripts/provider.py describe
```

For Claude the entry is under `.claude/skills/`. Read the returned physical
`skill` path and its references from that Purpose Context Product. Its public
manifest pin comes from the independently selected dependency, not from hashing
an arbitrary replacement. Forward public API arguments through that provider's
`context -- ...` route, following the canonical skill's exact command recipes.

Choose an index by **purpose and exact source**:

| Decision | Purpose and selection |
|---|---|
| Work, incremental QA, causal triage, repair, named boundary or evidence reuse | `sdlc-workflow/1`, selecting the catalog entry that binds the exact native source of the selected cut. Read the returned skill's `references/sdlc-workflow.md`. |
| Pure/local Python realization refactoring under adopted DESIGN_MODULE | `python-pure-refactor/2`, selecting the entry matching the actual released basis and query. Historical entries retain their separate bindings. |

The release-matched index records its actual native manifest and exact source
members. Its semantic target is separate from the caller's operative
constitution and the context/Skills Products' construction basis. The Python
purpose is not coverage for the workflow purpose, and a matching release label
alone does not establish query applicability.

Follow the canonical `indexes` → `bind` → `select` → `consume` → `check` recipe.
Create a query from the actual outcome, task, grant, source selection, adopted
default/profile, finding/repair/review facts and requested boundary. Missing,
null or ill-typed facts remain unknown; example values cannot supply adoption,
authority or a future successful verification. Bind the actual recipient byte
budget and read the complete delivered body before relying on its constraints.

Use an applicable independently selected exact-query assessment when required.
A changed query, including its identity, inherits no verdict. Where existing
authority permits experimental use, an explicit trial binding retains its
uncovered standing; it does not bypass a required assessment. If no matching
index, binding or coverage is available, re-enter the deciding source and retain
the limitation. Source-first independent review derives expectations before
opening candidate-derived indexes or judgments.

Return from context acquisition to the native work/review route with the actual
rules, unresolved facts and source re-entry points. Context coverage does not
prove the repair, close a task or decide release. Changed source, purpose,
facts or default selection requires affected binding/assessment refresh;
retain unrelated evidence whose validity still holds.

### New Project

This is the **fixed release bootstrap** for a new Product that
explicitly selects this release. It installs the exact native method and its
manager and acquires the separate Purpose Context and STDO Skills
distributions. Existing Products use their actual basis and an explicit
migration plan.

Set `STDO_VERSION` to the version of the release to install, as its tag
`specification_methodology/v<release-version>` writes it after `v`: for
version line `<line>`, a candidate is `<line>-rc.<n>` and the release is
`<line>`. The recipe derives every name from it. With nothing installed,
read the version in the title of the
[release note](../../../release/release-note.md) and set it by hand, as
`STDO_VERSION='<release-version>'`. Where the plugin that holds this guide is
at hand, such as in a checkout of the release's tag, its manifest holds the
same version, the `version` of `<plugin-root>/.claude-plugin/plugin.json`,
and this line reads it:

```sh
STDO_VERSION="$("${STDO_PYTHON:?set STDO_PYTHON to the CPython the release note names under Distribution, as Prerequisites says; get it from the python.org installer, Homebrew, uv or pyenv}" -c 'import json, sys; print(json.load(open(sys.argv[1]))["version"])' <plugin-root>/.claude-plugin/plugin.json)"
```

The assets carry that version, and the Python manager spells an RC in PEP 440
form, `<line>rc<n>`. The release ships seven assets: the native manifest, the manager wheel, its
constraints, its offline runtime for macOS arm64 and the CPython of
[Prerequisites](#prerequisites), one archive each for Purpose Context and STDO
Skills, and the cohort record. The following manager recipe selects Git,
macOS arm64 and that CPython, and runs every Python step with
`"$STDO_PYTHON"`. The runtime's and the constraints' names carry that
CPython's tag, which the recipe derives from `"$STDO_PYTHON"`, so another
CPython finds no asset of that name and the download stops. It creates a new explicit environment, store,
launcher and directory for the two companion Products. Other platforms use the
exact constraints with their own compatible wheel acquisition and
verification; the listed runtime does not qualify them.

The recipe runs in a subshell, between `(` and `)`, under `set -eu`: a
failed step stops the recipe and leaves your shell open, and nothing the
recipe sets stays in your shell. Paste it whole into bash or zsh:

```sh
(
set -eu
: "${STDO_PYTHON:?set STDO_PYTHON to the CPython the release note names under Distribution, as Prerequisites says; get it from the python.org installer, Homebrew, uv or pyenv}"
: "${STDO_VERSION:?set STDO_VERSION to the version the release note names in its title, as New Project says}"
STDO_CUT="v$STDO_VERSION"
STDO_WHEEL_VERSION="$(printf '%s\n' "$STDO_VERSION" | sed 's/-rc\./rc/')"
STDO_PYTHON_TAG="$("$STDO_PYTHON" -c 'import sys; print(*sys.version_info[:2], sep="")')"
STDO_ASSETS="https://github.com/foolishimp/specification_methodology/releases/download/specification_methodology%2F$STDO_CUT"
STDO_MANAGER_ENV="$HOME/.local/share/stdo-toolchain-$STDO_VERSION"
STDO_STORE_ROOT="$HOME/.local/share/stdo-store-$STDO_VERSION"
STDO_PRODUCTS_ROOT="$HOME/.local/share/stdo-products-$STDO_VERSION"
if test -e "$STDO_MANAGER_ENV" || test -L "$STDO_MANAGER_ENV" || test -e "$STDO_PRODUCTS_ROOT" || test -L "$STDO_PRODUCTS_ROOT"; then
  echo "$STDO_MANAGER_ENV or $STDO_PRODUCTS_ROOT exists; if an earlier run of this recipe stopped before its end, remove both and run it again" >&2
  exit 1
fi
STDO_DOWNLOAD_DIR="$(mktemp -d)"
curl --fail --location --output "$STDO_DOWNLOAD_DIR/release.json" \
  "https://api.github.com/repos/foolishimp/specification_methodology/releases/tags/specification_methodology%2F$STDO_CUT"
set -- "stdo_toolchain-$STDO_WHEEL_VERSION-py3-none-any.whl" "stdo-$STDO_CUT-manifest.json" \
  "stdo-manager-runtime-$STDO_CUT-macos-arm64-cp$STDO_PYTHON_TAG.zip" \
  "stdo-manager-constraints-$STDO_CUT-python$STDO_PYTHON_TAG.txt" \
  "stdo-purpose-context-$STDO_CUT.zip" "stdo-skills-$STDO_CUT.zip" "cohort-release-$STDO_CUT.json"
for asset in "$@"; do
  curl --fail --location --output "$STDO_DOWNLOAD_DIR/$asset" "$STDO_ASSETS/$asset"
done
"$STDO_PYTHON" - "$STDO_DOWNLOAD_DIR" "specification_methodology/$STDO_CUT" "$@" <<'PYVERIFY'
from pathlib import Path
import hashlib, json, sys
root, tag, names = Path(sys.argv[1]), sys.argv[2], set(sys.argv[3:])
release = json.loads((root / 'release.json').read_bytes())
if release.get('tag_name') != tag or release.get('draft') is not False or release.get('prerelease') is not False:
    raise SystemExit('wrong fixed RC release or publication status')
assets = release.get('assets', [])
if len(assets) != len(names) or {a['name'] for a in assets} != names:
    raise SystemExit('release asset population differs')
for asset in assets:
    raw = (root / asset['name']).read_bytes()
    if len(raw) != asset['size'] or asset.get('digest') != 'sha256:' + hashlib.sha256(raw).hexdigest():
        raise SystemExit('release asset checksum mismatch: ' + asset['name'])
PYVERIFY
"$STDO_PYTHON" -m zipfile -e "$STDO_DOWNLOAD_DIR/stdo-manager-runtime-$STDO_CUT-macos-arm64-cp$STDO_PYTHON_TAG.zip" "$STDO_DOWNLOAD_DIR/runtime"
"$STDO_PYTHON" -m venv "$STDO_MANAGER_ENV"
"$STDO_MANAGER_ENV/bin/python" -m pip install --no-index --find-links "$STDO_DOWNLOAD_DIR/runtime/wheels" --require-hashes --no-deps -r "$STDO_DOWNLOAD_DIR/runtime/requirements-macos-arm64-cp$STDO_PYTHON_TAG.txt"
"$STDO_MANAGER_ENV/bin/python" -m pip check
printf '#!/bin/sh\nexec "%s" --store "%s" "$@"\n' "$STDO_MANAGER_ENV/bin/stdo" "$STDO_STORE_ROOT" > "$STDO_MANAGER_ENV/stdo-launcher"
chmod +x "$STDO_MANAGER_ENV/stdo-launcher"
stdo() { "$STDO_MANAGER_ENV/stdo-launcher" "$@"; }
stdo --version
STDO_MANIFEST="$("$STDO_PYTHON" -c 'import hashlib,sys; print(hashlib.sha256(open(sys.argv[1],"rb").read()).hexdigest())' "$STDO_DOWNLOAD_DIR/stdo-$STDO_CUT-manifest.json")"
stdo install "$STDO_CUT" --repository https://github.com/foolishimp/specification_methodology.git --manifest-sha256 "$STDO_MANIFEST"
stdo verify "$STDO_CUT" --manifest-sha256 "$STDO_MANIFEST"
"$STDO_PYTHON" -m zipfile -e "$STDO_DOWNLOAD_DIR/stdo-purpose-context-$STDO_CUT.zip" "$STDO_PRODUCTS_ROOT"
"$STDO_PYTHON" -m zipfile -e "$STDO_DOWNLOAD_DIR/stdo-skills-$STDO_CUT.zip" "$STDO_PRODUCTS_ROOT"
)
```

A failed download, checksum, dependency installation or exact-cut verification
stops this sequence. The fixed-tag GitHub release API supplies exact asset
SHA-256 and size over verified HTTPS. The cohort record declares the complete
Product membership and dependency graph and binds each companion archive by
its bytes and digest. Its inventories, and the public manifest in the
extracted `purpose_context/`, bind the exact selected bytes; follow the
Skills installation guide before host installation.

A run that finds the manager environment or the companion directory already
there stops before it downloads anything and names both. When an earlier
run stopped before its end, remove both and run the recipe again; the store
keeps a cut that an earlier run installed, and `stdo install` reports it as
already installed. The launcher the recipe writes, `stdo-launcher` in the
manager environment, runs the manager with `--store` set to the recipe's
store, so each command through it uses that store.

Reach the install with the next block: in this shell now, and in each later
shell after setting `STDO_PYTHON` as [Prerequisites](#prerequisites) says and
`STDO_VERSION` as this section says. It sets `STDO_LAUNCHER`, `STDO_CUT`,
`STDO_PRODUCTS_ROOT` and `STDO_MANIFEST`, the digest of the installed cut's
manifest, and defines `stdo` as a shell function that runs the launcher; in
that shell, the function hides any other `stdo` command.

```sh
: "${STDO_PYTHON:?set STDO_PYTHON as Prerequisites says}"
: "${STDO_VERSION:?set STDO_VERSION as New Project says}"
STDO_LAUNCHER="$HOME/.local/share/stdo-toolchain-$STDO_VERSION/stdo-launcher"
STDO_CUT="v$STDO_VERSION"
STDO_PRODUCTS_ROOT="$HOME/.local/share/stdo-products-$STDO_VERSION"
stdo() { "$STDO_LAUNCHER" "$@"; }
STDO_MANIFEST="$(stdo verify "$STDO_CUT" | "$STDO_PYTHON" -c 'import json, sys; r = json.load(sys.stdin); print(r["manifest_sha256"]) if r["valid"] else sys.exit("the installed cut does not verify")')"
```

`"$STDO_LAUNCHER"` is the manager to give the Skills installer as `--stdo`,
and `read_basis.py` as `--stdo` without `--store`.

Each archive holds one Product directory, `purpose_context/` or
`stdo_skills/`, and the two extract side by side. Keep this extracted source
at its selected durable location. Read
`$STDO_PRODUCTS_ROOT/stdo_skills/scripts/INSTALLATION.md` and
`$STDO_PRODUCTS_ROOT/stdo_skills/GETTING_STARTED.md`, then follow the independent
[host binding setup](#install-current-host-bindings) with the actual native
method, manager/store and Purpose Context public pin. No Graphify or Lean
setup is needed for context use. Installation does not adopt this method or
default for an existing Product.

In the installed cut, `standards/README.md` is the method's entry page: it
names every standard and frame. `stdo resolve
"stdo://releases/$STDO_CUT/standards/README.md"` prints where it is.

The Product lives in its own source project directory, an existing
repository or a new one; set `STDO_PRODUCT_DIR` to it. In the same shell,
work from there, make it a Git repository unless it is in one already, then
resolve and copy the Product Definition, Product and
Project Reference-Frame Basis templates from the installed cut. The
definition's bounded context cites the Product page's Product Terms heading,
so that page exists before the first reference check:

```sh
: "${STDO_PRODUCT_DIR:?set STDO_PRODUCT_DIR to the source project directory of the Product}"
mkdir -p "$STDO_PRODUCT_DIR"
cd "$STDO_PRODUCT_DIR"
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || git init
STDO_TEMPLATE_PATH="$(
  stdo resolve \
    "stdo://releases/${STDO_CUT}/standards/templates/PRODUCT_DEFINITION_TEMPLATE.json" |
    "$STDO_PYTHON" -c 'import json, sys; print(json.load(sys.stdin)["path"])'
)"
STDO_PRODUCT_TEMPLATE_PATH="$(
  stdo resolve \
    "stdo://releases/${STDO_CUT}/standards/templates/PRODUCT_TEMPLATE.md" |
    "$STDO_PYTHON" -c 'import json, sys; print(json.load(sys.stdin)["path"])'
)"
STDO_FRAME_TEMPLATE_PATH="$(
  stdo resolve \
    "stdo://releases/${STDO_CUT}/standards/templates/PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md" |
    "$STDO_PYTHON" -c 'import json, sys; print(json.load(sys.stdin)["path"])'
)"

"$STDO_PYTHON" - \
  "$STDO_TEMPLATE_PATH" ./stdo_default.json \
  "$STDO_PRODUCT_TEMPLATE_PATH" ./specification/PRODUCT.md \
  "$STDO_FRAME_TEMPLATE_PATH" ./specification/REFERENCE_FRAME_BASIS.md <<'PY'
import os
import pathlib
import sys
import tempfile

arguments = sys.argv[1:]
if not arguments or len(arguments) % 2:
    raise SystemExit("expected one or more source/target pairs")

pairs = [
    (pathlib.Path(source_name), pathlib.Path(target_name))
    for source_name, target_name in zip(arguments[::2], arguments[1::2])
]
if len({target.absolute() for _, target in pairs}) != len(pairs):
    raise SystemExit("refusing duplicate STDO setup targets")

# Preflight every source and target before creating a directory or file.
prepared = []
for source, target in pairs:
    if not source.is_file():
        raise SystemExit(f"missing STDO setup source: {source}")
    payload = source.read_bytes()
    if target.exists() or target.is_symlink():
        raise SystemExit(
            f"refusing to overwrite existing STDO setup file: {target}"
        )

    ancestor = target.parent
    while not ancestor.exists() and not ancestor.is_symlink():
        ancestor = ancestor.parent
    if not ancestor.is_dir():
        raise SystemExit(f"STDO setup target parent is not a directory: {ancestor}")
    prepared.append((target, payload, (source.stat().st_mode & 0o777) | 0o200))

created_directories = []
staged = []
owned_outputs = {}


def create_parents(parent):
    missing = []
    cursor = parent
    while not cursor.exists():
        missing.append(cursor)
        cursor = cursor.parent
    for directory in reversed(missing):
        try:
            directory.mkdir()
        except FileExistsError:
            if not directory.is_dir():
                raise
        else:
            created_directories.append(directory)


def remember_owned(path, identity=None):
    if identity is None:
        stat = path.stat()
        identity = (stat.st_dev, stat.st_ino)
    owned_outputs.setdefault(path, set()).add(identity)


def remove_if_owned(path):
    identities = owned_outputs.get(path, set())
    try:
        stat = path.stat()
    except FileNotFoundError:
        return
    if (stat.st_dev, stat.st_ino) in identities:
        path.unlink()

try:
    for target, payload, mode in prepared:
        create_parents(target.parent)
        descriptor, stage_name = tempfile.mkstemp(
            dir=target.parent,
            prefix=f".{target.name}.stdo-stage-",
        )
        stage = pathlib.Path(stage_name)
        staged.append(stage)
        os.fchmod(descriptor, mode)
        with os.fdopen(descriptor, "wb") as output:
            output.write(payload)
            output.flush()
            os.fsync(output.fileno())

    # Reserve every final name without overwriting a racing existing file.
    for target, _, _ in prepared:
        descriptor = os.open(
            target,
            os.O_WRONLY | os.O_CREAT | os.O_EXCL,
            0o600,
        )
        os.close(descriptor)
        remember_owned(target)

    # Each replacement is an atomic rename into a name reserved by this run.
    for stage, (target, _, _) in zip(staged.copy(), prepared):
        stat = stage.stat()
        remember_owned(target, (stat.st_dev, stat.st_ino))
        os.replace(stage, target)
        staged.remove(stage)
except BaseException:
    for target in reversed(list(owned_outputs)):
        remove_if_owned(target)
    for stage in staged:
        stage.unlink(missing_ok=True)
    for directory in reversed(created_directories):
        try:
            directory.rmdir()
        except OSError:
            pass
    raise
PY
```

Bind the basis the recipe installed: the cut, its manifest digest, and the
version line's selector, which is `stdo://channels/<line>` for a
candidate `<line>-rc.<n>` and for a release `<line>` alike:

```sh
"$STDO_PYTHON" - ./stdo_default.json "$STDO_CUT" "${STDO_VERSION%%-rc.*}" "$STDO_MANIFEST" <<'PYBASIS'
import json
import sys

path, cut, line, digest = sys.argv[1:]
with open(path, encoding="utf-8") as handle:
    document = json.load(handle)
stdo = document["constitution"]["stdo"]
stdo["selector"] = "stdo://channels/" + line
stdo["basis"] = {"uri": "stdo://releases/" + cut + "/", "manifest_sha256": digest}
with open(path, "w", encoding="utf-8") as handle:
    json.dump(document, handle, indent=2, ensure_ascii=False)
    handle.write("\n")
PYBASIS
```

Use the installed cut's `templates/README.md` to fill the definition over the
existing layout. Bind a real Product-owned reference-frame basis, `WHAT`,
`HOW`, work carriers, and every known Product composition edge. Replace every
placeholder. The release is written once, in `constitution.stdo.basis`;
`$schema` is the schema's identity and stays as copied. A delegated agent may draft a complete provisional basis, but it
must return that exact draft and stop for Product-owner ratification. The
Product owner records and admits acceptance; the drafting agent cannot record,
admit, or infer that acceptance itself. A copied or completed template is not
accepted merely because it exists.

The Product Definition binds the basis. Write every other page of the Product,
from its first, by
[SPEC_METHOD, Citing and checking](../../../standards/SPEC_METHOD.md#citing-and-checking),
which gives two ways to
cite a place: a page of the Product by a relative Markdown link, such as
`[PRODUCT, Product Terms](../PRODUCT.md#product-terms)`, and a standard of the
method in plain words, the member's name and the heading's words as written,
capitals included, such as SPEC_METHOD, Procedures; an element is cited by
its id. A renamed heading keeps its earlier anchor as an alias on the line
directly after it, so no citer changes; `stdo retarget` rewrites the citers
of a moved or renamed page. The template records the Product's adoption of
the rule in `constitution.stdo.adopted`, so a breach fails
`stdo check-references` from the first page.

Before a move, check callers and bring the names record up to date.
After moving a page by hand, keep its original record and preview
`stdo retarget` with the old and new paths. Check callers and the original
targets of the page’s own links. A link can open the wrong file,
especially after a restore. See
[Preview a page move](../../../release/release-note.md#preview-a-page-move)
and [Resolve a held plan](../../../release/release-note.md#resolve-a-held-plan)
for the commands, recovery and limits.

A third-party tool's or library's exact version lives in a package manifest
or in a page that `what.dependencies` locates, such as
`./specification/DEPENDENCIES.md`; other pages name that page, not the
version.

Then verify the basis and preview and install only the marker-owned agent
bootstrap; `status --verify` prints a summary, and `--members` adds each
standard's path and digest:

```sh
stdo sync --definition stdo_default.json
stdo status --definition stdo_default.json --verify
stdo bootstrap --definition stdo_default.json --dry-run
stdo bootstrap --definition stdo_default.json
stdo bootstrap --definition stdo_default.json --check
stdo record-names --definition stdo_default.json --write
stdo check-references --definition stdo_default.json
```

`stdo record-names` writes the names record the check judges a renamed or
removed heading, page or id by. After editing pages, run `stdo record-names
--definition stdo_default.json --write`, then `stdo check-references
--definition stdo_default.json`, repair each breach and read each note
once.

Read the Product Definition and frame-basis template guides from that same
installed cut when completing this release-specific setup. The installed
[frame template](../../../standards/templates/PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md#sdlc-default-selection)
preselects the software configuration. Keep it or record the authorised
alternative. Complete and bind that selection through
the Product's authorized frame basis; copying or installing it does not supply
that owner decision.

## Iterate Requirements

Every feature, bug, failed test, operator finding, scenario failure, or release
concern begins with intake triage. The intake label does not decide where work
starts.

Start with available facts: declared authority and owner routes, complete
relevant Public serialization changes, and accepted-design trace coverage.
Their tools report exact inputs, outputs and explicit unknowns. Judge the
remaining question of meaning or materiality and record that judgment with its
support in the existing work carrier. Reuse it while the question, subject,
basis and supporting premises still apply; a role change alone is no reason to
repeat the classification. The owning rule is SPEC_METHOD, Computed classification and treatment,
under its Change management, in a basis that contains that successor rule.
On an earlier basis, re-enter its owning intake and construction law; this
guide does not adopt a successor.

A helper change that violates an unchanged requirement can be repaired within
its existing grant. Repricing is needed when the selected outcome needs new
governing meaning. Candidate bytes do not make that choice. When the intended
outcome is unclear, keep the owner question explicit and resolve only what
the next action needs.

### Find The First Changed Layer

The table quotes SPEC_METHOD, Change classes, which owns them.

| Change | Change class | Re-entry point |
|---|---|---|
| current bounded work-wave focus changes | `goal_reprice` | Goals |
| directional or scope change | `intent_reprice` | Intent |
| the adopted Product definition or intended end state changes while directional intent stays stable | `product_reprice` | Product |
| constitutional truth changes while project direction stays stable | `requirement_reprice` | Requirements |
| realisation structure changes while active intent and requirement truth stay stable | `design_reframe` | Design |
| local code, configuration or attribute change with no intended constitutional or structural change; it must prove no upstream drift | `realization_refactor` | the realised surface only |

Before substantive execution, establish applicable upstream work authority,
then derive and admit one run-scoped execution contract from the first matching
row. A ticket cannot substitute for missing upstream authority. For work inside
an admitted sprint, the local carrier boundary is that sprint; otherwise it is
the current run.

| Situation | Smallest carrier | New durable ticket? |
|---|---|---|
| no applicable upstream work authority exists | none | no substitute ticket; stop or re-enter |
| an admitted ticket already covers the exact work | derive the run contract from it | no; reuse it |
| no exact admitted ticket covers the work and independent state is needed beyond the local carrier boundary | durable ticket plus run contract | yes, under ticket-state authority |
| no exact admitted ticket covers work that ends inside its admitted sprint | manifest-local iteration entry | no |
| no exact admitted ticket or sprint covers authorized work that ends in this run | intake-drafted run contract | no |

`Ticket-shaped` describes required execution-contract fields; it does not mean
“create a ticket.” Drafting, admission, and execution may occur in the same
invocation. A drafted or rejected contract stops before construction, while an
admitted one does not require another ticket, turn, or approval ceremony.
The admitted result names the Product-bound mechanism and authority, exact
contract identity or digest, decision, and evidence; the drafting model cannot
supply those coordinates by assertion. The contract also names an authorized
Product-bound durable result/evidence surface. Every result, withheld closure,
and residual is recorded there before return; a conversation return alone is
not durable evidence.
An exact owner instruction or admitted grant that already covers the bounded
work is consumed once and cited. Establishing that binding does not require
the owner to repeat the same authorization.
If the run discovers an obligation that needs state beyond the local carrier
boundary, persist it only when the current exact grant already includes the
required ticket-state mutation. Otherwise retain it in the contract's named
durable result/evidence surface or an already-authorized enclosing carrier,
mark closure withheld, and return the re-entry pressure plus an explicit `stdo
ticket` route without invoking it.

The base ticket fields are exactly `id`, `title`, `type`, `ticket_category`,
`status`, `goal`, `change_intent`, `change_class`, `re_entry_point`,
`triaged_at`, `created_at`, and `updated_at`. Execution admission additionally
binds `target_truth`, relevant `superseded_truth`, `closure_law`,
`evaluation_criteria`, `non_closure_conditions`, and `proof_surface`. Record
dependencies where applicable. The Product Definition locates the actual
lanes; `.ai-workspace/tickets/` is only the default.

### Change Requirement Truth

For `requirement_reprice`:

1. confirm that Goals, Intent, and Product still support the requirement;
2. establish the new present-tense requirement version as the sole operative
   truth; supersede or withdraw a published live domain artifact instead of
   silently correcting it in place;
3. give each requirement family `Family`, lifecycle `Status`, and `Category`;
4. state stable obligations and explicit acceptance criteria;
5. provide written testcase or other proof authority;
6. expose lifecycle gaps rather than letting design or code decide them;
7. leave incidental realization choice in design; and
8. re-derive affected design, scenarios, code, and proof.

If the requirement already exists but its structural realization is missing,
re-enter design. If requirements and design are current and code deviated, use
`realization_refactor`. Current code is evidence, not authority.

## Start Code Development And Testing

Raw prompt wording does not authorize implementation. Code work begins when an
admitted work carrier supplies a reconstructable basis:

- selected Product outcome;
- lawful re-entry point and target truth;
- governing requirement and accepted design where required;
- smallest coherent affected relation set;
- exact operation grant, mutation subject, and write territory;
- closure law, evaluation criteria, and non-closure conditions; and
- proof, review, stop, and upstream re-entry conditions.

When the Product adopts the optional Executive baseline profile
(EXECUTIVE_BASELINE), the practical
split is:

| Frame | Owns | Does not gain automatically |
|---|---|---|
| Executive | bounded attention, activation, result consumption, Product-owned priority and boundary effect, disposition, checkpoint, next already-authorized action | implementation, publication, or new decision authority |
| Worker | bounded construction, tests, and self-review under the exact operation grant | acceptance, independent review, or continuation |
| Reviewer | independent evaluation and evidence-bound technical triage for one exact claim | repair, Product priority, disposition, or next activation |

The frame label grants nothing. The Project Reference-Frame Basis binds the
actors, capabilities, authorities, results, scales, cutoff, hard stops, and
invalidation law. One person or agent may occupy different frames across
different claims only when every grant and any claimed independence remain
valid.

Select frames by their applicability conditions. A known false condition omits
that evaluation; a true condition requires its exact result; an unknown
condition remains unresolved until sufficient evidence or judgment resolves
it. A caller's list is not proof that every required owner evaluation was
included. The accepted frame basis may allow a direct Writer to finish a
single-context outcome under an existing exact grant. Use that path when
sufficient. Material dependencies, authority boundaries or context limits can
require Executive coordination; applicable independence can require Reviewer.
Neither is an automatic step for every change. An actor occupying Executive
must enter a separately bound Writer activation before editing files or Git.

### Derive Tests From Authority

```text
work carrier -> intake triage -> re-entry point
             -> requirement/design/module/closure law -> expected result
```

Use proof breadth that matches the claim:

- unit tests prove module-owned law;
- integration tests prove participating boundaries together;
- harnessed sandbox UAT proves a composed Product path deterministically;
- live sandbox UAT crosses the real external worker or service when the claim
  depends on that live boundary; and
- installed-development proof exercises the built or installed Product through
  its declared public path.

Start with the cheapest focused falsifier adequate for the active relation.
Run broader qualification at the candidate boundary or earlier when risk
requires it. Green evidence does not close a claim when it exercised the wrong
subject, fixture, route, authority, or external-boundary substitute.

A delegated Worker returns one exact candidate and evidence, then stops at its
return boundary. Product-owned authority determines required assessment under
the applicable law. Where required, Reviewer returns one closed result and
the authorized consumer applies disposition. A sufficient direct Writer path
records the bounded result without adding a review event.

Closure means all applicable obligations are satisfied, supporting evidence
is valid, required judgments and owner rulings are present, and no active
non-closure condition remains. Review checks those conditions; holding a review
does not close the work. Record state only under the existing mutation grant.
Repair invalidates affected claims and support, while unrelated valid results
remain usable. Candidate qualification, publication and adoption are distinct
outcomes with their own conditions.

## Monitor And Help Triage

Monitoring is read-only unless the user separately authorizes a state change.
Read in this order:

1. verify the selected STDO basis;
2. read current Goals;
3. read authoritative active, backlog, and completed work state;
4. identify the accepted checkpoint and current workspace delta;
5. inspect observed tests, installed/runtime evidence, and exact reviews; and
6. compare claims only when they share the same subject and basis.

Let tools produce identity, declared state, delta and freshness facts; retain
an explicit unknown when the necessary producer or input is absent. Keep
semantic sufficiency as a supported judgment. For continuation, consume the
existing outcome, grant, facts, judgments and owner rulings, then refresh only
changed inputs and affected support. Preserve each owner's original ruling
separately from interpretations. The existing ticket or proof carrier holds
the question, exact subject/basis, supporting evidence, actor/authority,
conclusion, uncertainty and observation that would revise a reusable judgment.

For recovery, distinguish the requested outcome, observed effects and the
effect owner's retry rule. A refusal with no effect may leave work unfinished;
it does not alone justify either completion or repetition. Unknown effects
stay unknown until sufficient evidence resolves them. Suspend or conclude by
recording the actual outcome and any surviving obligation under the existing
grant; do not lose that obligation when a session ends.

Default commands apply only when the Product Definition binds the default
layout. Run them in the Product's directory, in a shell that reaches the
install as [New Project](#new-project) shows:

```sh
stdo status --definition stdo_default.json --verify
"$STDO_PYTHON" -c 'import pathlib, sys; [print(p) for a in sys.argv[1:] for p in sorted(pathlib.Path(a).rglob("*")) if p.is_file()]' .ai-workspace/tickets/active .ai-workspace/tickets/backlog
git status --short --branch
```

A useful status report leads with the Product outcome and includes:

- basis health;
- accepted Product movement since the comparison point;
- active work and dependencies;
- exact proof and review state;
- blockers, residuals, drift, and uncertainty;
- proposed triage or decisions needed; and
- the next already-authorized action.

Do not use prose volume, commit count, test count, or review count as Product
progress by itself.

Reviewer technical triage and Executive delivery priority are distinct. Under
the Executive baseline profile, Reviewer may return technical severity, impact,
confidence, blast radius, workaround, repair complexity, regression risk, and
uncertainty. Executive combines that evidence with the complete Product view
and current release or MVP mandate to assign Product-owned priority,
promotion-boundary effect, disposition, and action. The Project Reference-
Frame Basis owns the concrete scales, cutoff, and non-waivable hard stops. STDO
does not impose a universal P2 release cutoff.

Status may propose a likely change class and re-entry point. It does not
silently create a ticket, widen a release boundary, reprioritize the Product,
or apply disposition.

## Read The Installed Documentation

The [installed reading page](../../../standards/documentation/index.html)
and [reading guide](../../../standards/documentation/README.md) route this
exact native method, default and independent Product setup. Resolve the page
in a shell that reaches the install as [New Project](#new-project) shows:

```sh
stdo resolve "stdo://releases/v$STDO_VERSION/standards/documentation/index.html"
```

[Current host bindings](#install-current-host-bindings) require no visual
tools. Earlier distributions retain their own installation receipts and
coverage. A generated view is explanatory and cannot replace the method owners.

The immutable historical release that the
[release note](../../../release/release-note.md#distribution) names retains its large generated explorers, ABI
example, combined runtime and proof reader. Those payloads are absent from this
native package and retain their original source/results. Acquire that historical
cut only when its original subject and dependencies are intended. A historical
graph, proof or source archive supplies no changed-source qualification.

## Common Stops

| Condition | Response |
|---|---|
| zero or several Product Definitions apply | stop and disambiguate Product scope |
| installed cut or manifest does not verify | stop; never substitute mutable source |
| reference-frame basis is missing or a placeholder | return the missing Product-owned acceptance basis |
| no admitted run-scoped execution contract exists | select the smallest carrier, draft and validate the contract, then continue in the same invocation only if admitted |
| requirement truth is missing | re-enter requirements, not code |
| structural decision is missing | re-enter design |
| code and test disagree | reconcile through governing authority |
| independent review is required (the boundaries TICKETS, Authority, judgment, closure and state names) | stabilise one exact review subject as EVALUATION, Independent assessment Protocol states (frozen before material reference exposure where method qualification requires it; otherwise an immutable identity or an equivalent exact-subject relation sufficient for the claim) and activate Reviewer |
| a finding is adjacent to the current claim | return it as triage input; do not automatically block |
| context source, purpose or query does not match | withhold that index use; follow the exact owning-source route and retain the gap |
| context facts or declared review coverage remain unknown | preserve the unknown and withhold only the dependent claim |
| requested effect exceeds the grant | refuse and return to Product-owned decision authority |

## Owning References

Resolve these from the exact installed basis selected by the Product
Definition:

- SPEC_METHOD: constitutional chain, triage, requirements,
  construction, and proportional delivery (SPEC_METHOD, Bounded execution in this method);
- ACTIVATION: the bounded construction step and proportionality;
- ASSURANCE: testing;
- TICKETS: work carriers, fields, states, execution contract, test
  authority, and projection;
- RELEASE: immutable cuts, qualified transport refs, publication,
  successor identity, and release evidence;
- REFERENCE_FRAME; FOUNDATIONS, Ontology and FOUNDATIONS, Results; and
  ACTIVATION, Context construction under an envelope and ACTIVATION, Step results and disposition: bounded evaluation, acquisition and
  result law;
- `frames/` in the standards tree: frame declarations, each routing to the
  owning sections one task needs and copying none, among them the bootstrap
  frame; the standards' README, Reference frames, indexes them and says
  how an actor adopts one, reads its read-first routes and acquires the rest
  when material; a frame owns no determination; and
- EXECUTIVE_BASELINE: optional Executive, Worker, Reviewer,
  technical-triage, and disposition profile, with its testing frames in
  ASSURANCE.

The Claude host provides a manual-only `refresh` loader for the full exact
owning members of one registry entry. The Codex host resolves and reads those
exact installed members directly; the five daily workflow skills remain
byte-shared. Daily work should read the smallest relevant source surface.
