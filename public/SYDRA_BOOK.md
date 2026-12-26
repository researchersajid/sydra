# Sydra প্রোগ্রামিং ভাষা — সম্পূর্ণ বই

### Python + Dart + JavaScript-এর সেরা অংশ নিয়ে তৈরি একটি standard ভাষা

**স্রষ্টা:** Md. Sajedur Rahman (দিনাজপুর, বাংলাদেশ), ২০২৬
**ভাষার ফাইল এক্সটেনশন:** `.syd`
**লাইসেন্স:** MIT — সবার জন্য, সব জায়গায় ফ্রি

> এই বইয়ের প্রতিটি Sydra কোড-উদাহরণ সত্যিই চালিয়ে যাচাই করা হয়েছে।
> যেখানে `আউটপুট:` লেখা আছে, প্রোগ্রাম চালালে ঠিক সেই আউটপুটই পাবে।
> যেখানে ভাষার সীমাবদ্ধতা আছে, সেটাও লুকানো হয়নি — সৎভাবে লেখা আছে।

---

## সূচিপত্র (Table of Contents)

1. [পরিচিতি ও দর্শন — Sydra কেন, কোথা থেকে এলো](#অধ্যায়-১-পরিচিতি-ও-দর্শন)
2. [ইনস্টলেশন — Windows, Linux, macOS](#অধ্যায়-২-ইনস্টলেশন)
3. [Windows-এ zip থেকে ধাপে ধাপে চালানো](#অধ্যায়-৩-windows-এ-zip-থেকে-ধাপে-ধাপে-চালানো)
4. [প্রথম প্রোগ্রাম](#অধ্যায়-৪-প্রথম-প্রোগ্রাম)
5. [ভ্যারিয়েবল ও টাইপ (Variables & Types)](#অধ্যায়-৫-ভ্যারিয়েবল-ও-টাইপ)
6. [অপারেটর (Operators)](#অধ্যায়-৬-অপারেটর)
7. [শর্ত — if / else if / else](#অধ্যায়-৭-শর্ত-if--else)
8. [লুপ — for-in, while, break, continue](#অধ্যায়-৮-লুপ)
9. [ফাংশন (Functions)](#অধ্যায়-৯-ফাংশন)
10. [ক্লাস ও OOP](#অধ্যায়-১০-ক্লাস-ও-oop)
11. [লিস্ট (List)](#অধ্যায়-১১-লিস্ট)
12. [ডিকশনারি (Dict / Map)](#অধ্যায়-১২-ডিকশনারি)
13. [স্ট্রিং ও টেমপ্লেট স্ট্রিং](#অধ্যায়-১৩-স্ট্রিং-ও-টেমপ্লেট-স্ট্রিং)
14. [ফাইল পড়া ও লেখা (File I/O)](#অধ্যায়-১৪-ফাইল-পড়া-ও-লেখা)
15. [ওয়েব সার্ভার (Web Server)](#অধ্যায়-১৫-ওয়েব-সার্ভার)
16. [Import — Python-এর পুরো জগৎ](#অধ্যায়-১৬-import)
17. [Safe Mode ও নিরাপত্তা](#অধ্যায়-১৭-safe-mode-ও-নিরাপত্তা)
18. [Compiler বনাম Interpreter](#অধ্যায়-১৮-compiler-বনাম-interpreter)
19. [পারফরম্যান্স ও Benchmark](#অধ্যায়-১৯-পারফরম্যান্স-ও-benchmark)
20. [AI ও গণিত — Sydra দিয়ে মডেল ট্রেনিং](#অধ্যায়-২০-ai-ও-গণিত)
21. [Error মেসেজ গাইড](#অধ্যায়-২১-error-মেসেজ-গাইড)
22. [Best Practices — ভালো কোড লেখার নিয়ম](#অধ্যায়-২২-best-practices)
23. [FAQ — সাধারণ প্রশ্ন](#অধ্যায়-২৩-faq)
24. [সীমাবদ্ধতা ও Roadmap](#অধ্যায়-২৪-সীমাবদ্ধতা-ও-roadmap)
25. [Changelog](#অধ্যায়-২৫-changelog)
26. [পরিশিষ্ট: Built-in ফাংশনের তালিকা ও ব্যাকরণ সারসংক্ষেপ](#পরিশিষ্ট)

---

## অধ্যায় ১: পরিচিতি ও দর্শন

### ১.১ Sydra কী?

Sydra একটি programming language — এমন একটি ভাষা যাতে তুমি কম্পিউটারকে
নির্দেশ দিতে পারো: হিসাব করো, ফাইল পড়ো, ওয়েবসাইট চালাও, AI মডেল ট্রেন
করো। নামটা এসেছে **S**ajid + h**ydra** থেকে। Hydra হলো পৌরাণিক বহু-মাথাওয়ালা
প্রাণী — Sydra-রও অনেকগুলো "মাথা", প্রতিটি মাথা একটি মহান ভাষার সেরা ধারণা।
২০২৬ সালের ডিসেম্বরে যাচাই করে দেখা গেছে, এই নামে আগে কোনো programming
language ছিল না।

Sydra তিনটি বিখ্যাত ভাষার সেরা অংশগুলোকে এক জায়গায়, সুশৃঙ্খলভাবে
(perfectly organized) সাজিয়েছে:

- **Python** — সহজ, পড়তে আরাম, AI/data science-এর রাজা
- **Dart** — Google-এর ভাষা (Flutter-এর ভাষা), পরিষ্কার typed syntax, null safety
- **JavaScript** — ওয়েবের ভাষা, `var`/`let`/`const`, template string

### ১.২ প্রতিটি design সিদ্ধান্ত: কোথা থেকে এলো, কেন এলো

| ধারণা (Concept) | কোথা থেকে | Sydra-তে যেভাবে লিখবে | কেন এই পছন্দ |
|---|---|---|---|
| `print()` | Python | `print(name);` | সবচেয়ে সহজ, সবাই চেনে |
| List `[ ]` | Python | `fruits = ["aam", "lycheu"];` | Python-এর list সবচেয়ে আরামদায়ক |
| Dict `{ }` | Python | `d = {"name": "Sajid"};` | key-value রাখার সহজ উপায় |
| `for x in xs` | Python | `for fruit in fruits { }` | index নিয়ে মাথা ঘামাতে হয় না |
| `import numpy as np` | Python | হুবহু একই | পুরো Python ecosystem ব্যবহার করা যায় |
| `main()` বাধ্যতামূলক নয় | Python | কোড উপর থেকে নিচে চলে | ছোট প্রোগ্রামে বাড়তি কাঠামো লাগে না |
| Typed variable | Dart | `String name = "Sajid";` | ভুল ধরতে সাহায্য করে, কোড পড়তে সহজ |
| Null safety | Dart | `String? nickname;` | "null হতে পারে কিনা" আগেই স্পষ্ট |
| Function (`def` ছাড়া) | Dart | `int add(int a, int b) { return a + b; }` | return type দেখেই বোঝা যায় কী ফেরত আসবে |
| Arrow function | Dart | `int square(int x) => x * x;` | এক লাইনের ফাংশন এক লাইনে |
| Class / extends | Dart | `class Student extends Person { }` | পরিষ্কার OOP |
| `async` / `await` | Dart + JavaScript | `async String fetch() { }` | দুই ভাষাতেই একই ধারণা |
| `var` / `let` / `const` | JavaScript | `var city = "Dinajpur";` | type না লিখতে চাইলে |
| `{ }` block | JavaScript/Dart/C | `if (x > 0) { ... }` | indentation ভুলে প্রোগ্রাম ভাঙে না |
| Template string | JavaScript | `print("Hello ${name}")` | string জোড়া দেওয়ার ঝামেলা নেই |
| Case-insensitive type | **Sydra-র নিজের** | `string`, `String`, `STRING` — সব চলে | type-এর বড়-ছোট হাতের অক্ষর নিয়ে ভুল হবে না |
| Optional type | **Sydra-র নিজের দর্শন** | typed / `var` / bare — তিনটাই চলে | তুমি যেভাবে স্বস্তি পাও, সেভাবেই লেখো |

### ১.৩ মূল দর্শন: Flexible — জোর করে কিছু চাপানো নয়

Sydra-র সবচেয়ে বড় দর্শন হলো **flexibility**। একই কাজ তিনভাবে লেখা যায়,
এবং তিনটাই সঠিক:

```sydra
int age = 26;              // ১. Dart style: type ঘোষণা করে
String name = "Sajid";
var city = "Dinajpur";     // ২. JavaScript style: var / let / const
let score = 3.91;
university = "BUBT";       // ৩. Python style: কিছুই না, সরাসরি assignment

print(name);
print(age);
print(city);
print(score);
print(university);
```

আউটপুট:

```output
Sajid
26
Dinajpur
3.91
BUBT
```

কেন এই flexibility? কারণ শিক্ষানবিশের জন্য type বাধ্যতামূলক করা কঠিন,
আবার বড় প্রজেক্টে type লিখলে কোড নিরাপদ ও পড়তে সহজ হয়। Sydra বলে:
**"তুমি সিদ্ধান্ত নাও।"** একই প্রোগ্রামে তিন style মিশিয়েও লেখা যায়।

### ১.৪ দুটি গুরুত্বপূর্ণ নিয়ম

1. **Type-এর নাম case-insensitive:** `string`, `String`, `STRING`, `StRiNg` —
   সব একই। Dart-এ `String` বড় হাতের, Python-এ `str`, JavaScript-এ type-ই
   নেই — এই বিভ্রান্তি দূর করতেই এই নিয়ম।
2. **Variable-এর নাম case-sensitive:** `name` আর `Name` দুটি আলাদা variable।
   এটা Python, Dart, JavaScript — তিন ভাষাতেই এমন, তাই Sydra-তেও এমন।

```sydra
STRING name = "Sajid";
String Name = "Onno Keu";
print(name);
print(Name);
```

আউটপুট:

```output
Sajid
Onno Keu
```

### ১.৫ Sydra দিয়ে কী কী করা যায়?

- **সাধারণ প্রোগ্রামিং:** হিসাব, লুপ, ফাংশন, ক্লাস — সবকিছু
- **AI training:** নিজের ভাষাতেই gradient descent ও মডেল লেখা যায় (অধ্যায় ২০),
  আবার `import` দিয়ে NumPy / PyTorch / TensorFlow-ও ব্যবহার করা যায়
- **Web:** built-in `server(port, handler)` দিয়ে ওয়েব সার্ভার (অধ্যায় ১৫)
- **Native executable:** compiler দিয়ে `.exe` বানানো যায়, যা Python ছাড়াই চলে
  (অধ্যায় ১৮)
- **নিরাপদে অপরিচিত কোড চালানো:** safe mode (অধ্যায় ১৭)

---

## অধ্যায় ২: ইনস্টলেশন

### ২.১ সৎ সত্য প্রথমে

এখনকার Sydra চালাতে **Python লাগে**, কারণ Sydra-র interpreter ও compiler-এর
front-end (`sydra.py`) Python দিয়ে লেখা। আর **compile** করে `.exe` বানাতে
একটি C compiler (gcc অথবা zig) লাগে।

তবে দুটি সুখবর:

1. Compile করা `.exe` ফাইল চালাতে **Python লাগে না** — যেকোনো Windows PC-তে চলবে।
2. `windows/` ফোল্ডারে তৈরি `.exe` দেওয়াই আছে — কিছু ইনস্টল না করেই চালানো যায়।

ভবিষ্যতে standalone `sydra.exe` (Python ছাড়াই চলবে এমন একক ফাইল) বানানো
roadmap-এ আছে (অধ্যায় ২৪)। এখনো সেটা তৈরি হয়নি — এটা লুকানোর কিছু নেই।

### ২.২ Windows

1. **Python ইনস্টল করো:** https://www.python.org/downloads/ থেকে Python 3
   ডাউনলোড করে ইনস্টল করো। ইনস্টলের সময় **"Add python.exe to PATH"**
   checkbox-এ টিক দিতে ভুলো না।
2. যাচাই করো — PowerShell খুলে লেখো:

```powershell
python --version
```

`Python 3.x.x` দেখালে ঠিক আছে।

3. **C compiler (শুধু compile করতে চাইলে):** দুটি উপায়ের যেকোনো একটি —
   - **Zig (সবচেয়ে সহজ, এক কমান্ড):**
     ```powershell
     pip install ziglang
     ```
     Sydra নিজে নিজেই এটা খুঁজে নেয়, PATH সেট করতে হয় না।
   - **MinGW gcc:** MSYS2 (https://www.msys2.org) ইনস্টল করে MSYS2 terminal-এ
     `pacman -S mingw-w64-ucrt-x86_64-gcc` চালাও, তারপর
     `C:\msys64\ucrt64\bin` PATH-এ যোগ করো। যাচাই: `gcc --version`

শুধু interpreter mode-এ চালাতে চাইলে C compiler লাগবে না।

### ২.৩ Linux

```bash
python3 --version        # সাধারণত আগে থেকেই থাকে; না থাকলে:
sudo apt install python3 # Debian/Ubuntu
gcc --version            # compile করতে চাইলে; না থাকলে:
sudo apt install gcc
```

তারপর Sydra ফোল্ডারে গিয়ে:

```bash
python3 sydra.py run program.syd
./sydra run program.syd        # launcher shortcut (একই কাজ)
```

### ২.৪ macOS

```bash
python3 --version              # না থাকলে python.org থেকে বা: brew install python
xcode-select --install         # gcc/clang পাওয়ার জন্য (compile করতে চাইলে)
python3 sydra.py run program.syd
```

অথবা যেকোনো OS-এ C compiler-এর বদলে: `pip install ziglang`

### ২.৫ কোন কমান্ড কখন

| কাজ | কমান্ড |
|---|---|
| প্রোগ্রাম চালানো (interpreter, সব feature) | `python sydra.py run program.syd` |
| একই কাজ, ছোট করে | `python sydra.py program.syd` |
| Native exe বানানো | `python sydra.py compile program.syd` |
| নিজের পছন্দের নামে exe | `python sydra.py compile program.syd -o myapp` |
| Safe mode-এ চালানো | `python sydra.py --safe program.syd` |
| Safe mode-সহ compile | `python sydra.py --safe compile program.syd` |
| Linux/macOS থেকে Windows `.exe` বানানো | `python3 sydra.py compile program.syd --target x86_64-windows-gnu` (zig লাগবে) |
| সাহায্য দেখা | `python sydra.py --help` |
| Interactive REPL | `sydra` (কোনো argument ছাড়া) অথবা `sydra repl` |
| Safe mode-এ REPL | `sydra repl --safe` |

Windows-এ Sydra ফোল্ডারের ভেতর `sydra.bat` আছে, তাই ফোল্ডারের ভেতর থেকে
শুধু `sydra run program.syd` লিখলেই হয়।

### ২.৬ REPL — লাইন ধরে ধরে Sydra try করো

কোনো argument ছাড়া শুধু `sydra` লিখলেই interactive REPL খুলবে;
`sydra repl` লিখলেও একই জিনিস। এখানে এক লাইন করে কোড লিখে সঙ্গে
সঙ্গে ফল দেখা যায় — নতুন কিছু শেখা বা ছোট পরীক্ষার জন্য সবচেয়ে সহজ পথ।

```
sydra> var x = 6
sydra> fn sq(n) {
...   return n * n
... }
sydra> sq(x)
36
```

Definitions persist for the whole session. `:vars` lists them,
`:load file.syd` runs a file into the session, `:clear` resets it,
`:help` shows all commands, and `:exit` quits. Use `sydra repl --safe`
to explore untrusted snippets with safe-mode restrictions. A trailing
expression echoes its value, unbalanced `{ ( [` continues with a `... `
prompt, and errors never end the session.

---

## অধ্যায় ৩: Windows-এ zip থেকে ধাপে ধাপে চালানো

তুমি `sydra.zip` পেয়েছ। একদম শুরু থেকে, ধাপে ধাপে:

### ধাপ ১: zip extract করো

`sydra.zip`-এর উপর right-click → **Extract All...** → **Extract**।
একটি `sydra` ফোল্ডার তৈরি হবে। ভেতরে থাকবে:

```
sydra\
  sydra.py            <- মূল ভাষা (interpreter + compiler)
  sydra.bat           <- Windows launcher
  demo.syd            <- সব feature-এর demo প্রোগ্রাম
  flexible_test.syd   <- তিন style-এর typing test
  bench.syd           <- ১০ কোটি loop-এর speed test
  windows\            <- তৈরি .exe ফাইল
  benchmarks\         <- Python-এর সঙ্গে speed তুলনা
  tests\              <- correctness ও security test
  docs\               <- এই বই
```

### ধাপ ২: PowerShell খুলে ফোল্ডারে যাও

`sydra` ফোল্ডারের ভেতরে Shift চেপে right-click → **Open PowerShell window here**
(অথবা **Open in Terminal**)। অথবা PowerShell খুলে `cd` দিয়ে যাও, যেমন:

```powershell
cd C:\Users\YourName\Downloads\sydra
```

### ধাপ ৩: তৈরি .exe চালাও (Python ছাড়াই!)

কিছু ইনস্টল না করেই প্রথমে এটা চালিয়ে দেখো:

```powershell
.\windows\flexible_test.exe
```

প্রত্যাশিত আউটপুট:

```output
Sajid
26
Dinajpur
3.91
Bangladesh
BUBT
2026
5
20
```

আরেকটা:

```powershell
.\windows\demo.exe
```

এটা demo প্রোগ্রামের compiled রূপ। (Demo-তে NumPy import আছে; compiled
mode-এ Python import চলবে না বলে সেই অংশ বাদ যাবে — অধ্যায় ১৮-এ বিস্তারিত।)

> **খেয়াল করো:** PowerShell-এ বর্তমান ফোল্ডারের প্রোগ্রাম চালাতে নামের আগে
> `.\` দিতে হয়। এটা PowerShell-এর নিরাপত্তা নিয়ম, Sydra-র নয়।

### ধাপ ৪: Python আছে কিনা দেখো

```powershell
python --version
```

`Python 3.x.x` এলে পরের ধাপে যাও। Error এলে অধ্যায় ২.২ অনুযায়ী Python
ইনস্টল করো ("Add python.exe to PATH" টিকসহ), তারপর PowerShell বন্ধ করে
আবার খোলো।

### ধাপ ৫: Interpreter mode-এ demo চালাও

```powershell
python sydra.py run flexible_test.syd
```

প্রত্যাশিত আউটপুট ধাপ ৩-এর মতোই:

```output
Sajid
26
Dinajpur
3.91
Bangladesh
BUBT
2026
5
20
```

এবার বড় demo (NumPy লাগবে; না থাকলে আগে `pip install numpy`):

```powershell
python sydra.py run demo.syd
```

প্রত্যাশিত আউটপুট:

```output
Assalamu Alaikum, Sajid from Dinajpur
42
81
aam
lycheu
kola
I am Sajidur Rahman, age 26
BUBT
2.5
```

### ধাপ ৬: নিজের প্রথম প্রোগ্রাম লেখো

Notepad বা VS Code-এ `hello.syd` নামে ফাইল বানিয়ে লেখো:

```sydra
String name = "Sajid";
print("Assalamu Alaikum, ${name}!");
```

চালাও:

```powershell
python sydra.py run hello.syd
```

আউটপুট:

```output
Assalamu Alaikum, Sajid!
```

### ধাপ ৭: নিজের প্রোগ্রাম compile করে .exe বানাও

আগে C compiler দরকার (একবারই): `pip install ziglang` — অথবা MSYS2 দিয়ে gcc
(অধ্যায় ২.২)। তারপর:

```powershell
python sydra.py compile hello.syd
```

প্রত্যাশিত বার্তা:

```output
Compiled hello.syd -> hello.exe (native executable, runs without Python)
```

এবার exe চালাও:

```powershell
.\hello.exe
```

আউটপুট:

```output
Assalamu Alaikum, Sajid!
```

এই `hello.exe` এখন যেকোনো Windows PC-তে Python ছাড়াই চলবে। বন্ধুকে পাঠিয়ে
দিলেও চলবে।

### সাধারণ সমস্যা (Windows)

| সমস্যা | কারণ ও সমাধান |
|---|---|
| `python is not recognized...` | Python ইনস্টল নেই অথবা PATH-এ নেই। আবার ইনস্টল করে "Add to PATH" টিক দাও, PowerShell নতুন করে খোলো |
| `.\windows\flexible_test.exe` চলছে না / SmartScreen সতর্কতা | অপরিচিত exe-তে Windows সতর্ক করে। **More info → Run anyway** দাও (নিজের তৈরি ফাইল বলে নিরাপদ) |
| `no C compiler found` | `pip install ziglang` চালাও, অথবা gcc ইনস্টল করে PATH-এ যোগ করো |
| ফাইল খুঁজে পাচ্ছে না (`cannot read`) | তুমি সঠিক ফোল্ডারে নেই। `dir` লিখে দেখো `sydra.py` আছে কিনা; না থাকলে `cd` দিয়ে সঠিক ফোল্ডারে যাও |
| বাংলা লেখা ভাঙা দেখাচ্ছে | PowerShell-এ `chcp 65001` চালিয়ে UTF-8 চালু করো |

---

## অধ্যায় ৪: প্রথম প্রোগ্রাম

### ৪.১ Hello, Sydra!

```sydra
print("Assalamu Alaikum, Duniya!");
```

আউটপুট:

```output
Assalamu Alaikum, Duniya!
```

**কী ঘটলো, লাইন ধরে ধরে:**

- `print(...)` — Python থেকে নেওয়া built-in ফাংশন। বন্ধনীর ভেতরের জিনিসটা
  স্ক্রিনে ছাপায় এবং শেষে নতুন লাইন দেয়।
- `"Assalamu Alaikum, Duniya!"` — একটি **string** (লেখা)। String সবসময়
  double quote `"..."`-এর ভেতরে লিখতে হয়। Single quote `'...'` Sydra-তে
  চলবে না।
- `;` — statement-এর শেষে semicolon। Dart/JavaScript-এর মতো। তবে Sydra-তে
  semicolon **ঐচ্ছিক** — না দিলেও চলে (Python-এর আরাম)। এই বইয়ে পরিষ্কারতার
  জন্য বেশিরভাগ জায়গায় দেওয়া হয়েছে।

একাধিক জিনিস একসঙ্গে ছাপানো যায় — মাঝে space বসে:

```sydra
print("Naam:", "Sajid", "Boyos:", 26);
```

আউটপুট:

```output
Naam: Sajid Boyos: 26
```

### ৪.২ Comment — কোডের ভেতরে নোট

Comment হলো মানুষের জন্য লেখা নোট; কম্পিউটার এটা উপেক্ষা করে। দুইভাবে লেখা যায়:

```sydra
// Dart/JavaScript style comment
# Python style comment
print("comment cholbe na, eta cholbe");   // লাইনের শেষেও comment হয়
```

আউটপুট:

```output
comment cholbe na, eta cholbe
```

কেন দুইটাই? কারণ Sydra তিন ভাষার মিলন — যে যেটায় অভ্যস্ত, সেটাই লিখবে।

### ৪.৩ main() লাগে না — তবে চাইলে দেওয়া যায়

Python-এর মতো Sydra-তে কোড উপর থেকে নিচে চলে, `main()` বাধ্যতামূলক নয়।
তবে Dart/C-এর মতো `main()` ফাংশন define করলে, Sydra সেটা **নিজে থেকে
ডেকে নেয়** (সব top-level কোড চলার পরে):

```sydra
print("prothome eta");
main() {
    print("tarpor main");
}
```

আউটপুট:

```output
prothome eta
tarpor main
```

খেয়াল করো: `main()`-কে আমরা ডাকিনি, তবু চললো। এটা interpreter ও compiled —
দুই mode-এই কাজ করে।

### ৪.৪ একটু বড় প্রথম প্রোগ্রাম

```sydra
String name = "Sajid";
int age = 26;
var city = "Dinajpur";

int add(int a, int b) {
    return a + b;
}

print("Assalamu Alaikum, ${name} from ${city}");
print(add(10, 32));
```

আউটপুট:

```output
Assalamu Alaikum, Sajid from Dinajpur
42
```

এই ছোট্ট প্রোগ্রামেই Sydra-র তিনটি মুখ দেখা যাচ্ছে: Dart-এর typed variable ও
function, JavaScript-এর `var` ও template string `${name}`, Python-এর `print`।
পরের অধ্যায়গুলোতে প্রতিটি অংশ খুঁটিয়ে শিখবো।

---

## অধ্যায় ৫: ভ্যারিয়েবল ও টাইপ

### ৫.১ Variable কী?

Variable হলো নাম দেওয়া একটি বাক্স, যাতে একটি মান (value) রাখা যায়।
`age = 26;` মানে: `age` নামের বাক্সে 26 রাখো। পরে `age` লিখলেই 26 পাওয়া যাবে।

### ৫.২ তিনভাবে variable ঘোষণা

```sydra
int age = 26;              // ১. Dart style — typeসহ
var city = "Dinajpur";     // ২. JavaScript style — var/let/const
university = "BUBT";       // ৩. Python style — সরাসরি

print(age);
print(city);
print(university);
```

আউটপুট:

```output
26
Dinajpur
BUBT
```

**কখন কোনটা ব্যবহার করবে?**

- **Typeসহ (`int age`)** — বড় প্রজেক্টে, অন্যের পড়ার কোডে। ভুল type দিলে
  interpreter সঙ্গে সঙ্গে ধরিয়ে দেয় (নিচে দেখো)।
- **`var`/`let`** — মাঝারি; "এটা নতুন variable" স্পষ্ট বোঝা যায়।
- **Bare (`university = ...`)** — ছোট script, দ্রুত পরীক্ষা, Python-অভ্যস্তদের জন্য।

তিনটাই এক প্রোগ্রামে মেশানো যায় — এটাই Sydra-র flexibility দর্শন।

### ৫.৩ টাইপের তালিকা

| Type | অর্থ | উদাহরণ মান | কোথা থেকে |
|---|---|---|---|
| `int` | পূর্ণসংখ্যা | `26`, `-5`, `0` | Dart |
| `double` | দশমিক সংখ্যা | `3.91`, `2.5` | Dart |
| `String` | লেখা | `"Sajid"` | Dart (case-insensitive, তাই `string`-ও চলে) |
| `bool` | সত্য/মিথ্যা | `true`, `false` | Dart |
| `List` | তালিকা | `[1, 2, 3]` | Dart নাম, Python আচরণ |
| `Map` | key-value জোড়া (dict) | `{"a": 1}` | Dart নাম, Python আচরণ |
| `dynamic` | যেকোনো type | সবকিছু | Dart |
| `void` | কিছু ফেরত দেয় না (function-এ) | — | Dart |

```sydra
int age = 26;
double cgpa = 3.91;
String name = "Sajid";
bool isStudent = true;
List fruits = ["aam", "lycheu"];
Map person = {"name": "Sajid", "age": 26};

print(age);
print(cgpa);
print(name);
print(isStudent);
print(fruits);
print(person);
```

আউটপুট:

```output
26
3.91
Sajid
true
[aam, lycheu]
{age: 26, name: Sajid}
```

খেয়াল করো: dict ছাপানোর সময় key গুলো বর্ণানুক্রমে (sorted) সাজিয়ে দেখানো হয়,
তাই `age` আগে, `name` পরে।

### ৫.৪ Type check — ভুল ধরিয়ে দেওয়া

Interpreter mode-এ type ঘোষণা করলে Sydra যাচাই করে মানটা ঠিক type-এর কিনা।
ভুল হলে প্রোগ্রাম থেমে পরিষ্কার error দেয়:

```sydra-error
int age = "26";
print(age);
```

আউটপুট (error):

```output
Sydra error: 'age' is int, but got str: '26'
```

**কেন এটা ভালো?** `"26"` (লেখা) আর `26` (সংখ্যা) গুলিয়ে ফেলা খুব সাধারণ ভুল।
Type লিখলে ভুলটা শুরুতেই ধরা পড়ে, পরে অদ্ভুত আচরণ করে না।

> **সৎ নোট:** এই type check শুধু **ঘোষণার সময়** ও শুধু **interpreter mode**-এ
> হয়। পরে `age = "hi";` লিখলে বা compiled mode-এ type যাচাই হয় না — সেখানে
> মানগুলো Python-এর মতো dynamically typed। Function-এর parameter/return
> type-ও এখন documentation হিসেবেই কাজ করে, runtime-এ যাচাই হয় না।
> (অধ্যায় ২৪-এ সীমাবদ্ধতার তালিকায় আছে।)

`double` type-এ পূর্ণসংখ্যা দেওয়া যায় (Sydra সেটা মেনে নেয়):

```sydra
double height = 5;
print(height);
```

আউটপুট:

```output
5
```

### ৫.৫ Null safety — Dart থেকে আসা নিরাপত্তা

`null` মানে "কিছুই নেই / খালি"। অনেক প্রোগ্রাম crash করে কারণ variable-এ
অপ্রত্যাশিতভাবে null ছিল। Dart-এর সমাধান Sydra নিয়েছে:

- `String name;` — এই variable-এ null থাকতে **পারবে না**।
- `String? nickname;` — `?` মানে "null থাকতে পারে"।

```sydra
String? nickname;
print(nickname);
nickname = "Saju";
print(nickname);
```

আউটপুট:

```output
null
Saju
```

কিন্তু null-অনুমতিহীন variable খালি রাখলে বা null দিলে error:

```sydra-error
String name = null;
```

আউটপুট (error):

```output
Sydra error: 'name' cannot be null (null safety) — write string? if null is allowed
```

Error মেসেজ নিজেই সমাধান বলে দিচ্ছে: `String?` লেখো। একই কারণে
`int x;` (মান ছাড়া) লিখলেও এই error আসবে — হয় মান দাও, নয় `int? x;` লেখো।
অন্যদিকে `var x;` লিখলে মান হয় `null`, কোনো error নেই, কারণ `var`-এ
null-safety প্রতিশ্রুতি নেই।

### ৫.৬ const, let, var — পার্থক্য ও সৎ নোট

JavaScript-এ `const` মানে "একবার মান দিলে আর বদলানো যাবে না"। Sydra-তে
তিনটাই লেখা যায়:

```sydra
const country = "Bangladesh";
let score = 3.91;
var city = "Dinajpur";
print(country);
print(score);
print(city);
```

আউটপুট:

```output
Bangladesh
3.91
Dinajpur
```

> **সৎ নোট:** বর্তমান সংস্করণে `const`-এর "বদলানো যাবে না" নিয়মটি এখনো
> enforce করা হয় না — `const x = 1; x = 2;` লিখলে চলবে এবং মান 2 হয়ে যাবে।
> তবু অর্থ বোঝাতে `const` লেখা ভালো অভ্যাস; ভবিষ্যৎ সংস্করণে enforcement
> আসবে (roadmap)।

### ৫.৭ Variable-এর নামের নিয়ম

- অক্ষর (`a-z`, `A-Z`), সংখ্যা (`0-9`) ও underscore (`_`) ব্যবহার করা যায়।
- নাম সংখ্যা দিয়ে শুরু হতে পারবে না: `2name` ভুল, `name2` ঠিক।
- Keyword (সংরক্ষিত শব্দ) নাম হিসেবে ব্যবহার করা যাবে না: `var`, `let`,
  `const`, `if`, `else`, `while`, `for`, `in`, `return`, `class`, `extends`,
  `implements`, `import`, `as`, `async`, `await`, `true`, `false`, `null`,
  `new`, `this`, `break`, `continue`।
- নাম case-sensitive: `name` ≠ `Name` ≠ `NAME`।
- ভালো অভ্যাস: অর্থবোধক নাম দাও — `studentAge`, `totalPrice`, `isPassed`।

### ৫.৮ মান বদলানো (Reassignment)

```sydra
int score = 50;
print(score);
score = 75;
print(score);
score = score + 5;
print(score);
```

আউটপুট:

```output
50
75
80
```

শেষ লাইনটা গুরুত্বপূর্ণ: ডান পাশের `score + 5` আগে হিসাব হয় (75 + 5 = 80),
তারপর সেই মান `score`-এ বসে। প্রোগ্রামিংয়ে `=` মানে গণিতের "সমান" নয়,
মানে **"ডান পাশের মান বাম পাশের বাক্সে রাখো"**।

---

## অধ্যায় ৬: অপারেটর

Operator হলো হিসাব/তুলনার চিহ্ন: `+`, `-`, `*` ইত্যাদি।

### ৬.১ গাণিতিক operator

```sydra
print(10 + 3);
print(10 - 3);
print(10 * 3);
print(10 / 3);
print(10 % 3);
print(7 / 2);
print(6 / 3);
```

আউটপুট:

```output
13
7
30
3.33333333333333
1
3.5
2
```

- `+` যোগ, `-` বিয়োগ, `*` গুণ
- `/` ভাগ — **সবসময় দশমিক (double) ফল দেয়**, Python-এর মতো। `6 / 3` = `2`
  দেখাচ্ছে কারণ পূর্ণসংখ্যার মতো double ছাপানোর সময় `.0` বাদ যায়।
- `%` ভাগশেষ (modulo): `10 % 3` = 1 (10-কে 3 দিয়ে ভাগ করলে ভাগশেষ 1)।
  ঋণাত্মক সংখ্যায় Python-এর sign নিয়ম চলে: `-7 % 3` = `2`।

বন্ধনী দিয়ে হিসাবের ক্রম বদলানো যায়। স্বাভাবিক ক্রম: আগে `*` `/` `%`,
তারপর `+` `-` (গণিতের মতোই):

```sydra
print(2 + 3 * 4);
print((2 + 3) * 4);
print(-5 + 3);
```

আউটপুট:

```output
14
20
-2
```

### ৬.২ String-এর সঙ্গে `+` ও `*`

```sydra
print("aam" + "-" + "lycheu");
print("ha" * 3);
```

আউটপুট:

```output
aam-lycheu
hahaha
```

`+` দিয়ে string জোড়া লাগে (concatenation), `*` দিয়ে string বারবার বসে
(Python থেকে নেওয়া)। List-এর ক্ষেত্রেও `*` একইভাবে কাজ করে। তবে string-এর
সঙ্গে সংখ্যা সরাসরি `+` করা যায় না — template string ব্যবহার করো (অধ্যায় ১৩)।

### ৬.৩ তুলনার operator

```sydra
print(5 > 3);
print(5 < 3);
print(5 >= 5);
print(5 <= 4);
print(5 == 5);
print(5 != 5);
print("aam" == "aam");
```

আউটপুট:

```output
true
false
true
false
true
false
true
```

- `==` সমান কিনা (দুটি `=`; একটি `=` হলো assignment!)
- `!=` অসমান কিনা
- `>` বড়, `<` ছোট, `>=` বড় অথবা সমান, `<=` ছোট অথবা সমান
- ফল সবসময় `true` অথবা `false` (bool)

### ৬.৪ Logical operator — `&&`, `||`, `!`

Dart/JavaScript থেকে নেওয়া (Python-এর `and`/`or`/`not`-এর বদলে):

```sydra
print(true && false);
print(true || false);
print(!true);
print(5 > 3 && 2 < 4);
```

আউটপুট:

```output
false
true
false
true
```

- `&&` (AND): দুই পাশই true হলে true
- `||` (OR): যেকোনো এক পাশ true হলে true
- `!` (NOT): উল্টে দেয় — `!true` = `false`

**Short-circuit:** `&&`-এর বাম পাশ false হলে ডান পাশ হিসাবই হয় না;
`||`-এর বাম পাশ true হলেও তাই। এটা কাজে লাগে বিপজ্জনক হিসাব এড়াতে:

```sydra
print(false && (1 / 0 == 0));
print(true || (1 / 0 == 0));
```

আউটপুট:

```output
false
true
```

দেখো, শূন্য দিয়ে ভাগের error হয়নি — কারণ ডান পাশ চলেইনি।

### ৬.৫ Compound assignment ও `i++` / `i--`

```sydra
int score = 50;
score += 10;
print(score);
score -= 5;
print(score);
score *= 2;
print(score);
score /= 4;
print(score);
score %= 7;
print(score);
```

আউটপুট:

```output
60
55
110
27.5
6.5
```

`score += 10` মানে `score = score + 10`-এর সংক্ষেপ। একইভাবে `-=`, `*=`,
`/=`, `%=`।

এক বাড়ানো/কমানোর জন্য `++` ও `--` (statement হিসেবে):

```sydra
int i = 10;
i++;
print(i);
i--;
i--;
print(i);
```

আউটপুট:

```output
11
9
```

> **খেয়াল করো:** `i++` শুধু আলাদা statement হিসেবে চলে। `print(i++);`
> লিখলে error হবে — এটা বর্তমান সীমাবদ্ধতা।

---

## অধ্যায় ৭: শর্ত (if / else)

### ৭.১ if — "যদি ... হয়, তাহলে ..."

```sydra
int age = 26;
if (age >= 18) {
    print("praptoboyosko");
}
print("shesh");
```

আউটপুট:

```output
praptoboyosko
shesh
```

**কী ঘটলো:** `age >= 18` সত্য (true), তাই `{ }`-এর ভেতরের কোড চললো।
শর্ত মিথ্যা হলে ভেতরের কোড বাদ যেত, কিন্তু `"shesh"` ঠিকই ছাপা হতো —
কারণ সেটা if-এর বাইরে।

গঠন: `if (শর্ত) { কোড }` — শর্ত বন্ধনীতে, কোড `{ }` block-এ
(Dart/JavaScript style)। Python-এর মতো indentation-এর উপর নির্ভর নয়,
তাই ভুল হওয়ার সুযোগ কম।

### ৭.২ if-else — দুই পথের একটা

```sydra
int marks = 45;
if (marks >= 50) {
    print("pass");
} else {
    print("fail");
}
```

আউটপুট:

```output
fail
```

### ৭.৩ else if — অনেকগুলো পথ

```sydra
int score = 75;
if (score >= 80) {
    print("A grade");
} else if (score >= 60) {
    print("B grade");
} else if (score >= 40) {
    print("C grade");
} else {
    print("F grade");
}
```

আউটপুট:

```output
B grade
```

শর্তগুলো উপর থেকে নিচে যাচাই হয়; প্রথম যেটা সত্য, সেটাই চলে, বাকিগুলো
বাদ। 75 প্রথম শর্তে (`>= 80`) মিথ্যা, দ্বিতীয়তে (`>= 60`) সত্য — তাই
"B grade"।

### ৭.৪ শর্তে logical operator

```sydra
int age = 26;
bool hasId = true;
if (age >= 18 && hasId) {
    print("dhukte parbe");
} else {
    print("dhukte parbe na");
}
```

আউটপুট:

```output
dhukte parbe
```

---

## অধ্যায় ৮: লুপ

Loop মানে একই কাজ বারবার করা — কম্পিউটারের সবচেয়ে বড় শক্তি।

### ৮.১ for-in — তালিকার প্রতিটির জন্য (Python style)

```sydra
List fruits = ["aam", "lycheu", "kola"];
for fruit in fruits {
    print(fruit);
}
```

আউটপুট:

```output
aam
lycheu
kola
```

`for fruit in fruits` মানে: fruits তালিকার প্রতিটি জিনিস একে একে `fruit`
variable-এ রাখো এবং `{ }`-এর কোড চালাও। Typeসহও লেখা যায়:
`for String fruit in fruits { }`।

### ৮.২ range() — সংখ্যার ধারা

```sydra
for i in range(5) {
    print(i);
}
```

আউটপুট:

```output
0
1
2
3
4
```

`range(5)` দেয় 0, 1, 2, 3, 4 — 0 থেকে শুরু, 5-এর **আগে** থামে (Python নিয়ম)।
আরও রূপ:

```sydra
for i in range(1, 6) {
    print(i);
}
print("---");
for i in range(0, 10, 3) {
    print(i);
}
```

আউটপুট:

```output
1
2
3
4
5
---
0
3
6
9
```

- `range(start, stop)` — start থেকে stop-এর আগ পর্যন্ত
- `range(start, stop, step)` — step করে বাড়ে

যোগফল বের করার ক্লাসিক উদাহরণ:

```sydra
int total = 0;
for i in range(1, 101) {
    total += i;
}
print(total);
```

আউটপুট:

```output
5050
```

### ৮.৩ while — যতক্ষণ শর্ত সত্য

```sydra
int i = 1;
while (i <= 5) {
    print(i);
    i++;
}
```

আউটপুট:

```output
1
2
3
4
5
```

**সাবধান:** while loop-এ শর্ত একসময় মিথ্যা হওয়ার ব্যবস্থা রাখতে হয়।
`i++` না থাকলে `i` চিরকাল 1 থাকতো, loop কখনো থামতো না — **infinite loop**।
Sydra-তে (সব ভাষার মতোই) infinite loop থেকে বাঁচানোর ব্যবস্থা নেই;
`while (true) { }` চিরকাল চলবে। তখন প্রোগ্রাম জোর করে বন্ধ করতে হয়
(terminal-এ Ctrl+C)।

### ৮.৪ break ও continue

- `break` — loop থেকে সঙ্গে সঙ্গে বেরিয়ে যাও
- `continue` — এই round বাদ দিয়ে পরের round-এ যাও

```sydra
for i in range(10) {
    if (i == 3) {
        break;
    }
    print(i);
}
print("---");
for i in range(5) {
    if (i == 2) {
        continue;
    }
    print(i);
}
```

আউটপুট:

```output
0
1
2
---
0
1
3
4
```

### ৮.৫ Nested loop — loop-এর ভেতরে loop

```sydra
for i in range(1, 4) {
    for j in range(1, 4) {
        print(i * j);
    }
}
```

আউটপুট:

```output
1
2
3
2
4
6
3
6
9
```

---

## অধ্যায় ৯: ফাংশন

### ৯.১ Function কী, কেন?

Function হলো নাম দেওয়া কোডের টুকরো, যেটা বারবার ডাকা যায়। একই হিসাব
দশ জায়গায় লাগলে দশবার না লিখে একবার function বানিয়ে দশবার ডাকো।
ভুল হলে এক জায়গায় ঠিক করলেই হবে।

### ৯.২ Dart style function — typeসহ

```sydra
int add(int a, int b) {
    return a + b;
}
print(add(10, 32));
print(add(5, 7));
```

আউটপুট:

```output
42
12
```

**অংশগুলো:**

- `int` (সবার আগে) — return type: এই function int ফেরত দেবে
- `add` — function-এর নাম
- `(int a, int b)` — parameter: ডাকার সময় যে মানগুলো দেওয়া হবে
- `{ return a + b; }` — body; `return` মানে "এই মানটা ফেরত দাও এবং থামো"
- `add(10, 32)` — function **call**: a=10, b=32 হয়ে হিসাব হয়, ফল 42

Python-এর `def` এখানে নেই — Dart-এর মতো সরাসরি type + নাম।

### ৯.৩ Type ছাড়া function

```sydra
add(a, b) {
    return a + b;
}
print(add(2, 3));
print(add("aam", "-lycheu"));
```

আউটপুট:

```output
5
aam-lycheu
```

Type না লিখলে function যেকোনো type-এর মান নিয়ে কাজ করে — সংখ্যাও,
string-ও। এটাই flexibility।

### ৯.৪ Arrow function — এক লাইনের function

```sydra
int square(int x) => x * x;
print(square(9));
```

আউটপুট:

```output
81
```

`=>` মানে "সরাসরি এই মানটা return করো"। Dart থেকে নেওয়া। Body একটাই
expression হলে এভাবে সংক্ষেপে লেখা যায়।

### ৯.৫ Return না থাকলে

```sydra
greet() {
    print("Assalamu Alaikum!");
}
greet();
print(greet());
```

আউটপুট:

```output
Assalamu Alaikum!
Assalamu Alaikum!
null
```

`return` না থাকলে function `null` ফেরত দেয়। শুধু কাজ করানোর জন্য
(ছাপানো ইত্যাদি) এমন function ব্যবহার হয়; Dart style-এ return type
হিসেবে `void` লেখা যায়: `void greet() { ... }`।

আগেভাগে return করে বেরিয়ে যাওয়াও যায়:

```sydra
String checkAge(int age) {
    if (age < 0) {
        return "bhul boyos";
    }
    if (age >= 18) {
        return "praptoboyosko";
    }
    return "shishu";
}
print(checkAge(-5));
print(checkAge(26));
print(checkAge(10));
```

আউটপুট:

```output
bhul boyos
praptoboyosko
shishu
```

### ৯.৬ Recursion — function নিজেকে ডাকে

```sydra
int fib(int n) {
    if (n < 2) {
        return n;
    }
    return fib(n - 1) + fib(n - 2);
}
print(fib(10));
```

আউটপুট:

```output
55
```

Fibonacci ধারা: প্রতিটি সংখ্যা আগের দুটির যোগফল। `fib(10)` নিজে
`fib(9)` ও `fib(8)` ডাকে, তারা আবার ছোটগুলোকে... শেষে `n < 2` হলে থামে
(base case)। **Base case না থাকলে recursion কখনো থামবে না** — তখন Sydra
"maximum recursion depth exceeded" error দিয়ে থামিয়ে দেয়, crash করে না।

Factorial-এর উদাহরণ:

```sydra
int factorial(int n) {
    if (n <= 1) {
        return 1;
    }
    return n * factorial(n - 1);
}
print(factorial(5));
```

আউটপুট:

```output
120
```

### ৯.৭ Scope — variable কোথায় বাঁচে

Function-এর ভেতরে assignment করলে সেটা **local** variable তৈরি করে
(Python-এর মতো, `global` ছাড়া)। বাইরের একই নামের variable বদলায় না।
কিন্তু function বাইরের (global) variable **পড়তে** পারে:

```sydra
x = 10;
f() {
    x = 99;
    return x;
}
print(f());
print(x);

g() {
    return x + 1;
}
print(g());
```

আউটপুট:

```output
99
10
11
```

`f()`-এর ভেতরের `x = 99` local; বাইরের `x` এখনো 10। `g()` বাইরের `x`
পড়ে 11 দিলো। এই নিয়ম interpreter ও compiled — দুই mode-এই এক।

### ৯.৮ Nested function (interpreter mode)

Function-এর ভেতরে function define করা যায় — তবে শুধু interpreter mode-এ;
compiled mode-এ এটা error দেবে (অধ্যায় ১৮):

```sydra
outer() {
    inner() {
        return 7;
    }
    return inner();
}
print(outer());
```

আউটপুট:

```output
7
```

### ৯.৯ async / await

`async` function এমন কাজের জন্য যেখানে অপেক্ষা লাগতে পারে (network, ফাইল)।
Dart ও JavaScript দুটোতেই এই ধারণা আছে। Sydra-তে (interpreter mode):

```sydra
async String fetchData() {
    return "data esheche";
}
print(await fetchData());
```

আউটপুট:

```output
data esheche
```

`await` মানে "ফল আসা পর্যন্ত অপেক্ষা করো, তারপর মানটা দাও"।
Compiled mode-এ async/await এখনো নেই — compile করতে গেলে পরিষ্কার error
আসবে: `async function 'fetchData' is not supported in compiled mode`।

---

## অধ্যায় ১০: ক্লাস ও OOP

### ১০.১ Class কী?

Class হলো একটি ছাঁচ (blueprint)। যেমন "Person" ছাঁচ থেকে অনেক মানুষ
(object) বানানো যায় — প্রত্যেকের নিজের নাম, বয়স থাকবে, কিন্তু গঠন একই।
এই ধারণার নাম **Object-Oriented Programming (OOP)**। Sydra-তে class
Dart style-এ লেখা হয়।

### ১০.২ প্রথম class

```sydra
class Person {
    String name;
    int age;
    String introduce() {
        return "I am ${name}, age ${age}";
    }
}

var p = Person("Sajidur Rahman", 26);
print(p.introduce());
print(p.name);
print(p.age);
```

আউটপুট:

```output
I am Sajidur Rahman, age 26
Sajidur Rahman
26
```

**অংশগুলো:**

- `class Person { ... }` — ছাঁচের ঘোষণা
- `String name; int age;` — **field**: প্রতিটি object-এর নিজের তথ্য
- `String introduce() { ... }` — **method**: object-এর কাজ/আচরণ
- `Person("Sajidur Rahman", 26)` — object তৈরি; মানগুলো field-এর ক্রমে বসে
  (প্রথমে name, তারপর age)। আলাদা constructor লিখতে হয় না।
- `p.introduce()` — dot দিয়ে method ডাকা; `p.name` — field পড়া

Method-এর ভেতরে field সরাসরি নাম ধরে ব্যবহার করা যায় (`${name}`),
আবার `this.name` লিখলেও হয় — `this` মানে "এই object-টা নিজে"।

### ১০.৩ Method দিয়ে field বদলানো

```sydra
class Counter {
    int n;
    void increment() {
        n = n + 1;
    }
    int value() {
        return n;
    }
}

var c = Counter(0);
c.increment();
c.increment();
c.increment();
print(c.value());
```

আউটপুট:

```output
3
```

Method-এর ভেতরে field-এ assignment করলে (`n = n + 1`) সেটা object-এ
স্থায়ীভাবে থেকে যায়।

> **সীমাবদ্ধতা (সৎ নোট):** বাইরে থেকে সরাসরি `c.n = 10;` লেখা এখনো চলে না —
> syntax error হবে। Field বদলাতে method ব্যবহার করো (উপরের মতো), অথবা
> object নতুন করে বানাও। এটা roadmap-এ ঠিক করার তালিকায় আছে।

### ১০.৪ Inheritance — extends

একটি class অন্য class-এর সব field ও method উত্তরাধিকার সূত্রে পেতে পারে।
Dart-এর `extends` keyword:

```sydra
class Person {
    String name;
    int age;
    String introduce() {
        return "I am ${name}, age ${age}";
    }
}

class Student extends Person {
    String university;
}

var s = Student("Sajidur Rahman", 26, "BUBT");
print(s.introduce());
print(s.university);
print(s);
```

আউটপুট:

```output
I am Sajidur Rahman, age 26
BUBT
<Student object>
```

**কী ঘটলো:** `Student` নিজে শুধু `university` field ঘোষণা করেছে, কিন্তু
`extends Person` বলে `name`, `age` field আর `introduce()` method-ও পেয়ে
গেছে। Object বানানোর সময় মানের ক্রম: আগে parent-এর field (name, age),
তারপর নিজের (university)। Object সরাসরি ছাপালে `<Student object>` দেখায়।

কেন inheritance? কোড পুনঃব্যবহার। Person-এর কোড একবার লিখলেই Student,
Teacher, Doctor — সবাই ব্যবহার করতে পারে।

### ১০.৫ implements

Dart-এর মতো `implements`-ও লেখা যায়:

```sydra
class Shape {
    double area() {
        return 0;
    }
}

class Circle implements Shape {
    double radius;
    double area() {
        return 3.1416 * radius * radius;
    }
}

var c = Circle(2);
print(c.area());
```

আউটপুট:

```output
12.5664
```

> **সৎ নোট:** বর্তমানে `implements` শুধু syntax হিসেবে গ্রহণ করা হয়;
> interface-এর সব method সত্যিই লেখা হয়েছে কিনা তা যাচাই করা হয় না।
> অর্থ বোঝাতে লেখা ভালো, enforcement ভবিষ্যতে আসবে।

### ১০.৬ একাধিক object — প্রত্যেকে আলাদা

```sydra
class Student {
    String name;
    double cgpa;
    String info() {
        return "${name}: ${cgpa}";
    }
}

var a = Student("Sajid", 3.91);
var b = Student("Rahim", 3.50);
print(a.info());
print(b.info());
```

আউটপুট:

```output
Sajid: 3.91
Rahim: 3.5
```

খেয়াল করো: `3.50` ছাপা হয়েছে `3.5` — সংখ্যা হিসেবে দুটোই এক, শেষের
শূন্যের কোনো অর্থ নেই।

---

## অধ্যায় ১১: লিস্ট

### ১১.১ List কী?

List হলো ক্রম অনুযায়ী সাজানো জিনিসের তালিকা — Python থেকে নেওয়া।
একটি variable-এ অনেক মান রাখা যায়।

```sydra
List fruits = ["aam", "lycheu", "kola"];
print(fruits);
print(fruits[0]);
print(fruits[1]);
print(fruits[-1]);
print(len(fruits));
```

আউটপুট:

```output
[aam, lycheu, kola]
aam
lycheu
kola
3
```

- Index (অবস্থান) শুরু হয় **0** থেকে: প্রথমটা `[0]`, দ্বিতীয়টা `[1]`।
  প্রায় সব ভাষাতেই এমন।
- `[-1]` মানে শেষেরটা (Python নিয়ম) — interpreter ও compiled দুটোতেই চলে।
- `len(fruits)` — কয়টা জিনিস আছে।

### ১১.২ List বদলানো

```sydra
xs = [10, 20, 30];
append(xs, 40);
print(xs);
xs[0] = 99;
print(xs);
xs[1] += 5;
print(xs);
```

আউটপুট:

```output
[10, 20, 30, 40]
[99, 20, 30, 40]
[99, 25, 30, 40]
```

- `append(list, value)` — শেষে নতুন জিনিস যোগ করে (built-in ফাংশন)।
  এটা `null` ফেরত দেয়; কাজটা list-এর উপরেই হয়।
- `xs[0] = 99;` — index ধরে মান বদলানো (**index assignment**)।
- `xs[1] += 5;` — compound assignment-ও index-এর সঙ্গে চলে।

### ১১.৩ List-এর উপর loop ও হিসাব

```sydra
marks = [80, 75, 90, 65];
int total = 0;
for m in marks {
    total += m;
}
print(total);
print(total / len(marks));
```

আউটপুট:

```output
310
77.5
```

### ১১.৪ মিশ্র type ও nested list

List-এ মিশ্র type-এর জিনিস রাখা যায়, list-এর ভেতরে list-ও:

```sydra
mixed = [1, "dui", true, 3.5];
print(mixed);

grid = [[1, 2], [3, 4]];
print(grid);
print(grid[1][0]);
```

আউটপুট:

```output
[1, dui, true, 3.5]
[[1, 2], [3, 4]]
3
```

### ১১.৫ List-এর তুলনা ও খালি list

```sydra
print([1, 2] == [1, 2]);
empty = [];
print(empty);
print(len(empty));
append(empty, "prothom");
print(empty);
```

আউটপুট:

```output
true
[]
0
[prothom]
```

### ১১.৬ Index ভুল হলে

```sydra-error
xs = [1, 2, 3];
print(xs[5]);
```

আউটপুট (error):

```output
Sydra error: list index out of range
```

তালিকায় 3টা জিনিস (index 0, 1, 2) — 5 নম্বর index নেই, তাই error।
Crash না করে পরিষ্কার বার্তা — এটাই ভালো ভাষার লক্ষণ।

---

## অধ্যায় ১২: ডিকশনারি

### ১২.১ Dict কী?

Dict (Dart নামে Map) হলো **key → value** জোড়ার সংগ্রহ। List-এ অবস্থান
(index) দিয়ে খুঁজতে হয়, dict-এ নাম (key) দিয়ে:

```sydra
Map person = {"name": "Sajid", "age": 26, "city": "Dinajpur"};
print(person);
print(person["name"]);
print(person["age"]);
```

আউটপুট:

```output
{age: 26, city: Dinajpur, name: Sajid}
Sajid
26
```

ছাপানোর সময় key বর্ণানুক্রমে সাজানো হয়।

### ১২.২ Dict বদলানো ও নতুন key যোগ

```sydra
d = {"name": "Sajid", "age": 26};
d["city"] = "Dinajpur";
d["age"] += 1;
print(d);
print(len(d));
```

আউটপুট:

```output
{age: 27, city: Dinajpur, name: Sajid}
3
```

নতুন key-তে assignment করলেই সেটা যোগ হয়ে যায়; পুরনো key-তে করলে মান
বদলে যায়।

### ১২.৩ Dict কখন ব্যবহার করবে?

যখন তথ্যের নাম আছে: একজন ছাত্রের নাম, বয়স, CGPA; একটি পণ্যের দাম, মজুদ;
একটি শহরের জনসংখ্যা। List ব্যবহার করো যখন ক্রমটাই আসল (সারির মানুষ,
পরীক্ষার নম্বরের তালিকা)।

```sydra
student = {"name": "Sajid", "cgpa": 3.91, "university": "BUBT"};
print(student["name"]);
print(student["cgpa"]);
```

আউটপুট:

```output
Sajid
3.91
```

> **Compiled mode-এর নিয়ম:** dict-এর key অবশ্যই সরাসরি string literal
> হতে হবে (`{"name": ...}`)। Variable দিয়ে key বানানো
> (`k = "name"; d = {k: 1};`) compiled mode-এ error দেবে, interpreter-এ চলবে।
> Compiled dict ভেতরে সত্যিকারের hash table ব্যবহার করে — তাই খুব দ্রুত
> (অধ্যায় ১৯)।

---

## অধ্যায় ১৩: স্ট্রিং ও টেমপ্লেট স্ট্রিং

### ১৩.১ String বানানো

String double quote-এ লিখতে হয়:

```sydra
String name = "Sajid";
print(name);
print(len(name));
print(name[0]);
```

আউটপুট:

```output
Sajid
5
S
```

`name[0]` প্রথম অক্ষর। `len()` অক্ষরের সংখ্যা।

> **বাংলা লেখা ও len():** দুই mode-এই `len("বাংলা")` = 5 — অক্ষর (Unicode
> codepoint) গণনা হয়, byte নয়। ছাপানোও দুই mode-এই ঠিকঠাক হয়।

### ১৩.২ Template string — `${variable}`

JavaScript থেকে নেওয়া সবচেয়ে আরামদায়ক feature। String-এর ভেতরে
`${variable}` লিখলেই variable-এর মান বসে যায়:

```sydra
String name = "Sajid";
int age = 26;
String city = "Dinajpur";
print("Assalamu Alaikum, ${name} from ${city}, boyos ${age}");
```

আউটপুট:

```output
Assalamu Alaikum, Sajid from Dinajpur, boyos 26
```

সংখ্যা, bool — সব type-ই এভাবে বসানো যায়, Sydra নিজে লেখায় রূপান্তর করে।

> **সীমাবদ্ধতা:** `${...}`-এর ভেতরে শুধু **variable-এর নাম** লেখা যায়,
> হিসাব (`${age + 1}`) লেখা যায় না — সেটা হুবহু ছাপা হয়ে যাবে।
হিসাব আগে আলাদা variable-এ করে নাও:

```sydra
int age = 26;
int nextAge = age + 1;
print("agami bochor boyos hobe ${nextAge}");
```

আউটপুট:

```output
agami bochor boyos hobe 27
```

আক্ষরিক `$` চিহ্ন ছাপাতে চাইলে `\$` লেখো (নিচের escape দেখো)।

### ১৩.৩ Escape sequence — বিশেষ চিহ্ন

String-এর ভেতরে কিছু চিহ্ন সরাসরি লেখা যায় না, backslash দিয়ে লিখতে হয়:

| Escape | অর্থ |
|---|---|
| `\n` | নতুন লাইন |
| `\t` | Tab (বড় ফাঁক) |
| `\r` | Carriage return |
| `\\` | আক্ষরিক backslash |
| `\"` | String-এর ভেতরে double quote |
| `\$` | আক্ষরিক dollar চিহ্ন (template হিসেবে নয়) |

```sydra
print("line1\nline2");
print("naam\tboyos");
print("she bollo \"Assalamu Alaikum\"");
print("dam \$5");
```

আউটপুট:

```output
line1
line2
naam	boyos
she bollo "Assalamu Alaikum"
dam $5
```

### ১৩.৪ String-এর উপর loop

Interpreter mode-এ string-এর প্রতিটি অক্ষরের উপর loop চালানো যায়:

```sydra
for c in "ab" {
    print(c);
}
```

আউটপুট:

```output
a
b
```

---

## অধ্যায় ১৪: ফাইল পড়া ও লেখা

### ১৪.১ writeFile ও readFile

দুটি built-in ফাংশন:

- `writeFile(path, text)` — ফাইলে লেখা লেখে (আগের লেখা মুছে যায়);
  কয়টি অক্ষর লিখলো তা ফেরত দেয়
- `readFile(path)` — ফাইলের পুরো লেখা পড়ে ফেরত দেয়

```sydra
writeFile("note.txt", "Assalamu Alaikum, Sydra!");
String content = readFile("note.txt");
print(content);
```

আউটপুট:

```output
Assalamu Alaikum, Sydra!
```

প্রোগ্রাম চালানোর পর একই ফোল্ডারে `note.txt` ফাইল তৈরি হয়ে থাকবে।
এই দুটি ফাংশন interpreter ও compiled — দুই mode-এই চলে।

একাধিক লাইন লিখতে `\n` ব্যবহার করো:

```sydra
writeFile("students.txt", "Sajid 3.91\nRahim 3.50\nKarim 3.75");
print(readFile("students.txt"));
```

আউটপুট:

```output
Sajid 3.91
Rahim 3.50
Karim 3.75
```

### ১৪.২ ফাইল না থাকলে

```sydra-error
print(readFile("nai_emn_file.txt"));
```

আউটপুট (error):

```output
Sydra error: [Errno 2] No such file or directory: 'nai_emn_file.txt'
```

### ১৪.৩ Safe mode-এ ফাইল

Safe mode-এ (`--safe`) প্রজেক্ট ফোল্ডারের **বাইরে** ফাইল পড়া/লেখা বন্ধ —
`../` দিয়ে উপরে ওঠা, absolute path, symlink — সব আটকানো হয় (অধ্যায় ১৭)।
নিজের প্রোগ্রামে normal mode-এ কোনো বাধা নেই।

---

## অধ্যায় ১৫: ওয়েব সার্ভার

### ১৫.১ server() — এক লাইনে ওয়েব সার্ভার

Sydra-র built-in `server(port, handler)`:

- `port` — কোন দরজায় (port নম্বরে) সার্ভার শুনবে, যেমন 8080
- `handler` — একটি function, যেটা প্রতিটি request-এর path পেয়ে
  উত্তরের লেখা (HTML) ফেরত দেয়

```sydra-server
String handler(String path) {
    return "<h1>Assalamu Alaikum from Sydra!</h1><p>Path: " + path + "</p>";
}
server(8765, handler);
```

চালালে terminal-এ দেখাবে:

```output
Sydra web server running: http://localhost:8765
```

তারপর browser-এ `http://localhost:8765/hello` খুললে দেখবে:

```output
<h1>Assalamu Alaikum from Sydra!</h1><p>Path: /hello</p>
```

(HTML হিসেবে render হয়ে বড় শিরোনাম দেখাবে।) সার্ভার বন্ধ করতে terminal-এ
Ctrl+C চাপো।

**কী ঘটছে ভেতরে:** browser request পাঠালে Sydra handler function-কে
ডাকে, path (যেমন `/hello`) argument হিসেবে দেয়, function যা return করে
সেটাই browser-কে পাঠিয়ে দেয়।

> **সীমাবদ্ধতা:** server শুধু interpreter mode-এ চলে, safe mode-এ বন্ধ।
> Compiled mode-এ server নেই। এটা শেখা ও ছোট প্রজেক্টের জন্য; বড়
> production ওয়েবসাইটের জন্য নয়।

### ১৫.২ Path অনুযায়ী আলাদা উত্তর

```sydra-server
String handler(String path) {
    if (path == "/") {
        return "<h1>Home Page</h1>";
    }
    if (path == "/about") {
        return "<h1>About Sydra</h1><p>Python + Dart + JavaScript</p>";
    }
    return "<h1>404</h1><p>Page paoa jay ni: " + path + "</p>";
}
server(8766, handler);
```

`http://localhost:8766/` খুললে:

```output
<h1>Home Page</h1>
```

আর `http://localhost:8766/about` খুললে About পেজ, অন্য যেকোনো path-এ 404 বার্তা।

---

## অধ্যায় ১৬: Import

### ১৬.১ Python-এর পুরো জগৎ Sydra-তে

Sydra-র সবচেয়ে শক্তিশালী দিকগুলোর একটি: `import` দিয়ে যেকোনো Python
library ব্যবহার করা যায় (interpreter mode-এ)। Syntax হুবহু Python-এর:

```sydra
import math;
print(math.sqrt(16));
print(math.floor(3.7));
```

আউটপুট:

```output
4
3
```

`import math;` মানে Python-এর math module এনে `math` নামে রাখো।
তারপর `math.sqrt(...)` — dot দিয়ে module-এর function ডাকো।

নাম ছোট করে নেওয়া যায় `as` দিয়ে:

```sydra
import math as m;
print(m.sqrt(25));
```

আউটপুট:

```output
5
```

### ১৬.২ NumPy — AI/data-র ভিত্তি

```sydra
import numpy as np;
print(np.mean(np.array([1, 2, 3, 4])));
```

আউটপুট:

```output
2.5
```

(NumPy ইনস্টল থাকতে হবে: `pip install numpy`।) একইভাবে PyTorch,
TensorFlow, pandas — Python-এ যা আছে, Sydra থেকে সবই ডাকা যায়।
অর্থাৎ **Python যা পারে, Sydra-ও তা পারে** — শুধু syntax-টা আরও পরিষ্কার
ও standard।

### ১৬.৩ Import-এর সীমা

- Import শুধু **interpreter mode**-এ কাজ করে। Compile করলে import
  warning দিয়ে বাদ যায় (অধ্যায় ১৮) — compiled `.exe`-তে Python থাকে না,
  তাই Python library-ও থাকতে পারে না।
- Safe mode-এ শুধু allowlist-এর module import করা যায় (অধ্যায় ১৭)।
- Module-এর নাম একটাই শব্দ হতে হয় (`import numpy as np;` ঠিক আছে;
  `import os.path` জাতীয় dotted import এখনো নেই)।

---

## অধ্যায় ১৭: Safe Mode ও নিরাপত্তা

### ১৭.১ Safe mode কেন?

নিজের লেখা প্রোগ্রাম নিজের কম্পিউটারে চালানো নিরাপদ। কিন্তু **অন্যের লেখা**
কোড চালালে? সে চাইলে ফাইল মুছতে, গোপন তথ্য পড়তে, ক্ষতিকর কাজ করতে পারে।
Safe mode সেই দরজাগুলো বন্ধ করে দেয়, যাতে অপরিচিত কোড নিরাপদে চালানো যায়।

```bash
python sydra.py --safe program.syd
python sydra.py --safe compile program.syd   # নিরাপত্তা .exe-র ভেতরেও বসে যায়
```

### ১৭.২ Safe mode-এ যা যা বন্ধ

**১. বিপজ্জনক import — allowlist পদ্ধতি।** শুধু এই নিরাপদ module গুলো
import করা যাবে: `math`, `random`, `time`, `json`, `statistics`,
`datetime`, `collections`, `itertools`, `string`, `decimal`, `fractions`।
বাকি সব — `os`, `subprocess`, `pickle`, `socket` ইত্যাদি — বন্ধ।

কেন allowlist, blocklist নয়? Blocklist মানে "এগুলো বন্ধ" — কিন্তু কেউ না
কেউ এমন module খুঁজে বের করবে যেটা তালিকায় নেই অথচ বিপজ্জনক।
Allowlist মানে "শুধু এগুলোই চলবে" — ফাঁক থাকার সুযোগ নেই।

```sydra-safe
import math;
print(math.sqrt(9));
```

আউটপুট:

```output
3
```

```sydra-safe-error
import os;
print("cholbe na");
```

আউটপুট (error):

```output
Sydra error: Safe mode: import 'os' is blocked (security). Allowed in safe mode: collections, datetime, decimal, fractions, itertools, json, math, random, statistics, string, time
```

**২. Private/dunder access বন্ধ।** `s.__class__` জাতীয় কৌশল দিয়ে sandbox
থেকে পালানোর চেষ্টা আটকানো হয়:

```sydra-safe-error
s = "hi";
print(s.__class__);
```

আউটপুট (error):

```output
Sydra error: Safe mode: access to '__class__' is blocked (security)
```

**৩. প্রজেক্ট ফোল্ডারের বাইরে ফাইল বন্ধ।** `../` দিয়ে উপরে ওঠা, absolute
path, পাশের একই-নাম-শুরু ফোল্ডার, বাইরে নির্দেশ করা symlink — সব আটকানো:

```sydra-safe-error
print(readFile("../secret.txt"));
```

আউটপুট (error):

```output
Sydra error: Safe mode: file access outside project folder is blocked: ../secret.txt
```

**৪. server() বন্ধ।** অপরিচিত কোড ওয়েব সার্ভার খুলতে পারবে না।

**৫. eval নেই।** Sydra-তে কোড দিয়ে নতুন কোড বানিয়ে চালানোর কোনো
ব্যবস্থাই নেই — আক্রমণের একটা বড় পথ এমনিতেই বন্ধ।

### ১৭.৩ কখন কোন mode?

| পরিস্থিতি | Mode |
|---|---|
| নিজের প্রোগ্রাম, NumPy/PyTorch/server দরকার | Normal |
| অন্যের/অপরিচিতের কোড চালাচ্ছ | `--safe` |
| ছাত্রদের কোড যাচাই, online judge, playground | `--safe` |
| অন্যকে দেওয়ার `.exe` যেখানে ফাইল-সীমা চাও | `--safe compile` |

### ১৭.৪ পরীক্ষা দিয়ে প্রমাণিত

Sydra-র security test suite-এ **53টি security check** আছে: safe-mode
bypass-এর চেষ্টা, path traversal, string literal দিয়ে C code injection-এর
চেষ্টা, 450টি আবর্জনা/mutated input দিয়ে fuzzing (ভুল কোডে crash/hang না
করে পরিষ্কার error দিতে হবে), এবং AddressSanitizer + UndefinedBehaviorSanitizer
দিয়ে compiled প্রোগ্রাম যাচাই। সবগুলো পাস করে (53/53)।

---

## অধ্যায় ১৮: Compiler বনাম Interpreter

### ১৮.১ দুটি mode, দুটি শক্তি

Sydra একই প্রোগ্রাম দুইভাবে চালাতে পারে:

| | Interpreter mode | Compiled mode |
|---|---|---|
| কমান্ড | `python sydra.py run program.syd` | `python sydra.py compile program.syd` |
| কী হয় | `sydra.py` লাইন ধরে ধরে প্রোগ্রাম চালায় | প্রোগ্রাম C-তে রূপান্তরিত হয়ে native machine code হয় |
| চালাতে Python লাগে? | হ্যাঁ | **না** — তৈরি `.exe` একাই চলে |
| Python import (NumPy ইত্যাদি) | ✅ চলে | ❌ warning দিয়ে বাদ |
| async/await, server() | ✅ চলে | ❌ error |
| Type/null-safety check | ✅ ঘোষণায় যাচাই হয় | ❌ যাচাই হয় না (dynamic) |
| গতি | Python-এর গতির কাছাকাছি | **অনেক দ্রুত** (অধ্যায় ১৯) |
| Nested function | ✅ চলে | ❌ error |
| বড় পূর্ণসংখ্যা | ✅ Python big integer | 64-bit, overflow-এ wrap করে |

**কোনটা কখন?** শেখা, পরীক্ষা, AI/import/server-এর কাজে interpreter।
অন্যকে দেওয়ার জন্য, গতির জন্য, Python-ছাড়া চালানোর জন্য compiled।

### ১৮.২ Compile করা — ধাপে ধাপে

`hello.syd` ফাইলে:

```sydra-compile
String name = "Sajid";
int age = 26;
print("Hello ${name}, boyos ${age}");
```

Compile করো:

```bash
python sydra.py compile hello.syd
```

বার্তা আসবে: `Compiled hello.syd -> hello.exe (native executable, runs without Python)`
(Windows-এ `hello.exe`, Linux-এ `hello`।) তারপর চালালে আউটপুট:

```output
Hello Sajid, boyos 26
```

ভেতরে যা ঘটে: Sydra প্রোগ্রামকে C কোডে রূপান্তর করে (`hello.exe.c` ফাইল
তৈরি হয় — চাইলে খুলে দেখতে পারো!), তারপর gcc/zig সেই C-কে machine code-এ
compile করে। এই কারণেই compiled প্রোগ্রাম এত দ্রুত — সেটা সত্যিকারের
native প্রোগ্রাম।

নিজের পছন্দের নাম দিতে: `python sydra.py compile hello.syd -o myapp`
Linux/macOS থেকে Windows `.exe` বানাতে (zig লাগবে):
`python3 sydra.py compile hello.syd --target x86_64-windows-gnu`

### ১৮.৩ Compiled mode-এ যা চলে

Flexible typing-এর সব style, case-sensitive variable, case-insensitive
type, typed/untyped/arrow/recursive function, class + extends + method +
field, list, dict (string key), `for-in`, `while`, `if/else`,
`break`/`continue`, template string, index assignment, compound
assignment, `i++`/`i--`, logical operator, এবং built-in: `print`, `len`,
`append`, `range`, `sqrt`, `exp`, `time`, `random`, `readFile`, `writeFile`।

```sydra-compile
class Person {
    String name;
    int age;
    String introduce() {
        return "I am ${name}, age ${age}";
    }
}
class Student extends Person {
    String university;
}
var s = Student("Sajidur Rahman", 26, "BUBT");
print(s.introduce());
print(s.university);

xs = [1, 2, 3];
append(xs, 4);
print(xs);
d = {"city": "Dinajpur"};
d["country"] = "Bangladesh";
print(d);
```

আউটপুট (compiled `.exe` চালালে):

```output
I am Sajidur Rahman, age 26
BUBT
[1, 2, 3, 4]
{city: Dinajpur, country: Bangladesh}
```

### ১৮.৪ Compiled mode-এর সীমা — সৎ তালিকা

- **Import বাদ যায় warningসহ:** `import math;` compile করলে warning আসবে
  `warning: import 'math' skipped in compiled mode...` এবং সেই module ব্যবহার
  করা statement গুলো বাদ যাবে। প্রোগ্রামের বাকি অংশ ঠিকঠাক compile হবে।
- **async/await ও server() নেই** — compile-time error পাবে।
- **Type check নেই** — `int age = "26";` compiled mode-এ চলবে এবং `26`
  ছাপাবে, কারণ মান dynamic। Type তখন শুধু documentation।
- **Nested function/class নেই** — compile-time error।
- **Dict key string literal হতে হবে** — variable key চলবে না।
- **64-bit integer** — `9223372036854775807 + 1` compiled mode-এ wrap করে
  `-9223372036854775808` হবে; interpreter-এ সঠিক বড় সংখ্যা `9223372036854775808`
  আসবে (Python big integer)।
- **`len()` অক্ষর গণনা করে** — বাংলা লেখায় দুই mode-এই একই ফল
  (অধ্যায় ১৩.১)।
- **Arena memory** — compiled runtime চলার সময় memory মুক্ত করে না;
  প্রোগ্রাম শেষে OS সব ফেরত নেয়। তাই খুব দীর্ঘক্ষণ চলা compiled প্রোগ্রামে
  memory বাড়তে থাকে।

---

## অধ্যায় ১৯: পারফরম্যান্স ও Benchmark

### ১৯.১ দাবি নয়, মাপা সংখ্যা

Sydra-র গতি মাপা হয়েছে Python-এর সঙ্গে একই algorithm চালিয়ে, প্রতিটি
3 বার করে median নিয়ে, আউটপুট মিলিয়ে যাচাই করে। মেশিন: x86_64 Linux
(shared-CPU VM, 1.5 vCPU), Python 3.12.3, gcc 13.3.0। Sydra compiled mode-এ।
পুরো তথ্য: `benchmarks/RESULTS.md`; নিজে চালাতে:
`cd benchmarks && python3 run_benchmarks.py`

| # | Category | Sydra (s) | Python (s) | কত গুণ দ্রুত |
|---|---|---|---|---|
| 1 | Recursive Fibonacci | 0.101 | 0.629 | 6.25x |
| 2 | Iterative loop | 0.124 | 3.982 | 32.18x |
| 3 | Sorting | 0.291 | 2.465 | 8.47x |
| 4 | Prime sieve | 0.615 | 1.116 | 1.81x |
| 5 | Matrix multiply | 0.758 | 1.707 | 2.25x |
| 6 | String concatenation | 0.005 | 0.407 | 81.75x |
| 7 | Dict operations | 0.021 | 0.036 | 1.71x |
| 8 | List operations | 0.619 | 1.425 | 2.30x |
| 9 | OOP objects | 0.146 | 0.453 | 3.10x |
| 10 | Float math | 0.038 | 0.825 | 21.65x |
| 11 | Nested loops | 0.698 | 1.483 | 2.13x |
| 12 | Function calls | 0.433 | 1.219 | 2.82x |

**ফলাফল: 12টি category-র 12টিতেই Sydra জিতেছে।** Geometric mean অনুযায়ী
সামগ্রিকভাবে প্রায় **5.6 গুণ দ্রুত** Python-এর চেয়ে। মোট median সময়:
Sydra 3.85s বনাম Python 15.75s।

### ১৯.২ কেন এত দ্রুত? দুটি বড় কৌশল

1. **Rope string:** সাধারণত string জোড়া দিলে পুরো লেখা কপি করতে হয় —
   বারবার জোড়া দিলে কাজ বাড়ে বর্গহারে (O(n²))। Sydra-র compiled runtime
   string-কে টুকরোর গাছ (rope) হিসেবে রাখে; জোড়া দেওয়া O(1) — প্রায়
   বিনা খরচে। তাই string concat-এ 81.75x গতি।
2. **Hash table dict:** dict-এ key খোঁজা linear search হলে ধীর হয়।
   Sydra open-addressing hash table ব্যবহার করে — খোঁজা প্রায় O(1)।

আগের সংস্করণে এই দুটি category-তে Sydra হারতো (10/12 জয়); এই দুটি
optimization-এর পর 12/12। এটাই প্রকৌশল: মাপো, দুর্বল জায়গা খুঁজো, ঠিক করো,
আবার মাপো।

### ১৯.৩ ১০ কোটি loop-এর পরীক্ষা

`bench.syd` — 1 থেকে 100,000,000 পর্যন্ত যোগ:

```sydra
int total = 0;
int i = 1;
while (i <= 100000) {
    total = total + i;
    i = i + 1;
}
print(total);
```

আউটপুট:

```output
5000050000
```

(বইয়ের জন্য 100,000 পর্যন্ত রাখা হয়েছে যাতে interpreter-এও দ্রুত চলে।
আসল `bench.syd`-তে 100,000,000 পর্যন্ত — compiled mode-এ মাত্র **0.20
সেকেন্ডে** শেষ হয়, সঠিক যোগফল `5000000050000000`; একই loop Python-এ
লেগেছিল 13.15 সেকেন্ড।)

### ১৯.৪ সৎ সতর্কতা

Benchmark একটি নির্দিষ্ট মেশিনে, নির্দিষ্ট কাজে মাপা। তোমার মেশিনে সংখ্যা
আলাদা হবে। Interpreter mode Python-এর গতির কাছাকাছি — গতির সুবিধা
compiled mode-এর। আর NumPy-র মতো optimized library ব্যবহার করলে Python
অনেক কাজে অত্যন্ত দ্রুত — সেখানে Sydra import দিয়ে একই library-ই ব্যবহার করে।

---

## অধ্যায় ২০: AI ও গণিত

### ২০.১ Sydra-তেই AI training — gradient descent

AI মডেল ট্রেনিংয়ের মূল কৌশল gradient descent: ভুল মাপো, ভুলের দিকে
একটু একটু করে parameter ঠিক করো। নিচের প্রোগ্রাম `y = 2x` সম্পর্কটা
নিজে নিজে শিখবে — আমরা শুধু উদাহরণ দেব, `w`-এর সঠিক মান (2) সে নিজে খুঁজবে:

```sydra
// data: y = 2x, কিন্তু মডেল তা জানে না
xs = [1, 2, 3, 4];
ys = [2, 4, 6, 8];

double w = 0.0;          // শেখার parameter, শুরুতে 0
double lr = 0.05;        // learning rate: কত বড় ধাপ

for epoch in range(100) {
    double grad = 0.0;
    for i in range(4) {
        double pred = w * xs[i];       // অনুমান
        double err = pred - ys[i];     // ভুল
        grad = grad + 2 * err * xs[i]; // gradient
    }
    grad = grad / 4;
    w = w - lr * grad;                  // ভুলের বিপরীতে ধাপ
}

print(w);
print(w * 10);
```

আউটপুট:

```output
2
20
```

`w` প্রায় হুবহু 2 হয়ে গেছে — মডেল শিখেছে `y = 2x`, তাই `x = 10` হলে
অনুমান 20। এটাই সব AI training-এর ভিত্তি, আর সেটা খাঁটি Sydra-তেই লেখা গেল —
list, loop, double, built-in math দিয়েই।

### ২০.২ Built-in গণিত

```sydra
print(sqrt(25));
print(sqrt(2));
print(exp(0));
print(exp(1));
```

আউটপুট:

```output
5
1.4142135623731
1
2.71828182845905
```

`sqrt` (বর্গমূল) ও `exp` (e^x) built-in — import ছাড়াই চলে, compiled
mode-এও। আরও গণিত লাগলে `import math;` (অধ্যায় ১৬)।

### ২০.৩ Random ও time

```sydra
double r = random(0, 1);
if (r >= 0 && r <= 1) {
    print("random thik ache");
}
double t = time();
if (t > 0) {
    print("time cholche");
}
```

আউটপুট:

```output
random thik ache
time cholche
```

`random(a, b)` — a থেকে b-এর মধ্যে যেকোনো দশমিক সংখ্যা (প্রতিবার আলাদা,
তাই সরাসরি ছাপালে আউটপুট মেলানো যায় না)। `time()` — বর্তমান সময়
(Unix timestamp, সেকেন্ডে)। দুটোই compiled mode-এও চলে।

---

## অধ্যায় ২১: Error মেসেজ গাইড

Error মানে ব্যর্থতা নয় — error হলো ভাষার বলা কথা: "এখানে সমস্যা"।
Sydra-র error গুলো পরিষ্কার ও সমাধানমুখী। সব error `Sydra error:` দিয়ে
শুরু হয় (compile-এর error `Sydra compile error:`)।

### ২১.১ সাধারণ error ও সমাধান

| Error বার্তা | মানে | সমাধান |
|---|---|---|
| `'name' is not defined` | এমন variable ব্যবহার করেছ যেটা তৈরি হয়নি (বানান ভুলও হতে পারে — case মিলিয়ে দেখো) | আগে মান দাও; বানান ও বড়-ছোট অক্ষর যাচাই করো |
| `'age' is int, but got str: '26'` | Typed variable-এ ভুল type-এর মান | ঠিক type-এর মান দাও (`26`, `"26"` নয়) |
| `'name' cannot be null (null safety)...` | Null-অনুমতিহীন variable-এ null/খালি | মান দাও অথবা `String?` লেখো |
| `division by zero` | শূন্য দিয়ে ভাগ | ভাগের আগে যাচাই করো ভাজক শূন্য কিনা |
| `list index out of range` | List-এ নেই এমন index | `len()` দিয়ে সীমা যাচাই করো |
| `Unexpected: ')'` জাতীয় | Syntax ভুল — বন্ধনী/চিহ্ন মেলেনি | ওই লাইনটা খুঁটিয়ে দেখো; বন্ধনী জোড়া মিলিয়েছ কিনা |
| `Expected ), got '++'` | `i++` expression-এর ভেতরে লিখেছ | `i++;` আলাদা statement হিসেবে লেখো |
| `maximum recursion depth exceeded` | Recursion থামেনি (base case নেই/ভুল) | Base case ঠিক করো |
| `cannot read 'file.syd': ...` | ফাইল খুঁজে পাওয়া যাচ্ছে না | সঠিক ফোল্ডারে আছ কিনা, ফাইলের নাম ঠিক কিনা দেখো |
| `Safe mode: ... is blocked (security)` | Safe mode বিপজ্জনক কাজ আটকেছে | নিজের কোড হলে normal mode; অন্যের হলে এটাই উদ্দেশ্য |
| `async function ... not supported in compiled mode` | Compiled mode-এ async নেই | Interpreter mode ব্যবহার করো |
| `dict keys must be plain string literals in compiled mode` | Compiled dict-এ variable key | সরাসরি `"key"` লেখো |
| `nested function/class declarations are not supported in compiled mode` | Function-এর ভেতরে function compile হচ্ছে না | Function-টা বাইরে নিয়ে এসো |
| `no C compiler found` | Compile করতে gcc/zig নেই | `pip install ziglang` অথবা gcc ইনস্টল করো |

### ২১.২ Error দেখলে করণীয় — পদ্ধতি

1. **আতঙ্ক নয়, বার্তাটা পড়ো।** Sydra-র বার্তায় প্রায়ই সমাধানই লেখা থাকে।
2. কোন variable/লাইনের কথা বলছে খুঁজো।
3. ছোট করে পরীক্ষা করো: সন্দেহের অংশ আলাদা ছোট প্রোগ্রামে চালাও।
4. `print()` দিয়ে মাঝপথের মান দেখো — কোথায় হিসাব গড়বড় হচ্ছে বোঝা যাবে।

উদাহরণ — undefined variable:

```sydra-error
print(naame);
```

আউটপুট (error):

```output
Sydra error: 'naame' is not defined
```

শূন্য দিয়ে ভাগ:

```sydra-error
int x = 10;
int y = 0;
print(x / y);
```

আউটপুট (error):

```output
Sydra error: division by zero
```

---

## অধ্যায় ২২: Best Practices

1. **অর্থবোধক নাম দাও:** `s` নয়, `studentName`; `x` নয়, `totalMarks`।
   কোড মানুষের পড়ার জন্য, কম্পিউটার যেকোনো নামই বোঝে।
2. **বড় প্রজেক্টে type লেখো:** `int age`, `String name` — ভুল আগেভাগে
   ধরা পড়ে, কোড পড়তে সহজ হয়। ছোট script-এ bare style ঠিক আছে।
3. **এক style-এ স্থির থাকো:** এক প্রোগ্রামে এলোমেলো তিন style মেশালে
   পড়তে কষ্ট হয়। দলের নিয়ম ঠিক করে নাও।
4. **Function ছোট রাখো:** এক function এক কাজ। বড় হলে ভাগ করো।
5. **Template string ব্যবহার করো:** `"Hello " + name + "!"`-এর চেয়ে
   `"Hello ${name}!"` পরিষ্কার।
6. **Null হতে পারে এমন জায়গায় `?` দাও:** `String? nickname;` — উদ্দেশ্য
   স্পষ্ট থাকে।
7. **Loop-এ থামার শর্ত নিশ্চিত করো:** while loop লিখলেই ভাবো — "এটা
   থামবে তো?"
8. **Comment লেখো "কেন", "কী" নয়:** `// CGPA 3.5-এর নিচে হলে scholarship নয়`
   ভালো comment; `// x-এ 5 রাখলাম` অপ্রয়োজনীয়।
9. **অন্যের কোড `--safe` দিয়ে চালাও।** নিজের কোডে normal mode।
10. **আগে interpreter-এ ঠিক করো, পরে compile করো:** interpreter-এ error
    বার্তা বিস্তারিত; ঠিক হলে compile করে গতি ও `.exe` নাও।
11. **Compiled mode-এর সীমা মাথায় রাখো:** `.exe` বানানোর পরিকল্পনা থাকলে
    শুরু থেকেই import/async/server এড়িয়ে লেখো।
12. **পরীক্ষা করো ছোট ছোট করে:** পুরো প্রোগ্রাম লিখে একবারে চালানোর চেয়ে
    অংশ অংশ চালিয়ে যাচাই করা দ্রুত ও নিরাপদ।

---

## অধ্যায় ২৩: FAQ

**প্রশ্ন: Sydra শিখতে আগে Python/Dart/JavaScript জানতে হবে?**
না। Sydra নিজেই শেখা যায় — এই বই শুরু থেকে শেখায়। তবে ওই ভাষাগুলোর
যেকোনো একটি জানা থাকলে Sydra খুব পরিচিত লাগবে, কারণ প্রতিটি ধারণাই
সেখান থেকে নেওয়া।

**প্রশ্ন: Sydra কি Python-এর চেয়ে দ্রুত?**
Compiled mode-এ হ্যাঁ — 12টি benchmark category-র সবকটিতে জিতেছে,
সামগ্রিকভাবে প্রায় 5.6 গুণ দ্রুত (অধ্যায় ১৯)। Interpreter mode Python-এর
গতির কাছাকাছি।

**প্রশ্ন: Python ছাড়া Sydra চলবে?**
Compile করা `.exe` চলবে Python ছাড়াই, যেকোনো Windows PC-তে। কিন্তু
প্রোগ্রাম **লিখে compile করতে** এখন Python + C compiler (gcc/zig) লাগে।
Standalone `sydra.exe` roadmap-এ আছে।

**প্রশ্ন: AI করা যাবে?**
হ্যাঁ। খাঁটি Sydra-তে gradient descent লেখা যায় (অধ্যায় ২০), আর
interpreter mode-এ `import` দিয়ে NumPy/PyTorch/TensorFlow সবই ব্যবহার
করা যায়।

**প্রশ্ন: ওয়েবসাইট বানানো যাবে?**
ছোট ওয়েব সার্ভার হ্যাঁ — built-in `server()` (অধ্যায় ১৫)। বড় production
সাইটের জন্য এখনো নয়।

**প্রশ্ন: Semicolon দিতেই হবে?**
না, ঐচ্ছিক। দিলে কোড Dart/JavaScript-এর মতো দেখায়, না দিলে Python-এর মতো।
এক প্রোগ্রামে এক নিয়ম রাখাই ভালো।

**প্রশ্ন: `String` বড় হাতের নাকি `string` ছোট হাতের?**
দুটোই চলে — type-এর নাম case-insensitive। এই বইয়ে Dart রীতি অনুযায়ী
`String`, `List`, `Map` বড় হাতে, `int`, `double`, `bool` ছোট হাতে লেখা হয়েছে।

**প্রশ্ন: Variable-এর নামে বাংলা লেখা যাবে?**
না, নামে শুধু ইংরেজি অক্ষর, সংখ্যা ও `_` চলে। কিন্তু string-এর ভেতরে
বাংলা লেখা পুরোপুরি চলে ও ছাপা হয়।

**প্রশ্ন: Sydra কি ফ্রি?**
হ্যাঁ, MIT লাইসেন্স — ব্যবহার, বদলানো, বিতরণ সব ফ্রি।

**প্রশ্ন: মোবাইল অ্যাপ বানানো যাবে?**
এখনো সরাসরি নয়। Sydra Dart-এর syntax নিয়েছে, কিন্তু Flutter-এর মতো
framework এখনো নেই। এটা ভবিষ্যতের স্বপ্নের তালিকায় আছে।

**প্রশ্ন: Error পেলে কী করবো?**
অধ্যায় ২১ দেখো — বার্তা পড়ো, ছোট করে পরীক্ষা করো, `print()` দিয়ে মান দেখো।

---

## অধ্যায় ২৪: সীমাবদ্ধতা ও Roadmap

সৎ ভাষা তার সীমা লুকায় না। বর্তমান Sydra-র জানা সীমাবদ্ধতা:

### ২৪.১ ভাষার সীমাবদ্ধতা

- `const`-এর অপরিবর্তনীয়তা এখনো enforce হয় না।
- Type check শুধু ঘোষণার সময়, শুধু interpreter-এ; parameter/return type
  ও reassignment যাচাই হয় না; compiled mode-এ type check নেই।
- `implements` শুধু syntax; interface যাচাই হয় না।
- বাইরে থেকে field assignment (`p.age = 27;`) চলে না — method লাগে।
- Template string-এ শুধু `${variable}`, হিসাব (`${x + 1}`) চলে না।
- `i++`/`i--` শুধু statement হিসেবে; expression-এ চলে না।
- String শুধু double quote-এ; single quote চলে না।
- Dotted import (`import os.path`) নেই; module-এর নাম এক শব্দ।
- Class-এ আলাদা constructor, static method, getter/setter নেই;
  field-এর প্রাথমিক মান class-এর ভেতরে দেওয়া যায় না।
- Exception handling (`try/catch`) নেই — error হলে প্রোগ্রাম থেমে যায়।
- List/dict-এর জন্য `for-in` ছাড়া আলাদা method (sort, map, filter) নেই;
  প্রয়োজনে import ব্যবহার করতে হয়।

### ২৪.২ Compiled mode-এর সীমাবদ্ধতা

অধ্যায় ১৮.৪-এ বিস্তারিত: import/async/server নেই, nested function নেই,
dict key string literal হতে হয়, 64-bit integer wrap করে, arena memory
মুক্ত হয় না।

### ২৪.৩ সাধারণ সীমাবদ্ধতা

- Infinite loop থেকে সুরক্ষা নেই (`while (true) { }` চিরকাল চলবে)।
- Resource cap আছে: `range()`-এর আকার, string repeat/concat-এর আকার,
  ফাইলের আকার, recursion গভীরতা — সীমা ছাড়ালে crash না করে পরিষ্কার error।
- Standalone `sydra.exe` এখনো নেই — compiler চালাতে Python লাগে।
- Standard library ছোট; package manager, VS Code extension, online
  playground এখনো নেই।

### ২৪.৪ Roadmap — বিশ্বজুড়ে পরিচিতির পথ

1. **GitHub-এ প্রকাশ:** `researchersajid/sydra` — README, উদাহরণ, MIT লাইসেন্স।
2. **Standalone `sydra.exe`:** Python ছাড়াই চলা একক executable — সবচেয়ে
   গুরুত্বপূর্ণ পরের ধাপ।
3. **Standard library ও package manager।**
4. **VS Code extension** (syntax highlighting, run button) ও **online playground**।
5. **ভাষার উন্নতি:** `const` enforcement, field assignment, template-এ
   expression, `try/catch`, পূর্ণ type check।
6. **প্রচার:** বাংলা ও ইংরেজিতে পোস্ট/ভিডিও — design ও benchmark দেখিয়ে।
7. **Community:** release ধরে ধরে contributor বাড়ানো — Python, Dart, Rust
   সবাই এভাবেই বড় হয়েছে।

কোনো ভাষাই একদিনে বিশ্বজুড়ে পরিচিত হয়নি। Sydra-র শক্তি তার পরিষ্কার
design, সৎ benchmark, আর তিনটি মহান ভাষার সেরা ধারণার সংমিশ্রণ।

---

## অধ্যায় ২৫: Changelog

### ২০২৬ — Sydra-র জন্ম ও প্রথম সংস্করণসমূহ

- **নাম ও design:** Sajid + hydra = Sydra। Python + Dart + JavaScript-এর
  সেরা ধারণা সুশৃঙ্খলভাবে সাজানো design চূড়ান্ত; নাম যাচাই করে দেখা গেছে
  আগে কোনো ভাষা এই নাম ব্যবহার করেনি।
- **v1 — Interpreter:** flexible typing (typed/`var`/`let`/`const`/bare),
  case-insensitive type, case-sensitive variable, Dart-style function ও
  arrow function, class/extends, Python list/dict/for-in/print, JS template
  string, null safety (`String?`), index assignment, compound assignment,
  `i++`/`i--`, `&&`/`||`/`!`, `readFile`/`writeFile`, `server()` ওয়েব
  সার্ভার, Python module import, async/await।
- **Native compiler:** Sydra → C → machine code। Compiled `.exe` Python
  ছাড়া চলে; Windows cross-compile (zig দিয়ে) ও তৈরি Windows exe
  (`windows/flexible_test.exe`, `windows/demo.exe`)।
- **Safe mode:** allowlist import, dunder access বন্ধ, path confinement,
  server বন্ধ — compiled mode-এও বসানো যায়।
- **গতি:** rope string (O(1) concat) ও hash-table dict যোগ করে benchmark
  10/12 থেকে **12/12 জয়**, geometric mean প্রায় 5.6x Python-এর চেয়ে দ্রুত।
- **পরীক্ষা:** correctness suite 92টি test, **174/174 check পাস**
  (interpreter + compiled); security suite **53/53 check পাস**
  (fuzzing ও ASan/UBSanসহ)।
- **এই বই:** সম্পূর্ণ বাংলা documentation, প্রতিটি উদাহরণ চালিয়ে যাচাই করা।

---

## পরিশিষ্ট

### ক. Built-in ফাংশনের সম্পূর্ণ তালিকা

| ফাংশন | কাজ | Compiled mode-এ? |
|---|---|---|
| `print(...)` | স্ক্রিনে ছাপায়, শেষে নতুন লাইন; একাধিক মান space দিয়ে আলাদা | ✅ |
| `len(x)` | List/dict/string-এর দৈর্ঘ্য | ✅ (string-এ অক্ষর গণনা) |
| `range(stop)` / `range(start, stop)` / `range(start, stop, step)` | সংখ্যার list | ✅ |
| `append(list, value)` | List-এর শেষে যোগ করে; `null` ফেরত দেয় | ✅ |
| `sqrt(x)` | বর্গমূল | ✅ |
| `exp(x)` | e^x | ✅ |
| `random(a, b)` | a–b-এর মধ্যে দশমিক সংখ্যা | ✅ |
| `time()` | বর্তমান Unix সময় (সেকেন্ড) | ✅ |
| `readFile(path)` | ফাইলের লেখা পড়ে | ✅ |
| `writeFile(path, text)` | ফাইলে লেখা লেখে; অক্ষরসংখ্যা ফেরত দেয় | ✅ |
| `server(port, handler)` | ওয়েব সার্ভার চালু করে | ❌ interpreter মাত্র |

### খ. ব্যাকরণ (Syntax) সারসংক্ষেপ

```text
program     := statement*
statement   := import | class | function | declare | assign | indexAssign
             | if | while | for | return | break | continue | expression
declare     := type "?"? name ("=" expr)? ";"?
             | ("var"|"let"|"const") name ("=" expr)? ";"?
assign      := name ("="|"+="|"-="|"*="|"/="|"%=") expr ";"?
indexAssign := name "[" expr "]" ("="|"+="|...) expr ";"?
function    := "async"? type? name "(" params? ")" (block | "=>" expr ";"?)
class       := "class" name ("extends" name)? ("implements" names)? "{" member* "}"
if          := "if" "(" expr ")" block ("else" (if | block))?
while       := "while" "(" expr ")" block
for         := "for" type? name "in" expr block
expr        := logicOr
logicOr     := logicAnd ("||" logicAnd)*
logicAnd    := comparison ("&&" comparison)*
comparison  := additive (("=="|"!="|"<"|">"|"<="|">=") additive)*
additive    := multiplicative (("+"|"-") multiplicative)*
multiplicative := unary (("*"|"/"|"%") unary)*
unary       := ("-"|"!"|"await") unary | postfix
postfix     := atom ("[" expr "]" | "." name ("(" args? ")")? | "(" args? ")")*
atom        := number | string | "true" | "false" | "null" | name
             | "(" expr ")" | "[" items? "]" | "{" pairs? "}"
```

### গ. Keyword ও type-এর তালিকা

**Keyword:** `var let const if else while for in return class extends
implements import as async await true false null new this break continue`

**Type (case-insensitive):** `int double string bool void list map dynamic`

### ঘ. ফাইলসমূহ

| ফাইল | কী |
|---|---|
| `sydra.py` | Interpreter + native compiler (মূল ভাষা) |
| `sydra.bat` / `sydra` | Windows / Linux launcher shortcut |
| `demo.syd` | সব feature-এর demo |
| `flexible_test.syd` | তিন style-এর typing test |
| `bench.syd` | ১০ কোটি loop-এর speed test |
| `windows/` | তৈরি Windows `.exe` |
| `benchmarks/` | 12-category benchmark ও `RESULTS.md` |
| `tests/` | Correctness (174 check) ও security (53 check) suite |
| `docs/SYDRA_BOOK.md` | এই বই |

---

*Sydra — Python, Dart ও JavaScript-এর সেরা অংশ, এক standard ভাষায়।*
*স্রষ্টা: Md. Sajedur Rahman, দিনাজপুর, বাংলাদেশ, ২০২৬। MIT লাইসেন্স।*

---

## পরিশিষ্ট: প্যাকেজ ও তিন-স্টাইল লেখা (SydraPandas যুগ)

### নিজের প্যাকেজ

Sydra-র নিজের প্যাকেজ আছে — নামগুলো বিখ্যাত Python লাইব্রেরির মতোই, যাতে
খুঁজলেই পাওয়া যায়। সব প্যাকেজ pure Sydra-তে লেখা, interpreter ও compiled
দুই মোডেই চলে (compiled মোডে প্যাকেজ exe-র ভেতরে ঢুকে যায়)।

| প্যাকেজ | Import | কাজ |
|---|---|---|
| **SydraPandas** | `import sydrapandas as pd` | pandas-এর মতো DataFrame/Series |
| **SydraNumPy** | `import sydranumpy as np` | NumPy-এর মতো array/statistics |
| **SydraJSON** | `import sydrajson` | JSON parse/stringify |

```sydra
import sydrapandas as pd;

var df = pd.read_csv("students.csv");
print(df.head().show());
print(df[df["score"] > 80].show());          // pandas boolean filter
print(df.groupby("city").mean().show());     // groupby
print(df.describe().show());

// functional style — chaining + lambda, একই ফল
var result = df.filter(row => row["score"] > 65).groupby("city").mean();
```

API নাম হুবহু pandas-এর মতো: `DataFrame`, `Series`, `read_csv`, `head`,
`tail`, `describe`, `info`, `shape`, `columns`, `dtypes`, `groupby`,
`sort_values`, `dropna`, `fillna`, `merge`, `concat`, `apply`, `map`,
`value_counts`, `iloc`, `loc`, `to_csv`। বিস্তারিত:
`packages/sydrapandas/README.md`। Demo: `examples/data_demo.syd`।

নিজের module-ও বানানো যায়: প্রোগ্রামের পাশে `helpers.syd` রাখলেই
`import helpers;` কাজ করে। Safe mode-এ শুধু bundled প্যাকেজ import হয়।

Python প্যাকেজও interpreter মোডে চলে: `import json`, `import math`,
`import statistics`, আর ইনস্টল থাকলে `import numpy as np`,
`import pandas as pd`। Compiled মোডে Python প্যাকেজ থাকে না — সেজন্যই
SydraPandas/SydraNumPy।

### তিন স্টাইলে একই ভাষা

Python, Dart, JavaScript — তিন দলের মানুষই নিজের স্টাইলে লিখতে পারে:

```sydra
// Python style: def, colon, indentation, and/or/not, None, True
def greet(name):
    if name == None:
        return "hello, guest"
    return "hello, " + name

// Dart style: typed, final
final String city = "Dinajpur";
int add(int a, int b) { return a + b; }

// JavaScript style: function, const, arrow, console.log
function double(x) { return x * 2; }
const triple = x => x * 3;
console.log(double(21), triple(14));
```

আরও: `lambda x: x * 2`, `for (let i = 0; i < 10; i++)`,
`for (const x of xs)`, ternary `a ? b : c` ও Python-এর
`x if cond else y`, `??`, `===`, single-quote string, f-string,
`$name` template, `df["new"] = [...]`, operator overloading
(`s > 80` boolean mask)। একই কাজ তিন স্টাইলে:
`examples/three_styles.syd` — তিনটার output হুবহু এক।

---

## Appendix: 2026-12-14 gap closure — Python/Dart/JavaScript parity pass

Sydra was audited feature-by-feature against Python, Dart, and JavaScript.
The full table is in `docs/GAP_ANALYSIS.md`. The highest-value missing
features were implemented in the parser, interpreter, and native compiler,
with regression tests in `tests/run_tests.py` and a runnable tour in
`examples/new_features.syd`.

### New everyday syntax

```sydra
var fruits = ["aam", "kola", "lycheu"];
print(fruits.len);                 // 3
print("Sydra".len);                // 5

try {
    print(1 / 0);
} catch (e) {
    print("caught: ${e}");
} finally {
    print("finally always runs");
}

String greet(String name = "guest", String punct = "!") {
    return "hi ${name}${punct}";
}
print(greet());                              // hi guest!
print(greet(name: "Sajid", punct: "."));     // hi Sajid.

var user = null;
print(user?.name);                           // null
user ??= {"name": "Sajid", "age": 26};
var {name, age, ...rest} = user;
print("${name} is ${age}");

var all = [...[1, 2], 3];
print([x * x for x in all if x % 2 == 1]);   // [1, 9]
print(1..=3);                                // [1, 2, 3]
```

Also added: `switch`, `throw`/`raise`, `except`, const/final enforcement,
named arguments (`f(x = 1)` and `f(x: 1)`), Dart required named parameters,
rest parameters, `**kwargs`, spread calls, `${expression}` interpolation,
`||=` and `&&=`, dict spread, list/dict destructuring with defaults/rest,
slicing, `**`, bitwise operators, `is`/`is not`/`instanceof`, `do-while`,
`assert`, `del`, `global`, loop `else`, block comments, triple-quoted
strings, and hex/binary/octal/underscore numeric literals.

### New OOP features

```sydra
enum Color { red, green, blue }
print(Color.red);        // Color.red
print(Color.values);     // [Color.red, Color.green, Color.blue]

class Counter {
    static int made = 0;
    int value;
    Counter(this.value) { Counter.made += 1; }
    int get doubled { return value * 2; }
    set doubled(int v) { value = v / 2; }
    String toString() { return "Counter(${value})"; }
}

var counter = Counter(21);
print(counter.doubled);  // 42
counter.doubled = 100;
print(counter);          // Counter(50)
```

Explicit constructors (`ClassName(...)`, `constructor(...)`, `__init__(...)`),
Dart `this.field` constructor parameters, static fields/methods/getters/
setters, instance getters/setters, `super`, and `toString()` in `print`
are supported in both modes. `interface`, `abstract`, `implements`,
generics such as `List<int>`, and `typedef` syntax are accepted, but their
conformance/type rules are **not enforced yet** — this is documented as
partial in the gap analysis, not hidden.

### New builtins and methods

`Math.sqrt`, `Math.PI`, `JSON.stringify`, `JSON.parse`, `Object.keys`,
`Array.isArray`, `console.log`, conversions (`int`, `float`, `str`, `bool`,
`list`, `dict`), `enumerate`, `zip`, `map`, `filter`, `all`, `any`,
`unique`, `sleep`, `now`, `randint`, `choice`, `shuffle`, `appendFile`, and
`fileExists` were added. List/dict/string methods were expanded with
`reduce`, `find`, `every`, `some`, `entries`, `setdefault`, `repeat`,
`charAt`, `padStart`, `padEnd`, and more.

### Honest limits after this pass

- `async/await` is still synchronous in the interpreter and rejected in
  compiled mode; there is no event loop, Promise/Future, timer system, or
  thread model yet.
- Generators/`yield`, decorators, pattern matching, mixins, extensions,
  sealed classes, records, and `#private` fields are still missing.
- Compiled mode still cannot use Python packages, nested declarations, or
  closures capturing locals; compiled dict keys must be strings and
  compiled integers are 64-bit wrapping.
- Enum values are string-backed unless explicit values are given. Set
  literals become deduplicated lists. `{name: "Sajid"}` has literal key
  `"name"`; use `{(key): value}` for a variable key.
- `Object.freeze(x)` currently returns `x` without freezing it.

The prioritized roadmap is in `docs/GAP_ANALYSIS.md`.
