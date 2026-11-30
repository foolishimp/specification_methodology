# The tenant's full check

`sh build_tenants/typescript/tests/run.sh`, run from the top of the product's folder, runs every check of
the tenant: the compiler, the tests and the compliance checks. It exits with 0 only when all pass. The cases
of REQ-ALG-007 with a real provider of the context run on every full check. Where their inputs cannot be
provided, the check stops; where a group of those cases is skipped or not found, it fails (D262).

## What it needs

- Node.js 24 or later, and pnpm;
- git 2.38 or later, and `ps`;
- python3, which runs the provider and reads the Purpose Context archive;
- the method's release manager, `stdo`, on the PATH, with the method release `v3.3.0-rc.7` installed. If
  it is not, install it with
  `stdo install --manifest-sha256 dd07f9fc03c3ad5cd512df51040cd2fcb0b0f4adb645db1ac1fbce5fab86a1d9 v3.3.0-rc.7`.
  One case sets up a product under `v3.1.0-rc.2`, which set-up installs through `stdo`.

It needs nothing beside the product's folder: no other checkout, no notes and no store at a fixed place.

Until 3.3.0 is published, neither `v3.3.0-rc.7` nor its Purpose Context archive can be fetched: the release
is installed from a private copy of the method's repository, and the archive is named or put in the cache as
under Offline below. The independent assessment of the query is pending, so the check stops until it is
supplied (D265, D266).

## A clean set-up

```
git clone <the product's repository> builder && cd builder
sh build_tenants/typescript/tests/run.sh
```

The first run installs the tenant's packages by its lockfile and fetches one file into the cache (below).

## Offline

Fetch the Purpose Context archive once on a machine with a network, and give it to the check on the machine
without:

```
STDO_CONTEXT_PRODUCTS=<path>/stdo-purpose-context-v3.3.0-rc.7.zip sh build_tenants/typescript/tests/run.sh
```

The check verifies its sha256 and keeps a copy in the cache, so later runs need nothing named. Putting the
archive at `build_tenants/typescript/.cache/context/stdo-purpose-context-v3.3.0-rc.7.zip` does the same. The
tenant's packages must be installed, or in pnpm's store, beforehand.

## What is fetched, and from where

One file, only where it is not named and not in the cache:

| What | From | sha256 |
| --- | --- | --- |
| The Purpose Context archive of STDO 3.3.0 | `https://github.com/foolishimp/specification_methodology/releases/download/specification_methodology%2Fv3.3.0-rc.7/stdo-purpose-context-v3.3.0-rc.7.zip`, where the release publishes it | `57e0b261d338604efc6b763342499c3ac066fd0dab3ba09b96d56c7e01063062` |

Its single root, `purpose_context/`, is the canonical 3.3.0-rc.7 Purpose Context provider, whose
`PUBLIC_MANIFEST.json` has sha256 `71027508d6603b14e354c8d26ee123671315a61976a04cbdf23011020314a1b0`; every
file that manifest lists is verified before the provider is run. The method's public source is
`https://github.com/foolishimp/specification_methodology`, and its releases are at
`https://github.com/foolishimp/specification_methodology/releases`. The cache is
`build_tenants/typescript/.cache/context`, or `STDO_CONTEXT_CACHE`; git ignores it.

The query and its independent assessment are held with the tests, in `fixtures/context`, with their
provenance.

## Naming other inputs

- `STDO_CONTEXT_PROVIDER`: the path of a provider's `context.py`. Accepted are the canonical 3.3.0-rc.7
  provider and the 3.3.0-rc.7 source provider, `purpose_context/` of the method's source at the commit that
  built its index and archive, whose `PUBLIC_MANIFEST.json` has sha256
  `31867d22c0ba2ecb130651cbe82336b06fa6aa17a4be7f0e7d4ed5cb60637e76`.
- `STDO_CONTEXT_TRIAL`: a folder holding `hello/query.json` and `hello/assessment.json` with the sha256 of
  those in `fixtures/context`.
- `STDO_CONTEXT_PRODUCTS`: a copy of the Purpose Context archive, as above. Named with
  `STDO_CONTEXT_PROVIDER`, the provider named is used, and the archive is still verified and kept in the cache.

An input named that is missing or not valid stops the check before any test, with a line beginning
`context inputs:` that names it and how to supply it. No default stands in for it, and nothing is fetched.

## How to see that the real-provider cases ran

The check prints, before the tests:

```
run.sh: the real-provider cases use the canonical 3.3.0-rc.7 provider the Purpose Context archive ships, from …; the trial the tests' own, …; the method release stdo://releases/v3.3.0-rc.7/, verified by stdo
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
