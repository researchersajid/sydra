"use client";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { codeBlock, page } from "@/lib/ui";

// Real measured benchmarks, 2026-12-26, on the build machine below.
// Sources + raw runs: sydra repo benchmarks/sectors/ (run_sectors.py).
// Honesty rule: compiled Sydra is fast; interpreted Sydra is not yet.
// Dart was not installed on the benchmark machine, so it is not measured
// here — no invented numbers.

type Runner = "sydraCompiled" | "sydraInterpreted" | "python" | "node";
type Sector = {
  labelEn: string; labelBn: string; descEn: string; descBn: string;
  times: Record<Runner, number>; output: string;
};

const SECTORS: Sector[] = [
  { labelEn: "Startup / hello", labelBn: "Startup / hello", descEn: "Process start + print one line", descBn: "Process start + এক লাইন print", times: { sydraInterpreted: 0.222, sydraCompiled: 0.0026, python: 0.0429, node: 0.0918 }, output: "hello" },
  { labelEn: "Loop sum", labelBn: "Loop sum", descEn: "While loop adding 1..5,000,000", descBn: "While loop-এ 1..5,000,000 যোগ", times: { sydraInterpreted: 0.5212, sydraCompiled: 0.3808, python: 0.6135, node: 0.1168 }, output: "12500002500000" },
  { labelEn: "Fibonacci recursion", labelBn: "Fibonacci recursion", descEn: "Naive recursive fib(28) — function-call heavy", descBn: "Naive recursive fib(28) — অনেক function call", times: { sydraInterpreted: 11.9773, sydraCompiled: 0.0232, python: 0.075, node: 0.0966 }, output: "317811" },
  { labelEn: "String building", labelBn: "String building", descEn: "Append “Sydra” 30,000 times", descBn: "“Sydra” 30,000 বার append", times: { sydraInterpreted: 0.1875, sydraCompiled: 0.0086, python: 0.3368, node: 0.0582 }, output: "150000" },
  { labelEn: "List / array ops", labelBn: "List / array ops", descEn: "Append 1,000,000 items, sum by index", descBn: "1,000,000 item append, index দিয়ে sum", times: { sydraInterpreted: 6.0288, sydraCompiled: 0.2122, python: 0.2993, node: 0.1598 }, output: "499500000" },
  { labelEn: "Dictionary / map ops", labelBn: "Dictionary / map ops", descEn: "5,000 string keys, 20 rounds of lookups", descBn: "5,000 string key, 20 round lookup", times: { sydraInterpreted: 1.4058, sydraCompiled: 0.1557, python: 0.0619, node: 0.1612 }, output: "749850000" },
  { labelEn: "Objects + method calls", labelBn: "Object + method call", descEn: "Create 300,000 objects, call a method on each", descBn: "300,000 object তৈরি, প্রতিটিতে method call", times: { sydraInterpreted: 6.4432, sydraCompiled: 0.1197, python: 0.129, node: 0.1711 }, output: "45000150000" },
  { labelEn: "Sorting (selection sort)", labelBn: "Sorting (selection sort)", descEn: "Hand-written selection sort, 3,000 numbers, same algorithm everywhere", descBn: "হাতে লেখা selection sort, 3,000 সংখ্যা, সব জায়গায় একই algorithm", times: { sydraInterpreted: 0.5299, sydraCompiled: 0.2952, python: 1.025, node: 0.2014 }, output: "2370 / 52370 / 99245" },
];

const RUNNERS: { key: Runner; labelEn: string; labelBn: string; bar: string }[] = [
  { key: "sydraCompiled", labelEn: "Sydra compiled", labelBn: "Sydra compiled", bar: "bg-iris" },
  { key: "sydraInterpreted", labelEn: "Sydra interpreted", labelBn: "Sydra interpreted", bar: "bg-[#c4b5fd]" },
  { key: "python", labelEn: "Python 3.12", labelBn: "Python 3.12", bar: "bg-[#94a3b8]" },
  { key: "node", labelEn: "Node.js 24", labelBn: "Node.js 24", bar: "bg-[#64748b]" },
];

const fmt = (s: number) => (s < 0.01 ? `${(s * 1000).toFixed(1)} ms` : `${s.toFixed(3)} s`);

export default function BenchmarksClient() {
  const { lang } = useLang();
  const bn = lang === "bn";
  const L = (en: string, b: string) => (bn ? b : en);

  return (
    <main className={page}>
      <h1 className="my-[0.4em] text-[2.4rem] leading-[1.15] font-extrabold tracking-[-0.02em] max-[700px]:text-[1.8rem]">
        {L("Benchmarks — measured, not promised", "Benchmark — মাপা, প্রতিশ্রুতি নয়")}
      </h1>
      <p className="max-w-[82ch] text-[1.1rem] leading-[1.75] text-muted">
        {L(
          "Compiled Sydra is fast. Interpreted Sydra is not — yet. On 26 December 2026 we ran the same programs, with identical verified output, in Sydra (interpreted and compiled to a native executable), Python 3.12.3 and Node.js 24.22.1. Compiled Sydra beat Python in 7 of 8 sectors and Node.js in 5 of 8. Interpreted Sydra beat Python in only 2 of 8 and is far slower at recursion, lists and objects. Both halves are on this page.",
          "Compiled Sydra দ্রুত। Interpreted Sydra এখনো নয়। 26 December 2026-এ একই program, identical verified output সহ, Sydra (interpreted ও native executable-এ compiled), Python 3.12.3 আর Node.js 24.22.1-এ চালানো হয়েছে। Compiled Sydra Python-কে 8 sector-এর 7টিতে আর Node.js-কে 5টিতে হারিয়েছে। Interpreted Sydra Python-কে মাত্র 2টিতে হারিয়েছে, recursion/list/object-এ অনেক ধীর। দুই দিকই এই page-এ আছে।",
        )}
      </p>

      <div className="mt-8 space-y-5">
        {SECTORS.map((s) => {
          const max = Math.max(...Object.values(s.times));
          const fastest = Math.min(...Object.values(s.times));
          return (
            <section key={s.labelEn} className="rounded-2xl border border-line bg-card p-5 shadow-[0_10px_30px_rgba(76,29,149,.06)]">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[1.25rem] font-bold">{bn ? s.labelBn : s.labelEn}</h2>
                <p className="text-[0.9rem] text-muted">{bn ? s.descBn : s.descEn} · output: <code>{s.output}</code></p>
              </div>
              <div className="mt-4 space-y-2">
                {RUNNERS.map((r) => {
                  const t = s.times[r.key];
                  // Log scale so a 12 s bar and a 23 ms bar can share one chart.
                  const width = Math.max(2, (Math.log10(t / fastest + 1) / Math.log10(max / fastest + 1)) * 100);
                  return (
                    <div key={r.key} className="grid grid-cols-[170px_minmax(0,1fr)_110px] items-center gap-3 max-[700px]:grid-cols-[120px_minmax(0,1fr)_84px]">
                      <span className={`text-[0.92rem] ${r.key.startsWith("sydra") ? "font-bold" : "text-muted"}`}>{bn ? r.labelBn : r.labelEn}</span>
                      <span className="h-4 overflow-hidden rounded-full bg-line/60">
                        <span className={`block h-full rounded-full ${r.bar}`} style={{ width: `${width}%` }} />
                      </span>
                      <span className="text-right font-mono text-[0.92rem]">{fmt(t)}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      <p className="mt-3 text-[0.9rem] text-muted">
        {L("Bars use a log scale (shorter is faster) so very different times fit one chart; the numbers are the real medians.", "Bar-এ log scale (ছোট মানে দ্রুত), যাতে খুব আলাদা সময় এক chart-এ ধরে; সংখ্যাগুলো আসল median।")}
      </p>

      <h2 className="mt-12 text-[1.9rem] font-bold">{L("Where Sydra is strong — and where it is not yet", "Sydra কোথায় শক্তিশালী — আর কোথায় এখনো নয়")}</h2>
      <div className="mt-5 grid grid-cols-2 gap-5 max-[800px]:grid-cols-1">
        <section className="rounded-2xl border border-line bg-card p-5">
          <h3 className="font-bold text-iris-d dark:text-[#bdb4f2]">{L("Strong today (compiled)", "আজ শক্তিশালী (compiled)")}</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-[1.7]">
            <li>{L("Startup 2.6 ms and a 22–47 KB native executable — no Python or Node runtime to install for the compiled program.", "Startup 2.6 ms আর 22–47 KB native executable — compiled program-এর জন্য Python/Node runtime লাগে না।")}</li>
            <li>{L("Recursion and string building: fib(28) in 23 ms, 30,000 appends in 8.6 ms (rope strings make concat cheap).", "Recursion ও string building: fib(28) 23 ms-এ, 30,000 append 8.6 ms-এ (rope string-এ concat সস্তা)।")}</li>
            <li>{L("Familiar syntax from Python, JavaScript and Dart in one language, with null safety and optional packages (sydra add pandas) instead of a heavy core.", "Python, JavaScript ও Dart-এর পরিচিত syntax এক language-এ, null safety সহ, ভারী core-এর বদলে optional package (sydra add pandas)।")}</li>
            <li>{L("Safe mode for running untrusted code (the playground uses it).", "অবিশ্বস্ত code চালানোর জন্য safe mode (playground এটাই ব্যবহার করে)।")}</li>
          </ul>
        </section>
        <section className="rounded-2xl border border-line bg-card p-5">
          <h3 className="font-bold text-iris-d dark:text-[#bdb4f2]">{L("Not yet — honestly", "এখনো নয় — সৎভাবে")}</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-[1.7]">
            <li>{L("Interpreted Sydra is slow where it matters: fib(28) took 12.0 s interpreted vs 0.075 s in Python. Use compiled mode for speed; interpreted mode is for learning and the playground.", "Interpreted Sydra গুরুত্বপূর্ণ জায়গায় ধীর: fib(28) interpreted-এ 12.0 s, Python-এ 0.075 s। গতির জন্য compiled mode; interpreted শেখা ও playground-এর জন্য।")}</li>
            <li>{L("Node.js still wins loops, lists and sorting here; Python still wins dictionary lookups (0.062 s vs compiled Sydra 0.156 s).", "এখানে loop, list আর sorting-এ Node.js এগিয়ে; dictionary lookup-এ Python এগিয়ে (0.062 s বনাম compiled Sydra 0.156 s)।")}</li>
            <li>{L("Dart was not installed on the benchmark machine, so Dart is not measured on this page — no invented numbers.", "Benchmark machine-এ Dart ছিল না, তাই এই page-এ Dart মাপা হয়নি — বানানো সংখ্যা নেই।")}</li>
            <li>{L("One shared-CPU Linux VM, one day. Your machine — especially Windows — will differ. Reproduce it yourself below.", "একটি shared-CPU Linux VM, এক দিন। আপনার machine-এ — বিশেষ করে Windows-এ — ফল আলাদা হবে। নিচে নিজে reproduce করুন।")}</li>
          </ul>
        </section>
      </div>

      <h2 className="mt-12 text-[1.9rem] font-bold">{L("Why is compiled Sydra fast?", "Compiled Sydra কেন দ্রুত?")}</h2>
      <p className="mt-3 max-w-[82ch] leading-[1.8]">
        {L(
          "sydra compile turns your program into C and builds a native executable with gcc — no interpreter loop at run time. Strings are ropes, so appending does not copy the whole string; dictionaries are an open-addressing hash table. That is the whole trick, and its limit is visible above: where Node's JIT or Python's C-implemented dict is better, they win.",
          "sydra compile আপনার program-কে C-তে রূপ দিয়ে gcc দিয়ে native executable বানায় — run time-এ interpreter loop নেই। String হলো rope, তাই append-এ পুরো string copy হয় না; dictionary open-addressing hash table। এটাই কৌশল, আর সীমাটাও উপরে দেখা যাচ্ছে: যেখানে Node-এর JIT বা Python-এর C dict ভালো, সেখানেই তারা জেতে।",
        )}
      </p>

      <h2 className="mt-12 text-[1.9rem] font-bold">{L("Methodology — reproduce it", "Methodology — নিজে reproduce করুন")}</h2>
      <p className="mt-3 max-w-[82ch] leading-[1.8]">
        {L(
          "Machine: AMD EPYC 9D25, Linux x86_64 (shared-CPU VM). Python 3.12.3, Node.js v24.22.1, gcc 13.3.0, Sydra 0.1.0. Same algorithm in every language; outputs verified identical; 1 warmup + 5 measured runs; median wall time including process startup. Sources and raw runs live in the repository under benchmarks/sectors/.",
          "Machine: AMD EPYC 9D25, Linux x86_64 (shared-CPU VM)। Python 3.12.3, Node.js v24.22.1, gcc 13.3.0, Sydra 0.1.0। প্রতিটি language-এ একই algorithm; output identical যাচাই করা; 1 warmup + 5 measured run; process startup সহ median wall time। Source ও raw run repository-র benchmarks/sectors/-এ আছে।",
        )}
      </p>
      <pre className={`${codeBlock} my-4`}><code>{`git clone https://github.com/researchersajid/sydra
cd sydra/benchmarks
python3 run_sectors.py   # Sydra interpreted + compiled vs Python vs Node`}</code></pre>
      <p className="leading-[1.8]">
        {L("Try the language itself: ", "Language-টা নিজে চেষ্টা করুন: ")}
        <Link href="/playground" className="font-bold text-iris-d underline dark:text-[#bdb4f2]">Playground</Link>
        {" · "}
        <Link href="/download" className="font-bold text-iris-d underline dark:text-[#bdb4f2]">{L("Download", "ডাউনলোড")}</Link>
        {" · "}
        <Link href="/packages" className="font-bold text-iris-d underline dark:text-[#bdb4f2]">{L("Packages", "প্যাকেজ")}</Link>
      </p>
    </main>
  );
}
