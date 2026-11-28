"""Compile the Android wrapper and package the offline game. Run with Python 3.9+."""
import os
import shutil
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / "build"


def run(*args):
    subprocess.run([str(arg) for arg in args], cwd=ROOT, check=True)


def locate(variable, name, directory):
    tool = os.environ.get(variable) or (directory / name if directory else shutil.which(name))
    if not tool or not Path(tool).is_file():
        raise SystemExit(f"Missing {name}. Set {variable} to its executable path.")
    return tool


def build():
    sdk = Path(os.environ.get("ANDROID_HOME") or os.environ.get("ANDROID_SDK_ROOT") or
               Path.home() / "Android/Sdk")
    version = os.environ.get("ANDROID_BUILD_TOOLS", "35.0.0")
    tools = sdk / "build-tools" / version
    platform = Path(os.environ.get("ANDROID_JAR", sdk / "platforms/android-35/android.jar"))
    if not platform.is_file():
        raise SystemExit("Install SDK Platform 35 or set ANDROID_JAR.")
    jdk = Path(os.environ["JAVA_HOME"]) / "bin" if os.environ.get("JAVA_HOME") else None
    javac = locate("JAVAC", "javac", jdk)
    keytool = locate("KEYTOOL", "keytool", jdk)
    aapt, d8, align, signer = [locate(v, n, tools) for v, n in
                               (("AAPT", "aapt"), ("D8", "d8"),
                                ("ZIPALIGN", "zipalign"), ("APKSIGNER", "apksigner"))]
    BUILD.mkdir(exist_ok=True)
    signing_key = os.environ.get("KOTOSMENA_KEYSTORE")
    keystore = Path(signing_key) if signing_key else BUILD / "local-debug.keystore"
    if signing_key and not keystore.is_file():
        raise SystemExit("KOTOSMENA_KEYSTORE points to a missing file.")
    if not keystore.exists():
        run(keytool, "-genkeypair", "-keystore", keystore, "-alias", "debug",
            "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000", "-dname",
            "CN=Kotosmena Local Debug", "-storepass", "android", "-keypass", "android")
    with tempfile.TemporaryDirectory(dir=BUILD) as temp:
        work = Path(temp)
        classes = work / "classes"
        classes.mkdir()
        run(javac, "-encoding", "UTF-8", "--release", "8", "-classpath",
            platform, "-d", classes, "ShiftActivity.java")
        run(d8, "--min-api", "26", "--lib", platform, "--output", work,
            *sorted(classes.rglob("*.class")))
        unsigned = work / "unsigned.apk"
        run(aapt, "package", "-f", "-M", "AndroidManifest.xml", "-S", "res", "-A",
            "assets", "-I", platform, "-F", unsigned)
        with ZipFile(unsigned, "a", compression=ZIP_DEFLATED) as apk:
            apk.write(work / "classes.dex", "classes.dex")
        run(align, "-f", "4", unsigned, work / "aligned.apk")
        out = work / "signed.apk"
        password = "env:KOTOSMENA_STOREPASS" if signing_key else "pass:android"
        run(signer, "sign", "--ks", keystore, "--ks-pass", password, "--out", out, work / "aligned.apk")
        run(signer, "verify", "--verbose", out)
        with ZipFile(out) as apk:
            for asset in (ROOT / "assets").iterdir():
                if apk.read("assets/" + asset.name) != asset.read_bytes():
                    raise ValueError(f"Packaged asset differs: {asset.name}")
        out.replace(BUILD / "kotosmena-debug.apk")
    print(BUILD / "kotosmena-debug.apk")


if __name__ == "__main__":
    build()
