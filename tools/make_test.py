"""Builds tools/test.html from index.html: same page, plus a check script. Run: python tools/make_test.py"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / "index.html").read_text(encoding="utf-8")
html = re.sub(r'(src|href)="(?!#|http)([^"]+)"', lambda m: f'{m.group(1)}="../{m.group(2)}"', html)
pre = """<script>
window.__errors = [];
window.addEventListener('error', e => __errors.push('ERR ' + e.message + ' @' + String(e.filename || '').split('/').pop() + ':' + e.lineno));
(function () { const u = new URLSearchParams(location.search).get('ui') || 'en';
  localStorage.setItem('nederlandsleren.v1', JSON.stringify({ settings: { ui: u, currentLesson: 28, tour: 1 } })); })();
</script>
"""
post = (root / "tools" / "checks.js").read_text(encoding="utf-8")
html = html.replace('<script src="../js/i18n.js"></script>', pre + '  <script src="../js/i18n.js"></script>')
html = html.replace('</body>', '<script>\n' + post + '\n</script>\n</body>')
(root / "tools" / "test.html").write_text(html, encoding="utf-8")
print("ok")
