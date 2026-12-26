# SydraPandas for Sydra

SydraPandas: pandas-style DataFrame/Series in pure Sydra (import sydrapandas as pd). Written in pure Sydra (`.syd`) by
Md. Sajedur Rahman — part of the
[Sydra](https://sydra-lang.vercel.app) programming language.

## Install

Any of these work:

```bash
sydra add sydrapandas          # recommended (Sydra's own registry)
pip install sydrapandas
uv add sydrapandas
```

## Use

In a Sydra program (VS Code or any editor):

```sydra
import sydrapandas as pd;
```

This Python distribution only carries the pure-Sydra source
(`sydra_packages/sydrapandas/sydrapandas.syd` in site-packages); the Sydra
engine finds and runs it. Installing runs no Sydra code.

---

# SydraPandas

A pandas-style data library for the [Sydra](../../README.md) language,
written in pure Sydra. If you know pandas, you already know
SydraPandas: the API names, signatures, and output format match
pandas conventions (`DataFrame`, `Series`, `read_csv`, `head`,
`describe`, `groupby`, `sort_values`, `dropna`, `fillna`, `merge`,
`concat`, `apply`, `map`, `value_counts`, `iloc`, `loc`, `to_csv`).

Version: **0.1.0** (`pd.__version__`)

## Quick start

```sydra
import sydrapandas as pd;

var df = pd.read_csv("students.csv");
print(df.head().show());
print(df.shape);            // [8, 4]
print(df.columns);          // [name, city, score, age]
print(df.dtypes);           // {age: int64, city: object, ...}
print(df.describe().show());

// boolean filtering, exactly like pandas
print(df[df["score"] > 80].show());

// groupby aggregation
print(df.groupby("city").mean().show());
```

Run it interpreted or compile it to a native executable — both work:

```
sydra run examples\data_demo.syd
sydra compile examples\data_demo.syd
```

## Functional style

Method chaining, lambdas, and immutable operations are first-class.
Every operation returns a new DataFrame; the original is unchanged.

```sydra
var result = df
    .filter(row => row["score"] > 65)
    .groupby("city")
    .mean();

var doubled = df["score"].map(x => x * 2);
var piped = df.pipe(d => d.dropna());
```

## API

### Creating

| pandas | SydraPandas |
|---|---|
| `pd.DataFrame({"a": [1, 2]})` | same |
| `pd.DataFrame([{"a": 1}, {"a": 2}])` | same |
| `pd.Series([1, 2, 3])` / `pd.Series("score", [1, 2])` | same |
| `pd.read_csv("file.csv")` | same (types auto-detected) |
| `pd.concat([df1, df2])` | same |

### Inspecting

`df.head(n)`, `df.tail(n)`, `df.shape`, `df.columns`, `df.dtypes`,
`df.index`, `df.empty`, `df.size`, `df.info()`, `df.describe()`,
`df.show()` (aligned table string), `df.to_dict()`, `df.to_records()`

### Selecting & filtering

`df["col"]` → Series · `df[["a", "b"]]` → DataFrame ·
`df[df["score"] > 80]` boolean mask · `df.filter(row => ...)` ·
`df.where("score", ">", 80)` · `df.iloc[0]`, `df.iloc[[0, 2]]` ·
`df.loc[0]` · `df.select(cols)`, `df.drop(cols)`, `df.rename({...})`

### Transforming

`df.sort_values("score", false)` (second arg = ascending) ·
`df.groupby("city").sum()/mean()/count()/min()/max()/std()/median()` ·
`df.groupby("city").agg({"score": "mean"})` · `df.dropna()`,
`df.fillna(0)`, `df.fillna({...})` · `df.assign("bonus", [5, 5])` ·
`df["new"] = [...]` · `df.merge(other, "name")` /
`df.merge(other, "name", "left")` · `df.apply(fn, 1)` rows,
`df.apply(fn)` columns · `df.map(fn)` elementwise ·
`df.value_counts("city")` · `df.pipe(fn)` · `df.to_csv("out.csv")` ·
`df.copy()`

### Series

`sum() mean() min() max() median() std() count() head() tail()`
`unique() nunique() value_counts() sort_values() dropna() fillna(v)`
`map(fn) apply(fn) filter(fn) toList() show()` and elementwise
operators: `s + 1`, `s * 2`, `s > 80` (boolean mask Series),
`s1 + s2`.

## Honest deviations from pandas

- `print(df)` prints the object; use `print(df.show())` for the table.
- `describe()` returns a DataFrame whose first column is `stat`
  (pandas uses the index for stat names).
- `value_counts()` returns a DataFrame with `value` / `count` columns
  (pandas returns a Series indexed by value).
- `iloc[i]` / `loc[i]` return a Series of row values.
- `sort_values(by, ascending)` takes ascending as a positional
  argument instead of a keyword.
- Group order is first-seen order (pandas sorts groups by default).
- No MultiIndex, no datetime dtype, no plotting — yet.

## Tests

`tests/run_package_tests.py` checks SydraPandas against real pandas
on the same dataset, in both interpreter and compiled mode.

