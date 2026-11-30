# The trial of the real-provider cases

The query and its independent assessment that `tests/context_provider.scenario.test.ts` prepares a context
from, through the provider's public `bind` and `consume` (D262, D265, D266). The two files are kept byte for
byte as they were supplied; `scripts/context_inputs.mjs` takes each only with the sha256 below.

| File | sha256 |
| --- | --- |
| `hello/query.json` | `e9cc6ade942caa94215a3613b68db1fb146599c4085f1274b92fbe9b51e9843f` |
| `hello/assessment.json` | pending: no independent assessment of the query is accepted yet (D265) |

- The query, `builder322-hello-writer-carrier-intake`, asks which workflow constraints apply to a working
  session on the HelloCli ticket for the option --name, under the method release
  `stdo://releases/v3.3.0-rc.7/` (manifest `dd07f9fc…a1d9`). The provider's digests of it, with the
  index `stdo-3.3.0-rc.7-sdlc-workflow-v1`: index `4823adfd…ebe0` (its `INDEX.json` file `31fa6a7a…8293`),
  corpus `2f290e18…9ba9`, query `a11d5f90…c688`. Both accepted providers give these digests.
- The query was made on 26 November 2026 in the trial of the ticket `261126-142522-5e02`, under
  `stdo://releases/v3.1.0-rc.3/`, and restated for 3.3 in ticket T-008 of the method's repository: on
  30 November 2026 for 3.3.0-rc.6 (package B3), and on 1 December 2026 for 3.3.0-rc.7 (package B8, query
  (b) of the outside assessment). Each time only `operative_basis` changed, to the release and manifest the
  library states. This file is byte-equal to the restated query the outside assessor is given. Any other
  change is a new query, which no assessment of this one supports.
- No assessment is held. The one supplied for the query under 3.1.0-rc.3 is bound to that query and to
  the 3.1.0-rc.3 index and corpus, and the provider refuses it for this one; it stays in the history of
  this folder. Until an independent assessor's file for this query is accepted, the check stops on its
  absence and the real-provider cases fail.

## When the owner accepts an assessment

The assessor returns one file for this query, with the six keys the provider accepts, bound to the index
`4823adfd59937149294ce9364841e411ee2925705b417621733364db587bebe0`, the corpus
`2f290e18ecbc5c74acf84e3b1a92645012c28e76524e7f21f5bf796e72a29ba9` and the query
`a11d5f90f906228bb657295d23e36fd4c3ff51466fe3bee405324cbd367dc688`. Whatever its status, accepting it is
the owner's. On acceptance, in `build_tenants/typescript/`, and nothing else:

1. Copy the file byte for byte to `tests/fixtures/context/hello/assessment.json`, and take its sha256.
2. In `scripts/context_inputs.mjs`, `TRIAL`, replace the text
   `pending: no independent assessment of the query is accepted yet (D265)` by that sha256; in the comment
   above it, "the assessment's is pending until the owner accepts an independent assessor's file (D265)"
   becomes "the assessment's is the file the owner accepted (D266)".
3. In `tests/context_inputs.test.ts`, the expectation of the changed assessment
   (`not the pending: … (D265) of the query and the assessment the check accepts`), make the same
   replacement.
4. In the table above, make the same replacement, and replace "No assessment is held" and the rest of that
   bullet by the assessment's provenance: who assessed, of which model family, its status, the date, and
   that the owner accepted it.
5. In `tests/README.md`, remove the sentence "The independent assessment of the query is pending, so the
   check stops until it is supplied (D265, D266)."
6. In `design/DECISIONS.md`, D266, "The assessment", record the acceptance and the file's sha256; in D262's
   pointer, "the assessment pending: D265, D266" becomes "the assessment accepted: D266".

The query and every other fixture stay as they are. Then the full check: the real-provider count reads
17 of 17 where the status is `supported`. A `falsified` or `unknown` verdict, accepted, makes the cases that
expect the context reused fail; that is their correct result, and a finding for Purpose Context's owner.
