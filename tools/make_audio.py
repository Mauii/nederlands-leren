"""Makes the recordings in audio/: a Dutch voice for every text the app can say.

The voice is made with Piper (https://github.com/OHF-Voice/piper1-gpl), which runs on your own computer,
with a Dutch voice of the Open Home Foundation (recordings released as CC0). Nothing is sent to the
internet; only the voice itself is downloaded once (63 MB, into tools/voices/).

Needs Python 3.10–3.13 and:   pip install piper-tts lameenc
Run it after adding or changing texts:
    python tools/make_audio.py
Only new texts get a recording; recordings that are no longer used are removed.
Then run  python tools/build_sw.py  and put the app online.

Options:  --voice pim|ronnie|alex   --speed 1.05 (higher = slower)   --all (make everything again)   --limit 50 (try a few)
"""
import argparse, array, json, pathlib, sys, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from cdp import Browser

ap = argparse.ArgumentParser()
ap.add_argument("--voice", default="pim")
ap.add_argument("--speed", type=float, default=1.05, help="length scale: 1 = normal, 1.1 = a bit slower")
ap.add_argument("--kbps", type=int, default=32)
ap.add_argument("--all", action="store_true", help="make all recordings again (after changing the voice)")
ap.add_argument("--limit", type=int, default=0)
ap.add_argument("--model", help="path to an .onnx voice that is already on this computer")
args = ap.parse_args()

try:
    import lameenc
    from piper import PiperVoice, SynthesisConfig
except ImportError:
    sys.exit("Install first:  pip install piper-tts lameenc   (Python 3.10–3.13)")

# 1. every text the app can say, with its code (the app makes the list itself: APP.audioTexts in js/app.js)
with Browser() as b:
    b.go((ROOT / "index.html").as_uri(), 1.5)
    r = json.loads(b.eval("JSON.stringify(APP.audioTexts())"))
if r["clash"]:
    sys.exit("Two texts got the same code; change one of them a little: " + "; ".join(r["clash"]))
items = r["items"]

# 2. the voice
name = f"nl_NL-{args.voice}-medium"
model = pathlib.Path(args.model) if args.model else ROOT / "tools" / "voices" / f"{name}.onnx"
if not model.exists():
    model.parent.mkdir(parents=True, exist_ok=True)
    base = f"https://huggingface.co/rhasspy/piper-voices/resolve/main/nl/nl_NL/{args.voice}/medium/{name}"
    for ext in (".onnx", ".onnx.json"):
        print("download", base + ext)
        urllib.request.urlretrieve(base + ext, str(model) + ext[5:] if ext != ".onnx" else model)
voice = PiperVoice.load(str(model))
cfg = SynthesisConfig(length_scale=args.speed)


def trim(pcm, rate):
    """Remove the silence before and after; keep a short pause so words in a row do not run together."""
    s = array.array("h", pcm)
    loud = [i for i in range(0, len(s), 64) if abs(s[i]) > 500]
    if not loud: return pcm
    a = max(0, loud[0] - int(0.05 * rate)); z = min(len(s), loud[-1] + int(0.10 * rate))
    return (array.array("h", [0] * int(0.04 * rate)) + s[a:z]).tobytes()


def mp3(pcm, rate):
    enc = lameenc.Encoder()
    enc.set_bit_rate(args.kbps); enc.set_in_sample_rate(rate); enc.set_channels(1); enc.set_quality(2)
    return enc.encode(pcm) + enc.flush()


# 3. record what is missing
out = ROOT / "audio"
path = lambda h: out / h[-1] / f"{h}.mp3"
todo = [(h, t) for h, t in items if args.all or not path(h).exists()]
if args.limit: todo = todo[:args.limit]
print(f"{len(items)} texts, {len(todo)} to record with {name}")
t0, failed = time.time(), []
for n, (h, t) in enumerate(todo, 1):
    chunks = list(voice.synthesize(t, cfg))
    pcm = b"".join(c.audio_int16_bytes for c in chunks)
    if not pcm: failed.append(t); continue
    rate = chunks[0].sample_rate
    path(h).parent.mkdir(parents=True, exist_ok=True)
    path(h).write_bytes(mp3(trim(pcm, rate), rate))
    if n % 250 == 0 or n == len(todo):
        el = time.time() - t0
        print(f"  {n}/{len(todo)}  {el / 60:.1f} min, about {el / n * (len(todo) - n) / 60:.0f} min to go", flush=True)

# 4. remove recordings that are no longer used, and write the list for the app
if not args.limit:
    have = {h for h, _ in items if path(h).exists()}
    gone = [f for f in out.glob("*/*.mp3") if f.stem not in have]
    for f in gone: f.unlink()
    (out / "list.js").write_text("/* Recordings in this folder (made by tools/make_audio.py with Piper, voice "
                                 f"{name}, speed {args.speed}). */\nwindow.AUDIO_LIST = \"{' '.join(sorted(have))}\";\n", encoding="utf-8", newline="\n")
    size = sum(f.stat().st_size for f in out.glob("*/*.mp3"))
    print(f"done: {len(have)} recordings ({size / 1e6:.0f} MB), {len(gone)} removed")
if failed: print("NO SOUND for:", failed[:20])
