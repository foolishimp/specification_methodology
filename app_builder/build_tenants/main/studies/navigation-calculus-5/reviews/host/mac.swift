import Foundation
import AppKit
import WebKit
let app=NSApplication.shared
app.setActivationPolicy(.prohibited)
let config=WKWebViewConfiguration()
config.preferences.inactiveSchedulingPolicy = .none
config.websiteDataStore=WKWebsiteDataStore.nonPersistent()
let web=WKWebView(frame:NSRect(x:0,y:0,width:1320,height:860),configuration:config)
let panel=NSPanel(contentRect:NSRect(x:-3600,y:-3600,width:1320,height:860),styleMask:[.borderless,.nonactivatingPanel],backing:.buffered,defer:false)
panel.hidesOnDeactivate=false
panel.ignoresMouseEvents=true
panel.isReleasedWhenClosed=false
panel.contentView=web
panel.orderBack(nil)
let url=URL(fileURLWithPath:"build_tenants/main/dist/multiverse-lab/navigation-calculus-5/index.html")
let script=#"""
const sky=document.querySelector('.sky'), ins=document.querySelector('aside'),r=sky.getBoundingClientRect()
const cam=()=>sky.dataset.camera.split(',').map(Number)
const pause=ms=>new Promise(r=>setTimeout(r,ms))
const away=[r.width*.135,-r.height*.088]
const xy={clientX:Math.round(r.x+r.width/2+away[0]),clientY:Math.round(r.y+r.height/2+away[1]),cancelable:true,bubbles:true,view:window}
const cursor=[xy.clientX-r.left-r.width/2,xy.clientY-r.top-r.height/2]
const fire=(el,type,opts={})=>{const init={...xy,...opts};let e
 if(type==='wheel')e=new WheelEvent(type,init);else if(type==='mousemove')e=new MouseEvent(type,init)
 else {e=new Event(type,init);for(const k of ['clientX','clientY','scale','pageX','pageY','rotation'])Object.defineProperty(e,k,{value:init[k]??(k==='pageX'?init.clientX:k==='pageY'?init.clientY:0)})}
 el.dispatchEvent(e);return e.defaultPrevented}
const diff=(a,b)=>[...cursor.map((v,i)=>(a[i]+v/a[2]-b[i])*b[2]-v),b[2]/a[2]].map(v=>+v.toFixed(4))
let checks=[]
async function measure(label,fn){const a=cam();const events=await fn();await pause(140);const b=cam();checks.push([label,events,diff(a,b),sky.dataset.surface,sky.dataset.moving])}
fire(sky,'mousemove')
await measure('trackpad',()=>fire(sky,'wheel',{deltaMode:0,deltaX:19,deltaY:-33}))
await pause(260)
await measure('vertical',()=>fire(sky,'wheel',{deltaMode:0,deltaY:8}))
await pause(260)
await measure('ctrl pinch',()=>fire(sky,'wheel',{ctrlKey:true,deltaY:-10}))
await pause(260)
await measure('native spread',async()=>{const arr=[];for (const [kind,scale] of [['start',1],['change',1.08],['change',1.18],['end',1.18]]){arr.push(fire(sky,'gesture'+kind,{scale}));await pause(22)}return arr})
await pause(260)
await measure('native pinch',async()=>{const arr=[];for (const [kind,scale] of [['start',1],['change',.95],['change',1/1.18],['end',1/1.18]]){arr.push(fire(sky,'gesture'+kind,{scale}));await pause(22)}return arr})
await measure('inspector',()=>[fire(ins,'wheel',{deltaY:14}),fire(ins,'gesturestart',{scale:1}),fire(ins,'gesturechange',{scale:1.4}),fire(ins,'gestureend',{scale:1.4})])

const detailChecks=await (async()=>{const app=document.getElementById('app'), sky=document.querySelector('.sky')
const cam=()=>sky.dataset.camera.split(',').map(Number)
const pause=ms=>new Promise(r=>setTimeout(r,ms))
const detail=document.querySelector('select[aria-label=Detail]')
const select=async(value,el=detail)=>{
 const setter=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set
 setter.call(el,value);el.dispatchEvent(new Event('change',{bubbles:true}))
 await pause(120)
}
const read=()=>{const g=sky.querySelector('.weave')
 return {mode:detail.value,marks:g?.dataset.marks,cross:g?.dataset.cross,surface:sky.dataset.surface,cam:cam()}}
const check=(ok,k)=>{if(!ok)throw Error(k)}
const out=[read()]
const r=sky.getBoundingClientRect(),x=Math.round(r.x+r.width/2),y=Math.round(r.y+r.height/2)
const pinch=async scale=>{
 for(const [k,val] of [['start',1],['change',scale],['end',scale]]){
 const e=new Event('gesture'+k,{bubbles:true,cancelable:true})
 for(const [key,value] of Object.entries({clientX:x,clientY:y,scale:val}))Object.defineProperty(e,key,{value})
 sky.dispatchEvent(e);check(e.defaultPrevented,k)
 }
 await pause(200)
}
await select('Maximum')
out.push(read());check(read().marks==='761','draw')
await pinch(.51)
out.push(read());check(read().marks==='761'&&Math.abs(cam()[2]/out[0].cam[2]-.51)<.001,'pinch')
await select('Hold');await pinch(1/.51)
out.push(read());check(read().marks==='761'&&Math.abs(cam()[2]/out[0].cam[2]-1)<.001,'hold')
await select('Minimal')
out.push(read());check(read().marks==='7','minimal')
document.querySelector('button[aria-label="Areas"]').click()
await pause(160)
const rule=title=>document.querySelector('select[aria-label="Detail for '+title+'"]')
await select('Maximum',rule('Harbour Works'));await select('Maximum',rule('Trading desk'))
document.querySelector('button[aria-label="Close"]').click()
await pause(120);out.push(read());check(read().marks==='143','custom')
document.querySelector('button[aria-label="Minimap"]').click();await pause(100)
const plot=document.querySelector('.miniPlot')
check(plot&&plot.clientWidth>100,'missing minimap')
const before=cam()
plot.focus()
plot.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,cancelable:true,key:'ArrowRight'}));await pause(200)
check(cam()[0]>before[0]&&cam()[2]===before[2],'mini pan')
const trip=[]
for(const name of ['Process','Operations','Terrain']){
 const b=document.querySelector('.drawingGroup button[aria-label="'+name+'"]')
 const pos=cam()
 check(!!b,'renderer control '+name);b.click();await pause(140)
 check(b.getAttribute('aria-pressed')==='true'&&cam().every((v,i)=>Math.abs(v-pos[i])<1e-6),'switch '+name)
 trip.push([name,read().mode,read().surface,read().marks])
}

const atPlot=[plot.dataset.scope,plot.clientWidth,cam()[0]-before[0]]
const tap=async(label)=>{const b=document.querySelector('button[aria-label="'+label+'"]')
 check(!!b,'control unavailable '+label);b.click();await pause(180)}
const fmt=()=>Array.from(document.querySelectorAll('.hPane')).map(b=>b.dataset.instrument)
const p0=cam()
await tap('Pin observation')
const frozen=document.querySelector('.hReading')?.innerText
check(frozen?.includes('Frozen'),'observation')
await tap('Personal HUD');await tap('Show Location')
await tap('Personal HUD');await tap('Show Copilot')
const instruments=fmt()
check(instruments.includes('pins')&&instruments.includes('location')&&instruments.includes('crew')&&instruments.includes('mini'),'missing instruments')
await tap('Process')
check(document.querySelector('.hReading')?.innerText===frozen,'pin lost')
check(p0.every((v,i)=>Math.abs(v-cam()[i])<1e-6),'camera changed')
await tap('Collapse Observations')
check(!document.querySelector('.hReading'),'collapse failed')
await tap('Expand Observations')
check(document.querySelector('.hReading')?.innerText===frozen,'expand failed')
const attached=document.querySelector('[data-instrument=mini] .miniPlot')
check(attached&&attached.clientWidth>100,'attached minimap missing')
attached.focus()
const prevX=cam()[0]
attached.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,cancelable:true,key:'ArrowLeft'}));await pause(270)
check(cam()[0]<prevX,'docked map pan')
return JSON.stringify({out,trip,instruments,docked:[attached.clientWidth,cam()[0]-prevX],mini:atPlot,userAgent:navigator.userAgent})})()
return JSON.stringify({engine:navigator.userAgent,checks,detail:JSON.parse(detailChecks)})
"""#
let navigation=web.loadFileURL(url, allowingReadAccessTo:url.deletingLastPathComponent())
let start=Date()
var done=false,failed=false
var running=false
while !done && Date().timeIntervalSince(start)<95 {
 RunLoop.current.run(until:Date().addingTimeInterval(0.08))
 if !running && !web.isLoading && Date().timeIntervalSince(start)>0.65 {
  running=true
  web.callAsyncJavaScript(script,arguments:[:],in:nil,in:.page) { (res: Result<Any,Error>) in
    switch res {
      case .success(let first): print(first)
      case .failure(let e): print("JS ERROR",e); failed=true
    }
    done=true
  }
 }
}
if !done || failed {print("failed",done,web.isLoading); exit(1)}

