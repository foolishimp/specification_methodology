/**
 * The user's questions: the framework puts a question to the user, and writes
 * the user's answer in the ticket's checkout with the content identities it
 * was given on (REQ-FLOW-001, "Wait" and "Write its own files";
 * REQ-FLOW-006). An answer is written and read in its one written form (C14).
 * A session's answer is never taken for the user's: only this service writes
 * one, and sessions may not change it (REQ-ALG-008). The answer on the first
 * vector for a ticket names that ticket, so a confirmation that a merge carries
 * onto another ticket's branch is read as no confirmation of that ticket
 * (REQ-FLOW-004, D200).
 *
 * @uses C14
 * @is REQ-FLOW-001 REQ-FLOW-006 REQ-FLOW-004
 */
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"
import { literal, names, oneOf, optional, read, record, text, write } from "../kit/lossless_encoding.js"
import { Files, type FileRefused } from "./files.js"

export interface Answer {
  readonly says: "yes" | "no"
  /** The user's reason, with an answer of no. */
  readonly reason?: string
  /** On the first vector for a ticket, the name of the ticket it confirms or refuses (D200). */
  readonly ticket?: string
  /** The content identities it was given on, by node name, and the ticket under its key. */
  readonly on: Readonly<Record<string, string>>
}

const AnswerShape = record({ says: oneOf([literal("yes"), literal("no")]), reason: optional(text), ticket: optional(text), on: names(text) })

export class Questions extends Context.Service<Questions, {
  /** Puts the question where the user reads it. */
  readonly ask: (file: string, question: string) => Effect.Effect<void, FileRefused>
  readonly answer: (file: string, answer: Answer) => Effect.Effect<void, FileRefused>
  /** The answer written at `file`, or undefined where there is none it can read. */
  readonly answerAt: (file: string) => Effect.Effect<Answer | undefined>
}>()("stdo-builder/Questions") {}

export const questionsLive: Layer.Layer<Questions, never, Files> = Layer.effect(
  Questions,
  Effect.gen(function*() {
    const files = yield* Files
    return Questions.of({
      ask: (file, question) => files.write(file, question),
      answer: (file, answer) => files.write(file, write(AnswerShape, answer)),
      answerAt: (file) =>
        files.read(file).pipe(
          Effect.map((written) => {
            if (written === undefined) return undefined
            const got = read(AnswerShape, written)
            return "value" in got ? got.value : undefined
          })
        )
    })
  })
)
