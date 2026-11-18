/**
 * The files service: the framework reads the workspace and writes its own
 * files (REQ-FLOW-001, "Write the set-up files" and "Write its own files"),
 * and moves a ticket from lane to lane. It is carried out by the platform's
 * file module and by create if absent (C15). It never deletes a file.
 *
 * Set-up's one write outside the workspace, installing and verifying the
 * method release (REQ-FLOW-002 step 2), is the method's own release manager,
 * started through the supervised child (C12).
 *
 * @uses C15 C12
 * @is REQ-FLOW-001 REQ-FLOW-002 REQ-INTERFACE-002
 */
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import type * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import { createIfAbsent } from "../kit/create_if_absent.js"
import { supervise } from "../kit/supervised_child.js"

/** The method's release manager, which installs and verifies the release a definition file selects. */
export const METHOD_MANAGER = ["stdo", "sync", "--definition"] as const

/** A file could not be read or written, and why. */
export class FileRefused {
  readonly _tag = "FileRefused"
  constructor(readonly path: string, readonly why: string) {}
}

export class Files extends Context.Service<Files, {
  /** The text of a file, or undefined where there is none. */
  readonly read: (path: string) => Effect.Effect<string | undefined>
  /** Writes a file of the framework's own, making its folder. */
  readonly write: (path: string, text: string) => Effect.Effect<void, FileRefused>
  /** Writes a file only where there is none (C15). */
  readonly create: (path: string, text: string) => Effect.Effect<"written" | "there", FileRefused>
  /** The names in a folder, sorted; none where there is no folder. */
  readonly list: (folder: string) => Effect.Effect<readonly string[]>
  readonly exists: (path: string) => Effect.Effect<boolean>
  /** Moves a file, making the folder it goes to. */
  readonly move: (from: string, to: string) => Effect.Effect<void, FileRefused>
  /** The path with every link followed. */
  readonly real: (path: string) => Effect.Effect<string, FileRefused>
  /** Makes a folder, and the folders it lies in, where they are not there. */
  readonly makeFolder: (path: string) => Effect.Effect<void, FileRefused>
  /** Has the method's release manager install and verify the release the definition file selects. */
  readonly installMethod: (definition: string, folder: string) => Effect.Effect<{ readonly installed: string } | { readonly refused: string }>
}>()("stdo-builder/Files") {}

const folderOf = (file: string): string => file.slice(0, Math.max(0, file.lastIndexOf("/")))

export const filesLive: Layer.Layer<Files, never, FileSystem.FileSystem | ChildProcessSpawner.ChildProcessSpawner> = Layer.effect(
  Files,
  Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const context = yield* Effect.context<ChildProcessSpawner.ChildProcessSpawner>()
    const refused = (path: string) => (e: { readonly message: string }) => new FileRefused(path, e.message)
    return Files.of({
      read: (path) => fs.readFileString(path).pipe(Effect.orElseSucceed(() => undefined)),
      write: (path, text) =>
        fs.makeDirectory(folderOf(path), { recursive: true }).pipe(
          Effect.andThen(fs.writeFileString(path, text)),
          Effect.mapError(refused(path))
        ),
      create: (path, text) =>
        createIfAbsent(path, text).pipe(
          Effect.mapError((e) => new FileRefused(path, e.why)),
          Effect.provideService(FileSystem.FileSystem, fs)
        ),
      list: (folder) => fs.readDirectory(folder).pipe(Effect.map((names) => [...names].sort()), Effect.orElseSucceed(() => [])),
      exists: (path) => fs.exists(path).pipe(Effect.orElseSucceed(() => false)),
      move: (from, to) =>
        fs.makeDirectory(folderOf(to), { recursive: true }).pipe(Effect.andThen(fs.rename(from, to)), Effect.mapError(refused(from))),
      real: (path) => fs.realPath(path).pipe(Effect.mapError(refused(path))),
      makeFolder: (path) => fs.makeDirectory(path, { recursive: true }).pipe(Effect.mapError(refused(path))),
      installMethod: (definition, folder) => {
        const [command, ...args] = METHOD_MANAGER
        return supervise({ command, args: [...args, definition], cwd: folder, deadline: 10 * 60_000 }).pipe(
          Effect.provideContext(context),
          Effect.map((o) =>
            o.outcome === "returned" && o.code === 0
              ? { installed: o.output.trim() }
              : { refused: o.outcome === "returned" ? (o.errors || o.output).trim() : o.outcome === "ran over" ? "it ran over" : `${o.outcome}: ${o.why}` }
          )
        )
      }
    })
  })
)
