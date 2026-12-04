"""Closing read of the basis reader page: the reader's anchor (read_basis.anchor) beside the check's
(reference_binding._anchor_slug), the pair the guard test compares, for heading words the law of one anchor names
and for those its D6 names. Run with the freeze's sources on PYTHONPATH and -B; reads only."""
import read_basis
from stdo_toolchain import reference_binding as rb

for words in ['Use `code` here', 'Use `<b>` here', 'A *b* c', 'A <span>tag</span> c', 'A _b_ c', 'A \\<b\\> c',
              'Fish &amp; chips']:
    reader, check = read_basis.anchor(words), rb._anchor_slug(words)
    print(f'{words!r}: reader {reader}, check {check}, {"equal" if reader == check else "DIFFER"}')
