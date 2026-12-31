import {readFileSync} from 'node:fs'

function replaceOnce(source, anchor, replacement) {
  const parts = source.split(anchor)
  if (parts.length !== 2) throw Error('Expected one source anchor: ' + anchor)
  return parts.join(replacement)
}

export function compile(bindings, projects, css) {
  if (!bindings.length) return {}
  const template = readFileSync(new URL('./keys.ts.in', import.meta.url), 'utf8')
  const handler = replaceOnce(template, 'declare const binding: Binding',
    'const binding: Binding = ' + JSON.stringify(bindings[0]))

  // Work area only. Leave native click, disabled, focus and the existing
  // Projects runtime (including its Save and Search handlers) intact.
  let view = "import {backHint, handle, ready} from './keys.ts'\n" + projects
  const patch = (anchor, value) => { view = replaceOnce(view, anchor, value) }
  patch('<Workspace s={active} send={send}/>',
        '<Workspace s={active} send={send} standalone={!Connection && !launcher}/>')
  patch('function Workspace({s,send}:Panel){',
        'function Workspace({s,send,standalone}:Panel & {standalone:boolean}){')
  patch('    <Toolbar s={s} send={send}/>\n    <main className="pv-work">',
        '    <Toolbar s={s} send={send} hint={standalone ? backHint() : undefined}/>\n' +
        '    <main className="pv-work" onKeyDown={standalone && ready(s) ? e=>handle(e,s,send) : undefined}>')
  patch('function Toolbar({s,send}:Panel){',
        'function Toolbar({s,send,hint}:Panel & {hint:ReturnType<typeof backHint>}){')
  patch('aria-label="Back" disabled={!project.trail.length}',
        'aria-label="Back" aria-keyshortcuts={hint?.chord} title={hint && "Back with focus on the Evidence or location heading · " + hint.chord} disabled={!project.trail.length}')
  patch('<ArrowLeft/><span>Back</span>',
        '<ArrowLeft/><span>Back</span>{hint && <kbd className="pv-key" aria-hidden="true">{hint.label}</kbd>}')
  css += `
.pv-route .btn[aria-keyshortcuts]{position:relative;padding-block:2px 14px}
.pv-route .btn .pv-key{position:absolute;bottom:2px;left:50%;transform:translateX(-50%);font:600 12px/1 system-ui;color:inherit}
`
  return {'keys.ts':handler, 'Projects.tsx':view, 'projects.css':css}
}
