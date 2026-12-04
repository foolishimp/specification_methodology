# Design: the method's names record

- Decides: D285, which amends D284; D282, D283 and D284 give how the design came to be.
- Meets: REQ-METHOD-007 (the method's own reference check, run by its manager), REQ-ALG-008 (what the framework itself writes is not returned; a file a session changed outside what its step writes is), REQ-FLOW-003-S1 (the user's change by hand is what is still not committed once a step's result is), REQ-FLOW-001 (the result of each step goes to the ticket's branch), REQ-FLOW-005 (a check that cannot be run stops the run).

The method's reference check judges a product's pages by the names record beside its definition file, which the manager's `stdo record-names --definition <file> --write` writes. STDO Builder has the manager write it in a reading, notes what the manager wrote, and commits that alone. This page states that use as a calculus: closed carrier sets, each operation a total function over them, the laws that bind the operations, and every cell, each with its code and its case. The code is named `module.function`, from the tenant's `src/`; a case is named by its test file and the words its title opens with.

## Operational assumptions

- The manager is the program `stdo` first on the PATH (D270). Its record command writes the whole record or nothing, and its exits are those of the method's record operation: 0 where the record is written or current; 1 where a drop or a restore it was asked for is refused, and nothing is written, or where a page declares again an id the record lists as withdrawn, and the record is written all the same; 2 on any error. STDO Builder asks for no drop and no restore, so an exit 1 of its own call means a withdrawn id declared again.
- The record's content is the manager's. STDO Builder reads no field of it: it stores the text in git by its identity and commits that identity. Only the manager, and the scenario S8's oracle through the manager, judge what it holds.
- The note lies in the framework's own folder, which git ignores (`flows/workspace.PLACES.names`), as the identities of D227 do. One note is kept: each write replaces it.
- A reading is the folder on one line with one identity of what lies beside what lies apart (`services/checks.fresh`, `recordedFor`).

## Carrier sets

Each set is closed: the code reads only its members, and an input outside them is one of its members by the rule given.

| Set | Members | Closed by | Code |
|---|---|---|---|
| Adoption | the definition file records adoption of the rule of reference binding; it records none | `constitution.stdo.adopted` holds `reference-binding` or not, read as any value | `flows/gather.adopts`; `flows/step.namesCommitted` |
| Line | a ticket's branch; main | the line the folder is on equals main or not | `flows/gather` (`records` of the site); `flows/step.namesCommitted` |
| Manager | has the reference check and the record command; has the check and no record command; has no check | each command's help exits 0 or not, asked once a run | `services/checks.runs` |
| Write | exit 0, the record written or current; exit 1, a withdrawn id declared again, the record written; any other exit; ran over or not started | the supervised child's outcome and exit code (C12) | `services/checks.fresh`, case `references` |
| Writer of what lies at the place | the manager, in a reading the framework ran; a working or evaluating session; the user, by hand; git, taking main in; nobody | the note names the manager's write; the identities taken at a session's start name a session's; what no note and no session names, found at a run's start, is the user's | `services/checks.fresh`; `algorithms/trespass.trespass`; `flows/run.told` |
| Note state | none, or unreadable; it names another line or another place; settled, its `before` equal to its identity; the line's tip holds the identity; the tip holds `before`; the tip holds anything else; the folder's index holds the place unmerged; git no longer holds the identity | one return of `namesCommitted` for each | `flows/step.namesCommitted`; `services/checks.NamesNoteShape` |
| Path | before a session starts; before a step's own commit; before main is taken in or the ticket merged; at a run's start; at a run's start within a merge in progress | each call of `namesCommitted` | `flows/step.session`, `commitStep`; `flows/run.round`, `told` |
| Record content | as the record command writes it; holding a withdrawn set; changed in part by `stdo retarget --write`; not as the record command writes it, by hand or by another tool; with the marks of a merge git could not make | opaque: a text by its identity | none: no code reads it |

## Operations

| Operation | Signature | Totality obligation | Code | Cases |
|---|---|---|---|---|
| place | definition file's path → the record's path | every string: the name without its last extension, where the name has one after its first character, and `.names.json`, beside it, as the manager names it | `algorithms/trespass.namesRecordOf` | `references.scenario.test.ts`, `s8.scenario.test.ts`, `session_result.scenario.test.ts`, each through it |
| apart | graph, places, adoption → the places a check's key leaves aside | the record's place is among them where the product adopts, and never where it does not | `algorithms/trespass.apart`; `flows/gather.asideOf` | for the record's place, no case; `checks_where_they_count.scenario.test.ts` shows the keys `apart` gives for what the framework records |
| write | site, manager → noted, then the check; the check without a record; cannot, with its reason | adoption × line × manager × whether this reading wrote × write: one result each, by the [cells](#cells) | `services/checks.fresh`, case `references`; `services/git.stored`, `underCommit` | the cells' cases |
| note | folder, place, line → the note: line, place, identity of what the manager wrote, identity the tip held there; or cannot | git stores the text and the file takes the note, or the check cannot be run | `services/checks.fresh`; `services/checks.NamesNoteShape` | `references.scenario.test.ts`, the D284 cases |
| commit alone | folder, line, note state, path → one commit of the record alone, logged as `commit made` with the why "the method's names record", and the note settled; the note settled with no commit; nothing | each note state has one result, by the [cells](#cells) | `flows/step.namesCommitted`; `flows/commit.committedText`; `services/git.unmerged`, `textOf` | the cells' cases |
| trespass | the identities at a session's start and after it → each file changed outside what the step writes | the record's place has no exception: a session's change there is returned as any other | `algorithms/trespass.trespass` | `cases/trespass.json`, the two cases of D284; `references.scenario.test.ts`, the D284 cases of a session's write |
| by hand | the folder at a run's start → the record alone first, then what is still not committed as the user's change by hand | the record is what a note names; anything else at the place is the user's | `flows/run.told` | `references.scenario.test.ts`, the D284 cases of a stopped run, of a merge and of the user's rewrite |

## Laws

- **The record is the file the manager wrote.** A file at the place is the record only where a note of this line and place names its identity, written in a reading on a ticket's branch of a product that adopts, after the record command exited with the record written: 0, or 1 for a withdrawn id declared again. Any other change there is ordinary. Cases: `references.scenario.test.ts`, the D284 cases, and the case "D285: a page that declares again an id the record lists as withdrawn".
- **Committed alone.** Each commit the framework makes of the record holds the record alone, holds the text the note names whatever the folder holds there, and says why: "the method's names record". It comes before the session that follows the reading, before the step's own commit, before main is taken in or the ticket merged, and before the user's change by hand at a run's start. A merge's commit holds what main brought, the record among it where main changed it. Cases: `references.scenario.test.ts`, "REQ-FLOW-001, D284: each commit on the ticket's branch", and the cases of a stopped run and of a merge. A write the framework did not note is not the record: the step's commit holds what the folder holds, that write among it, as [Open for the owner](#open-for-the-owner) states.
- **A session's write there is a trespass.** A working or evaluating session that changes the file, by the record command, by `stdo retarget --write` or by hand, changed a file outside what its step writes, and the user rules on it. On a yes the file stands as any the user said yes to; the next reading has the manager write the record again, and that is committed alone. Cases: `cases/trespass.json`; `references.scenario.test.ts`, the D284 cases of a session's write.
- **A user's edit is a change by hand.** A change of the file that no note names, found at a run's start, is the user's change by hand, named in the run's first words; no commit of the framework's holds the user's text as the record. Cases: `references.scenario.test.ts`, "REQ-FLOW-003-S1, D284: a names record the user rewrote by hand".
- **No standing without adoption.** On a product that records no adoption the framework writes no record, notes none and commits none alone, and the place is part of the folder for every key. Cases: `references.scenario.test.ts`, "REQ-ALG-008, D284: in a product that records no adoption".
- **Never on main.** No reading on main has the record written; the check reads the record main holds, and a record that lags main's pages makes main not done, so the simplest ticket's branch takes it up. Cases: `references.scenario.test.ts`, "D283: a run that reads main" and "REQ-ALG-011, D284".
- **Once a reading.** The record is written at most once a reading, before the reading's first reference check; a check kept from an earlier reading of the same content writes nothing. Cases: `references.scenario.test.ts`, "REQ-METHOD-007, D283: with a manager whose check judges, in a product that records adoption, the framework has the manager write the names record once a reading".
- **Never over a later commit or an unresolved merge.** The record is committed only where the tip holds at the place what it held when the manager wrote; never where the folder's index holds the place unmerged, nor where git no longer holds the text. The folder's file is left as it is. No case isolates these.
- **The manager's write runs no check again.** Where the product adopts, the place lies apart from every key but the reference check's, which holds whether the reading may write the record. No case isolates it for the record's place; `checks_where_they_count.scenario.test.ts` shows the keys `apart` gives for what the framework records.
- **The content is the manager's.** No code reads a field of the record. A withdrawn set, a change in part by `stdo retarget`, a hand edit and a merge's marks are text by identity; the next reading's record command writes the whole record from the pages, keeping every withdrawn id, and the check judges it. Cases: `s8.scenario.test.ts`, "every file the change does not concern is byte-identical".

## Cells

Each row is one cell of an operation: its inputs, the result, and the case that shows it, or "no case" where the result is read from the code alone.

| Operation | Inputs | Result | Case |
|---|---|---|---|
| write | the product records no adoption | no record is written; the check measures | `references.scenario.test.ts`, "REQ-METHOD-007-A4" |
| write | adopts; on main | no record is written; the check reads main's | "D283: a run that reads main" |
| write | adopts; on a ticket's branch; the manager has no record command | no record is written; the check runs as before, and the method's check gives its report as invalid where the record is missing | "REQ-METHOD-007-A1: with a manager whose check judges and that has no command for the names record" |
| write | adopts; the manager has no reference check | the check cannot be run and names what to install (D274) | "REQ-METHOD-007-A5" |
| write | adopts; on a branch; this reading wrote the record already | no second write | "REQ-METHOD-007, D283: with a manager whose check judges, in a product that records adoption, the framework has the manager write the names record once a reading" |
| write | adopts; on a branch; exit 0 | the write is noted; the check runs | the D283 and D284 cases |
| write | adopts; on a branch; exit 1, a page declares again a withdrawn id, the record written | the write is noted; the check runs and names the declaration as a `double-declaration`, which keeps the vector open for a session to give the element a new id | "D285: a page that declares again an id the record lists as withdrawn" |
| write | adopts; on a branch; any other exit | the check cannot be run, naming the command and its last lines; nothing is noted, and where the manager wrote the record all the same, the step's commit at the stop holds it beside the session's work (open for the owner) | no case; before D285 an exit 1 took this cell: "D285: a page that declares again an id the record lists as withdrawn" |
| write | adopts; on a branch; ran over or not started | the check cannot be run, naming the command; nothing is noted, and where the manager wrote the record before it was stopped, the step's commit at the stop holds it beside the session's work (open for the owner) | no case |
| note | git or the file refuses the note | the check cannot be run, naming what refused; `recordedFor` stays unset, so the reading's next check tries again; the step's commit at the stop holds the unnoted record beside the session's work (open for the owner) | no case |
| commit alone | the product records no adoption, or the line is main | nothing | "REQ-ALG-008, D284: in a product that records no adoption"; "REQ-ALG-011, D284" |
| commit alone | no note, or one unreadable | nothing | no case |
| commit alone | the note names another line or another place | nothing | no case |
| commit alone | the note is settled | nothing | the D284 cases, each after its first commit of the record |
| commit alone | the tip holds the noted identity | the note is settled; no commit | no case |
| commit alone | the tip holds `before`; the place is not unmerged; git holds the text | one commit of the text alone, logged; the note settled | "REQ-FLOW-001, D284: each commit on the ticket's branch" |
| commit alone | the tip holds anything else, a commit made since the manager wrote | nothing; the folder's file is left as it is | no case |
| commit alone | the index holds the place unmerged | nothing; the user resolves it | no case |
| commit alone | git no longer holds the noted text | nothing | no case |
| path | before a session starts | as commit alone | "REQ-METHOD-007, D283: with a manager whose check judges, in a product that records adoption, the framework has the manager write the names record once a reading" (the session finds the record committed); `session_result.scenario.test.ts`, "REQ-ALG-008, D283" |
| path | before a step's own commit | as commit alone; the step's commit never holds the record | "REQ-FLOW-001, D284: each commit on the ticket's branch" |
| path | before main is taken in or the ticket merged | as commit alone | no case isolates it |
| path | at a run's start | as commit alone, then the user's change by hand | "REQ-FLOW-003-S1, D284: the names record the manager wrote, which a run stopped before its commit left" |
| path | at a run's start within a merge in progress | as commit alone; the commit that completes the merge holds what the user resolved and what main brought, not the record | "REQ-FLOW-003-S1, D284: after a merge of main git could not make" |
| trespass | a working session writes the file with the record command | named; nothing of the step is committed | "REQ-ALG-008, D284: a working session that writes the names record itself" |
| trespass | a working session rewrites the file by hand | named; on a yes the branch ends with the manager's record, committed alone | "REQ-ALG-008, D284: a working session that rewrites the names record by hand" |
| trespass | an evaluating session changes the file | returned with the other files | `cases/trespass.json`, the D284 case of an evaluating session |
| trespass | a session runs `stdo retarget --write`, which changes the pages it moves and the record's entries of those pages | the record and the pages are named as changed outside what the step writes, where the step does not write those pages; on a yes, the next reading writes the whole record and commits it alone | no case |
| trespass | the product records no adoption; a session overwrites a tracked file at the place | named; the branch keeps the user's file | "REQ-ALG-008, D284: in a product that records no adoption" |
| by hand | the user rewrote the file and committed nothing | the user's change by hand, named first; the next reading's record committed alone | "REQ-FLOW-003-S1, D284: a names record the user rewrote by hand" |
| by hand | the user ran the record command with a drop or a restore, or `stdo retarget --write`, and committed nothing | the user's change by hand, as any | no case |
| by hand | a run was killed between the manager's exit and the note | the record is unnoted, so the next run commits it as the user's change by hand and names it first | no case; D284's limit |
| content | a record holding a withdrawn set | written, noted and committed by identity; the record command keeps the set | "D285: a page that declares again an id the record lists as withdrawn" |
| content | a later session of the step renames an id that a page the record keeps declared | the next reading's record command withdraws the old id unasked and writes the record, which is noted and committed alone; a later page that declares the old id is the cell of a record holding a withdrawn set | no case |
| content | a record `stdo retarget` changed in part | as any other change by its writer, a session's or the user's | no case |
| content | a record not as the record command writes it | the next reading's record command writes it whole | "REQ-FLOW-003-S1, D284: a names record the user rewrote by hand" |
| content | main taken in where both lines changed the record and git merges it | the merge's commit holds the merged text; the next reading's record command writes the record from the pages | no case |
| content | main taken in where git cannot merge the record | the run stops until the user resolves the merge (REQ-FLOW-008) | no case |
| apart | adopts: the manager writes the record between readings | no check of the folder runs again for it | no case |
| apart | records no adoption: a file changes at the place | it is part of the folder, and what a check of the folder judged is open again | no case; "REQ-ALG-008, D284: in a product that records no adoption" shows only that the place has no standing of its own |
| place | a name with an extension, with none, in a folder whose name holds a dot, or opening with a dot | the record's path as the manager names it | no case of each form; the cases use the name set-up writes |

## Open for the owner

- **A write the framework could not note.** Where the manager wrote the record and the check then cannot be run, because the record command exited with another code, ran over, or the note was refused, the step's commit at the stop holds the record beside the session's work, as it holds whatever the folder holds. The framework could commit such a write alone, or return the place to what the line's tip holds; either changes what a stopped step commits, which D284 did not rule.
- **Names a reading recorded bind the later sessions of the step.** The record is written after each session and committed before the next. A heading that a later session of the same step renames, or a page it removes, stays in the record, and the method's check reports it as a dead citation at the record's line until an alias restores it or a drop removes it. An id that a later session renames on a page the record keeps leaves the record's ids at the next reading and is withdrawn, so no later session may declare it again without a restore. The check's message names a drop by the record command, which a session that runs it makes as a trespass, and only the user restores. A draft's names so bind as a cited element's do.
- **A record git cannot merge stops the run.** Where main is taken in and git cannot merge the record, the run stops for the user, though the record command repairs a record a merge left unreadable, keeping every name and every withdrawn id either side kept. The framework could have the manager repair it within the take-in.
- **D284's limit.** A run killed between the manager's exit and the note leaves the record unnoted; the next run commits it as the user's change by hand, and says so in its first words.
- **The cells with no case**, above, and a test that reads this page's cells, as the method's own tests read the outcome table of its reference tooling.
