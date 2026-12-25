import {useRef,useState} from 'react'

// A native dialog restores its opener synchronously. The close event may
// arrive a frame later, after the player has already chosen another control.
export function useDialog(){
  const [visit,show]=useState<number>()
  const latest=useRef(0)
  const opener=useRef<HTMLButtonElement>(null)
  function begin(){
    opener.current?.focus({preventScroll:true})
    show(++latest.current)
  }
  function done(){
    if(visit!==latest.current)return
    show(undefined)
    const doc=opener.current?.ownerDocument
    if(doc&&(!doc.activeElement||doc.activeElement===doc.body))opener.current?.focus({preventScroll:true})
  }
  return {visit,opener,begin,done}
}
