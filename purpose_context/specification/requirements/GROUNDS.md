# Rule grounds by name

A rule of an index rests on named text of its selected source. These
requirements make each ground a stable name and a rule's standing a function
of the text it names. They apply to an index whose authored source is
`authoring/<index ID>/`; earlier indexes, their recipes and their generators
stay exact as recorded. They change neither the index profile nor the runtime.

| ID | Observable obligation | Deciding negative case |
|---|---|---|
| PC-G01 | An authored rule names each ground by source member and heading words, adding the enclosing heading, `lead` (the heading's own text before its first subheading) or the ID of one table row or list item only where the heading alone does not name the ground. The build resolves each name under the section extent rule of the selected method and records the resolved extent and the digest of that text in a generated record, never in the authored rule. | An authored rule that carries line intervals, or a ground that carries any field beyond its name, refuses. A missing or ambiguous heading or item refuses the build; no position is guessed. |
| PC-G02 | A rule's standing depends only on the digests of its own grounds' text, held in a generated review lock. A changed ground marks exactly the rules resting on it for review; the build refuses until each marked rule is re-entered and accepted, and acceptance rewrites only that rule's lock entry. | Lines moved by an edit outside a rule's grounds leave its standing and the lock unchanged. An edit inside a ground cannot build without marking every rule that rests on it, and acceptance of an unmarked rule refuses. |
| PC-G03 | A quotation a rule carries is declared with the rule and checked against the text of its resolved grounds at every build. | A quotation that no longer occurs in the rule's grounds refuses. |
| PC-G04 | An index ID, its corpus subject and its purpose state purpose. The method release is bound once, by the method source the build selects, and appears only in generated records. | A new cut of the method whose grounds are unchanged changes no authored rule, index ID or purpose. |
| PC-G05 | Finite controls show the property: an unrelated paragraph inserted above a ground changes no rule's standing, and one sentence edited inside one ground marks exactly the rules resting on it. | A control that edits no shared ground, or marks a rule whose grounds do not contain the edit, proves nothing. |

Standing decides the author's re-entry, not what an exact assessment binds.
Any member edit still changes the corpus identity, and moved lines change the
generated intervals of the index, so an assessment bound to the whole index
and corpus is still replaced under PC-S09 and PC-R16.
