# STDO 3.3.4

STDO 3.3.4 pairs a method for software development and its manager
with Purpose Context and STDO Skills.

**Already moved the page?** If the names record was current before
the move, keep it. Preview the repair from the Product root with
`stdo retarget --definition FILE OLD NEW`. Use your definition filename
and the original and new paths. Check the proposed edits, then repeat
with `--write`. Open the links to the page and those inside it. Even a
link to the wrong file can pass a reference check.

An unchanged copy in another folder cannot block a clear move just
because the two pages are identical. Conflicting targets still
stop the whole repair. Resolve any merge conflicts in the Product first,
even unrelated ones. Changing the list of links under a heading while
staging a move or moving two pages together can also stop the repair.
Check both destinations before correcting the links by hand.

Save your edits before restoring files. A partial
restore can erase the only trace of your intended destination.

See the
[release note](specification_methodology/v3/build_tenants/common/release/release-note.md)
and [worked migration examples](releases/3.3.4/MIGRATION.md).

## Install the selected release

Download the [3.3.4 release](https://github.com/foolishimp/specification_methodology/releases/tag/specification_methodology%2Fv3.3.4)
when available. The [release contract](releases/3.3.4/RELEASE.md) lists
the seven assets. The offline manager runtime targets macOS arm64 with
CPython 3.13. Follow [New Project](specification_methodology/v3/build_tenants/common/plugins/spec/references/GETTING_STARTED.md#new-project)
for installation and verification.

1. Set `STDO_PYTHON` and `STDO_VERSION` in the shell that will run the recipe.

   ```sh
   STDO_PYTHON="$(command -v python3.13)"
   "$STDO_PYTHON" --version
   STDO_VERSION='3.3.4'
   ```

2. Paste the manager recipe of New Project whole into bash or zsh. It
   downloads the seven assets, checks each against the release's size and
   SHA-256, installs the manager in its own environment, installs and
   verifies the native cut in its own store, and extracts Purpose Context and
   STDO Skills side by side.
3. The recipe runs in a subshell, so nothing it sets stays in your shell.
   Paste the next block in New Project to use the installation. Repeat step 1
   and that block in each new shell. It sets `STDO_PRODUCTS_ROOT`, the directory
   containing both archives’ contents, and `STDO_LAUNCHER`, the manager to
   give the Skills installer. Then read
   `$STDO_PRODUCTS_ROOT/stdo_skills/scripts/INSTALLATION.md` and
   `$STDO_PRODUCTS_ROOT/stdo_skills/GETTING_STARTED.md`, and follow the
   [host binding setup](specification_methodology/v3/build_tenants/common/plugins/spec/references/GETTING_STARTED.md#install-current-host-bindings).

Use [the selected native skills](specification_methodology/v3/build_tenants/common/plugins/spec/references/GETTING_STARTED.md#use-the-selected-native-skills)
from that verified installation. The repository's Claude marketplace
continues to refer to the v2 source plugin. Existing Products keep
their current basis until their own adoption decision. See
[Moving an existing Product](specification_methodology/v3/build_tenants/common/release/release-note.md#moving-an-existing-product).

## Source and earlier releases

Read [DEVELOPMENT.md](DEVELOPMENT.md) before working on source. For
[3.3.3](releases/3.3.3/RELEASE.md) or [3.3.2](releases/3.3.2/RELEASE.md),
use the instructions for that exact release. The [3.1.0-rc.3 release](releases/3.1.0-rc.3/RELEASE.md)
records the earlier six-Product distribution. Its retired visual and
mechanical tools have no current root entry points. The
[historical five-Product descriptor](stack_release.json) also retains
its original scope.

## Earlier STDO Builder kit 3.2.1, with the 3.1.0-rc.3 standards

Builder is separate from the 3.3.4 release. The following instructions apply to the older kit.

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

See [the 3.2.1 release note](releases/3.2.1/RELEASE.md) for its exact
scope and [the history](history.html) for the path to 3.2.0.
