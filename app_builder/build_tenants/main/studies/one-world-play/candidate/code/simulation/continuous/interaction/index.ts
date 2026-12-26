import { record, question, oneOf, cameras, perspectives, equal, clone, json, text } from './value.ts'
export * from './visits.ts'
export type { Question, Camera, Perspective, Json } from './value.ts'

/** Frozen g7-flow/3 boundary: a local view change, never a simulation command. */
export function navigate(input: unknown) {
  json(input); record(input)
  if (input.format !== 'multiverse.g7-flow/3') throw Error('Unsupported navigation format')
  const {visit, command} = input
  record(visit); record(command); question(visit.question); question(command.question)
  if (!equal(visit.question, command.question)) throw Error('Stale navigation question')
  oneOf(visit.camera, cameras); oneOf(visit.perspective, perspectives); text(visit.focus)
  if (typeof visit.pinned !== 'boolean') throw Error('Invalid pin')
  const nextVisit = clone(visit)
  switch (command.type) {
    case 'camera': oneOf(command.value,cameras); nextVisit.camera=command.value; break
    case 'perspective': oneOf(command.value,perspectives); nextVisit.perspective=command.value; break
    case 'pin': nextVisit.pinned=true; break
    default: throw Error('Unsupported navigation command')
  }
  return {format:'multiverse.g7-flow/3',nextVisit}
}
