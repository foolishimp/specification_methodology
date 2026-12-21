// T-001 · REQ-MODEL-001, REQ-MODEL-003, REQ-MODEL-005. Read-only study data.
import type { Model } from './model.ts'

export const examples: Model[] = [
  {
    format: 'multiverse.model/1', id: 'stdo-method', revision: '1',
    title: 'STDO Method', owner: 'STDO',
    summary: 'Who can start work, and what evidence would show it is complete?',
    items: [
      {
        id: 'work-authority', title: 'Authority to start', kind: 'Obligation', basis: 'observed',
        summary: 'Before work begins, establish who authorised the run, what it covers and how that decision was made.',
        evidence: [
          { title: 'Admission rule', source: 'TICKETS · Execution contract admission',
            detail: 'A ticket identifies proposed work. The run needs an admitted contract for its exact scope.' },
          { title: 'Method consulted', source: 'stdo_app_builder.json · constitution.stdo.basis',
            detail: 'The Method selected at the T-001 first-pass checkpoint supplies the TICKETS and ACTIVATION rules shown here.' },
        ],
      },
      {
        id: 'intake', title: 'Work intake', kind: 'Process', basis: 'observed',
        summary: 'Select the work record, define the intended outcome and identify the checks and decisions it needs.',
        evidence: [{
          title: 'From ticket to run', source: 'TICKETS · Execution contracts',
          detail: 'A ticket can span several sessions. Each run takes its scope and checks from the applicable record.',
        }],
      },
      {
        id: 'owner', title: 'Owner decision', kind: 'Human decision', basis: 'interpreted',
        summary: 'A person names the task to consider. Permission to start it is a separate decision.',
        evidence: [
          { title: 'The request', source: 'T-001 · Progress and hands-on checks',
            detail: 'In the example, the person asks for T-001 by name. This narrows the choice of ticket.' },
          { title: 'Two routes to admission', source: 'ACTIVATION · Admission',
            detail: 'A deterministic admission or an explicit human override of the exact contract can authorise a run.' },
        ],
      },
      {
        id: 'lane', title: 'Ticket lane', kind: 'Record', basis: 'observed',
        summary: 'The lane tells a reader where a ticket sits in the work queue.',
        evidence: [{
          title: 'Work status', source: 'TICKETS · Lanes',
          detail: 'Backlog preserves planned work. Active identifies the current set. Completed keeps closed work as history.',
        }],
      },
      {
        id: 'assessment', title: 'Work assessment', kind: 'Review', basis: 'observed',
        summary: 'Compare the result with the obligations, evidence and decisions for that run.',
        evidence: [{
          title: 'Closure conditions', source: 'TICKETS · Condition-based closure and reuse',
          detail: 'A review can expose missing proof. Closing the work requires evidence for every applicable obligation and each required ruling.',
        }],
      },
      {
        id: 'completion', title: 'Missing reply', kind: 'Evidence gap', basis: 'unknown',
        summary: 'Suppose a request lost its reply. Did the requested change take effect?',
        evidence: [{
          title: 'What to check', source: 'ACTIVATION · Effects',
          detail: 'The outcome remains completion_unknown until the owning record establishes what happened and whether the effect ended.',
        }],
      },
    ],
    links: [
      { from: 'work-authority', label: 'applies to', kind: 'relation', to: { model: 'stdo-method', revision: '1', item: 'intake' } },
      { from: 'intake', label: 'asks for', kind: 'relation', to: { model: 'stdo-method', revision: '1', item: 'owner' } },
      { from: 'intake', label: 'reads', kind: 'relation', to: { model: 'stdo-method', revision: '1', item: 'lane' } },
      { from: 'owner', label: 'informs', kind: 'relation', to: { model: 'stdo-builder', revision: '1', item: 'selection' } },
      { from: 'owner', label: 'assessed in', kind: 'relation', to: { model: 'stdo-method', revision: '1', item: 'assessment' } },
      { from: 'assessment', label: 'checks for', kind: 'relation', to: { model: 'stdo-method', revision: '1', item: 'completion' } },
    ],
  },
  {
    format: 'multiverse.model/1', id: 'stdo-builder', revision: '1',
    title: 'STDO Builder', owner: 'STDO Builder',
    summary: 'How does the application choose a task? Explore a recorded example with one active ticket.',
    items: [
      {
        id: 'selection', title: 'Work selection', kind: 'Application policy', basis: 'observed',
        summary: 'Builder checks the request, ticket status and available capacity to choose work for consideration.',
        evidence: [
          { title: 'Selection policy', source: 'BUILDER_CALCULUS.md · Three decisions from one fold',
            detail: 'Builder applies its priority rules and the configured limit. Selection alone grants no authority to start a run.' },
          { title: 'Which source?', source: 'BUILDER_CALCULUS.md · What we examined',
            detail: 'The algorithm descriptions refer to the repository’s TypeScript tree bcff72dde511e641189af6f246a837516039bc5e. The recorded checks used a separate installation.' },
        ],
      },
      {
        id: 'take-up', title: 'Choose a task', kind: 'Operation', basis: 'observed',
        summary: 'Check whether a named task is eligible. Choose the group by priority, then compare eligible names within it.',
        requires: ['active-limit'],
        evidence: [
          { title: 'Selection function', source: 'Builder · src/algorithms/take_up.ts',
            detail: 'For a backlog ticket, take_up checks that the active count is below the limit. Naming a ticket still leaves this check in force.' },
          { title: 'Board terms', source: 'Builder · ALGORITHMS.md · take_up',
            detail: 'Builder calls its last lane done. The Method calls its last lane completed. This example concerns active and backlog tickets only.' },
        ],
      },
      {
        id: 'limit', title: 'Active limit', kind: 'Input', basis: 'unknown',
        summary: 'How many tickets may be active at once? The hypothetical example leaves the limit unspecified.',
        evidence: [{
          title: 'Missing premise', source: 'T-001 · Progress and hands-on checks',
          detail: 'The trial compares two possible limits. Neither establishes a live setting. The choice stays unresolved until the applicable limit is known.',
        }],
      },
      {
        id: 'priority', title: 'First match', kind: 'Algorithm', basis: 'observed',
        summary: 'Which group of tickets takes priority? Test rules in order and stop at the first match.',
        evidence: [{
          title: 'C8 · firstMatch', source: 'BUILDER_CALCULUS.md · Three decisions from one fold',
          detail: 'If every rule misses, use the fallback. Sorting all tickets together could put backlog work ahead of active work.',
        }],
      },
      {
        id: 'by-name', title: 'First by name', kind: 'Algorithm', basis: 'observed',
        summary: 'Which ticket comes first within the chosen group? Compare the names of eligible candidates.',
        evidence: [{
          title: 'H2 · firstByName', source: 'BUILDER_CALCULUS.md · Three decisions from one fold',
          detail: 'The first candidate wins a tie. An empty group yields no candidate.',
        }],
      },
      {
        id: 'probe', title: 'Recorded checks', kind: 'Evidence', basis: 'observed',
        summary: 'A person names T-001 in the backlog. One other active ticket is held, no ruling is owed and ordinary ticket entry is available.',
        evidence: [
          { title: 'Read-only comparison', source: 'stdo-builder-3.3.3-dev.1 · take_up',
            detail: 'Graph and registry at e72c0a3e5934bb992ead0b8cb5b5ad83a90bc5aa. Both checks used induct-ticket, held A-example and set mainDone to false.' },
          { title: 'Trial A', source: 'T-001 · Progress and hands-on checks',
            detail: 'With a limit of one, Builder returned none/limit. The active ticket occupied the only place.' },
          { title: 'Trial B', source: 'T-001 · Progress and hands-on checks',
            detail: 'With a limit of two, Builder selected T-001. The read-only check started no work.' },
        ],
      },
    ],
    links: [
      { from: 'selection', label: 'uses', kind: 'relation', to: { model: 'stdo-builder', revision: '1', item: 'take-up' } },
      { from: 'take-up', label: 'needs', kind: 'input', input: 'active-limit', to: { model: 'stdo-builder', revision: '1', item: 'limit' } },
      { from: 'take-up', label: 'compares terms with', kind: 'relation', to: { model: 'stdo-method', revision: '1', item: 'lane' } },
      { from: 'take-up', label: 'checks rules with', kind: 'relation', to: { model: 'stdo-builder', revision: '1', item: 'priority' } },
      { from: 'take-up', label: 'compares names with', kind: 'relation', to: { model: 'stdo-builder', revision: '1', item: 'by-name' } },
      { from: 'take-up', label: 'tested by', kind: 'evidence', to: { model: 'stdo-builder', revision: '1', item: 'probe' } },
    ],
  },
]
