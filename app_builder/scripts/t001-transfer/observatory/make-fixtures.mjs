
import {realpathSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {sep} from 'node:path'
const here=dirname(fileURLToPath(import.meta.url))
if(![tmpdir(),'/tmp'].some(base=>{try{return realpathSync(here).startsWith(realpathSync(base)+sep)}catch{return false}}))
  throw new Error('Copy the generator and probe to a fresh temporary directory before running.')
import {writeFileSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
const out=dirname(fileURLToPath(import.meta.url))
const write=(name,data)=>writeFileSync(join(out,name+'.json'), JSON.stringify(data,null,2)+'\n')
const model=(id,revision,title,owner,summary)=>({format:'multiverse.model/1',id,revision,title,owner,summary,items:[],links:[]})
const night=model('chronicle','N17','Observing night','Dusk curator','Who may authorize a release of starlight?')
const strip=model('prism','P5','Spectral reduction','Spectrograph unit','Which raw frames support the derived products?')
const lamp=model('lamp','L3','Reference lines','Bench crew','Which beam supplied the line calibration?')
function add(m,id,title,kind,basis,summary,requires,source,detail){
 m.items.push({id,title,kind,basis,summary,...(requires?{requires}:{}),evidence:source?[{title:'Evidence for '+id,source,detail}]:[]})
}
function link(m,from,kind,label,target,item,input){
 m.links.push({from,kind,label,to:{model:target.id,revision:target.revision,item},...(input?{input}:{})})
}
add(night,'embargo','Night escrow','Obligation','observed','Archive release requires a curator signoff and calibrated spectrum.',null,'Night policy 4.3 / N17','No automatic archive release.')
add(night,'handover','Dawn handover','Process','interpreted','Route a single extraction for curator review.',null,'Notebook 24 / N17','The scheduling rule is inferred from a single shift.')
add(night,'human','Curator choice','Human decision','unknown','The curator alone can sign. No release decision was recorded.',null,'Register / N17','The signature page is unavailable.')
add(night,'weather','Cloud cover','Planning','assumed','A clear sky was assumed when scheduling.',null,'Proposal / N17','An assumption, not a sensor reading.')
add(strip,'job','Prism console','Application','observed','The console prepares a spectrum and a separate frame tally.',null,'Console notes P5','Displays both outputs separately.')
add(strip,'wave','Line fit','Computation','derived','Blue solution fit residual 0.017.', ['source','anchor'])
add(strip,'n','Frame tally','Computation','derived','One admissible exposure.', ['source'])
add(strip,'raw','Source pixels','Shared input','observed','Single science frame in the selected aperture.',null,'Sensor P5','One observation tagged SX-43.')
add(strip,'record','Detector docket','Observation','observed','A raw frame reached disk.',null,'CCD file 08','SX-43 recorded in quadrant 2.')
add(lamp,'arc-11','Arc','Observation','observed','Western slit reference.',null,'L3 ref W11','Western reference line 493.7.')
add(lamp,'arc-62','Arc','Observation','observed','Eastern slit reference.',null,'L3 ref E62','Eastern reference line 508.1.')
link(night,'embargo','relation','governs handover',night,'handover')
link(night,'handover','relation','requires review by',night,'human')
link(night,'human','relation','consults console',strip,'job')
link(strip,'job','relation','displays reduction',strip,'wave')
link(strip,'job','relation','displays census',strip,'n')
link(strip,'wave','input','fits raw photons',strip,'raw','source')
link(strip,'n','input','counts raw photons',strip,'raw','source')
link(strip,'wave','input','uses reference',lamp,'arc-62','anchor')
link(strip,'raw','evidence','verified against',strip,'record')
const models=[night,strip,lamp]
write('night',models)
const reordered=structuredClone(models).reverse()
for(const m of reordered){m.items.reverse();m.links.reverse();for(const it of m.items)it.requires?.reverse()}
write('reordered',reordered)
const redirected=structuredClone(models)
redirected[1].links.find(l=>l.input==='anchor').to.item='arc-11'
write('redirected',redirected)
const removed=structuredClone(models)
removed[1].links=removed[1].links.filter(l=>l.input!=='anchor')
write('without-anchor',removed)
const changed=structuredClone(lamp)
changed.items[1].summary='Substitute beam in a new ledger.'
write('drifted',changed)
const next=structuredClone(changed)
next.revision='L4'
write('without-original',[night,strip,next])
write('original',lamp)
write('drifted-pack',[night,strip,changed,next])
// Additional counterexample. Both beams have the same display names and relation labels.
// The distinct declared role IDs are authoritative for the differing assignments.
const paired=structuredClone(models)
paired[1].items.find(i=>i.id==='wave').requires.push('check')
link(paired[1],'wave','input','uses reference',paired[2],'arc-11','check')
write('paired',paired)
const exchanged=structuredClone(paired)
for(const l of exchanged[1].links){
 if(l.input==='anchor')l.input='check'
 else if(l.input==='check')l.input='anchor'
}
write('exchanged',exchanged)
// New transfer variants created only after the 08985f8d repair freeze.
// Rotate the assignment of three identically named source items. Reverse the
// inputs and model order independently. The app receives only data.
const three=structuredClone(paired)
three[1].items.find(i=>i.id==='wave').requires=['source','port-L','port-R','port-Z']
const byTarget={'arc-11':'port-Z','arc-62':'port-L'}
for(const l of three[1].links)if(l.to.model==='lamp')l.input=byTarget[l.to.item]
add(three[2],'arc-08','Arc','Observation','observed','Zenith reference.',null,'L3 ref Z08','Zenith reference line 433.8.')
link(three[1],'wave','input','uses reference',three[2],'arc-08','port-R')
write('three',three)
const rotated=structuredClone(three)
const extra={'arc-11':'port-L','arc-62':'port-R','arc-08':'port-Z'}
for(const l of rotated[1].links)if(l.to.model==='lamp')l.input=extra[l.to.item]
for(const m of rotated){m.links.reverse();m.items.reverse();for(const it of m.items)it.requires?.reverse()}
write('rotated',rotated.reverse())
