#!/usr/bin/env python3
"""Sydra package manager -- fetch packages from the internet, like pip.

    sydra add sydrapandas           uv-style: download + install a package
    sydra pkg list                  packages available in the registry
    sydra pkg install sydrapandas    same as: sydra add sydrapandas
    sydra pkg installed             packages installed on this machine
    sydra pkg remove sydrapandas     uninstall a package

Then in a program, exactly like Python:

    import sydrapandas as pd;       // package names are exact

The registry is a plain static folder hosted free on the Sydra site:

    https://sydra-lang.vercel.app/registry/index.json
    https://sydra-lang.vercel.app/registry/packages/<name>.zip

index.json entries: {"name", "version", "description", "file",
"sha256", "size"}. Installs go to ~/.sydra/packages/<name>/, which the
engine searches on every import (after $SYDRA_PATH, the program folder
and the current folder, before the bundled packages).

Environment:
    SYDRA_REGISTRY      registry base URL or local folder
                        (default https://sydra-lang.vercel.app/registry)
    SYDRA_PACKAGES_DIR  install folder (default ~/.sydra/packages)

Safety: the SHA-256 from the index is verified before anything is
extracted (mandatory -- an index entry without sha256 is refused),
zip entries that would escape the install folder (zip-slip) are
rejected, only .syd/.md files are extracted, and installing never
executes package code. Installing a package means trusting its author
when you later import it, exactly as with pip.
"""
import hashlib
import io
import json
import os
import re
import shutil
import sys
import urllib.error
import urllib.request
import zipfile

NAME_RE = re.compile(r"^[a-z][a-z0-9_]*$")
MANIFEST = ".sydra-installed.json"
DEFAULT_REGISTRY = "https://sydra-lang.vercel.app/registry"
# Package names are exact (uv-style): `sydra add sydrapandas`, then
# `import sydrapandas as pd;`. The short Python names are refused with
# a pointer to the real name. Note `import json` stays Python's stdlib
# json; the Sydra package is `import sydrajson`.
WRONG_NAMES = {"pandas": "sydrapandas", "numpy": "sydranumpy",
               "json": "sydrajson"}


def _check_name(name):
    """Return an error code if `name` is a wrong/short package name."""
    if name in WRONG_NAMES:
        print(f"sydra pkg: '{name}' is not a Sydra package name. "
              f"Use the package name:  sydra add {WRONG_NAMES[name]}",
              file=sys.stderr)
        return 2
    return 0
MAX_PACKAGE_BYTES = 64 * 1024 * 1024  # sanity cap, packages are small


def default_registry():
    return os.environ.get("SYDRA_REGISTRY") or DEFAULT_REGISTRY


def default_target():
    return (os.environ.get("SYDRA_PACKAGES_DIR")
            or os.path.join(os.path.expanduser("~"), ".sydra", "packages"))


def _is_url(registry):
    return registry.startswith(("http://", "https://"))


def _fetch(registry, relpath):
    """Bytes of <registry>/<relpath>, from URL or local folder."""
    if _is_url(registry):
        url = registry.rstrip("/") + "/" + relpath
        req = urllib.request.Request(url, headers={"User-Agent": "sydra-pkg"})
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                return resp.read(MAX_PACKAGE_BYTES + 1)
        except urllib.error.HTTPError as e:
            raise SystemExit(
                f"sydra pkg: registry returned HTTP {e.code} for {url}\n"
                f"  (package or registry not published yet?)")
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            reason = getattr(e, "reason", e)
            raise SystemExit(
                f"sydra pkg: cannot reach the registry at {url}\n"
                f"  ({reason}) -- check your internet connection")
    root = os.path.realpath(registry)
    path = os.path.realpath(os.path.join(root, relpath))
    if path != root and not path.startswith(root + os.sep):
        raise SystemExit(f"sydra pkg: path escapes the registry: {relpath}")
    try:
        with open(path, "rb") as f:
            return f.read(MAX_PACKAGE_BYTES + 1)
    except OSError as e:
        raise SystemExit(f"sydra pkg: cannot read {path}: {e.strerror}")


def load_index(registry):
    raw = _fetch(registry, "index.json")
    try:
        data = json.loads(raw.decode("utf-8"))
    except (UnicodeError, json.JSONDecodeError) as e:
        raise SystemExit(f"sydra pkg: registry index is not valid JSON: {e}")
    packages = data.get("packages") if isinstance(data, dict) else None
    if not isinstance(packages, list):
        raise SystemExit('sydra pkg: registry index must contain '
                         '{"packages": [...]}')
    for entry in packages:
        for key in ("name", "version", "file", "sha256"):
            if not isinstance(entry, dict) or not entry.get(key):
                raise SystemExit(
                    f"sydra pkg: index entry missing '{key}' "
                    f"(sha256 is mandatory): {entry!r}")
        if not NAME_RE.match(entry["name"]):
            raise SystemExit(f"sydra pkg: bad package name {entry['name']!r}")
    return packages


def load_manifest(target):
    path = os.path.join(target, MANIFEST)
    if os.path.isfile(path):
        try:
            with open(path, encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data, dict):
                return data
        except (OSError, json.JSONDecodeError):
            pass
    return {}


def save_manifest(target, manifest):
    os.makedirs(target, exist_ok=True)
    with open(os.path.join(target, MANIFEST), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, sort_keys=True)
        f.write("\n")


def cmd_list(registry, target):
    packages = load_index(registry)
    try:
        builtins = json.loads(_fetch(registry, "index.json")
                              .decode("utf-8")).get("builtins") or []
    except SystemExit:
        builtins = []
    if builtins:
        print("built-in (no install needed): " + ", ".join(builtins))
        print("packages (sydra add <name>):")
    installed = load_manifest(target)
    if not packages:
        print("(registry is empty)")
        return 0
    for entry in sorted(packages, key=lambda e: e["name"]):
        mark = ""
        if entry["name"] in installed:
            mark = f"  [installed {installed[entry['name']]['version']}]"
        desc = entry.get("description", "")
        print(f"{entry['name']} {entry['version']}"
              + (f" -- {desc}" if desc else "") + mark)
    return 0


def _extract_package(blob, name, dest_dir):
    """Extract a verified zip into dest_dir, zip-slip safe.

    Zip layout: <name>/<name>.syd (+ optional README.md). Only .syd/.md
    files under <name>/ are written; anything else is rejected.
    """
    try:
        zf = zipfile.ZipFile(io.BytesIO(blob))
    except zipfile.BadZipFile:
        raise SystemExit(f"sydra pkg: downloaded file for '{name}' "
                         f"is not a valid zip")
    dest_root = os.path.realpath(dest_dir)
    written = []
    for info in zf.infolist():
        entry = info.filename.replace("\\", "/")
        if entry.endswith("/"):
            continue
        parts = [p for p in entry.split("/") if p not in ("", ".")]
        if (len(parts) != 2 or parts[0] != name or ".." in parts
                or entry.startswith("/") or ":" in parts[0]):
            raise SystemExit(
                f"sydra pkg: refusing unsafe path in package zip: "
                f"{info.filename!r}")
        if not parts[1].endswith((".syd", ".md")):
            raise SystemExit(
                f"sydra pkg: refusing non-Sydra file in package zip: "
                f"{info.filename!r} (only .syd/.md allowed)")
        dest = os.path.realpath(os.path.join(dest_root, parts[1]))
        if not dest.startswith(dest_root + os.sep):
            raise SystemExit(
                f"sydra pkg: refusing path escaping install folder: "
                f"{info.filename!r}")
        os.makedirs(dest_root, exist_ok=True)
        with zf.open(info) as src, open(dest, "wb") as out:
            shutil.copyfileobj(src, out)
        written.append(parts[1])
    if name + ".syd" not in written:
        raise SystemExit(
            f"sydra pkg: package zip has no {name}/{name}.syd -- "
            f"not a Sydra package")
    return written


def cmd_install(registry, target, name):
    rc = _check_name(name)
    if rc:
        return rc
    if not NAME_RE.match(name or ""):
        print(f"sydra pkg: bad package name {name!r} "
              f"(want [a-z][a-z0-9_]*)", file=sys.stderr)
        return 2
    packages = load_index(registry)
    entry = next((e for e in packages if e["name"] == name), None)
    if entry is None:
        known = ", ".join(sorted(e["name"] for e in packages)) or "(none)"
        print(f"sydra pkg: package '{name}' not in registry. "
              f"Available: {known}", file=sys.stderr)
        return 1
    print(f"downloading {name} {entry['version']} from {registry} ...")
    blob = _fetch(registry, entry["file"])
    if len(blob) > MAX_PACKAGE_BYTES:
        print("sydra pkg: package is unreasonably large, refusing",
              file=sys.stderr)
        return 1
    if entry.get("size") is not None and len(blob) != entry["size"]:
        print(f"sydra pkg: size mismatch for {name}: index says "
              f"{entry['size']} bytes, got {len(blob)} -- refusing",
              file=sys.stderr)
        return 1
    digest = hashlib.sha256(blob).hexdigest()
    if digest != entry["sha256"].lower():
        print(f"sydra pkg: SHA-256 mismatch for {name} -- refusing to "
              f"install.\n  index:    {entry['sha256']}\n  download: "
              f"{digest}", file=sys.stderr)
        return 1
    print("sha256 verified")
    dest_dir = os.path.join(target, name)
    staging = dest_dir + ".tmp-install"
    if os.path.isdir(staging):
        shutil.rmtree(staging)
    try:
        _extract_package(blob, name, staging)
        if os.path.isdir(dest_dir):
            shutil.rmtree(dest_dir)
        os.replace(staging, dest_dir)
    except BaseException:
        if os.path.isdir(staging):
            shutil.rmtree(staging, ignore_errors=True)
        raise
    manifest = load_manifest(target)
    previous = manifest.get(name, {}).get("version")
    manifest[name] = {"version": entry["version"], "sha256": digest,
                      "registry": registry}
    save_manifest(target, manifest)
    verb = "updated" if previous and previous != entry["version"] else \
        "reinstalled" if previous else "installed"
    print(f"{verb} {name} {entry['version']} -> {dest_dir}")
    print(f"use it in a program:  import {name} as "
          f"{'pd' if name == 'sydrapandas' else 'np' if name == 'sydranumpy' else name};")
    return 0


def cmd_installed(registry, target):
    manifest = load_manifest(target)
    if not manifest:
        print(f"(nothing installed in {target})")
        print("install one with:  sydra pkg install sydrapandas")
        return 0
    for name in sorted(manifest):
        print(f"{name} {manifest[name]['version']}")
    return 0


def cmd_remove(registry, target, name):
    rc = _check_name(name)
    if rc:
        return rc
    if not NAME_RE.match(name or ""):
        print(f"sydra pkg: bad package name {name!r}", file=sys.stderr)
        return 2
    dest_dir = os.path.join(target, name)
    manifest = load_manifest(target)
    if name not in manifest and not os.path.isdir(dest_dir):
        print(f"sydra pkg: '{name}' is not installed", file=sys.stderr)
        return 1
    if os.path.isdir(dest_dir):
        shutil.rmtree(dest_dir)
    manifest.pop(name, None)
    save_manifest(target, manifest)
    print(f"removed {name}")
    return 0


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    registry, target, rest = default_registry(), default_target(), []
    i = 0
    while i < len(argv):
        if argv[i] == "--registry" and i + 1 < len(argv):
            registry = argv[i + 1]; i += 2
        elif argv[i] == "--target" and i + 1 < len(argv):
            target = argv[i + 1]; i += 2
        elif argv[i] in ("-h", "--help"):
            print(__doc__)
            return 0
        else:
            rest.append(argv[i]); i += 1
    if not rest:
        print("usage: sydra pkg list|install <name>|installed|"
              "remove <name>   (or: sydra add <name>)", file=sys.stderr)
        return 2
    command, args = rest[0], rest[1:]
    if command == "list" and not args:
        return cmd_list(registry, target)
    if command == "installed" and not args:
        return cmd_installed(registry, target)
    if command in ("install", "add") and args:
        for name in args:
            rc = cmd_install(registry, target, name)
            if rc != 0:
                return rc
        return 0
    if command in ("remove", "uninstall") and len(args) == 1:
        return cmd_remove(registry, target, args[0])
    print(f"sydra pkg: unknown command '{command}' (want list | "
          f"install <name> | installed | remove <name>)", file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main())
