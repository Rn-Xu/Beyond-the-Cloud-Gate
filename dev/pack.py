"""Assemble and verify the self-contained Cloud Gate release from approved files."""
import hashlib
import shutil
import sys
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent
prod = root / "production"
parent = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root.parent
out = parent / "叩天门-XR"
outer = parent / "CloudGate-XR.zip"
out.mkdir(parents=True, exist_ok=True)
items = []
def digest(f):
    with f.open("rb") as fh:
        h = hashlib.sha256()
        for block in iter(lambda: fh.read(1048576), b""):
            h.update(block)
        return h.hexdigest()

def install(src, target):
    dest = out / target
    assert src.is_file() and src.stat().st_size, src
    dest.parent.mkdir(parents=True, exist_ok=True)
    if not dest.is_file() or dest.stat().st_size != src.stat().st_size or digest(src) != digest(dest):
        shutil.copyfile(src, dest)
    assert digest(src) == digest(dest)
    items.append(dest)

def bundle(file, pairs):
    pairs = list(pairs)
    with zipfile.ZipFile(file,"w",compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for src,name in pairs:
            assert src.is_file() and src.stat().st_size and not src.is_symlink(), src
            kind = zipfile.ZIP_STORED if src.suffix.lower() in {".glb",".jpg",".mp3",".png",".zip",".mp4"} else zipfile.ZIP_DEFLATED
            z.write(src, name, compress_type=kind)
    with zipfile.ZipFile(file,"r") as z:
        assert z.testzip() is None
        assert len(set(z.namelist())) == len(pairs)
        assert set(z.namelist()) == {name for src,name in pairs}
        for name in z.namelist():
            assert not name.startswith("/") and ".." not in name.split("/") and not name.lower().endswith((".dat",".wav",".dpapi",".env",".webm"))
    print(file.name, len(pairs), "files", file.stat().st_size, "bytes")

for source,target in [("index.html","叩天门.html"),("Jade.html","观龙台.html"),("CloudGate.mp4","御剑漫游.mp4"),("Reel.mp4","青龙出云.mp4"),("WebXR.mp4","双眼操作演示.mp4"),("Cover.jpg","Cover.jpg")]:
    install(prod / source,target)
install(prod / "Sheathe.mp4", "霁光归鞘.mp4")
for folder,ext,n in [("Gallery","jpg",18),("Art","jpg",5),("Captions","srt",2),("Models","glb",6)]:
    files = sorted((prod / folder).glob("*."+ext))
    assert len(files)==n, folder
    for f in files:
        install(f,f.relative_to(prod))
for name in ["说明.txt","参赛文案.txt","图鉴.html","ImageGen.txt","Sound.txt"]:
    install(root/"notes"/name, ("Process/" if name in {"ImageGen.txt","Sound.txt"} else "")+name)

files = [root/f for f in ["package.json","package-lock.json","README.md","THIRD-PARTY-THREE.txt"]]
for sub,types in [("src",{".js",".html",".css"}),("dev",{".js",".cjs",".py"}),("tests",{".cjs"}),("assets",{".mp3",".png"}),("notes",{".txt",".html"})]:
    files.extend(sorted(x for x in (root/sub).iterdir() if x.is_file() and x.suffix in types and x.name!="mix.cjs"))
bundle(out/"Source.zip", ((f, "CloudGate/"+f.relative_to(root).as_posix()) for f in files))
items.append(out/"Source.zip")
bundle(out/"Web.zip",[(prod/"index.html","index.html")])
items.append(out/"Web.zip")
with zipfile.ZipFile(out/"Web.zip") as z:
    assert z.read("index.html")== (out/"叩天门.html").read_bytes()
with zipfile.ZipFile(out/"Source.zip") as z:
    assert len([n for n in z.namelist() if n.startswith("CloudGate/assets/")])==13
    for name in ["src/main.js","tests/all.cjs","dev/build.cjs","dev/pack.py","package-lock.json"]:
        assert "CloudGate/"+name in z.namelist()
manifest = out/"SHA256.txt"
manifest.write_text("".join(digest(f)+"  "+f.relative_to(out).as_posix()+"\n" for f in items),encoding="utf-8")
items.append(manifest)
bundle(outer, ((f, f.relative_to(parent).as_posix()) for f in items))
print("Ready",out)

