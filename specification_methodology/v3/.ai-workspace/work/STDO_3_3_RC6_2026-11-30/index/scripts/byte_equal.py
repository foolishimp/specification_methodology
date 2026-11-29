#!/usr/bin/env python3
"""Compare the two ACTIVATION sections the rc.6 finding quotes: assessed build vs current rc.6 (read only)."""
import hashlib, json, re, sys
from pathlib import Path

ASSESSED = Path(sys.argv[1])   # the assessor's audit-store release root (build a3c793f3d, manifest 309fd57c...)
CURRENT = Path(sys.argv[2])    # rc.6 store1 release root (build 0b36fb65d, manifest 2d6c9aa0...)
H = lambda b: hashlib.sha256(b).hexdigest()
REL = "standards/ACTIVATION.md"


def section(ls, heading):
    m = [n for n, l in enumerate(ls) if l.decode().rstrip("\r\n") == heading]
    assert len(m) == 1, heading
    s = m[0]; lvl = len(heading) - len(heading.lstrip("#")); e = len(ls)
    for n in range(s + 1, len(ls)):
        mm = re.match(rb"^(#{1,6}) ", ls[n])
        if mm and len(mm[1]) <= lvl:
            e = n; break
    return s + 1, e, b"".join(ls[s:e])


a_raw, c_raw = (ASSESSED / REL).read_bytes(), (CURRENT / REL).read_bytes()
a, c = a_raw.splitlines(keepends=True), c_raw.splitlines(keepends=True)
out = {"profile": "package-1p.activation-byte-equality/1",
       "assessed": {"root": str(ASSESSED), "manifest_sha256": H((ASSESSED / "manifest.json").read_bytes()),
                    "activation_sha256": H(a_raw)},
       "current": {"root": str(CURRENT), "manifest_sha256": H((CURRENT / "manifest.json").read_bytes()),
                   "activation_sha256": H(c_raw)},
       "file_bytes_equal": a_raw == c_raw, "sections": [], "finding_owner_spans": []}
for heading in ["### Construction availability", "### Transition evidence"]:
    sa, ea, ba = section(a, heading)
    sc, ec, bc = section(c, heading)
    out["sections"].append({"heading": heading, "assessed_lines": [sa, ea], "current_lines": [sc, ec],
                            "assessed_sha256": H(ba), "current_sha256": H(bc), "bytes_equal": ba == bc})
# The spans and digests that FINDINGS.json "owners" quotes, read from that file.
findings = json.loads(Path(sys.argv[3]).read_text())
for name, owner in findings["owners"].items():
    s, e = owner["lines"]
    ba, bc = b"".join(a[s - 1:e]), b"".join(c[s - 1:e])
    out["finding_owner_spans"].append({"owner": name, "lines": [s, e], "findings_sha256": owner["sha256"],
                                       "assessed_sha256": H(ba), "current_sha256": H(bc), "bytes_equal": ba == bc,
                                       "current_equals_findings": H(bc) == owner["sha256"],
                                       "findings_exact_text_equal": bc.decode() == owner["exact_text"]})
print(json.dumps(out, indent=2))
