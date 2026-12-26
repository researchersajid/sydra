#!/usr/bin/env python3
"""Sydra — a standard programming language combining the best of Python, Dart, and JavaScript.
Created by Md. Sajedur Rahman (Dinajpur, Bangladesh), 2026.

Design (best term from each language, perfectly organized):
  Python    : print(), list [ ], dict { }, for x in xs, import sydranumpy as np, no main() required
  Dart      : typed variables (int age = 26;), null safety (String? name),
              functions with return type (int add(int a, int b) { return a + b; }),
              arrow functions (=>), class / extends / implements, async / await
  Multiple inheritance: class C extends A, B (C3 method resolution order,
              like Python; see _mro). Async functions run as real concurrent
              tasks (threads) in interpreted mode; await waits for the result.
  JavaScript: var / let / const, { } blocks, template strings "Hello ${name}"
  Case-insensitive types: string, String, STRING all work.

Run interpreted : sydra run program.syd        (all features, incl. Python imports)
Compile native  : sydra compile program.syd    (Sydra -> C -> machine code;
                  the executable runs WITHOUT Python)
"""
import sys, re, os, math, random, time, importlib, subprocess, asyncio, types, threading

VERSION = "0.1.0"

SAFE_MODE = False
# Safe mode uses an ALLOWLIST: a blocklist can always be bypassed through some
# module nobody thought of (pickle, io, glob, code, runpy...). Only these
# pure-computation modules may be imported in safe mode.
SAFE_ALLOWED_MODULES = {"math", "random", "time", "json", "statistics",
                        "datetime", "collections", "itertools", "string",
                        "decimal", "fractions"}

KEYWORDS = {"var","let","const","if","else","while","for","in","return","class",
            "extends","implements","import","as","async","await","true","false",
            "null","new","this","break","continue",
            # JavaScript / Dart / Python friendly aliases
            "function","def","final","late","elif","pass","and","or","not",
            "from","lambda","undefined","of",
            # error handling / control flow / OOP (2026-12-14 gap closure)
            "try","catch","finally","except","throw","raise","switch","case",
            "default","do","assert","del","global","enum","static","get","set",
            "super","is","export","abstract","interface","typedef","nonlocal"}
TYPES = {"int","double","float","num","string","bool","void","list","map","dynamic"}

TOKEN_RE = re.compile(r"""
    (?P<comment>//[^\n]*|/\*.*?\*/|\#[^\n]*)
  | (?P<string>(?:[fF]|[rR][fF]|[fF][rR])?(?:\x22\x22\x22.*?\x22\x22\x22|\x27\x27\x27.*?\x27\x27\x27)|(?:[fF]|[rR][fF]|[fF][rR])?"(?:[^"\\]|\\.)*"|(?:[fF]|[rR][fF]|[fF][rR])?'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)
  | (?P<number>0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+
              |\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?
              |\d[\d_]*\.(?![\d.])
              |\.\d+(?:[eE][+-]?\d+)?)
  | (?P<op>===|!==|\?\?=|\|\|=|&&=|\.\.\.|\.\.=|\?\.|\*\*|<<|>>|\.\.
          |\?\?|==|!=|<=|>=|=>|\+\+|--|&&|\|\||\+=|-=|\*=|/=|%=
          |[-+*/%<>=(){},.;?\[\]:!&|^~])
  | (?P<name>[A-Za-z_][A-Za-z0-9_]*)
  | (?P<ws>\s+)
""", re.VERBOSE | re.DOTALL)


def _scan_quoted(src, i):
    """i at opening quote (' or "); return index just past closing quote."""
    q = src[i]; i += 1
    while i < len(src):
        if src[i] == "\\":
            i += 2; continue
        if src[i] == q:
            return i + 1
        i += 1
    return i

def _scan_template_literal(src, i):
    """i at opening backtick; return index just past closing backtick.
    Handles nested template literals inside ${...} (JavaScript style)."""
    i += 1
    while i < len(src):
        c = src[i]
        if c == "\\":
            i += 2; continue
        if c == "`":
            return i + 1
        if c == "$" and i + 1 < len(src) and src[i + 1] == "{":
            i = _scan_braced_expr(src, i + 2)
            continue
        i += 1
    return i

def _scan_braced_expr(src, i):
    """i just after '${' or '{'; return index just past matching '}'."""
    depth = 1
    while i < len(src) and depth:
        c = src[i]
        if c in ("'", '"'):
            i = _scan_quoted(src, i); continue
        if c == "`":
            i = _scan_template_literal(src, i); continue
        if c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return i + 1
        i += 1
    return i

def _scan_fstring(src, i):
    """i at f/F (or rf/fr) prefix; return index just past the f-string.
    Quotes inside {...} do not end the string (Python 3.12 style)."""
    while i < len(src) and src[i] in "fFrR":
        i += 1
    q = src[i]
    triple = src[i:i + 3] == q * 3
    i += 3 if triple else 1
    while i < len(src):
        c = src[i]
        if c == "\\":
            i += 2; continue
        if triple and src[i:i + 3] == q * 3:
            return i + 3
        if not triple and c == q:
            return i + 1
        if c == "{" :
            if i + 1 < len(src) and src[i + 1] == "{":
                i += 2; continue
            i = _scan_braced_expr(src, i + 1)
            continue
        i += 1
    return i

def lex(src, return_pos=False):

    toks, positions, pos = [], [], 0
    while pos < len(src):
        # Backtick templates and f-strings need nesting-aware scanning
        # (nested `...${`...`}...`, f"{d[\"score\"]}").
        _is_fstring = (src[pos] in "fF" and pos + 1 < len(src)
                       and src[pos + 1] in "\"'") or \
                      (src[pos:pos + 2].lower() in ("rf", "fr")
                       and pos + 2 < len(src) and src[pos + 2] in "\"'")
        if src[pos] == "`" or _is_fstring:
            start = pos
            pos = (_scan_template_literal(src, pos) if src[pos] == "`"
                   else _scan_fstring(src, pos))
            toks.append(("string", src[start:pos]))
            positions.append(src.count("\n", 0, start) + 1)
            continue
        m = TOKEN_RE.match(src, pos)
        if not m:
            line = src.count("\n", 0, pos) + 1
            raise SyntaxError(f"Unexpected character: {src[pos]!r} (line {line})")
        start = pos
        pos = m.end()
        kind, val = m.lastgroup, m.group()
        if kind in ("ws", "comment"): continue
        if kind == "name":
            if val == "True": kind, val = "true", "true"
            elif val == "False": kind, val = "false", "false"
            elif val == "None": kind, val = "null", "null"
            else:
                low = val.lower()
                if low in KEYWORDS: kind, val = low, low
                elif low in TYPES: kind, val = "type", low
        toks.append((kind, val))
        positions.append(src.count("\n", 0, start) + 1)
    toks.append(("EOF", ""))
    positions.append(src.count("\n") + 1)
    return (toks, positions) if return_pos else toks

_LAMBDA_COUNTER = [0]
def _preprocess_python_blocks(src):
    """Python-style indentation: a line ending in ':' followed by more
    indented lines becomes a { } block. Brace-style code is untouched."""
    lines = src.split("\n")
    out = []
    stack = [0]
    bracket_depth = 0
    pending_open = False
    in_triple = None
    for raw in lines:
        if in_triple:
            out.append(raw)
            if in_triple in raw:
                in_triple = None
            continue
        _triples = [q for q in (chr(34)*3, chr(39)*3) if raw.count(q) % 2 == 1]
        if _triples:
            in_triple = _triples[0]
            out.append(raw)
            continue
        stripped = raw.strip()
        if not stripped or stripped.startswith("//") or stripped.startswith("#"):
            out.append(raw)
            continue
        indent = len(raw) - len(raw.lstrip(" "))
        indent += 3 * (len(raw) - len(raw.lstrip("\t")))
        if bracket_depth == 0:
            if pending_open and indent > stack[-1]:
                stack.append(indent)
            pending_open = False
            while indent < stack[-1]:
                stack.pop()
                out.append(" " * stack[-1] + "}")
        # bracket depth, ignoring brackets inside strings (approximation)
        in_str = None
        for ch in raw:
            if in_str:
                if ch == in_str:
                    in_str = None
            elif ch in "\"'`":
                in_str = ch
            elif ch in "([{":
                bracket_depth += 1
            elif ch in ")]}":
                bracket_depth -= 1
        if bracket_depth == 0 and stripped.endswith(":") and "{" not in stripped:
            out.append(raw + " {")
            pending_open = True
        else:
            out.append(raw)
    while len(stack) > 1:
        stack.pop()
        out.append("}")
    return "\n".join(out)

def parse_program(src):
    toks, positions = lex(_preprocess_python_blocks(src), return_pos=True)
    return Parser(toks, positions).program()

def _parse_template(body, dollar_name=True):
    """Split a string body into text / ${expression} / $name parts.
    Returns ("str", body) when there is no interpolation, else
    ("template", [text, expr_node, text, ...])."""
    parts, buf, i, n = [], [], 0, len(body)
    def flush():
        if buf:
            parts.append("".join(buf)); buf.clear()
    while i < n:
        c = body[i]
        if c == "\\" and i + 1 < n:
            buf.append(body[i:i + 2]); i += 2; continue
        if c == "$" and i + 1 < n and body[i + 1] == "{":
            depth, j, in_str = 1, i + 2, None
            while j < n and depth:
                ch = body[j]
                if in_str:
                    if ch == "\\": j += 1
                    elif ch == in_str: in_str = None
                elif ch in ('"', "'", "`"):
                    in_str = ch
                elif ch == "{":
                    depth += 1
                elif ch == "}":
                    depth -= 1
                    if depth == 0: break
                j += 1
            if depth:
                raise SyntaxError("unterminated ${...} in string template")
            inner = body[i + 2:j].strip()
            if not inner:
                raise SyntaxError("empty ${} in string template")
            sub = Parser(lex(inner))
            node = sub.expr()
            if sub.peek()[0] != "EOF":
                raise SyntaxError(f"invalid expression in template: ${{{inner}}}")
            flush(); parts.append(node); i = j + 1; continue
        if dollar_name and c == "$" and i + 1 < n and (body[i + 1].isalpha() or body[i + 1] == "_"):
            j = i + 1
            while j < n and (body[j].isalnum() or body[j] == "_"): j += 1
            flush(); parts.append(("var", body[i + 1:j])); i = j; continue
        buf.append(c); i += 1
    flush()
    if not any(isinstance(x, tuple) for x in parts):
        return ("str", body)
    return ("template", parts)


def _parse_fstring(body):
    """Python f-string: f"...{expr}..." with {{ }} escapes, optional
    !r/!s conversion and :format-spec (e.g. {cgpa:.2f})."""
    parts, buf, i, n = [], [], 0, len(body)
    def flush():
        if buf:
            parts.append("".join(buf)); buf.clear()
    while i < n:
        c = body[i]
        if c == "\\" and i + 1 < n:
            buf.append(body[i:i + 2]); i += 2; continue
        if c == "{" and i + 1 < n and body[i + 1] == "{":
            buf.append("{"); i += 2; continue
        if c == "}" and i + 1 < n and body[i + 1] == "}":
            buf.append("}"); i += 2; continue
        if c == "{":
            depth, j, in_str = 1, i + 1, None
            while j < n and depth:
                ch = body[j]
                if in_str:
                    if ch == "\\": j += 1
                    elif ch == in_str: in_str = None
                elif ch in ('"', "'", "`"):
                    in_str = ch
                elif ch == "{":
                    depth += 1
                elif ch == "}":
                    depth -= 1
                    if depth == 0: break
                j += 1
            if depth:
                raise SyntaxError("unterminated {...} in f-string")
            inner = body[i + 1:j].strip()
            if not inner:
                raise SyntaxError("empty {} in f-string")
            sub = Parser(lex(inner))
            node = sub.expr()
            conv, spec = None, ""
            if sub.peek() == ("op", "!"):
                sub.next()
                conv = sub.expect("name")[1]
                if conv not in ("r", "s"):
                    raise SyntaxError(f"unsupported f-string conversion !{conv}")
            if sub.peek() == ("op", ":"):
                sub.next()
                spec_parts = []
                while sub.peek()[0] != "EOF":
                    spec_parts.append(sub.next()[1])
                spec = "".join(spec_parts)
            if sub.peek()[0] != "EOF":
                raise SyntaxError(f"invalid expression in f-string: {{{inner}}}")
            if conv or spec:
                node = ("fformat", node, spec, conv)
            flush(); parts.append(node); i = j + 1; continue
        buf.append(c); i += 1
    flush()
    if not any(isinstance(x, tuple) for x in parts):
        return ("str", "".join(parts))
    return ("template", parts)

class Parser:
    def __init__(self, toks, positions=None):
        self.toks, self.i = toks, 0
        self.positions = positions or [0] * len(toks)
        self.custom_types = set()
    def _line(self):
        ln = self.positions[min(self.i, len(self.positions) - 1)]
        return f" (line {ln})" if ln else ""
    def peek(self, ahead=0): return self.toks[min(self.i + ahead, len(self.toks) - 1)]
    def next(self):
        t = self.toks[self.i]; self.i += 1; return t
    def expect(self, kind, val=None):
        t = self.next()
        if t[0] != kind or (val is not None and t[1] != val):
            raise SyntaxError(f"Expected {val or kind}, got {t[1]!r}{self._line()}")
        return t
    def accept(self, kind, val=None):
        if self.peek()[0] == kind and (val is None or self.peek()[1] == val):
            self.next(); return True
        return False
    def semi(self): self.accept("op", ";")
    def expect_name_or_type(self):
        # type words (num, float, string...) may also be variable names
        if self.peek()[0] in ("name", "type"):
            return self.next()[1]
        return self.expect("name")[1]
    def _module_name(self):
        # module names may collide with type words (e.g. `import string`)
        if self.peek()[0] in ("name", "type"):
            mod = self.next()[1]
        else:
            mod = self.expect("name")[1]
        while self.accept("op", "."):
            mod += "." + self.expect("name")[1]
        return mod
    def _body(self):
        # { block }  |  : { block }  |  : single-statement   (Python style)
        self.accept("op", ":")
        if self.peek() == ("op", "{"):
            return self.block()
        return [self.stmt()]
    def _cond(self):
        # ( cond )  or bare cond followed by { or :   (Python style)
        if self.peek() == ("op", "("):
            # could be parenthesised condition; parse expr inside parens
            save = self.i
            self.next(); cond = self.expr()
            if self.accept("op", ")"):
                return cond
            self.i = save
        return self.expr()
    def program(self):
        out = []
        while self.peek()[0] != "EOF": out.append(self.stmt())
        return out
    def block(self):
        self.expect("op", "{"); out = []
        while self.peek() != ("op", "}"): out.append(self.stmt())
        self.next(); return out
    def is_function_decl(self):
        # type name ( ... ) { or =>   |   async type name (   |   List<int> f(
        i = self.i
        if self.toks[i][0] == "async": i += 1
        if i + 2 >= len(self.toks): return False
        if self.toks[i][0] != "type":
            return False
        if self.toks[i+1] == ("op", "<"):
            depth, j = 0, i + 1
            while j < len(self.toks):
                if self.toks[j] == ("op", "<"): depth += 1
                elif self.toks[j] == ("op", ">"):
                    depth -= 1
                    if depth == 0:
                        return (j + 2 < len(self.toks)
                                and self.toks[j+1][0] in ("name", "type", "get", "set")
                                and self.toks[j+2] == ("op", "("))
                elif self.toks[j] == ("op", ">>"):
                    depth -= 2
                    if depth <= 0:
                        return (j + 2 < len(self.toks)
                                and self.toks[j+1][0] in ("name", "type", "get", "set")
                                and self.toks[j+2] == ("op", "("))
                j += 1
            return False
        return (self.toks[i+1][0] in ("name", "type", "get", "set")
                and self.toks[i+2] == ("op", "("))
    def is_bare_function_decl(self):
        # name ( params ) { ... }  or  name ( params ) => expr   (no return type)
        if self.peek()[0] != "name" or self.peek(1) != ("op", "("):
            return False
        depth, i = 0, self.i + 1
        while i < len(self.toks):
            if self.toks[i] == ("op", "("): depth += 1
            elif self.toks[i] == ("op", ")"):
                depth -= 1
                if depth == 0:
                    return i + 1 < len(self.toks) and self.toks[i+1] in (("op", "{"), ("op", "=>"))
            i += 1
        return False
    # ---------- parser helpers (2026-12-14 gap closure) ----------
    def _skip_generics(self):
        # List<int>, Map<String, List<int>> : type arguments are accepted
        # and ignored (Sydra types are documentation + runtime checks).
        if self.peek() != ("op", "<"):
            return
        depth = 0
        while True:
            kind, val = self.next()
            if kind == "EOF":
                raise SyntaxError(f"unterminated type arguments{self._line()}")
            if val == "<":
                depth += 1
            elif val == ">":
                depth -= 1
                if depth == 0:
                    return
            elif val == ">>":
                depth -= 2
                if depth <= 0:
                    return
    def _is_type_start(self, ahead=0):
        kind, val = self.peek(ahead)
        return kind == "type" or (kind == "name" and val in self.custom_types)
    def _pattern(self):
        # [a, b = 1, ...rest]  |  {name, age: years, ...rest}
        if self.accept("op", "["):
            items, rest = [], None
            if self.peek() != ("op", "]"):
                while True:
                    if self.accept("op", "..."):
                        rest = self.expect("name")[1]
                    else:
                        nm = self.expect("name")[1]
                        default = self.expr() if self.accept("op", "=") else None
                        items.append((nm, default))
                    if not self.accept("op", ","):
                        break
                    if self.peek() == ("op", "]"):
                        break
            self.expect("op", "]")
            return ("listpat", items, rest)
        self.expect("op", "{")
        items, rest = [], None
        if self.peek() != ("op", "}"):
            while True:
                if self.accept("op", "..."):
                    rest = self.expect("name")[1]
                else:
                    key = self.next()[1]  # name or keyword-ish key
                    nm = key
                    if self.accept("op", ":"):
                        nm = self.expect("name")[1]
                    default = self.expr() if self.accept("op", "=") else None
                    items.append((key, nm, default))
                if not self.accept("op", ","):
                    break
                if self.peek() == ("op", "}"):
                    break
        self.expect("op", "}")
        return ("dictpat", items, rest)
    def _declare_rest(self, tname, nullable, is_const, is_late):
        # one declaration, possibly destructuring or comma-separated
        if self.peek() in (("op", "["), ("op", "{")):
            pattern = self._pattern()
            self.expect("op", "=")
            init = self.expr()
            self.semi()
            return ("destructure", pattern, init, is_const)
        stmts = []
        while True:
            name = self.expect_name_or_type()
            init = None
            if self.accept("op", "="):
                init = self.expr()
            stmts.append(("declare", tname, nullable, name, init, is_const, is_late))
            if not self.accept("op", ","):
                break
        self.semi()
        return stmts[0] if len(stmts) == 1 else ("seq", stmts)
    def _enum_decl(self):
        self.next()  # enum
        name = self.expect("name")[1]
        self.expect("op", "{")
        pairs, values = [], []
        index = 0
        while self.peek() != ("op", "}"):
            member = self.next()[1]
            if self.accept("op", "="):
                value = self.expr()
            else:
                value = ("str", f"{name}.{member}")
            pairs.append((("str", member), value))
            values.append(value)
            index += 1
            if not self.accept("op", ","):
                break
            if self.peek() == ("op", "}"):
                break
        self.expect("op", "}")
        self.semi()
        pairs.append((("str", "values"), ("list", values)))
        # enum values are strings "Color.red" (or the explicit value);
        # Color.red works through dict dot access in both modes.
        return ("declare", None, False, name, ("dict", pairs), True, False)
    def _try_stmt(self):
        self.next()  # try
        body = self._body()
        catch_name, catch_body, finally_body, else_body = None, [], [], []
        self._try_had_catch = self.peek()[0] in ("catch", "except")
        if self.peek()[0] in ("catch", "except"):
            self.next()
            if self.accept("op", "("):
                # catch (e)  |  except (TypeError as e) -- type is ignored
                parts = []
                while self.peek() != ("op", ")"):
                    parts.append(self.next()[1])
                    self.accept("op", ",")
                self.expect("op", ")")
                catch_name = parts[-1] if parts else None
                if catch_name in ("as",):
                    catch_name = None
            elif self.peek()[0] == "name":
                catch_name = self.next()[1]
                if self.accept("as"):
                    catch_name = self.expect("name")[1]
            catch_body = self._body()
        if self.accept("else"):
            else_body = self._body()
        if self.accept("finally"):
            finally_body = self._body()
        if not catch_body and not finally_body and not else_body:
            raise SyntaxError(f"try needs a catch/except or finally block{self._line()}")
        return ("try", body, catch_name, catch_body, finally_body, else_body,
                catch_name is not None or bool(catch_body) or
                self._try_had_catch)
    def _switch_stmt(self):
        self.next()  # switch
        subject = self._cond()
        self.accept("op", ":")
        self.expect("op", "{")
        cases = []
        while self.peek() != ("op", "}"):
            if self.accept("case"):
                exprs = [self.expr()]
                while self.accept("op", ","):
                    exprs.append(self.expr())
                self.expect("op", ":")
            elif self.accept("default"):
                exprs = None
                self.expect("op", ":")
            else:
                raise SyntaxError(f"expected case/default in switch, got {self.peek()[1]!r}{self._line()}")
            body = []
            while self.peek()[0] not in ("case", "default") and self.peek() != ("op", "}"):
                body.append(self.stmt())
            cases.append([exprs, body])
        self.next(); self.semi()
        # stacked empty cases fall through to the next case's body
        merged = []
        pending = []
        for exprs, body in cases:
            if not body and exprs is not None:
                pending.extend(exprs)
                continue
            if pending:
                exprs = pending + (exprs or [])
                pending = []
            merged.append((exprs, body))
        if pending:
            merged.append((pending, []))
        return ("switch", subject, merged)
    def _class_decl(self, is_interface=False):
        self.next()  # class / interface
        name = self.expect("name")[1]
        self._skip_generics()
        parents = []
        if self.accept("extends"):
            parents.append(self.expect("name")[1])
            self._skip_generics()
            while self.accept("op", ","):
                parents.append(self.expect("name")[1])
                self._skip_generics()
        if self.accept("implements"):
            self.expect("name"); self._skip_generics()
            while self.accept("op", ","):
                self.expect("name"); self._skip_generics()
        self.accept("op", ":")
        self.expect("op", "{")
        fields, methods, defaults = [], {}, {}
        getters, setters, statics, constructor = {}, {}, {}, None
        while self.peek() != ("op", "}"):
            is_static = self.accept("static")
            self.accept("abstract")
            kind, val = self.peek()
            # getter: get name { } / type get name => expr;
            if kind == "get" and self.peek(1)[0] in ("name", "type") and \
                    self.peek(2) in (("op", "{"), ("op", "=>"), ("op", ":")):
                self.next()
                gname = self.next()[1]
                fn = self._function_rest(gname, False, no_params=True)
                if is_static:
                    statics[gname] = ("getter", fn)
                else:
                    getters[gname] = fn
                continue
            if kind in ("type", "name") and self.peek(1)[0] == "get" and \
                    self.peek(2)[0] in ("name", "type"):
                self.next(); self.next()
                gname = self.next()[1]
                fn = self._function_rest(gname, False, no_params=True)
                if is_static:
                    statics[gname] = ("getter", fn)
                else:
                    getters[gname] = fn
                continue
            # setter: set name(value) { }
            if kind == "set" and self.peek(1)[0] in ("name", "type") and \
                    self.peek(2) == ("op", "("):
                self.next()
                sname = self.next()[1]
                fn = self._function_rest(sname, False)
                if is_static:
                    statics[sname] = ("setter", fn)
                else:
                    setters[sname] = fn
                continue
            if kind in ("type", "name") and self.peek(1)[0] == "set" and \
                    self.peek(2)[0] in ("name", "type"):
                self.next(); self.next()
                sname = self.next()[1]
                fn = self._function_rest(sname, False)
                if is_static:
                    statics[sname] = ("setter", fn)
                else:
                    setters[sname] = fn
                continue
            # constructor: ClassName(...) / constructor(...) / __init__(...)
            if kind == "name" and val in (name, "constructor", "__init__") and \
                    self.peek(1) == ("op", "("):
                constructor = self.function_decl()
                continue
            if kind in ("def", "function", "async", "get", "set") or \
                    self.is_function_decl() or \
                    (kind in ("name", "type") and self.peek(1) == ("op", "(")) or \
                    (kind == "name" and self.peek(1)[0] in ("name", "type")
                     and self.peek(2) == ("op", "(")):
                m = self.function_decl()
                if is_static:
                    statics[m[1]] = ("method", m)
                else:
                    methods[m[1]] = m
                continue
            # field: [type] name [= default];
            if kind == "name" and self.peek(1) in (("op", ";"), ("op", "=")):
                fname = self.next()[1]
                init = None
                if self.accept("op", "="):
                    init = self.expr()
                self.semi()
                if is_static:
                    statics[fname] = ("field", init)
                else:
                    if fname in fields:
                        raise SyntaxError(f"duplicate field '{fname}' in class '{name}'")
                    fields.append(fname)
                    if init is not None:
                        defaults[fname] = init
                continue
            if kind in ("type", "var", "let", "const", "final", "late", "name"):
                self.next()
                if kind in ("var", "let", "const", "final", "late"):
                    if self.peek()[0] in ("type", "name") and \
                            self.peek(1)[0] == "name":
                        self.next(); self._skip_generics()
                    elif self.peek()[0] == "type":
                        self.next(); self._skip_generics()
                else:
                    self._skip_generics()
                self.accept("op", "?")
                fname = self.expect("name")[1]
                init = None
                if self.accept("op", "="):
                    init = self.expr()
                self.semi()
                if is_static:
                    statics[fname] = ("field", init)
                else:
                    if fname in fields:
                        raise SyntaxError(f"duplicate field '{fname}' in class '{name}'")
                    fields.append(fname)
                    if init is not None:
                        defaults[fname] = init
                continue
            raise SyntaxError(f"Unexpected in class: {self.peek()}{self._line()}")
        self.next(); self.semi()
        return ("class", name, tuple(parents), fields, methods, defaults,
                getters, setters, statics, constructor)
    def stmt(self):
        kind, val = self.peek()
        if kind == "export":
            self.next()
            if self.accept("default"):
                e = self.expr(); self.semi()
                return ("expr", e)
            return self.stmt()
        if kind == "abstract":
            self.next()
            if self.peek()[0] in ("class", "interface"):
                return self._class_decl(self.peek()[0] == "interface")
            raise SyntaxError(f"abstract must precede class/interface{self._line()}")
        if kind == "typedef":
            self.next()
            tname = self.expect("name")[1]
            if self.accept("op", "="):
                while self.peek() not in (("op", ";"), ("op", "}")) and \
                        self.peek()[0] != "EOF":
                    self.next()
            self.semi()
            self.custom_types.add(tname)
            return ("expr", ("null",))
        if kind == "enum":
            return self._enum_decl()
        if kind == "try":
            return self._try_stmt()
        if kind == "switch":
            return self._switch_stmt()
        if kind in ("throw", "raise"):
            self.next()
            if self.peek() in (("op", ";"), ("op", "}")):
                self.semi()
                return ("throw", None)
            e = self.expr(); self.semi()
            return ("throw", e)
        if kind == "do":
            self.next()
            body = self._body()
            self.expect("while")
            cond = self._cond()
            self.semi()
            return ("do", body, cond)
        if kind == "assert":
            self.next()
            cond = self.expr()
            msg = None
            if isinstance(cond, tuple) and cond[0] == "list" and len(cond[1]) == 2:
                cond, msg = cond[1][0], cond[1][1]
            elif self.accept("op", ","):
                msg = self.expr()
            self.semi()
            return ("assert", cond, msg)
        if kind == "del":
            self.next()
            target = self.postfix()
            self.semi()
            return ("del", target)
        if kind == "global":
            self.next()
            names = [self.expect("name")[1]]
            while self.accept("op", ","):
                names.append(self.expect("name")[1])
            self.semi()
            return ("global", names)
        if kind == "nonlocal":
            raise SyntaxError("nonlocal is not supported in Sydra yet "
                              "(use a list/dict/object field or global)")
        if kind == "from":
            self.next()
            mod = self._module_name()
            self.expect("import")
            if self.accept("op", "*"):
                self.semi()
                return ("from_import_all", mod)
            names = []
            self.accept("op", "{")
            while True:
                nm = self.expect("name")[1]
                al = nm
                if self.accept("as"):
                    al = self.expect("name")[1]
                names.append((nm, al))
                if not self.accept("op", ","):
                    break
            self.accept("op", "}")
            self.semi(); return ("from_import", mod, names)
        if kind == "import":
            self.next()
            if self.peek()[0] == "string":
                mod = self.next()[1].strip("\"'")
                if mod.endswith(".syd"):
                    mod = mod[:-4]
                self.semi()
                return ("import", mod, mod.split("/")[-1].split(".")[0])
            stmts = []
            while True:
                mod = self._module_name()
                alias = mod.split(".")[0]
                if self.accept("as"):
                    alias = self.expect("name")[1]
                stmts.append(("import", mod, alias))
                if not self.accept("op", ","):
                    break
            self.semi()
            return stmts[0] if len(stmts) == 1 else ("seq", stmts)
        if kind in ("class", "interface"):
            return self._class_decl(kind == "interface")
        if kind in ("def", "function") or self.is_function_decl() or kind == "async" or self.is_bare_function_decl() or \
                (kind == "name" and self.peek(1)[0] in ("name", "type") and self.peek(2) == ("op", "(")):
            return self.function_decl()
        if kind in ("var", "let", "const", "final", "late"):
            is_const = kind in ("const", "final")
            is_late = kind == "late"
            self.next()
            # late final / final late / const type ...
            while self.peek()[0] in ("final", "late", "const"):
                if self.peek()[0] in ("final", "const"):
                    is_const = True
                if self.peek()[0] == "late":
                    is_late = True
                self.next()
            if (self.peek()[0] in ("type", "name") and
                    (self.peek(1)[0] == "name" or
                     self.peek(1) == ("op", "<"))):
                tname = self.next()[1]
                self._skip_generics()
                nullable = self.accept("op", "?")
                return self._declare_rest(tname, nullable, is_const, is_late)
            return self._declare_rest(None, False, is_const, is_late)
        if (kind == "type" and
                (self.peek(1)[0] in ("name", "type") or
                 self.peek(1) in (("op", "<"), ("op", "?")))) or \
                (kind == "name" and
                 (val in self.custom_types or
                  self.peek(1) == ("op", "<")) and
                 (self.peek(1)[0] == "name" or
                  self.peek(1) == ("op", "<"))):
            tname = self.next()[1]
            self._skip_generics()
            nullable = self.accept("op", "?")
            return self._declare_rest(tname, nullable, False, False)
        if kind == "name" and self.peek(1)[0] == "name" and \
                self.peek(2)[0] == "op" and self.peek(2)[1] in ("=", ";", ","):
            # class-name typed variable: Person p = Person(...);
            tname = self.next()[1]
            return self._declare_rest(tname, False, False, False)
        if kind == "pass":
            self.next(); self.semi(); return ("expr", ("null",))
        if kind == "if":
            self.next(); cond = self._cond()
            then = self._body(); otherwise = []
            if self.peek()[0] == "elif":
                self.toks[self.i] = ("if", "if")
                otherwise = [self.stmt()]
            elif self.accept("else"):
                otherwise = [self.stmt()] if self.peek()[0] in ("if", "elif") else self._body()
            return ("if", cond, then, otherwise)
        if kind == "while":
            self.next(); cond = self._cond()
            body = self._body()
            else_body = self._body() if self.accept("else") else []
            return ("while", cond, body, else_body)
        if kind == "for":
            self.next()
            if self.peek() == ("op", "("):
                save = self.i
                self.next()
                if self.peek()[0] in ("var", "let", "const", "final", "type"):
                    self.next()
                    if self.peek()[0] == "type":
                        self.next(); self._skip_generics()
                if self.peek() in (("op", "["), ("op", "{")):
                    pattern = self._pattern()
                    if self.peek()[0] in ("in", "of"):
                        self.next(); iterable = self.expr()
                        self.expect("op", ")")
                        body = self._body()
                        else_body = self._body() if self.accept("else") else []
                        return ("foreach", pattern, iterable, body, else_body)
                    self.i = save
                else:
                    varname = self.expect("name")[1]
                    if self.peek()[0] in ("in", "of"):
                        self.next(); iterable = self.expr()
                        self.expect("op", ")")
                        body = self._body()
                        else_body = self._body() if self.accept("else") else []
                        return ("foreach", varname, iterable, body, else_body)
                    self.i = save
                self.next()  # (
                init = self.stmt()
                cond = self.expr(); self.expect("op", ";")
                step = self.stmt()
                self.expect("op", ")")
                body = self._body()
                else_body = self._body() if self.accept("else") else []
                return ("forloop", init, cond, step, body, else_body)
            if self.peek()[0] in ("type", "var", "let", "const", "final"):
                self.next()
                if self.peek()[0] == "type":
                    self.next(); self._skip_generics()
            if self.peek() in (("op", "["), ("op", "{")):
                var = self._pattern()
            else:
                var = self.expect("name")[1]
            if self.peek()[0] in ("in", "of"):
                self.next()
            else:
                self.expect("in")
            iterable = self.expr()
            body = self._body()
            else_body = self._body() if self.accept("else") else []
            return ("foreach", var, iterable, body, else_body)
        if kind == "return":
            self.next()
            value = None if self.peek() in (("op", ";"), ("op", "}")) else self.expr()
            self.semi(); return ("return", value)
        if kind in ("break", "continue"):
            self.next(); self.semi(); return (kind,)
        # destructuring assignment: [a, b] = xs;  {name} = person;
        if (kind, val) in (("op", "["), ("op", "{")):
            save = self.i
            try:
                pattern = self._pattern()
                if self.accept("op", "="):
                    init = self.expr(); self.semi()
                    return ("destructure", pattern, init, False)
                self.i = save
            except SyntaxError:
                self.i = save
        # tuple assignment: a, b = 1, 2   /   a, b = pair;
        if kind == "name" and self.peek(1) == ("op", ","):
            save = self.i
            names = []
            ok = True
            while True:
                if self.peek()[0] != "name":
                    ok = False; break
                names.append(self.next()[1])
                if not self.accept("op", ","):
                    break
            if ok and len(names) > 1 and self.accept("op", "="):
                first = self.expr()
                if self.accept("op", ","):
                    items = [first]
                    while True:
                        items.append(self.expr())
                        if not self.accept("op", ","):
                            break
                    init = ("list", items)
                else:
                    init = first
                self.semi()
                pattern = ("listpat", [(n, None) for n in names], None)
                return ("destructure", pattern, init, False)
            self.i = save
        _assign_ops = ("=", "+=", "-=", "*=", "/=", "%=", "??=", "||=", "&&=",
                       "**=", "&=", "|=", "^=", "<<=", ">>=")
        if kind in ("name", "this", "super") and \
                self.peek(1) in (("op", "."), ("op", "["), ("op", "?.")):
            save = self.i
            target = self.postfix()
            if self.peek() in (("op", "++"), ("op", "--")) and \
                    target[0] in ("member", "index"):
                op = self.next()[1]; self.semi()
                value = ("bin", op[0], target, ("num", 1))
                if target[0] == "member":
                    return ("member_assign", target[1], target[2], value)
                return ("index_assign_expr", target[1], target[2], value)
            if self.peek()[0] == "op" and self.peek()[1] in _assign_ops and \
                    target[0] in ("member", "index"):
                assign_op = self.next()[1]
                value = self.expr(); self.semi()
                value = self._compound_value(assign_op, target, value)
                if target[0] == "member":
                    return ("member_assign", target[1], target[2], value)
                return ("index_assign_expr", target[1], target[2], value)
            self.i = save
        if kind in ("name", "type") and self.peek(1)[0] == "op" and \
                self.peek(1)[1] in _assign_ops:
            # chained assignment a = b = 1 is supported for plain =
            names = []
            while self.peek()[0] == "name" and self.peek(1) == ("op", "=") and \
                    self.peek(2)[0] == "name" and self.peek(3) == ("op", "="):
                names.append(self.next()[1]); self.next()
            if names:
                final_name = self.next()[1]; self.next()  # name, =
                value = self.expr(); self.semi()
                stmts = [("assign", final_name, value)]
                for n in reversed(names):
                    stmts.append(("assign", n, ("var", final_name)))
                return ("seq", stmts)
            name = self.next()[1]; assign_op = self.next()[1]
            value = self.expr(); self.semi()
            value = self._compound_value(assign_op, ("var", name), value)
            return ("assign", name, value)
        e = self.expr(); self.semi()
        return ("expr", e)
    def _compound_value(self, assign_op, target, value):
        if assign_op == "=":
            return value
        if assign_op == "??=":
            return ("coalesce", target, value)
        if assign_op == "||=":
            return ("orvalue", target, value)
        if assign_op == "&&=":
            return ("andvalue", target, value)
        return ("bin", assign_op[:-1], target, value)
    def function_decl(self):
        is_async = self.accept("async")
        self.accept("def")
        if self.accept("function"):
            if self.peek() == ("op", "*"):
                raise SyntaxError("generator functions (function*) are not "
                                  "supported in Sydra yet")
        if self.peek()[0] in ("get", "set") and self.peek(1) == ("op", "("):
            name = self.next()[1]  # method literally named get/set
            return self._function_rest(name, is_async)
        if self.peek()[0] == "type" and self.peek(1) == ("op", "("):
            name = self.next()[1]  # method named like a type: map(fn) { }
            return self._function_rest(name, is_async)
        # return type: type / ClassName / List<int>, then the name
        if self.peek()[0] in ("type", "name") and \
                (self.peek(1)[0] in ("name", "type", "get", "set") or
                 self.peek(1) == ("op", "<")):
            self.next()  # return type (documentation only)
            self._skip_generics()
            self.accept("op", "?")
        if self.peek()[0] in ("name", "type", "get", "set"):
            name = self.next()[1]
        else:
            name = self.expect("name")[1]
        return self._function_rest(name, is_async)
    def _param_list(self, closer):
        # Parse parameters until `closer` token. Returns
        # (params, defaults, rest, named_only, required, kwargs, this_params)
        params, defaults, rest, kwargs = [], [], None, None
        named_only, required, this_params = [], [], []
        group = None  # None | "named" | "optional"
        while self.peek() != closer:
            if self.peek() == ("op", "{"):
                self.next(); group = "named"
                continue
            if self.peek() == ("op", "}"):
                self.next(); group = None
                self.accept("op", ",")
                continue
            if self.peek() == ("op", "["):
                self.next(); group = "optional"
                continue
            if self.peek() == ("op", "]"):
                self.next(); group = None
                self.accept("op", ",")
                continue
            is_required = self.accept("name", "required") if \
                self.peek() == ("name", "required") else False
            if self.accept("op", "..."):
                rest = self.expect_name_or_type()
            elif self.peek() == ("op", "**"):
                self.next()
                kwargs = self.expect_name_or_type()
            elif self.accept("op", "*"):
                rest = self.expect_name_or_type()
            else:
                # optional type: int x / String? name / List<int> xs /
                # ClassName obj / this.field (constructor)
                if self.peek()[0] == "this" and self.peek(1) == ("op", "."):
                    self.next(); self.next()
                    pname = self.expect("name")[1]
                    this_params.append(pname)
                else:
                    if self.peek()[0] in ("type", "name") and \
                            (self.peek(1)[0] == "name" or
                             self.peek(1) == ("op", "<")):
                        self.next(); self._skip_generics()
                        self.accept("op", "?")
                    pname = self.expect_name_or_type()
                    # Python annotation: x: int = 1
                    if self.peek() == ("op", ":") and \
                            self.peek(1)[0] in ("type", "name"):
                        self.next(); self.next(); self._skip_generics()
                        self.accept("op", "?")
                params.append(pname)
                if group == "named":
                    named_only.append(pname)
                    if is_required:
                        required.append(pname)
                if self.accept("op", "="):
                    defaults.append(self.expr())
                else:
                    defaults.append(None)
            if not self.accept("op", ","):
                if self.peek() in (("op", "}"), ("op", "]")):
                    continue
                break
        return params, defaults, rest, named_only, required, kwargs, this_params
    def _function_rest(self, name, is_async, no_params=False):
        if no_params:
            params, defaults, rest = [], [], None
            named_only, required, kwargs, this_params = [], [], None, []
        else:
            self.expect("op", "(")
            (params, defaults, rest, named_only, required, kwargs,
             this_params) = self._param_list(("op", ")"))
            self.expect("op", ")")
        if len(set(params)) != len(params):
            raise SyntaxError(f"duplicate parameter name in function '{name}'")
        if self.accept("op", "=>"):
            # Dart arrow body may be a block in JS style: () => { ... }
            if self.peek() == ("op", "{"):
                save = self.i
                try:
                    body = self.block()
                except SyntaxError:
                    self.i = save
                    body = [("return", self.expr())]
            else:
                body = [("return", self.expr())]
            self.semi()
        elif self.peek() == ("op", ";"):
            self.next()  # interface / abstract signature
            body = [("throw", ("str", f"method '{name}' is not implemented"))]
        else:
            body = self._body()
        for field in this_params:
            body = [("member_assign", ("var", "this"), field,
                     ("var", field))] + body
        return ("func", name, params, body, is_async, defaults, rest,
                named_only, required, kwargs, this_params)
    def expr(self):
        left = self.logic_or()
        if self.peek()[0] == "if":  # Python: value_if_true if cond else value_if_false
            self.next(); cond = self.logic_or(); self.expect("else")
            return ("ternary", cond, left, self.expr())
        if self.peek() == ("op", "??"):
            self.next()
            return ("coalesce", left, self.expr())
        if self.peek() == ("op", "?"):
            self.next(); yes = self.expr(); self.expect("op", ":")
            return ("ternary", left, yes, self.expr())
        return left
    def logic_or(self):
        left = self.logic_and()
        while self.peek() == ("op", "||") or self.peek()[0] == "or":
            self.next()
            left = ("bin", "||", left, self.logic_and())
        return left
    def logic_and(self):
        left = self.bit_or()
        while self.peek() == ("op", "&&") or self.peek()[0] == "and":
            self.next()
            left = ("bin", "&&", left, self.bit_or())
        return left
    def bit_or(self):
        left = self.bit_xor()
        while self.peek() == ("op", "|"):
            self.next()
            left = ("bin", "|", left, self.bit_xor())
        return left
    def bit_xor(self):
        left = self.bit_and()
        while self.peek() == ("op", "^"):
            self.next()
            left = ("bin", "^", left, self.bit_and())
        return left
    def bit_and(self):
        left = self.comparison()
        while self.peek() == ("op", "&"):
            self.next()
            left = ("bin", "&", left, self.comparison())
        return left
    def comparison(self):
        left = self.shift_expr()
        while True:
            if self.peek()[0] == "op" and self.peek()[1] in ("==","!=","===","!==","<",">","<=",">="):
                op = self.next()[1]
                op = {"===": "==", "!==": "!="}.get(op, op)
                left = ("bin", op, left, self.shift_expr())
            elif self.peek()[0] == "in":
                self.next()
                left = ("bin", "in", left, self.shift_expr())
            elif self.peek()[0] == "not" and self.peek(1)[0] == "in":
                self.next(); self.next()
                left = ("not", ("bin", "in", left, self.shift_expr()))
            elif self.peek()[0] == "is" or self.peek() == ("name", "instanceof"):
                self.next()
                negate = self.accept("not")
                if self.peek()[0] in ("null", "true", "false"):
                    rhs = self.atom()
                    node = ("bin", "==", left, rhs)
                    left = ("not", node) if negate else node
                else:
                    tname = self.next()[1]
                    self._skip_generics()
                    left = ("istype", left, tname, negate)
            else:
                break
        return left
    def shift_expr(self):
        left = self.range_expr()
        while self.peek() in (("op", "<<"), ("op", ">>")):
            op = self.next()[1]
            left = ("bin", op, left, self.range_expr())
        return left
    def range_expr(self):
        left = self.additive()
        if self.peek() in (("op", ".."), ("op", "..=")):
            inclusive = self.next()[1] == "..="
            return ("rangeexpr", left, self.additive(), inclusive)
        return left
    def additive(self):
        left = self.multiplicative()
        while self.peek() in (("op","+"),("op","-")):
            op = self.next()[1]
            left = ("bin", op, left, self.multiplicative())
        return left
    def multiplicative(self):
        left = self.unary()
        while self.peek() in (("op","*"),("op","/"),("op","%")):
            op = self.next()[1]
            left = ("bin", op, left, self.unary())
        return left
    def unary(self):
        if self.peek() == ("op", "-"):
            self.next(); return ("bin", "-", ("num", 0), self.unary())
        if self.peek() == ("op", "+"):
            self.next(); return self.unary()
        if self.peek() == ("op", "!") or self.peek()[0] == "not":
            self.next(); return ("not", self.unary())
        if self.peek() == ("op", "~"):
            self.next(); return ("bitnot", self.unary())
        if self.peek()[0] == "await":
            self.next(); return ("await", self.unary())
        if self.peek() in (("op", "++"), ("op", "--")):
            op = self.next()[1]
            node = self.postfix()
            if node[0] != "var":
                raise SyntaxError(f"{op} needs a variable{self._line()}")
            return ("incdec", node[1], 1 if op == "++" else -1, True)
        return self.power_expr()
    def power_expr(self):
        left = self.postfix()
        if self.peek() == ("op", "**"):
            self.next()
            return ("bin", "**", left, self.unary())
        return left
    def postfix(self):
        node = self.atom()
        segments = []
        optional = False
        while True:
            if self.peek() == ("op", "?."):
                self.next(); optional = True
                if self.accept("op", "("):
                    args, names = self.args()
                    segments.append(("call", args, names, True))
                elif self.accept("op", "["):
                    segments.append(self._index_segment(True))
                else:
                    member = self.next()[1]
                    if self.accept("op", "("):
                        args, names = self.args()
                        segments.append(("mcall", member, args, names, True))
                    else:
                        segments.append(("member", member, True))
            elif self.peek() == ("op", "["):
                self.next()
                segments.append(self._index_segment(False))
            elif self.peek() == ("op", "."):
                self.next()
                member = self.next()[1]
                if self.accept("op", "("):
                    args, names = self.args()
                    segments.append(("mcall", member, args, names, False))
                else:
                    segments.append(("member", member, False))
            elif self.peek() == ("op", "("):
                self.next()
                args, names = self.args()
                if node[0] == "var" and not segments:
                    node = ("call", node[1], args, names)
                else:
                    segments.append(("call", args, names, False))
            elif self.peek() in (("op", "++"), ("op", "--")) and \
                    node[0] == "var" and not segments:
                op = self.next()[1]
                node = ("incdec", node[1], 1 if op == "++" else -1, False)
            else:
                break
        if optional:
            return ("chain", node, segments)
        for seg in segments:
            if seg[0] == "member":
                node = ("member", node, seg[1])
            elif seg[0] == "mcall":
                node = ("mcall", node, seg[1], seg[2], seg[3])
            elif seg[0] == "index":
                node = ("index", node, seg[1])
            elif seg[0] == "slice":
                node = ("slice", node, seg[1], seg[2], seg[3])
            elif seg[0] == "call":
                node = ("callvalue", node, seg[1], seg[2])
        return node
    def _index_segment(self, optional):
        # inside [ ... ] : index or slice [start:stop:step]
        start = None
        if self.peek() != ("op", ":"):
            start = self.expr()
        if self.accept("op", ":"):
            stop = None
            if self.peek() not in (("op", ":"), ("op", "]")):
                stop = self.expr()
            step = None
            if self.accept("op", ":"):
                if self.peek() != ("op", "]"):
                    step = self.expr()
            self.expect("op", "]")
            return ("slice", start, stop, step, optional)
        self.expect("op", "]")
        return ("index", start, optional)
    def args(self):
        # returns (args, argnames); argnames entries are None (positional),
        # a name (named argument), or "**" (dict spread). Spread positional
        # arguments are ("spread", expr) nodes inside args.
        out, names = [], []
        if self.peek() != ("op", ")"):
            while True:
                if self.accept("op", "...") or \
                        (self.peek() == ("op", "*") and
                         self.peek(1)[0] != "op"):
                    if self.peek() == ("op", "*"):
                        self.next()
                    out.append(("spread", self.expr())); names.append(None)
                elif self.peek() == ("op", "**"):
                    self.next()
                    out.append(self.expr()); names.append("**")
                elif self.peek()[0] == "name" and \
                        self.peek(1) in (("op", "="), ("op", ":")):
                    names.append(self.next()[1]); self.next()
                    out.append(self.expr())
                else:
                    out.append(self.expr()); names.append(None)
                if not self.accept("op", ","):
                    break
                if self.peek() == ("op", ")"):
                    break
        self.expect("op", ")")
        return out, names
    def _lambda(self, params, defaults=None, rest=None, is_async=False):
        _LAMBDA_COUNTER[0] += 1
        lname = f"__lambda_{_LAMBDA_COUNTER[0]}"
        if self.peek() == ("op", "{"):
            body = self.block()
        else:
            body = [("return", self.expr())]
        return ("lambda", params, body, lname,
                defaults or [None] * len(params), rest, is_async)
    def _comp_clauses(self):
        clauses = []
        while self.peek()[0] == "for":
            self.next()
            if self.peek() in (("op", "["), ("op", "{")):
                var = self._pattern()
            else:
                var = self.expect("name")[1]
            if self.peek()[0] in ("in", "of"):
                self.next()
            else:
                self.expect("in")
            iterable = self.logic_or()
            cond = None
            if self.accept("if"):
                cond = self.logic_or()
            clauses.append((var, iterable, cond))
        return clauses
    def atom(self):
        # Anonymous function expression: fn(x) { ... } / fn(x) => expr /
        # function(x) { ... } / fn name(x) { ... } (name is documentation).
        # `fn` is not a keyword (fn name(...) is a declaration whose return
        # type is "fn"), so only treat it as anonymous when a parameter
        # list followed by a { } or => body actually follows; otherwise a
        # user variable/function literally called `fn` still works.
        if self.peek() == ("name", "fn") or self.peek()[0] == "function":
            save = self.i
            is_function_kw = self.peek()[0] == "function"
            try:
                self.next()  # fn / function
                if self.peek()[0] in ("name", "type") and \
                        self.peek(1) == ("op", "("):
                    self.next()  # optional name, ignored for a value
                if self.peek() != ("op", "("):
                    raise SyntaxError("anonymous function needs (params)")
                self.next()
                params, defaults, rest, _n, _r, _k, _t = \
                    self._param_list(("op", ")"))
                self.expect("op", ")")
                if self.accept("op", "=>"):
                    return self._lambda(params, defaults, rest)
                if self.peek() == ("op", "{"):
                    return self._lambda(params, defaults, rest)
                raise SyntaxError("anonymous function needs a { } or => body")
            except SyntaxError:
                if is_function_kw:
                    raise
                self.i = save
        # async arrow: async x => ... / async (x) => ...
        if self.peek()[0] == "async" and \
                (self.peek(1) == ("op", "(") or
                 (self.peek(1)[0] == "name" and self.peek(2) == ("op", "=>"))):
            self.next()
            node = self.atom()
            if node[0] == "lambda":
                node = node[:6] + (True,)
            return node
        # JavaScript arrow: (a, b = 1, ...rest) => expr   |   x => expr
        if self.peek() == ("op", "("):
            save = self.i
            try:
                self.next()
                params, defaults, rest, _n, _r, _k, _t = \
                    self._param_list(("op", ")"))
                self.expect("op", ")")
                if self.accept("op", "=>"):
                    return self._lambda(params, defaults, rest)
                self.i = save
            except SyntaxError:
                self.i = save
        if self.peek()[0] == "name" and self.peek(1) == ("op", "=>"):
            param = self.next()[1]; self.next()
            return self._lambda([param])
        kind, val = self.next()
        if kind == "lambda":
            params, defaults, rest = [], [], None
            if self.peek() != ("op", ":"):
                while True:
                    if self.accept("op", "...") or self.accept("op", "*"):
                        rest = self.expect_name_or_type()
                    else:
                        params.append(self.expect_name_or_type())
                        defaults.append(self.expr()
                                        if self.accept("op", "=") else None)
                    if not self.accept("op", ","):
                        break
            self.expect("op", ":")
            _LAMBDA_COUNTER[0] += 1
            return ("lambda", params, [("return", self.expr())],
                    f"__lambda_{_LAMBDA_COUNTER[0]}", defaults, rest)
        if kind == "new":
            return self.postfix()
        if kind == "undefined":
            return ("null",)
        if kind == "number":
            text = val.replace("_", "")
            low = text.lower()
            if low.startswith("0x"):
                return ("num", int(text, 16))
            if low.startswith("0b"):
                return ("num", int(text, 2))
            if low.startswith("0o"):
                return ("num", int(text, 8))
            if "." in text or "e" in low:
                return ("num", float(text))
            return ("num", int(text))
        if kind == "string":
            body, is_fstring = val, False
            if body[:2].lower() in ("rf", "fr") and len(body) > 2 and body[2] in "\"'":
                is_fstring, body = True, body[2:]
            elif body[0] in "fF" and len(body) > 1 and body[1] in "\"'":
                is_fstring, body = True, body[1:]
            if body.startswith("`"):
                # JavaScript template literal: ${expr} only, $name stays literal
                return _parse_template(body[1:-1], dollar_name=False)
            if body.startswith('"""') or body.startswith("'''"):
                body = body[3:-3]
            else:
                body = body[1:-1]
            return _parse_fstring(body) if is_fstring else _parse_template(body)
        if kind == "true":
            return ("bool", True)
        if kind == "false":
            return ("bool", False)
        if kind == "null":
            return ("null",)
        if kind == "this":
            return ("var", "this")
        if kind == "super":
            return ("var", "super")
        if kind == "type" and self.peek() == ("op", "("):
            self.next()
            args, names = self.args()
            return ("call", val, args, names)
        if kind == "type":
            return ("var", val)
        if kind == "name":
            return ("var", val)
        if (kind, val) == ("op", "("):
            if self.accept("op", ")"):
                return ("list", [])
            first = self.expr()
            if self.peek()[0] == "for":
                clauses = self._comp_clauses()
                self.expect("op", ")")
                return ("listcomp", first, clauses)
            if self.accept("op", ","):
                items = [first]
                while self.peek() != ("op", ")"):
                    items.append(self.expr())
                    if not self.accept("op", ","):
                        break
                self.expect("op", ")")
                return ("list", items)  # tuple literal = list in Sydra
            self.expect("op", ")")
            return first
        if (kind, val) == ("op", "["):
            if self.accept("op", "]"):
                return ("list", [])
            if self.accept("op", "..."):
                items = [("spread", self.expr())]
            else:
                first = self.expr()
                if self.peek()[0] == "for":
                    clauses = self._comp_clauses()
                    self.expect("op", "]")
                    return ("listcomp", first, clauses)
                items = [first]
            while self.accept("op", ","):
                if self.peek() == ("op", "]"):
                    break
                if self.accept("op", "..."):
                    items.append(("spread", self.expr()))
                else:
                    items.append(self.expr())
            self.expect("op", "]")
            return ("list", items)
        if (kind, val) == ("op", "{"):
            if self.accept("op", "}"):
                return ("dict", [])
            pairs, set_items = [], []
            while True:
                if self.accept("op", "...") or self.peek() == ("op", "**"):
                    if self.peek() == ("op", "**"):
                        self.next()
                    pairs.append((None, self.expr()))
                elif self.peek()[0] == "name" and \
                        self.peek(1) in (("op", ","), ("op", "}")):
                    nm = self.next()[1]  # shorthand {name}
                    pairs.append((("str", nm), ("var", nm)))
                elif self.peek()[0] == "name" and \
                        self.peek(1) == ("op", ":"):
                    key = self.next()[1]; self.next()  # JS {name: value}
                    value = self.expr()
                    if self.peek()[0] == "for":
                        clauses = self._comp_clauses()
                        self.expect("op", "}")
                        # {k: v for ...} the key is a variable expression
                        return ("dictcomp", ("var", key), value, clauses)
                    pairs.append((("str", key), value))
                else:
                    first = self.expr()
                    if self.accept("op", ":"):
                        value = self.expr()
                        if self.peek()[0] == "for":
                            clauses = self._comp_clauses()
                            self.expect("op", "}")
                            return ("dictcomp", first, value, clauses)
                        pairs.append((first, value))
                    elif self.peek()[0] == "for":
                        clauses = self._comp_clauses()
                        self.expect("op", "}")
                        return ("unique", ("listcomp", first, clauses))
                    else:
                        set_items.append(first)
                if not self.accept("op", ","):
                    break
                if self.peek() == ("op", "}"):
                    break
            self.expect("op", "}")
            if set_items and not pairs:
                return ("unique", ("list", set_items))  # set literal
            if set_items:
                raise SyntaxError(f"cannot mix set items and dict pairs{self._line()}")
            return ("dict", pairs)
        raise SyntaxError(f"Unexpected: {val!r}{self._line()}")

class Return(Exception):
    def __init__(self, value): self.value = value
class Break(Exception): pass
class Continue(Exception): pass
class SydraThrow(Exception):
    """A value thrown by Sydra throw/raise; caught by try/catch."""
    def __init__(self, value): self.value = value

class Env:
    def __init__(self, parent=None):
        self.vars, self.parent = {}, parent
        self.consts = set()         # const/final names locked in this scope
        self.const_pending = set()  # final declared, first assignment locks
        self.late = set()           # late names not yet initialized
        self.global_names = set()   # names declared `global` in this scope
    def get(self, name):
        if name in self.vars:
            if name in self.late:
                raise NameError(f"'{name}' is late but not yet initialized")
            return self.vars[name]
        if self.parent: return self.parent.get(name)
        raise NameError(f"'{name}' is not defined")
    def lookup(self, name):
        env = self
        while env is not None:
            if name in env.vars:
                if name in env.late:
                    raise NameError(f"'{name}' is late but not yet initialized")
                return env.vars[name]
            env = env.parent
        return None
    def set(self, name, value):
        # Assignment always binds in the current scope (like Python without
        # `global`, and like the compiled mode). Reading falls through to
        # enclosing scopes via get().
        if name in self.global_names:
            root = self
            while root.parent:
                root = root.parent
            root.set(name, value)
            return
        if name in self.consts:
            raise TypeError(f"cannot reassign const '{name}'")
        if name in self.const_pending:
            self.const_pending.discard(name)
            self.consts.add(name)
        self.late.discard(name)
        self.vars[name] = value

def fmt(v, _seen=None):
    if v is None: return "null"
    if isinstance(v, bool): return "true" if v else "false"
    if isinstance(v, float):
        if v.is_integer() and abs(v) < 9e15: return str(int(v))
        return format(v, ".15g")
    if isinstance(v, dict) and "__module__" in v:
        return f"<module {v.get('__module_name__', '?')}>"
    if isinstance(v, (list, dict)) and not ("fields" in v and "methods" in v if isinstance(v, dict) else False):
        _seen = _seen or set()
        if id(v) in _seen: return "[...]" if isinstance(v, list) else "{...}"
        _seen = _seen | {id(v)}
        if isinstance(v, list):
            return "[" + ", ".join(fmt(x, _seen) for x in v) + "]"
        return "{" + ", ".join(f"{k}: {fmt(v[k], _seen)}"
                                for k in sorted(v, key=str)) + "}"
    if isinstance(v, dict) and "fields" in v and "methods" in v:
        for _m in ("toString", "__str__", "str"):
            if _m in v["methods"] and id(v) not in (_seen or set()):
                try:
                    result = _call_method(v, _m, [], Env())
                except Exception:
                    break
                return result if isinstance(result, str) else fmt(result, (_seen or set()) | {id(v)})
        return f"<{v.get('class_name', 'Object')} object>"
    if isinstance(v, SydraTask):
        state = "done" if v.done else "running"
        return f"<task {v.name} {state}>"
    if isinstance(v, SydraResult):
        return f"Ok({fmt(v._value)})" if v._ok else f"Err({fmt(v._value)})"
    if isinstance(v, SydraOption):
        return f"Some({fmt(v._value)})" if v._some else "None"
    if isinstance(v, SydraChannel):
        return f"<channel cap={v.capacity} len={v.length}>"
    if isinstance(v, tuple) and v and v[0] in ("function", "class"):
        return f"<{v[0]}>"
    if isinstance(v, types.ModuleType):
        return f"<module {v.__name__}>"
    if isinstance(v, Env):
        return "<env>"
    if isinstance(v, type):
        return f"<class {v.__name__}>"
    if callable(v):
        return "<function>"
    return str(v)

_ESCAPES = {"n": "\n", "t": "\t", "r": "\r", "\\": "\\", '"': '"', "$": "$", "0": "\0"}
def decode_escapes(text):
    out, i = [], 0
    while i < len(text):
        c = text[i]
        if c == "\\" and i + 1 < len(text) and text[i + 1] in _ESCAPES:
            out.append(_ESCAPES[text[i + 1]]); i += 2
        else:
            out.append(c); i += 1
    return "".join(out)

def render_template(text, env):
    parts = re.split(r"(?<!\\)\$(?:\{(\w+)\}|(\w+))", text)
    out = []
    for i in range(0, len(parts), 3):
        out.append(decode_escapes(parts[i]))
        name = parts[i + 1] if i + 1 < len(parts) else None
        if name is None and i + 2 < len(parts):
            name = parts[i + 2]
        if name:
            out.append(fmt(env.get(name)))
    return "".join(out)

def check_type(tname, nullable, value, name):
    if tname is None or tname in ("dynamic", "void"): return
    if value is None:
        if not nullable: raise TypeError(f"'{name}' cannot be null (null safety) — write {tname}? if null is allowed")
        return
    checks = {"int": isinstance(value, int) and not isinstance(value, bool),
          "double": isinstance(value, (int, float)) and not isinstance(value, bool),
          "float": isinstance(value, (int, float)) and not isinstance(value, bool),
          "num": isinstance(value, (int, float)) and not isinstance(value, bool),
          "string": isinstance(value, str),
          "bool": isinstance(value, bool),
          "list": isinstance(value, list),
          "map": isinstance(value, dict)}
    if tname.lower() in checks:
        ok = checks[tname.lower()]
    elif isinstance(value, dict) and "fields" in value:
        # class-name type: Person p = Person(...);
        ok = value.get("class_name") == tname
    else:
        ok = True  # typedef alias / unknown type name: not enforced
    if not ok: raise TypeError(f"'{name}' is {tname}, but got {type(value).__name__}: {value!r}")

# str.format / format_map / Formatter.vformat evaluate attribute access
# inside the format spec ("{0.__class__.__subclasses__}"), which would
# bypass the underscore check below, so they are blocked in safe mode.
_SAFE_BLOCKED_ATTRS = {"format", "format_map", "vformat"}

def _safe_attr_guard(name):
    if not SAFE_MODE:
        return
    if name.startswith("_") or name in _SAFE_BLOCKED_ATTRS:
        raise PermissionError(f"Safe mode: access to '{name}' is blocked (security)")

def _safe_result_guard(value):
    # Allowed modules re-export other modules as public attributes
    # (statistics.sys, fractions.sys, json.decoder, collections.abc...).
    # Handing a module object to safe-mode code would defeat the import
    # allowlist (sys.modules["os"].system(...)), so block module values
    # coming out of attribute access, calls, and indexing.
    if SAFE_MODE and isinstance(value, types.ModuleType):
        raise PermissionError(
            f"Safe mode: access to module '{value.__name__}' is blocked (security)")
    return value

# ---------- Sydra package / local module system ----------
# `import sydrapandas as pd` loads a Sydra (.syd) package: searched in
# $SYDRA_PATH, the program's folder, the current folder, then the bundled
# packages/ folder next to sydra.py. Python modules remain importable.
SCRIPT_DIR = os.getcwd()
_MODULE_CACHE = {}
_MODULE_LOADING = set()
BUNDLED_PACKAGES = {"sydrapandas", "sydranumpy", "sydrajson"}
# Package names are exact: SydraPandas imports as `import sydrapandas as pd`,
# never `import pandas`. The Python names get a clear error (see
# _import_module) instead of silently loading Python's pandas/numpy.
WRONG_PACKAGE_NAMES = {"pandas": ("sydrapandas", "SydraPandas", "pd"),
                       "numpy": ("sydranumpy", "SydraNumPy", "np")}

def _user_packages_dir():
    # Where `sydra pkg install <name>` puts downloaded packages.
    return (os.environ.get("SYDRA_PACKAGES_DIR")
            or os.path.join(os.path.expanduser("~"), ".sydra", "packages"))

def _stdlib_dir():
    return os.path.join(os.path.dirname(os.path.abspath(__file__)), "packages")

def _python_package_dirs():
    """site-packages/sydra_packages/ dirs: where pip/uv installs land.

    `pip install sydrapandas` / `uv add sydrapandas` (or the wheel URL
    from the Sydra site) put the pure-Sydra source in
    <site-packages>/sydra_packages/sydrapandas/sydrapandas.syd.
    Searched after ~/.sydra/packages, before the bundled packages/.
    Only .syd source is read from there; nothing executes on install.
    """
    import glob as _glob
    import site as _site
    import sysconfig as _sysconfig
    roots = []
    venv = os.environ.get("VIRTUAL_ENV")
    if venv:
        roots += _glob.glob(os.path.join(venv, "lib", "python*", "site-packages"))
        roots.append(os.path.join(venv, "Lib", "site-packages"))  # Windows
    # A project .venv next to where the program runs (uv creates .venv).
    for base in (SCRIPT_DIR, os.getcwd()):
        roots += _glob.glob(os.path.join(base, ".venv", "lib", "python*",
                                         "site-packages"))
        roots.append(os.path.join(base, ".venv", "Lib", "site-packages"))
    try:
        paths = _sysconfig.get_paths()
        roots += [paths.get("purelib"), paths.get("platlib")]
    except Exception:
        pass
    try:
        roots.append(_site.getusersitepackages())
        roots += _site.getsitepackages()
    except Exception:
        pass
    roots += [p for p in sys.path if p and os.path.isdir(p)]
    dirs, seen = [], set()
    for r in roots:
        if not r:
            continue
        d = os.path.join(r, "sydra_packages")
        if d not in seen and os.path.isdir(d):
            seen.add(d)
            dirs.append(d)
    return dirs

def _install_hint(mod, display):
    """Warning + every install method for a missing Sydra package."""
    wheel = (f"https://sydra-lang.vercel.app/wheels/"
             f"{mod}-0.1.0-py3-none-any.whl")
    return (f"package '{mod}' ({display}) is not installed on this device. "
            f"Install it with any of:\n"
            f"  sydra add {mod}        (recommended)\n"
            f"  pip install {wheel}\n"
            f"  uv add {wheel}\n"
            f"then run your program again -- `import {mod}` will work. "
            f"See all packages: sydra pkg list  "
            f"(or https://sydra-lang.vercel.app/packages)")

def _find_sydra_module(mod):
    parts = mod.split(".")
    if SAFE_MODE:
        # safe mode: only bundled Sydra packages, never user-local code files
        if mod not in BUNDLED_PACKAGES:
            return None
        dirs = [_stdlib_dir()]
    else:
        dirs = []
        for d in os.environ.get("SYDRA_PATH", "").split(os.pathsep):
            if d: dirs.append(d)
        dirs += [SCRIPT_DIR, os.getcwd(), _user_packages_dir()]
        dirs += _python_package_dirs()  # pip/uv installs (site-packages)
        dirs.append(_stdlib_dir())
    for d in dirs:
        base = os.path.join(d, *parts)
        for cand in (base + ".syd", os.path.join(base, parts[-1] + ".syd"),
                     os.path.join(base, "__init__.syd")):
            if os.path.isfile(cand):
                return os.path.realpath(cand)
    return None

def _load_sydra_module(mod):
    path = _find_sydra_module(mod)
    if path is None:
        return None
    if path in _MODULE_CACHE:
        return _MODULE_CACHE[path]
    if path in _MODULE_LOADING:
        raise ImportError(f"circular import of '{mod}'")
    _MODULE_LOADING.add(path)
    global SCRIPT_DIR
    saved = SCRIPT_DIR
    try:
        with open(path, encoding="utf-8") as f:
            src = f.read()
        SCRIPT_DIR = os.path.dirname(path)
        env = Env()
        env.vars["__name__"] = mod
        run(parse_program(src), env)
    finally:
        SCRIPT_DIR = saved
        _MODULE_LOADING.discard(path)
    module = {"__module__": env.vars, "__module_name__": mod}
    _MODULE_CACHE[path] = module
    return module

def _import_module(mod):
    """Resolve an import: Sydra package first, then Python module."""
    if mod in WRONG_PACKAGE_NAMES:
        correct, display, alias = WRONG_PACKAGE_NAMES[mod]
        raise ImportError(
            f"'{mod}' is not a Sydra package name. Sydra's package is "
            f"'{correct}' ({display}): install it with:  "
            f"sydra add {correct}  then write:  "
            f"import {correct} as {alias};")
    if SAFE_MODE and mod not in BUNDLED_PACKAGES \
            and mod not in SAFE_ALLOWED_MODULES:
        raise PermissionError(
            f"Safe mode: import '{mod}' is blocked (security). "
            f"Allowed in safe mode: {', '.join(sorted(SAFE_ALLOWED_MODULES | BUNDLED_PACKAGES))}")
    module = _load_sydra_module(mod)
    if module is not None:
        return module
    # Known Sydra packages never fall back to a Python module of the same
    # name (e.g. Python's pandas): if it is not installed, say so clearly
    # and give the exact uv-style add command.
    known = {"sydrapandas": ("SydraPandas", "sydrapandas"),
             "sydranumpy": ("SydraNumPy", "sydranumpy"),
             "sydrajson": ("SydraJSON", "sydrajson")}
    if mod in known:
        display, add_name = known[mod]
        raise ImportError(_install_hint(add_name, display))
    try:
        return importlib.import_module(mod)
    except ModuleNotFoundError:
        raise ImportError(
            f"module '{mod}' not found -- it is not installed and is not a "
            f"built-in library. If it is a Sydra package, install it with: "
            f"sydra add {mod}  (available packages: sydra pkg list, "
            f"or https://sydra-lang.vercel.app/packages)")

def _is_module(v):
    return isinstance(v, dict) and "__module__" in v

def _ast_parents(node):
    """Parent names of a class AST node, as a list. Old single-parent
    nodes (a bare string / None) are still accepted."""
    parents = node[2]
    if not parents:
        return []
    if isinstance(parents, str):
        return [parents]
    return list(parents)

def _class_parents(cls):
    """Parent class values of a class value, as a list."""
    parents = cls[3]
    if not parents:
        return []
    if isinstance(parents, tuple) and parents and parents[0] == "class":
        return [parents]          # legacy single-parent value
    return list(parents)

def _c3_merge(seqs, eq):
    """C3 merge step: repeatedly take a head that appears in no tail."""
    seqs = [list(seq) for seq in seqs if seq]
    out = []
    while seqs:
        for seq in seqs:
            head = seq[0]
            if any(any(eq(head, x) for x in other[1:]) for other in seqs):
                continue
            out.append(head)
            seqs = [[x for x in other if not eq(x, head)]
                    for other in seqs]
            seqs = [other for other in seqs if other]
            break
        else:
            raise TypeError(
                "inconsistent class hierarchy: no method resolution "
                "order satisfies all parents (reorder the extends list)")
    return out

def _mro(cls, _seen=()):
    """Method resolution order (MRO) of a class value: C3 linearization,
    the same rule Python uses.

    - a class comes before all its parents;
    - parents are searched left to right, as written in `extends A, B`;
    - a shared ancestor (diamond) appears exactly once, after every
      class that inherits from it.
    Example: D extends B, C and both B and C extend A
             -> MRO is D, B, C, A.  A method defined in both B and C
             resolves to B's; super() inside B's method continues at C,
             then A (cooperative super).
    Duplicate parents (extends A, A) are deduplicated."""
    if any(cls is seen for seen in _seen):
        raise TypeError("circular class inheritance")
    parents = []
    for parent in _class_parents(cls):
        if not any(parent is kept for kept in parents):
            parents.append(parent)
    seqs = [_mro(parent, _seen + (cls,)) for parent in parents]
    seqs.append(parents)
    return [cls] + _c3_merge(seqs, lambda a, b: a is b)

def _field_order(cls):
    """Classes in field-layout order: ancestors before descendants,
    left parent's subtree before the right parent's, each class once.
    Diamond D(B, C), B(A), C(A) -> A, B, C, D. Positional constructor
    arguments follow this order (then the class's own fields last,
    exactly as single inheritance already behaved)."""
    out, visited = [], set()
    def visit(c):
        if id(c) in visited:
            return
        visited.add(id(c))
        for parent in _class_parents(c):
            visit(parent)
        out.append(c)
    visit(cls)
    return out

def _class_parts(cls):
    # class value: ("class", fields, methods, parents, defaults, env,
    #               getters, setters, statics, constructor, name, static_values)
    getters = cls[6] if len(cls) > 6 else {}
    setters = cls[7] if len(cls) > 7 else {}
    statics = cls[8] if len(cls) > 8 else {}
    constructor = cls[9] if len(cls) > 9 else None
    name = cls[10] if len(cls) > 10 else "Object"
    static_values = cls[11] if len(cls) > 11 else {}
    return getters, setters, statics, constructor, name, static_values

def collect_class(cls):
    # Fields: field-layout order, a name shared by several parents is
    # ONE field (first position wins). Methods/getters/setters: the
    # first definition in MRO order wins.
    fields = []
    for c in _field_order(cls):
        for f in c[1]:
            if f not in fields:
                fields.append(f)
    methods, getters, setters = {}, {}, {}
    for c in reversed(_mro(cls)):
        methods.update(c[2])
        g, st, _statics, _ctor, _name, _svals = _class_parts(c)
        getters.update(g)
        setters.update(st)
    return fields, methods, getters, setters

def _defining_class(cls, name, kind="methods"):
    # cls is a class value (search its whole MRO) or a list of class
    # values to search in order (used for cooperative super()).
    index = {"methods": 2, "getters": 6, "setters": 7}[kind]
    if cls is None:
        return None
    seq = cls if isinstance(cls, list) else _mro(cls)
    for cur in seq:
        table = cur[index] if len(cur) > index else {}
        if name in table:
            return cur
    return None

def _make_instance(cls, name, args, env, named=None):
    fields, methods, getters, setters = collect_class(cls)
    defaults = cls[4] if len(cls) > 4 else {}
    _g, _s, statics, constructor, _n, svals = _class_parts(cls)
    # merge field defaults from the whole hierarchy; when several
    # parents default the same field, the first in MRO order wins
    all_defaults = {}
    for c in reversed(_mro(cls)):
        all_defaults.update(c[4] if len(c) > 4 else {})
    obj = {"fields": {}, "methods": methods, "getters": getters,
           "setters": setters, "statics": statics, "static_values": svals,
           "class": cls, "class_name": name, "constructor": constructor}
    named = dict(named or {})
    for i, f in enumerate(fields):
        if constructor is None and f in named:
            obj["fields"][f] = named.pop(f)
        elif constructor is None and i < len(args):
            obj["fields"][f] = args[i]
        elif f in all_defaults:
            obj["fields"][f] = ev(all_defaults[f], env)
        else:
            obj["fields"][f] = None
    if named and constructor is None:
        raise TypeError(f"unknown named argument '{next(iter(named))}' "
                        f"for class {name}")
    if constructor is not None:
        _call_method_node(obj, constructor, cls, args, env, named)
    return obj

def _bind_params(params, defaults, rest, named_only, required, kwargs_name,
                 args, named, local):
    if not named and not rest and not named_only and not kwargs_name and \
            len(args) == len(params) and \
            not (defaults and any(d is not None for d in defaults)):
        local.vars.update(zip(params, args))
        return
    named = dict(named or {})
    positional_params = [p for p in params if p not in (named_only or [])]
    extra = []
    for i, value in enumerate(args):
        if i < len(positional_params):
            local.vars[positional_params[i]] = value
        else:
            extra.append(value)
    for key, value in list(named.items()):
        if key in params:
            if key in local.vars:
                raise TypeError(f"multiple values for argument '{key}'")
            local.vars[key] = value
            del named[key]
    if named and not kwargs_name:
        raise TypeError(f"unknown named argument '{next(iter(named))}'")
    for i, p in enumerate(params):
        if p not in local.vars:
            default = defaults[i] if defaults and i < len(defaults) else None
            if default is not None:
                local.vars[p] = ev(default, local)
            elif p in (required or []):
                raise TypeError(f"missing required argument '{p}'")
            else:
                local.vars[p] = None
    if rest:
        local.vars[rest] = extra
    if kwargs_name:
        local.vars[kwargs_name] = named

def _func_parts(fn):
    # function value: ("function", params, body, closure, is_async,
    #                  defaults, rest, named_only, required, kwargs)
    defaults = fn[5] if len(fn) > 5 else None
    rest = fn[6] if len(fn) > 6 else None
    named_only = fn[7] if len(fn) > 7 else []
    required = fn[8] if len(fn) > 8 else []
    kwargs = fn[9] if len(fn) > 9 else None
    return defaults, rest, named_only, required, kwargs

class SydraTask:
    """A running async call. Calling an async function/method starts it
    immediately on its own thread and returns a task; `await task`
    waits for it and gives its return value (or re-raises its error,
    so try/catch around await works). Two tasks started before either
    is awaited therefore overlap: two sleep(500) waits take ~500 ms
    in total, not 1000 ms. Threads share memory, so sleep/file/network
    waits overlap well; pure CPU loops still share one Python core
    (the GIL), so async is for waiting, not for parallel maths."""
    def __init__(self, name, thunk):
        self.name = name or "task"
        self._done = threading.Event()
        self._result = None
        self._error = None
        self._awaited = False
        self._reported = False
        self.thread = threading.Thread(
            target=self._run, args=(thunk,), daemon=True,
            name=f"sydra-{self.name}")
        with _TASKS_LOCK:
            _TASKS.add(self)
        self.thread.start()
    def _run(self, thunk):
        try:
            self._result = thunk()
        except BaseException as e:      # delivered to whoever awaits
            self._error = e
        finally:
            self._done.set()
    def wait(self):
        """Block until finished; return the value or re-raise the error."""
        if threading.current_thread() is self.thread:
            raise RuntimeError(
                f"async task '{self.name}' cannot await itself (deadlock)")
        self._awaited = True
        self._done.wait()
        if self._error is not None:
            raise self._error
        return self._result
    @property
    def done(self):
        return self._done.is_set()

_TASKS = set()
_TASKS_LOCK = threading.Lock()

def _join_pending_tasks():
    """Wait for tasks nobody awaited, so a program does not exit (and
    lose their output) while they are still running. An error in an
    un-awaited task is raised here, once, instead of vanishing.
    Called at the end of an interpreted run and when the REPL exits;
    it can wait forever only if a task itself never finishes."""
    first_error = None
    while True:
        with _TASKS_LOCK:
            pending = [t for t in _TASKS
                       if not t.done or (t._error is not None
                                         and not t._awaited
                                         and not t._reported)]
            done = [t for t in _TASKS if t.done]
            for t in done:
                _TASKS.discard(t)
        if not pending:
            break
        for t in pending:
            t._done.wait()
            if t._error is not None and not t._awaited and not t._reported:
                t._reported = True
                if first_error is None:
                    first_error = t._error
    if first_error is not None:
        raise first_error

def _await_value(value):
    if isinstance(value, SydraTask):
        return value.wait()
    if asyncio.iscoroutine(value):
        # a coroutine handed back by an imported Python library
        loop = asyncio.new_event_loop()
        try:
            return loop.run_until_complete(value)
        finally:
            loop.close()
    return value

def _delay(ms):
    """delay(ms): a task that finishes after ms milliseconds.
    `await delay(500)` waits; starting two delays and awaiting both
    (or waitAll) waits only ~500 ms in total."""
    if isinstance(ms, bool) or not isinstance(ms, (int, float)):
        raise TypeError("delay() needs milliseconds, e.g. await delay(500)")
    return SydraTask("delay", lambda: time.sleep(max(0, ms) / 1000))

def _wait_all(tasks):
    """waitAll([task1, task2]): wait for all, return their values in
    order. The first error (in list order) is raised."""
    if not isinstance(tasks, list):
        raise TypeError("waitAll() needs a list of tasks")
    return [_await_value(t) for t in tasks]

# ---------- Go-style concurrency + Rust-style safety (interpreted) ----------
# Go: spawn(fn, args...) starts ANY function on its own thread (goroutine)
# and returns a task you may await or ignore; Channel(capacity) is a
# blocking queue: send() waits when full (capacity 0 = unbuffered,
# send waits for a receiver), recv() waits when empty, close() ends it.
# Rust: Ok(v)/Err(e) and Some(v)/None_() make failure/absence a value
# you must handle (.unwrap() raises on Err/None, .unwrapOr(d) falls
# back, .map/.andThen chain); attempt(fn) turns a throw into Err.
# Honest limit: threads share one Python core (GIL) — waiting overlaps,
# CPU maths does not speed up until a native/Rust core replaces this.

def _spawn(fn, *args):
    if isinstance(fn, tuple) and fn and fn[0] == "function":
        if fn[4]:                      # already async: it starts itself
            return call_function(fn, list(args), None, "spawn")
        return SydraTask("spawn",
                         lambda: call_function(fn, list(args), None, "spawn"))
    if callable(fn):
        return SydraTask("spawn", lambda: fn(*args))
    raise TypeError("spawn() needs a function, e.g. spawn(work, 42)")

class SydraChannel:
    def __init__(self, capacity=0):
        if isinstance(capacity, bool) or not isinstance(capacity, (int, float)):
            raise TypeError("Channel() needs a capacity, e.g. Channel(4)")
        self.capacity = max(0, int(capacity))
        self._buf = []
        self._closed = False
        self._cond = threading.Condition()
    def send(self, value):
        with self._cond:
            while not self._closed and len(self._buf) >= max(self.capacity, 1) \
                    and not (self.capacity == 0 and not self._buf):
                self._cond.wait()
            if self._closed:
                raise RuntimeError("send on closed channel")
            cell = [value]
            self._buf.append(cell)
            self._cond.notify_all()
            if self.capacity == 0:     # unbuffered: wait until taken
                while cell in self._buf and not self._closed:
                    self._cond.wait()
        return None
    def recv(self):
        with self._cond:
            while not self._buf and not self._closed:
                self._cond.wait()
            if not self._buf:
                return None            # closed and drained
            value = self._buf.pop(0)[0]
            self._cond.notify_all()
            return value
    def close(self):
        with self._cond:
            self._closed = True
            self._cond.notify_all()
        return None
    @property
    def closed(self):
        return self._closed
    @property
    def length(self):
        with self._cond:
            return len(self._buf)

def _apply(fn, value):
    if isinstance(fn, tuple) and fn and fn[0] == "function":
        return _await_value(call_function(fn, [value], None, "callback"))
    return fn(value)

class SydraResult:
    def __init__(self, ok, value):
        self._ok, self._value = ok, value
    @property
    def isOk(self): return self._ok
    @property
    def isErr(self): return not self._ok
    def unwrap(self):
        if self._ok: return self._value
        raise RuntimeError(f"unwrap() on Err({fmt(self._value)})")
    def unwrapOr(self, default):
        return self._value if self._ok else default
    def unwrapOrElse(self, fn):
        return self._value if self._ok else _apply(fn, self._value)
    def map(self, fn):
        return SydraResult(True, _apply(fn, self._value)) if self._ok else self
    def andThen(self, fn):
        if not self._ok: return self
        out = _apply(fn, self._value)
        if not isinstance(out, SydraResult):
            raise TypeError("andThen() function must return Ok(...) or Err(...)")
        return out

class SydraOption:
    def __init__(self, some, value=None):
        self._some, self._value = some, value
    @property
    def isSome(self): return self._some
    @property
    def isNone(self): return not self._some
    def unwrap(self):
        if self._some: return self._value
        raise RuntimeError("unwrap() on None")
    def unwrapOr(self, default):
        return self._value if self._some else default
    def map(self, fn):
        return SydraOption(True, _apply(fn, self._value)) if self._some else self
    def andThen(self, fn):
        if not self._some: return self
        out = _apply(fn, self._value)
        if not isinstance(out, SydraOption):
            raise TypeError("andThen() function must return Some(...) or None_()")
        return out
    def okOr(self, error):
        return SydraResult(True, self._value) if self._some \
            else SydraResult(False, error)

def _attempt(fn, *args):
    try:
        if isinstance(fn, tuple) and fn and fn[0] == "function":
            return SydraResult(True, _await_value(
                call_function(fn, list(args), None, "attempt")))
        return SydraResult(True, fn(*args))
    except Exception as e:
        return SydraResult(False, str(e) or type(e).__name__)

def call_function(fn, arg_values, named=None, name=None):
    _, params, body, closure, is_async = fn[:5]
    defaults, rest, named_only, required, kwargs = _func_parts(fn)
    local = Env(closure)
    _bind_params(params, defaults, rest, named_only, required, kwargs,
                 arg_values, named, local)
    def execute():
        try:
            run(body, local)
            return None
        except Return as r:
            return r.value
        except (Break, Continue):
            raise RuntimeError("break/continue outside a loop")
    if is_async:
        # start now, on its own thread; the caller gets a task and
        # only blocks when it awaits. Argument errors above still
        # raise immediately, at the call, like Python.
        return SydraTask(name or "async", execute)
    return execute()

def _call_value(fn, args, env, name="?", named=None):
    if isinstance(fn, tuple) and fn[0] == "class":
        return _make_instance(fn, name, args, env, named)
    if isinstance(fn, tuple) and fn[0] == "function":
        return call_function(fn, args, named, name)
    if named:
        return _safe_result_guard(fn(*args, **named))
    return _safe_result_guard(fn(*args))

class _MethodEnv(Env):
    """Method scope: bare field names read/write the object's fields live
    (Dart-style), static names read/write class statics, and declared
    locals shadow both."""
    def __init__(self, parent, obj):
        super().__init__(parent)
        self.obj = obj
    def get(self, name):
        if name in self.vars:
            if name in self.late:
                raise NameError(f"'{name}' is late but not yet initialized")
            return self.vars[name]
        if name in self.obj["fields"]:
            return self.obj["fields"][name]
        statics = self.obj.get("statics", {})
        if name in statics and statics[name][0] == "field":
            return self.obj["static_values"].get(name)
        if self.parent:
            return self.parent.get(name)
        raise NameError(f"'{name}' is not defined")
    def set(self, name, value):
        if name in self.global_names:
            root = self
            while root.parent:
                root = root.parent
            root.set(name, value)
            return
        if name in self.consts:
            raise TypeError(f"cannot reassign const '{name}'")
        if name in self.const_pending:
            self.const_pending.discard(name)
            self.consts.add(name)
        self.late.discard(name)
        if name in self.obj["fields"] and name not in self.vars:
            self.obj["fields"][name] = value
        elif name in self.obj.get("statics", {}) and \
                self.obj["statics"][name][0] == "field" and \
                name not in self.vars:
            self.obj["static_values"][name] = value
        else:
            self.vars[name] = value

def _call_method_node(obj, method, defining_cls, args, env, named=None):
    # method is a func AST node; defining_cls is the class value that
    # defines it (for super), or None for a static/constructor context.
    closure = defining_cls[5] if defining_cls is not None and \
        len(defining_cls) > 5 else env
    local = _MethodEnv(closure, obj)
    local.vars["this"] = obj
    # super searches the instance class's MRO *after* the class that
    # defines this method (cooperative super): in a diamond, B's
    # super() reaches C before the shared ancestor A.
    search = []
    if defining_cls is not None:
        obj_cls = obj.get("class") if isinstance(obj, dict) else None
        mro = _mro(obj_cls) if isinstance(obj_cls, tuple) and \
            obj_cls and obj_cls[0] == "class" else _mro(defining_cls)
        for i, c in enumerate(mro):
            if c is defining_cls:
                search = mro[i + 1:]
                break
        else:
            search = _mro(defining_cls)[1:]
    local.vars["super"] = {"__super__": (obj, search)}
    params, body = method[2], method[3]
    defaults = method[5] if len(method) > 5 else None
    rest = method[6] if len(method) > 6 else None
    named_only = method[7] if len(method) > 7 else []
    required = method[8] if len(method) > 8 else []
    kwargs = method[9] if len(method) > 9 else None
    _bind_params(params, defaults, rest, named_only, required, kwargs,
                 args, named, local)
    def execute():
        try:
            run(body, local)
            return None
        except Return as r:
            return r.value
        except (Break, Continue):
            raise RuntimeError("break/continue outside a loop")
    if len(method) > 4 and method[4]:       # async method
        return SydraTask(method[1], execute)
    return execute()

def _call_method(obj, name, args, env, named=None, start_cls=None):
    cls = start_cls if start_cls is not None else obj.get("class")
    defining = _defining_class(cls, name, "methods") if cls else None
    if defining is None:
        raise NameError(f"object has no method '{name}'")
    return _call_method_node(obj, defining[2][name], defining, args, env, named)

def _call_getter(obj, name, env, start_cls=None):
    cls = start_cls if start_cls is not None else obj.get("class")
    defining = _defining_class(cls, name, "getters") if cls else None
    if defining is None:
        raise NameError(f"object has no getter '{name}'")
    return _call_method_node(obj, defining[6][name], defining, [], env)

def _call_setter(obj, name, value, env, start_cls=None):
    cls = start_cls if start_cls is not None else obj.get("class")
    defining = _defining_class(cls, name, "setters") if cls else None
    if defining is None:
        raise NameError(f"object has no setter '{name}'")
    return _call_method_node(obj, defining[7][name], defining, [value], env)

def _is_object(v):
    return isinstance(v, dict) and "fields" in v and "methods" in v

def _destructure(pattern, value, env, is_const=False):
    kind = pattern[0]
    def bind(name, val):
        env.vars[name] = val
        env.late.discard(name)
        if is_const:
            env.consts.add(name)
            env.const_pending.discard(name)
        else:
            env.consts.discard(name)
    if kind == "listpat":
        items, rest = pattern[1], pattern[2]
        if isinstance(value, dict) and "fields" not in value and \
                "__module__" not in value:
            seq = list(value.keys())
        elif isinstance(value, (list, str)):
            seq = list(value)
        elif value is None:
            seq = []
        else:
            raise TypeError(f"cannot destructure {type(value).__name__} as a list")
        for i, (name, default) in enumerate(items):
            if i < len(seq):
                bind(name, seq[i])
            elif default is not None:
                bind(name, ev(default, env))
            else:
                bind(name, None)
        if rest:
            bind(rest, seq[len(items):])
    else:
        items, rest = pattern[1], pattern[2]
        used = set()
        for key, name, default in items:
            used.add(key)
            if isinstance(value, dict) and "fields" in value and \
                    key in value["fields"]:
                bind(name, value["fields"][key])
            elif isinstance(value, dict) and key in value:
                bind(name, value[key])
            elif default is not None:
                bind(name, ev(default, env))
            else:
                bind(name, None)
        if rest:
            if isinstance(value, dict) and "fields" not in value:
                bind(rest, {k: v for k, v in value.items() if k not in used})
            else:
                bind(rest, {})

def _values_equal(a, b, env):
    if _is_object(a) and "eq" in a["methods"]:
        return bool(_call_method(a, "eq", [b], env))
    return a == b


# --- Interpreter fast loop path -------------------------------------------
# Simple loops (numeric/string/list work with plain variables) are translated
# to Python bytecode once and executed with locals synced back to the Env.
# Anything outside the supported subset falls back to the tree-walking
# interpreter unchanged. This is what makes Run mode usable for loops:
# tree-walking costs ~10s per million iterations; bytecode costs ~0.1s.
import keyword as _py_keyword
_FAST_LOOP_CACHE = {}

class _FastBail(Exception):
    pass

def _fast_name(name, reads):
    if not isinstance(name, str) or not name.isidentifier() or \
            _py_keyword.iskeyword(name) or name in ("this", "super"):
        raise _FastBail()
    reads.add(name)
    return name

def _fast_expr(node, reads, assigned, containers):
    if not isinstance(node, tuple) or not node:
        raise _FastBail()
    k = node[0]
    if k == "num":
        return repr(node[1])
    if k == "bool":
        return "True" if node[1] else "False"
    if k == "null":
        return "None"
    if k == "var":
        return _fast_name(node[1], reads)
    if k == "str":
        if "$" in node[1] or "\\" in node[1]:
            raise _FastBail()
        return repr(node[1])
    if k == "list":
        return "[" + ", ".join(
            _fast_expr(x, reads, assigned, containers) for x in node[1]) + "]"
    if k == "index":
        cont = node[1]
        if cont[0] != "var":
            raise _FastBail()
        containers.add(cont[1])
        return "%s[%s]" % (_fast_name(cont[1], reads),
                           _fast_expr(node[2], reads, assigned, containers))
    if k == "member" and node[2] in ("len", "length") and node[1][0] == "var":
        containers.add(node[1][1])
        return "len(%s)" % _fast_name(node[1][1], reads)
    if k == "not":
        return "(not %s)" % _fast_expr(node[1], reads, assigned, containers)
    if k == "bitnot":
        return "(~%s)" % _fast_expr(node[1], reads, assigned, containers)
    if k == "ternary":
        return "(%s if %s else %s)" % (
            _fast_expr(node[2], reads, assigned, containers),
            _fast_expr(node[1], reads, assigned, containers),
            _fast_expr(node[3], reads, assigned, containers))
    if k == "bin":
        op = node[1]
        left = _fast_expr(node[2], reads, assigned, containers)
        right = _fast_expr(node[3], reads, assigned, containers)
        if op == "&&":
            return "(bool(%s) and bool(%s))" % (left, right)
        if op == "||":
            return "(bool(%s) or bool(%s))" % (left, right)
        if op in ("+", "-", "*", "/", "%", "==", "!=", "<", ">", "<=", ">=",
                  "&", "|", "^", "in"):
            if op == "*" and (node[2][0] in ("str", "list") or
                              node[3][0] in ("str", "list")):
                raise _FastBail()  # repeat-size guard lives in ev()
            return "(%s %s %s)" % (left, op, right)
        raise _FastBail()  # **, <<, >> keep their size guards in ev()
    raise _FastBail()

def _fast_stmts(stmts, reads, assigned, containers, indent, depth, step_lines):
    lines = []
    pad = "    " * indent
    for st in stmts:
        if not isinstance(st, tuple) or not st:
            raise _FastBail()
        k = st[0]
        if k == "seq":
            lines += _fast_stmts(st[1], reads, assigned, containers,
                                 indent, depth, step_lines)
        elif k == "assign":
            name = _fast_name(st[1], reads)
            assigned.add(st[1])
            lines.append("%s%s = %s" % (
                pad, name, _fast_expr(st[2], reads, assigned, containers)))
        elif k == "declare":
            if st[1] is not None or (len(st) > 5 and st[5]) or \
                    (len(st) > 6 and st[6]):
                raise _FastBail()  # typed/const/late keep interpreter path
            name = _fast_name(st[3], reads)
            assigned.add(st[3])
            value = _fast_expr(st[4], reads, assigned, containers) \
                if st[4] is not None else "None"
            lines.append("%s%s = %s" % (pad, name, value))
        elif k == "index_assign":
            containers.add(st[1])
            lines.append("%s%s[%s] = %s" % (
                pad, _fast_name(st[1], reads),
                _fast_expr(st[2], reads, assigned, containers),
                _fast_expr(st[3], reads, assigned, containers)))
        elif k == "expr":
            e = st[1]
            if e[0] == "incdec":
                name = _fast_name(e[1], reads)
                assigned.add(e[1])
                lines.append("%s%s %s= 1" % (pad, name, "+" if e[2] > 0 else "-"))
            elif e[0] == "mcall" and e[1][0] == "var" and \
                    e[2] in ("push", "append") and len(e[3]) == 1 and \
                    not (len(e) > 4 and e[4] and any(e[4])):
                containers.add(e[1][1])
                lines.append("%s%s.append(%s)" % (
                    pad, _fast_name(e[1][1], reads),
                    _fast_expr(e[3][0], reads, assigned, containers)))
            else:
                raise _FastBail()
        elif k == "if":
            lines.append("%sif %s:" % (
                pad, _fast_expr(st[1], reads, assigned, containers)))
            then = _fast_stmts(st[2], reads, assigned, containers,
                               indent + 1, depth, step_lines)
            lines += then or [pad + "    pass"]
            if st[3]:
                lines.append(pad + "else:")
                els = _fast_stmts(st[3], reads, assigned, containers,
                                  indent + 1, depth, step_lines)
                lines += els or [pad + "    pass"]
        elif k == "break":
            lines.append(pad + "break")
        elif k == "continue":
            if step_lines and depth == 0:
                lines += [pad + ln.strip() for ln in step_lines]
            lines.append(pad + "continue")
        elif k in ("while", "forloop", "foreach"):
            lines += _fast_loop_lines(st, reads, assigned, containers,
                                      indent, depth + 1)
        else:
            raise _FastBail()
    return lines

def _fast_loop_lines(st, reads, assigned, containers, indent, depth):
    pad = "    " * indent
    k = st[0]
    if k == "while":
        if len(st) > 3 and st[3]:
            raise _FastBail()  # loop-else
        lines = ["%swhile %s:" % (
            pad, _fast_expr(st[1], reads, assigned, containers))]
        body = _fast_stmts(st[2], reads, assigned, containers,
                           indent + 1, depth, None)
        return lines + (body or [pad + "    pass"])
    if k == "forloop":
        if len(st) > 5 and st[5]:
            raise _FastBail()
        init = _fast_stmts([st[1]], reads, assigned, containers,
                           indent, depth, None)
        step = _fast_stmts([st[3]], reads, assigned, containers,
                           indent + 1, depth, None)
        lines = init + ["%swhile %s:" % (
            pad, _fast_expr(st[2], reads, assigned, containers))]
        body = _fast_stmts(st[4], reads, assigned, containers,
                           indent + 1, depth, step)
        return lines + (body or [pad + "    pass"]) + step
    # foreach
    if len(st) > 4 and st[4]:
        raise _FastBail()
    if not isinstance(st[1], str):
        raise _FastBail()
    name = _fast_name(st[1], reads)
    assigned.add(st[1])
    it = st[2]
    if it[0] == "call" and it[1] == "range" and not (len(it) > 3 and it[3]):
        iterable = "range(%s)" % ", ".join(
            _fast_expr(a, reads, assigned, containers) for a in it[2])
    elif it[0] == "var":
        containers.add(it[1])
        iterable = _fast_name(it[1], reads)
    elif it[0] == "list":
        iterable = _fast_expr(it, reads, assigned, containers)
    else:
        raise _FastBail()
    lines = ["%sfor %s in %s:" % (pad, name, iterable)]
    body = _fast_stmts(st[3], reads, assigned, containers,
                       indent + 1, depth, None)
    return lines + (body or [pad + "    pass"])

def _try_fast_loop(stmt, env):
    """Run a simple loop via translated Python bytecode. Returns True if
    handled; False means use the normal interpreter path."""
    if type(env) is not Env:
        return False
    cached = _FAST_LOOP_CACHE.get(id(stmt))
    if cached is not None and cached[0] is stmt:
        func, params, assigned, containers, preassigned = cached[1], cached[2], cached[3], cached[4], cached[5]
        if func is None:
            return False
    else:
        reads, assigned, containers = set(), set(), set()
        try:
            body = _fast_loop_lines(stmt, reads, assigned, containers, 2, 0)
            preassigned = set()
            if stmt[0] == "forloop":
                _r, _a, _c = set(), set(), set()
                _fast_stmts([stmt[1]], _r, _a, _c, 0, 0, None)
                preassigned = _a
            elif stmt[0] == "foreach" and isinstance(stmt[1], str):
                preassigned = {stmt[1]}
        except _FastBail:
            _FAST_LOOP_CACHE[id(stmt)] = (stmt, None, None, None, None, None)
            return False
        params = sorted(reads | assigned)
        src = ["def _sydra_fast(V):"]
        for name in params:
            src.append("    %s = V[%r]" % (name, name))
        src.append("    try:")
        src += body
        src.append("    finally:")
        if assigned:
            for name in sorted(assigned):
                src.append("        V[%r] = %s" % (name, name))
        else:
            src.append("        pass")
        namespace = {}
        try:
            exec(compile("\n".join(src), "<sydra-fast-loop>", "exec"), namespace)
        except Exception:
            _FAST_LOOP_CACHE[id(stmt)] = (stmt, None, None, None, None, None)
            return False
        func = namespace["_sydra_fast"]
        _FAST_LOOP_CACHE[id(stmt)] = (stmt, func, params, assigned, containers, preassigned)
    if assigned & (env.consts | env.const_pending | env.global_names | env.late):
        return False
    values = {}
    for name in params:
        try:
            values[name] = env.get(name)
        except NameError:
            if name == "pi":
                values[name] = math.pi
            elif name == "e":
                values[name] = math.e
            elif name == "tau":
                values[name] = math.tau
            elif name in preassigned:
                values[name] = None  # assigned by loop init before any read
            else:
                return False  # let the interpreter raise the proper error
    for name, value in values.items():
        # Objects/modules/functions have operator-overload semantics the
        # translation does not reproduce; containers must be plain data.
        if isinstance(value, tuple):
            return False
        if isinstance(value, dict) and ("fields" in value or
                                        "__module__" in value):
            return False
        if name in containers and not isinstance(value, (list, str, dict)):
            return False
    try:
        func(values)
    finally:
        for name in assigned:
            env.vars[name] = values[name]
    return True

def run(stmts, env):
    for s in stmts:
        k = s[0]
        if k == "seq":
            run(s[1], env)
        elif k == "declare":
            is_const = s[5] if len(s) > 5 else False
            is_late = s[6] if len(s) > 6 else False
            value = ev(s[4], env) if s[4] is not None else None
            if not (is_late and s[4] is None):
                check_type(s[1], s[2], value, s[3])
            env.vars[s[3]] = value
            env.consts.discard(s[3])
            env.const_pending.discard(s[3])
            env.late.discard(s[3])
            if is_const:
                if s[4] is not None:
                    env.consts.add(s[3])
                else:
                    env.const_pending.add(s[3])
            if is_late and s[4] is None:
                env.late.add(s[3])
        elif k == "destructure":
            _destructure(s[1], ev(s[2], env), env, s[3])
        elif k == "assign":
            if type(env) is Env and s[1] not in env.consts and \
                    s[1] not in env.const_pending and \
                    s[1] not in env.global_names:
                if env.late:
                    env.late.discard(s[1])
                env.vars[s[1]] = ev(s[2], env)
            else:
                env.set(s[1], ev(s[2], env))
        elif k == "index_assign":
            target = ev(("var", s[1]), env)
            if _is_object(target):
                _call_method(target, "setItem", [ev(s[2], env), ev(s[3], env)], env)
            else:
                target[ev(s[2], env)] = ev(s[3], env)
        elif k == "import":
            env.vars[s[2]] = _import_module(s[1])
        elif k in ("from_import", "from_import_all"):
            module = _import_module(s[1])
            if k == "from_import_all":
                if _is_module(module):
                    pairs = [(nm, nm) for nm in module["__module__"]
                             if not nm.startswith("_")]
                else:
                    pairs = []
                    for nm in dir(module):
                        if nm.startswith("_"):
                            continue
                        try:
                            _safe_attr_guard(nm)
                            val = _safe_result_guard(getattr(module, nm))
                        except PermissionError:
                            continue
                        pairs.append((nm, nm))
                        env.vars[nm] = val
                    pairs = []
                for nm, al in pairs:
                    env.vars[al] = module["__module__"][nm]
            else:
                for nm, al in s[2]:
                    if _is_module(module):
                        if nm not in module["__module__"]:
                            raise ImportError(f"'{nm}' is not defined in module '{s[1]}'")
                        env.vars[al] = module["__module__"][nm]
                    else:
                        _safe_attr_guard(nm)
                        env.vars[al] = _safe_result_guard(getattr(module, nm))
        elif k == "member_assign":
            obj = ev(s[1], env)
            value = ev(s[3], env)
            _member_assign(obj, s[2], value, env)
        elif k == "index_assign_expr":
            target = ev(s[1], env)
            if _is_object(target):
                _call_method(target, "setItem", [ev(s[2], env), ev(s[3], env)], env)
            else:
                target[ev(s[2], env)] = ev(s[3], env)
        elif k == "try":
            body, catch_name, catch_body = s[1], s[2], s[3]
            finally_body = s[4]
            else_body = s[5] if len(s) > 5 else []
            has_catch = s[6] if len(s) > 6 else bool(catch_body or catch_name)
            failed, err_value, err_exc = False, None, None
            try:
                run(body, env)
            except (Return, Break, Continue):
                if finally_body:
                    run(finally_body, env)
                raise
            except SydraThrow as t:
                failed, err_value = True, t.value
            except Exception as e:
                failed = True
                err_value = str(e) if str(e) else type(e).__name__
                err_exc = e
            if failed and has_catch:
                if catch_name:
                    env.vars[catch_name] = err_value
                env.vars["__sydra_current_error__"] = err_value
                try:
                    run(catch_body, env)
                finally:
                    if finally_body:
                        run(finally_body, env)
            elif failed:
                if finally_body:
                    run(finally_body, env)
                if err_exc is not None:
                    raise err_exc
                raise SydraThrow(err_value)
            else:
                try:
                    if else_body:
                        run(else_body, env)
                finally:
                    if finally_body:
                        run(finally_body, env)
        elif k == "throw":
            if s[1] is None:
                if "__sydra_current_error__" in env.vars:
                    raise SydraThrow(env.vars["__sydra_current_error__"])
                raise RuntimeError("raise/throw with no active error")
            raise SydraThrow(ev(s[1], env))
        elif k == "switch":
            subject = ev(s[1], env)
            chosen, default_body = None, None
            for exprs, body in s[2]:
                if exprs is None:
                    default_body = body
                    continue
                if chosen is None and any(
                        _values_equal(subject, ev(e, env), env) for e in exprs):
                    chosen = body
            body = chosen if chosen is not None else default_body
            if body:
                try:
                    run(body, env)
                except Break:
                    pass
        elif k == "do":
            while True:
                try:
                    run(s[1], env)
                except Break:
                    break
                except Continue:
                    pass
                if not ev(s[2], env):
                    break
        elif k == "assert":
            if not ev(s[1], env):
                msg = fmt(ev(s[2], env)) if s[2] is not None else "assertion failed"
                raise AssertionError(msg)
        elif k == "del":
            target = s[1]
            if target[0] == "index":
                container = ev(target[1], env)
                del container[ev(target[2], env)]
            elif target[0] == "member":
                obj = ev(target[1], env)
                if _is_object(obj):
                    obj["fields"][target[2]] = None
                elif isinstance(obj, dict):
                    del obj[target[2]]
                else:
                    _safe_attr_guard(target[2])
                    delattr(obj, target[2])
            elif target[0] == "var":
                if target[1] not in env.vars:
                    raise NameError(f"'{target[1]}' is not defined")
                del env.vars[target[1]]
                env.consts.discard(target[1])
            else:
                raise TypeError("del needs a variable, index, or member")
        elif k == "global":
            env.global_names.update(s[1])
        elif k == "forloop":
            if _try_fast_loop(s, env):
                continue
            run([s[1]], env)
            broke = False
            while ev(s[2], env):
                try:
                    run(s[4], env)
                except Break:
                    broke = True
                    break
                except Continue:
                    pass
                run([s[3]], env)
            if not broke and len(s) > 5 and s[5]:
                run(s[5], env)
        elif k == "if":
            run(s[2] if ev(s[1], env) else s[3], env)
        elif k == "while":
            if _try_fast_loop(s, env):
                continue
            broke = False
            while ev(s[1], env):
                try:
                    run(s[2], env)
                except Break:
                    broke = True
                    break
                except Continue:
                    continue
            if not broke and len(s) > 3 and s[3]:
                run(s[3], env)
        elif k == "foreach":
            if _try_fast_loop(s, env):
                continue
            iterable = ev(s[2], env)
            if SAFE_MODE and isinstance(iterable, tuple):
                raise PermissionError("Safe mode: iterating internal values is blocked (security)")
            if isinstance(iterable, dict) and "fields" not in iterable and \
                    "__module__" not in iterable:
                iterable = list(iterable.keys())
            broke = False
            for item in iterable:
                if isinstance(s[1], tuple):
                    _destructure(s[1], item, env)
                else:
                    env.vars[s[1]] = item
                try:
                    run(s[3], env)
                except Break:
                    broke = True
                    break
                except Continue:
                    continue
            if not broke and len(s) > 4 and s[4]:
                run(s[4], env)
        elif k == "func":
            env.vars[s[1]] = ("function", s[2], s[3], env, s[4],
                              s[5] if len(s) > 5 else None,
                              s[6] if len(s) > 6 else None,
                              s[7] if len(s) > 7 else [],
                              s[8] if len(s) > 8 else [],
                              s[9] if len(s) > 9 else None)
        elif k == "class":
            parents = []
            for pname in _ast_parents(s):
                parent = env.get(pname)
                if not (isinstance(parent, tuple) and parent
                        and parent[0] == "class"):
                    raise TypeError(
                        f"'{pname}' is not a class, so '{s[1]}' "
                        f"cannot extend it")
                parents.append(parent)
            getters = s[6] if len(s) > 6 else {}
            setters = s[7] if len(s) > 7 else {}
            statics = s[8] if len(s) > 8 else {}
            constructor = s[9] if len(s) > 9 else None
            static_values = {}
            for sname, (skind, sval) in statics.items():
                if skind == "field":
                    static_values[sname] = ev(sval, env) if sval is not None else None
            new_class = ("class", s[3], s[4], tuple(parents),
                         s[5] if len(s) > 5 else {}, env,
                         getters, setters, statics, constructor,
                         s[1], static_values)
            _mro(new_class)   # fail here, not at first use, if the
                              # hierarchy is inconsistent/circular
            env.vars[s[1]] = new_class
        elif k == "return":
            raise Return(ev(s[1], env) if s[1] is not None else None)
        elif k == "break":
            raise Break()
        elif k == "continue":
            raise Continue()
        elif k == "expr":
            ev(s[1], env)

def _member_assign(obj, name, value, env):
    if isinstance(obj, tuple) and obj[0] == "class":
        _g, _s, statics, _c, _n, svals = _class_parts(obj)
        if name in statics and statics[name][0] == "field":
            svals[name] = value
            return
        if name in statics and statics[name][0] == "setter":
            pseudo = {"fields": {}, "methods": {}, "getters": {},
                      "setters": {}, "statics": statics,
                      "static_values": svals, "class": obj,
                      "class_name": _n}
            _call_method_node(pseudo, statics[name][1], obj, [value], env)
            return
        raise NameError(f"class has no static field '{name}'")
    if isinstance(obj, dict) and "__super__" in obj:
        target, search = obj["__super__"]
        if search and _defining_class(search, name, "setters"):
            _call_setter(target, name, value, env, start_cls=search)
            return
        target["fields"][name] = value
        return
    if _is_object(obj):
        if name in obj.get("setters", {}):
            _call_setter(obj, name, value, env)
        elif name in obj["fields"]:
            obj["fields"][name] = value
        else:
            raise NameError(f"object has no field '{name}'")
        return
    if _is_module(obj):
        obj["__module__"][name] = value
        return
    if isinstance(obj, dict):
        obj[name] = value
        return
    _safe_attr_guard(name)
    setattr(obj, name, value)
def _eval_args(args, argnames, env):
    positional, named = [], {}
    for i, a in enumerate(args):
        name = argnames[i] if argnames and i < len(argnames) else None
        if name == "**":
            value = ev(a, env)
            if not isinstance(value, dict) or "fields" in value:
                raise TypeError("** argument must be a map/dict")
            named.update(value)
        elif isinstance(a, tuple) and a and a[0] == "spread":
            value = ev(a[1], env)
            if isinstance(value, list):
                positional.extend(value)
            elif isinstance(value, str):
                positional.extend(list(value))
            elif isinstance(value, dict) and "fields" not in value:
                positional.extend(list(value.keys()))
            else:
                raise TypeError("spread argument must be a list")
        elif name is not None:
            named[name] = ev(a, env)
        else:
            positional.append(ev(a, env))
    return positional, named

def _member_value(obj, name, env):
    if isinstance(obj, dict) and "__super__" in obj:
        target, search = obj["__super__"]
        if not search:
            raise NameError("super used in a class with no parent")
        if _defining_class(search, name, "getters"):
            return _call_getter(target, name, env, start_cls=search)
        if name in target["fields"]:
            return target["fields"][name]
        if _defining_class(search, name, "methods"):
            return _call_method(target, name, [], env, start_cls=search)
        raise NameError(f"super has no member '{name}'")
    if _is_module(obj):
        if name not in obj["__module__"]:
            raise NameError(f"module '{obj['__module_name__']}' has no '{name}'")
        return obj["__module__"][name]
    if isinstance(obj, tuple) and obj[0] == "class":
        _g, _s, statics, _c, cname, svals = _class_parts(obj)
        if name in statics:
            skind, sval = statics[name]
            if skind == "field":
                return svals.get(name)
            if skind == "getter":
                pseudo = {"fields": {}, "methods": {}, "getters": {},
                          "setters": {}, "statics": statics,
                          "static_values": svals, "class": obj,
                          "class_name": cname}
                return _call_method_node(pseudo, sval, obj, [], env)
            if skind == "method":
                closure = obj[5] if len(obj) > 5 else env
                return ("function", sval[2], sval[3], closure, sval[4],
                        sval[5] if len(sval) > 5 else None,
                        sval[6] if len(sval) > 6 else None,
                        sval[7] if len(sval) > 7 else [],
                        sval[8] if len(sval) > 8 else [],
                        sval[9] if len(sval) > 9 else None)
        raise NameError(f"class {cname} has no static member '{name}'")
    if _is_object(obj):
        if name in obj["fields"]:
            return obj["fields"][name]
        if name in obj.get("getters", {}):
            return _call_getter(obj, name, env)
        if name in obj["methods"]:
            return _call_method(obj, name, [], env)
        raise NameError(f"object has no field '{name}'")
    if isinstance(obj, dict):
        if name in obj:
            return obj[name]
        if name in ("len", "length"):
            return len(obj)
        if name == "isEmpty":
            return len(obj) == 0
        if name == "isNotEmpty":
            return len(obj) > 0
        raise NameError(f"map has no key '{name}'")
    if isinstance(obj, (list, str)):
        if name in ("len", "length"):
            return len(obj)
        if name == "isEmpty":
            return len(obj) == 0
        if name == "isNotEmpty":
            return len(obj) > 0
        if name == "first":
            return obj[0] if len(obj) else None
        if name == "last":
            return obj[-1] if len(obj) else None
    if obj is None:
        raise TypeError(f"cannot read '{name}' of null (use ?. for null-safe access)")
    _safe_attr_guard(name)
    if SAFE_MODE and isinstance(obj, tuple):
        raise PermissionError("Safe mode: access to internal values is blocked (security)")
    return _safe_result_guard(getattr(obj, name))

def _mcall_value(obj, name, args, named, env):
    if isinstance(obj, dict) and "__super__" in obj:
        target, search = obj["__super__"]
        if not search:
            raise NameError("super used in a class with no parent")
        return _call_method(target, name, args, env, named,
                            start_cls=search)
    if _is_module(obj):
        if name not in obj["__module__"]:
            raise NameError(f"module '{obj['__module_name__']}' has no '{name}'")
        return _call_value(obj["__module__"][name], args, env, name, named)
    if isinstance(obj, tuple) and obj[0] == "class":
        _g, _s, statics, _c, cname, svals = _class_parts(obj)
        if name in statics and statics[name][0] == "method":
            pseudo = {"fields": {}, "methods": {}, "getters": {},
                      "setters": {}, "statics": statics,
                      "static_values": svals, "class": obj,
                      "class_name": cname}
            return _call_method_node(pseudo, statics[name][1], obj,
                                     args, env, named)
        raise NameError(f"class {cname} has no static method '{name}'")
    handled, result = _builtin_method(obj, name, args, env)
    if handled:
        return result
    if _is_object(obj):
        if name in obj["methods"]:
            return _call_method(obj, name, args, env, named)
        if name in obj["fields"]:
            return _call_value(obj["fields"][name], args, env, name, named)
        if name in obj.get("getters", {}):
            return _call_value(_call_getter(obj, name, env), args, env,
                               name, named)
        raise NameError(f"object has no method '{name}'")
    _safe_attr_guard(name)
    if SAFE_MODE and isinstance(obj, tuple):
        raise PermissionError("Safe mode: access to internal values is blocked (security)")
    fn = getattr(obj, name)
    if named:
        return _safe_result_guard(fn(*args, **named))
    return _safe_result_guard(fn(*args))

def _builtin_object(name):
    if name == "console":
        return {"__module__": {"log": BUILTINS["print"],
                               "error": BUILTINS["print"],
                               "warn": BUILTINS["print"]},
                "__module_name__": "console"}
    if name == "Math":
        return {"__module__": {
            "PI": math.pi, "E": math.e, "sqrt": math.sqrt, "exp": math.exp,
            "floor": math.floor, "ceil": math.ceil,
            "round": lambda v: round(v), "abs": abs,
            "pow": lambda a, b: a ** b, "sin": math.sin, "cos": math.cos,
            "tan": math.tan, "log": math.log, "log10": math.log10,
            "min": lambda *a: min(a), "max": lambda *a: max(a),
            "random": lambda: random.random()},
            "__module_name__": "Math"}
    if name == "JSON":
        return {"__module__": {"stringify": _json_stringify,
                               "parse": _json_parse},
                "__module_name__": "JSON"}
    if name == "Object":
        return {"__module__": {
            "keys": lambda d: list(d.keys()),
            "values": lambda d: list(d.values()),
            "entries": lambda d: [[k, v] for k, v in d.items()],
            "assign": lambda target, *srcs: _object_assign(target, srcs),
            "freeze": lambda v: v},
            "__module_name__": "Object"}
    if name == "Array":
        return {"__module__": {"isArray": lambda v: isinstance(v, list)},
                "__module_name__": "Array"}
    if name == "String":
        return {"__module__": {
            "fromCharCode": lambda *a: "".join(chr(int(x)) for x in a)},
            "__module_name__": "String"}
    return None

def _object_assign(target, srcs):
    for src in srcs:
        if isinstance(src, dict):
            target.update(src)
    return target

def _to_plain(v):
    if _is_object(v):
        return {k: _to_plain(x) for k, x in v["fields"].items()}
    if isinstance(v, dict):
        return {str(k): _to_plain(x) for k, x in v.items()
                if k not in ("__module__", "__module_name__")}
    if isinstance(v, list):
        return [_to_plain(x) for x in v]
    if isinstance(v, tuple):
        raise TypeError("functions cannot be converted to JSON")
    return v

def _json_stringify(v, *rest):
    import json as _json
    return _json.dumps(_to_plain(v), ensure_ascii=False)

def _json_parse(text):
    import json as _json
    return _json.loads(text)

def _is_type(value, tname):
    low = tname.lower()
    if low in ("dynamic", "object", "any"):
        return True
    if low == "null":
        return value is None
    if low == "int":
        return isinstance(value, int) and not isinstance(value, bool)
    if low in ("double", "float", "num"):
        return isinstance(value, (int, float)) and not isinstance(value, bool)
    if low in ("string", "str"):
        return isinstance(value, str)
    if low == "bool":
        return isinstance(value, bool)
    if low == "list":
        return isinstance(value, list)
    if low in ("map", "dict"):
        return isinstance(value, dict) and "fields" not in value
    if _is_object(value):
        cur = value.get("class")
        if isinstance(cur, tuple) and cur and cur[0] == "class":
            return any(len(c) > 10 and c[10] == tname for c in _mro(cur))
        return value.get("class_name") == tname
    return False

def ev(node, env):
    k = node[0]
    if k in ("num", "bool"):
        return node[1]
    if k == "null":
        return None
    if k == "str":
        return render_template(node[1], env)
    if k == "fformat":
        value = ev(node[1], env)
        spec, conv = node[2], node[3]
        if conv == "r":
            text = repr(value) if isinstance(value, str) else fmt(value)
            return format(text, spec) if spec else text
        if spec:
            if isinstance(value, bool) and spec[-1:] in "difFeEgGxXob%":
                value = int(value)
            try:
                return format(value, spec)
            except (ValueError, TypeError) as exc:
                raise TypeError(f"bad f-string format spec {spec!r}: {exc}")
        return fmt(value)
    if k == "template":
        out = []
        for part in node[1]:
            if isinstance(part, str):
                out.append(decode_escapes(part))
            else:
                out.append(fmt(ev(part, env)))
        return "".join(out)
    if k == "list":
        out = []
        for item in node[1]:
            if isinstance(item, tuple) and item and item[0] == "spread":
                value = ev(item[1], env)
                if isinstance(value, list):
                    out.extend(value)
                elif isinstance(value, str):
                    out.extend(list(value))
                elif isinstance(value, dict) and "fields" not in value:
                    out.extend(list(value.keys()))
                else:
                    raise TypeError("spread in a list must be a list")
            else:
                out.append(ev(item, env))
        return out
    if k == "dict":
        out = {}
        for key_node, value_node in node[1]:
            if key_node is None:
                value = ev(value_node, env)
                if not isinstance(value, dict) or "fields" in value:
                    raise TypeError("spread in a map must be a map/dict")
                out.update(value)
            else:
                out[ev(key_node, env)] = ev(value_node, env)
        return out
    if k == "unique":
        out = []
        for item in ev(node[1], env):
            if item not in out:
                out.append(item)
        return out
    if k in ("listcomp", "dictcomp"):
        out_list, out_dict = [], {}

        def walk(clauses, scope):
            if not clauses:
                if k == "listcomp":
                    out_list.append(ev(node[1], scope))
                else:
                    out_dict[ev(node[1], scope)] = ev(node[2], scope)
                return
            var, iterable_node, cond = clauses[0]
            iterable = ev(iterable_node, scope)
            if isinstance(iterable, dict) and "fields" not in iterable:
                iterable = list(iterable.keys())
            for item in iterable:
                child = Env(scope)
                if isinstance(var, tuple):
                    _destructure(var, item, child)
                else:
                    child.vars[var] = item
                if cond is None or ev(cond, child):
                    walk(clauses[1:], child)
        walk(node[2] if k == "listcomp" else node[3], env)
        return out_list if k == "listcomp" else out_dict
    if k == "slice":
        container = ev(node[1], env)
        start = ev(node[2], env) if node[2] is not None else None
        stop = ev(node[3], env) if node[3] is not None else None
        step = ev(node[4], env) if node[4] is not None else None
        if step == 0:
            raise ValueError("slice step cannot be zero")
        if isinstance(container, (list, str)):
            return container[start:stop:step]
        raise TypeError("slicing needs a list or string")
    if k == "rangeexpr":
        start, stop = ev(node[1], env), ev(node[2], env)
        if not isinstance(start, int) or not isinstance(stop, int):
            raise TypeError("range .. needs integers")
        end = stop + 1 if node[3] else stop
        return _range_capped(start, end)
    if k == "index":
        container = ev(node[1], env)
        if _is_object(container):
            return _call_method(container, "getItem", [ev(node[2], env)], env)
        if SAFE_MODE and isinstance(container, tuple):
            raise PermissionError("Safe mode: indexing internal values is blocked (security)")
        return _safe_result_guard(container[ev(node[2], env)])
    if k == "var":
        if not env.late:
            try:
                return env.vars[node[1]]
            except KeyError:
                pass
        try:
            return env.get(node[1])
        except NameError:
            builtin_obj = _builtin_object(node[1])
            if builtin_obj is not None:
                return builtin_obj
            if node[1] == "pi":
                return math.pi
            if node[1] == "e":
                return math.e
            if node[1] == "tau":
                return math.tau
            raise
    if k == "lambda":
        return ("function", node[1], node[2], env,
                node[6] if len(node) > 6 else False,
                node[4] if len(node) > 4 else None,
                node[5] if len(node) > 5 else None, [], [], None)
    if k == "ternary":
        return ev(node[2], env) if ev(node[1], env) else ev(node[3], env)
    if k == "coalesce":
        value = ev(node[1], env)
        return value if value is not None else ev(node[2], env)
    if k == "orvalue":
        value = ev(node[1], env)
        return value if value else ev(node[2], env)
    if k == "andvalue":
        value = ev(node[1], env)
        return ev(node[2], env) if value else value
    if k == "await":
        return _await_value(ev(node[1], env))
    if k == "member":
        return _member_value(ev(node[1], env), node[2], env)
    if k == "mcall":
        obj = ev(node[1], env)
        args, named = _eval_args(node[3], node[4] if len(node) > 4 else None, env)
        return _mcall_value(obj, node[2], args, named, env)
    if k == "chain":
        current = ev(node[1], env)
        for seg in node[2]:
            if seg[-1] and current is None:
                return None
            if seg[0] == "member":
                current = _member_value(current, seg[1], env)
            elif seg[0] == "mcall":
                args, named = _eval_args(seg[2], seg[3], env)
                current = _mcall_value(current, seg[1], args, named, env)
            elif seg[0] == "index":
                if _is_object(current):
                    current = _call_method(current, "getItem",
                                           [ev(seg[1], env)], env)
                else:
                    current = _safe_result_guard(current[ev(seg[1], env)])
            elif seg[0] == "slice":
                start = ev(seg[1], env) if seg[1] is not None else None
                stop = ev(seg[2], env) if seg[2] is not None else None
                step = ev(seg[3], env) if seg[3] is not None else None
                current = current[start:stop:step]
            elif seg[0] == "call":
                args, named = _eval_args(seg[1], seg[2], env)
                current = _call_value(current, args, env, "?", named)
        return current
    if k == "callvalue":
        fn = ev(node[1], env)
        args, named = _eval_args(node[2], node[3] if len(node) > 3 else None, env)
        return _call_value(fn, args, env, "?", named)
    if k == "call":
        name = node[1]
        args, named = _eval_args(node[2], node[3] if len(node) > 3 else None, env)
        if type(env) is Env:
            _this = env.lookup("this")
            fn = env.lookup(name)
        else:
            try:
                _this = env.get("this")
            except NameError:
                _this = None
            try:
                fn = env.get(name)
            except NameError:
                fn = None
        if _is_object(_this) and name in _this["methods"]:
            return _call_method(_this, name, args, env, named)
        # a user definition shadows the builtin of the same name
        if isinstance(fn, tuple) and fn and fn[0] in ("function", "class"):
            return _call_value(fn, args, env, name, named)
        if name in BUILTINS:
            if named:
                raise TypeError(f"builtin {name}() does not take named arguments")
            return BUILTINS[name](*args)
        if fn is not None:
            return _call_value(fn, args, env, name, named)
        raise NameError(f"'{name}' is not defined")
    if k == "incdec":
        if type(env) is Env and node[1] in env.vars and \
                node[1] not in env.consts and \
                node[1] not in env.global_names:
            old = env.vars[node[1]]
            new = old + node[2]
            env.vars[node[1]] = new
            return new if node[3] else old
        old = env.get(node[1])
        new = old + node[2]
        env.set(node[1], new)
        return new if node[3] else old
    if k == "not":
        return not ev(node[1], env)
    if k == "bitnot":
        value = ev(node[1], env)
        if not isinstance(value, int):
            raise TypeError("~ needs an integer")
        return ~value
    if k == "istype":
        result = _is_type(ev(node[1], env), node[2])
        return not result if node[3] else result
    if k == "bin":
        _, op, l, r = node
        if op == "&&":
            return bool(ev(l, env)) and bool(ev(r, env))
        if op == "||":
            return bool(ev(l, env)) or bool(ev(r, env))
        a, b = ev(l, env), ev(r, env)
        if type(a) in (int, float) and type(b) in (int, float):
            if op == "+": return a + b
            if op == "-": return a - b
            if op == "*": return a * b
            if op == "/": return a / b
            if op == "%": return a % b
            if op == "<": return a < b
            if op == ">": return a > b
            if op == "<=": return a <= b
            if op == ">=": return a >= b
            if op == "==": return a == b
            if op == "!=": return a != b
        _op_methods = {"+": "add", "-": "sub", "*": "mul", "/": "div",
                       "%": "mod", "**": "pow", ">": "gt", "<": "lt",
                       ">=": "ge", "<=": "le", "==": "eq", "!=": "ne"}
        if op in _op_methods and _is_object(a) and _op_methods[op] in a["methods"]:
            return _call_method(a, _op_methods[op], [b], env)
        if op in ("+", "*") and _is_object(b) and _op_methods[op] in b["methods"]:
            return _call_method(b, _op_methods[op], [a], env)
        if SAFE_MODE and op not in ("==", "!=") and \
                (isinstance(a, tuple) or isinstance(b, tuple)):
            raise PermissionError("Safe mode: operations on internal values are blocked (security)")
        if op == "+" and isinstance(a, str) and isinstance(b, str) and \
                len(a) + len(b) > 512 * 1024 * 1024:
            raise ValueError("string too large")
        if op == "+" and isinstance(a, list) and isinstance(b, list) and \
                len(a) + len(b) > 100_000_000:
            raise ValueError("list too large")
        if op == "*" and ((isinstance(a, (str, list, tuple)) and isinstance(b, int)) or
                          (isinstance(b, (str, list, tuple)) and isinstance(a, int))):
            seq, n = (a, b) if isinstance(a, (str, list, tuple)) else (b, a)
            if n > 0 and len(seq) * n > 100_000_000:
                raise ValueError("repeat result too large")
        if op == "in":
            return a in b
        if op == "**":
            if isinstance(a, int) and isinstance(b, int) and b > 100000 \
                    and abs(a) > 1:
                raise ValueError("power result too large")
            return a ** b
        if op in ("&", "|", "^", "<<", ">>"):
            if op == "|" and isinstance(a, dict) and isinstance(b, dict) \
                    and "fields" not in a and "fields" not in b:
                merged = dict(a); merged.update(b); return merged
            if not isinstance(a, int) or not isinstance(b, int):
                raise TypeError(f"bitwise {op} needs integers")
            if op in ("<<", ">>"):
                if b < 0:
                    raise ValueError("negative shift count")
                if b > 1_000_000:
                    raise ValueError("shift result too large")
                return a << b if op == "<<" else a >> b
            return {"&": a & b, "|": a | b, "^": a ^ b}[op]
        if op == "+" and isinstance(a, dict) and isinstance(b, dict) \
                and "fields" not in a and "fields" not in b:
            merged = dict(a); merged.update(b); return merged
        return {"+": lambda: a + b, "-": lambda: a - b, "*": lambda: a * b,
                "/": lambda: a / b, "%": lambda: a % b, "==": lambda: a == b,
                "!=": lambda: a != b, "<": lambda: a < b, ">": lambda: a > b,
                "<=": lambda: a <= b, ">=": lambda: a >= b}[op]()
    raise ValueError(node)

def _server(port, handler):
    if SAFE_MODE:
        raise PermissionError("Safe mode: server() is blocked (security)")
    from http.server import BaseHTTPRequestHandler, HTTPServer
    class H(BaseHTTPRequestHandler):
        def do_GET(self):
            try:
                body = call_function(handler, [self.path]) if isinstance(handler, tuple) else str(handler(self.path))
            except Exception as e:
                body = f"Sydra server error: {e}"
            data = str(body).encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers(); self.wfile.write(data)
        def log_message(self, *a): pass
    print(f"Sydra web server running: http://localhost:{int(port)}", flush=True)
    # localhost only: the dev server must not expose the machine to the LAN
    HTTPServer(("127.0.0.1", int(port)), H).serve_forever()

def _check_path(p):
    if SAFE_MODE:
        cwd = os.path.realpath(os.getcwd())
        full = os.path.realpath(p)
        # commonpath, not startswith: "/tmp/proj_evil" must not pass for
        # cwd "/tmp/proj", and realpath resolves symlinks/".." traversal.
        try:
            inside = os.path.commonpath([cwd, full]) == cwd
        except ValueError:
            inside = False  # e.g. different Windows drives / UNC vs local
        if not inside:
            raise PermissionError(f"Safe mode: file access outside project folder is blocked: {p}")
    return p

_MAX_FILE_BYTES = 256 * 1024 * 1024

def _safe_read(p):
    with open(_check_path(p), encoding='utf-8') as f:
        data = f.read(_MAX_FILE_BYTES + 1)
    if len(data) > _MAX_FILE_BYTES:
        raise ValueError("file too large")
    return data

def _safe_write(p, t):
    text = fmt(t)
    if len(text) > _MAX_FILE_BYTES:
        raise ValueError("file too large")
    with open(_check_path(p), 'w', encoding='utf-8') as f:
        return f.write(text)

def _range_capped(*a):
    for x in a:
        if not isinstance(x, int):
            raise TypeError("range() arguments must be integers")
    r = range(*a)
    if len(r) > 100_000_000:
        raise ValueError("range too large")
    return list(r)

def _append_capped(lst, x):
    if isinstance(lst, list) and len(lst) >= 200_000_000:
        raise ValueError("list too large")
    return lst.append(x)

def _len_value(v):
    if isinstance(v, (list, str, dict)) and not _is_object(v):
        return len(v)
    if _is_object(v):
        if "len" in v["methods"]:
            return _call_method(v, "len", [], Env())
        if "length" in v.get("getters", {}):
            return _call_getter(v, "length", Env())
    raise TypeError(f"len() on unsupported value: {type(v).__name__}")

def _safe_append(p, t):
    text = fmt(t)
    with open(_check_path(p), 'a', encoding='utf-8') as f:
        return f.write(text)

def _call_callback(fn, args, env):
    return _call_value(fn, args, env)

def _builtin_method(obj, name, args, env):
    """Methods on list/dict/string values, with Python/Dart/JS alias names.
    Returns (handled, result). Same semantics in compiled mode."""
    _safe_attr_guard(name)
    if isinstance(obj, list):
        if name in ("push", "append"):
            _append_capped(obj, args[0])
            return True, (len(obj) if name == "push" else None)
        if name == "pop":
            return True, obj.pop(args[0]) if args else obj.pop()
        if name == "join":
            sep = args[0] if args else ","
            return True, sep.join(fmt(x) for x in obj)
        if name in ("indexOf", "index"):
            return True, obj.index(args[0]) if args[0] in obj else -1
        if name in ("includes", "contains"):
            return True, args[0] in obj
        if name == "slice":
            return True, obj[args[0]:args[1] if len(args) > 1 else None]
        if name == "reverse":
            obj.reverse(); return True, obj
        if name == "sort":
            obj.sort(); return True, obj
        if name == "map":
            return True, [_call_callback(args[0], [x, i], env)
                          for i, x in enumerate(obj)]
        if name == "filter":
            return True, [x for i, x in enumerate(obj)
                          if _call_callback(args[0], [x, i], env)]
        if name == "forEach":
            for i, x in enumerate(obj):
                _call_callback(args[0], [x, i], env)
            return True, None
    if isinstance(obj, dict) and "fields" not in obj and "__module__" not in obj:
        if name == "keys": return True, list(obj.keys())
        if name == "values": return True, list(obj.values())
        if name == "items": return True, [[k, v] for k, v in obj.items()]
        if name == "get": return True, obj.get(args[0], args[1] if len(args) > 1 else None)
        if name in ("has", "containsKey"): return True, args[0] in obj
        if name in ("remove", "pop"): return True, obj.pop(args[0], None)
    if isinstance(obj, str):
        if name == "split":
            return True, obj.split(args[0]) if args and args[0] != "" else list(obj)
        if name == "join":
            return True, obj.join(fmt(x) for x in args[0])
        if name in ("trim", "strip"): return True, obj.strip()
        if name in ("upper", "toUpperCase"): return True, obj.upper()
        if name in ("lower", "toLowerCase"): return True, obj.lower()
        if name in ("contains", "includes"): return True, args[0] in obj
        if name in ("startsWith", "startswith"): return True, obj.startswith(args[0])
        if name in ("endsWith", "endswith"): return True, obj.endswith(args[0])
        if name == "replace": return True, obj.replace(args[0], args[1])
        if name in ("substring", "slice"):
            return True, obj[args[0]:args[1] if len(args) > 1 else None]
        if name in ("indexOf", "find"): return True, obj.find(args[0])
        if name == "repeat": return True, obj * int(args[0])
        if name == "charAt": return True, obj[int(args[0])]
        if name == "padStart":
            width = int(args[0]); pad = args[1] if len(args) > 1 else " "
            return True, obj.rjust(width, pad[0] if pad else " ")
        if name == "padEnd":
            width = int(args[0]); pad = args[1] if len(args) > 1 else " "
            return True, obj.ljust(width, pad[0] if pad else " ")
        if name == "replaceAll": return True, obj.replace(args[0], args[1])
    if isinstance(obj, list):
        if name == "reduce":
            acc = args[1] if len(args) > 1 else (obj[0] if obj else None)
            start = 0 if len(args) > 1 else 1
            for i in range(start, len(obj)):
                acc = _call_callback(args[0], [acc, obj[i], i], env)
            return True, acc
        if name == "find":
            for i, x in enumerate(obj):
                if _call_callback(args[0], [x, i], env):
                    return True, x
            return True, None
        if name == "findIndex":
            for i, x in enumerate(obj):
                if _call_callback(args[0], [x, i], env):
                    return True, i
            return True, -1
        if name in ("every", "all"):
            return True, all(_call_callback(args[0], [x, i], env)
                             for i, x in enumerate(obj))
        if name in ("some", "any"):
            return True, any(_call_callback(args[0], [x, i], env)
                             for i, x in enumerate(obj))
        if name == "insert":
            obj.insert(int(args[0]), args[1]); return True, None
        if name == "remove":
            if args[0] in obj:
                obj.remove(args[0])
            return True, obj
        if name == "clear":
            obj.clear(); return True, None
        if name == "count":
            return True, obj.count(args[0])
        if name == "concat":
            out = list(obj)
            for a in args:
                out.extend(a if isinstance(a, list) else [a])
            return True, out
        if name == "flat":
            out = []
            for x in obj:
                out.extend(x if isinstance(x, list) else [x])
            return True, out
    if isinstance(obj, dict) and "fields" not in obj and "__module__" not in obj:
        if name == "entries":
            return True, [[k, v] for k, v in obj.items()]
        if name == "clear":
            obj.clear(); return True, None
        if name == "update":
            obj.update(args[0]); return True, None
        if name == "setdefault":
            return True, obj.setdefault(args[0], args[1] if len(args) > 1 else None)
    if name == "toString" and not _is_object(obj):
        return True, fmt(obj)
    if isinstance(obj, (int, float)) and not isinstance(obj, bool):
        if name == "toFixed":
            return True, format(float(obj), f".{int(args[0]) if args else 0}f")
    return False, None

def _type_of(v):
    if v is None: return "null"
    if isinstance(v, bool): return "bool"
    if isinstance(v, int): return "int"
    if isinstance(v, float): return "double"
    if isinstance(v, str): return "string"
    if isinstance(v, list): return "list"
    if isinstance(v, dict) and "fields" in v: return v.get("class_name", "object")
    if isinstance(v, dict): return "map"
    if isinstance(v, SydraTask): return "task"
    if isinstance(v, tuple): return "function"
    return type(v).__name__

def _parse_number(text, cast):
    try:
        return cast(str(text).strip())
    except (ValueError, TypeError):
        return None

def _chr_value(v):
    # Python chr() semantics on Unicode code points (Sydra strings are
    # code-point sequences: len("A\u0995\U0001f600") == 3 in both modes).
    # Surrogates are rejected: compiled strings are UTF-8 and cannot hold
    # them, so both modes agree instead of the interpreter allowing more.
    if isinstance(v, bool) or not isinstance(v, int):
        raise TypeError("chr() needs an int code point, e.g. chr(65)")
    if v < 0 or v > 0x10FFFF or 0xD800 <= v <= 0xDFFF:
        raise ValueError(
            "chr() code point out of range (0..1114111, no surrogates)")
    return chr(v)

def _ord_value(v):
    if not isinstance(v, str) or len(v) != 1:
        raise TypeError("ord() needs a one-character string, e.g. ord(\"A\")")
    code = ord(v)
    if 0xD800 <= code <= 0xDFFF:
        raise ValueError("ord() does not accept surrogate characters")
    return code

# Human-level helpers: say the job in one word, get the job done.
# reverse("Sydra") -> "ardyS"; average([92, 88]) -> 90.
def _reverse_value(v):
    if isinstance(v, str):
        return v[::-1]
    if isinstance(v, list):
        return list(reversed(v))
    raise TypeError('reverse() needs text or a list, e.g. reverse("Sydra")')

def _text_value(name, v):
    if not isinstance(v, str):
        raise TypeError(f'{name}() needs text, e.g. {name}("Sydra")')
    return v

def _average_value(xs):
    if not isinstance(xs, list) or not xs:
        raise TypeError("average() needs a non-empty list, e.g. average([92, 88])")
    if not all(isinstance(x, (int, float)) and not isinstance(x, bool) for x in xs):
        raise TypeError("average() needs numbers only, e.g. average([92, 88])")
    return sum(xs) / len(xs)

def _clamp_value(x, lo, hi):
    if lo > hi:
        raise ValueError("clamp() needs low <= high, e.g. clamp(120, 0, 100)")
    return max(lo, min(hi, x))

def _first_value(v):
    if isinstance(v, (str, list)) and v:
        return v[0]
    raise TypeError('first() needs non-empty text or a list, e.g. first([92, 88])')

def _last_value(v):
    if isinstance(v, (str, list)) and v:
        return v[-1]
    raise TypeError('last() needs non-empty text or a list, e.g. last([92, 88])')

BUILTINS = {
    "print": lambda *a: print(" ".join(fmt(x) for x in a)),
    # human-level: one word, one job
    "reverse": _reverse_value,
    "upper": lambda v: _text_value("upper", v).upper(),
    "lower": lambda v: _text_value("lower", v).lower(),
    "trim": lambda v: _text_value("trim", v).strip(),
    "title": lambda v: _text_value("title", v).title(),
    "words": lambda v: _text_value("words", v).split(),
    "join": lambda xs, sep=", ": sep.join(fmt(x) for x in xs),
    "average": _average_value,
    "mean": _average_value,
    "clamp": _clamp_value,
    "first": _first_value,
    "last": _last_value,
    "isEmpty": lambda v: v is None or (isinstance(v, (str, list, dict)) and len(v) == 0),
    "len": lambda v: _len_value(v),
    "chr": _chr_value,
    "ord": _ord_value,
    "range": lambda *a: _range_capped(*a),
    "append": lambda lst, x: _append_capped(lst, x),
    "readFile": lambda p: _safe_read(p),
    "writeFile": lambda p, t: _safe_write(p, t),
    "time": time.time,
    "random": lambda a=0, b=1: random.uniform(a, b),
    "sqrt": math.sqrt, "exp": math.exp,
    "server": _server,
    "typeOf": _type_of,
    "toString": lambda v: fmt(v),
    "toInt": lambda v: int(v) if not isinstance(v, str) else _parse_number(v, lambda t: int(float(t))),
    "toDouble": lambda v: float(v) if not isinstance(v, str) else _parse_number(v, float),
    "parseInt": lambda v: _parse_number(v, lambda t: int(float(t))),
    "parseDouble": lambda v: _parse_number(v, float),
    "abs": abs, "min": lambda *a: min(a[0]) if len(a) == 1 and isinstance(a[0], list) else min(a),
    "max": lambda *a: max(a[0]) if len(a) == 1 and isinstance(a[0], list) else max(a),
    "floor": math.floor, "ceil": math.ceil, "round": lambda v: round(v),
    "pow": lambda a, b: a ** b,
    "sum": lambda xs: sum(xs),
    "sorted": lambda xs: sorted(xs),
    "reversed": lambda xs: list(reversed(xs)),
    "input": lambda prompt="": input(prompt),
    # math (Python math / Dart dart:math / JS Math)
    "sin": math.sin, "cos": math.cos, "tan": math.tan,
    "asin": math.asin, "acos": math.acos, "atan": math.atan,
    "atan2": math.atan2, "log": lambda x, base=None: math.log(x) if base is None else math.log(x, base),
    "log10": math.log10, "log2": math.log2,
    # conversions: int(x) / float(x) / str(x) / bool(x) / list(x) / dict(x)
    "int": lambda v=0: int(v) if not isinstance(v, str) else int(float(v.strip())),
    "float": lambda v=0: float(v),
    "double": lambda v=0: float(v),
    "str": lambda v="": fmt(v),
    "string": lambda v="": fmt(v),
    "bool": lambda v=False: bool(v),
    "list": lambda v=None: [] if v is None else list(v.keys()) if isinstance(v, dict) and "fields" not in v else list(v),
    "dict": lambda v=None: {} if v is None else dict(v),
    "map": lambda v=None: {} if v is None else dict(v),
    # functional / collection helpers
    "enumerate": lambda xs: [[i, x] for i, x in enumerate(xs)],
    "map": lambda fn, xs: [_call_callback(fn, [x, i], Env()) for i, x in enumerate(xs)],
    "filter": lambda fn, xs: [x for i, x in enumerate(xs) if _call_callback(fn, [x, i], Env())],
    "zip": lambda *lists: [list(t) for t in zip(*lists)],
    "all": lambda xs: all(xs), "any": lambda xs: any(xs),
    "unique": lambda xs: list(dict.fromkeys(xs)) if all(isinstance(x, (int, float, str, bool, type(None))) for x in xs) else [x for i, x in enumerate(xs) if x not in xs[:i]],
    "isinstance": lambda v, t: _is_type(v, t if isinstance(t, str) else getattr(t, "__name__", str(t))),
    "sleep": lambda ms: time.sleep(max(0, ms) / 1000),
    "delay": _delay,
    "waitAll": _wait_all,
    # Go-style goroutine + channel, Rust-style Result/Option
    "spawn": _spawn,
    "Channel": SydraChannel,
    "Ok": lambda v=None: SydraResult(True, v),
    "Err": lambda e=None: SydraResult(False, e),
    "Some": lambda v=None: SydraOption(True, v),
    "None_": lambda: SydraOption(False),
    "attempt": _attempt,
    "now": lambda: int(time.time() * 1000),
    "randint": lambda a, b: random.randint(int(a), int(b)),
    "choice": lambda xs: random.choice(xs),
    "shuffle": lambda xs: (random.shuffle(xs), xs)[1],
    "appendFile": lambda p, t: _safe_append(p, t),
    "fileExists": lambda p: os.path.isfile(_check_path(p)),
}

# ---------- Native compiler: Sydra -> C -> machine code ----------
# Compiled programs are standalone executables: no Python needed to run them.
# The compiler itself (this file) runs on Python + a C compiler (gcc/clang/zig cc).
#
# Supported in compiled mode: flexible optional types (var/let/const/typed/bare),
# case-sensitive variables, case-insensitive types, functions (typed/untyped/arrow),
# classes with extends (incl. multiple inheritance, C3 order) + methods +
# fields, lists, dicts, for-in over lists, while,
# if/else, template strings ${name}, print/len/append/range/sqrt/exp/time/random,
# readFile/writeFile.
# NOT supported in compiled mode (clear compile-time error or warning):
#   import of Python modules (warned + skipped), async/await, server() web server,
#   nested function declarations, runtime type/null-safety checks (types are
#   documentation in compiled mode; values are dynamically typed like Python).

C_RUNTIME = r'''

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <time.h>
#include <setjmp.h>
#ifdef _WIN32
#include <direct.h>
#include <process.h>
#include <windows.h>
#else
#include <unistd.h>
#include <limits.h>
#include <sys/stat.h>
#include <pthread.h>
#endif

typedef struct Value Value;
typedef struct List List;
typedef struct Dict Dict;
typedef struct Str Str;
typedef struct Object Object;
typedef struct ClassInfo ClassInfo;
typedef Value (*MethodFn)(Value self, int argc, Value* argv);
struct ClassInfo { const char* name; const char** field_names; int nfields;
                   const char** method_names; MethodFn* methods; int nmethods;
                   MethodFn init; MethodFn ctor; ClassInfo* parent;
                   /* multiple inheritance: C3 order incl. self, and the
                      methods this class itself defines (for super) */
                   ClassInfo** mro; int nmro;
                   const char** own_method_names; MethodFn* own_methods;
                   int nown_methods; };
/* Str: rope string. Leaf node holds flat data; concat node points to two
   children, so `a + b` is O(1) instead of copying both strings. Flattening
   (for printing/comparison/indexing) is iterative and cached in the node. */
struct Str { long long len; long long chars; long long cap; char* data;
             struct Str *left, *right; };
typedef Value (*SydraFn)(int argc, Value* argv);
struct Value { int type; long long i; double d; Str* str;
               List* list; Dict* dict; Object* obj; void* fn; };
struct List { Value* items; int len, cap; };
/* Dict: open-addressing hash table (FNV-1a, linear probing, grows at 70% load) */
typedef struct DictEntry { char* key; Value val; int used; } DictEntry;
struct Dict { DictEntry* entries; int len, cap; char** order; int order_cap; };
struct Object { ClassInfo* cls; Value* fields; };
enum { V_NULL, V_BOOL, V_INT, V_DOUBLE, V_STRING, V_LIST, V_DICT, V_OBJECT, V_FUNCTION, V_MISSING };
enum { OP_SUB, OP_MUL, OP_DIV, OP_MOD };
enum { CMP_EQ, CMP_NE, CMP_LT, CMP_GT, CMP_LE, CMP_GE };

static Value v_string(const char* s);
static char* sydra_to_string(Value v);
static Value sydra_format_fixed(Value v, int digits);
typedef struct SydraHandler {
    jmp_buf buf;
    Value error;
    int depth;
    struct SydraHandler* prev;
} SydraHandler;
static SydraHandler* sydra_handler = NULL;
static Value sydra_current_error;
static int sydra_depth = 0;
#if defined(__GNUC__) || defined(__clang__)
__attribute__((noreturn))
#endif
static void sydra_die(const char* msg) {
    if (sydra_handler) {
        sydra_handler->error = v_string(msg);
        longjmp(sydra_handler->buf, 1);
    }
    fflush(stdout);
    fprintf(stderr, "Sydra runtime error: %s\n", msg);
    exit(1);
}
static Value sydra_delete(Value c, Value idx);
#if defined(__GNUC__) || defined(__clang__)
__attribute__((noreturn))
#endif
static Value sydra_throw_value(Value v) {
    if (sydra_handler) {
        sydra_handler->error = v;
        longjmp(sydra_handler->buf, 1);
    }
    fflush(stdout);
    char* text = sydra_to_string(v);
    fprintf(stderr, "Sydra runtime error: %s\n", text);
    exit(1);
    return v;
}
static void* xmalloc(size_t n) {
    void* p = malloc(n ? n : 1);
    if (!p) sydra_die("out of memory");
    return p;
}
static void* xcalloc(size_t n, size_t sz) {
    void* p = calloc(n ? n : 1, sz);
    if (!p) sydra_die("out of memory");
    return p;
}
static void* xrealloc(void* p, size_t n) {
    void* q = realloc(p, n ? n : 1);
    if (!q) sydra_die("out of memory");
    return q;
}
static char* xstrdup(const char* s) {
    size_t n = strlen(s) + 1;
    char* p = xmalloc(n);
    memcpy(p, s, n);
    return p;
}
static void sydra_enter(void) {
    if (++sydra_depth > 20000) sydra_die("maximum recursion depth exceeded");
}
/* Run the program on a thread with a 512 MB stack so deep (but legal)
   recursion reaches the depth guard instead of segfaulting. */
static int (*sydra_program_entry)(void);
#ifdef _WIN32
static DWORD WINAPI sydra_thread_main(LPVOID arg) {
    (void)arg;
    return (DWORD)sydra_program_entry();
}
static int sydra_run_big_stack(int (*entry)(void)) {
    sydra_program_entry = entry;
    HANDLE t = CreateThread(NULL, 512u * 1024u * 1024u, sydra_thread_main,
                            NULL, 0, NULL);
    if (!t) return entry();
    WaitForSingleObject(t, INFINITE);
    DWORD code = 0;
    GetExitCodeThread(t, &code);
    CloseHandle(t);
    return (int)code;
}
#else
static void* sydra_thread_main(void* arg) {
    (void)arg;
    return (void*)(long)sydra_program_entry();
}
static int sydra_run_big_stack(int (*entry)(void)) {
    sydra_program_entry = entry;
    pthread_attr_t attr;
    if (pthread_attr_init(&attr) != 0) return entry();
    pthread_attr_setstacksize(&attr, 512u * 1024u * 1024u);
    pthread_t t;
    if (pthread_create(&t, &attr, sydra_thread_main, NULL) != 0) {
        pthread_attr_destroy(&attr);
        return entry();
    }
    void* result = NULL;
    pthread_join(t, &result);
    pthread_attr_destroy(&attr);
    return (int)(long)result;
}
#endif
static inline Value v_null(void) { Value v = {0}; v.type = V_NULL; return v; }
static inline Value v_bool(int b) { Value v = {0}; v.type = V_BOOL; v.i = b ? 1 : 0; return v; }
static inline Value v_int(long long i) { Value v = {0}; v.type = V_INT; v.i = i; return v; }
static inline Value v_double(double d) { Value v = {0}; v.type = V_DOUBLE; v.d = d; return v; }
/* UTF-8 codepoint count: every byte that is not a continuation byte
   (10xxxxxx) starts a new codepoint. Matches interpreter len() on valid
   UTF-8 (e.g. Bengali text); invalid bytes are counted heuristically. */
static long long utf8_count(const char* s, long long len) {
    long long n = 0;
    for (long long i = 0; i < len; i++)
        if (((unsigned char)s[i] & 0xC0) != 0x80) n++;
    return n;
}
static Str* str_leaf(const char* s, long long len) {
    Str* st = xcalloc(1, sizeof(Str));
    st->len = len; st->chars = utf8_count(s, len); st->cap = len + 1;
    st->data = xmalloc(st->cap);
    memcpy(st->data, s, len);
    st->data[len] = 0;
    return st;
}
static Value v_string(const char* s) {
    Value v = {0}; v.type = V_STRING;
    v.str = str_leaf(s, (long long)strlen(s));
    return v;
}
static Value v_string_owned(char* buf, long long len, long long cap) {
    Value v = {0}; v.type = V_STRING;
    Str* st = xcalloc(1, sizeof(Str));
    st->len = len; st->chars = utf8_count(buf, len); st->cap = cap; st->data = buf;
    v.str = st;
    return v;
}
/* Flatten a rope into its node's data buffer (cached). Iterative: rope depth
   can equal the number of concatenations, recursion would overflow the stack. */
static const char* str_flatten(Str* st) {
    if (st->data) return st->data;
    long long cap = st->len + 1;
    char* buf = xmalloc(cap);
    long long pos = 0;
    size_t stack_cap = 64, sp = 0;
    Str** stack = xmalloc(stack_cap * sizeof(Str*));
    stack[sp++] = st;
    while (sp > 0) {
        Str* cur = stack[--sp];
        if (cur->data) {
            memcpy(buf + pos, cur->data, cur->len);
            pos += cur->len;
        } else {
            if (sp + 2 > stack_cap) {
                stack_cap *= 2;
                stack = xrealloc(stack, stack_cap * sizeof(Str*));
            }
            stack[sp++] = cur->right;
            stack[sp++] = cur->left;
        }
    }
    free(stack);
    buf[pos] = 0;
    st->data = buf; st->cap = cap; st->left = st->right = NULL;
    return buf;
}
static Value v_list_new(void) { Value v = {0}; v.type = V_LIST;
    v.list = xcalloc(1, sizeof(List)); return v; }
static void list_push(Value lst, Value item) {
    if (lst.type != V_LIST) sydra_die("append on non-list");
    if (lst.list->len >= 200000000) sydra_die("list too large");
    if (lst.list->len == lst.list->cap) {
        lst.list->cap = lst.list->cap ? lst.list->cap * 2 : 8;
        lst.list->items = xrealloc(lst.list->items, lst.list->cap * sizeof(Value));
    }
    lst.list->items[lst.list->len++] = item;
}
static unsigned long long sydra_hash_seed = 1469598103934665603ULL;
static void sydra_init(void) {
    /* Per-process hash seed so an attacker cannot pre-craft dict keys that
       all collide in the hash table (hash-flooding DoS). */
    unsigned long long x = (unsigned long long)time(NULL) * 1000003ULL
        ^ (unsigned long long)clock() * 2654435761ULL
#ifdef _WIN32
        ^ (unsigned long long)_getpid() * 40503ULL
#else
        ^ (unsigned long long)getpid() * 40503ULL
#endif
        ^ (unsigned long long)(size_t)&sydra_hash_seed;
    x ^= x >> 33; x *= 0xff51afd7ed558ccdULL; x ^= x >> 33;
    sydra_hash_seed ^= x;
    srand((unsigned)(time(NULL) ^ clock()));
}
static unsigned long long dict_hash(const char* s) {
    unsigned long long h = sydra_hash_seed;
    while (*s) { h ^= (unsigned char)*s++; h *= 1099511628211ULL; }
    h ^= h >> 33; h *= 0xff51afd7ed558ccdULL; h ^= h >> 33;  /* avalanche */
    return h;
}
static Value v_dict_new(void) { Value v = {0}; v.type = V_DICT;
    v.dict = xcalloc(1, sizeof(Dict));
    v.dict->cap = 16;
    v.dict->entries = xcalloc(v.dict->cap, sizeof(DictEntry));
    return v; }
static void dict_grow(Dict* d) {
    int ncap = d->cap * 2;
    DictEntry* ne = xcalloc(ncap, sizeof(DictEntry));
    for (int i = 0; i < d->cap; i++) {
        if (d->entries[i].used != 1) continue;
        size_t mask = (size_t)ncap - 1;
        size_t j = (size_t)dict_hash(d->entries[i].key) & mask;
        while (ne[j].used) j = (j + 1) & mask;
        ne[j] = d->entries[i];
    }
    free(d->entries);
    d->entries = ne; d->cap = ncap;
}
static void dict_set(Value dv, const char* key, Value val) {
    Dict* d = dv.dict;
    if ((d->len + 1) * 10 >= d->cap * 7) dict_grow(d);
    size_t mask = (size_t)d->cap - 1;
    size_t j = (size_t)dict_hash(key) & mask;
    long long tombstone = -1;
    while (d->entries[j].used) {
        if (d->entries[j].used == 1 &&
            strcmp(d->entries[j].key, key) == 0) { d->entries[j].val = val; return; }
        if (d->entries[j].used == 2 && tombstone < 0) tombstone = (long long)j;
        j = (j + 1) & mask;
    }
    if (tombstone >= 0) j = (size_t)tombstone;
    if (d->len >= 100000000) sydra_die("dict too large");
    if (d->len == d->order_cap) {
        d->order_cap = d->order_cap ? d->order_cap * 2 : 16;
        d->order = xrealloc(d->order, d->order_cap * sizeof(char*));
    }
    d->order[d->len] = xstrdup(key);
    d->entries[j].key = xstrdup(key);
    d->entries[j].val = val;
    d->entries[j].used = 1;
    d->len++;
}
static Value* dict_get(Dict* d, const char* key) {
    size_t mask = (size_t)d->cap - 1;
    size_t j = (size_t)dict_hash(key) & mask;
    while (d->entries[j].used) {
        if (d->entries[j].used == 1 &&
            strcmp(d->entries[j].key, key) == 0) return &d->entries[j].val;
        j = (j + 1) & mask;
    }
    return NULL;
}
static inline int is_num(Value v) { return v.type == V_INT || v.type == V_DOUBLE || v.type == V_BOOL; }
static inline double as_double(Value v) { return v.type == V_DOUBLE ? v.d : (double)v.i; }
static inline int sydra_truthy(Value v) {
    switch (v.type) {
        case V_NULL: return 0;
        case V_BOOL: case V_INT: return v.i != 0;
        case V_DOUBLE: return v.d != 0;
        case V_STRING: return v.str->len > 0;
        case V_LIST: return v.list->len > 0;
        case V_DICT: return v.dict->len > 0;
        default: return 1;
    }
}
static int sydra_dict_entry_cmp(const void* a, const void* b) {
    return strcmp((*(DictEntry* const*)a)->key, (*(DictEntry* const*)b)->key);
}
static char* sydra_to_string_seen(Value v, void** seen, int nseen) {
    char buf[128];
    switch (v.type) {
        case V_NULL: return xstrdup("null");
        case V_BOOL: return xstrdup(v.i ? "true" : "false");
        case V_INT: snprintf(buf, sizeof buf, "%lld", v.i); return xstrdup(buf);
        case V_DOUBLE:
            if (isnan(v.d)) return xstrdup("nan");
            if (isinf(v.d)) return xstrdup(v.d > 0 ? "inf" : "-inf");
            if (fabs(v.d) < 9e15 && v.d == (long long)v.d)
                snprintf(buf, sizeof buf, "%lld", (long long)v.d);
            else snprintf(buf, sizeof buf, "%.15g", v.d);
            return xstrdup(buf);
        case V_STRING: return xstrdup(str_flatten(v.str));
        case V_LIST: {
            for (int i = 0; i < nseen; i++) if (seen[i] == (void*)v.list) return xstrdup("[...]");
            if (nseen >= 128) return xstrdup("[...]");
            void* seen2[129]; memcpy(seen2, seen, nseen * sizeof(void*)); seen2[nseen] = v.list;
            size_t cap = 64, len = 0; char* out = xmalloc(cap); out[0] = 0;
            for (int i = 0; i < v.list->len; i++) {
                char* part = sydra_to_string_seen(v.list->items[i], seen2, nseen + 1);
                size_t need = len + strlen(part) + 4;
                if (need > cap) { while (cap < need) cap *= 2; out = xrealloc(out, cap); }
                len += sprintf(out + len, "%s%s", i ? ", " : "[", part);
                free(part);
            }
            if (v.list->len == 0) { free(out); return xstrdup("[]"); }
            strcat(out, "]"); return out;
        }
        case V_DICT: {
            for (int i = 0; i < nseen; i++) if (seen[i] == (void*)v.dict) return xstrdup("{...}");
            if (nseen >= 128) return xstrdup("{...}");
            void* seen2[129]; memcpy(seen2, seen, nseen * sizeof(void*)); seen2[nseen] = v.dict;
            /* print sorted by key so output is deterministic */
            int n = v.dict->len;
            DictEntry** sorted = xmalloc((n ? n : 1) * sizeof(DictEntry*));
            int m = 0;
            for (int i = 0; i < v.dict->cap; i++)
                if (v.dict->entries[i].used == 1) sorted[m++] = &v.dict->entries[i];
            qsort(sorted, m, sizeof(DictEntry*), sydra_dict_entry_cmp);
            size_t cap = 64, len = 0; char* out = xmalloc(cap); out[0] = 0;
            for (int i = 0; i < m; i++) {
                char* part = sydra_to_string_seen(sorted[i]->val, seen2, nseen + 1);
                size_t need = len + strlen(sorted[i]->key) + strlen(part) + 6;
                if (need > cap) { while (cap < need) cap *= 2; out = xrealloc(out, cap); }
                len += sprintf(out + len, "%s%s: %s", i ? ", " : "{", sorted[i]->key, part);
                free(part);
            }
            free(sorted);
            if (m == 0) { free(out); return xstrdup("{}"); }
            strcat(out, "}"); return out;
        }
        case V_OBJECT: {
            for (int i = 0; i < nseen; i++)
                if (seen[i] == (void*)v.obj) {
                    snprintf(buf, sizeof buf, "<%s object>", v.obj->cls->name);
                    return xstrdup(buf);
                }
            const char* names[3] = {"toString", "__str__", "str"};
            for (int t = 0; t < 3; t++) {
                for (int i = 0; i < v.obj->cls->nmethods; i++) {
                    if (strcmp(v.obj->cls->method_names[i], names[t]) == 0) {
                        Value r = v.obj->cls->methods[i](v, 0, (Value*)0);
                        if (r.type == V_STRING)
                            return xstrdup(str_flatten(r.str));
                        void* seen2[129];
                        int m = nseen < 128 ? nseen : 127;
                        memcpy(seen2, seen, m * sizeof(void*));
                        seen2[m] = v.obj;
                        return sydra_to_string_seen(r, seen2, m + 1);
                    }
                }
            }
            snprintf(buf, sizeof buf, "<%s object>", v.obj->cls->name);
            return xstrdup(buf);
        }
        case V_FUNCTION: return xstrdup("<function>");
    }
    return xstrdup("");
}
static char* sydra_to_string(Value v) { void* seen[1] = {0}; return sydra_to_string_seen(v, seen, 0); }
/* Human-level helpers in compiled mode: reverse("Sydra") -> "ardyS",
   average([92, 88]) -> 90. Same results and error messages as the
   interpreter. Text is handled by UTF-8 codepoint (Bengali/emoji stay
   whole); case mapping is ASCII, other codepoints pass through. */
static long long sydra_utf8_step(const char* s, long long len, long long i) {
    unsigned char c = (unsigned char)s[i];
    long long n = c < 0x80 ? 1 : (c & 0xE0) == 0xC0 ? 2
                : (c & 0xF0) == 0xE0 ? 3 : (c & 0xF8) == 0xF0 ? 4 : 1;
    return i + n <= len ? n : 1;
}
static Value sydra_human_reverse(Value v) {
    if (v.type == V_LIST) {
        Value out = v_list_new();
        for (int i = v.list->len - 1; i >= 0; i--) list_push(out, v.list->items[i]);
        return out;
    }
    if (v.type != V_STRING)
        sydra_die("reverse() needs text or a list, e.g. reverse(\"Sydra\")");
    const char* s = str_flatten(v.str);
    long long len = v.str->len;
    char* buf = xmalloc(len + 1);
    long long pos = 0, i = len;
    while (i > 0) {
        long long j = i - 1;
        while (j > 0 && ((unsigned char)s[j] & 0xC0) == 0x80) j--;
        memcpy(buf + pos, s + j, i - j);
        pos += i - j;
        i = j;
    }
    buf[len] = 0;
    return v_string_owned(buf, len, len + 1);
}
static int sydra_is_space(char c) {
    return c == ' ' || c == '\t' || c == '\n' || c == '\r' || c == '\f' || c == '\v';
}
static Value sydra_human_text(Value v, const char* name, int mode) {
    /* mode: 0 upper, 1 lower, 2 trim, 3 title */
    if (v.type != V_STRING) {
        char msg[128];
        snprintf(msg, sizeof msg, "%s() needs text, e.g. %s(\"Sydra\")", name, name);
        sydra_die(msg);
    }
    const char* s = str_flatten(v.str);
    long long len = v.str->len, a = 0, b = len;
    if (mode == 2) {
        while (a < b && sydra_is_space(s[a])) a++;
        while (b > a && sydra_is_space(s[b - 1])) b--;
    }
    char* buf = xmalloc(b - a + 1);
    int word_start = 1;
    for (long long i = a; i < b; i++) {
        char c = s[i];
        if (mode == 0 && c >= 'a' && c <= 'z') c = c - 'a' + 'A';
        else if (mode == 1 && c >= 'A' && c <= 'Z') c = c - 'A' + 'a';
        else if (mode == 3) {
            if (word_start && c >= 'a' && c <= 'z') c = c - 'a' + 'A';
            else if (!word_start && c >= 'A' && c <= 'Z') c = c - 'A' + 'a';
            word_start = !((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')
                           || (c >= '0' && c <= '9') || c == '\'');
        }
        buf[i - a] = c;
    }
    buf[b - a] = 0;
    return v_string_owned(buf, b - a, b - a + 1);
}
static Value sydra_human_words(Value v) {
    if (v.type != V_STRING)
        sydra_die("words() needs text, e.g. words(\"Sydra\")");
    const char* s = str_flatten(v.str);
    long long len = v.str->len, i = 0;
    Value out = v_list_new();
    while (i < len) {
        while (i < len && sydra_is_space(s[i])) i++;
        long long j = i;
        while (j < len && !sydra_is_space(s[j])) j++;
        if (j > i) {
            char* buf = xmalloc(j - i + 1);
            memcpy(buf, s + i, j - i);
            buf[j - i] = 0;
            list_push(out, v_string_owned(buf, j - i, j - i + 1));
        }
        i = j;
    }
    return out;
}
static Value sydra_human_join(Value xs, Value sep) {
    if (sep.type != V_STRING)
        sydra_die("join() needs a text separator, e.g. join([\"a\", \"b\"], \", \")");
    if (xs.type != V_LIST && xs.type != V_STRING)
        sydra_die("join() needs a list, e.g. join([\"a\", \"b\"], \", \")");
    const char* sp = str_flatten(sep.str);
    long long cap = 64, pos = 0;
    char* buf = xmalloc(cap);
    long long count = xs.type == V_LIST ? xs.list->len : xs.str->chars;
    const char* str = xs.type == V_STRING ? str_flatten(xs.str) : NULL;
    long long byte_i = 0;
    for (long long k = 0; k < count; k++) {
        char* part;
        long long plen;
        if (xs.type == V_LIST) {
            part = sydra_to_string(xs.list->items[k]);
            plen = (long long)strlen(part);
        } else {
            plen = sydra_utf8_step(str, xs.str->len, byte_i);
            part = xmalloc(plen + 1);
            memcpy(part, str + byte_i, plen);
            part[plen] = 0;
            byte_i += plen;
        }
        long long need = pos + (k ? sep.str->len : 0) + plen + 1;
        if (need > cap) { while (cap < need) cap *= 2; buf = xrealloc(buf, cap); }
        if (k) { memcpy(buf + pos, sp, sep.str->len); pos += sep.str->len; }
        memcpy(buf + pos, part, plen);
        pos += plen;
        free(part);
    }
    buf[pos] = 0;
    return v_string_owned(buf, pos, cap);
}
static Value sydra_human_average(Value xs) {
    if (xs.type != V_LIST || xs.list->len == 0)
        sydra_die("average() needs a non-empty list, e.g. average([92, 88])");
    double total = 0;
    for (int i = 0; i < xs.list->len; i++) {
        Value x = xs.list->items[i];
        if (x.type != V_INT && x.type != V_DOUBLE)
            sydra_die("average() needs numbers only, e.g. average([92, 88])");
        total += as_double(x);
    }
    return v_double(total / xs.list->len);
}
static Value sydra_human_clamp(Value x, Value lo, Value hi) {
    if ((x.type != V_INT && x.type != V_DOUBLE)
        || (lo.type != V_INT && lo.type != V_DOUBLE)
        || (hi.type != V_INT && hi.type != V_DOUBLE))
        sydra_die("clamp() needs numbers, e.g. clamp(120, 0, 100)");
    if (as_double(lo) > as_double(hi))
        sydra_die("clamp() needs low <= high, e.g. clamp(120, 0, 100)");
    if (as_double(x) < as_double(lo)) return lo;
    if (as_double(x) > as_double(hi)) return hi;
    return x;
}
static Value sydra_human_first_last(Value v, int last) {
    if (v.type == V_LIST && v.list->len > 0)
        return v.list->items[last ? v.list->len - 1 : 0];
    if (v.type == V_STRING && v.str->len > 0) {
        const char* s = str_flatten(v.str);
        long long start = 0, n;
        if (last) {
            start = v.str->len - 1;
            while (start > 0 && ((unsigned char)s[start] & 0xC0) == 0x80) start--;
            n = v.str->len - start;
        } else {
            n = sydra_utf8_step(s, v.str->len, 0);
        }
        char* buf = xmalloc(n + 1);
        memcpy(buf, s + start, n);
        buf[n] = 0;
        return v_string_owned(buf, n, n + 1);
    }
    sydra_die(last ? "last() needs non-empty text or a list, e.g. last([92, 88])"
                   : "first() needs non-empty text or a list, e.g. first([92, 88])");
    return v_null();
}
static Value sydra_human_is_empty(Value v) {
    if (v.type == V_NULL) return v_bool(1);
    if (v.type == V_STRING) return v_bool(v.str->len == 0);
    if (v.type == V_LIST) return v_bool(v.list->len == 0);
    if (v.type == V_DICT) return v_bool(v.dict->len == 0);
    return v_bool(0);
}
static Value sydra_format_fixed(Value v, int digits) {
    char buf[128];
    snprintf(buf, sizeof buf, "%.*f", digits, as_double(v));
    return v_string(buf);
}
static Value sydra_print(int argc, Value* argv) {
    for (int i = 0; i < argc; i++) {
        char* s = sydra_to_string(argv[i]);
        printf("%s%s", i ? " " : "", s);
        free(s);
    }
    printf("\n");
    return v_null();
}
static Value sydra_add_slow(Value a, Value b) {
    if (a.type == V_STRING && b.type == V_STRING) {
        if (a.str->len == 0) return b;
        if (b.str->len == 0) return a;
        if (a.str->len + b.str->len > 512LL * 1024 * 1024) sydra_die("string too large");
        Value v = {0}; v.type = V_STRING;
        Str* st = xcalloc(1, sizeof(Str));
        st->len = a.str->len + b.str->len;
        st->chars = a.str->chars + b.str->chars;
        st->left = a.str; st->right = b.str;
        v.str = st;
        return v;
    }
    if (a.type == V_LIST && b.type == V_LIST) {
        Value out = v_list_new();
        for (int i = 0; i < a.list->len; i++) list_push(out, a.list->items[i]);
        for (int i = 0; i < b.list->len; i++) list_push(out, b.list->items[i]);
        return out;
    }
    if (a.type == V_DICT && b.type == V_DICT) {
        Value out = v_dict_new();
        for (int i = 0; i < a.dict->len; i++) {
            Value* val = dict_get(a.dict, a.dict->order[i]);
            if (val) dict_set(out, a.dict->order[i], *val);
        }
        for (int i = 0; i < b.dict->len; i++) {
            Value* val = dict_get(b.dict, b.dict->order[i]);
            if (val) dict_set(out, b.dict->order[i], *val);
        }
        return out;
    }
    if (is_num(a) && is_num(b)) {
        if (a.type == V_DOUBLE || b.type == V_DOUBLE) return v_double(as_double(a) + as_double(b));
        return v_int((long long)((unsigned long long)a.i + (unsigned long long)b.i));
    }
    sydra_die("cannot add these values"); return v_null();
}
static inline Value sydra_add(Value a, Value b) {
    if (a.type == V_INT && b.type == V_INT)
        return v_int((long long)((unsigned long long)a.i + (unsigned long long)b.i));
    return sydra_add_slow(a, b);
}
static Value sydra_arith(int op, Value a, Value b) {
    if (op == OP_MUL && ((a.type == V_LIST && (b.type == V_INT || b.type == V_BOOL)) ||
                          ((a.type == V_INT || a.type == V_BOOL) && b.type == V_LIST))) {
        Value lst = a.type == V_LIST ? a : b;
        long long n = a.type == V_LIST ? b.i : a.i;
        if (n <= 0) return v_list_new();
        if (lst.list->len > 0 && n > 100000000LL / lst.list->len)
            sydra_die("list repeat too large");
        Value out = v_list_new();
        for (long long k = 0; k < n; k++)
            for (int i = 0; i < lst.list->len; i++) list_push(out, lst.list->items[i]);
        return out;
    }
    if (op == OP_MUL && ((a.type == V_STRING && (b.type == V_INT || b.type == V_BOOL)) ||
                          ((a.type == V_INT || a.type == V_BOOL) && b.type == V_STRING))) {
        Value s = a.type == V_STRING ? a : b;
        long long n = a.type == V_STRING ? b.i : a.i;
        if (n <= 0) return v_string("");
        if (s.str->len > 0 && n > (100LL * 1024 * 1024) / s.str->len)
            sydra_die("string repeat too large");
        const char* flat = str_flatten(s.str);
        long long total = s.str->len * n;
        char* buf = xmalloc(total + 1);
        for (long long i = 0; i < n; i++) memcpy(buf + i * s.str->len, flat, s.str->len);
        buf[total] = 0;
        return v_string_owned(buf, total, total + 1);
    }
    if (!is_num(a) || !is_num(b)) sydra_die("arithmetic on non-number");
    if (op == OP_DIV) {
        if (as_double(b) == 0) sydra_die("division by zero");
        return v_double(as_double(a) / as_double(b));
    }
    if (a.type == V_DOUBLE || b.type == V_DOUBLE) {
        double x = as_double(a), y = as_double(b);
        if (op == OP_SUB) return v_double(x - y);
        if (op == OP_MUL) return v_double(x * y);
        if (op == OP_MOD) {
            if (y == 0) sydra_die("modulo by zero");
            double r = fmod(x, y);
            if (r != 0 && ((r < 0) != (y < 0))) r += y;  /* Python semantics */
            return v_double(r);
        }
    } else {
        if (op == OP_SUB) return v_int((long long)((unsigned long long)a.i - (unsigned long long)b.i));
        if (op == OP_MUL) return v_int((long long)((unsigned long long)a.i * (unsigned long long)b.i));
        if (op == OP_MOD) {
            if (b.i == 0) sydra_die("modulo by zero");
            if (b.i == -1) return v_int(0);
            long long r = a.i % b.i;
            if (r != 0 && ((r < 0) != (b.i < 0))) r += b.i;  /* Python semantics */
            return v_int(r);
        }
    }
    sydra_die("unknown operator"); return v_null();
}
static int sydra_equal_depth(Value a, Value b, int depth) {
    if (is_num(a) && is_num(b)) {
        if (a.type != V_DOUBLE && b.type != V_DOUBLE) return a.i == b.i;
        return as_double(a) == as_double(b);
    }
    if (a.type != b.type) return 0;
    switch (a.type) {
        case V_NULL: return 1;
        case V_STRING: return a.str->len == b.str->len &&
                               strcmp(str_flatten(a.str), str_flatten(b.str)) == 0;
        case V_LIST: {
            if (depth > 100) return a.list == b.list;
            if (a.list->len != b.list->len) return 0;
            for (int i = 0; i < a.list->len; i++)
                if (!sydra_equal_depth(a.list->items[i], b.list->items[i], depth + 1)) return 0;
            return 1;
        }
        case V_DICT: {
            if (depth > 100) return a.dict == b.dict;
            if (a.dict->len != b.dict->len) return 0;
            for (int i = 0; i < a.dict->cap; i++) {
                if (a.dict->entries[i].used != 1) continue;
                Value* bv = dict_get(b.dict, a.dict->entries[i].key);
                if (!bv || !sydra_equal_depth(a.dict->entries[i].val, *bv, depth + 1)) return 0;
            }
            return 1;
        }
        case V_OBJECT: return a.obj == b.obj;
        case V_FUNCTION: return a.fn == b.fn;
        default: return 0;
    }
}
static inline Value sydra_compare(int op, Value a, Value b) {
    if (op == CMP_EQ) return v_bool(sydra_equal_depth(a, b, 0));
    if (op == CMP_NE) return v_bool(!sydra_equal_depth(a, b, 0));
    int cmp;
    if (is_num(a) && is_num(b) && a.type != V_DOUBLE && b.type != V_DOUBLE) {
        cmp = (a.i > b.i) - (a.i < b.i);
    } else if (is_num(a) && is_num(b)) {
        double x = as_double(a), y = as_double(b);
        cmp = (x > y) - (x < y);
    } else if (a.type == V_STRING && b.type == V_STRING) {
        int c = strcmp(str_flatten(a.str), str_flatten(b.str));
        cmp = (c > 0) - (c < 0);
    } else {
        sydra_die("cannot compare these values"); return v_null();
    }
    if (op == CMP_LT) return v_bool(cmp < 0);
    if (op == CMP_GT) return v_bool(cmp > 0);
    if (op == CMP_LE) return v_bool(cmp <= 0);
    return v_bool(cmp >= 0);
}
static long long sydra_index_int(Value idx) {
    if (idx.type != V_INT && idx.type != V_BOOL) sydra_die("index must be an integer");
    return idx.i;
}
static Value sydra_index(Value c, Value idx) {
    if (c.type == V_LIST) {
        long long i = sydra_index_int(idx); if (i < 0) i += c.list->len;
        if (i < 0 || i >= c.list->len) sydra_die("list index out of range");
        return c.list->items[i];
    }
    if (c.type == V_DICT) {
        if (idx.type != V_STRING) sydra_die("dict key must be a string in compiled mode");
        Value* v = dict_get(c.dict, str_flatten(idx.str));
        if (!v) sydra_die("key not found in dict");
        return *v;
    }
    if (c.type == V_STRING) {
        long long i = sydra_index_int(idx); long long n = c.str->chars;
        if (i < 0) i += n;
        if (i < 0 || i >= n) sydra_die("string index out of range");
        const char* flat = str_flatten(c.str);
        long long pos = 0, seen = 0;
        while (pos < c.str->len && seen < i) {
            pos++;
            while (pos < c.str->len && ((unsigned char)flat[pos] & 0xC0) == 0x80) pos++;
            seen++;
        }
        long long end = pos + 1;
        while (end < c.str->len && ((unsigned char)flat[end] & 0xC0) == 0x80) end++;
        Value v = {0}; v.type = V_STRING;
        v.str = str_leaf(flat + pos, end - pos);
        return v;
    }
    if (c.type == V_OBJECT) {
        for (int i = 0; i < c.obj->cls->nmethods; i++)
            if (strcmp(c.obj->cls->method_names[i], "getItem") == 0)
                return c.obj->cls->methods[i](c, 1, &idx);
        sydra_die("object is not indexable (define getItem)");
    }
    sydra_die("value is not indexable"); return v_null();
}
static Value sydra_index_assign(Value c, Value idx, Value val) {
    if (c.type == V_LIST) {
        long long i = sydra_index_int(idx); if (i < 0) i += c.list->len;
        if (i < 0 || i >= c.list->len) sydra_die("list index out of range");
        c.list->items[i] = val; return val;
    }
    if (c.type == V_DICT) {
        if (idx.type != V_STRING) sydra_die("dict key must be a string in compiled mode");
        dict_set(c, str_flatten(idx.str), val);
        return val;
    }
    if (c.type == V_OBJECT) {
        Value args2[2] = {idx, val};
        for (int i = 0; i < c.obj->cls->nmethods; i++)
            if (strcmp(c.obj->cls->method_names[i], "setItem") == 0)
                return c.obj->cls->methods[i](c, 2, args2);
        sydra_die("object does not support index assignment (define setItem)");
    }
    sydra_die("value does not support index assignment"); return v_null();
}
static long long sydra_len(Value v) {
    if (v.type == V_LIST) return v.list->len;
    if (v.type == V_DICT) return v.dict->len;
    if (v.type == V_STRING) return v.str->chars;
    sydra_die("len() on unsupported value"); return 0;
}
/* chr()/ord(): Unicode code points, matching the interpreter.
   chr(0) keeps its NUL byte (length-carrying string, not strlen). */
static Value sydra_chr(Value v) {
    if (v.type != V_INT)
        sydra_die("chr() needs an int code point, e.g. chr(65)");
    long long cp = v.i;
    if (cp < 0 || cp > 0x10FFFF || (cp >= 0xD800 && cp <= 0xDFFF))
        sydra_die("chr() code point out of range (0..1114111, no surrogates)");
    char* buf = xmalloc(8);
    long long n;
    if (cp < 0x80) { buf[0] = (char)cp; n = 1; }
    else if (cp < 0x800) {
        buf[0] = (char)(0xC0 | (cp >> 6));
        buf[1] = (char)(0x80 | (cp & 0x3F)); n = 2;
    } else if (cp < 0x10000) {
        buf[0] = (char)(0xE0 | (cp >> 12));
        buf[1] = (char)(0x80 | ((cp >> 6) & 0x3F));
        buf[2] = (char)(0x80 | (cp & 0x3F)); n = 3;
    } else {
        buf[0] = (char)(0xF0 | (cp >> 18));
        buf[1] = (char)(0x80 | ((cp >> 12) & 0x3F));
        buf[2] = (char)(0x80 | ((cp >> 6) & 0x3F));
        buf[3] = (char)(0x80 | (cp & 0x3F)); n = 4;
    }
    buf[n] = 0;
    return v_string_owned(buf, n, 8);
}
static Value sydra_ord(Value v) {
    if (v.type != V_STRING || v.str->chars != 1)
        sydra_die("ord() needs a one-character string, e.g. ord(\"A\")");
    const unsigned char* t = (const unsigned char*)str_flatten(v.str);
    long long len = v.str->len;
    long long cp; long long need;
    if (t[0] < 0x80) { cp = t[0]; need = 1; }
    else if ((t[0] & 0xE0) == 0xC0) { cp = t[0] & 0x1F; need = 2; }
    else if ((t[0] & 0xF0) == 0xE0) { cp = t[0] & 0x0F; need = 3; }
    else if ((t[0] & 0xF8) == 0xF0) { cp = t[0] & 0x07; need = 4; }
    else { sydra_die("ord() string is not valid UTF-8"); return v_null(); }
    if (len != need) { sydra_die("ord() string is not valid UTF-8"); return v_null(); }
    for (long long i = 1; i < need; i++) {
        if ((t[i] & 0xC0) != 0x80) {
            sydra_die("ord() string is not valid UTF-8"); return v_null();
        }
        cp = (cp << 6) | (t[i] & 0x3F);
    }
    /* reject overlong encodings, surrogates and out-of-range values */
    if ((need == 2 && cp < 0x80) || (need == 3 && cp < 0x800) ||
        (need == 4 && cp < 0x10000) || cp > 0x10FFFF ||
        (cp >= 0xD800 && cp <= 0xDFFF))
        sydra_die("ord() string is not a valid Unicode character");
    return v_int(cp);
}
static Value sydra_range(int argc, Value* argv) {
    long long start = 0, end = 0, step = 1;
    if (argc == 1) end = sydra_index_int(argv[0]);
    else if (argc >= 2) { start = sydra_index_int(argv[0]); end = sydra_index_int(argv[1]); }
    if (argc >= 3) step = sydra_index_int(argv[2]);
    if (step == 0) sydra_die("range() step cannot be zero");
    /* count with unsigned arithmetic: end-start would overflow signed
       64-bit for extreme bounds (undefined behaviour) */
    unsigned long long count = 0;
    if (step > 0 && end > start) {
        unsigned long long diff = (unsigned long long)end - (unsigned long long)start;
        count = diff / (unsigned long long)step + (diff % (unsigned long long)step != 0);
    } else if (step < 0 && start > end) {
        unsigned long long diff = (unsigned long long)start - (unsigned long long)end;
        unsigned long long astep = (unsigned long long)(-(step + 1)) + 1;
        count = diff / astep + (diff % astep != 0);
    }
    if (count > 100000000ULL) sydra_die("range too large");
    Value out = v_list_new();
    long long cur = start;
    for (unsigned long long k = 0; k < count; k++) {
        list_push(out, v_int(cur));
        if (k + 1 < count) cur += step;  /* last step could overflow */
    }
    return out;
}
#if defined(__GNUC__) || defined(__clang__)
#define SYDRA_ALWAYS_INLINE __attribute__((always_inline)) inline
#else
#define SYDRA_ALWAYS_INLINE inline
#endif
/* always_inline: without it gcc stops vectorizing float loops that call
   sqrt/exp (measured 6x slower on benchmarks/10_float_math) */
static SYDRA_ALWAYS_INLINE Value sydra_sqrt(Value a) {
    if (!is_num(a)) sydra_die("sqrt() needs a number");
    if (as_double(a) < 0) sydra_die("sqrt of negative number");
    return v_double(sqrt(as_double(a)));
}
static SYDRA_ALWAYS_INLINE Value sydra_exp(Value a) {
    if (!is_num(a)) sydra_die("exp() needs a number");
    double r = exp(as_double(a));
    if (isinf(r) && !isinf(as_double(a))) sydra_die("exp overflow");
    return v_double(r);
}
static Value sydra_random(Value lo, Value hi) {
    if (!is_num(lo) || !is_num(hi)) sydra_die("random() needs numbers");
    return v_double(as_double(lo) + (as_double(hi) - as_double(lo))
                    * (rand() / (double)RAND_MAX));
}
static Value make_object(ClassInfo* cls, int argc, Value* argv) {
    Value v = {0}; v.type = V_OBJECT;
    v.obj = xcalloc(1, sizeof(Object));
    v.obj->cls = cls;
    v.obj->fields = xcalloc(cls->nfields > 0 ? cls->nfields : 1, sizeof(Value));
    for (int i = 0; i < cls->nfields; i++) v.obj->fields[i] = v_null();
    if (cls->init) (void)cls->init(v, 0, (Value*)0);
    if (cls->ctor) {
        (void)cls->ctor(v, argc, argv);
    } else {
        for (int i = 0; i < cls->nfields && i < argc; i++)
            if (argv[i].type != V_MISSING) v.obj->fields[i] = argv[i];
    }
    return v;
}
static Value sydra_member(Value o, const char* name) {
    if (o.type == V_DICT) {
        Value* val = dict_get(o.dict, name);
        if (val) return *val;
        if (strcmp(name, "len") == 0 || strcmp(name, "length") == 0)
            return v_int(o.dict->len);
        if (strcmp(name, "isEmpty") == 0) return v_bool(o.dict->len == 0);
        if (strcmp(name, "isNotEmpty") == 0) return v_bool(o.dict->len > 0);
        sydra_die("map has no such key");
    }
    if (o.type == V_LIST || o.type == V_STRING) {
        long long len = o.type == V_LIST ? o.list->len : o.str->chars;
        if (strcmp(name, "len") == 0 || strcmp(name, "length") == 0)
            return v_int(len);
        if (strcmp(name, "isEmpty") == 0) return v_bool(len == 0);
        if (strcmp(name, "isNotEmpty") == 0) return v_bool(len > 0);
        if (strcmp(name, "first") == 0) {
            if (len == 0) return v_null();
            return o.type == V_LIST ? o.list->items[0]
                                    : sydra_index(o, v_int(0));
        }
        if (strcmp(name, "last") == 0) {
            if (len == 0) return v_null();
            return o.type == V_LIST ? o.list->items[len - 1]
                                    : sydra_index(o, v_int(len - 1));
        }
        sydra_die("value has no such member");
    }
    if (o.type == V_NULL)
        sydra_die("cannot read member of null (use ?. for null-safe access)");
    if (o.type != V_OBJECT) sydra_die("member access on non-object");
    for (int i = 0; i < o.obj->cls->nfields; i++)
        if (strcmp(o.obj->cls->field_names[i], name) == 0) return o.obj->fields[i];
    /* property style: df.shape, df.dtypes, getters -> zero-argument method */
    for (int i = 0; i < o.obj->cls->nmethods; i++)
        if (strcmp(o.obj->cls->method_names[i], name) == 0)
            return o.obj->cls->methods[i](o, 0, (Value*)0);
    sydra_die("object has no such field"); return v_null();
}
static Value sydra_mcall(Value o, const char* name, int argc, Value* argv) {
    if (o.type != V_OBJECT) sydra_die("method call on non-object");
    for (int i = 0; i < o.obj->cls->nmethods; i++)
        if (strcmp(o.obj->cls->method_names[i], name) == 0)
            return o.obj->cls->methods[i](o, argc, argv);
    sydra_die("object has no such method"); return v_null();
}
/* Field access by name: with multiple inheritance a field's index
   depends on the instance's class, so methods of MI classes must not
   bake in the defining class's index. Returns a pointer so the
   result is assignable: (*sydra_field_ptr(self, "x")) = v; */
static Value* sydra_field_ptr(Value o, const char* name) {
    if (o.type != V_OBJECT) sydra_die("field access on non-object");
    for (int i = 0; i < o.obj->cls->nfields; i++)
        if (strcmp(o.obj->cls->field_names[i], name) == 0)
            return &o.obj->fields[i];
    sydra_die("object has no such field"); return (Value*)0;
}
/* Cooperative super: search the instance class's MRO after the class
   that defines the calling method, for a method defined there. */
static MethodFn sydra_super_lookup(Value o, ClassInfo* defining,
                                   const char* name) {
    if (o.type != V_OBJECT) sydra_die("super used on non-object");
    int start = -1;
    for (int i = 0; i < o.obj->cls->nmro; i++)
        if (o.obj->cls->mro[i] == defining) {
            start = i + 1; break;
        }
    if (start < 0) sydra_die("super used outside its class hierarchy");
    for (int i = start; i < o.obj->cls->nmro; i++) {
        ClassInfo* c = o.obj->cls->mro[i];
        for (int j = 0; j < c->nown_methods; j++)
            if (strcmp(c->own_method_names[j], name) == 0)
                return c->own_methods[j];
    }
    return (MethodFn)0;
}
static Value sydra_super_call(Value o, ClassInfo* defining,
                              const char* name, int argc, Value* argv) {
    MethodFn fn = sydra_super_lookup(o, defining, name);
    if (!fn) sydra_die("super has no such method");
    return fn(o, argc, argv);
}
static Value sydra_super_member(Value o, ClassInfo* defining,
                                const char* name) {
    MethodFn fn = sydra_super_lookup(o, defining, name);
    if (fn) return fn(o, 0, (Value*)0);   /* getter */
    return *sydra_field_ptr(o, name);
}
static Value sydra_super_assign(Value o, ClassInfo* defining,
                                const char* name, Value val) {
    char setter[256];
    snprintf(setter, sizeof setter, "__set_%s", name);
    MethodFn fn = sydra_super_lookup(o, defining, setter);
    if (fn) return fn(o, 1, &val);
    *sydra_field_ptr(o, name) = val;
    return val;
}
static Value sydra_list_of(int n, Value* items) {
    Value out = v_list_new();
    for (int i = 0; i < n; i++) list_push(out, items[i]);
    return out;
}
static Value sydra_dict_of(int n, const char** keys, Value* vals) {
    Value out = v_dict_new();
    for (int i = 0; i < n; i++) dict_set(out, keys[i], vals[i]);
    return out;
}
static Value sydra_dict_merge(Value a, Value b) {
    for (int i = 0; i < b.dict->cap; i++)
        if (b.dict->entries[i].used == 1)
            dict_set(a, b.dict->entries[i].key, b.dict->entries[i].val);
    return a;
}
#ifdef SYDRA_SAFE
/* Safe mode: file access is confined to the current working directory tree.
   POSIX: realpath resolves symlinks/".." for existing paths; for paths that
   do not exist yet (write), final-component symlinks are followed manually
   so a dangling symlink pointing outside cannot smuggle a write out.
   Windows: _fullpath normalizes "."/".."/drives but does NOT resolve
   junctions/symlinks — see SECURITY.md. There is an inherent check-then-open
   race if another local process swaps path components concurrently. */
static void sydra_check_path(const char* path) {
    char cwd[4096], resolved[4096];
    if (strlen(path) >= 4096) sydra_die("file path too long");
#ifdef _WIN32
    if (!_getcwd(cwd, sizeof cwd)) sydra_die("cannot determine working directory");
    if (!_fullpath(resolved, path, sizeof resolved)) sydra_die("invalid file path");
#else
    if (!getcwd(cwd, sizeof cwd)) sydra_die("cannot determine working directory");
    if (!realpath(path, resolved)) {
        char candidate[4096];
        snprintf(candidate, sizeof candidate, "%s", path);
        int done = 0;
        for (int iter = 0; iter < 40 && !done; iter++) {
            struct stat st;
            if (lstat(candidate, &st) == 0 && S_ISLNK(st.st_mode)) {
                char target[4096];
                ssize_t tl = readlink(candidate, target, sizeof target - 1);
                if (tl < 0) sydra_die("invalid file path");
                target[tl] = 0;
                char next[8192];
                if (target[0] == '/') {
                    snprintf(next, sizeof next, "%s", target);
                } else {
                    char dir[4096];
                    snprintf(dir, sizeof dir, "%s", candidate);
                    char* slash = strrchr(dir, '/');
                    if (slash) *slash = 0; else snprintf(dir, sizeof dir, ".");
                    snprintf(next, sizeof next, "%s/%s", dir, target);
                }
                if (strlen(next) >= sizeof candidate) sydra_die("file path too long");
                snprintf(candidate, sizeof candidate, "%s", next);
                if (realpath(candidate, resolved)) done = 1;
                continue;
            }
            /* final component does not exist: resolve its parent */
            char tmp[4096];
            snprintf(tmp, sizeof tmp, "%s", candidate);
            char* slash = strrchr(tmp, '/');
            const char* base = candidate;
            if (slash) { *slash = 0; base = slash + 1; }
            char parent[4096];
            if (!realpath(slash ? tmp : ".", parent)) sydra_die("invalid file path");
            if (snprintf(resolved, sizeof resolved, "%s/%s", parent, base)
                    >= (int)sizeof resolved)
                sydra_die("file path too long");
            done = 1;
        }
        if (!done) sydra_die("invalid file path (symlink loop?)");
    }
#endif
    size_t clen = strlen(cwd);
    if (strncmp(resolved, cwd, clen) != 0 ||
        (resolved[clen] != 0 && resolved[clen] != '/' && resolved[clen] != '\\'))
        sydra_die("safe mode: file access outside project folder is blocked");
}
#endif
static Value sydra_read_file(Value p) {
    if (p.type != V_STRING) sydra_die("readFile needs a string path");
    const char* path = str_flatten(p.str);
#ifdef SYDRA_SAFE
    sydra_check_path(path);
#endif
    FILE* f = fopen(path, "rb");
    if (!f) sydra_die("cannot open file for reading");
    fseek(f, 0, SEEK_END); long n = ftell(f); fseek(f, 0, SEEK_SET);
    if (n < 0 || n > 256L * 1024 * 1024) { fclose(f); sydra_die("file too large"); }
    char* buf = xmalloc(n + 1);
    if (n > 0 && fread(buf, 1, n, f) != (size_t)n) { fclose(f); sydra_die("file read failed"); }
    buf[n] = 0; fclose(f);
    return v_string_owned(buf, n, n + 1);
}
static Value sydra_write_file(Value p, Value t) {
    if (p.type != V_STRING) sydra_die("writeFile needs a string path");
    const char* path = str_flatten(p.str);
#ifdef SYDRA_SAFE
    sydra_check_path(path);
#endif
    FILE* f = fopen(path, "wb");
    if (!f) sydra_die("cannot open file for writing");
    char* s = sydra_to_string(t);
    size_t n = strlen(s);
    if (n > 256u * 1024 * 1024) { fclose(f); free(s); sydra_die("file too large"); }
    if (n > 0 && fwrite(s, 1, n, f) != n) { fclose(f); sydra_die("file write failed"); }
    fclose(f); free(s);
    return v_int((long long)n);
}
static Value v_function(void* fn) { Value v = {0}; v.type = V_FUNCTION; v.fn = fn; return v; }
static Value sydra_call_value(Value f, int argc, Value* argv) {
    if (f.type != V_FUNCTION) sydra_die("value is not callable");
    return ((SydraFn)f.fn)(argc, argv);
}
static Value sydra_member_assign(Value o, const char* name, Value val) {
    if (o.type == V_DICT) {
        dict_set(o, name, val);
        return val;
    }
    if (o.type != V_OBJECT) sydra_die("member assignment on non-object");
    char setter[256];
    snprintf(setter, sizeof setter, "__set_%s", name);
    for (int i = 0; i < o.obj->cls->nmethods; i++)
        if (strcmp(o.obj->cls->method_names[i], setter) == 0)
            return o.obj->cls->methods[i](o, 1, &val);
    for (int i = 0; i < o.obj->cls->nfields; i++)
        if (strcmp(o.obj->cls->field_names[i], name) == 0) {
            o.obj->fields[i] = val; return val;
        }
    sydra_die("object has no such field"); return v_null();
}
static Value sydra_typeof(Value v) {
    switch (v.type) {
        case V_NULL: return v_string("null");
        case V_BOOL: return v_string("bool");
        case V_INT: return v_string("int");
        case V_DOUBLE: return v_string("double");
        case V_STRING: return v_string("string");
        case V_LIST: return v_string("list");
        case V_DICT: return v_string("map");
        case V_OBJECT: return v_string(v.obj->cls->name);
        case V_FUNCTION: return v_string("function");
    }
    return v_string("dynamic");
}
static Value sydra_to_int(Value v) {
    if (v.type == V_INT || v.type == V_BOOL) return v_int(v.i);
    if (v.type == V_DOUBLE) return v_int((long long)v.d);
    if (v.type == V_STRING) {
        const char* t = str_flatten(v.str);
        char* end = NULL;
        double d = strtod(t, &end);
        if (end == t) return v_null();
        return v_int((long long)d);
    }
    sydra_die("toInt() on unsupported value"); return v_null();
}
static Value sydra_to_double(Value v) {
    if (is_num(v)) return v_double(as_double(v));
    if (v.type == V_STRING) {
        const char* t = str_flatten(v.str);
        char* end = NULL;
        double d = strtod(t, &end);
        if (end == t) return v_null();
        return v_double(d);
    }
    sydra_die("toDouble() on unsupported value"); return v_null();
}
static Value sydra_input(Value prompt) {
    if (prompt.type == V_STRING) { printf("%s", str_flatten(prompt.str)); fflush(stdout); }
    size_t cap = 256, len = 0;
    char* buf = xmalloc(cap);
    int c;
    while ((c = getchar()) != EOF && c != '\n') {
        if (len + 1 >= cap) { cap *= 2; buf = xrealloc(buf, cap); }
        buf[len++] = (char)c;
    }
    buf[len] = 0;
    return v_string_owned(buf, len, cap);
}
static int sydra_str_eq(const char* a, const char* b) { return strcmp(a, b) == 0; }
static Value sydra_method(Value o, const char* name, int argc, Value* argv) {
    if (o.type == V_OBJECT) return sydra_mcall(o, name, argc, argv);
    if (o.type == V_LIST) {
        if (sydra_str_eq(name, "push") || sydra_str_eq(name, "append")) {
            list_push(o, argv[0]);
            return sydra_str_eq(name, "push") ? v_int(o.list->len) : v_null();
        }
        if (sydra_str_eq(name, "pop")) {
            if (o.list->len == 0) sydra_die("pop from empty list");
            long long idx = argc > 0 ? sydra_index_int(argv[0]) : o.list->len - 1;
            if (idx < 0) idx += o.list->len;
            if (idx < 0 || idx >= o.list->len) sydra_die("pop index out of range");
            Value out = o.list->items[idx];
            for (long long i = idx; i + 1 < o.list->len; i++)
                o.list->items[i] = o.list->items[i + 1];
            o.list->len--;
            return out;
        }
        if (sydra_str_eq(name, "join")) {
            const char* sep = argc > 0 ? str_flatten(argv[0].str) : ",";
            size_t cap = 64, len = 0; char* buf = xmalloc(cap); buf[0] = 0;
            for (int i = 0; i < o.list->len; i++) {
                char* part = sydra_to_string(o.list->items[i]);
                size_t need = len + strlen(part) + strlen(sep) + 1;
                if (need > cap) { while (cap < need) cap *= 2; buf = xrealloc(buf, cap); }
                if (i) len += sprintf(buf + len, "%s", sep);
                len += sprintf(buf + len, "%s", part);
                free(part);
            }
            return v_string_owned(buf, len, cap);
        }
        if (sydra_str_eq(name, "indexOf") || sydra_str_eq(name, "index")) {
            for (int i = 0; i < o.list->len; i++)
                if (sydra_equal_depth(o.list->items[i], argv[0], 0)) return v_int(i);
            return v_int(-1);
        }
        if (sydra_str_eq(name, "includes") || sydra_str_eq(name, "contains")) {
            for (int i = 0; i < o.list->len; i++)
                if (sydra_equal_depth(o.list->items[i], argv[0], 0)) return v_bool(1);
            return v_bool(0);
        }
        if (sydra_str_eq(name, "slice")) {
            long long a = argc > 0 ? sydra_index_int(argv[0]) : 0;
            long long b = argc > 1 ? sydra_index_int(argv[1]) : o.list->len;
            if (a < 0) a += o.list->len;
            if (b < 0) b += o.list->len;
            if (a < 0) a = 0;
            if (b > o.list->len) b = o.list->len;
            Value out = v_list_new();
            for (long long i = a; i < b; i++) list_push(out, o.list->items[i]);
            return out;
        }
        if (sydra_str_eq(name, "reverse")) {
            for (int i = 0, j = o.list->len - 1; i < j; i++, j--) {
                Value t = o.list->items[i]; o.list->items[i] = o.list->items[j];
                o.list->items[j] = t;
            }
            return o;
        }
        if (sydra_str_eq(name, "sort")) {
            for (int i = 1; i < o.list->len; i++) {
                Value key = o.list->items[i]; int j = i - 1;
                while (j >= 0 && sydra_truthy(sydra_compare(CMP_GT, o.list->items[j], key))) {
                    o.list->items[j + 1] = o.list->items[j]; j--;
                }
                o.list->items[j + 1] = key;
            }
            return o;
        }
        if (sydra_str_eq(name, "map")) {
            Value out = v_list_new();
            for (int i = 0; i < o.list->len; i++) {
                Value args2[2] = {o.list->items[i], v_int(i)};
                list_push(out, sydra_call_value(argv[0], 2, args2));
            }
            return out;
        }
        if (sydra_str_eq(name, "filter")) {
            Value out = v_list_new();
            for (int i = 0; i < o.list->len; i++) {
                Value args2[2] = {o.list->items[i], v_int(i)};
                if (sydra_truthy(sydra_call_value(argv[0], 2, args2)))
                    list_push(out, o.list->items[i]);
            }
            return out;
        }
        if (sydra_str_eq(name, "forEach")) {
            for (int i = 0; i < o.list->len; i++) {
                Value args2[2] = {o.list->items[i], v_int(i)};
                (void)sydra_call_value(argv[0], 2, args2);
            }
            return v_null();
        }
        if (sydra_str_eq(name, "reduce")) {
            Value acc = argc > 1 ? argv[1]
                                  : (o.list->len ? o.list->items[0] : v_null());
            int start = argc > 1 ? 0 : 1;
            for (int i = start; i < o.list->len; i++) {
                Value args3[3] = {acc, o.list->items[i], v_int(i)};
                acc = sydra_call_value(argv[0], 3, args3);
            }
            return acc;
        }
        if (sydra_str_eq(name, "find") || sydra_str_eq(name, "findIndex")) {
            for (int i = 0; i < o.list->len; i++) {
                Value args2[2] = {o.list->items[i], v_int(i)};
                if (sydra_truthy(sydra_call_value(argv[0], 2, args2)))
                    return sydra_str_eq(name, "find") ? o.list->items[i]
                                                      : v_int(i);
            }
            return sydra_str_eq(name, "find") ? v_null() : v_int(-1);
        }
        if (sydra_str_eq(name, "every") || sydra_str_eq(name, "all") ||
            sydra_str_eq(name, "some") || sydra_str_eq(name, "any")) {
            int is_every = sydra_str_eq(name, "every") ||
                           sydra_str_eq(name, "all");
            for (int i = 0; i < o.list->len; i++) {
                Value args2[2] = {o.list->items[i], v_int(i)};
                int t = sydra_truthy(sydra_call_value(argv[0], 2, args2));
                if (is_every && !t) return v_bool(0);
                if (!is_every && t) return v_bool(1);
            }
            return v_bool(is_every);
        }
        if (sydra_str_eq(name, "insert")) {
            long long idx = sydra_index_int(argv[0]);
            if (idx < 0) idx += o.list->len;
            if (idx < 0) idx = 0;
            if (idx > o.list->len) idx = o.list->len;
            list_push(o, v_null());
            for (long long i = o.list->len - 1; i > idx; i--)
                o.list->items[i] = o.list->items[i - 1];
            o.list->items[idx] = argv[1];
            return v_null();
        }
        if (sydra_str_eq(name, "remove")) {
            for (int i = 0; i < o.list->len; i++) {
                if (sydra_equal_depth(o.list->items[i], argv[0], 0)) {
                    for (int j = i; j + 1 < o.list->len; j++)
                        o.list->items[j] = o.list->items[j + 1];
                    o.list->len--;
                    break;
                }
            }
            return o;
        }
        if (sydra_str_eq(name, "clear")) {
            o.list->len = 0;
            return v_null();
        }
        if (sydra_str_eq(name, "count")) {
            long long n = 0;
            for (int i = 0; i < o.list->len; i++)
                if (sydra_equal_depth(o.list->items[i], argv[0], 0)) n++;
            return v_int(n);
        }
        if (sydra_str_eq(name, "concat")) {
            Value out = v_list_new();
            for (int i = 0; i < o.list->len; i++)
                list_push(out, o.list->items[i]);
            for (int a = 0; a < argc; a++) {
                if (argv[a].type == V_LIST) {
                    for (int i = 0; i < argv[a].list->len; i++)
                        list_push(out, argv[a].list->items[i]);
                } else {
                    list_push(out, argv[a]);
                }
            }
            return out;
        }
        if (sydra_str_eq(name, "flat")) {
            Value out = v_list_new();
            for (int i = 0; i < o.list->len; i++) {
                if (o.list->items[i].type == V_LIST) {
                    for (int j = 0; j < o.list->items[i].list->len; j++)
                        list_push(out, o.list->items[i].list->items[j]);
                } else {
                    list_push(out, o.list->items[i]);
                }
            }
            return out;
        }
    }
    if (o.type == V_DICT) {
        if (sydra_str_eq(name, "keys") || sydra_str_eq(name, "values") ||
            sydra_str_eq(name, "items")) {
            Value out = v_list_new();
            for (int i = 0; i < o.dict->len; i++) {
                const char* key = o.dict->order[i];
                Value* val = dict_get(o.dict, key);
                if (sydra_str_eq(name, "keys")) list_push(out, v_string(key));
                else if (sydra_str_eq(name, "values")) list_push(out, *val);
                else {
                    Value pair = v_list_new();
                    list_push(pair, v_string(key));
                    list_push(pair, *val);
                    list_push(out, pair);
                }
            }
            return out;
        }
        if (sydra_str_eq(name, "get")) {
            Value* v = dict_get(o.dict, str_flatten(argv[0].str));
            if (v) return *v;
            return argc > 1 ? argv[1] : v_null();
        }
        if (sydra_str_eq(name, "has") || sydra_str_eq(name, "containsKey"))
            return v_bool(dict_get(o.dict, str_flatten(argv[0].str)) != NULL);
        if (sydra_str_eq(name, "entries") || sydra_str_eq(name, "items")) {
            Value out = v_list_new();
            for (int i = 0; i < o.dict->len; i++) {
                Value pair = v_list_new();
                list_push(pair, v_string(o.dict->order[i]));
                Value* val = dict_get(o.dict, o.dict->order[i]);
                list_push(pair, val ? *val : v_null());
                list_push(out, pair);
            }
            return out;
        }
        if (sydra_str_eq(name, "remove") || sydra_str_eq(name, "pop")) {
            Value* v = dict_get(o.dict, str_flatten(argv[0].str));
            if (!v) return argc > 1 ? argv[1] : v_null();
            return sydra_delete(o, argv[0]);
        }
        if (sydra_str_eq(name, "clear")) {
            while (o.dict->len > 0)
                (void)sydra_delete(o, v_string(o.dict->order[0]));
            return v_null();
        }
        if (sydra_str_eq(name, "update")) {
            if (argv[0].type != V_DICT) sydra_die("update() needs a map");
            for (int i = 0; i < argv[0].dict->len; i++) {
                Value* val = dict_get(argv[0].dict, argv[0].dict->order[i]);
                if (val) dict_set(o, argv[0].dict->order[i], *val);
            }
            return v_null();
        }
        if (sydra_str_eq(name, "setdefault")) {
            Value* v = dict_get(o.dict, str_flatten(argv[0].str));
            if (v) return *v;
            Value val = argc > 1 ? argv[1] : v_null();
            dict_set(o, str_flatten(argv[0].str), val);
            return val;
        }
    }
    if (o.type == V_STRING) {
        const char* t = str_flatten(o.str);
        if (sydra_str_eq(name, "split")) {
            Value out = v_list_new();
            if (argc == 0 || argv[0].str->len == 0) {
                long long pos = 0;
                while (pos < o.str->len) {
                    long long end = pos + 1;
                    while (end < o.str->len && ((unsigned char)t[end] & 0xC0) == 0x80) end++;
                    Value ch = {0}; ch.type = V_STRING;
                    ch.str = str_leaf(t + pos, end - pos);
                    list_push(out, ch);
                    pos = end;
                }
                return out;
            }
            const char* sep = str_flatten(argv[0].str);
            size_t seplen = strlen(sep);
            const char* cur = t;
            while (1) {
                const char* hit = strstr(cur, sep);
                if (!hit) {
                    Value part = {0}; part.type = V_STRING;
                    part.str = str_leaf(cur, strlen(cur));
                    list_push(out, part);
                    break;
                }
                Value part = {0}; part.type = V_STRING;
                part.str = str_leaf(cur, hit - cur);
                list_push(out, part);
                cur = hit + seplen;
            }
            return out;
        }
        if (sydra_str_eq(name, "join")) {
            Value lst = argv[0];
            size_t cap = 64, len = 0; char* buf = xmalloc(cap); buf[0] = 0;
            for (int i = 0; i < lst.list->len; i++) {
                char* part = sydra_to_string(lst.list->items[i]);
                size_t need = len + strlen(part) + strlen(t) + 1;
                if (need > cap) { while (cap < need) cap *= 2; buf = xrealloc(buf, cap); }
                if (i) len += sprintf(buf + len, "%s", t);
                len += sprintf(buf + len, "%s", part);
                free(part);
            }
            return v_string_owned(buf, len, cap);
        }
        if (sydra_str_eq(name, "trim") || sydra_str_eq(name, "strip")) {
            long long a = 0, b = o.str->len;
            while (a < b && (t[a] == ' ' || t[a] == '\t' || t[a] == '\n' || t[a] == '\r')) a++;
            while (b > a && (t[b-1] == ' ' || t[b-1] == '\t' || t[b-1] == '\n' || t[b-1] == '\r')) b--;
            Value v = {0}; v.type = V_STRING; v.str = str_leaf(t + a, b - a);
            return v;
        }
        if (sydra_str_eq(name, "upper") || sydra_str_eq(name, "toUpperCase") ||
            sydra_str_eq(name, "lower") || sydra_str_eq(name, "toLowerCase")) {
            int up = (name[0] == 'u' || name[2] == 'U');
            char* buf = xmalloc(o.str->len + 1);
            for (long long i = 0; i < o.str->len; i++) {
                char c = t[i];
                if (up && c >= 'a' && c <= 'z') c -= 32;
                if (!up && c >= 'A' && c <= 'Z') c += 32;
                buf[i] = c;
            }
            buf[o.str->len] = 0;
            return v_string_owned(buf, o.str->len, o.str->len + 1);
        }
        if (sydra_str_eq(name, "contains") || sydra_str_eq(name, "includes"))
            return v_bool(strstr(t, str_flatten(argv[0].str)) != NULL);
        if (sydra_str_eq(name, "startsWith") || sydra_str_eq(name, "startswith")) {
            const char* pre = str_flatten(argv[0].str);
            return v_bool(strncmp(t, pre, strlen(pre)) == 0);
        }
        if (sydra_str_eq(name, "endsWith") || sydra_str_eq(name, "endswith")) {
            const char* suf = str_flatten(argv[0].str);
            size_t sl = strlen(suf);
            return v_bool(o.str->len >= (long long)sl &&
                          strcmp(t + o.str->len - sl, suf) == 0);
        }
        if (sydra_str_eq(name, "replace")) {
            const char* from = str_flatten(argv[0].str);
            const char* to = str_flatten(argv[1].str);
            if (from[0] == 0) return o;
            size_t cap = o.str->len + 64, len = 0;
            char* buf = xmalloc(cap); buf[0] = 0;
            const char* cur = t;
            while (1) {
                const char* hit = strstr(cur, from);
                size_t chunk = hit ? (size_t)(hit - cur) : strlen(cur);
                size_t need = len + chunk + strlen(to) + 1;
                if (need > cap) { while (cap < need) cap *= 2; buf = xrealloc(buf, cap); }
                memcpy(buf + len, cur, chunk); len += chunk; buf[len] = 0;
                if (!hit) break;
                len += sprintf(buf + len, "%s", to);
                cur = hit + strlen(from);
            }
            return v_string_owned(buf, len, cap);
        }
        if (sydra_str_eq(name, "substring") || sydra_str_eq(name, "slice")) {
            long long a = sydra_index_int(argv[0]);
            long long b = argc > 1 ? sydra_index_int(argv[1]) : o.str->len;
            if (a < 0) a += o.str->len;
            if (b < 0) b += o.str->len;
            if (a < 0) a = 0;
            if (b > o.str->len) b = o.str->len;
            if (b < a) b = a;
            Value v = {0}; v.type = V_STRING; v.str = str_leaf(t + a, b - a);
            return v;
        }
        if (sydra_str_eq(name, "indexOf") || sydra_str_eq(name, "find")) {
            const char* hit = strstr(t, str_flatten(argv[0].str));
            return v_int(hit ? (long long)(hit - t) : -1);
        }
        if (sydra_str_eq(name, "repeat")) {
            long long n = sydra_index_int(argv[0]);
            if (n <= 0) return v_string("");
            if (o.str->len > 0 && n > (100LL * 1024 * 1024) / o.str->len)
                sydra_die("string repeat too large");
            long long total = o.str->len * n;
            char* buf = xmalloc(total + 1);
            for (long long i = 0; i < n; i++)
                memcpy(buf + i * o.str->len, t, o.str->len);
            buf[total] = 0;
            return v_string_owned(buf, total, total + 1);
        }
        if (sydra_str_eq(name, "charAt")) {
            return sydra_index(o, argv[0]);
        }
        if (sydra_str_eq(name, "padStart") || sydra_str_eq(name, "padEnd")) {
            long long width = sydra_index_int(argv[0]);
            const char* pad = argc > 1 ? str_flatten(argv[1].str) : " ";
            char pc = pad[0] ? pad[0] : ' ';
            if (width <= o.str->chars) return o;
            long long extra = width - o.str->chars;
            long long total = o.str->len + extra;
            char* buf = xmalloc(total + 1);
            if (sydra_str_eq(name, "padStart")) {
                memset(buf, pc, extra);
                memcpy(buf + extra, t, o.str->len);
            } else {
                memcpy(buf, t, o.str->len);
                memset(buf + o.str->len, pc, extra);
            }
            buf[total] = 0;
            return v_string_owned(buf, total, total + 1);
        }
        if (sydra_str_eq(name, "replaceAll")) {
            Value args2[2] = {argv[0], argv[1]};
            return sydra_method(o, "replace", 2, args2);
        }
    }
    if (sydra_str_eq(name, "toString") && o.type != V_OBJECT) {
        return v_string(sydra_to_string(o));
    }
    if ((o.type == V_INT || o.type == V_DOUBLE) &&
        sydra_str_eq(name, "toFixed")) {
        int digits = argc > 0 ? (int)sydra_index_int(argv[0]) : 0;
        char buf[128];
        snprintf(buf, sizeof buf, "%.*f", digits, as_double(o));
        return v_string(buf);
    }
    sydra_die("object has no such method"); return v_null();
}
static Value sydra_contains(Value container, Value item) {
    if (container.type == V_LIST) {
        for (int i = 0; i < container.list->len; i++)
            if (sydra_equal_depth(container.list->items[i], item, 0)) return v_bool(1);
        return v_bool(0);
    }
    if (container.type == V_DICT) {
        if (item.type != V_STRING) return v_bool(0);
        return v_bool(dict_get(container.dict, str_flatten(item.str)) != NULL);
    }
    if (container.type == V_STRING && item.type == V_STRING)
        return v_bool(strstr(str_flatten(container.str), str_flatten(item.str)) != NULL);
    sydra_die("in operator needs a list, map, or string"); return v_null();
}

static Value sydra_operator(Value a, const char* opname, Value b) {
    /* operator overloading: Sydra classes may define add/sub/mul/div/mod/
       gt/lt/ge/le/eq/ne methods (used by SydraPandas Series) */
    if (a.type == V_OBJECT) {
        for (int i = 0; i < a.obj->cls->nmethods; i++)
            if (strcmp(a.obj->cls->method_names[i], opname) == 0)
                return a.obj->cls->methods[i](a, 1, &b);
    }
    if (b.type == V_OBJECT && (strcmp(opname, "add") == 0 || strcmp(opname, "mul") == 0)) {
        for (int i = 0; i < b.obj->cls->nmethods; i++)
            if (strcmp(b.obj->cls->method_names[i], opname) == 0)
                return b.obj->cls->methods[i](b, 1, &a);
    }
    sydra_die("operator not supported for these values"); return v_null();
}


static Value sydra_power(Value a, Value b);
static inline Value sydra_binop_fast(int op, Value a, Value b) {
    if (a.type == V_INT && b.type == V_INT) {
        switch (op) {
            case 0: return v_int((long long)((unsigned long long)a.i + (unsigned long long)b.i));
            case 1: return v_int((long long)((unsigned long long)a.i - (unsigned long long)b.i));
            case 2: return v_int((long long)((unsigned long long)a.i * (unsigned long long)b.i));
            case 6: return v_bool(a.i > b.i);
            case 7: return v_bool(a.i < b.i);
            case 8: return v_bool(a.i >= b.i);
            case 9: return v_bool(a.i <= b.i);
            case 10: return v_bool(a.i == b.i);
            case 11: return v_bool(a.i != b.i);
        }
    }
    if (a.type == V_OBJECT || b.type == V_OBJECT) {
        static const char* names[] = {"add","sub","mul","div","mod","pow",
                                      "gt","lt","ge","le","eq","ne"};
        return sydra_operator(a, names[op], b);
    }
    switch (op) {
        case 0: return sydra_add(a, b);
        case 1: return sydra_arith(OP_SUB, a, b);
        case 2: return sydra_arith(OP_MUL, a, b);
        case 3: return sydra_arith(OP_DIV, a, b);
        case 4: return sydra_arith(OP_MOD, a, b);
        case 5: return sydra_power(a, b);
        case 6: return sydra_compare(CMP_GT, a, b);
        case 7: return sydra_compare(CMP_LT, a, b);
        case 8: return sydra_compare(CMP_GE, a, b);
        case 9: return sydra_compare(CMP_LE, a, b);
        case 10: return sydra_compare(CMP_EQ, a, b);
        default: return sydra_compare(CMP_NE, a, b);
    }
}


/* ---------- 2026-12-14 gap closure: runtime helpers ---------- */
static Value v_missing(void) { Value v = {0}; v.type = V_MISSING; return v; }
static Value sydra_die_expr(const char* msg) { sydra_die(msg); return v_null(); }
static Value sydra_values_equal(Value a, Value b) {
    if (a.type == V_OBJECT) {
        for (int i = 0; i < a.obj->cls->nmethods; i++)
            if (strcmp(a.obj->cls->method_names[i], "eq") == 0)
                return a.obj->cls->methods[i](a, 1, &b);
    }
    return v_bool(sydra_equal_depth(a, b, 0));
}
static Value sydra_index_soft(Value c, Value idx) {
    if (c.type == V_LIST) {
        long long i = sydra_index_int(idx);
        if (i < 0) i += c.list->len;
        if (i < 0 || i >= c.list->len) return v_missing();
        return c.list->items[i];
    }
    if (c.type == V_STRING) {
        long long i = sydra_index_int(idx);
        if (i < 0) i += c.str->chars;
        if (i < 0 || i >= c.str->chars) return v_missing();
        return sydra_index(c, idx);
    }
    if (c.type == V_DICT) {
        if (idx.type != V_STRING) return v_missing();
        Value* v = dict_get(c.dict, str_flatten(idx.str));
        return v ? *v : v_missing();
    }
    if (c.type == V_NULL) return v_missing();
    return sydra_index(c, idx);
}
static Value sydra_member_soft(Value o, const char* name) {
    if (o.type == V_DICT) {
        Value* v = dict_get(o.dict, name);
        return v ? *v : v_missing();
    }
    if (o.type == V_OBJECT) {
        for (int i = 0; i < o.obj->cls->nfields; i++)
            if (strcmp(o.obj->cls->field_names[i], name) == 0)
                return o.obj->fields[i];
        return v_missing();
    }
    return v_missing();
}
static Value sydra_dict_rest(Value o, int n, const char** keys) {
    Value out = v_dict_new();
    if (o.type != V_DICT) return out;
    for (int i = 0; i < o.dict->len; i++) {
        const char* key = o.dict->order[i];
        int used = 0;
        for (int j = 0; j < n; j++)
            if (strcmp(keys[j], key) == 0) used = 1;
        if (!used) {
            Value* v = dict_get(o.dict, key);
            if (v) dict_set(out, key, *v);
        }
    }
    return out;
}
static Value sydra_dict_copy(Value o) {
    Value out = v_dict_new();
    if (o.type != V_DICT) sydra_die("spread in a map must be a map/dict");
    for (int i = 0; i < o.dict->len; i++) {
        Value* v = dict_get(o.dict, o.dict->order[i]);
        if (v) dict_set(out, o.dict->order[i], *v);
    }
    return out;
}
static Value sydra_list_copy(Value o) {
    Value out = v_list_new();
    if (o.type != V_LIST) sydra_die("spread in a list must be a list");
    for (int i = 0; i < o.list->len; i++) list_push(out, o.list->items[i]);
    return out;
}
static Value sydra_dict_set_value(Value d, Value key, Value val) {
    if (d.type != V_DICT) sydra_die("map assignment on non-map");
    if (key.type != V_STRING)
        sydra_die("dict key must be a string in compiled mode");
    dict_set(d, str_flatten(key.str), val);
    return d;
}
static Value sydra_iterable_list(Value v) {
    if (v.type == V_LIST) return v;
    if (v.type == V_DICT) {
        Value out = v_list_new();
        for (int i = 0; i < v.dict->len; i++)
            list_push(out, v_string(v.dict->order[i]));
        return out;
    }
    if (v.type == V_STRING) {
        Value out = v_list_new();
        const char* flat = str_flatten(v.str);
        long long pos = 0;
        while (pos < v.str->len) {
            long long end = pos + 1;
            while (end < v.str->len &&
                   ((unsigned char)flat[end] & 0xC0) == 0x80) end++;
            Value ch = {0}; ch.type = V_STRING;
            ch.str = str_leaf(flat + pos, end - pos);
            list_push(out, ch);
            pos = end;
        }
        return out;
    }
    sydra_die("for-in needs a list, map, or string in compiled mode");
    return v_null();
}
static long long sydra_slice_bound(Value v, long long len, long long dflt,
                                   long long step) {
    if (v.type == V_NULL || v.type == V_MISSING) return dflt;
    long long i = sydra_index_int(v);
    if (i < 0) i += len;
    if (step > 0) {
        if (i < 0) i = 0;
        if (i > len) i = len;
    } else {
        if (i < -1) i = -1;
        if (i >= len) i = len - 1;
    }
    return i;
}
static Value sydra_slice(Value c, Value start_v, Value stop_v, Value step_v) {
    long long step = (step_v.type == V_NULL || step_v.type == V_MISSING)
        ? 1 : sydra_index_int(step_v);
    if (step == 0) sydra_die("slice step cannot be zero");
    if (c.type == V_LIST) {
        long long len = c.list->len;
        long long start = sydra_slice_bound(start_v, len, step > 0 ? 0 : len - 1, step);
        long long stop = sydra_slice_bound(stop_v, len, step > 0 ? len : -1, step);
        Value out = v_list_new();
        if (step > 0) {
            for (long long i = start; i < stop; i += step)
                list_push(out, c.list->items[i]);
        } else {
            for (long long i = start; i > stop; i += step)
                list_push(out, c.list->items[i]);
        }
        return out;
    }
    if (c.type == V_STRING) {
        Value chars = sydra_iterable_list(c);
        Value sliced = sydra_slice(chars, start_v, stop_v, step_v);
        Value out = v_string("");
        for (int i = 0; i < sliced.list->len; i++)
            out = sydra_add(out, sliced.list->items[i]);
        return out;
    }
    sydra_die("slicing needs a list or string");
    return v_null();
}
static Value sydra_range_expr(Value a, Value b, int inclusive) {
    long long start = sydra_index_int(a);
    long long stop = sydra_index_int(b) + (inclusive ? 1 : 0);
    Value argv2[2] = {v_int(start), v_int(stop)};
    return sydra_range(2, argv2);
}
enum { OP_BAND, OP_BOR, OP_BXOR, OP_SHL, OP_SHR };
static Value sydra_bitop(int op, Value a, Value b) {
    if (op == OP_BOR && a.type == V_DICT && b.type == V_DICT) {
        Value out = sydra_dict_copy(a);
        return sydra_dict_merge(out, b);
    }
    if ((a.type != V_INT && a.type != V_BOOL) ||
        (b.type != V_INT && b.type != V_BOOL))
        sydra_die("bitwise operator needs integers");
    switch (op) {
        case OP_BAND: return v_int(a.i & b.i);
        case OP_BOR: return v_int(a.i | b.i);
        case OP_BXOR: return v_int(a.i ^ b.i);
        case OP_SHL:
            if (b.i < 0) sydra_die("negative shift count");
            if (b.i >= 64) sydra_die("shift result too large for compiled mode (64-bit)");
            return v_int((long long)((unsigned long long)a.i << b.i));
        case OP_SHR:
            if (b.i < 0) sydra_die("negative shift count");
            if (b.i >= 64) return v_int(a.i < 0 ? -1 : 0);
            return v_int(a.i >> b.i);
    }
    return v_null();
}
static Value sydra_bitnot(Value a) {
    if (a.type != V_INT && a.type != V_BOOL) sydra_die("~ needs an integer");
    return v_int(~a.i);
}
static Value sydra_power(Value a, Value b) {
    if (!is_num(a) || !is_num(b)) sydra_die("power needs numbers");
    if ((a.type == V_INT || a.type == V_BOOL) &&
        (b.type == V_INT || b.type == V_BOOL) && b.i >= 0 && b.i <= 62) {
        long long result = 1, base = a.i, exp = b.i;
        int overflow = 0;
        while (exp > 0) {
            if (exp & 1) {
                if (base != 0 && result > 9223372036854775807LL / (base < 0 ? -base : base))
                    overflow = 1;
                result = (long long)((unsigned long long)result *
                                     (unsigned long long)base);
            }
            exp >>= 1;
            if (exp) {
                if (base > 3037000499LL || base < -3037000499LL) overflow = 1;
                base = (long long)((unsigned long long)base *
                                   (unsigned long long)base);
            }
        }
        if (!overflow) return v_int(result);
    }
    return v_double(pow(as_double(a), as_double(b)));
}
static int sydra_str_ieq(const char* a, const char* b) {
    while (*a && *b) {
        char ca = *a, cb = *b;
        if (ca >= 'A' && ca <= 'Z') ca += 32;
        if (cb >= 'A' && cb <= 'Z') cb += 32;
        if (ca != cb) return 0;
        a++; b++;
    }
    return *a == *b;
}
static Value sydra_isinstance(Value v, const char* tname) {
    if (sydra_str_ieq(tname, "dynamic") || sydra_str_ieq(tname, "object") ||
        sydra_str_ieq(tname, "any")) return v_bool(1);
    if (sydra_str_ieq(tname, "null")) return v_bool(v.type == V_NULL);
    if (sydra_str_ieq(tname, "int")) return v_bool(v.type == V_INT);
    if (sydra_str_ieq(tname, "double") || sydra_str_ieq(tname, "float") ||
        sydra_str_ieq(tname, "num"))
        return v_bool(v.type == V_INT || v.type == V_DOUBLE);
    if (sydra_str_ieq(tname, "string") || sydra_str_ieq(tname, "str"))
        return v_bool(v.type == V_STRING);
    if (sydra_str_ieq(tname, "bool")) return v_bool(v.type == V_BOOL);
    if (sydra_str_ieq(tname, "list")) return v_bool(v.type == V_LIST);
    if (sydra_str_ieq(tname, "map") || sydra_str_ieq(tname, "dict"))
        return v_bool(v.type == V_DICT);
    if (v.type == V_OBJECT) {
        for (int i = 0; i < v.obj->cls->nmro; i++)
            if (strcmp(v.obj->cls->mro[i]->name, tname) == 0)
                return v_bool(1);
        return v_bool(0);
    }
    return v_bool(0);
}
static Value sydra_list_unique(Value v) {
    if (v.type != V_LIST) sydra_die("unique() needs a list");
    Value out = v_list_new();
    for (int i = 0; i < v.list->len; i++) {
        int seen = 0;
        for (int j = 0; j < out.list->len; j++)
            if (sydra_equal_depth(out.list->items[j], v.list->items[i], 0))
                seen = 1;
        if (!seen) list_push(out, v.list->items[i]);
    }
    return out;
}
static Value sydra_delete(Value c, Value idx) {
    if (c.type == V_LIST) {
        long long i = sydra_index_int(idx);
        if (i < 0) i += c.list->len;
        if (i < 0 || i >= c.list->len) sydra_die("list index out of range");
        Value out = c.list->items[i];
        for (long long j = i; j + 1 < c.list->len; j++)
            c.list->items[j] = c.list->items[j + 1];
        c.list->len--;
        return out;
    }
    if (c.type == V_DICT) {
        if (idx.type != V_STRING)
            sydra_die("dict key must be a string in compiled mode");
        const char* key = str_flatten(idx.str);
        Dict* d = c.dict;
        size_t mask = (size_t)d->cap - 1;
        size_t j = (size_t)dict_hash(key) & mask;
        while (d->entries[j].used) {
            if (d->entries[j].used == 1 &&
                strcmp(d->entries[j].key, key) == 0) {
                Value out = d->entries[j].val;
                d->entries[j].used = 2;  /* tombstone keeps probe chains */
                for (int i = 0; i < d->len; i++) {
                    if (strcmp(d->order[i], key) == 0) {
                        for (int m = i; m + 1 < d->len; m++)
                            d->order[m] = d->order[m + 1];
                        break;
                    }
                }
                d->len--;
                return out;
            }
            j = (j + 1) & mask;
        }
        sydra_die("key not found in dict");
    }
    sydra_die("del needs a list or map");
    return v_null();
}
static Value sydra_delete_member(Value o, const char* name) {
    if (o.type == V_DICT) return sydra_delete(o, v_string(name));
    if (o.type == V_OBJECT) {
        for (int i = 0; i < o.obj->cls->nfields; i++)
            if (strcmp(o.obj->cls->field_names[i], name) == 0) {
                o.obj->fields[i] = v_null();
                return v_null();
            }
        sydra_die("object has no such field");
    }
    sydra_die("del needs a list, map, or object");
    return v_null();
}
static Value sydra_call_list(Value f, Value args) {
    if (f.type != V_FUNCTION) sydra_die("value is not callable");
    if (args.type != V_LIST) sydra_die("spread argument must be a list");
    return ((SydraFn)f.fn)(args.list->len, args.list->items);
}
static Value sydra_mcall_list(Value o, const char* name, Value args) {
    if (args.type != V_LIST) sydra_die("spread argument must be a list");
    return sydra_method(o, name, args.list->len, args.list->items);
}
static Value sydra_super_call_list(Value o, ClassInfo* defining,
                                   const char* name, Value args) {
    if (args.type != V_LIST) sydra_die("spread argument must be a list");
    return sydra_super_call(o, defining, name,
                            args.list->len, args.list->items);
}
static Value sydra_print_list(Value args) {
    if (args.type != V_LIST) sydra_die("spread argument must be a list");
    return sydra_print(args.list->len, args.list->items);
}
static Value make_object_list(ClassInfo* cls, Value args) {
    if (args.type != V_LIST) sydra_die("spread argument must be a list");
    return make_object(cls, args.list->len, args.list->items);
}
static Value sydra_enumerate(Value v) {
    Value items = sydra_iterable_list(v);
    Value out = v_list_new();
    for (int i = 0; i < items.list->len; i++) {
        Value pair = v_list_new();
        list_push(pair, v_int(i));
        list_push(pair, items.list->items[i]);
        list_push(out, pair);
    }
    return out;
}
static Value sydra_zip(int argc, Value* argv) {
    Value out = v_list_new();
    if (argc == 0) return out;
    int n = -1;
    for (int i = 0; i < argc; i++) {
        Value items = sydra_iterable_list(argv[i]);
        argv[i] = items;
        if (n < 0 || items.list->len < n) n = items.list->len;
    }
    for (int i = 0; i < n; i++) {
        Value row = v_list_new();
        for (int j = 0; j < argc; j++)
            list_push(row, argv[j].list->items[i]);
        list_push(out, row);
    }
    return out;
}
static Value sydra_all_any(Value v, int is_all) {
    Value items = sydra_iterable_list(v);
    for (int i = 0; i < items.list->len; i++) {
        int t = sydra_truthy(items.list->items[i]);
        if (is_all && !t) return v_bool(0);
        if (!is_all && t) return v_bool(1);
    }
    return v_bool(is_all);
}
static Value sydra_map_filter(Value fn, Value v, int is_map) {
    Value items = sydra_iterable_list(v);
    Value out = v_list_new();
    for (int i = 0; i < items.list->len; i++) {
        Value args2[2] = {items.list->items[i], v_int(i)};
        Value r = sydra_call_value(fn, 2, args2);
        if (is_map) list_push(out, r);
        else if (sydra_truthy(r)) list_push(out, items.list->items[i]);
    }
    return out;
}
static Value sydra_sleep_ms(Value v) {
    if (!is_num(v)) sydra_die("sleep() needs milliseconds");
    long long ms = (long long)as_double(v);
    if (ms > 0) {
#ifdef _WIN32
        Sleep((DWORD)ms);
#else
        struct timespec ts;
        ts.tv_sec = ms / 1000;
        ts.tv_nsec = (ms % 1000) * 1000000L;
        nanosleep(&ts, NULL);
#endif
    }
    return v_null();
}
static Value sydra_now_ms(void) {
    return v_int((long long)time(NULL) * 1000LL);
}
static Value sydra_randint(Value a, Value b) {
    long long lo = sydra_index_int(a), hi = sydra_index_int(b);
    if (hi < lo) sydra_die("randint() needs low <= high");
    unsigned long long span = (unsigned long long)(hi - lo) + 1;
    return v_int(lo + (long long)(rand() % span));
}
static Value sydra_choice(Value v) {
    Value items = sydra_iterable_list(v);
    if (items.list->len == 0) sydra_die("choice() of empty list");
    return items.list->items[rand() % items.list->len];
}
static Value sydra_shuffle(Value v) {
    if (v.type != V_LIST) sydra_die("shuffle() needs a list");
    for (int i = v.list->len - 1; i > 0; i--) {
        int j = rand() % (i + 1);
        Value t = v.list->items[i];
        v.list->items[i] = v.list->items[j];
        v.list->items[j] = t;
    }
    return v;
}
static Value sydra_append_file(Value p, Value t) {
    if (p.type != V_STRING) sydra_die("appendFile needs a string path");
    const char* path = str_flatten(p.str);
#ifdef SYDRA_SAFE
    sydra_check_path(path);
#endif
    FILE* f = fopen(path, "ab");
    if (!f) sydra_die("cannot open file for appending");
    char* s = sydra_to_string(t);
    size_t n = strlen(s);
    if (n > 0 && fwrite(s, 1, n, f) != n) { fclose(f); free(s); sydra_die("file write failed"); }
    fclose(f); free(s);
    return v_int((long long)n);
}
static Value sydra_file_exists(Value p) {
    if (p.type != V_STRING) sydra_die("fileExists needs a string path");
    const char* path = str_flatten(p.str);
#ifdef SYDRA_SAFE
    sydra_check_path(path);
#endif
    FILE* f = fopen(path, "rb");
    if (!f) return v_bool(0);
    fclose(f);
    return v_bool(1);
}
static Value sydra_from_char_code(int argc, Value* argv) {
    Value out = v_string("");
    for (int i = 0; i < argc; i++) {
        long long code = sydra_index_int(argv[i]);
        char buf[8];
        int n = 0;
        if (code < 0x80) {
            buf[n++] = (char)code;
        } else if (code < 0x800) {
            buf[n++] = (char)(0xC0 | (code >> 6));
            buf[n++] = (char)(0x80 | (code & 0x3F));
        } else if (code < 0x10000) {
            buf[n++] = (char)(0xE0 | (code >> 12));
            buf[n++] = (char)(0x80 | ((code >> 6) & 0x3F));
            buf[n++] = (char)(0x80 | (code & 0x3F));
        } else {
            buf[n++] = (char)(0xF0 | (code >> 18));
            buf[n++] = (char)(0x80 | ((code >> 12) & 0x3F));
            buf[n++] = (char)(0x80 | ((code >> 6) & 0x3F));
            buf[n++] = (char)(0x80 | (code & 0x3F));
        }
        buf[n] = 0;
        Value ch = {0}; ch.type = V_STRING; ch.str = str_leaf(buf, n);
        out = sydra_add(out, ch);
    }
    return out;
}
static Value sydra_math1(int which, Value a) {
    if (!is_num(a)) sydra_die("math function needs a number");
    double x = as_double(a), r;
    switch (which) {
        case 0: r = sin(x); break;
        case 1: r = cos(x); break;
        case 2: r = tan(x); break;
        case 3: r = asin(x); break;
        case 4: r = acos(x); break;
        case 5: r = atan(x); break;
        case 6: if (x <= 0) sydra_die("log of non-positive number"); r = log(x); break;
        case 7: if (x <= 0) sydra_die("log10 of non-positive number"); r = log10(x); break;
        default: if (x <= 0) sydra_die("log2 of non-positive number"); r = log2(x); break;
    }
    return v_double(r);
}
/* JSON stringify / parse (compiled mode; interpreter uses Python json) */
static void sydra_json_escape(const char* s, char** buf, size_t* len, size_t* cap) {
    for (const unsigned char* p = (const unsigned char*)s; *p; p++) {
        char tmp[8];
        const char* add = NULL;
        switch (*p) {
            case '"': add = "\\\""; break;
            case '\\': add = "\\\\"; break;
            case '\n': add = "\\n"; break;
            case '\r': add = "\\r"; break;
            case '\t': add = "\\t"; break;
            default:
                if (*p < 32) {
                    snprintf(tmp, sizeof tmp, "\\u%04x", *p);
                    add = tmp;
                }
                break;
        }
        size_t need = *len + (add ? strlen(add) : 1) + 1;
        if (need > *cap) {
            while (*cap < need) *cap *= 2;
            *buf = xrealloc(*buf, *cap);
        }
        if (add) {
            size_t alen = strlen(add);
            memcpy(*buf + *len, add, alen);
            *len += alen;
        } else {
            (*buf)[(*len)++] = (char)*p;
        }
        (*buf)[*len] = 0;
    }
}
static void sydra_json_write(Value v, char** buf, size_t* len, size_t* cap,
                             int depth);
static void sydra_json_raw(const char* s, char** buf, size_t* len, size_t* cap) {
    size_t slen = strlen(s);
    if (*len + slen + 1 > *cap) {
        while (*cap < *len + slen + 1) *cap *= 2;
        *buf = xrealloc(*buf, *cap);
    }
    memcpy(*buf + *len, s, slen + 1);
    *len += slen;
}
static void sydra_json_write(Value v, char** buf, size_t* len, size_t* cap,
                             int depth) {
    char tmp[128];
    if (depth > 512) sydra_die("JSON value nested too deeply");
    switch (v.type) {
        case V_NULL: case V_MISSING: sydra_json_raw("null", buf, len, cap); return;
        case V_BOOL: sydra_json_raw(v.i ? "true" : "false", buf, len, cap); return;
        case V_INT:
            snprintf(tmp, sizeof tmp, "%lld", v.i);
            sydra_json_raw(tmp, buf, len, cap); return;
        case V_DOUBLE:
            if (isnan(v.d) || isinf(v.d)) { sydra_json_raw("null", buf, len, cap); return; }
            snprintf(tmp, sizeof tmp, "%.15g", v.d);
            sydra_json_raw(tmp, buf, len, cap); return;
        case V_STRING:
            sydra_json_raw("\"", buf, len, cap);
            sydra_json_escape(str_flatten(v.str), buf, len, cap);
            sydra_json_raw("\"", buf, len, cap); return;
        case V_LIST:
            sydra_json_raw("[", buf, len, cap);
            for (int i = 0; i < v.list->len; i++) {
                if (i) sydra_json_raw(", ", buf, len, cap);
                sydra_json_write(v.list->items[i], buf, len, cap, depth + 1);
            }
            sydra_json_raw("]", buf, len, cap); return;
        case V_DICT:
            sydra_json_raw("{", buf, len, cap);
            for (int i = 0; i < v.dict->len; i++) {
                if (i) sydra_json_raw(", ", buf, len, cap);
                sydra_json_raw("\"", buf, len, cap);
                sydra_json_escape(v.dict->order[i], buf, len, cap);
                sydra_json_raw("\": ", buf, len, cap);
                Value* val = dict_get(v.dict, v.dict->order[i]);
                sydra_json_write(val ? *val : v_null(), buf, len, cap, depth + 1);
            }
            sydra_json_raw("}", buf, len, cap); return;
        case V_OBJECT:
            sydra_json_raw("{", buf, len, cap);
            for (int i = 0; i < v.obj->cls->nfields; i++) {
                if (i) sydra_json_raw(", ", buf, len, cap);
                sydra_json_raw("\"", buf, len, cap);
                sydra_json_escape(v.obj->cls->field_names[i], buf, len, cap);
                sydra_json_raw("\": ", buf, len, cap);
                sydra_json_write(v.obj->fields[i], buf, len, cap, depth + 1);
            }
            sydra_json_raw("}", buf, len, cap); return;
        default:
            sydra_die("functions cannot be converted to JSON");
    }
}
static Value sydra_json_stringify(Value v) {
    size_t cap = 128, len = 0;
    char* buf = xmalloc(cap);
    buf[0] = 0;
    sydra_json_write(v, &buf, &len, &cap, 0);
    return v_string_owned(buf, (long long)len, (long long)cap);
}
typedef struct { const char* p; int depth; } JsonParser;
static void sydra_json_ws(JsonParser* jp) {
    while (*jp->p == ' ' || *jp->p == '\t' || *jp->p == '\n' || *jp->p == '\r')
        jp->p++;
}
static Value sydra_json_value(JsonParser* jp);
static void sydra_json_utf8(char** buf, size_t* len, size_t* cap,
                            unsigned long code) {
    char tmp[8];
    int n = 0;
    if (code < 0x80) tmp[n++] = (char)code;
    else if (code < 0x800) {
        tmp[n++] = (char)(0xC0 | (code >> 6));
        tmp[n++] = (char)(0x80 | (code & 0x3F));
    } else if (code < 0x10000) {
        tmp[n++] = (char)(0xE0 | (code >> 12));
        tmp[n++] = (char)(0x80 | ((code >> 6) & 0x3F));
        tmp[n++] = (char)(0x80 | (code & 0x3F));
    } else {
        tmp[n++] = (char)(0xF0 | (code >> 18));
        tmp[n++] = (char)(0x80 | ((code >> 12) & 0x3F));
        tmp[n++] = (char)(0x80 | ((code >> 6) & 0x3F));
        tmp[n++] = (char)(0x80 | (code & 0x3F));
    }
    tmp[n] = 0;
    sydra_json_raw(tmp, buf, len, cap);
}
static unsigned long sydra_json_hex4(JsonParser* jp) {
    unsigned long code = 0;
    for (int i = 0; i < 4; i++) {
        char c = *jp->p++;
        code <<= 4;
        if (c >= '0' && c <= '9') code |= (unsigned long)(c - '0');
        else if (c >= 'a' && c <= 'f') code |= (unsigned long)(c - 'a' + 10);
        else if (c >= 'A' && c <= 'F') code |= (unsigned long)(c - 'A' + 10);
        else sydra_die("invalid JSON unicode escape");
    }
    return code;
}
static Value sydra_json_string(JsonParser* jp) {
    if (*jp->p != '"') sydra_die("invalid JSON: expected string");
    jp->p++;
    size_t cap = 64, len = 0;
    char* buf = xmalloc(cap);
    buf[0] = 0;
    while (*jp->p && *jp->p != '"') {
        if (*jp->p == '\\') {
            jp->p++;
            char esc = *jp->p++;
            char tmp[2] = {0, 0};
            switch (esc) {
                case 'n': tmp[0] = '\n'; break;
                case 't': tmp[0] = '\t'; break;
                case 'r': tmp[0] = '\r'; break;
                case 'b': tmp[0] = '\b'; break;
                case 'f': tmp[0] = '\f'; break;
                case 'u': {
                    unsigned long code = sydra_json_hex4(jp);
                    if (code >= 0xD800 && code <= 0xDBFF &&
                        jp->p[0] == '\\' && jp->p[1] == 'u') {
                        jp->p += 2;
                        unsigned long low = sydra_json_hex4(jp);
                        code = 0x10000 + ((code - 0xD800) << 10) +
                               (low - 0xDC00);
                    }
                    sydra_json_utf8(&buf, &len, &cap, code);
                    continue;
                }
                default: tmp[0] = esc; break;
            }
            sydra_json_raw(tmp, &buf, &len, &cap);
        } else {
            char tmp[2] = {*jp->p++, 0};
            sydra_json_raw(tmp, &buf, &len, &cap);
        }
    }
    if (*jp->p != '"') sydra_die("invalid JSON: unterminated string");
    jp->p++;
    return v_string_owned(buf, (long long)len, (long long)cap);
}
static Value sydra_json_value(JsonParser* jp) {
    if (++jp->depth > 512) sydra_die("JSON value nested too deeply");
    sydra_json_ws(jp);
    Value out;
    char c = *jp->p;
    if (c == '{') {
        jp->p++;
        out = v_dict_new();
        sydra_json_ws(jp);
        if (*jp->p == '}') { jp->p++; jp->depth--; return out; }
        while (1) {
            sydra_json_ws(jp);
            Value key = sydra_json_string(jp);
            sydra_json_ws(jp);
            if (*jp->p != ':') sydra_die("invalid JSON: expected :");
            jp->p++;
            Value val = sydra_json_value(jp);
            dict_set(out, str_flatten(key.str), val);
            sydra_json_ws(jp);
            if (*jp->p == ',') { jp->p++; continue; }
            if (*jp->p == '}') { jp->p++; break; }
            sydra_die("invalid JSON object");
        }
    } else if (c == '[') {
        jp->p++;
        out = v_list_new();
        sydra_json_ws(jp);
        if (*jp->p == ']') { jp->p++; jp->depth--; return out; }
        while (1) {
            list_push(out, sydra_json_value(jp));
            sydra_json_ws(jp);
            if (*jp->p == ',') { jp->p++; continue; }
            if (*jp->p == ']') { jp->p++; break; }
            sydra_die("invalid JSON array");
        }
    } else if (c == '"') {
        out = sydra_json_string(jp);
    } else if (strncmp(jp->p, "true", 4) == 0) {
        jp->p += 4; out = v_bool(1);
    } else if (strncmp(jp->p, "false", 5) == 0) {
        jp->p += 5; out = v_bool(0);
    } else if (strncmp(jp->p, "null", 4) == 0) {
        jp->p += 4; out = v_null();
    } else {
        char* end = NULL;
        double d = strtod(jp->p, &end);
        if (end == jp->p) sydra_die("invalid JSON value");
        int is_int = 1;
        for (const char* q = jp->p; q < end; q++)
            if (*q == '.' || *q == 'e' || *q == 'E') is_int = 0;
        jp->p = end;
        out = is_int ? v_int((long long)d) : v_double(d);
    }
    jp->depth--;
    return out;
}
static Value sydra_json_parse(Value v) {
    if (v.type != V_STRING) sydra_die("JSON.parse needs a string");
    JsonParser jp;
    jp.p = str_flatten(v.str);
    jp.depth = 0;
    Value out = sydra_json_value(&jp);
    sydra_json_ws(&jp);
    if (*jp.p) sydra_die("invalid JSON: trailing characters");
    return out;
}

'''

class CompileError(Exception):
    pass

def c_escape(text):
    """Escape a decoded Sydra string for safe embedding in generated C."""
    out = []
    for ch in text:
        if ch == "\\": out.append("\\\\")
        elif ch == '"': out.append('\\"')
        elif ch == "\n": out.append("\\n")
        elif ch == "\t": out.append("\\t")
        elif ch == "\r": out.append("\\r")
        elif ord(ch) < 32 or ord(ch) == 127: out.append("\\%03o" % ord(ch))
        else: out.append(ch)
    return "".join(out)

class CodeGen:
    def __init__(self, stmts):
        self.stmts = self._flatten_seq(stmts)
        self.classes = {}      # name -> class AST node
        self.functions = {}    # name -> func node
        self.globals = set()
        self.global_consts = set()
        self.global_const_pending = set()
        self.import_aliases = set()
        self.warnings = []
        self.temp = 0
        self.loop_depth = 0
        self.breakables = []   # {kind, break_label, continue_label, else_flag}
        self.try_stack = []    # {handler, finally_body, loop_depth}
        self.catch_depth = 0
        self.current_class = None
        self.current_parent = None
        self.current_methods = set()
        self.current_consts = set()
        self.current_const_pending = set()
        self.current_global_names = set()
        self._comp_maps = []
        self.in_function = 0
        for s in self.stmts:
            if s[0] == "class":
                self.classes[s[1]] = s
            elif s[0] == "func":
                if s[4]:
                    raise CompileError(f"async function '{s[1]}' is not supported in compiled mode (interpreted mode only)")
                self.functions[s[1]] = s
            elif s[0] == "import":
                self.import_aliases.add(s[2])
                self.warnings.append(
                    f"warning: import '{s[1]}' skipped in compiled mode "
                    f"(Python modules need interpreted mode); statements using '{s[2]}' are skipped")
            elif s[0] == "from_import_all":
                self.warnings.append(
                    f"warning: from {s[1]} import * skipped in compiled mode "
                    f"(Python modules need interpreted mode)")
            else:
                self._collect_globals(s)
        # names declared `global` inside functions become C globals too
        for fn in list(self.functions.values()):
            for name in self._global_names_in(fn[3]):
                self.globals.add(name)
        for cls in self.classes.values():
            for table in (cls[4], cls[6] if len(cls) > 6 else {},
                          cls[7] if len(cls) > 7 else {}):
                for fn in table.values():
                    for name in self._global_names_in(fn[3]):
                        self.globals.add(name)
        # lift lambda expressions to named functions
        for lam in self._collect_lambdas(self.stmts):
            if len(lam) > 6 and lam[6]:
                raise CompileError("async function is not supported in compiled mode (interpreted mode only)")
            self.functions[lam[3]] = ("func", lam[3], lam[1], lam[2], False,
                                      lam[4] if len(lam) > 4 else None,
                                      lam[5] if len(lam) > 5 else None,
                                      [], [], None, [])
        # method resolution order per class (C3, same as interpreter);
        # mi_classes = every class in the MRO of a multiple-inheritance
        # class: their methods need by-name field access and dynamic
        # cooperative super, because field indices / the next class
        # after them depend on the instance's class.
        self.mros = {name: self._mro_names(name) for name in self.classes}
        self.mi_classes = set()
        for name, cls in self.classes.items():
            if len(_ast_parents(cls)) > 1:
                self.mi_classes.update(self.mros[name])
        # resolve class fields/methods with inheritance
        self.resolved = {}
        for name in self.classes:
            self.resolved[name] = self._resolve_class(name, set())

    def _flatten_seq(self, stmts):
        out = []
        for s in stmts:
            if s[0] == "seq":
                out.extend(self._flatten_seq(s[1]))
            else:
                out.append(s)
        return out

    def _global_names_in(self, stmts):
        names = set()
        for s in stmts:
            if not isinstance(s, tuple) or not s:
                continue
            if s[0] == "global":
                names.update(s[1])
            for part in s[1:]:
                if isinstance(part, list):
                    names |= self._global_names_in(
                        [x for x in part if isinstance(x, tuple)])
        return names

    def _collect_lambdas(self, node, out=None):
        if out is None: out = []
        if isinstance(node, tuple):
            if node and node[0] == "lambda":
                out.append(node)
            for x in node[1:]:
                self._collect_lambdas(x, out)
        elif isinstance(node, list):
            for x in node:
                self._collect_lambdas(x, out)
        elif isinstance(node, dict):
            for x in node.values():
                self._collect_lambdas(x, out)
        return out

    def _pattern_names(self, pattern):
        if pattern[0] == "listpat":
            names = [n for n, _d in pattern[1]]
        else:
            names = [n for _k, n, _d in pattern[1]]
        if pattern[2]:
            names.append(pattern[2])
        return names

    def _collect_globals(self, s):
        k = s[0]
        if k == "declare":
            self.globals.add(s[3])
            if len(s) > 5 and s[5]:
                self.global_consts.add(s[3])
                if s[4] is None:
                    self.global_const_pending.add(s[3])
        elif k == "destructure":
            for name in self._pattern_names(s[1]):
                self.globals.add(name)
                if s[3]:
                    self.global_consts.add(name)
        elif k == "assign":
            self.globals.add(s[1])
        elif k == "seq":
            for x in s[1]:
                self._collect_globals(x)
        elif k == "foreach":
            if isinstance(s[1], tuple):
                for name in self._pattern_names(s[1]):
                    self.globals.add(name)
            else:
                self.globals.add(s[1])
            for x in s[3] + (s[4] if len(s) > 4 else []):
                self._collect_globals(x)
        elif k == "if":
            for x in s[2] + s[3]:
                self._collect_globals(x)
        elif k == "while":
            for x in s[2] + (s[3] if len(s) > 3 else []):
                self._collect_globals(x)
        elif k == "do":
            for x in s[1]:
                self._collect_globals(x)
        elif k == "forloop":
            self._collect_globals(s[1])
            for x in s[4] + (s[5] if len(s) > 5 else []):
                self._collect_globals(x)
        elif k == "try":
            if s[2]:
                self.globals.add(s[2])
            for x in s[1] + s[3] + s[4] + (s[5] if len(s) > 5 else []):
                self._collect_globals(x)
        elif k == "switch":
            for _exprs, body in s[2]:
                for x in body:
                    self._collect_globals(x)

    def _class_tables(self, cls):
        getters = cls[6] if len(cls) > 6 else {}
        setters = cls[7] if len(cls) > 7 else {}
        statics = cls[8] if len(cls) > 8 else {}
        constructor = cls[9] if len(cls) > 9 else None
        return getters, setters, statics, constructor

    def _mro_names(self, name, seen=()):
        # C3 linearization over class names; same rule as _mro().
        if name not in self.classes:
            raise CompileError(f"unknown parent class '{name}'")
        if name in seen:
            raise CompileError(f"circular class inheritance involving '{name}'")
        parents = []
        for parent in _ast_parents(self.classes[name]):
            if parent not in parents:
                parents.append(parent)
        seqs = [self._mro_names(parent, seen + (name,))
                for parent in parents]
        seqs.append(parents)
        try:
            return [name] + _c3_merge(seqs, lambda a, b: a == b)
        except TypeError as e:
            raise CompileError(f"class '{name}': {e}")

    def _field_order_names(self, name):
        out, visited = [], set()
        def visit(cname):
            if cname in visited:
                return
            visited.add(cname)
            for parent in _ast_parents(self.classes[cname]):
                visit(parent)
            out.append(cname)
        visit(name)
        return out

    def _own_methods(self, cls):
        getters, setters, _statics, _ctor = self._class_tables(cls)
        own = dict(cls[4])
        own.update(getters)
        for sname, fn in setters.items():
            own["__set_" + sname] = fn
        return own

    def _resolve_class(self, name, seen=None):
        # returns (fields, methods incl. getters/setters, defaults)
        # fields in field-layout order (shared name = one field);
        # methods/defaults: first definition in MRO order wins.
        if name in self.resolved:
            return self.resolved[name]
        fields = []
        for cname in self._field_order_names(name):
            for f in self.classes[cname][3]:
                if f not in fields:
                    fields.append(f)
        methods, defaults = {}, {}
        for cname in reversed(self.mros[name]):
            methods.update(self._own_methods(self.classes[cname]))
            cls = self.classes[cname]
            defaults.update(dict(cls[5]) if len(cls) > 5 else {})
        return fields, methods, defaults

    def uses_import(self, node):
        # iterative: ASTs from long operator chains are thousands deep
        stack = [node]
        while stack:
            cur = stack.pop()
            if isinstance(cur, tuple):
                if cur and cur[0] == "var" and len(cur) > 1 and cur[1] in self.import_aliases:
                    return True
                stack.extend(cur[1:])
            elif isinstance(cur, list):
                stack.extend(cur)
            elif isinstance(cur, dict):
                stack.extend(cur.values())
        return False

    def collect_locals(self, stmts, into, fields=None, global_names=None):
        global_names = global_names or set()
        for s in stmts:
            k = s[0]
            if k == "declare":
                if s[3] not in global_names:
                    into.add(s[3])
            elif k == "destructure":
                for name in self._pattern_names(s[1]):
                    if name not in global_names:
                        into.add(name)
            elif k == "assign":
                if s[1] in global_names:
                    continue
                if not (fields and s[1] in fields and s[1] not in into):
                    # bare static field assignment is not a local
                    if self.current_class and s[1] in self._static_fields(
                            self.current_class) and s[1] not in into:
                        continue
                    into.add(s[1])
            elif k == "seq":
                self.collect_locals(s[1], into, fields, global_names)
            elif k == "foreach":
                if isinstance(s[1], tuple):
                    for name in self._pattern_names(s[1]):
                        into.add(name)
                else:
                    into.add(s[1])
                self.collect_locals(s[3], into, fields, global_names)
                if len(s) > 4:
                    self.collect_locals(s[4], into, fields, global_names)
            elif k == "if":
                self.collect_locals(s[2], into, fields, global_names)
                self.collect_locals(s[3], into, fields, global_names)
            elif k == "while":
                self.collect_locals(s[2], into, fields, global_names)
                if len(s) > 3:
                    self.collect_locals(s[3], into, fields, global_names)
            elif k == "do":
                self.collect_locals(s[1], into, fields, global_names)
            elif k == "forloop":
                self.collect_locals([s[1]], into, fields, global_names)
                self.collect_locals(s[4], into, fields, global_names)
                if len(s) > 5:
                    self.collect_locals(s[5], into, fields, global_names)
            elif k == "try":
                if s[2]:
                    into.add(s[2])
                for part in (s[1], s[3], s[4], s[5] if len(s) > 5 else []):
                    self.collect_locals(part, into, fields, global_names)
            elif k == "switch":
                for _exprs, body in s[2]:
                    self.collect_locals(body, into, fields, global_names)
            elif k in ("func", "class"):
                raise CompileError("nested function/class declarations are not supported in compiled mode")

    def _collect_consts(self, stmts, into, pending=None):
        for s in stmts:
            if not isinstance(s, tuple) or not s:
                continue
            if s[0] == "declare" and len(s) > 5 and s[5]:
                into.add(s[3])
                if pending is not None and s[4] is None:
                    pending.add(s[3])
            elif s[0] == "destructure" and s[3]:
                into.update(self._pattern_names(s[1]))
            for part in s[1:]:
                if isinstance(part, list):
                    self._collect_consts(
                        [x for x in part if isinstance(x, tuple)], into,
                        pending)

    def _static_fields(self, cname):
        if cname not in self.classes:
            return {}
        _g, _s, statics, _c = self._class_tables(self.classes[cname])
        return {n: v for n, v in statics.items() if v[0] == "field"}

    def _defining_class(self, cname, mname):
        for cur in self.mros[cname]:
            cls = self.classes[cur]
            getters, setters, _st, _ctor = self._class_tables(cls)
            if mname in cls[4] or mname in getters:
                return cur
            if mname.startswith("__set_") and mname[6:] in setters:
                return cur
        raise CompileError(f"method '{mname}' not found in class '{cname}'")

    def _method_node(self, cname, mname):
        # find a method/getter/setter func node in a class hierarchy
        for cur in self.mros.get(cname, [cname]):
            if cur not in self.classes:
                continue
            cls = self.classes[cur]
            getters, setters, statics, _ctor = self._class_tables(cls)
            if mname in cls[4]:
                return cls[4][mname]
            if mname in getters:
                return getters[mname]
            if mname in statics and statics[mname][0] == "method":
                return statics[mname][1]
        return None

    def _find_method_anywhere(self, mname):
        # for named-argument reordering on obj.method(...): the receiver
        # class is not known statically, so use the unique definition
        found = []
        for cname in self.classes:
            node = self._method_node(cname, mname)
            if node is not None and node not in found:
                found.append(node)
        if not found:
            return None
        param_sets = {tuple(n[2]) for n in found}
        if len(param_sets) > 1:
            return "ambiguous"
        return found[0]

    def gen(self):
        out = [C_RUNTIME]
        for g in sorted(self.globals):
            out.append(f"static Value g_{g};")
        for g in sorted(self.global_const_pending):
            out.append(f"static int g_{g}__const_locked;")
        for cname in self.classes:
            for sname in self._static_fields(cname):
                out.append(f"static Value stat_{cname}_{sname};")
        for name in self.functions:
            out.append(f"static Value fn_{name}(int argc, Value* argv);")
        for cname, cls in self.classes.items():
            getters, setters, statics, constructor = self._class_tables(cls)
            for mname in list(cls[4]) + list(getters):
                out.append(f"static Value meth_{cname}_{mname}(Value self, int argc, Value* argv);")
            for sname in setters:
                out.append(f"static Value meth_{cname}___set_{sname}(Value self, int argc, Value* argv);")
            for sname, (skind, _v) in statics.items():
                if skind == "method":
                    out.append(f"static Value meth_{cname}_{sname}(Value self, int argc, Value* argv);")
                elif skind == "getter":
                    out.append(f"static Value meth_{cname}___get_{sname}(Value self, int argc, Value* argv);")
                elif skind == "setter":
                    out.append(f"static Value meth_{cname}___set_{sname}(Value self, int argc, Value* argv);")
            if constructor is not None:
                out.append(f"static Value meth_{cname}___constructor(Value self, int argc, Value* argv);")
            out.append(f"static Value init_{cname}(Value self, int argc, Value* argv);")
        for cname in self.classes:
            out.append(f"static ClassInfo cls_{cname};")
        for cname, (fields, methods, _defaults) in self.resolved.items():
            fnames = ", ".join(f'"{f}"' for f in fields) or '""'
            mnames = ", ".join(f'"{m}"' for m in methods) or '""'
            mfuncs = ", ".join(
                f"meth_{self._defining_class(cname, m)}_{m}" for m in methods) or "NULL"
            out.append(f"static const char* fields_{cname}[] = {{{fnames}}};")
            out.append(f"static const char* mnames_{cname}[] = {{{mnames}}};")
            out.append(f"static MethodFn mfuncs_{cname}[] = {{{mfuncs}}};")
            display_name = cname.split("__", 1)[1] if "__" in cname else cname
            _g, _s, _st, constructor = self._class_tables(self.classes[cname])
            ctor = f"meth_{cname}___constructor" if constructor is not None else "NULL"
            parents = _ast_parents(self.classes[cname])
            parent = parents[0] if parents else None
            parent_c = f"&cls_{parent}" if parent in self.classes else "NULL"
            own = self._own_methods(self.classes[cname])
            onames = ", ".join(f'"{m}"' for m in own) or '""'
            ofuncs = ", ".join(f"meth_{cname}_{m}" for m in own) or "NULL"
            out.append(f"static const char* ownnames_{cname}[] = {{{onames}}};")
            out.append(f"static MethodFn ownfuncs_{cname}[] = {{{ofuncs}}};")
            mro_c = ", ".join(f"&cls_{m}" for m in self.mros[cname])
            out.append(f"static ClassInfo* mro_{cname}[] = {{{mro_c}}};")
            out.append(f'static ClassInfo cls_{cname} = {{"{display_name}", fields_{cname}, {len(fields)}, '
                       f'mnames_{cname}, mfuncs_{cname}, {len(methods)}, init_{cname}, {ctor}, {parent_c}, '
                       f'mro_{cname}, {len(self.mros[cname])}, ownnames_{cname}, ownfuncs_{cname}, {len(own)}}};')
        for cname, cls in self.classes.items():
            fields, methods, defaults = self.resolved[cname]
            getters, setters, statics, constructor = self._class_tables(cls)
            # field-default initializer
            init_body = [("member_assign", ("var", "this"), fname, expr)
                         for fname, expr in defaults.items()]
            init_fn = ("func", "__init_fields", [], init_body, False,
                       [], None, [], [], None, [])
            out.append(self.gen_function(
                init_fn, f"init_{cname}", fields=fields,
                methods=set(methods), class_name=cname))
            for mname, m in list(cls[4].items()) + list(getters.items()):
                out.append(self.gen_function(
                    m, f"meth_{cname}_{mname}", fields=fields,
                    methods=set(methods), class_name=cname))
            for sname, m in setters.items():
                out.append(self.gen_function(
                    m, f"meth_{cname}___set_{sname}", fields=fields,
                    methods=set(methods), class_name=cname))
            for sname, (skind, sval) in statics.items():
                if skind == "method":
                    out.append(self.gen_function(
                        sval, f"meth_{cname}_{sname}", fields=[],
                        methods=set(methods), class_name=cname))
                elif skind == "getter":
                    out.append(self.gen_function(
                        sval, f"meth_{cname}___get_{sname}", fields=[],
                        methods=set(methods), class_name=cname))
                elif skind == "setter":
                    out.append(self.gen_function(
                        sval, f"meth_{cname}___set_{sname}", fields=[],
                        methods=set(methods), class_name=cname))
            if constructor is not None:
                out.append(self.gen_function(
                    constructor, f"meth_{cname}___constructor",
                    fields=fields, methods=set(methods), class_name=cname))
        for name, fn in self.functions.items():
            out.append(self.gen_function(fn, f"fn_{name}"))
        main_lines = []
        for s in self.stmts:
            if s[0] in ("func", "import", "from_import_all"):
                continue
            if s[0] == "class":
                # static field initializers run at the class definition
                _g, _se, statics, _c = self._class_tables(s)
                for sname, (skind, sval) in statics.items():
                    if skind == "field":
                        init = self.gen_expr(sval, set(), None) \
                            if sval is not None else "v_null()"
                        main_lines.append(f"    stat_{s[1]}_{sname} = {init};\n")
                continue
            main_lines.append(self.gen_stmt(s, locals_=set(), fields=None, indent=1))
        call_main = "    (void)fn_main(0, (Value*)0);\n" if "main" in self.functions else ""
        out.append("static int sydra_program_main(void) {\n    sydra_init();\n"
                   "    sydra_current_error = v_null();\n"
                   + "".join(main_lines) + call_main + "    return 0;\n}\n"
                   "int main(void) { return sydra_run_big_stack(sydra_program_main); }\n")
        return "\n".join(out)

    def gen_function(self, fn, c_name, fields=None, methods=None,
                     class_name=None):
        name, params, body, is_async = fn[1], fn[2], fn[3], fn[4]
        if is_async:
            raise CompileError(f"async function '{name}' is not supported in compiled mode (interpreted mode only)")
        defaults = fn[5] if len(fn) > 5 else None
        rest = fn[6] if len(fn) > 6 else None
        required = fn[8] if len(fn) > 8 else []
        kwargs = fn[9] if len(fn) > 9 else None
        global_names = self._global_names_in(body)
        saved_class, saved_parent = self.current_class, self.current_parent
        saved_consts, saved_globals = self.current_consts, self.current_global_names
        saved_pending = self.current_const_pending
        self.current_class = class_name
        _parents = _ast_parents(self.classes[class_name]) \
            if class_name in self.classes else []
        self.current_parent = _parents[0] if _parents else None
        self.current_global_names = global_names
        consts, const_pending = set(), set()
        self._collect_consts(body, consts, const_pending)
        self.current_consts = consts
        self.current_const_pending = const_pending
        locals_ = set(params)
        if rest:
            locals_.add(rest)
        if kwargs:
            locals_.add(kwargs)
        self.collect_locals(body, locals_, fields, global_names)
        lines = []
        if fields is not None:
            lines.append(f"static Value {c_name}(Value self, int argc, Value* argv) {{")
        else:
            lines.append(f"static Value {c_name}(int argc, Value* argv) {{")
        lines.append("    sydra_enter();")
        for loc in sorted(locals_ - set(params)):
            lines.append(f"    Value v_{loc} = v_null();")
        for loc in sorted(const_pending):
            lines.append(f"    int v_{loc}__const_locked = 0;")
        for i, p in enumerate(params):
            default = defaults[i] if defaults and i < len(defaults) else None
            if default is not None:
                default_c = self.gen_expr(default, locals_, fields)
                lines.append(
                    f"    Value v_{p} = (argc > {i} && argv[{i}].type != V_MISSING)"
                    f" ? argv[{i}] : ({default_c});")
            elif p in required:
                lines.append(
                    f"    if (argc <= {i} || argv[{i}].type == V_MISSING) "
                    f"sydra_die(\"missing required argument '{p}'\");")
                lines.append(f"    Value v_{p} = argv[{i}];")
            else:
                lines.append(
                    f"    Value v_{p} = (argc > {i} && argv[{i}].type != V_MISSING)"
                    f" ? argv[{i}] : v_null();")
        rest_start = len(params) + (1 if kwargs else 0)
        if kwargs:
            lines.append(
                f"    v_{kwargs} = (argc > {len(params)} && "
                f"argv[{len(params)}].type == V_DICT) ? argv[{len(params)}]"
                f" : v_dict_new();")
        if rest:
            lines.append(f"    v_{rest} = v_list_new();")
            lines.append(
                f"    for (int _ri = {rest_start}; _ri < argc; _ri++) "
                f"list_push(v_{rest}, argv[_ri]);")
        self.in_function += 1
        saved_loop_depth, self.loop_depth = self.loop_depth, 0
        saved_breakables, self.breakables = self.breakables, []
        saved_trys, self.try_stack = self.try_stack, []
        saved_catch, self.catch_depth = self.catch_depth, 0
        for s in body:
            self.current_methods = methods or set()
            lines.append(self.gen_stmt(s, locals_=locals_, fields=fields, indent=1))
        self.loop_depth = saved_loop_depth
        self.breakables = saved_breakables
        self.try_stack = saved_trys
        self.catch_depth = saved_catch
        self.in_function -= 1
        self.current_class, self.current_parent = saved_class, saved_parent
        self.current_consts, self.current_global_names = saved_consts, saved_globals
        self.current_const_pending = saved_pending
        lines.append("    sydra_depth--;")
        lines.append("    return v_null();")
        lines.append("}")
        return "\n".join(lines) + "\n"

    def resolve_name(self, name, locals_, fields):
        for comp_map in reversed(self._comp_maps):
            if name in comp_map:
                return comp_map[name]
        if name == "this" and fields is not None:
            return "self"
        if name in locals_:
            return f"v_{name}"
        if name in self.current_global_names:
            return f"g_{name}"
        if fields is not None and name in fields:
            if self.current_class in getattr(self, "mi_classes", ()):
                return f'(*sydra_field_ptr(self, "{name}"))'
            return f"self.obj->fields[{fields.index(name)}]"
        if self.current_class and name in self._static_fields(self.current_class):
            return f"stat_{self.current_class}_{name}"
        if name in self.globals:
            return f"g_{name}"
        if name == "pi":
            return "v_double(3.141592653589793)"
        if name == "e":
            return "v_double(2.718281828459045)"
        if name == "tau":
            return "v_double(6.283185307179586)"
        raise CompileError(f"'{name}' is not defined")

    def _target_for(self, name, locals_, fields):
        for comp_map in reversed(self._comp_maps):
            if name in comp_map:
                return comp_map[name]
        if locals_ and name in locals_:
            return f"v_{name}"
        if name in self.current_global_names:
            return f"g_{name}"
        if fields is not None and name in fields:
            if self.current_class in getattr(self, "mi_classes", ()):
                return f'(*sydra_field_ptr(self, "{name}"))'
            return f"self.obj->fields[{fields.index(name)}]"
        if self.current_class and name in self._static_fields(self.current_class):
            return f"stat_{self.current_class}_{name}"
        if not locals_:
            return f"g_{name}"
        if name in self.globals:
            return f"g_{name}"
        return f"v_{name}"

    def _is_const(self, name, locals_):
        if locals_ and name in locals_:
            return name in self.current_consts
        if not locals_ and name in self.global_consts:
            return True
        return name in self.current_global_names and \
            name in self.global_consts

    def _const_flag(self, name, locals_):
        if locals_ and name in locals_ and \
                name not in self.current_global_names:
            if name in self.current_const_pending:
                return f"v_{name}__const_locked"
            return None
        if name in self.global_const_pending:
            return f"g_{name}__const_locked"
        return None

    def _gen_crossing_finally(self, locals_, fields, indent,
                              min_breakables=-1):
        # finally blocks for try statements a return/break/continue crosses
        pad = "    " * indent
        entries = []
        for entry in reversed(self.try_stack):
            if entry["breakables"] <= min_breakables:
                break
            entries.append(entry)
        out = ""
        saved = self.try_stack
        for i, entry in enumerate(entries):
            if entry["handler"]:
                out += f"{pad}sydra_handler = ({entry['handler']})->prev;\n"
            # while generating this finally, outer trys are still active
            self.try_stack = saved[:len(saved) - (i + 1)]
            for stmt in entry["finally_body"]:
                out += self.gen_stmt(stmt, locals_, fields, indent)
        self.try_stack = saved
        return out
    def gen_stmt(self, s, locals_, fields, indent):
        pad = "    " * indent
        k = s[0]
        if k in ("import", "from_import_all", "global"):
            return ""
        if k in ("expr", "declare", "assign", "return", "destructure",
                 "member_assign", "index_assign", "index_assign_expr",
                 "throw", "assert", "del") and self.uses_import(s):
            return f"{pad}/* skipped: uses imported module (compiled mode) */\n"
        if k == "seq":
            return "".join(self.gen_stmt(x, locals_, fields, indent)
                           for x in s[1])
        if k == "declare":
            target = f"v_{s[3]}" if locals_ else f"g_{s[3]}"
            init = self.gen_expr(s[4], locals_, fields) \
                if s[4] is not None else "v_null()"
            out = f"{pad}{target} = {init};\n"
            if len(s) > 5 and s[5]:
                flag = self._const_flag(s[3], locals_)
                if flag:
                    out += f"{pad}{flag} = {1 if s[4] is not None else 0};\n"
            return out
        if k == "destructure":
            return self._gen_destructure(
                s[1], self.gen_expr(s[2], locals_, fields),
                locals_, fields, indent)
        if k == "assign":
            target = self._target_for(s[1], locals_, fields)
            value = self.gen_expr(s[2], locals_, fields)
            if self._is_const(s[1], locals_):
                flag = self._const_flag(s[1], locals_)
                if flag:
                    return (f"{pad}if ({flag}) sydra_throw_value(v_string("
                            f"\"cannot reassign const '{s[1]}'\"));\n"
                            f"{pad}{target} = {value};\n"
                            f"{pad}{flag} = 1;\n")
                return (f"{pad}sydra_throw_value(v_string("
                        f"\"cannot reassign const '{s[1]}'\"));\n")
            return f"{pad}{target} = {value};\n"
        if k == "member_assign":
            target = s[1]
            if target[0] == "var" and target[1] in self.classes and \
                    target[1] not in locals_ and target[1] not in self.globals:
                _g, _se, statics, _c = self._class_tables(
                    self.classes[target[1]])
                value = self.gen_expr(s[3], locals_, fields)
                if s[2] in statics and statics[s[2]][0] == "field":
                    return f"{pad}stat_{target[1]}_{s[2]} = {value};\n"
                if s[2] in statics and statics[s[2]][0] == "setter":
                    return (f"{pad}(void)meth_{target[1]}___set_{s[2]}"
                            f"(v_null(), 1, (Value[]){{{value}}});\n")
                raise CompileError(
                    f"class {target[1]} has no static field '{s[2]}'")
            if s[1] == ("var", "super") and \
                    self.current_class in getattr(self, "mi_classes", ()):
                return (f"{pad}(void)sydra_super_assign(self, "
                        f"&cls_{self.current_class}, \"{s[2]}\", "
                        f"{self.gen_expr(s[3], locals_, fields)});\n")
            return (f"{pad}(void)sydra_member_assign({self.gen_expr(s[1], locals_, fields)}, "
                    f'"{s[2]}", {self.gen_expr(s[3], locals_, fields)});\n')
        if k == "index_assign_expr":
            return (f"{pad}(void)sydra_index_assign({self.gen_expr(s[1], locals_, fields)}, "
                    f"{self.gen_expr(s[2], locals_, fields)}, "
                    f"{self.gen_expr(s[3], locals_, fields)});\n")
        if k == "index_assign":
            container = self.gen_expr(("var", s[1]), locals_, fields)
            return (f"{pad}(void)sydra_index_assign({container}, "
                    f"{self.gen_expr(s[2], locals_, fields)}, "
                    f"{self.gen_expr(s[3], locals_, fields)});\n")
        if k == "expr":
            return f"{pad}(void)({self.gen_expr(s[1], locals_, fields)});\n"
        if k == "throw":
            if s[1] is None:
                if not self.catch_depth:
                    raise CompileError("raise/throw with no active error")
                return f"{pad}(void)sydra_throw_value(sydra_current_error);\n"
            return (f"{pad}(void)sydra_throw_value("
                    f"{self.gen_expr(s[1], locals_, fields)});\n")
        if k == "assert":
            msg = self.gen_expr(s[2], locals_, fields) if s[2] is not None \
                else 'v_string("assertion failed")'
            return (f"{pad}if (!sydra_truthy({self.gen_expr(s[1], locals_, fields)})) "
                    f"(void)sydra_throw_value({msg});\n")
        if k == "del":
            target = s[1]
            if target[0] == "index":
                return (f"{pad}(void)sydra_delete({self.gen_expr(target[1], locals_, fields)}, "
                        f"{self.gen_expr(target[2], locals_, fields)});\n")
            if target[0] == "member":
                return (f"{pad}(void)sydra_delete_member({self.gen_expr(target[1], locals_, fields)}, "
                        f'"{target[2]}");\n')
            if target[0] == "var":
                # compiled variables cannot be undeclared; del sets null
                return f"{pad}{self._target_for(target[1], locals_, fields)} = v_null();\n"
            raise CompileError("del needs a variable, index, or member")
        if k == "return":
            if not self.in_function:
                raise CompileError("return outside a function")
            val = self.gen_expr(s[1], locals_, fields) \
                if s[1] is not None else "v_null()"
            self.temp += 1
            t = self.temp
            out = f"{pad}{{ Value _ret{t} = {val};\n"
            out += self._gen_crossing_finally(locals_, fields, indent + 1)
            out += f"{pad}    sydra_depth--; return _ret{t}; }}\n"
            return out
        if k in ("break", "continue"):
            if k == "break":
                if not self.breakables:
                    raise CompileError("break outside a loop or switch")
                target = self.breakables[-1]
                out = self._gen_crossing_finally(
                    locals_, fields, indent,
                    min_breakables=len(self.breakables) - 1)
                if target.get("else_flag"):
                    out += f"{pad}{target['else_flag']} = 0;\n"
                out += f"{pad}goto {target['break_label']};\n"
                return out
            pos = None
            for i in range(len(self.breakables) - 1, -1, -1):
                if self.breakables[i]["kind"] == "loop":
                    pos = i
                    break
            if pos is None:
                raise CompileError("continue outside a loop")
            out = self._gen_crossing_finally(
                locals_, fields, indent, min_breakables=pos)
            out += f"{pad}goto {self.breakables[pos]['continue_label']};\n"
            return out
        if k == "if":
            out = f"{pad}if (sydra_truthy({self.gen_expr(s[1], locals_, fields)})) {{\n"
            out += "".join(self.gen_stmt(x, locals_, fields, indent + 1) for x in s[2])
            out += f"{pad}}}"
            if s[3]:
                out += " else {\n"
                out += "".join(self.gen_stmt(x, locals_, fields, indent + 1) for x in s[3])
                out += f"{pad}}}"
            return out + "\n"
        if k == "try":
            return self._gen_try(s, locals_, fields, indent)
        if k == "switch":
            return self._gen_switch(s, locals_, fields, indent)
        if k == "while":
            else_body = s[3] if len(s) > 3 else []
            return self._gen_loop(
                locals_, fields, indent, else_body,
                header=f"while (sydra_truthy({self.gen_expr(s[1], locals_, fields)}))",
                body=s[2])
        if k == "do":
            self.temp += 1
            t = self.temp
            out = f"{pad}do {{\n"
            self.loop_depth += 1
            self.breakables.append({
                "kind": "loop", "break_label": f"_break{t}",
                "continue_label": f"_cont{t}", "else_flag": None})
            out += "".join(self.gen_stmt(x, locals_, fields, indent + 1)
                           for x in s[1])
            self.breakables.pop()
            self.loop_depth -= 1
            out += f"{pad}    _cont{t}: ;\n"
            out += f"{pad}}} while (sydra_truthy({self.gen_expr(s[2], locals_, fields)}));\n"
            out += f"{pad}_break{t}: ;\n"
            return out
        if k == "forloop":
            out = self.gen_stmt(s[1], locals_, fields, indent)
            else_body = s[5] if len(s) > 5 else []
            out += self._gen_loop(
                locals_, fields, indent, else_body,
                header=f"while (sydra_truthy({self.gen_expr(s[2], locals_, fields)}))",
                body=s[4], step=s[3])
            return out
        if k == "foreach":
            self.temp += 1
            t = self.temp
            else_body = s[4] if len(s) > 4 else []
            out = f"{pad}{{\n"
            out += (f"{pad}    Value _iter{t} = sydra_iterable_list("
                    f"{self.gen_expr(s[2], locals_, fields)});\n")
            if else_body:
                out += f"{pad}    int _else{t} = 1;\n"
            out += (f"{pad}    for (int _i{t} = 0; _i{t} < _iter{t}.list->len; "
                    f"_i{t}++) {{\n")
            if isinstance(s[1], tuple):
                out += self._gen_destructure(
                    s[1], f"_iter{t}.list->items[_i{t}]",
                    locals_, fields, indent + 2)
            else:
                target = f"v_{s[1]}" if locals_ else f"g_{s[1]}"
                out += f"{pad}        {target} = _iter{t}.list->items[_i{t}];\n"
            self.loop_depth += 1
            self.breakables.append({
                "kind": "loop", "break_label": f"_break{t}",
                "continue_label": f"_cont{t}",
                "else_flag": f"_else{t}" if else_body else None})
            out += "".join(self.gen_stmt(x, locals_, fields, indent + 2)
                           for x in s[3])
            self.breakables.pop()
            self.loop_depth -= 1
            out += f"{pad}        _cont{t}: ;\n"
            out += f"{pad}    }}\n"
            out += f"{pad}    _break{t}: ;\n"
            if else_body:
                out += f"{pad}    if (_else{t}) {{\n"
                out += "".join(self.gen_stmt(x, locals_, fields, indent + 2)
                               for x in else_body)
                out += f"{pad}    }}\n"
            out += f"{pad}}}\n"
            return out
        raise CompileError(f"statement '{k}' is not supported in compiled mode")

    def _gen_loop(self, locals_, fields, indent, else_body, header, body,
                  step=None):
        pad = "    " * indent
        self.temp += 1
        t = self.temp
        out = ""
        if else_body:
            out += f"{pad}{{ int _else{t} = 1;\n"
        out += f"{pad}{header} {{\n"
        self.loop_depth += 1
        self.breakables.append({
            "kind": "loop", "break_label": f"_break{t}",
            "continue_label": f"_cont{t}",
            "else_flag": f"_else{t}" if else_body else None})
        out += "".join(self.gen_stmt(x, locals_, fields, indent + 1)
                       for x in body)
        self.breakables.pop()
        self.loop_depth -= 1
        out += f"{pad}    _cont{t}: ;\n"
        if step is not None:
            out += self.gen_stmt(step, locals_, fields, indent + 1)
        out += f"{pad}}}\n"
        out += f"{pad}_break{t}: ;\n"
        if else_body:
            out += f"{pad}if (_else{t}) {{\n"
            out += "".join(self.gen_stmt(x, locals_, fields, indent + 1)
                           for x in else_body)
            out += f"{pad}}}\n"
            out += f"{pad}}}\n"
        return out

    def _gen_try(self, s, locals_, fields, indent):
        pad = "    " * indent
        body, catch_name, catch_body = s[1], s[2], s[3]
        finally_body = s[4]
        else_body = s[5] if len(s) > 5 else []
        has_catch = s[6] if len(s) > 6 else bool(catch_body or catch_name)
        self.temp += 1
        t = self.temp
        out = f"{pad}{{\n"
        out += f"{pad}    SydraHandler _h{t};\n"
        out += f"{pad}    _h{t}.prev = sydra_handler;\n"
        out += f"{pad}    _h{t}.depth = sydra_depth;\n"
        out += f"{pad}    _h{t}.error = v_null();\n"
        out += f"{pad}    int _ok{t} = 0;\n"
        out += f"{pad}    sydra_handler = &_h{t};\n"
        out += f"{pad}    if (setjmp(_h{t}.buf) == 0) {{\n"
        entry = {"handler": f"&_h{t}", "finally_body": finally_body,
                 "breakables": len(self.breakables)}
        self.try_stack.append(entry)
        out += "".join(self.gen_stmt(x, locals_, fields, indent + 2)
                       for x in body)
        self.try_stack.pop()
        out += f"{pad}        _ok{t} = 1;\n"
        out += f"{pad}        sydra_handler = _h{t}.prev;\n"
        out += f"{pad}    }} else {{\n"
        out += f"{pad}        sydra_handler = _h{t}.prev;\n"
        out += f"{pad}        sydra_depth = _h{t}.depth;\n"
        if has_catch:
            if catch_name:
                target = f"v_{catch_name}" if locals_ else f"g_{catch_name}"
                out += f"{pad}        {target} = _h{t}.error;\n"
            out += f"{pad}        sydra_current_error = _h{t}.error;\n"
            self.catch_depth += 1
            # inner try-finally so finally runs even if catch throws
            inner = ("try", catch_body, None, [], finally_body, [], False)
            out += self.gen_stmt(inner, locals_, fields, indent + 2)
            self.catch_depth -= 1
        else:
            # finally-only: run finally, then rethrow
            entry2 = {"handler": None, "finally_body": [],
                      "breakables": len(self.breakables)}
            self.try_stack.append(entry2)
            out += "".join(self.gen_stmt(x, locals_, fields, indent + 2)
                           for x in finally_body)
            self.try_stack.pop()
            out += f"{pad}        (void)sydra_throw_value(_h{t}.error);\n"
        out += f"{pad}    }}\n"
        if else_body:
            out += f"{pad}    if (_ok{t}) {{\n"
            inner = ("try", else_body, None, [], finally_body, [], False)
            out += self.gen_stmt(inner, locals_, fields, indent + 2)
            out += f"{pad}    }}\n"
        elif finally_body and has_catch:
            # normal path only: catch path ran finally via inner try
            out += f"{pad}    if (_ok{t}) {{\n"
            out += "".join(self.gen_stmt(x, locals_, fields, indent + 2)
                           for x in finally_body)
            out += f"{pad}    }}\n"
        elif finally_body and not has_catch:
            # normal path finally (error path already ran it above)
            out += f"{pad}    if (_ok{t}) {{\n"
            out += "".join(self.gen_stmt(x, locals_, fields, indent + 2)
                           for x in finally_body)
            out += f"{pad}    }}\n"
        out += f"{pad}}}\n"
        return out

    def _gen_switch(self, s, locals_, fields, indent):
        pad = "    " * indent
        self.temp += 1
        t = self.temp
        out = f"{pad}{{\n"
        out += (f"{pad}    Value _sw{t} = "
                f"{self.gen_expr(s[1], locals_, fields)};\n")
        out += f"{pad}    do {{\n"
        self.breakables.append({
            "kind": "switch", "break_label": f"_break{t}",
            "continue_label": None, "else_flag": None})
        first = True
        default_body = None
        for exprs, body in s[2]:
            if exprs is None:
                default_body = body
                continue
            cond = " || ".join(
                f"sydra_truthy(sydra_values_equal(_sw{t}, "
                f"{self.gen_expr(e, locals_, fields)}))"
                for e in exprs)
            out += f"{pad}        {'if' if first else 'else if'} ({cond}) {{\n"
            first = False
            out += "".join(self.gen_stmt(x, locals_, fields, indent + 3)
                           for x in body)
            out += f"{pad}        }}\n"
        if default_body is not None:
            if first:
                out += "".join(self.gen_stmt(x, locals_, fields, indent + 2)
                               for x in default_body)
            else:
                out += f"{pad}        else {{\n"
                out += "".join(self.gen_stmt(x, locals_, fields, indent + 3)
                               for x in default_body)
                out += f"{pad}        }}\n"
        self.breakables.pop()
        out += f"{pad}    }} while (0);\n"
        out += f"{pad}    _break{t}: ;\n"
        out += f"{pad}}}\n"
        return out

    def _gen_destructure(self, pattern, init_c, locals_, fields, indent):
        pad = "    " * indent
        self.temp += 1
        t = self.temp
        out = f"{pad}{{\n{pad}    Value _dt{t} = {init_c};\n"
        if pattern[0] == "listpat":
            items, rest = pattern[1], pattern[2]
            out += f"{pad}    _dt{t} = sydra_iterable_list(_dt{t});\n"
            for i, (name, default) in enumerate(items):
                target = self._target_for(name, locals_, fields)
                if default is not None:
                    self.temp += 1
                    dt = self.temp
                    out += (f"{pad}    {{ Value _dv{dt} = sydra_index_soft"
                            f"(_dt{t}, v_int({i})); {target} = "
                            f"_dv{dt}.type == V_MISSING ? "
                            f"({self.gen_expr(default, locals_, fields)}) "
                            f": _dv{dt}; }}\n")
                else:
                    out += (f"{pad}    {{ Value _dv{t}_{i} = sydra_index_soft"
                            f"(_dt{t}, v_int({i})); {target} = "
                            f"_dv{t}_{i}.type == V_MISSING ? v_null() "
                            f": _dv{t}_{i}; }}\n")
            if rest:
                target = self._target_for(rest, locals_, fields)
                out += (f"{pad}    {target} = sydra_slice(_dt{t}, "
                        f"v_int({len(items)}), v_null(), v_null());\n")
        else:
            items, rest = pattern[1], pattern[2]
            for key, name, default in items:
                target = self._target_for(name, locals_, fields)
                self.temp += 1
                dt = self.temp
                fallback = self.gen_expr(default, locals_, fields) \
                    if default is not None else "v_null()"
                out += (f"{pad}    {{ Value _dv{dt} = sydra_member_soft"
                        f'(_dt{t}, "{key}"); {target} = '
                        f"_dv{dt}.type == V_MISSING ? ({fallback}) "
                        f": _dv{dt}; }}\n")
            if rest:
                target = self._target_for(rest, locals_, fields)
                keys = ", ".join(f'"{k}"' for k, _n, _d in items) or '""'
                out += (f"{pad}    {target} = sydra_dict_rest(_dt{t}, "
                        f"{len(items)}, (const char*[]){{{keys}}});\n")
        out += f"{pad}}}\n"
        return out

    def _balanced(self, exprs, combiner):
        while len(exprs) > 1:
            nxt = []
            for i in range(0, len(exprs) - 1, 2):
                nxt.append(f"{combiner}({exprs[i]}, {exprs[i + 1]})")
            if len(exprs) % 2:
                nxt.append(exprs[-1])
            exprs = nxt
        return exprs[0]

    def _need_args(self, name, args, lo, hi):
        if not lo <= len(args) <= hi:
            want = str(lo) if lo == hi else f"{lo}-{hi}"
            raise CompileError(f"{name}() needs {want} argument(s), got {len(args)}")

    def _has_spread(self, args, argnames):
        return any(isinstance(a, tuple) and a and a[0] == "spread"
                   for a in args)

    def gen_args_list(self, args, argnames, locals_, fields):
        # build a C list value from positional/spread arguments
        self.temp += 1
        t = self.temp
        parts = [f"Value _al{t} = v_list_new();"]
        for i, a in enumerate(args):
            name = argnames[i] if argnames and i < len(argnames) else None
            if name is not None:
                raise CompileError(
                    "named arguments cannot be combined with spread "
                    "arguments in compiled mode")
            if isinstance(a, tuple) and a and a[0] == "spread":
                self.temp += 1
                st = self.temp
                parts.append(
                    f"Value _sp{st} = sydra_iterable_list("
                    f"{self.gen_expr(a[1], locals_, fields)});")
                parts.append(
                    f"for (int _si{st} = 0; _si{st} < _sp{st}.list->len; "
                    f"_si{st}++) list_push(_al{t}, _sp{st}.list->items[_si{st}]);")
            else:
                parts.append(
                    f"list_push(_al{t}, {self.gen_expr(a, locals_, fields)});")
        parts.append(f"_al{t};")
        return "({ " + " ".join(parts) + " })"

    def gen_args(self, args, locals_, fields, argnames=None, params=None,
                 named_only=None, kwargs=None):
        # Returns "argc, argv" C text. When params are known, arguments are
        # reordered into parameter slots (missing = v_missing(), filled by
        # defaults in the callee); extra positionals follow for rest.
        if len(args) > 512:
            raise CompileError("too many arguments in one call for compiled mode (max 512)")
        argnames = argnames or [None] * len(args)
        if params is None:
            if any(n is not None for n in argnames):
                raise CompileError(
                    "named arguments need a known function/method in "
                    "compiled mode")
            if not args:
                return "0, (Value*)0"
            inner = ", ".join(self.gen_expr(a, locals_, fields) for a in args)
            return f"{len(args)}, (Value[]){{{inner}}}"
        named_only = named_only or []
        positional_params = [p for p in params if p not in named_only]
        slots = {}
        extra = []
        pos_index = 0
        named_values = {}
        for i, a in enumerate(args):
            name = argnames[i] if i < len(argnames) else None
            if name == "**":
                if not kwargs:
                    raise CompileError(
                        "** arguments need a **kwargs parameter in "
                        "compiled mode")
                value = self.gen_expr(a, locals_, fields)
                # merge **dict into kwargs slot at runtime
                named_values.setdefault("__kwspread__", []).append(value)
            elif name is not None:
                if name in slots:
                    raise CompileError(
                        f"multiple values for argument '{name}'")
                if name in params:
                    slots[name] = self.gen_expr(a, locals_, fields)
                elif kwargs:
                    named_values[name] = self.gen_expr(a, locals_, fields)
                else:
                    slots[name] = (f"sydra_die_expr(\"unknown named "
                                   f"argument '{name}'\")")
                    # keep the die expression in an extra slot so it runs
                    extra.append(slots.pop(name))
            else:
                if pos_index < len(positional_params):
                    pname = positional_params[pos_index]
                    if pname in slots:
                        raise CompileError(
                            f"multiple values for argument '{pname}'")
                    slots[pname] = self.gen_expr(a, locals_, fields)
                    pos_index += 1
                else:
                    extra.append(self.gen_expr(a, locals_, fields))
        ordered = [slots.get(p, "v_missing()") for p in params]
        if kwargs:
            if named_values:
                self.temp += 1
                t = self.temp
                parts = [f"Value _kw{t} = v_dict_new();"]
                for key, value in named_values.items():
                    if key == "__kwspread__":
                        for spread_c in value:
                            parts.append(
                                f"_kw{t} = sydra_dict_merge(_kw{t}, "
                                f"sydra_dict_copy({spread_c}));")
                    else:
                        parts.append(f'dict_set(_kw{t}, "{key}", {value});')
                parts.append(f"_kw{t};")
                ordered.append("({ " + " ".join(parts) + " })")
            else:
                ordered.append("v_missing()")
        ordered.extend(extra)
        if not ordered:
            return "0, (Value*)0"
        inner = ", ".join(ordered)
        return f"{len(ordered)}, (Value[]){{{inner}}}"
    def gen_expr(self, node, locals_, fields):
        self.expr_depth = getattr(self, "expr_depth", 0) + 1
        try:
            if self.expr_depth > 256:
                raise CompileError("expression nested too deeply for compiled mode "
                                   "(max 256); split it into variables")
            return self._gen_expr(node, locals_, fields)
        finally:
            self.expr_depth -= 1

    def _gen_chain(self, base_c, segments, locals_, fields):
        if not segments:
            return base_c
        seg = segments[0]
        self.temp += 1
        t = self.temp
        if seg[0] == "member":
            next_c = self._gen_member_c(f"_ch{t}", seg[1], locals_, fields)
        elif seg[0] == "mcall":
            next_c = self._gen_mcall_c(f"_ch{t}", seg[1], seg[2], seg[3],
                                       locals_, fields)
        elif seg[0] == "index":
            next_c = (f"sydra_index(_ch{t}, "
                      f"{self.gen_expr(seg[1], locals_, fields)})")
        elif seg[0] == "slice":
            next_c = self._gen_slice_c(f"_ch{t}", seg[1], seg[2], seg[3],
                                       locals_, fields)
        elif seg[0] == "call":
            if self._has_spread(seg[1], seg[2]):
                next_c = (f"sydra_call_list(_ch{t}, "
                          f"{self.gen_args_list(seg[1], seg[2], locals_, fields)})")
            else:
                next_c = (f"sydra_call_value(_ch{t}, "
                          f"{self.gen_args(seg[1], locals_, fields, seg[2])})")
        else:
            raise CompileError(f"chain segment '{seg[0]}' not supported")
        rest = self._gen_chain(next_c, segments[1:], locals_, fields) \
            if len(segments) > 1 else next_c
        if seg[-1]:  # optional ?. segment: null short-circuits the chain
            return (f"({{ Value _ch{t} = {base_c}; "
                    f"_ch{t}.type == V_NULL ? v_null() : ({rest}); }})")
        return f"({{ Value _ch{t} = {base_c}; {rest}; }})"

    def _gen_slice_c(self, obj_c, start, stop, step, locals_, fields):
        def part(node):
            return self.gen_expr(node, locals_, fields) \
                if node is not None else "v_null()"
        return (f"sydra_slice({obj_c}, {part(start)}, {part(stop)}, "
                f"{part(step)})")

    def _gen_member_c(self, obj_c, name, locals_, fields):
        return f'sydra_member({obj_c}, "{name}")'

    def _gen_mcall_c(self, obj_c, name, args, argnames, locals_, fields):
        if self._has_spread(args, argnames):
            if any(n is not None for n in (argnames or [])):
                raise CompileError(
                    "named arguments cannot be combined with spread "
                    "arguments in compiled mode")
            return (f'sydra_mcall_list({obj_c}, "{name}", '
                    f"{self.gen_args_list(args, argnames, locals_, fields)})")
        if argnames and any(n is not None for n in argnames):
            method = self._find_method_anywhere(name)
            if method is None or method == "ambiguous":
                raise CompileError(
                    f"named arguments for method '{name}' are not supported "
                    f"in compiled mode (ambiguous or unknown method)")
            return (f'sydra_method({obj_c}, "{name}", '
                    f"{self.gen_args(args, locals_, fields, argnames, params=method[2], named_only=method[7] if len(method) > 7 else [], kwargs=method[9] if len(method) > 9 else None)})")
        return (f'sydra_method({obj_c}, "{name}", '
                f"{self.gen_args(args, locals_, fields, argnames)})")

    def _gen_comprehension(self, node, locals_, fields):
        is_dict = node[0] == "dictcomp"
        clauses = node[3] if is_dict else node[2]
        self.temp += 1
        t = self.temp
        comp_locals = set(locals_)
        decls = []
        comp_map = {}
        for var, _iterable, _cond in clauses:
            names = self._pattern_names(var) if isinstance(var, tuple) \
                else [var]
            for name in names:
                comp_locals.add(name)
                if name not in comp_map:
                    comp_map[name] = f"_cv{t}_{name}"
                    decls.append(f"Value _cv{t}_{name} = v_null();")
        out_init = "v_dict_new()" if is_dict else "v_list_new()"

        def walk(index):
            if index == len(clauses):
                if is_dict:
                    return (f"(void)sydra_dict_set_value(_co{t}, "
                            f"{self.gen_expr(node[1], comp_locals, fields)}, "
                            f"{self.gen_expr(node[2], comp_locals, fields)});")
                return (f"list_push(_co{t}, "
                        f"{self.gen_expr(node[1], comp_locals, fields)});")
            var, iterable, cond = clauses[index]
            self.temp += 1
            it = self.temp
            inner = walk(index + 1)
            if cond is not None:
                inner = (f"if (sydra_truthy("
                         f"{self.gen_expr(cond, comp_locals, fields)})) "
                         f"{{ {inner} }}")
            if isinstance(var, tuple):
                assign = self._gen_destructure(
                    var, f"_ci{it}.list->items[_cj{it}]",
                    comp_locals, fields, 0).strip()
            else:
                assign = f"_cv{t}_{var} = _ci{it}.list->items[_cj{it}];"
            return (f"{{ Value _ci{it} = sydra_iterable_list("
                    f"{self.gen_expr(iterable, comp_locals, fields)}); "
                    f"for (int _cj{it} = 0; _cj{it} < _ci{it}.list->len; "
                    f"_cj{it}++) {{ {assign} {inner} }} }}")

        self._comp_maps.append(comp_map)
        try:
            body = walk(0)
        finally:
            self._comp_maps.pop()
        return (f"({{ Value _co{t} = {out_init}; "
                + " ".join(decls) + f" {body} _co{t}; }})")

    def _gen_expr(self, node, locals_, fields):
        k = node[0]
        if k == "num":
            if isinstance(node[1], int):
                if not (-9223372036854775808 <= node[1] <= 9223372036854775807):
                    raise CompileError(f"integer literal {node[1]} is too large for compiled mode (64-bit)")
                return f"v_int({node[1]}LL)"
            if math.isinf(node[1]):
                return "v_double(INFINITY)" if node[1] > 0 else "v_double(-INFINITY)"
            if math.isnan(node[1]):
                return "v_double(NAN)"
            return f"v_double({node[1]!r})"
        if k == "bool":
            return f"v_bool({1 if node[1] else 0})"
        if k == "null":
            return "v_null()"
        if k == "str":
            return self.gen_template(node[1], locals_, fields)
        if k == "fformat":
            spec, conv = node[2], node[3]
            m = re.fullmatch(r"\.(\d+)f", spec or "")
            if conv or not m:
                raise CompileError(
                    "f-string " + (("conversion !" + conv) if conv else
                                   ("format spec " + repr(spec))) +
                    " is interpreter-only in compiled mode (only .Nf is supported)")
            return (f"sydra_format_fixed({self.gen_expr(node[1], locals_, fields)}, "
                    f"{int(m.group(1))})")
        if k == "template":
            pieces = []
            for part in node[1]:
                if isinstance(part, str):
                    if part:
                        if "\0" in decode_escapes(part):
                            raise CompileError(
                                "embedded null characters in string literals "
                                "are not supported in compiled mode")
                        pieces.append(
                            f'v_string("{c_escape(decode_escapes(part))}")')
                else:
                    pieces.append(
                        f"v_string(sydra_to_string("
                        f"{self.gen_expr(part, locals_, fields)}))")
            if not pieces:
                return 'v_string("")'
            if len(pieces) > 512:
                raise CompileError("template string with too many parts for compiled mode (max 512)")
            return self._balanced(pieces, "sydra_add")
        if k == "lambda":
            free = set()
            def _free(n, bound):
                if isinstance(n, tuple):
                    if n and n[0] == "var" and n[1] not in bound:
                        free.add(n[1])
                    if n and n[0] == "lambda":
                        for x in n[2]:
                            _free(x, bound | set(n[1]))
                        return
                    for x in n[1:]:
                        _free(x, bound)
                elif isinstance(n, list):
                    for x in n:
                        _free(x, bound)
            for st in node[2]:
                _free(st, set(node[1]) | _local_names(node[2]))
            captured = free & (set(locals_) | set(fields or []))
            if captured:
                raise CompileError(
                    f"lambda capturing local variable(s) {sorted(captured)} is not "
                    f"supported in compiled mode (interpreted mode only)")
            return f"v_function((void*)fn_{node[3]})"
        if k == "ternary":
            return (f"(sydra_truthy({self.gen_expr(node[1], locals_, fields)}) ? "
                    f"{self.gen_expr(node[2], locals_, fields)} : "
                    f"{self.gen_expr(node[3], locals_, fields)})")
        if k in ("coalesce", "orvalue", "andvalue"):
            self.temp += 1
            t = self.temp
            if k == "coalesce":
                cond = f"_c{t}.type != V_NULL"
                yes, no = f"_c{t}", self.gen_expr(node[2], locals_, fields)
            elif k == "orvalue":
                cond = f"sydra_truthy(_c{t})"
                yes, no = f"_c{t}", self.gen_expr(node[2], locals_, fields)
            else:
                cond = f"sydra_truthy(_c{t})"
                yes, no = self.gen_expr(node[2], locals_, fields), f"_c{t}"
            return (f"({{ Value _c{t} = {self.gen_expr(node[1], locals_, fields)}; "
                    f"{cond} ? ({yes}) : ({no}); }})")
        if k == "var":
            if node[1] in self.functions and node[1] not in locals_ \
                    and node[1] not in self.globals:
                return f"v_function((void*)fn_{node[1]})"
            if node[1] == "super" and fields is not None:
                return "self"
            return self.resolve_name(node[1], locals_, fields)
        if k == "list":
            if len(node[1]) > 512:
                raise CompileError("list literal too large for compiled mode (max 512 items); "
                                   "build it with append() in a loop or range()")
            if not node[1]:
                return "v_list_new()"
            chunks, plain = [], []
            def flush_plain():
                if plain:
                    items = ", ".join(plain)
                    chunks.append(
                        f"sydra_list_of({len(plain)}, (Value[]){{{items}}})")
                    plain.clear()
            for item in node[1]:
                if isinstance(item, tuple) and item and item[0] == "spread":
                    flush_plain()
                    chunks.append(
                        f"sydra_iterable_list("
                        f"{self.gen_expr(item[1], locals_, fields)})")
                else:
                    plain.append(self.gen_expr(item, locals_, fields))
                    if len(plain) >= 256:
                        flush_plain()
            flush_plain()
            if len(chunks) == 1 and node[1] and \
                    isinstance(node[1][0], tuple) and node[1][0][0] == "spread":
                return f"sydra_list_copy({chunks[0]})"
            return self._balanced(chunks, "sydra_add")
        if k == "dict":
            if len(node[1]) > 512:
                raise CompileError("dict literal too large for compiled mode (max 512 entries); "
                                   "build it with d[key] = value in a loop")
            if not node[1]:
                return "v_dict_new()"
            def is_plain_key(kn):
                return kn is not None and kn[0] == "str" and \
                    not re.search(r"(?<!\\)\$\{", kn[1])
            if any(kn is None or not is_plain_key(kn) for kn, _ in node[1]):
                # spread / dynamic key: build sequentially so later
                # entries overwrite earlier ones in source order
                self.temp += 1
                t = self.temp
                parts = [f"Value _d{t} = v_dict_new();"]
                for kn, vn in node[1]:
                    value = self.gen_expr(vn, locals_, fields)
                    if kn is None:
                        parts.append(
                            f"_d{t} = sydra_dict_merge(_d{t}, "
                            f"sydra_dict_copy({value}));")
                    elif is_plain_key(kn):
                        if "\0" in decode_escapes(kn[1]):
                            raise CompileError("dict keys with embedded null characters are not supported in compiled mode")
                        parts.append(
                            f"(void)sydra_dict_set_value(_d{t}, "
                            f"v_string(\"{c_escape(decode_escapes(kn[1]))}\"), "
                            f"{value});")
                    else:
                        key = self.gen_expr(kn, locals_, fields)
                        parts.append(
                            f"(void)sydra_dict_set_value(_d{t}, {key}, "
                            f"{value});")
                parts.append(f"_d{t};")
                return "({ " + " ".join(parts) + " })"
            chunks, plain_keys, plain_vals = [], [], []
            def flush_plain():
                if plain_keys:
                    keys = ", ".join(plain_keys)
                    vals = ", ".join(plain_vals)
                    chunks.append(
                        f"sydra_dict_of({len(plain_keys)}, "
                        f"(const char*[]){{{keys}}}, (Value[]){{{vals}}})")
                    plain_keys.clear(); plain_vals.clear()
            for kn, vn in node[1]:
                if "\0" in decode_escapes(kn[1]):
                    raise CompileError("dict keys with embedded null characters are not supported in compiled mode")
                plain_keys.append(f'"{c_escape(decode_escapes(kn[1]))}"')
                plain_vals.append(self.gen_expr(vn, locals_, fields))
                if len(plain_keys) >= 256:
                    flush_plain()
            flush_plain()
            return self._balanced(chunks, "sydra_dict_merge")
        if k == "unique":
            return f"sydra_list_unique({self.gen_expr(node[1], locals_, fields)})"
        if k in ("listcomp", "dictcomp"):
            return self._gen_comprehension(node, locals_, fields)
        if k == "slice":
            return self._gen_slice_c(
                self.gen_expr(node[1], locals_, fields),
                node[2], node[3], node[4], locals_, fields)
        if k == "rangeexpr":
            return (f"sydra_range_expr({self.gen_expr(node[1], locals_, fields)}, "
                    f"{self.gen_expr(node[2], locals_, fields)}, "
                    f"{1 if node[3] else 0})")
        if k == "index":
            return (f"sydra_index({self.gen_expr(node[1], locals_, fields)}, "
                    f"{self.gen_expr(node[2], locals_, fields)})")
        if k == "chain":
            return self._gen_chain(
                self.gen_expr(node[1], locals_, fields), node[2],
                locals_, fields)
        if k == "member":
            obj = node[1]
            if obj[0] == "var" and obj[1] not in locals_ and \
                    obj[1] not in self.globals:
                if obj[1] in self.classes:
                    _g, _se, statics, _c = self._class_tables(
                        self.classes[obj[1]])
                    if node[2] in statics:
                        skind = statics[node[2]][0]
                        if skind == "field":
                            return f"stat_{obj[1]}_{node[2]}"
                        if skind == "getter":
                            return (f"meth_{obj[1]}___get_{node[2]}"
                                    f"(v_null(), 0, (Value*)0)")
                        raise CompileError(
                            f"static method {obj[1]}.{node[2]} must be called")
                    raise CompileError(
                        f"class {obj[1]} has no static member '{node[2]}'")
                if obj[1] == "Math" and node[2] in ("PI", "E"):
                    return "v_double(3.141592653589793)" if node[2] == "PI" \
                        else "v_double(2.718281828459045)"
                if obj[1] in ("Math", "JSON", "Object", "Array", "String",
                              "console"):
                    raise CompileError(
                        f"{obj[1]}.{node[2]} must be called in compiled mode")
            if obj == ("var", "super"):
                if not self.current_parent:
                    raise CompileError("super used in a class with no parent")
                if self.current_class in self.mi_classes:
                    return (f"sydra_super_member(self, "
                            f"&cls_{self.current_class}, \"{node[2]}\")")
                # search after the defining class in its MRO
                search = self.mros[self.current_class][1:]
                for cname in search:
                    getters, _se, _st, _c = self._class_tables(
                        self.classes[cname])
                    if node[2] in getters:
                        return f"meth_{cname}_{node[2]}(self, 0, (Value*)0)"
                parent_fields = self.resolved[self.current_class][0]
                if node[2] in parent_fields:
                    return f'(*sydra_field_ptr(self, "{node[2]}"))'
                defining = self._defining_class(
                    self.current_parent, node[2])
                return f"meth_{defining}_{node[2]}(self, 0, (Value*)0)"
            return self._gen_member_c(
                self.gen_expr(obj, locals_, fields), node[2],
                locals_, fields)
        if k == "mcall":
            return self._gen_mcall(node, locals_, fields)
        if k == "callvalue":
            fn_c = self.gen_expr(node[1], locals_, fields)
            args, argnames = node[2], node[3] if len(node) > 3 else None
            if self._has_spread(args, argnames):
                if any(n is not None for n in (argnames or [])):
                    raise CompileError(
                        "named arguments cannot be combined with spread "
                        "arguments in compiled mode")
                return (f"sydra_call_list({fn_c}, "
                        f"{self.gen_args_list(args, argnames, locals_, fields)})")
            return (f"sydra_call_value({fn_c}, "
                    f"{self.gen_args(args, locals_, fields, argnames)})")
        if k == "incdec":
            target = self._target_for(node[1], locals_, fields)
            if self._is_const(node[1], locals_):
                flag = self._const_flag(node[1], locals_)
                if not flag:
                    return (f"sydra_throw_value(v_string(\"cannot reassign "
                            f"const '{node[1]}'\"))")
                self.temp += 1
                t = self.temp
                delta = "v_int(1)" if node[2] > 0 else "v_int(-1)"
                result = target if node[3] else f"_old{t}"
                return (f"({{ if ({flag}) sydra_throw_value(v_string("
                        f"\"cannot reassign const '{node[1]}'\")); "
                        f"Value _old{t} = {target}; "
                        f"{target} = sydra_add({target}, {delta}); "
                        f"{flag} = 1; {result}; }})")
            self.temp += 1
            t = self.temp
            delta = "v_int(1)" if node[2] > 0 else "v_int(-1)"
            result = target if node[3] else f"_old{t}"
            return (f"({{ Value _old{t} = {target}; "
                    f"{target} = sydra_add({target}, {delta}); {result}; }})")
        if k == "await":
            raise CompileError("async/await is not supported in compiled mode (interpreted mode only)")
        if k == "not":
            return f"v_bool(!sydra_truthy({self.gen_expr(node[1], locals_, fields)}))"
        if k == "bitnot":
            return f"sydra_bitnot({self.gen_expr(node[1], locals_, fields)})"
        if k == "istype":
            base = (f"sydra_isinstance({self.gen_expr(node[1], locals_, fields)}, "
                    f'"{node[2]}")')
            return f"v_bool(!sydra_truthy({base}))" if node[3] else base
        if k == "bin":
            return self._gen_bin(node, locals_, fields)
        if k == "call":
            return self._gen_call(node, locals_, fields)
        raise CompileError(f"expression '{k}' is not supported in compiled mode")

    def _gen_bin(self, node, locals_, fields):
        op = node[1]
        if op in ("&&", "||"):
            # short-circuit: right side only evaluated when needed
            left = self.gen_expr(node[2], locals_, fields)
            right = self.gen_expr(node[3], locals_, fields)
            if op == "&&":
                return (f"(sydra_truthy({left}) ? "
                        f"v_bool(sydra_truthy({right})) : v_bool(0))")
            return (f"(sydra_truthy({left}) ? v_bool(1) : "
                    f"v_bool(sydra_truthy({right})))")
        left = self.gen_expr(node[2], locals_, fields)
        right = self.gen_expr(node[3], locals_, fields)
        if op == "in":
            return f"sydra_contains({right}, {left})"
        if op in ("&", "|", "^", "<<", ">>"):
            code = {"&": "OP_BAND", "|": "OP_BOR", "^": "OP_BXOR",
                    "<<": "OP_SHL", ">>": "OP_SHR"}[op]
            return f"sydra_bitop({code}, {left}, {right})"
        _opcodes = {"+": 0, "-": 1, "*": 2, "/": 3, "%": 4, "**": 5,
                    ">": 6, "<": 7, ">=": 8, "<=": 9, "==": 10, "!=": 11}
        if op in _opcodes:
            return f"sydra_binop_fast({_opcodes[op]}, {left}, {right})"
        raise CompileError(f"operator '{op}' is not supported in compiled mode")
    def _gen_mcall(self, node, locals_, fields):
        obj, name, args = node[1], node[2], node[3]
        argnames = node[4] if len(node) > 4 else None
        spread = self._has_spread(args, argnames)
        if obj[0] == "var" and obj[1] not in locals_ and \
                obj[1] not in self.globals:
            base = obj[1]
            if base == "console" and name in ("log", "error", "warn"):
                if spread:
                    return (f"sydra_print_list("
                            f"{self.gen_args_list(args, argnames, locals_, fields)})")
                return f"sydra_print({self.gen_args(args, locals_, fields, argnames)})"
            if base == "Math":
                return self._gen_math_call(name, args, argnames,
                                           locals_, fields)
            if base == "JSON":
                self._need_args(name, args, 1, 1)
                arg_c = self.gen_expr(args[0], locals_, fields)
                if name == "stringify":
                    return f"sydra_json_stringify({arg_c})"
                if name == "parse":
                    return f"sydra_json_parse({arg_c})"
                raise CompileError(f"JSON.{name} is not supported in compiled mode")
            if base == "Object":
                if name in ("keys", "values", "entries"):
                    self._need_args(name, args, 1, 1)
                    return (f'sydra_method({self.gen_expr(args[0], locals_, fields)}, '
                            f'"{name}", 0, (Value*)0)')
                if name == "assign":
                    if not args:
                        raise CompileError("Object.assign needs a target")
                    self.temp += 1
                    t = self.temp
                    parts = [f"Value _oa{t} = {self.gen_expr(args[0], locals_, fields)};"]
                    for a in args[1:]:
                        parts.append(
                            f"(void)sydra_method(_oa{t}, \"update\", 1, "
                            f"(Value[]){{{self.gen_expr(a, locals_, fields)}}});")
                    parts.append(f"_oa{t};")
                    return "({ " + " ".join(parts) + " })"
                if name == "freeze":
                    self._need_args(name, args, 1, 1)
                    return self.gen_expr(args[0], locals_, fields)
                raise CompileError(f"Object.{name} is not supported in compiled mode")
            if base == "Array" and name == "isArray":
                self._need_args(name, args, 1, 1)
                self.temp += 1
                t = self.temp
                return (f"({{ Value _ia{t} = {self.gen_expr(args[0], locals_, fields)}; "
                        f"v_bool(_ia{t}.type == V_LIST); }})")
            if base == "String" and name == "fromCharCode":
                return (f"sydra_from_char_code("
                        f"{self.gen_args(args, locals_, fields, argnames)})")
            if base in self.classes:
                _g, _se, statics, _c = self._class_tables(self.classes[base])
                if name in statics and statics[name][0] == "method":
                    method = statics[name][1]
                    if spread:
                        return (f"sydra_call_list(v_function((void*)"
                                f"meth_{base}_{name}), "
                                f"{self.gen_args_list(args, argnames, locals_, fields)})")
                    return (f"meth_{base}_{name}(v_null(), "
                            f"{self.gen_args(args, locals_, fields, argnames, params=method[2], named_only=method[7] if len(method) > 7 else [], kwargs=method[9] if len(method) > 9 else None)})")
                raise CompileError(
                    f"class {base} has no static method '{name}'")
        if obj == ("var", "super"):
            if not self.current_parent:
                raise CompileError("super used in a class with no parent")
            parent = self.current_parent
            method = self._method_node(parent, name)
            if self.current_class in self.mi_classes:
                # cooperative: next definition after this class in the
                # instance's MRO, decided at run time
                if spread:
                    return (f"sydra_super_call_list(self, "
                            f"&cls_{self.current_class}, \"{name}\", "
                            f"{self.gen_args_list(args, argnames, locals_, fields)})")
                return (f"sydra_super_call(self, &cls_{self.current_class}, "
                        f"\"{name}\", "
                        f"{self.gen_args(args, locals_, fields, argnames, params=method[2] if method else None, named_only=method[7] if method and len(method) > 7 else [], kwargs=method[9] if method and len(method) > 9 else None)})")
            defining = self._defining_class(parent, name)
            if spread:
                return (f"sydra_mcall_list(self, \"{name}\", "
                        f"{self.gen_args_list(args, argnames, locals_, fields)})")
            return (f"meth_{defining}_{name}(self, "
                    f"{self.gen_args(args, locals_, fields, argnames, params=method[2] if method else None, named_only=method[7] if method and len(method) > 7 else [], kwargs=method[9] if method and len(method) > 9 else None)})")
        return self._gen_mcall_c(
            self.gen_expr(obj, locals_, fields), name, args, argnames,
            locals_, fields)

    def _gen_math_call(self, name, args, argnames, locals_, fields):
        if argnames and any(n is not None for n in argnames):
            raise CompileError("named arguments for Math methods are not supported in compiled mode")
        arg_exprs = [self.gen_expr(a, locals_, fields) for a in args]
        if name in ("sqrt", "exp"):
            self._need_args(name, args, 1, 1)
            return f"sydra_{name}({arg_exprs[0]})"
        math1 = {"sin": 0, "cos": 1, "tan": 2, "asin": 3, "acos": 4,
                 "atan": 5, "log": 6, "log10": 7, "log2": 8}
        if name in math1:
            self._need_args(name, args, 1, 1)
            return f"sydra_math1({math1[name]}, {arg_exprs[0]})"
        if name in ("floor", "ceil", "round"):
            self._need_args(name, args, 1, 1)
            return f"v_int((long long){name}(as_double({arg_exprs[0]})))"
        if name == "abs":
            self._need_args(name, args, 1, 1)
            self.temp += 1
            t = self.temp
            return (f"({{ Value _ab{t} = {arg_exprs[0]}; "
                    f"_ab{t}.type == V_DOUBLE ? v_double(fabs(_ab{t}.d)) "
                    f": v_int(llabs(_ab{t}.i)); }})")
        if name == "pow":
            self._need_args(name, args, 2, 2)
            return f"sydra_power({arg_exprs[0]}, {arg_exprs[1]})"
        if name in ("min", "max"):
            if not args:
                raise CompileError(f"Math.{name} needs arguments")
            cmpop = "CMP_LT" if name == "min" else "CMP_GT"
            expr = arg_exprs[0]
            for other in arg_exprs[1:]:
                self.temp += 1
                t = self.temp
                expr = (f"({{ Value _mm{t} = {expr}; Value _mn{t} = {other}; "
                        f"sydra_truthy(sydra_compare({cmpop}, _mn{t}, _mm{t}))"
                        f" ? _mn{t} : _mm{t}; }})")
            return expr
        if name == "random":
            return "sydra_random(v_int(0), v_int(1))"
        raise CompileError(f"Math.{name} is not supported in compiled mode")

    def _gen_call(self, node, locals_, fields):
        name, args = node[1], node[2]
        argnames = node[3] if len(node) > 3 else None
        spread = self._has_spread(args, argnames)
        # method of the current class (bare name inside a method)
        if fields is not None and name in getattr(self, "current_methods", set()) \
                and name not in locals_:
            method = self._method_node(self.current_class, name) \
                if self.current_class else None
            if spread:
                return (f'sydra_mcall_list(self, "{name}", '
                        f"{self.gen_args_list(args, argnames, locals_, fields)})")
            return (f'sydra_mcall(self, "{name}", '
                    f"{self.gen_args(args, locals_, fields, argnames, params=method[2] if method else None, named_only=method[7] if method and len(method) > 7 else [], kwargs=method[9] if method and len(method) > 9 else None)})")
        # user function / class shadows builtins
        if name in self.functions and name not in locals_:
            fn = self.functions[name]
            if spread:
                if any(n is not None for n in (argnames or [])):
                    raise CompileError(
                        "named arguments cannot be combined with spread "
                        "arguments in compiled mode")
                return (f"sydra_call_list(v_function((void*)fn_{name}), "
                        f"{self.gen_args_list(args, argnames, locals_, fields)})")
            return (f"fn_{name}({self.gen_args(args, locals_, fields, argnames, params=fn[2], named_only=fn[7] if len(fn) > 7 else [], kwargs=fn[9] if len(fn) > 9 else None)})")
        if name in self.classes and name not in locals_:
            cls = self.classes[name]
            _g, _se, _st, constructor = self._class_tables(cls)
            if constructor is not None:
                params = constructor[2]
                named_only = constructor[7] if len(constructor) > 7 else []
                kwargs = constructor[9] if len(constructor) > 9 else None
            else:
                params = self.resolved[name][0]
                named_only, kwargs = [], None
            if spread:
                if any(n is not None for n in (argnames or [])):
                    raise CompileError(
                        "named arguments cannot be combined with spread "
                        "arguments in compiled mode")
                return (f"make_object_list(&cls_{name}, "
                        f"{self.gen_args_list(args, argnames, locals_, fields)})")
            return (f"make_object(&cls_{name}, "
                    f"{self.gen_args(args, locals_, fields, argnames, params=params, named_only=named_only, kwargs=kwargs)})")
        if name in locals_ or name in self.globals or \
                (fields and name in fields) or \
                (self.current_class and
                 name in self._static_fields(self.current_class)):
            target = self.resolve_name(name, locals_, fields)
            if spread:
                if any(n is not None for n in (argnames or [])):
                    raise CompileError(
                        "named arguments cannot be combined with spread "
                        "arguments in compiled mode")
                return (f"sydra_call_list({target}, "
                        f"{self.gen_args_list(args, argnames, locals_, fields)})")
            return (f"sydra_call_value({target}, "
                    f"{self.gen_args(args, locals_, fields, argnames)})")
        return self._gen_builtin_call(name, args, argnames, locals_, fields)

    def _gen_builtin_call(self, name, args, argnames, locals_, fields):
        if argnames and any(n is not None for n in argnames):
            raise CompileError(
                f"builtin {name}() does not take named arguments")
        spread = self._has_spread(args, argnames)
        if spread and name != "print":
            raise CompileError(
                f"spread arguments to builtin {name}() are not supported "
                f"in compiled mode")
        arg_exprs = [self.gen_expr(a, locals_, fields) for a in args
                     if not (isinstance(a, tuple) and a and a[0] == "spread")]
        if name == "print":
            if spread:
                return (f"sydra_print_list("
                        f"{self.gen_args_list(args, argnames, locals_, fields)})")
            return f"sydra_print({self.gen_args(args, locals_, fields, argnames)})"
        if name == "len":
            self._need_args(name, args, 1, 1)
            self.temp += 1
            t = self.temp
            return (f"({{ Value _ln{t} = {arg_exprs[0]}; "
                    f"_ln{t}.type == V_OBJECT ? "
                    f"sydra_member(_ln{t}, \"length\") : "
                    f"v_int(sydra_len(_ln{t})); }})")
        if name in ("chr", "ord"):
            self._need_args(name, args, 1, 1)
            return f"sydra_{name}({arg_exprs[0]})"
        if name == "append":
            self._need_args(name, args, 2, 2)
            return f"(list_push({arg_exprs[0]}, {arg_exprs[1]}), v_null())"
        if name == "range":
            self._need_args(name, args, 1, 3)
            return f"sydra_range({self.gen_args(args, locals_, fields, argnames)})"
        if name in ("sqrt", "exp"):
            self._need_args(name, args, 1, 1)
            return f"sydra_{name}({arg_exprs[0]})"
        math1 = {"sin": 0, "cos": 1, "tan": 2, "asin": 3, "acos": 4,
                 "atan": 5, "log": 6, "log10": 7, "log2": 8}
        if name in math1:
            if name == "log" and len(args) == 2:
                return (f"v_double(log(as_double({arg_exprs[0]})) / "
                        f"log(as_double({arg_exprs[1]})))")
            self._need_args(name, args, 1, 1)
            return f"sydra_math1({math1[name]}, {arg_exprs[0]})"
        if name == "atan2":
            self._need_args(name, args, 2, 2)
            return (f"v_double(atan2(as_double({arg_exprs[0]}), "
                    f"as_double({arg_exprs[1]})))")
        if name == "time":
            self._need_args(name, args, 0, 0)
            return "v_double((double)time(NULL))"
        if name == "now":
            self._need_args(name, args, 0, 0)
            return "sydra_now_ms()"
        if name == "sleep":
            self._need_args(name, args, 1, 1)
            return f"sydra_sleep_ms({arg_exprs[0]})"
        if name == "random":
            self._need_args(name, args, 0, 2)
            lo = arg_exprs[0] if len(arg_exprs) > 0 else "v_int(0)"
            hi = arg_exprs[1] if len(arg_exprs) > 1 else "v_int(1)"
            return f"sydra_random({lo}, {hi})"
        if name == "randint":
            self._need_args(name, args, 2, 2)
            return f"sydra_randint({arg_exprs[0]}, {arg_exprs[1]})"
        if name == "choice":
            self._need_args(name, args, 1, 1)
            return f"sydra_choice({arg_exprs[0]})"
        if name == "shuffle":
            self._need_args(name, args, 1, 1)
            return f"sydra_shuffle({arg_exprs[0]})"
        if name == "readFile":
            self._need_args(name, args, 1, 1)
            return f"sydra_read_file({arg_exprs[0]})"
        if name == "writeFile":
            self._need_args(name, args, 2, 2)
            return f"sydra_write_file({arg_exprs[0]}, {arg_exprs[1]})"
        if name == "appendFile":
            self._need_args(name, args, 2, 2)
            return f"sydra_append_file({arg_exprs[0]}, {arg_exprs[1]})"
        if name == "fileExists":
            self._need_args(name, args, 1, 1)
            return f"sydra_file_exists({arg_exprs[0]})"
        if name == "server":
            raise CompileError("server() web server is not supported in compiled mode (interpreted mode only)")
        if name in ("delay", "waitAll", "spawn", "Channel"):
            raise CompileError(f"async {name}() is not supported in compiled mode (interpreted mode only)")
        if name in ("Ok", "Err", "Some", "None_", "attempt"):
            raise CompileError(f"{name}() is not supported in compiled mode (interpreted mode only)")
        if name == "reverse":
            self._need_args(name, args, 1, 1)
            return f"sydra_human_reverse({arg_exprs[0]})"
        if name in ("upper", "lower", "trim", "title"):
            self._need_args(name, args, 1, 1)
            mode = {"upper": 0, "lower": 1, "trim": 2, "title": 3}[name]
            return f'sydra_human_text({arg_exprs[0]}, "{name}", {mode})'
        if name == "words":
            self._need_args(name, args, 1, 1)
            return f"sydra_human_words({arg_exprs[0]})"
        if name == "join":
            self._need_args(name, args, 1, 2)
            sep = arg_exprs[1] if len(arg_exprs) > 1 else 'v_string(", ")'
            return f"sydra_human_join({arg_exprs[0]}, {sep})"
        if name in ("average", "mean"):
            self._need_args(name, args, 1, 1)
            return f"sydra_human_average({arg_exprs[0]})"
        if name == "clamp":
            self._need_args(name, args, 3, 3)
            return (f"sydra_human_clamp({arg_exprs[0]}, {arg_exprs[1]}, "
                    f"{arg_exprs[2]})")
        if name in ("first", "last"):
            self._need_args(name, args, 1, 1)
            return (f"sydra_human_first_last({arg_exprs[0]}, "
                    f"{1 if name == 'last' else 0})")
        if name == "isEmpty":
            self._need_args(name, args, 1, 1)
            return f"sydra_human_is_empty({arg_exprs[0]})"
        if name == "typeOf":
            self._need_args(name, args, 1, 1)
            return f"sydra_typeof({arg_exprs[0]})"
        if name in ("toString", "str", "string"):
            if not args:
                return 'v_string("")'
            self._need_args(name, args, 1, 1)
            return f"v_string(sydra_to_string({arg_exprs[0]}))"
        if name in ("toInt", "parseInt", "int"):
            if not args:
                return "v_int(0)"
            self._need_args(name, args, 1, 1)
            return f"sydra_to_int({arg_exprs[0]})"
        if name in ("toDouble", "parseDouble", "float", "double"):
            if not args:
                return "v_double(0)"
            self._need_args(name, args, 1, 1)
            return f"sydra_to_double({arg_exprs[0]})"
        if name == "bool":
            if not args:
                return "v_bool(0)"
            self._need_args(name, args, 1, 1)
            return f"v_bool(sydra_truthy({arg_exprs[0]}))"
        if name == "list":
            if not args:
                return "v_list_new()"
            self._need_args(name, args, 1, 1)
            return f"sydra_iterable_list({arg_exprs[0]})"
        if name in ("dict", "map"):
            if not args:
                return "v_dict_new()"
            self._need_args(name, args, 1, 1)
            return f"sydra_dict_copy({arg_exprs[0]})"
        if name == "abs":
            self._need_args(name, args, 1, 1)
            self.temp += 1
            t = self.temp
            return (f"({{ Value _ab{t} = {arg_exprs[0]}; "
                    f"_ab{t}.type == V_DOUBLE ? v_double(fabs(_ab{t}.d)) "
                    f": v_int(llabs(_ab{t}.i)); }})")
        if name in ("floor", "ceil", "round"):
            self._need_args(name, args, 1, 1)
            return f"v_int((long long){name}(as_double({arg_exprs[0]})))"
        if name == "pow":
            self._need_args(name, args, 2, 2)
            return f"sydra_power({arg_exprs[0]}, {arg_exprs[1]})"
        if name in ("min", "max"):
            if len(args) == 1:
                cmpop = "CMP_LT" if name == "min" else "CMP_GT"
                self.temp += 1; t = self.temp
                return (f"({{ Value _l{t} = sydra_iterable_list({arg_exprs[0]}); "
                        f"if (_l{t}.list->len == 0) "
                        f'sydra_die("{name}() of empty list"); '
                        f"Value _m{t} = _l{t}.list->items[0]; "
                        f"for (int _i{t} = 1; _i{t} < _l{t}.list->len; _i{t}++) "
                        f"if (sydra_truthy(sydra_compare({cmpop}, _l{t}.list->items[_i{t}], _m{t}))) "
                        f"_m{t} = _l{t}.list->items[_i{t}]; _m{t}; }})")
            cmpop = "CMP_LT" if name == "min" else "CMP_GT"
            expr = arg_exprs[0]
            for other in arg_exprs[1:]:
                self.temp += 1
                t = self.temp
                expr = (f"({{ Value _mm{t} = {expr}; Value _mn{t} = {other}; "
                        f"sydra_truthy(sydra_compare({cmpop}, _mn{t}, _mm{t}))"
                        f" ? _mn{t} : _mm{t}; }})")
            return expr
        if name == "sum":
            self._need_args(name, args, 1, 1)
            self.temp += 1; t = self.temp
            return (f"({{ Value _l{t} = sydra_iterable_list({arg_exprs[0]}); "
                    f"Value _s{t} = v_int(0); "
                    f"for (int _i{t} = 0; _i{t} < _l{t}.list->len; _i{t}++) "
                    f"_s{t} = sydra_add(_s{t}, _l{t}.list->items[_i{t}]); _s{t}; }})")
        if name in ("sorted", "reversed"):
            self._need_args(name, args, 1, 1)
            self.temp += 1; t = self.temp
            sort_code = ""
            if name == "sorted":
                sort_code = (f"for (int _i{t} = 1; _i{t} < _o{t}.list->len; _i{t}++) {{ "
                             f"Value _k{t} = _o{t}.list->items[_i{t}]; int _j{t} = _i{t} - 1; "
                             f"while (_j{t} >= 0 && sydra_truthy(sydra_compare(CMP_GT, _o{t}.list->items[_j{t}], _k{t}))) "
                             f"{{ _o{t}.list->items[_j{t} + 1] = _o{t}.list->items[_j{t}]; _j{t}--; }} "
                             f"_o{t}.list->items[_j{t} + 1] = _k{t}; }} ")
            return (f"({{ Value _l{t} = sydra_iterable_list({arg_exprs[0]}); "
                    f"Value _o{t} = v_list_new(); "
                    f"for (int _i{t} = 0; _i{t} < _l{t}.list->len; _i{t}++) "
                    f"list_push(_o{t}, _l{t}.list->items[{'_l' + str(t) + '.list->len - 1 - _i' + str(t) if name == 'reversed' else '_i' + str(t)}]); "
                    f"{sort_code}_o{t}; }})")
        if name == "enumerate":
            self._need_args(name, args, 1, 1)
            return f"sydra_enumerate({arg_exprs[0]})"
        if name == "zip":
            return f"sydra_zip({self.gen_args(args, locals_, fields, argnames)})"
        if name in ("all", "any"):
            self._need_args(name, args, 1, 1)
            return f"sydra_all_any({arg_exprs[0]}, {1 if name == 'all' else 0})"
        if name == "unique":
            self._need_args(name, args, 1, 1)
            return f"sydra_list_unique({arg_exprs[0]})"
        if name in ("map", "filter"):
            self._need_args(name, args, 2, 2)
            return (f"sydra_map_filter({arg_exprs[0]}, {arg_exprs[1]}, "
                    f"{1 if name == 'map' else 0})")
        if name == "isinstance":
            self._need_args(name, args, 2, 2)
            if args[1][0] != "str":
                raise CompileError(
                    "isinstance() type must be a string in compiled mode, "
                    "e.g. isinstance(x, \"int\")")
            return (f"sydra_isinstance({arg_exprs[0]}, "
                    f'"{c_escape(decode_escapes(args[1][1]))}")')
        if name == "input":
            prompt = arg_exprs[0] if arg_exprs else 'v_string("")'
            return f"sydra_input({prompt})"
        raise CompileError(f"call to undefined function '{name}'")

    def gen_template(self, text, locals_, fields):
        if "\0" in decode_escapes(text):
            raise CompileError("embedded null characters in string literals are not "
                               "supported in compiled mode (interpreted mode only)")
        return f'v_string("{c_escape(decode_escapes(text))}")'

def _rename_module_stmts(stmts, defined, prefix, shadow=frozenset()):
    """Rename a module's top-level names to prefix__name inside its own code,
    respecting local shadowing (params, locals, loop vars, class fields)."""
    def rn(name, shadow):
        return prefix + "__" + name if name in defined and name not in shadow else name
    def walk_pattern(pattern, shadow):
        if pattern[0] == "listpat":
            items = [(rn(n, shadow),
                      walk(d, shadow) if d is not None else None)
                     for n, d in pattern[1]]
            rest = rn(pattern[2], shadow) if pattern[2] else None
            return ("listpat", items, rest)
        items = [(k, rn(n, shadow),
                  walk(d, shadow) if d is not None else None)
                 for k, n, d in pattern[1]]
        rest = rn(pattern[2], shadow) if pattern[2] else None
        return ("dictpat", items, rest)
    def walk_func(fn, shadow, rename_name=True):
        inner = shadow | set(fn[2]) | _local_names(fn[3])
        if len(fn) > 6 and fn[6]:
            inner = inner | {fn[6]}
        if len(fn) > 9 and fn[9]:
            inner = inner | {fn[9]}
        defaults = [walk(d, shadow | set(fn[2])) if d is not None else None
                    for d in (fn[5] if len(fn) > 5 and fn[5] else [])]
        return ("func", rn(fn[1], shadow) if rename_name else fn[1],
                fn[2], [walk(x, inner) for x in fn[3]], fn[4],
                defaults,
                fn[6] if len(fn) > 6 else None,
                fn[7] if len(fn) > 7 else [],
                fn[8] if len(fn) > 8 else [],
                fn[9] if len(fn) > 9 else None,
                fn[10] if len(fn) > 10 else [])
    def walk(node, shadow):
        if isinstance(node, tuple):
            if not node:
                return node
            k = node[0]
            if k == "var":
                return ("var", rn(node[1], shadow))
            if k == "call":
                return ("call", rn(node[1], shadow),
                        [walk(a, shadow) for a in node[2]],
                        node[3] if len(node) > 3 else None)
            if k == "func":
                return walk_func(node, shadow)
            if k == "class":
                fields = set(node[3])
                getters = node[6] if len(node) > 6 else {}
                setters = node[7] if len(node) > 7 else {}
                statics = node[8] if len(node) > 8 else {}
                constructor = node[9] if len(node) > 9 else None
                inner_shadow = shadow | fields | set(statics)
                methods = {m: walk_func(fn, inner_shadow, rename_name=False)
                           for m, fn in node[4].items()}
                getters = {m: walk_func(fn, inner_shadow, rename_name=False)
                           for m, fn in getters.items()}
                setters = {m: walk_func(fn, inner_shadow, rename_name=False)
                           for m, fn in setters.items()}
                new_statics = {}
                for sname, (skind, sval) in statics.items():
                    if skind == "field":
                        new_statics[sname] = (
                            skind, walk(sval, shadow) if sval is not None else None)
                    else:
                        new_statics[sname] = (
                            skind, walk_func(sval, inner_shadow,
                                             rename_name=False))
                if constructor is not None:
                    constructor = walk_func(constructor, inner_shadow,
                                            rename_name=False)
                parent = tuple(rn(pname, shadow)
                               for pname in _ast_parents(node))
                defaults = {dk: walk(dv, shadow) for dk, dv in
                            (node[5].items() if len(node) > 5 else [])}
                return ("class", rn(node[1], shadow), parent, node[3],
                        methods, defaults, getters, setters, new_statics,
                        constructor)
            if k == "declare":
                return ("declare", node[1], node[2], rn(node[3], shadow),
                        walk(node[4], shadow) if node[4] is not None else None,
                        node[5] if len(node) > 5 else False,
                        node[6] if len(node) > 6 else False)
            if k == "destructure":
                return ("destructure", walk_pattern(node[1], shadow),
                        walk(node[2], shadow), node[3])
            if k == "assign":
                return ("assign", rn(node[1], shadow), walk(node[2], shadow))
            if k == "global":
                return ("global", [rn(n, shadow) for n in node[1]])
            if k == "foreach":
                var = node[1]
                if isinstance(var, tuple):
                    new_var = walk_pattern(var, shadow)
                    inner = shadow | set(_pattern_names_static(var))
                else:
                    new_var = rn(var, shadow)
                    inner = shadow | {var}
                return ("foreach", new_var, walk(node[2], shadow),
                        [walk(x, inner) for x in node[3]],
                        [walk(x, shadow) for x in
                         (node[4] if len(node) > 4 else [])])
            if k == "try":
                catch_name = rn(node[2], shadow) if node[2] else None
                inner = shadow | ({node[2]} if node[2] else set())
                return ("try",
                        [walk(x, shadow) for x in node[1]],
                        catch_name,
                        [walk(x, inner) for x in node[3]],
                        [walk(x, shadow) for x in node[4]],
                        [walk(x, shadow) for x in
                         (node[5] if len(node) > 5 else [])],
                        node[6] if len(node) > 6 else False)
            if k == "lambda":
                inner = shadow | set(node[1]) | _local_names(node[2])
                if len(node) > 5 and node[5]:
                    inner = inner | {node[5]}
                defaults = [walk(d, shadow | set(node[1]))
                            if d is not None else None
                            for d in (node[4] if len(node) > 4 and node[4]
                                      else [])]
                return ("lambda", node[1],
                        [walk(x, inner) for x in node[2]], node[3],
                        defaults, node[5] if len(node) > 5 else None)
            if k in ("listcomp", "dictcomp"):
                clauses = node[3] if k == "dictcomp" else node[2]
                inner = set(shadow)
                new_clauses = []
                for var, iterable, cond in clauses:
                    new_iterable = walk(iterable, inner)
                    if isinstance(var, tuple):
                        new_var = walk_pattern(var, shadow)
                        inner |= set(_pattern_names_static(var))
                    else:
                        new_var = var
                        inner.add(var)
                    new_cond = walk(cond, inner) if cond is not None else None
                    new_clauses.append((new_var, new_iterable, new_cond))
                if k == "listcomp":
                    return ("listcomp", walk(node[1], inner), new_clauses)
                return ("dictcomp", walk(node[1], inner),
                        walk(node[2], inner), new_clauses)
            return tuple(walk(x, shadow) for x in node)
        if isinstance(node, list):
            return [walk(x, shadow) for x in node]
        return node
    return [walk(st, shadow) for st in stmts]

def _pattern_names_static(pattern):
    if pattern[0] == "listpat":
        names = [n for n, _d in pattern[1]]
    else:
        names = [n for _k, n, _d in pattern[1]]
    if pattern[2]:
        names.append(pattern[2])
    return names

def _local_names(stmts):
    names = set()
    for st in stmts:
        if not isinstance(st, tuple) or not st:
            continue
        k = st[0]
        if k == "declare":
            names.add(st[3])
        elif k == "destructure":
            names.update(_pattern_names_static(st[1]))
        elif k == "assign":
            names.add(st[1])
        elif k == "seq":
            names |= _local_names(st[1])
        elif k == "foreach":
            if isinstance(st[1], tuple):
                names.update(_pattern_names_static(st[1]))
            else:
                names.add(st[1])
            names |= _local_names(st[3])
            if len(st) > 4:
                names |= _local_names(st[4])
        elif k == "if":
            names |= _local_names(st[2]); names |= _local_names(st[3])
        elif k == "while":
            names |= _local_names(st[2])
            if len(st) > 3:
                names |= _local_names(st[3])
        elif k == "do":
            names |= _local_names(st[1])
        elif k == "forloop":
            names |= _local_names([st[1]]); names |= _local_names(st[4])
            if len(st) > 5:
                names |= _local_names(st[5])
        elif k == "try":
            if st[2]:
                names.add(st[2])
            for part in (st[1], st[3], st[4], st[5] if len(st) > 5 else []):
                names |= _local_names(part)
        elif k == "switch":
            for _exprs, body in st[2]:
                names |= _local_names(body)
    return names

def _defined_names(stmts):
    defined = set()
    for ms in stmts:
        if ms[0] == "func":
            defined.add(ms[1])
        elif ms[0] == "class":
            defined.add(ms[1])
        elif ms[0] == "declare":
            defined.add(ms[3])
        elif ms[0] == "assign":
            defined.add(ms[1])
        elif ms[0] == "destructure":
            defined.update(_pattern_names_static(ms[1]))
        elif ms[0] == "seq":
            defined |= _defined_names(ms[1])
    return defined

def _expand_imports(stmts, base_dir, seen):
    """Inline Sydra (.syd) package imports for compiled mode.
    Returns (stmts, python_import_aliases). Alias access pd.DataFrame(...)
    is rewritten to the inlined (prefixed) definition."""
    global SCRIPT_DIR
    out, py_aliases = [], set()
    for st in stmts:
        if st[0] == "seq":
            expanded, sub_aliases = _expand_imports(st[1], base_dir, seen)
            out.extend(expanded)
            py_aliases |= sub_aliases
            continue
        if st[0] in ("import", "from_import", "from_import_all"):
            mod = st[1]
            if mod in WRONG_PACKAGE_NAMES:
                correct, display, alias = WRONG_PACKAGE_NAMES[mod]
                raise CompileError(
                    f"'{mod}' is not a Sydra package name. Sydra's package "
                    f"is '{correct}' ({display}): install it with:  "
                    f"sydra add {correct}  then write:  "
                    f"import {correct} as {alias};")
            saved = SCRIPT_DIR
            SCRIPT_DIR = base_dir
            try:
                path = _find_sydra_module(mod)
            finally:
                SCRIPT_DIR = saved
            if path is None:
                if mod in BUNDLED_PACKAGES:
                    display = {"sydrapandas": "SydraPandas",
                               "sydranumpy": "SydraNumPy",
                               "sydrajson": "SydraJSON"}[mod]
                    raise CompileError(_install_hint(mod, display))
                # Python module: warned + skipped by CodeGen as before
                if st[0] == "import":
                    out.append(st); py_aliases.add(st[2])
                elif st[0] == "from_import":
                    out.append(("import", mod, "__py_" + mod.split(".")[0]))
                    for nm, al in st[2]:
                        py_aliases.add(al)
                else:
                    out.append(st)
                continue
            if path in seen:
                raise CompileError(f"circular import of '{mod}'")
            with open(path, encoding="utf-8") as f:
                mod_src = f.read()
            mod_stmts = parse_program(mod_src)
            mod_stmts, sub_aliases = _expand_imports(
                mod_stmts, os.path.dirname(path), seen | {path})
            py_aliases |= sub_aliases
            defined = _defined_names(mod_stmts)
            prefix = re.sub(r"\W", "_", mod)
            renamed = _rename_module_stmts(mod_stmts, defined, prefix)
            out.extend(renamed)
            if st[0] == "import":
                out.append(("__alias__", st[2], prefix, defined))
            elif st[0] == "from_import_all":
                for nm in sorted(defined):
                    if not nm.startswith("_"):
                        out.append(("declare", None, False, nm,
                                    ("var", prefix + "__" + nm),
                                    False, False))
            else:
                for nm, al in st[2]:
                    if nm not in defined:
                        raise CompileError(f"'{nm}' is not defined in module '{mod}'")
                    out.append(("declare", None, False, al,
                                ("var", prefix + "__" + nm), False, False))
            continue
        out.append(st)
    aliases = {}
    final = []
    for st in out:
        if st[0] == "__alias__":
            aliases[st[1]] = (st[2], st[3])
            continue
        final.append(_rewrite_alias(st, aliases) if aliases else st)
    return final, py_aliases

def _rewrite_alias(node, aliases):
    if isinstance(node, tuple):
        if node and node[0] == "mcall" and node[1][0] == "var" and node[1][1] in aliases:
            prefix, defined = aliases[node[1][1]]
            if node[2] in defined:
                return ("call", prefix + "__" + node[2],
                        [_rewrite_alias(a, aliases) for a in node[3]],
                        node[4] if len(node) > 4 else None)
        if node and node[0] == "member" and node[1][0] == "var" and node[1][1] in aliases:
            prefix, defined = aliases[node[1][1]]
            if node[2] in defined:
                return ("var", prefix + "__" + node[2])
        return tuple(_rewrite_alias(x, aliases) for x in node)
    if isinstance(node, list):
        return [_rewrite_alias(x, aliases) for x in node]
    if isinstance(node, dict):
        return {k: _rewrite_alias(v, aliases) for k, v in node.items()}
    return node

def generate_c(src, safe=False, base_dir=None):
    stmts = parse_program(src)
    stmts, py_aliases = _expand_imports(stmts, base_dir or os.getcwd(), set())
    gen = CodeGen(stmts)
    gen.import_aliases |= py_aliases
    code = gen.gen()
    if safe:
        code = "#define SYDRA_SAFE 1\n" + code
    return code, gen.warnings

def find_c_compiler(target=None):
    if target:
        # cross-compile via zig cc
        import shutil
        if shutil.which("zig"):
            return ["zig", "cc", "-target", target]
        try:
            import ziglang  # noqa
            return [sys.executable, "-m", "ziglang", "cc", "-target", target]
        except ImportError:
            raise CompileError(
                "cross-compiling needs zig: install with  pip install ziglang  "
                "then retry, or compile on the target machine with gcc")
    env_cc = os.environ.get("SYDRA_CC")
    if env_cc:
        return env_cc.split()
    import shutil
    for cand in ("gcc", "cc", "clang"):
        if shutil.which(cand):
            return [cand]
    if shutil.which("zig"):
        return ["zig", "cc"]
    try:
        import ziglang  # noqa
        return [sys.executable, "-m", "ziglang", "cc"]
    except ImportError:
        pass
    raise CompileError(
        "no C compiler found. Install gcc (Windows: MinGW-w64 / MSYS2, "
        "then make sure gcc is on PATH), or: pip install ziglang")

def compile_native(src, out_bin, target=None, emit_c=None, safe=False, base_dir=None):
    code, warnings = generate_c(src, safe=safe, base_dir=base_dir)
    for w in warnings:
        print(w, file=sys.stderr)
    c_path = emit_c or (out_bin + ".c")
    with open(c_path, "w", encoding="utf-8") as f:
        f.write(code)
    cc = find_c_compiler(target)
    cmd = cc + ["-O2", "-o", out_bin, c_path, "-lm", "-pthread"]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        raise CompileError(f"C compiler failed:\n{result.stderr}")
    return out_bin



def _usage():
    print("Sydra — the best of Python, Dart, and JavaScript")
    print("  sydra run program.syd                 run interpreted (all features, incl. Python imports)")
    print("  sydra compile program.syd [-o name]   compile to a native executable (no Python needed to run it)")
    print("  sydra compile program.syd --target x86_64-windows-gnu   cross-compile a Windows .exe (needs zig)")
    print("  sydra program.syd                     same as run")
    print("  sydra --safe program.syd              run in safe mode (blocks dangerous imports/file access)")
    print("  sydra repl [--safe]                   interactive REPL (try code line by line)")
    print("  sydra add sydrapandas                 uv-style: download a package, then import sydrapandas as pd")
    print("  sydra pkg list|install <name>|installed|remove <name>")
    print("                                        download packages from the internet, like pip")
    print("  sydra --version                       show the installed Sydra version")
    print("  sydra                                 same as sydra repl")

if __name__ == "__main__":
    args = [a.strip('"') if len(a) > 1 and a.startswith('"') and a.endswith('"') else a for a in sys.argv[1:]]
    if args and args[0] in ("-h", "--help", "help"):
        _usage(); sys.exit(0)
    if args and args[0] in ("--version", "-V", "version"):
        print(f"Sydra {VERSION}"); sys.exit(0)
    if args and args[0] in ("pkg", "add"):
        _here = os.path.dirname(os.path.abspath(__file__))
        if _here not in sys.path:
            sys.path.insert(0, _here)
        try:
            import sydra_pkg
        except ImportError:
            print("Sydra error: sydra_pkg.py not found next to sydra.py",
                  file=sys.stderr)
            sys.exit(1)
        sys.exit(sydra_pkg.main(args[1:] if args[0] == "pkg"
                                 else ["add"] + args[1:]))
    SAFE_MODE = "--safe" in args
    args = [a for a in args if a != "--safe"]
    # Bare `sydra` (no arguments, or only --safe) and `sydra repl` both
    # start the interactive REPL, like Python/Node.
    if not args or args[0] == "repl":
        _here = os.path.dirname(os.path.abspath(__file__))
        if _here not in sys.path:
            sys.path.insert(0, _here)
        import sydra_repl
        sys.exit(sydra_repl.main(["--safe"] if SAFE_MODE else []))
    command = "run"
    if args and args[0] in ("run", "compile", "repl"):
        command = args[0]; args = args[1:]
    compile_mode = command == "compile" or "--compile" in args
    out_bin = None
    target = None
    rest = []
    i = 0
    while i < len(args):
        a = args[i]
        if a in ("--compile", "--safe"):
            i += 1
        elif a == "-o" and i + 1 < len(args):
            out_bin = args[i + 1]; i += 2
        elif a == "--target" and i + 1 < len(args):
            target = args[i + 1]; i += 2
        else:
            rest.append(a); i += 1
    if not rest:
        _usage(); sys.exit(1)
    path = rest[0]
    SCRIPT_DIR = os.path.dirname(os.path.abspath(path))
    try:
        src = open(path, encoding="utf-8").read()
    except OSError as e:
        print(f"Sydra error: cannot read '{path}': {e.strerror}", file=sys.stderr)
        sys.exit(1)
    except UnicodeError:
        print(f"Sydra error: '{path}' is not valid UTF-8 text", file=sys.stderr)
        sys.exit(1)
    def _work():
        global out_bin
        if compile_mode:
            if out_bin is None:
                out_bin = os.path.splitext(path)[0]
                if target and "windows" in target and not out_bin.endswith(".exe"):
                    out_bin += ".exe"
                elif os.name == "nt" and not out_bin.endswith(".exe"):
                    out_bin += ".exe"
            compile_native(src, out_bin, target=target, safe=SAFE_MODE,
                           base_dir=os.path.dirname(os.path.abspath(path)))
            print(f"Compiled {path} -> {out_bin} (native executable, runs without Python)")
            if "--compile" in sys.argv:  # legacy mode: compile and run
                subprocess.run([os.path.abspath(out_bin)], check=True)
        else:
            env = Env()
            run(parse_program(src), env)
            if "main" in env.vars and isinstance(env.vars["main"], tuple):
                call_function(env.vars["main"], [], name="main")
            _join_pending_tasks()
    try:
        # Work in a thread with a large stack so deep Sydra recursion and
        # deeply nested expressions work in BOTH modes instead of hitting
        # Python's default recursion limit / C stack.
        import threading
        sys.setrecursionlimit(100000)
        error = []
        def _guarded():
            try:
                _work()
            except BaseException as e:  # re-raised on the main thread
                error.append(e)
        # Windows rejects very large thread stacks ("size not valid"),
        # so try descending sizes and fall back to the default.
        for _mb in (512, 256, 128, 64, 32):
            try:
                threading.stack_size(_mb * 1024 * 1024)
                break
            except (ValueError, RuntimeError, OverflowError):
                continue
        t = threading.Thread(target=_guarded)
        t.start(); t.join()
        if error:
            raise error[0]
    except CompileError as e:
        print(f"Sydra compile error: {e}", file=sys.stderr)
        sys.exit(1)
    except RecursionError:
        print("Sydra error: maximum recursion depth exceeded", file=sys.stderr)
        sys.exit(1)
    except SydraThrow as t:
        print(f"Sydra error: {fmt(t.value)}", file=sys.stderr)
        sys.exit(1)
    except AssertionError as e:
        print(f"Sydra error: {e}", file=sys.stderr)
        sys.exit(1)
    except Return:
        print("Sydra error: return outside a function", file=sys.stderr)
        sys.exit(1)
    except (Break, Continue):
        print("Sydra error: break/continue outside a loop", file=sys.stderr)
        sys.exit(1)
    except MemoryError:
        print("Sydra error: out of memory", file=sys.stderr)
        sys.exit(1)
    except subprocess.CalledProcessError as e:
        print(f"Sydra error: compiled program exited with code {e.returncode}",
              file=sys.stderr)
        sys.exit(1)
    except (SyntaxError, NameError, TypeError, ValueError, LookupError,
            ArithmeticError, PermissionError, AttributeError, RuntimeError,
            ImportError, OSError, UnicodeError, StopIteration) as e:
        print(f"Sydra error: {e}", file=sys.stderr)
        sys.exit(1)
