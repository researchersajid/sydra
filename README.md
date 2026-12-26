# Sydra

**The familiar parts of Python, JavaScript and Dart — in one small language.**
Created by **Md. Sajedur Rahman**, 2026. Files end in `.syd`.

If you already know Python, JavaScript or Dart, Sydra code will look familiar
on day one: Python-style `print`, lists, dicts and comprehensions; JavaScript
`var`/`let`/`const`, template strings and arrow functions; Dart typed
variables, null safety and classes. Use types when you want safety, skip them
when you want a quick script.

## Downloads — pick yours

| Download | For | Python needed? |
|---|---|---|
| `sydra-linux-x86_64.tar.gz` (8.9 MB) | Linux 64-bit: standalone `sydra` executable + examples | **No** |
| `SydraSetup.exe` / `sydra.exe` | Windows installer / standalone program | **No** |
| `sydra-source.zip` (143 KB) | Source code, all platforms, the full book | Yes, Python 3 |

**Linux:** `tar -xzf sydra-linux-x86_64.tar.gz && cd sydra-linux-x86_64`,
then `./sydra run examples/hello.syd` or `./sydra repl`. The executable
bundles the engine, REPL and SydraPandas/NumPy/JSON packages
(built on Ubuntu, glibc 2.39+).

**Windows:** run `SydraSetup.exe` (installs to Program Files, adds
`sydra` to PATH), or just run the standalone `sydra.exe`. Honest status:
the Windows build is produced by `windows/build_windows.bat` in the
source zip — a Windows `.exe` must be built on Windows, so if no
`SydraSetup.exe` is attached to the release yet, that one build step
on a Windows PC is still pending. See `windows/README-WINDOWS.md`.

**From source** (any platform with Python 3): download
`sydra-source.zip`, unzip it, then:

```bash
cd sydra
python3 sydra.py run examples/hello.syd
```

That prints:

```
Hello, Ayesha from Dhaka!
42
```

No Python at run time? Compile to a standalone executable instead
(needs a C compiler on the build machine):

```bash
python3 sydra.py compile examples/hello.syd -o hello
./hello
```

Try code interactively with the REPL:

```bash
python3 sydra.py repl
```

## First program

```sydra
String name = "Ayesha";
var city = "Dhaka";
print("Hello, ${name} from ${city}!");

int add(int a, int b) {
    return a + b;
}
print(add(10, 32));
```

More runnable examples are in `examples/` — Python style, JavaScript style,
Dart style, classes, error handling and data work with the bundled
SydraPandas package.

## What is inside

- Typed and untyped variables, null safety (`String? name;`, `user?.name`)
- Classes with single inheritance, `implements`, getters/setters, `static`, enums
- `try` / `catch` / `finally` (Python-style `except` also works)
- List comprehensions, slicing, spread, destructuring, template strings
- An interactive REPL and a native compiler (`.syd` → C → machine code)
- Bundled packages written in Sydra itself: SydraNumPy, SydraPandas, SydraJSON
- A `--safe` mode that blocks dangerous imports and file access

The core is deliberately small and light, so it stays usable on modest
hardware. Heavier things belong in optional packages, not in the core.

## Honest limits (read before you rely on it)

Sydra is young. Known limits today:

- **Speed:** interpreted Sydra is not faster than Python; on the author's own
  machine it was slower. Compiled programs are native executables, but no
  benchmark crown is claimed.
- **Multiple inheritance does not work yet** — a class gets only its first
  parent's methods. Single, multilevel and hierarchical inheritance work.
- **`async`/`await` syntax exists but runs synchronously today.** There is no
  real event loop yet.
- **macOS is untested on a real Mac.** Windows and Linux are tested.
- **No package registry yet** (no pip/npm equivalent) and no debugger.
- The standard library is small compared with Python's.

## License

MIT — see `LICENSE`. Free to use, copy and modify, with credit.

## Author

Md. Sajedur Rahman — https://github.com/researchersajid
