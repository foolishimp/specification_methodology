import {createPortal} from 'react-dom'
import {useLayoutEffect,useRef,type ReactNode} from 'react'
import {Play} from 'lucide-react'
import {useDialog} from './useDialog.ts'

// No decision or event log crosses the review boundary. Closing releases the copy.
type Props={render:(close:()=>void)=>ReactNode,label?:string,className?:string,disabled?:boolean}
export function Launcher({render,label='Play simulation',className='mv-trace',disabled}:Props){
  const {visit,opener,begin,done}=useDialog()
  const ref=useRef<HTMLDialogElement>(null)
  useLayoutEffect(()=>{if(visit)ref.current?.showModal()},[visit])
  return <>
    <button ref={opener} disabled={disabled} className={className} aria-haspopup="dialog"
      onClick={begin}><Play/>{label}</button>
    {visit&&createPortal(<dialog key={visit} className="sy-dialog" aria-label={label} ref={ref}
      onClose={done}>
      {render(()=>ref.current?.close())}
    </dialog>,document.body)}
  </>
}
