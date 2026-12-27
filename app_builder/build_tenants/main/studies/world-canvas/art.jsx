// The same site footprint can be viewed in plan or in isometric projection.
const pt=(x,y,z=0)=>[x-y,(x+y)/2-z]
const poly=points=>points.map(p=>p.join(',')).join(' ')
const paper=['#faf9ee','#ccd7dc','#96aabc']
const teal=['#69d6ca','#309f96','#216577']
const blue=['#86bdff','#517cdc','#31528f']
const orange=['#ffbd76','#ec7d42','#a64831']
const slate=['#637d8f','#3e596e','#293e51']
const lilac=['#c2affc','#8d70df','#514991']

function Block({x,y,w,d,h,z=0,c=paper}) {
  const top=[pt(x,y,z+h),pt(x+w,y,z+h),pt(x+w,y+d,z+h),pt(x,y+d,z+h)]
  const b=pt(x+w,y+d,z)
  return <g strokeWidth=".45" strokeLinejoin="round">
    <polygon points={poly([top[1],pt(x+w,y,z),b,top[2]])} fill={c[2]} stroke={c[2]}/>
    <polygon points={poly([top[2],b,pt(x,y+d,z),top[3]])} fill={c[1]} stroke={c[1]}/>
    <polygon points={poly(top)} fill={c[0]} stroke={c[0]}/>
  </g>
}

function Tank({x,y,r,h,c=paper}) {
  const [a,b]=pt(x,y)
  const ring=(offset,color,height)=> <path d={`M${-r} ${offset}a${r} ${r/2} 0 0 0 ${r*2} 0v${height}a${r} ${r/2} 0 0 1 ${-r*2} 0Z`} fill={color}/>
  return <g transform={`translate(${a} ${b-h})`}>
    <ellipse cy={h} rx={r} ry={r/2} fill={c[2]}/>
    <rect x={-r} y={0} width={r*2} height={h} fill={c[1]}/>
    <path d={`M0 0H${r}V${h}a${r} ${r/2} 0 0 1 ${-r} ${r/2}Z`} fill={c[2]}/>
    <rect x={-r*.7} width={r*.26} height={h} fill="#fff" opacity=".34"/>
    {ring(h*.36,c===orange?'#ffe1ae':'#5189bb',Math.min(4,h*.16))}
    {ring(h-4,c[2],3)}
    <ellipse rx={r} ry={r/2} fill={c[0]} stroke={c[1]} strokeWidth="1"/>
    <ellipse rx={r*.69} ry={r*.32} fill="none" stroke={c[1]}/>
    <ellipse rx={r*.2} ry={r*.1} fill={c[2]}/>
  </g>
}
function Turbine({x,y,h}) {
  const [a,b]=pt(x,y)
  return <g transform={`translate(${a} ${b})`}>
    <ellipse cx="13" rx="20" ry="4" fill="#2f6256" opacity=".23"/>
    <path d={`M-4 0L-2 ${-h}H2L4 0Z`} fill="#fff" stroke="#98abb8" strokeWidth="1"/>
    <g transform={`translate(0 ${-h})`}>
      <g className="rotor">{[0,120,240].map((r,i)=>
        <path key={i} transform={`rotate(${r+16})`} d="M-1 2L-4 -12L0 -42L2 -40L2 -5L1 2Z" stroke="#839da9" fill="#f9ffff" strokeWidth="1"/>)}</g>
      <circle r="5" fill="#347b86"/><circle cx="-1" cy="-1" r="3.4" fill="white"/>
    </g>
  </g>
}
function Hall({x,y,z=0,w,d,h,c}) {
  return <>
    <Block {...{x,y,z,w,d,h}}/>
    <Block x={x-1} y={y-1} w={w+2} d={d+2} h={4} z={z+h} c={c}/>
    {[0,1,2,3].map(i=><Block key={i} x={x+4+i*(w-6)/4} y={y+d} w={(w-12)/4} d={1} z={z+h-12} h={7} c={slate}/>)}
    <Block x={x+4} y={y+3} w={10} d={9} h={4} z={z+h+4}/>
  </>
}
function Buildings({skin}) {
  switch(skin) {
    case 'energy':return <>
      <Block x={-45} y={-43} w={90} d={87} h={1} c={['#a6d79c','#8ab580','#629778']}/>
      <Turbine x={8} y={-25} h={78}/>
      <Hall x={17} y={-2} w={26} d={22} h={17} c={teal}/>
      <Turbine x={-25} y={6} h={65}/>
      {[0,1,2].map(i=><g key={i}>
        <Block x={-9+i*17} y={26} w={14} d={14} h={3} c={blue}/>
        <Block x={-8+i*17} y={27} w={12} d={12} h={1} z={3} c={slate}/>
      </g>)}
    </>
    case 'settlement':return <>
      <Tank x={-20} y={-22} r={29} h={42}/><Tank x={22} y={-21} r={25} h={36}/>
      <Hall x={-32} y={11} w={40} d={24} h={18} c={blue}/>
      <Tank x={28} y={20} r={16} h={28} c={blue}/>
    </>
    case 'oil':return <>
      <Hall x={-35} y={-35} w={57} d={28} h={20} c={slate}/>
      <Tank x={-23} y={-25} r={10} h={82} c={orange}/>
      <Tank x={4} y={-26} r={9} h={105}/>
      <Tank x={28} y={-25} r={8} h={64} c={orange}/>
      <Block x={-19} y={-16} w={52} d={4} h={5} z={39} c={orange}/>
      <Tank x={-23} y={19} r={21} h={30}/>
      <Block x={-15} y={18} w={54} d={4} h={6} z={12} c={orange}/>
      <Tank x={15} y={19} r={19} h={23} c={orange}/>
      <Tank x={35} y={-1} r={13} h={35}/>
    </>
    case 'manufacturing':return <>
      <Tank x={8} y={-33} r={9} h={75} c={orange}/>
      <Tank x={31} y={-33} r={8} h={60}/>
      <Hall x={-35} y={-30} w={41} d={52} h={43} c={lilac}/>
      <Hall x={8} y={-13} w={33} d={45} h={27} c={lilac}/>
      <Hall x={-25} y={22} w={28} d={18} h={16} c={slate}/>
    </>
    default:return <>{[0,1,2].map(i=><Hall key={i} x={-38+i*25} y={-30+i*12} w={23} d={32}
      h={[35,68,46][i]} c={[teal,lilac,blue][i]}/>)}</>
  }
}
const colours={energy:teal,manufacturing:lilac,settlement:blue,oil:orange,assembly:slate}
function Plan({skin}) {
  const colour=colours[skin]??slate
  return <g transform="rotate(-45) scale(1.14)">
    <rect x="-61" y="-61" width="122" height="122" rx="6" fill="#819891"/>
    <rect x="-58" y="-58" width="116" height="116" rx="5" fill="#dae0d6"/>
    <rect x="-49" y="-49" width="98" height="98" rx="2" fill={colour[1]}/>
    {skin==='energy'?[[-23,-22],[18,16]].map(([x,y])=>
      <g key={x} transform={`translate(${x} ${y})`}><circle r="6" fill={colour[2]}/>
        {[0,120,240].map(a=><path key={a} d="M0 0L4 8L0 25Z" fill="#fff" transform={`rotate(${a})`}/>)}</g>):
      [0,1,2,3].map(i=><g key={i} transform={`translate(${i%2*46-23} ${Math.floor(i/2)*46-23})`}>
        {skin==='oil'||skin==='settlement'?<circle r={skin==='oil'&&i>1?12:19} fill={colour[0]} stroke={colour[2]} strokeWidth="3"/>:
          <rect x="-19" y="-19" width="38" height="38" fill={colour[0]}/>}
        <rect x="-6" y="-6" width="12" height="12" fill={colour[2]}/>
      </g>)}
  </g>
}
export function Site({skin,plan=false}) {
  return <svg viewBox="-130 -144 260 232" className="site" aria-hidden="true">
    {plan?<g transform="translate(0 -15) scale(.93)"><Plan skin={skin}/></g>:<>
      <Block x={-57} y={-57} w={114} d={114} h={11} z={-11} c={['#91c1a0','#6e9b8b','#547c79']}/>
      <Block x={-50} y={-50} w={100} d={100} h={5} z={-3} c={['#d6d9ca','#b3bcac','#8b9b98']}/>
      <Buildings skin={skin}/>
      {[[38,47],[-28,47],[-41,45],[48,32]].map(([x,y],i)=>{
        const [a,b]=pt(x,y)
        return <g key={i} transform={`translate(${a} ${b})`}>
          <ellipse rx="9" ry="4" fill="#214d41" opacity=".25"/>
          <path d="M0 0V-13" stroke="#564f3f" strokeWidth="3"/>
          <ellipse cy="-14" rx="7" ry={i===1?14:11} fill="#27866b"/>
          <ellipse cy="-16" cx="-2" rx="5" ry="9" fill="#53ac79"/>
        </g>
      })}
    </>}
  </svg>
}
