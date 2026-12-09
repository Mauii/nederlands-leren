/* Nederlands leren — study app for Dutch, A1 to C2 (vanilla JS, no build step).
 * The interface speaks the learner's language (js/i18n.js); everything Dutch can be listened to,
 * and every word in a Dutch sentence can be tapped for its translation. */
(function () {
  "use strict";
  const D = window.DUTCH, NL = window.NL, I = window.I18N;
  const $app = document.getElementById("app"), root = document.documentElement;
  const STORE_KEY = "nederlandsleren.v1";
  const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

  /* =====================================================================
   * Storage (this device; a copy in memory when the browser refuses)
   * ===================================================================== */
  const mem = {};
  const get = k => { try { const v = localStorage.getItem(k); return v != null ? v : (mem[k] || null); } catch (e) { return mem[k] || null; } };
  const put = (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) { } };
  const DEFAULT_SETTINGS = { ui: null, tr: "auto", currentLesson: 0, direction: "both", newPerDay: 15, accentStrict: false, autoSpeak: true, theme: "auto", cardMode: "flip", rate: 0.9, voice: "", accent: "zuid", gender: "f" };
  function normalize(p) {
    p = p && typeof p === "object" && !Array.isArray(p) ? p : {};
    p.cards = p.cards && typeof p.cards === "object" ? p.cards : {};
    p.days = Array.isArray(p.days) ? p.days : [];
    p.newLog = p.newLog || { day: 0, count: 0 };
    p.drills = p.drills || {};
    p.visits = p.visits || {};          // { lessonId: { w: 1, g: 1, t: 1, v: 1 } }
    p.act = p.act || { day: 0 };        // what was done today
    p.skills = p.skills || {};          // { l: listening, s: speaking, w: writing, b: understanding: [{ t, lv, ok }] }
    p.errlog = p.errlog || [];          // recent mistakes by kind: [{ c, t }]
    p.sounds = p.sounds || {};          // sound trainer: { ui: { ear, say } }
    p.settings = Object.assign({}, DEFAULT_SETTINGS, p.settings || {});
    if (p.settings.voice === "@device") p.settings.voice = "";
    if (!p.exams) {   // { A1: { best, last, passed, t, parts } } — before the tests existed, the level reached stays open
      p.exams = {};
      const c = (NL.lessons || []).find(l => l.id === +(p.settings.currentLesson || 0));
      p.levelOpen = c ? c.level : "A1";
    }
    return p;
  }
  let P = (() => { try { return normalize(JSON.parse(get(STORE_KEY) || "null")); } catch (e) { return normalize(null); } })();
  const save = () => put(STORE_KEY, JSON.stringify(P));
  const S = () => P.settings;
  const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  function logAct(k, n) { const t = today(); if (P.act.day !== t) P.act = { day: t }; P.act[k] = (P.act[k] || 0) + (n || 1); }
  function markStudied() { const d = today(); if (!P.days.includes(d)) { P.days.push(d); if (P.days.length > 400) P.days = P.days.slice(-400); } }
  function streak() { const set = new Set(P.days); let d = today(); if (!set.has(d)) d--; let n = 0; while (set.has(d)) { n++; d--; } return n; }

  /* =====================================================================
   * Languages of the interface
   * ===================================================================== */
  const LANG = c => I.langs.find(l => l.code === c);
  const ui = () => S().ui && LANG(S().ui) ? S().ui : "en";
  /** language of the translations: chosen, or the interface language (English when the interface is Dutch) */
  const trl = () => { const t = S().tr; if (t && t !== "auto" && t !== "nl" && LANG(t)) return t; return ui() === "nl" ? "en" : ui(); };
  const dirOf = c => (LANG(c) || {}).dir || "ltr";
  function T(k, v) {
    let s = (I.ui[ui()] || {})[k];
    if (s == null) s = I.ui.en[k];
    if (s == null) s = I.ui.nl[k];
    if (s == null) s = k;
    if (v) s = s.replace(/\{(\w+)\}/g, (m, x) => v[x] != null ? v[x] : m);
    return s;
  }
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const Th = (k, v) => esc(T(k, v));
  /** a translation {en, ar, …} in the chosen language, else English (marked EN) */
  function trHtml(t, cls) {
    t = t || {}; const c = trl();
    if (t[c]) return `<span class="tr ${cls || ""}" lang="${c}" dir="${dirOf(c)}">${esc(t[c])}</span>`;
    if (t.en) return `<span class="tr ${cls || ""}" lang="en" dir="ltr">${c !== "en" ? `<abbr class="fbk" title="English">EN</abbr> ` : ""}${esc(t.en)}</span>`;
    return "";
  }
  const trText = t => (t || {})[trl()] || (t || {}).en || "";
  /** Dutch text, not tappable (titles, names) */
  const nlw = s => `<bdi class="nlw" lang="nl" dir="ltr">${esc(s)}</bdi>`;
  /** Dutch text: every word can be tapped for its translation */
  const nlHtml = (s, cls) => `<span class="nl ${cls || ""}" lang="nl" dir="ltr">${D.tokens(s).map(t => t.w ? `<span class="w">${esc(t.s)}</span>` : esc(t.s)).join("")}</span>`;
  function applyLang() {
    const u = ui(), L = LANG(u);
    root.lang = u; root.dir = dirOf(u);
    document.querySelectorAll("[data-t]").forEach(el => { el.textContent = T(el.dataset.t); });
    document.querySelectorAll("[data-ta]").forEach(el => { el.setAttribute("aria-label", T(el.dataset.ta)); el.title = T(el.dataset.ta); });
    const lb = document.getElementById("langName"); if (lb) lb.textContent = L ? L.name : "";
  }
  function applyTheme() { const t = S().theme; if (t === "auto") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", t); }

  /* =====================================================================
   * Utilities
   * ===================================================================== */
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const lessons = () => NL.lessons;
  const lessonById = id => NL.lessons.find(l => l.id === +id);
  const maxLesson = () => Math.max(...NL.lessons.map(l => l.id));
  /* levels: A1 is open; the next level opens when the test of the level before is passed */
  const lvIdx = lv => LEVELS.indexOf(lv);
  const openIdx = () => Math.max(lvIdx(P.levelOpen || "A1"), 0, ...LEVELS.filter(lv => (P.exams[lv] || {}).passed).map(lv => lvIdx(lv) + 1));
  const levelOpen = lv => lvIdx(lv) <= openIdx();
  const lessonOpen = id => { const l = lessonById(id); return !!l && levelOpen(l.level); };
  const maxOpenLesson = () => Math.max(...NL.lessons.filter(l => levelOpen(l.level)).map(l => l.id));
  const lastOfLevel = L => !NL.lessons.some(l => l.level === L.level && l.id > L.id);
  const curLesson = () => { const c = S().currentLesson; return c == null || !lessonById(c) ? NL.lessons[0].id : Math.min(c, maxOpenLesson()); };
  const upTo = n => NL.lessons.filter(l => l.id <= n).map(l => l.id);
  const lname = L => L.id === 0 ? T("lesson.abc") : T("lesson") + " " + L.id;
  const lnum = L => L.id === 0 ? "abc" : L.id;
  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* =====================================================================
   * Speech: the Dutch voice of the phone or computer (text-to-speech). Nothing is recorded or sent anywhere.
   * Settings: accent "zuid" (Flemish voices: soft g, closer to Limburg) or "noord" (Holland),
   * gender "f" or "m", and optionally one particular voice ("voice").
   * ===================================================================== */
  let voices = [], allVoices = 0, voiceWarned = false, voiceDlgShown = false, ttsBroken = false, speakTimer = null;
  const hasTTS = "speechSynthesis" in window, bootT = Date.now();
  /* inside the Android app (js/native.js): Google's speech engine, with buttons that fix a missing voice */
  const NATIVE = window.NLNative || null;
  function loadVoices() {
    if (!hasTTS) return;
    const all = speechSynthesis.getVoices(); allVoices = all.length;
    voices = all.filter(v => /^nl([-_]|$)/i.test(v.lang));
  }
  if (hasTTS) { loadVoices(); speechSynthesis.onvoiceschanged = () => { loadVoices(); fillVoice(); if (NATIVE && (location.hash || "").startsWith("#/stem")) render(); if (NATIVE) nativeCheck(); }; }
  if (NATIVE) setTimeout(() => nativeCheck(), 1500);
  /* a browser does not say whether a voice is a man or a woman: the known Dutch voices of iPhone, Mac, Windows, Chrome */
  const FEMALE = /claire|ellen|colette|fenna|dena|hanna|lotte|google nederlands|female|vrouw|\+f\d/i;
  const MALE = /xander|frank|maarten|arnaud|\bmale\b|\bman\b|\+m\d/i;
  const genderOf = v => !v ? "" : FEMALE.test(v.name) ? "f" : MALE.test(v.name) ? "m" : "";
  const wantGender = () => S().gender === "m" ? "m" : "f";
  const southern = v => /be/i.test(v.lang);
  const namedVoice = () => voices.find(v => v.name === S().voice) || null;
  function pickVoice() {
    if (!voices.length) loadVoices();
    const s = S(), named = namedVoice(); if (named) return named;
    const g = wantGender(), south = s.accent !== "noord";
    const score = v => (genderOf(v) === g ? 0 : genderOf(v) ? 4 : 1.5) + (southern(v) === south ? 0 : 2) + (/natural|online|neural|premium|enhanced/i.test(v.name) ? 0 : 0.5);
    return voices.slice().sort((a, b) => score(a) - score(b))[0] || null;
  }
  /* words that voices often say wrong, and things that should not be read aloud */
  const LEX = [[/\bIND\b/g, "ie en dee"], [/\bIDW\b/g, "ie dee wee"], [/\bDUO\b/g, "Duo"], [/\bNARIC\b/g, "Naric"], [/\bNT2\b/gi, "en tee twee"], [/\bNT\b/g, "en tee"],
    [/\btv('s)?\b/gi, "teevee$1"], [/\bcv('s)?\b/gi, "seevee$1"], [/\bazc\b/gi, "aa zet see"], [/\b112\b/g, "één één twee"]];
  function ttsText(x) {
    let t = D.speakable(String(x || "").replace(/\(\s*[\d:.,\s–-]+\)/g, " "));
    LEX.forEach(([re, to]) => { t = t.replace(re, to); });
    t = t.replace(/\s+/g, " ").trim();
    /* a full stop at the end: the voice then says the whole word, with a normal tone */
    return t && !/[.!?…:]$/.test(t) ? t + "." : t;
  }
  function utter(text, rate) {
    const u = new SpeechSynthesisUtterance(text), v = pickVoice(), want = wantGender(), got = genderOf(v);
    u.lang = v ? v.lang : (S().accent === "noord" ? "nl-NL" : "nl-BE"); if (v) u.voice = v;
    u.rate = rate || S().rate || 0.9;
    /* no voice of the chosen kind on this phone: a lower (man) or higher (woman) version of the voice there is */
    u.pitch = namedVoice() || got === want ? 1 : want === "m" ? 0.75 : got === "m" ? 1.3 : 1;
    /* the phone says it cannot speak Dutch (no voice data): from now on the app asks to install a Dutch voice */
    u.onerror = e => { if (/language-unavailable|voice-unavailable|synthesis-unavailable/.test((e && e.error) || "") && !ttsBroken) { ttsBroken = true; fillVoice(); voiceProblem(); } };
    return u;
  }

  /* ---------- is there a Dutch voice? ----------
   * ok       a Dutch voice is on the phone
   * missing  the phone has voices, but no Dutch one: Dutch would be read with the voice of another language
   * unknown  the browser does not show its voices (it may still work: the learner listens and says yes or no)
   * bad      the learner heard no good Dutch, or the phone said it has no Dutch voice data
   * none     this browser cannot speak at all
   * A web page cannot install a voice itself: #/stem shows how, step by step, for the learner's device. */
  const voiceSig = () => { const v = pickVoice(); return v ? v.name + "|" + v.lang : "-"; };
  function voiceState() {
    if (NATIVE) {
      const s = NATIVE.state();
      if (s === "ok") { if (!voices.length) loadVoices(); return ttsBroken ? "bad" : "ok"; }
      return s === "starting" ? "unknown" : "missing";
    }
    if (!hasTTS) return "none";
    if (!voices.length) loadVoices();
    const t = S().voiceTest;
    if (ttsBroken || (t && t.ok === false && t.sig === voiceSig())) return "bad";
    if (voices.length) return "ok";
    /* not in the list, but the learner heard good Dutch (some phones do not list every voice): trust the learner */
    if (t && t.ok && t.sig === voiceSig()) return "ok";
    return allVoices ? "missing" : "unknown";
  }
  /* in the Android app the voice is Google's Dutch voice: no need to ask */
  const voiceConfirmed = () => { if (NATIVE) return true; const t = S().voiceTest; return !!(t && t.ok && t.sig === voiceSig()); };
  /* in a browser on Android: the Android app takes care of the voice by itself (released on GitHub) */
  const APK = "";   // the Android app is not released yet; when it is: "https://github.com/Mauii/nederlands-leren/releases/latest/download/nederlands-leren.apk"
  const androidWeb = () => !!APK && !NATIVE && /android/i.test(navigator.userAgent);
  const appOffer = () => `<div class="appoffer"><p>${Th("app.why")}</p><a class="btn primary" href="${APK}">📲 ${Th("app.get")}</a><p class="small muted">${Th("app.how")}</p></div>`;
  /* Android app: when Google's speech service is missing, say so right at the start (not only after tapping 🔊) */
  let nativeAsked = false;
  function nativeCheck() {
    if (!NATIVE || nativeAsked || !S().ui) return;
    const st = NATIVE.state(); if (st === "starting") return;
    nativeAsked = true;
    if (st === "noengine") voiceProblem();   // with the app's own voice: it simply takes over
  }
  /** Android app: what is missing, in the learner's language, with the one button that fixes it */
  function nativeFix() {
    const s = NATIVE.state(), store = s === "noengine";
    return `<p>${Th(store ? "native.noengine" : "native.nodata")}</p><button type="button" class="btn primary" data-native="${store ? "store" : "data"}">${store ? "📲 " + Th("native.store") : "⬇️ " + Th("native.download")}</button>`;
  }
  /** the card on the home page and in Settings: a warning, or (once) "do you hear good Dutch?" */
  function voiceCard(where) {
    if (useAppVoice()) return where === "set" ? `<p class="small" style="margin:8px 0 0">✓ ${Th("tts.using", { v: appvName() })}${appvState === "loading" ? " · " + Th("tts.loading", { p: Math.round(appvProgress * 100) }) : ""}</p>` : "";
    const st = voiceState();
    /* the voices of many browsers arrive a moment after the start: wait for them before asking */
    if (st === "unknown" && (NATIVE || Date.now() - bootT < 2000)) { if (!NATIVE) setTimeout(fillVoice, 2100 - (Date.now() - bootT)); return ""; }
    if (st === "ok" && voiceConfirmed()) return where === "set" ? `<p class="small" style="margin:8px 0 0">✓ ${Th("voice.ok", { v: (pickVoice() || {}).name || "✓" })}</p>` : "";
    if (NATIVE && st !== "ok") return `<div class="card voicewarn"><h2>🔇 ${Th("voice.title")}</h2>${nativeFix()}</div>`;
    if (st !== "ok" && st !== "unknown")
      return `<div class="card voicewarn"><h2>🔇 ${Th("voice.title")}</h2><p>${Th(st === "none" ? "voice.none" : st === "bad" ? "voice.bad" : "voice.banner")}</p>${androidWeb() ? appOffer() + `<a class="btn" href="#/stem">${Th("voice.fix")}</a>` : st === "none" ? "" : `<a class="btn primary" href="#/stem">${Th("voice.fix")}</a>`}</div>`;
    return `<div class="card voiceask"><h2>🔊 ${Th("voice.test")}</h2><p>${Th("voice.ask")}</p>${voiceButtons()}</div>`;
  }
  const voiceButtons = () => `<div class="row"><button type="button" class="btn" data-vtest>▶ ${Th("voice.play")}</button><button type="button" class="btn ok" data-vyes>✓ ${Th("voice.yes")}</button><button type="button" class="btn bad" data-vno>✗ ${Th("voice.no")}</button></div>`;
  function fillVoice() { const el = document.getElementById("voiceSlot"); if (el) el.innerHTML = voiceCard(el.dataset.where || "home"); }
  /** the test sentence: always spoken, also when the app would otherwise not speak (to hear what is wrong).
   * The phone does not start speaking within a few seconds? Then it is silent: say what to do (volume, restart). */
  let silentTimer = null;
  function speakTest(voiceName) {
    document.querySelectorAll(".vsilent").forEach(x => x.remove());
    clearTimeout(silentTimer);
    if (!voiceName && useAppVoice()) {
      if (APPV.isLoaded()) silentTimer = setTimeout(() => voiceSilent(), 6000);
      return appSpeak([ttsText("Hallo! Welkom. Ik leer Nederlands.")], S().rate, { onstart: () => clearTimeout(silentTimer) });
    }
    if (!hasTTS) return toast(T("toast.nospeech"));
    speechSynthesis.cancel(); clearTimeout(speakTimer);
    speakTimer = setTimeout(() => {
      const u = utter(ttsText("Hallo! Welkom. Ik leer Nederlands.")), one = voiceName && voices.find(x => x.name === voiceName);
      if (one) { u.voice = one; u.lang = one.lang; u.pitch = 1; }
      let started = false;
      u.onstart = () => { started = true; clearTimeout(silentTimer); };
      silentTimer = setTimeout(() => { if (!started) voiceSilent(); }, 4500);
      speechSynthesis.speak(u);
    }, 150);
  }
  function voiceSilent() {
    const html = `<p class="vsilent">🔇 ${Th("voice.silent")}</p>`, at = document.querySelector("[data-vtest]");
    const box = at && at.closest(".card");
    if (box) box.insertAdjacentHTML("beforeend", html); else toast(T("voice.silent"));
  }
  /** no Dutch voice: say so (the first time with a window and a button to the steps), and do not read Dutch with another language's voice */
  function voiceProblem() {
    if (APPV && (S().voiceSrc || "auto") !== "device") { appvLoad(); return; }   // the app's own voice takes over
    if (voiceDlgShown) { toast(T("toast.novoice")); return; }
    voiceDlgShown = true;
    let d = document.getElementById("voiceDlg");
    if (!d) { d = document.createElement("dialog"); d.id = "voiceDlg"; d.className = "dlg"; document.body.appendChild(d); }
    d.innerHTML = NATIVE ? `<h2>🔇 ${Th("voice.title")}</h2>${nativeFix().replace('class="btn primary"', 'class="btn primary" data-close')}<div class="row" style="margin-top:8px"><button type="button" class="btn" data-close>${Th("voice.later")}</button></div>`
      : androidWeb() ? `<h2>🔇 ${Th("voice.title")}</h2><p>${Th("voice.dlg")}</p>${appOffer()}<div class="row"><a class="btn" href="#/stem" data-close>${Th("voice.fix")}</a><button type="button" class="btn" data-close>${Th("voice.later")}</button></div>`
      : `<h2>🔇 ${Th("voice.title")}</h2><p>${Th("voice.dlg")}</p><div class="row"><a class="btn primary" href="#/stem" data-close>${Th("voice.fix")}</a><button type="button" class="btn" data-close>${Th("voice.later")}</button></div>`;
    d.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => { try { d.close(); } catch (e) { } }));
    if (d.showModal) { try { d.showModal(); return; } catch (e) { } }
    go("#/stem");
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-vtest], [data-vyes], [data-vno], [data-vrecheck], [data-vtry], [data-vuse], [data-native]"); if (!b) return;
    /* Android app: open the Play Store or Google's voice download; back in the app, the engine starts again by itself */
    if (b.hasAttribute("data-native")) { const k = b.dataset.native; ttsBroken = false; voiceDlgShown = false; if (k === "store") NATIVE.openStore(); else if (k === "data") NATIVE.installData(); else NATIVE.openSettings(); return; }
    if (b.hasAttribute("data-vtest")) speakTest();
    else if (b.hasAttribute("data-vtry")) speakTest(b.getAttribute("data-vtry"));
    else if (b.hasAttribute("data-vuse")) { S().voice = b.getAttribute("data-vuse"); delete S().voiceTest; ttsBroken = false; save(); toast(T("voice.used")); render(); }
    else if (b.hasAttribute("data-vyes")) { S().voiceTest = { ok: true, sig: voiceSig(), t: Date.now() }; ttsBroken = false; save(); toast(T("voice.thanks")); render(); }
    else if (b.hasAttribute("data-vno")) { S().voiceTest = { ok: false, sig: voiceSig(), t: Date.now() }; save(); go("#/stem"); }
    /* check again: forget the old answer, so that the app asks again after the restart */
    else { if (hasTTS) speechSynthesis.cancel(); delete S().voiceTest; save(); ttsBroken = false; location.reload(); }
  });
  /** what the settings page says about the voice: missing voice, no man/woman voice, no southern voice */
  function voiceNotes() {
    if (!hasTTS) return [T("toast.nospeech")];
    const v = pickVoice(); if (!v) return [T("set.novoice")];
    if (namedVoice()) return [];
    const out = [], g = genderOf(v), want = wantGender();
    if (want === "m" && g !== "m") out.push(T("voice.nomale"));
    if (want === "f" && g === "m") out.push(T("voice.nofemale"));
    if (S().accent !== "noord" && !southern(v)) out.push(T("voice.nosouth"));
    return out;
  }
  /* ---------- the app's own Dutch voice (js/voice.js) ----------
   * Used by itself when the phone has no working Dutch voice (or when chosen in Settings): nothing to install or set.
   * Downloaded once (about 76 MB) and kept on the phone: by itself on wifi, after a question on mobile data. */
  const APPV = window.NLVoice && window.NLVoice.supported() ? window.NLVoice : null;
  let appvState = "", appvProgress = 0, appvPending = null, appvAsked = false;
  function deviceVoiceBad() { const st = voiceState(); return st === "missing" || st === "bad" || st === "none" || ttsBroken; }
  function useAppVoice() {
    if (!APPV) return false;
    const src = S().voiceSrc || "auto";
    return src === "app" || (src === "auto" && deviceVoiceBad());
  }
  const appvName = () => ({ f: "Nathalie", m: "RDH" })[wantGender()];
  const cellular = () => { const c = navigator.connection; return !!(c && (c.saveData || c.type === "cellular")); };
  /** load the app's voice (from the phone when it was downloaded before), then say what was waiting */
  function appvLoad(asked) {
    if (!APPV || appvState === "loading") return;
    if (APPV.isLoaded() && APPV.current() === APPV.voiceName(wantGender())) { appvState = "ready"; return appvFlush(); }
    if (!APPV.loaded() && cellular() && !asked) { if (!appvAsked) appvAsk(); return; }   // mobile data: ask first
    appvState = "loading"; appvProgress = 0; appvBar();
    APPV.load(wantGender(), p => { appvProgress = p; appvBar(); }).then(() => {
      appvState = "ready"; appvBar();
      if (APPV.current() !== APPV.voiceName(wantGender())) return appvLoad(true);   // the other voice (man/woman) was chosen meanwhile
      fillVoice(); appvFlush();
      if ((location.hash || "").startsWith("#/stem")) render();
    }, () => { appvState = "error"; appvBar(); toast(T("tts.error")); });
  }
  function appvFlush() { if (appvPending) { const [l, r, cb] = appvPending; appvPending = null; APPV.speak(l, r, cb); } }
  /** a small bar at the bottom while the voice loads */
  function appvBar() {
    let el = document.getElementById("ttsBar");
    if (appvState !== "loading") { if (el) el.remove(); return; }
    if (!el) { el = document.createElement("div"); el.id = "ttsBar"; el.className = "ttsbar"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    const pc = Math.round(appvProgress * 100);
    el.innerHTML = `<span>🔊 ${Th("tts.loading", { p: pc })}</span><span class="progress"><span style="width:${pc}%"></span></span>`;
  }
  /** mobile data: ask once before downloading */
  function appvAsk() {
    appvAsked = true;
    let d = document.getElementById("voiceDlg");
    if (!d) { d = document.createElement("dialog"); d.id = "voiceDlg"; d.className = "dlg"; document.body.appendChild(d); }
    d.innerHTML = `<h2>🔊 ${Th("voice.title")}</h2><p>${Th("tts.ask", { mb: APPV.SIZE_MB })}</p><div class="row"><button type="button" class="btn primary" data-appv>⬇️ ${Th("tts.load")}</button><button type="button" class="btn" data-close>${Th("voice.later")}</button></div>`;
    d.querySelector("[data-appv]").addEventListener("click", () => { try { d.close(); } catch (e) { } appvLoad(true); });
    d.querySelector("[data-close]").addEventListener("click", () => { try { d.close(); } catch (e) { } });
    if (d.showModal) { try { d.showModal(); } catch (e) { } }
  }
  /* words the app's own voice says wrong, written the way they sound (data/tts-fixes.js) */
  const FIXES = Object.entries(window.TTS_FIX || {}).map(([w, to]) => [new RegExp("(^|[^\\p{L}])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}])", "giu"), to]);
  const fixText = t => FIXES.reduce((x, [re, to]) => x.replace(re, (m, pre) => pre + to), t);
  function appSpeak(list, rate, cb) {
    const job = [list.map(fixText), rate || S().rate || 0.9, cb || {}];
    if (APPV.isLoaded() && APPV.current() === APPV.voiceName(wantGender())) { appvPending = null; return APPV.speak(...job); }
    appvPending = job; appvLoad();
  }
  if (APPV) {
    /* phones allow sound only after a tap */
    ["pointerdown", "keydown"].forEach(t => document.addEventListener(t, () => APPV.unlock(), { passive: true }));
    /* needed on this phone? load it already (from the phone, or on wifi from the internet) */
    setTimeout(() => { if (S().ui && useAppVoice()) appvLoad(); }, 2600);
  }

  function speakAll(list, rate) {
    list = list.map(ttsText).filter(Boolean);
    if (useAppVoice()) { if (hasTTS) speechSynthesis.cancel(); if (list.length) appSpeak(list, rate); return; }
    if (APPV) APPV.stop();
    if (!hasTTS) { if (!voiceWarned) { voiceWarned = true; toast(T("toast.nospeech")); } return; }
    /* no Dutch voice in the list, or the phone said it cannot speak Dutch: do not read Dutch with another voice.
       (When the learner answered "no", the app keeps speaking: the home page shows how to install a voice.) */
    if (voiceState() === "missing" || ttsBroken) { if (list.length) voiceProblem(); return; }
    const busy = speechSynthesis.speaking || speechSynthesis.pending;
    speechSynthesis.cancel(); clearTimeout(speakTimer);
    if (!list.length) return;
    /* some phones cut off the start of a word right after "cancel": wait a moment */
    const go = () => list.forEach(x => speechSynthesis.speak(utter(x, rate)));
    if (busy) speakTimer = setTimeout(go, 150); else go();
  }
  const speak = (text, rate) => speakAll([text], rate);
  /* listening exercises: a little slower, with a button for very slow */
  const LISTEN = () => Math.min(S().rate || 0.9, 0.85), SLOW = 0.6;
  /** a word letter by letter: the letters themselves (a voice says "B" as "bee"), ij as "lange ij" */
  function spellText(w) {
    const out = [], x = D.bare(w).toLowerCase();
    for (let i = 0; i < x.length; i++) {
      if (x.slice(i, i + 2) === "ij") { out.push("lange ij"); i++; continue; }
      const c = x[i], base = c.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (/\s/.test(c)) out.push("…"); else if (/[\p{L}\d]/u.test(base)) out.push(base.toUpperCase());
    }
    return out.join(", ");
  }
  const slowBtn = g => `<button type="button" class="speak sm" data-say="${esc(g)}" data-rate="${SLOW}" aria-label="🐢 ${Th("btn.slow")}" title="${Th("btn.slow")}">🐢</button>`;
  const spellBtn = g => `<button type="button" class="speak sm" data-spell="${esc(g)}" aria-label="🔤 ${Th("btn.spell")}" title="${Th("btn.spell")}">🔤</button>`;
  const sayBtn = (g, small) => `<button type="button" class="speak${small ? " sm" : ""}" data-say="${esc(g)}" aria-label="🔊 ${esc(g)}" title="🔊">🔊</button>`;
  document.addEventListener("mousedown", e => { if (e.target.closest("#flash [data-say], .kbd")) e.preventDefault(); });   // keep the cursor in the answer box

  /* =====================================================================
   * Tap a Dutch word: its translation in a small window
   * ===================================================================== */
  let IDX = null;
  function index() {
    if (IDX) return IDX;
    IDX = new Map();
    const add = (form, it, rank) => { const k = D.loose(form); if (!k || /\s/.test(k)) return; const c = IDX.get(k); if (!c || rank < c.rank) IDX.set(k, { it, rank }); };
    const all = vocabFor(NL.lessons.map(l => l.id)), verbIt = {};
    all.forEach(it => String(it.g).replace(/\s*\((BE|NL)\)/g, "").split(" / ").forEach(p => {
      const b = D.bare(p.trim());
      add(b, it, 0);
      if (it.pl) add(it.pl, it, 1);
      if (/^to /.test(it.t.en || "")) { if (!verbIt[b]) verbIt[b] = it; D.regularForms(b).forEach(f => add(f, it, 2)); }
      else if (!/\s/.test(b) && b.length > 2 && !/^(de|het) /.test(p.trim())) D.adjForms(b).forEach(f => add(f, it, 3));   // geen 'zee' uit 'ze'
      if (/\s/.test(b)) b.split(/\s+/).forEach(w => { w = w.replace(/[^\p{L}'-]/gu, ""); if (w.length >= 4) add(w, it, 6.5); });   // een beetje → beetje (een los woord uit de woordenlijst gaat voor)
    }));
    NL.verbs.forEach(v => { const it = verbIt[v.v] || verbIt[v.pre + v.base]; if (it) D.verbForms(v).forEach(f => add(f, it, 1)); });
    NL.gloss.forEach(it => {
      const parts = String(it.g).split(" / ").map(p => D.bare(p.trim()));
      parts.forEach(p => add(p, it, 6)); if (it.pl) add(it.pl, it, 6);
      if (/^to /.test(it.t.en || "")) parts.forEach(p => D.regularForms(p).forEach(f => add(f, it, 7)));
      else if (!/\s/.test(D.bare(it.g)) && !it.pl && !/^(de|het) /.test(it.g)) D.adjForms(D.bare(it.g)).forEach(f => add(f, it, 7));
    });
    // voornaamwoordelijke bijwoorden: ervan, daarmee, waarover, hiervoor …
    const gl = w => (IDX.get(w) || {}).it;
    ["er", "daar", "waar", "hier"].forEach(a => { const A = gl(a); if (!A) return;
      [["aan"], ["achter"], ["bij"], ["door"], ["in"], ["mee", "met"], ["na"], ["naar"], ["naast"], ["om"], ["onder"], ["op"], ["over"], ["tegen"], ["tussen"], ["uit"], ["van"], ["voor"], ["toe", "tot"], ["zonder"]].forEach(([f, b]) => {
        const P = gl(b || f); if (!P) return; const t = {};
        NL.TR.forEach(c => { const x = P.t[c] || P.t.en, y = A.t[c] || A.t.en; if (x && y) t[c] = x + " + " + y; });
        add(a + f, { g: a + " + " + (b || f), t }, 8);
      });
    });
    // numbers: tweeëntwintig → 22
    const num = n => { const t = {}; NL.TR.forEach(c => t[c] = n.toLocaleString("en").replace(/,/g, " ")); return { g: D.number(n), t }; };
    for (let n = 0; n <= 100; n++) add(D.number(n), num(n), 4);
    [200, 300, 400, 500, 600, 700, 800, 900, 1000, 2000, 3000, 5000, 10000, 100000, 1000000].forEach(n => add(D.number(n).replace(/ /g, ""), num(n), 4));
    /* rangtelwoorden: eerste, tweede, derde … honderdste */
    const ord = n => n === 1 ? "eerste" : n === 3 ? "derde" : n === 8 ? "achtste" : D.number(n).replace(/ /g, "") + (n < 20 ? "de" : "ste");
    const en = n => n + ((n % 100 > 10 && n % 100 < 14) ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
    [...Array(40).keys()].slice(1).concat([50, 100, 1000]).forEach(n => { const t = {}; NL.TR.forEach(c => t[c] = c === "en" ? en(n) : n + "."); add(ord(n), { g: ord(n), t }, 4); });
    return IDX;
  }
  function lookup(w) {
    const ix = index(); let k = D.loose(w).replace(/^['’]+|['’]+$/g, "");
    let h = ix.get(k);
    if (!h && /['’]s$/.test(k)) h = ix.get(k.replace(/['’]s$/, ""));
    if (!h) for (const b of D.dimBases(k)) { h = ix.get(b) || ix.get(b.replace(/(.)\1$/, "$1")); if (h) break; }
    if (!h && /s$/.test(k)) h = ix.get(k.slice(0, -1));
    /* deelwoord als bijvoeglijk naamwoord: de gevraagde documenten, het ingevulde formulier */
    if (!h && /^(ge|be|ver|ont|her|er|on|over|onder|.*ge).*[dt]e$/.test(k)) { const b = ix.get(k.slice(0, -1)); if (b && (b.rank <= 1 || /^to /.test((b.it.t || {}).en || ""))) h = b; }
    return h ? h.it : compound(k);
  }
  /* samenstellingen: buikpijn = buik + pijn, telefoonnummer = telefoon + nummer */
  const NOHEAD = new Set(["ver", "ont", "her", "mis", "aan", "bij"]);
  function compound(k) {
    const ix = index(), get = w => { const h = ix.get(w); return h ? h.it : null; };
    for (let i = k.length - 3; i >= 3; i--) {
      const tail = get(k.slice(i)); if (!tail) continue;
      let hd = k.slice(0, i), head = NOHEAD.has(hd) ? null : get(hd);
      if (!head && /s$/.test(hd) && hd.length > 3) head = get(hd.slice(0, -1));
      if (!head && /en?$/.test(hd)) head = get(hd.replace(/en?$/, "")) || get(hd.replace(/e$/, ""));
      if (!head) continue;
      const t = {};
      Object.keys(Object.assign({}, head.t, tail.t)).forEach(c => { const a = head.t[c] || head.t.en, b = tail.t[c] || tail.t.en; if (a && b) t[c] = a + " + " + b; });
      return { g: D.bare(head.g) + " + " + D.bare(tail.g), t, e: tail.e };
    }
    return null;
  }
  const POP = document.createElement("div"); POP.className = "pop"; POP.hidden = true; POP.setAttribute("role", "dialog"); document.body.appendChild(POP);
  function hidePop() { POP.hidden = true; }
  function showPop(el) {
    const w = el.textContent, it = lookup(w);
    POP.innerHTML = `<div class="row"><b class="nlw big" lang="nl" dir="ltr">${esc(w)}</b>${sayBtn(w)}<span class="spacer"></span><button type="button" class="iconbtn" data-popx aria-label="${Th("btn.close")}">✕</button></div>` +
      (it ? `${D.loose(D.bare(it.g)) !== D.loose(w) ? `<div class="small muted" lang="nl" dir="ltr">→ ${esc(it.g)}</div>` : ""}<div class="poptr">${it.e ? `<span class="emo">${it.e}</span> ` : ""}${trHtml(it.t)}</div>`
        : `<div class="small muted">${Th("pop.none")}</div>`);
    POP.hidden = false;
    const r = el.getBoundingClientRect(), pw = Math.min(320, innerWidth - 16);
    POP.style.width = pw + "px";
    POP.style.left = Math.max(8, Math.min(innerWidth - pw - 8, r.left + r.width / 2 - pw / 2)) + "px";
    const h = POP.offsetHeight, below = r.bottom + 8;
    POP.style.top = (below + h < innerHeight - 76 ? below : Math.max(8, r.top - h - 8)) + "px";
    speak(w);
  }
  document.addEventListener("click", e => {
    if (e.target.closest("[data-popx]")) { hidePop(); return; }
    const say = e.target.closest("[data-say]");
    if (say) { e.preventDefault(); speak(say.getAttribute("data-say"), +say.dataset.rate || undefined); return; }
    const sp = e.target.closest("[data-spell]");
    if (sp) { e.preventDefault(); speak(spellText(sp.dataset.spell), SLOW); return; }
    if (e.target.closest(".pop")) return;
    const w = e.target.closest(".nl .w");
    if (w && !e.target.closest(".hide-nl .dline .nl:not(.shown)")) { e.preventDefault(); showPop(w); return; }
    hidePop();
  });
  window.addEventListener("scroll", () => { if (!POP.hidden) hidePop(); }, { passive: true });
  document.addEventListener("keydown", e => { if (e.key === "Escape") hidePop(); });

  /* =====================================================================
   * On-screen keyboard with Latin letters (for phones without one)
   * ===================================================================== */
  const KB = document.getElementById("kbd");
  let kbTarget = null, kbCaps = false;
  const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "éëèï'-"].map((x, i) => x.split("").concat(i === 2 ? ["⌫"] : []));
  function renderKb() {
    KB.innerHTML = ROWS.map(r => `<div class="krow">${r.map(k => `<button type="button" data-k="${esc(k)}">${esc(kbCaps && /\p{Ll}/u.test(k) ? k.toUpperCase() : k)}</button>`).join("")}</div>`).join("") +
      `<div class="krow"><button type="button" class="wide${kbCaps ? " on" : ""}" data-k="caps">⇧</button><button type="button" class="wide space" data-k=" ">␣</button><button type="button" class="wide" data-k="close">✕</button><button type="button" class="wide ok" data-k="enter">✓</button></div>`;
  }
  function insertText(t) {
    if (!kbTarget) return;
    const el = kbTarget, s = el.selectionStart ?? el.value.length, e = el.selectionEnd ?? el.value.length;
    el.value = el.value.slice(0, s) + t + el.value.slice(e);
    el.selectionStart = el.selectionEnd = s + t.length;
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }
  KB.addEventListener("pointerdown", e => { if (e.target.closest("button")) e.preventDefault(); });
  KB.addEventListener("click", e => {
    const b = e.target.closest("button[data-k]"); if (!b) return;
    const k = b.dataset.k;
    if (k === "close") return toggleKb(false);
    if (k === "caps") { kbCaps = !kbCaps; return renderKb(); }
    if (k === "⌫") {
      if (!kbTarget) return; const el = kbTarget, s = el.selectionStart, e2 = el.selectionEnd;
      if (s !== e2) { el.value = el.value.slice(0, s) + el.value.slice(e2); el.selectionStart = el.selectionEnd = s; }
      else if (s > 0) { el.value = el.value.slice(0, s - 1) + el.value.slice(s); el.selectionStart = el.selectionEnd = s - 1; }
      el.dispatchEvent(new Event("input", { bubbles: true })); return;
    }
    if (k === "enter") { if (kbTarget) kbTarget.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); return; }
    insertText(kbCaps ? k.toUpperCase() : k);
    if (kbCaps) { kbCaps = false; renderKb(); }
  });
  function toggleKb(on) {
    const show = on == null ? KB.hidden : on;
    KB.hidden = !show; document.body.classList.toggle("kbd-open", show);
    document.querySelectorAll("input[data-nlin]").forEach(i => { if (show) i.setAttribute("inputmode", "none"); else i.removeAttribute("inputmode"); });
    if (show) { renderKb(); if (kbTarget) kbTarget.focus({ preventScroll: true }); }
  }
  document.addEventListener("focusin", e => { if (e.target.matches("input[data-nlin]")) kbTarget = e.target; });
  document.addEventListener("click", e => {
    if (!e.target.closest("[data-kb]")) return;
    e.preventDefault();
    const inp = document.querySelector("input[data-nlin]");
    if (!kbTarget || !document.body.contains(kbTarget)) kbTarget = inp;
    toggleKb();
  });
  const kbBtn = () => `<button type="button" class="btn sm ghost" data-kb title="${Th("kb.title")}">⌨ abc</button>`;
  const nlInput = (id, ph, extra) => `<input class="answer" id="${id}" data-nlin lang="nl" dir="ltr" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${esc(ph)}" ${extra || ""}>`;

  /* =====================================================================
   * Words and spaced repetition
   * card id = lesson|headword|nt (Dutch → translation) or tn (translation → Dutch)
   * ===================================================================== */
  function vocabFor(ids) {
    const out = [];
    ids.forEach(id => {
      const l = lessonById(id); if (!l) return;
      (l.vocab || []).forEach(c => c.items.forEach(it => { if (it.g && it.t.en) out.push(Object.assign({ l: l.id, cat: c.cat, key: l.id + "|" + it.g }, it)); }));
    });
    return out;
  }
  const INTERVALS = [0, 1, 2, 4, 8, 16, 32, 64, 120];
  const cardState = id => P.cards[id];
  function grade(id, g) {   // 0 again, 1 hard, 2 good, 3 easy
    const t = today(), isNew = !P.cards[id];
    const c = P.cards[id] || { b: 0, d: t, r: 0, w: 0 };
    if (isNew) { if (P.newLog.day !== t) P.newLog = { day: t, count: 0 }; P.newLog.count++; }
    if (g === 0) { c.b = Math.max(0, c.b - 2); c.d = t; c.w++; }
    else if (g === 1) { c.b = Math.max(1, c.b); c.d = t + 1; c.r++; }
    else if (g === 2) { c.b = Math.min(INTERVALS.length - 1, c.b + 1); c.d = t + INTERVALS[c.b]; c.r++; }
    else { c.b = Math.min(INTERVALS.length - 1, c.b + (isNew ? 3 : 2)); c.d = t + INTERVALS[c.b]; c.r++; }
    c.t = Date.now();
    P.cards[id] = c; markStudied(); logAct("cards"); save();
  }
  /* "geleerd" = answered right at least once (Dutch → translation); "gekend" = box 3 or higher (right on several days) */
  const isLearned = c => c && c.r > 0;
  const isKnown = c => c && c.b >= 3;
  function newLeftToday() { const t = today(), used = P.newLog.day === t ? P.newLog.count : 0; return Math.max(0, S().newPerDay - used); }
  const dirs = () => S().direction === "both" ? ["nt", "tn"] : [S().direction];
  function buildDeck(ids, opts) {
    opts = opts || {};
    const t = today(), due = [], fresh = [];
    vocabFor(ids).forEach(it => dirs().forEach(d => {
      const id = it.key + "|" + d, c = cardState(id);
      if (!c) fresh.push({ it, d, id });
      else if (c.d <= t || opts.all) due.push({ it, d, id, c });
    }));
    // new cards: whole words; first all Dutch → translation, then the same words the other way, mixed
    const cap = opts.noNew ? 0 : opts.unlimitedNew ? Math.max(30, newLeftToday()) : newLeftToday();
    const words = [], byKey = {};
    fresh.forEach(f => { if (!byKey[f.it.key]) { byKey[f.it.key] = []; words.push(f.it.key); } byKey[f.it.key].push(f); });
    const chosen = [];
    for (const k of words) { if (chosen.length + byKey[k].length > cap) break; chosen.push(...byKey[k]); }
    const fresh2 = chosen.filter(c => c.d === "nt").concat(shuffle(chosen.filter(c => c.d === "tn")));
    return shuffle(due).slice(0, opts.max || 120).concat(fresh2);
  }
  function dueCount(ids) { const t = today(); let n = 0; vocabFor(ids).forEach(it => dirs().forEach(d => { const c = cardState(it.key + "|" + d); if (c && c.d <= t) n++; })); return n; }
  function newCount(ids) { return Math.min(newLeftToday(), vocabFor(ids).reduce((n, it) => n + dirs().filter(d => !P.cards[it.key + "|" + d]).length, 0)); }
  function lessonStats(id) {
    const items = vocabFor([id]); let seen = 0, learned = 0, known = 0;
    items.forEach(it => { const c = cardState(it.key + "|nt"); if (c) { seen++; if (isLearned(c)) learned++; if (isKnown(c)) known++; } });
    return { total: items.length, seen, learned, known };
  }
  function totals() {
    let learned = 0, known = 0;
    for (const k in P.cards) if (k.endsWith("|nt")) { const c = P.cards[k]; if (isLearned(c)) learned++; if (isKnown(c)) known++; }
    return { learned, known };
  }

  /* =====================================================================
   * Router (inside a frame the address cannot change, so the route is kept in memory there)
   * ===================================================================== */
  const routes = [];
  const route = (re, fn) => routes.push([re, fn]);
  let leaveHook = null;
  const EMBED = (() => { try { return window.top !== window.self; } catch (e) { return true; } })();
  let ROUTE = location.hash.startsWith("#/") ? location.hash.slice(1) : "/";
  const HIST = [];
  function render() {
    if (leaveHook) { try { leaveHook(); } catch (e) { } leaveHook = null; }
    toggleKb(false); hidePop(); applyLang();
    let h = decodeURIComponent(EMBED ? ROUTE : location.hash.replace(/^#/, "")) || "/";
    if (!S().ui && !h.startsWith("/taal")) h = "/taal";
    root.classList.toggle("first", !S().ui);
    const [path, qs] = h.split("?"), q = Object.fromEntries(new URLSearchParams(qs || ""));
    $app.className = "";
    for (const [re, fn] of routes) {
      const m = path.match(re);
      if (m) {
        const seg = path.split("/")[1] || "home", nav = { les: "lessen", oefen: "oefenen", taal: "instellingen" }[seg] || seg;
        document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === nav));
        fn(m, q); fillInstall(); fillVoice(); window.scrollTo(0, 0); if (tour) { tour.key = ""; placeTour(); } return;
      }
    }
    $app.innerHTML = `<div class="empty">404 · <a href="#/">${Th("nav.home")}</a></div>`;
  }
  /* a new version of the app arrived while it was open: use it at the next page change (the progress is saved already) */
  let appUpdated = false;
  window.addEventListener("hashchange", () => { if (EMBED) return; if (appUpdated) return location.reload(); render(); });
  const go = h => {
    if (EMBED) { const r = h.replace(/^#/, "") || "/"; if (r !== ROUTE) HIST.push(ROUTE); ROUTE = r; render(); }
    else if (location.hash === h) render(); else location.hash = h;
  };
  document.addEventListener("click", e => {
    if (!EMBED || e.defaultPrevented) return;
    const a = e.target.closest('a[href^="#/"]'); if (!a) return;
    e.preventDefault(); go(a.getAttribute("href"));
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-back]"); if (!b) return;
    if (EMBED) { ROUTE = HIST.pop() || b.dataset.back; render(); }
    else if (history.length > 1) history.back(); else go(b.dataset.back);
  });

  /* =====================================================================
   * Choosing the language of the app
   * ===================================================================== */
  route(/^\/taal$/, () => {
    $app.innerHTML = `<div class="center pickhead"><div class="globe" aria-hidden="true">🌐</div><h1>${esc(I.pick)}</h1></div>
      <div class="langgrid">${I.langs.map(l => `<button type="button" class="langtile" data-ui="${l.code}"><span class="mk" lang="${l.code}">${esc(l.mark)}</span><span class="tx"><b lang="${l.code}" dir="${l.dir}">${esc(l.name)}</b><span class="muted small" lang="nl" dir="ltr">${esc(l.nl)}</span></span>${l.code === S().ui ? `<span class="badge ok">✓</span>` : `<span class="go" aria-hidden="true">›</span>`}</button>`).join("")}</div>`;
    document.querySelectorAll("[data-ui]").forEach(b => b.onclick = () => {
      const first = !S().ui;
      S().ui = b.dataset.ui; save(); applyLang();
      go(first ? "#/" : "#/instellingen");
      if (first) startTour();
      if (NATIVE) setTimeout(nativeCheck, 800);   // Android app without Google's speech service: say so in the chosen language
    });
  });

  /* =====================================================================
   * Home: today's plan
   * ===================================================================== */
  const stepList = (steps, numbered) => `<ol class="steps${numbered ? "" : " plain"}">${steps.map(s => `<li class="${s.ok ? "done" : ""}${s.later ? " later" : ""}">
      <span class="mark" aria-hidden="true">${s.ok ? "✓" : ""}</span>
      <div class="body"><b>${esc(s.t)}</b><div class="small muted">${esc(s.d)}</div>${s.pct != null && !s.ok ? `<div class="progress" style="margin-top:6px"><span style="width:${Math.round(Math.min(1, s.pct) * 100)}%"></span></div>` : ""}</div>
      ${s.href ? `<a class="btn sm ${s.ok ? "" : "primary"}" href="${s.href}">${s.ok ? Th("btn.again") : Th("btn.start")}</a>` : ""}</li>`).join("")}</ol>`;
  function lessonSteps(L) {
    const st = lessonStats(L.id), v = P.visits[L.id] || {}, d = P.drills[L.id], hasVerbs = NL.verbs.some(x => x.l === L.id);
    const pl = st.total ? st.learned / st.total : 1, pk = st.total ? st.known / st.total : 1;
    const steps = [
      { t: T("step.w"), d: T("step.w.d"), ok: !!v.w, href: `#/les/${L.id}/woorden` },
      { t: T("step.c"), d: T("step.c.d", { a: st.learned, b: st.total }), ok: pl >= 0.8, href: `#/kaarten/sessie?l=${L.id}`, pct: pl }
    ];
    if ((L.grammar || []).length) steps.push({ t: T("step.g"), d: T("step.g.d"), ok: !!v.g, href: `#/les/${L.id}/grammatica` });
    if ((L.dialogues || []).length) steps.push({ t: T("step.t"), d: T("step.t.d"), ok: !!v.t, href: `#/les/${L.id}/teksten` });
    if ((L.drills || []).length) steps.push({ t: T("step.o"), d: d ? T("step.o.best", { n: d.best }) : T("step.o.d"), ok: d && d.best >= 80, href: `#/oefen/les/${L.id}`, pct: d ? d.best / 100 : 0 });
    if (hasVerbs) steps.push({ t: T("step.v"), d: T("step.v.d"), ok: !!v.v, href: `#/oefenen/werkwoorden/sessie?only=${L.id}` });
    steps.push({ t: T("step.k"), d: T("step.k.d", { a: st.known, b: st.total }), ok: pk >= 0.6, href: `#/kaarten/sessie?l=${L.id}`, pct: pk });
    return steps;
  }
  function todaySteps() {
    const cl = curLesson(), ids = upTo(cl), L = lessonById(cl), act = P.act.day === today() ? P.act : {};
    const due = dueCount(ids), fresh = vocabFor(ids).reduce((n, it) => n + dirs().filter(d => !P.cards[it.key + "|" + d]).length, 0), nw = Math.min(newLeftToday(), fresh);
    const next = lessonSteps(L).find(s => !s.ok), hasVerbs = NL.verbs.some(v => v.l <= cl);
    const out = [
      { t: T("today.review"), d: due ? T("today.review.d", { n: due }) : T("today.review.none"), ok: due === 0, href: due ? "#/kaarten/sessie?nonew=1" : null },
      { t: T("today.new"), d: nw ? T("today.new.d", { n: nw }) : fresh ? T("today.new.enough") : T("today.new.all"), ok: nw === 0, href: nw ? "#/kaarten/sessie" : null },
      next ? { t: T("today.step") + ": " + next.t, d: lname(L) + " · " + next.d, ok: false, href: next.href }
        : lastOfLevel(L) && !(P.exams[L.level] || {}).passed ? { t: "📝 " + T("exam.title", { lv: L.level }), d: T("exam.nextstep", { lv: L.level, next: LEVELS[lvIdx(L.level) + 1] || L.level }), ok: false, href: "#/toets/" + L.level }
        : { t: T("today.done"), d: T("today.done.d"), ok: true }
    ];
    if (hasVerbs) out.push({ t: T("today.verbs"), d: T("today.verbs.d"), ok: !!act.verbs, href: "#/oefenen/werkwoorden/sessie" });
    out.push({ t: T("today.mix"), d: T("today.mix.d"), ok: !!act.mix, href: "#/oefen/mix" });
    return out;
  }
  const lessonOpt = l => `<option value="${l.id}" ${lessonOpen(l.id) ? "" : "disabled"}>${lessonOpen(l.id) ? "" : "🔒 "}${l.level} · ${esc(lname(l))} – ${esc(l.title)}</option>`;
  route(/^\/$/, () => {
    const cl = curLesson(), ids = upTo(cl), L = lessonById(cl), due = dueCount(ids), nw = newCount(ids), tot = totals(), sk = streak();
    $app.innerHTML = `
      <div class="card hero">
        <div class="row"><h1 style="margin:0">${Th("home.hello")}</h1><span class="spacer"></span><span class="badge ok" title="${Th("home.streak")}">🔥 ${sk}</span></div>
        <div class="levels" aria-label="${Th("home.level")}">${LEVELS.map(lv => { const ok = (P.exams[lv] || {}).passed, open = levelOpen(lv); return `<span class="lv ${lv === L.level ? "on" : ""} ${ok ? "done" : ""} ${open ? "" : "locked"}">${ok ? "✓ " : open ? "" : "🔒 "}${lv}</span>`; }).join("")}</div>
        <label class="field"><span>${Th("home.lesson")}</span><select id="curL" dir="ltr">${lessons().map(lessonOpt).join("")}</select></label>
      </div>
      <div class="grid three kpis">
        <div class="card center"><div class="kpi">${due}</div><div class="muted small">${Th("home.due")}</div></div>
        <div class="card center"><div class="kpi">${nw}</div><div class="muted small">${Th("home.new")}</div></div>
        <div class="card center"><div class="kpi">${tot.learned}</div><div class="muted small">${Th("home.learned")}</div></div>
      </div>
      <div id="voiceSlot"></div>
      <a class="btn primary block big" href="#/kaarten/sessie" data-tour="study">🃏 ${Th("home.study")} (${due + nw})</a>
      <div class="card" data-tour="today"><h2>${Th("home.today")}</h2>${stepList(todaySteps(), true)}</div>
      ${EXT.examCard ? EXT.examCard(L) : ""}
      ${EXT.skillsCard ? EXT.skillsCard(true) : ""}
      <a class="tile" href="#/les/${cl}"><div class="card"><div class="lesson-head"><div class="lesson-num">${lnum(L)}</div><div><span class="badge brand">${L.level} · ${esc(lname(L))}</span><h3 style="margin:6px 0 2px">${nlw(L.title)}</h3><div class="muted small">${trHtml(L.tt)}</div></div></div></div></a>
      <div id="pwaSlot"></div>`;
    const sel = document.getElementById("curL"); sel.value = String(cl);
    sel.onchange = e => { S().currentLesson = +e.target.value; save(); render(); };
  });

  /* =====================================================================
   * Lessons
   * ===================================================================== */
  function lessonTile(l) {
    if (!lessonOpen(l.id)) return `<div class="card flat locked" style="margin-bottom:10px"><div class="lesson-head"><div class="lesson-num">🔒</div><div style="flex:1;min-width:0"><h3 style="margin-bottom:2px">${nlw(l.title)}</h3><div class="muted small">${lnum(l)} · ${trHtml(l.tt)}</div></div></div></div>`;
    const st = lessonStats(l.id), cl = curLesson();
    const pl = st.total ? Math.round(st.learned / st.total * 100) : 0, pk = st.total ? Math.round(st.known / st.total * 100) : 0;
    return `<a class="tile" href="#/les/${l.id}"><div class="card flat" style="margin-bottom:10px">
      <div class="lesson-head"><div class="lesson-num">${lnum(l)}</div>
      <div style="flex:1;min-width:0"><h3 style="margin-bottom:2px">${nlw(l.title)}</h3><div class="muted small">${trHtml(l.tt)}${l.id === cl ? ` · <span class="badge brand">${Th("lesson.current")}</span>` : ""}</div>
      <div class="row small muted" style="margin-top:6px"><div class="progress two" style="flex:1;min-width:80px"><span class="l" style="width:${pl}%"></span><span style="width:${pk}%"></span></div><span>${Th("stat.lk", { a: st.learned, b: st.total, c: st.known })}</span></div></div></div></div></a>`;
  }
  route(/^\/lessen$/, () => {
    $app.innerHTML = `<h1>${Th("lessons.title")}</h1><p class="muted">${Th("lessons.cefr")}</p>` + LEVELS.map(lv => {
      const ls = lessons().filter(l => l.level === lv); if (!ls.length) return "";
      return `<section class="lvsec" id="lv-${lv}"><div class="lvhead"><span class="lv ${levelOpen(lv) ? "on" : "locked"}">${levelOpen(lv) ? "" : "🔒 "}${lv}</span><div><b>${Th("lvl." + lv)}</b><div class="small muted">${Th("lvl." + lv + ".d")}</div></div></div>${levelOpen(lv) ? "" : `<p class="small locknote">🔒 ${Th("exam.locked", { lv: LEVELS[lvIdx(lv) - 1] })}</p>`}${ls.map(lessonTile).join("")}${EXT.examTile ? EXT.examTile(lv) : ""}</section>`;
    }).join("");
  });

  const TABS = [["", "tab.overview"], ["woorden", "tab.words"], ["grammatica", "tab.grammar"], ["teksten", "tab.texts"], ["oefeningen", "tab.exercises"]];
  route(/^\/les\/(\d+)(?:\/(\w+))?$/, (m, q) => {
    const L = lessonById(m[1]); if (!L) return go("#/lessen");
    if (!lessonOpen(L.id)) return lockedPage(L);
    const tab = m[2] || "", vk = { woorden: "w", grammatica: "g", teksten: "t" }[tab];
    if (vk) { P.visits[L.id] = Object.assign({}, P.visits[L.id], { [vk]: 1 }); if (vk !== "w") logAct(vk === "g" ? "gram" : "text"); save(); }
    const has = { woorden: (L.vocab || []).length || L.alphabet, grammatica: (L.grammar || []).length, teksten: (L.dialogues || []).length, oefeningen: (L.drills || []).length };
    const tabs = `<div class="tabs">${TABS.filter(([k]) => !k || has[k]).map(([k, t]) => `<a href="#/les/${L.id}${k ? "/" + k : ""}" class="${k === tab ? "active" : ""}">${Th(t)}</a>`).join("")}</div>`;
    const head = `<div class="lesson-head" style="margin-bottom:12px"><div class="lesson-num">${lnum(L)}</div><div><div class="small muted">${L.level} · ${esc(lname(L))}</div><h1 style="margin:0 0 2px">${nlw(L.title)} ${sayBtn(L.title, true)}</h1><div class="muted">${trHtml(L.tt)}</div></div></div>`;
    let body = "";
    if (tab === "") body = lessonOverview(L);
    else if (tab === "woorden") body = lessonWords(L);
    else if (tab === "grammatica") body = lessonGrammar(L);
    else if (tab === "teksten") body = lessonTexts(L);
    else if (tab === "oefeningen") body = lessonDrillsIntro(L);
    const prev = lessonById(L.id - 1), next = lessonById(L.id + 1), test = lastOfLevel(L) ? `<a class="btn sm primary" href="#/toets/${L.level}">📝 ${Th("exam.title", { lv: L.level })}</a>` : "";
    $app.innerHTML = head + tabs + body + `<div class="row" style="margin-top:8px">${prev ? `<a class="btn sm" href="#/les/${prev.id}${tab ? "/" + tab : ""}">${Th("lesson.prev")}</a>` : ""}<span class="spacer"></span>${test}${next && lessonOpen(next.id) ? `<a class="btn sm" href="#/les/${next.id}${tab ? "/" + tab : ""}">${Th("lesson.next")}</a>` : ""}</div>`;
    wireLesson(L, tab);
    if (q.g) setTimeout(() => { const el = document.getElementById(q.g); if (el) el.scrollIntoView(); }, 30);
  });

  function lockedPage(L) {
    const before = LEVELS[lvIdx(L.level) - 1];
    $app.innerHTML = `<div class="card center"><div style="font-size:3rem" aria-hidden="true">🔒</div><h1>${L.level} · ${esc(lname(L))}</h1><p>${Th("exam.locked", { lv: before })}</p>
      <a class="btn primary" href="#/toets/${before}">📝 ${Th("exam.go", { lv: before })}</a> <a class="btn" href="#/lessen">${Th("nav.lessons")}</a></div>`;
  }
  function lessonOverview(L) {
    const st = lessonStats(L.id);
    return `<div class="grid two">
        <a class="tile" href="#/kaarten/sessie?l=${L.id}"><div class="card"><h3>🃏 ${Th("ov.cards")}</h3><p class="muted small" style="margin:0">${Th("stat.lk", { a: st.learned, b: st.total, c: st.known })}</p></div></a>
        <a class="tile" href="#/les/${L.id}/woorden"><div class="card"><h3>📖 ${Th("tab.words")}</h3><p class="muted small" style="margin:0">${Th("ov.words", { n: st.total })}</p></div></a>
        ${(L.grammar || []).length ? `<a class="tile" href="#/les/${L.id}/grammatica"><div class="card"><h3>📘 ${Th("tab.grammar")}</h3><p class="muted small" style="margin:0" lang="nl" dir="ltr">${L.grammar.map(g => esc(g.title)).join(" · ")}</p></div></a>` : ""}
        ${(L.dialogues || []).length ? `<a class="tile" href="#/les/${L.id}/teksten"><div class="card"><h3>💬 ${Th("tab.texts")}</h3><p class="muted small" style="margin:0">${Th("ov.texts", { n: L.dialogues.length })}</p></div></a>` : ""}
        ${(L.drills || []).length ? `<a class="tile" href="#/les/${L.id}/oefeningen"><div class="card"><h3>✏️ ${Th("tab.exercises")}</h3><p class="muted small" style="margin:0">${Th("ov.drills", { n: L.drills.length })}</p></div></a>` : ""}
      </div>
      <div class="card"><h2>${Th("ov.route")}</h2>${stepList(lessonSteps(L), true)}</div>`;
  }
  const exampleHtml = (ex, small) => ex ? `<div class="ex${small ? " sm" : ""}">${sayBtn(ex.nl, true)} ${nlHtml(ex.nl)}${trHtml(ex.t, "ext")}</div>` : "";
  function lessonWords(L) {
    let h = "";
    if (L.alphabet) h += `<div class="card"><div class="row"><h2 style="margin:0">${Th("abc.letters")}</h2><span class="spacer"></span><a class="btn sm" href="#/oefenen/alfabet">${Th("abc.practise")}</a></div><p class="muted small">${Th("abc.tap")}</p>
      <div class="abc" dir="ltr">${L.alphabet.map(a => `<button type="button" class="card flat" data-say="${esc(a[0].toUpperCase())}"><span class="L" lang="nl">${esc(a[0].toUpperCase())} ${esc(a[0])}</span><span class="nm" lang="nl">${esc(a[1])}</span></button>`).join("")}</div></div>`;
    if (L.sounds) h += `<div class="card"><h2>${Th("abc.sounds")}</h2><p class="muted small">${Th("abc.tap")}</p>
      <div class="abc sounds" dir="ltr">${L.sounds.map(s => `<button type="button" class="card flat" data-say="${esc(s[1])}"><span class="L" lang="nl">${esc(s[0])}</span><span class="nm" lang="nl">${esc(s[1])}</span><span class="small muted">[${esc(s[2])}]</span></button>`).join("")}</div></div>`;
    if (!(L.vocab || []).length) return h;
    h += `<div class="row" style="margin-bottom:8px"><a class="btn primary" href="#/kaarten/sessie?l=${L.id}">🃏 ${Th("words.study")}</a><a class="btn" href="#/oefenen/quiz?l=${L.id}">☑ ${Th("words.quiz")}</a></div>`;
    h += `<p class="small muted">${Th("words.legend")}</p>`;
    h += `<input type="search" id="wfilter" placeholder="${Th("words.filter")}" style="margin-bottom:8px">`;
    h += L.vocab.map(c => `<div class="card vcat">${c.cat ? `<div class="cat-title" lang="nl" dir="ltr">${esc(c.cat)}</div>` : ""}<ul class="vlist">${c.items.map(it => {
      const cs = cardState(L.id + "|" + it.g + "|nt");
      const dot = isKnown(cs) ? "🟢" : isLearned(cs) ? "🟡" : cs ? "🟠" : "⚪";
      return `<li data-s="${esc(D.loose(it.g + " " + (it.pl || "") + " " + Object.values(it.t).join(" ")))}"><span class="dot" aria-hidden="true">${dot}</span>
        <div class="wbody"><div class="wrow"><span class="g">${it.e ? `<span class="emo">${it.e}</span> ` : ""}${nlw(it.g)}${gTag(it)}${it.pl ? `<span class="pl" lang="nl" dir="ltr">${Th("w.plural")}: ${esc(it.pl)} ${sayBtn(it.pl, true)}</span>` : ""}</span><span class="n">${trHtml(it.t)}</span>${sayBtn(it.g)}</div>${exampleHtml(it.ex, true)}</div></li>`;
    }).join("")}</ul></div>`).join("");
    return h;
  }
  const gTag = it => it.s ? ` <span class="gen ${it.s}">${it.s}</span>` : "";
  /** the explanation in the interface language; otherwise in Dutch with English to open */
  function explainHtml(x) {
    x = x || {}; const u = ui();
    const box = (html, c) => `<div class="explain gexp" lang="${c}" dir="${dirOf(c)}">${html}</div>`;
    const more = (html, c, label) => `<details class="more"><summary>${esc(label)}</summary>${box(html, c)}</details>`;
    if (x[u]) return box(x[u], u) + (u !== "nl" && u !== "en" && x.nl && !x.ar ? more(x.nl, "nl", "Nederlands") : "");
    if (u === "nl" && x.en) return box(x.en, "en");
    let h = x.nl ? box(x.nl, "nl") : "";
    if (x.en && u !== "en") h += x.nl ? more(x.en, "en", "English") : box(x.en, "en");
    return h;
  }
  function grammarBlock(gm) {
    return `<div class="card" id="${esc(gm.id)}"><h2 style="margin-bottom:6px">${nlw(gm.title)} ${sayBtn(gm.title, true)}</h2>
      ${explainHtml(gm.x)}
      ${(gm.tables || []).map(t => `<div class="tablewrap" dir="ltr"><table class="gt" lang="nl"><caption>${esc(t.caption || "")}</caption><thead><tr>${t.head.map(x => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(x => x && x !== "–" && x !== "-" ? `<td class="say" data-say="${esc(x)}">${esc(x)}</td>` : `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`).join("")}
      ${(gm.examples || []).length ? `<div class="examples">${gm.examples.map(e => exampleHtml(e)).join("")}</div>` : ""}
    </div>`;
  }
  function lessonGrammar(L) {
    const toc = (L.grammar || []).length > 1 ? `<div class="chips" style="margin-bottom:12px" dir="ltr">${L.grammar.map(g => `<button type="button" class="chip" data-jump="${esc(g.id)}" lang="nl">${esc(g.title)}</button>`).join("")}</div>` : "";
    return `<p class="small muted tip">🔊 ${Th("gram.tip")}</p>` + toc + (L.grammar || []).map(grammarBlock).join("");
  }
  function lessonTexts(L) {
    return `<div class="card flat"><div class="row"><label class="check"><input type="checkbox" id="hideT"> ${Th("texts.hideTr")}</label><label class="check"><input type="checkbox" id="hideN"> ${Th("texts.hideNl")}</label></div><p class="small muted" style="margin:0">${Th("texts.tip")}</p></div>` +
      L.dialogues.map((d, i) => `<div class="card dlg"><div class="row"><h2 style="margin:0">${nlw(d.title)}</h2><span class="spacer"></span><button type="button" class="btn sm" data-playall="${i}">▶ ${Th("texts.playall")}</button></div>${trHtml(d.tt, "dtitle")}
        ${d.lines.map(x => `<div class="dline">${x.s ? `<div class="who" lang="nl" dir="ltr">${esc(x.s)}</div>` : `<div class="who"></div>`}<div class="body">${sayBtn(x.g, true)} ${nlHtml(x.g)}${trHtml(x.t, "lt")}</div></div>`).join("")}</div>`).join("");
  }
  function lessonDrillsIntro(L) {
    const best = P.drills[L.id];
    return `<div class="card"><h2>✏️ ${Th("tab.exercises")}</h2><p class="muted">${Th("drills.intro", { n: (L.drills || []).length })}</p>
      ${best ? `<p class="small">${Th("drills.score", { a: best.last, b: best.best })}</p>` : ""}
      <div class="row"><a class="btn primary" href="#/oefen/les/${L.id}">${Th("drills.inorder")}</a><a class="btn" href="#/oefen/les/${L.id}?mix=1">${Th("drills.mixed")}</a><a class="btn" href="#/oefenen/zinnen?l=${L.id}">🧩 ${Th("prac.order")}</a></div></div>`;
  }
  function wireLesson(L, tab) {
    if (tab === "woorden") {
      const f = document.getElementById("wfilter");
      if (f) f.addEventListener("input", () => {
        const q = D.loose(f.value);
        document.querySelectorAll(".vlist li").forEach(li => li.classList.toggle("hidden", !!q && !li.dataset.s.includes(q)));
        document.querySelectorAll(".vcat").forEach(c => c.classList.toggle("hidden", !!q && !c.querySelector("li:not(.hidden)")));
      });
    }
    if (tab === "grammatica") {
      document.querySelectorAll("[data-jump]").forEach(a => a.onclick = () => document.getElementById(a.dataset.jump).scrollIntoView({ behavior: "smooth" }));
      document.querySelectorAll(".gexp b").forEach(b => { b.classList.add("say"); b.setAttribute("lang", "nl"); b.setAttribute("dir", "ltr"); b.dataset.say = b.textContent; b.title = "🔊"; });
    }
    if (tab === "teksten") {
      const ht = document.getElementById("hideT"), hn = document.getElementById("hideN");
      const upd = () => { $app.classList.toggle("hide-tr", ht.checked); $app.classList.toggle("hide-nl", hn.checked); };
      ht.onchange = hn.onchange = upd;
      $app.addEventListener("click", e => { const t = e.target.closest(".dline .tr, .dline .nl"); if (t && ($app.classList.contains("hide-tr") || $app.classList.contains("hide-nl"))) t.classList.add("shown"); });
      document.querySelectorAll("[data-playall]").forEach(b => b.onclick = () => speakAll(L.dialogues[+b.dataset.playall].lines.map(x => x.g)));
    }
  }

  /* =====================================================================
   * Word cards
   * ===================================================================== */
  const dirName = d => d === "nt" ? T("dir.nt", { lang: LANG(trl()).name }) : T("dir.tn", { lang: LANG(trl()).name });
  route(/^\/kaarten$/, () => {
    const cl = curLesson();
    $app.innerHTML = `<h1>🃏 ${Th("cards.title")}</h1>
      <div class="card"><p>${Th("cards.intro")}</p>
      <a class="btn primary block" href="#/kaarten/sessie">${Th("cards.studyall", { n: lname(lessonById(cl)), m: dueCount(upTo(cl)) })}</a></div>
      <div class="card"><h2>${Th("cards.choose")}</h2><div class="chips" id="lsel" dir="ltr">${lessons().map(l => lessonOpen(l.id) ? `<button type="button" class="chip ${l.id <= cl ? "on" : ""}" data-l="${l.id}" title="${esc(l.title)}">${lnum(l)}</button>` : `<button type="button" class="chip" disabled title="🔒">🔒 ${lnum(l)}</button>`).join("")}</div>
      <hr class="sep"><div class="grid two">
        <label class="field"><span>${Th("set.dir")}</span><select id="dir"><option value="both">${Th("dir.both")}</option><option value="nt">${esc(dirName("nt"))}</option><option value="tn">${esc(dirName("tn"))}</option></select></label>
        <label class="field"><span>${Th("set.mode")}</span><select id="mode"><option value="flip">${Th("mode.flip")}</option><option value="type">${Th("mode.type")}</option></select></label>
      </div>
      <label class="check"><input type="checkbox" id="all"> ${Th("cards.all")}</label>
      <button type="button" class="btn primary" id="go">${Th("btn.start")}</button></div>`;
    document.getElementById("dir").value = S().direction; document.getElementById("mode").value = S().cardMode;
    document.querySelectorAll("#lsel .chip").forEach(c => c.onclick = () => c.classList.toggle("on"));
    document.getElementById("go").onclick = () => {
      const ls = [...document.querySelectorAll("#lsel .chip.on")].map(c => c.dataset.l);
      if (!ls.length) return toast(T("cards.minone"));
      S().direction = document.getElementById("dir").value; S().cardMode = document.getElementById("mode").value; save();
      go(`#/kaarten/sessie?l=${ls.join(",")}${document.getElementById("all").checked ? "&all=1" : ""}`);
    };
  });
  route(/^\/kaarten\/sessie$/, (m, q) => {
    const ids = q.l ? q.l.split(",").map(Number).filter(lessonOpen) : upTo(curLesson());
    runCards(buildDeck(ids, { all: !!q.all, unlimitedNew: ids.length === 1, noNew: !!q.nonew }), ids);
  });

  function runCards(deck, ids) {
    let i = 0, flipped = false, done = 0, right = 0;
    const queue = deck.slice(), mode = S().cardMode;
    if (!queue.length) {
      $app.innerHTML = `<div class="card center"><h2>${Th("cards.done")}</h2><p class="muted">${Th("cards.none")}</p>
        <div class="row" style="justify-content:center"><a class="btn primary" href="#/kaarten/sessie?l=${ids.join(",")}&all=1">${Th("cards.repeatall")}</a><a class="btn" href="#/">${Th("nav.home")}</a></div></div>`;
      return;
    }
    const plLine = it => it.pl ? `<span class="pl" lang="nl" dir="ltr">${Th("w.plural")}: ${esc(it.pl)} ${sayBtn(it.pl, true)}</span>` : "";
    function show() {
      if (i >= queue.length) return finish();
      flipped = false;
      const c = queue[i], it = c.it, isNew = !cardState(c.id);
      const front = c.d === "nt"
        ? `<div class="front">${nlw(it.g)}${gTag(it)} ${sayBtn(it.g)}</div>`
        : `<div class="front trf">${it.e ? `<div class="emo big">${it.e}</div>` : ""}${trHtml(it.t)}</div>`;
      $app.innerHTML = `<div class="sessionbar"><a class="btn sm ghost" href="#/" aria-label="${Th("btn.close")}">✕</a><div class="progress"><span style="width:${Math.round(i / queue.length * 100)}%"></span></div><span class="small muted">${i + 1}/${queue.length}</span></div>
        <div class="card flash" id="flash"><span class="cat badge ${isNew ? "warn" : ""}">${isNew ? Th("card.new") : esc(lname(lessonById(it.l)))}</span>${front}<div class="back hidden" id="back"></div>
        <div class="hint" id="hint">${mode === "flip" || c.d === "nt" ? Th("card.tap") : ""}</div></div>
        <div id="ctrl"></div>`;
      const ctrl = document.getElementById("ctrl");
      if (c.d === "nt" && S().autoSpeak) speak(it.g);
      if (mode === "type" && c.d === "tn") {
        ctrl.innerHTML = nlInput("ans", T("type.ph")) + `<div class="row" style="margin-top:8px">${kbBtn()}<span class="spacer"></span><button type="button" class="btn" id="skip">${Th("btn.dontknow")}</button><button type="button" class="btn primary" id="chk">${Th("btn.check")}</button></div><div id="fb"></div>`;
        const inp = document.getElementById("ans"); inp.focus();
        const check = giveUp => {
          if (flipped) return;
          let r = giveUp ? "no" : D.check(inp.value, D.headwordAnswers(it.g));
          if (r === "no" && !giveUp && D.onlyArticle(inp.value, it.g)) r = "art";
          if (r === "accent" && !S().accentStrict) r = "accentok";
          const good = r === "ok" || r === "accentok";
          inp.classList.add(r === "ok" ? "ok" : good ? "warn" : "bad"); inp.readOnly = true;
          reveal();
          document.getElementById("fb").innerHTML = `<div class="feedback ${r === "ok" ? "ok" : good ? "warn" : "bad"}">${r === "ok" ? Th("fb.right") : r === "art" ? Th("fb.article") : r === "accentok" ? Th("fb.accent") : r === "accent" ? Th("fb.accentbad") : Th("fb.wrong")}</div>
            <div class="gradebar" style="margin-top:10px">${good ? `<button type="button" class="btn" data-g="1">${Th("grade.hard")}</button><button type="button" class="btn ok" data-g="2" style="grid-column:span 2">${Th("btn.next")}</button><button type="button" class="btn" data-g="3">${Th("grade.easy")}</button>` : `<button type="button" class="btn bad" data-g="0" style="grid-column:span 3">${Th("btn.next")}</button><button type="button" class="btn" data-g="2">${Th("fb.stillright")}</button>`}</div>`;
          wireGrades();
          document.querySelector(good ? "[data-g='2']" : "[data-g='0']").focus();
        };
        document.getElementById("chk").onclick = () => check(false);
        document.getElementById("skip").onclick = () => check(true);
        inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); check(false); } });
      } else {
        ctrl.innerHTML = `<button type="button" class="btn primary block big" id="flipb">${Th("btn.show")}</button>`;
        document.getElementById("flipb").onclick = flipCard;
        document.getElementById("flash").onclick = e => { if (!flipped && !e.target.closest("[data-say]")) flipCard(); };
      }
    }
    function reveal() {
      flipped = true;
      const c = queue[i], it = c.it, back = document.getElementById("back");
      document.getElementById("flash").classList.add("flipped");
      back.classList.remove("hidden"); document.getElementById("hint").textContent = "";
      back.innerHTML = (c.d === "nt"
        ? `<div class="ans">${it.e ? `<span class="emo">${it.e}</span> ` : ""}${trHtml(it.t)}</div>${plLine(it)}`
        : `<div class="ans">${nlw(it.g)}${gTag(it)} ${sayBtn(it.g)}</div>${plLine(it)}`) + (it.ex ? `<div class="exlabel small muted">${Th("card.example")}</div>${exampleHtml(it.ex)}` : "");
      if (c.d === "tn" && S().autoSpeak) speak(it.g);
    }
    function flipCard() {
      reveal();
      document.getElementById("ctrl").innerHTML = `<div class="gradebar"><button type="button" class="btn bad" data-g="0">${Th("grade.again")}<small>${Th("grade.again.s")}</small></button><button type="button" class="btn warn" data-g="1">${Th("grade.hard")}<small>${Th("grade.hard.s")}</small></button><button type="button" class="btn ok" data-g="2">${Th("grade.good")}<small>${Th("grade.good.s")}</small></button><button type="button" class="btn primary" data-g="3">${Th("grade.easy")}<small>${Th("grade.easy.s")}</small></button></div>
        <p class="small muted center keyshint" style="margin-top:8px">${Th("cards.keys")}</p>`;
      wireGrades();
    }
    function wireGrades() { document.querySelectorAll("[data-g]").forEach(b => b.onclick = () => doGrade(+b.dataset.g)); }
    function doGrade(g) {
      const c = queue[i];
      grade(c.id, g); done++;
      if (g >= 1) right++;
      if (g === 0) queue.splice(Math.min(queue.length, i + 4), 0, c);   // comes back soon
      i++; show();
    }
    function finish() {
      $app.innerHTML = `<div class="card center"><h2>${Th("fin.title")}</h2><p>${Th("fin.cards", { n: done, p: done ? Math.round(right / done * 100) : 0 })}</p>
        <div class="row" style="justify-content:center"><a class="btn primary" href="#/">${Th("nav.home")}</a><a class="btn" href="#/oefenen">${Th("fin.more")}</a></div></div>`;
    }
    const keyh = e => {
      if (!document.getElementById("flash")) return;
      if (e.target.matches && e.target.matches("input")) return;
      if (!flipped && (e.key === " " || e.key === "Enter") && !e.target.closest("[data-say]")) { e.preventDefault(); if (document.getElementById("flipb")) flipCard(); }
      else if (flipped && /^[1-4]$/.test(e.key) && document.querySelectorAll(".gradebar .btn").length === 4) doGrade(+e.key - 1);
    };
    document.addEventListener("keydown", keyh);
    leaveHook = () => document.removeEventListener("keydown", keyh);
    show();
  }

  /* =====================================================================
   * Practice
   * ===================================================================== */
  route(/^\/oefenen$/, () => {
    const cl = curLesson();
    const tiles = [
      ["#/oefen/mix", "✏️", "prac.mix", "prac.mix.d"], ["#/oefenen/quiz", "☑️", "prac.quiz", "prac.quiz.d"], ["#/oefenen/zinnen", "🧩", "prac.order", "prac.order.d"],
      ["#/oefenen/werkwoorden", "🔁", "prac.verbs", "prac.verbs.d"], ["#/oefenen/dehet", "🏷️", "prac.dehet", "prac.dehet.d"], ["#/oefenen/meervoud", "👥", "prac.plural", "prac.plural.d"],
      ["#/oefenen/dictee", "🎧", "prac.dict", "prac.dict.d"], ["#/oefenen/getallen", "🔢", "prac.num", "prac.num.d"], ["#/oefenen/klok", "🕑", "prac.clock", "prac.clock.d"],
      ["#/oefenen/alfabet", "🔤", "prac.abc", "prac.abc.d"], ["#/oefenen/grammatica", "📘", "prac.gram", "prac.gram.d"]
    ];
    $app.innerHTML = `<h1>✏️ ${Th("prac.title")}</h1><p class="muted">${Th("prac.upto", { n: lname(lessonById(cl)) })}</p>
      ${EXT.skillsCard ? EXT.skillsCard() : ""}
      <div class="grid two">${tiles.map(([h, i, t, d]) => `<a class="tile" href="${h}"><div class="card"><h3><span aria-hidden="true">${i}</span> ${Th(t)}</h3><p class="muted small" style="margin:0">${Th(d)}</p></div></a>`).join("")}</div>
      <h2 style="margin-top:10px">${Th("prac.perlesson")}</h2>
      <div class="chips" dir="ltr">${lessons().filter(l => (l.drills || []).length && lessonOpen(l.id)).map(l => `<a class="chip" href="#/oefen/les/${l.id}" title="${esc(l.title)}">${l.level} · ${lnum(l)}${P.drills[l.id] ? " · " + P.drills[l.id].best + "%" : ""}</a>`).join("")}</div>`;
  });
  route(/^\/oefenen\/grammatica$/, () => {
    $app.innerHTML = `<h1>📘 ${Th("prac.gram")}</h1>` + LEVELS.map(lv => {
      const ls = lessons().filter(l => l.level === lv && (l.grammar || []).length); if (!ls.length) return "";
      return `<h2>${lv} · ${Th("lvl." + lv)}</h2>` + ls.map(l => `<div class="card flat"><h3><a href="#/les/${l.id}/grammatica">${esc(lname(l))}: ${nlw(l.title)}</a></h3><ul style="margin:0" dir="ltr">${l.grammar.map(g => `<li><a href="#/les/${l.id}/grammatica?g=${esc(g.id)}" lang="nl">${esc(g.title)}</a></li>`).join("")}</ul></div>`).join("");
    }).join("");
  });

  /* ---------- question runner ----------
   * item: { q, a (string|array), opts?, hint?, note? (html), say? (Dutch to speak / show), play?: speak first,
   *         trq?: the question is a translation (not Dutch), tropts?: the choices are translations, latin?: no keyboard button } */
  function runQuestions(items, opts) {
    opts = opts || {};
    const queue = items.slice(), total = items.length, attempted = new Set(), log = [];
    let i = 0, ok = 0, answered = false;
    if (!queue.length) { $app.innerHTML = `<div class="empty">${Th("q.none")}<br><br><a class="btn" href="${opts.back || "#/oefenen"}">${Th("btn.back")}</a></div>`; return; }
    const qHtml = it => it.trq ? `<div class="trq">${it.trq}</div>` : `<span lang="nl" dir="ltr" class="nlq">${esc(it.q).replace(/_{3,}/g, '<span class="blank">&nbsp;</span>')}</span>`;
    function show() {
      if (i >= queue.length) return finish();
      answered = false;
      const it = queue[i], choice = it.opts && it.opts.length;
      $app.innerHTML = `<div class="sessionbar"><a class="btn sm ghost" href="${opts.back || "#/oefenen"}" aria-label="${Th("btn.close")}">✕</a><div class="progress"><span style="width:${Math.round(i / queue.length * 100)}%"></span></div><span class="small muted">${i + 1}/${queue.length}</span></div>
        <div class="card">${opts.title ? `<div class="small muted" style="margin-bottom:6px">${esc(opts.title)}${it.tag ? " · " + esc(it.tag) : ""}</div>` : ""}
          <div class="q">${qHtml(it)}${it.play ? ` <button type="button" class="speak" data-say="${esc(it.say)}" data-rate="${LISTEN()}" aria-label="🔊" title="🔊">🔊</button>` + slowBtn(it.say) : ""}</div>${it.hint ? `<p class="muted small qhint">${it.hint}</p>` : ""}
          ${choice ? `<div class="opts" ${it.tropts ? "" : 'dir="ltr"'}>${shuffle(it.opts).map(o => `<button type="button" class="btn" data-o="${esc(o)}" ${it.tropts ? `lang="${trl()}" dir="${dirOf(trl())}"` : 'lang="nl"'}>${esc(o)}</button>`).join("")}</div>`
          : nlInput("ans", T("q.ph")) + `<div class="row" style="margin-top:8px">${it.latin ? "" : kbBtn()}<span class="spacer"></span><button type="button" class="btn" id="skip">${Th("btn.show")}</button><button type="button" class="btn primary" id="chk">${Th("btn.check")}</button></div>`}
          <div id="fb"></div></div>`;
      if (it.play) speak(it.say, LISTEN());
      if (choice) document.querySelectorAll("[data-o]").forEach(b => b.onclick = () => judge(b.dataset.o, b));
      else {
        const inp = document.getElementById("ans"); inp.focus();
        inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); answered ? next() : judge(inp.value); } });
        document.getElementById("chk").onclick = () => answered ? next() : judge(inp.value);
        document.getElementById("skip").onclick = () => judge(null);
      }
    }
    function judge(val, btn) {
      if (answered) return; answered = true;
      const it = queue[i], acc = [].concat(it.a);
      let r = val == null ? "no" : btn ? (acc.includes(val) || acc.some(x => D.check(val, x) === "ok") ? "ok" : "no") : D.check(val, acc);
      if (r === "accent" && !S().accentStrict) r = "accentok";
      const good = r === "ok" || r === "accentok", first = !attempted.has(it);
      attempted.add(it);
      /* a test: no feedback and no second chance; everything is shown at the end */
      if (opts.exam) { log.push({ it, good, val, sol: acc[0] }); if (good) ok++; i++; return show(); }
      if (good && first) ok++;
      if (!good && first) queue.push(it);
      const sol = acc[0];
      const extra = opts.onAnswer ? opts.onAnswer(it, { good, first, val, sol, r }) || "" : "";
      if (btn) { btn.classList.add(good ? "ok" : "bad"); document.querySelectorAll("[data-o]").forEach(b => { if (!good && (b.dataset.o === sol || D.check(b.dataset.o, acc) === "ok")) b.classList.add("ok"); b.disabled = true; }); }
      const inp = document.getElementById("ans"); if (inp) { inp.classList.add(r === "ok" ? "ok" : good ? "warn" : "bad"); inp.readOnly = true; }
      const full = it.say || (/_{3,}/.test(it.q || "") && !it.trq ? it.q.replace(/_{3,}/, sol) : "");
      const solHtml = it.tropts ? `<span class="sol" lang="${trl()}" dir="${dirOf(trl())}">${esc(sol)}</span>` : `<span class="sol" lang="nl" dir="ltr">${esc(sol)}</span>`;
      document.getElementById("fb").innerHTML = `<div class="feedback ${r === "ok" ? "ok" : good ? "warn" : "bad"}">${r === "ok" ? Th("fb.right") : good ? Th("fb.accent") : r === "accent" ? Th("fb.accentbad") : val == null ? Th("fb.answer") : Th("fb.wronganswer")}
        ${r !== "ok" ? " " + solHtml : ""}${it.note ? `<div class="note">${it.note}</div>` : ""}${extra}</div>
        ${full ? `<div class="fullsent">${sayBtn(full)}${slowBtn(full)}${it.play && !/\s/.test(D.bare(full).trim()) ? spellBtn(full) : ""} ${nlHtml(full)}</div>` : ""}
        <div class="row" style="margin-top:10px"><span class="spacer"></span><button type="button" class="btn primary" id="nxt">${Th("btn.next")}</button></div>`;
      document.getElementById("nxt").onclick = next;
      if (btn || !inp) document.getElementById("nxt").focus();
      if (full && !it.play && good) speak(full);
      markStudied();
    }
    function next() { i++; show(); }
    function finish() {
      const pct = Math.round(ok / total * 100);
      if (opts.exam) { save(); return opts.onFinish(pct, log); }
      logAct("q", total); if (opts.verbs) logAct("verbs");
      if (opts.onFinish) opts.onFinish(pct);
      save();
      results(pct, ok, total, opts.back);
    }
    show();
  }
  function results(pct, ok, total, back) {
    $app.innerHTML = `<div class="card center"><h2>${pct >= 80 ? Th("res.great") : pct >= 50 ? Th("res.good") : Th("res.keep")}</h2><p class="kpi">${pct}%</p><p class="muted">${Th("res.detail", { a: ok, b: total })}</p>
      <div class="row" style="justify-content:center"><button type="button" class="btn primary" id="again">${Th("btn.again")}</button><a class="btn" href="${back || "#/oefenen"}">${Th("btn.back")}</a></div></div>`;
    document.getElementById("again").onclick = () => render();
  }

  /* lesson exercises */
  const drillItem = (d, tag) => Object.assign({ tag }, d, { hint: d.hint ? `<span lang="nl" dir="ltr">${esc(d.hint)}</span>` : "" });
  route(/^\/oefen\/les\/(\d+)$/, (m, q) => {
    const L = lessonById(m[1]); if (!L) return go("#/oefenen");
    if (!lessonOpen(L.id)) return lockedPage(L);
    let items = (L.drills || []).map(d => drillItem(d));
    if (q.mix) items = shuffle(items);
    runQuestions(items, { title: lname(L) + " – " + L.title, back: "#/les/" + L.id + "/oefeningen", onFinish: pct => { const d = P.drills[L.id] || { best: 0 }; d.last = pct; d.best = Math.max(d.best, pct); P.drills[L.id] = d; logAct("drill"); } });
  });
  route(/^\/oefen\/mix$/, () => {
    const items = shuffle(upTo(curLesson()).flatMap(id => (lessonById(id).drills || []).map(d => drillItem(d, lname(lessonById(id)))))).slice(0, 25);
    runQuestions(items, { title: T("prac.mix"), onFinish: () => logAct("mix") });
  });

  /* word quiz (multiple choice) */
  route(/^\/oefenen\/quiz$/, (m, q) => {
    const ids = q.l ? q.l.split(",").map(Number).filter(lessonOpen) : upTo(curLesson());
    const pool = vocabFor(ids).filter(it => trText(it.t).length < 60);
    if (pool.length < 4) { $app.innerHTML = `<div class="empty">${Th("q.toofew")}</div>`; return; }
    const items = shuffle(pool).slice(0, 20).map(it => {
      const wrong = shuffle(pool.filter(x => trText(x.t) !== trText(it.t) && x.g !== it.g)).slice(0, 3);
      return Math.random() < 0.5
        ? { q: it.g, a: trText(it.t), opts: [trText(it.t), ...wrong.map(w => trText(w.t))], tropts: true, hint: Th("q.meaning"), say: it.g, play: true, tag: lname(lessonById(it.l)) }
        : { trq: (it.e ? `<span class="emo">${it.e}</span> ` : "") + trHtml(it.t), a: it.g, opts: [it.g, ...wrong.map(w => w.g)], hint: Th("q.indutch"), say: it.g, tag: lname(lessonById(it.l)) };
    });
    runQuestions(items, { title: T("prac.quiz"), back: q.l ? "#/les/" + q.l + "/woorden" : "#/oefenen" });
  });

  /* de or het (and from lesson 10: deze/dit) */
  route(/^\/oefenen\/dehet$/, () => {
    const cl = curLesson(), seen = new Set();
    const pool = vocabFor(upTo(cl)).filter(it => it.s && !seen.has(D.bare(it.g)) && seen.add(D.bare(it.g)));
    if (pool.length < 4) { $app.innerHTML = `<div class="empty">${Th("q.toofew")}</div>`; return; }
    const items = shuffle(pool).slice(0, 20).map(it => {
      const b = D.bare(it.g), note = trHtml(it.t);
      if (cl >= 10 && Math.random() < 0.3) { const near = Math.random() < 0.5; return { q: "___ " + b, a: it.s === "het" ? (near ? "dit" : "dat") : (near ? "deze" : "die"), opts: near ? ["deze", "dit"] : ["die", "dat"], hint: Th(near ? "q.near" : "q.far"), note, say: (it.s === "het" ? (near ? "dit " : "dat ") : (near ? "deze " : "die ")) + b, tag: "deze · dit · die · dat" }; }
      return { q: "___ " + b, a: it.s, opts: ["de", "het"], note, say: it.g, tag: "de · het" };
    });
    runQuestions(items, { title: T("prac.dehet") });
  });

  /* plural */
  route(/^\/oefenen\/meervoud$/, () => {
    const pool = vocabFor(upTo(curLesson())).filter(it => it.pl);
    const items = shuffle(pool).slice(0, 15).map(it => ({ q: it.g + " → twee ___", a: [it.pl, "de " + it.pl], note: trHtml(it.t), say: "twee " + it.pl, hint: Th("q.plural"), tag: lname(lessonById(it.l)) }));
    runQuestions(items, { title: T("prac.plural") });
  });

  /* dictation */
  route(/^\/oefenen\/dictee$/, () => {
    const pool = vocabFor(upTo(curLesson())).filter(it => !/[\/,(…?!]/.test(it.g) && it.g.length < 24);
    const items = shuffle(pool).slice(0, 12).map(it => ({ trq: "🎧", a: [it.g, D.bare(it.g)], note: trHtml(it.t), hint: Th("q.listen"), say: it.g, play: true, tag: lname(lessonById(it.l)) }));
    runQuestions(items, { title: T("prac.dict") });
  });

  /* numbers */
  route(/^\/oefenen\/getallen$/, () => {
    const cl = curLesson(), max = cl >= 10 ? 1000000 : cl >= 4 ? 1000 : cl >= 2 ? 100 : 20;
    const rnd = () => max <= 100 ? Math.floor(Math.random() * (max + 1)) : max <= 1000 ? (Math.random() < .4 ? Math.floor(Math.random() * 100) : Math.floor(Math.random() * 1000))
      : (Math.random() < .4 ? Math.floor(Math.random() * 1000) : Math.random() < .6 ? 1000 + Math.floor(Math.random() * 9000) : Math.floor(Math.random() * 100) * 1000);
    const items = Array.from({ length: 15 }, () => {
      const n = rnd(), w = D.number(n);
      return Math.random() < 0.5
        ? { q: n.toLocaleString("nl-BE") + " → ___", a: D.numberAnswers(n), hint: Th("q.num2word"), say: w }
        : { q: "___", trq: `<span lang="nl" dir="ltr">🎧 ${esc(w)}</span>`, a: [String(n), n.toLocaleString("nl-BE")], latin: true, hint: Th("q.word2num"), say: w, play: true };
    });
    runQuestions(items, { title: T("prac.num") });
  });

  /* clock, prices, dates */
  route(/^\/oefenen\/klok$/, () => {
    const cl = curLesson(), kinds = [["klok", 2], ["prijs", 4], ["datum", 6]].filter(k => k[1] <= Math.max(cl, 2)).map(k => k[0]);
    const R = n => Math.floor(Math.random() * n);
    const items = Array.from({ length: 15 }, () => {
      const k = pick(kinds);
      if (k === "klok") {
        const h = 1 + R(23), m = Math.random() < .3 ? 0 : 5 * (1 + R(11)), w = D.clock(h, m);
        return { q: `🕑 ${h}:${String(m).padStart(2, "0")} — Het is ___`, a: w, hint: `<span lang="nl" dir="ltr">Hoe laat is het?</span>`, say: "Het is " + w[0] };
      }
      if (k === "datum") {
        const d = 1 + R(28), mo = R(12);
        return { q: `📅 ${d}-${mo + 1} → ___`, a: [D.number(d) + " " + D.MONTHS[mo], d + " " + D.MONTHS[mo]], hint: `<span lang="nl" dir="ltr">Welke datum is het?</span> · ${Th("q.date")}`, say: D.number(d) + " " + D.MONTHS[mo] };
      }
      const e = 1 + R(40), c = Math.random() < .3 ? 0 : pick([10, 20, 25, 30, 50, 75, 80, 95, 99]);
      const ew = e === 1 ? ["een", "één"] : D.numberAnswers(e), a = ew.flatMap(x => c ? [x + " euro " + D.number(c), x + " euro en " + D.number(c) + " cent", x + " euro " + D.number(c) + " cent"] : [x + " euro"]);
      return { q: `💶 € ${e},${String(c).padStart(2, "0")} → Het kost ___`, a, hint: `<span lang="nl" dir="ltr">Hoeveel kost het?</span> · ${Th("q.price")}`, say: "Het kost " + a[0] };
    });
    runQuestions(items, { title: T("prac.clock") });
  });

  /* alphabet and sounds */
  route(/^\/oefenen\/alfabet$/, () => {
    const L0 = lessonById(0); if (!L0) return go("#/oefenen");
    const A = L0.alphabet || [], SN = L0.sounds || [];
    const items = [];
    shuffle(A).slice(0, 8).forEach(a => items.push({ trq: "🎧", a: a[0], opts: [a[0], ...shuffle(A.filter(x => x[0] !== a[0])).slice(0, 3).map(x => x[0])], hint: Th("q.letter"), say: a[0].toUpperCase(), play: true }));
    shuffle(SN).slice(0, 8).forEach(s => {
      const others = shuffle(SN.filter(x => x[0] !== s[0] && !x[1].includes(s[0]))).slice(0, 3);
      items.push(Math.random() < 0.5
        ? { trq: "🎧", a: s[1], opts: [s[1], ...others.map(x => x[1])], hint: Th("q.word"), say: s[1], play: true }
        : { trq: `<b class="nlw big" lang="nl" dir="ltr">${esc(s[0])}</b>`, a: s[1], opts: [s[1], ...others.map(x => x[1])], hint: Th("q.sound"), say: s[1] });
    });
    runQuestions(shuffle(items), { title: T("prac.abc") });
  });

  /* building sentences: tap the words in the right order */
  function orderPool(ids) {
    const out = [];
    ids.forEach(id => {
      const l = lessonById(id); if (!l) return;
      (l.vocab || []).forEach(c => c.items.forEach(it => { if (it.ex) out.push({ nl: it.ex.nl, t: it.ex.t, l: id }); }));
      (l.dialogues || []).forEach(d => d.lines.forEach(x => out.push({ nl: x.g, t: x.t, l: id })));
      (l.grammar || []).forEach(g => (g.examples || []).forEach(e => out.push({ nl: e.nl, t: e.t, l: id })));
    });
    return out.filter(x => { const n = x.nl.split(/\s+/).length; return n >= 3 && n <= 9 && !/[–—:;"]/.test(x.nl); });
  }
  route(/^\/oefenen\/zinnen$/, (m, q) => {
    const ids = q.l ? q.l.split(",").map(Number).filter(lessonOpen) : upTo(curLesson()), back = q.l ? "#/les/" + q.l + "/oefeningen" : "#/oefenen";
    const seen = new Set(), items = shuffle(orderPool(ids).filter(x => !seen.has(x.nl) && seen.add(x.nl))).slice(0, 10);
    if (!items.length) { $app.innerHTML = `<div class="empty">${Th("q.none")}<br><br><a class="btn" href="${back}">${Th("btn.back")}</a></div>`; return; }
    let i = 0, ok = 0;
    const strip = s => s.replace(/[.!?]+$/, "");
    function show() {
      if (i >= items.length) { logAct("order"); save(); return results(Math.round(ok / items.length * 100), ok, items.length, back); }
      const it = items[i], words = strip(it.nl).split(/\s+/), order = [];
      let pool = shuffle(words.map((w, k) => ({ w, k })));
      if (pool.every((p, k) => p.k === k) && words.length > 1) pool = pool.slice(1).concat(pool[0]);
      const draw = () => {
        document.getElementById("built").innerHTML = order.length ? order.map((p, k) => `<button type="button" class="chip on" data-b="${k}" lang="nl">${esc(p.w)}</button>`).join("") : `<span class="muted small">${Th("order.empty")}</span>`;
        document.getElementById("pool").innerHTML = pool.map((p, k) => `<button type="button" class="chip" data-p="${k}" lang="nl" ${p.used ? "disabled" : ""}>${esc(p.w)}</button>`).join("");
        document.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { const p = pool[+b.dataset.p]; if (p.used) return; p.used = true; order.push(p); draw(); });
        document.querySelectorAll("[data-b]").forEach(b => b.onclick = () => { const p = order.splice(+b.dataset.b, 1)[0]; p.used = false; draw(); });
      };
      $app.innerHTML = `<div class="sessionbar"><a class="btn sm ghost" href="${back}" aria-label="${Th("btn.close")}">✕</a><div class="progress"><span style="width:${Math.round(i / items.length * 100)}%"></span></div><span class="small muted">${i + 1}/${items.length}</span></div>
        <div class="card"><div class="small muted" style="margin-bottom:6px">🧩 ${Th("prac.order")} · ${esc(lname(lessonById(it.l)))}</div>
        <p class="qhint">${Th("q.order")}</p>${trHtml(it.t, "ordtr")}
        <div class="built" id="built" dir="ltr"></div><div class="chips pool" id="pool" dir="ltr"></div>
        <div class="row" style="margin-top:12px"><button type="button" class="btn" id="hear">🔊</button><span class="spacer"></span><button type="button" class="btn" id="skip">${Th("btn.show")}</button><button type="button" class="btn primary" id="chk">${Th("btn.check")}</button></div><div id="fb"></div></div>`;
      draw();
      document.getElementById("hear").onclick = () => speak(it.nl);
      const judge = give => {
        const good = !give && D.norm(order.map(p => p.w).join(" ")) === D.norm(strip(it.nl));
        if (good) ok++;
        document.querySelectorAll("#pool button, #built button, #chk, #skip").forEach(b => b.disabled = true);
        document.getElementById("fb").innerHTML = `<div class="feedback ${good ? "ok" : "bad"}">${good ? Th("fb.right") : Th("fb.answer")}</div><div class="fullsent">${sayBtn(it.nl)} ${nlHtml(it.nl)}</div>
          <div class="row" style="margin-top:10px"><span class="spacer"></span><button type="button" class="btn primary" id="nxt">${Th("btn.next")}</button></div>`;
        speak(it.nl); markStudied();
        document.getElementById("nxt").onclick = () => { i++; show(); };
        document.getElementById("nxt").focus();
      };
      document.getElementById("chk").onclick = () => { if (order.length < words.length) return toast(T("order.all")); judge(false); };
      document.getElementById("skip").onclick = () => judge(true);
    }
    show();
  });

  /* verbs */
  const verbMeaning = v => { const it = vocabFor(upTo(maxLesson())).find(x => D.bare(x.g) === v.v || D.bare(x.g) === v.pre + v.base); return it ? trText(it.t) : ""; };
  const tensesUpTo = cl => D.TENSES.filter(t => (NL.tenseLesson[t] || 99) <= Math.max(cl, 1));
  route(/^\/oefenen\/werkwoorden$/, (m, q) => {
    const cl = curLesson(), avail = tensesUpTo(cl), verbs = NL.verbs.filter(v => v.l <= cl);
    $app.innerHTML = `<h1>🔁 ${Th("prac.verbs")}</h1>
      <div class="card"><h2>${Th("verbs.tenses")}</h2><div class="chips" id="tsel">${avail.map(t => `<button type="button" class="chip on" data-t="${t}">${Th("tense." + t)}</button>`).join("")}</div>
      <p class="small muted" style="margin-top:8px">${Th("verbs.count", { n: verbs.length, m: lname(lessonById(cl)) })}</p>
      <button type="button" class="btn primary" id="go">${Th("verbs.start")}</button></div>
      <div class="card"><h2>${Th("verbs.tables")}</h2><input type="search" id="vf" placeholder="${Th("verbs.search")}" style="margin-bottom:8px"><div id="vlist"></div></div>`;
    document.querySelectorAll("#tsel .chip").forEach(c => c.onclick = () => c.classList.toggle("on"));
    document.getElementById("go").onclick = () => {
      const ts = [...document.querySelectorAll("#tsel .chip.on")].map(c => c.dataset.t);
      if (!ts.length) return toast(T("verbs.minone"));
      go("#/oefenen/werkwoorden/sessie?t=" + ts.join(","));
    };
    const draw = f => {
      const qf = D.loose(f || "");
      document.getElementById("vlist").innerHTML = verbs.filter(v => !qf || D.loose(v.v + " " + verbMeaning(v)).includes(qf)).map(v => {
        const ts = avail.filter(t => t !== "imp" && D.conjugate(v, t)), im = avail.includes("imp") && D.conjugate(v, "imp"), pp = D.participle(v);
        return `<details class="card flat" style="margin-bottom:8px"><summary>${nlw(v.v)} <span class="muted">– ${esc(verbMeaning(v))}</span>${pp && avail.includes("perf") ? ` <span class="badge" lang="nl" dir="ltr">${esc(pp.aux.map(a => a === "zijn" ? "is" : "heeft").join("/") + " " + pp.pp)}</span>` : ""}</summary>
          <div class="tablewrap" dir="ltr"><table class="gt" lang="nl"><thead><tr><th></th>${ts.map(t => `<th>${Th("tense." + t)}</th>`).join("")}</tr></thead><tbody>${D.PERSONS.map((p, pi) => `<tr><th>${p}</th>${ts.map(t => { const x = D.conjugate(v, t)[pi].join(" / "); return `<td class="say" data-say="${esc(p.split("/")[0] + " " + D.conjugate(v, t)[pi][0])}">${esc(x)}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>
          ${im ? `<p class="small">${Th("tense.imp")}: <b class="say" lang="nl" dir="ltr" data-say="${esc(im[0][0])}">${esc(im[0][0])}!</b></p>` : ""}</details>`;
      }).join("") || `<div class="muted">${Th("dict.none")}</div>`;
    };
    draw(""); document.getElementById("vf").oninput = e => draw(e.target.value);
  });
  route(/^\/oefenen\/werkwoorden\/sessie$/, (m, q) => {
    const cl = curLesson(), only = q.only != null ? +q.only : null, top = Math.max(cl, only || 0);
    const avail = tensesUpTo(top), ts = q.t ? q.t.split(",").filter(t => avail.includes(t)) : avail;
    const verbs = only != null ? NL.verbs.filter(v => v.l === only) : NL.verbs.filter(v => v.l <= cl);
    if (!verbs.length || !ts.length) { $app.innerHTML = `<div class="empty">${Th("q.none")}<br><br><a class="btn" href="#/oefenen/werkwoorden">${Th("btn.back")}</a></div>`; return; }
    const items = []; let guard = 0;
    while (items.length < 20 && guard++ < 500) {
      const v = pick(verbs), t = pick(ts), forms = D.conjugate(v, t); if (!forms) continue;
      const mean = verbMeaning(v), hint = `<span lang="nl" dir="ltr">${esc(v.v)}</span>${mean ? " – " + esc(mean) : ""} · ${Th("tense." + t)}`;
      if (t === "imp") { items.push({ q: `${v.v} → ___ !`, a: forms[0], hint, tag: T("tense.imp"), say: forms[0][0] + "!" }); continue; }
      const p = Math.floor(Math.random() * 7), pron = pick(D.ASK[p]);
      items.push({ q: `${pron} ___`, a: forms[p], hint, tag: T("tense." + t), say: pron.replace(/ \(.*/, "") + " " + forms[p][0] });
    }
    runQuestions(items, { title: only != null ? T("prac.verbs") + " – " + lname(lessonById(only)) : T("prac.verbs"), back: "#/oefenen/werkwoorden", verbs: true,
      onFinish: () => { if (only != null) P.visits[only] = Object.assign({}, P.visits[only], { v: 1 }); } });
  });

  /* =====================================================================
   * Dictionary
   * ===================================================================== */
  route(/^\/woordenboek$/, (m, q) => {
    $app.innerHTML = `<h1>🔍 ${Th("dict.title")}</h1><input type="search" id="s" placeholder="${Th("dict.ph", { lang: LANG(trl()).name })}" value="${esc(q.q || "")}"><div id="res" style="margin-top:10px"></div>`;
    const all = vocabFor(NL.lessons.map(l => l.id)), inp = document.getElementById("s"), res = document.getElementById("res");
    const draw = () => {
      const qq = D.loose(inp.value);
      if (qq.length < 2) { res.innerHTML = `<div class="empty">${Th("dict.min")}</div>`; return; }
      const hits = all.filter(it => D.loose(it.g).includes(qq) || (it.pl && D.loose(it.pl).includes(qq)) || D.loose(trText(it.t)).includes(qq) || D.loose(it.t.en || "").includes(qq)).slice(0, 80);
      res.innerHTML = hits.length ? `<div class="card"><ul class="vlist">${hits.map(it => `<li><div class="wbody"><div class="wrow"><span class="g">${it.e ? `<span class="emo">${it.e}</span> ` : ""}${nlw(it.g)}${gTag(it)}${it.pl ? `<span class="pl" lang="nl" dir="ltr">${Th("w.plural")}: ${esc(it.pl)}</span>` : ""}</span><span class="n">${trHtml(it.t)}<span class="pl"><a href="#/les/${it.l}/woorden">${esc(lessonById(it.l).level + " · " + lname(lessonById(it.l)))}</a></span></span>${sayBtn(it.g)}</div>${exampleHtml(it.ex, true)}</div></li>`).join("")}</ul></div>` : `<div class="empty">${Th("dict.none")}</div>`;
    };
    inp.addEventListener("input", draw); draw(); inp.focus();
  });

  /* =====================================================================
   * Help
   * ===================================================================== */
  route(/^\/uitleg$/, () => {
    $app.innerHTML = `<h1>${Th("help.title")}</h1>
      <button type="button" class="btn primary block" id="tourBtn" style="margin-bottom:14px">🧭 ${Th("tour.again")}</button>
      <div class="card"><ol class="help">${[1, 2, 3, 4].map(n => `<li>${Th("help." + n)}</li>`).join("")}</ol></div>
      <div class="card"><h2>🃏 ${Th("help.cards")}</h2><table class="gt"><tbody>
        ${["again", "hard", "good", "easy"].map(g => `<tr><th>${Th("grade." + g)}</th><td>${Th("help.grade." + g)}</td></tr>`).join("")}</tbody></table>
        <p style="margin-top:10px">${Th("help.dots")}</p></div>
      <div class="card"><h2>📈 ${Th("help.levels")}</h2><p class="muted small">${Th("lessons.cefr")}</p><p class="small">📝 ${Th("help.exam")}</p><ul class="steps plain">${LEVELS.map(lv => `<li><span class="lv on">${lv}</span><div class="body"><b>${Th("lvl." + lv)}</b><div class="small muted">${Th("lvl." + lv + ".d")}</div></div></li>`).join("")}</ul></div>
      <div class="card"><h2>🔊 ${Th("help.sound")}</h2><p>${Th("help.sound.d")}</p><a class="btn primary" href="#/stem">🛠️ ${Th("voice.fix")}</a></div>
      <div class="card"><h2>💾 ${Th("help.save")}</h2><p>${Th("help.save.d")}</p></div>
      <div class="card"><h2>⌨ ${Th("help.kb")}</h2><p>${Th("help.kb.d")}</p></div>`;
    document.getElementById("tourBtn").onclick = () => startTour();
  });

  /* =====================================================================
   * Settings
   * ===================================================================== */
  route(/^\/instellingen$/, () => {
    const s = S();
    $app.innerHTML = `<h1>⚙️ ${Th("set.title")}</h1>
      <div id="pwaSlot" data-all="1"></div>
      <div class="card"><h2>🌐 ${Th("set.langs")}</h2>
        <div class="field"><span>${Th("set.ui")}</span><a class="btn block langpick" href="#/taal">${esc(LANG(ui()).name)} <span class="muted">›</span></a></div>
        <label class="field"><span>${Th("set.tr")}</span><select id="tr"><option value="auto">${Th("set.tr.auto")}</option>${I.langs.filter(l => l.code !== "nl").map(l => `<option value="${l.code}">${esc(l.name)}</option>`).join("")}</select></label>
      </div>
      <div class="card"><h2>🃏 ${Th("set.study")}</h2>
        <label class="field"><span>${Th("set.newper")}</span><input type="number" id="npd" min="0" max="200" value="${s.newPerDay}"></label>
        <label class="field"><span>${Th("set.dir")}</span><select id="dir"><option value="both">${Th("dir.both")}</option><option value="nt">${esc(dirName("nt"))}</option><option value="tn">${esc(dirName("tn"))}</option></select></label>
        <label class="field"><span>${Th("set.mode")}</span><select id="mode"><option value="flip">${Th("mode.flip")}</option><option value="type">${Th("mode.type")}</option></select></label>
        <label class="check"><input type="checkbox" id="acc"> ${Th("set.strict")}</label>
      </div>
      <div class="card"><h2>🔊 ${Th("set.sound")}</h2>
        <label class="check"><input type="checkbox" id="spk"> ${Th("set.autospeak")}</label>
        ${APPV ? `<label class="field"><span>${Th("set.vsrc")}</span><select id="vsrc"><option value="auto">${Th("vsrc.auto")}</option><option value="app">${Th("vsrc.app")}</option><option value="device">${Th("vsrc.device")}</option></select></label>` : ""}
        <div class="grid two">
          <label class="field"><span>${Th("set.accent")}</span><select id="accent"><option value="zuid">${Th("accent.south")}</option><option value="noord">${Th("accent.north")}</option></select></label>
          <label class="field"><span>${Th("set.gender")}</span><select id="gender"><option value="f">${Th("gender.f")}</option><option value="m">${Th("gender.m")}</option></select></label>
        </div>
        ${voices.length > 1 ? `<details class="field"><summary class="small">${Th("set.voice.pick")}</summary><select id="voice" style="margin-top:6px"><option value="">${Th("set.voice.auto")}</option>${voices.map(v => `<option value="${esc(v.name)}">${esc(v.name)} (${esc(v.lang)})</option>`).join("")}</select></details>` : ""}
        <label class="field"><span>${Th("set.rate")}</span><select id="rate"><option value="0.7">${Th("rate.slow")}</option><option value="0.9">${Th("rate.mid")}</option><option value="1">${Th("rate.normal")}</option></select></label>
        <div class="row"><button type="button" class="btn sm" data-vtest>🔊 ${Th("set.test")}</button><a class="btn sm" href="#/stem">🛠️ ${Th("voice.settings")}</a></div>
        <div id="voiceSlot" data-where="set"></div>
        ${androidWeb() ? `<p class="small" style="margin:10px 0 0">📲 ${Th("app.why")} <a href="${APK}">${Th("app.get")}</a></p><p class="small muted" style="margin:4px 0 0">${Th("app.move", { set: T("set.title"), exp: T("set.export"), imp: T("set.import") })}</p>` : ""}
        ${voiceState() === "ok" ? voiceNotes().map(n => `<p class="small muted" style="margin:8px 0 0">${esc(n)}</p>`).join("") : ""}
      </div>
      <div class="card"><h2>🎨 ${Th("set.theme")}</h2>
        <select id="theme"><option value="auto">${Th("theme.auto")}</option><option value="light">${Th("theme.light")}</option><option value="dark">${Th("theme.dark")}</option></select>
      </div>
      <div class="card"><h2>💾 ${Th("set.progress")}</h2>
        <p class="small muted">${Th("set.saved")}</p>
        <div class="row"><button type="button" class="btn" id="exp">📋 ${Th("set.export")}</button><button type="button" class="btn" id="imp">📥 ${Th("set.import")}</button></div>
        <textarea id="io" dir="ltr" placeholder="${Th("set.code.ph")}" style="margin-top:8px"></textarea>
        <hr class="sep"><div class="row"><button type="button" class="btn bad sm" id="reset">${Th("set.reset")}</button><span id="resetAsk" class="row small" hidden>${Th("set.sure")} <button type="button" class="btn bad sm" id="resetYes">${Th("btn.yesdelete")}</button><button type="button" class="btn sm" id="resetNo">${Th("btn.no")}</button></span></div>
      </div>`;
    const $ = id => document.getElementById(id);
    $("tr").value = LANG(s.tr) && s.tr !== "nl" ? s.tr : "auto"; $("dir").value = s.direction; $("mode").value = s.cardMode; $("acc").checked = s.accentStrict;
    $("spk").checked = s.autoSpeak; $("rate").value = String(s.rate); $("theme").value = s.theme; $("accent").value = s.accent === "noord" ? "noord" : "zuid"; $("gender").value = s.gender === "m" ? "m" : "f";
    if ($("voice")) $("voice").value = voices.some(v => v.name === s.voice) ? s.voice : "";
    if ($("vsrc")) $("vsrc").value = s.voiceSrc || "auto";
    const upd = () => {
      const kind = s.gender + s.accent;
      s.tr = $("tr").value; s.newPerDay = Math.max(0, Math.min(200, +$("npd").value || 0)); s.direction = $("dir").value; s.cardMode = $("mode").value;
      s.accentStrict = $("acc").checked; s.autoSpeak = $("spk").checked; s.rate = +$("rate").value; s.theme = $("theme").value; s.accent = $("accent").value; s.gender = $("gender").value; s.voice = $("voice") ? $("voice").value : ""; if ($("vsrc")) s.voiceSrc = $("vsrc").value;
      /* woman/man or the accent changed: a voice picked by name before no longer applies */
      if (s.gender + s.accent !== kind) { s.voice = ""; if (useAppVoice()) appvLoad(true); }
      save(); applyTheme(); toast(T("toast.saved")); render();
    };
    ["tr", "npd", "dir", "mode", "acc", "spk", "rate", "theme", "accent", "gender", "voice", "vsrc"].forEach(id => { if ($(id)) $(id).onchange = upd; });
    $("exp").onclick = () => {
      $("io").value = btoa(unescape(encodeURIComponent(JSON.stringify(P)))); $("io").select();
      try { navigator.clipboard.writeText($("io").value).then(() => toast(T("toast.copied")), () => toast(T("toast.copyself"))); } catch (e) { toast(T("toast.copyself")); }
    };
    $("imp").onclick = () => { const v = $("io").value.trim(); if (!v) return toast(T("toast.paste")); const r = importCode(v); toast(r.msg); if (r.ok) render(); };
    $("reset").onclick = () => { $("resetAsk").hidden = false; };
    $("resetNo").onclick = () => { $("resetAsk").hidden = true; };
    $("resetYes").onclick = () => { P = normalize({ settings: P.settings }); save(); toast(T("toast.reset")); render(); };
  });
  /** merge a code made by "Copy code": per card the newest result stays */
  function importCode(v) {
    let raw = null;
    try { v = v.trim(); raw = JSON.parse(v.startsWith("{") ? v : decodeURIComponent(escape(atob(v.replace(/\s+/g, ""))))); } catch (e) { raw = null; }
    if (!raw || typeof raw !== "object" || Array.isArray(raw) || !raw.cards) return { ok: false, msg: T("toast.badcode") };
    const d = normalize(raw); let n = 0;
    for (const k in d.cards) { const r = d.cards[k], l = P.cards[k]; if (r && typeof r === "object" && (!l || (r.t || 0) > (l.t || 0))) { P.cards[k] = r; n++; } }
    P.days = [...new Set([...P.days, ...d.days])].sort((a, b) => a - b).slice(-400);
    for (const k in d.drills) { const r = d.drills[k], l = P.drills[k]; P.drills[k] = l ? { last: r.last, best: Math.max(l.best || 0, r.best || 0) } : r; }
    for (const k in d.visits) P.visits[k] = Object.assign({}, d.visits[k], P.visits[k]);
    if (d.settings.currentLesson > (P.settings.currentLesson || 0)) P.settings.currentLesson = d.settings.currentLesson;
    for (const lv in d.exams) { const r = d.exams[lv], l = P.exams[lv]; if (r && (!l || (r.best || 0) > (l.best || 0) || (r.passed && !l.passed))) P.exams[lv] = Object.assign({}, l, r, { passed: !!(r.passed || (l && l.passed)), best: Math.max((r.best || 0), (l && l.best) || 0) }); }
    if (lvIdx(d.levelOpen || "A1") > lvIdx(P.levelOpen || "A1")) P.levelOpen = d.levelOpen;
    save();
    return { ok: true, msg: T("toast.imported", { n }) };
  }

  /* =====================================================================
   * A Dutch voice: check it, and the steps to install one on Android, iPhone/iPad, Windows and Mac
   * ===================================================================== */
  const DEVICES = ["and", "ios", "win", "mac"];
  const myDevice = () => { const ua = navigator.userAgent; return isIOS ? "ios" : /android/i.test(ua) ? "and" : /windows/i.test(ua) ? "win" : /macintosh|mac os x/i.test(ua) ? "mac" : "and"; };
  /** the browser and system, short ("Chrome 131 · Android 14"): for whoever helps the learner */
  function browserInfo() {
    const ua = navigator.userAgent;
    const B = [[/SamsungBrowser\/(\d+)/, "Samsung Internet"], [/EdgA?\/(\d+)/, "Edge"], [/(?:Firefox|FxiOS)\/(\d+)/, "Firefox"], [/OPR\/(\d+)/, "Opera"],
      [/CriOS\/(\d+)/, "Chrome"], [/Chrome\/(\d+)/, "Chrome"], [/Version\/(\d+).*Safari/, "Safari"]];
    const hit = B.find(([re]) => re.test(ua)), name = hit ? hit[1] + " " + ua.match(hit[0])[1] : "?";
    const os = (ua.match(/Android [\d.]+|iPhone OS [\d_]+|CPU OS [\d_]+|Windows NT [\d.]+|Mac OS X [\d_.]+|CrOS/) || ["?"])[0].replace(/_/g, ".").replace(/^(iPhone |CPU )OS/, "iOS");
    return { text: name + " · " + os, weak: !!hit && /Samsung|Firefox/.test(hit[1]) && /Android/i.test(ua) };
  }
  route(/^\/stem$/, (m, q) => {
    const st = voiceState(), dev = DEVICES.includes(q.d) ? q.d : myDevice(), v = pickVoice(), bi = browserInfo();
    const status = { ok: `✓ ${Th("voice.ok", { v: v ? v.name : "" })}`, missing: `✗ ${Th("voice.missing")}`, unknown: Th("voice.unknown"),
      bad: `✗ ${Th("voice.bad")}`, none: `✗ ${Th("voice.none")}` }[st];
    const li = (k, extra) => `<li><span>${Th(k)}</span>${extra || ""}</li>`;
    const steps = {
      and: li("voice.and.1", `<a class="btn sm primary" href="https://play.google.com/store/apps/details?id=com.google.android.tts" target="_blank" rel="noopener">▶ ${Th("voice.and.store")}</a>`)
        + li("voice.and.2") + li("voice.and.3") + li("voice.and.4") + li("voice.and.5"),
      ios: li("voice.ios.1") + li("voice.ios.2") + li("voice.ios.3"),
      win: li("voice.win.1", `<a class="btn sm primary" href="ms-settings:speech">⚙️ ${Th("voice.win.open")}</a>`) + li("voice.win.2") + li("voice.win.3"),
      mac: li("voice.mac.1") + li("voice.mac.2") + li("voice.mac.3")
    }[dev];
    /* Android app: no settings to go through; one button for what is missing */
    const ni = NATIVE ? NATIVE.info() : null;
    const main = NATIVE
      ? `<div class="card ${st === "ok" ? "" : "voicewarn"}">${st === "ok"
          ? `<p style="margin-top:0"><b>${status}</b></p><div class="row"><button type="button" class="btn" data-vtest>▶ ${Th("voice.play")}</button></div>
             ${NATIVE.offlineReady() ? "" : `<p class="small">${Th("native.offline")}</p><button type="button" class="btn" data-native="data">⬇️ ${Th("native.download")}</button>`}`
          : st === "unknown" ? `<p class="muted" style="margin:0">…</p>` : nativeFix()}</div>`
      : `<div class="card ${st === "ok" ? "" : "voicewarn"}"><p style="margin-top:0"><b>${status}</b></p>${st === "none" ? "" : `<p>${Th("voice.ask")}</p>${voiceButtons()}`}
        ${bi.weak ? `<p class="small" style="margin-bottom:0">💡 ${Th("voice.chrome")}</p>` : ""}</div>
      ${androidWeb() ? `<div class="card">${appOffer()}</div>` : ""}
      ${st === "none" ? "" : `<div class="card"><h2>${Th("voice.device")}</h2>
        <div class="chips">${DEVICES.map(d => `<a class="chip ${d === dev ? "on" : ""}" href="#/stem?d=${d}">${Th("voice.dev." + d)}</a>`).join("")}</div>
        <ol class="vsteps">${steps}</ol>
        <button type="button" class="btn primary" data-vrecheck>🔄 ${Th("voice.recheck")}</button></div>`}`;
    const own = useAppVoice() ? `<div class="card"><p style="margin-top:0"><b>✓ ${Th("tts.using", { v: appvName() })}</b></p>
        ${appvState === "loading" ? `<p class="small">${Th("tts.loading", { p: Math.round(appvProgress * 100) })}</p>` : `<div class="row"><button type="button" class="btn" data-vtest>▶ ${Th("voice.play")}</button></div>`}</div>
      <h2>${Th("vsrc.device")}</h2>` : "";
    $app.innerHTML = `<a class="btn ghost sm" href="#/instellingen" data-back="#/instellingen">‹ ${Th("set.title")}</a>
      <h1>🔊 ${Th("voice.title")}</h1>
      ${own}
      ${main}
      ${APPV ? `<p class="small" lang="nl" dir="ltr"><a href="#/stemcheck">🔎 Uitspraak van de app-stem controleren (voor begeleiders)</a></p>` : ""}
      <details class="card vinfo"${st === "ok" ? "" : " open"}><summary><b>${Th("voice.info")}</b></summary>
        <p class="small" dir="ltr">${esc(ni ? `${ni.model} · Android ${ni.android} · ${ni.engine === "google" ? "Google" : (ni.defaultEngine || "?")}` : bi.text)} · ${Th("voice.count", { n: allVoices })}</p>
        <p class="small" style="margin-bottom:6px"><b>${Th("voice.dutch")}</b></p>
        ${voices.length ? `<ul class="vlist">${voices.map(x => `<li><div class="wrow"><span class="g" dir="ltr">${esc(x.name)} <span class="pl">${esc(x.lang)}${v && v.name === x.name ? " · ✓" : ""}</span></span>
          <span class="row" style="gap:6px"><button type="button" class="btn sm" data-vtry="${esc(x.name)}">▶</button><button type="button" class="btn sm" data-vuse="${esc(x.name)}">${Th("voice.use")}</button></span></div></li>`).join("")}</ul>`
          : `<p class="small muted">— ${Th("voice.nodutch")}</p>`}
      </details>`;
  });

  /* =====================================================================
   * For supervisors (in Dutch): listen to the app's own voice word by word and sentence by sentence, tick what it
   * says wrong, copy the list. The fixes go into data/tts-fixes.js. Not in the menu: #/stemcheck (link on #/stem).
   * ===================================================================== */
  const SC_KEY = "nederlandsleren.stemcheck";
  route(/^\/stemcheck$/, (m, q) => {
    if (!APPV) { $app.innerHTML = `<div class="empty">Deze browser kan de stem van de app niet afspelen.</div>`; return; }
    const L = lessonById(q.l != null ? +q.l : NL.lessons[0].id) || NL.lessons[0];
    let marked = []; try { marked = JSON.parse(get(SC_KEY) || "[]"); } catch (e) { }
    const row = (text, sentence) => `<li><div class="wrow"><label class="check" style="flex:1;margin:0"><input type="checkbox" data-sc="${esc(text)}" ${marked.includes(text) ? "checked" : ""}> <span lang="nl" dir="ltr" class="${sentence ? "small" : ""}">${esc(text)}</span></label><button type="button" class="btn sm" data-appsay="${esc(text)}" aria-label="▶">▶</button></div></li>`;
    const items = vocabFor([L.id]);
    $app.innerHTML = `<a class="btn ghost sm" href="#/stem">‹ ${Th("voice.title")}</a>
      <h1 lang="nl" dir="ltr">🔎 Uitspraak controleren</h1>
      <div class="card" lang="nl" dir="ltr"><p style="margin-top:0">Luister naar de stem van de app (${esc(appvName())}). Klinkt een woord of zin fout? Vink het aan. Met <b>Kopieer de lijst</b> kopieer je alles wat aangevinkt is (van alle lessen). Stuur die lijst door: dan wordt de uitspraak verbeterd.</p>
        <div class="chips">${NL.lessons.map(l => `<a class="chip ${l.id === L.id ? "on" : ""}" href="#/stemcheck?l=${l.id}">${l.id}</a>`).join("")}</div>
        <div class="row" style="margin-top:10px"><button type="button" class="btn primary" id="scCopy">📋 Kopieer de lijst: ${marked.length}</button><button type="button" class="btn" id="scClear">Lijst leegmaken</button></div>
        <textarea id="scOut" readonly hidden style="margin-top:8px"></textarea></div>
      <div class="card" lang="nl" dir="ltr"><h2 style="margin-top:0">${esc(L.level + " · " + lname(L))}</h2><ul class="vlist">${items.map(it => row(it.g) + (it.ex ? row(it.ex.nl, true) : "")).join("")}</ul></div>`;
    const keep = () => { put(SC_KEY, JSON.stringify(marked)); document.getElementById("scCopy").textContent = "📋 Kopieer de lijst: " + marked.length; };
    $app.querySelectorAll("[data-sc]").forEach(c => c.onchange = () => {
      const t = c.getAttribute("data-sc"); marked = marked.filter(x => x !== t); if (c.checked) marked.push(t); keep();
    });
    document.getElementById("scCopy").onclick = () => {
      const out = document.getElementById("scOut"); out.hidden = false; out.value = marked.join("\n"); out.select();
      try { navigator.clipboard.writeText(out.value).then(() => toast("Gekopieerd ✓"), () => { }); } catch (e) { }
    };
    document.getElementById("scClear").onclick = () => { marked = []; keep(); render(); };
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-appsay]"); if (!b || !APPV) return;
    e.preventDefault(); appSpeak([ttsText(b.getAttribute("data-appsay"))], S().rate);
  });

  /* =====================================================================
   * The app on the home screen (PWA) and without internet
   * ===================================================================== */
  let installEvt = null;
  const WEB = /^https?:$/.test(location.protocol);
  const standalone = () => { try { return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; } catch (e) { return false; } };
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  /** the card "Install the app": on the home page only when it can be installed, in Settings always (with a hint) */
  function fillInstall() {
    const el = document.getElementById("pwaSlot"); if (!el) return;
    if (NATIVE) { el.innerHTML = ""; return; }   // inside the Android app: it is already an app
    const all = el.dataset.all === "1"; let body = "";
    if (!EMBED && !standalone() && (all || !S().pwaHide)) {
      if (installEvt) body = `<button type="button" class="btn primary" id="pwaBtn">📲 ${Th("pwa.btn")}</button>`;
      else if (isIOS && WEB) body = `<p class="small" style="margin:0">${Th("pwa.ios")}</p>`;
      else if (all && WEB) body = `<p class="small" style="margin:0">${Th("pwa.menu")}</p>`;
    }
    el.innerHTML = body ? `<div class="card"><div class="row"><h2 style="margin:0">📲 ${Th("pwa.install")}</h2><span class="spacer"></span>${all ? "" : `<button type="button" class="btn sm" id="pwaHide" aria-label="✕">✕</button>`}</div>
      <p class="small muted">${Th("pwa.why")}</p>${body}</div>` : "";
    const b = document.getElementById("pwaBtn"), x = document.getElementById("pwaHide");
    if (b) b.onclick = () => { const e = installEvt; if (!e) return; installEvt = null; e.prompt(); (e.userChoice || Promise.resolve()).then(fillInstall, fillInstall); };
    if (x) x.onclick = () => { S().pwaHide = 1; save(); fillInstall(); };
  }
  if (!EMBED) {
    window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; fillInstall(); });
    window.addEventListener("appinstalled", () => { installEvt = null; toast(T("pwa.done")); fillInstall(); });
  }
  if (!EMBED && WEB && "serviceWorker" in navigator) {
    try {
      /* only when an older version was running: on the very first visit the page is new already */
      if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener("controllerchange", () => { appUpdated = true; });
      navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).then(() => {
        if (S().ui && !get("nederlandsleren.offline")) { put("nederlandsleren.offline", "1"); setTimeout(() => toast(T("pwa.offline")), 1200); }
      }).catch(() => { });
    } catch (e) { }
  }
  /* ask the browser to keep the progress for good, also when the phone is almost full.
   * Chrome, Edge and Safari decide this silently; Firefox would ask the learner a confusing question: skip it there. */
  if (!EMBED && WEB && navigator.storage && navigator.storage.persist && !/firefox/i.test(navigator.userAgent)) {
    try { navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => { }); } catch (e) { }
  }

  /* =====================================================================
   * Tour: a short walk through the app, after choosing the language (and from Help).
   * The real screen stays visible; the part that is explained is lit up.
   * In two steps the learner tries it: listen with 🔊 and tap a word.
   * ===================================================================== */
  const TOUR_L = 1;   // the lesson used as example
  const TOUR = [
    { k: "tour.1" },
    { r: "/", sel: "#curL", k: "tour.2" },
    { r: "/", sel: "[data-tour=study]", k: "tour.3" },
    { r: "/", sel: "[data-tour=today]", k: "tour.4" },
    { r: "/", sel: ".bottomnav, .topnav", k: "tour.5", menu: true },
    { r: "/les/" + TOUR_L, sel: ".tabs", k: "tour.6" },
    { r: "/les/" + TOUR_L + "/woorden", sel: ".vlist .wrow > .speak", k: "tour.7", act: true },
    { r: "/les/" + TOUR_L + "/woorden", sel: ".vlist .ex .nl .w", k: "tour.8", act: true },
    { sel: "#langBtn", k: "tour.9" },
    { sel: ".topicons [data-nav=uitleg]", k: "tour.10" },
    { k: "tour.11" }
  ];
  let tour = null;
  const shown = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const tourTarget = st => st.sel ? [...document.querySelectorAll(st.sel)].find(shown) || null : null;
  const curRoute = () => (decodeURIComponent(EMBED ? ROUTE : location.hash.replace(/^#/, "")) || "/").split("?")[0];
  function startTour() {
    endTour(true); hidePop();
    const el = document.createElement("div"); el.className = "tour";
    el.innerHTML = `<div class="shade"></div><div class="shade"></div><div class="shade"></div><div class="shade"></div><div class="ring"></div><div class="block"></div><div class="hand" aria-hidden="true">👆</div><div class="tip" role="dialog" aria-modal="true" aria-live="polite"></div>`;
    el.addEventListener("click", e => {
      const b = e.target.closest("[data-tb]"); if (!b) return;
      const a = b.dataset.tb, i = tour.i;
      if (a === "skip") endTour(); else if (a === "back") showStep(i - 1); else if (i >= TOUR.length - 1) endTour(); else showStep(i + 1);
    });
    document.body.appendChild(el); root.classList.add("touring");
    tour = { i: 0, el, key: "", snap: P.visits[TOUR_L] ? JSON.stringify(P.visits[TOUR_L]) : null };
    showStep(0);
    const loop = () => { if (!tour || tour.el !== el) return; placeTour(); tour.raf = requestAnimationFrame(loop); };
    loop();
  }
  function endTour(quiet) {
    if (!tour) return;
    cancelAnimationFrame(tour.raf); tour.el.remove(); root.classList.remove("touring");
    if (tour.snap) P.visits[TOUR_L] = JSON.parse(tour.snap); else delete P.visits[TOUR_L];   // the tour does not count as a visit
    tour = null; S().tour = 1; save(); hidePop();
    if (!quiet) go("#/");
  }
  function showStep(i) {
    const st = TOUR[i], n = TOUR.length, last = i === n - 1;
    tour.i = i; tour.key = ""; hidePop();
    if (st.r && curRoute() !== st.r) go("#" + st.r);
    const menu = st.menu ? `<ul class="tlist">${[["📚", "nav.lessons", "tour.5.l"], ["🃏", "nav.cards", "tour.5.c"], ["✏️", "nav.practice", "tour.5.o"], ["🔍", "nav.dict", "tour.5.d"]]
      .map(([e, a, b]) => `<li><span class="ti" aria-hidden="true">${e}</span><span><b>${Th(a)}</b> – ${Th(b)}</span></li>`).join("")}</ul>` : "";
    const tip = tour.el.querySelector(".tip"), [ab, an] = dirOf(ui()) === "rtl" ? ["›", "‹"] : ["‹", "›"];
    tip.innerHTML = `<div class="row"><span class="tdots" aria-label="${i + 1} / ${n}">${TOUR.map((_, j) => `<i class="${j === i ? "on" : j < i ? "done" : ""}"></i>`).join("")}</span><span class="spacer"></span>
        ${last ? "" : `<button type="button" class="iconbtn" data-tb="skip" aria-label="${Th("tour.skip")}" title="${Th("tour.skip")}">✕</button>`}</div>
      <p>${Th(st.k, { abc: T("lesson.abc") })}</p>${menu}<div class="tgood" hidden>${Th("tour.good")}</div>
      <div class="row">${i === 0 ? `<button type="button" class="btn" data-tb="skip">${Th("tour.skip")}</button>` : !last ? `<button type="button" class="btn" data-tb="back">${ab} ${Th("btn.back")}</button>` : ""}<span class="spacer"></span>
        <button type="button" class="btn primary" data-tb="next">${i === 0 ? Th("tour.go") : last ? Th("tour.end") : Th("btn.next") + " " + an}</button></div>`;
    tour.el.classList.toggle("act", !!st.act);
    const nb = tip.querySelector("[data-tb=next]"); if (nb) nb.focus({ preventScroll: true });
    placeTour();
  }
  /* lights up the part that is explained and puts the text next to it (every frame, so it follows scrolling and resizing) */
  function placeTour() {
    const st = TOUR[tour.i], t = tourTarget(st), W = innerWidth, H = innerHeight, q = tour.el.children;
    const tip = tour.el.querySelector(".tip"), tw = Math.min(400, W - 24), th = tip.offsetHeight;
    let hole = null, x, y;
    /* scroll the part into view (again after the page is drawn anew) */
    if (t && tour.seen !== t && !t.closest(".topbar, .bottomnav")) {
      tour.seen = t; const r = t.getBoundingClientRect();
      if (r.top < 70 || r.bottom > H - 90) t.scrollIntoView({ block: "center" });
    }
    if (t) {
      const r = t.getBoundingClientRect(), p = 6;
      hole = { l: Math.max(0, r.left - p), t: Math.max(0, r.top - p), r: Math.min(W, r.right + p), b: Math.min(H, r.bottom + p) };
      if (hole.r <= hole.l || hole.b <= hole.t) hole = null;
    }
    if (hole) {
      x = Math.max(12, Math.min(W - tw - 12, (hole.l + hole.r) / 2 - tw / 2));
      const below = hole.b + 14, above = hole.t - 14 - th;
      /* a tapped word opens its translation below it: then the text goes above */
      y = st.act && above >= 8 ? above : below + th <= H - 8 ? below : above >= 8 ? above : H - th - 8;
    } else { x = (W - tw) / 2; y = Math.max(8, (H - th) / 2); }
    const key = [W, H, th, x, y, hole && [hole.l, hole.t, hole.r, hole.b].join(",")].join("|");
    if (key === tour.key) return; tour.key = key;
    const set = (el, l, tp, w, h) => { el.style.cssText = `left:${l}px;top:${tp}px;width:${Math.max(0, w)}px;height:${Math.max(0, h)}px`; };
    if (hole) {
      set(q[0], 0, 0, W, hole.t); set(q[1], 0, hole.b, W, H - hole.b); set(q[2], 0, hole.t, hole.l, hole.b - hole.t); set(q[3], hole.r, hole.t, W - hole.r, hole.b - hole.t);
      set(q[4], hole.l, hole.t, hole.r - hole.l, hole.b - hole.t); set(q[5], hole.l, hole.t, hole.r - hole.l, hole.b - hole.t);
      q[6].style.cssText = `left:${(hole.l + hole.r) / 2 - 16}px;top:${hole.b + 2}px`;
    } else { set(q[0], 0, 0, W, H); [1, 2, 3, 4, 5].forEach(k => set(q[k], 0, 0, 0, 0)); q[6].style.cssText = "display:none"; }
    q[4].hidden = !hole; q[6].hidden = !hole || !st.act || tour.done === tour.i;
    tip.style.cssText = `left:${x}px;top:${y}px;width:${tw}px`;
  }
  /* the learner did it: listened, or tapped a word */
  document.addEventListener("click", e => {
    if (!tour) return; const st = TOUR[tour.i];
    if (!st.act || !e.target.closest(st.sel) || e.target.closest(".tour")) return;
    tour.done = tour.i; tour.key = "";
    const g = tour.el.querySelector(".tgood"); if (g) g.hidden = false;
    const nb = tour.el.querySelector("[data-tb=next]"); if (nb) nb.classList.add("pulse");
  }, true);
  document.addEventListener("keydown", e => { if (tour && e.key === "Escape") endTour(); });

  /* =====================================================================
   * Extra parts in other files (js/skills.js, js/sounds.js): they get these helpers
   * ===================================================================== */
  const EXT = {};
  const API = { route, go, render, $app, T, Th, esc, S, P: () => P, save, toast, today, speak, speakAll, sayBtn, slowBtn, spellBtn, LISTEN, SLOW,
    nlHtml, nlw, trHtml, trText, trl, ui, dirOf, LANG, lessons, lessonById, lname, lnum, curLesson, upTo, vocabFor, shuffle, pick,
    runQuestions, results, LEVELS, logAct, markStudied, nlInput, kbBtn, lookup, EXT, EMBED, lvIdx, levelOpen, lessonOpen, lastOfLevel, drillItem };
  (window.NLPlugins || []).forEach(f => { try { f(API); } catch (e) { console.error(e); } });

  /* =====================================================================
   * Start
   * ===================================================================== */
  document.getElementById("langBtn").onclick = () => go("#/taal");
  applyTheme(); applyLang(); render();
  if (S().ui && !S().tour && !/^#\/stem/.test(location.hash)) startTour();   // not on the voice pages (help from a supervisor)
  window.APP = { render, go, lookup, T, P: () => P, speakAll, ttsText, spellText, pickVoice: () => pickVoice() && pickVoice().name, startTour, endTour, tour: () => tour && { i: tour.i, n: TOUR.length, target: !!tourTarget(TOUR[tour.i]) } };
})();
