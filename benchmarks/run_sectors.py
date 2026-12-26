#!/usr/bin/env python3
"""Sydra sector benchmarks: Sydra interpreted + compiled vs Python vs Node.js.

Same algorithm, outputs verified identical. 1 warmup + 5 measured runs,
median wall time (process start to exit, so startup is included).
Dart is included automatically if a `dart` binary is on PATH.
Writes sectors/results.json and sectors/RESULTS.md next to this script.

Reproduce:
    cd ~/workspace/sydra/benchmarks && python3 run_sectors.py
"""
import json
import os
import platform
import shutil
import statistics
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
SECTORS = HERE / "sectors"
SYDRA_PY = HERE.parent / "sydra.py"
RUNS = 5

LABELS = {
    "00_startup": ("Startup / hello", "Process start + print one line"),
    "01_loop_sum": ("Loop sum", "While loop adding 1..5,000,000"),
    "02_fib_recursive": ("Fibonacci recursion", "Naive recursive fib(28), function-call heavy"),
    "03_string_building": ("String building", "Append \"Sydra\" 30,000 times, print length"),
    "04_list_ops": ("List / array ops", "Append 1,000,000 items, then sum them by index"),
    "05_dict_ops": ("Dictionary / map ops", "5,000 string keys inserted, 20 rounds of lookups"),
    "06_oop_objects": ("Objects + method calls", "Create 300,000 Counter objects, call a method on each"),
    "07_sorting": ("Sorting (selection sort)", "Hand-written selection sort of 3,000 numbers, same algorithm everywhere"),
}


def run_once(cmd):
    t0 = time.perf_counter()
    p = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
    dt = time.perf_counter() - t0
    if p.returncode != 0:
        raise RuntimeError(f"{cmd} failed: {p.stderr.strip()[:400]}")
    return dt, p.stdout.strip()


def bench(cmd):
    run_once(cmd)  # warmup
    times, out = [], None
    for _ in range(RUNS):
        dt, out = run_once(cmd)
        times.append(round(dt, 4))
    return {"median_s": round(statistics.median(times), 4), "runs_s": times, "output": out}


def version(cmd):
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
        return (p.stdout or p.stderr).strip().splitlines()[0]
    except Exception:
        return None


def main():
    names = sorted(p.stem for p in SECTORS.glob("*.syd"))
    dart = shutil.which("dart")
    results = {
        "date_utc": time.strftime("%Y-%m-%d %H:%M UTC", time.gmtime()),
        "machine": f"{platform.machine()} / {platform.system()} {platform.release()}",
        "cpu": "",
        "versions": {
            "python": version([sys.executable, "--version"]),
            "node": version(["node", "--version"]),
            "dart": version(["dart", "--version"]) if dart else None,
            "gcc": version(["gcc", "--version"]),
            "sydra": version([sys.executable, str(SYDRA_PY), "--version"]),
        },
        "method": f"1 warmup + {RUNS} measured runs, median wall time incl. process startup; outputs verified identical",
        "sectors": [],
    }
    try:
        for line in Path("/proc/cpuinfo").read_text().splitlines():
            if line.startswith("model name"):
                results["cpu"] = line.split(":", 1)[1].strip()
                break
    except Exception:
        pass

    for name in names:
        label, desc = LABELS.get(name, (name, ""))
        exe = SECTORS / f"{name}_compiled"
        subprocess.run([sys.executable, str(SYDRA_PY), "compile", str(SECTORS / f"{name}.syd"), "-o", str(exe)],
                       check=True, capture_output=True, text=True, timeout=300)
        runners = {
            "sydra_interpreted": [sys.executable, str(SYDRA_PY), "run", str(SECTORS / f"{name}.syd")],
            "sydra_compiled": [str(exe)],
            "python": [sys.executable, str(SECTORS / f"{name}.py")],
            "node": ["node", str(SECTORS / f"{name}.js")],
        }
        if dart and (SECTORS / f"{name}.dart").exists():
            runners["dart"] = ["dart", "run", str(SECTORS / f"{name}.dart")]
        entry = {"name": name, "label": label, "description": desc, "runners": {}}
        for key, cmd in runners.items():
            entry["runners"][key] = bench(cmd)
            print(name, key, entry["runners"][key]["median_s"], "s")
        outs = {r["output"] for r in entry["runners"].values()}
        entry["outputs_identical"] = len(outs) == 1
        entry["output"] = entry["runners"]["python"]["output"]
        if not entry["outputs_identical"]:
            print("WARNING output mismatch", name, outs)
        results["sectors"].append(entry)

    (SECTORS / "results.json").write_text(json.dumps(results, indent=2) + "\n")

    lines = [
        "# Sydra sector benchmarks — Sydra vs Python vs Node.js",
        "",
        f"- Date: {results['date_utc']}",
        f"- Machine: {results['machine']} — {results['cpu']}",
        f"- Versions: Python {results['versions']['python']}, Node {results['versions']['node']}, "
        f"Dart {results['versions']['dart'] or 'not installed on this machine (not measured)'}, "
        f"{results['versions']['gcc']}, {results['versions']['sydra']}",
        f"- Method: {results['method']}. Sources in this folder (`.syd` / `.py` / `.js`).",
        "- Sydra interpreted = `python3 ../sydra.py run <file>.syd`; Sydra compiled = native executable from `sydra compile`.",
        "",
        "| Sector | Sydra interpreted | Sydra compiled | Python | Node.js | Output identical |",
        "|---|---|---|---|---|---|",
    ]
    for s in results["sectors"]:
        r = s["runners"]
        lines.append(
            f"| {s['label']} | {r['sydra_interpreted']['median_s']:.3f}s | {r['sydra_compiled']['median_s']:.3f}s "
            f"| {r['python']['median_s']:.3f}s | {r['node']['median_s']:.3f}s | {'yes' if s['outputs_identical'] else 'NO'} |"
        )
    lines += ["", "## Raw runs (seconds)", ""]
    for s in results["sectors"]:
        parts = " | ".join(f"{k} {v['runs_s']}" for k, v in s["runners"].items())
        lines.append(f"- {s['name']}: {parts} | output: {s['output']!r}")
    lines += ["", "## Reproduce", "", "```", "cd ~/workspace/sydra/benchmarks", "python3 run_sectors.py", "```", ""]
    (SECTORS / "RESULTS.md").write_text("\n".join(lines))
    print("wrote", SECTORS / "results.json", "and RESULTS.md")


if __name__ == "__main__":
    main()
