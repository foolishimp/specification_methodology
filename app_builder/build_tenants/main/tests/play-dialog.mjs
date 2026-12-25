import assert from 'node:assert/strict'

export async function reopen(visit,leave,opener){
  // Exercise both actions before delivery of the old native close event.
  const fresh=await visit.getByRole('button',{name:leave,exact:true}).evaluate(async (back,source)=>{
    const old=back.closest('dialog')
    const closed=new Promise(resolve=>old.addEventListener('close',resolve,{once:true}))
    back.click()
    source.click()
    await closed
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const next=Array.from(document.querySelectorAll('dialog[open]'))
      .find(d=>d.getAttribute('aria-label')===old.getAttribute('aria-label'))
    return !!next&&next!==old&&next.contains(document.activeElement)
  },await opener.elementHandle())
  assert.ok(fresh,'Expected a fresh focused visit after '+leave)
}
