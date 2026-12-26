/** JSON-only boundary helpers; no model, UI or transport dependencies. */
export type Json = null | boolean | number | string | Json[] | { [key: string]: Json }
export function record(x: unknown): asserts x is Record<string, unknown> {
  if (!x || typeof x !== 'object' || Array.isArray(x)) throw Error('Expected object')
}
export function text(x: unknown): asserts x is string {
  if (typeof x !== 'string' || !x.trim()) throw Error('Expected nonempty identity')
}
export function finite(x: unknown): asserts x is number {
  if (typeof x !== 'number' || !Number.isFinite(x)) throw Error('Expected finite coordinate')
}
export function oneOf<T extends string>(x: unknown, values: readonly T[]): asserts x is T {
  if (!values.includes(x as T)) throw Error('Unsupported value')
}
export function json(x: unknown): asserts x is Json {
  if (x === null || typeof x === 'string' || typeof x === 'boolean') return
  if (typeof x === 'number') { finite(x); return }
  if (Array.isArray(x)) { x.forEach(json); return }
  record(x)
  if (Object.getPrototypeOf(x) !== Object.prototype && Object.getPrototypeOf(x) !== null) throw Error('Expected JSON')
  for (const v of Object.values(x)) json(v)
}
export function clone<T>(x: T): T { return structuredClone(x) }
export function equal(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false
  if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v,i)=>equal(v,b[i]))
  const aa = a as Record<string, unknown>, bb = b as Record<string, unknown>
  const keys = Object.keys(aa)
  return keys.length === Object.keys(bb).length && keys.every(k=>Object.hasOwn(bb,k) && equal(aa[k],bb[k]))
}
export type Question = {subject:string;trial:string|null;branch:string|null;role:string;position:number|'latest'|null;effective:number|null;known:number|null}
export function question(x: unknown): asserts x is Question {
  record(x); text(x.subject); text(x.role)
  const keys=['subject','trial','branch','role','position','effective','known']
  if (Object.keys(x).length !== keys.length || keys.some(k=>!Object.hasOwn(x,k))) throw Error('Invalid question fields')
  if (x.trial === null) {
    if (x.branch !== null || x.position !== null || x.effective !== null || x.known !== null) throw Error('Static question has run coordinates')
  } else {
    text(x.trial); text(x.branch); finite(x.effective); finite(x.known)
    if (x.position !== 'latest') { finite(x.position); if (x.known > x.position) throw Error('Knowledge beyond prefix') }
  }
}
export const cameras = ['isometric','top-down','text'] as const
export const perspectives = ['timeline','systems','responsibility'] as const
export type Camera = typeof cameras[number]
export type Perspective = typeof perspectives[number]
