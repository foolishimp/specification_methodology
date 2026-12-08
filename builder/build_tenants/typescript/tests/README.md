# The tenant's full check

`sh build_tenants/typescript/tests/run.sh`, run from the top of the product's folder, runs every check of
the tenant: the compiler, the tests and the compliance checks. It exits with 0 only when all pass. The cases
of REQ-ALG-007 with a real provider of the context run on every full check. Where their inputs cannot be
provided, the check stops; where a group of those cases is skipped or not found, it fails (D262). While the
product is bound to a pre-release of the method and no assessment of the query is accepted, those cases are
reported by name as not run, and the check's result rests on the others (D289).

## What it needs

- Node.js at the version `engines` in `package.json` gives, or later, and pnpm;
- git at the version the product needs, `GIT_NEEDED` in `src/flows/workspace.ts`, or later, and `ps`;
- python3, which runs the provider and reads the Purpose Context archive;
- the method's release manager, `stdo`, on the PATH, with the method release the library binds installed:
  `binding.method_release` in the tenant's `package.json`, the one place that names it (D271). If it is not,
  install it with `stdo install --manifest-sha256 <manifest> <cut>`, the manifest and the cut as that
  binding gives them. Some cases set up a product under a second release, `binding.tests.other_release`,
  which set-up installs through `stdo`.

It needs nothing beside the product's folder: no other checkout, no notes and no store at a fixed place.

Until the method release the library binds is published, neither it nor its Purpose Context archive can be
fetched: the release is installed from a private copy of the method's repository, and the archive is named
or put in the cache as [Offline](#offline) says. No independent assessment of the query is accepted yet: on a
pre-release, the real-provider cases are reported not run; on any other binding, the check stops until one is
(D265, D266, D289).

## A clean set-up

```
git clone <the product's repository> builder && cd builder
sh build_tenants/typescript/tests/run.sh
```

The first run installs the tenant's packages by its lockfile and fetches one file into the cache (see "What is fetched, and from where").

## Offline

Fetch the Purpose Context archive once on a machine with a network, and give it to the check on the machine
without:

```
STDO_CONTEXT_PRODUCTS=<path>/<archive> sh build_tenants/typescript/tests/run.sh
```

where `<archive>` is the name `binding.context.archive` of the tenant's `package.json` gives. The check
verifies its sha256 and keeps a copy in the cache, so later runs need nothing named. Putting the archive
under that name in `build_tenants/typescript/.cache/context/` does the same. The tenant's packages must be
installed, or in pnpm's store, beforehand.

## What is fetched, and from where

One file, only where it is not named and not in the cache: the Purpose Context archive the method release
ships, from the place where the release publishes it. Its name, that place and its sha256 are
`binding.context.archive` of the tenant's `package.json` (D271).

Its single root, `purpose_context/`, is the canonical Purpose Context provider, whose `PUBLIC_MANIFEST.json`
has the sha256 `binding.context.providers.canonical` gives; every file that manifest lists is verified
before the provider is run. The method's public source is
`https://github.com/foolishimp/specification_methodology`, and its releases are at
`https://github.com/foolishimp/specification_methodology/releases`. The cache is
`build_tenants/typescript/.cache/context`, or `STDO_CONTEXT_CACHE`; git ignores it.

The query and its independent assessment are held with the tests, in `fixtures/context`, with their
provenance.

## Naming other inputs

- `STDO_CONTEXT_PROVIDER`: the path of a provider's `context.py`. Accepted are the canonical provider and
  the source provider, `purpose_context/` of the method's source at the commit that built its index and
  archive, whose `PUBLIC_MANIFEST.json` has the sha256 `binding.context.providers.source` gives.
- `STDO_CONTEXT_TRIAL`: a folder holding `hello/query.json` and `hello/assessment.json` with the sha256 of
  those in `fixtures/context`.
- `STDO_CONTEXT_PRODUCTS`: a copy of the Purpose Context archive `binding.context.archive` names. Named with
  `STDO_CONTEXT_PROVIDER`, the provider named is used, and the archive is still verified and kept in the cache.

An input named that is missing or not valid stops the check before any test, with a line beginning
`context inputs:` that names it and how to supply it. No default stands in for it, and nothing is fetched.

## How to see that the real-provider cases ran

The check prints, before the tests:

```
run.sh: the real-provider cases use the canonical provider the Purpose Context archive ships, from …; the trial the tests' own, …; the method release <uri>, verified by stdo
```

and, after the cuts' tests, their count apart, by group:

```
run.sh: the real-provider cases of tests/context_provider.scenario.test.ts: 17 passed, 0 skipped or not run, 0 failed; by group: …
```

Where that line gives any case skipped, not run or failed, or a group with none passed, the check exits
with 1.

While the product is bound to a pre-release of the method and no assessment of the query is accepted, the
check prints, before the tests:

```
run.sh: the real-provider cases are not run, no assessment accepted, while the product is bound to a pre-release of the method; the check rests on the others
```

and, after the cuts' tests, the count by group, a line for each case, and the same words:

```
run.sh: not run: no assessment accepted: <group> > <case>
```

Then the check fails where a group is not found, or a case ran or failed; otherwise its exit rests on the
other checks (D289). Whether the release is a pre-release is read from the version of the release
`binding.method_release` names: one with a pre-release tag, such as `-rc.1`, is.

## The baseline

The qualification of a context compares the time and input tokens to a session's first task-specific read
or test with the brief of the release of STDO Builder before the context, whose version and the sha256 of
whose `manifest.json` are `binding.context.baseline` of the tenant's `package.json`. It needs real agent
sessions, and no test of the suite makes it.
