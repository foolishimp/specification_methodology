# STDO 4.0.0-beta.4

[Download and try the development beta](betas/README.md) or start with
the [Lean interface](betas/4.0.0-beta.4/INTERFACE.md). The [beta installer](betas/4.0.0-beta.4/installer/README.md)
can keep 3.3.6 and beta.4 in one store. Each project selects its own
Method. The installation instructions below apply to the stable release.

## STDO 3.3.6

[Download the release](https://github.com/foolishimp/specification_methodology/releases/tag/specification_methodology/v3.3.6) · [Install](releases/3.3.6/RELEASE.md#install-from-a-published-download) · [Try the greeting](releases/3.3.6/START.md#open-a-fresh-client-in-the-example-folder) · [Migrate a project](releases/3.3.6/MIGRATION.md)

Use [STDO Skills](stdo_skills/GETTING_STARTED.md#how-to-use-stdo) with
Codex or Claude Code. For a bounded change, give the agent an outcome,
a work boundary and a completion check. Use the [Executive](releases/3.3.6/ENGAGEMENT.md)
when the work needs coordination or independent handoffs.
The human grants permission. The assigned role limits which actions it permits.

## Install the stable release

The offline runtime targets macOS arm64 and CPython 3.13. Download the
seven release files into one folder. In a separate full Git checkout
with tags, select the source identified by the Skills tag.

```sh
git checkout --detach stdo_skills/v3.3.6
```

Follow the [installation guide](releases/3.3.6/RELEASE.md#install-from-a-published-download)
to verify the files, install into a new prefix and set up a disposable
project. Existing projects keep their selected Method until adoption.

The optional [Builder preview](releases/3.3.6/BUILDER.md) is separate.
Live model dispatch is disabled. Review the [operating limits](releases/3.3.6/LIMITS.md)
before relying on those controls.
