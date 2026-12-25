"""Read every item in the local distribution. Rebuild the two entry points from the enclosed source."""
from hashlib import sha256
from pathlib import Path, PurePosixPath
import shutil
import sys
import subprocess
import tempfile
from zipfile import ZipFile

base = Path(__file__).resolve().parent.parent
parent = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else base.parent
target = parent / '叩天门-XR'

def checksum(stream):
    h = sha256()
    for b in iter(lambda: stream.read(1 << 20), b''):
        h.update(b)
    return h.hexdigest()

def hashfile(path):
    with path.open('rb') as fp:
        return checksum(fp)

manifest = target / 'SHA256.txt'
lookup = {}
for row in manifest.read_text(encoding='utf-8').splitlines():
    digest, name = row.split('  ', 1)
    assert len(digest) == 64 and name not in lookup and not PurePosixPath(name).is_absolute()
    lookup[name] = digest
lookup[manifest.name] = hashfile(manifest)
with ZipFile(parent / 'CloudGate-XR.zip') as archive:
    assert set(archive.namelist()) == {target.name + '/' + n for n in lookup}
    assert len(archive.namelist()) == len(lookup)
    for name, digest in lookup.items():
        with archive.open(target.name + '/' + name) as fp:
            assert checksum(fp) == digest == hashfile(target / name), name
print('Verified all', len(lookup), 'distribution files in archive and on disk')
with ZipFile(target / 'Web.zip') as archive:
    assert archive.namelist() == ['index.html']
    assert checksum(archive.open('index.html')) == lookup['叩天门.html']
(base / 'work').mkdir(exist_ok=True)
dest = Path(tempfile.mkdtemp(prefix='verify-source-', dir=base / 'work'))
with ZipFile(target / 'Source.zip') as archive:
    for name in archive.namelist():
        path = PurePosixPath(name)
        assert path.parts[0] == 'CloudGate' and '..' not in path.parts and '\\' not in name
        assert hashfile(base.joinpath(*path.parts[1:])) == checksum(archive.open(name)), name
    archive.extractall(dest)
    print('Compared all', len(archive.namelist()), 'source files to project')
# Resolve installed packages through the parent checkout. Provide a local copy of the Three.js license.
source = dest / 'CloudGate'
three = Path('node_modules/three/LICENSE')
(source / three.parent).mkdir(parents=True)
shutil.copyfile(base / three, source / three)
for tool, file, entry in [('build', 'index.html', '叩天门.html'), ('jade', 'Jade.html', '观龙台.html')]:
    subprocess.run(['node','dev/' + tool + '.cjs'], check=True, cwd=source)
    assert hashfile(source / 'production' / file) == lookup[entry], entry
    print('Rebuilt byte-identical:', entry)
print('Archive audit complete.')

