"""Exercise the verifier only. Never extract negative cases."""
from io import BytesIO
import stat
from zipfile import ZipFile
import verify

pins = verify.inventory()
raw = verify.regular(verify.ARCHIVE)
verify.verify(raw, pins)
with ZipFile(BytesIO(raw)) as archive:
    members = {k: archive.read('Multiverse/' + k) for k in pins}


def reject(case, blob, reason):
    try:
        verify.verify(blob, pins)
    except ValueError as error:
        if str(error) != reason:
            raise
        print('Rejected', case)
    else:
        raise RuntimeError(case)


names = 'unsafe or unexpected names'
reject('changed World', verify.pack(members | {'world/index.html': b'changed'}), 'member mismatch')
reject('missing trial', verify.pack({k: v for k, v in members.items() if k != 'try-seed.html'}), names)
for extra in ('../escape', '.DS_Store', '__pycache__/x.pyc', 'extra'):
    reject(extra, verify.pack(members | {extra: b''}), names)
for mode in (stat.S_IFLNK, stat.S_IFIFO):
    modified = BytesIO(raw)
    with ZipFile(modified, 'a') as archive:
        archive.getinfo('Multiverse/index.html').external_attr = mode << 16
        archive.comment = b'changed'
    reject(stat.filemode(mode), modified.getvalue(), 'Multiverse/index.html')
reject('trailing bytes', raw + b'x', 'noncanonical ZIP bytes')
