// Orthographic drawing only. The factory supplies the ticket, signals and
// selection used by both cameras.
export const floorPoints=[[155,124],[655,124],[655,328],[155,328]]

function Track({x,y,length,angle,active}:{x:number,y:number,length:number,angle:number,active:boolean}){
  const c=active?'#5ce9bb':'#7895a9'
  return <g transform={'translate('+x+' '+y+') rotate('+angle+')'}>
    <rect x="0" y="-24" width={length} height="48" rx="5" fill="#243f52" stroke="#55758a" strokeWidth="2"/>
    <rect x="0" y="-18" width={length} height="36" fill="#091825"/>
    <path d={'M0 0H'+length} stroke="#263d50" strokeWidth="30" strokeDasharray="5 10"/>
    <path d={'M0 -20H'+length+' M0 20H'+length} stroke={c} opacity={active?1:.5} strokeWidth="2"
      strokeDasharray="22 24" className={active?'sy-pulse':''}/>
    {Array.from({length:length>100?5:1},(_,i)=>
      <path key={i} transform={'translate('+(length/2+(length>100?i-2:0)*60)+' 0)'} d="M-4 -7L4 0 -4 7"
        stroke={c} fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>)}
  </g>
}

export function Floor({id,signals}:{id:string,signals:boolean[]}){
  return <g aria-hidden="true">
    <defs>
      <pattern id={id+'grid'} width="40" height="40" patternUnits="userSpaceOnUse" x="5" y="26">
        <path d="M0 40V0H40" fill="none" stroke="#41617b" strokeWidth="1.1" opacity=".42"/>
        <path d="M17 20h6m-3 -3v6" stroke="#547995" opacity=".32"/>
      </pattern>
      <pattern id={id+'stripe'} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
        <rect width="5" height="10" fill="#7d96a9"/>
      </pattern>
    </defs>
    <rect width="810" height="452" fill={'url(#'+id+'grid)'}/>
    <path d="M65 50V402H745V50Z" fill="none" stroke="#4d697f" strokeWidth="1.5" strokeDasharray="6 10" opacity=".55"/>
    <Track x={219} y={124} angle={0} length={372} active={signals[0]}/>
    <Track x={655} y={183} angle={90} length={86} active={signals[1]}/>
    <Track x={591} y={328} angle={180} length={372} active={signals[2]}/>
    <path d="M155 266V186" stroke={signals[3]?'#5ce9bb':'#55778c'} strokeWidth="3" strokeDasharray="7 7"
      className={signals[3]?'sy-pulse':''}/>
    <path d="M144 224L155 213 166 224" fill="none" stroke={signals[3]?'#5ce9bb':'#7895a9'} strokeWidth="3"/>
    <g transform="translate(405 226)" fill="none" stroke="#52758e" strokeWidth="2">
      <path d="M-12 0h-10m34 0h10M0 -12v-10m0 34v10"/>
      <circle r="15" opacity=".7"/><circle r="3" fill="#52758e"/>
    </g>
  </g>
}

type PadProps={id:string,chosen:boolean,color:string,symbol:React.ReactNode}
export function Pad({id,chosen,color:c,symbol}:PadProps){
  const stripes='url(#'+id+'stripe)'
  return <>
    <rect className="sy-ring" x="-84" y="-73" width="168" height="146" rx="20" fill="#0e1e2b"
      stroke={chosen?c:'#506b81'} strokeWidth={chosen?2.5:1} strokeDasharray={chosen?'7 5':'3 9'}/>
    <rect x="-76" y="-65" width="152" height="130" rx="13" fill="#213749" stroke="#56738c" strokeWidth="2"/>
    <rect x="-61" y="-51" width="122" height="102" rx="9" fill="#102334" stroke="#3b566d" strokeWidth="2"/>
    {[-1,1].map(side=><g key={side}>
      <rect x="-35" y={side*58-2} width="70" height="4" rx="2" fill={c}/>
      <circle cx="-65" cy={side*54} r="3" fill="#7b97ad"/>
      <circle cx="65" cy={side*54} r="3" fill="#7b97ad"/>
      <rect x={side*69-4} y="-29" width="8" height="58" fill={stripes} opacity=".65"/>
    </g>)}
    {symbol}
  </>
}
