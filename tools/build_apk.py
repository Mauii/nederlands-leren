"""Builds the Android app (APK) without Gradle: aapt2, javac, d8, zipalign and apksigner from the Android SDK.

    python tools/build_apk.py            test build (debuggable: the WebView can be inspected from a computer)
    python tools/build_apk.py --release  build to share

The web app (index.html, css, js, data, icons, vendor) is copied into the APK, so the app also works without internet.
The signing key is kept OUTSIDE this repository (../Android-sleutel): keep a copy of that folder. Without the same key,
a new version cannot be installed over an older one.
"""
import os, sys, shutil, subprocess, secrets, zipfile, pathlib, datetime

ROOT = pathlib.Path(__file__).resolve().parent.parent
SDK = pathlib.Path(os.environ.get("ANDROID_HOME") or pathlib.Path(os.environ["LOCALAPPDATA"]) / "Android" / "Sdk")
BT = SDK / "build-tools" / "36.0.0"
ANDROID_JAR = SDK / "platforms" / "android-36" / "android.jar"
JDK = pathlib.Path(os.environ.get("JAVA_HOME") or r"C:\Program Files\Android\Android Studio\jbr")
SRC = ROOT / "android"
OUT = SRC / "build"
KEYDIR = ROOT.parent / "Android-sleutel"
WEB = ["index.html", "manifest.webmanifest", "icon.svg", "css", "js", "data", "icons", "vendor"]
RELEASE = "--release" in sys.argv
VERSION_NAME = "0.1" + ("" if RELEASE else "-test")
VERSION_CODE = int(datetime.datetime.now().strftime("%y%m%d%H"))   # always higher than the build before


def run(*cmd):
    r = subprocess.run([str(c) for c in cmd], capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"FAILED: {' '.join(map(str, cmd))}\n{r.stdout}\n{r.stderr}")
    return r.stdout


def key():
    """the signing key: made once, kept outside the repository"""
    KEYDIR.mkdir(exist_ok=True)
    ks, pw = KEYDIR / "nederlands-leren.jks", KEYDIR / "wachtwoord.txt"
    if not ks.exists():
        pw.write_text(secrets.token_urlsafe(24), encoding="utf-8")
        run(JDK / "bin" / "keytool.exe", "-genkeypair", "-keystore", ks, "-storepass", pw.read_text().strip(), "-alias", "nederlands-leren",
            "-keyalg", "RSA", "-keysize", "3072", "-validity", "18250", "-dname", "CN=Nederlands leren")
        (KEYDIR / "LEESMIJ.txt").write_text(
            "Sleutel waarmee de Android-app Nederlands leren ondertekend is.\n"
            "Bewaar een kopie van deze map op een veilige plek en zet ze NIET online.\n"
            "Zonder deze sleutel kan een nieuwe versie niet over de oude app heen geïnstalleerd worden.\n", encoding="utf-8")
    return ks, pw.read_text().strip()


def main():
    for p in (BT, ANDROID_JAR, JDK / "bin" / "javac.exe"):
        if not p.exists(): sys.exit(f"Not found: {p}")
    if OUT.exists(): shutil.rmtree(OUT)
    (OUT / "assets" / "www").mkdir(parents=True)
    # 1. the web app
    for name in WEB:
        s, d = ROOT / name, OUT / "assets" / "www" / name
        if s.is_dir(): shutil.copytree(s, d, ignore=shutil.ignore_patterns("README.md"))
        else: shutil.copy2(s, d)
    # 2. resources and manifest
    run(BT / "aapt2.exe", "compile", "--dir", SRC / "res", "-o", OUT / "res.zip")
    link = [BT / "aapt2.exe", "link", "-o", OUT / "unsigned.apk", "-I", ANDROID_JAR, "--manifest", SRC / "AndroidManifest.xml",
            "-A", OUT / "assets", "--min-sdk-version", "24", "--target-sdk-version", "35",
            "--version-code", str(VERSION_CODE), "--version-name", VERSION_NAME, "--auto-add-overlay", OUT / "res.zip"]
    if not RELEASE: link.insert(2, "--debug-mode")
    run(*link)
    # 3. Java → classes → dex
    java = sorted(str(p) for p in (SRC / "src").rglob("*.java"))
    run(JDK / "bin" / "javac.exe", "--release", "17", "-encoding", "UTF-8", "-Xlint:-options", "-classpath", ANDROID_JAR, "-d", OUT / "classes", *java)
    classes = sorted(str(p) for p in (OUT / "classes").rglob("*.class"))
    (OUT / "dex").mkdir()
    run(JDK / "bin" / "java.exe", "-cp", BT / "lib" / "d8.jar", "com.android.tools.r8.D8", "--release" if RELEASE else "--debug",
        "--min-api", "24", "--lib", ANDROID_JAR, "--output", OUT / "dex", *classes)
    with zipfile.ZipFile(OUT / "unsigned.apk", "a", zipfile.ZIP_DEFLATED) as z:
        z.write(OUT / "dex" / "classes.dex", "classes.dex")
    # 4. align and sign
    run(BT / "zipalign.exe", "-p", "-f", "4", OUT / "unsigned.apk", OUT / "aligned.apk")
    ks, pw = key()
    name = "nederlands-leren" + ("" if RELEASE else "-test") + ".apk"
    run(JDK / "bin" / "java.exe", "-jar", BT / "lib" / "apksigner.jar", "sign", "--ks", ks, "--ks-pass", "pass:" + pw,
        "--ks-key-alias", "nederlands-leren", "--out", OUT / name, OUT / "aligned.apk")
    print(run(JDK / "bin" / "java.exe", "-jar", BT / "lib" / "apksigner.jar", "verify", "--print-certs", OUT / name).splitlines()[0])
    print(f"{OUT / name}  {(OUT / name).stat().st_size / 1e6:.1f} MB  version {VERSION_NAME} ({VERSION_CODE})")


if __name__ == "__main__":
    main()
