# Design: the computational calculus

**Status**: Draft, for the product owner's reading. Not accepted.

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
set-up   = create(definition) >> install the method >> create(each framework file)
           >> commit >> note

run      = read main >> decide(well_formed) {
             no  → end refused
             yes → commit main >> read board >> decide(take_up) {
               none   → end refused
               ticket → held(ticket,
                          pull >> merge main in
                          >> repeat(step, measure = progress, bound = attempts and limits)
                          >> read snapshot >> decide(done) {
                               yes → merge into main >> end done
                               no  → end stopped })}}

step     = read snapshot >> decide(next) {
             none   → leave the repeat
             vector → decide(a working session is needed) {
                        yes → session(work) >> read snapshot >> decide(trespass) {
                                files → commit >> end stopped }}
                      >> decide(an evaluation is needed) {
                        yes → session(evaluation) >> read snapshot >> decide(trespass) {
                                files → commit >> end stopped }}
                      >> read snapshot >> decide(passes, asks the user) {
                           ask    → write question >> commit >> end waiting
                           closed → commit
                           open   → commit }}
           each branch followed by note

answer   = held(ticket, read snapshot >> write answer with its identities >> commit >> note)

show     = read board >> read log (one fold) >> stands >> print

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

## 7. Where the code as built does not fit

Found while writing this page, and not yet repaired:

1. `show` and `answer` read a snapshot, which runs every check. By section 5
   `show` reads the board and the log only. The ticket now being built repairs
   `show`. `answer` is not in it.
2. `passes` and `done` are bound to C4 in the code, and `stands`, `next` and
   `open` name it too. The memo is one map held by the check runner. The page
   should say whose it is.
3. The terms of section 5 are written from the requirements and from each
   module's own list of the entries it uses. They have not been checked line
   by line against the code.
