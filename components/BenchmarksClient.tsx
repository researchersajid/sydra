"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { useLang } from "@/lib/i18n";
import { codeBlock, page } from "@/lib/ui";

// Real measured benchmarks, 2026-12-26, on the build machine below.
// Sources + raw runs: sydra repo benchmarks/sectors/ (run_sectors.py).
// Honesty rule: compiled Sydra is fast; interpreted Sydra is not yet.
// Dart was not installed on the benchmark machine, so it is not measured
// here — no invented numbers.

type Runner = "sydraCompiled" | "sydraInterpreted" | "python" | "node";
type Sector = {
  icon: string;
  labelEn: string; labelBn: string; descEn: string; descBn: string;
  times: Record<Runner, number>; output: string;
};

const SECTORS: Sector[] = [
  { icon: "🚀", labelEn: "Startup / hello", labelBn: "Startup / hello", descEn: "Process start + print one line", descBn: "Process start + এক লাইন print", times: { sydraInterpreted: 0.222, sydraCompiled: 0.0026, python: 0.0429, node: 0.0918 }, output: "hello" },
  { icon: "🔁", labelEn: "Loop sum", labelBn: "Loop sum", descEn: "While loop adding 1..5,000,000", descBn: "While loop-এ 1..5,000,000 যোগ", times: { sydraInterpreted: 0.5212, sydraCompiled: 0.3808, python: 0.6135, node: 0.1168 }, output: "12500002500000" },
  { icon: "🐚", labelEn: "Fibonacci recursion", labelBn: "Fibonacci recursion", descEn: "Naive recursive fib(28) — function-call heavy", descBn: "Naive recursive fib(28) — অনেক function call", times: { sydraInterpreted: 11.9773, sydraCompiled: 0.0232, python: 0.075, node: 0.0966 }, output: "317811" },
  { icon: "🧵", labelEn: "String building", labelBn: "String building", descEn: "Append “Sydra” 30,000 times", descBn: "“Sydra” 30,000 বার append", times: { sydraInterpreted: 0.1875, sydraCompiled: 0.0086, python: 0.3368, node: 0.0582 }, output: "150000" },
  { icon: "📋", labelEn: "List / array ops", labelBn: "List / array ops", descEn: "Append 1,000,000 items, sum by index", descBn: "1,000,000 item append, index দিয়ে sum", times: { sydraInterpreted: 6.0288, sydraCompiled: 0.2122, python: 0.2993, node: 0.1598 }, output: "499500000" },
  { icon: "🗂️", labelEn: "Dictionary / map ops", labelBn: "Dictionary / map ops", descEn: "5,000 string keys, 20 rounds of lookups", descBn: "5,000 string key, 20 round lookup", times: { sydraInterpreted: 1.4058, sydraCompiled: 0.1557, python: 0.0619, node: 0.1612 }, output: "749850000" },
  { icon: "🧩", labelEn: "Objects + method calls", labelBn: "Object + method call", descEn: "Create 300,000 objects, call a method on each", descBn: "300,000 object তৈরি, প্রতিটিতে method call", times: { sydraInterpreted: 6.4432, sydraCompiled: 0.1197, python: 0.129, node: 0.1711 }, output: "45000150000" },
  { icon: "↕️", labelEn: "Sorting (selection sort)", labelBn: "Sorting (selection sort)", descEn: "Hand-written selection sort, 3,000 numbers, same algorithm everywhere", descBn: "হাতে লেখা selection sort, 3,000 সংখ্যা, সব জায়গায় একই algorithm", times: { sydraInterpreted: 0.5299, sydraCompiled: 0.2952, python: 1.025, node: 0.2014 }, output: "2370 / 52370 / 99245" },
];

const RUNNERS: { key: Runner; labelEn: string; labelBn: string; bar: string; dot: string }[] = [
  { key: "sydraCompiled", labelEn: "Sydra compiled", labelBn: "Sydra compiled", bar: "bg-gradient-to-r from-[#7c3aed] to-iris", dot: "bg-iris" },
  { key: "sydraInterpreted", labelEn: "Sydra interpreted", labelBn: "Sydra interpreted", bar: "bg-[#c4b5fd]", dot: "bg-[#c4b5fd]" },
  { key: "python", labelEn: "Python 3.12", labelBn: "Python 3.12", bar: "bg-[#94a3b8]", dot: "bg-[#94a3b8]" },
  { key: "node", labelEn: "Node.js 24", labelBn: "Node.js 24", bar: "bg-[#64748b]", dot: "bg-[#64748b]" },
];

const fmt = (s: number) => (s < 0.01 ? `${(s * 1000).toFixed(1)} ms` : `${s.toFixed(3)} s`);
const mult = (s: Sector) => s.times.python / s.times.sydraCompiled;

export default function BenchmarksClient() {
  const { lang } = useLang();
  const bn = lang === "bn";
  const L = (en: string, b: string) => (bn ? b : en);

  const stats = [
    { big: "7 / 8", label: L("sectors compiled Sydra beat Python", "sector-এ compiled Sydra Python-কে হারিয়েছে") },
    { big: "5 / 8", label: L("sectors compiled Sydra beat Node.js", "sector-এ compiled Sydra Node.js-কে হারিয়েছে") },
    { big: "2.6 ms", label: L("compiled startup — fastest here", "compiled startup — এখানে দ্রুততম") },
    { big: "22–47 KB", label: L("native executable size", "native executable-এর size") },
  ];

  return (
    <main className={page}>
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[#ddd6fe] bg-gradient-to-br from-[#f5f3ff] via-white to-[#ecfdf5] px-8 py-10 max-[700px]:px-5 max-[700px]:py-7 dark:border-[#3b3557] dark:from-[#1e1a30] dark:via-[#17142a] dark:to-[#0b2e1f]">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-iris/15 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-16 h-64 w-64 rounded-full bg-lime/20 blur-3xl" />
        <div className="relative">
          <p className="text-[0.8rem] font-extrabold tracking-[0.18em] text-iris-d uppercase dark:text-[#bdb4f2]">
            {L("Measured 26 December 2026 · reproducible", "মাপা 26 December 2026 · reproducible")}
          </p>
          <h1 className="mt-2 max-w-[18ch] text-[clamp(2.2rem,5.5vw,3.6rem)] leading-[1.08] font-extrabold tracking-[-0.03em]">
            {L("Benchmarks — measured, not promised", "Benchmark — মাপা, প্রতিশ্রুতি নয়")}
          </h1>
          <p className="mt-4 max-w-[82ch] text-[1.08rem] leading-[1.75] text-muted">
            {L(
              "Compiled Sydra is fast. Interpreted Sydra is not — yet. On 26 December 2026 we ran the same programs, with identical verified output, in Sydra (interpreted and compiled to a native executable), Python 3.12.3 and Node.js 24.22.1. Compiled Sydra beat Python in 7 of 8 sectors and Node.js in 5 of 8. Interpreted Sydra beat Python in only 2 of 8 and is far slower at recursion, lists and objects. Both halves are on this page.",
              "Compiled Sydra দ্রুত। Interpreted Sydra এখনো নয়। 26 December 2026-এ একই program, identical verified output সহ, Sydra (interpreted ও native executable-এ compiled), Python 3.12.3 আর Node.js 24.22.1-এ চালানো হয়েছে। Compiled Sydra Python-কে 8 sector-এর 7টিতে আর Node.js-কে 5টিতে হারিয়েছে। Interpreted Sydra Python-কে মাত্র 2টিতে হারিয়েছে, recursion/list/object-এ অনেক ধীর। দুই দিকই এই page-এ আছে।",
            )}
          </p>
          <div className="mt-7 grid grid-cols-4 gap-3 max-[900px]:grid-cols-2">
            {stats.map((st, i) => (
              <motion.div
                key={st.big}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                className="rounded-2xl border border-line bg-card/90 p-4 shadow-[0_10px_30px_rgba(76,29,149,.08)]"
              >
                <div className="bg-gradient-to-r from-iris-d to-iris bg-clip-text text-[1.9rem] leading-none font-extrabold text-transparent dark:from-[#bdb4f2] dark:to-iris">{st.big}</div>
                <div className="mt-2 text-[0.88rem] leading-snug text-muted">{st.label}</div>
              </motion.div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[0.9rem] font-semibold">
            {RUNNERS.map((r) => (
              <span key={r.key} className="inline-flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${r.dot}`} />
                {bn ? r.labelBn : r.labelEn}
              </span>
            ))}
            <span className="text-muted">{L("shorter bar = faster · log scale", "ছোট bar = দ্রুত · log scale")}</span>
          </div>
        </div>
      </section>

      {/* Sector cards */}
      <div className="mt-8 grid grid-cols-2 items-start gap-5 max-[900px]:grid-cols-1">
        {SECTORS.map((s, idx) => {
          const max = Math.max(...Object.values(s.times));
          const fastest = Math.min(...Object.values(s.times));
          const winner = RUNNERS.reduce((a, r) => (s.times[r.key] < s.times[a.key] ? r : a), RUNNERS[0]);
          const m = mult(s);
          return (
            <motion.section
              key={s.labelEn}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: (idx % 2) * 0.07 }}
              className="rounded-3xl border border-line bg-card p-5 shadow-[0_14px_36px_rgba(76,29,149,.07)] transition hover:shadow-[0_18px_44px_rgba(76,29,149,.13)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="text-[1.2rem] font-bold">
                  <span aria-hidden className="mr-2">{s.icon}</span>{bn ? s.labelBn : s.labelEn}
                </h2>
                <span className={`rounded-full px-3 py-1 text-[0.78rem] font-extrabold ${winner.key === "sydraCompiled" ? "bg-[#ecfdf5] text-[#047857] dark:bg-[#0b2e1f] dark:text-[#6ee7b7]" : "bg-[#f1f5f9] text-[#475569] dark:bg-[#262040] dark:text-mist"}`}>
                  🏆 {bn ? winner.labelBn : winner.labelEn}
                </span>
              </div>
              <p className="mt-1 text-[0.9rem] text-muted">
                {bn ? s.descBn : s.descEn} · output: <code className="rounded bg-line/60 px-1.5 py-0.5 font-mono text-[0.82rem]">{s.output}</code>
              </p>
              <div className="mt-4 space-y-2.5">
                {RUNNERS.map((r) => {
                  const t = s.times[r.key];
                  const width = Math.max(2, (Math.log10(t / fastest + 1) / Math.log10(max / fastest + 1)) * 100);
                  const isWinner = r.key === winner.key;
                  return (
                    <div key={r.key} className="grid grid-cols-[150px_minmax(0,1fr)_96px] items-center gap-3 max-[700px]:grid-cols-[112px_minmax(0,1fr)_80px]">
                      <span className={`text-[0.9rem] ${r.key.startsWith("sydra") ? "font-bold" : "text-muted"}`}>{bn ? r.labelBn : r.labelEn}</span>
                      <span className="h-4 overflow-hidden rounded-full bg-line/60">
                        <motion.span
                          className={`block h-full rounded-full ${r.bar} ${isWinner ? "shadow-[0_0_12px_rgba(124,58,237,.45)]" : ""}`}
                          initial={{ width: "2%" }}
                          whileInView={{ width: `${width}%` }}
                          viewport={{ once: true, margin: "-40px" }}
                          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
                        />
                      </span>
                      <span className={`text-right font-mono text-[0.9rem] ${isWinner ? "font-extrabold" : ""}`}>{fmt(t)}</span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-4 border-t border-line pt-3 text-[0.92rem]">
                {m >= 1 ? (
                  <><b className="text-[#047857] dark:text-[#6ee7b7]">{m.toFixed(m >= 10 ? 0 : 1)}×</b> {L("faster than Python (compiled)", "Python-এর চেয়ে দ্রুত (compiled)")}</>
                ) : (
                  <><b className="text-[#b45309] dark:text-[#fbbf24]">{(1 / m).toFixed(1)}×</b> {L("slower than Python here (compiled) — Python wins this one", "এখানে Python-এর চেয়ে ধীর (compiled) — এটা Python-এর জয়")}</>
                )}
              </p>
            </motion.section>
          );
        })}
      </div>
      <p className="mt-3 text-[0.9rem] text-muted">
        {L("Bars use a log scale (shorter is faster) so very different times fit one chart; the numbers are the real medians.", "Bar-এ log scale (ছোট মানে দ্রুত), যাতে খুব আলাদা সময় এক chart-এ ধরে; সংখ্যাগুলো আসল median।")}
      </p>

      {/* Table */}
      <h2 className="mt-14 text-[1.9rem] font-bold tracking-[-0.02em]">{L("All numbers, one table", "সব সংখ্যা, এক table-এ")}</h2>
      <div className="mt-5 overflow-x-auto rounded-3xl border border-line bg-card shadow-[0_14px_36px_rgba(76,29,149,.07)]">
        <table className="w-full min-w-[720px] border-collapse text-left text-[0.95rem]">
          <thead>
            <tr className="border-b border-line bg-[#f5f3ff] dark:bg-[#1e1a30]">
              <th className="px-5 py-3.5 font-extrabold">{L("Sector", "Sector")}</th>
              {RUNNERS.map((r) => (
                <th key={r.key} className="px-4 py-3.5 font-extrabold whitespace-nowrap">
                  <span className={`mr-2 inline-block h-2.5 w-2.5 rounded-full ${r.dot}`} />{bn ? r.labelBn : r.labelEn}
                </th>
              ))}
              <th className="px-5 py-3.5 font-extrabold whitespace-nowrap">{L("Compiled vs Python", "Compiled বনাম Python")}</th>
            </tr>
          </thead>
          <tbody>
            {SECTORS.map((s, i) => {
              const fastest = Math.min(...Object.values(s.times));
              const m = mult(s);
              return (
                <tr key={s.labelEn} className={`${i % 2 ? "bg-[#faf9ff] dark:bg-[#17142a]" : ""} border-b border-line/60 last:border-0`}>
                  <td className="px-5 py-3 font-bold whitespace-nowrap"><span aria-hidden className="mr-2">{s.icon}</span>{bn ? s.labelBn : s.labelEn}</td>
                  {RUNNERS.map((r) => (
                    <td key={r.key} className={`px-4 py-3 font-mono whitespace-nowrap ${s.times[r.key] === fastest ? "font-extrabold text-[#047857] dark:text-[#6ee7b7]" : "text-muted"}`}>
                      {fmt(s.times[r.key])}{s.times[r.key] === fastest ? " 🏆" : ""}
                    </td>
                  ))}
                  <td className={`px-5 py-3 font-mono font-bold whitespace-nowrap ${m >= 1 ? "text-[#047857] dark:text-[#6ee7b7]" : "text-[#b45309] dark:text-[#fbbf24]"}`}>
                    {m >= 1 ? `${m.toFixed(m >= 10 ? 0 : 1)}× ${L("faster", "দ্রুত")}` : `${(1 / m).toFixed(1)}× ${L("slower", "ধীর")}`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Speciality */}
      <h2 className="mt-14 text-[1.9rem] font-bold tracking-[-0.02em]">{L("Where Sydra is strong — and where it is not yet", "Sydra কোথায় শক্তিশালী — আর কোথায় এখনো নয়")}</h2>
      <div className="mt-5 grid grid-cols-2 gap-5 max-[800px]:grid-cols-1">
        <section className="rounded-3xl border border-[#bbf7d0] bg-gradient-to-b from-[#f0fdf4] to-card p-6 dark:border-[#14532d] dark:from-[#0b2e1f]">
          <h3 className="text-[1.1rem] font-extrabold text-[#047857] dark:text-[#6ee7b7]">✅ {L("Strong today (compiled)", "আজ শক্তিশালী (compiled)")}</h3>
          <ul className="mt-3 list-disc space-y-2.5 pl-5 leading-[1.7]">
            <li>{L("Startup 2.6 ms and a 22–47 KB native executable — no Python or Node runtime to install for the compiled program.", "Startup 2.6 ms আর 22–47 KB native executable — compiled program-এর জন্য Python/Node runtime লাগে না।")}</li>
            <li>{L("Recursion and string building: fib(28) in 23 ms, 30,000 appends in 8.6 ms (rope strings make concat cheap).", "Recursion ও string building: fib(28) 23 ms-এ, 30,000 append 8.6 ms-এ (rope string-এ concat সস্তা)।")}</li>
            <li>{L("Familiar syntax from Python, JavaScript and Dart in one language, with null safety and optional packages (sydra add sydrapandas) instead of a heavy core.", "Python, JavaScript ও Dart-এর পরিচিত syntax এক language-এ, null safety সহ, ভারী core-এর বদলে optional package (sydra add sydrapandas)।")}</li>
            <li>{L("Safe mode for running untrusted code (the playground uses it).", "অবিশ্বস্ত code চালানোর জন্য safe mode (playground এটাই ব্যবহার করে)।")}</li>
          </ul>
        </section>
        <section className="rounded-3xl border border-[#fde68a] bg-gradient-to-b from-[#fffbeb] to-card p-6 dark:border-[#713f12] dark:from-[#2a1f08]">
          <h3 className="text-[1.1rem] font-extrabold text-[#b45309] dark:text-[#fbbf24]">⚠️ {L("Not yet — honestly", "এখনো নয় — সৎভাবে")}</h3>
          <ul className="mt-3 list-disc space-y-2.5 pl-5 leading-[1.7]">
            <li>{L("Interpreted Sydra is slow where it matters: fib(28) took 12.0 s interpreted vs 0.075 s in Python. Use compiled mode for speed; interpreted mode is for learning and the playground.", "Interpreted Sydra গুরুত্বপূর্ণ জায়গায় ধীর: fib(28) interpreted-এ 12.0 s, Python-এ 0.075 s। গতির জন্য compiled mode; interpreted শেখা ও playground-এর জন্য।")}</li>
            <li>{L("Node.js still wins loops, lists and sorting here; Python still wins dictionary lookups (0.062 s vs compiled Sydra 0.156 s).", "এখানে loop, list আর sorting-এ Node.js এগিয়ে; dictionary lookup-এ Python এগিয়ে (0.062 s বনাম compiled Sydra 0.156 s)।")}</li>
            <li>{L("Dart was not installed on the benchmark machine, so Dart is not measured on this page — no invented numbers.", "Benchmark machine-এ Dart ছিল না, তাই এই page-এ Dart মাপা হয়নি — বানানো সংখ্যা নেই।")}</li>
            <li>{L("One shared-CPU Linux VM, one day. Your machine — especially Windows — will differ. Reproduce it yourself below.", "একটি shared-CPU Linux VM, এক দিন। আপনার machine-এ — বিশেষ করে Windows-এ — ফল আলাদা হবে। নিচে নিজে reproduce করুন।")}</li>
          </ul>
        </section>
      </div>

      <h2 className="mt-14 text-[1.9rem] font-bold tracking-[-0.02em]">{L("Why is compiled Sydra fast?", "Compiled Sydra কেন দ্রুত?")}</h2>
      <p className="mt-3 max-w-[82ch] leading-[1.8]">
        {L(
          "sydra compile turns your program into C and builds a native executable with gcc — no interpreter loop at run time. Strings are ropes, so appending does not copy the whole string; dictionaries are an open-addressing hash table. That is the whole trick, and its limit is visible above: where Node's JIT or Python's C-implemented dict is better, they win.",
          "sydra compile আপনার program-কে C-তে রূপ দিয়ে gcc দিয়ে native executable বানায় — run time-এ interpreter loop নেই। String হলো rope, তাই append-এ পুরো string copy হয় না; dictionary open-addressing hash table। এটাই কৌশল, আর সীমাটাও উপরে দেখা যাচ্ছে: যেখানে Node-এর JIT বা Python-এর C dict ভালো, সেখানেই তারা জেতে।",
        )}
      </p>

      {/* Methodology */}
      <section className="mt-14 rounded-3xl border border-line bg-card p-6 shadow-[0_14px_36px_rgba(76,29,149,.07)] max-[700px]:p-5">
        <h2 className="text-[1.7rem] font-bold tracking-[-0.02em]">🔬 {L("Methodology — reproduce it", "Methodology — নিজে reproduce করুন")}</h2>
        <div className="mt-4 grid grid-cols-4 gap-3 max-[900px]:grid-cols-2">
          {[
            ["AMD EPYC 9D25", L("Linux x86_64 · shared-CPU VM", "Linux x86_64 · shared-CPU VM")],
            ["Python 3.12.3 · Node 24.22.1", L("gcc 13.3.0 · Sydra 0.1.0", "gcc 13.3.0 · Sydra 0.1.0")],
            [L("1 warmup + 5 runs", "1 warmup + 5 run"), L("median wall time, startup included", "median wall time, startup সহ")],
            [L("Identical output", "Identical output"), L("same algorithm, verified in every language", "একই algorithm, সব language-এ যাচাই করা")],
          ].map(([big, small]) => (
            <div key={big} className="rounded-2xl border border-line bg-[#faf9ff] p-4 dark:bg-[#17142a]">
              <div className="font-extrabold">{big}</div>
              <div className="mt-1 text-[0.88rem] text-muted">{small}</div>
            </div>
          ))}
        </div>
        <p className="mt-4 max-w-[82ch] leading-[1.8]">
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
      </section>
    </main>
  );
}
