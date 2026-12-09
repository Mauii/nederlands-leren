(async function () {
  const out = [], log = s => out.push(s), sleep = ms => new Promise(r => setTimeout(r, ms)), D = DUTCH;
  const only = new URLSearchParams(location.search).get('only');
  log('lessons: ' + NL.lessons.map(l => l.id).join(','));
  NL.lessons.forEach(l => {
    const words = l.vocab.flatMap(c => c.items);
    const noEn = words.filter(w => !w.t.en).map(w => w.g), noEx = words.filter(w => !w.ex).map(w => w.g);
    const keys = new Set(), dup = [];
    words.forEach(w => { if (keys.has(w.g)) dup.push(w.g); keys.add(w.g); });
    const badDrill = l.drills.filter(d => !d.q || ![].concat(d.a).some(a => String(a).trim()) || (d.opts && ![].concat(d.a).some(a => d.opts.includes(a))) || (!d.opts && !/_{3}/.test(d.q) && !/→/.test(d.q))).map(d => d.q + ' > ' + d.a);
    log(`L${l.id} ${l.level} words=${words.length} noEx=${noEx.length} gram=${l.grammar.length} texts=${l.dialogues.length} lines=${l.dialogues.reduce((n, d) => n + d.lines.length, 0)} drills=${l.drills.length}` + (noEn.length ? ' NOEN:' + noEn : '') + (dup.length ? ' DUP:' + dup : '') + (badDrill.length ? ' BADDRILL: ' + badDrill.join(' || ') : ''));
    const miss = {}; words.forEach(w => NL.TR.forEach(c => { if (!w.t[c]) miss[c] = (miss[c] || 0) + 1; }));
    if (Object.keys(miss).length) log('   missing word tr: ' + JSON.stringify(miss));
    if (!l.tt.en) log('   no tt');
    l.grammar.forEach(g => log('   G ' + g.id + ' x=' + Object.keys(g.x || {}).join(',') + ' tables=' + g.tables.length + ' ex=' + g.examples.length + (g.tables.some(t => t.rows.some(r => r.length !== t.head.length)) ? ' TABLE-COLS!' : '')));
  });
  const allVocab = NL.lessons.flatMap(l => l.vocab.flatMap(c => c.items.map(i => Object.assign({ l: l.id }, i))));
  const seen = {}; allVocab.forEach(i => { const k = D.bare(i.g); (seen[k] = seen[k] || []).push(i.l); });
  log('SAME WORD IN MORE LESSONS: ' + Object.entries(seen).filter(([k, v]) => v.length > 1).map(([k, v]) => k + '[' + v + ']').join(' '));
  NL.verbs.forEach(v => {
    const it = allVocab.find(x => D.bare(x.g) === v.v || D.bare(x.g) === v.pre + v.base);
    if (!it) log('VERB no vocab: ' + v.v);
    else { if (it.l > v.l) log('VERB vocab later: ' + v.v + ' vocab L' + it.l + ' verb L' + v.l); if (!/^to /.test(it.t.en)) log('VERB en not "to": ' + v.v + ' = ' + it.t.en); }
    if (only == null || +only === v.l) { const f = ['pres', 'past', 'perf', 'imp'].map(t => { const c = D.conjugate(v, t); return c ? c.map(a => a.join('/')).join(', ') : '-'; }); log('V ' + v.l + ' ' + v.v + ' :: ' + f.join(' | ')); }
  });
  const vset = new Set(NL.verbs.map(v => v.v));
  allVocab.filter(i => /^to /.test(i.t.en || '') && !vset.has(D.bare(i.g))).forEach(i => log('VOCABVERB not in list: L' + i.l + ' ' + i.g));
  (new URLSearchParams(location.search).get('probe') || '').split(',').filter(Boolean).forEach(w => { const r = APP.lookup(w); log('PROBE ' + w + ' => ' + (r ? r.g + ' | ' + r.t.en : 'NONE')); });
  const unknown = {};
  const NAMES = new Set('amir a ali amina amsterdam anna antwerpen brussel fatima gent jansen kabul kyiv leila lena nora olena omar peeters samira sara utrecht yusuf mmm nadia ahmed hassan maria eva tom peter jan rotterdam den haag mohammed karim ivan oksana aram nadia lisa mark de vries bakker ahmadi linde aleppo haddad leuven marieke sami eindhoven zwolle lindelaan petrenko herat arnhem rahimi tilburg sanne duo idw naric nt woonstad ind haha limburgs amsterdammer antwerpenaar dari suriname tigrinya haasse hella lucebert'.split(' '));
  NL.lessons.forEach(l => {
    const s = [];
    l.vocab.forEach(c => c.items.forEach(i => i.ex && s.push(i.ex.nl)));
    l.dialogues.forEach(d => d.lines.forEach(x => s.push(x.g)));
    l.grammar.forEach(g => g.examples.forEach(e => s.push(e.nl)));
    s.forEach(x => D.tokens(x).filter(t => t.w).forEach(t => { if (!APP.lookup(t.s) && !NAMES.has(t.s.toLowerCase())) { const k = t.s.toLowerCase(); (unknown[k] = unknown[k] || new Set()).add(l.id); } }));
  });
  /* the questions of "Begrijpen" and the words of the sound trainer: every word must be tappable too */
  const extra = [];
  String(NL.questionText || '').split(String.fromCharCode(10)).forEach(l => { const m = l.match(/^(.*?)\s*\{([^}]*)\}/); if (m) { extra.push(m[1]); m[2].split('|').forEach(o => extra.push(o)); } });
  (NL.sounds || []).forEach(x => { extra.push(...(x.steps || []), ...(x.words || []), ...(x.pairs || []).flat()); });
  extra.forEach(x => D.tokens(x).filter(t => t.w).forEach(t => { if (!APP.lookup(t.s) && !NAMES.has(t.s.toLowerCase())) { const k = t.s.toLowerCase(); (unknown[k] = unknown[k] || new Set()).add('Q'); } }));
  /* every question belongs to an existing text */
  String(NL.questionText || '').split(String.fromCharCode(10)).forEach(l => { const h = l.match(/^#\s*(\d+)\s*\|\s*(.+)$/); if (h) { const L = NL.lessons.find(x => x.id === +h[1]); if (!L || !L.dialogues.some(d => d.title === h[2].trim())) log('QUESTIONS: no text ' + h[1] + ' | ' + h[2]); } });
  log('UNKNOWN (' + Object.keys(unknown).length + '): ' + Object.entries(unknown).sort().map(([k, v]) => k + '[' + [...v].join(',') + ']').join(' '));
  const routes = ['#/stem', '#/stemcheck', '#/stemcheck?l=5', '#/stem?d=and', '#/stem?d=ios', '#/stem?d=win', '#/stem?d=mac', '#/vaardigheden', '#/vaardigheden/l', '#/vaardigheden/w', '#/vaardigheden/b', '#/vaardigheden/s', '#/klanken', '#/klank/ui', '#/klank/g', '#/klank/cl', '#/klank/vf', '#/toets/A1', '#/toets/C1', '#/',  '#/lessen', '#/kaarten', '#/oefenen', '#/woordenboek?q=huis', '#/uitleg', '#/instellingen', '#/taal', '#/oefenen/werkwoorden', '#/oefenen/grammatica', '#/oefenen/quiz', '#/oefenen/dehet', '#/oefenen/meervoud', '#/oefenen/dictee', '#/oefenen/getallen', '#/oefenen/klok', '#/oefenen/alfabet', '#/oefenen/zinnen', '#/oefenen/werkwoorden/sessie', '#/oefen/mix', '#/kaarten/sessie'];
  NL.lessons.forEach(l => ['', '/woorden', '/grammatica', '/teksten', '/oefeningen'].forEach(t => routes.push('#/les/' + l.id + t)));
  NL.lessons.forEach(l => routes.push('#/oefen/les/' + l.id));
  for (const r of routes) {
    const n = __errors.length; location.hash = r; await sleep(40);
    const html = document.getElementById('app').innerHTML;
    if (html.length < 50 || />404/.test(html)) log('ROUTE EMPTY ' + r);
    if (__errors.length > n) log('ROUTE ERR ' + r + ': ' + __errors.slice(n).join('; '));
  }
  location.hash = '#/les/1/grammatica'; await sleep(40);
  log('SAMPLE grammar html: ' + document.getElementById('app').innerText.slice(0, 400).replace(/\n+/g, ' / '));
  location.hash = '#/kaarten/sessie'; await sleep(40);
  document.getElementById('flipb') && document.getElementById('flipb').click(); await sleep(20);
  log('SAMPLE card: ' + document.getElementById('app').innerText.slice(0, 300).replace(/\n+/g, ' / '));
  log('ERRORS: ' + __errors.join(' || '));
  document.body.innerHTML = '<pre id="out">' + out.join('\n').replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</pre>';
  document.title = 'DONE';
  console.log('@@REPORT@@' + JSON.stringify(out.join(String.fromCharCode(10))));
})();
