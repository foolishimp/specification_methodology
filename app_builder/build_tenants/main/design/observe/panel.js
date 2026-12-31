const changes=new BroadcastChannel('mv-observe/1')
for(const pane of document.querySelectorAll('section')){
  pane.append(document.querySelector('template').content.cloneNode(true))
  const find=q=>pane.querySelector(q)
  const name=pane.id,key='mv-observe/1/'+name
  const primary=find('.primary'),previous=find('.back'),grant=find('.grant')
  const info=find('.result'),memory=find('.storage')
  const label=name==='first'?'Observer A':'Observer B'
  find('h2').textContent=label
  let serial=0,address=null
  const unavailable=()=>{memory.textContent='Storage unavailable. This route is temporary.'}
  const failed=(retry=false)=>{
    pane.dataset.state=retry?'obsolete':'invalid'
    info.textContent=retry?'This request expired. Check access again.':'This private address could not be opened. Reset this view to start again.'
    previous.disabled=true
    primary.hidden=false;primary.textContent=retry?'Check again':'Reset view';primary.onclick=()=>show(retry?'open':'reset')
    grant.hidden=true
  }
  async function show(action){
    const request=++serial
    pane.dataset.state='checking'
    info.textContent='Checking the current reading…'
    find('.trail').textContent=''
    previous.disabled=primary.disabled=true
    try{
      const response=await fetch('/observe',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({name,address,action})})
      if(response.status===409){if(serial===request)failed(true);return}
      if(!response.ok)throw Error()
      const state=await response.json()
      if(serial!==request)return
      address=state.address
      try{localStorage.setItem(key,JSON.stringify(address))}catch{unavailable()}
      const evidence=state.step==='evidence',origin=state.step==='origin'
      info.replaceChildren()
      for(const [i,value] of state.lines.entries()){
        const line=document.createElement(i?'p':'h3')
        line.textContent=value
        info.append(line)
      }
      pane.dataset.state=state.status
      pane.dataset.step=state.step
      find('.trail').textContent=(evidence?'Source':origin?'Previous visit':'Finding')+'  /  '+state.layer+'  /  '+Math.round(100*state.zoom)+'%'
      grant.hidden=false
      grant.textContent=state.allowed?'Withdraw access':'Allow access'
      grant.onclick=()=>show(state.allowed?'withdraw':'allow')
      if(action==='withdraw'||action==='allow')changes.postMessage(name)
      previous.disabled=origin
      previous.onclick=()=>show('back')
      primary.textContent=origin?'Revisit finding':'Inspect source'
      primary.onclick=()=>show(origin?'revisit':'inspect')
      primary.hidden=evidence
      if(action!=='open'&&action!=='withdraw'&&action!=='allow'){
        primary.disabled=false
        ;(evidence?previous:primary).focus()
      }
    }catch{if(serial===request)failed()}
    finally{if(serial===request)primary.disabled=false}
  }
  grant.hidden=true
  try{address=JSON.parse(localStorage.getItem(key))}catch(e){
    if(e instanceof SyntaxError){failed();continue}
    unavailable()
  }
  void show('open')
  changes.addEventListener('message',e=>{if(e.data===name)void show('open')})
  window.addEventListener('pageshow',e=>{if(e.persisted)void show('open')})
  window.addEventListener('pagehide',()=>{serial++;info.replaceChildren()})
}
