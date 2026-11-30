# The trial of the real-provider cases

The query and its independent assessment that `tests/context_provider.scenario.test.ts` prepares a context
from, through the provider's public `bind` and `consume` (D262, D265). The two files are kept byte for byte
as they were supplied; `scripts/context_inputs.mjs` takes each only with the sha256 below.

| File | sha256 |
| --- | --- |
| `hello/query.json` | `9c24742488ccff3472655fb56bb44a82a2898f5b947326e6aa34b67a4e6e7450` |
| `hello/assessment.json` | pending: no independent assessment of the query is accepted yet (D265) |

- The query, `builder322-hello-writer-carrier-intake`, asks which workflow constraints apply to a working
  session on the HelloCli ticket for the option --name, under the method release
  `stdo://releases/v3.3.0-rc.6/` (manifest `2d6c9aa0…f756`). The provider's digests of it, with the
  index `stdo-3.3.0-rc.6-sdlc-workflow-v1`: index `b1c0d864…359e`, corpus `6a1f336a…9d01`, query
  `204242a7…09d6`. Both accepted providers give these digests.
- The query was made on 26 November 2026 in the trial of the ticket `261126-142522-5e02`, under
  `stdo://releases/v3.1.0-rc.3/`, and restated on 30 November 2026 for 3.3.0-rc.6 (ticket T-008 of the
  method's repository, package B3): only `operative_basis` changed, to the release and manifest the
  library states. Any other change is a new query, which no assessment of this one supports.
- No assessment is held. The one supplied for the query under 3.1.0-rc.3 is bound to that query and to
  the 3.1.0-rc.3 index and corpus, and the provider refuses it for this one; it stays in the history of
  this folder. Until an independent assessor's file for this query is accepted, the check stops on its
  absence and the real-provider cases fail. The assessor's file goes at `hello/assessment.json`, byte
  for byte as supplied; the owner's acceptance is its sha256, written in `TRIAL` of
  `scripts/context_inputs.mjs`, in the row above and in `tests/context_inputs.test.ts`.
