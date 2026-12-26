#!/usr/bin/env python3
"""Sydra correctness test suite.

Every test runs in BOTH interpreter and compiled mode (unless marked
otherwise) and stdout must match the expected output exactly.
Error tests must fail cleanly in both modes: non-zero exit, a readable
"Sydra error" message, no Python traceback, no crash signal.

Run:  python3 tests/run_tests.py        (from the sydra folder)
"""
import pathlib, subprocess, sys, tempfile

HERE = pathlib.Path(__file__).resolve().parent
SYDRA = HERE.parent / "sydra.py"
TIMEOUT = 15

# (name, source, expected_stdout)            -> both modes, exact stdout
# (name, source, ("error", substring))       -> both modes, clean failure
# (name, source, expected, "interp")         -> interpreter only
# (name, source, expected, "compiled")       -> compiled only
TESTS = [
    # ---- variables & declaration styles ----
    ("typed_vars", 'int age = 26; String name = "Sajid"; double cgpa = 3.91; bool ok = true;\nprint(name); print(age); print(cgpa); print(ok);',
     "Sajid\n26\n3.91\ntrue\n"),
    ("var_let_const", 'var a = 1; let b = 2; const c = 3; print(a + b + c);', "6\n"),
    ("bare_assign", "university = \"BUBT\"; year = 2026; print(university); print(year);", "BUBT\n2026\n"),
    ("case_sensitive_vars", 'var name = "chhoto"; var Name = "boro"; print(name); print(Name);', "chhoto\nboro\n"),
    ("case_insensitive_types", 'STRING a = "x"; string b = "y"; StRiNg c = "z"; print(a); print(b); print(c);', "x\ny\nz\n"),
    ("nullable_null", "String? nickname; print(nickname); nickname = \"Sajid\"; print(nickname);", "null\nSajid\n"),
    ("reassign", "var x = 1; x = 2; x = x + 10; print(x);", "12\n"),
    ("compound_assign", "var x = 10; x += 5; x -= 3; x *= 2; x /= 4; x %= 4; print(x);", "2\n"),
    ("increment_decrement", "var i = 5; i++; i++; i--; print(i);", "6\n"),
    ("string_compound", 'var s = "Syd"; s += "ra"; print(s);', "Sydra\n"),
    ("declare_no_init", "var x; print(x);", "null\n"),
    # ---- operators ----
    ("arithmetic_precedence", "print(2 + 3 * 4); print((2 + 3) * 4); print(10 - 2 - 3); print(2 * 3 % 4);",
     "14\n20\n5\n2\n"),
    ("division", "print(7 / 2); print(6 / 3); print(1 / 3);", "3.5\n2\n0.333333333333333\n"),
    ("modulo_negative", "print(-7 % 3); print(7 % -3); print(10 % 3);", "2\n-2\n1\n"),
    ("comparisons", "print(3 < 5); print(3 > 5); print(5 <= 5); print(5 >= 6); print(4 == 4); print(4 != 4);",
     "true\nfalse\ntrue\nfalse\ntrue\nfalse\n"),
    ("equality_values", 'print([1, 2] == [1, 2]); print({"a": 1} == {"a": 1}); print("x" == "x"); print(null == null); print(null == 0); print(true == 1);',
     "true\ntrue\ntrue\ntrue\nfalse\ntrue\n"),
    ("logical_ops", "print(true && false); print(true || false); print(!true); print(1 < 2 && 3 < 4);",
     "false\ntrue\nfalse\ntrue\n"),
    ("short_circuit", """
int boom() { print("boom called"); return 1; }
print(false && boom() == 1);
print(true || boom() == 1);
print(true && boom() == 1);
""", "false\ntrue\nboom called\ntrue\n"),
    ("unary_minus", "print(-5); print(-(3 + 2)); var x = 8; print(-x);", "-5\n-5\n-8\n"),
    ("float_format", "print(0.1 + 0.2); print(2.5 * 4); print(1e3); print(1.5e-2);", "0.3\n10\n1000\n0.015\n"),
    ("big_int_arith", "print(1000000 * 1000000); print(9223372036854775807);", "1000000000000\n9223372036854775807\n"),
    # ---- strings ----
    ("template_string", 'String name = "Sajid"; var city = "Dinajpur"; print("Assalamu Alaikum, ${name} from ${city}");',
     "Assalamu Alaikum, Sajid from Dinajpur\n"),
    ("string_escapes", r'print("line1\nline2"); print("tab\there"); print("quote \"hi\""); print("back\\slash"); print("dollar \${name}");',
     'line1\nline2\ntab\there\nquote "hi"\nback\\slash\ndollar ${name}\n'),
    ("fstring_basic", 'def greet(name):\n    return f"Assalamu Alaikum, {name}"\nprint(greet("Sajid"))',
     "Assalamu Alaikum, Sajid\n"),
    ("fstring_expr_format", 'var cgpa = 3.91; print(f"CGPA: {cgpa:.2f}, age {26 + 1}, braces {{ok}}");',
     "CGPA: 3.91, age 27, braces {ok}\n"),
    ("fstring_single_quote_dict", "var d = {\"score\": 95}; print(f'score={d[\"score\"]}');",
     "score=95\n"),
    ("fstring_repr_interp", 'var name = "Sajid"; print(f"{name!r}");',
     "'Sajid'\n", "interp"),
    ("backtick_template", 'function greet(name) { return `Assalamu Alaikum, ${name}`; } console.log(greet("Sajid"));',
     "Assalamu Alaikum, Sajid\n"),
    ("backtick_expr_literal_dollar", 'const city = "Dinajpur"; console.log(`From ${city}, score ${80 + 15}, literal $name stays`);',
     "From Dinajpur, score 95, literal $name stays\n"),
    ("backtick_nested_multiline", 'var name = "Sajid"; print(`outer ${`inner ${name}`} done`); print(`one\ntwo ${name}`);',
     "outer inner Sajid done\none\ntwo Sajid\n"),
    ("string_concat_len", 'var s = "Syd" + "ra"; print(s); print(len(s)); print(len(""));', "Sydra\n5\n0\n"),
    ("string_index", 'var s = "Sydra"; print(s[0]); print(s[4]); print(s[-1]);', "S\na\na\n"),
    ("string_compare", 'print("apple" < "banana"); print("b" > "a"); print("same" == "same");', "true\ntrue\ntrue\n"),
    ("string_repeat", 'print("ab" * 3); print(2 * "xy"); print("z" * 0);', "ababab\nxyxy\n\n"),
    ("unicode_print", 'print("বাংলা"); print("দিনাজপুর");', "বাংলা\nদিনাজপুর\n"),
    ("string_aliasing", 'var a = "hello"; var b = a; a = a + " world"; print(a); print(b);',
     "hello world\nhello\n"),
    # ---- lists ----
    ("list_basics", "var xs = [10, 20, 30]; print(xs[0]); print(xs[2]); print(xs[-1]); print(len(xs)); print(xs);",
     "10\n30\n30\n3\n[10, 20, 30]\n"),
    ("list_append_assign", "var xs = []; append(xs, 1); append(xs, 2); xs[0] = 99; print(xs); print(len(xs));",
     "[99, 2]\n2\n"),
    ("list_concat", "print([1, 2] + [3]); print([]);", "[1, 2, 3]\n[]\n"),
    ("nested_list", "var m = [[1, 2], [3, 4]]; print(m[1][0]); print(m);", "3\n[[1, 2], [3, 4]]\n"),
    ("for_in_list", 'var fruits = ["aam", "lycheu", "kola"]; for fruit in fruits { print(fruit); }',
     "aam\nlycheu\nkola\n"),
    ("range_builtin", "print(range(5)); print(range(2, 5)); var s = 0; for i in range(10) { s += i; } print(s);",
     "[0, 1, 2, 3, 4]\n[2, 3, 4]\n45\n"),
    ("self_ref_list_print", "var a = [1]; append(a, a); print(a);", "[1, [...]]\n"),
    # ---- dicts ----
    ("dict_basics", 'var d = {"name": "Sajid", "age": 26}; print(d["name"]); print(d["age"]); print(len(d)); print(d);',
     "Sajid\n26\n2\n{age: 26, name: Sajid}\n"),
    ("dict_assign", 'var d = {}; d["x"] = 1; d["y"] = 2; d["x"] = 99; print(d["x"]); print(len(d)); d["x"] += 1; print(d["x"]);',
     "99\n2\n100\n"),
    ("dict_of_lists", 'var d = {"nums": [1, 2, 3]}; print(d["nums"][1]); append(d["nums"], 4); print(d["nums"]);',
     "2\n[1, 2, 3, 4]\n"),
    ("dict_many_keys", """
var d = {};
var i = 0;
while (i < 1000) { d["k${i}"] = i * 2; i++; }
print(len(d)); print(d["k0"]); print(d["k999"]); print(d["k500"]);
""", "1000\n0\n1998\n1000\n"),
    # ---- control flow ----
    ("if_else", 'var x = 7; if (x > 10) { print("big"); } else { print("small"); } if (x == 7) { print("seven"); }',
     "small\nseven\n"),
    ("else_if_chain", """
int grade(int s) {
    if (s >= 90) { return 1; } else if (s >= 80) { return 2; } else { return 3; }
}
print(grade(95)); print(grade(85)); print(grade(50));
""", "1\n2\n3\n"),
    ("while_loop", "var i = 1; var s = 0; while (i <= 100) { s += i; i++; } print(s);", "5050\n"),
    ("break_continue", """
var i = 0; var s = 0;
while (true) {
    i++;
    if (i > 10) { break; }
    if (i % 2 == 0) { continue; }
    s += i;
}
print(s);
""", "25\n"),
    ("nested_loops", """
var total = 0;
for i in range(5) { for j in range(5) { total += i * j; } }
print(total);
""", "100\n"),
    # ---- functions ----
    ("typed_function", "int add(int a, int b) { return a + b; } print(add(10, 32));", "42\n"),
    ("untyped_function", "add(a, b) { return a + b; } print(add(2, 3));", "5\n"),
    ("arrow_function", "int square(int x) => x * x; print(square(9));", "81\n"),
    ("recursion_fib", """
int fib(int n) { if (n < 2) { return n; } return fib(n - 1) + fib(n - 2); }
print(fib(20));
""", "6765\n"),
    ("mutual_recursion", """
bool isEven(int n) { if (n == 0) { return true; } return isOdd(n - 1); }
bool isOdd(int n) { if (n == 0) { return false; } return isEven(n - 1); }
print(isEven(10)); print(isOdd(7));
""", "true\ntrue\n"),
    ("no_return_null", "void greet() { print(\"hi\"); } print(greet());", "hi\nnull\n"),
    ("function_reads_global", "var factor = 10; int scale(int x) { return x * factor; } print(scale(5));", "50\n"),
    ("function_local_scope", """
var x = 1;
int f() { x = 99; return x; }
print(f()); print(x);
""", "99\n1\n"),
    ("deep_recursion_ok", """
int count(int n) { if (n == 0) { return 0; } return count(n - 1) + 1; }
print(count(500));
""", "500\n"),
    # ---- classes ----
    ("class_basics", """
class Person {
    String name;
    int age;
    String introduce() { return "I am ${name}, age ${age}"; }
}
var p = Person("Sajidur Rahman", 26);
print(p.introduce()); print(p.name); print(p.age); print(p);
""", "I am Sajidur Rahman, age 26\nSajidur Rahman\n26\n<Person object>\n"),
    ("class_extends", """
class Person {
    String name;
    String who() { return "Person ${name}"; }
}
class Student extends Person {
    String university;
    String who() { return "Student ${name} at ${university}"; }
}
var s = Student("Sajid", "BUBT");
print(s.who()); print(s.name); print(s.university);
""", "Student Sajid at BUBT\nSajid\nBUBT\n"),
    ("class_field_mutation", """
class Counter {
    int n;
    int inc() { n = n + 1; return n; }
}
var c = Counter(0);
print(c.inc()); print(c.inc()); print(c.n);
""", "1\n2\n2\n"),
    ("class_this", """
class Box {
    int v;
    int get() { return this.v; }
}
var b = Box(42);
print(b.get());
""", "42\n"),
    ("two_objects_independent", """
class Counter { int n; int inc() { n += 1; return n; } }
var a = Counter(0); var b = Counter(100);
a.inc(); a.inc(); b.inc();
print(a.n); print(b.n);
""", "2\n101\n"),
    # ---- builtins ----
    ("print_multi", 'print("age", 26, true, null);', "age 26 true null\n"),
    ("math_builtins", "print(sqrt(16)); print(exp(0)); print(sqrt(2) > 1.41 && sqrt(2) < 1.42);", "4\n1\ntrue\n"),
    ("random_range", "var r = random(0, 1); print(r >= 0 && r <= 1);", "true\n"),
    ("file_io", """
var written = writeFile("test_output.txt", "Hello Sydra");
print(written);
print(readFile("test_output.txt"));
""", "11\nHello Sydra\n"),
    ("comments", "// line comment\n# hash comment\nprint(1); // trailing\nprint(2);", "1\n2\n"),
    ("main_called", 'int main() { print("from main"); return 0; } print("top level");', "top level\nfrom main\n"),
    # ---- 2026-12-14 gap closure: Python/Dart/JS parity ----
    ("len_property", 'var fruits = ["aam", "kola", "lycheu"]; var text = "Sydra"; var d = {"a": 1}; print(fruits.len); print(text.len); print(d.len); print(fruits.length); print(fruits.first); print(fruits.last); print(fruits.isEmpty);',
     "3\n5\n1\n3\naam\nlycheu\nfalse\n"),
    ("try_catch_finally", """
try { print(1 / 0); } catch (e) { print("caught: ${e}"); } finally { print("fin"); }
try { throw "oops"; } catch e { print("thrown ${e}"); }
try { print("ok"); } catch (e) { print("no"); } else { print("else"); } finally { print("done"); }
""", "caught: division by zero\nfin\nthrown oops\nok\nelse\ndone\n"),
    ("try_finally_return_break", """
String f() { try { return "ret"; } finally { print("f-fin"); } }
print(f());
for i in range(5) {
    try { if (i == 2) { break; } print(i); } finally { print("loop-fin ${i}"); }
}
""", "f-fin\nret\n0\nloop-fin 0\n1\nloop-fin 1\nloop-fin 2\n"),
    ("switch_statement", """
for n in [1, 2, 3, 9] {
    switch (n) {
        case 1: print("one"); break;
        case 2:
        case 3: print("two-three"); break;
        default: print("other");
    }
}
""", "one\ntwo-three\ntwo-three\nother\n"),
    ("const_enforced", """
const fixed = 3;
try { fixed = 4; } catch (e) { print("blocked: ${e}"); }
print(fixed);
final later;
later = 7;
try { later = 8; } catch (e) { print("final blocked"); }
print(later);
""", "blocked: cannot reassign const 'fixed'\n3\nfinal blocked\n7\n"),
    ("default_and_named_params", """
String greet(String name = "guest", String punct = "!") { return "hi ${name}${punct}"; }
print(greet());
print(greet("Sajid"));
print(greet(punct = "?"));
print(greet(name: "Sajid", punct: "."));
int area({required int w, int h = 10}) { return w * h; }
print(area(w: 4));
print(area(w: 4, h: 5));
""", "hi guest!\nhi Sajid!\nhi guest?\nhi Sajid.\n40\n20\n"),
    ("rest_and_kwargs", """
int total(int first, ...rest) { var s = first; for x in rest { s += x; } return s; }
print(total(1, 2, 3, 4));
int show(**kw) { return kw["x"] + kw["y"]; }
print(show(x = 10, y = 32));
var opts = {"x": 1, "y": 2};
print(show(**opts));
""", "10\n42\n3\n"),
    ("template_expressions", 'var x = 5; print("x+1=${x + 1} sq=${x * x} list=${[1, 2]}"); print("plain $x");',
     "x+1=6 sq=25 list=[1, 2]\nplain 5\n"),
    ("optional_chain_and_assign", """
var user = null;
print(user?.name);
print(user?.greet());
user ??= {"name": "Sajid"};
print(user.name);
user ??= {"name": "Other"};
print(user.name);
var flag = false;
flag ||= true;
print(flag);
var n = 5;
n &&= 9;
print(n);
""", "null\nnull\nSajid\nSajid\ntrue\n9\n"),
    ("spread_collections_and_call", """
var base = [1, 2];
var all = [...base, 3];
print(all);
var person = {"name": "Sajid", "age": 26};
var full = {...person, "city": "Dinajpur"};
print(full);
int add3(int a, int b, int c) { return a + b + c; }
print(add3(...all));
print([...base, ...base]);
""", "[1, 2, 3]\n{age: 26, city: Dinajpur, name: Sajid}\n6\n[1, 2, 1, 2]\n"),
    ("destructuring", """
var person = {"name": "Sajid", "age": 26, "city": "Dinajpur"};
var {name, age: years, ...rest} = person;
print(name); print(years); print(rest);
var [a, b, ...tail] = [1, 2, 3, 4];
print(a); print(b); print(tail);
var [x, y] = [1, 2];
[x, y] = [y, x];
print(x); print(y);
var [p, q = 99] = [7];
print(p); print(q);
""", "Sajid\n26\n{city: Dinajpur}\n1\n2\n[3, 4]\n2\n1\n7\n99\n"),
    ("enum_values", """
enum Color { red, green, blue }
print(Color.red);
print(Color.values);
enum Status { ok = 200, missing = 404 }
print(Status.ok);
print(Status.missing);
""", "Color.red\n[Color.red, Color.green, Color.blue]\n200\n404\n"),
    ("getter_setter_static_constructor", """
class Counter {
    static int made = 0;
    int value;
    Counter(this.value) { Counter.made += 1; }
    static String label() { return "counters: ${Counter.made}"; }
    int get doubled { return value * 2; }
    set doubled(int v) { value = v / 2; }
    String toString() { return "Counter(${value})"; }
}
var c = Counter(21);
print(c.doubled);
c.doubled = 100;
print(c.value);
print(Counter.label());
print(c);
""", "42\n50\ncounters: 1\nCounter(50)\n"),
    ("super_and_inheritance", """
class Animal {
    String name;
    String sound() { return "..."; }
    String describe() { return "${name} says ${sound()}"; }
}
class Cat extends Animal {
    String sound() { return "meow"; }
    String parentSound() { return super.sound(); }
}
var cat = Cat("Mimi");
print(cat.describe());
print(cat.parentSound());
print(cat is Cat);
print(cat is Animal);
print(cat is not String);
""", "Mimi says meow\n...\ntrue\ntrue\ntrue\n"),
    ("comprehensions", """
print([v * v for v in range(5) if v % 2 == 0]);
print({"k" + str(v): v * v for v in range(3)});
print([a + b for a in [1, 2] for b in [10, 20]]);
print([name for {name} in [{"name": "Sajid"}, {"name": "Rahim"}]]);
""", "[0, 4, 16]\n{k0: 0, k1: 1, k2: 4}\n[11, 21, 12, 22]\n[Sajid, Rahim]\n"),
    ("range_syntax_and_slices", """
for i in 1..4 { print(i); }
print(1..=3);
var xs = [10, 20, 30, 40, 50];
print(xs[1:3]);
print(xs[:2]);
print(xs[::2]);
print("hello"[1:3]);
""", "1\n2\n3\n[1, 2, 3]\n[20, 30]\n[10, 20]\n[10, 30, 50]\nel\n"),
    ("power_bitwise_is", """
print(2 ** 10);
print(2 ** 3 ** 2);
print(6 & 3);
print(6 | 3);
print(6 ^ 3);
print(1 << 4);
print(64 >> 2);
print(~5);
print(5 is int);
print("x" is String);
print([1] is List);
""", "1024\n512\n2\n7\n5\n16\n16\n-6\ntrue\ntrue\ntrue\n"),
    ("do_while_loop_else_assert_del", """
var i = 0;
do { i++; } while (i < 3);
print(i);
for x in [1, 2] { print(x); } else { print("for-else"); }
var j = 0;
while (j < 2) { j++; } else { print("while-else"); }
assert(i == 3, "i must be 3");
print("assert ok");
var d = {"a": 1, "b": 2};
del d["a"];
print(d);
d["a"] = 9;
print(d);
""", "3\n1\n2\nfor-else\nwhile-else\nassert ok\n{b: 2}\n{a: 9, b: 2}\n"),
    ("math_json_object_console", """
print(Math.sqrt(25));
print(Math.PI > 3.14 && Math.PI < 3.15);
print(JSON.stringify({"a": 1}));
var parsed = JSON.parse("[1, 2, 3]");
print(parsed);
print(Object.keys({"name": "Sajid", "age": 26}));
console.log("console", 42);
print(Array.isArray(parsed));
""", "5\ntrue\n{\"a\": 1}\n[1, 2, 3]\n[name, age]\nconsole 42\ntrue\n"),
    ("anonymous_fn_argument", """
fn apply(f, v) { return f(v); }
print(apply(fn(x) { return x * 2; }, 21));
print([1, 2, 3].map(fn(x) { return x * 10; }));
var g = function(x) { return x + 1; };
print(g(41));
var h = fn(x = 5) => x * 2;
print(h());
print(fn(x) { return x - 1; }(43));
""", "42\n[10, 20, 30]\n42\n10\n42\n"),
    ("chr_ord_builtins", """
print(chr(65));
print(ord("A"));
print(chr(2453));
print(ord(chr(128512)));
print(len(chr(0)));
var s = "";
for i in range(5) { s = s + chr(97 + i); }
print(s);
try { print(chr(-1)); } catch (e) { print(e); }
try { print(ord("ab")); } catch (e) { print(e); }
try { print(chr(55296)); } catch (e) { print(e); }
""", "A\n65\n\u0995\n128512\n1\nabcde\n"
     "chr() code point out of range (0..1114111, no surrogates)\n"
     "ord() needs a one-character string, e.g. ord(\"A\")\n"
     "chr() code point out of range (0..1114111, no surrogates)\n"),
    ("collection_string_methods", """
var xs = [1, 2, 3, 4];
print(xs.reduce((a, b) => a + b, 0));
print(xs.find((x) => x > 2));
print(xs.every((x) => x > 0));
print(xs.some((x) => x > 3));
print("abc".repeat(3));
print("5".padStart(3, "0"));
print("hello".charAt(1));
var d = {"a": 1};
print(d.get("missing", 42));
print(d.entries());
""", "10\n3\ntrue\ntrue\nabcabcabc\n005\ne\n42\n[[a, 1]]\n"),
    ("conversions_enumerate_zip", """
print(int("42"));
print(float("2.5"));
print(str(99));
print(bool(0));
print(enumerate(["a", "b"]));
print(zip([1, 2], ["a", "b"]));
print(unique([1, 1, 2, 2, 3]));
print(all([true, true]));
print(any([false, true]));
""", "42\n2.5\n99\nfalse\n[[0, a], [1, b]]\n[[1, a], [2, b]]\n[1, 2, 3]\ntrue\ntrue\n"),
    ("dict_shorthand_unquoted_set", """
var shorthand = "Sajid";
var person = {name: "Sajid", age: 26, shorthand};
print(person);
print(person.name);
person.city = "Dinajpur";
print(person.city);
print({1, 2, 2, 3});
var key = "dynamic";
var d = {(key): 5};
print(d["dynamic"]);
""", "{age: 26, name: Sajid, shorthand: Sajid}\nSajid\nDinajpur\n[1, 2, 3]\n5\n"),
    ("multiple_chained_tuple_assign", """
var a = 1, b = 2;
print(a + b);
var x;
var y;
x = y = 5;
print(x); print(y);
var p;
var q;
p, q = 3, 4;
print(p); print(q);
""", "3\n5\n5\n3\n4\n"),
    ("numeric_literals_comments_triple", '''
/* block
   comment */
print(0xFF);
print(0b101);
print(0o17);
print(1_000_000);
print(.5);
var text = """line one
line two""";
print(text);
''', "255\n5\n15\n1000000\n0.5\nline one\nline two\n"),
    ("interface_abstract_typedef_generics", """
interface Shape { double area(); }
abstract class Named { String name; }
typedef Score = int;
class Square extends Named implements Shape {
    double side;
    double area() { return side * side; }
}
List<int> nums = [1, 2, 3];
print(nums);
var sq = Square("box", 3);
print(sq.name);
print(sq.area());
""", "[1, 2, 3]\nbox\n9\n"),
    ("global_keyword", """
var counter = 0;
void bump() { global counter; counter += 1; }
bump(); bump();
print(counter);
""", "2\n"),
    ("dict_merge_operators", """
var a = {"x": 1};
var b = {"y": 2};
print(a + b);
print(a | b);
print(a);
""", "{x: 1, y: 2}\n{x: 1, y: 2}\n{x: 1}\n"),
    ("method_named_get_set", """
class Box {
    int v;
    int get() { return this.v; }
    int set(int x) { this.v = x; return x; }
}
var b = Box(42);
print(b.get());
print(b.set(7));
print(b.get());
""", "42\n7\n7\n"),
    ("err_const_reassign", "const x = 1; x = 2;", ("error", "const")),
    ("err_throw_uncaught", 'throw "boom";', ("error", "boom")),
    ("err_assert_fail", 'assert(1 == 2, "math broke");', ("error", "math broke")),
    ("err_required_named_missing", """
int area({required int w, int h = 10}) { return w * h; }
print(area());
""", ("error", "required")),
    ("err_unknown_named_arg", """
int f(int x) { return x; }
print(f(y = 1));
""", ("error", "named")),
    # ---- interpreter-only additions ----
    ("interp_named_plus_spread", """
int f(int a, int b = 2) { return a + b; }
var xs = [10];
print(f(...xs, b = 5));
""", "15\n", "interp"),
    ("interp_dict_int_keys", "var d = {1: \"one\", 2: \"two\"}; print(d[1]); print(d);",
     "one\n{1: one, 2: two}\n", "interp"),
    ("interp_late_uninitialized", "late int x; print(x);", ("error", "late"), "interp"),
    # ---- error cases: both modes must fail cleanly ----
    ("err_undefined_var", "print(doesNotExist);", ("error", "doesNotExist")),
    ("err_div_zero", "print(1 / 0);", ("error", "zero")),
    ("err_mod_zero", "print(5 % 0);", ("error", "zero")),
    ("err_index_range", "var xs = [1, 2]; print(xs[5]);", ("error", "out of range")),
    ("err_missing_key", 'var d = {"a": 1}; print(d["b"]);', ("error", "")),
    ("err_type_arith", 'print("a" - 1);', ("error", "")),
    ("err_len_number", "print(len(5));", ("error", "")),
    ("err_undefined_function", "print(noSuchFunction(1));", ("error", "noSuchFunction")),
    ("err_syntax", "var x = ;", ("error", "")),
    ("err_unterminated_string", 'print("hello);', ("error", "")),
    ("err_unexpected_char", "print(1 @ 2);", ("error", "")),
    ("err_missing_method", "class A { int x; } var a = A(1); print(a.nope());", ("error", "")),
    ("err_missing_field", "class A { int x; } var a = A(1); print(a.y);", ("error", "")),
    ("err_append_non_list", "var x = 5; append(x, 1);", ("error", "")),
    ("err_string_index_assign", 'var s = "abc"; s[0] = "x";', ("error", "")),
    ("err_compare_mixed", 'print(1 < "a");', ("error", "")),
    ("err_deep_recursion", """
int f(int n) { return f(n + 1); }
print(f(0));
""", ("error", "recursion")),
    # ---- interpreter only ----
    ("interp_import_math", "import math as m; print(m.sqrt(25));", "5\n", "interp"),
    ("interp_type_enforced", 'int x = "hello"; print(x);', ("error", "int"), "interp"),
    ("interp_null_safety", "int x = null; print(x);", ("error", "null"), "interp"),
    ("interp_async", """
async String fetch() { return "data"; }
print(await fetch());
""", "data\n", "interp"),
    ("interp_string_methods", 'var s = "sydra"; print(s.upper());', "SYDRA\n", "interp"),
    # ---- compiled only ----
    # `import sydranumpy` is inlined when compiled, so np.mean runs.
    ("compiled_sydranumpy", "import sydranumpy as np; print(np.mean([1, 2])); print(\"after\");",
     "1.5\nafter\n", "compiled"),
    ("compiled_async_rejected", "async String f() { return \"x\"; } print(1);", ("error", "async"), "compiled"),
    ("compiled_server_rejected", "server(8080, 1);", ("error", "server"), "compiled"),
    ("compiled_dict_int_key_rejected", 'var d = {5: "x"}; print(d);', ("error", "dict key"), "compiled"),
    ("compiled_huge_int_rejected", "print(99999999999999999999999);", ("error", "too large"), "compiled"),
]

def run_one(mode, src, workdir):
    prog = workdir / "prog.syd"
    prog.write_text(src, encoding="utf-8")
    if mode == "interp":
        cmd = [sys.executable, str(SYDRA), "run", str(prog)]
        return subprocess.run(cmd, capture_output=True, text=True,
                              timeout=TIMEOUT, cwd=workdir)
    exe = workdir / "prog"
    c = subprocess.run([sys.executable, str(SYDRA), "compile", str(prog), "-o", str(exe)],
                       capture_output=True, text=True, timeout=TIMEOUT, cwd=workdir)
    if c.returncode != 0:
        return c  # compile failure is the result (error tests expect this)
    return subprocess.run([str(exe)], capture_output=True, text=True,
                          timeout=TIMEOUT, cwd=workdir)

def check(name, mode, src, expected):
    with tempfile.TemporaryDirectory() as td:
        workdir = pathlib.Path(td)
        try:
            r = run_one(mode, src, workdir)
        except subprocess.TimeoutExpired:
            return f"TIMEOUT after {TIMEOUT}s"
        if isinstance(expected, tuple):  # error case
            if r.returncode == 0:
                return f"expected failure but exited 0, stdout={r.stdout!r}"
            if r.returncode < 0:
                return f"CRASHED with signal {-r.returncode}"
            if "Traceback" in r.stderr:
                return f"unclean Python traceback:\n{r.stderr}"
            if expected[1] and expected[1].lower() not in (r.stderr + r.stdout).lower():
                return f"error message missing {expected[1]!r}: {r.stderr.strip()!r}"
            return None
        if r.returncode != 0:
            return f"exited {r.returncode}: {r.stderr.strip()}"
        if r.stdout != expected:
            return f"stdout {r.stdout!r} != expected {expected!r}"
        return None

def main():
    passed = failed = 0
    failures = []
    for test in TESTS:
        name, src, expected = test[0], test[1], test[2]
        modes = [test[3]] if len(test) > 3 else ["interp", "compiled"]
        for mode in modes:
            problem = check(name, mode, src, expected)
            if problem is None:
                passed += 1
            else:
                failed += 1
                failures.append((name, mode, problem))
                print(f"FAIL {name} [{mode}]: {problem}")
    print(f"\n{passed} passed, {failed} failed, {passed + failed} total checks "
          f"({len(TESTS)} tests)")
    return 1 if failed else 0

if __name__ == "__main__":
    sys.exit(main())
