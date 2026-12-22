# Work from a stable Multiverse

Use the [conversation guide](SKILL.md) with an existing assistant or run the local commands yourself. A kit needs Node 22.18 or later. It includes an offline viewer, two standalone command files, example briefs and a manifest. No package installation or global configuration is required.

## Write a brief

Only write a person's own words in `request` and `feedback`. A minimal first example can state a requirement without choosing an implementation.

```json
{
  "id": "map-loan", "revision": "1", "title": "A loan to the museum",
  "request": "Can the museum display this map?",
  "interpretation": "Check permission to display a loan.",
  "outcome": "A documented decision by the curator.",
  "constraints": ["Keep the map in storage until permission is clear."],
  "questions": ["Who can confirm the owner's permission?"],
  "checks": ["A missing permission leaves display unresolved."],
  "steps": [],
  "proposal": "Trace permission from the loan record to the decision."
}
```

Use lowercase words joined by hyphens for the ID and each unique step ID. Reserve `outcome`. Keep the title within 80 characters. `assumptions` is an optional array of statements. A step has an `id`, `title`, `owner`, `action`, a `kind` of `human`, `program` or `mixed`, and `sources`. Use an empty array for no publication, or copy exact `{model,revision,item}` objects from search. Use strings even for revision numbers. Each supplied machine-readable source file is one `multiverse.model/1` or an array of those models.

## Try the supplied briefs

Set `work` to a new private working directory. Run inside the kit.

```sh
work=$(mktemp -d)
node proxy.mjs catalog
node proxy.mjs create --starter chain --brief briefs/multiverse.json --out "$work/first"
node proxy.mjs resume --packet "$work/first"
id=$(node -p 'require(process.argv[1]).review.id' "$work/first/review.json")
node proxy.mjs revise --from "$work/first" --expect "$id" --brief briefs/multiverse-revised.json --out "$work/second"
node proxy.mjs compare --from "$work/first" --packet "$work/second"
node builder.mjs preview "$work/second/review.json"
node proxy.mjs create --starter oil-app --brief briefs/oil.json --out "$work/oil"
```

The supplied correction illustrates a possible response. It records no owner decision. For your own correction, copy the earlier `brief.json`, retain its ID and request, and change the revision and terms. Include a nonblank `feedback` string. Supply another model file only to bind additional or newly revised sources. An existing pin must retain its content.

## Keep a revision

Each new directory contains a standalone `index.html`, the portable `review.json` with the immediate predecessor, the exact `brief.json`, importable `models.json` and `project.json`, and `proposal.txt`. Every packet includes the full text of cited publications. Keep private material local and share only with permission.

- `verify --packet DIR` reconstructs the proposal and checks its outputs. Use `--expect FULL_ID` to detect a different review or `--models FILE` to compare retained sources. A content digest identifies bytes. It does not establish authorship, authority or the latest revision in another directory.
- `render --packet REVIEW.json --out NEW_DIRECTORY` rebuilds a page from a verified packet. If a write is interrupted, inspect what remains. Use a new directory and the retained packet, or recreate it from the exact inputs. No command overwrites an output.
- `fields --sample energy` lists input keys. Repeat `--set` on a trial for multiple fields. Each argument is a JSON array of three strings, the node, key and value. Blank means unknown. A result with issues may retain independent outputs.
- Intake is separate. An offline preview proves only what would be proposed. A recorded backlog entry proves intake alone. Retain the original workspace, evidence and exact review if a response is uncertain.

## Package a development copy

From the main tenant with development dependencies present, run `npm run build` and then `node code/executive/proxy.mjs pack --out NEW_DIRECTORY`. Keep the reported manifest digest separately. Use a separate directory for each version. The packaged assistant checks the listed files on use. Preserve the kit that proposed the change and compare a new candidate against it on the same task.
