// Pure editor logic for the Sydra Playground: syntax tokenising,
// autocomplete data/filtering and indent maths. Kept free of React/DOM
// so it can be unit-tested with plain Node.
//
// Completion names are taken from the real engine (public/sydra.py
// KEYWORDS / TYPES / BUILTINS) and lib/data.ts examples — only things
// that actually exist in Sydra are suggested. File/network builtins
// (readFile, server, input, sleep...) are left out on purpose: the
// playground runs in safe mode where they do not work.

export type CompletionKind = "snippet" | "builtin" | "keyword" | "type" | "in code";
export type Completion = {
  label: string;
  kind: CompletionKind;
  detail: string;
  /** Text inserted instead of the typed word. \n lines get the current
   *  line's indent prefixed. Defaults to label. */
  insert?: string;
  /** Characters to move the caret back from the end of the insert. */
  cursorBack?: number;
};

const kw = (label: string, detail: string): Completion => ({ label, kind: "keyword", detail });
const ty = (label: string, detail: string): Completion => ({ label, kind: "type", detail });
const bi = (label: string, detail: string): Completion => ({
  label, kind: "builtin", detail, insert: `${label}()`, cursorBack: 1,
});
const sn = (label: string, detail: string, insert: string, cursorBack = 0): Completion => ({
  label, kind: "snippet", detail, insert, cursorBack,
});

export const COMPLETIONS: Completion[] = [
  // Snippets first — they are what a beginner reaches for.
  sn("for", "for-in loop", "for (var item in items) {\n    print(item);\n}", 27),
  sn("for-range", "counted loop with range()", "for (var i in range(0, 10)) {\n    print(i);\n}", 22),
  sn("while", "while loop", "while (condition) {\n    \n}", 19),
  sn("if", "if / else", "if (condition) {\n    \n} else {\n    \n}", 33),
  sn("fn", "function", "fn name(args) {\n    return args;\n}", 31),
  sn("function", "named function", "function name(args) {\n    return args;\n}", 31),
  sn("def", "Python-style function", "def name(args):\n    return args", 27),
  sn("class", "class with field + method", "class Name {\n    String field;\n    String describe() {\n        return field;\n    }\n}", 78),
  sn("try", "try / catch / finally", "try {\n    print(1 / 0);\n} catch (e) {\n    print(\"caught: ${e}\");\n} finally {\n    print(\"done\");\n}", 87),
  sn("switch", "switch / case", "switch (value) {\n    case 1: print(\"one\"); break;\n    default: print(\"other\");\n}", 72),
  sn("print", "print a line", "print(\"\");", 3),
  // Keywords (engine KEYWORDS + fn)
  kw("var", "declare a variable"), kw("let", "declare a variable"),
  kw("const", "constant"), kw("final", "constant (Dart style)"),
  kw("if", "condition"), kw("else", "otherwise"), kw("elif", "else-if (Python style)"),
  kw("for", "loop"), kw("while", "loop while true"), kw("do", "do-while loop"),
  kw("in", "for-in / membership"), kw("of", "for-of"),
  kw("return", "return from function"), kw("break", "leave loop"),
  kw("continue", "next loop round"), kw("class", "declare a class"),
  kw("extends", "inherit from a class"), kw("implements", "implement an interface"),
  kw("interface", "declare an interface"), kw("abstract", "abstract class"),
  kw("static", "class-level member"), kw("enum", "enumeration"),
  kw("get", "getter"), kw("set", "setter"), kw("this", "current object"),
  kw("super", "parent class"), kw("new", "create an object"),
  kw("import", "import a module"), kw("from", "from … import"),
  kw("as", "import alias"), kw("export", "export a name"),
  kw("async", "asynchronous function"), kw("await", "wait for async result"),
  kw("try", "error handling"), kw("catch", "handle an error"),
  kw("finally", "always runs"), kw("except", "handle an error (Python style)"),
  kw("throw", "raise an error"), kw("raise", "raise an error (Python style)"),
  kw("switch", "switch statement"), kw("case", "switch case"),
  kw("default", "default case"), kw("function", "declare a function"),
  kw("fn", "anonymous / named function"), kw("def", "function (Python style)"),
  kw("lambda", "small anonymous function"), kw("true", "boolean true"),
  kw("false", "boolean false"), kw("null", "no value"),
  kw("undefined", "no value (JS style)"), kw("and", "logical and"),
  kw("or", "logical or"), kw("not", "logical not"), kw("is", "type check"),
  kw("pass", "do nothing"), kw("assert", "assert a condition"),
  kw("late", "initialise later (Dart style)"),
  // Types (engine TYPES + String/List/Map as used in examples)
  ty("int", "whole number type"), ty("double", "decimal number type"),
  ty("float", "decimal number type"), ty("num", "number type"),
  ty("String", "text type"), ty("string", "text type"),
  ty("bool", "true/false type"), ty("void", "returns nothing"),
  ty("List", "list type"), ty("list", "list type / convert"),
  ty("Map", "dictionary type"), ty("map", "dictionary type / convert"),
  ty("dynamic", "any type"),
  // Builtins that work in safe mode (engine BUILTINS)
  bi("print", "print values"), bi("len", "length of list/string"),
  bi("range", "range(start, end)"), bi("typeOf", "type name of a value"),
  bi("str", "convert to string"), bi("int", "convert to int"),
  bi("double", "convert to double"), bi("bool", "convert to bool"),
  bi("toString", "convert to string"), bi("toInt", "convert to int"),
  bi("toDouble", "convert to double"), bi("parseInt", "parse an int"),
  bi("parseDouble", "parse a double"), bi("abs", "absolute value"),
  bi("min", "smallest value"), bi("max", "largest value"),
  bi("sum", "sum of a list"), bi("sorted", "sorted copy of a list"),
  bi("reversed", "reversed copy of a list"), bi("append", "append(list, item)"),
  bi("enumerate", "index + value pairs"), bi("zip", "zip lists together"),
  bi("all", "all true?"), bi("any", "any true?"), bi("unique", "unique values"),
  bi("filter", "filter(fn, list)"), bi("chr", "code point to character"),
  bi("ord", "character to code point"), bi("sqrt", "square root"),
  bi("pow", "pow(base, exponent)"), bi("floor", "round down"),
  bi("ceil", "round up"), bi("round", "round to nearest"),
  bi("random", "random number"), bi("randint", "random whole number"),
  bi("choice", "random item from a list"), bi("shuffle", "shuffle a list"),
  bi("now", "current time in ms"), bi("time", "current time in seconds"),
  bi("console", "console.log(...)"),
];

export const KEYWORD_SET = new Set(
  COMPLETIONS.filter((c) => c.kind === "keyword").map((c) => c.label),
);
export const TYPE_SET = new Set(
  COMPLETIONS.filter((c) => c.kind === "type").map((c) => c.label),
);
export const BUILTIN_SET = new Set(
  COMPLETIONS.filter((c) => c.kind === "builtin").map((c) => c.label),
);

const KIND_ORDER: Record<CompletionKind, number> = {
  snippet: 0, builtin: 1, keyword: 2, type: 3, "in code": 4,
};

/** The identifier immediately before the caret, and where it starts. */
export function wordBefore(code: string, caret: number): { word: string; start: number } {
  let start = caret;
  while (start > 0 && /[A-Za-z0-9_]/.test(code[start - 1])) start--;
  return { word: code.slice(start, caret), start };
}

export function getCompletions(code: string, caret: number, force = false): Completion[] {
  const { word } = wordBefore(code, caret);
  if (!force && word.length < 2) return [];
  const w = word.toLowerCase();
  const seen = new Set<string>();
  const out: Completion[] = [];
  for (const c of COMPLETIONS) {
    if (c.label.toLowerCase().startsWith(w) && c.label !== word) out.push(c);
    seen.add(c.label);
  }
  // Identifiers already used in this code (variables, functions, classes).
  for (const m of code.matchAll(/[A-Za-z_][A-Za-z0-9_]*/g)) {
    const name = m[0];
    if (name === word || seen.has(name) || KEYWORD_SET.has(name)) continue;
    if (name.toLowerCase().startsWith(w) && name.length > word.length) {
      out.push({ label: name, kind: "in code", detail: "used in your code" });
      seen.add(name);
    }
  }
  out.sort((a, b) =>
    KIND_ORDER[a.kind] - KIND_ORDER[b.kind] ||
    a.label.length - b.label.length ||
    a.label.localeCompare(b.label));
  return out.slice(0, 9);
}

/** Insert a completion over the word before the caret. */
export function applyCompletion(
  code: string, caret: number, item: Completion,
): { code: string; caret: number } {
  const { start } = wordBefore(code, caret);
  const lineStart = code.lastIndexOf("\n", start - 1) + 1;
  const indent = (code.slice(lineStart).match(/^[ \t]*/) ?? [""])[0];
  const raw = item.insert ?? item.label;
  const insert = raw.split("\n").map((l, i) => (i === 0 ? l : indent + l)).join("\n");
  const next = code.slice(0, start) + insert + code.slice(caret);
  // Caret target is measured in the raw snippet; each line before it
  // gained one indent prefix in the inserted text.
  const targetRaw = raw.length - (item.cursorBack ?? 0);
  const linesBefore = raw.slice(0, targetRaw).split("\n").length - 1;
  return { code: next, caret: start + targetRaw + indent.length * linesBefore };
}

/** What pressing Enter at `caret` should insert, and where the caret lands
 *  (offset from the start of the inserted text). */
export function enterInsert(code: string, caret: number): { insert: string; caretOffset: number } {
  const lineStart = code.lastIndexOf("\n", caret - 1) + 1;
  const before = code.slice(lineStart, caret);
  const indent = (before.match(/^[ \t]*/) ?? [""])[0];
  const trimmed = before.trimEnd();
  const opens = trimmed.endsWith("{") || trimmed.endsWith(":") || trimmed.endsWith("(") || trimmed.endsWith("[");
  // Caret between a matching pair, e.g. { | } — open a block in the middle.
  if (opens && code[caret] && "})]".includes(code[caret])) {
    const insert = `\n${indent}    \n${indent}`;
    return { insert, caretOffset: indent.length + 5 };
  }
  const insert = "\n" + indent + (opens ? "    " : "");
  return { insert, caretOffset: insert.length };
}

/** Indent/dedent every line touched by [start, end]. Returns new code and
 *  the selection to restore. */
export function indentLines(
  code: string, start: number, end: number, dedent: boolean,
): { code: string; start: number; end: number } {
  const lineStart = code.lastIndexOf("\n", start - 1) + 1;
  let lineEnd = code.indexOf("\n", end);
  if (lineEnd === -1) lineEnd = code.length;
  const block = code.slice(lineStart, lineEnd);
  let firstDelta = 0;
  let totalDelta = 0;
  const lines = block.split("\n").map((line, i) => {
    if (!dedent) {
      if (i === 0) firstDelta = 4;
      totalDelta += 4;
      return "    " + line;
    }
    const cut = Math.min(4, (line.match(/^ {1,4}/) ?? [""])[0].length);
    if (i === 0) firstDelta = -cut;
    totalDelta -= cut;
    return line.slice(cut);
  });
  return {
    code: code.slice(0, lineStart) + lines.join("\n") + code.slice(lineEnd),
    start: Math.max(lineStart, start + firstDelta),
    end: Math.max(lineStart, end + totalDelta),
  };
}

export type Token = { text: string; cls: string };

const TOKEN_RE = new RegExp([
  String.raw`(?<comment>\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?(?:\*\/|$))`,
  String.raw`(?<string>[fF]?"(?:[^"\\\n]|\\.)*"?|[fF]?'(?:[^'\\\n]|\\.)*'?|` + "`(?:[^`\\\\]|\\\\.)*`?)",
  String.raw`(?<number>\b0[xX][0-9a-fA-F_]+\b|\b\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?\b)`,
  String.raw`(?<name>[A-Za-z_][A-Za-z0-9_]*)`,
].join("|"), "g");

/** Split code into highlight tokens. Concatenating token text always
 *  reproduces the input exactly (the overlay must line up with the
 *  textarea character for character). */
export function tokenize(code: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const m of code.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) tokens.push({ text: code.slice(last, idx), cls: "punct" });
    const g = m.groups ?? {};
    if (g.comment) tokens.push({ text: g.comment, cls: "comment" });
    else if (g.string) tokens.push(...stringTokens(g.string));
    else if (g.number) tokens.push({ text: g.number, cls: "number" });
    else if (g.name) {
      const name = g.name;
      const after = code.slice(idx + name.length);
      const before = code.slice(0, idx).trimEnd();
      let cls = "plain";
      if (KEYWORD_SET.has(name)) cls = "keyword";
      else if (TYPE_SET.has(name)) cls = "type";
      else if (before.endsWith(".")) cls = /^\s*\(/.test(after) ? "fn" : "prop";
      else if (BUILTIN_SET.has(name)) cls = "builtin";
      else if (/^\s*\(/.test(after)) cls = "fn";
      else if (/^[A-Z]/.test(name)) cls = "type";
      tokens.push({ text: name, cls });
    }
    last = idx + m[0].length;
  }
  if (last < code.length) tokens.push({ text: code.slice(last), cls: "punct" });
  return tokens;
}

/** A string literal, with ${...} / {..} template parts highlighted as code. */
function stringTokens(s: string): Token[] {
  const out: Token[] = [];
  const re = /\$\{[^}]*\}|\{[A-Za-z_][A-Za-z0-9_.]*\}/g;
  let last = 0;
  for (const m of s.matchAll(re)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push({ text: s.slice(last, idx), cls: "string" });
    const inner = m[0].startsWith("${") ? m[0].slice(2, -1) : m[0].slice(1, -1);
    out.push({ text: m[0].startsWith("${") ? "${" : "{", cls: "template" });
    out.push(...tokenize(inner));
    out.push({ text: "}", cls: "template" });
    last = idx + m[0].length;
  }
  if (last < s.length) out.push({ text: s.slice(last), cls: "string" });
  return out.length ? out : [{ text: s, cls: "string" }];
}
