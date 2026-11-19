# Design: the computational calculus

**Status**: The rule is the product owner's, 20 November 2026: "all lawful
flows must go through the calculus", and "we will discover and update". The
combinators and laws stand. The flow terms of section 5 are corrected as
scenarios and use find gaps in them.

The page of computational algorithms lists what the build may use. This page
says how the entries may be combined, what each combination keeps, and writes
each flow of the requirements as one combination. A flow that cannot be
written this way is not allowed.

## 1. Two kinds of term

A **pure term** computes a value and does nothing else. An **effect term**
reads or changes the world outside the program. Every entry of the prescribed
set is one or the other.

| Kind | Entries |
|---|---|
| Pure | C2 map difference, C3 conjunction, C5 recursion over terms, C6 name resolution, C7 dependency order, C8 rule list, the measure of C9, C14 encoding, and the six helpers |
| Effect | C1 content addressing (it reads files), C10 the log, C11 the hold, C12 the child process, C13 the merge, C15 create if absent, C16 the clock |
| Wrapper | C4 the memo, over a pure term |

## 2. The combinators

There are eight ways to combine terms, and no others. `p` is a pure term and
`e` an effect term.

| | Written | Meaning | Built from |
|---|---|---|---|
| K1 | `p1 ; p2` | Apply `p2` to the value of `p1`. The result is pure | |
| K2 | `memo(p)` | The value of `p`, kept under the identities of its inputs | C4 |
| K3 | `all(p…)` | The three-valued conjunction of results | C3 |
| K4 | `first(rule…)` | The result of the first rule that holds | C8 |
| K5 | `e1 >> e2` | Do `e1`, then `e2` | |
| K6 | `read >> decide(p) { case → e }` | Read the workspace, compute a pure value from what was read, and do the effect that value selects | |
| K7 | `repeat(e, measure, bound)` | Do `e` again while the measure falls and the bound is not reached | C9 |
| K8 | `held(name, e)` | Do `e` while holding `name`. No other process does so at the same time | C11 |

`note(event)` is the effect of adding one entry to the event log (C10). It
may follow any effect term.

## 3. The laws

| | Law | Guard rail or requirement it carries |
|---|---|---|
| L1 | A pure term given equal inputs gives an equal value | REQ-ALG laws of each algorithm |
| L2 | `memo(p)` equals `p` | REQ-ALG-004 |
| L3 | `all` gives the same value in any order. `first` does not: its order is part of its definition | REQ-ALG-003, REQ-ALG-010 |
| L4 | In K6, the inputs of `p` are only values read from the workspace in that same term. Nothing is carried from an earlier step, and nothing is read from the log | Guard rails 3 and 5; REQ-FLOW-003, "reads the workspace and not the event log" |
| L5 | Removing every `note` from a term changes no decision it takes and no file it writes outside the log | REQ-FLOW-007 |
| L6 | Every `repeat` ends within its bound | REQ-PARAM-003 |
| L7 | Two terms held under one name never overlap, and a hold ends when its process ends | REQ-FLOW-003 |
| L8 | Create if absent, done twice, changes nothing the second time | REQ-FLOW-002 |
| L9 | A value of the clock enters only a bound and a `note`. It enters no identity and no other decision | REQ-ALG-001 |
| L10 | A session and a check command are effect terms whose only result is the workspace after them. No value is returned from one to the next | REQ-FLOW-005, "nothing passes from one session to the next except the workspace" |
| L11 | An effect term may be cut off after any effect. A run started on the workspace it left reaches the end the uncut term would have reached | REQ-FLOW-005, "the next attempt and the next run judge them as they stand"; scenarios S2 and S3 |

## 4. The business algorithms as pure terms

| Algorithm | Term |
|---|---|
| `well_formed` | `decode ; resolve names ; order` (C14 ; C6 ; C7, over C5) |
| `applies` | `all(condition results)` |
| `passes` | `memo(all(check results, verdict, answer))` |
| `open` | `not passes`, with C2 for what changed |
| `next` | `order(vectors) ; first open and applying` |
| `brief` | C5 over the vector, with C2 for what changed |
| `trespass` | `difference(protected at start, protected at return)` (C2) |
| `progress` | the measure of C9 over two sets of check results |
| `take_up` | `first(rule…)` |
| `done` | `all(passes of every vector that applies)` |
| `stands` | `first(rule…)` over one fold of the log and one reading of the board |

## 5. The flows as effect terms

`snapshot` is the reading of a checkout: identities (C1) and check results.

```
set-up   = read the repository the folder lies in >> decide(where the folder lies) {
             below its top → end refused, naming the repository
             in none       → make the folder >> make the repository >> set-up'
             its top       → set-up' }

set-up'  = decide(an existing system is there) {
             yes → create(definition naming its places) >> create(the first ticket)
             no  → create(definition) }
           >> install the method >> create(each framework file) >> commit >> note

run      = decide(the log is there) { no → say so >> start one }
           >> read main >> decide(well_formed) {
             no  → end refused
             yes → commit main >> read board >> decide(take_up) {
               none     → end refused
               simplest → create(the simplest ticket) >> build(it)
               ticket   → build(it) }}

build(t) = held(t,
             pull >> commit what an interrupted step left >> merge main in
             >> repeat(vector, measure = open vectors, bound = the run's limits)
             >> read snapshot >> decide(done) {
                  yes → merge into main >> end done
                  no  → end stopped })

vector   = read snapshot >> decide(next) {
             none → leave the repeat
             v    → decide(v's function) {
                      one session → repeat(step(v), measure = progress, bound = v's attempts)
                      inner terms → repeat(vector among them, measure = open inner vectors, bound = the run's limits) }}

step(v)  = read snapshot >> decide(the evaluation comes first) { yes → evaluate(v) }
           >> read snapshot >> decide(a working session is needed) {
             yes → session(work) >> keep what it printed >> read snapshot >> decide(trespass) {
                     files → commit >> end stopped }}
           >> decide(an evaluation is needed) { yes → evaluate(v) }
           >> read snapshot >> write what the checks found >> decide(passes, asks the user) {
                ask    → write question >> commit >> end waiting
                closed → commit
                open   → commit }
           each branch followed by note

evaluate(v) = session(evaluation) >> keep what it printed >> read snapshot >> decide(trespass) {
                files → commit >> end stopped }

  the evaluation comes first: v's asset is there, v declares an evaluation, no
    verdict stands, and no check, standing verdict or standing answer says no
    (D82).
  a working session is needed: v's asset is not there, a check says no, a
    verdict or an answer that stands says no, the ticket is changed, or an
    asset is changed and v declares no evaluation. A session that failed is
    not among them (D82).
  an evaluation is needed: v declares one, and a working session wrote, or no
    verdict stands and none was made first.
  keep what it printed: written whether the session returned or failed (D81).
  A session that fails ends the step as failed; the step is made again within
    v's attempts.

answer   = held(ticket, read what the last run found >> read identities >> decide(asking, and
             the identities are those the record holds) {
               no → end refused
               v  → write answer on them >> commit >> write what the last run found, with the answer
                    >> note })

show     = read board >> read git's lines and merges >> read what the last run found
           >> read log (one fold) >> stands >> print

registry = read registry >> print

ticket   = create(ticket file)
```

Every run ends at exactly one `end`: done, waiting, stopped or refused.

## 6. What this adds to the checks

The checks of the computational algorithms page establish that each module
names entries of the set. These would establish the calculus:

| Check | Law |
|---|---|
| A pure module imports no effect entry | L1 |
| The log service has no reader in any flow but `show` | L4, L5 |
| A flow keeps no value in a variable outside one step, but the run's counts for its bounds | L4 |
| The clock is imported only by the modules that set a bound or write a note | L9 |

The first two can be checked from imports now. The third needs a rule on how
flows are written, and is the one that needs your decision.

## 7. The scenarios traced through the terms

Each scenario was read against section 5, by hand. This is a reading, not a
run: no scenario has been executed against the terms.

| Scenario | The term and law that carry it | In the first draft |
|---|---|---|
| S1 smallest product | `set-up`, `ticket`, `run`, `answer`; the second run is refused by `take_up` under L7 | Covered |
| S2 interrupt and resume | L11, L7; `build` commits what the cut-off step left | The law was missing |
| S3 no event log | L5; `run` says the log is not there and starts one | That branch was missing |
| S4 three changes | `passes` holds an answer only on the identities it was given on; `show` names what each ticket changed from git | `show` did not read git |
| S5 a step that does not close | The inner `repeat` on one vector, by `progress` and the vector's attempts | One loop stood for two |
| S6 second graph, registry, inner workflow | `well_formed` refuses; `registry`; the `inner terms` branch of `vector` | `registry` and inner terms were missing |
| S7 a session writes outside its vector | `decide(trespass)` in `step` | Covered |
| S8 an existing system | The first branch of `set-up`; the rest is the graph's data | That branch was missing |
| S9 build again | The `simplest` branch of `run` | That branch was missing |
| S10 two agents | No term: which agent is a setting read by `session` | Covered |
| S11 two tickets at once | Not covered. It is deferred with its requirement, and `collides` is not written as a term | Not covered |
| S12 the life of one ticket | `run` and `answer` again; `show` reads git for a withdrawn ticket's branch | `show` did not read git |

The eight combinators were enough for every repair. The flow terms were not:
six of the twelve scenarios found something missing in them.

## 8. How it would be validated by running

The scenario tests already run each scenario and leave an event log. Each
flow term of section 5 can be read as a grammar over the events of that log:
which event may follow which. A check then reads the log each scenario leaves
and refuses one the grammar does not allow. That is not built.

## 9. Where the code as built does not fit

Found while writing this page, and not yet repaired:

1. Repaired by D80. `answer` read a snapshot, which ran every check. It now
   reads what the last run found and the identities, and runs no check, as
   section 5 writes it. `show` was repaired before it (D74).
2. `passes` and `done` are bound to C4 in the code, and `stands`, `next` and
   `open` name it too. The memo is one map held by the check runner. The page
   should say whose it is.
3. The terms of section 5 are written from the requirements and from each
   module's own list of the entries it uses. They have not been checked line
   by line against the code.
