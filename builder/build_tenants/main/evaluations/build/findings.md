# Build evaluation: Builder is released as its sibling products are

Verdict: yes.

Ticket: `261122-210140-bf19-builder-is-released-the`. What changed and was
judged: the requirements from tree `9e7a7e7` to `e823444` (REQ-INTERFACE-004
added, REQ-INTERFACE-005 added as Deferred, the README's row); and the
working-tree changes to `design/DECISIONS.md` (D63, D190, the new D196, "Not
built"), `tests/release.test.ts`, `tests/scenario_driver.ts`,
`scripts/release.mjs`, `packaging/install.sh`, `packaging/INSTRUCTIONS.md` and
the new `packaging/INSTALL.md`. `src/` did not change.

## Checks of form

- The design, the tests and the code each name every requirement that is not
  Deferred, and no other. Deferred: REQ-ALG-013, REQ-FLOW-009,
  REQ-INTERFACE-005, and REQ-INTERFACE-002 in part. The requirements state each
  of these, so naming one is allowed. REQ-INTERFACE-002 is named in the design,
  the tests and the code, so the check passes however it is counted. The HELLO
  family is left out, and so is REQ-VERIFY-* for the code.
  All three checks pass.
- `sh build_tenants/typescript/tests/run.sh` exits with 0. It ran tsc, then
  vitest (47 of 47 files and 658 of 658 tests passed), then compliance with no
  break. Afterwards `git status --porcelain` and `git diff --stat` were the
  same as before the run.

## Meaning, tested against REQ-INTERFACE-004 as it now stands, and the ticket

- **The design.** D196 says how each paragraph of REQ-INTERFACE-004 is met:
  - the version given, with no release cut without one;
  - the manifest's fields and its list of files;
  - the installation page, the release note and the licences;
  - only code and the `package.json` files Node reads, for the dependencies;
  - the install's check before it writes anything.

  D63 and D190 point to D196. "Not built" lists REQ-INTERFACE-005. No other
  design file describes the release: C14 is lossless encoding, and
  `INSTRUCTIONS.md`'s `<release>` now reads as `stdo-builder-<version>`.
- **The tests.** The block for REQ-INTERFACE-004 in `release.test.ts` has one
  test for each acceptance line. The tests work on a release cut by the script
  with a version and installed by the command the instructions give.
  - Acceptance 1: the version appears in the manifest, `lib/package.json`, the
    install folder and `--version`. Given no version, the script exits non-zero
    and its default folder is unchanged. Given an empty version, the folder is
    left empty.
  - Acceptance 2: the profile, the product, the version, the entry points and
    the runtime are all present. Each file but the manifest is listed once,
    with a size and a sha256 that match. No file is unnamed.
  - Acceptance 3: the installation page's command, run as the page gives it,
    installs. The release note names each package shipped. Each licence file is
    byte for byte the package's own.
  - Acceptance 4: the tests first show that the tenant's `effect` has maps,
    declarations and TypeScript sources to leave out. The release then holds
    no `.map`, `.d.ts` or `.ts` file.
  - Acceptance 5: five changed copies are each refused, and nothing is
    written. In four, the error names the file: content at the same size,
    size, removed and added. The fifth changes `install.sh` and installs into
    an existing target; it checks the refusal and that the target stays empty.
    The unchanged copy installs.

  The tests come from the requirement's lines, not from the code. S1 and
  D190's application install through the same `installed()`.
- **The code.**
  - `release.mjs` exits with 2 before it writes anything when the version is
    missing or not of the form. It writes `manifest.json` last, from a walk of
    the staged release, and refuses links.
  - It ships only `.js`, `.mjs`, `.cjs`, `.node` and `.wasm` files, and the
    `package.json` files that cover them. It copies the licence files into
    `licenses/<package>/`.
  - `install.sh` checks Node, then runs the manifest check with node, then
    makes any folder. On a fault it exits with 5.
- **A release I cut by hand, `1.2.3`, into the ignored `dist/` and then
  deleted.**
  - Its top holds the seven entries D196 names, and the manifest lists 859
    files, one for each file but itself.
  - `licenses/` holds eight licence files and no code. Each dependency holds
    `dist/` or its code folders and `package.json`, with no `src/`,
    `ai-docs/` or docs.
  - `--version` prints `v1.2.3`, both run from the release and installed. A
    copy with an added link was refused with exit 5, and nothing was made.
- **The work.** Each part traces to the ticket or the requirement:
  - patching the program's version, to "carries the version given" and "no
    longer 0.0.0";
  - the rule on the version's form, because the version names the folder;
  - refusing links, because the manifest lists files only;
  - copying the pages, the manifest and the licences into the install, which
    replaces the copy of `RELEASE.json` and keeps the licences with the code.

  Two changed files are not in the triage's list of scope, and both trace to
  the ticket. `packaging/INSTALL.md` is the installation page it asks for.
  `tests/scenario_driver.ts` holds the install path of S1's test, which the
  scope names. No part was found that the ticket does not ask for.

## Readings and observations, not grounds

- The form of the sibling products was not checked, because the packet bars
  reading the method. The meaning was tested against REQ-INTERFACE-004 as it
  states the form.
- "Only what is needed to run" is read as the ticket defines it: no maps,
  type declarations or sources of what the product depends on. Each
  dependency's code ships whole, so `undici/scripts/strip-comments.js` is in
  the release, as D196 says.
- The manifest is not checked against anything. The requirement's body checks
  every file but the manifest against it, and the ticket says "checks every
  file against the manifest". So an edit to `manifest.json` alone that changes
  no file entry still installs. For example, if only its `version` is changed,
  the product goes into `stdo-builder-<edited>`. `--version` still prints the
  version the release was cut with, because `cli.js` is checked by its sha256.
  Nothing in the requirement checks the manifest from outside.
