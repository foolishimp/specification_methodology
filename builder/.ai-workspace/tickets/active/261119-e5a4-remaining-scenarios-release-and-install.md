# The remaining scenarios, the release and its install

- kind: feature
- from: REQ-VERIFY-001, REQ-INTERFACE-003, goal 4

The first build runs scenarios S1, S2, S3, S5, S7 and S9. This ticket builds
what scenarios S4, S6, S8 and S10 need: a vector carried out through inner
terms, set-up over an existing system, and the run limits and measurements of
the parameters. It also builds the release and its one-command install, so
that the next change to this product can be built by the installed product.

## Acceptance

- Scenarios S4, S6, S8 and S10 end as they should with the stand-in agent.
- The product installs from its release with one command, and scenario S1
  ends as it should on the installed product.
- The measurements of REQ-PARAM-002 are taken and reported.
