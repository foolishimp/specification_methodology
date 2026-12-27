# STDO 3.3.6 release scope

The [selection](COHORT_INPUTS.json) pairs the native Method and manager
with Purpose Context and STDO Skills. Published 3.3.5 is the predecessor
and construction basis. The private Builder and World Model remain outside this cohort. The prepublication build uses the stable version format to test the exact
installation. The public record and tag identify an authorised publication.

## Review contract

- [Start](START.md) from a fresh prefix. [Compare the two routes](ENGAGEMENT.md).
  Everyday work uses native Codex or Claude Skills without a Builder.
- After setting up both hosts, run
  `python3.13 -IB releases/3.3.6/test_delivery_contexts.py "$rc"`
  from the source root with Node 24 available. Check the actual frames,
  their sizes, a changed pin, preserved alternatives and control refusals.
  Run `python3.13 -IB releases/3.3.6/test_issuer.py "$rc"` to check
  supervised assignments, evidence links and use of a separate trial copy.
  In fresh clients compare routine work with work from an experiment.
  Check that the original remains available and a changed trial revision
  stops dependent use. Retain observations separately from install receipts.
- [Check migration](MIGRATION.md) from an explicit pin. Verify that local
  text survives bootstrap, incomplete pairs and orphaned headings stop
  setup, and the installer refuses collisions. Check each host receipt.
- [Review Builder limits](BUILDER.md) for the separate preview. Preserve the
  roles, effort selection and live hold. Apply the [five limits](LIMITS.md).
- Review [proposed predecessor dispositions](PREDECESSOR_DISPOSITIONS.json)
  against the exact candidate. Prior observations do not establish new
  acceptance. Counts, local installation and offline fixtures cannot prove
  live client behaviour.

## Files and scope

The [payload checksums](PAYLOAD.sha256) identify these six files.

| File | Purpose |
|---|---|
| `stdo-v3.3.6-manifest.json` | Native Method inventory |
| `stdo_toolchain-3.3.6-py3-none-any.whl` | Manager |
| `stdo-manager-constraints-v3.3.6-python313.txt` | Pinned dependencies |
| `stdo-manager-runtime-v3.3.6-macos-arm64-cp313.zip` | Offline runtime and wheels |
| `stdo-purpose-context-v3.3.6.zip` | Purpose Context |
| `stdo-skills-v3.3.6.zip` | STDO Skills |

- The private selection lists **seven** files. It adds
  `stdo-native-v3.3.6.bundle` to those six for offline installation.
- The offline kit's `assets/` has **eight** files. It adds
  `stdo-v3.3.5-predecessor.tag` to the seven for migration.
- The [public selection](COHORT_INPUTS.json) lists **seven** files.
  It adds `cohort-release-v3.3.6.json` to the six only after the release
  decision. The two offline Git inputs come from the tagged repository.
  Builder remains a separate private preview.

## Match the source to the selection

The source commit in the comparison supplies the native tree. The
companion source commit supplies the packaged Product trees. The carrier
commit adds the release records, scripts and guides. Their distinct IDs
identify different jobs. At publication both companion tags must select that carrier.
The public installer checks those tags, the release record, native tags,
six payloads and the tracked release files. Verify the published release
record independently before use. The generated local contents list
only checks the assembled copy.

A local rehearsal uses `--rehearsal CARRIER_COMMIT` before the two
arguments below. Take the full commit ID from the separately supplied
selection. That mode uses six payloads, the local native tag and the
trusted source checkout. It supplies no public release evidence.
`INSTALLATION_MODE.txt` records the installer route and, for source
installation, the checkout commit. Verify the official release selection
separately before relying on the installation.

The offline runtime is for CPython 3.13 on macOS arm64. Individual
package compatibility notes do not broaden that selection. Node 24
is used for an optional decision example. Setup needs no Node runtime.

## Install from a published download

Use a complete Git checkout with tags at the published
`stdo_skills/v3.3.6` source. Verify the publication record and download
all seven files from the same GitHub release. The command below checks
the six payloads and the Method tag objects, builds a temporary offline
kit and installs it into a new prefix. It makes no network requests.
Use the same prefix for [project setup](START.md#install-and-try-it-on-the-disposable-example)
and skip the second installation. Keep the checkout separate from any project
you want to migrate.

```sh
rc="$HOME/stdo-336"
bash releases/3.3.6/install-from-source.sh "$HOME/Downloads/stdo-336" "$rc"
cd "$rc/example"
"$rc/bin/setup-project" plan stdo_trial.json both
"$rc/bin/setup-project" install stdo_trial.json both
"$rc/bin/stdo" bootstrap --definition stdo_trial.json --check
```

The offline guide and installed notes retain the stage at which these
files were built. A local installation establishes neither publication
nor adoption by an existing project.
