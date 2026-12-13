# STDO

## STDO 3.3.0: the method, Purpose Context and STDO Skills

STDO supplies rules for the software development lifecycle. This release is
the selected cohort. Exact cut: **3.3.0-rc.31**; public version line: **3.3.0**. The
[exact release](https://github.com/foolishimp/specification_methodology/releases/tag/specification_methodology%2Fv3.3.0-rc.31)
ships seven assets: the native manifest, the manager wheel, its constraints,
its offline runtime for macOS arm64 and CPython 3.13, one archive each for
Purpose Context and STDO Skills, and the cohort record. The
[release note](specification_methodology/v3/build_tenants/common/release/release-note.md)
says what 3.3 changes for a consumer. The [release scope](releases/3.3.0-rc.31/RELEASE.md)
and [migration guide](releases/3.3.0-rc.31/MIGRATION.md) describe the cut and
how an existing Product moves to it.

The install recipe selects macOS arm64 and CPython 3.13, the platform of the
offline runtime. Other platforms are not qualified for this cut; New Project
says they use the exact constraints with their own compatible wheel
acquisition and verification. Install it as [Using STDO, New Project](specification_methodology/v3/build_tenants/common/plugins/spec/references/GETTING_STARTED.md#new-project)
says:

1. Get CPython 3.13, the version the release note names under
   [Distribution](specification_methodology/v3/build_tenants/common/release/release-note.md#distribution),
   as [Prerequisites](specification_methodology/v3/build_tenants/common/plugins/spec/references/GETTING_STARTED.md#prerequisites)
   says, and set `STDO_PYTHON` to it in the shell that runs the recipe:

   ```sh
   STDO_PYTHON="$(command -v python3.13)"
   "${STDO_PYTHON:?python3.13 is not on PATH; get CPython 3.13 as Prerequisites says, from the python.org installer, Homebrew (brew install python@3.13), uv or pyenv}" --version
   ```

2. Set `STDO_VERSION` to the version in the title of the release note, as
   `STDO_VERSION='<release-version>'`.
3. Paste the manager recipe of New Project whole into bash or zsh. It
   downloads the seven assets, checks each against the release's size and
   SHA-256, installs the manager in its own environment, installs and
   verifies the native cut in its own store, and extracts Purpose Context and
   STDO Skills side by side.
4. The recipe runs in a subshell, so nothing it sets stays in your shell.
   Reach the install by pasting the block that follows the recipe in New
   Project, whole, as that page shows it: in this shell now, and in each
   later shell after setting `STDO_PYTHON` and `STDO_VERSION` as in steps 1
   and 2. Among others, that block sets `STDO_PRODUCTS_ROOT`, the directory
   the two archives are extracted into, and `STDO_LAUNCHER`, the manager to
   give the Skills installer. Then read
   `$STDO_PRODUCTS_ROOT/stdo_skills/scripts/INSTALLATION.md` and
   `$STDO_PRODUCTS_ROOT/stdo_skills/GETTING_STARTED.md`, and follow the
   [host binding setup](specification_methodology/v3/build_tenants/common/plugins/spec/references/GETTING_STARTED.md#install-current-host-bindings).

This repository's Claude plugin marketplace, `.claude-plugin/marketplace.json`,
offers the `spec` plugin of the v2 source line, not this release's, which is in
this release's installed native cut;
[Use The Selected Native Skills](specification_methodology/v3/build_tenants/common/plugins/spec/references/GETTING_STARTED.md#use-the-selected-native-skills)
resolves and loads it there.

An existing Product keeps its basis until its own adoption. The release
note's [Moving an existing Product](specification_methodology/v3/build_tenants/common/release/release-note.md#moving-an-existing-product)
gives the order of that work.

## STDO Builder kit 3.2.1, with the 3.1.0-rc.3 standards

STDO 3.2 is one release of two parts: the STDO standards, and STDO Builder, a
framework that builds a product to its specification under those standards.
Exact cut: **3.2.1**. Release 3.2.0 was reviewed in full and the verdict was no:
do not use it on real work.

Download `stdo-3.2.1.tar.gz` from the
[3.2.1 release](https://github.com/foolishimp/specification_methodology/releases/tag/stdo%2Fv3.2.1),
unpack it, run `sh stdo-3.2.1/install.sh <folder>` and put `<folder>/bin` on your
PATH. Then start with `builder/GETTING_STARTED.md` in the unpacked folder.

Builder's source is in [builder/](builder/README.md): its intent, product
definition, requirements, design, tests and code.

The standards in 3.2.1 are release 3.1.0-rc.3, the exact cut of the public 3.1.0
line. The rest of this page describes the 3.1 standards and their companion
Products. The [release note](releases/3.2.1/RELEASE.md) says what 3.2.1 repairs
and what it does not. [The history](history.html) says how STDO came to 3.2.0
and is not yet brought up to this release.

## The standards: STDO 3.1

STDO supplies rules for the software development lifecycle. Version 3.1 brings
Purpose Context, default QA and causal triage, and ticket-based context continuity
together in an explicit six-Product release. Exact cut: **3.1.0-rc.3**; public
version line: **3.1.0**.

Start with `builder/GETTING_STARTED.md` in the unpacked 3.2.1 folder, as the
section above says. The [release scope](releases/3.1.0-rc.3/RELEASE.md)
and [migration guide](releases/3.1.0-rc.3/MIGRATION.md) describe the changed Product
boundaries. The [exact release](https://github.com/foolishimp/specification_methodology/releases/tag/specification_methodology%2Fv3.1.0-rc.3)
provides the native manifest, manager, companion Products and cohort inventory.

| Product | Responsibility |
|---|---|
| [Specification Methodology](specification_methodology/v3/README.md) | SDLC rules, native workflows and default reference frames |
| [Purpose Context](purpose_context/README.md) | Reusable indexes over exact sources and purpose-specific context construction |
| [STDO Skills](stdo_skills/README.md) | Codex/Claude adapters that consume Purpose Context and preserve native workflow ownership |
| [Representation Tools](a_c/README.md) | Source-linked visual generation and exploration; stable namespace remains `a_c` |
| [STDO Representation](stdo_representation/README.md) | Visual documentation of selected STDO sources with declared coverage and residuals |
| [STDO Builder](builder/README.md) | New in 3.2: builds a product to its specification under the standards, by governed LLM agent sessions |
| [Axiom Indexer](axiom_indexer/README.md) | Retained conversion, validation and visual projection |

The [SDLC default](specification_methodology/v3/build_tenants/common/standards/SDLC_DEFAULTS.md)
connects work → QA → causal triage → appropriate owner re-entry → verification →
continue or close. Incremental QA and a named acceptance/release boundary have
different claims and exit conditions. Recurring bugs can require requirements,
design, model or observation repair rather than another implementation patch.

The ticket is the durable reference for its unit of work. Construct task context
from that current record and its linked governing sources and evidence; record
results and the next authorized step there. [TICKETS](specification_methodology/v3/build_tenants/common/standards/TICKETS.md#from-carrier-to-execution)
owns application through the work carrier; [ACTIVATION](specification_methodology/v3/build_tenants/common/standards/ACTIVATION.md#context-construction-under-an-envelope)
owns context construction and restart. Default frames project those owners,
Skills apply them, and guides explain their use.

| Purpose | 3.1.0-rc.3 release index | Native source |
|---|---|---|
| Pure/local Python 3.12 refactoring | `stdo-3.1.0-rc.3-python-pure-refactor-v2` | Exact native 3.1.0-rc.3 |
| Work, QA, triage, repair verification, boundaries and evidence reuse | `stdo-3.1.0-rc.3-sdlc-workflow-v1` | Exact native 3.1.0-rc.3 |

Both indexes bind `stdo://releases/v3.1.0-rc.3/`, manifest
`2b3a7391dfb731219e64240199fe2e1b2736b9d5a44d030602fe7f07dd6c7a9a`.
Assessment applies to exact sources, purpose and caller facts. Unknown facts
remain unknown. Context coverage does not establish successful code, repair,
automatic host pickup or release acceptance. The complete installed constitution
and the current ticket remain governing references.

The companion bundle exposes Purpose Context and Skills as separate Products.
Visual documentation is optional for context use. Lean and the retired
registry/formal/context routes are outside the current delivery. Historical
indexes and releases remain exact historical subjects; they are not relabelled.
Existing Product construction bases and consumer installations are unchanged by
publication. The 3.0.4 construction basis does not select the indexed corpus.

For source work, read [DEVELOPMENT.md](DEVELOPMENT.md), select a Product Definition
and follow its local AGENTS.md. This repository holds seven Products, each with
its own Product Definition, a file of kind `stdo.product-definition` at its
source root: Specification Methodology, which has two, one for each source
version line, `specification_methodology/v2` and `specification_methodology/v3`;
Purpose Context; STDO Skills; Representation Tools (`a_c`); STDO Representation;
Axiom Indexer; and STDO Builder. The repository root is not a Product. The
selected cohort ships three of them: Specification Methodology, Purpose Context
and STDO Skills. [DEVELOPMENT_PRODUCTS.json](DEVELOPMENT_PRODUCTS.json) navigates
six, all but STDO Builder. The [historical five-Product descriptor](stack_release.json)
remains preserved and is not the 3.1 distribution contract.
