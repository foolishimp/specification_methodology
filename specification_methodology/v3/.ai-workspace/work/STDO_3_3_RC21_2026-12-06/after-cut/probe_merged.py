"""After rc.21: what `cited_by` reports as invalid on a merged names record holding an id to withdraw."""
import sys, tempfile, unittest
from pathlib import Path
import test_reference_scope as t
from stdo_toolchain.reference_binding import cited_by

class P(t.RecordStates):
    def runTest(self):
        with tempfile.TemporaryDirectory(dir=sys.argv[1]) as temporary:
            base = Path(temporary)
            b, text = self.product_to_withdraw(base / "to-withdraw")
            for variant, data, _ in self.variants("merged", text):
                definition, record = self.fresh(base, b, "m-" + variant.replace(" ", "-"), data)
                listing = cited_by(definition, "REQ-LOAN-003")
                print(variant, "| citations", listing["citations"], "| invalid", listing["invalid"])

unittest.TextTestRunner(verbosity=0).run(P())
