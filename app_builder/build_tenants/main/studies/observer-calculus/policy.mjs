// JS binding of the two-step Observer.lean consumer. Only the trusted reader
// assembles the required evidence and current grant. This is not authentication.
export function status({scope, current, cut, need, rows}) {
  if (!current) return 'withheld'
  if (!need.length || need.length !== rows.length) return 'unknown'
  let bound = cut
  for (const [i, row] of rows.entries()) {
    if (row.label !== need[i] ||
        !['principal','role','instanceId','branch','subject','revision'].every(k => row.scope[k] === scope[k]) ||
        ![row.observed, row.known, row.recorded, bound].every(n => Number.isSafeInteger(n) && n >= 0) ||
        row.observed > row.known || row.known > row.recorded || row.recorded > bound) return 'unknown'
    bound = row.known
  }
  return 'supported'
}
