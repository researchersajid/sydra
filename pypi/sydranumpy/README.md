# SydraNumPy for Sydra

SydraNumPy: NumPy-style arrays and statistics in pure Sydra (import sydranumpy as np). Written in pure Sydra (`.syd`) by
Md. Sajedur Rahman — part of the
[Sydra](https://sydra-lang.vercel.app) programming language.

## Install

Any of these work:

```bash
sydra add sydranumpy          # recommended (Sydra's own registry)
pip install sydranumpy
uv add sydranumpy
```

## Use

In a Sydra program (VS Code or any editor):

```sydra
import sydranumpy as np;
```

This Python distribution only carries the pure-Sydra source
(`sydra_packages/sydranumpy/sydranumpy.syd` in site-packages); the Sydra
engine finds and runs it. Installing runs no Sydra code.

---

# SydraNumPy

A small NumPy-like array library written in pure Sydra (`.syd`). It works
in both interpreter mode and compiled mode — no Python, no dependencies.

Version: `0.1.0` (`np.__version__`)

## Import

The package ships in Sydra's bundled `packages/` folder, so it can be
imported from any program:

```sydra
import sydranumpy as np;
```

## Quick start

```sydra
import sydranumpy as np;

var a = np.array([1, 2, 3]);
print((a * 2 + 1).toList());        // [3, 5, 7]
print(a.mean());                    // 2

var m = np.array([[1, 2], [3, 4]]);
print(m.shape);                     // [2, 2]
print(m.dot(m).toList());           // [[7, 10], [15, 22]]
print(m[1].toList());               // [3, 4]
print(m[1][0]);                     // 3

print(np.arange(0, 10, 3).toList());   // [0, 3, 6, 9]
print(np.linspace(0, 1, 5).toList());  // [0, 0.25, 0.5, 0.75, 1]
print(np.std([2, 4, 4, 4, 5, 5, 7, 9]));  // 2
```

## Creating arrays

| Function | Description |
|---|---|
| `np.array([1, 2, 3])` | 1D array from a list |
| `np.array([[1, 2], [3, 4]])` | 2D array from nested lists |
| `np.zeros(n)` / `np.ones(n)` / `np.full(n, v)` | 1D filled arrays |
| `np.zeros2d(r, c)` / `np.ones2d(r, c)` / `np.full2d(r, c, v)` | 2D filled arrays |
| `np.eye(n)` | n×n identity matrix |
| `np.arange(stop)` / `np.arange(start, stop)` / `np.arange(start, stop, step)` | range of values (step may be negative) |
| `np.linspace(start, stop, num)` | `num` evenly spaced values, endpoint included (`num` defaults to 50) |

## NDArray

Arrays are 1D or 2D, stored flat in row-major order. Create them with the
functions above (not by calling `np.NDArray(...)` directly).

### Properties

| Property | Description |
|---|---|
| `a.shape` | `[n]` for 1D, `[rows, cols]` for 2D |
| `a.ndim` | number of dimensions (1 or 2) |
| `a.size` | total number of elements |

### Indexing

- `a[i]` — element of a 1D array (negative indices count from the end)
- `m[i]` — i-th row of a 2D array, as a 1D NDArray, so `m[i][j]` works

### Operators

`+`, `-`, `*`, `/`, `%` work elementwise against a scalar, a list, or
another NDArray. Broadcasting supports: scalar, same size, single
element, and a row vector across the rows of a 2D array.

```sydra
var m = np.array([[1, 2], [3, 4]]);
print((m + [10, 20]).toList());   // [[11, 22], [13, 24]]
print((2 * np.array([1, 2, 3])).toList());  // [2, 4, 6]
```

Shape mismatches return `null` (Sydra has no exceptions).

### Methods

| Method | Description |
|---|---|
| `a.toList()` | nested (2D) or flat (1D) Sydra list copy |
| `a.repr()` | `"array([1, 2, 3])"` style string |
| `a.sum()` / `a.mean()` / `a.median()` | statistics over all elements |
| `a.min()` / `a.max()` / `a.argmin()` / `a.argmax()` | extremes and their flat indices |
| `a.variance()` / `a.std()` | population variance / standard deviation |
| `a.reshape(rows, cols)` | new shape, same data; one dimension may be `-1`; `a.reshape(n)` makes it 1D; `null` if size mismatches |
| `a.transpose()` | transposed 2D array (1D returns a copy) |
| `a.flatten()` | 1D copy |
| `a.dot(other)` / `a.matmul(other)` | 1D·1D → number, 2D·2D → matmul, 2D·1D and 1D·2D → 1D array; `other` may be an NDArray or (nested) list; `null` on shape mismatch |
| `a.apply(fn)` | elementwise map with a function/lambda, e.g. `a.apply(x => x * x)` |
| `a.sqrt()` / `a.exp()` / `a.abs()` | elementwise math |
| `a.clip(lo, hi)` | clamp values into `[lo, hi]` |
| `a.sort()` | sorted 1D copy (original unchanged) |
| `a.cumsum()` | cumulative sum |
| `a.copy()` | independent copy |

### Module-level statistics and math

These accept an NDArray or a (nested) list:

`np.sum(xs)`, `np.mean(xs)`, `np.median(xs)`, `np.variance(xs)`,
`np.std(xs)`, `np.min(xs)`, `np.max(xs)`, `np.dot(a, b)`,
`np.matmul(a, b)`, `np.transpose(a)`, `np.reshape(a, r, c)`.

`np.sqrt(x)`, `np.exp(x)`, `np.abs(x)` return an NDArray for array/list
input and a plain number for number input.

## Notes and limitations

- The variance function is named `variance`, not NumPy's `var`, because
  `var` is a Sydra keyword and cannot be a function or method name.
- Division by zero is a Sydra runtime error (NumPy would produce `inf`).
- Only 1D and 2D arrays; no dtype system — elements are Sydra numbers.
- `a.sort()` returns a new array instead of sorting in place.

## Tests

```sh
python3 tests/run_sydranumpy_json_tests.py
```

Runs every test program in both interpreter and compiled mode and checks
stdout exactly.

