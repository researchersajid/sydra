#!/usr/bin/env python3
"""Async + multiple-inheritance tests: multiple inheritance (both modes) + true async
(interpreted; compiled must reject clearly). Run:
    python3 tests/run_async_mi_tests.py
"""
import pathlib, subprocess, sys, tempfile, time

HERE = pathlib.Path(__file__).resolve().parent
ENGINE = HERE.parent
SYDRA = ENGINE / "sydra.py"
passed = failed = 0

def run(mode, src, workdir):
    prog = workdir / "prog.syd"
    prog.write_text(src, encoding="utf-8")
    if mode == "interp":
        return subprocess.run([sys.executable, str(SYDRA), "run", str(prog)],
                              capture_output=True, text=True, timeout=20,
                              cwd=workdir)
    exe = workdir / "prog"
    c = subprocess.run([sys.executable, str(SYDRA), "compile", str(prog),
                        "-o", str(exe)], capture_output=True, text=True,
                       timeout=20, cwd=workdir)
    if c.returncode != 0:
        return c
    return subprocess.run([str(exe)], capture_output=True, text=True,
                          timeout=20, cwd=workdir)

def check(name, mode, src, expected):
    """expected: exact stdout, or ("error", substring)."""
    global passed, failed
    with tempfile.TemporaryDirectory() as td:
        r = run(mode, src, pathlib.Path(td))
    if isinstance(expected, tuple):
        ok = r.returncode != 0 and expected[1] in (r.stdout + r.stderr) \
            and "Traceback" not in r.stderr
        detail = f"exit={r.returncode} out={r.stdout!r} err={r.stderr!r}"
    else:
        ok = r.returncode == 0 and r.stdout == expected
        detail = f"exit={r.returncode} out={r.stdout!r} err={r.stderr!r} want={expected!r}"
    print(f"{'PASS' if ok else 'FAIL'} {name} [{mode}]" + ("" if ok else f"  {detail}"))
    passed, failed = passed + ok, failed + (not ok)

def both(name, src, expected):
    check(name, "interp", src, expected)
    check(name, "compiled", src, expected)

# ---------------- multiple inheritance: both modes ----------------
mi_example = (ENGINE / "examples" / "multiple_inheritance.syd").read_text()
both("mi_example", mi_example,
     "fly\nswim\nfly-move\nwing\nfin\nDaffy\ntrue\ntrue\nD>B>C>A\n10\ntrue\n")

both("mi_reversed_order_left_wins", """
class Flyer { String move() { return "fly-move"; } }
class Swimmer { String move() { return "swim-move"; } }
class Duck extends Swimmer, Flyer { }
print(Duck().move());
""", "swim-move\n")

both("mi_positional_field_order", """
class A { int a; }
class B { int b; }
class C extends A, B { int c; }
var obj = C(1, 2, 3);
print(obj.a); print(obj.b); print(obj.c);
""", "1\n2\n3\n")

both("mi_shared_field_one_slot", """
class A { int x = 1; int getX() { return x; } }
class B { int x = 2; }
class C extends A, B { }
var obj = C();
print(obj.x);
obj.x = 9;
print(obj.getX());
""", "1\n9\n")   # one field; default from first parent in MRO (A)

both("mi_getter_setter_second_parent", """
class A { String a() { return "a"; } }
class B {
    int _v = 5;
    int get doubled { return _v * 2; }
    set doubled(int v) { _v = v / 2; }
}
class C extends A, B { }
var obj = C();
print(obj.a());
print(obj.doubled);
obj.doubled = 100;
print(obj.doubled);
""", "a\n10\n100\n")

both("mi_bare_fields_of_both_parents", """
class B { int b = 2; int bumpB() { b += 10; return b; } }
class C { int c = 3; int bumpC() { c += 100; return c; } }
class D extends B, C { }
var obj = D();
print(obj.bumpB()); print(obj.bumpC());
print(obj.b); print(obj.c);
""", "12\n103\n12\n103\n")

both("mi_super_field_and_getter", """
class A {
    String tag = "A-tag";
    String get label { return "A-label"; }
}
class B { String b() { return "b"; } }
class C extends A, B {
    String show() { return super.tag + "/" + super.label; }
}
print(C().show());
""", "A-tag/A-label\n")

both("mi_own_constructor_and_parent_defaults", """
class A { int a = 1; }
class B { int b = 2; }
class C extends A, B {
    int c;
    C(this.c) { }
}
var obj = C(3);
print(obj.a + obj.b + obj.c);
""", "6\n")

both("mi_duplicate_parent_deduped", """
class A { String a() { return "a"; } }
class C extends A, A { }
print(C().a());
""", "a\n")

both("mi_unknown_parent_error", """
class C extends Nope, AlsoNope { }
print(1);
""", ("error", "Nope"))

both("mi_inconsistent_hierarchy_error", """
class A { }
class B { }
class X extends A, B { }
class Y extends B, A { }
class Z extends X, Y { }
print(1);
""", ("error", "inconsistent"))

both("single_inheritance_super_still_works", """
class Animal {
    String name;
    String sound() { return "..."; }
    String describe() { return "${name} says ${sound()}"; }
}
class Cat extends Animal {
    String sound() { return "meow"; }
    String parentSound() { return super.sound(); }
}
var cat = Cat("Mimi");
print(cat.describe());
print(cat.parentSound());
print(cat is Animal);
""", "Mimi says meow\n...\ntrue\n")

# ---------------- true async: interpreted ----------------
def check_timing(name, src, lo, hi, want_lines):
    global passed, failed
    with tempfile.TemporaryDirectory() as td:
        t0 = time.time()
        r = run("interp", src, pathlib.Path(td))
        wall = time.time() - t0
    lines = r.stdout.strip().split("\n")
    elapsed = int(lines[-1]) if lines and lines[-1].isdigit() else -1
    ok = (r.returncode == 0 and lines[:-1] == want_lines
          and lo <= elapsed <= hi)
    print(f"{'PASS' if ok else 'FAIL'} {name} [interp] "
          f"elapsed_ms={elapsed} wall_s={wall:.2f} out={r.stdout!r} err={r.stderr!r}")
    passed, failed = passed + ok, failed + (not ok)

check_timing("async_two_500ms_overlap", """
async String work(String name) { sleep(500); return name; }
var t0 = now();
var x = work("x");
var y = work("y");
print(await x);
print(await y);
print(now() - t0);
""", 450, 800, ["x", "y"])

check_timing("async_sequential_await_adds_up", """
async String work(String name) { sleep(400); return name; }
var t0 = now();
print(await work("x"));
print(await work("y"));
print(now() - t0);
""", 750, 1400, ["x", "y"])

check("async_values_and_typeof", "interp", """
async int add(int a, int b) { sleep(10); return a + b; }
var t = add(20, 22);
print(typeOf(t));
print(await t);
print(await 7);
""", "task\n42\n7\n")

check("async_error_at_await_not_call", "interp", """
async String boom() { sleep(50); throw "kaboom"; }
var t = boom();
print("started");
try { print(await t); } catch (e) { print("caught: ${e}"); }
""", "started\ncaught: kaboom\n")

check("async_method_and_lambda", "interp", """
class Fetcher {
    async String fetch() { sleep(50); return "data"; }
}
var f = async (x) => x * 2;
print(await Fetcher().fetch());
print(await f(21));
""", "data\n42\n")

check("async_nested_await", "interp", """
async int inner() { sleep(50); return 10; }
async int outer() { var v = await inner(); return v + 1; }
print(await outer());
""", "11\n")

check("async_delay_waitall", "interp", """
var t0 = now();
var rs = waitAll([delay(300), delay(300)]);
print(len(rs));
print(now() - t0 < 550);
async int one() { sleep(10); return 1; }
async int two() { sleep(10); return 2; }
print(waitAll([one(), two()]));
""", "2\ntrue\n[1, 2]\n")

check("async_unawaited_finishes_before_exit", "interp", """
async void later() { sleep(100); print("later done"); }
later();
print("main done");
""", "main done\nlater done\n")

check("async_unawaited_error_surfaces", "interp", """
async void bad() { sleep(10); throw "unawaited boom"; }
bad();
print("main done");
""", ("error", "unawaited boom"))

check("async_example", "interp",
      (ENGINE / "examples" / "true_async.syd").read_text(),
      "first done\nsecond done\ntrue\ntrue\n2\nstarted\ncaught: kaboom\n")

# ---------------- async: compiled must reject clearly ----------------
check("async_fn_compiled_rejected", "compiled",
      'async String f() { return "x"; } print(await f());',
      ("error", "async"))
check("async_method_compiled_rejected", "compiled",
      'class A { async String f() { return "x"; } } print(1);',
      ("error", "async"))
check("async_delay_compiled_rejected", "compiled",
      'var t = delay(10); print(t);', ("error", "async"))
check("await_compiled_rejected", "compiled",
      'print(await delay(10));', ("error", "async"))

print(f"\n{passed} passed, {failed} failed")
sys.exit(1 if failed else 0)
