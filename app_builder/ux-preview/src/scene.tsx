import {useRef, type KeyboardEvent, type PointerEvent} from 'react'
import {Boxes, CalendarDays, ChartNoAxesCombined, Coins, Cpu, FileCheck2, LockKeyhole, UserRoundCheck} from 'lucide-react'
import {pinFor,type Key} from './contracts.ts'
import {publication} from './catalogue.ts'
import {inspectedPlan,type State} from './state.ts'
import {layers} from './stack.tsx'

type Props={s:State;selected:number;onSelect:(index:number)=>void;onOpen:(index:number)=>void;angle:number;onAngle:(angle:number)=>void}
type Point=[number,number]
const centre=491, width=211, depth=154, pitch=134, slope=.31
const yOf=(i:number)=>95+i*pitch
const icons={delivery:FileCheck2,fixing:ChartNoAxesCombined,calendar:CalendarDays,amount:Coins,
  compute:Cpu,review:UserRoundCheck,lock:LockKeyhole,case:Boxes}
const compact={case:'Settlement',review:'Review',lock:'Lock',compute:'Capacity',amount:'Payable',delivery:'Delivery',fixing:'Price',calendar:'Calendar'}

// Orthographic projection. Rotate the deck in world space, then pitch toward the
// viewer. Icons and type face the camera on every bearing, including edge-on.
function camera(angle:number){
  const yaw=(angle+33)*Math.PI/180,c=Math.cos(yaw),s=Math.sin(yaw)
  const project=([x,z]:Point,h=0):Point=>[c*x-s*z,slope*(s*x+c*z)-h]
  const matrix='matrix('+[c,s*slope,-s,c*slope,0,0].join(' ')+')'
  const left=centre-Math.min(width/Math.abs(c),depth/Math.abs(s))
  const corners:Point[]=[[-width,-depth],[width,-depth],[width,depth],[-width,depth]]
  const guides=corners.map(([x,z])=>project([x*.91,z*.89]))
  // Intersect each vertical label axis with the two visible front edges.
  // Leave clearance for the highest part of the icon across its full width.
  const front=(x:number)=>slope*Math.min(
    (width-Math.sign(s)*c*x)/Math.abs(s),(depth+Math.sign(c)*s*x)/Math.abs(c))
  const span=width*Math.abs(c)+depth*Math.abs(s)
  const station=(x:number)=>Math.max(front(x-21)-6,front(x),front(x+21)-6)-60
  return {matrix,left,guides,project,span,station}
}
type Camera=ReturnType<typeof camera>

const range=(n:number)=>Array.from({length:n},(_,i)=>i)
const grid=range(17).map(i=>'M'+(i-8)*24+' -142v284').join('')+
  range(11).map(i=>'M-199 '+(i-5)*24+'h398').join('')
const frame='M-194 -154H194L211 -137V137L194 154H-194L-211 137V-137Z'
const corner='M-204 -103V-134L-191 -147H-155'
const tracks='M-181 -70h47l16 -16h39l14 -14h37M-173 -56h48l16 -16h31M-68 -125h52l18 18h48l19 -19h49M127 -108h38l19 19v30M-183 37h23l22 22h33M152 63h28l10 -10V18'
const traceTips=[[-28,-100],[-78,-72],[118,-126],[184,-59],[-105,59],[190,18]]
const translate=(x:number,y:number)=>'translate('+x+' '+y+')'

// These are surface markings and registration pins. They carry no process edges.
function Deck({view}:{view:Camera}){
  return <>
    <g transform="translate(0 12)" opacity=".3"><path transform={view.matrix} d={frame} fill="var(--rim)" filter="url(#wm-blur)"/></g>
    <g transform="translate(0 10)">
      <path transform={view.matrix} d={frame} fill="var(--rim)" className="wm-bevel" stroke="var(--glint)"/>
    </g>
    {[-1,1].map(sign=>{
      const x=sign*width,z=sign*depth
      return ([[[x,-depth+17],[x,depth-17]], [[-width+17,z],[width-17,z]]] as [Point,Point][])
        .map(([a,b],j)=><polygon key={sign+':'+j} points={[view.project(a),view.project(b),view.project(b,-10),view.project(a,-10)].join(' ')}
          fill={j?'var(--rim)':'var(--side)'} stroke="var(--ray)" strokeWidth=".7"/>)
    })}
    <g transform={view.matrix} strokeLinejoin="round">
      <path d={frame} fill="url(#wm-glass)" stroke="var(--ray)" className="wm-bevel"/>
      <path d={frame} fill="var(--glass)" fillOpacity=".85"/>
      <path d={frame} fill="url(#wm-sheen)"/>
      <path d={frame} fill="none" stroke="var(--ray)" strokeWidth="4" opacity=".55" className="wm-edge"/>
      <path d={frame} transform="scale(.954 .937)" fill="none" stroke="var(--ray)" strokeWidth="1.3" opacity=".66"/>
      <path d={grid} stroke="var(--ray)" strokeWidth="1" strokeOpacity=".21"/>
      <g fill="none" stroke="var(--ray)" strokeWidth="1.45" opacity=".65">
        <path d={tracks}/><path d={tracks} transform="rotate(180)"/>
      </g>
      {[0,180].map(rot=><g key={rot} transform={'rotate('+rot+')'} fill="var(--ray)">
        {traceTips.map(([x,z],j)=><circle key={j} cx={x} cy={z} r="3"/>)}
        <path d={corner} fill="none" stroke="var(--glint)" strokeWidth="5"/>
        <path d={corner} transform="scale(-1 1)" fill="none" stroke="var(--glint)" strokeWidth="5"/>
        <path d="M-68 -141h136M-198 -23v46M198 -23v46" stroke="var(--glint)" strokeWidth="3"/>
        {[-1,1].map(k=><g key={k} transform={translate(192*k,137)}>
          <circle r="7.5" fill="var(--rim)" stroke="var(--ray)" strokeWidth="2.2"/>
          <circle r="3.8" fill="var(--glint)"/>
        </g>)}
      </g>)}
    </g>
  </>
}

const badge='M0 -25 20 -13 20 12 0 24 -20 12 -20 -13Z'
function Model({s,id,x,y}:{s:State;id:Key;x:number;y:number}){
  const model=publication(pinFor(inspectedPlan(s),id))
  const Icon=icons[id]
  return <g transform={translate(x,y)} className="wm-station">
    <title>{model.id+' · '+model.title+' · Revision '+model.rev}</title>
    <ellipse rx="39" ry="12" fill="var(--ray)" opacity=".18"/>
    <ellipse rx="32" ry="10" stroke="var(--ray)" strokeWidth="1.5" fill="none"/>
    <ellipse rx="24" ry="7" fill="var(--rim)" stroke="var(--glint)" strokeWidth="1.2"/>
    <g transform={'translate(0 -24) scale('+(id==='case'?1.21:.94)+')'}>
      <path d={badge} transform="translate(0 2)" fill="var(--side)"/>
      <path d={badge} fill="var(--badge)" stroke="var(--ray)" strokeLinejoin="round" strokeWidth="2.2"/>
      <path d="M-17 -11 0 -21 17 -11" stroke="var(--glint)" strokeWidth="1.3" opacity=".88" fill="none"/>
      <Icon x="-11" y="-11" aria-hidden="true"/>
    </g>
    <text textAnchor="middle" y="26" className="wm-model wm-wide">{id==='calendar'||id==='delivery'?compact[id]:model.title}</text>
    <text textAnchor="middle" y="26" className="wm-model wm-short">{compact[id]+(model.rev==='A'?'':' '+model.rev)}</text>
    <text textAnchor="middle" y="40" className="wm-pin wm-wide">{model.id+' / '+model.rev}</text>
  </g>
}

function Plate({s,index,view}:{s:State;index:number;view:Camera}){
  const keys=layers[index]!.keys
  // Fan out the screen-facing callouts so they cannot obscure one another on orbit.
  const spacing=keys.length===2?177:Math.min(123,Math.max(100,view.span-122))
  return <g className="wm-float">
    <Deck view={view}/>
    {keys.map((id,j)=>{
      const x=(j-(keys.length-1)/2)*spacing
      return <Model key={id} s={s} id={id} x={x} y={id==='case'?0:view.station(x)}/>
    })}
  </g>
}

function Tag({index,view}:{index:number;view:Camera}){
  const {title,keys}=layers[index]!
  const summary=keys.length+(keys.length===1?' MODEL':' MODELS')
  return <g className="wm-float">
    <path d={'M186 0H'+view.left} stroke="var(--ray)" strokeWidth="1.6" opacity=".8"/>
    <circle cx={view.left} r="4.3" stroke="var(--ray)" fill="var(--badge)" strokeWidth="2"/>
    <rect x="11" y="-34" width="182" height="68" rx="13" className="wm-focus" fill="none" stroke="var(--ink)" strokeWidth="3"/>
    <rect x="16" y="-29" width="172" height="58" rx="9" className="wm-tag-bg"/>
    <rect x="22" y="-16" width="3" height="32" rx="1.5" fill="var(--ray)"/>
    <text x="35" y="-7" className="wm-tag-id wm-wide">{'0'+(index+1)+'   /   '+summary}</text>
    <text x="35" y="14" className="wm-tag-text wm-wide">{title}</text>
    <text x="35" y="7" className="wm-tag-text wm-short">{index===1?'Review':title}</text>
    <path d="m170 -5 5 5 -5 5" strokeWidth="2" fill="none" stroke="var(--ray)" strokeLinecap="round" strokeLinejoin="round"/>
  </g>
}

// Pointer capture belongs to this one browser gesture. The host owns every
// visible value, including camera angle, selected layer and drill-in path.
type Drag={id:number;start:number;angle:number;moved:boolean}
export function StackScene({s,selected,onSelect,onOpen,angle,onAngle}:Props){
  const drag=useRef<Drag>()
  const view=camera(angle)
  const begin=(e:PointerEvent<SVGSVGElement>)=>{
    if(!e.isPrimary||e.button!==0)return
    const target=(e.target as Element).closest('[data-wm-layer]')??e.currentTarget
    target.setPointerCapture(e.pointerId)
    drag.current={id:e.pointerId,start:e.clientX,angle,moved:false}
  }
  const move=(e:PointerEvent<SVGSVGElement>)=>{
    const d=drag.current
    if(!d||d.id!==e.pointerId||!e.buttons)return
    const dx=e.clientX-d.start
    if(d.moved||Math.abs(dx)>5){
      d.moved=true
      onAngle(Math.round(d.angle+dx*.48))
    }
  }
  const activate=(index:number)=>selected===index?onOpen(index):onSelect(index)
  const key=(e:KeyboardEvent<SVGGElement>,i:number)=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return
    switch(e.key){
      case 'ArrowUp':case 'ArrowDown':{
        const next=(i+(e.key==='ArrowUp'?-1:1)+layers.length)%layers.length
        e.currentTarget.ownerSVGElement?.querySelector<SVGGElement>('#scene-layer-'+next)?.focus()
        onSelect(next);break
      }
      case 'ArrowLeft':case 'ArrowRight':onAngle(angle+(e.key==='ArrowLeft'?-15:15));break
      case ' ':onSelect(i);break
      case 'Enter':if(!e.repeat)onOpen(i);break
      default:return
    }
    e.preventDefault()
    e.stopPropagation()
  }
  const target=(i:number)=>({
    'data-wm-layer':i,'data-chosen':selected===i,
    className:'wm-layer wm-tone-'+i,
    onClick:(e:React.MouseEvent)=>{if(!e.detail||!drag.current?.moved)activate(i)}
  })
  return <div className="wm-stage">
    <style>{sceneCss}</style>
    <svg className="wm-stack-scene" viewBox="0 0 780 600" role="group"
      aria-label="G7 model layers" aria-describedby="wm-controls"
      onPointerDown={begin} onPointerMove={move} onPointerCancel={()=>{drag.current=undefined}}>
      <desc id="wm-controls">Up and down select a layer. Left and right rotate the camera. Space selects. Enter opens a layer.</desc>
      <defs>
        <filter id="wm-blur" x="-40%" width="180%" y="-70%" height="240%">
          <feGaussianBlur stdDeviation="12"/>
        </filter>
        <linearGradient id="wm-glass" x2="0" y2="1">
          <stop stopColor="var(--surface,#fff)"/><stop offset="1" stopColor="var(--surface-2,#ebf0ff)"/>
        </linearGradient>
        <linearGradient id="wm-sheen" x2="1" y2=".65">
          <stop stopColor="#fff" stopOpacity=".24"/><stop offset=".3" stopColor="#fff" stopOpacity="0"/>
          <stop offset=".8" stopColor="#fff" stopOpacity=".08"/><stop offset="1" stopColor="#fff" stopOpacity=".01"/>
        </linearGradient>
      </defs>
      <g transform={translate(centre,yOf(3)+14)} className="wm-floor" aria-hidden="true">
        <ellipse rx="258" ry="76" fill="none" stroke="currentColor" strokeOpacity=".35" strokeDasharray="2 8"/>
        <ellipse rx="273" ry="84" fill="none" stroke="currentColor" strokeOpacity=".2"/>
      </g>
      <g transform={translate(centre,0)} aria-hidden="true">
        {view.guides.map(([x,y],j)=><line key={j} x1={x} x2={x} y1={y+yOf(0)} y2={y+yOf(3)+12}
          stroke="var(--muted)" opacity=".62" strokeWidth="1.3" strokeDasharray="3 6"/>)}
        {layers.map((_,i)=><g key={i} {...target(i)} transform={translate(0,yOf(i))}>
          <Plate s={s} index={i} view={view}/>
        </g>).reverse()}
      </g>
      {layers.map(({title,keys},i)=><g key={title} {...target(i)} transform={translate(0,yOf(i))}
        id={'scene-layer-'+i} role="button" tabIndex={0} aria-pressed={selected===i}
        aria-label={title+' layer, '+keys.map(k=>publication(pinFor(inspectedPlan(s),k)).title).join(', ')}
        onKeyDown={e=>key(e,i)}>
        <Tag index={i} view={view}/>
      </g>)}
    </svg>
  </div>
}

const sceneCss=`
.wm-stage{width:100%;height:100%;min-width:0;container-type:inline-size}
.wm-stack-scene{display:block;width:100%;height:100%;user-select:none;touch-action:pan-y pinch-zoom;cursor:grab}
.wm-stack-scene:active,.wm-stack-scene:active .wm-layer{cursor:grabbing}
.wm-stage .wm-layer{cursor:pointer;outline:none;--glint:#fff;--badge:#fff}
.wm-tone-0{--ray:#7554dc;--rim:#a792f2;--side:#7552d8;--glass:#e4dcff;--strong:#4e32af}
.wm-tone-1{--ray:#b96b10;--rim:#efbb70;--side:#cd822e;--glass:#ffebc9;--strong:#895012}
.wm-tone-2{--ray:#0b86b9;--rim:#79ccef;--side:#318fbc;--glass:#d2effe;--strong:#106686}
.wm-tone-3{--ray:#0a907d;--rim:#6bceb3;--side:#349d8c;--glass:#d4f7e8;--strong:#116955}
:root[data-theme=dark] .wm-layer{--badge:#131e32;--glint:color-mix(in srgb,var(--ray),#fff 45%);--strong:var(--ray)}
:root[data-theme=dark] .wm-tone-0{--ray:#b497ff;--rim:#6d52a8;--side:#473572;--glass:#2b244e}
:root[data-theme=dark] .wm-tone-1{--ray:#ffbd66;--rim:#98662e;--side:#593f25;--glass:#362b2b}
:root[data-theme=dark] .wm-tone-2{--ray:#5dd8fe;--rim:#287799;--side:#1e486d;--glass:#102d48}
:root[data-theme=dark] .wm-tone-3{--ray:#64e0b9;--rim:#287863;--side:#185452;--glass:#143837}
.wm-float{transition:transform .22s ease-out}
.wm-edge{transition:opacity .18s}
.wm-layer:hover .wm-edge,.wm-layer[data-chosen=true] .wm-edge{opacity:1}
.wm-layer[data-chosen=true] .wm-edge{filter:drop-shadow(0 0 3px var(--ray))}
.wm-layer[data-chosen=true] .wm-float{transform:translateY(-9px)}
.wm-layer:hover .wm-float{transform:translateY(-4px)}
.wm-layer[data-chosen=true]:hover .wm-float{transform:translateY(-11px)}
.wm-layer .wm-focus{opacity:0}
.wm-layer:focus-visible .wm-focus{opacity:1}
.wm-station .lucide{width:22px;height:22px;color:var(--strong);stroke-width:2}
.wm-station text{paint-order:stroke;stroke:var(--glass);stroke-linejoin:round;stroke-width:4}
.wm-model,.wm-tag-text{font-size:15px;letter-spacing:-.25px;font-weight:650;fill:var(--ink)}
.wm-pin,.wm-tag-id{font-size:11px;letter-spacing:.8px;font-weight:620;fill:var(--strong)}
.wm-tag-bg{fill:var(--surface,#fff);stroke:var(--edge);stroke-width:1}
.wm-layer:hover .wm-tag-bg,.wm-layer[data-chosen=true] .wm-tag-bg{stroke:var(--ray);stroke-width:1.8;fill:var(--glass)}
.wm-layer[data-chosen=true] .wm-tag-text{fill:var(--strong);font-weight:725}
.wm-short{display:none}
@container (max-width:570px){
  .wm-short{display:inline}.wm-wide{display:none}
  .wm-model,.wm-tag-text{font-size:21px}
}
@media(prefers-reduced-motion:reduce){.wm-float,.wm-edge{transition:none}}
`
