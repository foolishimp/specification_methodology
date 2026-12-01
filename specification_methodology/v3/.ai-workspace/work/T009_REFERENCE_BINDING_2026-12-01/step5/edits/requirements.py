# specification/requirements/ (other than PREDECESSOR_CLAIMS and the release-relation pages'
# own identities) and specification/conformance/: references only.
import re, subprocess

BASE = '6017dab04'
R = 'specification/requirements/'
PC = R + 'PREDECESSOR_CLAIMS.md'
PRED = ('held', PC, 'The product succeeds the installed `stdo://releases/v2.5.1-rc.2/`')
R304 = '.ai-workspace/work/STDO304_DELIVERY/RELEASED.md'
R305 = '.ai-workspace/work/STDO305_RC_RESET/RELEASED.md'
T001 = '.ai-workspace/tickets/active/T-001-common-definition-and-checkpoints.md'
T004 = '.ai-workspace/tickets/active/T-004-STDO-3.0.1-delivery.md'
T006 = '.ai-workspace/tickets/active/T-006-STDO-3.0.3-documentation.md'
T007 = '.ai-workspace/tickets/active/T-007-STDO-3.0.4-coordinated-skills.md'
FRAME_USE = ('note', 'the C3 acceptance criterion on frames in actual use (the fourth) is cited as the frame-use criterion')
DISCRIM = ('note', 'the C3 acceptance criterion that requires the discriminators to hold (the fifth) is cited as the discriminator criterion')
REDUCTION = ('note', 'the C3 acceptance criterion that requires the reduction requirement within the cone (the sixth) is cited as the reduction criterion')


def show(path):
    return subprocess.run(['git', '-C', '/Users/jim/src/apps/specification_methodology-3.3', 'show',
                           f'{BASE}:specification_methodology/v3/{path}'], capture_output=True, check=True).stdout.decode()


TITLES = {}


def ptitle(member, anchor):
    """The predecessor heading a link resolves to, read from the verified export."""
    from pathlib import Path
    text = Path('/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.8-work/step5/b251/'
                'specification_methodology/specification/standards', member).read_text()
    seen = {}
    for line in text.splitlines():
        m = re.match(r'^(#{1,6}) (.+?)\s*$', line)
        if m:
            t = m.group(2)
            s = re.sub(r'\s', '-', re.sub(r'[^\w\-\s]', '', re.sub(r'<[^>]*>', '', t).replace('`', '').lower()))
            k = seen.get(s, 0); seen[s] = k + 1
            if (s if k == 0 else f'{s}-{k}') == anchor:
                n = re.match(r'^(\d+(?:\.\d+)*[A-Z]?)[.)]?\s+(.*)$', t)
                return (n.group(2) if n else t).replace('`', '')
    raise SystemExit(f'no heading {member}#{anchor}')


LINK = re.compile(r'\[([^\]]+)\]\(stdo://releases/v2\.5\.1-rc\.2/standards/([A-Z_]+\.md)#([^)]+)\)')


def plinks(f, line_start, prefix=''):
    """One edit for the line starting `line_start`: every predecessor link becomes `MEMBER, Heading`."""
    text = show(f)
    line = next(l for l in text.splitlines() if l.startswith(line_start))
    proofs = []

    def sub(m):
        title = ptitle(m.group(2), m.group(3))
        proofs.append(('heading', 'b251', 'standards/' + m.group(2), '#' + m.group(3), title))
        return f'{m.group(2)[:-3]}, {title}'
    new = LINK.sub(sub, line)
    new = re.sub(r'^\*\*Recovery\.\*\* ', '**Recovery.** ' + prefix, new) if prefix else new
    return dict(f=f, old=line, new=new, why='predecessor sections by member and heading; the links named the release',
                proof=proofs + [PRED])


def recovery(line_start):
    # inside a Recovery line the separators become semicolons, since headings hold commas
    e = plinks(R + 'PRINCIPLES.md', line_start, prefix="In the reconstruction predecessor: ")
    body = e['new']
    head, rest = body.split('In the reconstruction predecessor: ', 1)
    rest = re.sub(r'\), ([A-Z_]+, )', r'); \1', rest)  # never needed; kept for safety
    parts = re.split(r'(?:, | and )(?=[A-Z_]{4,}, )', rest)
    if len(parts) == 2 and ',' not in parts[0].split(', ', 1)[1] and ',' not in parts[1].split(', ', 1)[1]:
        rest = parts[0] + ' and ' + parts[1]
    else:
        rest = '; '.join(parts[:-1]) + ('; and ' if len(parts) > 1 else '') + parts[-1]
    e['new'] = head + 'In the reconstruction predecessor: ' + rest
    return e


EDITS = [
    # A_C_DEPENDENCY: the pin tables are the composition contract's binding place (left); prose only
    dict(f=R + 'A_C_DEPENDENCY.md', old='No installed copy of the Axiom Indexer 2.5.1-rc.2 release is selected or verified',
         new='No installed copy of the pinned Axiom Indexer release is selected or verified',
         why='the release is pinned once, in this contract\'s Immutable Mechanical Subject table', proof=[('held', R + 'A_C_DEPENDENCY.md', '| Ref | refs/tags/axiom_indexer/v2.5.1-rc.2 |')]),
    dict(f=R + 'A_C_DEPENDENCY.md', old='The installed a_c rules [AC-017 and AC-018](stdo://releases/v2.5.1-rc.2/standards/AXIOMATIC_CALCULUS.md#ac-017-interpretation-fidelity) separate two properties:',
         new='The installed a_c rules AC-017 and AC-018 of the fixed theory separate two properties:',
         why='rules by id; the fixed theory is pinned in this contract', proof=[('heading', 'b251', 'standards/AXIOMATIC_CALCULUS.md', '#ac-017-interpretation-fidelity', 'AC-017 Interpretation Fidelity'), ('heading', 'b251', 'standards/AXIOMATIC_CALCULUS.md', '#ac-018-structural-and-semantic-separation', 'AC-018 Structural And Semantic Separation'), ('held', R + 'A_C_DEPENDENCY.md', '- Cut: stdo://releases/v2.5.1-rc.2/')]),
    dict(f=R + 'A_C_DEPENDENCY.md', old='stays bound to its exact 2.5.1-rc.2 subject, with its own acceptance and release conditions.',
         new='stays bound to its exact subject, the reconstruction predecessor, with its own acceptance and release conditions.',
         why='the represented release is the reconstruction predecessor, named by role', proof=[PRED]),
    dict(f=R + 'CAPABILITIES.md', old="They are read under that release's [rule for agent-performed construction](stdo://releases/v2.5.1-rc.2/standards/SPEC_METHOD.md#agentic-construction-execution-stdo-up-020), STDO-UP-020.",
         new="They are read under that release's rule for agent-performed construction, STDO-UP-020, SPEC_METHOD, Agentic Construction Execution.",
         why='a predecessor rule by id and heading', proof=[('heading', 'b251', 'standards/SPEC_METHOD.md', '#agentic-construction-execution-stdo-up-020', 'Agentic Construction Execution (STDO-UP-020)')]),
    # COMPLETE_RELEASE: a release-relation page; its own release identities are left. Only the builder mention.
    dict(f=R + 'COMPLETE_RELEASE.md', old='continues to use its selected released 3.0.4 builder during this construction.',
         new='continues to use the released builder that [the builder adoption](../../.ai-workspace/work/STDO304_BUILDER_ADOPTION/README.md) selects during this construction.',
         why='the builder of a past construction by the record of its adoption', proof=[('held', '.ai-workspace/work/STDO304_BUILDER_ADOPTION/README.md', '3.0.4')]),
    # COORDINATED_SKILLS
    dict(f=R + 'COORDINATED_SKILLS.md', old='The owner selects this bounded STDO 3.0.4 implementation under\n[T-007](../../.ai-workspace/tickets/active/T-007-STDO-3.0.4-coordinated-skills.md).',
         new='The owner selects this bounded implementation under T-007, which names its\ntarget release.',
         why='the release by the ticket that names it; the ticket by id', proof=[('held', T007, '3.0.4'), ('id', 'T-007', '../../.ai-workspace/tickets/active/T-007-STDO-3.0.4-coordinated-skills.md')]),
    dict(f=R + 'COORDINATED_SKILLS.md', old='The builder remains installed STDO 2.5.1 RC2. The successor conserves\nthe existing 3.0.3 method decisions',
         new='The builder remains the installed reconstruction predecessor. The successor conserves\nthe existing method decisions of its native predecessor, which the [release record](../../.ai-workspace/work/STDO304_DELIVERY/RELEASED.md) names,',
         why='the predecessor by role; the native predecessor by its record', proof=[PRED, ('held', R304, '`07bdb34a2d472a3b5e678f60584fd02b24a388f4` (3.0.3)')]),
    dict(f=R + 'COORDINATED_SKILLS.md', old='| ID | Required behavior | Deciding 3.0.3 owner |',
         new='| ID | Required behavior | Deciding owner in that native predecessor |',
         why='the release by its relation above', proof=[('held', R304, '(3.0.3)')]),
]

# COORDINATED_SKILLS deciding-owner cells: sections of the 3.0.3 native predecessor by member and heading
CS = [
    ('ACTIVATION §1 Roles and delegation; TICKETS §5; EXECUTIVE_BASELINE §6 |',
     'ACTIVATION, Roles and delegation; TICKETS, From carrier to execution; EXECUTIVE_BASELINE, Executive attention, evaluation and action |',
     [('ACTIVATION', '#roles-and-delegation', 'Roles and delegation'), ('TICKETS', '5', 'From carrier to execution'), ('EXECUTIVE_BASELINE', '6', 'Executive attention, evaluation and action')]),
    ('REFERENCE_FRAME §11; EXECUTIVE_BASELINE §12 steps 2–4 and §19 |',
     'REFERENCE_FRAME, The activation packet; EXECUTIVE_BASELINE, Executive activates Worker; EXECUTIVE_BASELINE, Worker returns to Executive; EXECUTIVE_BASELINE, Executive evaluates the work result; EXECUTIVE_BASELINE, Baseline-specific basis and activation additions |',
     [('REFERENCE_FRAME', '11', 'The activation packet'), ('EXECUTIVE_BASELINE', '#2-executive-activates-worker', 'Executive activates Worker'), ('EXECUTIVE_BASELINE', '#3-worker-returns-to-executive', 'Worker returns to Executive'), ('EXECUTIVE_BASELINE', '#4-executive-evaluates-the-work-result', 'Executive evaluates the work result'), ('EXECUTIVE_BASELINE', '19', 'Baseline-specific basis and activation additions')]),
    ('ACTIVATION §1 Admission and §2; REFERENCE_FRAME RF-005, RF-006 and RF-013 |',
     'ACTIVATION, Admission; ACTIVATION, Context construction under an envelope; REFERENCE_FRAME RF-005, RF-006 and RF-013 |',
     [('ACTIVATION', '#admission', 'Admission'), ('ACTIVATION', '2', 'Context construction under an envelope')]),
    ('ACTIVATION §1 Configuration; REFERENCE_FRAME RF-014; EVALUATION §3 |',
     'ACTIVATION, Configuration; REFERENCE_FRAME RF-014; EVALUATION, Independent assessment |',
     [('ACTIVATION', '#configuration', 'Configuration'), ('EVALUATION', '3', 'Independent assessment')]),
    ('ACTIVATION §3, §5 and §7; EXECUTIVE_BASELINE §12–13 |',
     'ACTIVATION, Step results and disposition; ACTIVATION, Work state and restart; ACTIVATION, Closed result and reuse; EXECUTIVE_BASELINE, Complete engagement transition; EXECUTIVE_BASELINE, Handoff projection |',
     [('ACTIVATION', '3', 'Step results and disposition'), ('ACTIVATION', '5', 'Work state and restart'), ('ACTIVATION', '7', 'Closed result and reuse'), ('EXECUTIVE_BASELINE', '12', 'Complete engagement transition'), ('EXECUTIVE_BASELINE', '13', 'Handoff projection')]),
    ('EVALUATION §3–4; EXECUTIVE_BASELINE §12 steps 5B–7 and §17 |',
     'EVALUATION, Independent assessment; EVALUATION, Review results; EXECUTIVE_BASELINE, Candidate requires independent review; EXECUTIVE_BASELINE, Reviewer returns to Executive; EXECUTIVE_BASELINE, Executive disposes and checkpoints; EXECUTIVE_BASELINE, Actor binding and independence |',
     [('EVALUATION', '3', 'Independent assessment'), ('EVALUATION', '4', 'Review results'), ('EXECUTIVE_BASELINE', '#5b-candidate-requires-independent-review', 'Candidate requires independent review'), ('EXECUTIVE_BASELINE', '#6-reviewer-returns-to-executive', 'Reviewer returns to Executive'), ('EXECUTIVE_BASELINE', '#7-executive-disposes-and-checkpoints', 'Executive disposes and checkpoints'), ('EXECUTIVE_BASELINE', '17', 'Actor binding and independence')]),
    ('ACTIVATION §1, §5 and §7; TICKETS §5–7; EXECUTIVE_BASELINE §6 |',
     'ACTIVATION, The step; ACTIVATION, Work state and restart; ACTIVATION, Closed result and reuse; TICKETS, From carrier to execution; TICKETS, Implementation migration; TICKETS, Authority, judgment, closure and state; EXECUTIVE_BASELINE, Executive attention, evaluation and action |',
     [('ACTIVATION', '1', 'The step'), ('ACTIVATION', '5', 'Work state and restart'), ('ACTIVATION', '7', 'Closed result and reuse'), ('TICKETS', '5', 'From carrier to execution'), ('TICKETS', '6', 'Implementation migration'), ('TICKETS', '7', 'Authority, judgment, closure and state'), ('EXECUTIVE_BASELINE', '6', 'Executive attention, evaluation and action')]),
    ('REFERENCE_FRAME RF-007 and RF-016; EVALUATION §7; existing plugin',
     'REFERENCE_FRAME RF-007 and RF-016; EVALUATION, Qualification of frames and of the method; existing plugin',
     [('EVALUATION', '7', 'Qualification of frames and of the method')]),
]
for old, new, refs in CS:
    EDITS.append(dict(f=R + 'COORDINATED_SKILLS.md', old=old, new=new,
                      why='native-predecessor sections by member and heading, not number',
                      proof=[('heading', 'b303', f'standards/{m}.md', r, w) for m, r, w in refs]))

EDITS += [
    # INSTALLED_DOCUMENTATION, INSTALLED_TOOLING, PROOF_READER
    dict(f=R + 'INSTALLED_DOCUMENTATION.md', old='Owner selection: [T-006](../../.ai-workspace/tickets/active/T-006-STDO-3.0.3-documentation.md).\nThese are distribution requirements for STDO 3.0.3 and successors carrying',
         new='Owner selection: T-006.\nThese are distribution requirements for the release T-006 names and successors carrying',
         why='the ticket by id; the release by the ticket that names it', proof=[('id', 'T-006', '../../.ai-workspace/tickets/active/T-006-STDO-3.0.3-documentation.md'), ('held', T006, '3.0.3')]),
    dict(f=R + 'INSTALLED_DOCUMENTATION.md', old='## Selected 3.0.3 documentation extension',
         new='## Selected documentation extension',
         why='a heading names its section without a release; no page links its anchor', proof=[('note', 'heading retitled; git grep at BASE finds no link to #selected-303-documentation-extension')]),
    dict(f=R + 'INSTALLED_TOOLING.md', old='This is the distribution extension selected by the owner for STDO 3.0.3 under\n[T-006](../../.ai-workspace/tickets/active/T-006-STDO-3.0.3-documentation.md).',
         new='This is the distribution extension selected by the owner under T-006, for the\nrelease T-006 names.',
         why='the ticket by id; the release by the ticket', proof=[('id', 'T-006', '../../.ai-workspace/tickets/active/T-006-STDO-3.0.3-documentation.md'), ('held', T006, '3.0.3')]),
    dict(f=R + 'PROOF_READER.md', old='The owner selects an offline Lean proof reader as STDO 3.0.3 documentation.',
         new='The owner selects an offline Lean proof reader as documentation of the release T-006 names.',
         why='the release by the ticket that selects the reader', proof=[('held', T006, 'proof reader'), ('held', T006, '3.0.3')]),
    dict(f=R + 'PROOF_READER.md', old='The exact installed builder remains v2.5.1-rc.2.',
         new='The exact installed builder remains the reconstruction predecessor.',
         why='the predecessor by role (the sentence is stale against stdo_3.json; listed, not corrected)', proof=[PRED]),
    # PRODUCT_COMPOSITION
    dict(f=R + 'PRODUCT_COMPOSITION.md', old='This source increment extends published native STDO 3.0.1 RC1; its successor\nversion is unselected and its installed basis remains immutable. The builder\ncontinues to be the exact 2.5.1 RC2 selected in `stdo_3.json`.',
         new='This source increment extends the published native release candidate that the\n[release selection](../../.ai-workspace/work/STDO302_DELIVERY/SELECTION.md) names; its successor\nversion is unselected and its installed basis remains immutable. The builder\ncontinues to be the exact reconstruction predecessor selected in `stdo_3.json`.',
         why='a past release by its record; the predecessor by role (the builder claim is stale against stdo_3.json; listed, not corrected)',
         proof=[('held', '.ai-workspace/work/STDO302_DELIVERY/SELECTION.md', '3.0.1 RC1'), PRED]),
    # README (requirements index)
    dict(f=R + 'README.md', old='- [COMPLETE_RELEASE](COMPLETE_RELEASE.md): selected stable 3.0.5 five-Product cohort,',
         new='- [COMPLETE_RELEASE](COMPLETE_RELEASE.md): selected stable five-Product cohort,',
         why='the cohort page names its release', proof=[('held', R + 'COMPLETE_RELEASE.md', 'version line 3.0.5')]),
    dict(f=R + 'README.md', old='mandatory offline documentation in the 3.0.3 distribution,',
         new='mandatory offline documentation in the distribution T-006 names,',
         why='the release by the ticket', proof=[('held', T006, '3.0.3')]),
    dict(f=R + 'README.md', old='selected 3.0.4 native skill handoff increment,',
         new='selected native skill handoff increment,',
         why='the page names the ticket that names its release', proof=[('held', T007, '3.0.4')]),
    dict(f=R + 'README.md', old='selected 3.0.4 candidate amendment for bounded QA,',
         new='selected candidate amendment for bounded QA,',
         why='the amendment\'s contract names its release', proof=[('held', '.ai-workspace/work/STDO304_SKILLS/review-flow-001/CONTRACT.md', '3.0.4')]),
    dict(f=R + 'README.md', old='Current work uses the adopted [3.0.4 development basis](../PRODUCT.md#current-development-basis). The original reconstruction requirements and their 2.5.1-rc.2 predecessor citations below retain that historical subject and basis; they are not current workflow entrypoints. The adoption leaves their acceptance obligations and evidence unchanged, and does not classify legacy concrete operations under 3.0.4.',
         new='Current work uses the adopted [development basis](../PRODUCT.md#current-development-basis). The original reconstruction requirements and their reconstruction-predecessor citations below retain that historical subject and basis; they are not current workflow entrypoints. The adoption leaves their acceptance obligations and evidence unchanged, and does not classify legacy concrete operations under the basis.',
         why='the basis and the predecessor by role', proof=[('basis', '3.0.4'), PRED]),
    dict(f=R + 'README.md', old='Source: [STDO-UP-015](stdo://releases/v2.5.1-rc.2/standards/RELEASE_METHOD.md#successor-baseline-conservation-stdo-up-015), a rule of the installed release.',
         new='Source: STDO-UP-015, RELEASE_METHOD, Successor Baseline Conservation, a rule of the installed release.',
         why='a predecessor rule by id and heading', proof=[('heading', 'b251', 'standards/RELEASE_METHOD.md', '#successor-baseline-conservation-stdo-up-015', 'Successor Baseline Conservation STDO-UP-015')]),
    dict(f=R + 'README.md', old="it cannot make criterion 6 `satisfied` for that path.",
         new="it cannot make the reduction criterion `satisfied` for that path.",
         why='a list item by what it requires', proof=[REDUCTION]),
    dict(f=R + 'README.md', old='and the installed [Reference Frame laws](stdo://releases/v2.5.1-rc.2/standards/REFERENCE_FRAME_METHOD.md#reference-frame-laws), including [RF-009 No Assumed Hierarchy](stdo://releases/v2.5.1-rc.2/standards/REFERENCE_FRAME_METHOD.md#rf-009-no-assumed-hierarchy).',
         new='and the installed REFERENCE_FRAME_METHOD, Reference Frame Laws, including RF-009 No Assumed Hierarchy.',
         why='predecessor sections by member, heading and id', proof=[('heading', 'b251', 'standards/REFERENCE_FRAME_METHOD.md', '#reference-frame-laws', 'Reference Frame Laws'), ('heading', 'b251', 'standards/REFERENCE_FRAME_METHOD.md', '#rf-009-no-assumed-hierarchy', 'RF-009 No Assumed Hierarchy')]),
    dict(f=R + 'README.md', old='Items 3 to 5 keep, when results are combined,',
         new='The items on standing, on the predicate and original outcome, and on availability against acceptance keep, when results are combined,',
         why='list items by what they require', proof=[('note', 'single-result-algebra items "A refinement never raises a result\'s standing", "The core value travels with the evaluated predicate and the original domain outcome" and "A step having produced a candidate never maps to the candidate\'s fitness or acceptance. Availability, assessment and acceptance remain separate results" (the third to fifth)')]),
    dict(f=R + 'README.md', old='is established only when the applicable obligations in items 1 to 5 are met.',
         new='is established only when the applicable obligations in the items below before Worked join are met.',
         why='named list items by name', proof=[('note', 'Categorical Demonstration Standard items open with names; the first five are those before "Worked join."')]),
    dict(f=R + 'README.md', old='also require item 6:',
         new='also require Worked join:',
         why='a named list item by its name', proof=[('note', 'item six opens "Worked join."')]),
    # REVIEW_FLOW: sections of the candidate that became the release the contract names
    dict(f=R + 'REVIEW_FLOW.md', old='# Review flow for the 3.0.4 candidate',
         new='# Review flow amendment',
         why='a heading names its section without a release; no page links its anchor', proof=[('held', '.ai-workspace/work/STDO304_SKILLS/review-flow-001/CONTRACT.md', '3.0.4'), ('note', 'page title retitled; git grep at BASE finds no link to #review-flow-for-the-304-candidate')]),
    dict(f=R + 'REVIEW_FLOW.md', old='delivery at `8a756806c7ec5063ad7afbaff50d837882a33f12`.',
         new='delivery at the commit the review-flow contract records.',
         why='a commit by the record that holds it', proof=[('held', '.ai-workspace/work/STDO304_SKILLS/review-flow-001/CONTRACT.md', '8a756806c7ec5063ad7afbaff50d837882a33f12')]),
]
RF = [
    ('| EVALUATION §5; EXECUTIVE_BASELINE §12 projection |', '| EVALUATION, Acceptance; EXECUTIVE_BASELINE, Promotion constraint projection |',
     [('EVALUATION', '5', 'Acceptance'), ('EXECUTIVE_BASELINE', '#promotion-constraint-projection', 'Promotion constraint projection')]),
    ('No automatic review of every repair. | EXECUTIVE_BASELINE §12 |', 'No automatic review of every repair. | EXECUTIVE_BASELINE, Complete engagement transition |',
     [('EXECUTIVE_BASELINE', '12', 'Complete engagement transition')]),
    ('| EVALUATION §4–5; EXECUTIVE_BASELINE §5 |', '| EVALUATION, Review results; EVALUATION, Acceptance; EXECUTIVE_BASELINE, Profile terms |',
     [('EVALUATION', '4', 'Review results'), ('EVALUATION', '5', 'Acceptance'), ('EXECUTIVE_BASELINE', '5', 'Profile terms')]),
    ('precede writing. | TICKETS §4 |', 'precede writing. | TICKETS, Ticket rules |', [('TICKETS', '4', 'Ticket rules')]),
    ('| TICKETS §4 and §7 |', '| TICKETS, Ticket rules; TICKETS, Authority, judgment, closure and state |',
     [('TICKETS', '4', 'Ticket rules'), ('TICKETS', '7', 'Authority, judgment, closure and state')]),
    ('| EVALUATION §5; frame-basis template |', '| EVALUATION, Acceptance; frame-basis template |', [('EVALUATION', '5', 'Acceptance')]),
    ('| EXECUTIVE_BASELINE §12; EVALUATION §3–5 |', '| EXECUTIVE_BASELINE, Complete engagement transition; EVALUATION, Independent assessment; EVALUATION, Review results; EVALUATION, Acceptance |',
     [('EXECUTIVE_BASELINE', '12', 'Complete engagement transition'), ('EVALUATION', '3', 'Independent assessment'), ('EVALUATION', '4', 'Review results'), ('EVALUATION', '5', 'Acceptance')]),
    ('| EXECUTIVE_BASELINE §5; source wording', '| EXECUTIVE_BASELINE, Profile terms; source wording', [('EXECUTIVE_BASELINE', '5', 'Profile terms')]),
]
for old, new, refs in RF:
    EDITS.append(dict(f=R + 'REVIEW_FLOW.md', old=old, new=new, why='sections by member and heading, not number',
                      proof=[('heading', 'b304', f'standards/{m}.md', r, w) for m, r, w in refs]))

EDITS += [
    # SDLC_DEFAULTS
    dict(f=R + 'SDLC_DEFAULTS.md', old='Construction\nremains on exact STDO 3.0.4; the preserved latest native source predecessor is\n3.0.5-rc.1.',
         new='Construction\nremains on the exact basis; the preserved latest native source predecessor is\nthe cut that the five-Product cohort\'s [release record](../../.ai-workspace/work/STDO305_RC_RESET/RELEASED.md) names.',
         why='the basis; a past release by its record', proof=[('basis', '3.0.4'), ('held', R305, 'v3.0.5-rc.1')]),
    dict(f=R + 'SDLC_DEFAULTS.md', old='Only their carrier-to-execution connection is clarified in\nTICKETS §5;',
         new='Only their carrier-to-execution connection is clarified in\nTICKETS, From carrier to execution;',
         why='a section by member and heading', proof=[('heading', 'b304', 'standards/TICKETS.md', '5', 'From carrier to execution')]),
    # STDO_3_0_1 and RELEASE_3_1: release-relation pages; their release identities are left. Ticket and position only.
    dict(f=R + 'STDO_3_0_1.md', old='[T-004](../../.ai-workspace/tickets/active/T-004-STDO-3.0.1-delivery.md).',
         new='T-004.', why='the ticket by id', proof=[('id', 'T-004', '../../.ai-workspace/tickets/active/T-004-STDO-3.0.1-delivery.md')]),
    dict(f=R + 'RELEASE_3_1.md', old='under installed\nRELEASE section 9;',
         new='under installed\nRELEASE, Successor baseline conservation (STDO-UP-015);',
         why='a section by member and heading', proof=[('heading', 'b304', 'standards/RELEASE.md', '9', 'Successor baseline conservation (STDO-UP-015)')]),
    # PRINCIPLES
    recovery('**Recovery.** [Interpretation and models]'),
    recovery('**Recovery.** [Product outcome conservation]'),
    recovery('**Recovery.** [AC-002 scoped identity]'),
    recovery('**Recovery.** [AC-016 typed composition]'),
    recovery('**Recovery.** [RF-002 finite attention]'),
    recovery('**Recovery.** [Proof target identity and adequacy]'),
    dict(f=R + 'PRINCIPLES.md', old='Related [a_c functor classifications](stdo://releases/v2.5.1-rc.2/standards/AXIOMATIC_CALCULUS.md#traversals-and-functor-kinds) provide recovery input',
         new="Related a_c functor classifications, in the reconstruction predecessor's AXIOMATIC_CALCULUS, Traversals And Functor Kinds, provide recovery input",
         why='a predecessor section by member and heading; the link text kept', proof=[('heading', 'b251', 'standards/AXIOMATIC_CALCULUS.md', '#traversals-and-functor-kinds', 'Traversals And Functor Kinds'), PRED]),
    dict(f=R + 'PRINCIPLES.md', old='Accepted\nat closure, both at input commit `80b46944f1c1c7fac220fe2f23f0b1674ed8aaa1`:',
         new='Accepted\nat closure, both at the input commit, with the SHA-256 of each, that\n[T-001](../../.ai-workspace/tickets/active/T-001-common-definition-and-checkpoints.md) records:',
         why='a commit and digests by the record that holds them', proof=[('held', T001, '80b46944f1c1c7fac220fe2f23f0b1674ed8aaa1')]),
    dict(f=R + 'PRINCIPLES.md', old='- Claude tenant: `build_tenants/claude/design/PRINCIPLES.md`, SHA-256\n  `28c9b1275ca23c53d80cf64afa45acf0d25ce8aa7daddd62b5c7aaf490b2b7ec`, after',
         new='- Claude tenant: `build_tenants/claude/design/PRINCIPLES.md`, after',
         why='a digest by the record that holds it', proof=[('held', T001, '28c9b1275ca23c53d80cf64afa45acf0d25ce8aa7daddd62b5c7aaf490b2b7ec')]),
    dict(f=R + 'PRINCIPLES.md', old='- Codex tenant: `build_tenants/codex/design/PRINCIPLES.md`, SHA-256\n  `2a148a0ce3460533446c678a06aee809c3dabf8e99a95ad1eeb5d08169e68d89`, after',
         new='- Codex tenant: `build_tenants/codex/design/PRINCIPLES.md`, after',
         why='a digest by the record that holds it', proof=[('held', T001, '2a148a0ce3460533446c678a06aee809c3dabf8e99a95ad1eeb5d08169e68d89')]),
]

# conformance/README.md: the C3 criteria by what they require
C = 'specification/conformance/README.md'
for old, new, p in [
    ('tables supply acceptance criterion 5 of the [C3 Construction Contract]', 'tables supply the discriminator acceptance criterion of the [C3 Construction Contract]', DISCRIM),
    ("does not by itself fail a member's local criterion 5.", "does not by itself fail a member's local discriminator criterion.", DISCRIM),
    ('They apply to member criterion 5 within', 'They apply to the member discriminator criterion within', DISCRIM),
    ('These cases assess the member text under criterion 5 and', 'These cases assess the member text under the discriminator criterion and', DISCRIM),
    ('They do not add candidate-text predicates to member criterion 5.', 'They do not add candidate-text predicates to the member discriminator criterion.', DISCRIM),
    ('Preserve the applicable required task judgment under criterion 4.', 'Preserve the applicable required task judgment under the frame-use criterion.', FRAME_USE),
    ('Criterion 4 evidence exercises the applicable path', 'Frame-use criterion evidence exercises the applicable path', FRAME_USE),
]:
    EDITS.append(dict(f=C, old=old, new=new, why='a list item by what it requires', proof=[p]))
