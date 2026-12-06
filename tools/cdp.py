"""A tiny helper to drive a headless Edge or Chrome over the DevTools protocol (standard library only).
Used by run_test.py and make_audio.py.

    with Browser() as b:
        b.go("file:///…/index.html")
        print(b.eval("document.title"))
"""
import base64, json, os, shutil, socket, struct, subprocess, tempfile, time, urllib.request

EXES = [r"C:\Program Files\Google\Chrome\Application\chrome.exe", r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]


class WS:
    """A minimal WebSocket client: enough for the DevTools protocol."""
    def __init__(self, wsurl, timeout=180):
        host, path = wsurl[len("ws://"):].split("/", 1)
        h, p = host.split(":")
        self.s = socket.create_connection((h, int(p)), timeout=timeout)
        key = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall((f"GET /{path} HTTP/1.1\r\nHost: {host}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
                        f"Sec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n").encode())
        buf = b""
        while b"\r\n\r\n" not in buf: buf += self.s.recv(4096)
        self.rest = buf.split(b"\r\n\r\n", 1)[1]
        self.n = 0

    def _read(self, n):
        while len(self.rest) < n:
            c = self.s.recv(65536)
            if not c: raise EOFError
            self.rest += c
        d, self.rest = self.rest[:n], self.rest[n:]
        return d

    def send(self, obj):
        data = json.dumps(obj).encode(); mask = os.urandom(4); n = len(data)
        head = bytes([0x81]) + (bytes([0x80 | n]) if n < 126 else bytes([0x80 | 126]) + struct.pack(">H", n) if n < 65536 else bytes([0x80 | 127]) + struct.pack(">Q", n))
        self.s.sendall(head + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(data)))

    def recv(self):
        msg = b""
        while True:
            b1, b2 = self._read(2); n = b2 & 0x7F
            if n == 126: n = struct.unpack(">H", self._read(2))[0]
            elif n == 127: n = struct.unpack(">Q", self._read(8))[0]
            if b2 & 0x80: self._read(4)
            msg += self._read(n)
            if b1 & 0x80: return json.loads(msg.decode("utf-8"))

    def call(self, method, params=None):
        self.n += 1; i = self.n
        self.send({"id": i, "method": method, "params": params or {}})
        while True:
            m = self.recv()
            if m.get("id") == i: return m


class Browser:
    def __init__(self, *flags):
        self.flags = list(flags)
        self.exe = next((p for p in EXES if os.path.exists(p)), None)
        if not self.exe: raise SystemExit("No Edge or Chrome found.")

    def __enter__(self):
        self.port = 9300 + os.getpid() % 500
        self.prof = tempfile.mkdtemp(prefix="nltest-")
        self.proc = subprocess.Popen([self.exe, "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
                                      f"--user-data-dir={self.prof}", f"--remote-debugging-port={self.port}", "--remote-allow-origins=*", *self.flags, "about:blank"],
                                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(150):
            try:
                pages = [p for p in json.loads(urllib.request.urlopen(f"http://127.0.0.1:{self.port}/json", timeout=2).read()) if p.get("type") == "page"]
                if pages: break
            except Exception: pass
            time.sleep(0.2)
        else:
            self.__exit__(); raise SystemExit("The browser did not start.")
        self.ws = WS(pages[0]["webSocketDebuggerUrl"])
        return self

    def go(self, url, wait=1.0):
        self.ws.call("Page.navigate", {"url": url}); time.sleep(wait)

    def eval(self, expr, wait_promise=False):
        r = self.ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": wait_promise}).get("result", {})
        if "exceptionDetails" in r: raise RuntimeError(json.dumps(r["exceptionDetails"])[:500])
        return r.get("result", {}).get("value")

    def __exit__(self, *a):
        try: self.proc.terminate()
        except Exception: pass
        if os.name == "nt":   # Edge leaves child processes running: stop everything with this temporary profile
            subprocess.run(["powershell", "-NoProfile", "-Command",
                            "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match '" + os.path.basename(self.prof) + "' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"],
                           capture_output=True)
        try: self.proc.wait(5)
        except Exception: pass
        shutil.rmtree(self.prof, ignore_errors=True)
