# The product's functions, as algorithms

**Family**: REQ-ALG-*
**Status**: Deferred
**Category**: Capability

Each requirement here is one function of the product, stated as an algorithm:
named inputs, and the output they determine. Three laws hold for every one:

- The same inputs give the same output.
- It calls no language model.
- It reads nothing but its inputs. "Workspace" as an input means the workspace
  as it is now. Only `stands` reads the event log.

A person working by hand from the same inputs reaches the same output. That is
the test of each (REQ-VERIFY-004). The [flows](FLOWS.md) say when each is used.

### REQ-ALG-001 `identity : {asset, workspace} → content identity`

The identity git gives to the asset's content: of a file, or of a folder and
all it holds. Files that git is set to ignore are no part of an asset.

Laws:

- Two contents have the same identity only when they are the same.
- An identity is used to notice a change and for nothing else. No copy of the
  content is kept to compute or compare it.

From: product definition, the term "Content identity"; intent, guard rail 5.

### REQ-ALG-002 `well_formed : {graph, registry} → yes, or the reasons`

Yes when all of these hold: every asset a vector needs is produced by another
vector or declared as given; no asset's place lies inside another's; every
check says what runs it; every graph function named is in the registry; every
term is one the graph language has (REQ-GRAPH-001).

Laws:

- A graph that is not well formed is never traversed.

Acceptance:

- A graph that fails any one of the five is refused, with the reason, before a
  step runs.

From: intent, guard rail 1.

### REQ-ALG-003 `applies : {vector, workspace} → yes or no`

Yes when the vector declares no condition, or its condition holds. A condition
is a check on the workspace. A vector that does not apply is neither open nor
closed, and takes no part in a run.

From: product definition, "Build".

### REQ-ALG-004 `passes : {vector, workspace} → yes, no, or cannot be run; with what was found`

Runs the vector's checks on the workspace. Yes only when every one passes.

Laws:

- No session's own report is a check.
- A check may read the verdict of an evaluation, or the user's answer. Each
  stands only for the content identities it was given on: for a verdict, those
  of the asset judged and of the assets it was judged against. On changed
  content it counts as absent.
- Who or what wrote an asset makes no difference.

Acceptance:

- A session that reports success without producing the asset: no.
- An asset the user wrote by hand is judged as one a session wrote.

From: product definition, the terms "Check" and "Evaluation"; intent, guard
rail 3.

### REQ-ALG-005 `open : {vector, workspace} → yes or no`

The framework writes two things for a vector (REQ-FLOW-001). Its findings,
each time `passes` is asked: each check by name, its result, and where its
output is. Its closing, when the vector closes: each asset the vector then
needed and the one it produced, by path, each with its content identity.

A vector that applies is closed when it has a closing, the closing names
exactly the assets the vector now needs and produces, each with its present
identity, and its latest findings say yes. Otherwise it is open.

`changed` is the set of needed assets that the closing does not name, or names
with another identity. Where there is no closing, it is empty.

Laws:

- A closing or findings can make a vector open. They never make the work done:
  `done` runs every check (REQ-ALG-011).
- A changed asset opens the vector, whatever its checks would say.
- The event log plays no part.

Acceptance:

- After a requirement of a built product is changed, the vectors that depend
  on it are open, without the framework being told what changed.
- With every closing and all findings deleted, every vector is open, and the
  next run closes each again without starting a working session
  (REQ-FLOW-005).

From: product definition, "Change" and "How this product reads the method";
intent, guard rail 3.

### REQ-ALG-006 `next : {graph, workspace} → one vector, or none`

Of the vectors that apply and are open, those whose needed assets are each
given or produced by a vector that is closed may run. `next` is the first of
them in the order the graph declares. A ticket confirmed at a node is a needed
asset of the vector at that node, in whichever lane it lies. For a ticket in
work that is not yet confirmed, `next` is the first vector for a ticket
(REQ-FLOW-004).

Laws:

- No session chooses the next vector.
- The framework takes no step the graph does not allow.

Acceptance:

- For a ticket confirmed at the code, on a built product, `next` never returns
  a vector that produces the specification or the design.

From: intent, guard rail 1 and outcome 2; intent, model, "The graph fixes where
the agent can be in the work and where it can go next."

### REQ-ALG-007 `brief : {vector, kind of session, workspace} → references`

What a session is given for a step. For a working session: what the vector
needs and must produce, what the graph declares must be true of the result,
the checks that will be run, the paths of the needed assets, which of them are
`changed`, and where the latest findings are. For an evaluating session: the
asset to judge, the assets to judge it against, and where its findings and
verdict are to be written.

Laws:

- Everything is given by name or by path. A brief holds no line of an asset.
- Of tickets, it names only those in work.
- A brief says nothing on how the session is to do its work.
- Its size is bounded (REQ-PARAM-001), whatever the size of the assets, the
  length of the event log or the number of earlier steps.

From: intent, guard rails 5 and 7.

### REQ-ALG-008 `trespass : {vector, kind of session, graph, workspace at the start, workspace at the return} → files`

The protected files for a working session are: every asset the vector does not
produce, every ticket that was there at the start, the definition file, the
settings file, the governing graph, the registry, and the framework's own
files (REQ-FLOW-001). For an evaluating session the asset it judges is
protected too, and the places for its findings and verdict are not. `trespass`
returns the protected files whose identity differs between the start and the
return.

Laws:

- A file in a place that neither the graph nor the definition file names is
  never returned.
- What a session does with git is its own affair. Only the content of the
  protected files at its return counts.
- A change made by hand during the session is returned as well: the framework
  cannot tell who made it.

From: product definition, "neither writes the other's"; intent, guard rail 7
and outcome 2.

### REQ-ALG-009 `progress : {findings of the last attempt, findings of this one} → yes or no`

Yes when fewer checks fail now than failed before. The first attempt in a run
counts as progress.

From: the product owner, 7 October 2026: "its really dependent if its getting
into churn or making incremental progress".

### REQ-ALG-010 `take_up : {ticket lanes, graph, workspace} → a ticket, the simplest ticket, or none`

A ticket written because a vector could not close, if one waits. Otherwise the
ticket in work, if there is one. Otherwise the first waiting ticket, in the
order of their names. Otherwise, where any vector is open, the simplest ticket:
build the workspace to the specification as it stands. Otherwise none.

Laws:

- The lane a ticket lies in is never proof of anything about what is built.

Acceptance:

- A second ticket written while one is in work waits, and is built after it.
- A ticket moved by hand to the done lane while a vector is open: the vector
  is still built.

From: product definition, "Ask" and the term "Ticket".

### REQ-ALG-011 `done : {graph, workspace} → yes, or the vectors and checks that say no`

Yes when `passes` is yes for every vector that applies, on the workspace as it
then is.

Laws:

- A run reports the work done on this and on nothing else.

Acceptance:

- A file that is part of no asset is changed so that a test fails. `done` says
  no.

From: intent, guard rail 3 and outcome 3.

### REQ-ALG-012 `stands : {graph, workspace, event log} → where the work stands`

In the graph's own names: the vectors that are closed, the vector `next` gives,
and anything waiting for the user. The tickets that wait, are in work and are
done. For a ticket in work: every asset changed since the user confirmed it and
how many lines of each, taking the earlier content from the workspace's
history. Where the latest findings of a vector say no: the vector and where
the findings are. From the event log: how the last run ended and why, the
sessions and attempts so far, how long each took and what the agent reported
each cost.

Laws:

- It starts no session and changes nothing in the workspace.
- It runs the conditions of vectors and no other check. For the rest it gives
  what the last run found, and says where an asset has changed since.
- Without an event log it gives all but the last sentence, and says the log
  was not found.

Acceptance:

- A person who has not read the framework's source can say from it what is
  done, what is next and what is asked of them.

From: product definition, "Show"; intent, outcome 5.
