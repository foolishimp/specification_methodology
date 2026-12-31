// The examples own their business semantics. The map consumes only subjects,
// placements and named links. Study links are explanatory, never executable.
const industry='specification/requirements/USE_CASES.md'
const trade='specification/requirements/TRADE.md'
const walkthrough='build_tenants/main/code/simulation/WALKTHROUGH.md'
const close='build_tenants/main/studies/one-world-review/README.md'
export function cases({node, group, place, link, text, nodes}) {
  const flow = (parent, rows, props={}) => {
    for(const [id,title,summary,extra] of rows)group(parent,id,title,summary,{...props,...extra})
  }
  function table(path, heading) {
    const lines=text(path).split('\n'), start=lines.findIndex(l=>l.replace(/^#+ /,'')===heading)
    if (start<0) throw Error(heading)
    const rows=[]
    for(const line of lines.slice(start+1)) {
      if(line.startsWith('#'))break
      if(line.startsWith('|')) rows.push(line.slice(1,-1).split('|').map(t=>t.trim().replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replaceAll('**','')))
    }
    if(rows.length<3)throw Error('Missing rows '+heading)
    return rows.slice(2)
  }
  function facts(parent, path, heading, prefix, kind) {
    const ids=[]
    for(const [title, paragraph, challenge] of table(path,heading)) {
      const id=prefix+(ids.length+1)
      group(parent,id,title,paragraph,{kind,source:path,basis:'Example',owner:heading,
        evidence:challenge?[{title:'Compare',detail:challenge,source:path}]:[]})
      ids.push(id)
    }
    return ids
  }
  node('atlas','All worlds','A catalogue of local projects and synthetic examples.',{kind:'Atlas'})
  const worlds=[
    ['method','STDO & Builder','Follow an obligation from its authority to the procedure, the computation and the retained evidence.','spire','#74baff'],
    ['harbour','Harbour Works','The synthetic Original schedule models a held power charge. Follow the expected meter reading by either route, then try a faster handover.','wind','#53ddc3'],
    ['oil','Oil & power','Trace Shipment 42 from the well to the ledger. Compare a delivery obligation with the recording and the credit decision.','oil','#ffac68'],
    ['mv','Multiverse','Explore the system you are using. Inspect this canvas, trace a return through its implementation or open a saved proposal for the next version.','cube','#b296ff'],
    ['compute','Cloud & compute','Inspect a data platform or a terabyte-scale experiment. Follow a reported result back to its workload and assumptions.','data','#69d1ff'],
    ['chain','Capital to crops','Follow financing, gas production, fertiliser, harvest and the export sale. Each handover has its own evidence.','farm','#9bda89'],
    ['trade','Trading desk','Compare G7 pricing, timing, portfolio claims and funding obligations under distinct sets of assumptions.','city','#ff9297']
  ]
  for (const [id,title,summary,skin,colour] of worlds) {
    group('atlas',id,title,summary,{skin,colour,kind:'World',owner:title})
  }
  for (const [from,to,title] of [
    ['method','mv','Governs construction of'],['mv','harbour','Presents'],['mv','compute','Models workloads in'],
    ['harbour','oil','Compare terminal cases'],['chain','trade','Compare export obligations'],['trade','compute','Explore the machine'],
    ['oil','trade','Inspect hedging examples'],['method','chain','Compare shared resources']
  ])link(from,to,title)
  const self={owner:'Multiverse',basis:'Implemented'}
  flow('mv',[
    ['mirror','Inside this canvas','Inspect the view that brought you here. Its subject, route, branch, clock, standpoint, evidence, overlay and camera are captured locally when you enter.'],
    ['verbs','Navigation calculus','The operations available to the viewer. Follow an operation into the transition that handles it.']
  ],self)
  flow('mirror',[
    ['snapshot','Origin visit','Which exact appearance was selected, at what scale and along which route?'],
    ['host','Controls & focus','Pointer, keyboard and the ordered list send the same navigation intents. Focus returns to the originating control.'],
    ['transition','Visit transition','The reducer maps one intent and a prior visit to a new visit. An invalid destination leaves the visit unchanged.'],
    ['lens','Permitted answer','Interpret an overlay against the selected subject, case clock and standpoint. Show an explicit gap when no measure applies.'],
    ['renderer','Canvas renderer','Local coordinates become sites, labels, selected outlines and paths. A change of view does not perform a business action.'],
    ['materials','Dataset compiler','Read local models and pin exact item references. Missing or conflicting model links prevent a build.']
  ],self)
  for(const row of [
    ['mirror','verbs','Explore available actions'],


    ['verbs','project/sidecar-calculus','Compare proposed patterns'],
    ['snapshot','host','Selected through'],['host','transition','Dispatch intent'],['transition','lens','Ask about this subject'],
    ['transition','verbs','Inspect accepted operations'],['lens','renderer','Project answer'],['renderer','snapshot','Renders this visit'],
    ['materials','lens','Supplies subject identity'],['renderer','mirror','Inspect the renderer itself'],
    ['transition','history/ux-calculus@1/return','Compare proposed return law'],['snapshot','history/return-paths@1/meeting','Compare two arrivals'],
    ['mv','history/app/self-evolution','Study the successor'],['mv','project/project-recovery','Investigate recovery'],
    ['mv','project/roadmap','Find the modules'],['mv','project/workstreams','Trace dependencies'],
    ['mv','project/sidecar-calculus','Follow shared evidence'],['mv','mirror','Inspect this canvas'],
    ['method','stdo/stdo-method@2/work-authority','Who can start work?'],
    ['method','build-chain/stdo-ux@2/effects','Follow the effect boundary']
  ])link(...row)
  group('method','tickets','Can ticket B start?','One ticket occupies a slot. Explore capacity separately from the owner’s decision.',{source:walkthrough})
  flow('tickets',[
    ['one-slot','One slot','A occupies the only slot. B waits.'],
    ['two-slots','Two slots','B is eligible while A is still in progress. Eligibility gives no approval.'],
    ['unconfirmed','Unknown capacity','Keep B undecided until the slot limit is established.'],
    ['fork-b','Decision fork','Withhold a decision, then accept only in the copy. An event bound can stop the comparison before either result.']
  ],{source:walkthrough,kind:'Trial',basis:'Scenario'})
  link('tickets','stdo/stdo-builder@2/selection','Inspect the selection rule')
  link('two-slots','stdo/stdo-builder@2/limit','Check slot evidence')
  link('method','tickets','Inspect a decision')

  // Local Supply is a second project. The two addresses pin exactly one reading.
  const flows='specification/requirements/CANVAS_FLOWS.md'
  group('mv','flows','Canvas journeys','Which navigation questions does this version address? The seven flows are design goals. This reader only exercises inspection and private arrangements.',{source:flows,basis:'Proposed'})
  const flowTable=text(flows).split('## Phase 1')[0].split('\n').filter(l=>/^\| [1-7] \|/.test(l))
  if(flowTable.length!==7)throw Error('Expected the seven canvas flows')
  for(const line of flowTable){
    const [,i,title,goal]=line.split('|').map(t=>t.trim().replaceAll('**',''))
    group('flows','flow/'+i,title,goal,{kind:'Journey',basis:'Proposed',source:flows})
  }
  for(const [i,to] of ['machines','verb/find','machine/terminal/port/charge','history/return-paths@1/meeting',
    'briefs','history/app/self-evolution','project/project-recovery'].entries())link('flow/'+(i+1),to,'Explore the example')
  link('flows','verbs','Compare available operations')
  const harbour={owner:'Harbour',project:'Harbour',basis:'Synthetic',standing:{kind:'assumed',label:'Assumed · synthetic case'}}
  Object.assign(nodes.harbour,harbour)
  flow('harbour',[
    ['terminal','Energy terminal','Why does the simulation hold the original charge at close?',{skin:'port'}],
    ['audit','Energy audit','Did the receiver actually receive the expected reading? Compare these answers at the same time.'],
    ['supply','Supply','A separate supplier project. Its substation and meter are shared by both Harbour routes.',{owner:'Supply',project:'Supply',skin:'wind'}],
    ['regional','Regional energy','Count eligible readings once after receipt. A label, value or placement cannot identify a reading.'],
    ['cost-model','Cost attribution','Follow Cost from one charge to pricing software, service work and infrastructure. Gaps stay visible.'],
    ['harbour-replay','Three recorded runs','Harbour Works ran at 10 kW, 15 kW and 5 kW on the copy. The retained results are separate from the late-reading exercise.',
      {basis:'Retained',source:'build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json',standing:null}]
  ],harbour)
  group('terminal','cost','Power cost','The required input is R7 from M1. The inbox closes after all receipts through 12:05:00 UTC.',harbour)
  group('cost','port','Reading input','Agreement on an address does not establish receipt. Inspect the expected reading or follow the supplier’s route.',harbour)
  group('audit','source','Energy source','This independent route refers to R7 on the same meter. Its return belongs to this audit.',harbour)
  const supply={...harbour,owner:'Supply',project:'Supply'}
  group('supply','substation','West substation','One shared interior, regardless of which region you entered it from.',supply)
  group('substation','m1','West meter','M1 is the contracted source. The other West meter is a namesake.',{...supply,skin:'wind'})
  group('substation','m2','West meter','M2 has a matching display name. Its reading is ineligible for this terminal.',supply)
  group('m1','r7','Reading R7','Expected from M1 for 09:00–12:00 UTC on 6 March 2026. The question is what the observer could establish at the selected time.',{...supply,kind:'Observation'})
  group('m2','r8','Reading R8','A different meter. Excluded from the agreement even if its value matches.',supply)
  group('supply','r9','Reading R9','Independent regional contribution for a different interval. Its assumed receipt time is the same across all R7 branches. Excluded from terminal pricing.',supply)
  group('supply','corrected','R7 correction','A separate proposed supplier revision corrects the reading to 28 kWh. Harbour still pins revision 1. Never add the revisions together.',{...supply,revision:'2',basis:'Hypothetical',standing:null})
  place('terminal','substation','Supply entrance','gate')
  place('audit','substation','Substation record','gate')
  place('regional','r7','R7 · terminal','terminal-copy')
  place('regional','r7','R7 · audit','audit-copy')
  place('regional','r8')
  place('regional','r9')
  for(const row of [
    ['terminal','supply','Follow the expected supply'],['audit','supply','Inspect the source'],
    ['terminal','cost-model','Trace the cost basis'],['audit','regional','Check for duplicates'],
    ['harbour-replay','terminal','Compare the timing fixture'],
    ['harbour','terminal','Investigate the hold'],['harbour','audit','Cross-check the route'],['harbour','regional','Check the total'],
    ['terminal','cost','Explain the charge'],['audit','source','Trace the source'],['cost','port','Requires','input'],
    ['port','r7','Expected delivery','input'],['source','r7','Audit reference'],['r7','terminal','Used by'],
    ['r7','corrected','Compare revision 2'],['corrected','r7','Original pin'],['port','substation','Follow supply'],
    ['source','substation','Follow supply'],['r7','regional','Count references'],['cost','cost-model','Explain attribution']
  ])link(...row)
  flow('cost-model',[
    ['price-code','Pricing service','Multiply eligible kWh by the agreed rate. There is no payment action.'],
    ['service','Handover queue','Waiting and service both contribute to the time of receipt. An earlier arrival alone cannot establish the cost of operating the service.'],
    ['capacity','Compute capacity','Infrastructure usage and an allocation rule would be required for an operating cost. Neither is supplied.']
  ],harbour)
  link('cost-model','price-code','Realised by'); link('price-code','service','Waits for')
  link('service','capacity','Runs on'); link('capacity','compute','Compare platform sizing')
  link('price-code','r7','Consumes if eligible','input')
  const positions=[[-186,-224],[186,-224],[356,0],[0,0],[-356,0],[-186,224],[186,224]]
  nodes.atlas.children.forEach((p,i)=>{p.position=positions[i]})
  nodes.atlas.rollup='harbour'
  nodes.mv.inspectHere=true
  business({group,flow,link,facts,table,nodes})
}

function business({group,flow,link,facts,table,nodes}) {
  const example={basis:'Example',source:industry}
  const capital = facts('chain',industry,'One chain from capital to returns','stage','Stage')
  capital.slice(1).forEach((to,i)=>link(capital[i],to,'Follow value chain'))
  link('stage9','stage1','Compare next cycle')
  link('stage4','g7','Explore gas settlement')
  link('stage5','measures','Compare production measures')
  link('stage6','lot','Check the shared crew')
  link('stage7','project/oil-power','Compare delivery evidence')
  link('stage8','fx','Inspect export exposure')
  flow('trade',[
    ['g7','G7 settlement','What does buyer B owe for Friday’s delivery? Compare what is visible with what the decision cutoff permits.',{source:trade}],
    ['g7-close','G7 close','In New York, P&L arrives at 16:51. The controller needs risk as well. Seal at 17:00 after receipts, or wait?',{source:close}],
    ['lot','Two promises, one lot','Two trades each require 100 tonnes at the same time. The same exclusive stock is promised twice.'],
    ['futures','Delivery or hedge?','An open futures position for delivery and a hedge of a separate physical sale have different obligations.'],
    ['fx','Export sale & FX','An exporter sells 1,000 tonnes at USD 250. Only accepted tonnes earn cash before the FX deadline.'],
    ['measures','Three measures','An amount, an energy quantity and a throughput rate have independent units and rules.']
  ],{...example,owner:'Trading desk'})
  const g7={basis:'Example',source:trade,owner:'G7'}
  flow('g7',[
    ['g7-terms','Confirmation & fixings','Use one G7 confirmation for both the amount and the calendar branch.'],
    ['payable','Proposed payable','Follow the price and date back to one confirmation. Changing the viewing time leaves the decision cutoff pinned.'],
    ['plans','Compare stacks','One thousand independent confirmations. The estimated deadline is 1,000 ms, capacity four workers and memory 12 MiB.'],
    ['handover','Review & recovery','The reviewer must be independent of the preparer. Machine completion cannot supply approval.'],
    ['variations','Change one premise','A change in price, calendar, capacity, submission target or evidence can affect different branches.']
  ],g7)
  const terms=facts('g7-terms',trade,'Select and compose','terms','Publication')
  // Keep the full authored table as source material outside the as-of read.
  for(const id of ['g7','g7-terms','payable',...terms]){
    const n=nodes[id]
    n.standing={kind:'assumed',label:'Synthetic case · TRADE'}
    n.revision='A'
    n.referenceText={summary:n.summary,evidence:n.evidence}
    n.evidence=[]
  }
  nodes.terms2.summary='Select the latest matching publication visible by both the viewing time and the decision cutoff.'
  nodes.terms4.summary='Advance one open day using the selected calendar. Only an explicit migration changes the revision.'
  nodes.terms4.title='Settlement calendar'
  nodes.trade.rollup='g7'
  facts('plans',trade,'Apply a computational model','stack','Estimate')
  group('plans','resilience','One worker lost','Three workers take 334, 333 and 333 trades. 1,102 ms misses the limit by 102 ms.',{...g7,risk:'102 ms late'})
  facts('handover',trade,'Handover and recovery','wait','Trial')
  facts('variations',trade,'Change one thing','vary','Variation')
  facts('measures',industry,'One framework, three measures','measure','Measure')
  group('measures','unit-gap','Missing interval or wrong unit','A missing interval leaves kW known and kWh unknown. An input in kWh cannot supply power measured in kW.',example)
  flow('g7-close',[
    ['fast-calc','Delivery delay','Start 17:00. Calculate in one minute and record in seven. The desk sees risk at 17:08. Delivery takes 24 more minutes.'],
    ['slow-calc','Calculation delay','Start 17:00. Calculate in 25 minutes and record in seven. With no delivery delay the desk and controller both see it at 17:32.'],
    ['seal','Controller at close','Neither path supplies risk by 17:00. A sealed inbox stays incomplete. Waiting admits the later arrival.',{incomplete:true}],
    ['early','Earlier start','Starting the original process at 16:28 puts arrival at 17:00, in time under the stated order.'],
    ['lost','Withheld delivery','A visible recording does not establish receipt. A lost final notification leaves a reader without a fresh confirmation.',{incomplete:true}]
  ],{source:close,basis:'Timing fixture',owner:'Controller'})
  link('fast-calc','slow-calc','Same arrival, different cause')
  link('fast-calc','seal','Compare knowledge');link('slow-calc','seal','Compare knowledge')
  flow('lot',[
    ['a','Promise A','Viewed alone, A can use 100 tonnes. No allocation has been made.'],
    ['b','Promise B','Viewed alone, B can use the same 100 tonnes. No allocation has been made.'],
    ['stock','Exclusive stock','Only 100 tonnes are available. An alternative example uses one person on two simultaneous shifts.'],
    ['short','Portfolio shortage','Demand 200 t less distinct stock 100 t leaves 100 t uncovered. An A-first rule leaves B outstanding. Conflicting mandatory priorities withhold allocation.',{risk:'100 t uncovered'}],
    ['ambiguous','Unknown identity','Without proof that both references identify one lot, withhold the total.']
  ],example)
  link('a','stock','Claims');link('b','stock','Claims');link('stock','short','Check both claims')
  flow('futures',[
    ['shorts','Open delivery','Ten short contracts require 100 tonnes each. Nine eligible lots leave 100 tonnes due.'],
    ['hedge','Separate hedge','A cash sale leaves its futures and currency obligations open. A changing cash–futures basis leaves exposure.'],
    ['liquidity','Delivery & liquidity','A USD 20 per tonne move requires USD 20,000. Only USD 12,000 is available. Later cash cannot prove timely funding.',{risk:'$8,000 gap'}]
  ],example)
  for(const [i,[title,goods,money,boundary]] of table(industry,'Delivery and liquidity move separately').entries())
    group('liquidity','margin'+i,title,'Delivery gap '+goods+' · Cash gap '+money+'. '+boundary,{...example,risk:money})
  link('shorts','liquidity','Check deadline')
  link('hedge','oil-power/oil-book@1/hedge','Compare H42')
  flow('fx',[
    ['export','Sale','900 tonnes accepted and paid. Another 100 tonnes remain due.'],
    ['cash','Cash received','USD 225,000 is available before the deadline.',{amount:'$225,000'}],
    ['exchange','Currency obligation','Deliver USD 250,000 for AUD. There is no other USD available.',{risk:'$25,000 gap'}]
  ],example)
  link('export','cash','Accepted tonnes');link('cash','exchange','Compare required funds')
  for (const row of [
    ['g7','payable','Inspect the proposal'],['payable','terms1','Quantity','input'],['payable','terms2','Eligible price','input'],
    ['payable','terms4','Due day','input'],['g7','g7-close','Compare the closing rule'],['plans','cloud','Inspect platform assumptions'],
    ['trade','g7','Trace G7'],['trade','g7-close','Diagnose a delay'],['trade','lot','Find a shortfall']
  ])link(...row)

  link('payable','terms3','Inspect amount','input')
  link('terms3','terms1','Confirmed quantity','input')
  link('terms3','terms2','Eligible fixing','input')
  link('terms4','terms1','Delivery day','input')

  group('oil','arrival','When was it delivered?','The operator sees transfer finish at 17:55. At 18:00 the reviewer cannot establish this from a service entry that arrives at 18:07.',example)
  facts('arrival',industry,'When was the oil delivered?','term','Deal rule')
  group('arrival','early-entry','Earlier recording','A copy records at 17:57. Three minutes remain for review, but the original acceptance cannot be reused.',example)
  group('oil','decisions','Seven decisions','Follow one load from stock, through sale and swap, to balanced ledger proposals.',example)
  const seven=facts('decisions',industry,'Follow Shipment 42 from well to ledger','d42-','Question')
  const answers=['supply/discharge','book/sale','risk/residual','profit/final','fulfilment/credit','controls/clearance','ledger/batch']
  seven.forEach((q,i)=>link(q,'oil-power/oil-'+answers[i].replace('/','@1/'),'Inspect recorded model'))
  link('oil','project/oil-app','Examine the design');link('oil','project/oil-power','Open Shipment 42')
  link('oil','decisions','Inspect seven decisions');link('arrival','oil-power/oil-log@1/entry','Inspect the log')
  link('measure2','oil-power/oil-meter@1/energy','See pump example')
  link('d42-4','oil-power/oil-profit@1/forecast','Compare 14:00')
  Object.assign(nodes['d42-4'],{amount:'$15,897'})
  Object.assign(nodes['d42-7'],{amount:'$79,500'})
  Object.assign(nodes['d42-6'],{risk:'Clearance open'})
  const synthetic={owner:'Illustrative platform',basis:'Synthetic'}
  flow('compute',[
    ['cloud','Cloud data platform','A city of services, queues and data stores. Follow a backlog to the stage that owns it.'],
    ['monte','Monte Carlo · 1 TB','Inspect a large calculation by its published distribution and sample coverage. The workload is hypothetical.',{incomplete:true}],
    ['platform','Trading system','Follow one application into services, algorithms and the infrastructure they use.']
  ],synthetic)
  flow('cloud',[
    ['ingest','Ingress','The sample counter is 80 events per second. No external source is connected.'],
    ['stream','Work queue','At 60 events per second of service, backlog grows by 20 per second while supply continues.',{risk:'+20 events/s'}],
    ['store','Warehouse','A committed partition can be read without changing the production schedule. The last partition is unconfirmed.',{incomplete:true}],
    ['workload','Worker pool','Worker counts and operating costs need a measured profile. Compare the controlled G7 estimates.']
  ],synthetic)
  flow('monte',[
    ['inputs','Input partitions','Illustrative 1 TB input. Eight of ten equal partitions reported.',{incomplete:true}],
    ['samples','Sample coverage','800,000 of 1,000,000 trials reported. The missing partitions might be systematically different.',{incomplete:true,risk:'80% coverage'}],
    ['bins','Distribution','Synthetic loss bins in USD. Below 0 has 100,000 samples, [0, 100) has 500,000 and [100, ∞) has 200,000. This is a partial distribution.',{incomplete:true}],
    ['analysis','New analysis','A new quantile estimate would require a separately costed computation. Viewing the bins commissions no job.']
  ],synthetic)
  flow('platform',[
    ['desk','Trade capture','Identify the trade and its pinned terms.'],
    ['valuation','Valuation service','Follow one price calculation or inspect the queue on which it depends.'],
    ['limits','Risk controls','Measure residual exposure separately from the authority to trade.']
  ],synthetic)
  for(const [a,b,c] of [['ingest','stream','Publishes to'],['stream','store','Loads'],['store','workload','Served by'],['workload','plans','Compare stacks'],
    ['inputs','samples','Drives'],['samples','bins','Summarised in'],['bins','analysis','What is missing?'],['desk','valuation','Calls'],
    ['valuation','payable','Compare algorithm'],['valuation','stream','Uses queue'],['valuation','limits','Reports to'],
    ['limits','oil-power/oil-risk@1/residual','Compare shipment risk'],['compute','monte','Explore a distribution']])link(a,b,c)
}
