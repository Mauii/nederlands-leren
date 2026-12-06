"""Runs tools/test.html in headless Edge/Chrome and prints the report as text.
Usage: python tools/run_test.py [ui-language] [lesson-for-verb-tables] [words,to,probe]"""
import pathlib, subprocess, sys, time
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from cdp import Browser

root = pathlib.Path(__file__).resolve().parent.parent
subprocess.run([sys.executable, str(root / "tools" / "make_test.py")], check=True, stdout=subprocess.DEVNULL)
ui = sys.argv[1] if len(sys.argv) > 1 else "en"
only = sys.argv[2] if len(sys.argv) > 2 else ""
probe = sys.argv[3] if len(sys.argv) > 3 else ""
url = (root / "tools" / "test.html").as_uri() + f"?ui={ui}&only={only}&probe={probe}"

with Browser() as b:
    b.go(url, 0)
    t0 = time.time(); text = None
    while time.time() - t0 < 240:
        time.sleep(1)
        text = b.eval("document.title === 'DONE' ? document.getElementById('out').textContent : null")
        if text: break
    sys.stdout.reconfigure(encoding="utf-8")
    print(text if text else "TIMEOUT (no report)")
