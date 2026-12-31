// The four readings are deliberately authored separately. Source checks live in check.mjs.
export const forward={model:'return-observation',revision:'1',item:'forward'}
export const prior=(model,item)=>({model,revision:'study-1',item})
const count=prior('observation','count'), effort=prior('observation','effort')
const shortcut=prior('evolution','shortcut')
const value=detail=>({status:'value',detail})
export function reading({sessions,origins,links,sources,chain}){
  return {
    format:'Multiverse local Back reading/2',
    model:{
      id:'back-reading',revision:'2',owner:'Multiverse study',standing:'local draft',
      scope:'Main tenant Projects, first Back from reopened Evidence',roots:[forward],
      derivedFrom:{status:'known',source:'../02-model/evidence.json',sha256:sources['../02-model/evidence.json'],
        relation:'Reinterprets selected records only. Does not replace model revisions.'},
      predecessor:origins
    },
    purpose:{
      question:'What must survive a different route to Back?',
      beneficiary:'Next specification author',affected:['keyboard users','people whose visits are stored'],
      outcome:'A reproducible button comparison without exporting history',
      defeat:'A different saved target, missing focus, wrong trail length or storage write defeats that part of the baseline.'
    },
    knowledge:{
      required:[forward,count,effort,shortcut],test:'Count stops before Enter by build and direction. Compare the first return against saved bytes and DOM focus.',
      witnesses:'Chromium traces for the current build. The T-001 Executive report alone supplies the old counts.',
      assumption:'The captured DOM and React readings describe the same visit. Neither supplies human testimony.',
      times:'UTC intervals in sessions. Historical execution time unknown here.'
    },
    identityAndBehaviour:[
      {subject:forward,aspects:{
        identity:value('ed2828d2afb4, first Tab route from stdo-builder@2/probe Evidence. Reverse travel is a separate series.'),
        boundary:value('After restart through first Enter at 1344 and 390. Setup saves excluded.'),
        authority:value('The browser recorded stops. The saved project supplies the expected visit independently of the reducer.'),
        state:value({tabs:6,activation:'Enter',trail:[9,8],selection:'stdo-builder@2/take-up',focus:'tested by → Recorded checks',
          webStorageWrites:{status:'supported absence',coverage:'sessions',window:'instrumented restart through nine returns',sensors:['Storage methods','DOMStorage events'],positiveControl:'three setup writes per width'}}),
        evidence:value('sessions → Tab → visits[0].stops, view and focus. Compare saved trail[8].'),
        treatment:value('Keep the focus target and list offset as comparators. Reject exact screen restoration.'),
        covariance:value('Toolbar order can change the count without changing the saved view. Recheck stops on a new build.'),
        ambiguity:value('A reset to x=0, y=0, zoom=1 could match these List observations.')
      }},
      {subject:count,aspects:{
        identity:value('ca07ef92, first forward count in the T-001 report'),
        boundary:value('From restored focus to Back before Enter, excluding the Shift+Tab row'),
        authority:value('The Executive reported these numbers. Current source cannot witness that build.'),
        state:value({tabs:5,nineVisitTotal:78}),
        evidence:value('scripts/t001-transfer/README.md lines 37 and 46. Line 47 measures reverse travel.'),
        treatment:value('Keep five as a historical comparison only.'),
        covariance:value('Changing build or direction changes the applicable series.'),
        ambiguity:value('No old stop list identifies which control explains the difference.')
      }},
      {subject:effort,aspects:{
        identity:value('Effort for a person returning unaided, distinct from scripted key count'),
        boundary:value('Learning and using Back from Evidence. Excludes script runtime.'),
        authority:value('A participant can report difficulty. No such testimony is in this sample.'),
        state:{status:'unknown',reason:'No unaided human trial in these observations.'},
        evidence:value('Neither trace records discovery or participant judgement. See observation@study-1/effort.'),
        treatment:value('Withhold claims of benefit and shortest path.'),
        covariance:value('Experience and assistive technology could alter difficulty with identical stops.'),
        ambiguity:value('Fewer presses might still cost more search time.')
      }},
      {subject:shortcut,aspects:{
        identity:value('Proposed direct key in evolution@study-1, distinct from Enter on the button'),
        boundary:value('A possible invocation on the same saved visit only'),
        authority:value('A study hypothesis gives nobody permission to implement or activate it.'),
        state:value({standing:'hypothetical',actualActivationTime:{status:'not applicable',reason:'An unbuilt action in this seed has no invocation event to timestamp.'}}),
        evidence:value('evolution@study-1/shortcut records an assumption. The observed Enter activated the button.'),
        treatment:value('Challenge one-pop equivalence before any reliance.'),
        covariance:value('A key conflict or an editing focus would reopen applicability.'),
        ambiguity:value('The proposed key could trigger another command or be undiscoverable.')
      }}
    ],
    evidenceAndClaims:{
      sources,sessions,
      claims:[
        {subject:forward,kind:'observed',support:'Tab sessions and saved projects',limit:'Inspector or page moved despite restored focus. No complete command trace.'},
        {subject:count,kind:'reported',support:'T-001 line 46',limit:'Six on another build does not revise five.'},
        {subject:effort,kind:'unknown',gap:'No human comparison'},
        {subject:shortcut,kind:'hypothesis',gap:'No shortcut in the measured route'}
      ]
    },
    relationshipsAndComposition:{
      native:links.map(link=>({...link,from:forward})),chain,
      obligation:'Return one prior visit for this comparison',realisation:'state.ts lines 193–198',invocation:'First Enter in Tab sessions',
      loss:'The native item omits sensor coverage and ancestry. The code path is a source mapping, not a runtime stack trace.'
    },
    assessmentAndChange:{
      reader:'Writer checks recorded data only',decision:'Jim retains decisions. No endorsement, grant or publication.',
      correction:'Keep the old draft. Reopen only claims dependent on changed pins, instrumentation or purpose.',
      challenge:'Return contrary traces to the Executive. Repeat from a non-default camera before claiming camera recovery.',
      held:'Independent assessment, human effort, unrestricted disclosure and any successor effect'
    }
  }
}
