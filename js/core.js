/* Nederlands leren — data registry. Each data/lessonXX.js calls NL.lesson({...}).
 *
 * Translations are columns separated by " | ", always in this order:   en | ar | fa | kmr | ckb | so | ru | uk | hy | tr
 * (a column may stay empty; then English is shown)
 *
 * words:   "# 👋 Categorie", then one word per line:   🍞 het brood ~ broden | bread | خبز | …
 *          emoji at the start is optional · "de"/"het" gives the article · "~" = plural
 *          a line "> Dutch example sentence. | en | ar | …" right below a word is its example (translations optional)
 * texts:   "## Titel | en | ar | …", then lines   Naam: Nederlandse zin. | en | ar | …   (name optional)
 * drills:  zin met ___ > antwoord / ook goed [hint] {keuze|keuze}
 * grammar: [{ id, title (Dutch), x: { nl, en, ar, … : html }, t: [tabeltekst], ex: "Nederlands | en | ar …\n…" }]
 *          tabeltekst: 1e regel = titel, 2e = kolommen (a|b|c), daarna rijen; elke cel is Nederlands
 *          in x: <b>…</b> = a Dutch word or sentence (can be listened to)
 * sounds:  [["ui", "het huis", "œy"], …]   letters, example word, IPA
 * verbs.js: les|infinitief (op+bellen, zich wassen)|verleden tijd ev/mv|voltooid deelwoord|hulpww (zijn, beide)|tegenwoordige tijd: ik-vorm of ik,jij,hij[,wij[,u]]|gebiedende wijs
 *           leeg = regelmatig, - = bestaat niet
 */
(function () {
  "use strict";
  const TR = ["en", "ar", "fa", "kmr", "ckb", "so", "ru", "uk", "hy", "tr"];
  const lines = t => String(t || "").split("\n").map(x => x.trim()).filter(Boolean);
  const EMOJI = /^((?:[0-9#*]\uFE0F?\u20E3|\p{Extended_Pictographic}|\p{Regional_Indicator})(?:\uFE0F|\u200D|\u20E3|\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator})*)\s+/u;
  /** "nl | en | ar …" -> { nl, t: { en, ar, … } } */
  function multi(s) {
    const p = String(s).split("|").map(x => x.trim()), t = {};
    TR.forEach((c, i) => { if (p[i + 1]) t[c] = p[i + 1]; });
    return { nl: p[0], t };
  }
  function words(t) {
    const out = []; let last = null;
    lines(t).forEach(l => {
      if (l.startsWith("# ")) { out.push({ cat: l.slice(2).trim(), items: [] }); last = null; return; }
      if (l.startsWith("> ")) { if (last) last.ex = multi(l.slice(2)); return; }
      const m = multi(l), it = { t: m.t };
      let g = m.nl;
      const e = g.match(EMOJI); if (e) { it.e = e[1]; g = g.slice(e[0].length).trim(); }
      const pi = g.indexOf(" ~ "); if (pi >= 0) { it.pl = g.slice(pi + 3).trim(); g = g.slice(0, pi).trim(); }
      const a = g.match(/^(de|het) /); if (a && !g.includes(" / ")) it.s = a[1];
      it.g = g;
      if (!out.length) out.push({ cat: "", items: [] });
      out[out.length - 1].items.push(it); last = it;
    });
    return out;
  }
  function texts(t) {
    const out = [];
    lines(t).forEach(l => {
      if (l.startsWith("## ")) { const m = multi(l.slice(3)); out.push({ title: m.nl, tt: m.t, lines: [] }); return; }
      if (!out.length) out.push({ title: "", tt: {}, lines: [] });
      const sp = l.match(/^([^:|]{1,24}):\s+(.*)$/), m = multi(sp ? sp[2] : l);
      out[out.length - 1].lines.push({ s: sp ? sp[1].trim() : "", g: m.nl, t: m.t });
    });
    return out;
  }
  const cut = (s, sep) => { const i = s.lastIndexOf(sep); return i < 0 ? [s, ""] : [s.slice(0, i).trim(), s.slice(i + sep.length).trim()]; };
  function drills(t) {
    return lines(t).map(l => {
      const d = {};
      l = l.replace(/\s*\{([^}]*)\}/, (m, o) => { d.opts = o.split("|").map(x => x.trim()); return ""; });
      l = l.replace(/\s*\[([^\]]*)\]/, (m, h) => { d.hint = h; return ""; });
      const [q, a] = cut(l, " > ");
      d.q = q; const as = a.split(" / ").map(x => x.trim()); d.a = as.length > 1 ? as : as[0];
      return d;
    });
  }
  function table(t) {
    const r = lines(t);
    return { caption: r[0], head: r[1].split("|").map(x => x.trim()), rows: r.slice(2).map(x => x.split("|").map(y => y.trim())) };
  }
  const NL = window.NL = {
    TR, multi,
    lessons: [], verbs: [],
    lesson(l) {
      l.tt = multi("|" + (l.tt || "")).t;
      l.vocab = words(l.words); l.dialogues = texts(l.texts); l.drills = drills(l.drills);
      l.grammar = (l.grammar || []).map(g => Object.assign({}, g, { tables: (g.t || []).map(table), examples: lines(g.ex).map(multi) }));
      if (typeof l.alphabet === "string") l.alphabet = l.alphabet.trim().split(/\s+/).map(x => { const i = x.indexOf(":"); return [x.slice(0, i), x.slice(i + 1).replace(/_/g, " ")]; });
      this.lessons.push(l); this.lessons.sort((a, b) => a.id - b.id);
    },
    /** small words that are not taught as cards, only translated when tapped */
    gloss: [],
    glossary(t) { words(t).forEach(c => this.gloss.push(...c.items)); },
    addVerbs(t) {
      lines(t).forEach(l => {
        if (l.startsWith("/*") || l.startsWith("*")) return;
        const [h, raw, past, pp, aux, pres, imp] = l.split("|").map(x => x.trim());
        const refl = /^zich /.test(raw), core = raw.replace(/^zich /, ""), i = core.indexOf("+");
        const pre = i < 0 ? "" : core.slice(0, i), base = i < 0 ? core : core.slice(i + 1);
        this.verbs.push({ l: +h, refl, pre, base, v: (refl ? "zich " : "") + pre + base, past: past || "", pp: pp || "", aux: aux || "", pres: pres || "", imp: imp || "" });
      });
    }
  };
})();
