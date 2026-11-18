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
| Write an asset | A working session | The asset its vector produces. Elsewhere in the workspace it does as it needs, and it may add a ticket to the backlog |
| Write a verdict | An evaluating session | Its findings and its verdict, where the vector declares |
| Write the set-up files | The framework | What REQ-FLOW-002 lists, once |
| Start and end a session | The framework | It starts one with its brief, and ends one that runs longer than allowed |
| Write its own files | The framework | Check results and closings (REQ-ALG-005); with each verdict, and with each answer of the user, the content identities it was given on |
| Move a ticket | The framework | From lane to lane. It also writes the simplest ticket, and gives a ticket its name |
| Open a branch | The framework | For a ticket it pulls: a branch from main, named for the ticket, and a checkout of that branch |
| Commit | The framework | On a ticket's branch: what is not yet committed, when a run starts on the ticket and at the end of each step, with the closing and the verdict where there are any; an answer, when it is written. On main: a move on the board; what is not yet committed, when a run starts. Each message says which, and names the vector or the ticket |
| Merge | The framework | Main into a ticket's branch, and a ticket's branch into main (REQ-FLOW-008). It then removes the checkout of the merged ticket |
| Add to the event log | The framework | One entry (REQ-FLOW-007) |
| Hold | The framework | While a run works on a ticket no second run takes that ticket. Main is held for the moment of a commit or a merge on it |
| Wait | The framework | The run ends as waiting for the user |
| Fail | A session | It cannot be started, stops without returning, or runs longer than allowed. It may be tried again |

Closings, verdicts and answers are records. They are under git and travel
with a branch. Where taking main into a branch finds that both sides wrote the
record of one vector, the framework removes that record on the branch: the
vector is open, it is evaluated again and, where it declares a decision, the
user is asked again.

Check results and the output of checks, the checkouts of the branches and the
event log are kept in the workspace, in a place of their own that git is set
to ignore. Going back in the history, by the agent or by the user, therefore
neither removes nor restores a check result or a log entry.

Laws:

- The framework never reverts, resets or rewrites anything, puts no file back,
  deletes no branch and sends the history nowhere. What the agent or the user
  does with the history is theirs: the framework works from the workspace as
  it then is.
- The framework adds to main in three ways only: a move on the board, what the
  user changed by hand, and the merge of a ticket on whose branch `done` said
  yes.
- The framework keeps nothing outside the workspace.
- The framework makes no copy of the workspace or of any part of it. A branch
  and its checkout are made by git and by nothing else, and work moves between
  a branch and main only by a merge.
- Runs share nothing but the workspace.
- Only a session uses a language model.
- A hold ends when the run's process ends, however it ends. Nothing a killed
  run leaves behind refuses the next run.

Acceptance:

- With a stand-in agent that only writes fixed files, a run completes with no
  call to a language model.
- The user goes back to an earlier commit. The next run builds from the
  workspace as it is, and the event log has lost no entry.
- A session that undoes its own work with git, back to the commit it started
  from, does not stop the run.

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
   definition file names: to write a ticket, start a run, give an answer, show where the work
   stands and list the registry. It writes nothing else there;
8. where it finds a system with no specification, writes a first ticket: to
   write the intent and the product definition of what is there, for the user
   to accept;
9. commits what it wrote, and adds its events to the event log.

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

The user starts a run by naming the workspace, and may name a ticket. A run
works on one ticket, and goes on without the user until it ends.

1. A graph that is not `well_formed` is refused. What is not yet committed on
   main is committed.
2. `take_up` gives the ticket. None: the run is refused, and says which holds:
   a run already works on every active ticket, the limit is reached, or there
   is nothing to build.
3. The framework holds the ticket, pulls it if it lies in the backlog
   (REQ-FLOW-004), and takes main into its branch (REQ-FLOW-008).
4. `next` gives the vector, in the ticket's checkout. None: go to step 6.
5. One step is made on that vector (REQ-FLOW-005). Then step 4 again.
6. `done` is asked, in the checkout. No: the framework removes the closing of
   each vector that said no, and step 4 follows; where `next` then gives none, the run ends as
   stopped. Yes: the ticket is merged (REQ-FLOW-008), and the run ends with
   the work done.

A run ends in exactly one of four ways:

1. the work is done: the ticket is merged, and main is what its specification
   says;
2. it is waiting for the user's answer;
3. it has stopped, and states the vector and the reason: a check that could
   not be run, a vector that could not close, a protected file that changed, a
   file git could not merge, or a limit the user set;
4. it was refused before any step, and states why.

Laws:

- Where the framework cannot do what the graph declares, it stops and says so,
  and does nothing else in its place.
- Each ending is shown to the user in plain words, with what the user can do
  next.
- A run reads the workspace and not the event log. Where the log is missing it
  says so, and starts one.

Acceptance:

- A run started on the workspace scenario S1 leaves starts no session and is
  refused: there is nothing to build.
- Scenarios S2 and S3 end as they should.

From: product definition, "Build" and "Resume"; intent, outcomes 1 and 4.

### REQ-FLOW-004 A ticket

A ticket is a work order: it says how the workspace is to be amended. The user
writes one in their own words, as a file in the backlog, on main. The three
ticket lanes are a board: backlog, active and done. The framework pulls from
the backlog, and never chooses what is put there.

1. **Pull.** The framework moves the ticket to the active lane on main, and
   opens a branch for it, or takes up the branch it already has, with a
   checkout of that branch. All work on the
   ticket is done there.
2. **Place.** The first vector for a ticket, which the graph declares, runs.
   Its session writes the ticket's entry record: at which node the work enters
   and whether it is small work, which is work whose whole specification the
   user can accept in one decision; or that the ticket cannot be placed, and
   why. It does not change what the user wrote.
3. **Confirm.** The user confirms the entry record (REQ-FLOW-006).
4. **Build.** The confirmed ticket opens the vector at its node
   (REQ-ALG-005), and the run builds from there.
5. **Merge.** When `done` says yes in the checkout, the ticket moves to the
   done lane on its branch, and the branch is merged into main
   (REQ-FLOW-008).

The simplest ticket skips steps 2 and 3: it names no change, so there is
nothing to settle. The framework writes it in the backlog and pulls it. A user
who has changed an asset by hand starts a run, and that is the ticket.

A ticket's name is the date it was written, a few characters of the content
identity of its first text (REQ-PARAM-001), and a few words: `261118-a3f9-export-csv`. The
product's command for a new ticket gives the name. A file the user puts in the
backlog under another name is given one when it is pulled.

The tickets of a branch are the ticket it was opened for and any ticket
written on it because a vector could not close (REQ-METHOD-006). The framework
moves such a ticket to the active lane on that branch at once. It is part of
the work of the ticket the branch was opened for: it is not pulled from the
board, and it is placed, confirmed and built there and merged with the branch.

What the user may do on main, at any time. A run under way on the ticket
learns of it when main is next taken in (REQ-FLOW-008):

- **Put a ticket back.** The user moves it to the backlog. It waits like any
  other. Its branch stays, and when it is pulled again the work goes on from
  there.
- **Withdraw a ticket.** The user deletes its file. No run takes it. Its
  branch stays as it is, and nothing of it reaches main.
- **Edit an active ticket.** The edit reaches the branch when main is next
  taken in. The confirmation no longer stands: the ticket is placed and
  confirmed again.
- **Say no at the confirmation, with a reason.** The ticket is placed again,
  and the session's brief names the reason. Where a ticket cannot be placed, the user
  edits it or withdraws it.

Laws:

- The active tickets are limited in number, by a limit the user sets
  (REQ-PARAM-001). A ticket written because a vector could not close is not
  counted.
- The lane a ticket lies in is the only status kept. The finer state is worked
  out (REQ-ALG-014).
- A branch moves no ticket but its own.
- Going back above a ticket's node is the user's decision alone.
- Under a graph that declares no first vector for a ticket, only the simplest
  ticket is taken up, and the framework says so.
- The framework is never given a list of what changed.

Acceptance:

- Scenario S1 starts from a ticket of one paragraph and nothing else.
- After step 2, what the user wrote is byte-identical.
- Two tickets written on two branches, with different text, have different
  names.
- Scenarios S4, S9 and S12 end as they should.

From: product definition, "Ask" and the term "Ticket"; the product owner, 18
November 2026: "a ticket is like a work order on how to amend the workspace",
"what if its like a kanban, backlog, active, done" and "unique name for
tickets".

### REQ-FLOW-005 A step

One attempt at one vector.

1. Where the vector's asset is already there, `passes` is asked first, and
   where the vector declares an evaluation whose verdict no longer stands, it
   is made again (step 4). A working session follows only where a check says
   no, a verdict says no, the user's answer says no, a ticket is `changed`, an
   asset is `changed` and the vector declares no evaluation, or git could not
   merge a file of the vector's asset (REQ-FLOW-008). An answer that is missing is not a
   lack: step 6 asks for it.
2. A working session is started, in the ticket's checkout, with its `brief`. It is a
   new session, of the agent the settings file names for this vector. Where
   the vector's graph function is not a single session, its inner terms are
   run in its place: `next` is asked among them until none is open.
3. On its return, `trespass` is asked. Any file returned: the step does not
   close, and the run ends as stopped, naming the files.
4. Where the vector declares an evaluation, it is made in a new session, of the
   agent the settings file names for it, with its `brief`. On its return
   `trespass` is asked, as in step 3. The framework writes the content
   identities the verdict was given on.
5. `passes` is asked, and the framework writes the check results.
6. Where the vector declares a decision by the user, no answer stands and
   every other check passes, the user is asked (REQ-FLOW-006).
7. Where `passes` says yes, the vector is closed, and the framework writes its
   closing.
8. What changed in the checkout is committed, whether or not the vector
   closed, and the framework adds to the event log.

Where the step does not close:

- A check could not be run. The run ends as stopped.
- The checks said no. The step is made again, over the workspace as it
  stands, while `progress` says yes and the attempts the graph allows are not
  used up. A new run counts afresh.
- The session failed. The step is made again, within the same attempts.
- When no further attempt is made, the vector the graph declares for one that
  cannot close runs, once. The ticket it writes is taken up on the same branch
  (REQ-FLOW-004). Where the graph declares none, the run ends as stopped.

Laws:

- Nothing passes from one session to the next except the workspace.
- A session works in the ticket's checkout itself, reached by its URI, never
  in a copy of it. The framework sets no limit on how a session reaches it.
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
3. The framework writes the answer in the ticket's checkout, with the content
   identity of what it was given on, and commits it.

Laws:

- When that content changes, the answer no longer stands, and the user is
  asked again.
- An answer of no comes with the user's reason, and the brief of the next
  attempt names it.
- A session's answer is never taken in place of the user's.

Acceptance:

- A run does not pass a vector that declares a decision unless the workspace
  holds the user's answer.
- In scenario S1, a person who has not read the framework's source answers each
  question from the question and the asset it names.

From: product definition, the term "User"; intent, purpose and guard rails 3
and 4.

### REQ-FLOW-007 The event log

Each governed product has one event log, in the workspace. Every run adds to
it, whichever ticket it works on. The framework adds an entry for: set-up; a
ticket pulled or merged; main taken into a branch, with the assets that
collided; a run started and how it ended; a session started, by vector, kind and agent; a session returned or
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
- A run adds nothing between the start of its session and that session's
  return.
- The framework keeps no other record of its own events.

Acceptance:

- From the log alone, a person can say which steps ran, in what order, how
  each ended and why each vector was closed or left open.
- After any number of runs, the earlier content of the log is unchanged at the
  start of the later log.

From: intent, model and guard rails 5 and 6.

### REQ-FLOW-008 Merging a ticket's work

Several tickets may be active at once, each on its own branch. Their work
meets on main.

1. Main is taken into the ticket's branch at the start of each run on the
   ticket, and again where main has moved by the time `done` says yes. Where
   the ticket then no longer lies in the active lane, the run ends as stopped
   and says so.
2. `collides` is asked. The vector that produces each asset it returns is
   open. The merged asset is judged first, as any asset that is already there
   (REQ-FLOW-005, step 1): by its checks, by its evaluation and, where the
   vector declares a decision, by the user.
3. Where git cannot merge a file by itself: in an asset, the branch's content
   of the file stays, and the asset is built again by a working session,
   whatever its checks say. In a record, the record is removed
   (REQ-FLOW-001). In neither, the run ends as stopped and names the file.
4. When `done` says yes on a branch that holds all of main, the ticket moves
   to the done lane on the branch, and the branch is merged into main as one
   commit that names the ticket.

Laws:

- The first ticket to finish is merged first. No asset is locked, and no
  ticket is put before another.
- The framework never decides which of two colliding changes is right.
- Ticket files do not collide: each has a name of its own, and a branch moves
  no ticket but its own.

Acceptance:

- After any merge the framework made, `done` says yes on main.
- Scenario S11 ends as it should.

From: the product owner, 18 November 2026: "the one ticket at a time should
not be a limit, reality is now using workspaces git we can have multiple
concurrent with merge back to main".
