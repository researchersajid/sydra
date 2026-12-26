# Changelog

## Unreleased — human helpers in compiled mode

- `reverse`, `upper`, `lower`, `trim`, `title`, `words`, `join`,
  `average`, `mean`, `clamp`, `first`, `last` and `isEmpty` now work in
  compiled mode too, with the same results and error messages as the
  interpreter — so `print(reverse("Sydra"));` and
  `print(average([92, 88]));` compile to a native executable instead of
  failing with "not supported in compiled mode yet".
- Text is handled by UTF-8 codepoint (Bengali/emoji stay whole);
  case mapping is ASCII in compiled mode.

## 0.1.0 — first public release, install + version

- `sydra --version` (also `-V` / `sydra version`) prints the installed
  version, e.g. `Sydra 0.1.0`; listed in `sydra --help`. The REPL banner
  shows the version too.
- `install.sh` for Linux/macOS: installs `sydra` into `~/.local/bin`
  (`--system` for `/usr/local/bin`), adds it to PATH, and verifies with
  `sydra --version` — so Sydra runs from any terminal, like Python.
  The Windows installer already adds the install folder to PATH; verify
  in a new CMD/PowerShell with `sydra --version`.

## Unreleased — chr() / ord() builtins

- New `chr(n)` and `ord(s)` builtins in interpreter and compiled mode:
  Unicode code points, so `chr(2453)` is the Bengali letter and
  `ord(chr(128512))` round-trips an emoji. `chr(0)` keeps its NUL
  character (`len(chr(0)) == 1`). Out-of-range code points, surrogate
  values, non-int arguments and multi-character `ord()` input raise a
  catchable error with the same message in both modes.

## 2026-12-15 — interactive REPL

- New `sydra repl` command (add `--safe` for safe mode): try Sydra code
  line by line with a persistent session — variables, functions and
  classes stay defined between lines. Bare `sydra` with no arguments
  also starts the REPL, like Python/Node.
- A trailing expression echoes its value (`x + 2` prints `42`);
  `print(...)` does not echo an extra `null`.
- Multi-line input: unbalanced `{ ( [` continues with a `... ` prompt;
  a blank line runs the buffered input.
- Session commands: `:help`, `:vars`, `:load <file.syd>`, `:clear`,
  `:exit`. Errors are reported and never end the session.
- Piped input produces clean output without prompts, so the REPL can be
  scripted and tested.
- Anonymous functions can now be passed as arguments and assigned to
  variables: `apply(fn(x) { return x * 2; }, 21)`,
  `var g = function(x) { return x + 1; };`, `fn(x = 5) => x * 2`
  (interpreter and compiled mode; regression test
  `anonymous_fn_argument`).
