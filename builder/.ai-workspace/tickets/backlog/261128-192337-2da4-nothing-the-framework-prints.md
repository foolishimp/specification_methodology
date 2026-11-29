Nothing the framework prints or writes to the event log carries an entry of a process's environment. Today, where a run names a process, it gives the command line as `ps` prints it, and for a process that has rewritten its own title that carries entries of the process's environment, a secret among them where it holds one. The intent and the product definition are not changed by this ticket.

How it is today. Seen by the Executive on 23 November 2026, stated as a limit in the note of release 3.2.1, and tried on release 3.2.1 on macOS on 26 November 2026 with a script agent.

- A run reads the table of processes twice, without each process's environment and with it: `ps ... -o pid=,ppid=,pgid=,stat=,lstart=,command=`, and the same with `-E` on macOS and `e` on Linux (`table` and `processes` in `src/kit/supervised_child.ts`). One function puts a process into words, `named` in that file: its number, when it started, and its command as the reading without the environment gives it.
- A process that rewrites its own title, as perl's `$0 = "..."` does, leaves its argument area padded. For such a process `ps` on macOS, asked for the command alone, prints the title, a run of spaces, and then entries of the process's environment, as `NAME=value`. In the trial a session leaves such a process working in the folder, in a session of processes of its own, with `MARKER_N=marker-n-73519` in its environment. The run is cut off and says: "the framework cannot place the process 58737, started Thu Nov 26 02:27:40 2026, running retitled-by-itself", the spaces, "PATH=/usr/bin:/bin MARKER_N=marker-n-73519". The run after it is refused with the same words. The event log's line "run ended" holds them. What `show` says does not.
- Where a process begins between the two readings, the reading without the environment does not hold it, and its command is taken to be its whole line of the reading with the environment, every entry of its environment with it (`const command = same ? plain.line : p.line` in `processes`). Read in the code and not tried: the time between the two readings is short.
- A process with an ordinary command line is named by that line and no entry of its environment. Tried: "running /usr/bin/perl -e sleep 300 one two".

Wanted:

1. Where the framework names a process, in a run's words, in what `show` says and in the event log, the command it gives holds no entry of that process's environment, and is no longer than a length the requirements state. A process whose command line is ordinary is named by it as today, up to that length.
2. `INSTRUCTIONS.md` says, where it says how a run names a process, what the command it gives is.

Done when tests that fail on release 3.2.1 pass, on a built product:
- a session leaves a process that has rewritten its own title and whose environment holds an entry with a marker value: the run names the process by its number, and the marker is in none of the run's words, of what `show` says, or of the event log's lines; the same holds of the run after it, which is refused;
- a session leaves a process with an ordinary command line: the run names it by that command line, as today.
And, where the test gives the framework the table of processes:
- a process that the reading without the environment does not hold and the reading with it does is named by a command that holds no entry of its environment.
And every acceptance of REQ-FLOW-001 on the processes of a session that this ticket does not change passes as it does.

What stands. Guard rail 6: the log records the framework's own events. The framework still names every process it ends or cannot place, by its number and when it started, so the user can find it. It still reads each process's environment to find a session's mark (D212); what it reads there goes into no word of its own.

Not in this ticket: what a session itself prints; the files of a session's own; and one more thing the trial showed, which a later ticket takes: a process that has rewritten its own title and holds the session's mark is not known by the mark, since `ps` gives the mark's entry as part of its command, so the framework names it and cuts the run off where it could have ended it.

## Source check-in status, 29 November

Independent verification of main `b76698b2a` against the requirements accepted at `52fbd9ad4` passed the unmatched-row repair. The CLI refused the answer and retained PID/start alone when the plain observation disappeared or the PID had a different start. The cache control kept stale text out. A matched command preserved `make CC=cc two` and exactly 200 Unicode code points. A rewritten title in a matched plain row still exposed the synthetic marker.

On the separate source candidate `10c5f37df`, controlled tests closed the S14 environment-collection finding (P2) and the host-visibility assumption (P3). Linux-style observations used fabricated rows on macOS. Native Linux remains unverified. The candidate still omits ordinary arguments (open P2). The native build NO remains on its original subject. N awaits the Product owner's ordinary-command decision. The inherited table-error recovery wording (P4) stays deferred.

## Owner ruling, 30 November 2026

Jim accepted the reporting limitation for 3.2.2: “its acceptable design limitation for 3.2.2”. The run, `show` and event log identify a process by PID/start and may add its independently verified, bounded executable path. An unavailable or mismatched lookup yields PID/start alone. All current arguments, including ordinary operands, are omitted. This supersedes the ordinary-command acceptance above for 3.2.2 and does not change process ownership, refusal or signalling. The earlier native NO remains on its evaluated subject. The combined source is submitted for independent verification under the revised criterion.

## Independent source verdict, 30 November 2026

YES on combined source e241795e91d1185f04586c18f99c9ba45f3cf639. Five fresh macOS reporting cases passed. Initial run, later refusal, show and the persisted log for ordinary and rewritten children omitted the checked arguments and synthetic environment markers across all eight observations. The former ordinary-argument P2 is resolved under the owner’s 3.2.2 ruling. No P1 or P2 remains in the reviewed N scope. Native Linux remains unverified and the inherited table-error wording P4 stays deferred. The formal native NO stands on its original subject. Formal native acceptance and merge of the revised subject and final installed qualification are pending under the installation hold.
