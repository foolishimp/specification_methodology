# History HTML representation

Status: completed and published.

Owner request: turn root `history.md` into a scrolling HTML representation;
record that the work began in mid-2024.

Scope: root historical commentary and its presentation across the documented
project lineage. No Product definition or normative method change.

Triage: presentation realization, with an owner-supplied historical clarification.
The historical cut remains 21 November 2026.

Activation: Codex changes from read-only Executive assessment to Writer for
`history.md`, `history.html`, `scripts/build_history.py`,
`scripts/history_template.html`, and this record. The grant covers local edits,
generation and disposable local preview/verification files. The owner's earlier
instruction to commit and push the history remains the authority for a scoped
Git commit and fast-forward publication of these four presentation/source files.
Use a checkout based on remote main to avoid publishing unrelated local commits.
Unrelated dirty work and immutable releases are outside the grant.

Acceptance: retain the full historical narrative and source relationships;
make the mid-2024 beginning explicit; distinguish recollection, surviving
check-ins and model launch dates; produce a self-contained, responsive HTML
page with readable diagrams, chapter navigation, keyboard access and reduced
motion support. Verify desktop and mobile rendering and local links.

Chronology sources checked: OpenAI introduced ChatGPT using GPT-3.5 on
30 November 2022; Anthropic introduced Claude on 14 March 2023; GPT-4o was
announced on 13 May 2024; Claude 3.5 Sonnet appeared in June 2024. The owner's
mid-2024 project start is distinct from these product launch dates.

Implementation: `history.html` contains the complete narrative, thirteen chapter
sections, three static SVG source diagrams, fifty source references, a sticky
chapter navigator, reading progress, mobile chapter selection, print styles and
an embedded download of the exact Markdown source. There are no external runtime
assets or dependencies. The generator requires Markdown 3.10.2 and records the
source SHA-256 in the HTML. Local release-note links are bound to source commit
`225284646a5f975c2c4a3aec6e8ef70a97000d3d`, whose sixteen cited note paths were
checked with `git cat-file`.

Verification: desktop 1440x1000 and mobile 390x844 browser rendering; chapter
navigation and current-chapter indication; keyboard expansion of diagrams and
sources; matching embedded Markdown digest; no diagram-label overflow; no page
horizontal overflow; reduced-motion behavior; print layout selection; complete
chapter/diagram inventory with JavaScript disabled; and direct `file://` loading
with network disabled and zero script errors. The three original Mermaid graph
node inventories and all edges are consumed by the SVG renderer. Browser checks
found and resolved long diagram labels and a duplicated scroll offset.

Publication includes only `history.md`, `history.html`, `scripts/build_history.py`
and `scripts/history_template.html`. This work record remains local commentary.

Published to `origin/main` at `6e6add921f7a5c68b9238ecb2887dbe7ff380b68`. The commit contains exactly the four declared public files. Remote ref readback and all four file digests match the locally verified bytes.
