/* Nederlands leren — the sound trainer ("logopedic" approach): per hard sound
 * 1) how to make it (drawing of the mouth, explanation, a bridge from the learner's own language),
 * 2) hear the difference (word pairs), 3) say it after the example (record yourself and compare),
 * 4) say it yourself (judged by the speech recognition on the phone, if downloaded). Data: data/sounds.js */
(window.NLPlugins = window.NLPlugins || []).push(function (A) {
  "use strict";
  const { route, go, render, $app, T, Th, esc, S, save, toast, speak, sayBtn, slowBtn, nlHtml, ui, dirOf, LANG, shuffle, pick, EXT } = A;
  const P = () => A.P(), SP = window.NLSpeech, I = window.I18N;
  const SOUNDS = () => NL.sounds || [];
  const byId = id => SOUNDS().find(s => s.id === id);
  const inUi = o => { o = o || {}; const u = ui(); return o[u] ? [o[u], u] : o.en ? [o.en, "en"] : [o.nl || "", "nl"]; };

  /* ---------- drawing of the mouth: side view (lips left) and the lips from the front ---------- */
  const TONGUE = {
    "front-high": [80, 84], "front-mid": [82, 93], "front-low": [86, 101], "back-high": [124, 84], "back-low": [124, 104], "mid": [100, 98], "tip": [100, 104]
  };
  function mouthSvg(m) {
    m = m || {};
    const [px, py] = TONGUE[m.tongue] || TONGUE.mid, tipUp = m.tongue === "tip";
    const lips = m.lips || "open";
    const up = { round: [34, 90], spread: [43, 89], open: [40, 86], closed: [40, 95], teeth: [41, 86] }[lips] || [40, 86];
    const lo = { round: [34, 102], spread: [43, 101], open: [40, 108], closed: [40, 97], teeth: [47, 93] }[lips] || [40, 108];
    const tipPt = tipUp ? "59,86" : "57,108";
    const tongue = `M ${tipPt} Q ${tipUp ? "70,90" : "62,98"} ${px - 12},${py} Q ${px + 22},${py - 6} 136,110 L 140,140 L 72,128 Q 60,122 ${tipUp ? "58,96" : "57,112"} Z`;
    const mark = {
      velar: `<path d="M 118 80 l 6 -4 l 6 4 l 6 -4" class="mk"/><circle cx="127" cy="80" r="11" class="mkc"/>`,
      glottal: `<path d="M 138 150 l 5 -4 l 5 4 l 5 -4" class="mk"/><circle cx="146" cy="149" r="10" class="mkc"/>`,
      labiodental: `<circle cx="45" cy="92" r="9" class="mkc"/>`,
      bilabial: `<circle cx="38" cy="96" r="9" class="mkc"/>`,
      alveolar: `<circle cx="60" cy="84" r="9" class="mkc"/>`
    }[m.mark] || "";
    const voice = m.voice ? `<g class="vib"><path d="M 156 142 q 6 4 0 8 q -6 4 0 8"/><path d="M 162 140 q 7 5 0 10 q -7 5 0 10"/></g>` : "";
    /* the lips from the front */
    const front = {
      round: `<ellipse cx="0" cy="0" rx="9" ry="9" class="lipo"/><ellipse cx="0" cy="0" rx="4" ry="4" class="lipi"/>`,
      spread: `<ellipse cx="0" cy="0" rx="20" ry="6" class="lipo"/><ellipse cx="0" cy="0" rx="15" ry="2" class="lipi"/>`,
      open: `<ellipse cx="0" cy="0" rx="15" ry="11" class="lipo"/><ellipse cx="0" cy="0" rx="10" ry="7" class="lipi"/>`,
      closed: `<ellipse cx="0" cy="0" rx="15" ry="6" class="lipo"/><line x1="-13" y1="0" x2="13" y2="0" class="lipl"/>`,
      teeth: `<ellipse cx="0" cy="0" rx="15" ry="8" class="lipo"/><rect x="-9" y="-4" width="18" height="5" rx="1" class="teeth"/><path d="M -12 2 Q 0 6 12 2" class="lipl"/>`
    }[lips] || "";
    return `<svg class="mouth" viewBox="0 0 220 170" role="img" aria-hidden="true">
      <path class="face" d="M 60 10 C 40 20 30 40 32 58 L 20 72 L 34 78 C 32 82 32 84 ${up[0]} ${up[1]} L ${lo[0]} ${lo[1]} C 36 112 38 118 44 124 C 46 136 54 146 70 150 L 118 156 L 132 168"/>
      <path class="palate" d="M 52 84 Q 56 78 64 78 Q 95 66 126 76 Q 136 80 140 90"/>
      <path class="uvula" d="M 140 90 q 2 8 -2 10"/>
      <path class="wall" d="M 150 70 L 152 168"/>
      <path class="teeth" d="M 47 82 l 4 0 l 1 8 l -5 0 z"/>
      <path class="teeth" d="M 50 112 l 5 0 l -1 -7 l -4 0 z"/>
      <path class="tongue" d="${tongue}"/>
      ${mark}${voice}
      <g transform="translate(190 30)"><circle r="24" class="frontbg"/>${front}</g>
    </svg>`;
  }

  /* ---------- the list ---------- */
  const l1 = () => EXT.l1 ? EXT.l1() : "";
  const prog = id => P().sounds[id] || {};
  const score = id => { const p = prog(id); return [p.ear, p.say].filter(x => x != null); };
  function tile(s) {
    const p = prog(s.id), done = score(s.id);
    return `<a class="tile" href="#/klank/${s.id}"><div class="card flat sndtile"><div class="sndname" lang="nl" dir="ltr">${esc(s.name)}</div>
      <div class="small muted" lang="nl" dir="ltr">${esc(s.word)}</div>
      <div class="small">${done.length ? `🎧 ${p.ear != null ? p.ear + "%" : "–"} · 🗣️ ${p.say != null ? p.say + "%" : "–"}` : "&nbsp;"}</div></div></a>`;
  }
  route(/^\/klanken$/, () => {
    const me = l1(), mine = SOUNDS().filter(s => me && (s.hard || []).includes(me)), rest = SOUNDS().filter(s => !mine.includes(s));
    $app.innerHTML = `<h1>👄 ${Th("snd.title")}</h1><p class="muted">${Th("snd.intro")}</p>
      <label class="field"><span>${Th("snd.l1")}</span><select id="l1"><option value="">–</option>${I.langs.filter(l => l.code !== "nl").map(l => `<option value="${l.code}">${esc(l.name)}</option>`).join("")}</select></label>
      ${mine.length ? `<h2>⭐ ${Th("snd.forme")}</h2><div class="grid sndgrid">${mine.map(tile).join("")}</div>` : ""}
      <h2>${Th(mine.length ? "snd.other" : "snd.all")}</h2><div class="grid sndgrid">${rest.map(tile).join("")}</div>`;
    const sel = document.getElementById("l1"); sel.value = me;
    sel.onchange = () => { S().l1 = sel.value || "none"; save(); render(); };
  });

  /* ---------- one sound ---------- */
  let mirrorStream = null;
  function stopMirror() { if (mirrorStream) { mirrorStream.getTracks().forEach(t => t.stop()); mirrorStream = null; } }
  window.addEventListener("hashchange", stopMirror);
  route(/^\/klank\/(\w+)$/, m => {
    const s = byId(m[1]); if (!s) return go("#/klanken");
    stopMirror();
    const [how, hl] = inUi(s.how), me = l1(), br = (s.bridge || {})[me] || (me !== "en" && ui() === "en" ? "" : "");
    const pairs = s.pairs || [], p = prog(s.id), canSay = SP && SP.available();
    $app.innerHTML = `<a class="btn sm ghost" href="#/klanken">‹ ${Th("snd.title")}</a>
      <div class="card"><div class="row"><h1 style="margin:0" lang="nl" dir="ltr">${esc(s.name)}</h1><span class="spacer"></span><span class="nlw big" lang="nl" dir="ltr">${esc(s.word)}</span>${sayBtn(s.word)}${slowBtn(s.word)}</div>
        <div class="howgrid">${mouthSvg(s.mouth)}<div><h2>${Th("snd.how")}</h2><p lang="${hl}" dir="${dirOf(hl)}">${esc(how)}</p>
          ${br ? `<div class="bridge"><b>🌉 ${Th("snd.bridge")}</b><p lang="${me}" dir="${dirOf(me)}" style="margin:4px 0 0">${esc(br)}</p></div>` : ""}
          ${s.mouth && s.mouth.voice ? `<p class="small">🖐️ ${Th("snd.voice")}</p>` : ""}</div></div>
        ${navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? `<button type="button" class="btn sm" id="mirror">🪞 ${Th("snd.mirror")}</button><div id="mirrorBox" hidden><video id="mirrorV" autoplay playsinline muted></video><p class="small muted">${Th("snd.mirror.d")}</p></div>` : ""}
      </div>
      ${pairs.length ? `<div class="card"><h2>1. ${Th("snd.ear")}</h2><p class="small muted">${Th("snd.ear.d")}</p>
        <div class="chips" dir="ltr">${pairs.map(([a, b]) => `<span class="chip"><span lang="nl">${esc(a)}</span> ${sayBtn(a, true)} – <span lang="nl">${esc(b)}</span> ${sayBtn(b, true)}</span>`).join("")}</div>
        <div id="ear" style="margin-top:10px"><button type="button" class="btn primary" id="earGo">${Th("btn.start")}</button>${p.ear != null ? ` <span class="small muted">${Th("snd.best", { n: p.ear })}</span>` : ""}</div></div>` : ""}
      <div class="card"><h2>${pairs.length ? 2 : 1}. ${Th("snd.steps")}</h2><p class="small muted">${Th("snd.steps.d")}</p>
        <ul class="steplist">${s.steps.map((x, k) => `<li><span lang="nl" dir="ltr" class="stx">${esc(x)}</span><span class="spacer"></span>${sayBtn(x, true)}${slowBtn(x)}${canSay ? `<button type="button" class="speak sm" data-recstep="${k}" title="🎙️" aria-label="🎙️">🎙️</button><button type="button" class="speak sm" data-mestep="${k}" title="▶" aria-label="▶" hidden>▶</button>` : ""}</li>`).join("")}</ul></div>
      <div class="card"><h2>${pairs.length ? 3 : 2}. ${Th("snd.say")}</h2><p class="small muted">${Th(s.asr === false ? "snd.noasr" : "snd.say.d")}</p>
        <button type="button" class="btn primary" id="sayGo" ${canSay ? "" : "disabled"}>🎙️ ${Th("btn.start")}</button>${p.say != null ? ` <span class="small muted">${Th("snd.best", { n: p.say })}</span>` : ""}
        ${s.asr === false ? "" : EXT.asrCard ? EXT.asrCard() : ""}</div>`;
    if (EXT.wireAsr) EXT.wireAsr();
    /* mirror: the front camera, only on the screen */
    const mb = document.getElementById("mirror");
    if (mb) mb.onclick = () => {
      const box = document.getElementById("mirrorBox");
      if (mirrorStream) { stopMirror(); box.hidden = true; return; }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false }).then(st => {
        mirrorStream = st; const v = document.getElementById("mirrorV"); if (!v) return stopMirror();
        v.srcObject = st; box.hidden = false;
      }).catch(() => toast(T("snd.nocam")));
    };
    /* say it after the example: record and listen to yourself */
    const takes = {};
    const startRec = b => {
      const k = b.dataset.recstep; b.textContent = "■"; b.classList.add("live");
      const r = SP.record({ silence: 0.9, max: 6 }); b.onclick = () => r.stop();
      r.done.then(x => {
        b.textContent = "🎙️"; b.classList.remove("live"); b.onclick = () => startRec(b); takes[k] = x.url;
        const me2 = document.querySelector(`[data-mestep="${k}"]`); if (me2) { me2.hidden = false; me2.onclick = () => new Audio(takes[k]).play().catch(() => { }); }
        new Audio(x.url).play().catch(() => { });
      }).catch(() => { b.textContent = "🎙️"; b.classList.remove("live"); b.onclick = () => startRec(b); toast(T("sp.nomic")); });
    };
    document.querySelectorAll("[data-recstep]").forEach(b => b.onclick = () => startRec(b));
    /* hear the difference */
    const eg = document.getElementById("earGo");
    if (eg) eg.onclick = () => earQuiz(s);
    const sg = document.getElementById("sayGo");
    if (sg) sg.onclick = () => {
      const known = EXT.asrKnows || (() => true), okPairs = pairs.filter(pr => pr.every(known));
      const items = (okPairs.length ? okPairs : pairs).length ? shuffle((okPairs.length ? okPairs : pairs).flatMap(([a, b]) => [{ text: a, other: b }, { text: b, other: a }])).slice(0, 6)
        : shuffle((s.words || s.steps).filter(w => !/\s/.test(w))).slice(0, 5).map(w => ({ text: w }));
      items.forEach(x => { x.snd = s.id; x.lv = "A1"; });
      EXT.speakSession(items, {
        title: T("snd.title") + " · " + s.name, back: "#/klank/" + s.id, noAuto: s.asr === false,
        onFinish: pct => { const q = P().sounds[s.id] = P().sounds[s.id] || {}; q.say = Math.max(q.say || 0, pct); save(); }
      });
    };
  });

  /* hear the difference: 8 times one word of a pair; which one was it? */
  function earQuiz(s) {
    const box = document.getElementById("ear"); let n = 0, ok = 0;
    const next = () => {
      if (n >= 8) {
        const pct = Math.round(ok / 8 * 100), q = P().sounds[s.id] = P().sounds[s.id] || {};
        q.ear = Math.max(q.ear || 0, pct); save();
        if (EXT.rec) EXT.rec("l", ok / 8, "A1");
        box.innerHTML = `<div class="feedback ${pct >= 75 ? "ok" : "warn"}">${Th("snd.earres", { a: ok, b: 8 })}</div><button type="button" class="btn" id="earGo">${Th("btn.again")}</button>`;
        document.getElementById("earGo").onclick = () => earQuiz(s); return;
      }
      const pr = pick(s.pairs), w = pick(pr);
      box.innerHTML = `<p class="small">${n + 1}/8 · ${Th("q.word")} <button type="button" class="speak sm" data-say="${esc(w)}" data-rate="0.8">🔊</button><button type="button" class="speak sm" data-say="${esc(w)}" data-rate="0.6">🐢</button></p>
        <div class="row" dir="ltr">${shuffle(pr.slice()).map(x => `<button type="button" class="btn big" data-ew="${esc(x)}" lang="nl">${esc(x)}</button>`).join("")}</div><div id="efb"></div>`;
      speak(w, 0.8);
      box.querySelectorAll("[data-ew]").forEach(b => b.onclick = () => {
        const good = b.dataset.ew === w; if (good) ok++; else if (EXT.mistake) EXT.mistake(s.id);
        box.querySelectorAll("[data-ew]").forEach(x => { x.disabled = true; if (x.dataset.ew === w) x.classList.add("ok"); });
        if (!good) b.classList.add("bad");
        document.getElementById("efb").innerHTML = `<div class="row" style="margin-top:8px"><span class="${good ? "okt" : "badt"}">${good ? Th("fb.right") : Th("fb.answer") + " " + esc(w)}</span><span class="spacer"></span><button type="button" class="btn primary" id="enext">${Th("btn.next")}</button></div>`;
        document.getElementById("enext").onclick = () => { n++; next(); };
      });
    };
    next();
  }
});
