import {useState} from 'react'
import {ArrowRight, CalendarDays, LockKeyhole, MapPin, NotebookPen} from 'lucide-react'
import {study,clock,rule} from './presentation.mjs'

// A static illustration of the two places. No simulated events enter this screen.
function Skyline(){
  return <svg className="skyline" aria-hidden="true" viewBox="0 0 560 188" preserveAspectRatio="xMidYMax slice">
    <defs>
      <pattern id="windows" width="6" height="9" patternUnits="userSpaceOnUse">
        <path d="M2 1v4" stroke="#f6d3ff" strokeWidth="2" opacity=".45"/>
      </pattern>
      <linearGradient id="sails" x2=".8" y2="1"><stop stopColor="#fff8f3"/><stop offset="1" stopColor="#9587ec"/></linearGradient>
      <linearGradient id="water"><stop stopColor="#7566da"/><stop offset=".5" stopColor="#b89dfa"/><stop offset="1" stopColor="#fdc09f"/></linearGradient>
    </defs>
    <circle cx="425" cy="103" r="38" fill="#ffe2c1"/>
    <path fill="#8779d0" opacity=".7" d="M0 101h24V72h18v12h8v43h8V90h24v24h34V79h14v35h25v9h21V96h15v35h6v-12h16v21h59v6h68v-12h37v-13h14v9h28v-8h25v-8h12V98h18v13h10V88h17v35h9v-20h16V86h18v26h16v48H0z"/>
    <g fill="#393271">
      <path d="M0 78h9V65h12v46h13v-9h20v39h14v-30h19v5h21V97h18v42h8v-18h20v-15h11v43h41v11H0z"/>
      <path d="M47 143V76h5V64h6v-9h3V44h2V17h2v27h2v11h3v9h6v12h5v67zM138 135V85l9-19 9 19v50z"/>
      <path d="M147 80V48M113 98V73" stroke="#393271" strokeWidth="1.4"/>
      <path d="M0 78h21v71H0zM52 77h23v60H52zM111 102h13v30h-13zM139 87h17v52h-17z" fill="url(#windows)"/>
    </g>
    <g fill="none" stroke="#53468a">
      <path d="M293 146q79-128 167 0M305 146q65-108 144 0" strokeWidth="3"/>
      <path d="M292 134h189" strokeWidth="5"/>
      {Array.from({length:16},(_,i)=>{
        const t=(i+1)/17,y=146-213*t*(1-t)
        return <path key={i} d={`M${303+t*146} ${y}V133`}/>
      })}
      <path d="M311 155v-44m125 44v-44" strokeWidth="9"/>
    </g>
    <path d="M0 119h16v-9h17v34h9v-16h15v16h14v-23h18V92h14v41h13v14h32v-12h17v11h20v-6h24v10h21v4h50v6H0zM417 149h14v-16h18v-18h18V83h12v48h13v-27h14v23h18V94h26v24h10v42H417z" fill="#272557"/>
    <path fill="url(#windows)" d="M15 117h18v24H15zM89 97h13v48H89zM525 98h23v25h-23z"/>
    <path d="M400 154q-15-15-30-15 11 9 14 15M416 154q-11-25-34-28 10 9 15 28M442 154q-19-40-49-42 18 20 22 42M446 154q6-19 24-22-6 5-13 22M421 154q9-29 37-33-12 11-16 33" fill="url(#sails)" stroke="#665dba" strokeWidth="1.2"/>
    <path fill="#292554" d="M373 153h97l12 7H366zM0 159h560v29H0z"/>
    <path fill="url(#water)" opacity=".48" d="M0 160h560v2H0zM140 166h312v1H140zM55 169h72v2H55zM260 173h203v1H260zM0 178h177v1H0zM392 182h111v1H392z"/>
    <path d="M137 53Q291 -25 414 48" fill="none" stroke="#fff" strokeOpacity=".84" strokeDasharray="3 5" strokeLinecap="round"/>
    <g stroke="#fff" strokeWidth="2" fill="#927df0"><circle cx="137" cy="53" r="4"/><circle cx="414" cy="48" r="4"/></g>
  </svg>
}

export function Briefing({refresh}){
  const [note,setNote]=useState('')
  function start(text){
    study.predict(text)
    refresh()
    requestAnimationFrame(()=>document.getElementById('case-title')?.focus())
  }
  return <main className="briefing" id="main">
    <div className="brief-card">
      <div className="story">
        <div className="case-meta"><span>Trade G7</span><CalendarDays/>6 March 2026</div>
        <h1>The 17:00 close</h1>
        <p>{rule}</p>
        <div className="cities">
          {['New York','Sydney'].map((name,i)=><div key={name}>
            <span><MapPin/>{name}</span><strong>{clock(1320,i)}</strong>
            <small>{i?'7 March · Same instant':'6 March · Cutoff'}</small>
          </div>)}
        </div>
        <Skyline/>
      </div>
      <form className="prediction" onSubmit={e=>{e.preventDefault();if(note.trim())start(note.trim())}}>
        <div className="kicker"><NotebookPen/>Before you investigate</div>
        <h2>What can the controller use at the close?</h2>
        <p>Make a prediction, then compare the risk desk and controller records. Choose a change and return to the original close.</p>
        <label htmlFor="prediction">Your prediction<span className="sr"> before revealing the record</span></label>
        <textarea id="prediction" placeholder="I think the controller can use…" value={note} onChange={e=>setNote(e.target.value)} rows="4"/>
        <button className="primary" disabled={!note.trim()}>Record prediction &amp; investigate <ArrowRight/></button>
        <button type="button" className="quiet" onClick={()=>start('Skipped')}>Skip prediction</button>
      </form>
    </div>
    <p className="privacy"><LockKeyhole/>Private simulation · No live effects</p>
  </main>
}
