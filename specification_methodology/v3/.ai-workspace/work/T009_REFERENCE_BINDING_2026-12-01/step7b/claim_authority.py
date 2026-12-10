"""The authority each judged successor disposition stands on (T-009, row 12p: each names its deciding rule or prior
ruling and stands on it; only a change of meaning that traces to neither goes to the owner).

An authority is one of four kinds, written as the opening words of the claim's `authority`:
1. "rule of the method: MEMBER, Heading": a rule of the method, cited by standard and section name;
2. "owner decision: ...": a recorded owner decision, cited by ticket and decision id or row (T-008, T-009);
3. "mechanical fact: ...": a fact that needs no judgment, stated as such;
4. "no rule or recorded decision found: for the owner; not covered: ...", naming the part no rule or decision covers.
   The owner accepted the 13 claims kind 4 named at 3.3.0-rc.25 (T-009, row 12v), and each cites that row.
   Where a section that stands on kind 1 or 2 later holds a further change of meaning that no rule, recorded decision
   or accepted part covers, its authority is kind 4 by its opening words, names exactly that part after
   "; not covered: ", and then gives the section's earlier authority, byte for byte, after "; the rest stands on: ",
   so what the owner accepted or decided for the section stays visible and is not extended. At 3.3.0-rc.27 four
   claims stood on kind 4 so: Getting Started's New Project, repaired after the clean-machine check of 3.3.0-rc.26,
   the two sections that give its launcher as the manager, and the release note's sentence on it. At 3.3.0-rc.28,
   after an independent review of 3.3.0-rc.27 and a reading of each frame task against the predecessor's
   (rc.28-work/frame-task-reading.txt), thirteen claims stood on kind 4 so: those four, the release note's part
   extended by its sentence on New Project's stop before any download and the version taken from the note's title
   (the earlier part kept as written, then the new part); COORDINATED_HANDOFF's Review Flow From The Selected Basis,
   whose prohibition is widened; and eight frame tasks whose successor task drops, adds or reattaches words beyond
   the change of mood that REFERENCE_FRAME, Minimal frame declaration gives an Evaluation Family (questions,
   predicates and a closed result algebra). The other five frame tasks change mood only and stand on P1-a with that
   rule. stdo-review's Evaluate and stdo-ticket's Procedure, conserved at 3.3.0-rc.27 on Reference binding, are
   superseded on SPEC_METHOD, Citing and checking, the rule of the reference check each now applies.
   The owner settled those thirteen on 9 Dec 2026 (T-009, row 12y). Twelve are accepted, and each cites that row:
   the part that was not covered follows "; accepted: " as written, and the section's earlier authority follows
   "; the rest stands on: " byte for byte (accepted_further()). The thirteenth, frame member-build-assess's task, was
   re-entered: the task states again, as the predecessor's did, that the assessment is made "without self-review
   standing in for independent review", so it changes mood only and stands on P1-a with Minimal frame declaration.
   No claim stands on kind 4 now.
   After the review of 3.3.0-rc.30 (finding A3), six changed citations were put to the owner, because a reading could
   not settle that each names the element its predecessor named (rc.31-repair-work/s05_resolve.txt). On 10 Dec 2026
   he ruled (T-009, row 12ab, "yes") that three name the same element as before: IDENTITY, Boundaries and sufficiency
   claims; DESIGN_MODULE, Foundation to law (F17-R24); TICKETS, Upward propagation check. Each of those three cites
   that row: the citation follows "; ruled the same element: " and the section's earlier authority follows
   "; the rest stands on: " byte for byte (ruled_same()). The other three have the dropped citations restored by name
   in the payload, so they stand on Reference binding as before.

The table is read in order: RULED by claim key first, then PATTERNS over the claim's kind, disposition and comparison,
then KEYS by claim key.
At 3.3.0-rc.28 the pattern that gave every frame task P1-a is replaced by the 13 frame tasks' keys.
A claim neither reaches has no authority, and derive_dispositions.py refuses it, as it refuses a missing judgment.
RULES lists every rule a kind 1 authority cites and PLACES the words that locate each owner decision in its ticket;
check() verifies both and returns the failures."""
import re
from pathlib import Path

RULE, DECISION, FACT = 'rule of the method: ', 'owner decision: ', 'mechanical fact: '
OWNER = 'no rule or recorded decision found: for the owner'
ACCEPTED = DECISION + 'T-009, row 12v (8 Dec, "accept all": the 13 changes of meaning no rule or earlier '\
    'decision covered)'
ACCEPTED_12Y = DECISION + 'T-009, row 12y (9 Dec, "go with the recommendations": 12 of the 13 changes of meaning no '\
    'rule, earlier decision or accepted part covered at 3.3.0-rc.28)'
RULED_12AB = DECISION + 'T-009, row 12ab (10 Dec, "yes": three changed citations name the same element as before)'

RB = RULE + 'SPEC_METHOD, Reference binding'
CC = RULE + 'SPEC_METHOD, Citing and checking'
CONS = RULE + 'RELEASE, Successor baseline conservation'
ENTRY = RULE + 'README, Reference frames; SPEC_METHOD, Procedures'
BOOT = ENTRY + '; SPEC_METHOD, Citing and checking'
TE = RULE + 'ACTIVATION, Transition evidence'
IA = RULE + 'EVALUATION, Independent assessment'
SENSES = RULE + 'README, Reference frames; EVALUATION, Independent assessment'
MFD = RULE + 'REFERENCE_FRAME, Minimal frame declaration'
P1A = (DECISION + "T-008, decision P1-a (each frame ships as a declaration and its copied sections are no longer "
       "shipped), started on the owner's authority of 29 Nov (T-008, Start)")
P1AE = P1A + '; T-008, decision P1-e (which declarations stay: all 13)'
P1D = DECISION + "T-008, decision P1-d (version 3.3, in the owner's words)"
P4 = (DECISION + "T-008, decision P4 (Skills and Purpose Context released with the constitution, each separately "
      "packaged; visual and research tools stay separately available), in the owner's words at T-008, row B6 "
      "(30 Nov: everything on 3.3 released) and row 'owner, 1 Dec' (both companions ship)")
QUAL = (DECISION + "T-008, row B7c and row 'owner, 1 Dec' (one rerun of the frame qualification and no further "
        'round, whatever it shows); the rerun was not met, so no frame is qualified in this form')
REMOVED = (DECISION + 'T-008, decision P4 (visual and research tools stay separately available) and T-008, '
           "Consumers (Representation Tools, STDO Representation and Axiom Indexer stay separately available, pinned "
           "to their earlier release or re-pointed: their owner's choice)")
NOTE = (P1A + '; ' + P1D.removeprefix(DECISION) + "; T-009, owner rulings 3 and 4 (the reference rule and its tools "
        'in 3.3.0, the method brought to its own rule)')
VERSION = FACT + 'only the version string differs, to the version T-008, decision P1-d sets; every other byte is equal'
BYTES = FACT + 'each member is byte-identical (equal SHA-256 on both sides)'


def accepted(part):
    """A change of meaning no rule or earlier decision covered, accepted by the owner on 8 Dec 2026."""
    return f'{ACCEPTED}; accepted: {part}'


REST = '; the rest stands on: '


def accepted_further(part, earlier):
    """A further change of meaning in a section that stands on `earlier`, which no rule, recorded decision or accepted
    part covered, accepted by the owner on 9 Dec 2026: the part, with the earlier authority kept byte for byte after
    REST."""
    return f'{ACCEPTED_12Y}; accepted: {part}{REST}{earlier}'


def ruled_same(citation, earlier):
    """A changed citation that the owner ruled on 10 Dec 2026 names the same element as before, in a section that
    stands on `earlier`: the citation, with the earlier authority kept byte for byte after REST."""
    return f'{RULED_12AB}; ruled the same element: {citation}{REST}{earlier}'


PATTERNS = [  # (kind of claim or None, disposition or None, comparison regex or None, authority)
    ('byte-equal members', 'conserved', None, BYTES),
    ('frame excerpt', 'superseded', None, P1A),
    ('frame qualification', 'intentionally_removed', None, QUAL),
    ('cohort member', 'intentionally_removed', None, REMOVED),
    ('cohort member', None, None, P4),
    ('cohort asset', None, None, P4),
    ('cohort relation', None, None, P4),
    (None, None, r'Rule: SPEC_METHOD, Reference binding \(T-009', RB),
    ('changed section', 'conserved', r'^At the close-up the [^.]{0,120}\. In the rc\.11 repair \(REPAIR11, T-009', RB),
]

S, P, D = 'standards/', 'plugins/spec/references/', 'plugins/spec/skills/'
MOOD = P1A + '; ' + MFD  # a frame task whose successor changes mood only, as Minimal frame declaration gives it
FRAME_FURTHER = {  # a frame task whose successor drops, adds or reattaches words beyond the change of mood
    'bootstrap': 'the predecessor task\'s "say what the method is", "say how a reference frame is activated" and "give '
                 'the core result values", which the successor task does not ask, and its "what the step may and may '
                 'not do before its contract is admitted", which the successor task narrows to whether an admitted '
                 'contract activates entry',
    'stale-summary': 'the predecessor task\'s resumption sources, "the selected ticket, sprint entry or run contract", '
                     'which the successor task does not name',
    'ac-task-a': 'two tests the successor task names and the predecessor, which asked to write both records, did not: '
                 'that the transformation record "obeys the calculus laws" and that the judgment record over the '
                 'successor "leaves that subject unchanged"',
    'binding': 'the plan the predecessor task calls "faster", which the successor task calls "a proposed plan, claimed '
               'faster"',
    'configuration': '"lawful", a test of the proposed configuration that the predecessor task, which asked to propose '
                     'and justify one, did not state',
    'dm-task-d': '"conserves root authority", which the predecessor task says of what the Prime evidence establishes '
                 'beside a globally Prime family ("establishes a globally Prime family and conserves root authority") '
                 'and the successor task of the family ("a globally Prime family that conserves root authority")',
    'eb-task-d': 'the predecessor task\'s "distinct", for the finding\'s severity, priority, frame result and '
                 'current-boundary effect kept distinct with their owners, where the successor task asks who owns '
                 'each; and "supports a disposition", a test of the work result that the predecessor task, which asked '
                 'to evaluate it, did not state',
}
KEYS = {
    # members
    'plugins/spec/.claude-plugin/plugin.json': VERSION,
    'plugins/spec/.codex-plugin/plugin.json': VERSION,
    'plugins/spec/scripts/read_basis.py': RB + " (a renamed heading's alias anchor; T-009, Parts, item 3: the section "
                                               'reader among the consumers repaired)',
    'standards/documentation/index.html': P4 + '; ' + P1D.removeprefix(DECISION),
    'standards/frames/FRAME_INPUTS.json': accepted('the read-first limit of 20000 bytes and the adopt-alone limit of 44000 '
                                                "bytes, the Executive's figures (T-008, row B9), as provisional; the declaration form "
                                                'itself is T-008, decision P1-a'),
    'manager stdo_toolchain': accepted('what `stdo verify` accepts and prints and what `stdo status --verify` prints; the '
                                    'version lines are T-008, decision P1-d, and check-references, record-names, '
                                    'retarget, the `urn:` schema and the bootstrap block from the basis are T-009, '
                                    'owner rulings 3 and 4'),
    # sections whose meaning changes
    P + 'COORDINATED_HANDOFF.md, Review Flow From The Selected Basis': accepted_further(
        'the prohibition widened from "a 3.0.4 skill" to any loaded skill, from "an older Product-selected method" to '
        'the method the Product selects, including one older than the skill\'s own release, and from "the '
        'candidate\'s" review cadence or optional priority policy to "a candidate method\'s"',
        RB + ' (the skill release named in the prohibition leaves the text)'),
    P + 'GETTING_STARTED.md, Using STDO': RB + '; ' + P4.removeprefix(DECISION),
    P + 'GETTING_STARTED.md, Get Ready To Work': accepted('the added Prerequisites: one CPython, how to get it, '
                                                       '`STDO_PYTHON` and the guard that stops without it'),
    P + 'GETTING_STARTED.md, Existing STDO-Governed Project': accepted_further(
        'for an install that New Project made, New Project\'s block that reaches the install run first and the '
        'launcher New Project writes, `"$STDO_LAUNCHER"`, given to `read_basis.py check` as the manager, without '
        '`--store`',
        accepted('read-only verification by `read_basis.py check` in place of `stdo status --verify`, so the member '
                 'inventory no longer enters the actor context')),
    P + 'GETTING_STARTED.md, Install Current Host Bindings': accepted_further(
        'for an install that New Project made, the launcher New Project writes, `"$STDO_LAUNCHER"`, as the manager '
        'the Skills installer binds', P4),
    P + 'GETTING_STARTED.md, Choose And Consume Task Context': RB,
    P + 'GETTING_STARTED.md, New Project': accepted_further(
        '`STDO_VERSION` set by hand from the version in the release note\'s title, the plugin\'s manifest read only '
        'where the plugin is at hand; the recipe run in a subshell; its stop, with a message, before any download '
        'where the manager environment or the companion directory exists; the launcher the recipe writes; and the '
        'block after the recipe by which that shell and each later shell reach the install',
        accepted('the recipe beyond the seven assets of T-008, decision P4: the `STDO_PYTHON` guard, '
                 '`STDO_PRODUCT_DIR` and the one-transaction copy')),
    P + 'GETTING_STARTED.md, Read The Installed Documentation': P4,
    P + 'GETTING_STARTED.md, Owning References': P1A,
    P + 'PRODUCT_BASIS.md, Procedure': accepted('read-only verification by the compact source reader and `"status": '
                                             '"checked"` in place of `stdo status --verify`'),
    P + 'REFRESH.md, Owner And Task Entries': P1AE,
    D + 'stdo-help/SKILL.md, Establish The Basis': accepted('a complete basis its Product owner has not accepted is a '
                                                         'draft: return it and stop for ratification; the frame entry '
                                                         'is README, Reference frames'),
    D + 'stdo-help/SKILL.md, Return': accepted("where the only next step is an owner's decision, the Return names that "
                                            'decision and its owner'),
    D + 'stdo-work/SKILL.md, Acquire The Deciding Owners': ENTRY,
    D + 'stdo-review/SKILL.md, Evaluate': CC,
    D + 'stdo-ticket/SKILL.md, Procedure': CC,
    D + 'stdo-work/SKILL.md, Construct And Prove': CC,
    D + 'stdo-work/SKILL.md, Return': TE,
    'release/release-note.md, STDO 3.1.0-rc.3': P1D,
    'release/release-note.md, Corrected method': accepted_further(
        'the sentence of Changes to the plugin that states New Project\'s recipe in a subshell, the launcher it '
        'writes and the block by which a later shell reaches the install; and the sentence after it, which states '
        'that the recipe stops before it downloads anything where an earlier run\'s manager environment or '
        'companion directory exists and that a reader with nothing installed sets the version from the note\'s '
        'title', NOTE),
    'release/release-note.md, Distribution': P4,
    'release/release-note.md, Evidence boundaries': accepted('the boundaries other than the frame qualification (T-008, '
                                                          'row B7c): what package identity and the checks show, '
                                                          'indexes of an earlier cut, the host versions inspected, '
                                                          'and the installation effects'),
    S + 'ACTIVATION.md, Context construction under an envelope': accepted('the fit step records its measure on the durable '
                                                                       'surface, lookups count toward it, a fit claim '
                                                                       "states the step's judgment, and an owning "
                                                                       "section's extent (T-008, row B7b, the "
                                                                       "Executive's repair)"),
    S + 'ACTIVATION.md, Transition evidence': IA,
    S + 'EVALUATION.md, Independent assessment': accepted("where the assessor records its expectations: the admitted "
                                                       "contract's durable result and evidence surface (T-008, row "
                                                       "B7b, the Executive's repair)"),
    S + 'GLOSSARY.md, Labels with several senses': SENSES,
    S + 'PRODUCT_DEFINITION.md, Local constitutional binding': RB,
    S + 'PRODUCT_DEFINITION.md, One constitutional surface and version boundary': P1A,
    S + 'README.md, Routes': P1A,
    S + 'README.md, Documents': P1A,
    S + 'README.md, Library and installed basis': P1A,
    S + 'RELEASE.md, Source freeze and stable cohort construction': P1A,
    S + 'SDLC_DEFAULTS.md, Verification and stopping': CC,
    S + 'TICKETS.md, Recommended shapes': accepted('each shape carries the `title` field in its level-one heading'),
    S + 'TRAVERSAL_OCCURRENCE.md, Closed profile signature': RB,
    S + 'documentation/README.md, Read and use STDO 3.1': RB,
    S + 'documentation/README.md, Work and context': P4,
    S + 'documentation/README.md, Optional visual documentation': P4,
    S + 'templates/AGENTS_TEMPLATE.md, STDO Bootstrap': BOOT,
    S + 'templates/CLAUDE_TEMPLATE.md, STDO Bootstrap': BOOT,
    # frame tasks
    **{f'frame {f}: task': (accepted_further(FRAME_FURTHER[f], P1A) if f in FRAME_FURTHER else MOOD) for f in (
        'ac-task-a', 'acceptance-release', 'binding', 'bootstrap', 'configuration', 'dm-task-d', 'eb-task-d',
        'member-build-assess', 'product-composition', 'rf-task-a', 'rf-task-b', 'stale-summary', 'traversal-task-f')},
    S + 'templates/README.md, Standards Templates': accepted('the added table of every template and where it goes (REPAIR11 '
                                                          'part B)'),
    # sections conserved
    P + 'COORDINATED_HANDOFF.md, Compact Source Acquisition': CONS + '; SPEC_METHOD, Reference binding',
    P + 'GETTING_STARTED.md, Use The Selected Native Skills': CONS,
    P + 'PRODUCT_BASIS.md, Read A Member From That Basis': RB,
    S + 'ACTIVATION.md, Totality and refinement': RB,
    S + 'SDLC_DEFAULTS.md, Work reference, context and continuation': RB,
    **{S + k: RB for k in (
        'AXIOMATIC_CALCULUS.md, Derivation provenance', 'AXIOMATIC_CALCULUS.md, Typed records',
        'DESIGN_MODULE.md, Invariant reconstruction sufficiency (UP-018)', 'EVALUATION.md, Declared Product acceptance gates',
        'EXECUTIVE_BASELINE.md, Complete engagement transition', 'FOUNDATIONS.md, Accounts of a construction',
        'FOUNDATIONS.md, Imports between members', 'FOUNDATIONS.md, Results', 'ODD.md, Foundation to law',
        'PRODUCT_DEFINITION.md, Explicit complete consumer update', 'PRODUCT_DEFINITION.md, Product composition contract',
        'README.md, STDO V3', 'SPEC_METHOD.md, Ambiguity governance and lifecycle', 'SPEC_METHOD.md, Fundamental migration',
        'WORLD_MODEL.md, Markov-object overlay construction', 'examples/DETERMINISTIC_CONTRACTS.md, Operations and permissions',
        'templates/build_tenants/common/design/adrs/ADR_TEMPLATE.md, Notes',
        'templates/build_tenants/variant/design/adrs/ADR_TEMPLATE.md, Notes')},
}
KEY_PREFIXES = {  # claim keys too long to write whole, by their unique opening words
    S + 'TRAVERSAL_OCCURRENCE.md, Closed constraint, judgment, residual and stop k': RB,
    S + 'TRAVERSAL_OCCURRENCE.md, Exact profile identity': RB,
    S + 'templates/PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md, Coverage And Residua': RB,
}
RULED = {  # read before PATTERNS: a section with a changed citation the owner ruled names the same element (row 12ab)
    S + 'IDENTITY.md, Boundaries and sufficiency claims': ruled_same(
        '"the common single ownership requirement, item 8, requires" is now "the common single ownership requirement '
        'requires"', RB),
    S + 'DESIGN_MODULE.md, Foundation to law': ruled_same(
        'in F17-R24, "review checks the rules above for the boundary" is now "review checks the other F17 rules for '
        'the boundary"', RB),
    S + 'TICKETS.md, Upward propagation check': ruled_same(
        '"with the paragraph after the four steps:" is now "with its rule:"', RB),
}

RULES = {('SPEC_METHOD', 'Reference binding'), ('SPEC_METHOD', 'Citing and checking'), ('SPEC_METHOD', 'Procedures'),
         ('RELEASE', 'Successor baseline conservation'), ('README', 'Reference frames'),
         ('ACTIVATION', 'Transition evidence'), ('EVALUATION', 'Independent assessment'),
         ('REFERENCE_FRAME', 'Minimal frame declaration')}
PLACES = {  # ticket -> words that locate each cited owner decision in it
    'T-008': ['| P1-a |', '| P1-d |', '| P1-e |', '| P4 |', '| B6 |', 'everything on 3.3 released', '| B7c |',
              '| owner, 1 Dec |', 'both companions ship', 'giving you authority to start stdo 3.3', '| B7b |', '| B9 |',
              'They stay separately available, pinned'],
    'T-009': ['| owner ruling 3 |', '| owner ruling 4 |', '| 12p. ', '| 12v. ', '"accept all"', '| 12y. ',
              '"go with the recommendations"', '| 12ab. ', '"yes"', 'the section reader'],
}


def authority(claim, judgment):
    """The authority of one claim, or None where the table gives none."""
    text = judgment['semantic_comparison']
    if claim['claim'] in RULED:
        return RULED[claim['claim']]
    for kind, disposition, pattern, value in PATTERNS:
        if ((kind is None or claim['kind'] == kind) and (disposition is None or judgment['disposition'] == disposition)
                and (pattern is None or re.search(pattern, text))):
            before, after = claim.get('predecessor_sources', []), claim.get('successor_sources', [])
            if value is BYTES and (not before or len(before) != len(after)
                                   or any(a['sha256'] != b['sha256'] for a, b in zip(before, after))):
                return None
            return value
    if claim['claim'] in KEYS:
        return KEYS[claim['claim']]
    found = [v for k, v in KEY_PREFIXES.items() if claim['claim'].startswith(k)]
    return found[0] if len(found) == 1 else None


def check(standards, tickets):
    """Failures: a cited rule with no such heading in the standards, or a decision's words not in its ticket."""
    failures = []
    for member, heading in sorted(RULES):
        titles = [re.sub(r'\s*\([^)]*\)\s*$', '', m.group(1)).strip().lower() for m in
                  re.finditer(r'^#{1,6}\s+(.+?)\s*$', (Path(standards) / f'{member}.md').read_text(), re.M)]
        if heading.lower() not in titles:
            failures.append(f'no heading {member}, {heading}')
    for ticket, words in PLACES.items():
        text = ''.join(p.read_text() for p in Path(tickets).glob(f'{ticket}-*.md'))
        failures += [f'{ticket} does not hold {w!r}' for w in words if w not in text]
    return failures
