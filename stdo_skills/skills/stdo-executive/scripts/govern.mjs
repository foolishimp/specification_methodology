import { question } from "./algorithms/govern.js"
import { readFileSync } from "node:fs"

// Read one question. This entry owns no launch, grant or host assertion.
try {
  const raw = readFileSync(0, "utf8")
  const result = question("direct",raw,JSON.parse(raw))
  console.log(JSON.stringify(result))
  if (result.kind === "hold" || result.judgment !== "satisfied") process.exitCode = 2
} catch {
  console.log(JSON.stringify({kind:"hold",cause:"invalid-json"}))
  process.exitCode = 2
}
