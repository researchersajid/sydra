#!/usr/bin/env python3
"""Sydra REPL — interactive read-eval-print loop (added 2026-12-15).

Start it with bare `sydra` (no arguments) or `sydra repl`
(add `--safe` for safe mode). It can also be run directly:
    python3 sydra_repl.py            # interactive session
    python3 sydra_repl.py --safe     # safe mode (blocked imports etc.)
    echo '1 + 2' | python3 sydra_repl.py   # piped: no prompts, echoes results

Behaviour:
- One persistent environment: variables, functions and classes defined
  on earlier lines stay available for the whole session.
- A trailing expression statement echoes its value (like Python/Node),
  except null, so `print(x)` does not print a second line.
- Multi-line input: while braces/parens/brackets are unbalanced (or a
  string is unterminated) the prompt switches to `... ` and lines keep
  accumulating. A blank line forces evaluation of the buffered input.
- Errors are reported as `Sydra error: ...` and never kill the session.
- Commands: :help  :vars  :load <file.syd>  :clear  :exit / :quit
- Ctrl-C cancels the current (possibly multi-line) input; Ctrl-D exits.
- Line editing/history via readline when available (Unix; on Windows
  it is simply absent and input still works).
- Prompts are only shown on a real terminal, so piped input produces
  clean, scriptable output.
"""

import os
import sys

# Locate sydra.py: next to this file (normal layout), otherwise
# SYDRA_HOME, otherwise the development workspace location.
_HERE = os.path.dirname(os.path.abspath(__file__))
for _candidate in (
    _HERE,
    os.environ.get("SYDRA_HOME", ""),
    os.path.expanduser("~/workspace/sydra"),
):
    if _candidate and os.path.isfile(os.path.join(_candidate, "sydra.py")):
        if _candidate not in sys.path:
            sys.path.insert(0, _candidate)
        break

import sydra  # noqa: E402

BANNER = (
    f"Sydra {sydra.VERSION} REPL — the best of Python, Dart, and JavaScript\n"
    "Type :help for commands, :exit to quit."
)

HELP = """Commands:
  :help            show this help
  :vars            list names defined in this session
  :load <file>     run a .syd file in this session (definitions stay)
  :clear           forget everything defined in this session
  :exit / :quit    leave the REPL
Anything else is Sydra code. A trailing expression echoes its value.
Unbalanced { ( [ continues on the next line; a blank line runs it."""


def _incomplete(src):
    """True while src looks unfinished: unbalanced brackets or an
    unterminated string/comment. Strings and comments are skipped so
    brackets inside them do not count."""
    depth = {"{": 0, "(": 0, "[": 0}
    pairs = {"}": "{", ")": "(", "]": "["}
    i, n = 0, len(src)
    while i < n:
        c = src[i]
        two = src[i:i + 2]
        if two in ("//", "# ") or c == "#":
            j = src.find("\n", i)
            i = n if j < 0 else j
            continue
        if two == "/*":
            j = src.find("*/", i + 2)
            if j < 0:
                return True
            i = j + 2
            continue
        if c in "\"'`":
            quote = c
            if src[i:i + 3] == quote * 3:
                j = src.find(quote * 3, i + 3)
                if j < 0:
                    return True
                i = j + 3
                continue
            i += 1
            closed = False
            while i < n:
                if src[i] == "\\":
                    i += 2
                    continue
                if src[i] == quote:
                    closed = True
                    i += 1
                    break
                if src[i] == "\n":
                    break
                i += 1
            if not closed:
                return True
            continue
        if c in depth:
            depth[c] += 1
        elif c in pairs:
            depth[pairs[c]] -= 1
        i += 1
    return any(v > 0 for v in depth.values())


class Repl:
    def __init__(self, safe=False, out=None):
        if safe:
            sydra.SAFE_MODE = True
        self.env = sydra.Env()
        self.out = out if out is not None else sys.stdout

    def _print(self, *args):
        print(*args, file=self.out)

    def eval_source(self, src):
        """Run one complete chunk; echo a trailing expression value.
        Returns True on success. Errors are reported, never raised."""
        try:
            stmts = sydra.parse_program(src)
            if stmts and stmts[-1][0] == "expr":
                sydra.run(stmts[:-1], self.env)
                value = sydra.ev(stmts[-1][1], self.env)
                if value is not None:
                    self._print(sydra.fmt(value))
            else:
                sydra.run(stmts, self.env)
            return True
        except sydra.SydraThrow as t:
            self._print(f"Sydra error: {sydra.fmt(t.value)}")
        except sydra.Return:
            self._print("Sydra error: return outside a function")
        except (sydra.Break, sydra.Continue):
            self._print("Sydra error: break/continue outside a loop")
        except RecursionError:
            self._print("Sydra error: maximum recursion depth exceeded")
        except (SyntaxError, NameError, TypeError, ValueError, LookupError,
                ArithmeticError, PermissionError, AttributeError,
                RuntimeError, ImportError, OSError, UnicodeError,
                StopIteration, AssertionError) as e:
            self._print(f"Sydra error: {e}")
        return False

    def command(self, line):
        """Handle a :command. Returns 'exit' to leave, else None."""
        parts = line[1:].strip().split(None, 1)
        name = parts[0].lower() if parts else ""
        arg = parts[1].strip() if len(parts) > 1 else ""
        if name in ("exit", "quit"):
            return "exit"
        if name == "help":
            self._print(HELP)
        elif name == "vars":
            names = sorted(self.env.vars)
            self._print(", ".join(names) if names else "(nothing defined yet)")
        elif name == "clear":
            self.env = sydra.Env()
            self._print("Session cleared.")
        elif name == "load":
            if not arg:
                self._print("Sydra error: :load needs a file path")
            else:
                try:
                    with open(arg, encoding="utf-8") as f:
                        src = f.read()
                except OSError as e:
                    self._print(f"Sydra error: cannot read '{arg}': {e.strerror}")
                else:
                    if self.eval_source(src):
                        self._print(f"Loaded {arg}")
        else:
            self._print(f"Sydra error: unknown command ':{name}' (try :help)")
        return None

    def run(self, instream=None):
        instream = instream if instream is not None else sys.stdin
        interactive = instream.isatty()
        if interactive:
            try:
                import readline  # noqa: F401  (history + line editing)
            except ImportError:
                pass
            self._print(BANNER)
        buffer = []
        while True:
            prompt = ""
            if interactive:
                prompt = "... " if buffer else "sydra> "
            try:
                line = input(prompt) if interactive else instream.readline()
            except EOFError:
                if interactive:
                    self._print()
                break
            except KeyboardInterrupt:
                buffer = []
                if interactive:
                    self._print("\n(cancelled — :exit to quit)")
                continue
            if not interactive and line == "":
                break  # EOF on a pipe
            line = line.rstrip("\n")
            if not buffer and line.strip().startswith(":"):
                if self.command(line.strip()) == "exit":
                    break
                continue
            if not buffer and not line.strip():
                continue
            buffer.append(line)
            src = "\n".join(buffer)
            if _incomplete(src) and line.strip():
                continue  # wait for more lines; blank line forces run
            buffer = []
            self.eval_source(src)
        # finish any async tasks still running so their output/errors
        # are not lost when the session ends
        try:
            sydra._join_pending_tasks()
        except sydra.SydraThrow as t:
            self._print(f"Sydra error: {sydra.fmt(t.value)}")
        except Exception as e:
            self._print(f"Sydra error: {e}")
        return 0


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    if argv and argv[0] in ("-h", "--help"):
        print(__doc__)
        return 0
    unknown = [a for a in argv if a != "--safe"]
    if unknown:
        print(f"Sydra error: unknown REPL option '{unknown[0]}' "
              "(only --safe is supported)", file=sys.stderr)
        return 1
    return Repl(safe="--safe" in argv).run()


if __name__ == "__main__":
    sys.exit(main())
