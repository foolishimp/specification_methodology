/**
 * Create if absent: a file is written only where there is none; otherwise it
 * is reported and left as it is. Done twice, it changes nothing the second
 * time.
 *
 * @carries C15
 */
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"

/** The file could not be written, and why. */
export class CreateRefused {
  readonly _tag = "CreateRefused"
  constructor(readonly file: string, readonly why: string) {}
}

const folderOf = (file: string): string => file.slice(0, Math.max(0, file.lastIndexOf("/")))

/** "written" where there was no file, "there" where there was one, which is not touched. */
export const createIfAbsent = (file: string, text: string): Effect.Effect<"written" | "there", CreateRefused, FileSystem.FileSystem> =>
  Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    if (yield* fs.exists(file)) return "there" as const
    yield* fs.makeDirectory(folderOf(file), { recursive: true })
    return yield* fs.writeFileString(file, text, { flag: "wx" }).pipe(
      Effect.as("written" as const),
      Effect.catch((error) =>
        fs.exists(file).pipe(Effect.flatMap((there) => (there ? Effect.succeed("there" as const) : Effect.fail(error))))
      )
    )
  }).pipe(Effect.mapError((e) => new CreateRefused(file, e.message)))
