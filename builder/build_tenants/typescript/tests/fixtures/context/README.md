# The trial of the real-provider cases

The query and its independent assessment that `tests/context_provider.scenario.test.ts` prepares a context
from, through the provider's public `bind` and `consume` (D262). The two files are kept byte for byte as
they were supplied; `scripts/context_inputs.mjs` takes each only with the sha256 below.

| File | sha256 |
| --- | --- |
| `hello/query.json` | `cf75ba86127d2982e0b12064df1af60cacf1dc2cf284428a525dcaa32b69ac39` |
| `hello/assessment.json` | `3f47973de3ffa1e2304e4ef18efb24391ee8a3a985fd3fb79b22083aa0b396f3` |

- The query, `builder322-hello-writer-carrier-intake`, asks which workflow constraints apply to a working
  session on the HelloCli ticket for the option --name, under the method release
  `stdo://releases/v3.1.0-rc.3/` (manifest `2b3a7391…7a9a`).
- The assessment, `status: supported`, is the public assessment supplied independently for that query.
  Its authority is the independent source-first assessment it records. Its `evaluator` field names the
  assessor by role. It is bound to the index `bfd8fcbf…2708`, the corpus `25ac95be…06f6` and the
  query `2b9e5e74…e2e6` (the provider's digests), which the provider checks when it consumes it.
- The query was made on 26 November 2026 in the trial of the ticket `261126-142522-5e02`, with the RC3
  source provider. The provider's index is the same in the canonical RC3 provider, so the assessment
  supports a context either prepares.
