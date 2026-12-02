# STDO Builder

STDO Builder builds a product to its specification. You write what you want in
the product's specification, or ask for a change in a ticket. Builder runs LLM
agent sessions step by step over one workspace, checks and judges each step,
asks you where the decision is yours, and merges the work when it is done. It
keeps one event log of what it did. Each ticket is built in the product's own
folder, on a branch of its own.

It is released as part of STDO, together with the STDO standards of the same
release, which it is governed by and gives to the products it builds. An
earlier release was reviewed in full and the verdict was no: do not use it on
real work. The release notes on the releases page name it.

## Get it

1. Download `stdo-<version>.tar.gz` from the STDO release of that version on
   the [releases page](https://github.com/foolishimp/specification_methodology/releases)
   and unpack it.
2. Run `sh stdo-<version>/install.sh <folder>` and put `<folder>/bin` on your PATH.
3. Follow [the getting-started guide](build_tenants/typescript/packaging/GETTING_STARTED.md).

It needs Node.js at the least version `engines` gives in the tenant's
[package manifest](build_tenants/typescript/package.json), git at the least version that the
[parameters](specification/requirements/PARAMETERS.md) state, the program `ps`, python3,
the method's release manager `stdo` first on the PATH and bound to the store
that holds the product's method release, and an LLM agent command (Claude Code
by default). The [install page](build_tenants/typescript/packaging/INSTALL.md)
and the [instructions for users](build_tenants/typescript/packaging/INSTRUCTIONS.md)
have the detail.

## Read it

- [The intent](specification/INTENT.md): what is built and why.
- [The product definition](specification/PRODUCT.md): what the product is.
- [The requirements](specification/requirements/): what it must do.
- [The design](build_tenants/typescript/design/), the tests and the code are
  under [build_tenants/typescript/](build_tenants/typescript/).

The product is defined by [stdo_builder.json](stdo_builder.json), which selects
the method release it is built under.

## Build it from source

In `build_tenants/typescript/`: `pnpm install`, then `pnpm check` runs the type
check, the tests and the compliance check. `pnpm release <version>` cuts a
release folder.

## Not in this release

The MCP tools interface, the service with an API, a workspace reached through a
service, and several tickets at once are not built. Builder finds the standards
through the method's release manager, `stdo`.
