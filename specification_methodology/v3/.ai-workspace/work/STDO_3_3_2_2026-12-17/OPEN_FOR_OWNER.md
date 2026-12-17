# 3.3.2: open for the owner

- Accept or reject the successor dispositions
  (`PREDECESSOR_DISPOSITIONS.json`, SHA-256 `8481034a1aee045db0c5b46ea9fe2c1a42a8ff2c0833e2958e9a9d7359b5a79e`): 21 claims,
  7 conserved, 14 superseded. Each is proposed by the build and stands on the authority it
  names. 11 of them stand on the owner's delegation of 17 Dec 2026
  as the Executive relayed it, which no row of T-013 records: release/release-note.md, STDO 3.3.1-rc.1; release/release-note.md, Repairs since 3.3.0-rc.31; release/release-note.md, Pages bind by name; release/release-note.md, Moving an existing Product; release/release-note.md, Changes to the manager; standards/PRODUCT_DEFINITION.md, Reference check; standards/PRODUCT_DEFINITION.md, What the check reads; standards/PRODUCT_DEFINITION.md, Exact values in pages; standards/PRODUCT_DEFINITION.md, Citers, names record and moves; standards/PRODUCT_DEFINITION.md, Forms the check reports; manager stdo_toolchain.
- Accept or reject the requirement wording of PRODUCT_DEFINITION, Reference
  check: scanner findings as notes (item 5), the move basis (the value
  taken before a move that re-bases own links), GitHub's footnotes and front
  matter (item 3), a folder or special file at the names record's path, and
  a citation through a symlink below the root. It is delegated, not
  accepted.
- Accept or reject the one repair of the staged release tools in the
  carrier: `ref_transaction.classify` now reads the remote's HEAD that names
  main's value before and after the push as no concurrent change, with five
  tests (`releases/3.3.2/tools/PROVENANCE.json`, `repairs`). Without it a
  complete publication exits 5, published with a concurrent change, and
  stage C stops. It is delegated, not accepted.
- T-013's log: rows 6 and 7 name their commits by the ends of their ranges,
  and the closing repairs after row 7 (`759010b43` to `0ef3deafb`, nine
  commits) and this cut's commits are named by no row. A row recording them
  is for the ticket's owner to write.
- The qualification decision: whether the prepublication checks qualify
  the declared prepublication claims of this exact cut.
- The publication decision: publish the cut, its seven assets and the
  stable tag of each of the three Products in one atomic transaction, with
  a normal GitHub release (`"github_normal_release": true`).
- What this release does not repair stays as the release note's Changes
  since 3.3.1-rc.1 states it, each with what to do; the ticket's open bug
  items T013-Q1 and the symlink citer among them.
