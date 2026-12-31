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
let url=URL(fileURLWithPath:"build_tenants/main/dist/multiverse-lab/navigation-calculus-3/index.html")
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
return JSON.stringify({engine:navigator.userAgent,checks})
"""#
let navigation=web.loadFileURL(url, allowingReadAccessTo:url.deletingLastPathComponent())
let start=Date()
var done=false,failed=false
var running=false
while !done && Date().timeIntervalSince(start)<32 {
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
