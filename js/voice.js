/* Nederlands leren — the app's own Dutch voice: text-to-speech inside the browser, ON THE PHONE.
 * For phones without a (working) Dutch voice, e.g. Android phones with Samsung TTS: nothing to install or set.
 *
 * text → sounds (espeak-ng, vendor/piper/piper_phonemize.*) → audio (a Piper voice, run by onnxruntime-web) → played.
 * The files (about 76 MB) are loaded once and kept in the cache "nl-tts-1" (also used without internet).
 *
 * NLVoice.supported()            can this browser run it?
 * NLVoice.isLoaded() / loaded()  loaded now / loaded before on this phone
 * NLVoice.load(gender, onProgress) → Promise    gender "f" (Nathalie) or "m" (RDH)
 * NLVoice.speak(texts, rate, {onstart, onend, onerror})
 * NLVoice.stop()
 * NLVoice.SIZE_MB                about how much is downloaded once
 */
(function () {
  "use strict";
  const BASE = "vendor/piper/", CACHE = "nl-tts-1", FLAG = "nederlandsleren.tts";
  const VOICES = { f: "nl_BE-nathalie-medium", m: "nl_BE-rdh-medium" };
  /* Nathalie speaks low for a woman (about 150 Hz; women about 180–220 Hz): on a phone she can sound like a man.
     Her voice is made a bit higher (3 half tones): the audio is made a bit slower and played that much faster. */
  const PITCH = { "nl_BE-nathalie-medium": 1.19 };
  /* the real sizes of the large files (from tools/build_tts.py), for the progress bar */
  const SIZES = { "ort-wasm-simd.wasm": 10595041, "piper_phonemize.data": 885735, "nl_BE-nathalie-medium.onnx": 63221984, "nl_BE-rdh-medium.onnx": 63221984 };
  const V = window.NLVoice = { SIZE_MB: 76 };
  let ort = null, session = null, config = null, current = "", loading = null, loadingName = "", pitch = 1;
  let wasmBin = null, dataBin = null, ctx = null, source = null, token = 0;

  V.supported = () => typeof WebAssembly === "object" && !!(window.AudioContext || window.webkitAudioContext) && typeof BigInt64Array === "function";
  V.isLoaded = () => !!session;
  V.loaded = () => { try { return localStorage.getItem(FLAG) === "1"; } catch (e) { return false; } };
  V.voiceName = g => VOICES[g === "m" ? "m" : "f"];
  V.current = () => current;

  /** a file of the voice, from the phone's cache, or downloaded once (with progress 0…1) */
  async function file(url, onProgress, weight) {
    const abs = new URL(url, location.href).href;
    let r = null, c = null;
    if (window.caches) { try { c = await caches.open(CACHE); r = await c.match(abs); } catch (e) { c = null; } }
    const fresh = !r;
    if (fresh) {
      r = await fetch(abs);
      if (!r.ok) throw new Error(url + " " + r.status);
    }
    let out;
    if (!onProgress || !r.body || !r.body.getReader) out = new Uint8Array(await r.arrayBuffer());
    else {
      /* the website sends the files compressed: its "content-length" is smaller than what arrives, so use the real size */
      const total = SIZES[url.split("/").pop()] || +r.headers.get("content-length") || 0, rd = r.body.getReader(), parts = []; let got = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; if (total) onProgress(Math.min(1, got / total), weight); }
      out = new Uint8Array(got); let o = 0; parts.forEach(p => { out.set(p, o); o += p.length; });
      onProgress(1, weight);
    }
    /* keep it on the phone (after downloading: storing first would stop the progress bar until all is downloaded) */
    if (fresh && c && r.status === 200) c.put(abs, new Response(out, { headers: { "Content-Type": r.headers.get("content-type") || "application/octet-stream" } })).catch(() => { });
    return out;
  }
  function script(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error(src)); document.head.appendChild(s);
    });
  }

  /* one voice at a time: another voice asked for while one is loading is loaded after it, so the last choice wins */
  V.load = function (gender, onProgress) {
    const name = V.voiceName(gender);
    if (session && current === name && !loading) return Promise.resolve();
    if (loading && loadingName === name) return loading;
    const p = (loading || Promise.resolve()).catch(() => { }).then(() => session && current === name ? undefined : loadVoice(name, onProgress));
    loadingName = name; loading = p;
    p.catch(() => { }).then(() => { if (loading === p) loading = null; });
    return p;
  };
  function loadVoice(name, onProgress) {
    return (async () => {
      /* progress over all files together: the voice is by far the largest */
      const share = { voice: 0.83, ort: 0.14, data: 0.03 }, done = { voice: 0, ort: 0, data: 0 };
      const prog = (p, w) => { done[w] = p; if (onProgress) onProgress(Math.min(0.99, done.voice * share.voice + done.ort * share.ort + done.data * share.data)); };
      if (!window.ort) await script(BASE + "ort.wasm.min.js");
      if (!window.createPiperPhonemize) await script(BASE + "piper_phonemize.js");
      ort = window.ort;
      const [ortWasm, wasm, data, cfg, model] = await Promise.all([
        file(BASE + "ort-wasm-simd.wasm", prog, "ort"), file(BASE + "piper_phonemize.wasm"), file(BASE + "piper_phonemize.data", prog, "data"),
        file(BASE + "voices/" + name + ".onnx.json"), file(BASE + "voices/" + name + ".onnx", prog, "voice"),
        file(BASE + "ort.wasm.min.js"), file(BASE + "piper_phonemize.js")]);   // the last two: only kept on the phone, for use without internet
      wasmBin = wasm; dataBin = data.buffer;
      config = JSON.parse(new TextDecoder().decode(cfg));
      ort.env.wasm.numThreads = 1;   // no cross-origin isolation on GitHub Pages
      ort.env.wasm.wasmPaths = { "ort-wasm-simd.wasm": URL.createObjectURL(new Blob([ortWasm], { type: "application/wasm" })) };
      session = await ort.InferenceSession.create(model, { executionProviders: ["wasm"] });
      current = name; pitch = PITCH[name] || 1;
      try { localStorage.setItem(FLAG, "1"); } catch (e) { }
      if (onProgress) onProgress(1);
    })();
  }

  /* ---------- text → sound numbers (espeak-ng) ---------- */
  function phonemeIds(text) {
    return new Promise((resolve, reject) => {
      let out = null;
      window.createPiperPhonemize({
        print: line => { try { const j = JSON.parse(line); if (j.phoneme_ids) out = (out || []).concat(j.phoneme_ids); } catch (e) { } },
        printErr: () => { },
        wasmBinary: wasmBin,
        getPreloadedPackage: () => dataBin,
        locateFile: f => BASE + f,
        noInitialRun: true
      }).then(m => {
        try { m.callMain(["-l", (config.espeak && config.espeak.voice) || "nl", "--input", JSON.stringify([{ text }]), "--espeak_data", "/espeak-ng-data"]); } catch (e) { }
        out && out.length ? resolve(out) : reject(new Error("phonemize"));
      }, reject);
    });
  }
  /** one piece of text → audio samples */
  async function synth(text, rate) {
    const ids = await phonemeIds(text), inf = config.inference || {};
    const feeds = {
      input: new ort.Tensor("int64", BigInt64Array.from(ids, BigInt), [1, ids.length]),
      input_lengths: new ort.Tensor("int64", BigInt64Array.from([BigInt(ids.length)]), [1]),
      scales: new ort.Tensor("float32", Float32Array.from([inf.noise_scale ?? 0.667, (inf.length_scale ?? 1) * pitch / (rate || 1), inf.noise_w ?? 0.8]), [3])
    };
    const res = await session.run(feeds);
    return res.output.data;
  }
  /* long texts in pieces at the end of sentences, so that the first one starts sooner */
  function pieces(text) {
    const out = String(text).replace(/\s+/g, " ").trim().match(/[^.!?…]+[.!?…]*["»”’)]*\s*/g) || [];
    return out.map(s => s.trim()).filter(Boolean);
  }

  /* ---------- playing ---------- */
  function audio() {
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; ctx = new AC(); }
    if (ctx.state === "suspended") ctx.resume().catch(() => { });
    return ctx;
  }
  function play(pcm, my) {
    return new Promise(resolve => {
      if (my !== token) return resolve();
      const c = audio(), buf = c.createBuffer(1, pcm.length, Math.round(config.audio.sample_rate * pitch));
      buf.copyToChannel(pcm instanceof Float32Array ? pcm : Float32Array.from(pcm), 0);
      const s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination);
      s.onended = () => { if (source === s) source = null; resolve(); };
      source = s; s.start();
    });
  }
  /* for the tests (tools/): the sound numbers and the audio of a text */
  V._phonemeIds = t => phonemeIds(t);
  V._synth = (t, r) => synth(t, r);
  /** phones allow sound only after a tap: the app calls this on every tap, so that the voice can also play after loading */
  V.unlock = () => { if (ctx || session) audio(); };
  V.stop = function () {
    token++;
    if (source) { try { source.stop(); } catch (e) { } source = null; }
  };
  /** reads the texts one after the other; the next piece is made while the one before is playing */
  V.speak = async function (texts, rate, cb) {
    cb = cb || {};
    V.stop();
    const my = token, list = [].concat(texts).flatMap(pieces);
    if (!list.length || !session) { if (cb.onend) cb.onend(); return; }
    audio();   // start the audio now, within the tap (phones allow sound only after a tap)
    try {
      let next = synth(list[0], rate), started = false;
      for (let i = 0; i < list.length; i++) {
        const pcm = await next;
        if (my !== token) return;
        next = i + 1 < list.length ? synth(list[i + 1], rate) : null;
        if (!started) { started = true; if (cb.onstart) cb.onstart(); }
        await play(pcm, my);
        if (my !== token) return;
      }
      if (cb.onend) cb.onend();
    } catch (e) {
      if (my === token && cb.onerror) cb.onerror(e);
    }
  };
})();
