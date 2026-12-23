# STDO 3.3.5 release scope

The [selection](COHORT_INPUTS.json) pairs the native Method and manager
with Purpose Context and STDO Skills. Published 3.3.3 is the predecessor
and construction basis. The 3.3.4 line was internal. The separate
Builder preview remains outside the public cohort. The prepublication build uses the stable version format to test the exact
installation. The public record and tag identify an authorised publication.

## Review contract

- [Start](START.md) from a fresh prefix. [Compare the two routes](ENGAGEMENT.md).
  Everyday work uses native Codex or Claude Skills without a Builder.
- [Check migration](MIGRATION.md) from an explicit pin. Verify that local
  text survives bootstrap, damaged markers stop writes and the installer
  refuses collisions. Check each host receipt.
- [Inspect Builder](BUILDER.md) on a disposable Git project. Preserve the
  roles, effort selection and live hold. Apply the [five limits](LIMITS.md).
- Review [proposed predecessor dispositions](PREDECESSOR_DISPOSITIONS.json)
  against the exact candidate. Prior observations do not establish new
  acceptance. Counts, local installation and offline fixtures cannot prove
  live client behaviour.

## Files and scope

The [payload checksums](PAYLOAD.sha256) identify these six files.

| File | Purpose |
|---|---|
| `stdo-v3.3.5-manifest.json` | Native Method inventory |
| `stdo_toolchain-3.3.5-py3-none-any.whl` | Manager |
| `stdo-manager-constraints-v3.3.5-python313.txt` | Pinned dependencies |
| `stdo-manager-runtime-v3.3.5-macos-arm64-cp313.zip` | Offline runtime and wheels |
| `stdo-purpose-context-v3.3.5.zip` | Purpose Context |
| `stdo-skills-v3.3.5.zip` | STDO Skills |

- The private selection lists **seven** files. It adds
  `stdo-native-v3.3.5.bundle` to those six for offline installation.
- The offline kit's `assets/` has **eight** files. It adds
  `stdo-v3.3.3-predecessor.tag` to the seven for migration.
- The [public selection](COHORT_INPUTS.json) lists **seven** files.
  It adds `cohort-release-v3.3.5.json` to the six only after the release
  decision. The two offline Git inputs come from the tagged repository.
  Builder remains a separate private preview.

## Install from a published download

Use a complete Git checkout with tags at the published
`stdo_skills/v3.3.5` source. Verify the publication record and download
all seven files from the same GitHub release. The command below checks
the six payloads and the Method tag objects, builds a temporary offline
kit and installs it into a new prefix. It makes no network requests.
Use the same prefix for [project setup](START.md#install-and-try-it-on-the-disposable-example)
and skip the second installation. Keep the checkout separate from any project
you want to migrate.

```sh
rc="$HOME/stdo-335"
bash releases/3.3.5/install-from-source.sh "$HOME/Downloads/stdo-335" "$rc"
cd "$rc/example"
"$rc/bin/setup-project" plan stdo_trial.json both
"$rc/bin/setup-project" install stdo_trial.json both
"$rc/bin/stdo" bootstrap --definition stdo_trial.json --check
```

The offline guide and installed notes retain the stage at which these
files were built. A local installation establishes neither publication
nor adoption by an existing project.
