## How to use this book

This is the complete reference and tutorial for Sydra 0.1.0. It is written
for an international reader who may know Python, JavaScript, Dart, another
language, or no language at all.

- **New to programming?** Read Chapters 1 to 15 in order, type every example,
  and do the exercises. Answers are given, but try first.
- **Coming from Python, JavaScript or Dart?** Chapters 31 to 33 are migration
  guides written for you. Then use Chapters 16 to 22 as a library reference.
- **Already writing Sydra?** Chapters 34 to 38 are the grammar summary,
  complete reference tables, cheat sheet, FAQ and glossary.

Conventions used throughout:

| Convention | Meaning |
|---|---|
| `code` | Sydra code, a command, a file name, or a value |
| Output block | The exact text the program printed |
| **Common mistake** | A real trap, with the real error it produces |
| **Exercise** | Something to write yourself; the answer follows |
| **Honest limit** | Something Sydra 0.1.0 does not do yet, stated plainly |

One warning before anything else, because this book refuses to hide it:
Sydra is young. Version 0.1.0 is a real, working language with an
interpreter, a native compiler, a REPL, a package system and three data
libraries, and every claim in this book is tested. It is not yet a
replacement for Python, Dart or JavaScript in production systems, and
Chapter 39 lists exactly what is missing. Learn it, enjoy it, build with
it, and know where the edges are.

## 1. What Sydra is

Sydra is a small programming language that combines the familiar parts of
**Python**, **JavaScript** and **Dart** in one place. If you know any one of
the three, you can already read most Sydra code. That is the whole idea
behind the tagline: *the language you already almost know*.

The name comes from **S**ajid + h**ydra**: one language with many heads,
each head the best idea from a great language. The three heads are not a
gimmick. Each one solves a real problem for a real group of learners:

- **Python** is how millions of people learn programming and how data
  science is written. Its `print()`, lists, dicts, comprehensions and
  `import` style are the most widely understood notation on Earth.
- **Dart** is how Flutter apps are written. Its typed variables, null
  safety, classes with `extends`, and arrow functions give structure
  without ceremony.
- **JavaScript** is the language of the web. Its `var`/`let`/`const`,
  brace blocks, template strings and arrow functions are what web
  developers type every day.

A learner in Bangladesh, Brazil, Nigeria or Germany often meets all three
in the same year: Python for a course, JavaScript for the web, Dart for a
mobile app. Sydra's bet is that the *differences* between these languages
are mostly spelling, and that one language can accept all three spellings
while keeping one clear meaning.

### 1.1 One program, three spellings

Here is the same small task written in each style. All three programs are
valid Sydra, all three run, and all three print the same result. This is
not three languages glued together; it is one language that accepts three
familiar surface styles.

Python style first: `def`, f-strings, indentation, no semicolons.

```sydra
def greet(name, city):
    return f"Assalamu Alaikum, {name} from {city}"

scores = [80, 95, 60, 70]
passed = [s for s in scores if s >= 70]
print(greet("Sajid", "Dinajpur"))
print(f"Passed: {passed}, total {sum(passed)}")
```

Output:

```output
Assalamu Alaikum, Sajid from Dinajpur
Passed: [80, 95, 70], total 245
```

JavaScript style: `function`, `const`/`let`, backtick templates,
`console.log`, arrow functions, `for-of`.

```sydra
function greet(name, city) {
    return `Assalamu Alaikum, ${name} from ${city}`;
}
const scores = [80, 95, 60, 70];
const passed = scores.filter(s => s >= 70);
console.log(greet("Sajid", "Dinajpur"));
console.log(`Passed: ${passed}, total ${passed.reduce((a, b) => a + b, 0)}`);
```

Output:

```output
Assalamu Alaikum, Sajid from Dinajpur
Passed: [80, 95, 70], total 245
```

Dart style: typed variables, `final`, a typed function, `${}` templates,
and a `main()` entry point that Sydra calls automatically.

```sydra
String greet(String name, String city) {
    return "Assalamu Alaikum, ${name} from ${city}";
}
void main() {
    final List scores = [80, 95, 60, 70];
    List passed = [s for s in scores if s >= 70];
    print(greet("Sajid", "Dinajpur"));
    print("Passed: ${passed}, total ${sum(passed)}");
}
```

Output:

```output
Assalamu Alaikum, Sajid from Dinajpur
Passed: [80, 95, 70], total 245
```

You do not have to pick a style forever. Styles mix freely in one file, and
Chapter 29 gives guidance on choosing a house style for a project so a team
stays readable. The important point is that none of the three is a
"compatibility mode" with reduced features: they are the same language.

### 1.2 Where each idea comes from

| Idea | Comes from | In Sydra |
|---|---|---|
| `print()`, lists, dicts, comprehensions, slicing | Python | `print(xs[1:3])` |
| `for x in xs`, `range()`, `import x as y` | Python | `import sydrapandas as pd;` |
| Typed variables and null safety | Dart | `String name = "Sajid";` `String? nick;` |
| Functions with return types, arrow `=>` | Dart | `int add(int a, int b) => a + b;` |
| Classes, `extends`, enums, getters/setters | Dart | `class Student extends Person { }` |
| `var` / `let` / `const`, brace blocks | JavaScript | `var city = "Dhaka";` |
| Template strings | JavaScript and Dart | `print("Hello ${name}")` |
| Spread and destructuring | JavaScript | `[...xs, 3]` and `var {name} = person;` |
| `Math`, `JSON`, `Object`, `console` | JavaScript | `Math.sqrt(25)` |
| Case-insensitive type names | Sydra itself | `string`, `String`, `STRING` all work |
| Optional types | Sydra itself | typed, `var`, or bare: you choose |

### 1.3 The design principles

Four principles explain almost every decision in Sydra.

**Familiar beats novel.** If Python, Dart and JavaScript already agree on a
spelling, Sydra uses it. If they disagree, Sydra accepts the spellings
rather than forcing a fourth one on you. Novelty is spent only where it
removes friction, such as case-insensitive type names, so a beginner who
types `string` instead of `String` is not punished for a capital letter.

**Optional structure.** Types are available when they help (large programs,
public APIs, teaching) and absent when they slow you down (scripts,
experiments). `int age = 26;`, `var age = 26;` and `age = 26` are all
correct. When you do declare a type, the interpreter checks it.

**Small core, optional weight.** The core language stays light enough for
modest hardware and edge devices. Heavy tools, such as the pandas-style
data library, live in packages you download only when you need them
(Chapter 19). Built-in libraries that cost nothing, such as `math`, import
directly with no download (Chapter 17).

**Honesty as a feature.** The documentation states limits in the same
voice as features. The compiler chapter lists what compiled mode cannot
do. The security chapter says safe mode is defence-in-depth, not a proven
sandbox. The install chapter says which platforms are tested and which are
not. A young language earns trust by not overselling, and this book is
part of that promise.

### 1.4 What Sydra can do today

Concretely, with Sydra 0.1.0 you can:

- write scripts, algorithms, and object-oriented programs in any of the
  three styles, interpreted with all features;
- compile a program to a **native executable** that runs with no Python
  installed (Chapter 26);
- use the Python ecosystem from interpreted Sydra when it is installed on
  the machine, for example PyTorch, with Sydra syntax
  (Chapter 18);
- download Sydra's own packages with `sydra add`, verified by SHA-256,
  including a pandas-style table library, a NumPy-style array library and
  a JSON library, all written in pure Sydra and usable compiled as well as
  interpreted (Chapters 19 to 22);
- run untrusted snippets in a restricted **safe mode**, which is also how
  the browser playground runs your code (Chapter 27);
- start a small local web server for experiments (Chapter 24);
- explore interactively in a REPL with persistent definitions
  (Chapter 25).

And, just as concretely, today you cannot: debug with a step debugger,
publish your own package to the registry, or use threads. True async
(Chapter 10) and multiple inheritance (Chapter 14) do work. Chapter 39
is the full list.

### 1.5 How Sydra compares

| | Python | JavaScript | Dart | Sydra 0.1.0 |
|---|---|---|---|---|
| Main home | data, scripting, AI | web | Flutter apps | learning, scripting, data |
| Types | optional hints | none (TypeScript adds) | required, null-safe | optional, checked when declared |
| Null safety | no | no | yes | yes, Dart style |
| Native executable | third-party tools | via Node packaging | yes (AOT) | yes, built-in compiler |
| Ecosystem | enormous | enormous | large | young; can borrow Python's interpreted |
| Speed today | fast interpreter | very fast JIT | fast | interpreted slower than Python; compiled is native |

That last row matters. Interpreted Sydra is **not** faster than Python
today; on the author's machine it is slower, and no benchmark crown is
claimed anywhere in this book. Compiled Sydra is native machine code. If
raw interpreted speed is your deciding factor, use Python or JavaScript.
If learning one friendly syntax that grows from a first `print` to typed
classes, data tables and a native executable sounds useful, Sydra is built
for you.

### 1.6 Files and entry points

Sydra files end in **`.syd`**. No `main()` is required: code runs from top
to bottom, like Python. If you do define `main()`, Sydra calls it for you
after the top-level code, like Dart. Both of these are complete programs:

```sydra
print("top level runs first");
void main() { print("then main() is called"); }
```

Output:

```output
top level runs first
then main() is called
```

**Exercise 1.1.** Write a program that prints your name and city using a
template string, in whichever style you like.

**Answer.**

```sydra
String name = "Ayesha";
var city = "Dhaka";
print("Assalamu Alaikum, ${name} from ${city}!");
```

Output:

```output
Assalamu Alaikum, Ayesha from Dhaka!
```

## 2. Install Sydra

This chapter is exact about platform status, because "download and it
works" is only true where it has been tested. The short version:

| Platform | Route | Python needed? | Status |
|---|---|---|---|
| Linux x86_64 | one-line install, standalone executable | No | Built and tested end to end |
| Linux other arch | source zip | Yes, Python 3 | Works from source; no native build yet |
| macOS | one-line install gives source install | Yes, Python 3 | Untested on a real Mac |
| Windows | source route today; installer pending first release | Yes for source route | Installer built by CI, not yet released |
| Browser | playground, nothing to install | No | Real engine in your browser, safe mode |

### 2.1 Linux and macOS: one line

```sh
curl -fsSL https://sydra-lang.vercel.app/install.sh | sh
```

The script detects your system, downloads Sydra, **verifies its SHA-256
checksum**, and installs it. Linux x86_64 receives the standalone
executable, so no Python is needed to run Sydra programs. macOS receives
the source install, which needs Python 3 and is **untested on a real
Mac**: an honest limit, stated before you install, not after.

Then open a **new** terminal (so the updated PATH is picked up) and verify,
exactly as you would with Python:

```sh
sydra --version     # prints: Sydra 0.1.0
sydra repl          # interactive prompt; :exit to quit
```

If `sydra` is not found, your shell has not picked up `~/.local/bin` yet.
Open a new terminal first; if it still fails, add `~/.local/bin` to your
PATH in your shell profile. This is the single most common install
problem, and it is a PATH problem, not a Sydra problem.

### 2.2 Windows: honest status

The Windows installer (`SydraSetup.exe`) is built on a Windows machine by
GitHub Actions, because a Windows executable cannot be built on the Linux
machine Sydra is developed on. The packaging is ready: the installer puts
Sydra in Program Files, adds it to PATH, creates a Start menu entry, and
ships an uninstaller. At the time of writing, the **first release has not
been published yet**, so the one-line PowerShell install below does not
work until that release exists. This book will not pretend otherwise.

```powershell
# Works once the first Windows release is published:
irm https://sydra-lang.vercel.app/install.ps1 | iex
```

Until then, the Windows install is the **source route**: install Python 3
from python.org (tick "Add python.exe to PATH"), download the source zip
from the website, unzip it, and run programs with
`python sydra.py run program.syd`, or use the included `sydra.bat`. The
installer, when released, is unsigned, so Windows SmartScreen may show an
"unknown publisher" notice; that is expected for a young open-source
project without a code-signing certificate.

### 2.3 From source, any system with Python 3

Download the source zip from https://sydra-lang.vercel.app/download,
unzip it, and install:

```sh
unzip sydra-source.zip && cd sydra
./install.sh        # Linux/macOS: installs into ~/.local/bin
sydra --version     # in a new terminal: Sydra 0.1.0
sydra run examples/hello.syd
```

The source download contains the engine, the REPL, the examples, the
bundled packages, this book, and the Windows build scripts. Running from
source needs Python 3. Compiling native executables additionally needs a
C compiler (gcc or clang; on Windows MinGW-w64; or `pip install ziglang`,
which Sydra finds automatically). See Chapter 26.

### 2.4 Try it without installing: the playground

The browser playground at https://sydra-lang.vercel.app/playground runs
the **real Sydra engine inside your browser**. The engine is written in
Python, and Pyodide runs Python in the browser, so your code executes on
your own machine and is not sent to a server. It supports multiple files
with tabs, renameable files, and autocomplete, and it always runs in safe
mode (Chapter 27), which means file access and dangerous imports are
blocked there by design. For learning the language, the playground is the
fastest start: open it and type.

### 2.5 Editor support

Any editor works: Sydra is plain text. For syntax highlighting, tell your
editor that `.syd` files are Dart or JavaScript and most code will colour
sensibly, because the surface syntax is deliberately close to both. A
VS Code extension for Sydra exists in the project and is being improved;
check the website for its current state rather than trusting a book that
cannot update itself.

### 2.6 Verifying your install

Three checks prove an install is healthy. Version:

```sh
sydra --version
# Sydra 0.1.0
```

A first program from the bundled examples:

```sh
sydra run examples/hello.syd
# Assalamu Alaikum, Sajid from Dinajpur!
# 42
```

And the REPL:

```sh
sydra repl
# sydra> var x = 6
# sydra> x + 2
# 8
# sydra> :exit
```

**Common mistake: the download button that 404s.** During Sydra's first
public days, the website briefly offered a Windows download before the
release existed, and clicking it gave a 404. That was a real mistake,
acknowledged and fixed in process: a download is only linked once the file
is verified to exist. If you ever hit a dead download on the Sydra site,
it is a bug worth reporting, not something you did wrong.

**Exercise 2.1.** Install Sydra by the route for your system, then run
`sydra --version` and the `hello.syd` example. If the command is not
found, open a new terminal before changing anything else.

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

Output:

```output
Assalamu Alaikum, Sajid from Dinajpur!
42
```

Run it:

```sh
sydra run hello.syd
# or simply: sydra hello.syd
```

Read the program line by line:

1. `String name = "Sajid";` declares a typed variable (Dart style).
2. `var city = "Dinajpur";` declares a variable whose type is inferred
   (JavaScript style).
3. `print("... ${name} ... ${city} ...")` prints a **template string**:
   `${name}` inside the quotes is replaced by the value of `name`.
4. `int add(int a, int b) { return a + b; }` defines a typed function.
5. `print(add(10, 32));` calls it and prints the result, `42`.

Statements in this style end with `;`. Sydra is flexible about semicolons:
Python-style code without them also works, as Chapter 4 shows. Pick one
style per file and be consistent; mixing is allowed but readability is
your responsibility.

### 3.1 Printing

`print` takes any number of arguments and separates them with spaces.
`console.log` does the same thing, for JavaScript hands. Values are
formatted the Sydra way: booleans print as `true`/`false`, null prints as
`null`, lists and dicts print readably.

```sydra
print("one", 2, 3.5, true, null);
print([1, 2, 3]);
print({"name": "Sajid", "age": 26});
console.log("via console", 42);
print();
print("empty print above");
```

Output:

```output
one 2 3.5 true null
[1, 2, 3]
{age: 26, name: Sajid}
via console 42

empty print above
```

Note the dict printed with keys in sorted order and unquoted string
values: `{age: 26, name: Sajid}` style. That is Sydra's display format for
maps, designed for reading, not for parsing. When you need JSON text, use
`JSON.stringify` (Chapter 22), which quotes properly.

### 3.2 Reading input

`input(prompt)` reads one line from the user and returns it as a string.
Convert it with `toInt` or `int` when you need a number. Here the typed
input is shown under the program; in this book, input examples state what
was typed so the output makes sense.

```sydra
var name = input("Your name: ");
var age = toInt(input("Your age: "));
print("Assalamu Alaikum, ${name}. Next year you will be ${age + 1}.");
```

Typed input: `Ayesha
26`

Output:

```output
Your name: Your age: Assalamu Alaikum, Ayesha. Next year you will be 27.
```

**Common mistake: forgetting that input is text.** `input` always returns a
string, so `age + 1` without conversion would join text instead of adding
numbers, or fail. Convert at the boundary, immediately after reading.

### 3.3 Comments

Three comment styles work, one from each parent language. Comments are
ignored by the engine and exist for human readers.

```sydra
// JavaScript / Dart style line comment
# Python style line comment
/* Block comment,
   spanning lines */
print("comments are free; use them");  // trailing comment
```

Output:

```output
comments are free; use them
```

**Common mistake: commenting the obvious.** `x = x + 1; // add one to x`
helps nobody. Comment *why*, not *what*: `retries++; // server needs a
second attempt after a timeout` is worth writing.

### 3.4 A slightly bigger first program

Let us combine variables, a loop, a function and a list into a small
grade report. Every feature here gets its own chapter later; for now,
read it and predict the output before looking.

```sydra
String grade(int score) {
    if (score >= 90) { return "A"; }
    if (score >= 70) { return "B"; }
    if (score >= 50) { return "C"; }
    return "F";
}
var students = {"Ayesha": 95, "Rahim": 82, "Fatema": 64, "Karim": 41};
for (var name in students.keys()) {
    print("${name}: ${students[name]} (${grade(students[name])})");
}
print("Average: ${sum(students.values()) / students.len}");
```

Output:

```output
Ayesha: 95 (A)
Rahim: 82 (B)
Fatema: 64 (C)
Karim: 41 (F)
Average: 70.5
```

### 3.5 How running works

When you run `sydra run hello.syd`, the interpreter reads the file,
checks the syntax, and executes statements from top to bottom. Function
and class definitions are registered as they are reached, which is why a
function must be defined before it is called at top level, unless the call
happens inside `main()`, which runs after all top-level definitions.

Errors stop the program with a readable message and a non-zero exit code,
never a Python traceback:

```sydra
print(undefinedVariable);
```

**Deliberately wrong.** Reading a variable that does not exist is an error, reported cleanly:

Actual error: `Sydra error: 'undefinedVariable' is not defined`

Chapter 15 and Chapter 28 catalogue the error messages and teach a
debugging method. For now, the habit to build is: read the message, it
usually names the exact problem.

**Exercise 3.1.** Write a program that asks for a city and a temperature,
then prints a sentence using both, with the temperature converted to a
number and increased by 2.

**Answer.**

```sydra
var city = input("City: ");
var temp = toDouble(input("Temperature: "));
print("In ${city} it is ${temp} degrees; tomorrow ${temp + 2}.");
```

Typed input: `Dinajpur
31.5`

Output:

```output
City: Temperature: In Dinajpur it is 31.5 degrees; tomorrow 33.5.
```

## 4. Syntax tour: blocks, semicolons and styles

Sydra accepts two block styles. Brace blocks come from JavaScript and
Dart; indentation blocks come from Python. They mean exactly the same
thing, and a file may contain both, though one style per file reads best.

### 4.1 Brace blocks

```sydra
var score = 82;
if (score >= 90) {
    print("A");
} else if (score >= 70) {
    print("B");
} else {
    print("C");
}
for (var i in range(3)) {
    print("round ${i}");
}
```

Output:

```output
B
round 0
round 1
round 2
```

### 4.2 Indentation blocks

A line ending in `:` followed by more-indented lines forms a block, like
Python. This works for `if`, `for`, `while`, `def`, `class` bodies in
Python style, and `try`/`except`.

```sydra
var score = 82;
if score >= 90:
    print("A")
else:
    if score >= 70:
        print("B")
    else:
        print("C")
for i in range(3):
    print(f"round {i}")
```

Output:

```output
B
round 0
round 1
round 2
```

Python's `elif` spelling also works in indentation style, and brace
style uses `else if`. Both mean the same chain of tests.

**Common mistake: bare assignment followed by `if`.** Because Sydra also
accepts Python's ternary spelling `a if condition else b`, a bare
assignment with no semicolon directly before an `if` line is read as the
start of a ternary. End the assignment with `;`, or declare with `var`,
and the problem disappears. The examples in this section do exactly that.

### 4.3 Semicolons

Semicolons separate statements. In brace style they are conventional and
recommended. They are also accepted, and usually unnecessary, in
indentation style. Multiple short statements may share a line when
separated by semicolons, which is handy in the REPL and in compact
examples, but one statement per line is the readable default.

```sydra
var a = 1; var b = 2; print(a + b);
print("no semicolon needed here")
print("or here");
```

Output:

```output
3
no semicolon needed here
or here
```

### 4.4 Names

Variable and function names use letters, digits and underscore, and must
not start with a digit: `studentName`, `student_name`, `score2`, `_temp`
are all fine. Names are **case-sensitive**: `name` and `Name` are
different variables. Keywords cannot be used as names. The keyword list
is in Chapter 35; it includes the obvious words from all three parent
languages (`var`, `function`, `def`, `class`, `extends`, `async`, `try`,
`switch`, `enum`, and friends).

Keywords and type names are the exception to case sensitivity: `string`,
`String` and `STRING` are the same type, as are `int`/`Int`, `bool`/
`Bool`, `list`/`List`, `map`/`Map`. This is deliberate beginner
friendliness. It does not extend to your own class names in type
position beyond the built-in types, so name classes in `PascalCase` and
use them consistently.

### 4.5 Statements and expressions

An **expression** produces a value: `2 + 3`, `name`, `add(1, 2)`,
`score >= 70 ? "pass" : "fail"`. A **statement** does something:
declaration, assignment, `if`, `for`, `return`, `print(...)` as a call
statement. In the REPL, a trailing expression echoes its value
(Chapter 25); in a program file, a bare expression statement computes
and discards its value, which is occasionally useful for method calls
with side effects such as `xs.sort();`.

**Exercise 4.1.** Rewrite this brace-style program in indentation style:
`var n = 5; if (n > 3) { print("big"); } else { print("small"); }`

**Answer.**

```sydra
var n = 5;
if n > 3:
    print("big")
else:
    print("small")
```

Output:

```output
big
```

## 5. Variables and types

A variable is a name bound to a value. Sydra lets you declare that binding
three ways, and all three are first-class. This chapter explains each,
when to prefer which, and exactly what the type checker does and does not
guarantee.

### 5.1 The three declarations

| Style | Syntax | Type known? | Reassignable? |
|---|---|---|---|
| Dart typed | `int age = 26;` | Declared, checked | Yes |
| Dart final | `final age = 26;` | Inferred | No |
| JS var/let | `var age = 26;` `let age = 26;` | Inferred, unchecked | Yes |
| JS const | `const age = 26;` | Inferred | No |
| Python bare | `age = 26` | None | Yes |

```sydra
int age = 26;
String name = "Ayesha";
double cgpa = 3.91;
bool passed = true;
var city = "Dhaka";
let score = 95;
const pi = 3.14159;
final university = "BUBT";
bare = "no declaration at all";
print(name, age, cgpa, passed);
print(city, score, pi, university);
print(bare);
```

Output:

```output
Ayesha 26 3.91 true
Dhaka 95 3.14159 BUBT
no declaration at all
```

Declaring without a value gives `null`:

```sydra
var x;
String? nickname;
print(x, nickname);
x = 42;
nickname = "Sajid";
print(x, nickname);
```

Output:

```output
null null
42 Sajid
```

Multiple declarations may share a line, and chained assignment binds one
value to several names:

```sydra
var a = 1, b = 2, c = 3;
print(a, b, c);
var p;
var q;
p = q = 5;
print(p, q);
```

Output:

```output
1 2 3
5 5
```

### 5.2 Types

The built-in types are `int`, `double` (also spelled `float`, and `num`
accepts either), `String` (also `str`), `bool`, `List`, `Map` (also
`Dict`), `dynamic` (anything), `void` (function return only), and your
own class names. Type names are case-insensitive. A trailing `?` makes a
type nullable (Chapter 6).

When you declare a type with a value, the interpreter checks that
initial value:

```sydra
int age = 26;
age = 27;
print(age);
double cgpa = 4;
print(cgpa, typeOf(cgpa));
```

Output:

```output
27
4 int
```

Note that `double cgpa = 4;` accepts an integer value, because `num`
values widen to `double`. The reverse is an error:

```sydra
int age = 26.5;
print(age);
```

**Deliberately wrong.** A double does not fit an `int` declaration:

Actual error: `Sydra error: 'age' is int, but got float: 26.5`

```sydra
String name = 42;
print(name);
```

**Deliberately wrong.** A number is not a string, and Sydra does not silently convert:

Actual error: `Sydra error: 'name' is string, but got int: 42`

**Honest limit: type checks are narrow.** In interpreted mode, the
check runs on a declaration's initial value only: later reassignment,
function parameters, return values and field assignment are not
type-checked in 0.1.0, so `int age = 26; age = "old";` runs. In compiled
mode (Chapter 26), values are dynamically typed and declarations are not
runtime-checked. Write types for readability and interpreted safety; do
not rely on them as a compiled-mode guarantee.

Generics such as `List<int>` are accepted syntax but not enforced in
0.1.0: `List<int> xs = [1, 2];` works, and so would a list of strings in
that variable. Treat generic arguments as documentation for now.

### 5.3 const and final

`const` and `final` bind a name once. Reassigning is an error:

```sydra
const pi = 3.14159;
pi = 3;
print(pi);
```

**Deliberately wrong.** A const cannot be reassigned:

Actual error: `Sydra error: cannot reassign const 'pi'`

The binding is constant, not the value's contents. A const list can still
grow, exactly as in JavaScript and Dart:

```sydra
const scores = [80, 95];
scores.push(60);
print(scores);
```

Output:

```output
[80, 95, 60]
```

Use `const`/`final` by default for values that should not change. It
documents intent and catches a whole class of accidental-reassignment
bugs at the moment they happen.

### 5.4 late

Dart's `late` declares a variable now and initialises it before first
use. Reading it too early is a clean error rather than a silent null:

```sydra
late String greeting;
greeting = "Assalamu Alaikum";
print(greeting);
```

Output:

```output
Assalamu Alaikum
```

```sydra
late String greeting;
print(greeting);
```

**Deliberately wrong.** A late variable read before assignment:

Actual error: `Sydra error: 'greeting' is late but not yet initialized`

### 5.5 Scope

Variables declared inside a block or function are local to it. Functions
can read globals. Assignment inside a function binds a local variable
unless you declare `global`, following Python's rule:

```sydra
var counter = 0;
function readIt() { return counter; }
function bumpLocal() { counter = 99; return counter; }
function bumpGlobal() { global counter; counter = counter + 1; }
print(readIt());
print(bumpLocal());
print(counter);
bumpGlobal();
print(counter);
```

Output:

```output
0
99
0
1
```

This surprises JavaScript and Dart programmers, whose assignment would
find the outer variable. In Sydra, as in Python, plain assignment inside a
function is local. For shared mutable state, prefer an object field, a
list, or a dict, which all mutate visibly:

```sydra
var state = {"count": 0};
function bump() { state["count"] = state["count"] + 1; }
bump();
bump();
print(state["count"]);
```

Output:

```output
2
```

**Common mistake: the closure counter.** The classic JavaScript counter
closure does not count in Sydra, because the inner assignment is local:

```sydra
function makeCounter() {
    var n = 0;
    return fn() { n = n + 1; return n; };
}
var next = makeCounter();
print(next());
print(next());
```

Output:

```output
1
1
```

Both calls print `1`. This is a known 0.1.0 behaviour, stated here so you
design around it: use a list, dict or object to hold mutable captured
state, as in the `state` example above, which works reliably.

### 5.6 Choosing a declaration style

Practical guidance:

- **Scripts and experiments:** `var` or bare assignment. Fast to write.
- **Teaching and public APIs:** typed declarations. The type is
  documentation the machine checks.
- **Values that must not change:** `const` or `final`, always.
- **A whole project:** pick one primary style (Chapter 29) and let code
  review, not the parser, enforce it.

**Exercise 5.1.** Declare a typed `String` university, a const founding
year, and a bare variable for your department. Print all three.

**Answer.**

```sydra
String university = "BUBT";
const founded = 2003;
department = "CSE";
print(university, founded, department);
```

Output:

```output
BUBT 2003 CSE
```

## 6. Numbers, booleans and null safety

### 6.1 Integers

Integers are written in decimal, with underscores allowed for readability,
and in hexadecimal, binary and octal with prefixes:

```sydra
print(42, 1_000_000, 0xFF, 0b1010, 0o17);
print(2 ** 10);
print(1000000 * 1000000);
```

Output:

```output
42 1000000 255 10 15
1024
1000000000000
```

Interpreted integers are arbitrary precision, like Python: `2 ** 100`
prints the exact value. Compiled integers are 64-bit and wrap on
overflow, like C. If your program depends on huge integers, run it
interpreted, or check ranges yourself before compiling.

### 6.2 Doubles

Doubles are IEEE-754 binary floating point, the same as Python, JavaScript
and Dart. That means decimal fractions are approximations, and Sydra's
printing hides the ugliest artefacts:

```sydra
print(3.91, 1e3, 1.5e-2, 0.1 + 0.2);
print(1 / 3);
print(f"{1 / 3:.4f}");
```

Output:

```output
3.91 1000 0.015 0.3
0.333333333333333
0.3333
```

For money and exact decimal work, use the `decimal` built-in library
(Chapter 17) instead of doubles. For display, format with an f-string
spec such as `{value:.2f}` (Chapter 11).

Division always produces a double, even when it divides evenly:
`6 / 3` is the double `2`, printed without a decimal point. There is no
`//` floor-division operator in 0.1.0; use `floor(a / b)` from the
built-ins, or `math.floor` after importing `math`.

### 6.3 Booleans

`true` and `false` are the boolean values. Python's `True`/`False` and
`None` spellings are also accepted and mean `true`/`false`/`null`, which
helps when pasting Python code. Comparisons produce booleans, and
conditions accept any value with Python-like truthiness: `false`,
`null`, `0`, `""` and `[]` are falsy. Write the explicit comparison
you mean anyway; it reads better.

### 6.4 Null and nullable types

`null` means "no value". A plain typed variable may not hold it:

```sydra
String name = null;
print(name);
```

**Deliberately wrong.** A non-nullable type rejects null:

Actual error: `Sydra error: 'name' cannot be null (null safety) — write string? if null is allowed`

Add `?` to allow null. Then use the null-aware operators: `??` supplies a
fallback, `?.` reads a field or calls a method only if the value is not
null, and `??=` assigns only when the current value is null:

```sydra
String? nickname;
print(nickname);
print(nickname ?? "no nickname");
var user = null;
print(user?.name);
user ??= {"name": "Rahim", "age": 30};
print(user?.name);
print(user.name);
```

Output:

```output
null
no nickname
null
Rahim
Rahim
```

Reading a field of null without `?.` is a clean error that tells you the
fix:

```sydra
var user = null;
print(user.name);
```

**Deliberately wrong.** Null has no fields:

Actual error: `Sydra error: cannot read 'name' of null (use ?. for null-safe access)`

Logical assignment also exists for booleans: `a ||= b` assigns when `a` is
falsy, `a &&= b` when `a` is truthy. Together with `??=` these cover the
common "fill in a default" patterns in one line.

There is no Dart-style null-assert `value!` operator in 0.1.0. Use `??`
with a fallback, or check explicitly. Explicit is better than asserting
anyway: a fallback is a decision, an assert is a hope.

### 6.5 Type questions

`typeOf(value)` returns the Sydra type name as a string. `isinstance`
checks a value against a type, and the `is` / `instanceof` operators do
the same in expression form:

```sydra
print(typeOf(42), typeOf(3.91), typeOf("Sydra"), typeOf(true));
print(typeOf(null), typeOf([1, 2]), typeOf({"a": 1}));
print(isinstance(42, "int"), isinstance("x", "int"));
print(42 is int, "x" instanceof String);
```

Output:

```output
int double string bool
null list map
true false
true true
```

**Exercise 6.1.** Declare a nullable `String?` email, print it with a
fallback of `"no email"`, then assign an address with `??=` and print it
again.

**Answer.**

```sydra
String? email;
print(email ?? "no email");
email ??= "sajid@example.com";
print(email ?? "no email");
```

Output:

```output
no email
sajid@example.com
```

## 7. Operators

Operators are where the three parent languages mostly agree, so Sydra
keeps their common spellings and adds the useful extras from each.

### 7.1 Arithmetic

| Operator | Meaning | Example | Result |
|---|---|---|---|
| `+` | add, or join strings/lists | `2 + 3`, `"a" + "b"` | `5`, `"ab"` |
| `-` | subtract | `7 - 3` | `4` |
| `*` | multiply, or repeat string/list | `3 * 4`, `"ab" * 3` | `12`, `"ababab"` |
| `/` | divide, always double | `7 / 2` | `3.5` |
| `%` | remainder, Python sign rules | `-7 % 3` | `2` |
| `**` | power | `2 ** 10` | `1024` |

```sydra
print(7 + 3, 7 - 3, 7 * 3, 7 / 2, 7 % 3, 2 ** 10);
print(-7 % 3, 7 % -3);
print("Syd" + "ra", "ab" * 3, [0] * 3);
print([1, 2] + [3]);
```

Output:

```output
10 4 21 3.5 1 1024
2 -2
Sydra ababab [0, 0, 0]
[1, 2, 3]
```

Precedence follows mathematics: `**` binds tightest, then `* / %`, then
`+ -`. Parentheses override, and clear parentheses beat memorised
precedence tables in real code:

```sydra
print(2 + 3 * 4);
print((2 + 3) * 4);
print(10 - 2 - 3);
print(2 ** 3 ** 2);
```

Output:

```output
14
20
5
512
```

### 7.2 Comparison and equality

`==`, `!=`, `<`, `<=`, `>`, `>=` compare values. Equality is by value for
lists and dicts, as in Python. Numbers compare across int and double.
A number never equals a string, even a numeric one:

```sydra
print(3 < 5, 5 <= 5, 4 == 4, 4 != 4);
print([1, 2] == [1, 2]);
print({"a": 1} == {"a": 1});
print(1 == 1.0, 1 == "1", null == null, null == 0);
print("apple" < "banana");
```

Output:

```output
true true true false
true
true
true false true false
true
```

JavaScript's `===` and `!==` spellings are accepted as synonyms of `==`
and `!=`. There is no loose-equality coercion to warn about: Sydra
equality is already the strict kind.

Membership uses `in`, Python style, for lists, dict keys and substrings:

```sydra
print(2 in [1, 2, 3]);
print("name" in {"name": "Sajid"});
print("yd" in "Sydra");
```

Output:

```output
true
true
true
```

### 7.3 Logical operators

`&&`, `||` and `!` are and/or/not with short-circuit evaluation: the
right side runs only when needed. The word forms `and`, `or`, `not` also
work.

```sydra
int boom() { print("boom called"); return 1; }
print(false && boom() == 1);
print(true || boom() == 1);
print(true && boom() == 1);
print(true and false, true or false, not true);
```

Output:

```output
false
true
boom called
true
false true false
```

Short-circuiting is not an optimisation detail; it is how you guard
against errors: `user != null && user.age > 18` never reads `age` of a
null user. Prefer `user?.age` when a fallback reads better.

### 7.4 Assignment operators

Compound assignment updates in place: `+= -= *= /= %=`. Increment and
decrement `i++` / `i--` work as statements and as expressions, with the
usual pre/post difference:

```sydra
var x = 10;
x += 5; x -= 3; x *= 2; x /= 4; x %= 4;
print(x);
var i = 5;
print(i++);
print(i);
print(++i);
print(i);
```

Output:

```output
2
5
6
7
7
```

### 7.5 Bitwise operators

For flags, masks and low-level work: `&` and, `|` or, `^` xor, `~` not,
`<<` shift left, `>>` shift right. Operands must be integers.

```sydra
print(6 & 3, 6 | 3, 6 ^ 3, ~5);
print(1 << 4, 256 >> 2);
var flags = 0;
flags = flags | 4;
print(flags & 4);
```

Output:

```output
2 7 5 -6
16 64
4
```

### 7.6 Conditional and range operators

The ternary `condition ? a : b` picks one of two values. Python's
`a if condition else b` spelling also works. Ranges build lists of
integers: `1..4` excludes the end, `1..=4` includes it.

```sydra
var score = 82;
print(score >= 70 ? "pass" : "fail");
print("pass" if score >= 70 else "fail");
print(1..4);
print(1..=4);
print(range(1, 10, 3));
```

Output:

```output
pass
pass
[1, 2, 3]
[1, 2, 3, 4]
[1, 4, 7]
```

### 7.7 Precedence summary

From tightest to loosest: postfix `++ --`, indexing and calls; unary
`- ! ~`; `**`; `* / %`; `+ -`; shifts `<< >>`; ranges `.. ..=`; comparisons
and `in`/`is`; bitwise `&`, then `^`, then `|`; `&&`; `||`; `??`; ternary
`? :`; assignment. When in doubt, parenthesise. Chapter 35 repeats this
as a reference table.

**Common mistake: `=` versus `==`.** One equals sign assigns, two compare.
`if (score = 70)` is not the test you mean. Sydra will not save you from
every such slip, so read conditions aloud when debugging.

**Exercise 7.1.** Print the remainder of 100 divided by 7, whether 100 is
even, and `2` raised to the power `16`, in one print statement.

**Answer.**

```sydra
print(100 % 7, 100 % 2 == 0, 2 ** 16);
```

Output:

```output
2 true 65536
```

## 8. Conditions and switch

### 8.1 if, else if, else

```sydra
String grade(int score) {
    if (score >= 90) { return "A"; }
    else if (score >= 80) { return "B"; }
    else if (score >= 70) { return "C"; }
    else if (score >= 60) { return "D"; }
    else { return "F"; }
}
for (var s in [95, 85, 75, 65, 40]) {
    print(s, grade(s));
}
```

Output:

```output
95 A
85 B
75 C
65 D
40 F
```

Truthiness is Python-like: `false`, `null`, `0`, `""` and `[]` are
falsy, everything else is truthy, and `&&`/`||` return a boolean rather
than an operand. Even so, write the explicit comparison
`if (xs.len > 0)` when that is what you mean; explicit conditions read
better than truthiness tricks.

### 8.2 switch

`switch` compares one value against cases. A non-empty case does not fall
through; stacked empty cases share the next body; `default` catches the
rest. `break` is accepted and harmless.

```sydra
function dayKind(int day) {
    switch (day) {
        case 5: return "Friday";
        case 6:
        case 7: return "weekend";
        default: return "weekday";
    }
}
for (var d in [1, 5, 6, 7]) {
    print(d, dayKind(d));
}
```

Output:

```output
1 weekday
5 Friday
6 weekend
7 weekend
```

Use `switch` when one value selects among named alternatives, especially
with enums (Chapter 14). Use `if` chains when conditions are ranges or
combinations. Python's `match` statement is not part of Sydra 0.1.0;
`switch` is the tool.

### 8.3 assert

`assert(condition, message)` checks an invariant and stops with your
message when it fails. Assertions document what must be true and catch
violations at the exact line:

```sydra
var total = 80 + 95;
assert(total == 175, "total must be 175");
print("assert ok");
```

Output:

```output
assert ok
```

```sydra
assert(1 == 2, "math broke");
```

**Deliberately wrong.** A failed assertion reports your message:

Actual error: `Sydra error: math broke`

Do not use `assert` for user-input validation; that is what `if` and
`throw` are for (Chapter 15). Assert is for programmer invariants.

**Exercise 8.1.** Write a function `sign(n)` returning `"positive"`,
`"negative"` or `"zero"`, and test it with `5`, `-3` and `0`.

**Answer.**

```sydra
String sign(int n) {
    if (n > 0) { return "positive"; }
    if (n < 0) { return "negative"; }
    return "zero";
}
print(sign(5), sign(-3), sign(0));
```

Output:

```output
positive negative zero
```

## 9. Loops

Loops repeat work. Sydra has every loop shape its parents have, because
each shape fits a different situation.

### 9.1 for-in: walk a collection

```sydra
var fruits = ["aam", "lychee", "kola"];
for (var fruit in fruits) { print(fruit); }
for (fruit in fruits) { print(fruit.upper()); }
var student = {"name": "Sajid", "city": "Dinajpur"};
for (var key in student.keys()) { print(key, student[key]); }
for (var ch in "Syd") { print(ch); }
```

Output:

```output
aam
lychee
kola
AAM
LYCHEE
KOLA
name Sajid
city Dinajpur
S
y
d
```

`for x in xs` walks a list, a dict's keys (via `.keys()` for clarity), a
string character by character, or a range. JavaScript's `for-of` spelling
also works:

```sydra
for (const score of [80, 95, 60]) {
    print(score);
}
```

Output:

```output
80
95
60
```

### 9.2 range and counting loops

`range(stop)`, `range(start, stop)` and `range(start, stop, step)` build
integer lists, Python style. The range operators `..` and `..=` do the
same inline. The C-style counting loop is also available:

```sydra
for (var i in range(3)) { print("range", i); }
for (var i in 1..=3) { print("dots", i); }
for (var i = 0; i < 3; i++) { print("c-style", i); }
for (var i in range(10, 0, -3)) { print("down", i); }
```

Output:

```output
range 0
range 1
range 2
dots 1
dots 2
dots 3
c-style 0
c-style 1
c-style 2
down 10
down 7
down 4
down 1
```

### 9.3 while and do-while

`while` tests before each round. `do { } while (...)` runs the body once
before testing, which fits "ask at least once" patterns such as menus.

```sydra
var n = 1;
var total = 0;
while (n <= 100) { total += n; n++; }
print(total);
var tries = 0;
do {
    tries++;
    print("try", tries);
} while (tries < 3);
```

Output:

```output
5050
try 1
try 2
try 3
```

### 9.4 break, continue and loop-else

`break` leaves a loop immediately. `continue` skips to the next round. A
loop may have an `else` block that runs when the loop finished without
`break`, Python style: perfect for search loops.

```sydra
var found = null;
for (var x in [4, 8, 15, 16, 23, 42]) {
    if (x == 15) { found = x; break; }
}
print("found", found);
for (var i in range(6)) {
    if (i % 2 == 0) { continue; }
    print("odd", i);
}
for (var x in [1, 2, 3]) {
    if (x == 99) { print("found 99"); break; }
} else {
    print("99 not present");
}
```

Output:

```output
found 15
odd 1
odd 3
odd 5
99 not present
```

### 9.5 Nested loops and patterns

Loops nest freely. The classic multiplication table and a star pattern:

```sydra
for (var i in 1..=3) {
    var row = "";
    for (var j in 1..=3) {
        row += "${i * j} ";
    }
    print(row.trim());
}
for (var i in 1..=4) {
    print("*" * i);
}
```

Output:

```output
1 2 3
2 4 6
3 6 9
*
**
***
****
```

### 9.6 Infinite loops and safety

`while (true) { }` runs forever, like every language. Sydra has no
built-in CPU step limit in 0.1.0, and safe mode does not add one
(Chapter 27). When running code you do not trust, use an operating-system
timeout. When writing your own loops, make sure something in the body
moves toward the exit condition, and test with small inputs first.

**Common mistake: modifying a list while walking it.** Appending inside
`for x in xs` can loop far longer than intended. Build a new list, or
walk a copy: `for (var x in [...xs])`.

**Exercise 9.1.** Print the squares of 1 to 5, then the sum of the even
numbers from 1 to 20.

**Answer.**

```sydra
for (var i in 1..=5) { print(i, i * i); }
var total = 0;
for (var i in range(2, 21, 2)) { total += i; }
print("even sum", total);
```

Output:

```output
1 1
2 4
3 9
4 16
5 25
even sum 110
```

## 10. Functions

Functions are where Sydra's three styles are richest. Every spelling
below defines the same kind of value: a callable you can store, pass and
return.

### 10.1 The spellings

```sydra
int add(int a, int b) { return a + b; }
int square(int x) => x * x;
function greet(name) { return "hi ${name}"; }
def hello(name):
    return f"Hello, {name}"
const triple = x => x * 3;
var shout = fn(s) { return s.upper() + "!"; };
print(add(10, 32), square(9), triple(4));
print(greet("Sajid"));
print(hello("Ayesha"));
print(shout("sydra"));
```

Output:

```output
42 81 12
hi Sajid
Hello, Ayesha
SYDRA!
```

- **Dart typed:** `int add(int a, int b) { ... }`, arrow form with `=>`.
- **JavaScript:** `function greet(name) { ... }`, arrow `x => x * 3`,
  with parentheses for several parameters: `(a, b) => a + b`.
- **Python:** `def hello(name):` with an indented body; `lambda x: x * 2`
  also works.
- **Anonymous `fn`:** `fn(s) { ... }`, Sydra's neutral spelling.

A function with no `return` returns `null`. `void` as a return type
documents "returns nothing useful".

### 10.2 Default and named arguments

Parameters may declare defaults. Callers may name arguments, Dart style
with `:` or Python style with `=`, in any order:

```sydra
String greet(String name = "guest", String punct = "!") {
    return "hi ${name}${punct}";
}
print(greet());
print(greet("Sajid"));
print(greet(name: "Sajid", punct: "."));
print(greet(punct: "?", name: "Ayesha"));
```

Output:

```output
hi guest!
hi Sajid!
hi Sajid.
hi Ayesha?
```

Named arguments make call sites self-documenting when a function has
several parameters of the same type. Unknown named arguments and missing
required arguments are clean errors that name the problem.

### 10.3 Rest parameters and spread calls

A rest parameter collects extra positional arguments into a list.
`**kwargs` collects named arguments into a dict. Spread passes a list as
arguments:

```sydra
function total(...xs) { return sum(xs); }
print(total(1, 2, 3, 4));
int add(int a, int b) { return a + b; }
var pair = [20, 22];
print(add(...pair));
def show(**kw):
    return kw
print(show(city="Dhaka", score=95));
```

Output:

```output
10
42
{city: Dhaka, score: 95}
```

### 10.4 Recursion

Functions may call themselves. Every recursive function needs a base case
that stops the recursion, and a smaller problem each round:

```sydra
int fact(int n) {
    if (n <= 1) { return 1; }
    return n * fact(n - 1);
}
int fib(int n) {
    if (n < 2) { return n; }
    return fib(n - 1) + fib(n - 2);
}
print(fact(10));
print([fib(i) for i in range(10)]);
```

Output:

```output
3628800
[0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
```

Deep recursion eventually hits the interpreter's recursion limit and
fails cleanly with `maximum recursion depth exceeded`, rather than
crashing. For very deep problems, rewrite with a loop and an explicit
stack or accumulator.

### 10.5 Higher-order functions

Functions are values. Pass them to `map`, `filter`, list methods, or your
own functions:

```sydra
var scores = [80, 95, 60, 70];
print(scores.map(s => s + 5));
print(scores.filter(s => s >= 70));
print(map(x => x * x, [1, 2, 3]));
print(filter(x => x % 2 == 0, range(10)));
function applyTwice(f, x) { return f(f(x)); }
print(applyTwice(x => x + 3, 10));
```

Output:

```output
[85, 100, 65, 75]
[80, 95, 70]
[1, 4, 9]
[0, 2, 4, 6, 8]
16
```

Callbacks receive the element and, for list methods, its index as a second
argument when the callback declares it. `reduce` folds a list into one
value:

```sydra
var scores = [80, 95, 60, 70];
print(scores.reduce((a, b) => a + b, 0));
print(scores.reduce((a, b) => a > b ? a : b));
print([1, 2, 3].map((x, i) => x + i));
```

Output:

```output
305
95
[1, 3, 5]
```

### 10.6 Scope, again, for functions

Assignment inside a function is local (Chapter 5). Reading globals works.
Nested function declarations work interpreted; compiled mode rejects
nested function and class declarations with a clear compile error, so
keep compiled programs' declarations at top level.

### 10.7 async and await: true async

Async is real in interpreted Sydra. Calling an `async` function **starts
it immediately** and returns a task; `await` only waits for the result.
Two waits started together therefore overlap instead of adding up.
`sleep(ms)` pauses the current task, `delay(ms)` returns a task that
finishes after the delay, and `waitAll([...])` waits for several tasks
and returns their values in order. A task you never await still runs to
completion before the program ends, and an error inside a task is raised
where you `await` it, so `try`/`catch` works there.

```sydra
async String work(String name) {
    sleep(500);
    return name + " done";
}
var start = now();
var first = work("first");
var second = work("second");
print(await first);
print(await second);
var elapsed = now() - start;
print(elapsed < 800);
print(elapsed >= 450);
var results = waitAll([delay(200), delay(200)]);
print(len(results));
async String boom() {
    sleep(50);
    throw "kaboom";
}
var task = boom();
print("started");
try {
    print(await task);
} catch (e) {
    print("caught: ${e}");
}
```

Output:

```output
first done
second done
true
true
2
started
caught: kaboom
```

The two 500 ms waits took about 500 ms in total, not 1000 ms — that is
the proof of overlap. Honest limits: this is waiting-overlap concurrency
(the interpreter still runs one piece of Sydra code at a time, so heavy
CPU work does not parallelise), there are no threads, and compiled mode
rejects async with a clear compile error — async is interpreted-only in
0.1.0.

**Exercise 10.1.** Write a function `power(base, exp = 2)` returning
`base` raised to `exp`, using a loop. Call it with one and two arguments.

**Answer.**

```sydra
int power(int base, int exp = 2) {
    var result = 1;
    for (var i in range(exp)) { result *= base; }
    return result;
}
print(power(9));
print(power(2, 10));
```

Output:

```output
81
1024
```

## 11. Strings and templates

Strings are immutable sequences of Unicode code points. "Immutable" means
operations return new strings; the original never changes. Indexing,
slicing, length and iteration all work character by character, and
Bengali or emoji text measures correctly because length counts code
points, not bytes.

### 11.1 Writing strings

Single quotes, double quotes, and triple quotes for multi-line text:

```sydra
var a = "double quotes";
var b = 'single quotes';
var c = """first line
second line""";
print(a);
print(b);
print(c);
print("বাংলা", len("বাংলা"));
```

Output:

```output
double quotes
single quotes
first line
second line
বাংলা 5
```

Escapes inside strings: `\n` newline, `\t` tab, `\r` carriage return,
`\\` backslash, `\"` and `\'` quotes, `\$` a literal dollar sign that does
not start a template. Raw strings (`r"..."`) are not supported in 0.1.0;
write `\\` when you mean a backslash, for example in Windows paths, or
use forward slashes, which Windows accepts in most APIs.

### 11.2 Templates: three spellings

Template strings insert values into text. Sydra accepts all three parent
spellings, and template expressions can compute, not just insert names:

```sydra
var name = "Ayesha";
var age = 26;
print("Hello, ${name}! Next year ${age + 1}.");
print(`Hello, ${name}! Next year ${age + 1}.`);
print(f"Hello, {name}! Next year {age + 1}.");
print("literal $name stays, and \${name} too");
```

Output:

```output
Hello, Ayesha! Next year 27.
Hello, Ayesha! Next year 27.
Hello, Ayesha! Next year 27.
literal Ayesha stays, and ${name} too
```

- `"${expr}"` works in double-quoted strings (Dart/JavaScript style).
- Backtick strings work the same way and may span lines.
- f-strings `f"...{expr}..."` are Python style and support format specs.

F-string format specs control number display. The most useful is `.Nf`
for fixed decimal places; interpreted mode supports more of Python's spec
language, compiled mode supports `.Nf`:

```sydra
var cgpa = 3.91;
var ratio = 2 / 3;
print(f"CGPA {cgpa:.2f}");
print(f"ratio {ratio:.4f}");
print(f"percent {ratio * 100:.1f}%");
```

Output:

```output
CGPA 3.91
ratio 0.6667
percent 66.7%
```

### 11.3 Indexing, slicing, length

```sydra
var s = "Sydra";
print(s[0], s[4], s[-1], s.len, len(s));
print(s[1:3]);
print(s[:2]);
print(s[2:]);
print(s[::2]);
```

Output:

```output
S a a 5 5
yd
Sy
dra
Sda
```

Indexes start at 0; negative indexes count from the end. Slices are
`[start:stop:step]`, stop excluded, exactly as in Python. Strings cannot
be assigned by index; build a new string instead:

```sydra
var s = "abc";
s[0] = "x";
print(s);
```

**Deliberately wrong.** Strings are immutable:

Actual error: `Sydra error: 'str' object does not support item assignment`

```sydra
var s = "abc";
s = "x" + s[1:];
print(s);
```

Output:

```output
xbc
```

### 11.4 String methods

Every method below exists in 0.1.0, with Python, Dart and JavaScript alias
names where they differ. Methods return new values; none modifies the
original string.

| Method | Does |
|---|---|
| `upper()` / `toUpperCase()` | Uppercase copy |
| `lower()` / `toLowerCase()` | Lowercase copy |
| `trim()` / `strip()` | Remove surrounding whitespace |
| `split(sep)` | Split into a list; `split("")` gives characters |
| `join(xs)` | Join a list with this string as separator |
| `contains(x)` / `includes(x)` | Substring test |
| `startsWith(x)` / `startswith(x)` | Prefix test |
| `endsWith(x)` / `endswith(x)` | Suffix test |
| `replace(a, b)` / `replaceAll(a, b)` | Replace every occurrence |
| `substring(a, b)` / `slice(a, b)` | Part of the string |
| `indexOf(x)` / `find(x)` | First position, or `-1` |
| `repeat(n)` | Repeat the string |
| `charAt(i)` | Character at index |
| `padStart(w, pad)` / `padEnd(w, pad)` | Pad to width |
| `toString()` | The string itself |

```sydra
var s = "  Sydra Language  ";
print(s.trim());
print(s.trim().upper());
print("a,b,c".split(","));
print("-".join(["a", "b", "c"]));
print("sydra".contains("yd"), "sydra".startsWith("sy"), "sydra".endsWith("ra"));
print("aaa".replace("a", "b"));
print("Sydra".substring(1, 4));
print("Sydra".indexOf("d"), "Sydra".indexOf("z"));
print("ab".repeat(3));
print("7".padStart(3, "0"), "7".padEnd(3, "0"));
```

Output:

```output
Sydra Language
SYDRA LANGUAGE
[a, b, c]
a-b-c
true true true
bbb
ydr
2 -1
ababab
007 700
```

Chaining works because each method returns a string:

```sydra
var raw = "  Assalamu Alaikum, Sydra  ";
print(raw.trim().lower().replace("sydra", "world"));
var csv = "Ayesha,Dhaka,95";
var parts = csv.split(",");
print(parts[0], parts[1], toInt(parts[2]) + 5);
```

Output:

```output
assalamu alaikum, world
Ayesha Dhaka 100
```

### 11.5 Characters and code points

`chr(n)` builds a one-character string from a Unicode code point;
`ord(s)` gives the code point of a one-character string. Surrogate code
points are rejected in both modes so interpreted and compiled agree.

```sydra
print(chr(65), chr(97), chr(2458));
print(ord("A"), ord("a"));
```

Output:

```output
A a চ
65 97
```

**Exercise 11.1.** Given `"  dinajpur, bangladesh "`, produce
`"DINAJPUR, BANGLADESH"` using methods only.

**Answer.**

```sydra
var place = "  dinajpur, bangladesh ";
print(place.trim().upper());
```

Output:

```output
DINAJPUR, BANGLADESH
```

## 12. Lists

A list is an ordered, mutable collection written with square brackets.
Lists hold mixed types, nest freely, and are Sydra's workhorse collection.

### 12.1 Basics

```sydra
var scores = [80, 95, 60, 70];
print(scores[0], scores[-1], scores.len, len(scores));
scores[0] = 85;
print(scores);
print([]);
print([[1, 2], [3, 4]][1][0]);
var mixed = [1, "two", 3.0, true, null];
print(mixed);
```

Output:

```output
80 70 4 4
[85, 95, 60, 70]
[]
3
[1, two, 3, true, null]
```

Reading past the end is a clean error, not a silent null:

```sydra
var xs = [1, 2, 3];
print(xs[10]);
```

**Deliberately wrong.** Index out of range:

Actual error: `Sydra error: list index out of range`

### 12.2 Growing and shrinking

| Method | Does | Returns |
|---|---|---|
| `push(x)` | Append | New length |
| `append(x)` | Append | `null` |
| `insert(i, x)` | Insert at index | `null` |
| `pop()` / `pop(i)` | Remove and return last / at index | The value |
| `remove(x)` | Remove first matching value | The list |
| `clear()` | Empty the list | `null` |
| `concat(xs)` | New list with items added | New list |
| `flat()` | Flatten one level | New list |
| `reverse()` | Reverse in place | The list |
| `sort()` | Sort in place | The list |
| `slice(a, b)` | Copy of a range | New list |
| `indexOf(x)` / `index(x)` | Position or `-1` | Integer |
| `includes(x)` / `contains(x)` | Membership | Boolean |
| `count(x)` | Occurrences | Integer |
| `join(sep)` | Join as text | String |

The free function `append(xs, x)` also exists, Python style. Note the
return-value difference between `push` (new length, JavaScript style) and
`append` (null, Python style); both append.

```sydra
var xs = [3, 1, 2];
print(xs.push(4));
xs.append(5);
xs.insert(0, 0);
print(xs);
print(xs.pop());
print(xs.pop(0));
print(xs);
xs.sort();
print(xs);
xs.reverse();
print(xs);
print(xs.indexOf(3), xs.includes(9), xs.count(2));
print(xs.join("-"));
```

Output:

```output
4
[0, 3, 1, 2, 4, 5]
5
0
[3, 1, 2, 4]
[1, 2, 3, 4]
[4, 3, 2, 1]
1 false 1
4-3-2-1
```

### 12.3 Slicing, spread, destructuring

```sydra
var scores = [80, 95, 60, 70, 88];
print(scores[1:3]);
print(scores[:2]);
print(scores[3:]);
print(scores[::2]);
print(scores[::-1]);
var all = [...scores, 100];
print(all);
var [first, second, ...rest] = scores;
print(first, second, rest);
```

Output:

```output
[95, 60]
[80, 95]
[70, 88]
[80, 60, 88]
[88, 70, 60, 95, 80]
[80, 95, 60, 70, 88, 100]
80 95 [60, 70, 88]
```

Spread copies: `[...xs]` is a shallow copy, so appending to the copy does
not touch the original. Assignment, by contrast, aliases: `var ys = xs;`
makes both names point at one list. This distinction causes real bugs in
every language with references; learn it here once.

```sydra
var xs = [1, 2];
var alias = xs;
alias.push(3);
print(xs);
var copy = [...xs];
copy.push(4);
print(xs);
print(copy);
```

Output:

```output
[1, 2, 3]
[1, 2, 3]
[1, 2, 3, 4]
```

### 12.4 Comprehensions

A comprehension builds a list from another collection, with an optional
filter. It is Python's best idea and Sydra keeps it whole:

```sydra
var scores = [80, 95, 60, 70];
print([s for s in scores if s >= 70]);
print([s * s for s in range(1, 6)]);
print([x for x in range(20) if x % 3 == 0]);
var names = ["ayesha", "rahim"];
print([n.upper() for n in names]);
```

Output:

```output
[80, 95, 70]
[1, 4, 9, 16, 25]
[0, 3, 6, 9, 12, 15, 18]
[AYESHA, RAHIM]
```

### 12.5 Functional methods

`map`, `filter`, `forEach`, `reduce`, `find`, `findIndex`, `every`/`all`,
`some`/`any` all take callbacks. The free functions `map(fn, xs)` and
`filter(fn, xs)` do the same in Python argument order.

```sydra
var scores = [80, 95, 60, 70];
print(scores.map(s => s + 1));
print(scores.filter(s => s >= 70));
print(scores.find(s => s > 90));
print(scores.findIndex(s => s > 90));
print(scores.every(s => s >= 50));
print(scores.some(s => s > 90));
scores.forEach(s => print("score", s));
```

Output:

```output
[81, 96, 61, 71]
[80, 95, 70]
95
1
true
true
score 80
score 95
score 60
score 70
```

### 12.6 Sorting and ordering

`sort()` sorts in place using natural order: numbers numerically, strings
alphabetically. `sorted(xs)` returns a new sorted list and leaves the
original alone. `reversed(xs)` returns a reversed copy. There is no
key-function parameter in 0.1.0; sort pairs or use a comprehension to
extract, sort, and rebuild when you need custom order.

```sydra
var xs = [3, 1, 2];
print(sorted(xs));
print(xs);
print(reversed(xs));
print(sorted(["banana", "apple", "cherry"]));
```

Output:

```output
[1, 2, 3]
[3, 1, 2]
[2, 1, 3]
[apple, banana, cherry]
```

### 12.7 Sets, in list clothing

A set-style literal deduplicates into a list. There is no separate set
type in 0.1.0; `unique(xs)` does the same job for a variable:

```sydra
print({1, 2, 2, 3, 1});
print(unique([5, 5, 6, 6, 7]));
print(unique(["a", "b", "a"]));
```

Output:

```output
[1, 2, 3]
[5, 6, 7]
[a, b]
```

For membership-heavy work, a dict with `true` values is the fast set
substitute, exactly as in JavaScript before `Set` existed.

**Exercise 12.1.** From `[12, 7, 25, 7, 30, 12]`, produce the sorted list
of unique values above 10.

**Answer.**

```sydra
var xs = [12, 7, 25, 7, 30, 12];
print(sorted(unique([x for x in xs if x > 10])));
```

Output:

```output
[12, 25, 30]
```

## 13. Dictionaries

A dictionary (map) associates string keys with values. It is Sydra's
record type, JSON object type, and fast lookup structure in one.

### 13.1 Basics

```sydra
var p = {"name": "Ayesha", "city": "Dhaka", "age": 26};
print(p["name"], p.city, p.len);
p["age"] = 27;
p["university"] = "BUBT";
print(p);
print(p.keys());
print(p.values());
print(p.items());
```

Output:

```output
Ayesha Dhaka 3
{age: 27, city: Dhaka, name: Ayesha, university: BUBT}
[name, city, age, university]
[Ayesha, Dhaka, 27, BUBT]
[[name, Ayesha], [city, Dhaka], [age, 27], [university, BUBT]]
```

Read with `p["name"]` or dot access `p.name`; both are the same lookup.
Display prints keys sorted, values unquoted. Keys are strings: a literal
`{name: "Sajid"}` has the literal key `"name"`, while `{(key): value}`
uses a variable's value as the key.

```sydra
var field = "city";
var p = {(field): "Dinajpur", "name": "Sajid"};
print(p);
print(p["city"]);
```

Output:

```output
{city: Dinajpur, name: Sajid}
Dinajpur
```

### 13.2 Safe reading and updating

Reading a missing key with brackets or dot is an error. `get` returns a
default instead. `has`/`containsKey` tests presence. `setdefault`
inserts only when absent. `update` merges another dict in place.
`remove`/`pop` deletes and returns the value, or null when absent.

```sydra
var p = {"name": "Ayesha", "age": 26};
print(p.get("city", "unknown"));
print(p.has("name"), p.containsKey("city"));
print(p.setdefault("city", "Dhaka"));
print(p.setdefault("city", "Dinajpur"));
p.update({"age": 27, "score": 95});
print(p);
print(p.remove("score"));
print(p.remove("score"));
print(p);
```

Output:

```output
unknown
true false
Dhaka
Dhaka
{age: 27, city: Dhaka, name: Ayesha, score: 95}
95
null
{age: 27, city: Dhaka, name: Ayesha}
```

```sydra
var p = {"name": "Ayesha"};
print(p["city"]);
```

**Deliberately wrong.** A missing key is an error, not null. Use `get` when absence is normal:

Actual error: `Sydra error: 'city'`

### 13.3 Spread and destructuring

```sydra
var base = {"name": "Sajid", "city": "Dinajpur"};
var full = {...base, "age": 26};
print(full);
var {name, age, ...rest} = full;
print(name, age, rest);
var merged = {...base, "city": "Dhaka"};
print(merged);
```

Output:

```output
{age: 26, city: Dinajpur, name: Sajid}
Sajid 26 {city: Dinajpur}
{city: Dhaka, name: Sajid}
```

Spread copies shallowly, like lists. Later keys win in a spread, which
makes `{...defaults, ...overrides}` the configuration pattern.

JavaScript's `Object` helpers exist too:

```sydra
var p = {"name": "Ayesha", "age": 26};
print(Object.keys(p));
print(Object.values(p));
print(Object.entries(p));
var q = Object.assign({}, p, {"city": "Dhaka"});
print(q);
```

Output:

```output
[name, age]
[Ayesha, 26]
[[name, Ayesha], [age, 26]]
{age: 26, city: Dhaka, name: Ayesha}
```

### 13.4 Dicts as records, lists of dicts

The most common real-world shape is a list of dicts: rows of a table
before you reach for SydraPandas (Chapter 20).

```sydra
var students = [
    {"name": "Ayesha", "score": 95},
    {"name": "Rahim", "score": 82},
    {"name": "Fatema", "score": 64},
];
for (var s in students) {
    print(s["name"], s["score"] >= 70 ? "pass" : "fail");
}
print([s["name"] for s in students if s["score"] >= 80]);
print(sum([s["score"] for s in students]) / students.len);
```

Output:

```output
Ayesha pass
Rahim pass
Fatema fail
[Ayesha, Rahim]
80.3333333333333
```

### 13.5 Deleting

`del` removes a dict key, a list index, or a variable binding:

```sydra
var p = {"a": 1, "b": 2};
del p["a"];
print(p);
var xs = [1, 2, 3];
del xs[0];
print(xs);
```

Output:

```output
{b: 2}
[2, 3]
```

**Exercise 13.1.** Build a dict for a book with title, author and pages.
Print the title with dot access, add a year, then print all keys.

**Answer.**

```sydra
var book = {"title": "Sydra", "author": "Md. Sajedur Rahman", "pages": 80};
print(book.title);
book["year"] = 2026;
print(book.keys());
```

Output:

```output
Sydra
[title, author, pages, year]
```

## 14. Classes and object-oriented programming

Classes bundle data (fields) with behaviour (methods). Sydra's class
system follows Dart: typed fields, `extends` inheritance, getters and
setters, static members, enums, and `toString`.

### 14.1 Defining and using a class

```sydra
class Person {
    String name;
    String city;
    int age;
    String introduce() {
        return "Assalamu Alaikum, I am ${name} from ${city}, age ${age}";
    }
}
var sajid = Person("Sajid", "Dinajpur", 26);
print(sajid.introduce());
print(sajid.name, sajid.age);
sajid.age = 27;
print(sajid.age);
```

Output:

```output
Assalamu Alaikum, I am Sajid from Dinajpur, age 26
Sajid 26
27
```

The default constructor takes the fields in declaration order. Inside a
method, field names are directly in scope (Dart style); `this.name` also
works and is clearer when a parameter shadows a field. Field assignment
inside a method persists on the object.

### 14.2 Explicit constructors

Write a constructor when construction needs logic or validation. Dart's
`this.field` parameter form assigns directly:

```sydra
class Counter {
    int value;
    Counter(this.value) { }
    void inc() { value = value + 1; }
    String toString() { return "Counter(${value})"; }
}
var c = Counter(41);
c.inc();
print(c);
print(c.value);
```

Output:

```output
Counter(42)
42
```

```sydra
class Account {
    String owner;
    double balance;
    Account(String owner, double balance) {
        this.owner = owner;
        this.balance = balance;
    }
    void deposit(double amount) { balance = balance + amount; }
}
var acc = Account("Ayesha", 1000);
acc.deposit(250);
print(acc.owner, acc.balance);
```

Output:

```output
Ayesha 1250
```

Named constructors such as Dart's `Point.zero()` are not supported in
0.1.0. Use a static factory method instead:

```sydra
class Point {
    int x;
    int y;
    Point(this.x, this.y) { }
    static Point origin() { return Point(0, 0); }
    String toString() { return "(${x}, ${y})"; }
}
print(Point.origin());
print(Point(3, 4));
```

Output:

```output
(0, 0)
(3, 4)
```

### 14.3 Inheritance

`extends` gives single inheritance, and chains of it give multilevel and
hierarchical inheritance. A subclass inherits fields and methods, may
override methods, and calls the parent version with `super`:

```sydra
class Animal {
    String name;
    String speak() { return "${name} makes a sound"; }
    String describe() { return "Animal: ${speak()}"; }
}
class Dog extends Animal {
    String speak() { return "${name} says woof"; }
}
class Puppy extends Dog {
    String speak() { return "${name} says yap"; }
}
print(Dog("Rex").describe());
print(Puppy("Bolt").describe());
print(Animal("Generic").speak());
```

Output:

```output
Animal: Rex says woof
Animal: Bolt says yap
Generic makes a sound
```

```sydra
class Shape {
    String label() { return "shape"; }
}
class Circle extends Shape {
    String label() { return super.label() + ": circle"; }
}
print(Circle().label());
```

Output:

```output
shape: circle
```

Constructors chain through fields: a subclass constructor takes inherited
fields first, then its own, when using the default constructor:

```sydra
class Person {
    String name;
    int age;
    String introduce() { return "I am ${name}, age ${age}"; }
}
class Student extends Person {
    String university;
}
var s = Student("Sajid", 26, "BUBT");
print(s.introduce());
print(s.university);
```

Output:

```output
I am Sajid, age 26
BUBT
```

**Multiple inheritance works**, interpreted and compiled:
`class Duck extends Flyer, Swimmer { }` inherits methods and field
defaults from both parents. Method search order (MRO) is C3, like
Python: the class itself, then parents left to right, with shared
ancestors once at the end. When both parents define the same method,
the left parent wins. In a diamond (B and C both extend A, D extends
B and C), `super` walks D, B, C, A — each exactly once (cooperative
super).

```sydra
class Flyer {
    String wing = "wing";
    String fly() { return "fly"; }
    String move() { return "fly-move"; }
}
class Swimmer {
    String fin = "fin";
    String swim() { return "swim"; }
    String move() { return "swim-move"; }
}
class Duck extends Flyer, Swimmer {
    String name = "Daffy";
}
var d = Duck();
print(d.fly());
print(d.swim());
print(d.move());
print(d.wing);
print(d.fin);
print(d.name);
print(d is Flyer);
print(d is Swimmer);
class A {
    int aField = 1;
    String who() { return "A"; }
}
class B extends A {
    int bField = 2;
    String who() { return "B>" + super.who(); }
}
class C extends A {
    int cField = 3;
    String who() { return "C>" + super.who(); }
}
class D extends B, C {
    int dField = 4;
    String who() { return "D>" + super.who(); }
}
var obj = D();
print(obj.who());
print(obj.aField + obj.bField + obj.cField + obj.dField);
print(obj is A);
```

Output:

```output
fly
swim
fly-move
wing
fin
Daffy
true
true
D>B>C>A
10
true
```

Single, multilevel and hierarchical inheritance also work, of course.
Composition is still often the better design when one class merely
*uses* another; use multiple inheritance when the class genuinely *is*
both parents.

`implements`, `abstract` classes and `interface` declarations are accepted
syntax, and a class may declare that it implements an interface, but
conformance is not enforced in 0.1.0. Treat them as documentation until
enforcement lands.

### 14.4 Getters, setters and static members

```sydra
class Temperature {
    double celsius;
    Temperature(this.celsius) { }
    double get fahrenheit { return celsius * 9 / 5 + 32; }
    set fahrenheit(double f) { celsius = (f - 32) * 5 / 9; }
}
var t = Temperature(100);
print(t.fahrenheit);
t.fahrenheit = 32;
print(t.celsius);
```

Output:

```output
212
0
```

```sydra
class Counter {
    static int made = 0;
    int value;
    Counter(this.value) { Counter.made += 1; }
    static String describe() { return "counters made: ${Counter.made}"; }
}
var a = Counter(1);
var b = Counter(2);
print(Counter.made);
print(Counter.describe());
print(a.value, b.value);
```

Output:

```output
2
counters made: 2
1 2
```

Static fields belong to the class, shared by all instances. Static
methods are called on the class. Getters and setters make computed or
validated properties look like fields at the call site.

### 14.5 toString and printing objects

Define `toString()` to control how an object prints and interpolates.
Without it, an object prints in a default form. With it, logs and
templates read properly, as the `Counter` and `Point` examples showed.

### 14.6 Enums

An enum is a fixed set of named values. Values print as `Color.red`, and
`Color.values` lists them all. Enums pair naturally with `switch`:

```sydra
enum Color { red, green, blue }
print(Color.red);
print(Color.values);
function describe(Color c) {
    switch (c) {
        case Color.red: return "warm";
        case Color.green: return "fresh";
        default: return "cool";
    }
}
print(describe(Color.red), describe(Color.blue));
```

Output:

```output
Color.red
[Color.red, Color.green, Color.blue]
warm cool
```

Enum values do not expose `.name` or `.index` in 0.1.0; compare them
directly and switch on them.

### 14.7 A complete small class

A bank-account style class with validation, showing fields, constructor,
methods, a getter, and error handling together:

```sydra
class Account {
    String owner;
    double balance;
    Account(this.owner, this.balance) { }
    void deposit(double amount) {
        if (amount <= 0) { throw "deposit must be positive"; }
        balance = balance + amount;
    }
    bool withdraw(double amount) {
        if (amount > balance) { return false; }
        balance = balance - amount;
        return true;
    }
    String toString() { return "${owner}: ${balance}"; }
}
var acc = Account("Ayesha", 1000);
acc.deposit(500);
print(acc);
print(acc.withdraw(2000));
print(acc.withdraw(300));
print(acc);
try { acc.deposit(-5); } catch (e) { print("rejected:", e); }
```

Output:

```output
Ayesha: 1500
false
true
Ayesha: 1200
rejected: deposit must be positive
```

**Exercise 14.1.** Write a `Book` class with `title` and `pages`, a method
`isLong()` returning whether pages exceed 300, and test two books.

**Answer.**

```sydra
class Book {
    String title;
    int pages;
    bool isLong() { return pages > 300; }
}
print(Book("Sydra", 80).isLong());
print(Book("Encyclopedia", 900).isLong());
```

Output:

```output
false
true
```

## 15. Errors and error handling

Programs fail: files are missing, input is malformed, a divisor is zero.
Sydra's job is to fail cleanly, with a message that names the problem,
and to give you `try`/`catch`/`finally` to recover where recovery makes
sense.

### 15.1 try, catch, finally

```sydra
try {
    print(1 / 0);
} catch (e) {
    print("caught:", e);
} finally {
    print("finally always runs");
}
print("program continues");
```

Output:

```output
caught: division by zero
finally always runs
program continues
```

Python spellings work too: `except` instead of `catch`, and `raise`
instead of `throw`. The caught value `e` is the error **message string**.
A written catch type is accepted but ignored in 0.1.0; there is one catch
for all errors, so inspect the message or structure your code so each
`try` guards one kind of failure.

### 15.2 Throwing your own errors

`throw` raises any value: a string message, or a dict with structured
detail. Uncaught, it prints as `Sydra error: value` and exits non-zero.

```sydra
function withdraw(balance, amount) {
    if (amount > balance) {
        throw {"code": "insufficient", "balance": balance};
    }
    return balance - amount;
}
try {
    print(withdraw(100, 250));
} catch (e) {
    print("failed:", e.code, "balance was", e.balance);
}
print(withdraw(100, 40));
```

Output:

```output
failed: insufficient balance was 100
60
```

### 15.3 What errors look like

Uncaught errors print one line to stderr, `Sydra error: message`, and the
exit code is 1. Compile failures print `Sydra compile error: message`.
There is never a Python traceback. Representative messages, all real:

| Situation | Message |
|---|---|
| Undefined variable | `'x' is not defined` |
| Division by zero | `division by zero` |
| List index too large | `list index out of range` |
| Missing dict key | `'city'` (the key itself) |
| Reassign const | `cannot reassign const 'pi'` |
| Null into non-nullable | `'name' cannot be null (null safety)` |
| Wrong declared type | `'age' is int, but got str: 'old'` |
| Field of null | `cannot read 'name' of null (use ?. for null-safe access)` |
| Unknown named argument | `unknown named argument 'punct'` |
| Missing argument | `missing required argument 'name'` |
| Module not found | `module 'x' not found. Try: sydra pkg install x` |
| Syntax error | `Expected ), got '42' (line 1)` |
| Deep recursion | `maximum recursion depth exceeded` |
| Failed assert | your message, or `assertion failed` |

Chapter 28 turns this into a debugging method. The habit that matters:
when Sydra reports an error, believe the message. It was written to be
believed.

### 15.4 Recovering well

Catch narrowly, recover meaningfully, and let programming errors crash
loudly during development. The pattern below parses user input with a
fallback instead of dying:

```sydra
function parseScore(text) {
    var value = toInt(text);
    if (value == null) { return 0; }
    if (value < 0 || value > 100) { throw "score out of range: ${value}"; }
    return value;
}
for (var t in ["95", "abc", "140", "70"]) {
    try {
        print(t, "->", parseScore(t));
    } catch (e) {
        print(t, "-> rejected:", e);
    }
}
```

Output:

```output
95 -> 95
abc -> 0
140 -> rejected: score out of range: 140
70 -> 70
```

Note `toInt("abc")` returns `null` rather than throwing, which is why the
null check comes first. Conversion built-ins are covered in Chapter 16.

**Common mistake: catching everything and continuing silently.** An empty
catch block hides bugs until they are expensive. At minimum, print the
message while developing.

**Exercise 15.1.** Write a function `safeDivide(a, b)` that returns the
quotient, or `null` when `b` is zero, using try/catch.

**Answer.**

```sydra
function safeDivide(a, b) {
    try {
        return a / b;
    } catch (e) {
        return null;
    }
}
print(safeDivide(10, 4));
print(safeDivide(10, 0));
```

Output:

```output
2.5
null
```

## 16. Built-in functions: complete reference

Built-ins need no import. This chapter is the complete list for 0.1.0,
grouped, with verified examples. If a function is not listed here or in
Chapter 17, it does not exist yet; Sydra will tell you it is not defined.

### 16.1 Output and input

| Built-in | Does |
|---|---|
| `print(...)` | Print values separated by spaces, then a newline |
| `console.log(...)` | Same as print |
| `console.error(...)`, `console.warn(...)` | Same output path in 0.1.0 |
| `input(prompt)` | Read a line as a string |

### 16.2 Collections

| Built-in | Does |
|---|---|
| `len(x)` | Length of string, list or dict |
| `append(xs, x)` | Append in place, returns null |
| `range(...)` | Integer list: stop, or start/stop, or start/stop/step |
| `sum(xs)` | Sum of numbers |
| `sorted(xs)` | New sorted list |
| `reversed(xs)` | New reversed list |
| `enumerate(xs)` | List of `[index, value]` pairs |
| `zip(a, b, ...)` | List of tuples-as-lists, shortest wins |
| `map(fn, xs)` | Transform each element |
| `filter(fn, xs)` | Keep matching elements |
| `all(xs)`, `any(xs)` | Every / at least one is true |
| `unique(xs)` | Deduplicated list, order preserved |

```sydra
var scores = [80, 95, 60, 70];
print(len(scores), sum(scores), sorted(scores));
print(reversed(scores));
print(enumerate(["a", "b"]));
print(zip(["Ayesha", "Rahim"], [95, 82]));
print(all([true, true]), any([false, true]));
print(unique([1, 1, 2, 3, 3]));
for (var pair in enumerate(scores)) {
    print(pair[0], pair[1]);
}
```

Output:

```output
4 305 [60, 70, 80, 95]
[70, 60, 95, 80]
[[0, a], [1, b]]
[[Ayesha, 95], [Rahim, 82]]
true true
[1, 2, 3]
0 80
1 95
2 60
3 70
```

### 16.3 Mathematics

Bare maths built-ins: `sqrt`, `exp`, `sin`, `cos`, `tan`, `asin`, `acos`,
`atan`, `atan2`, `log` (natural, or with base), `log10`, `log2`, `abs`,
`min`, `max`, `floor`, `ceil`, `round`, `pow`. Angles are radians.
`min`/`max` accept either several arguments or one list. `round` interpreted follows Python banker's rounding:
`round(2.5)` is `2`, `round(3.5)` is `4`. Compiled `round` follows C:
half away from zero. Know which mode you are in at exact halves.

```sydra
print(sqrt(144), floor(3.7), ceil(3.2), pow(2, 10));
print(abs(-7), min(4, 9, 2), max([4, 9, 2]));
print(round(2.5), round(3.5), round(3.14159));
print(log(100, 10), log10(1000), log2(1024));
print(sin(0), cos(0));
```

Output:

```output
12 3 4 1024
7 2 9
2 4 3
2 3 10
0 1
```

The JavaScript `Math` object mirrors these with constants:

```sydra
print(Math.sqrt(25));
print(Math.floor(3.7), Math.ceil(3.2), Math.abs(-5));
print(Math.min(4, 9, 2), Math.max(4, 9, 2));
print(f"{Math.PI:.5f}", f"{Math.E:.5f}");
```

Output:

```output
5
3 4 5
2 9
3.14159 2.71828
```

`Math` members: `PI`, `E`, `sqrt`, `exp`, `floor`, `ceil`, `round`, `abs`,
`pow`, `sin`, `cos`, `tan`, `log`, `log10`, `min`, `max`, `random`
(returns a double in [0, 1)). Named arguments to built-ins are not
accepted; pass positionally.

### 16.4 Conversion

| Built-in | Does |
|---|---|
| `int(x)`, `float(x)` / `double(x)` | Convert to number; bad text throws |
| `str(x)` / `string(x)`, `toString(x)` | Sydra display text |
| `bool(x)` | Boolean conversion |
| `list(x)` | List from a collection; dict gives its keys |
| `dict(x)` | Dict conversion |
| `toInt(x)`, `toDouble(x)` | Convert; bad text gives `null` |
| `parseInt(x)`, `parseDouble(x)` | Same forgiving parse |
| `typeOf(x)` | Type name string |
| `isinstance(x, "int")` | Type test |
| `chr(n)`, `ord(s)` | Unicode code point conversion |

The forgiving parsers are the right tool for user input: `null` means
"not a number", and you decide what happens next.

```sydra
print(int("42"), float("3.5"), str(42), bool(1), bool(0));
print(toInt("42"), toInt("abc"), toDouble("2.5"), parseInt("7x"));
print(list({"a": 1, "b": 2}));
print(typeOf(42), toString([1, 2]));
print(chr(65), ord("A"));
```

Output:

```output
42 3.5 42 true false
42 null 2.5 null
[a, b]
int [1, 2]
A 65
```

### 16.5 Time and random (bare forms)

`time()` returns seconds since the epoch as a double. `now()` returns
milliseconds as an integer. `sleep(ms)` pauses. `random(a, b)` returns a
double between a and b; `randint(a, b)` an integer including both ends;
`choice(xs)` a random element; `shuffle(xs)` shuffles in place and
returns the list. Random output differs every run, so this book shows
shapes, not fixed values, for these:

```sydra
var xs = [1, 2, 3, 4, 5];
shuffle(xs);
print(xs.len, sorted(xs));
print(choice([10]) );
print(randint(5, 5));
```

Output:

```output
5 [1, 2, 3, 4, 5]
10
5
```

For reproducible randomness in tests and simulations, import the `random`
library and seed it (Chapter 17).

### 16.6 Files (bare forms)

`readFile(path)`, `writeFile(path, text)`, `appendFile(path, text)` and
`fileExists(path)` are built in. Chapter 23 covers them fully, including
safe-mode confinement.

### 16.7 JSON and Object (bare forms)

`JSON.stringify(value)` and `JSON.parse(text)` work without import, as do
`Object.keys/values/entries/assign` (`Object.freeze` exists but is a
no-op in 0.1.0; it does not freeze anything). `Array.isArray(x)` and
`Array.isArray(x)` completes the JavaScript-flavoured objects.
Chapter 22 goes deep on JSON.

```sydra
print(JSON.stringify({"city": "Dinajpur", "score": 95}));
var data = JSON.parse("{\"city\": \"Dhaka\", \"score\": 80}");
print(data["city"], data["score"]);
print(Array.isArray([1, 2]), Array.isArray("no"));
```

Output:

```output
{"city": "Dinajpur", "score": 95}
Dhaka 80
true false
```

**Exercise 16.1.** Using built-ins only, print the largest, smallest and
average of `[12, 45, 7, 89, 34]`.

**Answer.**

```sydra
var xs = [12, 45, 7, 89, 34];
print(max(xs), min(xs), sum(xs) / xs.len);
```

Output:

```output
89 7 37.4
```

## 17. Built-in libraries: no install needed

Like Python, Sydra's standard libraries import directly. Nothing to
download, and these eleven are also the safe-mode allowlist
(Chapter 27): `math`, `random`, `time`, `json`, `statistics`, `datetime`,
`collections`, `itertools`, `string`, `decimal`, `fractions`.

Import forms: `import math;`, `import math as m;`, and
`from math import sqrt;` all work.

```sydra
import math;
import math as m;
from math import sqrt;
print(math.sqrt(144), m.floor(3.7), sqrt(81));
print(f"{math.pi:.5f}", f"{math.e:.5f}");
print(math.gcd(48, 36));
```

Output:

```output
12 3 9
3.14159 2.71828
12
```

### 17.1 math

The full Python `math` module: constants `pi`, `e`, `tau`, `inf`, `nan`;
roots and powers; logarithms; trigonometry in radians; `gcd`, `lcm`,
`factorial`, `comb`, `perm`; `floor`, `ceil`, `trunc`; `isnan`, `isinf`.

```sydra
import math;
print(math.factorial(10));
print(math.comb(10, 3), math.perm(10, 3));
print(math.hypot(3, 4));
print(math.degrees(math.pi), math.radians(180));
```

Output:

```output
3628800
120 720
5
180 3.14159265358979
```

### 17.2 random, seeded

Seed the generator for reproducible sequences. Seeded output below is
exact and repeatable, which is why tests and simulations seed:

```sydra
import random;
random.seed(42);
print(random.randint(1, 100));
print(random.randint(1, 100));
print(random.choice(["aam", "lychee", "kola"]));
var xs = [1, 2, 3, 4, 5];
random.shuffle(xs);
print(xs);
```

Output:

```output
82
15
aam
[4, 5, 1, 2, 3]
```

Also available: `random.random()`, `random.uniform(a, b)`,
`random.sample(xs, k)`, `random.gauss(mu, sigma)`. Without a seed, each
run differs, as it should for games and sampling.

### 17.3 statistics

Mean, median, mode, variance and standard deviation without writing the
formulas, and without the off-by-one errors:

```sydra
import statistics;
var scores = [80, 95, 60, 70, 95];
print(statistics.mean(scores));
print(statistics.median(scores));
print(statistics.mode(scores));
print(f"{statistics.stdev(scores):.2f}");
print(statistics.pstdev(scores));
```

Output:

```output
80
80
95
15.41
13.7840487520902
```

`stdev` is the sample standard deviation; `pstdev` is the population one.
Choosing wrongly is a statistics error, not a Sydra error, so know which
your data needs.

### 17.4 datetime and time

```sydra
import datetime;
var day = datetime.date(2026, 12, 26);
print(day);
print(day.year, day.month, day.day);
var later = day + datetime.timedelta(days=10);
print(later);
print(datetime.datetime(2026, 12, 26, 22, 30).strftime("%Y-%m-%d %H:%M"));
```

Output:

```output
2026-12-26
2026 12 26
2027-01-05
2026-12-26 22:30
```

```sydra
import time;
var start = time.time();
var total = 0;
for (var i in range(100000)) { total += i; }
print(total);
print(time.time() >= start);
```

Output:

```output
4999950000
true
```

Timing values vary by machine; the book never prints a raw duration as if
it were a fact about your computer. Measure on your own hardware.

### 17.5 collections and itertools

```sydra
import collections;
var counts = collections.Counter(["aam", "kola", "aam", "lychee", "aam"]);
print(counts["aam"], counts["kola"]);
print(counts.most_common(2));
```

Output:

```output
3 1
[('aam', 3), ('kola', 1)]
```

```sydra
import itertools;
print(list(itertools.combinations([1, 2, 3], 2)));
print(list(itertools.permutations([1, 2, 3], 2)));
print(list(itertools.chain([1, 2], [3, 4])));
print(list(itertools.islice(itertools.count(10), 4)));
```

Output:

```output
[(1, 2), (1, 3), (2, 3)]
[(1, 2), (1, 3), (2, 1), (2, 3), (3, 1), (3, 2)]
[1, 2, 3, 4]
[10, 11, 12, 13]
```

`Counter` is the word-frequency tool. `itertools` generates combinations,
permutations, chains and infinite counters lazily; wrap in `list(...)`
for small results, and never list an infinite iterator.

### 17.6 string, decimal, fractions

```sydra
import string;
print(string.ascii_lowercase);
print(string.digits);
print(string.punctuation.len > 0);
```

Output:

```output
abcdefghijklmnopqrstuvwxyz
0123456789
true
```

```sydra
import decimal;
var price = decimal.Decimal("0.1") + decimal.Decimal("0.2");
print(price);
print(decimal.Decimal("19.99") * 3);
import fractions;
var half = fractions.Fraction(1, 2);
var third = fractions.Fraction(1, 3);
print(half + third);
print(fractions.Fraction(22, 7));
```

Output:

```output
0.3
59.97
5/6
22/7
```

`Decimal` from strings is exact decimal arithmetic: `0.1 + 0.2` is `0.3`,
which doubles cannot promise. Use it for money. `Fraction` keeps rational
numbers exact. Both are Python standard library modules reached through
Sydra's import system, which is the subject of the next chapter.

### 17.7 json (library form)

`import json;` gives Python-style `json.dumps` and `json.loads`. The bare
`JSON` object gives JavaScript-style names. SydraJSON, the downloadable
package, is a third option that also works compiled. Chapter 22 compares
all three honestly.

```sydra
import json;
print(json.dumps({"city": "Dhaka", "score": 95}));
var data = json.loads("{\"city\": \"Dinajpur\"}");
print(data["city"]);
```

Output:

```output
{"city": "Dhaka", "score": 95}
Dinajpur
```

**Exercise 17.1.** Import `statistics` and print the mean and median of
`[10, 20, 30, 40, 100]`. Notice how they differ, and why.

**Answer.**

```sydra
import statistics;
var xs = [10, 20, 30, 40, 100];
print(statistics.mean(xs), statistics.median(xs));
```

Output:

```output
40 30
```

## 18. Modules and imports

A module is a file of definitions other files can import. Sydra has three
kinds of import, and knowing which kind you are using explains every
import behaviour, including the limits.

| Kind | Example | Where it comes from |
|---|---|---|
| Built-in library | `import math;` | Standard library, no download |
| Sydra package | `import sydrapandas as pd;` | Bundled or `sydra add` download |
| Your module | `import helpers;` | `helpers.syd` next to your program |
| Python ecosystem | `import numpy;` | Python packages installed on the machine |

### 18.1 Your own modules

Put `helpers.syd` beside your program. Definitions in it become available
through the module name. This example creates both files; in a real
project they sit in your project folder.

```sydra
import helpers;
print(helpers.twice(21));
print(helpers.greeting);
```

Output:

```output
42
Assalamu Alaikum from helpers
```

From-imports pull single names in. Aliases shorten long names. Circular
imports are detected and reported as `circular import of 'x'` instead of
hanging.

```sydra
from helpers import twice;
import helpers as h;
print(twice(10), h.twice(11));
```

Output:

```output
20 22
```

Import search order, simplified: your program's folder, the bundled
packages folder, installed packages in `~/.sydra/packages/`, then Python
modules. A missing module error tells you the package command to try:
`module 'x' not found. Try: sydra pkg install x`.

### 18.2 The Python ecosystem, honestly

In **interpreted** mode, `import` can use Python libraries installed on
the machine. Installed Python libraries import by their Python names, with two
deliberate exceptions: `pandas` and `numpy` are refused in favour of
the exact Sydra package names `sydrapandas` and `sydranumpy`, so those
names never silently mean the wrong library. This is deliberate: Sydra does not pretend
a young language can reimplement decades of scientific computing, so it
borrows Python's, openly.

Two honest consequences:

- **Compiled mode cannot do this.** Python-module imports are skipped
  with a warning when compiling; compiled programs cannot use the Python
  ecosystem. Sydra's own packages compile in (Chapter 26).
- **Safe mode blocks it.** Only the eleven allowlisted libraries, plus Sydra's own
  bundled packages, import in safe mode. `os`, `subprocess`, `pickle`, `socket` and the rest are
  refused (Chapter 27).

Normal interpreted mode is therefore **not a sandbox**: running a Sydra
program is exactly as trusting as running a Python program. Run only
code you trust, or use `--safe`.

### 18.3 Writing a module others can use

A good module: defines functions and classes, keeps top-level code to
constants and definitions (no prints on import), documents each public
name with a comment, and exposes a version string. Chapter 19 shows the
package shape built on these rules.

**Exercise 18.1.** Create `shapes.syd` with an `area(width, height)`
function and a `main.syd` that imports and uses it. The verified answer
below creates both files.

**Answer.**

```sydra
import shapes;
print(shapes.area(6, 7));
```

Output:

```output
42
```

## 19. Packages: sydra add

Built-in libraries need no install. **Packages** are separate: you
download them once, uv-style, from the free registry hosted on the Sydra
website, and then import them like Python libraries.

### 19.1 Commands

```sh
sydra add sydrapandas      # uv-style; also: sydra add sydranumpy sydrajson
sydra pkg list              # what is available
sydra pkg installed         # what is on this machine
sydra pkg install sydrapandas  # same install, pip-style spelling
sydra pkg remove sydrapandas  # uninstall
```

Package names are exact, uv-style: `sydra add sydrapandas`, then
`import sydrapandas as pd;`. The short Python names are refused with a
helpful error naming the Sydra package, so `import pandas` and
`import numpy` tell you to use `sydrapandas` / `sydranumpy` instead of
silently meaning something else. `import json` deliberately stays
Python's standard library; SydraJSON is `import sydrajson;`.

### 19.2 How installation stays safe

- Every download is verified against a **SHA-256 hash** in the registry
  index, and its size is checked. A corrupted or tampered download is
  rejected, not installed.
- Packages install to `~/.sydra/packages/`. Archive entries are checked
  against path traversal (zip-slip), and only `.syd` and `.md` files are
  extracted.
- Installing **never runs package code**. Downloading is inert; code runs
  only when your program imports it, which is your decision.
- The registry is plain static files on the website, so there is no
  account, no token, and nothing to leak.

Honest registry status: three packages so far, no version pinning, no
publishing by others yet, and no offline registry. `sydra add` ships in
the source download; the standalone Linux executable receives it in its
next rebuild, so on that build use the bundled packages directly.

### 19.3 Using an installed package

After `sydra add sydrapandas`, this is ordinary Sydra:

```sydra
import sydrapandas as pd;
var df = pd.DataFrame({"city": ["Dhaka", "Dinajpur"], "score": [80, 95]});
print(df[df["score"] > 85].show());
```

Output:

```output
   city      score
0  Dinajpur     95
```

The bundled copies in the source download mean this example also runs
before you install anything. Chapters 20 to 22 document the three
packages in full.

### 19.4 Authoring a package

A Sydra package is a folder containing one `.syd` module named after the
package, plus a README. The three official packages are the reference
shape: pure Sydra, no dependencies, works interpreted and compiled, with
a `__version__` string and tests that run in both modes.

```text
mypackage/
  mypackage.syd     the module: functions and classes
  README.md         what it does, API table, honest limits
```

Write the module so importing it has no side effects, keep the public API
small and named like the library you are echoing, and test interpreted
and compiled. Publishing to the registry by others is not open yet in
0.1.0; until it is, share packages as folders or zips, and users can drop
them into `~/.sydra/packages/` or beside their program. When publishing
opens, this chapter will describe it; the book does not document futures
as facts.

**Exercise 19.1.** Run `sydra pkg list` and `sydra pkg installed` on your
machine and compare. Then import one bundled package and print its
version.

**Answer.**

```sydra
import sydranumpy as np;
print(np.__version__);
```

Output:

```output
0.1.0
```

## 20. SydraPandas: tables, pandas style

SydraPandas is a pandas-style data library written in pure Sydra. If you
know pandas, you already know the API names. It works interpreted and
compiled, with no Python and no dependencies.

### 20.1 Creating a DataFrame

From a dict of columns, from a list of row dicts, or from a CSV file with
automatic type detection:

```sydra
import sydrapandas as pd;
var df = pd.DataFrame({
    "name": ["Ayesha", "Rahim", "Fatema", "Karim"],
    "city": ["Dhaka", "Dinajpur", "Dhaka", "Dinajpur"],
    "score": [95, 82, 64, 41],
    "age": [26, 30, 24, 35],
});
print(df.show());
print(df.shape);
print(df.columns);
print(df.dtypes);
```

Output:

```output
   name    city      score  age
0  Ayesha  Dhaka        95   26
1  Rahim   Dinajpur     82   30
2  Fatema  Dhaka        64   24
3  Karim   Dinajpur     41   35
[4, 4]
[name, city, score, age]
{age: int64, city: object, name: object, score: int64}
```

```sydra
import sydrapandas as pd;
var df = pd.DataFrame([
    {"name": "Ayesha", "score": 95},
    {"name": "Rahim", "score": 82},
]);
print(df.show());
print(df.head(1).show());
print(df.tail(1).show());
```

Output:

```output
   name    score
0  Ayesha     95
1  Rahim      82
   name    score
0  Ayesha     95
   name   score
0  Rahim     82
```

`print(df.show())` prints the aligned table. Plain `print(df)` prints the
object, not the table: the first honest deviation from pandas, and the
one every new user meets. Always `.show()`.

### 20.2 Reading CSV

`read_csv` detects numbers automatically. This example writes its own CSV
first so it runs anywhere; in real work the file is your data.

```sydra
import sydrapandas as pd;
writeFile("students.csv", "name,city,score\nAyesha,Dhaka,95\nRahim,Dinajpur,82\nFatema,Dhaka,64\n");
var df = pd.read_csv("students.csv");
print(df.show());
print(df.describe().show());
```

Output:

```output
   name    city      score
0  Ayesha  Dhaka        95
1  Rahim   Dinajpur     82
2  Fatema  Dhaka        64
   stat   score           
0  count                 3
1  mean   80.3333333333333
2  std    15.5670592384475
3  min                  64
4  25%                  73
5  50%                  82
6  75%                88.5
7  max                  95
```

`describe()` summarises numeric columns: count, mean, standard deviation,
minimum, quartiles and maximum. Its first column is named `stat`, where
pandas uses the index: another stated deviation.

### 20.3 Selecting and filtering

A column by name gives a Series. A list of names gives a smaller
DataFrame. A boolean mask filters rows, exactly like pandas:

```sydra
import sydrapandas as pd;
var df = pd.DataFrame({
    "name": ["Ayesha", "Rahim", "Fatema", "Karim"],
    "city": ["Dhaka", "Dinajpur", "Dhaka", "Dinajpur"],
    "score": [95, 82, 64, 41],
});
print(df["score"].toList());
print(df[["name", "score"]].show());
print(df[df["score"] > 80].show());
print(df.where("city", "==", "Dhaka").show());
print(df.filter(row => row["score"] >= 64).show());
```

Output:

```output
[95, 82, 64, 41]
   name    score
0  Ayesha     95
1  Rahim      82
2  Fatema     64
3  Karim      41
   name    city      score
0  Ayesha  Dhaka        95
1  Rahim   Dinajpur     82
   name    city   score
0  Ayesha  Dhaka     95
1  Fatema  Dhaka     64
   name    city      score
0  Ayesha  Dhaka        95
1  Rahim   Dinajpur     82
2  Fatema  Dhaka        64
```

Positional and label selection: `iloc` by position, `loc` by label. Both
return a Series of row values in 0.1.0:

```sydra
import sydrapandas as pd;
var df = pd.DataFrame({"name": ["Ayesha", "Rahim"], "score": [95, 82]});
print(df.iloc[0].toList());
print(df.loc[1].toList());
print(df.select(["name"]).show());
print(df.drop(["score"]).show());
print(df.rename({"score": "marks"}).show());
```

Output:

```output
[Ayesha, 95]
[Rahim, 82]
   name  
0  Ayesha
1  Rahim 
   name  
0  Ayesha
1  Rahim 
   name    marks
0  Ayesha     95
1  Rahim      82
```

### 20.4 Grouping and aggregation

`groupby` splits by a column and aggregates the rest: `sum`, `mean`,
`count`, `min`, `max`, `std`, `median`, or a chosen aggregation per
column with `agg`. Group order is first-seen order, where pandas sorts
groups by default: stated, so your output never surprises you twice.

```sydra
import sydrapandas as pd;
var df = pd.DataFrame({
    "city": ["Dhaka", "Dinajpur", "Dhaka", "Dinajpur"],
    "score": [80, 95, 60, 70],
});
print(df.groupby("city").mean().show());
print(df.groupby("city").sum().show());
print(df.groupby("city").count().show());
print(df.value_counts("city").show());
```

Output:

```output
   city      score
0  Dhaka        70
1  Dinajpur   82.5
   city      score
0  Dhaka       140
1  Dinajpur    165
   city      score
0  Dhaka         2
1  Dinajpur      2
   value     count
0  Dhaka         2
1  Dinajpur      2
```

`value_counts` returns a DataFrame with `value` and `count` columns,
where pandas returns a Series: stated deviation, arguably clearer.

### 20.5 Transforming

Sorting takes the direction as a positional boolean (`false` for
descending), where pandas uses a keyword. `assign` adds a column,
`df["new"] = [...]` sets one, `map` transforms elementwise, `apply`
transforms rows or columns, `pipe` chains whole-frame functions. Every
operation returns a new DataFrame; the original is unchanged.

```sydra
import sydrapandas as pd;
var df = pd.DataFrame({
    "name": ["Ayesha", "Rahim", "Fatema"],
    "score": [95, 82, 64],
});
print(df.sort_values("score", false).show());
var withBonus = df.assign("bonus", [5, 5, 5]);
print(withBonus.show());
print(df["score"].map(x => x * 2).toList());
print(df.pipe(d => d.sort_values("score", true)).show());
print(df.show());
```

Output:

```output
   name    score
0  Ayesha     95
1  Rahim      82
2  Fatema     64
   name    score  bonus
0  Ayesha     95      5
1  Rahim      82      5
2  Fatema     64      5
[190, 164, 128]
   name    score
0  Fatema     64
1  Rahim      82
2  Ayesha     95
   name    score
0  Ayesha     95
1  Rahim      82
2  Fatema     64
```

### 20.6 Missing data

`dropna` removes rows with missing values; `fillna` replaces them, with a
single value or per-column values:

```sydra
import sydrapandas as pd;
var df = pd.DataFrame({
    "name": ["Ayesha", "Rahim", "Fatema"],
    "score": [95, null, 64],
});
print(df.dropna().show());
print(df.fillna(0).show());
print(df["score"].dropna().toList());
```

Output:

```output
   name    score
0  Ayesha     95
1  Fatema     64
   name    score
0  Ayesha     95
1  Rahim       0
2  Fatema     64
[95, 64]
```

### 20.7 Combining frames

`merge` joins on a key column, inner by default or `"left"` to keep all
left rows. `concat` stacks frames:

```sydra
import sydrapandas as pd;
var students = pd.DataFrame({"name": ["Ayesha", "Rahim"], "city": ["Dhaka", "Dinajpur"]});
var scores = pd.DataFrame({"name": ["Ayesha", "Rahim"], "score": [95, 82]});
print(students.merge(scores, "name").show());
var more = pd.DataFrame({"name": ["Fatema"], "city": ["Dhaka"]});
print(pd.concat([students, more]).show());
```

Output:

```output
   name    city      score
0  Ayesha  Dhaka        95
1  Rahim   Dinajpur     82
   name    city    
0  Ayesha  Dhaka   
1  Rahim   Dinajpur
2  Fatema  Dhaka   
```

### 20.8 Series

A Series is one column with its own API: statistics, `unique`,
`nunique`, `value_counts`, `sort_values`, `dropna`, `fillna`, `map`,
`apply`, `filter`, `toList`, `show`, and elementwise operators including
comparisons that produce boolean masks:

```sydra
import sydrapandas as pd;
var s = pd.Series("score", [80, 95, 60, 70, 95]);
print(s.sum(), s.mean(), s.min(), s.max(), s.median());
print(s.unique(), s.nunique());
print((s + 5).toList());
print((s > 70).toList());
print(s.sort_values(true).toList());
print(s.value_counts().show());
```

Output:

```output
400 80 60 95 80
[80, 95, 60, 70] 4
[85, 100, 65, 75, 100]
[true, true, false, false, true]
[60, 70, 80, 95, 95]
   value  count
0     95      2
1     80      1
2     60      1
3     70      1
```

### 20.9 Writing CSV and converting out

`to_csv(path)` writes the frame. `to_dict()` and `to_records()` convert
back to plain Sydra values for the rest of your program:

```sydra
import sydrapandas as pd;
var df = pd.DataFrame({"name": ["Ayesha"], "score": [95]});
df.to_csv("out.csv");
print(readFile("out.csv"));
print(df.to_records());
print(df.empty, df.size, df.index);
```

Output:

```output
name,score
Ayesha,95

[{name: Ayesha, score: 95}]
false 2 [0]
```

### 20.10 Functional style

Method chaining with lambdas is first-class, and reads like the
JavaScript head of Sydra:

```sydra
import sydrapandas as pd;
var df = pd.DataFrame({
    "city": ["Dhaka", "Dinajpur", "Dhaka", "Dinajpur"],
    "score": [80, 95, 60, 70],
    "age": [26, 30, 24, 35],
});
var result = df
    .filter(row => row["age"] < 35)
    .groupby("city")
    .mean();
print(result.show());
```

Output:

```output
   city      score  age
0  Dhaka        70   25
1  Dinajpur     95   30
```

### 20.11 Honest deviations from pandas

- `print(df.show())` prints the table; `print(df)` prints the object.
- `describe()` has a `stat` column instead of an index.
- `value_counts()` returns a DataFrame, not a Series.
- `iloc[i]` and `loc[i]` return a Series of row values.
- `sort_values(by, ascending)` takes direction positionally.
- Group order is first-seen, not sorted.
- No MultiIndex, no datetime dtype, no plotting yet.

Within those lines, the API is the pandas API, tested against real
pandas on the same dataset in both interpreter and compiled mode.

**Exercise 20.1.** Build a DataFrame of three cities with populations,
filter to populations above 1,000,000, and show the result sorted
descending.

**Answer.**

```sydra
import sydrapandas as pd;
var df = pd.DataFrame({
    "city": ["Dhaka", "Dinajpur", "Chattogram"],
    "population": [21000000, 350000, 5300000],
});
print(df[df["population"] > 1000000].sort_values("population", false).show());
```

Output:

```output
   city        population
0  Dhaka         21000000
1  Chattogram     5300000
```

## 21. SydraNumPy: arrays

SydraNumPy is a small NumPy-like array library in pure Sydra: 1D and 2D
arrays, elementwise operators with broadcasting, statistics, reshaping
and matrix multiplication. Interpreted and compiled, no dependencies.

### 21.1 Creating arrays

```sydra
import sydranumpy as np;
var a = np.array([1, 2, 3]);
print(a.toList(), a.shape, a.ndim, a.size);
var m = np.array([[1, 2], [3, 4]]);
print(m.toList(), m.shape, m.ndim);
print(np.zeros(3).toList(), np.ones(3).toList(), np.full(3, 7).toList());
print(np.eye(3).toList());
print(np.arange(0, 10, 3).toList());
print(np.linspace(0, 1, 5).toList());
```

Output:

```output
[1, 2, 3] [3] 1 3
[[1, 2], [3, 4]] [2, 2] 2
[0, 0, 0] [1, 1, 1] [7, 7, 7]
[[1, 0, 0], [0, 1, 0], [0, 0, 1]]
[0, 3, 6, 9]
[0, 0.25, 0.5, 0.75, 1]
```

Also `zeros2d`, `ones2d`, `full2d` for matrices, and `arange` with one,
two or three arguments, negative step included. `linspace` includes the
endpoint; its count defaults to 50.

### 21.2 Indexing

```sydra
import sydranumpy as np;
var a = np.array([10, 20, 30]);
print(a[0], a[-1]);
var m = np.array([[1, 2], [3, 4]]);
print(m[1].toList());
print(m[1][0]);
print(m.repr());
```

Output:

```output
10 30
[3, 4]
3
array([[1, 2], [3, 4]])
```

### 21.3 Elementwise operators and broadcasting

`+`, `-`, `*`, `/`, `%` work against a scalar, a list, or another array.
Broadcasting supports a scalar, the same size, a single element, and a
row vector across the rows of a matrix. Shape mismatches return `null`
rather than throwing, so check results in shape-sensitive code.

```sydra
import sydranumpy as np;
var a = np.array([1, 2, 3]);
print((a * 2 + 1).toList());
print((a + a).toList());
print((2 * a).toList());
var m = np.array([[1, 2], [3, 4]]);
print((m + [10, 20]).toList());
print((m * 10).toList());
```

Output:

```output
[3, 5, 7]
[2, 4, 6]
[2, 4, 6]
[[11, 22], [13, 24]]
[[10, 20], [30, 40]]
```

Division by zero inside an array operation is a Sydra runtime error,
where NumPy would produce `inf`: a stated difference, and arguably the
safer default for learners.

### 21.4 Statistics

```sydra
import sydranumpy as np;
var a = np.array([2, 4, 4, 4, 5, 5, 7, 9]);
print(a.sum(), a.mean(), a.median());
print(a.min(), a.max(), a.argmin(), a.argmax());
print(a.variance(), a.std());
print(np.mean([10, 20, 30]), np.std([2, 4, 4, 4, 5, 5, 7, 9]));
```

Output:

```output
40 5 4.5
2 9 0 7
4 2
20 2
```

Variance is population variance. The method is named `variance`, not
NumPy's `var`, because `var` is a Sydra keyword and cannot be a method
name: a small, honest collision between the parent languages.

### 21.5 Shape operations

```sydra
import sydranumpy as np;
var a = np.arange(6);
print(a.reshape(2, 3).toList());
print(a.reshape(3, -1).toList());
var m = np.array([[1, 2, 3], [4, 5, 6]]);
print(m.transpose().toList());
print(m.flatten().toList());
print(np.transpose(m).toList());
```

Output:

```output
[[0, 1, 2], [3, 4, 5]]
[[0, 1], [2, 3], [4, 5]]
[[1, 4], [2, 5], [3, 6]]
[1, 2, 3, 4, 5, 6]
[[1, 4], [2, 5], [3, 6]]
```

One reshape dimension may be `-1` and is inferred. A size mismatch returns
`null`. `transpose` of a 1D array returns a copy.

### 21.6 Matrix multiplication

```sydra
import sydranumpy as np;
var m = np.array([[1, 2], [3, 4]]);
print(m.dot(m).toList());
print(m.matmul([[1, 0], [0, 1]]).toList());
print(np.array([1, 2, 3]).dot([4, 5, 6]));
print(np.dot(m, m).toList());
```

Output:

```output
[[7, 10], [15, 22]]
[[1, 2], [3, 4]]
32
[[7, 10], [15, 22]]
```

`dot`/`matmul` handle 1D with 1D (a number), 2D with 2D (a matrix), and
mixed 2D/1D (a vector). The other operand may be an array or a nested
list. Shape mismatch returns `null`.

### 21.7 Elementwise functions

```sydra
import sydranumpy as np;
var a = np.array([1, 4, 9, 16]);
print(a.sqrt().toList());
print(a.apply(x => x + 100).toList());
print(np.array([-5, 3, -2]).abs().toList());
print(np.array([1, 50, 99]).clip(10, 90).toList());
print(np.array([3, 1, 2]).sort().toList());
print(np.array([1, 2, 3, 4]).cumsum().toList());
print(np.sqrt(25));
```

Output:

```output
[1, 2, 3, 4]
[101, 104, 109, 116]
[5, 3, 2]
[10, 50, 90]
[1, 2, 3]
[1, 3, 6, 10]
5
```

`sort()` returns a sorted copy; the original is unchanged, unlike NumPy's
in-place method. Module-level `np.sum/mean/median/variance/std/min/max/
dot/matmul/transpose/reshape` accept arrays or plain lists, and
`np.sqrt/exp/abs` return an array for array input and a number for number
input, as the last line shows.

### 21.8 Honest limits

1D and 2D only. No dtype system: elements are Sydra numbers. No fancy
indexing, no linear-algebra solvers, no random module of its own (use the
`random` library and build arrays from lists). For heavy numerical work,
interpreted Sydra can import real NumPy from Python (Chapter 18);
SydraNumPy is the dependency-free, compilable core.

**Exercise 21.1.** Create the array `[5, 10, 15, 20]`, print its mean, and
print every element divided by 5 as a list.

**Answer.**

```sydra
import sydranumpy as np;
var a = np.array([5, 10, 15, 20]);
print(a.mean());
print((a / 5).toList());
```

Output:

```output
12.5
[1, 2, 3, 4]
```

## 22. JSON: three ways, honestly compared

Sydra gives you three JSON tools. They overlap, so here is the honest
comparison first, then each in detail.

| Tool | Names | Works compiled? | Notes |
|---|---|---|---|
| Bare `JSON` object | `JSON.stringify`, `JSON.parse` | Yes | JavaScript style, no import |
| `import json;` | `json.dumps`, `json.loads` | No, Python module | Full Python json |
| SydraJSON package | `sydrajson.stringify`, `parse`, `pretty`, `isValid` | Yes | Pure Sydra, strict parsing |

Rule of thumb: use bare `JSON` for quick work, SydraJSON when you need
pretty-printing, validation, or compiled strictness, and Python `json`
only when you need its full options interpreted.

### 22.1 Bare JSON object

```sydra
var text = JSON.stringify({"name": "Sajid", "scores": [9, 8], "ok": true});
print(text);
var data = JSON.parse(text);
print(data["name"], data["scores"][1], data["ok"]);
```

Output:

```output
{"name": "Sajid", "scores": [9, 8], "ok": true}
Sajid 8 true
```

Class objects convert through their fields. Functions cannot convert and
raise a clean error rather than producing nonsense.

### 22.2 SydraJSON

```sydra
import sydrajson;
var text = sydrajson.stringify({"name": "Sajid", "scores": [9, 8], "ok": true});
print(text);
print(sydrajson.pretty({"name": "Sajid", "scores": [9, 8]}));
var data = sydrajson.parse(text);
print(data["name"], data["scores"][0]);
print(sydrajson.isValid("[1, 2,]"));
print(sydrajson.parse("[1, 2,]"));
print(sydrajson.isValid("null"));
```

Output:

```output
{"name":"Sajid","scores":[9,8],"ok":true}
{
  "name": "Sajid",
  "scores": [
    9,
    8
  ]
}
Sajid 9
false
null
true
```

API: `stringify(value)` compact; `pretty(value)` two-space indent,
`pretty(value, 4)` four spaces, or a string indent used as-is;
`dumps`/`loads` Python-style aliases, with `dumps(value, indent)` pretty
when indent is given; `parse(text)` returns `null` on invalid JSON;
`isValid(text)` distinguishes the valid JSON `null` from a parse failure,
as the last lines show.

Type mapping is the obvious one: dict to object with insertion order
kept, list to array, string, number, bool, null. Anything else, such as
class objects and functions, encodes as `null` in SydraJSON. Note the
difference from bare `JSON.stringify`, which converts objects by fields.

Parsing is strict: trailing commas, single-quoted strings, leading zeros,
trailing garbage and raw control characters in strings are all invalid.
Non-ASCII text is written as raw UTF-8 and round-trips exactly, so
Bengali text survives:

```sydra
import sydrajson;
var text = sydrajson.stringify({"city": "দিনাজপুর", "food": "লিচু"});
print(text);
var data = sydrajson.parse(text);
print(data["city"], data["food"]);
print(sydrajson.stringify({"big": 9007199254740993}));
```

Output:

```output
{"city":"দিনাজপুর","food":"লিচু"}
দিনাজপুর লিচু
{"big":9007199254740993}
```

Integers keep full precision through a round trip, as the last line
shows. Numbers with a fraction or exponent decode as doubles.

### 22.3 JSON as a file format

Combined with Chapter 23's file functions, JSON is Sydra's configuration
and data-exchange format:

```sydra
import sydrajson;
var config = {"theme": "dark", "fontSize": 14, "recent": ["a.syd", "b.syd"]};
writeFile("config.json", sydrajson.pretty(config));
var loaded = sydrajson.parse(readFile("config.json"));
print(loaded["theme"], loaded["fontSize"], loaded["recent"][1]);
```

Output:

```output
dark 14 b.syd
```

**Exercise 22.1.** Encode `{"language": "Sydra", "version": "0.1.0"}` with
SydraJSON, parse it back, and print the version.

**Answer.**

```sydra
import sydrajson;
var text = sydrajson.stringify({"language": "Sydra", "version": "0.1.0"});
print(sydrajson.parse(text)["version"]);
```

Output:

```output
0.1.0
```

## 23. Files, input and data formats

### 23.1 Reading and writing text files

Four built-ins cover text files: `writeFile` creates or replaces,
`appendFile` adds, `readFile` returns the whole content as a string,
`fileExists` tests presence.

```sydra
writeFile("note.txt", "Hello Sydra\n");
appendFile("note.txt", "Second line\n");
print(fileExists("note.txt"));
print(fileExists("missing.txt"));
print(readFile("note.txt"));
```

Output:

```output
true
false
Hello Sydra
Second line
```

Paths are relative to the folder you run from, or absolute. In safe mode,
all file access is confined to the project folder, including `..`
traversal and symlink escapes (Chapter 27). Reading a missing file is a
clean error; check `fileExists` when absence is expected.

### 23.2 Processing a file line by line

Split the content on newlines and process each line. This pattern covers
logs, word lists and simple data files:

```sydra
writeFile("scores.txt", "Ayesha 95\nRahim 82\nFatema 64\n");
var total = 0;
var count = 0;
for (var line in readFile("scores.txt").trim().split("\n")) {
    var parts = line.split(" ");
    print(parts[0], parts[1]);
    total += toInt(parts[1]);
    count++;
}
print("average", total / count);
```

Output:

```output
Ayesha 95
Rahim 82
Fatema 64
average 80.3333333333333
```

### 23.3 CSV by hand and by SydraPandas

For a quick CSV, split lines and commas yourself when the data is simple
and you control it. For real data, with quoted fields and type detection,
use SydraPandas `read_csv` and `to_csv` (Chapter 20). Hand-rolled CSV
parsing breaks on commas inside quoted text; know which situation you are
in.

### 23.4 Input patterns

`input(prompt)` returns a line of text. Convert immediately, validate,
and re-ask or fail clearly. A small validated-input helper:

```sydra
function askScore() {
    var value = toInt(input("Score 0-100: "));
    if (value == null || value < 0 || value > 100) {
        return null;
    }
    return value;
}
print(askScore());
print(askScore());
```

Typed input: `95
abc`

Output:

```output
Score 0-100: 95
Score 0-100: null
```

In the browser playground there is no terminal input; design playground
examples around fixed data. In compiled programs, `input` reads from the
terminal as usual.

**Exercise 23.1.** Write three city names to `cities.txt`, one per line,
read the file back, and print how many lines it has.

**Answer.**

```sydra
writeFile("cities.txt", "Dhaka\nDinajpur\nChattogram\n");
var lines = readFile("cities.txt").trim().split("\n");
print(lines.len);
print(lines);
```

Output:

```output
3
[Dhaka, Dinajpur, Chattogram]
```

## 24. The web server

Sydra has a built-in web server for experiments, in interpreted mode:
`server(port, handler)`. The handler receives the request path and
returns the HTML body as a string. The server binds `127.0.0.1` only, your
own machine, never the local network, and it serves GET requests.

```sydra
function handler(path) {
    if (path == "/") {
        return "<h1>Assalamu Alaikum from Sydra</h1>";
    }
    if (path == "/time") {
        return "<p>Path: " + path + "</p>";
    }
    return "<h1>Not found: " + path + "</h1>";
}
server(8080, handler);
```

That program is shown, not run, in this book, because a server runs until
you stop it with Ctrl+C. Run it yourself:

```sh
sydra run server.syd
# Sydra web server running: http://localhost:8080
```

Then open http://localhost:8080 in a browser. Responses are
`text/html; charset=utf-8` with status 200; a handler exception returns a
plain error body instead of killing the server.

Honest limits, and they are substantial: GET only, no request headers,
body, cookies or sessions exposed to the handler, no TLS, no static file
serving built in, single-threaded, blocked in safe mode, and unavailable
in compiled mode. It is a teaching and prototyping server, in the spirit
of Python's `http.server`, not a production web framework. For a real
website, Sydra's own site is built with Next.js; use the right tool and
let Sydra be the language you learn and script with.

A handler that builds a page from data shows the shape of dynamic
content:

```sydra
function page(title, items) {
    var html = "<h1>" + title + "</h1><ul>";
    for (var item in items) {
        html += "<li>" + item + "</li>";
    }
    return html + "</ul>";
}
print(page("Fruits", ["aam", "lychee"]));
```

Output:

```output
<h1>Fruits</h1><ul><li>aam</li><li>lychee</li></ul>
```

That function is exactly what a handler returns; it is verified here
without starting a server.

**Exercise 24.1.** Write a handler that returns a greeting for `/`, your
name for `/name`, and a not-found message otherwise. Test the handler
function directly by calling it, without starting the server.

**Answer.**

```sydra
function handler(path) {
    if (path == "/") { return "<h1>Assalamu Alaikum</h1>"; }
    if (path == "/name") { return "<p>Md. Sajedur Rahman</p>"; }
    return "<h1>Not found</h1>";
}
print(handler("/"));
print(handler("/name"));
print(handler("/other"));
```

Output:

```output
<h1>Assalamu Alaikum</h1>
<p>Md. Sajedur Rahman</p>
<h1>Not found</h1>
```

## 25. The REPL

Run `sydra` with no arguments, or `sydra repl`, for an interactive
session. Definitions persist for the whole session. A trailing expression
echoes its value, except null, so `print(x)` does not print twice.

```text
sydra> var x = 6
sydra> x + 2
8
sydra> int square(int n) => n * n;
sydra> square(9)
81
sydra> [s for s in [80, 95, 60] if s >= 70]
[80, 95]
```

Multi-line input: while brackets are unbalanced, or a Python-style block
is open, the prompt continues with `... `; a blank line runs the buffered
input. Errors are reported as `Sydra error: ...` and never end the
session, which makes the REPL the fastest way to test a hunch.

Session commands:

| Command | Does |
|---|---|
| `:help` | Show commands |
| `:vars` | List names defined in this session |
| `:load file.syd` | Run a file into the session; definitions stay |
| `:clear` | Forget everything defined in this session |
| `:exit` / `:quit` | Leave the REPL |

`sydra repl --safe` explores untrusted snippets under safe-mode
restrictions. Piped input works without prompts and echoes results, which
makes the REPL scriptable in shell pipelines.

The REPL is also the honest answer to "what does this expression do":
try it, see the value, then write it into your program with confidence.

**Exercise 25.1.** In the REPL, define a list of scores, print its
average with one expression, then run `:vars` and `:exit`.

## 26. The compiler: native executables

Sydra has a real native compiler. It translates your `.syd` program to C,
then to machine code. The compiled executable is standalone: **no Python
needed to run it**, on Windows or Linux.

### 26.1 Compiling

```sh
sydra compile program.syd            # program (Linux) / program.exe (Windows)
sydra compile program.syd -o myapp   # choose the output name
./program                            # run it, no Python involved
sydra run program.syd                # interpreted mode, all features
sydra compile program.syd --target x86_64-windows-gnu   # cross-compile a Windows .exe
```

Building needs a C compiler on the build machine: gcc or clang, MinGW-w64
on Windows, or `pip install ziglang`, which Sydra finds automatically.
Cross-compiling a Windows `.exe` from Linux or macOS needs zig. If no
compiler is found, Sydra says so and names the fixes, instead of failing
mysteriously.

### 26.2 What compiled mode supports

Broadly, the language: flexible types in all declaration styles,
case-sensitive variables and case-insensitive types, functions (typed,
untyped, arrow, recursive; default, named and rest parameters), classes
with `extends`, constructors, `super`, getters and setters, static
members, enums, lists, dicts, spread, destructuring, comprehensions,
slicing, ranges, `switch`, `try`/`catch`/`finally`, `throw`, optional
chaining, template expressions, `.len`, `Math`, `JSON`, `Object`,
`console`, the built-ins, file functions, and Sydra's own packages
(SydraPandas, SydraNumPy, SydraJSON) inlined into the executable.

The test suite runs its cases in **both** modes and requires identical
output, which is what makes that list a claim rather than a hope.

### 26.3 Honest compiled-mode limits

| Limit | Detail |
|---|---|
| Python imports | Skipped with a warning; no Python ecosystem compiled |
| async/await, server() | Interpreted only; clear compile error |
| Type and null checks | Declarations are documentation, not runtime checks |
| Nested declarations | Nested function/class declarations not supported |
| Dict keys | Must be strings |
| Integers | 64-bit, wrap on overflow |
| Named plus spread args | Rejected with a clear error |
| Memory | Arena-style, not freed during the program's life |
| Literal sizes | Caps on huge list/dict literals; build in a loop |

Arena memory means a very long-running compiled program that allocates
forever will grow. For tools, scripts and data jobs that run and exit,
this is a reasonable trade for a simple, fast runtime. For a daemon,
choose another tool today.

### 26.4 Interpreted or compiled?

| Need | Choose |
|---|---|
| Python ecosystem (NumPy, PyTorch) | Interpreted |
| Server experiments, true async code | Interpreted |
| Ship one file to a user without Python | Compiled |
| Fast loops over data | Compiled |
| SydraPandas/NumPy/JSON only | Either; compiled inlines them |
| Quick iteration, REPL | Interpreted |

**Exercise 26.1.** Compile the `hello.syd` example, run the executable,
and confirm it works with the Sydra source folder renamed or moved. That
is the standalone proof.

## 27. Safe mode and security

```sh
sydra --safe program.syd
sydra repl --safe
```

Safe mode is defence-in-depth for semi-trusted code: homework, shared
snippets, classroom submissions, playground visitors. It is **not a
formally verified sandbox**. There is no CPU or memory limit, so hostile
code should also run under an operating-system timeout and isolation.
That sentence is the most important one in this chapter.

### 27.1 What safe mode does

- **Import allowlist.** Only `math`, `random`, `time`, `json`,
  `statistics`, `datetime`, `collections`, `itertools`, `string`,
  `decimal`, `fractions` may import. `os`, `subprocess`, `pickle`,
  `socket` and everything else are blocked. An allowlist is used because
  a blocklist can always be bypassed through some module nobody thought
  of.
- **No private attribute access.** `s.__class__` and friends are blocked,
  closing the classic sandbox-escape chain through object internals.
- **File confinement.** Reads and writes stay inside the project folder,
  including `..` traversal and symlink escapes.
- **No server.** `server()` is blocked.
- **No eval.** Code cannot generate and run new code; there is no such
  built-in in any mode.

Blocked actions fail with a `Safe mode: ... (security)` message naming
what was refused.

### 27.2 What safe mode does not do

- No CPU limit: an infinite loop runs until you kill it.
- No memory limit: a program can allocate until the system objects.
- No protection against a bug in the engine itself. Safe mode reduces
  the attack surface; it does not prove absence of escapes.

Normal interpreted mode is **not** a sandbox at all: a Sydra program can
import Python's `os` and do anything your user account can do, exactly
like a Python program. Run only code you trust, or run it with `--safe`
plus an OS timeout. The browser playground always runs in safe mode, and
your code executes in your own browser, not on a server.

### 27.3 Security checklist for your own programs

- Validate input at the boundary: convert, range-check, reject clearly.
- Never build code from user input. There is no eval; keep it that way.
- Treat file paths from users as hostile: confine them to a folder.
- Keep secrets out of source code and out of logs.
- For downloaded packages, rely on the registry hash check, and still
  read what you import. Hash verification proves the file matches the
  registry; it does not prove the code is kind.

**Exercise 27.1.** Run a program that imports `os` normally, then with
`--safe`, and compare. Then do the same with `import math;`.

## 28. Testing and debugging

There is no step debugger in Sydra 0.1.0. That is a stated limit, and it
makes method matter more, not less. This chapter is the method that works
with what exists: assertions, small tests, the REPL, and error messages
read carefully.

### 28.1 The debugging loop

1. **Reproduce small.** Cut the program down until the failure is a few
   lines. Most bugs surrender at this step.
2. **Read the message.** Sydra errors name the variable, key, argument or
   line. Believe them before theorising.
3. **Print at boundaries.** Print inputs and outputs of the suspect
   function. Remove the prints when done, or guard them behind a
   `DEBUG` flag.
4. **Test in the REPL.** Paste the suspect expression, vary inputs, watch
   values.
5. **Fix, then add a test** that would have caught it, so it stays fixed.

### 28.2 Tests with assert

A test file is a Sydra program full of assertions. If it prints the final
line, everything passed:

```sydra
int add(int a, int b) { return a + b; }
String grade(int s) { return s >= 70 ? "pass" : "fail"; }
assert(add(2, 3) == 5, "add basic");
assert(add(-1, 1) == 0, "add negatives");
assert(grade(70) == "pass", "grade boundary");
assert(grade(69) == "fail", "grade below");
assert([1, 2, 3].map(x => x * 2) == [2, 4, 6], "map doubles");
print("all tests passed");
```

Output:

```output
all tests passed
```

Test boundaries, not just middles: empty list, zero, the exact threshold,
the largest expected value. The grade boundary test above exists because
`>=` versus `>` is where real bugs live.

### 28.3 Common mistakes catalogue

Each of these is real, with its real message or behaviour:

| Mistake | What happens | Fix |
|---|---|---|
| Reading an undefined name | `'x' is not defined` | Declare it; check spelling and case |
| `name` versus `Name` | Two different variables | Names are case-sensitive |
| Missing dict key | Error naming the key | Use `get(key, default)` |
| Index past the end | `list index out of range` | Check `len` first |
| Reassigning const | `cannot reassign const` | Use `var`, or do not reassign |
| Null into typed variable | `cannot be null (null safety)` | Declare `Type?` |
| Field of null | `cannot read ... of null` | Use `?.` or check first |
| Input arithmetic | Text joins instead of adding | Convert with `toInt` at once |
| Closure counter | Always prints 1 | Hold state in a dict/list/object |
| Modifying while iterating | Loop runs long or skips | Iterate a copy `[...xs]` |
| `print(df)` for a table | Prints the object | `print(df.show())` |
| Awaiting one task at a time | Waits add up | Start tasks first, then await / waitAll |
| Python import compiled | Skipped with warning | Use Sydra packages compiled |
| Bare assignment before `if` | Read as Python ternary | End assignment with `;` or use `var` |

### 28.4 Reading a syntax error

Syntax errors give the expected token, the found token, and the line:
`Expected ), got '42' (line 1)`. Look at that line first, then the line
before it: an unclosed bracket or string on the previous line is the
usual cause. In template strings, an unclosed `${` reports itself
directly.

**Exercise 28.1.** This program has a bug. Find it before running:
a function returns the average of a list, but divides by a fixed 3.

**Answer.** Divide by `xs.len`, and test with two different lengths:

```sydra
function average(xs) { return sum(xs) / xs.len; }
assert(average([10, 20, 30]) == 20, "three values");
assert(average([10, 20]) == 15, "two values");
print("average ok");
```

Output:

```output
average ok
```

## 29. Style guide and project structure

Sydra accepts three styles. A project should still read like one author
wrote it. These conventions are recommendations, not parser rules.

### 29.1 Choose a house style

- **Python-leaning teams and data work:** `def`, f-strings, indentation,
  `snake_case` functions.
- **Flutter/Dart-leaning teams:** typed declarations, `final`, classes,
  `${}` templates, `camelCase`.
- **Web/JavaScript-leaning teams:** `const`/`let`, arrow functions,
  backticks, `console.log` only in quick scripts, `print` in committed
  code.

Whichever you choose: one style per file, semicolons consistently or not
at all in that file, and names that say what things are.

### 29.2 Naming

| Thing | Convention | Example |
|---|---|---|
| Variables, functions | `camelCase` or `snake_case`, one per project | `studentName`, `student_name` |
| Classes, enums | `PascalCase` | `Student`, `Color` |
| Constants | `camelCase` with const, or `UPPER_SNAKE` for true constants | `maxRetries`, `MAX_RETRIES` |
| Booleans | Question-shaped | `isReady`, `hasPassed` |
| Files | `snake_case.syd` | `grade_report.syd` |

### 29.3 Structure

- One concept per file; `main.syd` wires things together.
- Modules have no print side effects on import.
- Keep functions short enough to test with two or three assertions.
- Put data files beside code, and paths relative to the project.
- A `tests.syd` of assertions, run before every commit, beats hope.

```text
myproject/
  main.syd          entry point
  helpers.syd       shared functions
  models.syd        classes
  tests.syd         assert-based tests
  data/
    students.csv
  README.md
```

### 29.4 Readability rules that pay

Prefer `const`/`final`. Prefer named arguments when a call has several
same-typed parameters. Prefer comprehensions for simple transforms and
loops for everything else. Comment why, not what. Delete dead code
instead of commenting it out. These are boring rules; boring is what
maintainable looks like.

**Exercise 29.1.** Refactor a program you wrote earlier in this book into
two files, a module and a main, and add two assertions as tests.

## 30. Mini-projects

Five complete projects, each verified, each using only features from
earlier chapters. Type them, run them, then extend them.

### 30.1 Project: grade manager

Records, functions, filtering, statistics:

```sydra
import statistics;
var students = [
    {"name": "Ayesha", "score": 95},
    {"name": "Rahim", "score": 82},
    {"name": "Fatema", "score": 64},
    {"name": "Karim", "score": 41},
];
String grade(int s) {
    if (s >= 90) { return "A"; }
    if (s >= 70) { return "B"; }
    if (s >= 50) { return "C"; }
    return "F";
}
for (var s in students) {
    print("${s['name']}: ${s['score']} (${grade(s['score'])})");
}
var scores = [s["score"] for s in students];
print("mean", statistics.mean(scores), "median", statistics.median(scores));
print("passed", [s["name"] for s in students if s["score"] >= 50]);
```

Output:

```output
Ayesha: 95 (A)
Rahim: 82 (B)
Fatema: 64 (C)
Karim: 41 (F)
mean 70.5 median 73
passed [Ayesha, Rahim, Fatema]
```

Extend it: read students from a CSV with SydraPandas, group by city, and
write a report file.

### 30.2 Project: to-do list with a file

State in a JSON file, commands from input:

```sydra
import sydrajson;
var tasks = [];
if (fileExists("tasks.json")) {
    tasks = sydrajson.parse(readFile("tasks.json"));
}
tasks.push("Learn Sydra");
tasks.push("Build a project");
writeFile("tasks.json", sydrajson.pretty(tasks));
for (var pair in enumerate(tasks)) {
    print(pair[0] + 1, pair[1]);
}
print("saved", tasks.len, "tasks");
```

Output:

```output
1 Learn Sydra
2 Build a project
saved 2 tasks
```

Extend it: add a menu loop with `input`, mark tasks done, and store dicts
with a `done` flag instead of plain strings.

### 30.3 Project: word frequency

Text processing with `collections.Counter`:

```sydra
import collections;
var text = "sydra is simple sydra is friendly and sydra is yours";
var counts = collections.Counter(text.split(" "));
for (var pair in counts.most_common(3)) {
    print(pair[0], pair[1]);
}
```

Output:

```output
sydra 3
is 3
simple 1
```

Extend it: read a real text file, lowercase it, strip punctuation with
`replace`, and print the top twenty words.

### 30.4 Project: data analysis

The SydraPandas workflow end to end: load, filter, group, summarise:

```sydra
import sydrapandas as pd;
writeFile("sales.csv", "city,product,amount\nDhaka,rice,1200\nDinajpur,lychee,800\nDhaka,oil,600\nDinajpur,rice,900\n");
var df = pd.read_csv("sales.csv");
print(df.show());
print(df.groupby("city").sum().show());
print(df[df["amount"] >= 900].show());
print("total", df["amount"].sum());
```

Output:

```output
   city      product  amount
0  Dhaka     rice       1200
1  Dinajpur  lychee      800
2  Dhaka     oil         600
3  Dinajpur  rice        900
   city      amount
0  Dhaka       1800
1  Dinajpur    1700
   city      product  amount
0  Dhaka     rice       1200
1  Dinajpur  rice        900
total 3500
```

Extend it: add a month column, group by month and city, and export the
summary with `to_csv`.

### 30.5 Project: quiz game

Input, scoring, and a question bank:

```sydra
var questions = [
    {"q": "Capital of Bangladesh?", "a": "dhaka"},
    {"q": "2 + 2?", "a": "4"},
    {"q": "Sydra file extension?", "a": ".syd"},
];
var score = 0;
for (var item in questions) {
    var answer = input(item["q"] + " ");
    if (answer.trim().lower() == item["a"]) {
        print("correct");
        score++;
    } else {
        print("answer:", item["a"]);
    }
}
print("score ${score}/${questions.len}");
```

Typed input: `Dhaka
4
.syd`

Output:

```output
Capital of Bangladesh? correct
2 + 2? correct
Sydra file extension? correct
score 3/3
```

Extend it: shuffle questions with the `random` library, add a timer with
`time()`, and store high scores in a JSON file.

**Exercise 30.1.** Combine two projects: a grade manager that reads a CSV
with SydraPandas and writes a JSON report with SydraJSON. The verified
core is below; adapt the data to your own class.

```sydra
import sydrapandas as pd;
import sydrajson;
writeFile("class.csv", "name,score\nAyesha,95\nRahim,82\nFatema,64\n");
var df = pd.read_csv("class.csv");
var report = {"students": df.shape[0], "average": df["score"].mean(), "top": df["score"].max()};
writeFile("report.json", sydrajson.pretty(report));
print(readFile("report.json"));
```

Output:

```output
{
  "students": 3,
  "average": 80.3333333333333,
  "top": 95
}
```

## 31. Coming from Python

Most of your Python instincts transfer. This chapter lists what is the
same, what is spelled differently, and what will bite.

### 31.1 What already works

`print`, lists, dicts, comprehensions, slicing, `for x in xs`, `range`,
f-strings, `def`, `lambda`, `import x as y`, `try`/`except`, `raise`,
`assert`, `del`, `global`, `and`/`or`/`not`, `in`, `True`/`False`/`None`
spellings, indentation blocks, and the standard library names in
Chapter 17. A Python-flavoured Sydra program:

```sydra
def total_passed(scores, minimum=70):
    passed = [s for s in scores if s >= minimum]
    return [sum(passed), len(passed)]

result = total_passed([80, 95, 60, 70])
print(f"total={result[0]} count={result[1]}")
print([x * x for x in range(5) if x % 2 == 0])
```

Output:

```output
total=245 count=3
[0, 4, 16]
```

Wait: that returned a list, printed as two values through indexing. Sydra
has no tuple type; `(1, 2)` is a list. Unpack with destructuring:
`var [total, count] = total_passed(...)`.

### 31.2 Differences that matter

| Python | Sydra | Note |
|---|---|---|
| `elif` | `elif` indented, or `else if` with braces | Both work |
| `//` floor division | `floor(a / b)` | No `//` operator yet |
| `match` | `switch` | No structural pattern matching |
| Generators, `yield` | Lists and comprehensions | No generator functions |
| Decorators | Plain functions | No decorator syntax |
| `self` in methods | Fields directly in scope | Dart-style `this` when needed |
| `__init__` | Constructor named as the class, or field order | Chapter 14 |
| f-string `!r` | Interpreted only | Compiled supports `.Nf` specs |
| Huge standard library | Eleven built-in libraries, plus Python imports interpreted | Chapter 17, 18 |
| `pip install` | `sydra add` | Three packages so far |

### 31.3 The Python ecosystem bridge

Interpreted Sydra imports installed Python packages, so your NumPy,
pandas or PyTorch work is reachable with Sydra syntax while you learn.
Compiled Sydra cannot, which is exactly why SydraPandas and SydraNumPy
exist as pure-Sydra packages. Plan compiled deliverables around Sydra
packages; plan exploratory data work around whichever is installed.

### 31.4 Habits to adjust

Type declarations are available and checked interpreted; use them at API
boundaries. `const` prevents rebinding. Null safety with `?` and `??`
replaces defensive `is None` chains. And semicolons and braces are
available when a team prefers them; indentation remains fully supported.

**Exercise 31.1.** Port a small Python function you know, such as counting
vowels, to Sydra in Python style, then again in Dart style.

**Answer.**

```sydra
def count_vowels(text):
    total = 0
    for ch in text.lower():
        if ch in "aeiou":
            total += 1
    return total

print(count_vowels("Sydra Language"))
```

Output:

```output
5
```

```sydra
int countVowels(String text) {
    int total = 0;
    for (var ch in text.lower()) {
        if ("aeiou".contains(ch)) { total++; }
    }
    return total;
}
print(countVowels("Sydra Language"));
```

Output:

```output
5
```

## 32. Coming from JavaScript

Your JavaScript hands will feel at home: `var`/`let`/`const`, brace
blocks, arrow functions, backtick templates, `console.log`, spread,
destructuring, `Math`, `JSON`, `Object`, array methods.

### 32.1 What already works

```sydra
const scores = [80, 95, 60, 70];
const passed = scores.filter(s => s >= 70);
const doubled = passed.map(s => s * 2);
console.log(`passed ${passed}`);
console.log(`doubled ${doubled}`);
const person = {name: "Sajid", city: "Dinajpur"};
const {name, city} = person;
console.log(`${name} from ${city}`);
console.log(Math.max(...scores));
```

Output:

```output
passed [80, 95, 70]
doubled [160, 190, 140]
Sajid from Dinajpur
95
```

Note `{name: "Sajid"}` with an unquoted key works and means the literal
key `"name"`, as in JavaScript.

### 32.2 Differences that matter

| JavaScript | Sydra | Note |
|---|---|---|
| `undefined` | `null` | `undefined` spelling maps to null |
| Loose `==` coercion | Strict value equality | `1 == "1"` is false; `===` also accepted |
| Truthiness | Python-like truthiness | Explicit comparisons still read better |
| Closure counters | Assignment in functions is local | Hold state in an object (Chapter 5) |
| `this` binding surprises | Fields in scope; `this` is the object | No rebinding traps |
| Prototypes | Classes with `extends` | Chapter 14 |
| Promises, event loop | async/await tasks, delay, waitAll | Chapter 10; interpreted only |
| npm, huge ecosystem | `sydra add`, three packages | Young registry |
| `typeof x` | `typeOf(x)` | Function, not operator |
| Template literal tag functions | Not supported | Plain templates only |

### 32.3 What you gain

Typed declarations and null safety without TypeScript's build step,
checked at runtime interpreted. A native compiler producing a standalone
executable. Python-style comprehensions and slicing. A pandas-style data
library in the box. And a REPL that echoes expressions like the browser
console, with persistent definitions.

**Exercise 32.1.** Port a JavaScript array pipeline you know, such as
filter-map-reduce over prices, to Sydra.

**Answer.**

```sydra
const prices = [100, 250, 80, 400];
const total = prices
    .filter(p => p >= 100)
    .map(p => p * 1.1)
    .reduce((a, b) => a + b, 0);
console.log(total);
```

Output:

```output
825
```

## 33. Coming from Dart

Dart is Sydra's closest relative. Typed variables, null safety, classes,
enums, getters and setters, arrow functions, string interpolation and
`main()` all work as you expect.

### 33.1 What already works

```sydra
class Student {
    String name;
    int score;
    Student(this.name, this.score) { }
    bool get passed { return score >= 70; }
    String toString() { return "${name}: ${score}"; }
}
void main() {
    final List students = [Student("Ayesha", 95), Student("Karim", 41)];
    for (var s in students) {
        print("${s} passed=${s.passed}");
    }
    String? nickname;
    print(nickname ?? "no nickname");
}
```

Output:

```output
Ayesha: 95 passed=true
Karim: 41 passed=false
no nickname
```

### 33.2 Differences that matter

| Dart | Sydra | Note |
|---|---|---|
| Types required | Types optional, checked when declared | `var` and bare assignment also work |
| Sound null safety, compiled | Checked interpreted; documentation compiled | Chapter 5, 26 |
| Named constructors `Point.zero()` | Static factory methods | Chapter 14 |
| Cascade `..` | Not supported | Chain methods or use variables |
| Null assert `value!` | Not supported | Use `??` fallback |
| Generics enforced | Accepted, not enforced | `List<int>` is documentation |
| Multiple interfaces, mixins | `implements` accepted, not enforced; no mixins | Composition instead |
| `late` | Supported, with clean early-read error | Chapter 5 |
| pub.dev ecosystem | `sydra add`, three packages | Young registry |
| Flutter | Not Sydra's target | Sydra is scripting, data, learning |

### 33.3 What you gain

Python-style comprehensions, slicing, dicts and data libraries.
JavaScript-style destructuring and spread. A REPL. Optional types for
scripts. And the same program readable by Python and JavaScript
teammates, which is the point of the language.

**Exercise 33.1.** Port a small Dart class you know to Sydra, keeping
types, a getter, and `toString`.

**Answer.**

```sydra
class Rectangle {
    double width;
    double height;
    Rectangle(this.width, this.height) { }
    double get area { return width * height; }
    String toString() { return "Rectangle(${width} x ${height})"; }
}
var r = Rectangle(6, 7);
print(r, r.area);
```

Output:

```output
Rectangle(6 x 7) 42
```

## 34. Grammar summary

This is an informal grammar of Sydra 0.1.0, enough to predict what
parses. It is a summary for programmers, not a formal specification;
where it and the engine disagree, the engine and its tests win.

### 34.1 Program and statements

```text
program     := statement*
statement   := declaration | assignment | if | for | while | do-while
             | switch | try | function-decl | class-decl | enum-decl
             | return | break | continue | throw | assert | del
             | import | expression-statement
block       := "{" statement* "}"  |  ":" NEWLINE INDENT statement* DEDENT
declaration := type "?"? name ("=" expr)? ";"
             | ("var"|"let"|"const"|"final"|"late") name ("=" expr)? ";"
             | pattern "=" expr ";"
assignment  := target ("="|"+="|"-="|"*="|"/="|"%="|"??="|"||="|"&&=") expr ";"
```

### 34.2 Control flow

```text
if          := "if" "(" expr ")" block ("else" (if | block))?
for         := "for" "(" decl? name ("in"|"of") expr ")" block ("else" block)?
             | "for" "(" init ";" cond ";" step ")" block
while       := "while" "(" expr ")" block ("else" block)?
do-while    := "do" block "while" "(" expr ")" ";"
switch      := "switch" "(" expr ")" "{" case* default? "}"
case        := "case" expr ":" statement*
try         := "try" block (("catch"|"except") "(" name ")" block)? ("finally" block)?
```

### 34.3 Functions and classes

```text
function    := type? name "(" params? ")" ("=>" expr ";" | block)
             | "function" name "(" params? ")" block
             | "def" name "(" params? ")" ":" block
             | "async" function
params      := param ("," param)*        param may have type, default,
                                          "..." rest, or "**" kwargs
class       := "abstract"? "class" name ("extends" name)?
               ("implements" name ("," name)*)? "{" member* "}"
member      := "static"? type? name ("=" expr)? ";"
             | "static"? type? name "(" params? ")" block
             | type? "get" name block
             | "set" name "(" param ")" block
             | name "(" params? ")" block          (constructor)
enum        := "enum" name "{" name ("," name)* "}"
```

### 34.4 Expressions, loosest to tightest

```text
assignment, ternary "? :", null-coalescing "??", "||", "&&",
bitwise "|", "^", "&", comparison and "in"/"is"/"instanceof",
shifts, ranges ".." "..=", additive, multiplicative, power "**",
unary "- ! ~ ++ --", postfix call/index/member/?. / ++ / --
atom        := literal | name | "(" expr ")" | list | dict | set-literal
             | comprehension | lambda | "fn" "(" params ")" block
list        := "[" (expr | "..." expr) ("," ...)* "]"
dict        := "{" (key ":" expr | "..." expr) ("," ...)* "}"
comprehension := "[" expr "for" name "in" expr ("if" expr)? "]"
```

### 34.5 Lexical rules

Names are letters, digits and underscore, not starting with a digit.
Keywords are listed in Chapter 35 and cannot be names. Type names match
case-insensitively. Numbers may use underscores and `0x`/`0b`/`0o`
prefixes. Strings use single, double, triple or backtick quotes, with
`${}` templates in double-quoted and backtick forms and `{}` in
f-strings. Comments are `//`, `#`, and `/* ... */`.

## 35. Complete reference tables

### 35.1 Keywords

`var let const final late if else elif while do for in of return break
continue function def lambda fn class extends implements interface
abstract enum static get set super this new import from as export try
catch except finally throw raise switch case default assert del global
async await true false null undefined and or not is typedef nonlocal`

`nonlocal` is recognised and rejected with a message suggesting a list,
dict, object field or `global`, because captured-variable assignment is
local in Sydra (Chapter 5). `export` and `typedef` are accepted syntax
without enforcement in 0.1.0.

### 35.2 Types

`int double float num String str bool List Map Dict dynamic void`, each
optionally nullable with `?`, each case-insensitive, plus your class
names. Generic arguments such as `List<int>` parse but are not enforced.

### 35.3 Operator precedence

| Level | Operators | Associativity |
|---|---|---|
| 1 | assignment and compound assignment | Right |
| 2 | ternary `? :`, Python `if else` | Right |
| 3 | `??` | Right |
| 4 | logical or (`or`) | Left |
| 5 | `&&`, `and` | Left |
| 6 | bitwise or | Left |
| 7 | bitwise xor | Left |
| 8 | bitwise and | Left |
| 9 | `== != < <= > >= in is instanceof` | Left |
| 10 | `<< >>` | Left |
| 11 | `.. ..=` ranges | Left |
| 12 | `+ -` | Left |
| 13 | `* / %` | Left |
| 14 | `**` power | Right |
| 15 | unary `- ! ~ not ++ --` prefix | Right |
| 16 | call, index, member, `?.`, postfix `++ --` | Left |

### 35.4 Built-in functions

`print input len append range sum sorted reversed enumerate zip map
filter all any unique sqrt exp sin cos tan asin acos atan atan2 log log10
log2 abs min max floor ceil round pow int float double str string bool
list dict map toString toInt toDouble parseInt parseDouble typeOf
isinstance chr ord time now sleep random randint choice shuffle readFile
writeFile appendFile fileExists server`

Objects: `console` (log, error, warn), `Math` (PI, E, sqrt, exp, floor,
ceil, round, abs, pow, sin, cos, tan, log, log10, min, max, random),
`JSON` (stringify, parse), `Object` (keys, values, entries, assign,
freeze), `Array` (isArray). Note `map` is both a type name and the functional built-in
`map(fn, xs)`. A known 0.1.0 collision: `map(...)` as dict conversion
does not work interpreted (the functional form wins), so use `dict(x)`.

### 35.5 Methods by type

| Type | Methods |
|---|---|
| List | push, append, pop, insert, remove, clear, concat, flat, reverse, sort, slice, indexOf, index, includes, contains, count, join, map, filter, forEach, reduce, find, findIndex, every, all, some, any |
| Dict | keys, values, items, entries, get, has, containsKey, remove, pop, clear, update, setdefault |
| String | upper, toUpperCase, lower, toLowerCase, trim, strip, split, join, contains, includes, startsWith, startswith, endsWith, endswith, replace, replaceAll, substring, slice, indexOf, find, repeat, charAt, padStart, padEnd, toString |
| Number | toFixed, toString |
| Any | toString, and the `.len` property on string, list, dict |

### 35.6 Built-in libraries

`math random time json statistics datetime collections itertools string
decimal fractions`: import directly, allowed in safe mode. Everything
else importable is either a Sydra package, your own module, or a Python
module on the machine (interpreted only, blocked in safe mode).

### 35.7 Commands

```sh
sydra --version                 # Sydra 0.1.0 (also -V, sydra version)
sydra                           # start the REPL
sydra repl [--safe]             # interactive REPL
sydra run program.syd           # run interpreted, all features
sydra program.syd               # same as run
sydra --safe program.syd        # run in safe mode
sydra compile program.syd [-o name] [--target x86_64-windows-gnu]
sydra add sydrapandas           # download a package (sydranumpy, sydrajson too)
sydra pkg list                  # available packages
sydra pkg install <name>        # install a package
sydra pkg installed             # installed packages
sydra pkg remove <name>         # uninstall a package
sydra --help                    # all commands
```

## 36. Cheat sheet

One page of Sydra. Everything here is verified in earlier chapters.

```sydra
// Variables: typed, var, const, bare, nullable
int age = 26;
var city = "Dinajpur";
const pi = 3.14159;
score = 95;
String? nickname;
print(nickname ?? "none");

// Strings and templates
print("Hello ${city}, age ${age + 1}");
print(f"pi is {pi:.2f}");
print("sydra".upper(), "a,b".split(","));

// Lists and dicts
var xs = [80, 95, 60, 70];
print([x for x in xs if x >= 70], xs[1:3], [...xs, 88]);
var p = {"name": "Sajid", "city": city};
var {name, ...rest} = p;
print(name, rest, p.get("age", 0));

// Functions: typed, arrow, defaults, named, rest
int add(int a, int b = 0) => a + b;
print(add(10), add(a: 10, b: 32));
function total(...ns) { return sum(ns); }
print(total(1, 2, 3));

// Control flow
for (var x in xs) { if (x > 90) { print("top", x); } }
var label = score >= 70 ? "pass" : "fail";
print(label);

// Classes and enums
class Person {
    String name;
    String greet() { return "Assalamu Alaikum, ${name}"; }
}
print(Person("Sajid").greet());
enum Color { red, green, blue }
print(Color.values);

// Errors, libraries, packages
try { print(1 / 0); } catch (e) { print("caught:", e); }
import math;
print(math.sqrt(144));
// terminal: sydra add sydrapandas   then: import sydrapandas as pd;
```

Output:

```output
none
Hello Dinajpur, age 27
pi is 3.14
SYDRA [a, b]
[80, 95, 70] [95, 60] [80, 95, 60, 70, 88]
Sajid {city: Dinajpur} 0
10 42
6
top 95
pass
Assalamu Alaikum, Sajid
[Color.red, Color.green, Color.blue]
caught: division by zero
12
```

## 37. Frequently asked questions

**Is Sydra a real language or a toy?** Real: an interpreter, a native
compiler, a REPL, safe mode, a package registry, three data libraries,
and a test suite that runs cases in both modes. Young: version 0.1.0,
with the limits in Chapter 39. Both halves are true.

**Why three styles?** Because learners meet Python, JavaScript and Dart in
the same year, and the differences are mostly spelling. One language
accepting all three spellings removes friction without removing meaning.

**Which style should I write?** The one your team or course uses
(Chapter 29). Alone, start with the style of the language you know best.

**Is Sydra faster than Python?** Interpreted, no: slower on the author's
machine today, and this book claims no benchmark crown. Compiled Sydra is
native machine code.

**Can I use NumPy, pandas or PyTorch?** PyTorch and other Python
libraries import interpreted when installed. The names `numpy` and
`pandas` themselves are refused in favour of SydraNumPy and
SydraPandas, so use those exact package names. Compiled, use SydraNumPy and SydraPandas,
which are pure Sydra and inline into the executable.

**Can I build a website with Sydra?** Experiment with the built-in server
(Chapter 24). For production, use a web framework; Sydra's own site uses
Next.js.

**Can I build a mobile app?** Not today. Sydra has no UI toolkit or mobile
target in 0.1.0. Dart and Flutter remain the tool for that.

**Is safe mode a sandbox?** It is defence-in-depth: import allowlist,
file confinement, no private attributes, no server, no eval. No CPU or
memory limit, and not formally verified. Add OS timeout and isolation for
hostile code.

**Why does my closure counter always print 1?** Assignment inside a
function is local, Python-style. Hold mutable state in a dict, list or
object field (Chapter 5).

**Why does `print(df)` not show my table?** SydraPandas tables print with
`print(df.show())`. A stated deviation from pandas (Chapter 20).

**What does the dot in Sydra. mean?** The logo is the word Sydra with a
lime dot tight against it: `Sydra.` One language, many heads, full stop.

**How do I report a bug?** Through the GitHub repository:
https://github.com/researchersajid/sydra . A small reproducing program
and the exact error message make fixes fast.

**What licence is Sydra under?** MIT: free for everyone, everywhere,
including commercial use, with attribution.

## 38. Glossary

| Term | Meaning |
|---|---|
| Arena memory | Compiled-mode allocation that is not freed during the program's life |
| Arrow function | Short function form: `x => x * 2` |
| Bare assignment | Declaring by assignment with no keyword: `x = 1` |
| Boolean mask | A list or Series of true/false used to filter rows |
| Broadcasting | Applying an operation across arrays of compatible shapes |
| Closure | A function value capturing its defining environment |
| Comprehension | List built by expression over a collection: `[x*x for x in xs]` |
| Const / final | A binding that cannot be reassigned |
| Destructuring | Unpacking a list or dict into named variables |
| Dict / map | Key-value collection with string keys |
| Enum | A fixed set of named values |
| F-string | Python-style template: `f"hi {name}"` |
| Getter / setter | Methods that look like field access |
| Interpreter | Runs source directly, all features |
| Late | Declared now, initialised before first read |
| Module | A file of definitions other files import |
| Null safety | Nullable types marked `?`, checked interpreted |
| Package | Downloadable library installed by `sydra add` |
| REPL | Interactive read-eval-print loop: `sydra repl` |
| Rest parameter | `...xs` collecting extra arguments into a list |
| Safe mode | Restricted running for semi-trusted code: `--safe` |
| Series | One column of a DataFrame |
| Spread | `...xs` expanding a collection into another |
| Static member | Belongs to the class, not an instance |
| Template string | String with `${expr}` insertions |
| Ternary | `condition ? a : b` conditional expression |

## 39. Honest limits and what comes next

This chapter is the contract. Everything Sydra 0.1.0 does not do, in one
place, so you can decide with open eyes.

### 39.1 Language limits

- **Async is interpreted-only** and overlaps waiting, not CPU work
  (one piece of Sydra code runs at a time). No threads. Compiled mode
  rejects async with a clear compile error. Multiple inheritance works
  interpreted and compiled, with C3 method order (Chapter 14).
- **No generators.** No `yield`; use lists and comprehensions.
- **No debugger.** Assertions, prints and the REPL are the tools
  (Chapter 28).
- **Generics, interfaces, abstract classes, typedefs** parse but are not
  enforced.
- **Closure assignment is local.** Captured counters do not count; use a
  dict, list or object.
- **No `//`, no `match`, no cascade `..`, no
  null-assert `!`, no named constructors, no raw strings.** Each has a
  stated alternative in its chapter.

### 39.2 Platform and ecosystem limits

- **Windows installer** is packaged and CI-built, but the first release
  was not yet published at the time of writing. The source route works
  today. The installer is unsigned; SmartScreen may warn.
- **macOS** is source-only, needs Python 3, and is untested on a real
  Mac.
- **Linux standalone** is x86_64. Other architectures use source.
- **Registry:** three packages, no version pinning, no third-party
  publishing, no offline registry yet.
- **Standard library** is small next to Python's. The Python bridge
  covers interpreted work; compiled work uses Sydra packages.

### 39.3 Performance and compiled-mode limits

Interpreted Sydra is slower than Python today. Compiled Sydra is native,
with arena memory, 64-bit wrapping integers, no Python imports, no async
or server, nested declarations rejected, and type checks as
documentation. Chapter 26 is the full table.

### 39.4 Security limits

Safe mode is defence-in-depth, not a verified sandbox, with no CPU or
memory limit. Normal mode trusts code completely, like Python. Chapter 27
states the model and the checklist.

### 39.5 What comes next

Direction, not promises with dates: publish the first Windows release so
the one-line install works; grow the package registry and open
publishing; keep the core light while packages carry weight; improve
editor support; and keep every release's notes public, with old versions
kept downloadable. Sydra is a long-term project by its author, Md.
Sajedur Rahman, built in the open. The best way to help it grow is to use
it, report what breaks with a small reproducing program, and write the
package or example you wish existed.

---

**Sydra.** Created by **Md. Sajedur Rahman**, 2026. MIT License: free for
everyone, everywhere. https://sydra-lang.vercel.app

## Appendix A. Algorithm cookbook

Classic algorithms in Sydra, each verified. Read them for the idea, then
close the book and rewrite from memory: that is how algorithms are
learned.

### A.1 Searching

```sydra
function linearSearch(xs, target) {
    for (var pair in enumerate(xs)) {
        if (pair[1] == target) { return pair[0]; }
    }
    return -1;
}
print(linearSearch([4, 8, 15, 16], 15));
print(linearSearch([4, 8, 15, 16], 99));
```

Output:

```output
2
-1
```

```sydra
function binarySearch(xs, target) {
    var lo = 0;
    var hi = xs.len - 1;
    while (lo <= hi) {
        var mid = floor((lo + hi) / 2);
        if (xs[mid] == target) { return mid; }
        if (xs[mid] < target) { lo = mid + 1; } else { hi = mid - 1; }
    }
    return -1;
}
var xs = [2, 5, 8, 12, 16, 23, 38];
print(binarySearch(xs, 12));
print(binarySearch(xs, 7));
```

Output:

```output
3
-1
```

Binary search needs sorted input and halves the problem each round:
about 30 comparisons for a billion items. Linear search needs no order
and checks everything. Choosing between them is choosing whether to pay
for sorting once or scanning every time.

### A.2 Sorting

```sydra
function bubbleSort(xs) {
    var a = [...xs];
    for (var i in range(a.len)) {
        for (var j in range(a.len - 1 - i)) {
            if (a[j] > a[j + 1]) {
                var t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
            }
        }
    }
    return a;
}
print(bubbleSort([5, 2, 9, 1, 7]));
print(sorted([5, 2, 9, 1, 7]));
```

Output:

```output
[1, 2, 5, 7, 9]
[1, 2, 5, 7, 9]
```

```sydra
function quickSort(xs) {
    if (xs.len <= 1) { return xs; }
    var pivot = xs[0];
    var rest = xs[1:];
    var smaller = [x for x in rest if x < pivot];
    var bigger = [x for x in rest if x >= pivot];
    return [...quickSort(smaller), pivot, ...quickSort(bigger)];
}
print(quickSort([5, 2, 9, 1, 7, 2]));
```

Output:

```output
[1, 2, 2, 5, 7, 9]
```

In real code use `sorted(xs)`. Write bubble sort once to understand
swapping, quicksort once to understand divide and conquer, then use the
built-in forever.

### A.3 Number algorithms

```sydra
function gcd(a, b) {
    while (b != 0) {
        var t = b;
        b = a % b;
        a = t;
    }
    return a;
}
print(gcd(48, 36));
import math;
print(math.gcd(48, 36));
```

Output:

```output
12
12
```

```sydra
function isPrime(n) {
    if (n < 2) { return false; }
    var d = 2;
    while (d * d <= n) {
        if (n % d == 0) { return false; }
        d++;
    }
    return true;
}
print([n for n in range(2, 30) if isPrime(n)]);
```

Output:

```output
[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
```

```sydra
function collatz(n) {
    var steps = 0;
    while (n != 1) {
        n = n % 2 == 0 ? n / 2 : 3 * n + 1;
        steps++;
    }
    return steps;
}
print(collatz(27));
```

Output:

```output
111
```

Note `n / 2` produces a double; the loop still terminates because the
values stay whole. For integer-heavy code, `floor(n / 2)` keeps types
clean.

### A.4 String algorithms

```sydra
function isPalindrome(s) {
    var clean = s.lower().replace(" ", "");
    return clean == reversed(list(clean)).join("");
}
print(isPalindrome("Race car"));
print(isPalindrome("Sydra"));
```

Output:

```output
true
false
```

```sydra
function reverseWords(sentence) {
    return reversed(sentence.split(" ")).join(" ");
}
print(reverseWords("the language you already almost know"));
function countWord(text, word) {
    return text.lower().split(" ").count(word);
}
print(countWord("sydra is sydra", "sydra"));
```

Output:

```output
know almost already you language the
2
```

### A.5 Data structures with lists and dicts

A stack is a list with push and pop at the end. A queue is a list used
from the front; for large queues this is slow, and a real queue type is
future work, stated plainly.

```sydra
var stack = [];
stack.push("first");
stack.push("second");
print(stack.pop());
print(stack.pop());
print(stack.len);
var seen = {};
for (var x in [5, 3, 5, 8, 3]) {
    seen[toString(x)] = true;
}
print(seen.keys());
```

Output:

```output
second
first
0
[5, 3, 8]
```

### A.6 Recursion patterns

```sydra
function sumList(xs) {
    if (xs.len == 0) { return 0; }
    return xs[0] + sumList(xs[1:]);
}
print(sumList([1, 2, 3, 4, 5]));
function flatten(xs) {
    var out = [];
    for (var x in xs) {
        if (typeOf(x) == "list") {
            out = [...out, ...flatten(x)];
        } else {
            out.push(x);
        }
    }
    return out;
}
print(flatten([1, [2, [3, 4]], 5]));
```

Output:

```output
15
[1, 2, 3, 4, 5]
```

## Appendix B. Data cookbook

Recipes that combine SydraPandas, SydraNumPy, SydraJSON and files. Each
is a complete verified program.

### B.1 Clean a messy CSV

```sydra
import sydrapandas as pd;
writeFile("messy.csv", "name,score\nAyesha,95\nRahim,\nFatema,64\nKarim,41\n");
var df = pd.read_csv("messy.csv");
print(df.show());
print(df.dropna().show());
print(df.fillna(0).show());
print(df.fillna(0)["score"].mean());
```

Output:

```output
   name    score
0  Ayesha     95
1  Rahim   null 
2  Fatema     64
3  Karim      41
   name    score
0  Ayesha     95
1  Fatema     64
2  Karim      41
   name    score
0  Ayesha     95
1  Rahim       0
2  Fatema     64
3  Karim      41
50
```

### B.2 Top N and ranking

```sydra
import sydrapandas as pd;
var df = pd.DataFrame({
    "name": ["Ayesha", "Rahim", "Fatema", "Karim", "Nusrat"],
    "score": [95, 82, 64, 41, 88],
});
print(df.sort_values("score", false).head(3).show());
print(df[df["score"] >= 80].shape);
```

Output:

```output
   name    score
0  Ayesha     95
1  Nusrat     88
2  Rahim      82
[3, 2]
```

### B.3 Pivot-style summary by hand

Group, then reshape the summary into a dict for a report:

```sydra
import sydrapandas as pd;
import sydrajson;
var df = pd.DataFrame({
    "city": ["Dhaka", "Dinajpur", "Dhaka", "Dinajpur"],
    "score": [80, 95, 60, 70],
});
var summary = df.groupby("city").mean();
print(summary.show());
print(sydrajson.pretty(summary.to_records()));
```

Output:

```output
   city      score
0  Dhaka        70
1  Dinajpur   82.5
[
  {
    "city": "Dhaka",
    "score": 70
  },
  {
    "city": "Dinajpur",
    "score": 82.5
  }
]
```

### B.4 Normalise numbers with SydraNumPy

Min-max normalisation, the first step of many machine-learning pipelines:

```sydra
import sydranumpy as np;
var a = np.array([10, 20, 30, 40, 50]);
var scaled = (a - a.min()) / (a.max() - a.min());
print(scaled.toList());
print(scaled.mean());
```

Output:

```output
[0, 0.25, 0.5, 0.75, 1]
0.5
```

### B.5 Moving average

```sydra
function movingAverage(xs, window) {
    var out = [];
    for (var i in range(xs.len - window + 1)) {
        out.push(sum(xs[i:i + window]) / window);
    }
    return out;
}
print(movingAverage([10, 20, 30, 40, 50], 3));
```

Output:

```output
[20, 30, 40]
```

### B.6 Join data from two sources

```sydra
import sydrapandas as pd;
var people = pd.DataFrame({"id": [1, 2, 3], "name": ["Ayesha", "Rahim", "Fatema"]});
var marks = pd.DataFrame({"id": [1, 2, 3], "score": [95, 82, 64]});
var joined = people.merge(marks, "id");
print(joined.show());
print(joined[joined["score"] > 80][["name", "score"]].show());
```

Output:

```output
   id  name    score
0   1  Ayesha     95
1   2  Rahim      82
2   3  Fatema     64
   name    score
0  Ayesha     95
1  Rahim      82
```

## Appendix C. Exercise bank

Twenty exercises with verified answers. Cover the answer, write your
program, run it, compare.

**C.1** Print numbers 1 to 10 with their squares.

```sydra
for (var i in 1..=10) { print(i, i * i); }
```

Output:

```output
1 1
2 4
3 9
4 16
5 25
6 36
7 49
8 64
9 81
10 100
```

**C.2** Sum the digits of 12345.

```sydra
var n = 12345;
var total = 0;
while (n > 0) {
    total += n % 10;
    n = floor(n / 10);
}
print(total);
```

Output:

```output
15
```

**C.3** Count vowels in a sentence.

```sydra
var text = "The language you already almost know";
var total = 0;
for (var ch in text.lower()) {
    if ("aeiou".contains(ch)) { total++; }
}
print(total);
```

Output:

```output
13
```

**C.4** Find the longest word in a list.

```sydra
var words = ["sydra", "python", "dart", "javascript"];
var longest = "";
for (var w in words) {
    if (w.len > longest.len) { longest = w; }
}
print(longest);
```

Output:

```output
javascript
```

**C.5** FizzBuzz to 15.

```sydra
for (var i in 1..=15) {
    if (i % 15 == 0) { print("FizzBuzz"); }
    else if (i % 3 == 0) { print("Fizz"); }
    else if (i % 5 == 0) { print("Buzz"); }
    else { print(i); }
}
```

Output:

```output
1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz
```

**C.6** Reverse a list without `reversed`.

```sydra
var xs = [1, 2, 3, 4];
var out = [];
for (var i in range(xs.len - 1, -1, -1)) {
    out.push(xs[i]);
}
print(out);
```

Output:

```output
[4, 3, 2, 1]
```

**C.7** Frequency table of letters in "banana".

```sydra
import collections;
var counts = collections.Counter(list("banana"));
print(counts["a"], counts["b"], counts["n"]);
```

Output:

```output
3 1 2
```

**C.8** Celsius to Fahrenheit table for 0, 10, 20, 30, 40.

```sydra
for (var c in [0, 10, 20, 30, 40]) {
    print(c, c * 9 / 5 + 32);
}
```

Output:

```output
0 32
10 50
20 68
30 86
40 104
```

**C.9** Check whether two lists share an element.

```sydra
function shares(a, b) {
    for (var x in a) {
        if (x in b) { return true; }
    }
    return false;
}
print(shares([1, 2, 3], [4, 3]));
print(shares([1, 2], [3, 4]));
```

Output:

```output
true
false
```

**C.10** Title-case a sentence by hand.

```sydra
var words = "sydra is friendly".split(" ");
var titled = [w[0].upper() + w[1:] for w in words];
print(titled.join(" "));
```

Output:

```output
Sydra Is Friendly
```

**C.11** Second largest value in a list.

```sydra
var xs = [12, 45, 7, 89, 34];
var ordered = sorted(unique(xs));
print(ordered[ordered.len - 2]);
```

Output:

```output
45
```

**C.12** Leap year test.

```sydra
function isLeap(year) {
    return year % 400 == 0 || (year % 4 == 0 && year % 100 != 0);
}
print(isLeap(2024), isLeap(2026), isLeap(2000), isLeap(1900));
```

Output:

```output
true false true false
```

**C.13** Multiplication table for 7.

```sydra
for (var i in 1..=10) {
    print("7 x ${i} = ${7 * i}");
}
```

Output:

```output
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70
```

**C.14** Remove duplicates while preserving order, by hand.

```sydra
var seen = {};
var out = [];
for (var x in [5, 3, 5, 8, 3, 8]) {
    if (!seen.has(toString(x))) {
        seen[toString(x)] = true;
        out.push(x);
    }
}
print(out);
```

Output:

```output
[5, 3, 8]
```

**C.15** Average of each row in a matrix.

```sydra
var m = [[10, 20, 30], [5, 15], [100]];
for (var row in m) {
    print(sum(row) / row.len);
}
```

Output:

```output
20
10
100
```

**C.16** Caesar shift by 3 for lowercase text.

```sydra
function caesar(text, shift) {
    var out = "";
    for (var ch in text) {
        if (ch == " ") { out += " "; }
        else { out += chr((ord(ch) - 97 + shift) % 26 + 97); }
    }
    return out;
}
print(caesar("sydra", 3));
print(caesar("vb guc", -3));
```

Output:

```output
vbgud
sy drz
```

**C.17** Group names by first letter.

```sydra
var groups = {};
for (var name in ["Ayesha", "Arif", "Rahim", "Rina"]) {
    var key = name[0];
    if (!groups.has(key)) { groups[key] = []; }
    groups[key].push(name);
}
print(groups);
```

Output:

```output
{A: [Ayesha, Arif], R: [Rahim, Rina]}
```

**C.18** Running total of a list.

```sydra
import sydranumpy as np;
print(np.array([10, 20, 30, 40]).cumsum().toList());
```

Output:

```output
[10, 30, 60, 100]
```

**C.19** Validate a simple email shape.

```sydra
function looksLikeEmail(text) {
    var parts = text.split("@");
    return parts.len == 2 && parts[1].contains(".");
}
print(looksLikeEmail("sajid@example.com"));
print(looksLikeEmail("not-an-email"));
```

Output:

```output
true
false
```

**C.20** Print a right-aligned triangle of stars, five rows.

```sydra
for (var i in 1..=5) {
    print((" " * (5 - i)) + ("*" * i));
}
```

Output:

```output
    *
   **
  ***
 ****
*****
```

## Appendix D. A complete program, walked through

A small library manager combining classes, lists of objects, JSON
persistence and tests. This is the shape of a real Sydra program: model,
storage, operations, verification.

First the model. A `Book` knows its title, author and whether it is
borrowed, and prints itself readably:

```sydra
class Book {
    String title;
    String author;
    bool borrowed;
    Book(this.title, this.author) { borrowed = false; }
    String toString() {
        return "${title} by ${author} [${borrowed ? 'borrowed' : 'available'}]";
    }
}
var book = Book("Sydra", "Md. Sajedur Rahman");
print(book);
book.borrowed = true;
print(book);
```

Output:

```output
Sydra by Md. Sajedur Rahman [available]
Sydra by Md. Sajedur Rahman [borrowed]
```

Then the library: a collection with add, find, borrow and return, where
failure is reported by return value rather than exception, because
"already borrowed" is normal control flow here:

```sydra
class Book {
    String title;
    String author;
    bool borrowed;
    Book(this.title, this.author) { borrowed = false; }
    String toString() { return "${title} by ${author}"; }
}
class Library {
    List books;
    Library() { books = []; }
    void add(Book book) { books.push(book); }
    Book find(String title) {
        for (var b in books) {
            if (b.title == title) { return b; }
        }
        return null;
    }
    bool borrow(String title) {
        var b = find(title);
        if (b == null || b.borrowed) { return false; }
        b.borrowed = true;
        return true;
    }
    int available() {
        return [b for b in books if !b.borrowed].len;
    }
}
var lib = Library();
lib.add(Book("Sydra", "Md. Sajedur Rahman"));
lib.add(Book("Algorithms", "CLRS"));
print(lib.available());
print(lib.borrow("Sydra"));
print(lib.borrow("Sydra"));
print(lib.available());
print(lib.find("Algorithms"));
```

Output:

```output
2
true
false
1
Algorithms by CLRS
```

Persistence with SydraJSON: save plain data, rebuild objects on load.
Objects do not serialise themselves in SydraJSON, so convert explicitly;
explicit conversion is clearer than magic anyway:

```sydra
import sydrajson;
var records = [
    {"title": "Sydra", "author": "Md. Sajedur Rahman", "borrowed": true},
    {"title": "Algorithms", "author": "CLRS", "borrowed": false},
];
writeFile("library.json", sydrajson.pretty(records));
var loaded = sydrajson.parse(readFile("library.json"));
for (var r in loaded) {
    print(r["title"], r["borrowed"] ? "borrowed" : "available");
}
```

Output:

```output
Sydra borrowed
Algorithms available
```

Finally, tests beside the program, asserting the behaviours that matter:

```sydra
class Counter {
    int value;
    Counter(this.value) { }
    void inc() { value = value + 1; }
}
var c = Counter(0);
c.inc();
c.inc();
assert(c.value == 2, "counter increments");
assert([1, 2, 3].map(x => x * x) == [1, 4, 9], "squares");
assert("sydra".upper() == "SYDRA", "upper");
print("library tests passed");
```

Output:

```output
library tests passed
```

That is a complete Sydra program: model, operations, persistence, tests.
Everything larger is this, repeated with more care.

## Appendix E. Sydra in the classroom

Sydra was designed by a teacher-minded author for learners who meet
several languages at once. Suggestions for teaching with it:

- **Week 1:** playground, print, variables, templates, input. End with a
  personalised greeting program.
- **Week 2:** conditions, loops, functions. End with FizzBuzz and a
  grade calculator.
- **Week 3:** lists, dicts, comprehensions. End with the grade manager
  project (Chapter 30).
- **Week 4:** classes and enums. End with a small model of something
  real: a library, a shop, a team.
- **Week 5:** files and JSON. End with a to-do list that remembers.
- **Week 6:** SydraPandas. End with a data report on a real CSV.
- **Week 7:** errors, tests, safe mode. End with a tested program and a
  discussion of running untrusted code.
- **Week 8:** compiler and packaging. End with a standalone executable
  students can share.

Run student code with `--safe` and a timeout when marking submissions.
Use the three styles deliberately: teach one style first, then show the
same program in the other two, so students see that languages differ in
spelling more than in ideas. That insight, carried into Python,
JavaScript and Dart courses, is Sydra's gift to a classroom even when
Sydra itself is not the final language.

---

**Sydra.** Created by **Md. Sajedur Rahman**, 2026. MIT License: free for
everyone, everywhere. https://sydra-lang.vercel.app
