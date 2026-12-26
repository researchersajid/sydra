#!/usr/bin/env python3
"""Tests for online package import (sydra pkg).

Serves a copy of the built registry over local HTTP (the same files
that go live at sydra-lang.vercel.app/registry), then checks:
list / install / installed / remove, import sydrapandas as pd from
the *downloaded* copy, wrong name `import pandas` refused with a
pointer to sydrapandas, sha256 mismatch
rejected, zip-slip rejected, unknown package and offline errors.
"""
import hashlib
import http.server
import io
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
SYDRA_DIR = os.path.dirname(HERE)
REGISTRY_SRC = os.path.expanduser("~/workspace/sydra-next/public/registry")

passed = failed = 0


def check(label, cond, detail=""):
    global passed, failed
    if cond:
        passed += 1
        print(f"  ok  {label}")
    else:
        failed += 1
        print(f"FAIL  {label}  {detail}")


def run(args, env, cwd=None):
    return subprocess.run([sys.executable] + args, capture_output=True,
                          text=True, env=env, cwd=cwd, timeout=60)


def main():
    tmp = tempfile.mkdtemp(prefix="sydra-pkg-test-")
    registry = os.path.join(tmp, "registry")
    shutil.copytree(REGISTRY_SRC, registry)
    target = os.path.join(tmp, "home", ".sydra", "packages")
    handler = lambda *a, **k: http.server.SimpleHTTPRequestHandler(
        *a, directory=registry, **k)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_address[1]}"
    env = dict(os.environ, SYDRA_REGISTRY=url, SYDRA_PACKAGES_DIR=target,
               HOME=os.path.join(tmp, "home"))
    sydra = os.path.join(SYDRA_DIR, "sydra.py")
    try:
        r = run([sydra, "pkg", "list"], env)
        check("pkg list over HTTP", r.returncode == 0
              and "sydrapandas 0.1.0" in r.stdout, r.stdout + r.stderr)

        r = run([sydra, "pkg", "install", "sydrapandas"], env)
        check("pkg install sydrapandas", r.returncode == 0
              and "sha256 verified" in r.stdout
              and os.path.isfile(os.path.join(
                  target, "sydrapandas", "sydrapandas.syd")),
              r.stdout + r.stderr)

        # Import the downloaded copy: run from a folder with no bundled
        # packages nearby and a copied engine, so only ~/.sydra/packages
        # can satisfy the import.
        prog_dir = os.path.join(tmp, "prog")
        os.makedirs(prog_dir)
        shutil.copy(sydra, os.path.join(prog_dir, "sydra.py"))
        with open(os.path.join(prog_dir, "students.csv"), "w") as f:
            f.write("name,score\nRahim,92\nFatema,88\nKarim,67\n")
        for label, imp in [("import sydrapandas as pd",
                            "import sydrapandas as pd;")]:
            with open(os.path.join(prog_dir, "main.syd"), "w") as f:
                f.write(imp + '\nvar df = pd.read_csv("students.csv");\n'
                        'print(df[df["score"] > 80].show());\n')
            r = run([os.path.join(prog_dir, "sydra.py"), "run", "main.syd"],
                    env, cwd=prog_dir)
            check(label + " from downloaded package",
                  r.returncode == 0 and "Rahim" in r.stdout
                  and "Karim" not in r.stdout, r.stdout + r.stderr)

        # Wrong/short names are refused with the real package name.
        with open(os.path.join(prog_dir, "main.syd"), "w") as f:
            f.write("import pandas as pd;\nprint(1);\n")
        r = run([os.path.join(prog_dir, "sydra.py"), "run", "main.syd"],
                env, cwd=prog_dir)
        check("import pandas refused, points to sydrapandas",
              r.returncode != 0 and "sydra add sydrapandas" in (r.stdout + r.stderr)
              and "import sydrapandas as pd" in (r.stdout + r.stderr),
              r.stdout + r.stderr)
        r = run([sydra, "add", "pandas"], env)
        check("sydra add pandas refused, points to sydrapandas",
              r.returncode != 0 and "sydra add sydrapandas" in (r.stdout + r.stderr),
              r.stdout + r.stderr)

        r = run([sydra, "add", "sydranumpy", "sydrajson"], env)
        check("sydra add sydranumpy sydrajson (uv-style)",
              r.returncode == 0
              and "installed sydranumpy" in r.stdout
              and "installed sydrajson" in r.stdout,
              r.stdout + r.stderr)

        r = run([sydra, "pkg", "installed"], env)
        check("pkg installed", "sydrapandas 0.1.0" in r.stdout, r.stdout)

        # Hash mismatch must be refused.
        index_path = os.path.join(registry, "index.json")
        index = json.load(open(index_path))
        good = json.dumps(index)
        index["packages"][2]["sha256"] = "0" * 64
        json.dump(index, open(index_path, "w"))
        r = run([sydra, "pkg", "install", "sydrapandas"], env)
        check("sha256 mismatch rejected", r.returncode == 1
              and "SHA-256 mismatch" in r.stderr, r.stdout + r.stderr)
        open(index_path, "w").write(good)

        # Zip-slip must be refused even with a correct hash.
        evil = io.BytesIO()
        with zipfile.ZipFile(evil, "w") as zf:
            zf.writestr("sydrajson/sydrajson.syd", "print(1);")
            zf.writestr("../evil.syd", "print(2);")
        blob = evil.getvalue()
        with open(os.path.join(registry, "packages", "sydrajson.zip"),
                  "wb") as f:
            f.write(blob)
        index = json.loads(good)
        for e in index["packages"]:
            if e["name"] == "sydrajson":
                e["sha256"] = hashlib.sha256(blob).hexdigest()
                e["size"] = len(blob)
        json.dump(index, open(index_path, "w"))
        r = run([sydra, "pkg", "install", "sydrajson"], env)
        check("zip-slip rejected", r.returncode != 0
              and "unsafe path" in (r.stdout + r.stderr)
              and not os.path.exists(os.path.join(tmp, "evil.syd"))
              and not os.path.exists(os.path.join(target, "evil.syd")),
              r.stdout + r.stderr)
        open(index_path, "w").write(good)

        r = run([sydra, "pkg", "install", "nosuchpkg"], env)
        check("unknown package error", r.returncode == 1
              and "not in registry" in r.stderr, r.stderr)

        r = run([sydra, "pkg", "remove", "sydrapandas"], env)
        check("pkg remove", r.returncode == 0
              and not os.path.isdir(os.path.join(target, "sydrapandas")),
              r.stdout + r.stderr)

        # pip/uv layout: site-packages/sydra_packages/<name>/<name>.syd
        # (what the wheels install) must satisfy the import, with an
        # empty ~/.sydra/packages. Simulate a project .venv.
        pip_env = dict(env, SYDRA_PACKAGES_DIR=os.path.join(tmp, "empty"))
        site = os.path.join(prog_dir, ".venv", "lib", "python3.12",
                            "site-packages", "sydra_packages", "sydrapandas")
        os.makedirs(site)
        shutil.copy(os.path.join(SYDRA_DIR, "packages", "sydrapandas",
                                 "sydrapandas.syd"),
                    os.path.join(site, "sydrapandas.syd"))
        with open(os.path.join(prog_dir, "main.syd"), "w") as f:
            f.write('import sydrapandas as pd;\n'
                    'var df = pd.read_csv("students.csv");\n'
                    'print(df[df["score"] > 80].show());\n')
        r = run([os.path.join(prog_dir, "sydra.py"), "run", "main.syd"],
                pip_env, cwd=prog_dir)
        check("import sydrapandas from pip/uv site-packages layout",
              r.returncode == 0 and "Rahim" in r.stdout
              and "Karim" not in r.stdout, r.stdout + r.stderr)

        # Missing package: warning lists sydra add + pip + uv methods.
        shutil.rmtree(os.path.join(prog_dir, ".venv"))
        r = run([os.path.join(prog_dir, "sydra.py"), "run", "main.syd"],
                pip_env, cwd=prog_dir)
        out = r.stdout + r.stderr
        check("missing package hint lists sydra add/pip/uv",
              r.returncode != 0 and "not installed on this device" in out
              and "sydra add sydrapandas" in out
              and "pip install https://sydra-lang.vercel.app/wheels/"
                  "sydrapandas-0.1.0-py3-none-any.whl" in out
              and "uv add https://sydra-lang.vercel.app/wheels/"
                  "sydrapandas-0.1.0-py3-none-any.whl" in out, out)

        offline = dict(env, SYDRA_REGISTRY="http://127.0.0.1:9/registry")
        r = run([sydra, "pkg", "list"], offline)
        check("offline error is clear", r.returncode != 0
              and "cannot reach the registry" in (r.stdout + r.stderr),
              r.stdout + r.stderr)
    finally:
        server.shutdown()
        shutil.rmtree(tmp, ignore_errors=True)
    print(f"\npkg tests: {passed} passed, {failed} failed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
