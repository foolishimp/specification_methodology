Proposal · Review a Multiverse change inside an assistant
Revision 1 · embed-review
Review 7d5083238f73aab4d0a64aa5195813a892088b46551e3a675764fc6056ca8b8e
For backlog consideration only. No authority to run, approve, release or deploy.

Original request
i just realised if our builder was a microfronted + mcp interface

i coudl embed the capabiity

Executive interpretation
Keep the conversation in the chosen host. Offer the same Multiverse proposal, its sources and the STDO Builder intake record as a capability the host can display inside that conversation.

Intended outcome
A modeller can open an exact revision from an assistant, inspect how people and programs would deliver it, and return a correction from that step without repeating the work.

Proposed change
Use the existing Multiverse review component as an embeddable view. Give an MCP host typed tools for reviewing a change, following evidence and preparing a revision. Expose verified Builder intake as an observation. Return the selected context to the conversation on request.

Assumptions
• The host may support MCP tools alone or also display a sandboxed MCP App.
• A trusted operator selects which review and recorded ticket an assistant may inspect.

Constraints
• Use the same checked Multiverse revision in both views. Preserve the original when receiving feedback.
• Opening, replaying and resuming cannot submit work, start a run, answer an owner decision or change the project.
• Serve only the selected material. Keep the review useful if the host cannot embed a view.

1. Describe a change · human · Modeller
Explain the outcome in the assistant already in use. Keep the original words and identify which decisions are still open.
Source ["builder","1","owner"]

2. Compose the proposal · mixed · Executive
Turn the request into a reviewable flow with pinned evidence. Keep the proposed interpretation separate from the human request.
Source ["multiverse","1","obligation"]

3. Open the same review · program · Multiverse
Give an MCP host a structured reading and an optional interactive view of that exact proposal. A standalone review remains available.
Source ["stdo-ux","1","effects"]
Source ["calculus","1","update"]

4. Check the Builder record · program · STDO Builder adapter
Match an observed ticket to the reviewed revision and distinguish a recorded backlog entry from execution. Explain when evidence is unavailable.
Source ["calculus","1","decide"]
Source ["stdo-ux","1","receipt"]

5. Return one correction · mixed · Modeller and Executive
Select a step and carry it back to the assistant with a correction. Prepare the next revision without overwriting this one.
Source ["multiverse","1","play"]
Source ["stdo-ux","1","proof"]

Checks to run
• Read the same review with the seed, an MCP tools client and an embedded display. Match the full revision identity and the cited sources.
• Select a step and return a correction with the exact revision. Try a second subject through the same controls.
• Check a genuine isolated Builder ticket against its proposal. A changed ticket or a newer proposal must not inherit that receipt.
• Keep the original standalone proposal and the assistant handoff usable after a restart.

Open questions
• Which assistant should we try with a live account first?
