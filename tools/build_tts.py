"""Puts the app's own Dutch voice in vendor/piper/ (text-to-speech in the browser, for phones without a Dutch voice).

    python tools/build_tts.py

- the voices: Piper nl_BE nathalie (woman) and rdh (man), medium quality, CC0 (rhasspy/piper-voices on Hugging Face)
- onnxruntime-web 1.18.0 (MIT): runs the voice; only the wasm build without threads (GitHub Pages has no cross-origin isolation)
- @diffusionstudio/piper-wasm 1.0.0 (MIT wrapper around espeak-ng, GPL-3.0): turns text into sounds.
  Its data file holds espeak-ng for every language (18 MB); this script keeps only Dutch and the shared files.
"""
import io, json, re, sys, tarfile, hashlib, pathlib, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "vendor" / "piper"
CACHE = ROOT / "tools" / ".cache"
VOICES = {"nl_BE-nathalie-medium": "nl/nl_BE/nathalie/medium", "nl_BE-rdh-medium": "nl/nl_BE/rdh/medium"}
HF = "https://huggingface.co/rhasspy/piper-voices/resolve/main/"
NPM = {"piper-wasm": "https://registry.npmjs.org/@diffusionstudio/piper-wasm/-/piper-wasm-1.0.0.tgz",
       "ort": "https://registry.npmjs.org/onnxruntime-web/-/onnxruntime-web-1.18.0.tgz"}
KEEP_DICTS = {"nl_dict"}   # the other *_dict files (other languages) are left out


def get(url, name):
    CACHE.mkdir(parents=True, exist_ok=True)
    f = CACHE / name
    if not f.exists() or f.stat().st_size == 0:
        print("download", url)
        req = urllib.request.Request(url, headers={"User-Agent": "nederlands-leren-build"})
        with urllib.request.urlopen(req, timeout=600) as r, open(f, "wb") as o:
            while True:
                b = r.read(1 << 20)
                if not b: break
                o.write(b)
    return f


def from_tgz(tgz, member):
    with tarfile.open(tgz) as t:
        return t.extractfile("package/" + member).read()


def slim_phonemizer(js: str, data: bytes):
    """keep only Dutch in the packed espeak-ng-data, and write the new file list into the loader"""
    m = re.search(r'loadPackage\((\{"files":\[.*?\],"remote_package_size":\d+[^)]*\})\)', js)
    if not m: sys.exit("phonemizer: package list not found")
    meta = json.loads(m.group(1))
    files, parts, pos = [], [], 0
    for f in meta["files"]:
        name = f["filename"].rsplit("/", 1)[-1]
        if name.endswith("_dict") and name not in KEEP_DICTS: continue
        chunk = data[f["start"]:f["end"]]
        files.append(dict(f, start=pos, end=pos + len(chunk)))
        parts.append(chunk); pos += len(chunk)
    meta["files"] = files; meta["remote_package_size"] = pos
    js = js[:m.start(1)] + json.dumps(meta, separators=(",", ":")) + js[m.end(1):]
    js = re.sub(r'(REMOTE_PACKAGE_SIZE\s*=\s*metadata\["remote_package_size"\])', r"\1", js)
    return js, b"".join(parts), len(meta["files"])


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "voices").mkdir(exist_ok=True)
    pw = get(NPM["piper-wasm"], "piper-wasm-1.0.0.tgz")
    ort = get(NPM["ort"], "onnxruntime-web-1.18.0.tgz")
    js = from_tgz(pw, "build/piper_phonemize.js").decode("utf-8")
    data = from_tgz(pw, "build/piper_phonemize.data")
    js, slim, n = slim_phonemizer(js, data)
    (OUT / "piper_phonemize.js").write_text(js, encoding="utf-8", newline="\n")
    (OUT / "piper_phonemize.data").write_bytes(slim)
    (OUT / "piper_phonemize.wasm").write_bytes(from_tgz(pw, "build/piper_phonemize.wasm"))
    print(f"espeak-ng data: {len(data) / 1e6:.1f} MB -> {len(slim) / 1e6:.1f} MB ({n} files)")
    for f in ("ort.wasm.min.js", "ort-wasm-simd.wasm"):
        (OUT / f).write_bytes(from_tgz(ort, "dist/" + f))
    for name, path in VOICES.items():
        for ext in (".onnx", ".onnx.json"):
            src = get(HF + path + "/" + name + ext, name + ext)
            (OUT / "voices" / (name + ext)).write_bytes(src.read_bytes())
    for f in sorted(OUT.rglob("*")):
        if f.is_file(): print(f"  {f.relative_to(ROOT)}  {f.stat().st_size / 1e6:.2f} MB")
    # the real sizes of the large files, for the progress bar in js/voice.js (the website sends them compressed)
    big = ["ort-wasm-simd.wasm", "piper_phonemize.data"] + [f"voices/{n}.onnx" for n in VOICES]
    sizes = ", ".join(f'"{pathlib.Path(f).name}": {(OUT / f).stat().st_size}' for f in big)
    vj = ROOT / "js" / "voice.js"
    t = vj.read_bytes().decode("utf-8")
    t = re.sub(r"const SIZES = \{[^}]*\};", "const SIZES = { " + sizes + " };", t)
    vj.write_bytes(t.encode("utf-8"))


if __name__ == "__main__":
    main()
