/**
 * Placing a path in a command: the path put where the command marks it, at
 * each mark, or added at its end where it has none.
 *
 * @carries H6
 */

/** The mark in a command where the path goes. */
export const MARK = "{brief}"

/** The command with the path at each of its marks, or added at its end. */
export function withPath(command: readonly string[], path: string): readonly string[] {
  return command.some((w) => w.includes(MARK)) ? command.map((w) => w.split(MARK).join(path)) : [...command, path]
}
