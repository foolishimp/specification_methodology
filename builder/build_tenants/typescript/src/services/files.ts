/**
 * The files service: the framework reads the workspace and writes its own
 * files (REQ-FLOW-001, "Write the set-up files" and "Write its own files"),
 * and moves a ticket from lane to lane. It is carried out by the platform's
 * file module and by create if absent (C15). It never deletes a file.
 *
 * Set-up's one write outside the workspace, installing and verifying the
 * method release (REQ-FLOW-002 step 2), is the method's own release manager,
 * started through the supervised child (C12). A run asks the same manager,
 * once, where it keeps that release, for the activation packets (D89); what it
 * prints is read through C14.
 *
 * It also reads the manifest of the release of this product that is running,
 * where the library says it would be, with the sha256 of its bytes (C1), for
 * the record of the release that builds the product (REQ-FLOW-010).
 *
 * @uses C15 C12 C14 C1 H2
 * @is REQ-FLOW-001 REQ-FLOW-002 REQ-FLOW-010 REQ-INTERFACE-002
 */
import { parseReview, validDigest, type Review, type ReviewedInputs } from "../algorithms/reviewed.js"
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Layer from "effect/Layer"
import type * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import { sha256Of } from "../kit/content_addressing.js"
import { createIfAbsent } from "../kit/create_if_absent.js"
import { anything, read } from "../kit/lossless_encoding.js"
import { byName } from "../kit/order_by_name.js"
import { supervise } from "../kit/supervised_child.js"

/** The method's release manager, which installs and verifies the release a definition file selects. */
export const METHOD_MANAGER = ["stdo", "sync", "--definition"] as const

/** When a file was last written, in milliseconds, and the node of the disk that holds it. */
export interface Stamp {
  readonly written: number
  readonly node: string
  /** The file's size in bytes (D228). */
  readonly size: number
}

/** A file could not be read or written, and why. */
export class FileRefused {
  readonly _tag = "FileRefused"
  constructor(readonly path: string, readonly why: string) {}
}

/** A bounded read of a regular workspace member. Check its open descriptor
 * against its named file and use only bytes from this descriptor. */
const input = (fs: FileSystem.FileSystem, root: string, ref: { readonly path: string; readonly sha256: string }, limit: number) =>
  Effect.scoped(Effect.gen(function*() {
    const path = `${root}/${ref.path}`
    const reject = (why: string) => Effect.fail(new FileRefused(ref.path, why))
    // The filesystem may fold case even when the manifest does not.
    let directory = root
    for (const part of ref.path.split("/")) {
      if (!(yield* fs.readDirectory(directory)).includes(part)) return yield* reject("missing or wrong case in reviewed path")
      directory += "/" + part
    }
    const before = yield* fs.stat(path)
    if (before.type !== "File" || (yield* fs.realPath(path)) !== path) return yield* reject("expected a regular workspace file without links")
    if (before.size > limit) return yield* reject(`exceeds ${limit} bytes`)
    const file = yield* fs.open(path)
    const info = yield* file.stat
    if (info.type !== "File" || info.dev !== before.dev || info.ino._tag !== "Some" || before.ino._tag !== "Some" ||
        info.ino.value !== before.ino.value || info.size !== before.size || (yield* fs.realPath(path)) !== path) {
      return yield* reject("file changed during opening")
    }
    if (info.nlink._tag !== "Some" || info.nlink.value !== 1n)
      return yield* reject("expected a regular file with a single link")
    const data = yield* file.readAlloc(Number(info.size) + 1)
    const bytes = data._tag === "None" ? new Uint8Array() : data.value
    if (bytes.length !== Number(info.size)) return yield* reject("file changed or could not be read in full")
    const sha256 = yield* sha256Of(bytes)
    if (sha256 !== ref.sha256) return yield* reject("reviewed digest differs")
    return { bytes, sha256 }
  })).pipe(Effect.mapError(e => e._tag === "FileRefused" ? e : new FileRefused(ref.path, "missing or unreadable reviewed input")))

/** Use the same checked bytes for decoding and for the digest. The caller
 * supplies the workspace paths Git can see, including new unignored files. */
const readReviewed = (fs: FileSystem.FileSystem, root: string, ref: Review, paths: readonly string[]) =>
  Effect.gen(function*() {
    const listed = new Set(paths)
    const absent = (path: string) => Effect.fail(new FileRefused(path, "missing, ignored or wrong case"))
    if (!validDigest(ref.sha256)) return yield* Effect.fail(new FileRefused("reviewed manifest", "invalid digest"))
    if (!listed.has(ref.path)) return yield* absent(ref.path)
    const manifest = yield* input(fs, root, ref, 65536)
    const inputs = parseReview(manifest.bytes)
    if ("refused" in inputs) return yield* Effect.fail(new FileRefused(ref.path, inputs.refused))
    for (const member of inputs.members) {
      if (!listed.has(member.path)) return yield* absent(member.path)
      yield* input(fs, root, member, 8388608)
    }
    return inputs
  })

export class Files extends Context.Service<Files, {
  /** Check the manifest and each reviewed member at this reading. */
  readonly reviewed: (root: string, ref: Review, paths: readonly string[]) => Effect.Effect<ReviewedInputs, FileRefused>
  /** The text of a file, or undefined where there is none. */
  readonly read: (path: string) => Effect.Effect<string | undefined>
  /** The text of a file and the sha256 of its bytes (C1), or undefined where there is none. */
  readonly hashed: (path: string) => Effect.Effect<{ readonly text: string; readonly sha256: string } | undefined>
  /** When a file was last written and which node of the disk holds it, or undefined where there is none. */
  readonly stamp: (path: string) => Effect.Effect<Stamp | undefined>
  /** Writes a file of the framework's own, making its folder. */
  readonly write: (path: string, text: string) => Effect.Effect<void, FileRefused>
  /** Writes a file only where there is none (C15). */
  readonly create: (path: string, text: string) => Effect.Effect<"written" | "there", FileRefused>
  /** The names in a folder, sorted; none where there is no folder. */
  readonly list: (folder: string) => Effect.Effect<readonly string[]>
  /** Is a plain file here? Redirected paths and unreadable parents are errors. */
  readonly link: (path: string) => Effect.Effect<string | undefined, FileRefused>
  readonly fileHere: (path: string) => Effect.Effect<boolean, FileRefused>
  /** A missing lane may be new. A redirected or unreadable lane cannot establish absence. */
  readonly listHere: (folder: string) => Effect.Effect<readonly string[], FileRefused>
  readonly exists: (path: string) => Effect.Effect<boolean>
  /** Moves a file, making the folder it goes to. */
  readonly move: (from: string, to: string) => Effect.Effect<void, FileRefused>
  /** The path with every link followed. */
  readonly real: (path: string) => Effect.Effect<string, FileRefused>
  /** Makes a folder, and the folders it lies in, where they are not there. */
  readonly makeFolder: (path: string) => Effect.Effect<void, FileRefused>
  /** Has the method's release manager install and verify the release the definition file selects. */
  readonly installMethod: (definition: string, folder: string) => Effect.Effect<{ readonly installed: string } | { readonly refused: string }>
  /** Where the method's release manager keeps the release of this identity, or undefined where it cannot say. */
  readonly methodAt: (uri: string, manifest: string, folder: string) => Effect.Effect<string | undefined>
  /** Runs a Purpose Context provider's public command, as the binding gives it, in the binding's folder, and gives back what it printed; it installs and fetches nothing (REQ-ALG-007, REQ-FLOW-002, D261). */
  readonly provide: (command: readonly string[], folder: string) => Effect.Effect<{ readonly code: number; readonly output: string; readonly errors: string } | { readonly unstarted: string }>
}>()("stdo-builder/Files") {}

const folderOf = (file: string): string => file.slice(0, Math.max(0, file.lastIndexOf("/")))

export const filesLive: Layer.Layer<Files, never, FileSystem.FileSystem | ChildProcessSpawner.ChildProcessSpawner> = Layer.effect(
  Files,
  Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const context = yield* Effect.context<ChildProcessSpawner.ChildProcessSpawner>()
    const refused = (path: string) => (e: { readonly message: string }) => new FileRefused(path, e.message)
    const hereOf = (folder: string, type: "Directory" | "File") => Effect.gen(function*() {
      // A new lane may be missing below a redirected tickets directory.
      let here = folder
      while (here) {
        const info = yield* fs.lstat(here).pipe(
          Effect.catch(e => e.reason._tag === "NotFound" ? Effect.succeed(undefined) : Effect.fail(e)),
          Effect.mapError(refused(here))
        )
        if (info) {
          const actual = yield* fs.realPath(here).pipe(Effect.mapError(refused(here)))
          if (info.type !== (here === folder ? type : "Directory") || actual !== here)
            return yield* Effect.fail(new FileRefused(here, "Expected a local path without links."))
          return here === folder
        }
        here = folderOf(here)
      }
      return yield* Effect.fail(new FileRefused(folder, "Cannot locate the containing workspace."))
    })
    return Files.of({
      reviewed: (root, ref, paths) => readReviewed(fs, root, ref, paths),
      link: path => fs.lstat(path).pipe(
        Effect.flatMap(info => info.type === "SymbolicLink" ? fs.readLink(path) : Effect.succeed(undefined)),
        Effect.mapError(refused(path))),
      fileHere: path => hereOf(path, "File"),
      listHere: folder => hereOf(folder, "Directory").pipe(Effect.flatMap(present =>
        present ? fs.readDirectory(folder).pipe(Effect.map(byName), Effect.mapError(refused(folder))) : Effect.succeed([]))),
      read: (path) => fs.readFileString(path).pipe(Effect.orElseSucceed(() => undefined)),
      hashed: (path) =>
        fs.readFile(path).pipe(
          Effect.flatMap((bytes) => Effect.all([fs.readFileString(path), sha256Of(bytes)])),
          Effect.map(([text, sha256]) => ({ text, sha256 })),
          Effect.orElseSucceed(() => undefined)
        ),
      stamp: (path) =>
        fs.stat(path).pipe(
          Effect.map((info): Stamp => ({
            written: info.mtime._tag === "Some" ? info.mtime.value.getTime() : 0,
            node: info.ino._tag === "Some" ? String(info.ino.value) : "",
            size: Number(info.size)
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
      list: (folder) => fs.readDirectory(folder).pipe(Effect.map((names) => byName(names)), Effect.orElseSucceed(() => [])),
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
      },
      provide: (argv, folder) => {
        const [command, ...args] = argv
        return supervise({ command: command ?? "", args, cwd: folder, deadline: 60_000 }).pipe(
          Effect.provideContext(context),
          Effect.map((o) => (o.outcome === "returned" ? { code: o.code, output: o.output, errors: o.errors } : { unstarted: o.outcome === "could not start" ? o.why : o.outcome }))
        )
      },
      methodAt: (uri, manifest, folder) => {
        const cut = /^stdo:\/\/releases\/([A-Za-z0-9][A-Za-z0-9._-]*)\/$/.exec(uri)?.[1]
        if (cut === undefined || !/^[0-9a-f]{64}$/.test(manifest)) return Effect.succeed(undefined)
        return supervise({ command: "stdo", args: ["verify", "--manifest-sha256", manifest, cut], cwd: folder, deadline: 60_000 }).pipe(
          Effect.provideContext(context),
          Effect.map((o) => {
            const got = o.outcome === "returned" && o.code === 0 ? read(anything, o.output) : undefined
            if (got === undefined || !("value" in got) || typeof got.value !== "object" || got.value === null || Array.isArray(got.value)) return undefined
            const report = got.value as Record<string, unknown>
            const path = report["path"]
            return report["valid"] === true && report["uri"] === uri && report["manifest_sha256"] === manifest &&
              Array.isArray(report["failures"]) && report["failures"].length === 0 &&
              typeof path === "string" && path.startsWith("/") && !/[\x00-\x1f\x7f]/.test(path) ? path : undefined
          })
        )
      }
    })
  })
)
