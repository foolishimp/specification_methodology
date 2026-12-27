// The runner accepts a control failure only at the named check, with its observations.
export class Falsified extends Error {
  constructor(n,observed) {
    super('Check '+n+' rejected the candidate')
    this.n=n
    this.observed=observed
  }
}
export const results={}
export function check(n,ok,observed) {
  if (!ok) throw new Falsified(n,observed)
  results[n]=observed
}
