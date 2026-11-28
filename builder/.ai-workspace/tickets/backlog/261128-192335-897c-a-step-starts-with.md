A step starts with work where a gap is known, and with judgement where it is not; only delivered work is judged, and nothing is judged twice. Today seven separate conditions decide what a step does first, two of them disagree, and a line in the ticket's checklist stands where the content should be read. The intent and the product definition are not changed by this ticket.

How it is today. `step` in `src/flows/step.ts` starts a working session first where any of seven conditions holds: a first entry, read from the ticket's own line `began` (`firstEntry` in `src/algorithms/passes.ts`); a node the vector writes is not there; a check says no; the evaluation's resolution says no; the user's does; at the node the ticket enters at, the ticket's words differ from what the last resolution was given on; a node above changed and the vector declares no evaluation. REQ-FLOW-005 step 1 says the same in prose. The review of release 3.2.0 found what follows from it, each with a trial (`.ai-workspace/comments/fable/20261123T041500Z_REVIEW_3.2.0_core.md` and `20261123T074324Z_REVIEW_3.2.0_graph_sessions.md`):

- C-4. The line `began` is written before the first working session starts. Where that session fails or is cut off having written nothing, the next step is no first entry any more, so the content main held is judged though no work was done under the ticket.
- C-5. At the node the ticket enters at, a working session is started again in every run until a resolution is given; at every later node the evaluation comes first. After a node above changed, a vector with an evaluation is judged first and one without gets a working session first.
- C-6. An evaluation's no does not hold: after a working session that changes nothing, the same content is judged again, and a yes then closes the step.
- C-9. A step the confirmed term names is never started where nothing it rests on changed. A ticket whose first step leaves its node as it was is merged as done with no asset changed, and nothing says so.
- C-10. After the user's no, a working session that changes nothing is made twice, and the run stops with words that blame checks where the node has none; `show` then prints "held up at" with no name.
- Seen by the Executive on 23 and 24 November 2026: a requirement changed by hand while it waited for the user's answer was rewritten by a working session before the user was asked, against REQ-FLOW-005's own acceptance.

The product owner's words that govern, both of 22 November 2026: of a step, "when it enters a stage, it always has the current state of the workspace as that node is bound over it, the gap between the current state and future requirement is the work"; and of the ticket, "its the instructions of what needs to be delivered and a checklist of what has been delivered". The rule this ticket completes was set by ticket 261123-100659-a0d5, in words the Executive wrote as the user of the product, which the review reads as the claim: "the framework starts the working session; it judges or asks only after work under this ticket". That ticket made the rule hold for the first entry alone, and kept it by a line of the checklist.

Wanted:

1. Every vector of a ticket's confirmed term rests on the ticket. Such a vector is closed for the ticket only where, at each node it writes, the resolutions that accept the node were given under this ticket and stand for the content as it is. A resolution of a done ticket closes none of them. So every step of the confirmed term is made. The content a resolution under the ticket stands for holds the ticket without its term and without the framework's part at every node such a vector writes, as REQ-ALG-004 now says of the node the ticket enters at alone. A node the term's vectors only rest on is accepted as now, by whichever ticket's resolution stands. Under a term that is not a confirmed one, as for the simplest ticket, nothing of this item holds and resolutions are read as now.

2. One rule decides what a step does first, in place of the conditions of REQ-FLOW-005 step 1. A gap is known at a vector where:
   - a node it writes is not there; or
   - a check of a node it writes says no; or
   - the last resolution under this ticket at a node it writes is a no, of an evaluation or of the user, and that node itself is as the no was given on; or
   - the vector is of the ticket's confirmed term and nothing has been delivered by it under the ticket: each node it writes is as main holds it where the ticket's branch and main last met, and the ticket holds no resolution at any of them that was given on the content as it is.
   Where a gap is known, the step starts with a working session. Otherwise it starts with judgement: the checks, then the evaluation where the vector declares one and no resolution of an evaluation stands for the content as it is, then the user's question where the vector declares a decision and no answer stands for it. The rule reads the term, the resolutions the ticket holds, the content as it is and main's content, and nothing else. It reads no line of the checklist: the line `began` is no longer written, and where an earlier release wrote one it is not read. An inner vector of a vector of the confirmed term is of the term for this rule. The first vector for a ticket, which writes no node, does first what REQ-FLOW-004 says now.

3. Only delivered work is judged. Where a working session returns and has left every node the vector writes as it was when the session started:
   - where the step started on a no, the no still holds: no evaluation is made and the user is not asked again. The run ends as stopped. It says that the session left what was refused as it was, and names where the findings, or the user's reason, and what the session printed are kept; `show` says the same, and names no check where none said no. One working session is made, not two;
   - where the step started because nothing had been delivered under the ticket, the nodes are judged as they stand, and the evaluating packet, or the user's question, says that the working session left them as they were;
   - where a node is not there, or a check says no, the step goes on as REQ-FLOW-005 says now.

4. Nothing is judged twice. An evaluation is made only where no resolution of an evaluation was given on the content as it is; the user is asked only where no answer of the user was.

5. After the user edits the words of an active ticket and confirms the induction again, a no under the ticket still starts work at its node, and each node already delivered under the ticket is judged again before any session works on it.

6. The words that say a ticket is done say so where the ticket's work changed no asset.

7. The requirements, the design and `INSTRUCTIONS.md` say what a step does first by this one rule, in one place each, and say nothing that it replaces.

Done when tests that fail on build 3.2.1 pass, each with sessions started by the agent's command as processes of their own, on a built product:
- under a ticket whose term is the design and then the code, the first working session on the design fails, or its run is killed, having written nothing: the next run starts a working session on the design, and no evaluation is made before one returns;
- the same where the killed session had changed the design: the next run starts no working session first, and judges the design as it stands;
- under that term, the working session on the design leaves the design as it was: the evaluation is made, its packet says the session left the design as it was, and after its yes a working session is started on the code. The ticket is not merged unless a resolution under this ticket accepts the code;
- a ticket built to its end whose sessions change no asset: the words that say it is done say that no asset changed;
- an evaluation says no to the design, and the next working session leaves the design as it was: no second evaluation is made, the run ends as stopped and says the session left what was refused as it was;
- the user says no to the requirements, and the next working session leaves them as they were: one working session is made, the run ends as stopped, and its words name the user's reason and no check;
- a requirement is changed by hand while the requirements wait for the user's answer: the next run asks the user to accept them as they stand, and starts no session first;
- on main with no ticket, the intent is changed by hand and accepted: the run asks the user about the product definition as it stands before any session works on it;
- the user edits the words of an active ticket whose requirements the user had accepted, and confirms the induction again: the next run asks the user about the requirements as they stand, and starts no session first.
And every acceptance of REQ-FLOW-005 that this ticket does not change passes as it does.

What stands. Guard rail 1: the framework decides what a step does, from the workspace and the ticket, and no session's report decides it. Guard rail 3: each decision reads the workspace as it is now; a line of the checklist decides nothing. Guard rail 5: the packet and the question hold references and no copy. Guard rail 7: the framework says nothing on how a session does its work. The product definition's "Only what depends on the change is built again" holds: the steps of a confirmed term depend on the ticket, which is the change.

Not in this ticket: what the question and the evaluating packet count as changed (finding C-7), the command a packet gives for a node as it was (G-12), the induction's sentence on the assets left as they are (G-15) and the row of REQ-PARAM-003 on a no of the user (C-16), each of which a later ticket takes; making the ticket a declared node of the governing graph, removing the mark `first` and stating in the graph file what each vector rests on and writes, which is the rest of finding G-2 and changes the graph language; the order of a term's steps; the count of sessions and the limits of a run; the words of messages this ticket does not name.
