/**
 * Exclusive hold bound to a process: at most one holder of a name at a time,
 * and a hold whose holder's process has ended counts as released, so nothing
 * has to clean up after a killed holder.
 *
 * A hold is a file made only where there is none, holding the number of the
 * holder's process. A file whose process no longer runs is no hold: the next
 * taker replaces it. This reading of C11 is recorded in DECISIONS.md: the
 * operating system does not remove the file, it ends the process the file
 * names.
 *
 * @carries C11
 */
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"

type Fs = FileSystem.FileSystem

/** The process with this number runs. */
function runs(pid: number): boolean {
  if (!Number.isInteger(pid) || pid <= 0) return false
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return (error as { code?: string }).code === "EPERM"
  }
}

const folderOf = (file: string): string => file.slice(0, Math.max(0, file.lastIndexOf("/")))

/** The process that holds `file`, where one does. */
const holderOf = (file: string): Effect.Effect<number | undefined, never, Fs> =>
  Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const text = yield* fs.readFileString(file).pipe(Effect.orElseSucceed(() => ""))
    const pid = Number(text.trim())
    return runs(pid) ? pid : undefined
  })

const claim = (file: string): Effect.Effect<boolean, never, Fs> =>
  Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    yield* fs.makeDirectory(folderOf(file), { recursive: true }).pipe(Effect.ignore)
    return yield* fs.writeFileString(file, `${process.pid}\n`, { flag: "wx" }).pipe(
      Effect.as(true),
      Effect.orElseSucceed(() => false)
    )
  })

const take = (file: string): Effect.Effect<boolean, never, Fs> =>
  Effect.gen(function*() {
    if (yield* claim(file)) return true
    if ((yield* holderOf(file)) !== undefined) return false
    const fs = yield* FileSystem.FileSystem
    yield* fs.remove(file, { force: true }).pipe(Effect.ignore)
    return yield* claim(file)
  })

const release = (file: string): Effect.Effect<void, never, Fs> =>
  Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const text = yield* fs.readFileString(file).pipe(Effect.orElseSucceed(() => ""))
    if (Number(text.trim()) === process.pid) yield* fs.remove(file, { force: true }).pipe(Effect.ignore)
  })

/** Runs `body` while holding `file`, and lets go after. "held" when another process holds it. */
export const holding = <A, E, R>(file: string, body: Effect.Effect<A, E, R>): Effect.Effect<{ readonly done: A } | "held", E, R | Fs> =>
  Effect.gen(function*() {
    if (!(yield* take(file))) return "held" as const
    return yield* body.pipe(
      Effect.map((done) => ({ done })),
      Effect.ensuring(release(file))
    )
  })

/** Of the files named, those a running process holds. */
export const held = (files: readonly string[]): Effect.Effect<readonly string[], never, Fs> =>
  Effect.gen(function*() {
    const out: string[] = []
    for (const file of files) if ((yield* holderOf(file)) !== undefined) out.push(file)
    return out
  })
