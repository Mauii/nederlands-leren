/* Nederlands leren — a test after every level (A1 … C2). Passing it (70%) opens the next level.
 * Parts: vocabulary, grammar, listening, reading, writing, and speaking when the speech recognition is on the phone.
 * The questions come from the lessons of that level; during the test there is no feedback, at the end a score per
 * part, the mistakes with the right answers, and a certificate when passed. A test may be done as often as one likes,
 * and also early: who already knows some Dutch moves on at once. */
(window.NLPlugins = window.NLPlugins || []).push(function (A) {
  "use strict";
  const { route, go, $app, T, Th, esc, S, save, nlHtml, trHtml, trText, ui, lessons, lessonById, lname, vocabFor, shuffle, pick,
    runQuestions, LEVELS, lvIdx, levelOpen, EXT } = A;
  const D = window.DUTCH, P = () => A.P(), SP = window.NLSpeech;
  const PASS = 70;
  const PARTS = [["v", "📚"], ["g", "📘"], ["l", "🎧"], ["r", "📖"], ["w", "✍️"], ["s", "🗣️"]];
  const nextLv = lv => LEVELS[lvIdx(lv) + 1] || "";
  const idsOf = lv => lessons().filter(l => l.level === lv).map(l => l.id);
  const res = lv => P().exams[lv] || null;
  const speakingOn = () => !!(SP && SP.available() && SP.asrInstalled() && !A.EMBED);
  const status = lv => { const r = res(lv); return !r ? T("exam.status.todo") : r.passed ? T("exam.status.passed", { n: r.best }) : T("exam.status.tried", { n: r.best }); };

  /* ---------- where the tests are shown ---------- */
  EXT.examTile = function (lv) {
    const r = res(lv), open = levelOpen(lv);
    return `<a class="tile" href="#/toets/${lv}"><div class="card flat examtile ${r && r.passed ? "passed" : ""} ${open ? "" : "locked"}" style="margin-bottom:10px">
      <div class="lesson-head"><div class="lesson-num">${r && r.passed ? "✓" : open ? "📝" : "🔒"}</div><div style="flex:1"><h3 style="margin:0 0 2px">${Th("exam.title", { lv })}</h3>
      <div class="small muted">${esc(status(lv))}</div></div></div></div></a>`;
  };
  EXT.examCard = function (L) {
    if (!A.lastOfLevel(L) || (res(L.level) || {}).passed) return "";
    return `<div class="card examcard"><h2 style="margin:0 0 4px">📝 ${Th("exam.title", { lv: L.level })}</h2><p class="small" style="margin:0 0 10px">${Th("exam.nextstep", { lv: L.level, next: nextLv(L.level) || L.level })}</p>
      <a class="btn primary" href="#/toets/${L.level}">${Th("exam.go", { lv: L.level })}</a></div>`;
  };

  /* ---------- the questions ---------- */
  const single = it => !/[\/,(…?!]/.test(it.g) && !/\s/.test(D.bare(it.g)) && D.bare(it.g).length <= 14;
  function build(lv) {
    const ids = idsOf(lv), voc = vocabFor(ids).filter(it => trText(it.t) && trText(it.t).length < 60), items = [];
    /* vocabulary: meaning ↔ Dutch */
    shuffle(voc).slice(0, 8).forEach((it, k) => {
      const wrong = shuffle(voc.filter(x => trText(x.t) !== trText(it.t) && x.g !== it.g)).slice(0, 3);
      items.push(k % 2 === 0
        ? { part: "v", q: it.g, a: trText(it.t), opts: [trText(it.t), ...wrong.map(w => trText(w.t))], tropts: true, hint: Th("q.meaning"), review: it.g }
        : { part: "v", trq: (it.e ? `<span class="emo">${it.e}</span> ` : "") + trHtml(it.t), a: it.g, opts: [it.g, ...wrong.map(w => w.g)], hint: Th("q.indutch"), review: trText(it.t) });
    });
    /* grammar: the exercises of the lessons */
    shuffle(ids.flatMap(id => (lessonById(id).drills || []).map(d => A.drillItem(d)))).slice(0, 8).forEach(d => items.push(Object.assign({ part: "g", review: d.q }, d)));
    /* listening: write the word you hear, and which sentence do you hear? */
    shuffle(voc.filter(single)).slice(0, 2).forEach(it => items.push({ part: "l", trq: "🎧", a: [it.g, D.bare(it.g)], hint: Th("q.listen"), say: it.g, play: true, review: "🎧 " + it.g }));
    const ss = EXT.sentences ? EXT.sentences(ids, 10) : [];
    shuffle(ss).slice(0, 3).forEach(s => {
      const others = shuffle(ss.filter(x => x.nl !== s.nl)).slice(0, 2).map(x => x.nl);
      if (others.length === 2) items.push({ part: "l", trq: "🎧", a: s.nl, opts: [s.nl, ...others], hint: Th("q.hearwhich"), say: s.nl, play: true, review: "🎧 " + s.nl });
    });
    /* reading: questions about the texts of this level */
    const qs = EXT.questions ? EXT.questions().filter(q => ids.includes(q.l) && EXT.textOf(q.l, q.title)) : [];
    shuffle(qs).slice(0, 4).forEach(q => {
      const d = EXT.textOf(q.l, q.title);
      const box = `<div class="readbox"><h3 lang="nl" dir="ltr">${esc(d.title)}</h3>${d.lines.map(x => `<p>${x.s ? `<b lang="nl" dir="ltr">${esc(x.s)}:</b> ` : ""}${nlHtml(x.g)}</p>`).join("")}</div><p class="readq">${nlHtml(q.q)}</p>`;
      items.push({ part: "r", trq: box, a: q.opts[0], opts: q.opts, hint: Th("q.read"), review: q.q });
    });
    /* writing: the Dutch word, and a short sentence you hear */
    shuffle(voc.filter(single)).slice(0, 2).forEach(it => items.push({ part: "w", trq: (it.e ? `<span class="emo">${it.e}</span> ` : "") + trHtml(it.t), a: D.headwordAnswers ? D.headwordAnswers(it.g) : [it.g], hint: Th("q.indutch"), review: trText(it.t) }));
    shuffle(ss.filter(s => s.nl.split(/\s+/).length <= 6)).slice(0, 1).forEach(s => items.push({ part: "w", trq: "🎧", a: s.nl, hint: Th("q.writesent"), say: s.nl, play: true, review: "🎧 " + s.nl }));
    return items;
  }
  function speakItems(lv) {
    const ss = (EXT.sentences ? EXT.sentences(idsOf(lv), 7) : []).filter(s => !EXT.asrKnows || EXT.asrKnows(s.nl));
    return shuffle(ss).slice(0, 3).map(s => ({ text: s.nl, t: s.t, lv }));
  }

  /* ---------- the start page of a test ---------- */
  route(/^\/toets\/([ABC][12])$/, m => {
    const lv = m[1]; if (!LEVELS.includes(lv)) return go("#/lessen");
    if (!levelOpen(lv)) return go("#/les/" + idsOf(lv)[0]);
    const r = res(lv), nxt = nextLv(lv), sp = speakingOn(), n = build(lv).length + (sp ? 3 : 0);
    $app.innerHTML = `<a class="btn sm ghost" href="#/lessen">‹ ${Th("nav.lessons")}</a>
      <div class="card"><h1 style="margin-top:0">📝 ${Th("exam.title", { lv })}</h1>
        <p>${Th(nxt ? "exam.intro" : "exam.intro.last", { lv, next: nxt, p: PASS })}</p>
        <h2>${Th("exam.parts")}</h2>
        <ul class="steps plain">${PARTS.filter(([k]) => k !== "s" || sp).map(([k, ico]) => `<li><span class="mark" aria-hidden="true">${ico}</span><div class="body"><b>${Th("exam.part." + k)}</b></div></li>`).join("")}</ul>
        ${sp ? "" : `<p class="small muted">🗣️ ${Th("exam.nos")}</p>`}
        <p class="small muted">${Th("exam.rules")}</p>
        <p class="small"><b>${Th("exam.n", { n, m: Math.round(n * 0.5) + 2 })}</b>${r ? ` · ${esc(status(lv))}` : ""}</p>
        <a class="btn primary block big" href="#/toets/${lv}/start">${Th("exam.start")}</a></div>`;
  });
  route(/^\/toets\/([ABC][12])\/start$/, m => {
    const lv = m[1]; if (!LEVELS.includes(lv) || !levelOpen(lv)) return go("#/lessen");
    const items = shuffle(build(lv));
    runQuestions(items, {
      title: T("exam.title", { lv }), back: "#/toets/" + lv, exam: true,
      onFinish: (pct, log) => {
        const sp = speakingOn() ? speakItems(lv) : [];
        if (!sp.length) return finish(lv, log, null);
        EXT.speakSession(sp, { title: T("exam.title", { lv }) + " · " + T("exam.part.s"), back: "#/toets/" + lv, exam: true, onFinish: (sp, scores) => finish(lv, log, scores) });
      }
    });
  });

  /* ---------- the result ---------- */
  function finish(lv, log, speak) {
    const parts = {};
    log.forEach(x => { const p = parts[x.it.part] = parts[x.it.part] || { ok: 0, n: 0 }; p.n++; if (x.good) p.ok++; });
    if (speak && speak.length) parts.s = { ok: speak.reduce((n, x) => n + x, 0), n: speak.length };
    const ok = Object.values(parts).reduce((n, p) => n + p.ok, 0), n = Object.values(parts).reduce((k, p) => k + p.n, 0);
    const pct = n ? Math.round(ok / n * 100) : 0, passed = pct >= PASS;
    const before = res(lv) || {}, first = passed && !before.passed;
    const pp = {}; for (const k in parts) pp[k] = Math.round(parts[k].ok / parts[k].n * 100);
    P().exams[lv] = { best: Math.max(before.best || 0, pct), last: pct, passed: !!(before.passed || passed), t: passed && !before.passed ? Date.now() : before.t || (passed ? Date.now() : 0), parts: pp };
    /* the test counts for the skills too */
    if (EXT.rec) log.forEach(x => { const k = { l: "l", r: "b", w: "w" }[x.it.part]; if (k) EXT.rec(k, x.good ? 1 : 0, lv); });
    const nxt = nextLv(lv), firstNext = nxt ? lessons().find(l => l.level === nxt) : null;
    if (first && firstNext && (S().currentLesson || 0) < firstNext.id) S().currentLesson = firstNext.id;
    save();
    const weak = Object.keys(pp).filter(k => pp[k] < PASS);
    const practise = { v: "#/kaarten/sessie", g: "#/oefen/mix", l: "#/vaardigheden/l", r: "#/vaardigheden/b", w: "#/vaardigheden/w", s: "#/vaardigheden/s" };
    const wrong = log.filter(x => !x.good);
    const date = new Date(P().exams[lv].t || Date.now()).toLocaleDateString(ui() === "nl" ? "nl-NL" : ui());
    $app.innerHTML = `<div class="card center"><h1 style="margin:0">${passed ? Th("exam.passed") : Th("exam.failed")}</h1>
        <p class="kpi ${passed ? "okt" : "badt"}">${pct}%</p><p class="muted small">${Th("exam.title", { lv })} · ${Th("exam.best", { n: P().exams[lv].best })}</p></div>
      ${passed ? `<div class="card cert"><div class="certmark" aria-hidden="true">🏅</div><h2 style="margin:0">${Th("exam.cert")} ${lv}</h2><p style="margin:6px 0 0">${Th("exam.cert.d", { lv, d: date, n: pct })}</p>
        ${nxt ? `<p class="small" style="margin:8px 0 0">🔓 ${Th("exam.unlocked", { lv: nxt })}</p>` : `<p class="small" style="margin:8px 0 0">${Th("exam.alldone")}</p>`}</div>` : ""}
      <div class="card"><h2>${Th("exam.byparts")}</h2>${PARTS.filter(([k]) => pp[k] != null).map(([k, ico]) => `<div class="partrow"><span>${ico} ${Th("exam.part." + k)}</span><div class="progress"><span style="width:${pp[k]}%" class="${pp[k] >= PASS ? "" : "low"}"></span></div><b>${pp[k]}%</b></div>`).join("")}
        ${!passed && weak.length ? `<p class="small" style="margin-top:10px">${Th("exam.need", { p: PASS })}</p><div class="row">${weak.map(k => `<a class="btn sm" href="${practise[k]}">${PARTS.find(x => x[0] === k)[1]} ${Th("exam.part." + k)}</a>`).join("")}</div>` : ""}</div>
      ${wrong.length ? `<div class="card"><h2>${Th("exam.review")}</h2><ul class="review">${wrong.map(x => `<li><div lang="nl" dir="ltr" class="small muted">${esc(x.it.review || "")}</div>
        <div><span class="small muted">${Th("exam.you")}</span> <span class="badt">${esc(x.val == null ? "–" : x.val)}</span> · <span class="okt" ${x.it.tropts ? "" : 'lang="nl" dir="ltr"'}>${esc(x.sol)}</span></div></li>`).join("")}</ul></div>` : ""}
      <div class="row"><a class="btn" href="#/toets/${lv}">${Th("exam.again")}</a><span class="spacer"></span>${passed && firstNext ? `<a class="btn primary" href="#/les/${firstNext.id}">${Th("exam.tonext", { lv: nxt })}</a>` : `<a class="btn primary" href="#/lessen">${Th("nav.lessons")}</a>`}</div>`;
    window.scrollTo(0, 0);
  }
});
