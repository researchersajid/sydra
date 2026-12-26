#!/usr/bin/env python3
"""Build pip/uv-installable Python distributions of the Sydra packages.

    python3 tools/build_pypi.py

For each package in ../packages/<name>/ this generates a setuptools
project in ../pypi/<name>/ and builds a wheel + sdist into
../pypi/dist/, then copies the wheels to the website
(~/workspace/sydra-next/public/wheels/) so these commands work today,
without a PyPI account:

    pip install https://sydra-lang.vercel.app/wheels/sydrapandas-0.1.0-py3-none-any.whl
    uv add https://sydra-lang.vercel.app/wheels/sydrapandas-0.1.0-py3-none-any.whl

After Sajid publishes the same distributions to PyPI (twine upload
pypi/dist/*), the short forms work too: `pip install sydrapandas`,
`uv add sydrapandas`.

Wheel layout (namespace package, so the three distributions merge):

    sydra_packages/<name>/__init__.py   tiny, path only, no code runs
    sydra_packages/<name>/<name>.syd    the pure-Sydra source

The Sydra engine searches site-packages/sydra_packages/ on import, so
`import sydrapandas as pd;` finds the pip/uv-installed copy. Installing
executes no Sydra code; the .syd source is data.
"""
import os
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PACKAGES_DIR = os.path.join(ROOT, "packages")
PYPI_DIR = os.path.join(ROOT, "pypi")
DIST_DIR = os.path.join(PYPI_DIR, "dist")
WHEELS_OUT = os.path.expanduser("~/workspace/sydra-next/public/wheels")
VERSION = "0.1.0"

META = {
    "sydrapandas": {
        "display": "SydraPandas",
        "import_line": "import sydrapandas as pd;",
        "description": "SydraPandas: pandas-style DataFrame/Series in pure Sydra "
                       "(import sydrapandas as pd)",
        "keywords": ["sydra", "pandas", "dataframe", "data"],
    },
    "sydranumpy": {
        "display": "SydraNumPy",
        "import_line": "import sydranumpy as np;",
        "description": "SydraNumPy: NumPy-style arrays and statistics in pure "
                       "Sydra (import sydranumpy as np)",
        "keywords": ["sydra", "numpy", "arrays", "statistics"],
    },
    "sydrajson": {
        "display": "SydraJSON",
        "import_line": "import sydrajson;",
        "description": "SydraJSON: JSON parse/stringify in pure Sydra "
                       "(import sydrajson)",
        "keywords": ["sydra", "json", "parse", "stringify"],
    },
}

LICENSE_TEXT = """MIT License

Copyright (c) 2026 Md. Sajedur Rahman

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
"""


def pyproject(name, meta):
    keywords = ", ".join(f'"{k}"' for k in meta["keywords"])
    return f'''[build-system]
requires = ["setuptools>=61", "wheel"]
build-backend = "setuptools.build_meta"

[project]
name = "{name}"
version = "{VERSION}"
description = "{meta["description"]}"
readme = "README.md"
requires-python = ">=3.8"
license = {{ text = "MIT" }}
authors = [{{ name = "Md. Sajedur Rahman" }}]
keywords = [{keywords}]
classifiers = [
    "License :: OSI Approved :: MIT License",
    "Programming Language :: Python :: 3",
    "Topic :: Software Development :: Libraries",
]

[project.urls]
Homepage = "https://sydra-lang.vercel.app/packages"
Repository = "https://github.com/researchersajid/sydra"

# Namespace package: sydra_packages/ has no __init__.py, so the three
# Sydra distributions merge into one sydra_packages/ folder in
# site-packages. The .syd source ships as package data.
[tool.setuptools]
packages = ["sydra_packages.{name}"]

[tool.setuptools.package-data]
"sydra_packages.{name}" = ["*.syd"]
'''


def readme(name, meta, upstream):
    return f"""# {meta["display"]} for Sydra

{meta["description"]}. Written in pure Sydra (`.syd`) by
Md. Sajedur Rahman — part of the
[Sydra](https://sydra-lang.vercel.app) programming language.

## Install

Any of these work:

```bash
sydra add {name}          # recommended (Sydra's own registry)
pip install {name}        # after PyPI publish
uv add {name}             # after PyPI publish
```

Until the PyPI publish, pip/uv can install the wheel hosted on the
Sydra site:

```bash
pip install https://sydra-lang.vercel.app/wheels/{name}-{VERSION}-py3-none-any.whl
uv add https://sydra-lang.vercel.app/wheels/{name}-{VERSION}-py3-none-any.whl
```

## Use

In a Sydra program (VS Code or any editor):

```sydra
{meta["import_line"]}
```

This Python distribution only carries the pure-Sydra source
(`sydra_packages/{name}/{name}.syd` in site-packages); the Sydra
engine finds and runs it. Installing runs no Sydra code.

---

{upstream}
"""


def init_py(name, meta):
    return f'''"""{meta["display"]} — pure-Sydra package, carried by this distribution.

The real library is Sydra source ({name}.syd next to this file); the
Sydra engine loads it on `import {name}`. This module only exposes its
path for tooling. Importing it runs no Sydra code.
"""
import os as _os

__version__ = "{VERSION}"
SYDRA_SOURCE = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)),
                             "{name}.syd")
'''


def build_one(name, meta):
    src_syd = os.path.join(PACKAGES_DIR, name, name + ".syd")
    src_readme = os.path.join(PACKAGES_DIR, name, "README.md")
    proj = os.path.join(PYPI_DIR, name)
    pkg_dir = os.path.join(proj, "sydra_packages", name)
    if os.path.isdir(proj):
        shutil.rmtree(proj)
    os.makedirs(pkg_dir)
    with open(os.path.join(proj, "pyproject.toml"), "w") as f:
        f.write(pyproject(name, meta))
    with open(src_readme) as f:
        upstream = f.read()
    with open(os.path.join(proj, "README.md"), "w") as f:
        f.write(readme(name, meta, upstream))
    with open(os.path.join(proj, "LICENSE"), "w") as f:
        f.write(LICENSE_TEXT)
    with open(os.path.join(pkg_dir, "__init__.py"), "w") as f:
        f.write(init_py(name, meta))
    shutil.copyfile(src_syd, os.path.join(pkg_dir, name + ".syd"))
    # MANIFEST.in so the sdist carries the .syd source + license
    with open(os.path.join(proj, "MANIFEST.in"), "w") as f:
        f.write("include LICENSE README.md pyproject.toml\n"
                "recursive-include sydra_packages *.syd\n")

    os.makedirs(DIST_DIR, exist_ok=True)
    # Wheel (no build isolation: offline, uses installed setuptools)
    subprocess.run([sys.executable, "-m", "pip", "wheel", "--no-build-isolation",
                    "--no-deps", "-w", DIST_DIR, proj],
                   check=True, capture_output=True, text=True)
    # Sdist via setuptools reading pyproject.toml
    subprocess.run([sys.executable, "-c",
                    "from setuptools import setup; setup()",
                    "sdist", "--dist-dir", DIST_DIR],
                   check=True, cwd=proj, capture_output=True, text=True)
    wheel = f"{name}-{VERSION}-py3-none-any.whl"
    sdist = f"{name}-{VERSION}.tar.gz"
    for fn in (wheel, sdist):
        p = os.path.join(DIST_DIR, fn)
        assert os.path.isfile(p), f"missing build output {p}"
        print(f"built {fn}  {os.path.getsize(p)} bytes")
    return wheel


def main():
    wheels = [build_one(name, meta) for name, meta in META.items()]
    os.makedirs(WHEELS_OUT, exist_ok=True)
    for wheel in wheels:
        shutil.copyfile(os.path.join(DIST_DIR, wheel),
                        os.path.join(WHEELS_OUT, wheel))
        print(f"copied {wheel} -> {WHEELS_OUT}")


if __name__ == "__main__":
    main()
