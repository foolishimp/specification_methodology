# The product's process flows

**Family**: REQ-FLOW-*
**Status**: Deferred
**Category**: Capability

Each requirement here is one flow: what happens, in what order, and how it
ends. A flow uses the [algorithms](ALGORITHMS.md) to decide, and has effects.
REQ-FLOW-001 lists every effect a flow may have. A flow has no other.

### REQ-FLOW-001 The effects

| Effect | Who | What |
|---|---|---|
| Write an asset | A working session | The asset its vector produces. Elsewhere in the workspace it does as it needs, and it may add a ticket to the waiting lane |
| Write a verdict | An evaluating session | Its findings and its verdict, where the vector declares |
| Write the set-up files | The framework | What REQ-FLOW-002 lists, once |
| Start and end a session | The framework | It starts one with its brief, and ends one that runs longer than allowed |
| Write its own files | The framework | Findings and closings (REQ-ALG-005); with each verdict, and with each answer of the user, the content identities it was given on |
| Move a ticket | The framework | From lane to lane. It also writes the simplest ticket |
| Commit | The framework | The assets that changed, when a vector closes, with a message that names the vector |
| Add to the event log | The framework | One entry (REQ-FLOW-007) |
| Hold the workspace | The framework | While a run is under way no second run starts in the same workspace |
| Wait | The framework | The run ends as waiting for the user |
| Fail | A session | It cannot be started, stops without returning, or runs longer than allowed. It may be tried again |

The framework's own files and the event log are kept in the workspace, in a
place of their own that git is set to ignore. Going back in the history, by the
agent or by the user, therefore neither removes nor restores them.

Laws:

- The framework never reverts, resets or rewrites anything, puts no file back
  and sends the history nowhere. What the agent or the user does with the
  history is theirs: the framework works from the workspace as it then is.
- The framework keeps nothing outside the workspace.
- Only a session uses a language model.
- The hold on a workspace ends when the run's process ends, however it ends.
  Nothing a killed run leaves behind refuses the next run.

Acceptance:

- With a stand-in agent that only writes fixed files, a run completes with no
  call to a language model.
- The user goes back to an earlier commit. The next run builds from the
  workspace as it is, and the event log has lost no entry.
- A session that undoes its own work with git, to any earlier commit, does not
  stop the run by that alone.

From: intent, guard rails 1, 2, 4, 6 and 7; product definition, "The agent
writes the product's assets and the framework writes its own files".

### REQ-FLOW-002 Set-up

The user names a workspace by its URI, a name for the product and a method
release. Set-up asks for nothing else. It then:

1. puts the workspace under git, if it is not;
2. installs the method release where the method keeps its releases, and
   verifies it;
3. writes the definition file the method requires: it selects the release by
   its exact identity, and names the places for the goals, the intent, the
   product definition, the requirements, the three ticket lanes and a build
   tenant, the folder that holds one build of the product;
4. writes the page that says how work on the product is done and accepted: by
   this product, under the governing graph;
5. writes the settings file: which LLM agent does each vector's work and each
   evaluation. Its defaults work as they are;
6. puts the governing graph and its registry in the workspace. By default it
   is the method's graph, and the user may put another in its place;
7. writes the product's commands into the agent instruction files the
   definition file names: to start a run, give an answer, show where the work
   stands and list the registry. It writes nothing else there;
8. where it finds a system with no specification, writes a first ticket: to
   write the intent and the product definition of what is there, for the user
   to accept;
9. adds its events to the event log.

Laws:

- A file that was there before is not changed, moved or deleted. Two
  exceptions: set-up adds to an event log, and adds its own block to an agent
  instruction file. Where another file it would write exists, it reports that
  and does not overwrite it.
- Over an existing system, the definition file names the places where that
  system's files already are.
- Run again on a workspace already set up, it changes nothing but the event
  log.
- It writes only in the workspace, apart from step 2.

Acceptance:

- The method's own verification of the definition file passes.
- Scenario S1 runs with the settings as set-up wrote them.
- An agent started in the workspace and asked in plain words to start a run
  does so with no other instruction.
- Scenario S8 ends as it should.

From: product definition, "Set up"; intent, guard rails 2 and 4 and outcome 5.

### REQ-FLOW-003 A run

The user starts a run by naming the workspace. It goes on without the user
until it ends.

1. A second run asked for while one holds the workspace is refused. A graph
   that is not `well_formed` is refused.
2. `take_up` gives the ticket. None: go to step 5.
3. `next` gives the vector. None: go to step 5.
4. One step is made on that vector (REQ-FLOW-005). Then step 3 again.
5. `done` is asked. Yes: the tickets in work move to the done lane, and the
   run ends with the work done. No: the findings open each vector that said
   no, and step 3 follows. Where `next` then gives none, the run ends as
   stopped.

A run ends in exactly one of four ways:

1. the work is done: the workspace is what its specification says;
2. it is waiting for the user's answer;
3. it has stopped, and states the vector and the reason: a check that could
   not be run, a vector that could not close, a protected file that changed,
   or a limit the user set;
4. it was refused before any step, and states why.

Laws:

- Where the framework cannot do what the graph declares, it stops and says so,
  and does nothing else in its place.
- Each ending is shown to the user in plain words, with what the user can do
  next.
- A run reads the workspace and not the event log. Where the log is missing it
  says so, and starts one.

Acceptance:

- A run started on the workspace scenario S1 leaves starts no session and ends
  with the work done.
- Scenarios S2 and S3 end as they should.

From: product definition, "Build" and "Resume"; intent, outcomes 1 and 4.

### REQ-FLOW-004 A ticket

A ticket is a work order: it says how the workspace is to be amended. The user
writes one in their own words, as a file in the waiting lane.

1. `take_up` gives a waiting ticket. The framework moves it to the lane for
   tickets in work.
2. The first vector for a ticket, which the graph declares, runs. Its session
   writes, in an asset of its own, at which node the work enters and whether it
   is small work: work whose whole specification the user can accept in one
   decision. It does not change what the user wrote.
3. The user confirms that (REQ-FLOW-006).
4. The confirmed ticket becomes a needed asset of the vector at its node. That
   opens the vector, and the run builds from there.
5. When a run ends with the work done, the ticket moves to the done lane.

The simplest ticket skips steps 2 and 3: it names no change, so there is
nothing to settle. The framework writes it in the lane for tickets in work. A
user who has changed an asset by hand starts a run, and that is the ticket.

Laws:

- The tickets in work are limited in number (REQ-PARAM-001). A ticket for a
  vector that could not close is taken up at once, beside the ticket whose
  work failed (REQ-METHOD-006).
- The lane a ticket lies in is its status. No status is written in it.
- The first vector for a ticket is open for each ticket until it has closed
  for that ticket.
- Going back above a ticket's node is the user's decision alone.
- Under a graph that declares no first vector for a ticket, only the simplest
  ticket is taken up, and the framework says so.
- The framework is never given a list of what changed.

Acceptance:

- Scenario S1 starts from a ticket of one paragraph and nothing else.
- After step 2, what the user wrote is byte-identical.
- Scenarios S4 and S9 end as they should.

From: product definition, "Ask" and the term "Ticket"; the product owner, 18
November 2026: "a ticket is like a work order on how to amend the workspace".

### REQ-FLOW-005 A step

One attempt at one vector.

1. Where the vector's asset is already there, `passes` is asked first, and
   where the vector declares an evaluation whose verdict no longer stands, it
   is made again (step 4). A working session follows only where a check says
   no, a verdict says no, the user's answer says no, or an asset is `changed`
   and the vector declares no evaluation. An answer that is missing is not a
   lack: step 6 asks for it.
2. A working session is started, in the workspace, with its `brief`. It is a
   new session, of the agent the settings file names for this vector. Where
   the vector's graph function is not a single session, its inner terms are
   run in its place: `next` is asked among them until none is open.
3. On its return, `trespass` is asked. Any file returned: the step does not
   close, and the run ends as stopped, naming the files.
4. Where the vector declares an evaluation, it is made in a new session, of the
   agent the settings file names for it, with its `brief`. On its return
   `trespass` is asked, as in step 3. The framework writes the content
   identities the verdict was given on.
5. `passes` is asked, and the framework writes the findings.
6. Where the vector declares a decision by the user, no answer stands and
   every other check passes, the user is asked (REQ-FLOW-006).
7. Where `passes` says yes, the vector is closed. The framework writes its
   closing, commits and adds to the event log.

Where the step does not close:

- A check could not be run. The run ends as stopped.
- The checks said no. The step is made again, over the workspace as it
  stands, while `progress` says yes and the attempts the graph allows are not
  used up. A new run counts afresh.
- The session failed. The step is made again, within the same attempts.
- When no further attempt is made, what the graph declares for a vector that
  cannot close follows. Where it declares nothing, the run ends as stopped.

Laws:

- Nothing passes from one session to the next except the workspace.
- A session works in the workspace itself, reached by its URI, never in a
  copy. The framework sets no limit on how a session reaches it.
- A change leaves every asset it does not concern exactly as it was.
- Files a session wrote in a step that did not close, or that was interrupted,
  stay as they are. The next attempt and the next run judge them as they stand.
- Changing which agent does a vector needs no change to the graph, the
  registry or the framework.

Acceptance:

- A step is interrupted after its asset was complete. The next run closes the
  vector without starting a working session on it.
- A change to a requirement that the design already meets starts no working
  session on the design.
- Two attempts in a row that fail the same checks end the attempts.
- An evaluating session that changes the asset it judges stops the run.
- A requirement is changed by hand. The next run asks the user to accept it
  before any session rewrites it.
- Scenarios S5, S7 and S10 end as they should.

From: product definition, the terms "Step", "Session" and "Evaluation", and
"Change"; intent, guard rails 2, 3 and 7.

### REQ-FLOW-006 A question and its answer

1. The framework asks the user, and the run ends as waiting. The question says
   in plain words what is being decided, what it rests on and what follows from
   each answer.
2. The user answers with the product's command for that, and starts a run
   again.
3. The framework writes the answer in the workspace, with the content identity
   of what it was given on.

Laws:

- When that content changes, the answer no longer stands, and the user is
  asked again.
- An answer of no, with the user's reason, is a finding for the next attempt.
- A session's answer is never taken in place of the user's.

Acceptance:

- A run does not pass a vector that declares a decision unless the workspace
  holds the user's answer.
- In scenario S1, a person who has not read the framework's source answers each
  question from the question and the asset it names.

From: product definition, the term "User"; intent, purpose and guard rails 3
and 4.

### REQ-FLOW-007 The event log

Each governed product has one event log, in the workspace. The framework adds
an entry for: set-up; a ticket taken up or done; a run started and how it
ended; a session started, by vector, kind and agent; a session returned or
failed, with how long it took and what the agent reported it cost;
a check passed or not, by name; a vector closed or left open; the user asked;
an answer written, with its path; a commit made.

Laws:

- Entries are only added. None is changed or removed, and one the framework
  cannot read is left in place.
- The framework takes no decision from the log. It is there for a person to
  see what happened.
- An entry names nodes, vectors, checks and files by name, path or content
  identity. It holds no content of an asset, nothing a check found and none of
  a session's output other than the cost reported.
- Nothing is added while a session is at work.
- The framework keeps no other record of its own events.

Acceptance:

- From the log alone, a person can say which steps ran, in what order, how
  each ended and why each vector was closed or left open.
- After any number of runs, the earlier content of the log is unchanged at the
  start of the later log.

From: intent, model and guard rails 5 and 6.
