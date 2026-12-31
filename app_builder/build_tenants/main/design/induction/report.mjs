// Render the recorded observations offline. No authority, live data or simulation.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const root=new URL('../../../../specification/proposals/formal-induction/',import.meta.url)
const read=file=>readFileSync(new URL(file,root),'utf8')
const data=file=>JSON.parse(read('evidence/'+file+'.json'))
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const cases=data('cases'), actual=data('actual'), lean=data('lean')
assert.deepEqual(actual,lean)
assert.equal(cases.length,67)
assert.equal(actual.length,cases.length+5)
const failures=cases.filter(row=>row.previous!==(row.expected[0]??null)||row.priorBack!==row.id)
const valid=cases.filter(row=>row.moved)
const scope=read('PRODUCT-addition.md').trim().split('\n\n').slice(1)
  .map(p=>'<p>'+escape(p).replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')+'</p>').join('\n')
const play=data('play')
const samples=cases.map((r,i)=>{
  assert.deepEqual([actual[i].targets,actual[i].selected,actual[i].returned],[r.expected,r.selected,r.returned])
  return {...r,bad:failures.includes(r)}
})
const payload=JSON.stringify(samples).replaceAll('<','\\u003c')
const law='../../../build_tenants/main/design/induction/'
const dist='../../../build_tenants/main/dist/'
const body=String.raw`<!doctype html>
<html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'">
<title>Why did I lose my place? · Multiverse</title>
<style>
:root{color-scheme:light;--ink:#112f35;--teal:#096958;--rule:#cad6d0;--soft:#52666a;--rust:#96391c}
*{box-sizing:border-box}body{margin:0 auto;padding:0 24px 60px;max-width:1090px;font:16px/1.55 system-ui;color:var(--ink);background:#fbfaf6}
header,nav,.row,.foot{display:flex;align-items:center;flex-wrap:wrap;gap:12px}
header{justify-content:space-between;border-bottom:1px solid var(--rule);padding:20px 0}
.cap,label,th{font:bold 12px/1.5 ui-monospace,monospace;text-transform:uppercase;letter-spacing:1px}
.cap{color:var(--teal)}a{color:var(--teal);text-underline-offset:4px;font-weight:600}a:hover{color:var(--rust)}
h1,h2{font:normal 2rem/1.07 Georgia,serif;letter-spacing:-.03em;margin:0 0 12px}
h1{font-size:clamp(2.7rem,6vw,4.7rem);margin-top:34px}h3{font-size:1rem;margin:6px 0}
p{max-width:74ch;margin:0 0 16px}.lead{font-size:1.15rem;color:var(--soft);max-width:68ch}
nav{font-size:14px;gap:18px;margin-bottom:32px}
.pair{display:grid;grid-template-columns:1.5fr 1fr;gap:16px;margin:22px 0}
article{padding:22px;background:white;border:1px solid var(--rule);border-radius:12px;min-width:0}
article:last-child{background:#f8eee3;border-color:#e9d2bf}
.warn{color:var(--rust)}.row{margin:12px 0;gap:7px}
button,select{color:var(--ink);font:inherit;font-size:14px;padding:9px;border:1px solid #849894;border-radius:6px;background:white;max-width:100%;cursor:pointer}
button:hover,button[aria-pressed=true]{color:white;background:var(--teal)}
select{display:block;width:100%;margin:4px 0 12px}table{border-collapse:collapse;width:100%;margin:12px 0 8px;font-variant-numeric:tabular-nums}
td,th{padding:10px 4px;text-align:left;border-block:1px solid var(--rule);overflow-wrap:anywhere}th{color:var(--soft);letter-spacing:0}
td:first-child{font-weight:600}#verdict{font-weight:600;margin:12px 0}small,.foot{font-size:14px;color:var(--soft)}
ol{padding-left:21px}li{margin-bottom:10px}summary{cursor:pointer;font-weight:700;font-size:18px}
details{padding:18px 0;border-top:1px solid var(--rule)}details p{margin:15px 0 0}
.foot{margin-top:16px;padding:16px 0;border-top:1px solid var(--rule)}
:focus-visible{outline:3px solid #086caa;outline-offset:3px}
@media(max-width:780px){.pair{grid-template-columns:1fr}body{padding-inline:14px}article{padding:15px}td{font-size:14px}}
</style>
<header><strong>Multiverse &nbsp; / &nbsp; Product review</strong><span class="cap">Phase 0 · Proposal &nbsp; / &nbsp; 30 Dec 2026</span></header>
<main>
<h1>Why did I lose my place?</h1>
<p class="lead">A receipt once led to the wrong producer. The later version fixed that jump. Switching projects still loses the investigation. Which decision should change?</p>
<nav><a href="#proposal">Read the Product proposal</a><a href="#how">Open in Multiverse</a><a href="README.md">Full record</a></nav>
<div class="pair">
<article>
<div class="cap">01 &nbsp; / &nbsp; Inside Play</div>
<h2>Follow the selected event</h2>
<small>`+failures.length+` earlier mismatches across `+cases.length+` selections. `+valid.length+` valid moves. Choose an observation from the same disclosed record.</small>
<div class="row"><button id="receipt">P&amp;L received</button><button id="valuation">Valuation begins</button></div>
<label for="choice">Reader · New York time · Event</label><select id="choice"></select>
<div aria-live="polite">
<table><thead><tr><th>Version</th><th>Follow</th><th>Return or stay</th></tr></thead><tbody id="result"></tbody></table>
<p id="verdict"></p></div>
<small>Lean and the later code agree on the displayed choices, moves and selections. The browser checks focus separately. <a href="evidence/cases.json">Read the cases</a></small>
</article>
<article>
<div class="cap warn">02 &nbsp; / &nbsp; Between projects</div>
<h2>Find the lost visit</h2>
<ol><li>Select the receipt in View A. Leave View B at 17:00 as Controller.</li>
<li>Open <strong>The build chain</strong>. Come back to <strong>G7 trade</strong>.</li>
<li>The setup offers <strong>Run simulation</strong>. No previous visit or loss notice appears. Starting again gives one view with no receipt selected.</li></ol>
<h3 class="warn">Open · T-051</h3>
<p>Keep the private return address. If the place becomes unavailable, explain the gap and recheck access before restoring it.</p>
<small>Observed at `+play.map(p=>p.width).join(' and ')+` px. <a href="evidence/play.json">Read the screens</a></small>
</article>
</div>
<details id="proposal" open><summary>The proposed Product change</summary>`+scope+`</details>
<details open><summary>One example, three Lean definitions</summary>
<p><b>Record</b> identifies which disclosed relation belongs to the selection. <b>Visits</b> defines the place and its Back history. <b>Inspection</b> connects them and requires a current choice. The proofs assume a faithful snapshot and current permissions.</p>
<p><a href="`+law+`requirements.md">Proposed requirements</a> &nbsp; <a href="`+law+`Return.lean">Lean source</a> &nbsp; <a href="evidence/axioms.txt">Proof dependencies</a></p></details>
<details id="how" open><summary>Inspect this example in Multiverse</summary>
<p>In <a href="`+dist+`index.html#projects">Projects</a>, use <b>Import JSON</b> twice. Choose <a href="project/models.json" download>models.json</a>, then <a href="project/project.json" download>project.json</a>. Open <b>Why did I lose my place?</b> and follow the connections in Inspector. Try Back, or follow an incoming link to its source.</p>
<p><a href="`+dist+`multiverse-lab/project-play/index.html">Try G7 in Project Play</a> or <a href="evidence/browser.json">inspect the browser checks</a>.</p></details>
</main>
<div class="foot">Recorded comparisons only · Local review · No simulation runs on this page</div>
<script>
const rows=`+payload+`
const get=id=>document.getElementById(id)
const choice=get('choice')
for(const [i,r] of rows.entries()){
 const min=r.at-300
 const time=Math.floor(min/60)+':'+String(min%60).padStart(2,'0')
 const name={record:'Record inspector',controller:'Controller',desk:'Risk desk',observer:'P&L observer'}[r.role]
 choice.add(new Option(name+' · '+time+' · '+r.id,i))
}
function show(){
 const r=rows[choice.selectedIndex]
 get('receipt').setAttribute('aria-pressed',String(choice.value===String(receipt)))
 get('valuation').setAttribute('aria-pressed',String(choice.value===String(valuation)))
 const result=get('result')
 result.replaceChildren()
 for(const line of [['Earlier',r.previous||'No move',r.priorBack],['Later',r.moved?r.selected:'No move',r.returned]]){
  const tr=result.insertRow()
  for(const text of line)tr.insertCell().textContent=text
 }
 get('verdict').textContent=r.bad?'Earlier version followed another event. Stay on '+r.id+'.':r.moved?'Supported move. Both return to '+r.id+'.':'No producer disclosed. Both stay on '+r.id+'.'
 get('verdict').className=r.bad?'warn':'cap-ok'
}
const index=id=>rows.findIndex(r=>r.role==='record'&&r.at===1352&&r.id===id)
const receipt=index('P.in'),valuation=index('start')
function select(i){choice.selectedIndex=i;show()}
get('receipt').onclick=()=>select(receipt)
get('valuation').onclick=()=>select(valuation)
choice.onchange=show
select(receipt)
</script></html>
`
writeFileSync(resolve(process.argv[2],'index.html'),body)
