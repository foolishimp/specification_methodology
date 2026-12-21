# Explicit Product dependencies

## Purpose Context

Required independent Product: `urn:stdo:product-definition:purpose-context`, located
by `purpose_context/stdo_purpose_context.json` in this checkout. It owns reusable
purpose indexes, canonical authoring instructions and context construction.
[DEPENDENCIES.json](DEPENDENCIES.json) pins its PUBLIC_MANIFEST.json and every
transitively enumerated public member. Skills consumes its public CLI unchanged.
The source root may be relocated only with an explicitly supplied root whose exact
manifest and members still match. No implicit sibling-source substitution occurs.

## Native method and history

The selected installed STDO method owns core workflow instructions. Its exact
manifest and canonical plugin are checked independently of Purpose Context.
The Skills inventory, native method manifest and Purpose Context public manifest
have distinct identities. Earlier installations retain their own installers
and receipts.
