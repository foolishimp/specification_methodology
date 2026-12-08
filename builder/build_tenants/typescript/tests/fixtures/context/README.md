# The trial of the real-provider cases

The query and its independent assessment that `tests/context_provider.scenario.test.ts` prepares a context
from, through the provider's public `bind` and `consume` (D262, D265, D266). The two files are kept byte for
byte as they were supplied; `scripts/context_inputs.mjs` takes each only with the sha256 that
`binding.context.trial` of the tenant's `package.json` gives it, the one place of those pins (D271). While no
assessment is accepted, the binding gives none for `hello/assessment.json`, and the check stops (D265); on a
pre-release of the method, the real-provider cases are reported not run instead (D289).

- The query, `builder322-hello-writer-carrier-intake`, asks which workflow constraints apply to a working
  session on the HelloCli ticket for the option --name, under the method release the library binds, with
  its manifest, as `operative_basis` gives them. The provider gives its digests of the index, the corpus and
  the query on `bind` and `consume`, and both accepted providers give the same ones.
- The query was made on 26 November 2026 in the trial of the ticket `261126-142522-5e02`, and restated in
  ticket T-008 of the method's repository on 30 November 2026 (package B3) and on 1 December 2026 (package
  B8, query (b) of the outside assessment), each time for the release the library then bound. Each time only
  `operative_basis` changed, to the release and manifest the library states. This file is byte-equal to the
  restated query the outside assessor is given. Any other change is a new query, which no assessment of this
  one supports. It is the subject of that assessment, so it names the release it was asked under itself, and
  is restated only with the assessment's handoff.
- No assessment is held. The one supplied for the query as first made is bound to that query and to the
  index and corpus of its release, and the provider refuses it for this one; it stays in the history of
  this folder. Until an independent assessor's file for this query is accepted, the check stops on its
  absence and the real-provider cases fail; while the product is bound to a pre-release of the method,
  they are reported not run, and the check rests on the others (D289).

## When the owner accepts an assessment

The assessor returns one file for this query, with the six keys the provider accepts, bound to the index,
the corpus and the query digests the provider gives for it. Whatever its status, accepting it is the
owner's. On acceptance, in `build_tenants/typescript/`, and nothing else:

1. Copy the file byte for byte to `tests/fixtures/context/hello/assessment.json`, and take its sha256.
2. In `package.json`, `binding.context.trial`, give `hello/assessment.json` that sha256 in place of `null`.
3. On this page, replace "No assessment is held" and the rest of that bullet by the assessment's
   provenance: who assessed, of which model family, its status, the date, and that the owner accepted it;
   and the sentence on the binding giving none by one saying it gives the accepted file's.
4. In `tests/README.md`, remove the sentence "No independent assessment of the query is accepted yet: on a
   pre-release, the real-provider cases are reported not run; on any other binding, the check stops until one
   is (D265, D266, D289)."
5. In `design/DECISIONS.md`, D266, "The assessment", record the acceptance; in D262's pointer, "the
   assessment pending: D265, D266" becomes "the assessment accepted: D266".

The query and every other fixture stay as they are. Then the full check: the real-provider count reads
17 of 17 where the status is `supported`. A `falsified` or `unknown` verdict, accepted, makes
the cases that expect the context reused fail; that is their correct result, and a finding for Purpose
Context's owner.
