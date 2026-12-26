# T-035 supplemental verification

From the main tenant:

```sh
node studies/one-world-verification/check.mjs
```

This verifies the reviewed 207-file `../one-world/` subject, runs its unchanged headless check, stages its exact four real adapters through `stage.mjs`, then runs this supplement. Both studies are verified before and after. Ordinary execution writes disposable staging files and stdout only. Node 24.7.0 and the original manifest's installed read-only dependencies were used; no package installation or session copy is required. Optional `--output DIRECTORY` retains fresh logs outside both studies. Do not redirect stdout into either frozen study.

`subject.json` is the exact reviewed sorted all-files manifest, SHA256 `0d65fbea14bf5c6a993d32e0d164fa8c5e49e5c4c85bb2580d77595dbd290ab0`. It differs intentionally from the original `inputs.json` (`317ab79c8057d50843d85362c82cc43fc389ac8d8efc9103fa7295c057c22010`) and original `FREEZE.json`. The original input manifest pins baseline files, four adapters, repairs, tests and dependencies. This supplement imports only that closed study's staging/runtime/fixtures/substitute; no comparator, coordinator, QA directory or private session enters execution. `FREEZE.json` hashes every supplemental file except itself; the command also verifies its unchanged bytes during the run.

| Finding | Reproduction and result | Scope |
|---|---|---|
| F1 | First supplemental test: injected diagnosis invents absent R.in, mutates its actual input, or attempts a denied domain append. All fail for exact expected reasons. | Owner history never enters diagnosis. Detached input mutation is detected. No test-side owner mutation supplies rejection. |
| F2 | Same test: exactly one injected compiler double-counts one call, simulator removes R.in's cause, or reader returns future R.in. Additional source forgery and diagnosis identity controls fail. | Same consumer and passing real registry before/after; eight controls. |
| F3 | Second test: independent forward-support-table diagnosis replaces the real diagnosis on 32 full calls and one incomplete prefix. | One conforming replacement is the ticket obligation. No second independent adapter is claimed. |
| F4 | Third test: static STDO, Builder and Multiverse publications; two real Builder queue histories; ten Shipment 42 role/time reads; renamed Builder history. | 16 reads. Static compile/read/diagnose is audited. Observed histories validate/import then use the same read/diagnose. G7 alone uses inbox simulation. |
| F5 | Fourth test: consumer explanation joins diagnose and inspectEvidence on the same headed input. | Four cases: complete, withheld, moved-receipt robustness probe, missing-evidence probe. Public diagnosis keys unchanged. |

`consumer.mjs` contains the unchanged checks used for every injected registry. Names are audit labels only; the checks receive no counterfeit identity or expected failure. They compare actual adapter input/output digests, declared G7 cost, causality, commands/resources, read identity, owner-derived permitted facts, diagnostic identity/allowed IDs, and supported results from the frozen evidence inspector. A valid answer cannot authenticate arbitrary additions: the owner projection is checked before diagnosis. For every analysis counterfeit, its actual input digest must equal the passing baseline diagnosis input. The whole owner history, including command and event logs, must remain unchanged. Early failures before an owner is established honestly report `ownerUnchanged:null`.

The reader projection is an independently written bounded check; the causal validator and evidence inspector are trusted frozen helpers. This is fault detection for trusted local adapters, not adversarial JavaScript confinement, publisher authentication, a general simulator, or independent QA. The denied append capability is a local capability test, not a claim about an OS sandbox.

Read [RETURN.md](RETURN.md) for reconciliation and limits. `evidence/final.txt` contains compact machine-readable observations, exact rejection reasons and counts. `evidence/before.txt` retains the initial absent-consumer failure; `construction.json` records its limited meaning and timing. No original evidence has been corrected in place.
