/* Nederlands leren — the four skills: listening, speaking, writing, understanding.
 * Every answer is kept (P.skills), with the level of the lesson it comes from; the score is the average of the
 * last 30 answers, the level the highest level with at least 70% right. Mistakes are sorted by kind (P.errlog):
 * those give the "points to improve", with a link to the right practice (often the sound trainer). */
(window.NLPlugins = window.NLPlugins || []).push(function (A) {
  "use strict";
  const { route, go, render, $app, T, Th, esc, S, save, toast, today, speak, sayBtn, slowBtn, nlHtml, trHtml, trText, trl, ui,
    lessons, lessonById, lname, curLesson, upTo, vocabFor, shuffle, pick, runQuestions, results, LEVELS, logAct, markStudied, EXT } = A;
  const D = window.DUTCH, P = () => A.P(), SP = window.NLSpeech;
  const SKILLS = [["l", "🎧"], ["s", "🗣️"], ["w", "✍️"], ["b", "📖"]];
  /* words the speech recognition does not know (data/asr-missing.js): not used for judging */
  const ASRMISS = new Set(String(NL.asrMissing || "").split(" ").filter(Boolean));
  const asrKnows = s => !SP || SP.tokens(s).every(w => !ASRMISS.has(w));

  /* ---------- results and mistakes ---------- */
  function rec(k, ok, lv) {
    const p = P(), a = p.skills[k] = p.skills[k] || [];
    a.push({ t: today(), lv: lv || "A1", ok: Math.round(Math.max(0, Math.min(1, ok)) * 100) / 100 });
    if (a.length > 90) a.splice(0, a.length - 90);
  }
  function mistake(c) { if (!c) return; const p = P(); p.errlog.push({ c, t: today() }); if (p.errlog.length > 200) p.errlog.splice(0, p.errlog.length - 200); }
  function stat(k) {
    const a = P().skills[k] || []; if (!a.length) return null;
    const last = a.slice(-30), pct = Math.round(last.reduce((n, x) => n + x.ok, 0) / last.length * 100);
    let level = "";
    LEVELS.forEach(lv => { const xs = a.filter(x => x.lv === lv); if (xs.length >= 5 && xs.reduce((n, x) => n + x.ok, 0) / xs.length >= 0.7) level = lv; });
    return { pct, n: a.length, level };
  }
  /* kinds of mistakes: a sound (→ sound trainer) or a spelling rule */
  const SOUND_OF = { "lang-kort": "lang", "v-f": "vf", "g-ch": "g", "ie-i": "ie", "ei-ij": "ij", "au-ou": "ou" };
  const soundById = id => (NL.sounds || []).find(s => s.id === id);
  function tips() {
    const from = today() - 60, n = {};
    P().errlog.filter(e => e.t >= from).forEach(e => { n[e.c] = (n[e.c] || 0) + 1; });
    return Object.entries(n).filter(([, k]) => k >= 2).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c, k]) => ({ c, k }));
  }
  const LABEL = { "ei-ij": "ei / ij", "au-ou": "au / ou", dt: "d / t / dt", dubbel: "pp / p", "lang-kort": "aa / a", "g-ch": "g / ch", "v-f": "v / f", "z-s": "z / s", "ie-i": "ie / i", "de-het": "de / het" };
  function tipHtml(t) {
    const snd = soundById(t.c) || soundById(SOUND_OF[t.c]);
    const text = soundById(t.c) ? T("tip.sound", { s: snd.name }) : T("tip." + t.c);
    const label = soundById(t.c) ? snd.name : LABEL[t.c] || t.c;
    return `<li><div class="body"><b lang="nl" dir="ltr">${esc(label)}</b> <span class="badge">${t.k}×</span><div class="small">${esc(text)}</div></div>
      ${snd ? `<a class="btn sm" href="#/klank/${snd.id}">${Th("sk.practise")}</a>` : ""}</li>`;
  }

  /* ---------- the learner's own language: which sounds come first ---------- */
  const l1 = () => S().l1 || (ui() !== "nl" ? ui() : "");
  const hardSounds = () => (NL.sounds || []).filter(s => !l1() || (s.hard || []).includes(l1()));
  /** the first hard sound in a Dutch word (for speaking feedback) */
  const GRAPH = [["cl", /^(str|spr|spl|sch|st|sp|sk|sl|sm|sn|sw)/], ["ui", /ui/], ["eu", /eu/], ["uu", /uu|u(?![aeiou])/], ["ij", /ij|ei/], ["ou", /ou|au/],
    ["g", /g|ch/], ["h", /^h/], ["w", /w/], ["pb", /p/], ["vf", /v/], ["ie", /ie/], ["e", /e$|en$/]];
  function soundInWord(w) {
    const hard = new Set(hardSounds().map(s => s.id)), x = String(w).toLowerCase();
    const hit = GRAPH.filter(([id, re]) => re.test(x));
    return (hit.find(([id]) => hard.has(id)) || hit[0] || [])[0] || "";
  }

  /* ---------- spelling: what went wrong, letter by letter ---------- */
  function align(a, b) {
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i].concat(new Array(n).fill(0)));
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    const ops = []; let i = m, j = n;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { ops.unshift([a[i - 1], b[j - 1]]); i--; j--; }
      else if (i > 0 && d[i][j] === d[i - 1][j] + 1) { ops.unshift([a[i - 1], null]); i--; }
      else { ops.unshift([null, b[j - 1]]); j--; }
    }
    return { dist: d[m][n], ops };
  }
  /** "Jij schreef" with the wrong letters marked, "Goed is" with the missing or other letters marked */
  function diffHtml(typed, right) {
    const { ops } = align(typed.toLowerCase(), right.toLowerCase());
    let you = "", good = "", ti = 0, ri = 0;
    ops.forEach(([x, y]) => {
      if (x !== null && y !== null && x === y) { you += esc(typed[ti]); good += esc(right[ri]); ti++; ri++; }
      else {
        if (x !== null) { you += `<mark class="bad">${esc(typed[ti])}</mark>`; ti++; }
        if (y !== null) { good += `<mark class="ok">${esc(right[ri])}</mark>`; ri++; }
      }
    });
    return `<div class="diff" dir="ltr"><div><span class="small muted">${Th("fb.you")}</span> <span lang="nl">${you}</span></div><div><span class="small muted">${Th("fb.correct")}</span> <span lang="nl">${good}</span></div></div>`;
  }
  const RULES = [["ij", "ei", "ei-ij"], ["ei", "ij", "ei-ij"], ["ou", "au", "au-ou"], ["au", "ou", "au-ou"], ["g", "ch", "g-ch"], ["ch", "g", "g-ch"],
    ["v", "f", "v-f"], ["f", "v", "v-f"], ["z", "s", "z-s"], ["s", "z", "z-s"], ["ie", "i", "ie-i"], ["i", "ie", "ie-i"],
    ["ui", "uu", "ui"], ["uu", "ui", "ui"], ["oe", "ui", "ui"], ["oe", "uu", "uu"], ["u", "uu", "uu"], ["eu", "u", "eu"], ["eu", "e", "eu"], ["o", "eu", "eu"],
    ["aa", "a", "lang-kort"], ["a", "aa", "lang-kort"], ["ee", "e", "lang-kort"], ["e", "ee", "lang-kort"], ["oo", "o", "lang-kort"], ["o", "oo", "lang-kort"]];
  ["p", "t", "k", "l", "m", "n", "s", "r", "f", "g", "b", "d"].forEach(c => { RULES.push([c + c, c, "dubbel"], [c, c + c, "dubbel"]); });
  /** the kinds of spelling mistakes: try each rule once and see if the answer gets closer to the right one */
  function spellCats(typed, right) {
    const t = D.norm(typed), r = D.norm(right); if (!t || t === r) return [];
    const base = align(t, r).dist, out = new Set();
    if (D.onlyArticle && D.onlyArticle(typed, right)) out.add("de-het");
    RULES.forEach(([from, to, c]) => {
      let i = t.indexOf(from);
      while (i >= 0) { const x = t.slice(0, i) + to + t.slice(i + from.length); if (align(x, r).dist < base) { out.add(c); break; } i = t.indexOf(from, i + 1); }
    });
    /* d or t at the end of a verb */
    t.split(" ").forEach((w, k) => { const rw = r.split(" ")[k] || ""; if (w !== rw && w.replace(/(dt|d|t)$/, "") === rw.replace(/(dt|d|t)$/, "") && /(d|t)$/.test(rw)) out.add("dt"); });
    if (out.has("dt")) out.delete("dubbel");
    return [...out].slice(0, 2);
  }

  /* ---------- the card on the home and practice page ---------- */
  EXT.skillsCard = function (small) {
    const rows = SKILLS.map(([k, ico]) => {
      const s = stat(k);
      return `<a class="skillrow" href="#/vaardigheden/${k}"><span class="ico" aria-hidden="true">${ico}</span><span class="nm">${Th("sk." + k)}</span>
        <span class="bar"><span style="width:${s ? s.pct : 0}%"></span></span><span class="small muted pc">${s ? s.pct + "%" : "–"}</span></a>`;
    }).join("");
    return `<div class="card skills"><div class="row"><h2 style="margin:0">${Th("sk.title")}</h2><span class="spacer"></span><a class="btn sm" href="#/vaardigheden">${Th(small ? "sk.more" : "sk.open")}</a></div>
      <div class="skillrows">${rows}</div>${small ? "" : `<a class="tile" href="#/klanken"><div class="card flat" style="margin:10px 0 0"><h3 style="margin:0">👄 ${Th("snd.title")}</h3><p class="small muted" style="margin:4px 0 0">${Th("sk.sounds.d")}</p></div></a>`}</div>`;
  };

  /* ---------- the skills page ---------- */
  route(/^\/vaardigheden$/, () => {
    const tp = tips();
    $app.innerHTML = `<h1>🎯 ${Th("sk.title")}</h1><p class="muted">${Th("sk.intro")}</p>
      <div class="grid two">${SKILLS.map(([k, ico]) => {
        const s = stat(k);
        return `<div class="card skill"><h2 style="margin:0 0 4px"><span aria-hidden="true">${ico}</span> ${Th("sk." + k)}</h2><p class="small muted" style="margin:0 0 8px">${Th("sk." + k + ".d")}</p>
          <div class="progress"><span style="width:${s ? s.pct : 0}%"></span></div>
          <div class="row small" style="margin:6px 0 10px"><span>${s ? Th("sk.score", { n: s.pct }) : Th("sk.none")}</span><span class="spacer"></span>${s && s.level ? `<span class="badge brand">${Th("sk.level", { lv: s.level })}</span>` : ""}</div>
          <a class="btn primary block" href="#/vaardigheden/${k}">${Th("btn.start")}</a></div>`;
      }).join("")}</div>
      <div class="card"><h2>💡 ${Th("sk.tips")}</h2>${tp.length ? `<ul class="steps plain">${tp.map(tipHtml).join("")}</ul>` : `<p class="muted small">${Th("sk.tips.none")}</p>`}</div>
      <a class="tile" href="#/klanken"><div class="card"><h2 style="margin:0">👄 ${Th("snd.title")}</h2><p class="small muted" style="margin:4px 0 0">${Th("sk.sounds.d")}</p></div></a>
      ${EXT.asrCard()}`;
    EXT.wireAsr();
  });

  /* ---------- the download of the speech recognition (on the phone itself) ---------- */
  EXT.asrCard = function () {
    if (!SP || !SP.available() || A.EMBED) return "";   // (the preview copy has no speech recognition files)
    if (SP.asrInstalled()) return `<p class="small muted asrline">✅ ${Th("asr.on")} · <button type="button" class="linkbtn" id="asrRemove">${Th("asr.remove")}</button></p>`;
    return `<div class="card asr" id="asrCard"><h2 style="margin:0 0 6px">🎙️ ${Th("asr.title")}</h2><p class="small" style="margin:0 0 6px">${Th("asr.d")}</p><p class="small muted" style="margin:0 0 10px">🔒 ${Th("asr.private")}</p>
      <button type="button" class="btn primary" id="asrBtn">⬇️ ${Th("asr.btn")}</button><div class="progress" id="asrBar" hidden style="margin-top:10px"><span></span></div><p class="small" id="asrMsg" style="margin:6px 0 0"></p></div>`;
  };
  EXT.wireAsr = function (after) {
    const b = document.getElementById("asrBtn"), rm = document.getElementById("asrRemove");
    if (rm) rm.onclick = () => SP.removeAsr().then(() => { toast(T("asr.removed")); render(); });
    if (!b) return;
    b.onclick = () => {
      const bar = document.getElementById("asrBar"), msg = document.getElementById("asrMsg");
      b.disabled = true; bar.hidden = false;
      SP.loadAsr(f => { bar.firstElementChild.style.width = Math.round(f * 100) + "%"; msg.textContent = T("asr.loading", { n: Math.round(f * 100) }); })
        .then(() => { msg.textContent = T("asr.ready"); toast(T("asr.ready")); setTimeout(() => after ? after() : render(), 900); })
        .catch(() => { msg.textContent = T("asr.error"); b.disabled = false; });
    };
  };

  /* ---------- material ---------- */
  const lvOf = id => (lessonById(id) || {}).level || "A1";
  const singleWord = it => !/[\/,(…?!]/.test(it.g) && !/\s/.test(D.bare(it.g)) && D.bare(it.g).length <= 14;
  function sentences(ids, max) {
    const out = [];
    ids.forEach(id => { const L = lessonById(id); if (!L) return;
      (L.vocab || []).forEach(c => c.items.forEach(it => { if (it.ex) out.push({ nl: it.ex.nl, t: it.ex.t, l: id, lv: L.level }); }));
      (L.dialogues || []).forEach(d => d.lines.forEach(x => out.push({ nl: x.g, t: x.t, l: id, lv: L.level })));
    });
    return out.filter(s => { const n = s.nl.split(/\s+/).length; return n >= 2 && n <= (max || 10) && !/[…(]/.test(s.nl); });
  }
  /* sentences with a translation in the learner's language (A1 has all languages; later lessons English) */
  const hasTr = s => !!(s.t || {})[trl()];
  const pairsFor = () => { const hs = hardSounds().filter(s => (s.pairs || []).length); return (hs.length ? hs : (NL.sounds || []).filter(s => (s.pairs || []).length)); };
  function pairItem(onlyAsr) {
    const snds = pairsFor().filter(s => !onlyAsr || s.asr !== false); if (!snds.length) return null;
    const s = pick(snds), prs = s.pairs.filter(p => !onlyAsr || p.every(asrKnows)), pr = pick(prs.length ? prs : s.pairs), which = Math.random() < 0.5 ? 0 : 1;
    return { snd: s.id, target: pr[which], other: pr[1 - which], lv: "A1" };
  }

  /* ---------- listening ---------- */
  route(/^\/vaardigheden\/l$/, () => {
    const ids = upTo(curLesson()), cl = curLesson(), items = [];
    const words = shuffle(vocabFor(ids).filter(singleWord)).slice(0, 4);
    words.forEach(it => items.push({ trq: "🎧", a: [it.g, D.bare(it.g)], note: trHtml(it.t), hint: Th("q.listen"), say: it.g, play: true, lv: lvOf(it.l), kind: "write", tag: lname(lessonById(it.l)) }));
    for (let k = 0; k < 3; k++) { const p = pairItem(); if (p) items.push({ trq: "🎧", a: p.target, opts: [p.target, p.other], hint: Th("q.word"), say: p.target, play: true, lv: "A1", snd: p.snd }); }
    const ss = sentences(ids, 9).filter(hasTr);
    if (ss.length >= 4) shuffle(ss).slice(0, 3).forEach(s => {
      const others = shuffle(ss.filter(x => trText(x.t) !== trText(s.t))).slice(0, 2);
      items.push({ trq: "🎧", a: trText(s.t), opts: [trText(s.t), ...others.map(x => trText(x.t))], tropts: true, hint: Th("q.hearmeaning"), say: s.nl, play: true, lv: s.lv });
    });
    else shuffle(vocabFor(ids)).slice(0, 3).forEach(it => {
      const others = shuffle(vocabFor(ids).filter(x => trText(x.t) !== trText(it.t))).slice(0, 2);
      items.push({ trq: "🎧", a: trText(it.t), opts: [trText(it.t), ...others.map(x => trText(x.t))], tropts: true, hint: Th("q.meaning"), say: it.g, play: true, lv: lvOf(it.l) });
    });
    session("l", shuffle(items));
  });

  /* ---------- writing ---------- */
  route(/^\/vaardigheden\/w$/, () => {
    const ids = upTo(curLesson()), items = [];
    shuffle(vocabFor(ids).filter(singleWord)).slice(0, 4).forEach(it => items.push({ trq: (it.e ? `<span class="emo">${it.e}</span> ` : "") + trHtml(it.t), a: D.headwordAnswers ? D.headwordAnswers(it.g) : [it.g], hint: Th("q.indutch"), say: it.g, lv: lvOf(it.l), kind: "write" }));
    shuffle(sentences(ids, 6)).slice(0, 3).forEach(s => items.push({ trq: "🎧", a: s.nl, hint: Th("q.writesent"), say: s.nl, play: true, lv: s.lv, kind: "write" }));
    const drills = shuffle(ids.flatMap(id => (lessonById(id).drills || []).filter(d => !d.opts && /_{3}/.test(d.q || "")).map(d => Object.assign({ lv: lvOf(id), kind: "write" }, d, { hint: d.hint ? `<span lang="nl" dir="ltr">${esc(d.hint)}</span>` : "" }))));
    drills.slice(0, 3).forEach(d => items.push(d));
    session("w", shuffle(items));
  });

  /* ---------- understanding (reading) ---------- */
  let QS = null;
  function questions() {
    if (QS) return QS; QS = [];
    let cur = null;
    String(NL.questionText || "").split("\n").forEach(l => {
      l = l.trim(); if (!l) return;
      const h = l.match(/^#\s*(\d+)\s*\|\s*(.+)$/); if (h) { cur = { l: +h[1], title: h[2].trim() }; return; }
      const m = l.match(/^(.*?)\s*\{([^}]*)\}\s*$/); if (!m || !cur) return;
      QS.push({ l: cur.l, title: cur.title, q: m[1].trim(), opts: m[2].split("|").map(x => x.trim()) });
    });
    return QS;
  }
  const textOf = (l, title) => ((lessonById(l) || {}).dialogues || []).find(d => d.title === title);
  route(/^\/vaardigheden\/b$/, () => {
    const ids = upTo(curLesson()), items = [];
    const qs = shuffle(questions().filter(q => ids.includes(q.l) && textOf(q.l, q.title))).slice(0, 5);
    qs.forEach(q => {
      const d = textOf(q.l, q.title);
      const box = `<div class="readbox"><div class="small muted">📖 ${esc(lname(lessonById(q.l)))}</div><h3 lang="nl" dir="ltr">${esc(d.title)}</h3>${d.lines.map(x => `<p>${x.s ? `<b lang="nl" dir="ltr">${esc(x.s)}:</b> ` : ""}${nlHtml(x.g)}</p>`).join("")}</div><p class="readq">${nlHtml(q.q)}</p>`;
      items.push({ trq: box, a: q.opts[0], opts: q.opts, hint: Th("q.read"), lv: lvOf(q.l) });
    });
    const ss = sentences(ids, 12).filter(hasTr);
    shuffle(ss).slice(0, 3).forEach((s, k) => {
      const others = shuffle(ss.filter(x => x.nl !== s.nl && trText(x.t) !== trText(s.t))).slice(0, 2);
      if (others.length < 2) return;
      items.push(k % 2
        ? { trq: trHtml(s.t), a: s.nl, opts: [s.nl, ...others.map(x => x.nl)], hint: Th("q.whichsent"), lv: s.lv }
        : { q: s.nl, a: trText(s.t), opts: [trText(s.t), ...others.map(x => trText(x.t))], tropts: true, hint: Th("q.meaning"), lv: s.lv });
    });
    session("b", shuffle(items));
  });

  /** a session with the question runner: every answer counts for the skill, mistakes are sorted */
  function session(k, items) {
    runQuestions(items, {
      title: T("sk." + k), back: "#/vaardigheden",
      onAnswer: (it, r) => {
        if (!r.first) return "";
        rec(k, r.good ? 1 : 0, it.lv);
        let extra = "";
        if (!r.good && it.snd) mistake(it.snd);
        if (!r.good && it.kind === "write" && r.val) {
          spellCats(r.val, r.sol).forEach(mistake);
          extra = diffHtml(r.val.trim(), r.sol);
        }
        return extra;
      },
      onFinish: () => logAct("skill" + k)
    });
  }

  /* ---------- speaking ---------- */
  route(/^\/vaardigheden\/s$/, () => {
    const ids = upTo(curLesson());
    const ss = shuffle(sentences(ids, 7).filter(s => asrKnows(s.nl))).slice(0, 6).map(s => ({ text: s.nl, t: s.t, lv: s.lv, l: s.l }));
    const pr = [pairItem(true), pairItem(true)].filter(Boolean).map(p => ({ text: p.target, other: p.other, snd: p.snd, lv: "A1" }));
    speakSession(ss.concat(pr), { title: T("sk.s"), back: "#/vaardigheden", k: "s" });
  });

  /** the speaking runner (also used by the sound trainer): say it, get feedback, compare with the example */
  function speakSession(items, opts) {
    let i = 0, total = 0, done = 0;
    const scores = [];
    if (!items.length) { $app.innerHTML = `<div class="empty">${Th("q.none")}<br><br><a class="btn" href="${opts.back}">${Th("btn.back")}</a></div>`; return; }
    const auto = () => !opts.noAuto && SP && SP.asrInstalled();
    function show() {
      if (i >= items.length) {
        const pct = Math.round(scores.reduce((n, x) => n + x, 0) / Math.max(1, scores.length) * 100);
        logAct("skill" + (opts.k || "s")); save();
        if (opts.exam) return opts.onFinish(pct, scores);
        if (opts.onFinish) opts.onFinish(pct);
        return results(pct, scores.filter(x => x >= 0.75).length, scores.length, opts.back);
      }
      const it = items[i], word = !/\s/.test(it.text.trim());
      $app.innerHTML = `<div class="sessionbar"><a class="btn sm ghost" href="${opts.back}" aria-label="${Th("btn.close")}">✕</a><div class="progress"><span style="width:${Math.round(i / items.length * 100)}%"></span></div><span class="small muted">${i + 1}/${items.length}</span></div>
        <div class="card"><div class="small muted" style="margin-bottom:6px">🗣️ ${esc(opts.title)}</div>
          <p class="qhint">${Th(word ? "sp.sayword" : "sp.say")}</p>
          <div class="saybig"><span>${nlHtml(it.text)}</span> ${sayBtn(it.text)}${A.slowBtn(it.text)}</div>
          ${it.t ? `<div class="small" style="margin-top:4px">${trHtml(it.t)}</div>` : ""}
          <div class="mic"><button type="button" class="btn primary big" id="rec">🎙️ ${Th("sp.rec")}</button><div class="meter" aria-hidden="true"><span id="lvl"></span></div></div>
          ${SP && SP.available() ? `<p class="small muted" style="margin:4px 0 0">🔒 ${Th("asr.private")}</p>` : `<p class="small">${Th("sp.nomic")}</p>`}
          <div id="fb"></div></div>`;
      const btn = document.getElementById("rec");
      if (!SP || !SP.available()) { btn.disabled = true; selfRate(it, null); return; }
      let rec = null;
      btn.onclick = () => {
        if (rec) { rec.stop(); return; }
        btn.textContent = "■ " + T("sp.stop"); btn.classList.add("live");
        document.getElementById("fb").innerHTML = `<p class="small muted">${Th("sp.listening")}</p>`;
        rec = SP.record({ onLevel: v => { const l = document.getElementById("lvl"); if (l) l.style.width = Math.round(v * 100) + "%"; } });
        rec.done.then(r => {
          rec = null; btn.textContent = "🎙️ " + T("sp.again"); btn.classList.remove("live");
          if (!r.spoke) { document.getElementById("fb").innerHTML = `<div class="feedback warn">${Th("sp.quiet")}</div>`; return; }
          if (!auto()) return selfRate(it, r);
          document.getElementById("fb").innerHTML = `<p class="small muted">${Th("sp.thinking")}</p>`;
          const words = it.other ? [D.norm(it.text), D.norm(it.other)] : SP.tokens(it.text);
          SP.recognize(r.pcm, r.rate, words).then(res => judged(it, r, res)).catch(() => selfRate(it, r));
        }).catch(() => { rec = null; btn.textContent = "🎙️ " + T("sp.rec"); btn.classList.remove("live"); document.getElementById("fb").innerHTML = `<div class="feedback bad">${Th("sp.nomic")}</div>`; });
      };
    }
    const meBtn = r => r ? `<button type="button" class="btn sm" id="me">▶ ${Th("sp.me")}</button>` : "";
    function wireMe(r) { const b = document.getElementById("me"); if (b && r) b.onclick = () => { const a = new Audio(r.url); a.play().catch(() => { }); }; }
    function nextBtn() { return `<div class="row" style="margin-top:10px"><span class="spacer"></span><button type="button" class="btn primary" id="nxt">${Th("btn.next")}</button></div>`; }
    function keep(it, score) {
      if (it.scored) { scores[scores.length - 1] = Math.max(scores[scores.length - 1], score); return; }
      it.scored = true; scores.push(score);
      if (opts.k) rec(opts.k, score, it.lv);
      if (opts.onItem) opts.onItem(it, score);
    }
    function judged(it, r, res) {
      let html, score;
      if (it.other) {
        const v = SP.scorePair(it.text, it.other, res);
        score = v === "ok" ? 1 : v === "other" ? 0 : 0.5;
        if (v === "other" && it.snd) mistake(it.snd);
        html = `<div class="feedback ${v === "ok" ? "ok" : v === "other" ? "bad" : "warn"}">${v === "ok" ? Th("pair.ok", { w: it.text }) : v === "other" ? Th("pair.other", { w: it.other, t: it.text }) : Th("pair.unclear")}</div>`;
      } else {
        const sc = SP.scoreSentence(it.text, res); score = sc.score;
        sc.words.filter(w => w.st !== "ok").slice(0, 2).forEach(w => mistake(soundInWord(w.w)));
        html = `<div class="feedback ${score >= 0.85 ? "ok" : score >= 0.5 ? "warn" : "bad"}">${Th("sp.result", { n: Math.round(score * 100) })}</div>
          <div class="heard" dir="ltr" lang="nl">${sc.words.map(w => `<span class="hw ${w.st}">${esc(w.w)}</span>`).join(" ")}</div><p class="small muted">${Th("sp.legend")}</p>`;
      }
      keep(it, score);
      document.getElementById("fb").innerHTML = html + `<div class="row">${meBtn(r)}${sayBtn(it.text)}<span class="small muted">${Th("sp.model")}</span></div>` + nextBtn();
      wireMe(r); document.getElementById("nxt").onclick = () => { i++; show(); };
    }
    /* without automatic judging: listen to yourself, compare, and say how it went */
    function selfRate(it, r) {
      document.getElementById("fb").innerHTML = `${r ? `<div class="row">${meBtn(r)}${sayBtn(it.text)}<span class="small muted">${Th("sp.model")}</span></div>` : ""}
        <p class="qhint" style="margin-top:8px">${Th("sp.self")}</p>
        <div class="row selfrate"><button type="button" class="btn ok" data-s="1">👍 ${Th("sp.self.good")}</button><button type="button" class="btn warn" data-s="0.5">🤏 ${Th("sp.self.almost")}</button><button type="button" class="btn bad" data-s="0">👎 ${Th("sp.self.no")}</button></div>
        ${auto() ? "" : `<p class="small muted">${Th("sp.tipauto")}</p>`}`;
      wireMe(r);
      document.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { keep(it, +b.dataset.s); if (+b.dataset.s < 1 && it.snd) mistake(it.snd); i++; show(); });
    }
    if (auto() && !SP.asrReady()) { $app.innerHTML = `<div class="empty">⏳ ${Th("asr.starting")}</div>`; SP.loadAsr().then(show, show); }
    else show();
  }
  EXT.speakSession = speakSession; EXT.asrKnows = asrKnows; EXT.sentences = sentences; EXT.questions = questions; EXT.textOf = textOf;
  EXT.rec = rec; EXT.mistake = mistake; EXT.l1 = l1; EXT.hardSounds = hardSounds;
});
