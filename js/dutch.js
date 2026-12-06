/* Nederlands leren — Dutch language helpers: checking answers, numbers, clock, verbs, adjectives, splitting text into words. */
(function () {
  "use strict";
  const D = {};

  /* ---------- normalising and checking ---------- */
  const clean = s => String(s == null ? "" : s).normalize("NFC").replace(/[’`´ʼ‘]/g, "'").replace(/[«»"“”„]/g, "").replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();
  const stripPunct = s => s.replace(/(^|\s)-(?=\s|$)/g, " ").replace(/[.,;!?:…()¿¡]+/g, " ").replace(/\s+/g, " ").trim();
  const deacc = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC");
  D.norm = s => stripPunct(clean(s)).toLowerCase();
  D.loose = s => deacc(D.norm(s));
  function expand(a) { a = String(a); return a.includes(" / ") ? [a, ...a.split(" / ").flatMap(expand)] : [a]; }
  /** "ok" | "accent" (only é, ë … differ) | "no" */
  D.check = function (input, accepted) {
    const list = [].concat(accepted).flatMap(expand), u = D.norm(input);
    if (!u) return "no";
    if (list.some(a => D.norm(a) === u)) return "ok";
    const l = D.loose(input);
    return list.some(a => D.loose(a) === l) ? "accent" : "no";
  };
  const TAG = /\s*\((BE|NL)\)/g;
  /** accepted typed answers for a headword: "de gsm (BE) / de mobiel (NL)" -> each; "(zich) wassen" with and without */
  D.headwordAnswers = function (g) {
    const out = new Set([g]);
    String(g).split(" / ").forEach(p => {
      p = p.replace(TAG, "").trim(); out.add(p);
      if (/\(.*?\)/.test(p)) { out.add(p.replace(/\((.*?)\)/g, "$1").replace(/\s+/g, " ").trim()); out.add(p.replace(/\s*\(.*?\)\s*/g, " ").trim()); }
    });
    return [...out].filter(Boolean);
  };
  const ART = /^(de|het)\s+/i;
  D.bare = g => String(g).replace(TAG, "").replace(ART, "");
  /** true when the word is right but de/het is missing or wrong */
  D.onlyArticle = (input, g) => D.headwordAnswers(g).some(a => ART.test(a) && D.norm(D.bare(a)) === D.norm(D.bare(clean(input))));
  D.speakable = g => String(g).replace(TAG, "").replace(/\s*\/\s*/g, ", ").replace(/[()]/g, "").replace(/___+|…|→|~/g, " ").replace(/\s+/g, " ").trim();

  /* ---------- words in a Dutch text ---------- */
  const WORD = /[\p{L}\p{M}]+(?:['’][\p{L}]+)*(?:-[\p{L}\p{M}]+)*|['’][st]\b|['’]t\b/gu;
  /** [{w:true,s:"Ik"},{w:false,s:" "},…] */
  D.tokens = function (s) {
    s = String(s == null ? "" : s); const out = []; let i = 0, m;
    WORD.lastIndex = 0;
    while ((m = WORD.exec(s))) { if (m.index > i) out.push({ w: false, s: s.slice(i, m.index) }); out.push({ w: true, s: m[0] }); i = m.index + m[0].length; }
    if (i < s.length) out.push({ w: false, s: s.slice(i) });
    return out;
  };

  /* ---------- numbers ---------- */
  const U = ["nul", "een", "twee", "drie", "vier", "vijf", "zes", "zeven", "acht", "negen", "tien", "elf", "twaalf", "dertien", "veertien", "vijftien", "zestien", "zeventien", "achttien", "negentien"];
  const T = ["", "", "twintig", "dertig", "veertig", "vijftig", "zestig", "zeventig", "tachtig", "negentig"];
  const u100 = n => { if (n < 20) return U[n]; const t = Math.floor(n / 10), u = n % 10; return u ? U[u] + (/e$/.test(U[u]) ? "ën" : "en") + T[t] : T[t]; };
  const u1000 = n => { const h = Math.floor(n / 100), r = n % 100; return (h ? (h === 1 ? "" : U[h]) + "honderd" : "") + (r ? u100(r) : ""); };
  function num(n) {
    n = Math.floor(n); if (!n) return U[0];
    const p = [], m = Math.floor(n / 1e6), t = Math.floor(n / 1000) % 1000, r = n % 1000;
    if (m) p.push((m === 1 ? "een" : u1000(m)) + " miljoen");
    if (t) p.push((t === 1 ? "" : u1000(t)) + "duizend");
    if (r) p.push(u1000(r));
    return p.join(" ");
  }
  D.number = num;
  D.numberAnswers = function (n) {
    const a = num(n), out = new Set([a, a.replace(/ /g, "")]);
    if (n === 1) out.add("één");
    if (n >= 1100 && n < 2000 && Math.floor(n / 100) % 10) { const x = u100(Math.floor(n / 100)) + "honderd" + (n % 100 ? u100(n % 100) : ""); out.add(x); }
    if (n >= 1000 && n < 2000) { out.add("een" + a); out.add("één" + a); }
    return [...out];
  };

  /** all accepted ways to say the time; the usual one first */
  D.clock = function (h, m) {
    const h12 = x => ((x + 11) % 12) + 1, now = U[h12(h)], next = U[h12(h + 1)];
    return ({
      0: [now + " uur"], 5: ["vijf over " + now], 10: ["tien over " + now], 15: ["kwart over " + now], 20: ["tien voor half " + next, "twintig over " + now],
      25: ["vijf voor half " + next], 30: ["half " + next], 35: ["vijf over half " + next], 40: ["tien over half " + next, "twintig voor " + next],
      45: ["kwart voor " + next], 50: ["tien voor " + next], 55: ["vijf voor " + next]
    })[m] || [];
  };
  D.MONTHS = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
  D.DAYS = ["maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag", "zondag"];

  /* ---------- verbs ---------- */
  D.PERSONS = ["ik", "jij", "hij/zij/het", "wij", "jullie", "zij", "u"];
  D.ASK = [["ik"], ["jij", "je"], ["hij", "zij", "het"], ["wij", "we"], ["jullie"], ["zij (mv.)", "ze (mv.)"], ["u"]];
  const REFL = ["me", "je", "zich", "ons", "je", "zich", "zich"];
  const HEBBEN = [["heb"], ["hebt"], ["heeft"], ["hebben"], ["hebben"], ["hebben"], ["hebt", "heeft"]];
  const ZIJN = [["ben"], ["bent"], ["is"], ["zijn"], ["zijn"], ["zijn"], ["bent"]];
  const V = /[aeiouy]/;
  /** unstressed prefix (be-, ge-, ver-, her-, ont-, er-) when a full syllable follows it */
  function prefixOf(inf) {
    const m = inf.match(/^(be|ge|ver|her|ont|er)(.*)$/);
    return m && V.test(m[2].replace(/en$/, "")) ? m[1] : "";
  }
  /** the ik-form of a regular verb: werken→werk, zitten→zit, lopen→loop, leven→leef, wandelen→wandel */
  function stemOf(inf) {
    if (!/en$/.test(inf) || inf.length < 4) return inf.replace(/n$/, "");
    let s = inf.slice(0, -2);
    if (/([bcdfghjklmnpqrstvwxz])\1$/.test(s)) s = s.slice(0, -1);
    else if (/(^|[^aeiou])[aeou][bcdfghjklmnpqrstvwxz]$/.test(s)) {
      const pre = prefixOf(inf), root = s.slice(pre.length);
      const schwa = /e[lnm]$/.test(root) && V.test(root.slice(0, -2));   // wandel, open, adem: no double vowel
      if (!schwa) s = s.slice(0, -1) + s.slice(-2, -1) + s.slice(-1);
    }
    return s.replace(/v$/, "f").replace(/z$/, "s");
  }
  D.stemOf = stemOf;
  /** "t" ('t kofschip) or "d" */
  function weakLetter(inf, st) {
    const raw = inf.replace(/en$/, "").replace(/([vz])\1$/, "$1");
    return !/[vz]$/.test(raw) && /(t|k|f|s|ch|p|x)$/.test(st) ? "t" : "d";
  }
  const withT = st => /t$/.test(st) ? st : st + "t";
  function weakPP(base, st) {
    const l = weakLetter(base, st), core = st.endsWith(l) ? st : st + l;
    return (prefixOf(base) ? "" : "ge") + core;
  }
  const alts = x => String(x).split("/").map(y => y.trim()).filter(Boolean);
  function presForms(v) {
    const b = v.base, p = (v.pres || "").split(",").map(x => x.trim()).filter(Boolean);
    const st = p.length ? alts(p[0])[0] : stemOf(b);
    const f = [[st], [withT(st)], [withT(st)], [b], [b], [b], [withT(st)]];
    if (p.length >= 3) { f[0] = alts(p[0]); f[1] = alts(p[1]); f[2] = alts(p[2]); f[6] = alts(p[1]); }
    if (p.length >= 4) f[3] = f[4] = f[5] = alts(p[3]);
    if (p.length >= 5) f[6] = alts(p[4]);
    return f;
  }
  D.participle = function (v) {
    if (v.pp === "-") return null;
    const pp = v.pp || (v.pre || "") + weakPP(v.base, presForms(v)[0][0]);
    const aux = v.aux === "zijn" ? ["zijn"] : v.aux === "beide" ? ["hebben", "zijn"] : ["hebben"];
    return { pp, aux };
  };
  function pastSgPl(v) {
    if (v.past === "-") return null;
    if (v.past) { const [sg, pl] = v.past.split("/").map(x => x.trim()); return [sg, pl || sg + "en"]; }
    const st = presForms(v)[0][0], l = weakLetter(v.base, st);
    return [st + l + "e", st + l + "en"];
  }
  /** per person (ik, jij, hij, wij, jullie, zij, u) an array of accepted forms, or null */
  D.conjugate = function (v, tense) {
    const sep = v.pre ? " " + v.pre : "", rf = i => v.refl ? " " + REFL[i] : "";
    if (tense === "pres") return presForms(v).map((a, i) => a.map(x => x + rf(i) + sep));
    if (tense === "past") {
      const p = pastSgPl(v); if (!p) return null;
      return [0, 0, 0, 1, 1, 1, 0].map((k, i) => [p[k] + rf(i) + sep]);
    }
    if (tense === "perf") {
      const p = D.participle(v); if (!p) return null;
      return HEBBEN.map((x, i) => {
        const out = [];
        if (p.aux.includes("hebben")) HEBBEN[i].forEach(a => out.push(a + rf(i) + " " + p.pp));
        if (p.aux.includes("zijn")) ZIJN[i].forEach(a => out.push(a + rf(i) + " " + p.pp));
        return out;
      });
    }
    if (tense === "imp") {
      if (v.imp === "-") return null;
      return [[(v.imp || presForms(v)[0][0]) + (v.refl ? " je" : "") + sep]];
    }
    return null;
  };
  D.TENSES = ["pres", "imp", "perf", "past"];
  /** every single-word form of a verb (for looking up a word in a text) */
  D.verbForms = function (v) {
    const out = new Set([v.base, v.pre + v.base]);
    /* bij een scheidbaar werkwoord ook de bijzinvorm: …, omdat ik opsta / toen hij aankwam */
    ["pres", "past"].forEach(t => (D.conjugate(Object.assign({}, v, { refl: false, pre: "" }), t) || []).forEach(a => a.forEach(x => { out.add(x); if (v.pre && x) out.add(v.pre + x); })));
    const p = D.participle(v); if (p) { out.add(p.pp); if (v.pre && p.pp.startsWith(v.pre)) out.add(p.pp.slice(v.pre.length)); }
    if (v.imp && v.imp !== "-") out.add(v.imp);
    return [...out].filter(x => x && !/\s/.test(x));
  };
  /** forms of a word that is not in the verb list but translated as "to …" */
  D.regularForms = function (inf) {
    if (!/en$/.test(inf) || /\s/.test(inf)) return [];
    const st = stemOf(inf), l = weakLetter(inf, st);
    return [st, withT(st), st + l + "e", st + l + "en", weakPP(inf, st)];
  };

  /* ---------- adjectives ---------- */
  /** possible forms with -e: groot→grote, dik→dikke, lief→lieve, boos→boze, klein→kleine */
  D.adjForms = function (a) {
    if (!/^[\p{L}]+$/u.test(a) || a.length < 2) return [];
    const out = new Set([a + "e"]);
    const m = a.match(/^(.*?)([aeou])\2([^aeiou])$/);
    if (m) { let c = m[3]; if (c === "f") c = "v"; if (c === "s") c = "z"; out.add(m[1] + m[2] + c + "e"); out.add(m[1] + m[2] + m[3] + "e"); }
    if (/[^aeiou][aeiou][bdfgklmnprst]$/.test(a)) out.add(a + a.slice(-1) + "e");
    if (/f$/.test(a)) out.add(a.slice(0, -1) + "ve");
    if (/s$/.test(a)) out.add(a.slice(0, -1) + "ze");
    /* vergrotende en overtreffende trap: groter, grotere, grootst, grootste; duur → duurder */
    const e = [...out];
    if (/r$/.test(a)) { out.add(a + "der"); out.add(a + "dere"); }
    else e.forEach(f => { out.add(f + "r"); out.add(f + "re"); });
    const st = a + (/s$/.test(a) ? "t" : "st");
    out.add(st); out.add(st + "e");
    return [...out];
  };
  /** possible base words of a diminutive: huisje→huis, boompje→boom, kopje→kop */
  D.dimBases = function (w) {
    const out = [];
    let m;
    if ((m = w.match(/^(.*)(etje|tje|pje|kje|je)s?$/))) {
      const b = m[1]; out.push(b);
      if (m[2] === "etje") out.push(b.replace(/(.)\1$/, "$1"));   // balletje → bal
    }
    return out;
  };

  window.DUTCH = D;
})();
