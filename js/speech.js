/* Nederlands leren — speaking: microphone, recording and speech recognition ON THE DEVICE.
 * Nothing is sent anywhere: the recording stays in the memory of the phone, the recognition runs in the browser
 * (Vosk, vendor/vosk/, downloaded once from this site when the learner chooses so).
 *
 * NLSpeech.available()        → can this browser record at all?
 * NLSpeech.record({onLevel})  → { stop(), done: Promise<{pcm, rate, url}> }   (stops by itself after silence)
 * NLSpeech.asrInstalled()     → the learner downloaded the recognition before
 * NLSpeech.loadAsr(onProgress)→ Promise (download 46 MB once, then from the phone)
 * NLSpeech.recognize(pcm, rate, words) → Promise<{text, words:[{word, conf}]}>   words = what may be heard
 * NLSpeech.scoreSentence(target, result) / NLSpeech.scorePair(target, other, result)
 */
(function () {
  "use strict";
  const LIB = "vendor/vosk/vosk.js", MODEL = "vendor/vosk/model-nl.tar.gz", FLAG = "nederlandsleren.asr";
  const S = window.NLSpeech = {};
  let model = null, loading = null;

  S.available = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext));
  S.asrInstalled = () => { try { return localStorage.getItem(FLAG) === "1"; } catch (e) { return false; } };
  S.asrReady = () => !!model;
  S._model = () => model;   // for tools/asr_vocab.py

  /** a file of the speech recognition, kept in its own cache (also when the service worker does not handle this page yet) */
  async function cached(url) {
    const abs = new URL(url, location.href).href;
    if (!window.caches) return fetch(abs);
    const c = await caches.open("nl-asr-1"), hit = await c.match(abs);
    if (hit) return hit;
    const r = await fetch(abs);
    if (r.ok && r.status === 200) c.put(abs, r.clone()).catch(() => { });
    return r;
  }
  function loadScript(src) {
    return new Promise((res, rej) => {
      if (window.Vosk) return res();
      const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("script")); document.head.appendChild(s);
    });
  }
  /** the model file, read through the service worker (so it is kept on the phone), with progress 0…1 */
  async function fetchModel(onProgress) {
    const r = await cached(MODEL); if (!r.ok) throw new Error("model " + r.status);
    const total = +r.headers.get("content-length") || 40.5e6;
    if (!r.body || !r.body.getReader) { const b = await r.blob(); onProgress && onProgress(1); return b; }
    const rd = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onProgress && onProgress(Math.min(0.99, got / total)); }
    onProgress && onProgress(1);
    return new Blob(parts);
  }
  S.loadAsr = function (onProgress) {
    if (model) return Promise.resolve(model);
    if (loading) return loading;
    loading = (async () => {
      try { await (await cached(LIB)).blob(); } catch (e) { }
      await loadScript(LIB);
      const blob = await fetchModel(onProgress), url = URL.createObjectURL(blob);
      try { model = await window.Vosk.createModel(url, -2); }
      catch (e) { model = await window.Vosk.createModel(new URL(MODEL, location.href).href, -2); }   // fallback: let the worker download it
      finally { setTimeout(() => URL.revokeObjectURL(url), 60000); }
      try { localStorage.setItem(FLAG, "1"); } catch (e) { }
      return model;
    })();
    loading.catch(() => { loading = null; });
    return loading;
  };
  /** remove the downloaded recognition from the phone */
  S.removeAsr = async function () {
    try { localStorage.removeItem(FLAG); } catch (e) { }
    if (model) { try { model.terminate(); } catch (e) { } model = null; loading = null; }
    if (window.caches) { const ks = await caches.keys(); await Promise.all(ks.filter(k => k.startsWith("nl-asr")).map(k => caches.delete(k))); }
  };

  /* ---------- recording ---------- */
  function wavUrl(pcm, rate) {
    const n = pcm.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) { const x = Math.max(-1, Math.min(1, pcm[i])); v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true); }
    return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
  }
  /** records until the learner is quiet for a moment (or stop() is called); everything stays in memory */
  S.record = function (opts) {
    opts = opts || {};
    let stopFn = () => { }, stopped = false;
    const done = (async () => {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
      const AC = window.AudioContext || window.webkitAudioContext, ctx = new AC();
      if (ctx.state === "suspended") { try { await ctx.resume(); } catch (e) { } }
      const src = ctx.createMediaStreamSource(stream), proc = ctx.createScriptProcessor(4096, 1, 1), mute = ctx.createGain();
      mute.gain.value = 0; src.connect(proc); proc.connect(mute); mute.connect(ctx.destination);
      const chunks = [], rate = ctx.sampleRate, maxLen = (opts.max || 8) * rate;
      let len = 0, spoke = false, quiet = 0, noise = 0.01;
      return await new Promise(resolve => {
        const finish = () => {
          if (stopped) return; stopped = true;
          proc.disconnect(); src.disconnect(); stream.getTracks().forEach(t => t.stop()); try { ctx.close(); } catch (e) { }
          const pcm = new Float32Array(len); let o = 0; chunks.forEach(c => { pcm.set(c, o); o += c.length; });
          resolve({ pcm, rate, url: wavUrl(pcm, rate), spoke });
        };
        stopFn = finish;
        proc.onaudioprocess = e => {
          const d = new Float32Array(e.inputBuffer.getChannelData(0)); chunks.push(d); len += d.length;
          let sum = 0; for (let i = 0; i < d.length; i++) sum += d[i] * d[i];
          const rms = Math.sqrt(sum / d.length);
          if (!spoke && len < rate * 0.5) noise = Math.max(noise, rms * 0.9);   // the first half second: the noise of the room
          const loud = rms > Math.max(0.02, noise * 2.5);
          if (opts.onLevel) opts.onLevel(Math.min(1, rms * 8));
          if (loud) { spoke = true; quiet = 0; } else if (spoke) quiet += d.length;
          if ((spoke && quiet > rate * (opts.silence || 1.1)) || len > maxLen) finish();
        };
      });
    })();
    return { stop: () => stopFn(), done };
  };

  /* ---------- recognition ---------- */
  async function to16k(pcm, rate) {
    if (rate === 16000) return pcm;
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const n = Math.ceil(pcm.length * 16000 / rate), oc = new OAC(1, n, 16000), b = oc.createBuffer(1, pcm.length, rate);
    b.getChannelData(0).set(pcm); const s = oc.createBufferSource(); s.buffer = b; s.connect(oc.destination); s.start();
    return (await oc.startRendering()).getChannelData(0);
  }
  S.recognize = async function (pcm, rate, words) {
    const m = await S.loadAsr();
    const x = await to16k(pcm, rate), pad = new Float32Array(6400), all = new Float32Array(x.length + pad.length * 2);
    all.set(x, pad.length);
    return await new Promise(resolve => {
      const r = words && words.length ? new m.KaldiRecognizer(16000, JSON.stringify(words.concat(["[unk]"]))) : new m.KaldiRecognizer(16000);
      r.setWords(true);
      let done = false;
      const end = res => { if (done) return; done = true; try { r.remove(); } catch (e) { } resolve(res); };
      r.on("result", msg => { const res = msg.result || {}; end({ text: res.text || "", words: (res.result || []).map(w => ({ word: w.word, conf: w.conf })) }); });
      r.acceptWaveformFloat(all, 16000); r.retrieveFinalResult();
      setTimeout(() => end({ text: "", words: [] }), 15000);
    });
  };

  /* ---------- judging ---------- */
  const norm = s => String(s).toLowerCase().normalize("NFC").replace(/[’']/g, "'").replace(/[^\p{L}\p{N}' -]/gu, " ").replace(/\s+/g, " ").trim();
  S.tokens = s => norm(s).split(" ").filter(Boolean);
  /** every word of the sentence: ok (clearly heard), weak (heard, not sure) or miss; score 0…1 */
  S.scoreSentence = function (target, result, skip) {
    const t = S.tokens(target), h = result.words.filter(w => w.word !== "[unk]");
    const L = Array.from({ length: t.length + 1 }, () => new Array(h.length + 1).fill(0));
    for (let i = t.length - 1; i >= 0; i--) for (let j = h.length - 1; j >= 0; j--) L[i][j] = t[i] === h[j].word ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const out = []; let i = 0, j = 0;
    while (i < t.length) {
      if (j < h.length && t[i] === h[j].word) { out.push({ w: t[i], st: h[j].conf >= 0.75 ? "ok" : "weak", conf: h[j].conf }); i++; j++; }
      else if (j < h.length && L[i][j + 1] >= L[i + 1][j]) j++;
      else { out.push({ w: t[i], st: skip && skip.has(t[i]) ? "skip" : "miss" }); i++; }
    }
    const scored = out.filter(x => x.st !== "skip");
    const score = scored.length ? scored.reduce((n, x) => n + (x.st === "ok" ? 1 : x.st === "weak" ? 0.5 : 0), 0) / scored.length : 0;
    return { words: out, score };
  };
  /** a word of a pair (huis / hoes): "ok", "other" (the other word was heard) or "unclear" */
  S.scorePair = function (target, other, result) {
    const w = result.words.filter(x => x.word !== "[unk]");
    const best = w.length === 1 ? w[0] : null;
    if (best && best.word === norm(target) && best.conf >= 0.8) return "ok";
    if (best && other && best.word === norm(other) && best.conf >= 0.6) return "other";
    return "unclear";
  };
})();
