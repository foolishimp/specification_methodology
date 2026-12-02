# Goals

The first wave has four goals.

1. **Define the product.** The intent, the product definition and the
   requirements are written, and the product owner has accepted each of them.
2. **Decide the loans.** The graph language, the registry, the higher-order
   graph functions and the event log are each examined in the loaner source and
   tested against the intent's guard rails. For each, the product owner decides
   whether it is taken as code, taken as a design and written new, or left.
3. **First build.** The framework sets up the smallest governed product and has
   the agent build it end to end, as scenario S1 describes. It is the first
   thing built, and every later change keeps it working. The result is verified
   from the workspace alone. The first build is the library and the
   command-line program over it. The program for the Model Context Protocol and
   the service follow, each as a ticket, over the same library. So does
   building several tickets at once.
4. **Use it on itself.** After the first build, the next change to this product
   is asked for in a ticket and built by the installed product.

## Everything released on the method's new basis

The work wave is the one the owner set on 30 November 2026: everything on
the method's new basis released together, STDO Builder with the method
release it stands on and gives to products.

The owner selected K-1, R, E and N after STDO Builder's last published release. K-1 (withdrawn or put-back tickets), R (reporting the user's changes by hand), the corrective M (committing a session's files as that step's result) and the later covered-context work have reached local main. The [completed context ticket](../.ai-workspace/tickets/completed/261126-142522-5e02-give-an-activated-worker.md) records its boundary. The portable provider qualification and E are complete on local main. Independent review accepted the combined N source. Formal native acceptance and merge, remaining phase and installed gates, and the local cut are pending. Publication needs the owner's decision.

| Work order | Outcome |
|---|---|
| [E](../.ai-workspace/tickets/completed/261128-192335-897c-a-step-starts-with.md) · Step entry | A step starts with work where a gap is known, and with judgment otherwise. Only delivered work is judged; the same unchanged result gets no second judgment. |
| [N](../.ai-workspace/tickets/backlog/261128-192337-2da4-nothing-the-framework-prints.md) · Process identity | When Builder names a process, its output and event log expose no process-environment entries. For this release the owner accepts PID/start and the bounded, independently verified executable when available. Ordinary arguments are omitted. An independent review of the source said yes. The former ordinary-argument P2 is resolved for this release. |

### Deferred scope

H (commit exactly what was compared), I (keep session-start identities beyond an agent's Git reach) and F (check the actual disk before a path from main can overwrite an ignored file) remain deferred. F includes an incoming path differing only by case overwriting an ignored local file on a case-insensitive filesystem. The eight further priority-two groups are:

| Group | Work retained |
|---|---|
| M · Status wording | Make `show` and run wording agree with what actually happened (G-7, G-18, C-20). This is a separate item from the completed M on session-result commits. |
| L | Make event-log entries describe Builder's own actions (C-15, C-19, G-14). |
| Q2 | Correct question counts for new, binary, emptied and removed files (C-14). |
| S2 | Recover interrupted setup, bind one Definition per folder, and refuse unusable or out-of-scope graphs (R-14, R-15, G-8). Repeated setup with First then Second reports Second while settings still select First (P3). |
| W2 | Describe Git settings/hooks/exclusions, pushes, amended commits, stopping merges and the scope of decisions about main, including K-2 and K-3. |
| P2 | Correct the user pages for repository boundaries, push, reset, stale packet wording and unfinished merges. |
| T | Bound surviving test processes, remove network prerequisites from test execution, address temporary directories and isolate the timing test. |
| X2 | Address library process termination, merge comparison errors, ignored-file check reuse, stand-in history and remaining G-12 packet issues. |

Four later riders were taken out of E and deferred separately: count changes from last accepted content (C-7), make the evaluation's file-list command return paths (G-12, on a reference to earlier content that shows file names only), name unchanged assets in the induction question (G-15), and correct how the parameter table counts a user's no (C-16).

Other recorded follow-ups are the rewritten-title process mark (outside N), wording about a put-back branch subsequently merged, and the costly silent command check on induction. Further owner rulings remain open for graph-declared tickets (G-2), event-log tracking (G-5), user instruction files (G-10), C-17, C-22, R-25 and history (R-19). R-17 remains deferred as tampering; no acceptance depends on G-17.
