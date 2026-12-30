# Guided development Builder

Use the same Builder CLI and library for model construction, software
inspection and the reading of both returns. The nine software operations
and the normal `run` route remain available. The guide uses the existing
Lean rules and exchange reader. A guide call reads data and returns JSON
on stdout. It starts no worker and makes no decision on the owner's behalf.

## Run the development beta

Build and unpack the [beta kit](../../../../betas/README.md). After setup,
set `kit` to the absolute path of the unpacked directory and run

```sh
cli="$kit/builder/dist/src/programs/cli.js"
node "$cli" guide .
```

The packaged `bin/worldmodel` uses that executable and the world model
profile. The same library offers `guide(workspace, options)`.

## Start with a repository

Set `workspace` to a directory the operator may inspect. Put the following
request in an authorised local file such as `start.json`. Supply a question
when known. Omit it to start by identifying a decision and its beneficiary.

```json
{"action":"new","owner":"team","author":"analyst","context":"orders","subject":"queue","revision":"1"}
```

```sh
node "$cli" guide "$workspace" --profile worldmodel --request start.json
```

Save the returned draft on the existing carrier under the applicable
writing grant. The initial gaps are deliberate.
Use the profile's `surfaces.draft` pattern until independent assessment.
The `detail` field preserves the proposed reading. A link must satisfy
`links.restricted` and cite a claim about one of its endpoints.
`evidence` and `contrary` name observations of the claim's own subject.
Use `depends` for supporting claims. Inspect the reported counts and
repair all affected entries, then run inspection again. Inspect the draft using
a second request containing `{"action":"inspect","worldmodel":{"work":"work.json"}}`.
Supply `--at` and `--reader`. A schema failure returns `issues` for the selected contract with `total`
and `omitted`. At most 32 are displayed per pass. After repair, reinspect
to check semantics, sources and assignments. The first unaccepted step appears in
`assessment.next`. Enter the proposed result at the indicated locator.
Obtain an assignment before returning work, or report a gap, disagreement
or reserved choice with reasons. On interruption, repeat the read with
the retained files and current time. Inspect `held`, `reopen` and `unaffected`.
A gap can be a useful answer. Leave unsupported conclusions open.

Use [exchange version 2](exchange.schema.json) and the
[authority contract](authority.schema.json). Every stage cites its own
evidence. A modelling challenge names an observation to withhold, the
claims that lose support and the actor's conclusion. The reader recomputes
dependency impact. Choose a meaningful challenge and evaluate the
result independently. For a first handover, supply a material trigger,
a claim to revisit and what evidence to retain. For a revision preserve
the preceding work and register in the file named by `previous`. Name
the predecessor digest and report the changes. Include every earlier
exchange in `history`, oldest first. For revision three the file has
this shape, where each placeholder stands for the complete JSON object.

```text
{"work":work2,"authority":register2,"history":[{"work":work1,"authority":register1}]}
```

The reader checks both digest chains. Missing ancestors invalidate the
basis. Repeating an interpretation leaves its unresolved claims open.
Each recheck records its own time in `at`. The register, assignment,
endorsement and parent receipts must support it then. Later expiry does
not undo a historical assessment. The new handover needs live grants.
Obtain a fresh independent assessment for each outstanding claim and
its affected dependants. Inspect `measured.reassessFrom` for the earliest
permissible time after changed premises and their reassessments. A later observation cannot support an earlier
conclusion through a premise or contrary evidence.

The decision's `subjectDigest` uses `builder.decision_subject`. It includes
the work subject, judgment without its digest, deciding mandate, prior
register digest, reassessments and constitutional record. A new disclosure requires fresh judgment even if
its event time is earlier. Check the executor's mandate separately at use.
An instance decision requires the submitted observations, ledger entries,
disclosures, duty triggers, petitions and delivery records by its decision
time. A prospective rule needs a different subject. A petitioner's name
identifies someone to investigate. Link the dispute to the actual duty
with a petition such as
`{"person":"student","event":"reply-student","obligor":"office","at":320}`.
A bare name stays an unresolved lead even alongside a linked petition.
An unrelated duty cannot supply the link. Both the examiner and the
controller must be independent of each disputed party. The host
remains responsible for the truth of the asserted identities, scope,
events and completeness. Only the supplied records are checked.

A peer is an array entry under `peers`,
naming an exact exchange file. The reader withholds imported reliance.

For a worked inspection, copy the example to the disposable directory.

```sh
trial=$(mktemp -d)
cp -R example "$trial/example"
printf '%s\n' '{"action":"inspect","worldmodel":{"work":"work.json","authority":"authority.json"}}' > "$trial/example/inspect.json"
node "$cli" guide "$trial/example" --profile worldmodel --request inspect.json \
  --reader reader --at 420 --pin "$(cat example/demo.pin)"
```

This fixture simulates assignments and an external pin. For actual use the
host must establish identity, authentic authority, the current digest and
clock independently. Hash the canonical JSON described by `builder.encode`
with SHA-256. An author-supplied digest alone cannot authenticate a return.
Use `sdlc` with a software return for software inspection. For `combined`
give one `worldmodel` and one `sdlc` entry, and the independent digest of
the object mapping those names to their complete registers. The result
preserves each assessment. Integration and permission require separate
evidence. This operation never grants permission to act.

## Revisit a portfolio

Use `--profile worldmodel --request review.json --at … --reader … --pin …`.
The request is `{"action":"maintain","record":"owner.json"}`. Supply the
independent pin for the complete current owner record. The
[controlled example](test_maintenance.py) constructs the record in
`fixture`, compares it in `scan` and exercises an allowance in `allow`.

| Existing record | Required evidence |
|---|---|
| `policy` | Competent issuer, owner, population, inventory, monitoring evidence and next independent observation, mandate, first due date, interval, response window, stop time, visit and comparison bounds. All times use one declared clock. |
| Inventory and projections | One qualified visit per revision, purpose, actor, rights, knowledge time and path. Each authorised projection names its dependencies, receiving models and local decisions. Give intent, taxonomy, rule and behaviour separately. Use stable identifiers across renames. |
| `scans` | Preserve each observation, including incomplete returns. Save the exact `scope` and `basis`. Return a receiving assessment for every applicable model and a comparison for every pair, including disconnected peers. Set `complete` only after durable retention. Bind `retained` to the digest of `[basis, at, receiving, comparisons]`. |
| `findings` | Use one stable carrier per finding with first observation and deadline. Preserve disputes. Give evidence for distinctions, independent verification of remedied obligations, or keep work open. |
| `budgets` and `commitments` | Retain policy versions and cumulative spent, reserved and uncertain exposure. Include exposure while stopping. Prove containment for the affected views and all downstream consumers. A local allowance still holds release. |

A resolved, optional or debt decision names its exact pair IDs in
`covers`. Preserve the original `decisionAt` and deadline. Append independent
`reassessments` with `at`, current `basis`, `assessor`, `evidence` and
cumulative `covers` to account for newly observed pairs. The assessment
must include the new IDs even when the clock matches. Repeat observations
keep their first deadline. A distinct new pair on the same carrier uses
the policy response window from its own first observation. A new pair
withholds reliance even when the downstream population is unchanged.
For debt, a reassessment must name the granting `authority` and the
effective `policy`. It leaves the original approval, clocks and charges
intact. A shorter current horizon restricts use even when the original
allowance ended later. A later budget cannot legitimise a commitment
after a previous budget expired. Retain the breach and the exposure even
after an authorised remedy. The current record and the genuineness of
all decisions must be established independently. Resolve missing historical coverage before use.

The initial report gives receiving questions and pair identifiers.
Exact field equality is a lead. An assigned reviewer judges equivalent
behaviour under different names, exceptions and losses at consumers.
A partial scan cannot advance review time. Receipt checks cannot detect
omitted history or a dishonest inventory. The host must retain the current
record across restarts, serialize spending and updates, poll during idle
periods, deliver `notify` to the owner and act before `recheckBefore`.
If that cannot be established, withhold the affected use. No live STDO
cadence, mandate or allowance is selected by these examples.

Read `standing` and `releaseBlocked` when present. Exit 0 means the selected
read completed, exit 1 returns a held inspection and exit 2 reports
invalid inputs or a missing configuration. None authorises a release.

## Replay

Run from this directory with the same Python environment as the installed kit.
The first command exercises the local reader. The other two also check the
assembled governance inputs and the executable in the unpacked kit.

```sh
python3 -IB test_guided.py
python3 -IB test_maintenance.py "$kit/builder"
python3 -IB test_delivery.py "$kit/builder"
```
