# Sydra

**The best of Python, Dart, and JavaScript — one standard language.**
Created by **Md. Sajedur Rahman** (Dinajpur, Bangladesh), 2026.

The name: **S**ajid + h**ydra** — one language with many heads, each head the
best idea from a great language. No existing programming language uses this name
(checked December 2026).

## Install

Linux/macOS, from the extracted download folder:

```bash
./install.sh          # installs `sydra` into ~/.local/bin (--system for /usr/local/bin)
```

Windows: run `SydraSetup.exe` (adds `sydra` to PATH). Then open a **new**
terminal — CMD, PowerShell, or any shell — and verify, like Python:

```bash
sydra --version       # prints: Sydra 0.1.0
sydra repl
sydra run examples/hello.syd
```

## Design — perfectly organized terms

| Concept | Sydra takes from | Example |
|---|---|---|
| Print, list, dict, for-in, import | Python | `print(name)`, `[1,2,3]`, `for x in xs { }`, `import sydranumpy as np` |
| Typed variables, null safety | Dart | `String name = "Sajid";` `String? nickname;` |
| Functions (no `def`) | Dart | `int add(int a, int b) { return a + b; }` |
| Arrow functions | Dart | `int square(int x) => x * x;` |
| Class, extends, implements | Dart | `class Student extends Person { }` |
| var / let / const, { } blocks | JavaScript | `var city = "Dinajpur";` |
| Template strings | JavaScript | `print("Hello ${name}")`, `print("next=${age + 1}")` |
| Error handling | Dart + JavaScript + Python | `try { } catch (e) { } finally { }`, `except` also works |
| Switch, enum, getters/setters, static | Dart | `switch (x) { case 1: ... }`, `enum Color { red }` |
| Spread, destructuring, optional chaining | JavaScript + Dart | `[...xs, 3]`, `var {name} = person;`, `user?.name` |
| Comprehensions, slicing | Python | `[x*x for x in xs if x > 0]`, `xs[1:3]` |
| `.len`, range syntax | Sydra convenience | `fruits.len`, `for i in 1..=5 { }` |
| async / await | Dart + JavaScript | `async String fetch() { }` (truly concurrent interpreted; compiled rejects async — see limits) |
| Case-insensitive types | Sydra original | `string`, `String`, `STRING` all work |
| No main() required | Python | code runs top to bottom; `main()` called if defined |

## REPL

Run `sydra` with no arguments — or `sydra repl` — to try Sydra interactively:

```
sydra> var x = 6
sydra> fn sq(n) {
...   return n * n
... }
sydra> sq(x)
36
```

Definitions persist for the whole session. A trailing expression echoes
its value (`x + 2` prints the result; `print(...)` does not echo an extra
`null`). Unbalanced `{ ( [` continues with a `... ` prompt, and a blank
line runs the buffered input. `:vars` lists session names, `:load file.syd`
runs a file into the session, `:clear` resets it, `:help` shows commands,
and `:exit` quits. Errors are reported and never end the session. Use
`sydra repl --safe` (or `sydra --safe`) to explore untrusted snippets with
safe-mode restrictions. Piped input produces clean output without prompts,
so the REPL can be scripted and tested.

## Compiler — run Sydra WITHOUT Python

Sydra has a real native compiler: it translates your `.syd` program to C and
then to machine code. The compiled executable is standalone — **no Python
needed to run it**, on Windows or Linux.

```bash
python sydra.py compile program.syd            # -> program (Linux) / program.exe (Windows)
python sydra.py compile program.syd -o myapp   # choose the output name
./program                                     # run it — no Python involved
python sydra.py run program.syd               # interpreted mode (all features)
```

On Windows there is also `sydra.bat`, so from the Sydra folder you can write:

```bat
sydra compile program.syd
program.exe
```

### Ready-made Windows executables

The `windows/` folder already contains compiled programs you can run directly
(double-click, or from PowerShell):

```bat
.\windows\flexible_test.exe
.\windows\demo.exe
```

### Compiling your own programs on Windows

The compiler front-end (`sydra.py`) itself runs on Python, and it needs a C
compiler to produce the `.exe`. Either option works:

1. **MinGW gcc**: install MSYS2 (https://www.msys2.org), then in the MSYS2
   terminal run `pacman -S mingw-w64-ucrt-x86_64-gcc`, and add
   `C:\msys64\ucrt64\bin` to your PATH. Check with `gcc --version`.
2. **Zig (one pip command)**: `pip install ziglang` — Sydra finds it
   automatically, no PATH setup.

Then compile any program:

```bat
python sydra.py compile myprogram.syd
myprogram.exe
```

The produced `.exe` runs on any Windows PC, even one without Python.

Cross-compiling a Windows `.exe` from Linux/macOS also works (needs zig):

```bash
python3 sydra.py compile program.syd --target x86_64-windows-gnu
```

### What compiled mode supports

Flexible optional types (typed / `var` / `let` / `const` / bare), case-sensitive
variable names, case-insensitive type names, functions (typed, untyped, arrow,
recursive), default/named/rest/kwargs parameters, classes with `extends`,
explicit constructors, `super`, getters/setters, static members, enums,
lists, dicts (string keys, dot access, shorthand keys), spread and
destructuring, comprehensions, slicing, range syntax, `switch`,
`try/catch/finally`, `throw`, optional chaining `?.`, logical assignment
`??=`/`||=`/`&&=`, template expressions `"next=${age + 1}"`, `.len`,
`Math`, `JSON`, `Object`, `console`, and built-ins including `print`, `len`,
`append`, `range`, `sqrt`, `exp`, `time`, `now`, `sleep`, `random`,
`readFile`, `writeFile`, `appendFile`, `fileExists`, `enumerate`, and `zip`.

See `docs/GAP_ANALYSIS.md` for the full Python/Dart/JavaScript comparison,
honest partial/missing status, mode differences, and prioritized roadmap.
See `examples/new_features.syd` for a runnable tour of the newest features.

Honest limits of compiled mode (use interpreted mode for these):
- `import` of Python modules (NumPy, PyTorch...) is **skipped with a warning**
  at compile time — compiled programs cannot use the Python ecosystem.
- `async`/`await` and the `server()` web server are interpreted-mode only.
- Type declarations and null safety are not enforced at runtime in compiled
  mode; values are dynamically typed, like Python.
- Nested function/class declarations are not supported in compiled mode.
- Compiled dict keys must be strings (dynamic string keys work; non-string
  keys fail cleanly). Compiled integers are 64-bit and wrap on overflow.
- Named arguments combined with spread arguments work interpreted, but are
  rejected in compiled mode with a clear error.
- Generics, typedefs, abstract classes, interfaces, and `implements` are
  accepted syntax but are not enforced yet. Enum values are string-backed
  unless explicit values are given. Set literals become deduplicated lists.

### Speed

Benchmark `bench.syd`, loop summing 1 to 100,000,000, compiled with the Sydra
compiler: **0.20 s** measured on the build machine, correct total
`5000000050000000`. (Earlier measurement of the same loop in Python: 13.15 s.)

Full 12-category benchmark suite vs Python (identical algorithms, median of
3 runs, outputs verified equal — see `benchmarks/RESULTS.md`): **Sydra won
12 of 12 categories**, geometric-mean **5.82x faster** than Python overall
(latest run; shared-CPU VM, numbers move between runs).
String concatenation uses rope strings (O(1) concat — 64x faster than
Python in the suite) and dicts use a real hash table (1.6x faster).
Before these optimizations Sydra lost those two categories (string concat
2.373 s vs Python 0.565 s; dict 0.300 s vs 0.066 s) and won 10 of 12.

## AI, web, and every problem

- **AI training**: gradient descent and models written directly in Sydra
  (lists, math built-ins), plus `import` for NumPy / PyTorch / TensorFlow.
- **Web**: built-in `server(port, handler)` web server (interpreted mode,
  binds `127.0.0.1` only).
- **Everything Python can do**: `import` uses the full Python ecosystem,
  so Sydra solves the same problems with cleaner, standard syntax.

## Example

```sydra
String name = "Sajid";
int age = 26;
var city = "Dinajpur";

int add(int a, int b) {
    return a + b;
}

print("Assalamu Alaikum, ${name} from ${city}");
print(add(10, 32));

class Person {
    String name;
    int age;
    String introduce() {
        return "I am ${name}, age ${age}";
    }
}
var p = Person("Sajidur Rahman", 26);
print(p.introduce());
```

## Files
- `sydra.py` — interpreter + native compiler (`run` / `compile` / `repl` commands)
- `sydra_repl.py` — interactive REPL (bare `sydra` or `sydra repl`)
- `tests/` — correctness suite + security suite (fuzzing, ASan/UBSan)
- `benchmarks/` — 12-category benchmark suite vs Python + `RESULTS.md`
- `sydra.bat` / `sydra` — Windows / Linux launcher shortcuts
- `windows/` — ready-made Windows executables (`flexible_test.exe`, `demo.exe`)
- `docs/GAP_ANALYSIS.md` — Python/Dart/JavaScript gap table + roadmap
- `examples/new_features.syd` — runnable tour of the 2026-12-14 features
- `demo.syd` — full feature demo
- `flexible_test.syd` — flexible typing styles test
- `bench.syd` — 100-million loop benchmark

## Roadmap to worldwide recognition
1. Publish on GitHub (`researchersajid/sydra`) with README, examples, MIT license.
2. Standard library, package manager, VS Code extension, online playground.
3. Posts/videos in Bengali + English showing the design and benchmark.
4. Grow contributors release by release — how Python, Dart, and Rust all grew.

## License
MIT — free for everyone, everywhere.

## Flexibility — declare types only when you want

```sydra
int age = 26;              // 1. Dart style: type declared
String name = "Sajid";
var city = "Dinajpur";     // 2. JavaScript style: var / let / const
let score = 3.91;
university = "BUBT";       // 3. Python style: nothing, direct assignment

add(a, b) { return a + b; }            // function without types
int multiply(int a, int b) => a * b;   // function with types
```

All three styles mix freely in one program. Types are case-insensitive
(`string` / `String` / `STRING`), but **variable names are case-sensitive**:
`name` and `Name` are two different variables, like Python, Dart, and JavaScript.

## Security — safe mode

```bash
python3 sydra.py --safe program.syd
python3 sydra.py --safe compile program.syd   # path confinement baked into the .exe
```

Safe mode is defence-in-depth for semi-trusted code (homework, shared
snippets), **not a formally verified sandbox** — see `SECURITY.md` for the
threat model, what safe mode does and does not guarantee (no CPU/memory
limit; run hostile code under a timeout + OS isolation), and how to report
a vulnerability. In safe mode Sydra blocks the dangerous parts:
- Imports use an **allowlist** (only `math`, `random`, `time`, `json`,
  `statistics`, `datetime`, `collections`, `itertools`, `string`, `decimal`,
  `fractions`). Everything else — `os`, `subprocess`, `pickle`, `io`,
  `socket`, `ctypes`... — is **blocked**. (A blocklist can always be
  bypassed through some module nobody thought of; an allowlist is much
  harder to bypass — but allowed modules re-export other modules as public
  attributes, e.g. `statistics.sys`, so module objects coming out of
  attribute access/calls/indexing are blocked too.)
- Private/dunder attribute access (`s.__class__`, `m.__dict__`) is **blocked**,
  closing the classic sandbox-escape chain. `str.format`/`format_map` are
  blocked too, since format specs evaluate attribute access.
- File read/write outside the project folder is **blocked**, including
  `..` traversal, absolute paths, prefix-sibling folders, and symlinks
  pointing outside.
- `server()` is **blocked**.
- There is no `eval` — code cannot generate and run new code.

Normal mode keeps full power (NumPy, PyTorch, web server) for your own programs.

## Testing

```bash
python3 tests/run_tests.py            # 136 tests, 258 checks, interpreter + compiled
python3 tests/run_security_tests.py   # 118 security checks incl. fuzzing + ASan/UBSan
python3 tests/run_stress_tests.py     # 65 stress/compat/fuzz checks (ASan/UBSan/LSan)
python3 tests/run_package_tests.py    # SydraPandas package tests, both modes
python3 tests/run_repl_tests.py       # 13 REPL checks (piped sessions)
python3 tests/run_sydranumpy_json_tests.py  # SydraNumPy + SydraJSON tests, both modes
python3 benchmarks/run_benchmarks.py  # 12-category benchmark vs Python
```

The correctness suite covers every language feature in both interpreter and
compiled mode with exact expected output, plus error cases (undefined
variable, division by zero, index out of range...) that must fail cleanly.
The security suite probes safe-mode bypasses (including module-attribute
escapes like `statistics.sys` and format-spec injection), path traversal
(including dangling-symlink writes), C codegen injection through string
literals, fuzzes the lexer/parser/compiler with 450 garbage/mutated inputs
(must error cleanly — never segfault, hang, or traceback), and runs
compiled programs under AddressSanitizer + UndefinedBehaviorSanitizer.
The stress suite adds large lists/dicts/strings, deep recursion, a broad
ASan/UBSan/LSan program set, interpreter-vs-compiled output diffing
(including an explicit list of known differences), and structured fuzzing
(200 generated programs, 67 also compiled and diffed).

## Language notes

- Logical operators `&&`, `||`, `!` with short-circuit evaluation.
- Compound assignment `+= -= *= /= %=` and `i++` / `i--`.
- String escapes: `\n`, `\t`, `\r`, `\\`, `\"`, `\$` (literal dollar).
- Assignment inside a function binds a local variable (like Python without
  `global`); functions can read globals. Field assignment inside a method
  (`n = n + 1`) persists on the object.
- Integer division `/` always gives a double; `%` follows Python sign rules.
- Compiled integers are 64-bit and wrap on overflow; the interpreter uses
  Python big integers. Compiled dict keys must be strings (dynamic string keys work).
- Compiled strings are UTF-8: `len()` counts Unicode codepoints and
  indexing returns a whole character, matching the interpreter for valid
  UTF-8 (e.g. Bengali text). Embedded null characters in string literals
  are interpreted-mode only; compiled mode rejects them with a clean error.
- Compiled-mode size caps (clean compile error, interpreter unaffected):
  list/dict literals ≤ 512 items, template strings ≤ 512 parts, call
  arguments ≤ 512, expression nesting ≤ 256 — gcc compile time grows
  quadratically beyond these. Build large data with `append()`/`range()`
  in a loop instead.
- Missing function/method/constructor arguments use their default value
  when one is declared, otherwise become `null`; Dart `required` named
  arguments error when missing. Extra positional arguments are collected by
  a rest parameter when present, otherwise ignored. `range()` supports a
  step in both modes. Functions/classes are hoisted in compiled mode
  (usable before their definition) but not in interpreted mode. There are
  `async`/`await` is truly concurrent in interpreted mode: calling an
  async function/method/lambda starts a task on its own thread,
  `await` waits for its value (errors raise at the await), and
  `delay(ms)` / `waitAll([t1, t2])` are built in. Tasks overlap
  waiting (sleep/file/network), not CPU maths (one Python core).
  Un-awaited tasks finish before the program exits. Compiled mode
  rejects async/await/`delay`/`waitAll` with a clear error.
  Multiple inheritance works in both modes: `class Duck extends
  Flyer, Swimmer` with C3 method order (left parent wins ties,
  diamond ancestors once), cooperative `super`, fields/defaults from
  all parents; inconsistent hierarchies are clear errors. Inherited
  `static` members are not yet visible through a subclass.
- Dict key decision: `{name: "Sajid"}` has literal key `"name"`;
  use `{(key): value}` for a variable key. `{x, y}` is shorthand dict,
  while `{1, 2, 2}` is a set-style literal represented as `[1, 2]`.
- `switch` does not fall through after a non-empty case; stacked empty
  cases share the next body. `1..4` excludes 4, `1..=3` includes 3.
- The compiled runtime uses arena-style allocation: memory is not freed
  during the program's life (the OS reclaims it at exit), so very
  long-running compiled programs grow in memory. There is no protection
  against infinite loops — like every language, `while (true) { }` runs
  forever. Resource caps exist for `range()`, string repeat/concat size,
  file size, and recursion depth (clean error instead of a crash).

## Packages — SydraPandas, SydraNumPy, SydraJSON

Sydra ships its own packages, written in pure Sydra, named after the
famous Python libraries so they are easy to find and recognize.
They work interpreted **and** compiled (inlined into the executable).

```sydra
import sydrapandas as pd;

var df = pd.read_csv("students.csv");
print(df.head().show());
print(df[df["score"] > 80].show());        // pandas boolean filter
print(df.groupby("city").mean().show());   // groupby aggregation
print(df.describe().show());

// functional style — chaining + lambdas, same result
var result = df.filter(row => row["score"] > 65).groupby("city").mean();
```

- **SydraPandas** (`import sydrapandas as pd`) — full pandas-style
  DataFrame/Series: `read_csv`, `head`, `describe`, `groupby`,
  `sort_values`, `dropna`, `fillna`, `merge`, `concat`, `apply`,
  `map`, `value_counts`, `iloc`, `loc`, `to_csv`. See
  `packages/sydrapandas/README.md`, demo in `examples/data_demo.syd`.
- **SydraNumPy** (`import sydranumpy as np`) — NDArray, statistics,
  dot/matmul, arange/linspace.
- **SydraJSON** (`import sydrajson`) — JSON parse/stringify.

Your own modules work too: put `helpers.syd` next to your program and
`import helpers;`. In interpreted mode real Python packages also work
(`import json`, `import math` when installed). Sydra packages import by their package names above
(`sydrapandas`, `sydranumpy`, `sydrajson`) — not Python's names.

### Built-in libraries — no install needed

Like Python, the standard libraries import directly, nothing to
download (also allowed in `--safe` mode):

```sydra
import math;
print(math.sqrt(144));        // 12
import statistics;
print(statistics.mean([10, 20, 30]));   // 20
```

Built-in: `math`, `random`, `time`, `json`, `statistics`, `datetime`,
`collections`, `itertools`, `string`, `decimal`, `fractions` — plus
bare builtins like `sqrt`, `sin`, `floor`, `pow` with no import at all.
Honest limit: in compiled mode Python-module imports are skipped with
a warning; the Sydra packages below compile in.

### Download packages from the internet — `sydra add`

Like uv/pip for Python, Sydra fetches its own packages by their
package names
from the free registry on the Sydra site
(`https://sydra-lang.vercel.app/registry/`), verifies the SHA-256,
and installs to `~/.sydra/packages/`:

```sh
sydra add sydrapandas          # uv-style; also: sydra add sydranumpy sydrajson
sydra pkg list            # what is available
sydra pkg installed       # what is on this machine
sydra pkg remove sydrapandas   # uninstall
```

Then import it by its package name:

```sydra
import sydrapandas as pd;
var df = pd.read_csv("students.csv");
print(df[df["score"] > 80].show());
```

Package names are exact: `sydra add sydrapandas` → SydraPandas,
`sydra add sydranumpy` → SydraNumPy, `sydra add sydrajson` → SydraJSON
(`import sydrajson`; `import json` stays Python's stdlib). Installing never runs package code; the checksum must match
or the install is refused.

## Three styles, one language

Python, Dart, and JavaScript programmers all write Sydra their own way:

```sydra
def greet(name):                 // Python: def + indentation
    if name == None:
        return "hello, guest"
    return "hello, " + name

final String city = "Dinajpur";  // Dart: typed + final
function double(x) { return x * 2; }   // JavaScript: function
const triple = x => x * 3;             // arrow + const
console.log(double(21), triple(14));
```

See `examples/three_styles.syd` — same task, three styles, identical output.
