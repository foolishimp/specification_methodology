/**
 * The files service: the framework reads the workspace and writes its own
 * files (REQ-FLOW-001, "Write the set-up files" and "Write its own files"),
 * and moves a ticket from lane to lane. It is carried out by the platform's
 * file module and by create if absent (C15). It never deletes a file.
 *
 * It finds what the disk holds below a place by reading its folders, so that
 * content identities (C1) are of every file there: no rule of git's leaves a
 * file out and no link is followed (D53).
 *
 * Set-up's one write outside the workspace, installing and verifying the
 * method release (REQ-FLOW-002 step 2), is the method's own release manager,
 * started through the supervised child (C12).
 *
 * @uses C15 C12 C1
 * @is REQ-FLOW-001 REQ-FLOW-002 REQ-INTERFACE-002
 */
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import type * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import type { Found } from "../kit/content_addressing.js"
import { createIfAbsent } from "../kit/create_if_absent.js"
import { supervise } from "../kit/supervised_child.js"

/** The method's release manager, which installs and verifies the release a definition file selects. */
export const METHOD_MANAGER = ["stdo", "sync", "--definition"] as const

/** When a file was last written, in milliseconds, and the node of the disk that holds it. */
export interface Stamp {
  readonly written: number
  readonly node: string
}

/** A file could not be read or written, and why. */
export class FileRefused {
  readonly _tag = "FileRefused"
  constructor(readonly path: string, readonly why: string) {}
}

export class Files extends Context.Service<Files, {
  /** The text of a file, or undefined where there is none. */
  readonly read: (path: string) => Effect.Effect<string | undefined>
  /** The bytes of a file, or undefined where there is none. */
  readonly readBytes: (path: string) => Effect.Effect<Uint8Array | undefined>
  /** When a file was last written and which node of the disk holds it, or undefined where there is none. */
  readonly stamp: (path: string) => Effect.Effect<Stamp | undefined>
  /** Writes a file of the framework's own, making its folder. */
  readonly write: (path: string, text: string) => Effect.Effect<void, FileRefused>
  /** Writes a file only where there is none (C15). */
  readonly create: (path: string, text: string) => Effect.Effect<"written" | "there", FileRefused>
  /** Every path the disk holds below each place, relative to the folder: none is left out and no link is followed. */
  readonly found: (folder: string, places: readonly string[]) => Effect.Effect<readonly Found[]>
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

/** Nothing is there: no such path, or a part of it is no folder. */
const absent = (e: { readonly reason: { readonly _tag: string } }): boolean => e.reason._tag === "NotFound" || e.reason._tag === "BadResource"

export const filesLive: Layer.Layer<Files, never, FileSystem.FileSystem | ChildProcessSpawner.ChildProcessSpawner> = Layer.effect(
  Files,
  Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const context = yield* Effect.context<ChildProcessSpawner.ChildProcessSpawner>()
    const refused = (path: string) => (e: { readonly message: string }) => new FileRefused(path, e.message)
    return Files.of({
      read: (path) => fs.readFileString(path).pipe(Effect.orElseSucceed(() => undefined)),
      readBytes: (path) => fs.readFile(path).pipe(Effect.orElseSucceed(() => undefined)),
      stamp: (path) =>
        fs.stat(path).pipe(
          Effect.map((info): Stamp => ({
            written: info.mtime._tag === "Some" ? info.mtime.value.getTime() : 0,
            node: info.ino._tag === "Some" ? String(info.ino.value) : ""
          })),
          Effect.orElseSucceed(() => undefined)
        ),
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
      found: (folder, places) =>
        Effect.gen(function*() {
          const out: Found[] = []
          const seen = new Set<string>()
          const look: { readonly path: string; readonly type?: FileSystem.File.Type }[] = places.map((path) => ({ path }))
          for (let next = look.pop(); next !== undefined; next = look.pop()) {
            const { path } = next
            if (seen.has(path)) continue
            seen.add(path)
            const at = `${folder}/${path}`
            let type = next.type
            let executable = false
            if (type === undefined || type === "File" || type === "Unknown") {
              const info = yield* fs.lstat(at).pipe(Effect.map((i) => i as FileSystem.File.Info | "absent" | "unreadable"), Effect.catch((e) => Effect.succeed(absent(e) ? "absent" as const : "unreadable" as const)))
              if (info === "absent") continue
              if (info === "unreadable") {
                out.push({ path, kind: "unreadable" })
                continue
              }
              type = info.type
              executable = (info.mode & 0o100) !== 0
            }
            if (type === "File") out.push({ path, kind: "file", executable })
            else if (type === "SymbolicLink") {
              const target = yield* fs.readLink(at).pipe(Effect.orElseSucceed(() => undefined))
              out.push(target === undefined ? { path, kind: "unreadable" } : { path, kind: "link", target })
            } else if (type === "Directory") {
              const entries = yield* fs.readDirectoryEntries(at).pipe(Effect.orElseSucceed(() => undefined))
              if (entries === undefined) out.push({ path, kind: "unreadable" })
              else for (const e of entries) look.push({ path: `${path}/${e.name}`, type: e.type })
            } else out.push({ path, kind: "other" })
          }
          return out
        }),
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
