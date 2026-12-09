/* Nederlands leren — inside the Android app (android/): reading aloud through Google's speech engine.
 * The app gives window.AndroidTTS. This file makes window.speechSynthesis talk to it, so the rest of the app reads
 * aloud as in a browser, but always with Google's engine (not Samsung TTS or another default engine without Dutch).
 * In a normal browser this file does nothing.
 *
 * NLNative.state(): ok · noengine (Google's speech service is not on the phone) · nodata (no Dutch voice that works now)
 *                   · starting (the engine is still starting)
 */
(function () {
  "use strict";
  const A = window.AndroidTTS;
  if (!A) return;
  let info = {}, n = 0;
  const pending = {}, listeners = [];
  function read() { try { info = JSON.parse(A.info()) || {}; } catch (e) { info = {}; } return info; }
  read();
  /* the Dutch voices that can speak now. Without internet: only a voice downloaded on the phone.
     With internet Google speaks Dutch also before anything is downloaded (tested: every Dutch voice starts and
     ends normally, also those marked "not installed"), so then every Dutch voice counts, downloaded ones first. */
  function usable() {
    const vs = info.voices || [], online = navigator.onLine !== false;
    const here = vs.filter(v => v.installed && !v.network);
    return online ? here.concat(vs.filter(v => v.network), vs.filter(v => !v.installed && !v.network)) : here;
  }
  function Utterance(text) {
    this.text = String(text == null ? "" : text); this.lang = "nl-NL"; this.rate = 1; this.pitch = 1; this.volume = 1; this.voice = null;
    this.onstart = this.onend = this.onerror = null;
  }
  const synth = {
    speaking: false, pending: false, paused: false, onvoiceschanged: null,
    getVoices: () => usable().map(v => ({ name: v.name, lang: v.lang, voiceURI: v.name, localService: !v.network, default: false })),
    speak(u) {
      const id = "u" + (++n); pending[id] = u; synth.speaking = true;
      A.speak(id, u.text, u.lang || "nl-NL", u.voice ? u.voice.name : "", +u.rate || 1, +u.pitch || 1);
    },
    cancel() { Object.keys(pending).forEach(k => delete pending[k]); synth.speaking = false; A.stop(); },
    pause() { }, resume() { },
    addEventListener(t, f) { if (t === "voiceschanged") listeners.push(f); }, removeEventListener() { }
  };
  /* Android's error codes, as a browser would name them (the app watches for "voice-unavailable") */
  const ERR = { "-6": "network", "-7": "network", "-9": "voice-unavailable", "-8": "invalid-argument", "-5": "audio-hardware" };
  window.__nativeTts = (id, what, code) => {
    const u = pending[id]; if (!u) return;
    if (what === "start") { if (u.onstart) u.onstart({ utterance: u }); return; }
    delete pending[id]; synth.speaking = Object.keys(pending).length > 0;
    if (what === "done") { if (u.onend) u.onend({ utterance: u }); }
    else if (u.onerror) u.onerror({ utterance: u, error: ERR[String(code)] || "synthesis-failed" });
  };
  /* the engine started (again), e.g. after installing the speech service or a voice */
  window.__nativeTtsReady = () => {
    read();
    if (synth.onvoiceschanged) try { synth.onvoiceschanged(); } catch (e) { }
    listeners.forEach(f => { try { f(); } catch (e) { } });
  };
  window.addEventListener("online", () => window.__nativeTtsReady());
  window.addEventListener("offline", () => window.__nativeTtsReady());
  try { Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true }); } catch (e) { window.speechSynthesis = synth; }
  window.SpeechSynthesisUtterance = Utterance;
  window.NLNative = {
    info: () => read(),
    state() {
      read();
      if (!info.ready) return info.googleInstalled === false ? "noengine" : "starting";
      if (usable().length) return "ok";
      return info.engine === "google" ? "nodata" : "noengine";
    },
    /* a Dutch voice on the phone itself: works without internet */
    offlineReady: () => (info.voices || []).some(v => v.installed && !v.network),
    installData: () => A.installData(),
    openStore: () => A.openStore(),
    openSettings: () => A.openSettings()
  };
  document.documentElement.classList.add("native");
})();
