# Companion archives of 3.3.0-rc.7 (package B8)

Commit B is `fb43250389b0d7bdb2e11eb159276d86951d3166` on
`release-prep/stdo-3.3` (parent `07ffe2be6`, the first companion commit).
Every packaged byte comes from `git archive` of commit B, not the work tree.

## Packaging (`runs/`)

Twice, at different paths (`rc.7/b8/pkg-1/x1/`, `rc.7/b8/pkg-2/x2/`):
`purpose_context/scripts/package_release.py --version 3.3.0-rc.7
--public-manifest-sha256 31867d22…7e76`, then `stdo_skills/scripts/package.py
--version 3.3.0-rc.7 --method-root rc.7/store1/releases/v3.3.0-rc.7
--method-manifest-sha256 dd07f9fc…a1d9 --purpose-context <the distribution>`,
then `releases/3.3.0-rc.7/tools/companion_archive.py` for each. Both runs gave
equal trees and byte-equal archives.

| Asset | Bytes | sha256 | Members | Inventory |
|---|---|---|---|---|
| `stdo-purpose-context-v3.3.0-rc.7.zip` | 233,738 | `57e0b261d338604efc6b763342499c3ac066fd0dab3ba09b96d56c7e01063062` | 55 | `PUBLIC_MANIFEST.json` `71027508…14a1b0` |
| `stdo-skills-v3.3.0-rc.7.zip` | 55,834 | `5aa043406506c31e57a5703ff08db9217e83e57c262c510f3b2460fd0a3dad3e` | 35 | `INVENTORY.json` `e16df6ba…35d0` |

Both are in `rc.7/assets/`. The Skills package pins the distribution manifest
`71027508…`; its source dependency pins the source manifest `31867d22…`.

## Installation (`install/`)

A B8 store (`rc.7/b8/store-b8`, installed from `cut-only.git` with the
install-1 manager through `rc.7/b8/bin/stdo-b8`) and three copies of the
new-project fixture (`rc.7/cases/bootstrap-new`). From the extracted archives
(`rc.7/b8/products/`, equal to the packaged trees): `status --verify`, then
`manage_skills.py plan`, `install`, `verify` and `check-runtime` for Codex and
Claude, each with `--stdo` given; the provider `describe` command of Getting
Started for each host (`status: verified`, Purpose Context manifest
`71027508…`). The visual option with `--visual-root` on the pinned a_c tree
(manifest `651e633d…`, `a_c/` of `stdo-products-v3.1.0-rc.3.zip` in the
published STDO 3.1.0 release; here exported from commit B) planned,
installed `skills/stdo-project`, verified, described
(`visual_selected: true`) and was removed. The Codex and Claude installs stay
for the proofs in `../index/proofs/`.

## Payload promises (`promises/`)

`scripts/check_promises.py` reads the installed payload and compares it with
the assets, the extracted trees and the drafts; `03-check-promises` is the
run of record (01 failed on the script's own path; 02 used the brief's
approximate line numbers for the recipe block). All eight promises are met.
On Getting Started 463–465, "Its inventories": the cohort record's
inventories are its asset digest inventory, the native inventory digest and
the manager runtime inventory. It holds no member list for a companion; the
asset digest inventory binds each archive's whole bytes, and the member lists
are the archives' own `PUBLIC_MANIFEST.json` and `INVENTORY.json`.

## Drafts (`drafts/`, `../cohort/`)

`expected_assets.py draft`: 7 assets, 1 pending (the cohort record).
`s13b-cohort-standin.sh`: the cohort draft binds 3 Products, both archives
by bytes and digest (no companion pending), 6 assets, 93 dispositions; its
plan is still the native-only stand-in, because the operative plan is
written by `ref_transaction.py prepare`.

## Tool tests (`tool-tests/`)

`test_companion_archive` 3, `test_qualification_record` 4,
`test_ref_transaction` 3, `test_cohort_record` 26, `test_expected_assets` 4,
`test_public_readback` 5: all OK. The new ref-transaction refusal test fails
against the tool as it stood at commit B (reverse control, `rc.7/b8/revctl`).
