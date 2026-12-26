export type Demo = { code: string; out: string };
export const shopDemos: Record<string, Demo> = {
  "shop": {
    "code": "class Order {\n    String customer;\n    int amount;\n    bool paid;\n}\n\nvar orders = [\n    Order(\"Ayesha\", 1450, true),\n    Order(\"Tanvir\", 1200, true),\n    Order(\"Rahim\", 1280, true),\n    Order(\"Ayesha\", 1370, true),\n    Order(\"Tanvir\", 900, true),\n    Order(\"Tanvir\", 5000, false),\n];\n\nvar totals = {\"Ayesha\": 0, \"Tanvir\": 0, \"Rahim\": 0};\nfor (var o in orders) {\n    if (o.paid) {\n        totals[o.customer] = totals[o.customer] + o.amount;\n    }\n}\n\nvar names = [\"Ayesha\", \"Tanvir\", \"Rahim\"];\nfor (var i in range(0, names.len)) {\n    for (var j in range(0, names.len - 1)) {\n        if (totals[names[j]] < totals[names[j + 1]]) {\n            var tmp = names[j];\n            names[j] = names[j + 1];\n            names[j + 1] = tmp;\n        }\n    }\n}\n\nprint(\"Top customers\");\nfor (var name in names) {\n    var bar = \"\";\n    for (var i in range(0, int(totals[name] / 282))) {\n        bar = bar + \"█\";\n    }\n    print(\"${name}  ${bar}  ৳${totals[name]}\");\n}",
    "out": "Top customers\nAyesha  ██████████  ৳2820\nTanvir  ███████  ৳2100\nRahim  ████  ৳1280"
  },
  "unpaid": {
    "code": "class Order {\n    String customer;\n    int amount;\n    bool paid;\n}\n\nvar orders = [\n    Order(\"Ayesha\", 1450, true),\n    Order(\"Tanvir\", 1200, true),\n    Order(\"Rahim\", 1280, true),\n    Order(\"Ayesha\", 1370, true),\n    Order(\"Tanvir\", 900, true),\n    Order(\"Tanvir\", 5000, false),\n];\n\nvar totals = {\"Ayesha\": 0, \"Tanvir\": 0, \"Rahim\": 0};\nfor (var o in orders) {\n    totals[o.customer] = totals[o.customer] + o.amount;\n}\n\nvar names = [\"Ayesha\", \"Tanvir\", \"Rahim\"];\nfor (var i in range(0, names.len)) {\n    for (var j in range(0, names.len - 1)) {\n        if (totals[names[j]] < totals[names[j + 1]]) {\n            var tmp = names[j];\n            names[j] = names[j + 1];\n            names[j + 1] = tmp;\n        }\n    }\n}\n\nprint(\"Top customers\");\nfor (var name in names) {\n    var bar = \"\";\n    for (var i in range(0, int(totals[name] / 282))) {\n        bar = bar + \"█\";\n    }\n    print(\"${name}  ${bar}  ৳${totals[name]}\");\n}",
    "out": "Top customers\nTanvir  █████████████████████████  ৳7100\nAyesha  ██████████  ৳2820\nRahim  ████  ৳1280"
  },
  "discount": {
    "code": "class Order {\n    String customer;\n    int amount;\n    bool paid;\n}\n\nvar orders = [\n    Order(\"Ayesha\", 1450, true),\n    Order(\"Tanvir\", 1200, true),\n    Order(\"Rahim\", 1280, true),\n    Order(\"Ayesha\", 1370, true),\n    Order(\"Tanvir\", 900, true),\n    Order(\"Tanvir\", 5000, false),\n];\n\nvar totals = {\"Ayesha\": 0, \"Tanvir\": 0, \"Rahim\": 0};\nfor (var o in orders) {\n    if (o.paid) {\n        totals[o.customer] = totals[o.customer] + int(o.amount * 0.9);\n    }\n}\n\nvar names = [\"Ayesha\", \"Tanvir\", \"Rahim\"];\nfor (var i in range(0, names.len)) {\n    for (var j in range(0, names.len - 1)) {\n        if (totals[names[j]] < totals[names[j + 1]]) {\n            var tmp = names[j];\n            names[j] = names[j + 1];\n            names[j + 1] = tmp;\n        }\n    }\n}\n\nprint(\"Top customers\");\nfor (var name in names) {\n    var bar = \"\";\n    for (var i in range(0, int(totals[name] / 282))) {\n        bar = bar + \"█\";\n    }\n    print(\"${name}  ${bar}  ৳${totals[name]}\");\n}",
    "out": "Top customers\nAyesha  █████████  ৳2538\nTanvir  ██████  ৳1890\nRahim  ████  ৳1152"
  },
  "top2": {
    "code": "class Order {\n    String customer;\n    int amount;\n    bool paid;\n}\n\nvar orders = [\n    Order(\"Ayesha\", 1450, true),\n    Order(\"Tanvir\", 1200, true),\n    Order(\"Rahim\", 1280, true),\n    Order(\"Ayesha\", 1370, true),\n    Order(\"Tanvir\", 900, true),\n    Order(\"Tanvir\", 5000, false),\n];\n\nvar totals = {\"Ayesha\": 0, \"Tanvir\": 0, \"Rahim\": 0};\nfor (var o in orders) {\n    if (o.paid) {\n        totals[o.customer] = totals[o.customer] + o.amount;\n    }\n}\n\nvar names = [\"Ayesha\", \"Tanvir\", \"Rahim\"];\nfor (var i in range(0, names.len)) {\n    for (var j in range(0, names.len - 1)) {\n        if (totals[names[j]] < totals[names[j + 1]]) {\n            var tmp = names[j];\n            names[j] = names[j + 1];\n            names[j + 1] = tmp;\n        }\n    }\n}\n\nprint(\"Top customers\");\nfor (var k in range(0, 2)) {\n    var name = names[k];\n    var bar = \"\";\n    for (var i in range(0, int(totals[name] / 282))) {\n        bar = bar + \"█\";\n    }\n    print(\"${name}  ${bar}  ৳${totals[name]}\");\n}",
    "out": "Top customers\nAyesha  ██████████  ৳2820\nTanvir  ███████  ৳2100"
  }
};
export const styleDemos: Record<string, Demo> = {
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
  }
};
export type Chapter = { id: string; title: string; body: string; code: string; out: string };
export const chapters: Chapter[] = [
  {
    "id": "intro",
    "title": "Introduction",
    "body": "Sydra combines the familiar parts of Python, JavaScript and Dart in one small language. If you know any of the three, you can already read Sydra.",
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
    "body": "Classes, fields, methods, extends for inheritance — Dart style. Multiple inheritance does not work yet (honest limit).",
    "code": "class Animal {\n    String name;\n    String speak() { return \"${name} makes a sound\"; }\n}\nclass Dog extends Animal {\n    String speak() { return \"${name} says woof\"; }\n}\nvar dog = Dog(\"Rex\");\nprint(dog.speak());",
    "out": "Rex says woof"
  },
  {
    "id": "errors",
    "title": "Error Handling",
    "body": "try / catch / finally, switch and enum.",
    "code": "try {\n    print(1 / 0);\n} catch (e) {\n    print(\"caught: ${e}\");\n} finally {\n    print(\"finally always runs\");\n}\nswitch (2) {\n    case 1: print(\"one\"); break;\n    case 2: print(\"two\"); break;\n    default: print(\"other\");\n}",
    "out": "caught: division by zero\nfinally always runs\ntwo"
  },
  {
    "id": "styles",
    "title": "Three Styles, One Language",
    "body": "The same idea written Python-style, JavaScript-style and Dart-style — all valid Sydra.",
    "code": "# Python style\ndef greet(name):\n    return f\"Hello, {name}\"\nprint(greet(\"Python\"))\n\n// JavaScript style\nconst square = x => x * x;\nconsole.log(`Square: ${square(9)}`);\n\n// Dart style\nint cube(int x) => x * x * x;\nprint(\"Cube: ${cube(3)}\");",
    "out": "Hello, Python\nSquare: 81\nCube: 27"
  }
];
