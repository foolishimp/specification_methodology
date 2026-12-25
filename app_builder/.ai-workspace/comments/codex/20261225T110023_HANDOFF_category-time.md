# HANDOFF — Each category has its own meaningful time

- **Author** Codex
- **Date** 2026-12-25T11:00:23+10:30
- **Addresses** [How peer models compose](../../../specification/PRODUCT.md#how-peer-models-compose) and the [parallel subsystem sessions](../../../build_tenants/main/parallel/README.md)
- **Status** Open · agreed direction for the next Product revision

## Summary

Jim agreed that **each domain category has its own meaningful time**. The shared temporal calculus supplies rules for relating those meanings. A timeline chooses a reference axis for display. Moving or rescaling that axis leaves the underlying facts, dependencies and decisions unchanged.

## Analysis

A [model can belong to several categories](../../../specification/PRODUCT.md#what-the-author-is-working-with). Its published operations therefore need to say which temporal meaning applies to each input and output. A trade amendment orders revisions. A risk estimate refers to a valuation instant. An accounting rule determines which period can admit the result. Sharing a timestamp establishes neither a dependency nor permission to use the result.

The [lifecycle study](../../../build_tenants/main/studies/lifecycles/README.md) demonstrates a wait for both closing results. It assumes immediate observation. The existing [evidence rule](../../../specification/requirements/COMPOSITION.md#req-compose-005-bound-repetition-and-preserve-evidence) preserves what was known at a decision. The [connection rule](../../../specification/requirements/APPLICATION.md#req-flow-002-validate-the-meaning-of-connections) requires explicit temporal mappings.

## Recommended action

Use one counterexample across the sessions. A risk result describes exposure at 17:00. The controller first receives it at 17:32. Under a rule that admits only results received by 17:00, the original close lacks that result. Under a rule that waits for both inputs, work can continue at 17:32. Preserve the same result identity and both times in either run.

Have the model declare the applicable rule, the simulation evaluate it and both views explain the outcome from the same history. When the mapping is missing, leave eligibility unresolved. The choice of mathematical representation, including fibrations, remains open.
