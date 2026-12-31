// Installed before React starts. No app imports, handler replacement or calls to dispatch.
export function observe() {
  const host = () => {
    const root = document.querySelector('.pv')
    if (!root) return null
    const key = Object.keys(root).find(k => k.startsWith('__reactProps$'))
    return root[key].children.find(c => c?.props?.s).props.s
  }
  const writes = []
  for (const method of ['setItem','removeItem','clear']) {
    const original = Storage.prototype[method]
    Storage.prototype[method] = function(...args) {
      writes.push([this === localStorage ? 'local' : 'session', method, args[0]])
      return original.apply(this,args)
    }
  }

  // A focus-time sample alone misses intermediate reducer outputs. Observe even
  // batched or discarded evaluations. Keep the reducer identity stable across renders.
  const reducers = new WeakMap(), seen = new WeakSet()
  let recording, transitions, calls, events, clicks, owner
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    supportsFiber:true,
    inject({currentDispatcherRef:ref}) {
      let current = ref.current
      Object.defineProperty(ref,'current',{
        configurable:true,
        get:() => current,
        set(dispatcher) {
          current = dispatcher
          if (!dispatcher?.useReducer || seen.has(dispatcher)) return
          seen.add(dispatcher)
          const original = dispatcher.useReducer
          dispatcher.useReducer = function(reducer, initial, ...rest) {
            if (initial?.shelf?.projects && initial.commands && 'confirmed' in initial) {
              const reduce = reducer
              if (!reducers.has(reducer)) reducers.set(reducer,(state,message) => {
                const input = recording && structuredClone(message)
                const next = reduce(state,message)
                if (recording) transitions.push({message:input,commands:structuredClone(next.commands)})
                return next
              })
              reducer = reducers.get(reducer)
            }
            return original.call(this,reducer,initial,...rest)
          }
        }
      })
      return 1
    },
    onCommitFiberRoot(){}, onCommitFiberUnmount(){}
  }
  const focus = HTMLElement.prototype.focus
  HTMLElement.prototype.focus = function(...args) {
    if (recording) calls.push({place:this.dataset.place,commands:structuredClone(host()?.commands)})
    return focus.apply(this,args)
  }
  window.addEventListener('keydown',e => {
    if (recording) events.push({e,active:e.target === document.activeElement, target:e.target === owner,
      selected:!getSelection().isCollapsed,dialog:!!document.querySelector('dialog[open]')})
  },true)
  window.addEventListener('click',() => { if (recording) clicks++ },true)
  window.probe = {
    host,writes,
    start() {
      owner = document.activeElement
      transitions = []
      calls = []
      events = []
      clicks = 0
      recording = true
    },
    counts:()=>[transitions.length,calls.length,clicks],
    stop() {
      recording = false
      return {transitions,calls,clicks,sameFocus:owner === document.activeElement,
        keys:events.map(({e,...rest}) => ({...rest,key:e.key,code:e.code,trusted:e.isTrusted,
          prevented:e.defaultPrevented,repeat:e.repeat,composing:e.isComposing,
          modifiers:['Alt','Shift','Control','Meta'].filter(m=>e.getModifierState(m))}))}
    },
    snapshot() {
      const get = s => document.querySelector(s)
      const h = host(), a = document.activeElement, rect = a.getBoundingClientRect()
      const style = getComputedStyle(a)
      const list = get('#project-list')
      return {
        state:h,
        dirty:h && (h.project !== h.confirmed || JSON.stringify(h.views)!==JSON.stringify(h.confirmedViews)),
        focus:a.dataset.place,tag:a.tagName,dialog:!!get('dialog[open]'),
        visible:a.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)),
        ring:a.matches(':focus-visible') && (parseFloat(style.outlineWidth)>0 || style.boxShadow!=='none'),
        screen:{window:scrollY,inspector:get('.pv-inspector')?.scrollTop,top:rect.top,bottom:rect.bottom},
        heading:get('.pv-inspector [data-place="location"]')?.innerText,
        current:get('#project-list [aria-current]')?.dataset.place,
        layer:get('.pv-layer [aria-pressed="true"]')?.getAttribute('aria-label').toLowerCase(),
        query:get('[data-place="search"]')?.value,
        listOffset:list?.scrollTop,
        map:get('#project-map')?.style.backgroundPosition,
        zoom:get('.pv-zoom span')?.innerText,
        trail:get('[aria-label="Show trail"]')?.innerText,
        disabled:get('.pv-route [aria-label="Back"]')?.disabled,
        status:get('.pv-tools [role="status"]')?.innerText
      }
    }
  }
}
