# The tenant's full check

`sh build_tenants/typescript/tests/run.sh`, run from the top of the product's folder, runs every check of
the tenant: the compiler, the tests and the compliance checks. It exits with 0 only when all pass. The cases
of REQ-ALG-007 with a real provider of the context run on every full check. Where their inputs cannot be
provided, the check stops; where a group of those cases is skipped or not found, it fails (D262).

## What it needs

- Node.js 24 or later, and pnpm;
- git 2.38 or later, and `ps`;
- python3, which runs the provider and reads the Products ZIP;
- the method's release manager, `stdo`, on the PATH, with the method release `v3.1.0-rc.3` installed. If
  it is not, install it with
  `stdo install --manifest-sha256 2b3a7391dfb731219e64240199fe2e1b2736b9d5a44d030602fe7f07dd6c7a9a v3.1.0-rc.3`.
  One case sets up a product under `v3.1.0-rc.2`, which set-up installs through `stdo`.

It needs nothing beside the product's folder: no other checkout, no notes and no store at a fixed place.

## A clean set-up

```
git clone <the product's repository> builder && cd builder
sh build_tenants/typescript/tests/run.sh
```

The first run installs the tenant's packages by its lockfile and fetches one file into the cache (below).

## Offline

Fetch the Products ZIP once on a machine with a network, and give it to the check on the machine without:

```
STDO_CONTEXT_PRODUCTS=<path>/stdo-products-v3.1.0-rc.3.zip sh build_tenants/typescript/tests/run.sh
```

The check verifies its sha256 and keeps a copy in the cache, so later runs need nothing named. Putting the
ZIP at `build_tenants/typescript/.cache/context/stdo-products-v3.1.0-rc.3.zip` does the same. The tenant's
packages must be installed, or in pnpm's store, beforehand.

## What is fetched, and from where

One file, only where it is not named and not in the cache:

| What | From | sha256 |
| --- | --- | --- |
| The Products ZIP of STDO 3.1.0 RC3 | `https://github.com/foolishimp/specification_methodology/releases/download/specification_methodology/v3.1.0-rc.3/stdo-products-v3.1.0-rc.3.zip` | `0975b05589c951c2c1aec08222e0d3ef655bd3fdbf254e71a2df315e2bd70669` |

Its `purpose_context/` is the canonical RC3 Purpose Context provider, whose `PUBLIC_MANIFEST.json` has
sha256 `5a9ecd765558932dd7c7768ffe6690b0c1b7d5466c1b5d668db8d97a816e8e5e`; every file that manifest lists
is verified before the provider is run. The method's public source is
`https://github.com/foolishimp/specification_methodology`, and its releases are at
`https://github.com/foolishimp/specification_methodology/releases`. The cache is
`build_tenants/typescript/.cache/context`, or `STDO_CONTEXT_CACHE`; git ignores it.

The query and its independent assessment are held with the tests, in `fixtures/context`, with their
provenance.

## Naming other inputs

- `STDO_CONTEXT_PROVIDER`: the path of a provider's `context.py`. Accepted are the canonical RC3 provider
  and the RC3 source provider, `purpose_context/` of the method's source at RC3, whose `PUBLIC_MANIFEST.json`
  has sha256 `c2bd656bed1d279257379f8673bd3c93b8236c510e928f8f50a229ecf09b1e6d`.
- `STDO_CONTEXT_TRIAL`: a folder holding `hello/query.json` and `hello/assessment.json` with the sha256 of
  those in `fixtures/context`.
- `STDO_CONTEXT_PRODUCTS`: a copy of the Products ZIP, as above. Named with `STDO_CONTEXT_PROVIDER`, the
  provider named is used, and the ZIP is still verified and kept in the cache.

An input named that is missing or not valid stops the check before any test, with a line beginning
`context inputs:` that names it and how to supply it. No default stands in for it, and nothing is fetched.

## How to see that the real-provider cases ran

The check prints, before the tests:

```
run.sh: the real-provider cases use the canonical RC3 provider the Products ZIP ships, from …; the trial the tests' own, …; the method release stdo://releases/v3.1.0-rc.3/, verified by stdo
```

and, after the cuts' tests, their count apart, by group:

```
run.sh: the real-provider cases of tests/context_provider.scenario.test.ts: 17 passed, 0 skipped or not run, 0 failed; by group: …
```

Where that line gives any case skipped, not run or failed, or a group with none passed, the check exits
with 1.

## The baseline

The qualification of a context compares the time and input tokens to a session's first task-specific read
or test with the brief of STDO Builder 3.2.1, the release before the context, whose `manifest.json` has
sha256 `a187628f4fd925c7d6b1e3ee7d445ef155dcbcc579cfd64144e2e7e001bf5f35`. It needs real agent sessions, and
no test of the suite makes it.
