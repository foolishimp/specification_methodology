# T-039 Stage 5 · Final assessment (qa5)

`7c763fc0013ce450aed80c68c1b098c4b0ab64ad918d41d3abb58ed73548d41b  INPUTS.sha256`

Reviewer Claude Fable 5.2, cross-family to the Codex Writers. Read-only, 10 tool rounds. I ran nothing and computed no hash, so every digest and log is as recorded. `S/` is `build_tenants/main/studies/self-build/`.

## Result

**No severity 1 or 2 contradiction found. The narrow local claim is supported as recorded.** One seed source and one frozen recipe gave two builds that differ by the selected rule. Both recover the same saved work. A follow-up proposal sits beside the unchanged original. Findings 1 to 3 narrow the headline wording.

## Claims Jim can rely on

- **Same source and recipe: satisfied.** Four restores share source `490b8c06…`. A1 equals A4 and B2 equals B3 (`S/05-results/raw/pair.json:15-221`). Recipe pins hold before and after (`:777-780`, `:890-893`) and match `INPUTS.sha256:222-228`.
- **Rule selection controls the delta: satisfied. "Rule alone": indeterminate.**
  - Revision 1 changes nothing and reproduces seed kit `dc80ed0c…`, the kit that prepared the proposal (`pair.json:29-36`, `S/04-spec/README.md:24`).
  - Revision 2 changes three files (`pair.json:83-98`). A different packet with the same data gave the same `keys.ts` (`S/04s-recipe/trial.txt:4,11`).
  - Guards, hint, title and CSS are handwritten (`S/04s-recipe/compile.mjs:19-35`). Other rules were compiled, never built or browsed (`trial.txt:13-17`).
- **Ordered effects: satisfied as recorded.**
  - From one reopened state the seed chord left trail 9 with no message or command (`S/05-results/raw/browser.json:16150-16292`).
  - The successor chord gave one prevented ArrowLeft, one `navigate/back`, one focus command, trail 8 and zero writes (`:16427-16590`).
  - The imported map returned 4 to 3 with its camera (`:17561-17724`).
- **Recovery in each build: satisfied.** All four kits verified and resumed the original packet and project (`S/04s-assembly/build.mjs:157-171,228`). Both pages reopened identical state.
- **Builder intake: satisfied as a gate, not a cause.** One backlog ticket in a private fixture, no run (`S/05-intake/proof/receipt.json:27-37`). Assembly consumed the packet, never the ticket (`build.mjs:203-204`).
- **Original retained: satisfied.** `1df08039…` is unchanged (`INPUTS.sha256:187`, `S/05-package/SHA256SUMS:1`) and stays first in the combined project (`S/05-next/project.json:2221-2226`).
- **Negatives kept.** Window position differs at 390, 810 against 815 (`browser.json:16345,16477`). The first comparison stays falsified (`S/05-first/README.md:3`).

By reading, I found no missing or changed subject that the retained checks would accept (`S/05-results/challenge.mjs:13-49`, `S/05-results/refusals.txt`, `S/05-offline/reject.txt`).

## Findings

**1 · Severity 3 · "The successor proposed" is narrower than it reads.**
- The Writer wrote the witness model and the whole brief (`S/05-next/recheck.mjs:169-246`, `S/05-next/README.md:77`).
- The CLI that composed and rendered them is byte-identical in both kits (`S/05-package/SHA256SUMS:27,44`). Each kit must reproduce the same proposal bytes (`recheck.mjs:296-306`).
- The successor's change supplied the measurement behind the question, not the authoring. No in-app authoring was exercised.
- Reliable wording: a Writer-authored proposal made with the successor kit, grounded in successor-only readings, carrying no build permission (`S/05-next/packet/proposal.txt:4`).

**2 · Severity 4 · Cross-reopening has no retained run record.** The seed reopening the combined project, and both kits refusing a missing or substituted witness, appear only as narrative (`S/05-next/README.md:78-79`). Replay needs the private pair. Identical CLIs make the result likely, but it is unreproduced.

**3 · Severity 4 · The grant was consumed, not clock-expired.**
- Expiry was 06:38:29 ACDT, 20:08:29 UTC (`S/05-intake/authority.txt:13`). Both assemblies began earlier, at 19:57:16 and 20:05:09 UTC.
- The grant was single-use and excluded assembly (`authority.txt:16-24`). The report disclaims authority (`pair.json:774`), so no licence was drawn.
- The two separate authorisations appear only as Writer statements (`S/05-results/README.md:13,26`).
- The UTC and ACDT conversions I checked agree.

**4 · Severity 4 · Delivered kits sit outside the subject manifest.** `INPUTS.sha256` has no `dist/` entry. Kit and page bytes are bound only through `S/05-package/SHA256SUMS` and the offline inventory. The default results replay checks manifests, not kit bytes (`S/05-results/assembly.mjs:177-187`).

**5 · Severity 4 · QA4s ordering is unbound.** No timestamp places it in the 144 seconds between the 04s return and the assembly (`S/04s-assembly/README.md:17`, `pair.json:3`). `PRIOR.md` is absent from `INPUTS.sha256`. The layout rerun finished during run A1 (`S/05-results/README.md:14`).

**6 · Severity 5 · Labels and sequence.** Both kits' differing `embed.html` carry label `35616f312337`, so the seed-presented and successor-presented review pages cannot be told apart by label. The offline ZIP was built at 20:15 UTC, before the results return at 20:16:41 and before this assessment.

## Still open

- Human effort and benefit, shortest route, OS shortcuts, IME and assistive technology.
- Behaviour of the changed embed, review and sidecar pages.
- Unaided authoring and any Builder translation from ticket to code.
- Issuer authentication, the disclosure hold and the unappointed duty routes.
- STDO 4 conformance and independent execution.
- QA4, QA4r and QA4s were source-only reviews by my own model family. I reused no judgement from them and they add no independence.

## Inspected

- **Read fully:** the READMEs of 04-spec, 04s-recipe, 04s-assembly, 05-intake, 05-first, 05-results, 05-next, 05-package, 05-guide, 05-offline and demo. Also `PRIOR.md`, the 04s `mapping.mjs`, `compile.mjs`, `apply.mjs`, `keys.ts.in`, `build.mjs`, the 05-results checkers, `recheck.mjs`, `package.py`, `compare.mjs`, the authority, grant and receipt, the next proposal, both inventories and the successor manifest.
- **Read in part:** `pair.json`, three sessions of `browser.json`, `INPUTS.sha256`.
- **Not inspected:** `journey.mjs`, `probe.mjs`, `files.mjs`, 05-enumeration, the diagnostic, the ZIP, the HTML bodies and stages 1 to 3.
