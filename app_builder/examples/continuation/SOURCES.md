# Resume a proposal after restart

The [T-013 candidate](../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md#successor-observations) prepared the [T-014 proposal](../../.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md). In the [brief](brief.json), the request preserves three messages from Jim. The Executive supplied the reading, assumptions, steps and checks. Which alternative to adopt remains open.

## Reproduce the input

Use Node 22.18 or later from `app_builder`. Set `kit` to the folder containing the preserved candidate’s `proxy.mjs` and `manifest.json`. The published source is `0ef821a512cdec70b0a1aac4a34822bd0bd01d36`. Check the manifest digest below to distinguish this build from earlier kits.

```sh
kit=build_tenants/main/dist/multiverse-lab/candidate
out="$(mktemp -d)/history-request"
id=5ed3f4e0d91cb871a8dcb824c1bf5f8fa5ac0431a868b7a0faf4326f2fc9c65f
node "$kit/proxy.mjs" create --starter chain --brief examples/continuation/brief.json --out "$out"
node "$kit/proxy.mjs" verify --starter chain --packet "$out" --expect "$id"
node "$kit/proxy.mjs" resume --packet "$out" --expect "$id"
```

| File | SHA-256 |
|---|---|
| Candidate manifest | `8583ce935ba164fa49334c42a0ff255d425d78a603bdec2b8ff5420a55e32037` |
| Input brief | `8d5dd4871a3b7e84e27c9915dcf0aa1219c1db35c3fb1140ef570bfcc6a4a74f` |
| Generated review.json | `99efb81dee0b85df7f34f9660d39516122b424a21fba9162ac8f4059edfadb77` |
| Generated proposal.txt | `8ae751ab9f6dd92a999e18c73d3950026342a470ab50a908e5e46b15d8122ba2` |

All 15 files matched the manifest. Resume returned the request, assumptions, open question and five steps. The seven references resolve against four pinned [build chain models](../build-chain/SOURCES.md). They illustrate existing decisions about effects, evidence and restoration. The new history behaviour still needs its own proof. Verification refused a changed expected review ID. This exercise prepared a proposal without contacting Builder.
