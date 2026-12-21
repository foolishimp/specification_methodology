# STDO 3.3.3

STDO supplies rules for the software development lifecycle. This cut
pairs the Method and manager with Purpose Context and STDO Skills.

**Preview every page move.** The manager now holds the entire plan when
the destination is ambiguous. An ordinary move needs a current names
record and no receipt. If a restore erased an uncommitted edit, the
manager can follow the original committed link even when you intended
another destination. Compare the paths before writing. See the
[release note](specification_methodology/v3/build_tenants/common/release/release-note.md)
and the [migration guide](releases/3.3.3/MIGRATION.md).

## Install the selected release

Use the [3.3.3 release](https://github.com/foolishimp/specification_methodology/releases/tag/specification_methodology%2Fv3.3.3)
once published. The [release contract](releases/3.3.3/RELEASE.md) lists
the seven assets. The offline manager runtime targets macOS arm64 with
CPython 3.13. Follow [New Project](specification_methodology/v3/build_tenants/common/plugins/spec/references/GETTING_STARTED.md#new-project)
for installation and verification.

1. Set `STDO_PYTHON` and `STDO_VERSION` in the shell that will run the recipe.

   ```sh
   STDO_PYTHON="$(command -v python3.13)"
   "$STDO_PYTHON" --version
   STDO_VERSION='3.3.3'
   ```

2. Paste the manager recipe of New Project whole into bash or zsh. It
   downloads the seven assets, checks each against the release's size and
   SHA-256, installs the manager in its own environment, installs and
   verifies the native cut in its own store, and extracts Purpose Context and
   STDO Skills side by side.
3. The recipe runs in a subshell, so nothing it sets stays in your shell.
   Reach the install by pasting the block that follows the recipe in New
   Project, whole, as that page shows it: in this shell now, and in each
   later shell after setting `STDO_PYTHON` and `STDO_VERSION` as in step 1. That block
   sets `STDO_PRODUCTS_ROOT`, the directory
   the two archives are extracted into, and `STDO_LAUNCHER`, the manager to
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

Read [DEVELOPMENT.md](DEVELOPMENT.md) before working on source. An
existing [3.3.2 installation](releases/3.3.2/RELEASE.md) retains its
original instructions. The [3.1.0-rc.3 release](releases/3.1.0-rc.3/RELEASE.md)
records the earlier six-Product distribution. Its retired visual and
mechanical tools have no current root entry points. The
[historical five-Product descriptor](stack_release.json) also retains
its original scope.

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

See [the 3.2.1 release note](releases/3.2.1/RELEASE.md) for its exact
scope and [the history](history.html) for the path to 3.2.0.
