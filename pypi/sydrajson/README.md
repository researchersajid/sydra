# SydraJSON for Sydra

SydraJSON: JSON parse/stringify in pure Sydra (import sydrajson). Written in pure Sydra (`.syd`) by
Md. Sajedur Rahman — part of the
[Sydra](https://sydra-lang.vercel.app) programming language.

## Install

Any of these work:

```bash
sydra add sydrajson          # recommended (Sydra's own registry)
pip install sydrajson
uv add sydrajson
```

## Use

In a Sydra program (VS Code or any editor):

```sydra
import sydrajson;
```

This Python distribution only carries the pure-Sydra source
(`sydra_packages/sydrajson/sydrajson.syd` in site-packages); the Sydra
engine finds and runs it. Installing runs no Sydra code.

---

# SydraJSON

Pure-Sydra JSON encoding and decoding (`.syd`). Works in both interpreter
mode and compiled mode — no Python, no dependencies.

Version: `0.1.0` (`sydrajson.__version__`)

## Import

The package ships in Sydra's bundled `packages/` folder, so it can be
imported from any program:

```sydra
import sydrajson;
```

## Quick start

```sydra
import sydrajson;

var text = sydrajson.stringify({"name": "Sajid", "scores": [9, 8], "ok": true});
print(text);
// {"name":"Sajid","scores":[9,8],"ok":true}

var data = sydrajson.parse(text);
print(data["name"]);        // Sajid
print(data["scores"][1]);   // 8

print(sydrajson.pretty({"a": [1, 2]}));
// {
//   "a": [
//     1,
//     2
//   ]
// }
```

## API

| Function | Description |
|---|---|
| `sydrajson.stringify(value)` | compact JSON text |
| `sydrajson.pretty(value)` | pretty-printed with 2-space indent |
| `sydrajson.pretty(value, 4)` | pretty-printed with 4-space indent (a string indent such as `"\t"` is used as-is) |
| `sydrajson.dumps(value)` / `sydrajson.dumps(value, indent)` | Python `json` style alias: compact, or pretty when `indent` is given |
| `sydrajson.parse(text)` | decode JSON text; returns `null` if the text is not valid JSON |
| `sydrajson.loads(text)` | Python `json` style alias for `parse` |
| `sydrajson.isValid(text)` | `true` if the text is valid JSON (tells `"null"` apart from a parse error) |

## Type mapping

| Sydra | JSON |
|---|---|
| dict (map) | object — keys keep insertion order |
| list | array |
| string | string |
| int / double | number |
| bool | `true` / `false` |
| null | `null` |

Anything else (class objects, functions) encodes as `null`.

## Behaviour details

- Strings are escaped properly: `\"`, `\\`, `\n`, `\r`, `\t`, `\b`, `\f`,
  and other control characters as `\u00XX`.
- Non-ASCII text is written as raw UTF-8 (like Python's
  `json.dumps(..., ensure_ascii=False)`), and parses back exactly:

  ```sydra
  print(sydrajson.stringify({"city": "দিনাজপুর"}));
  // {"city":"দিনাজপুর"}
  ```

- `\uXXXX` escapes are decoded for ASCII, Latin-1, and the Bengali block
  (e.g. `"\u09ac"` → `ব`). Other code points become the replacement
  character `�`, because Sydra has no `chr()` builtin to construct them.
  Surrogate pairs are consumed and also become `�`.
- Integers keep full precision (`9007199254740993` round-trips exactly);
  numbers with a fraction or exponent decode as `double`.
- Parsing is strict: trailing commas, single-quoted strings, leading
  zeros (`01`), trailing garbage, and raw control characters inside
  strings are all invalid.

  ```sydra
  print(sydrajson.isValid("[1, 2,]"));   // false
  print(sydrajson.parse("[1, 2,]"));     // null
  print(sydrajson.isValid("null"));      // true
  ```

## Tests

```sh
python3 tests/run_sydranumpy_json_tests.py
```

Runs every test program in both interpreter and compiled mode and checks
stdout exactly.

