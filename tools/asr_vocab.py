"""Finds the words that the speech recognition (vendor/vosk) does not know, and writes data/asr-missing.js.
The speaking exercises skip sentences with such words (they could not be judged fairly).
Run after adding texts:  python tools/asr_vocab.py"""
import json, pathlib, re, subprocess, sys, time
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools")); from cdp import Browser

port = 8799
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
missing = set()
try:
    with Browser() as b:
        ws = b.ws; ws.s.settimeout(300); n = [5000]
        def send(method, params=None, sid=None):
            n[0] += 1; m = {"id": n[0], "method": method, "params": params or {}}
            if sid: m["sessionId"] = sid
            ws.send(m); return n[0]
        send("Runtime.enable"); send("Target.setAutoAttach", {"autoAttach": True, "waitForDebuggerOnStart": False, "flatten": True})
        send("Page.navigate", {"url": f"http://127.0.0.1:{port}/"})
        time.sleep(3)
        js = r"""(async () => {
          const words = new Set();
          NL.lessons.forEach(L => {
            (L.vocab || []).forEach(c => c.items.forEach(it => { if (it.ex) NLSpeech.tokens(it.ex.nl).forEach(w => words.add(w)); }));
            (L.dialogues || []).forEach(d => d.lines.forEach(x => NLSpeech.tokens(x.g).forEach(w => words.add(w))));
          });
          (NL.sounds || []).forEach(s => [...(s.steps || []), ...(s.words || []), ...(s.pairs || []).flat()].forEach(x => NLSpeech.tokens(x).forEach(w => words.add(w))));
          const m = await NLSpeech.loadAsr(); m.setLogLevel(0);
          const list = [...words].filter(w => /^[\p{L}'-]+$/u.test(w));
          const r = new m.KaldiRecognizer(16000, JSON.stringify(list.concat(["[unk]"])));
          await new Promise(res => { r.on("result", res); r.acceptWaveformFloat(new Float32Array(8000), 16000); r.retrieveFinalResult(); setTimeout(res, 20000); });
          window.__done = list.length; return list.length;
        })()"""
        send("Runtime.evaluate", {"expression": js, "awaitPromise": True, "returnByValue": True})
        t0 = time.time(); total = None
        while time.time() - t0 < 280:
            m = ws.recv(); meth = m.get("method", "")
            if meth == "Target.attachedToTarget": send("Runtime.enable", sid=m["params"]["sessionId"])
            elif meth == "Runtime.consoleAPICalled":
                txt = " ".join(str(a.get("value", "")) for a in m["params"]["args"])
                for w in re.findall(r"Ignoring word missing in vocabulary: '([^']+)'", txt): missing.add(w)
            elif "result" in m and isinstance(m.get("result"), dict) and m["result"].get("result", {}).get("type") == "number":
                total = m["result"]["result"]["value"]; break
finally:
    srv.terminate()
out = ROOT / "data" / "asr-missing.js"
out.write_text("/* Words the speech recognition does not know (made by tools/asr_vocab.py): speaking exercises skip sentences with them. */\n"
               f"NL.asrMissing = {json.dumps(' '.join(sorted(missing)), ensure_ascii=False)};\n", encoding="utf-8", newline="\n")
print(f"{total} words checked, {len(missing)} unknown to the recognizer:", " ".join(sorted(missing))[:800])
