# Log locations

Machine-specific absolute paths in retained transcripts are normalized to `<main-tenant>`, `<unmodified-join>`, `<stage>` and `<node>`. Timing, messages, failure reasons and exit results are unchanged. Log hashes in run receipts describe these normalized bytes. Source identities are the separate SHA-256 values in inputs.json. The study’s local .gitignore keeps these frozen transcripts eligible for the coordinator’s scoped checkpoint despite the tenant-wide ordinary-log exclusion.

The second candidate run reached its harness deadline after the process tests passed. Its `ETIMEDOUT` is incomplete evidence, not a passing suite. The final run covers every distinct prefix and active minute without repeating empty pre-input intervals; the 300-second harness ceiling bounds a stalled check. The first candidate run retains the earlier exhaustive-minute result and its separate descriptive-order test failure.
