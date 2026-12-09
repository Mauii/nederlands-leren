"""Makes sw.js, the service worker that lets the app work without internet.

Run it after every change to the app, before you put the app online:
    python tools/build_sw.py

The version number in sw.js is made from the contents of all files. When a file
changes, the version changes, and phones download the new version the next time
they open the app with internet.
"""
import glob, hashlib, json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATTERNS = ["index.html", "manifest.webmanifest", "icon.svg", "icons/*.png",
            "css/*.css", "js/*.js", "data/*.js"]

files = []
for pat in PATTERNS:
    for f in sorted(glob.glob(os.path.join(ROOT, pat))):
        files.append(os.path.relpath(f, ROOT).replace(os.sep, "/"))

h = hashlib.sha256()
for f in files:
    h.update(f.encode())
    with open(os.path.join(ROOT, f), "rb") as fh:
        h.update(fh.read())
version = "nl-" + h.hexdigest()[:12]

SW = """/* Nederlands leren – service worker. Made by tools/build_sw.py: do not edit by hand. */
const VERSION = %s;
const ASR = "nl-asr-1";   // speech recognition (vendor/vosk/): only when the learner downloads it; kept across versions
const TTS = "nl-tts-1";   // the app's own Dutch voice (vendor/piper/, js/voice.js): only on phones that need it; kept across versions
const FILES = %s;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("nl-") && k !== VERSION && k !== ASR && k !== TTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const url = new URL(r.url);
  if (url.origin !== self.location.origin) return;
  /* speech recognition and the app's own voice: from the phone once downloaded */
  if (url.pathname.includes("/vendor/")) {
    e.respondWith(caches.open(url.pathname.includes("/vendor/piper/") ? TTS : ASR).then(c => c.match(url.href).then(m => m || fetch(url.href).then(res => {
      if (res.ok && res.status === 200) c.put(url.href, res.clone());
      return res;
    }))));
    return;
  }
  /* the app itself: always from the phone, so it opens fast and without internet */
  const req = r.mode === "navigate" ? new URL("index.html", self.registration.scope).href : r;
  e.respondWith(caches.open(VERSION).then(c => c.match(req, { ignoreSearch: true })).then(m => m || fetch(r)));
});
""" % (json.dumps(version), json.dumps(files, indent=2))

with open(os.path.join(ROOT, "sw.js"), "w", encoding="utf-8", newline="\n") as fh:
    fh.write(SW)
print("sw.js:", version, "-", len(files), "files")
