> Every Sydra example in this book was run on the real Sydra 0.1.0 engine
> before publication, and the output shown is the exact output.
> Where Sydra has a limit, this book says so plainly. Nothing is oversold.


## 1. What Sydra is

Sydra is a small programming language that combines the familiar parts of
**Python**, **JavaScript** and **Dart** in one place. If you know any one of
the three, you can already read Sydra — that is the whole idea behind the
tagline: *the language you already almost know*.

The name comes from **S**ajid + h**ydra**: one language with many heads, each
head the best idea from a great language.

| Idea | Comes from | In Sydra |
|---|---|---|
| `print()`, lists, dicts, `for x in xs`, `import` | Python | `print(name);` |
| Typed variables, null safety | Dart | `String name = "Sajid";` `String? nickname;` |
| Functions without `def`, arrow functions | Dart | `int add(int a, int b) { return a + b; }` |
| Classes, `extends`, enums, getters/setters | Dart | `class Student extends Person { }` |
| `var` / `let` / `const`, `{ }` blocks | JavaScript | `var city = "Dhaka";` |
| Template strings | JavaScript + Dart | `print("Hello ${name}")` |
| Comprehensions and slicing | Python | `[x*x for x in xs if x > 0]`, `xs[1:3]` |
| Spread and destructuring | JavaScript | `[...xs, 3]`, `var {name} = person;` |
| Case-insensitive type names | Sydra itself | `string`, `String`, `STRING` all work |
| Optional types | Sydra itself | typed, `var`, or bare — you choose |

Sydra files end in **`.syd`**. No `main()` is required: code runs from top to
bottom, like Python. If you do define `main()`, Sydra calls it for you, like
Dart.

The core language is deliberately small and light, so it stays friendly to
modest hardware and edge devices. Heavier tools live in optional packages
(Chapter 17) that you download only when you need them.

## 2. Install Sydra

### Linux / macOS — one line

```sh
curl -fsSL https://sydra-lang.vercel.app/install.sh | sh
```

This downloads Sydra, verifies its checksum and installs it. Linux receives
the standalone executable (no Python needed). macOS receives the source
install, which needs Python 3 and is **untested on a real Mac** — an honest
limit, stated up front.

Then open a **new** terminal and verify, exactly like Python:

```sh
sydra --version     # prints: Sydra 0.1.0
sydra repl
```

### Windows — one line (PowerShell)

```powershell
irm https://sydra-lang.vercel.app/install.ps1 | iex
```

This downloads `SydraSetup.exe` and runs the installer, which adds `sydra`
to your PATH. No Python is needed. Then open a **new** CMD or PowerShell:

```powershell
sydra --version     # prints: Sydra 0.1.0
sydra repl
sydra run examples\hello.syd
```

Honest Windows status at the time of writing: the installer is built on a
Windows machine by GitHub Actions (a `.exe` cannot be built on Linux), and
the one-line command works once the first release is published. Until then,
the source route below is the Windows install. The installer is unsigned,
so Windows SmartScreen may show an "unknown publisher" notice.

### From source (any system with Python 3)

Download the source zip from https://sydra-lang.vercel.app/download, unzip
it, and install:

```sh
unzip sydra-source.zip && cd sydra
./install.sh        # Linux/macOS: installs into ~/.local/bin
sydra --version     # in a new terminal: Sydra 0.1.0
sydra run examples/hello.syd
```

On Windows from source, run programs with `python sydra.py run program.syd`,
or use the included `sydra.bat`.

### Try it without installing

The browser playground at https://sydra-lang.vercel.app/playground runs the
real Sydra engine inside your browser (the engine is written in Python, and
Pyodide runs Python in the browser, so your code is not sent to a server).
It supports multiple files with tabs and autocomplete, and always runs in
safe mode (Chapter 23).

## 3. Your first program

Save this as `hello.syd`:

```sydra
String name = "Sajid";
var city = "Dinajpur";
print("Assalamu Alaikum, ${name} from ${city}!");
int add(int a, int b) {
    return a + b;
}
print(add(10, 32));
```

Run it:

```sh
sydra run hello.syd
```

Output:

```output
Assalamu Alaikum, Sajid from Dinajpur!
42
```

Two things to notice. First, `${name}` inside a string inserts the value
of `name` — a template string. Second, statements end with `;` in this
style, but Sydra is flexible: Python-style code without semicolons also
works (Chapter 20).

## 4. Variables and types

Declare a variable three ways — all three are correct Sydra, and they mix
freely in one program:

```sydra
int age = 26;
String name = "Ayesha";
var city = "Dhaka";
let score = 95;
const pi = 3.14159;
bare = true;
print(name, age, city, score, pi, bare);
```

Output:

```output
Ayesha 26 Dhaka 95 3.14159 true
```

- **Dart style** — `int age = 26;` declares the type. Types are checked when
  you declare them, so `int age = "old";` is an error.
- **JavaScript style** — `var`, `let` and `const`. `const` and `final`
  cannot be reassigned.
- **Python style** — bare assignment, no declaration at all.

Common types: `int`, `double` (also `float`), `String`, `bool`, `List`,
`Map`/`Dict`, and your own class names. Type names are **case-insensitive**:
`string`, `String` and `STRING` are the same type. Variable names are
**case-sensitive**: `name` and `Name` are two different variables, like
Python, Dart and JavaScript.

Values: integers (`42`), doubles (`3.91`), strings (`"Dhaka"`), booleans
(`true` / `false`), and `null` for "no value".

## 5. Null safety

A type followed by `?` may hold `null` (Dart style). The `??` operator gives
a fallback, `?.` reads a field safely, and `??=` assigns only if the value
is currently null:

```sydra
String? nickname;
print(nickname);
print(nickname ?? "no nickname");
var user = null;
print(user?.name);
user ??= {"name": "Rahim"};
print(user.name);
```

Output:

```output
null
no nickname
null
Rahim
```

## 6. Operators

Arithmetic, comparison and logical operators work as you expect:

```sydra
print(7 + 3, 7 - 3, 7 * 3, 7 / 2, 7 % 3, 2 ** 10);
var x = 5; x += 2; x++;
print(x);
print(5 > 3 && 2 < 4, !false);
print(10 > 5 ? "big" : "small");
```

Output:

```output
10 4 21 3.5 1 1024
8
true true
big
```

Notes that matter:

- `/` always gives a double (`7 / 2` is `3.5`). `%` follows Python sign rules.
- `**` is power. `&&`, `||`, `!` are logical and/or/not, with short-circuit
  evaluation. `==`, `!=`, `<`, `<=`, `>`, `>=` compare.
- Compound assignment: `+= -= *= /= %=`, plus `i++` / `i--`.
- Logical assignment: `??=`, `||=`, `&&=`.
- The ternary `condition ? a : b` picks one of two values.
- Ranges: `1..4` is 1, 2, 3 (end excluded); `1..=3` is 1, 2, 3 (end included).

## 7. Conditions

```sydra
int score = 82;
if (score >= 90) { print("A"); } else if (score >= 70) { print("B"); } else { print("C"); }
switch (2) { case 1: print("one"); break; case 2: case 3: print("two-three"); break; default: print("other"); }
```

Output:

```output
B
two-three
```

`switch` does not fall through after a non-empty case; stacked empty cases
(`case 2: case 3:`) share the next body, as shown.

## 8. Loops

```sydra
for (var f in ["mango", "lychee"]) { print(f); }
for (int i in range(1, 4)) { print("Day ${i}"); }
for (i in 1..=3) { print(i); }
var n = 0;
while (n < 3) { n++; if (n == 2) { continue; } print("n=${n}"); }
```

Output:

```output
mango
lychee
Day 1
Day 2
Day 3
1
2
3
n=1
n=3
```

`for x in xs` walks a list, a dict's keys, a string, or a range. `range()`
supports start, stop and step, like Python. `break` leaves a loop;
`continue` skips to the next round. There is no protection against infinite
loops — `while (true) { }` runs forever, like every language.

## 9. Functions

Dart-style typed functions, arrow functions, JavaScript `function`, anonymous
`fn`, lambdas and Python `def` all work:

```sydra
int add(int a, int b) { return a + b; }
int square(int x) => x * x;
String greet(String name = "guest", String punct = "!") { return "hi ${name}${punct}"; }
def hello(name):
    return f"Hello, {name}"
const triple = x => x * 3;
print(add(10, 32), square(9), triple(4));
print(greet());
print(greet(name: "Sajid", punct: "."));
print(hello("Ayesha"));
```

Output:

```output
42 81 12
hi guest!
hi Sajid.
Hello, Ayesha
```

- Default parameter values: `String name = "guest"`.
- Named arguments: `greet(name: "Sajid", punct: ".")`.
- Rest parameters collect extra arguments; missing arguments use their
  default, or become `null` when no default is declared.
- Recursion works. Assignment inside a function binds a local variable
  (like Python without `global`); functions can read globals.
- `async` / `await` syntax exists but runs **synchronously** today — there
  is no event loop yet (Chapter 24).

## 10. Lists

```sydra
var scores = [80, 95, 60, 70];
print(scores[0], scores[-1], scores.len, len(scores));
print([s for s in scores if s >= 70]);
print(scores[1:3]);
var all = [...scores, 88];
print(all);
print(scores.map(s => s + 1));
print(scores.filter(s => s >= 70));
```

Output:

```output
80 70 4 4
[80, 95, 70]
[95, 60]
[80, 95, 60, 70, 88]
[81, 96, 61, 71]
[80, 95, 70]
```

Lists use `[ ]`. Indexing starts at 0; negative indices count from the end.
`.len` and `len()` both give the length. Comprehensions
(`[s for s in scores if s >= 70]`), slicing (`scores[1:3]`), spread
(`[...scores, 88]`), and the methods `map`, `filter`, `push`/`append`,
`sort` and friends are all built in. A set-style literal `{1, 2, 2}` becomes
the deduplicated list `[1, 2]`.

## 11. Dictionaries

```sydra
var p = {"name": "Ayesha", "city": "Dhaka", "age": 26};
print(p["name"], p.city, p.len);
p["age"] = 27;
print(p);
var {name, age, ...rest} = p;
print(name, age, rest);
print(p.keys());
print(p.values());
```

Output:

```output
Ayesha Dhaka 3
{age: 27, city: Dhaka, name: Ayesha}
Ayesha 27 {city: Dhaka}
[name, city, age]
[Ayesha, Dhaka, 27]
```

Dictionaries (maps) use `{ }` with string keys. Read with `p["name"]` or dot
access `p.name`. `{name: "Sajid"}` has the literal key `"name"`; use
`{(key): value}` for a variable key. Destructuring `var {name, age, ...rest}`
pulls fields into variables.

## 12. Strings and templates

```sydra
var name = "Ayesha";
print("Hello, ${name}!");
print(f"Hello, {name}!");
print(`Hello, ${name}!`);
print("sydra".upper(), "SYDRA".lower(), "Sydra".len);
print("a,b,c".split(","));
print("-".join(["a", "b"]));
```

Output:

```output
Hello, Ayesha!
Hello, Ayesha!
Hello, Ayesha!
SYDRA sydra 5
[a, b, c]
a-b
```

Three template styles: `"${name}"` (Dart/JavaScript), f-strings
`f"Hello, {name}"` (Python, including format specs like `{cgpa:.2f}`), and
backticks (JavaScript). Template expressions can compute:
`"next=${age + 1}"`. Escapes: `\n`, `\t`, `\r`, `\\`, `\"`, `\$` (literal
dollar). Strings are UTF-8; `len()` counts Unicode codepoints, so Bengali
text measures correctly.

## 13. Classes and object-oriented programming

```sydra
class Animal {
    String name;
    String speak() { return "${name} makes a sound"; }
}
class Dog extends Animal {
    String speak() { return "${name} says woof"; }
}
var dog = Dog("Rex");
print(dog.speak());
enum Color { red, green, blue }
print(Color.red);
print(Color.values);
```

Output:

```output
Rex says woof
Color.red
[Color.red, Color.green, Color.blue]
```

Classes have fields and methods; the constructor takes the fields in order
(`Dog("Rex")`), or you can write an explicit constructor, including Dart's
`Counter(this.value)` form and `super` calls. `extends` gives single,
multilevel and hierarchical inheritance. **Multiple inheritance does not
work yet** — an honest limit. `implements`, getters/setters (`get`/`set`),
`static` members, and `toString()` are supported. Generics, typedefs,
abstract classes and interfaces are accepted syntax but not enforced yet.
Field assignment inside a method (`n = n + 1`) persists on the object.

## 14. Enums, switch and error handling

```sydra
try { print(1 / 0); } catch (e) { print("caught: ${e}"); } finally { print("finally always runs"); }
```

Output:

```output
caught: division by zero
finally always runs
```

`try` / `catch` / `finally` (Python-style `except` also works), `throw` for
raising your own errors, `switch`/`case`/`default`, and `enum` are covered in
Chapters 7 and 13. Errors such as division by zero, undefined variables and
index-out-of-range fail cleanly with a readable message instead of crashing.

## 15. Built-in functions

These need no import at all:

```sydra
print(len([1,2,3]), sum([1,2,3]), max([4,9,2]), min([4,9,2]));
print(sqrt(144), floor(3.7), ceil(3.2), pow(2, 10));
print(sorted([3,1,2]), reversed([1,2,3]));
print(typeOf(42), toString(42), toInt("42"));
print(chr(65), ord("A"));
```

Output:

```output
3 6 9 2
12 3 4 1024
[1, 2, 3] [3, 2, 1]
int 42 42
A 65
```

| Group | Built-ins |
|---|---|
| Output / input | `print(...)`, `console.log(...)`, `input(prompt)` |
| Collections | `len`, `append`, `range`, `sum`, `sorted`, `reversed`, `enumerate`, `zip`, `map`, `filter`, `all`, `any`, `unique` |
| Maths | `sqrt`, `exp`, `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `atan2`, `log`, `log10`, `log2`, `abs`, `min`, `max`, `floor`, `ceil`, `round`, `pow` |
| Conversion | `int`, `float`/`double`, `str`/`string`, `bool`, `list`, `toString`, `toInt`, `toDouble`, `parseInt`, `parseDouble`, `typeOf`, `isinstance` |
| Text | `chr(n)`, `ord(s)` — Unicode code points |
| Time / random | `time()`, `now()`, `sleep(ms)`, `random(a, b)`, `randint(a, b)`, `choice(xs)`, `shuffle(xs)` |
| Files | `readFile`, `writeFile`, `appendFile`, `fileExists` |
| Objects | `Math`, `JSON`, `Object`, `console` (JavaScript style) |

```sydra
print(Math.sqrt(25));
print(JSON.stringify({"city": "Dinajpur"}));
console.log("via console");
```

Output:

```output
5
{"city": "Dinajpur"}
via console
```

## 16. Built-in libraries — no install needed

Like Python, the standard libraries import directly. Nothing to download,
and they are also allowed in safe mode:

```sydra
import math;
print(math.sqrt(144));
import statistics;
print(statistics.mean([10, 20, 30]));
import json;
print(json.dumps({"city": "Dhaka"}));
```

Output:

```output
12
20
{"city": "Dhaka"}
```

Built-in libraries: `math`, `random`, `time`, `json`, `statistics`,
`datetime`, `collections`, `itertools`, `string`, `decimal`, `fractions`.

In interpreted mode, `import` can also use the wider Python ecosystem when
it is installed on the machine (for example NumPy or PyTorch), so Sydra can
reach the same problems Python can, with Sydra syntax. Honest limit: in
compiled mode, Python-module imports are skipped with a warning — compiled
programs cannot use the Python ecosystem. Sydra's own packages (next
chapter) compile in.

Your own modules work too: put `helpers.syd` next to your program and write
`import helpers;`.

## 17. Packages — `sydra add`

Built-in libraries (Chapter 16) need no install. **Packages** are separate:
you download them once, uv-style, from the free registry hosted on the Sydra
website. Every download is SHA-256 verified, packages install to
`~/.sydra/packages/`, and installing never runs package code:

```sh
sydra add pandas          # uv-style; also: sydra add numpy json
sydra pkg list            # what is available
sydra pkg installed       # what is on this machine
sydra pkg remove pandas   # uninstall
```

Then import exactly like Python:

```sydra
import pandas as pd;
var df = pd.read_csv("students.csv");
print(df[df["score"] > 80].show());
```

Aliases: `sydra add pandas` installs **SydraPandas**, `numpy` installs
**SydraNumPy**, and `json` installs **SydraJSON** (imported as
`import sydrajson;` — `import json` deliberately stays Python's standard
library). The registry is young: three packages so far, no version pinning
and no publishing by others yet. `sydra add` ships in the source download;
the standalone Linux executable receives it in its next rebuild.

## 18. SydraPandas, SydraNumPy and SydraJSON

Sydra's own packages are written in pure Sydra and work interpreted **and**
compiled (inlined into the executable).

### SydraPandas — tables, pandas style

```sydra
import sydrapandas as pd;
var df = pd.DataFrame({"city": ["Dhaka", "Dinajpur", "Dhaka"], "score": [80, 95, 60]});
print(df[df["score"] > 65].show());
print(df.groupby("city").mean().show());
```

Output:

```output
   city      score
0  Dhaka        80
1  Dinajpur     95
   city      score
0  Dhaka        70
1  Dinajpur     95
```

Also: `read_csv`, `head`, `tail`, `describe`, `shape`, `columns`, `dtypes`,
`sort_values`, `dropna`, `fillna`, `merge`, `concat`, `apply`, `map`,
`value_counts`, `iloc`, `loc`, `to_csv`, boolean filtering, groupby
aggregation, and functional chaining with lambdas
(`df.filter(row => row["score"] > 65).groupby("city").mean()`).
Honest deviations from pandas: `print(df.show())` prints the table (not
`print(df)`), group order is first-seen, and there is no MultiIndex,
datetime dtype or plotting yet.

### SydraNumPy — arrays

```sydra
import sydranumpy as np;
var a = np.array([1, 2, 3]);
print((a * 2 + 1).toList());
print(a.mean());
var m = np.array([[1, 2], [3, 4]]);
print(m.shape);
print(m.dot(m).toList());
print(np.arange(0, 10, 3).toList());
```

Output:

```output
[3, 5, 7]
2
[2, 2]
[[7, 10], [15, 22]]
[0, 3, 6, 9]
```

Also: `zeros`, `ones`, `eye`, `linspace`, elementwise operators with
broadcasting, `sum`/`mean`/`median`/`std`/`variance`, `reshape`,
`transpose`, `flatten`, `dot`/`matmul`, `apply`, `clip`, `sort`, `cumsum`.
Limits: 1D and 2D only, no dtype system, division by zero is a runtime
error (NumPy would produce `inf`).

### SydraJSON — JSON data

```sydra
import sydrajson;
var text = sydrajson.stringify({"name": "Sajid", "scores": [9, 8], "ok": true});
print(text);
var data = sydrajson.parse(text);
print(data["name"], data["scores"][1]);
print(sydrajson.isValid("[1, 2,]"));
```

Output:

```output
{"name":"Sajid","scores":[9,8],"ok":true}
Sajid 8
false
```

Also: `pretty`, `dumps`/`loads` (Python-style aliases), strict parsing
(trailing commas and single quotes are invalid), and raw UTF-8 output so
Bengali text round-trips exactly.

## 19. Files, input and the web server

```sydra
writeFile("note.txt", "Hello Sydra");
print(fileExists("note.txt"));
print(readFile("note.txt"));
```

Output:

```output
true
Hello Sydra
```

`appendFile` adds to a file instead of replacing it. `input("Your name: ")`
reads a line from the user. In safe mode, file access is confined to the
project folder (Chapter 23).

Sydra also has a built-in web server in interpreted mode,
`server(port, handler)`, which binds `127.0.0.1` only (your own machine).
It is blocked in safe mode and not available in compiled mode.

## 20. Three styles, one language

The same task, three ways — all valid Sydra. Python style:

```sydra
def greet(name, city):
    return f"Assalamu Alaikum, {name} from {city}"

name = "Sajid"
scores = [80, 95, 60, 70]
passed = [s for s in scores if s >= 70]
print(greet(name, "Dinajpur"))
print(f"Passed scores: {passed}")
```

JavaScript style uses `function`, `const`/`let`, backtick templates,
`console.log`, arrow functions and `for-of`. Dart style uses typed variables,
`final`, classes and `${}` templates. The download's `examples/` folder
contains `python_style.syd`, `js_style.syd`, `dart_style.syd` and
`three_styles.syd` — all runnable, all verified.

## 21. The REPL

Run `sydra` with no arguments, or `sydra repl`, to try Sydra interactively:

```output
sydra> var x = 6
sydra> x + 2
8
```

Definitions persist for the whole session. A trailing expression echoes its
value. Unbalanced `{ ( [` continues with a `... ` prompt; a blank line runs
the buffered input. Session commands: `:vars` lists session names,
`:load file.syd` runs a file into the session, `:clear` resets it, `:help`
shows commands, `:exit` quits. Errors are reported and never end the
session. `sydra repl --safe` explores untrusted snippets with safe-mode
restrictions.

## 22. The compiler — native executables

Sydra has a real native compiler: it translates your `.syd` program to C
and then to machine code. The compiled executable is standalone — **no
Python needed to run it**, on Windows or Linux:

```sh
sydra compile program.syd            # -> program (Linux) / program.exe (Windows)
sydra compile program.syd -o myapp   # choose the output name
./program                            # run it — no Python involved
sydra run program.syd                # interpreted mode (all features)
```

Building needs a C compiler on the build machine (gcc/clang, MinGW on
Windows, or `pip install ziglang`, which Sydra finds automatically).
Cross-compiling a Windows `.exe` from Linux/macOS works with zig:
`sydra compile program.syd --target x86_64-windows-gnu`.

Compiled mode supports the language broadly: flexible types, functions
(typed, untyped, arrow, recursive; default/named/rest parameters), classes
with `extends`, constructors, `super`, getters/setters, static members,
enums, lists, dicts, spread, destructuring, comprehensions, slicing,
ranges, `switch`, `try/catch/finally`, `throw`, optional chaining, template
expressions, `.len`, `Math`, `JSON`, `Object`, `console`, the built-ins,
and Sydra's own packages inlined.

Honest compiled-mode limits: Python-module imports are skipped with a
warning; `async`/`await` and `server()` are interpreted-only; type and
null-safety declarations are documentation, not runtime checks; nested
function/class declarations are not supported; dict keys must be strings;
integers are 64-bit and wrap on overflow; named arguments combined with
spread arguments are rejected with a clear error.

## 23. Safe mode and security

```sh
sydra --safe program.syd
```

Safe mode is defence-in-depth for semi-trusted code (homework, shared
snippets). It is **not a formally verified sandbox**: there is no CPU or
memory limit, so hostile code should also run under a timeout and OS
isolation. In safe mode Sydra:

- allows imports only from an allowlist (`math`, `random`, `time`, `json`,
  `statistics`, `datetime`, `collections`, `itertools`, `string`,
  `decimal`, `fractions`) — `os`, `subprocess`, `pickle`, `socket` and the
  rest are blocked;
- blocks private/dunder attribute access (`s.__class__`), closing the
  classic sandbox-escape chain;
- confines file read/write to the project folder, including `..` traversal
  and symlink escapes;
- blocks `server()`;
- has no `eval` — code cannot generate and run new code.

Normal interpreted mode is **not** a sandbox: run only code you trust,
exactly as with Python. The browser playground always runs in safe mode.

## 24. Honest limits

Sydra is young (version 0.1.0), and this book will not oversell it:

- **Speed:** interpreted Sydra is not faster than Python today (slower on
  the author's machine). Compiled programs are native; no benchmark crown
  is claimed.
- **Multiple inheritance** does not work yet. Single, multilevel and
  hierarchical inheritance do.
- **`async`/`await`** syntax exists but runs synchronously; there is no
  real event loop, and no threads yet.
- **macOS** is untested on a real Mac. Windows and Linux are tested.
- **Windows installer:** built by GitHub Actions; the one-line install
  works once the first release is published, and the installer is unsigned
  (SmartScreen may warn).
- **Package registry:** three packages, no version pinning, no publishing
  by others yet. The standalone Linux executable gets `sydra add` in its
  next rebuild.
- **No debugger yet.** The standard library is small next to Python's.
- **Compiled mode:** the limits listed in Chapter 22, including arena-style
  memory (not freed during the program's life, so very long-running
  compiled programs grow in memory) and size caps on huge literals.
- **Generics, typedefs, abstract classes, interfaces, `implements`:**
  accepted syntax, not enforced yet.

## 25. Command reference and cheat sheet

```sh
sydra --version                 # Sydra 0.1.0 (also -V, sydra version)
sydra                           # start the REPL
sydra repl [--safe]             # interactive REPL
sydra run program.syd           # run interpreted (all features)
sydra program.syd               # same as run
sydra --safe program.syd        # run in safe mode
sydra compile program.syd [-o name]   # native executable
sydra add pandas                # download a package, then import pandas as pd
sydra pkg list                  # available packages
sydra pkg installed             # installed packages
sydra pkg remove pandas         # uninstall a package
sydra --help                    # all commands
```

Cheat sheet:

```sydra
int age = 26;                 // typed (Dart)
var city = "Dhaka";           // var / let / const (JavaScript)
score = 95;                   // bare (Python)
String? nickname;             // nullable type
print("Hello ${city}");      // template string
var xs = [1, 2, 3];           // list
var d = {"name": "Sajid"};    // dict
int add(int a, int b) => a + b;   // arrow function
for (x in xs) { print(x); }   // for-in loop
class Student extends Person { }  // inheritance
import math;                  // built-in library, no install
sydra add pandas              // package download (terminal, not code)
```

---

**Sydra** — created by **Md. Sajedur Rahman**, 2026. MIT License: free for
everyone, everywhere. https://sydra-lang.vercel.app
