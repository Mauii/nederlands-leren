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
            "css/*.css", "js/*.js", "data/*.js", "audio/list.js"]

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

# the recordings are kept in their own cache; it gets a new name when the voice or speed changes
audio_tag = "none"
lj = os.path.join(ROOT, "audio", "list.js")
if os.path.exists(lj):
    with open(lj, encoding="utf-8") as fh:
        audio_tag = hashlib.sha256(fh.readline().encode()).hexdigest()[:8]

SW = """/* Nederlands leren – service worker. Made by tools/build_sw.py: do not edit by hand. */
const VERSION = %s;
const AUDIO = %s;   // recordings: kept once heard, also without internet
const FILES = %s;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("nl-") && k !== VERSION && k !== AUDIO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const url = new URL(r.url);
  if (url.origin !== self.location.origin) return;
  /* a recording: from the phone if it is there, otherwise download and keep it */
  if (/\\/audio\\/.+\\.mp3$/.test(url.pathname)) {
    e.respondWith(caches.open(AUDIO).then(c => c.match(url.href).then(m => m || fetch(url.href).then(res => {
      if (res.ok && res.status === 200) c.put(url.href, res.clone());
      return res;
    }))));
    return;
  }
  /* the app itself: always from the phone, so it opens fast and without internet */
  const req = r.mode === "navigate" ? new URL("index.html", self.registration.scope).href : r;
  e.respondWith(caches.open(VERSION).then(c => c.match(req, { ignoreSearch: true })).then(m => m || fetch(r)));
});
""" % (json.dumps(version), json.dumps("nl-audio-" + audio_tag), json.dumps(files, indent=2))

with open(os.path.join(ROOT, "sw.js"), "w", encoding="utf-8", newline="\n") as fh:
    fh.write(SW)
print("sw.js:", version, "-", len(files), "files")
