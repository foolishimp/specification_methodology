/**
 * Field lines: a text's fields, read from lines of the form `- field: value`,
 * as a ticket gives them, and those lines written for given fields.
 *
 * @carries H5
 */

/**
 * The field lines of a text: each line of the form `- name: value` or
 * `name: value`, where the name is a word. The last line for a name gives its
 * value, so a ticket inducted again reads as its last induction. Every other line
 * is the text's own and is read as nothing.
 */
export function fieldsOf(written: string): ReadonlyMap<string, string> {
  const fields = new Map<string, string>()
  for (const line of written.split("\n")) {
    const m = /^(?:- )?([a-z_]+): *(.*?)\s*$/.exec(line)
    if (m?.[1] !== undefined) fields.set(m[1], m[2] ?? "")
  }
  return fields
}

/** The field lines that give these fields, in this order, as `fieldsOf` reads them. */
export function writeFields(fields: readonly (readonly [string, string])[]): string {
  return fields.map(([name, value]) => `- ${name}: ${value}\n`).join("")
}
