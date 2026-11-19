# Sessions run in isolation

- kind: feature
- from: bug item QA-01 of the first build, and the limit stated in REQ-ALG-008

A session is run apart from the rest of the machine, so that guard rail 1
holds against an agent that sets out to break it. Three things are closed: an
object forged inside git's own store, a process a session leaves running after
its return, and a check command the session wrote that does something else
when the framework runs it.

## Acceptance

- Each of the three is tried in a test, and none changes main or a protected
  file unseen.
- Scenario S1 ends as it should, with the stand-in and with a live agent.
