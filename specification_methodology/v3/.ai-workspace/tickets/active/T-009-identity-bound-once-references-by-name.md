# T-009 An identity is bound once; every other page refers by a stable name

| Field | Value |
|---|---|
| id | T-009 |
| title | An identity is bound once; every other page refers by a stable name |
| type | defect (structural) |
| ticket_category | implementation_migration |
| status | proposed; not started; scope and release target are the owner's |
| priority | set by the owner |
| owner | Jim |
| assigned | none |
| goal | A change to a release, a file or a section order repairs one generated record, not every page that mentions it. |
| change_class | `requirement_reprice` (proposed; the owner may rule it `product_reprice`) |
| re_entry_point | this source project's requirements, then the standards |
| intake_source | Owner, 1 Dec 2026: "when i have them build specifications and world models, a significant effort is spent refactoring versions numbers or identities witin documents, any time anything changes every refernce is broken and everthing needs to be repaired with cascading complexity"; then "this is a monumental waste of tokens when we should be applying every best of breed process for low coupling, inversion of control patterns, binding strategies, modularity etc." |
| dependencies | The release target (3.3.0 held and repaired, or the next line) is undecided |
| created_at | 2026-12-01 |

## The defect, with the evidence in hand

Authored pages carry identities that change for reasons unrelated to the page's meaning.

- Moving Builder from candidate rc.6 to rc.7, with no change of meaning: 15 files, 135 lines added, 98 removed (`5520d3f40..bed8d5777`). The move before it: 16 files.
- Rebuilding the Purpose Context index on rc.7: six rules amended because their grounds are anchored by line range.
- An outside verdict binds the whole cut, so any repair voids it.
- The method's own pages cite sections by number about 4,600 times (pattern count, unchecked), and a model writing a product's specification copies that pattern.

## Four kinds of identity, and the rule for each

| Kind | Today | Rule |
|---|---|---|
| Release identity | copied into the definition, start-up block, README, tests, fixtures, decisions | bound in one file; every other page says "the basis" |
| Content digest | quoted in authored text, which is itself hashed | held only in a generated lock; never in authored text |
| Position (section number, ordinal id, line range) | cited directly | cited by stable name; position computed at read time |
| Identity in a name (index id, archive name) | version inside the name | name states purpose; version lives in the lock |

## Design, in the terms the owner named

- **Low coupling.** A page depends on a name, never on a version, digest or position.
- **Inversion of control.** A page does not say which release it stands on. The product definition is the one composition root; the manager resolves a name to the exact member at read time and hands it to the session (the packet already does this in Builder).
- **Binding strategy.** Authored text binds late, by name. Exact binding exists in one place, a generated lock, as a package manifest and its lock file do. Evidence (a verdict, a qualification) binds exactly, but to the digests of the sections it rests on, so an unrelated change does not void it.
- **Modularity.** Each page publishes a stable interface: named sections and ids that are never renumbered. Reordering inside a page breaks no consumer. A reference breaks only when the named thing is removed or changes meaning.
- **One source, generated views.** Anything that must repeat an identity for a reader is generated and never edited.
- **Enforcement.** The manager's check refuses a version, digest, section number or line range in authored text outside the owning file. Without this a model reintroduces the pattern.

## Done when (draft, for the owner to amend)

1. A new cut of the method changes one generated file in a governed product and no authored page.
2. Inserting a section, requirement or decision changes no existing reference.
3. The manager's check fails a page that copies an identity, and passes the method's own pages and Builder's.
4. Editing a section voids only the evidence that rests on that section.
5. Measured on Builder: the rc.6 to rc.7 move, replayed, touches one file.

## Not decided

- Release target: hold 3.3.0 and include this, or publish 3.3.0 as cut and make this the next line.
- Whether a product specification the method governs must pass the check, or is only advised to.
