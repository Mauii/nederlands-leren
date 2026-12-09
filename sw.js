/* Nederlands leren – service worker. Made by tools/build_sw.py: do not edit by hand. */
const VERSION = "nl-b2550acfe65c";
const ASR = "nl-asr-1";   // speech recognition (vendor/vosk/): only when the learner downloads it; kept across versions
const TTS = "nl-tts-1";   // the app's own Dutch voice (vendor/piper/, js/voice.js): only on phones that need it; kept across versions
const FILES = [
  "index.html",
  "manifest.webmanifest",
  "icon.svg",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-192.png",
  "icons/maskable-512.png",
  "css/style.css",
  "js/app.js",
  "js/core.js",
  "js/dutch.js",
  "js/exams.js",
  "js/i18n.js",
  "js/native.js",
  "js/skills.js",
  "js/sounds.js",
  "js/speech.js",
  "js/voice.js",
  "data/asr-missing.js",
  "data/glossary.js",
  "data/lesson00.js",
  "data/lesson01.js",
  "data/lesson02.js",
  "data/lesson03.js",
  "data/lesson04.js",
  "data/lesson05.js",
  "data/lesson06.js",
  "data/lesson07.js",
  "data/lesson08.js",
  "data/lesson09.js",
  "data/lesson10.js",
  "data/lesson11.js",
  "data/lesson12.js",
  "data/lesson13.js",
  "data/lesson14.js",
  "data/lesson15.js",
  "data/lesson16.js",
  "data/lesson17.js",
  "data/lesson18.js",
  "data/lesson19.js",
  "data/lesson20.js",
  "data/lesson21.js",
  "data/lesson22.js",
  "data/lesson23.js",
  "data/lesson24.js",
  "data/lesson25.js",
  "data/lesson26.js",
  "data/lesson27.js",
  "data/lesson28.js",
  "data/questions.js",
  "data/sounds.js",
  "data/tts-fixes.js",
  "data/verbs.js"
];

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
