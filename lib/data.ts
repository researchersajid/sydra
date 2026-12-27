export type Demo = { code: string; out: string };
// Hero demo: short on purpose — less code, clear result (Sajid, 2026-12-26).
// Every snippet verified on the real engine; outputs are exact.
export const heroDemos: Record<string, Demo> = {
  "students": {
    "code": "var scores = {\"Rahim\": 92, \"Fatema\": 88, \"Karim\": 67, \"Nusrat\": 45};\nvar passed = [name for name in scores if scores[name] >= 60];\nprint(\"Passed: ${passed}\");\nprint(\"Top score: ${max(scores.values())}\");",
    "out": "Passed: [Rahim, Fatema, Karim]\nTop score: 92"
  },
  "cart": {
    "code": "var cart = {\"Keyboard\": 1450, \"Mouse\": 650, \"Stand\": 2200};\nvar total = sum(cart.values());\nprint(\"Items: ${cart.len}   Total: ৳${total}\");\nprint(total > 4000 ? \"Free delivery!\" : \"Delivery: 60 taka\");",
    "out": "Items: 3   Total: ৳4300\nFree delivery!"
  },
  "typed": {
    "code": "class Student {\n    String name;\n    int score;\n    String grade() => score >= 80 ? \"A\" : \"B\";\n}\nvar s = Student(\"Rahim\", 92);\nString? nickname;\nprint(\"${s.name}: ${s.score} (${s.grade()})\");\nprint(nickname ?? \"Nickname: not set (null-safe)\");",
    "out": "Rahim: 92 (A)\nNickname: not set (null-safe)"
  }
};
export const styleDemos: Record<string, Demo> = {
  "native": {
    "code": "class Student { name; int score = 0; }\nfn grade(score) {\n    match score {\n        case 90..100 => return \"A\";\n        case 80..89 => return \"B\";\n        case _ => return \"keep learning\";\n    }\n}\nvar students = [Student(\"Rahim\", 92), Student(\"Karim\", 67)];\nprint(\"${students[0].name}: ${grade(students[0].score)}\");\nprint(\"Top: ${max([92, 67, 88])}\");\nprint(reverse(\"Sydra\"));",
    "out": "Rahim: A\nTop: 92\nardyS"
  },
  "python": {
    "code": "students = [\n    {\"name\": \"Rahim\", \"score\": 92},\n    {\"name\": \"Karim\", \"score\": 67},\n    {\"name\": \"Fatema\", \"score\": 88},\n    {\"name\": \"Nusrat\", \"score\": 45},\n]\npassed = [s[\"name\"] for s in students if s[\"score\"] >= 60]\ntop = max([s[\"score\"] for s in students])\nprint(\"Passed:\", passed)\nprint(\"Top score:\", top)",
    "out": "Passed: [Rahim, Karim, Fatema]\nTop score: 92"
  },
  "js": {
    "code": "const cart = [\n  { item: \"Keyboard\", price: 1450, qty: 1 },\n  { item: \"Mouse\", price: 650, qty: 2 },\n  { item: \"Monitor stand\", price: 2200, qty: 1 },\n];\nvar total = 0;\nfor (var p in cart) {\n    total = total + p.price * p.qty;\n}\nprint(`Items: ${cart.len}, Total: ${total} taka`);\nprint(total > 4000 ? \"Free delivery!\" : \"Delivery: 60 taka\");",
    "out": "Items: 3, Total: 4950 taka\nFree delivery!"
  },
  "dart": {
    "code": "class Student {\n    String name;\n    int score;\n    String grade() {\n        if (score >= 80) { return \"A\"; }\n        if (score >= 60) { return \"B\"; }\n        return \"C\";\n    }\n    String describe() {\n        var g = grade();\n        return \"${name}: ${score} (${g})\";\n    }\n}\nvar cls = [Student(\"Rahim\", 92), Student(\"Fatema\", 88), Student(\"Nusrat\", 45)];\nfor (var s in cls) {\n    print(s.describe());\n}\nString? nickname;\nif (nickname == null) {\n    print(\"Nickname: not set (null-safe)\");\n}",
    "out": "Rahim: 92 (A)\nFatema: 88 (A)\nNusrat: 45 (C)\nNickname: not set (null-safe)"
  },
  "rust": {
    "code": "fn divide(a, b) {\n    if (b == 0) { return Err(\"divide by zero\"); }\n    return Ok(a / b);\n}\nprint(divide(10, 2).map(x => x + 1).unwrap());\nprint(divide(10, 0).unwrapOr(-1));\nprint(Some(5).andThen(x => Some(x * 2)).unwrap());\nprint(None_().unwrapOr(0));",
    "out": "6\n-1\n10\n0"
  },
  "go": {
    "code": "let ch = Channel(2);\nfn worker(n) {\n    ch.send(n * n);\n}\nlet t1 = spawn(worker, 3);\nlet t2 = spawn(worker, 4);\nprint(ch.recv() + ch.recv());\nawait t1;\nawait t2;\nprint(\"jobs done together\");",
    "out": "25\njobs done together"
  }
};
export type Chapter = { id: string; title: string; body: string; code: string; out: string; status?: string; note?: string; tryIt?: boolean };
export const chapters: Chapter[] = [
  {
    "id": "intro",
    "title": "Introduction",
    "body": "Sydra has its own native style first — short human words, a plain class, match — and it is the default this tutorial teaches. Around it, Sydra takes the best idea of five languages: Python ease, JavaScript flow, Dart structure, Rust visible errors, Go work-at-the-same-time. Know any one of the five? You can already read Sydra.",
    "code": "print(\"Hello, Sydra!\")",
    "out": "Hello, Sydra!"
  },
  {
    "id": "first",
    "title": "First Program",
    "body": "No main() is required — code runs top to bottom, like Python. Template strings use ${} like JavaScript and Dart.",
    "code": "String name = \"Ayesha\";\nvar city = \"Dhaka\";\nprint(\"Hello, ${name} from ${city}!\");",
    "out": "Hello, Ayesha from Dhaka!"
  },
  {
    "id": "variables",
    "title": "Variables & Types",
    "body": "Declare variables three ways: Dart-style typed, JavaScript-style var/let/const, or Python-style plain assignment. Types are checked when you declare them.",
    "code": "int age = 26;\nconst pi = 3.14159;\nvar city = \"Dhaka\";\nscore = 95;\nprint(age);\nprint(pi);\nprint(city);\nprint(score);",
    "out": "26\n3.14159\nDhaka\n95"
  },
  {
    "id": "null",
    "title": "Null Safety",
    "body": "A type with ? may hold null (Dart style). The ?? operator gives a fallback value.",
    "code": "String? nickname;\nprint(nickname);\nprint(nickname ?? \"no nickname\");\nnickname = \"Ash\";\nprint(nickname ?? \"no nickname\");",
    "out": "null\nno nickname\nAsh"
  },
  {
    "id": "operators",
    "title": "Operators",
    "body": "Arithmetic, comparison and logical operators work as you expect from Python, JavaScript and Dart.",
    "code": "print(7 + 3);\nprint(7 * 3);\nprint(7 / 2);\nprint(7 % 3);\nprint(2 ** 10);\nprint(5 > 3 && 2 < 4);",
    "out": "10\n21\n3.5\n1\n1024\ntrue"
  },
  {
    "id": "conditions",
    "title": "Conditions (if / else)",
    "body": "Use if, else if and else with { } blocks.",
    "code": "int score = 82;\nif (score >= 90) {\n    print(\"A grade\");\n} else if (score >= 70) {\n    print(\"B grade\");\n} else {\n    print(\"Keep practicing\");\n}",
    "out": "B grade"
  },
  {
    "id": "loops",
    "title": "Loops",
    "body": "for-in over a list (Python style), range() for numbers, while for conditions.",
    "code": "for (int i in range(1, 4)) {\n    print(\"Day ${i}\");\n}\nvar fruits = [\"mango\", \"lychee\", \"banana\"];\nfor (var f in fruits) {\n    print(f);\n}",
    "out": "Day 1\nDay 2\nDay 3\nmango\nlychee\nbanana"
  },
  {
    "id": "functions",
    "title": "Functions",
    "body": "Dart-style typed functions, arrow functions with =>, and Python-style def all work.",
    "code": "int add(int a, int b) {\n    return a + b;\n}\nint square(int x) => x * x;\ndef greet(name):\n    return f\"Hello, {name}\"\nprint(add(10, 32));\nprint(square(9));\nprint(greet(\"Ayesha\"));",
    "out": "42\n81\nHello, Ayesha"
  },
  {
    "id": "lists",
    "title": "Lists",
    "body": "Lists use [ ] like Python and JavaScript. Comprehensions and slicing come from Python.",
    "code": "var scores = [80, 95, 60, 70];\nprint(scores[0]);\nprint(scores.len);\nvar passed = [s for s in scores if s >= 70];\nprint(passed);\nprint(scores[1:3]);",
    "out": "80\n4\n[80, 95, 70]\n[95, 60]"
  },
  {
    "id": "dicts",
    "title": "Dictionaries",
    "body": "Dictionaries (maps) use { } with string keys, like Python dicts and JavaScript objects.",
    "code": "var person = {\"name\": \"Ayesha\", \"city\": \"Dhaka\", \"age\": 26};\nprint(person[\"name\"]);\nprint(person[\"city\"]);\nperson[\"age\"] = 27;\nprint(person[\"age\"]);",
    "out": "Ayesha\nDhaka\n27"
  },
  {
    "id": "strings",
    "title": "Strings & Templates",
    "body": "Template strings with ${}, Python f-strings, and JavaScript backticks are all supported.",
    "code": "var name = \"Ayesha\";\nprint(\"Hello, ${name}!\");\nprint(f\"Hello, {name}!\");\nprint(`Hello, ${name}!`);\nprint(\"sydra\".upper());",
    "out": "Hello, Ayesha!\nHello, Ayesha!\nHello, Ayesha!\nSYDRA"
  },
  {
    "id": "classes",
    "title": "Classes & OOP",
    "body": "Native Sydra keeps class simple: just class Student { name; age; } — no extra data word before it. The constructor and equality come automatically, and data class stays only as an optional familiar spelling. Methods and extends inheritance work too, including multiple inheritance: class Duck extends Flyer, Swimmer gets both parents' methods.",
    "status": "Native style · plain class",
    "note": "In development for the next release, print(s) also becomes readable — Student(name: Rahim, age: 20). Today's public v0.1.0 prints <Student object>, so the example below prints the fields, which works the same in both.",
    "code": "class Student { name; age; }\nvar s = Student(\"Rahim\", 20);\nprint(s.name, s.age);\nprint(s == Student(\"Rahim\", 20));\nclass Animal {\n    String name;\n    String speak() { return \"${name} makes a sound\"; }\n}\nclass Dog extends Animal {\n    String speak() { return \"${name} says woof\"; }\n}\nprint(Dog(\"Rex\").speak());",
    "out": "Rahim 20\ntrue\nRex says woof"
  },
  {
    "id": "errors",
    "title": "Error Handling",
    "body": "try / catch / finally, switch and enum.",
    "code": "try {\n    print(1 / 0);\n} catch (e) {\n    print(\"caught: ${e}\");\n} finally {\n    print(\"finally always runs\");\n}\nswitch (2) {\n    case 1: print(\"one\"); break;\n    case 2: print(\"two\"); break;\n    default: print(\"other\");\n}",
    "out": "caught: division by zero\nfinally always runs\ntwo"
  },
  {
    "id": "human",
    "title": "Human-Level Words",
    "body": "Say the word, the job is done: reverse, average, upper, first, last, clamp, words, join. One word instead of a loop — less writing, more output. Works interpreted and compiled.",
    "code": "print(reverse(\"Sydra\"));\nprint(average([92, 88]));\nprint(upper(\"sydra\"));\nprint(first([92, 88]));",
    "out": "ardyS\n90\nSYDRA\n92"
  },
  {
    "id": "rust-go",
    "title": "Rust Safety, Go Teamwork",
    "body": "Rust power: attempt turns a crash into Err you can see and handle; Ok/Some carry success. Go power: spawn starts a job now, Channel is a pipe between jobs. Honest limit: jobs share one core today — waiting overlaps, heavy maths does not speed up yet.",
    "code": "var r = attempt(() => 10 / 0);\nprint(r);\nprint(Ok(5).unwrapOr(0));\nprint(None_().unwrapOr(-1));",
    "out": "Err(division by zero)\n5\n-1"
  },
  {
    "id": "async",
    "title": "Async: Jobs at the Same Time",
    "body": "Calling an async function starts the job now; await waits for its result. delay(ms) waits without blocking other jobs, so two 300 ms waits started together finish in about 300 ms, not 600. waitAll collects many results at once. Honest limit: jobs share one core today — waiting overlaps, heavy maths does not speed up yet. In today's public v0.1.0 this chapter is interpreted mode; compiled async/spawn/Channel coverage is in development for the next release.",
    "code": "async fn load(name, ms) {\n    await delay(ms);\n    return name + \" ready\";\n}\nvar t1 = load(\"Book\", 300);\nvar t2 = load(\"Tutorial\", 300);\nprint(await t1);\nprint(await t2);",
    "out": "Book ready\nTutorial ready"
  },
  {
    "id": "packages",
    "title": "Packages: sydra add",
    "body": "Install a package with one short command — sydra add sydrapandas — then import it by its real name: import sydrapandas as pd. SydraPandas is tables, SydraNumPy is arrays, SydraJSON is JSON tools. They are also on PyPI: pip install sydrapandas or uv add sydrapandas. Built-in libraries (math, json, statistics and more) need no install at all. Next chapter keeps the words honest: a package/library is something you import for one job (database, cache, vector search, queue, CSV, log, validation); a framework gives your app its structure (SydraWeb for web/API, SydraCLI for command tools). Those two frameworks and seven new packages are in development for the next release, not in today's registry or download yet.",
    "code": "import sydrapandas as pd;\nvar df = pd.DataFrame({\"name\": [\"Rahim\", \"Fatema\"], \"score\": [92, 88]});\nprint(df[\"score\"].mean());",
    "out": "90"
  },
  {
    "id": "frameworks",
    "title": "Frameworks & Packages for Real Apps",
    "body": "Two real frameworks and seven packages/libraries are growing beside the language — the words matter. Frameworks give your app its structure: SydraWeb (websites and APIs) and SydraCLI (command-line tools). Packages are libraries you import for one job: SydraDB (keep and search app data), SydraValidate (catch bad form/API data), SydraCache (keep often-needed data close), SydraVector (Chroma-like vector search with document chunking for RAG-style apps), SydraQueue (priority jobs with retry), SydraCSV (table text in and out) and SydraLog (structured logs). The example chunks a document and searches the chunks by meaning — the returned result is the chunk itself, ready to hand to an answer step.",
    "status": "In development · next release",
    "note": "Honest status: these frameworks and packages are local development work — not in today's public v0.1.0 download, registry or playground yet, so there is no Try-it button for this chapter. The example was run on the current development engine and the output is exact. Limits stay stated per item on the homepage: most keep data in memory, and SydraVector has no embedding model or HNSW index inside — you bring the vectors.",
    "tryIt": false,
    "code": "import sydravector as vec;\nvar db = vec.create();\nvec.add(db, \"mango\", [1.0, 0.0], {\"kind\": \"fruit\"}, \"Mango is sweet\");\nvec.add(db, \"rice\", [0.0, 1.0], {\"kind\": \"grain\"}, \"Rice is staple\");\nvar hits = vec.search(db, [0.9, 0.1], 1, {\"kind\": \"fruit\"});\nprint(hits[0][\"id\"], hits[0][\"text\"]);\nprint(vec.split(\"abcdefghij\", 4, 1));",
    "out": "mango Mango is sweet\n[abcd, defg, ghij]"
  },
  {
    "id": "compiler",
    "title": "Compiler: One Native File",
    "body": "sydra compile program.syd turns your program into a standalone native executable — no Python needed to run it, small enough for modest devices. Human-level words work compiled too. In development for the next release: a direct Sydra-to-LLVM path beside the full compiler, an auto mode (small work interpreted instantly, heavy work compiled automatically), and wider compiled coverage for async, spawn, Channel and Ok/Err. Speed is measured, not promised: in the latest local 8-sector suite on one shared Linux VM, default Sydra was ahead of Rust in 8/8 sectors and direct mode in 7/8 (direct list operations still lost) — one small suite, not a general faster-than-Rust claim, and Windows speed is still unmeasured. Interpreted Sydra is not faster than Python.",
    "status": "Direct LLVM · in development",
    "code": "print(reverse(\"Sydra\"));\nprint(average([92, 88]));",
    "out": "ardyS\n90"
  },
  {
    "id": "styles",
    "title": "Five Powers, One Language",
    "body": "Native Sydra first — that is the identity and the default. Then the five familiar powers beside it: Python, JavaScript, Dart, Rust and Go styles all run in one coherent language underneath, so you can start from what you already know and settle into native style as you learn.",
    "status": "Native first · five familiar styles",
    "code": "// Sydra native — short human words\nprint(reverse(\"Sydra\"), average([92, 88]));\n\n# Python style\ndef greet(name):\n    return f\"Hello, {name}\"\nprint(greet(\"Python\"))\n\n// JavaScript style\nconst square = x => x * x;\nconsole.log(`Square: ${square(9)}`);\n\n// Dart style\nint cube(int x) => x * x * x;\nprint(\"Cube: ${cube(3)}\");\n\n// Rust style — visible errors\nprint(Ok(5).unwrapOr(0), Err(\"no\").unwrapOr(-1));\n\n// Go style — jobs + Channel\nlet ch = Channel(1);\nlet job = spawn(fn() { ch.send(42); });\nprint(ch.recv());\nawait job;",
    "out": "ardyS 90\nHello, Python\nSquare: 81\nCube: 27\n5 -1\n42"
  }
];

// Ecosystem in development (local, unreleased — NOT in the public 0.1.0
// download or registry yet). Taxonomy, kept honest everywhere:
//   framework = gives your app its structure (SydraWeb, SydraCLI)
//   package   = a library you import for one job (DB, Cache, Vector,
//               Queue, CSV, Log, Validate)
// Facts from packages/*/README.md in the Sydra repo; every example
// below was run on the real engine, output exact.
export type EcosystemItem = {
  id: string; name: string; version: string; icon: string;
  kind: "framework" | "package";
  importLine: string;
  descEn: string; descBn: string;
  pointsEn: string[]; pointsBn: string[];
  limitEn: string; limitBn: string;
  code: string; out: string;
};
export const ecosystem: EcosystemItem[] = [
  {
    id: "sydradb", name: "SydraDB", version: "0.1.0", icon: "🗄️", kind: "package",
    importLine: "import sydradb as db;",
    descEn: "A tiny in-memory database for app data — tables and rows you can search, sort and calculate with, in plain Sydra.",
    descBn: "App-এর data-র জন্য ছোট্ট in-memory database — table আর row খোঁজা, সাজানো ও হিসাব করা যায়, plain Sydra-তেই।",
    pointsEn: ["insert / insertMany with auto id, reads return copies", "where, find, index + lookup, sortBy, paginate", "groupCount, sumBy, averageBy; save/load via SydraJSON"],
    pointsBn: ["insert / insertMany, auto id, read করলে copy আসে", "where, find, index + lookup, sortBy, paginate", "groupCount, sumBy, averageBy; SydraJSON দিয়ে save/load"],
    limitEn: "Honest limit: in-memory only — no SQL engine, transactions or joins yet.",
    limitBn: "সৎ সীমা: শুধু in-memory — SQL engine, transaction বা join এখনো নেই।",
    code: "import sydradb as db;\nvar store = db.createDb(\"shop\");\ndb.insert(store, \"users\", {\"name\": \"Rahim\", \"city\": \"Dhaka\", \"age\": 30});\ndb.insert(store, \"users\", {\"name\": \"Fatema\", \"city\": \"Dhaka\", \"age\": 26});\ndb.insert(store, \"users\", {\"name\": \"Karim\", \"city\": \"Khulna\", \"age\": 41});\nprint(db.count(store, \"users\"));\nprint(db.groupCount(store, \"users\", \"city\"));\nprint(db.averageBy(store, \"users\", \"age\"));",
    out: "3\n{Dhaka: 2, Khulna: 1}\n32.3333333333333",
  },
  {
    id: "sydraweb", name: "SydraWeb", version: "0.2.0", icon: "🌐", kind: "framework",
    importLine: "import sydraweb as web;",
    descEn: "Express/Flask-style web framework — routes, middleware and JSON responses for websites and APIs.",
    descBn: "Express/Flask-ধাঁচের web framework — website ও API-র জন্য route, middleware আর JSON response।",
    pointsEn: [":param routes, wildcard, 404/405 JSON", "Middleware, error handler, route groups, CORS", "Query parsing and cookies; testable without a socket"],
    pointsBn: [":param route, wildcard, 404/405 JSON", "Middleware, error handler, route group, CORS", "Query parsing ও cookie; socket ছাড়াই test করা যায়"],
    limitEn: "Honest limit: no websockets, static files or TLS yet; plain HTTP on 127.0.0.1 by default.",
    limitBn: "সৎ সীমা: websocket, static file বা TLS এখনো নেই; default-এ 127.0.0.1-এ plain HTTP।",
    code: "import sydraweb as web;\nvar app = web.createApp();\nweb.getRoute(app, \"/users/:id\", fn(req) {\n    return web.json({\"id\": req[\"params\"][\"id\"]});\n});\nvar res = web.handle(app, {\"method\": \"GET\", \"path\": \"/users/7\"});\nprint(res[\"status\"]);\nprint(res[\"json\"][\"id\"]);",
    out: "200\n7",
  },
  {
    id: "sydracli", name: "SydraCLI", version: "0.1.0", icon: "⌨️", kind: "framework",
    importLine: "import sydracli as cli;",
    descEn: "Commander/Click-style command-line framework — commands, options, flags and help text generated for you.",
    descBn: "Commander/Click-ধাঁচের command-line framework — command, option, flag আর help text নিজে নিজে তৈরি।",
    pointsEn: ["--name value, --name=value, -n value, combined shorts", "Auto --help / --version, per-command help", "Usage errors exit 2, handler errors exit 1"],
    pointsBn: ["--name value, --name=value, -n value, combined short", "Auto --help / --version, প্রতি command-এর help", "Usage error-এ exit 2, handler error-এ exit 1"],
    limitEn: "Honest limit: no sub-sub-commands, shell completion or colour output yet.",
    limitBn: "সৎ সীমা: sub-sub-command, shell completion বা colour output এখনো নেই।",
    code: "import sydracli as cli;\nvar app = cli.createCli(\"mytool\", \"1.0.0\", \"Does useful things\");\ncli.command(app, \"greet\", \"Greet someone\", fn(opts, args) {\n    print(\"Hello, \" + opts[\"name\"] + \"!\");\n    return 0;\n});\ncli.option(app, \"greet\", \"name\", \"n\", \"world\", \"Who to greet\");\nprint(cli.run(app, [\"greet\", \"--name\", \"Sajid\"]));",
    out: "Hello, Sajid!\n0",
  },
  {
    id: "sydravalidate", name: "SydraValidate", version: "0.1.0", icon: "✅", kind: "package",
    importLine: "import sydravalidate as v;",
    descEn: "Check API/form data before you trust it — required fields, types, ranges, defaults, with every error listed.",
    descBn: "বাইরে থেকে আসা API/form data বিশ্বাস করার আগে যাচাই — required field, type, range, default, সব error list করে বলে দেয়।",
    pointsEn: ["required, trim, minLen/maxLen, min/max, enum", "Nested schema with dotted error fields (address.city)", "Returns {ok, errors, value} — cleaned value included"],
    pointsBn: ["required, trim, minLen/maxLen, min/max, enum", "Nested schema, dotted error field (address.city)", "ফেরত দেয় {ok, errors, value} — cleaned value সহ"],
    limitEn: "Honest limit: no regex patterns or cross-field rules yet; email check is basic.",
    limitBn: "সৎ সীমা: regex pattern বা cross-field rule এখনো নেই; email check basic।",
    code: "import sydravalidate as v;\nvar schema = {\n  \"name\": {\"type\": \"string\", \"required\": true, \"minLen\": 2, \"trim\": true},\n  \"age\": {\"type\": \"int\", \"min\": 0, \"max\": 120},\n  \"role\": {\"type\": \"string\", \"enum\": [\"user\", \"admin\"], \"default\": \"user\"}\n};\nvar r = v.validate({\"name\": \" Rahim \", \"age\": 30}, schema);\nprint(r.ok, r.value.name, r.value.role);\nvar bad = v.validate({\"name\": \"R\", \"age\": 200}, schema);\nprint(bad.ok, bad.errors.len);",
    out: "true Rahim user\nfalse 2",
  },
  {
    id: "sydracache", name: "SydraCache", version: "0.1.0", icon: "⚡", kind: "package",
    importLine: "import sydracache as cache;",
    descEn: "Keep often-needed things close — an LRU cache with expiry (TTL), so you do not rebuild or refetch every time.",
    descBn: "বারবার লাগে এমন জিনিস হাতের কাছে রাখুন — expiry (TTL) সহ LRU cache, যাতে প্রতিবার নতুন করে বানাতে/আনতে না হয়।",
    pointsEn: ["LRU: the longest-unused entry leaves first", "TTL expiry with an explicit now clock — easy to test", "hit/miss/eviction statistics built in"],
    pointsBn: ["LRU: সবচেয়ে অনেকক্ষণ অব্যবহৃতটাই আগে বাদ যায়", "Explicit now clock দিয়ে TTL expiry — test সহজ", "hit/miss/eviction statistics বিল্ট-ইন"],
    limitEn: "Honest limit: in-memory and single-process; expiry is lazy, no background timer.",
    limitBn: "সৎ সীমা: in-memory ও single-process; expiry lazy, background timer নেই।",
    code: "import sydracache as cache;\nvar c = cache.createCache(2);\ncache.setValue(c, \"a\", 1);\ncache.setValue(c, \"b\", 2, 10, 100);\nprint(cache.getValue(c, \"a\", 105));\nprint(cache.getValue(c, \"b\", 111));\nprint(cache.keys(c, 111));",
    out: "1\nnull\n[a]",
  },
  {
    id: "sydravector", name: "SydraVector", version: "0.1.0", icon: "🧭", kind: "package",
    importLine: "import sydravector as vec;",
    descEn: "A small Chroma-like vector store — keep embeddings with text and metadata, then find the closest meaning, with document chunking for RAG-style apps.",
    descBn: "ছোট্ট Chroma-ধাঁচের vector store — text ও metadata সহ embedding রেখে অর্থে সবচেয়ে কাছেরটা খুঁজুন, RAG-ধাঁচের app-এর জন্য document chunking সহ।",
    pointsEn: ["Cosine top-k search with metadata filter", "split(text, size, overlap) chunking, Bengali-safe", "addDocument stores chunks; search returns the chunk"],
    pointsBn: ["Metadata filter সহ cosine top-k search", "split(text, size, overlap) chunking, বাংলা অক্ষর নিরাপদ", "addDocument chunk জমা রাখে; search chunk-টাই ফেরত দেয়"],
    limitEn: "Honest limit: in-memory exact search — no HNSW/ANN index and no embedding model inside; you bring the vectors.",
    limitBn: "সৎ সীমা: in-memory exact search — HNSW/ANN index নেই, ভেতরে embedding model-ও নেই; vector আপনাকেই দিতে হবে।",
    code: "import sydravector as vec;\nvar db = vec.create();\nvec.add(db, \"mango\", [1.0, 0.0], {\"kind\": \"fruit\"}, \"Mango is sweet\");\nvec.add(db, \"rice\", [0.0, 1.0], {\"kind\": \"grain\"}, \"Rice is staple\");\nvar hits = vec.search(db, [0.9, 0.1], 1, {\"kind\": \"fruit\"});\nprint(hits[0][\"id\"], hits[0][\"text\"]);\nprint(vec.split(\"abcdefghij\", 4, 1));",
    out: "mango Mango is sweet\n[abcd, defg, ghij]",
  },
  {
    id: "sydraqueue", name: "SydraQueue", version: "0.1.0", icon: "🧾", kind: "package",
    importLine: "import sydraqueue as queue;",
    descEn: "A priority job queue — important work first, failed work retries with doubling delay, and exhausted jobs stay in a dead list instead of vanishing.",
    descBn: "Priority job queue — গুরুত্ব বেশি কাজ আগে, ব্যর্থ কাজ দ্বিগুণ অপেক্ষায় আবার চেষ্টা করে, চেষ্টা শেষ হলে dead তালিকায় থাকে, হারায় না।",
    pointsEn: ["Highest priority first; equal priority, oldest first", "claim / done / fail with explicit now clock", "Retry delay doubles; dead list keeps failed jobs"],
    pointsBn: ["গুরুত্ব বেশি আগে; সমান গুরুত্বে পুরোনো আগে", "Explicit now clock দিয়ে claim / done / fail", "Retry delay দ্বিগুণ হয়; dead তালিকায় ব্যর্থ কাজ থাকে"],
    limitEn: "Honest limit: in-memory, no worker threads — your program claims a job and does the work.",
    limitBn: "সৎ সীমা: in-memory, worker thread নেই — আপনার program-ই job নিয়ে কাজটা করে।",
    code: "import sydraqueue as queue;\nvar q = queue.createQueue();\nqueue.push(q, \"send email\", 5);\nqueue.push(q, \"make report\", 1);\nvar job = queue.claim(q, 0);\nprint(job[\"payload\"]);\nqueue.done(q, job[\"id\"]);\nprint(queue.stats(q));",
    out: "send email\n{dead: 0, done: 1, failed: 0, pushed: 2, retried: 0, size: 1}",
  },
  {
    id: "sydracsv", name: "SydraCSV", version: "0.1.0", icon: "▦", kind: "package",
    importLine: "import sydracsv as csv;",
    descEn: "Read and write CSV table text — headers become map keys, quoted commas and new lines are handled, bad rows fail clearly with the row number.",
    descBn: "CSV টেবিলের লেখা পড়া ও লেখা — header map-এর key হয়, quoted comma/new line চলে, ভুল row-তে row number সহ পরিষ্কার error।",
    pointsEn: ["parse, parseRows, headers, parseResult (Ok/Err)", "stringify maps or rows with auto-quoting", "CRLF, BOM and blank lines handled"],
    pointsBn: ["parse, parseRows, headers, parseResult (Ok/Err)", "Map বা row থেকে stringify, auto-quoting সহ", "CRLF, BOM ও blank line চলে"],
    limitEn: "Honest limit: comma only, no streaming — the whole text lives in memory.",
    limitBn: "সৎ সীমা: শুধু comma, streaming নেই — পুরো লেখা memory-তে থাকে।",
    code: "import sydracsv as csv;\nvar people = csv.parse(\"name,city\\nRahim,Dhaka\\nKarim,Dinajpur\\n\");\nprint(people[0][\"name\"], people[1][\"city\"]);\nprint(csv.headers(\"name,city\\nRahim,Dhaka\\n\"));",
    out: "Rahim Dinajpur\n[name, city]",
  },
  {
    id: "sydralog", name: "SydraLog", version: "0.1.0", icon: "📝", kind: "package",
    importLine: "import sydralog as log;",
    descEn: "Structured logging — debug/info/warn/error levels, key=value fields, and an explicit time stamp when you want one.",
    descBn: "সাজানো log — debug/info/warn/error level, key=value বাড়তি তথ্য, চাইলে নিজে দেওয়া সময়ের stamp।",
    pointsEn: ["Messages below the minimum level are dropped", "Fields print as key=value beside the message", "countByLevel for a quick health summary"],
    pointsBn: ["Minimum level-এর নিচের খবর বাদ যায়", "Field message-এর পাশে key=value হয়ে আসে", "countByLevel দিয়ে দ্রুত সারাংশ"],
    limitEn: "Honest limit: in-memory only — no file writing, colours or rotation yet.",
    limitBn: "সৎ সীমা: শুধু in-memory — file-এ লেখা, colour বা rotation এখনো নেই।",
    code: "import sydralog as log;\nvar logger = log.createLogger(\"info\");\nlog.debug(logger, \"cache lookup\");\nlog.info(logger, \"server started\", {\"port\": 8080});\nlog.error(logger, \"payment failed\", {\"user\": \"rahim\"});\nprint(log.lines(logger));",
    out: "[[INFO] server started port=8080, [ERROR] payment failed user=rahim]",
  },
];

// Real frameworks only (structure for your app) vs packages/libraries
// (import for one job). Sections must use these, never mix the words.
export const frameworks: EcosystemItem[] = ecosystem.filter((f) => f.kind === "framework");
export const libraryPackages: EcosystemItem[] = ecosystem.filter((f) => f.kind === "package");
