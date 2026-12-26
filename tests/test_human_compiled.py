#!/usr/bin/env python3
"""Human helpers must give identical results interpreted and compiled.

Run: python3 test_human_compiled.py [path-to-sydra.py]
Defaults to the main tree's sydra.py (one level up from tests/).
"""
import pathlib, subprocess, sys, tempfile

HERE = pathlib.Path(__file__).resolve().parent
SYDRA = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent / "sydra.py"

CASES = [
    ("reverse text/list/bengali", """
print(reverse("Sydra"));
print(reverse("বাংলা"));
let xs = [1, 2, 3];
print(reverse(xs)); print(xs);
""", "ardyS\nালংাব\n[3, 2, 1]\n[1, 2, 3]\n"),
    ("upper lower trim title", """
print(upper("sydra")); print(lower("SYDRA"));
print(trim("  hi  ")); print(title("hello sydra world"));
""", "SYDRA\nsydra\nhi\nHello Sydra World\n"),
    ("words and join", """
print(words("Python Dart  Rust"));
print(join(["Python", "Rust"], " + "));
print(join([92, 88]));
""", "[Python, Dart, Rust]\nPython + Rust\n92, 88\n"),
    ("average and mean", "print(average([92, 88])); print(mean([10, 20, 30]));",
     "90\n20\n"),
    ("clamp first last isEmpty", """
print(clamp(120, 0, 100)); print(clamp(-5, 0, 100)); print(clamp(50, 0, 100));
print(first([92, 88])); print(last([92, 88]));
print(first("Sydra")); print(last("Sydra"));
print(isEmpty("")); print(isEmpty([1])); print(isEmpty(null)); print(isEmpty(0));
""", "100\n0\n50\n92\n88\nS\na\ntrue\nfalse\ntrue\nfalse\n"),
    ("errors are catchable, same message", """
try { print(reverse(42)); } catch (e) { print(e); }
try { print(average([])); } catch (e) { print(e); }
try { print(average([1, "x"])); } catch (e) { print(e); }
try { print(clamp(1, 10, 0)); } catch (e) { print(e); }
try { print(first([])); } catch (e) { print(e); }
try { print(upper(42)); } catch (e) { print(e); }
""", 'reverse() needs text or a list, e.g. reverse("Sydra")\n'
     "average() needs a non-empty list, e.g. average([92, 88])\n"
     "average() needs numbers only, e.g. average([92, 88])\n"
     "clamp() needs low <= high, e.g. clamp(120, 0, 100)\n"
     "first() needs non-empty text or a list, e.g. first([92, 88])\n"
     'upper() needs text, e.g. upper("Sydra")\n'),
    ("user function shadows builtin", """
fn reverse(x) { return "mine"; }
print(reverse("Sydra"));
""", "mine\n"),
]

passed = failed = 0
for name, code, expected in CASES:
    with tempfile.TemporaryDirectory() as td:
        td = pathlib.Path(td)
        prog = td / "prog.syd"
        prog.write_text(code, encoding="utf-8")
        interp = subprocess.run([sys.executable, str(SYDRA), "run", str(prog)],
                                capture_output=True, text=True, timeout=30, cwd=td)
        exe = td / "prog"
        comp = subprocess.run([sys.executable, str(SYDRA), "compile", str(prog),
                               "-o", str(exe)],
                              capture_output=True, text=True, timeout=30, cwd=td)
        ran = subprocess.run([str(exe)], capture_output=True, text=True,
                             timeout=30, cwd=td) if comp.returncode == 0 else comp
    for mode, r in (("interp", interp), ("compiled", ran)):
        ok = r.returncode == 0 and r.stdout == expected
        print(("PASS" if ok else "FAIL"), name, f"[{mode}]",
              "" if ok else f"out={r.stdout!r} err={r.stderr!r} rc={r.returncode}")
        passed, failed = passed + ok, failed + (not ok)
print(f"{passed} passed, {failed} failed")
sys.exit(0 if failed == 0 else 1)
