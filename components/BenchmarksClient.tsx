"use client";
import Link from "next/link";
import { useState } from "react";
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


// Native-core step, 2026-12-27 (assistant Linux VM, local build, median of 7,
// outputs identical). Source: sydra repo benchmarks/native/RESULTS-2026-12-27.md.
// Rust/Go were NOT measured in this run (rustc/go not installed then) —
// no numbers invented; the Rust/Go table below is being measured separately.
const NATIVE_2026_12_27 = [
  { sector: "Loop sum", before: 0.2433, after: 0.0092, python: 0.4653, node: 0.0651 },
  { sector: "Fibonacci recursion", before: 0.0225, after: 0.0048, python: 0.0512, node: 0.0603 },
  { sector: "String building", before: 0.0079, after: 0.0063, python: 0.2724, node: 0.0597 },
  { sector: "List / array ops", before: 0.1289, after: 0.0169, python: 0.2107, node: 0.0964 },
  { sector: "Dictionary / map ops", before: 0.0675, after: 0.0586, python: 0.0398, node: 0.0770 },
  { sector: "Objects + method calls", before: 0.0723, after: 0.0336, python: 0.0933, node: 0.0646 },
  { sector: "Sorting (selection sort)", before: 0.1745, after: 0.0278, python: 0.4018, node: 0.0656 },
];
const COMBINED_2026_12_27 = [
  { program: "Sydra compiled — before native step", median: 0.454 },
  { program: "Sydra compiled — after native step", median: 0.071 },
  { program: "Python 3.12", median: 0.526 },
  { program: "Node.js", median: 0.118 },
  { program: "Hand-written C -O3 (native ceiling, not a language rival)", median: 0.006 },
];
// 12-category suite vs Python, 2026-12-13 (median of 3, outputs verified).
// Source: sydra repo benchmarks/RESULTS.md.
const TWELVE_2026_12_13 = [
  { category: "Fibonacci recursion", sydra: 0.097, python: 0.623, ratio: 6.42 },
  { category: "Iterative loop", sydra: 0.111, python: 4.058, ratio: 36.51 },
  { category: "Sorting", sydra: 0.273, python: 2.387, ratio: 8.74 },
  { category: "Prime sieve", sydra: 0.583, python: 1.240, ratio: 2.13 },
  { category: "Matrix multiply", sydra: 0.758, python: 2.468, ratio: 3.25 },
  { category: "String concat", sydra: 0.006, python: 0.411, ratio: 64.23 },
  { category: "Dict ops", sydra: 0.025, python: 0.038, ratio: 1.56 },
  { category: "List ops", sydra: 0.434, python: 1.423, ratio: 3.28 },
  { category: "OOP objects", sydra: 0.148, python: 0.417, ratio: 2.81 },
  { category: "Float math", sydra: 0.037, python: 0.826, ratio: 22.21 },
  { category: "Nested loops", sydra: 0.692, python: 1.353, ratio: 1.96 },
  { category: "Function calls", sydra: 0.445, python: 1.173, ratio: 2.64 },
];


// Latest local run, 2026-12-27 batch 26 (assistant Linux VM, shared CPU load ~0.9,
// startup included, identical output 8/8, interleaved median of 21; Python/Node
// median of 5 in batch 25). Rust 1.101.0 -O, Go 1.27.5, Dart AOT 3.14.5.
// Local build, NOT yet in downloadable v0.1.0. Windows unmeasured.
const LATEST = [
  { sector: "Startup / hello", direct: 0.647, rust: 0.782 },
  { sector: "Loop sum", direct: 0.669, rust: 0.811 },
  { sector: "Fibonacci recursion", direct: 1.583, rust: 1.691 },
  { sector: "String building", direct: 0.890, rust: 1.056 },
  { sector: "List / array ops", direct: 5.181, rust: 5.053 },
  { sector: "Dictionary / map ops", direct: 6.363, rust: 8.244 },
  { sector: "Objects + method calls", direct: 0.707, rust: 0.785 },
  { sector: "Sorting (selection sort)", direct: 2.172, rust: 3.469 },
] as { sector: string; direct: number; rust: number }[];
const LATEST_GEO = [
  { rival: "Rust 1.101.0 -O (default Sydra)", geo: "0.822×", wins: "8 / 8", noteEn: "ahead in every sector this run", noteBn: "এই run-এ সব sector-এ এগিয়ে" },
  { rival: "Rust 1.101.0 -O (direct Sydra → LLVM IR)", geo: "0.837×", wins: "7 / 8", noteEn: "loses list ops 5.181 vs 5.053 ms", noteBn: "list ops-এ হারে 5.181 বনাম 5.053 ms" },
  { rival: "Go 1.27.5 (direct, batch 25)", geo: "0.236×", wins: "—", noteEn: "string sector used += ; a builder would be faster", noteBn: "string sector-এ += ; builder দিলে দ্রুত হতো" },
  { rival: "Dart AOT 3.14.5 (direct, batch 25)", geo: "0.154×", wins: "—", noteEn: "string sector used += ; a builder would be faster", noteBn: "string sector-এ += ; builder দিলে দ্রুত হতো" },
  { rival: "Python 3.12.3 (direct, batch 25)", geo: "0.014×", wins: "—", noteEn: "startup included", noteBn: "startup সহ" },
  { rival: "Node.js 24.22.1 (direct, batch 25)", geo: "0.024×", wins: "—", noteEn: "startup included", noteBn: "startup সহ" },
];

const fmt = (s: number) => (s < 0.01 ? `${(s * 1000).toFixed(1)} ms` : `${s.toFixed(3)} s`);
const mult = (s: Sector) => s.times.python / s.times.sydraCompiled;

// Star rating, derived only from the measured ratio r = rival time / Sydra time
// (r > 1 means Sydra was faster). Formula, shown on the page:
//   stars = clamp(2.5 + log2(r), 0.5, 5), rounded to the nearest half star.
// So r = 1 (dead even) = 2.5 stars, r = 2 = 3.5, r = 4 = 4.5, r >= 5.7 = 5,
// and losing (r < 1) drops below 2.5. No hand-picked stars anywhere.
const starsFor = (ratio: number) =>
  Math.min(5, Math.max(0.5, Math.round((2.5 + Math.log2(ratio)) * 2) / 2));
const starText = (ratio: number) => {
  const st = starsFor(ratio);
  const full = Math.floor(st);
  return "★".repeat(full) + (st % 1 ? "½" : "") + "☆".repeat(5 - Math.ceil(st));
};
const ratioText = (ratio: number) =>
  ratio >= 1 ? `${ratio.toFixed(ratio >= 10 ? 0 : 1)}× faster` : `${(1 / ratio).toFixed(1)}× slower`;


export default function BenchmarksClient() {
  const { lang } = useLang();
  const [mode, setMode] = useState<"direct" | "geo">("direct");
  const bn = lang === "bn";
  const L = (en: string, b: string) => (bn ? b : en);

  const stats = [
    { big: "8 / 8", label: L("default Sydra ahead of Rust -O, latest local run", "সর্বশেষ local run-এ default Sydra Rust -O-এর এগিয়ে") },
    { big: "7 / 8", label: L("direct Sydra ahead of Rust — list ops still loses", "direct Sydra Rust-এর এগিয়ে — list ops এখনো হারে") },
    { big: "0.822×", label: L("geomean time vs Rust (lower = faster)", "Rust-এর তুলনায় geomean সময় (কম = দ্রুত)") },
    { big: "Windows ?", label: L("not measured yet — the real test still to come", "এখনো মাপা হয়নি — আসল পরীক্ষা বাকি") },
  ];

  return (
    <main className={page}>
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[#ddd6fe] bg-gradient-to-br from-[#f5f3ff] via-white to-[#ecfdf5] px-8 py-10 max-[700px]:px-5 max-[700px]:py-7 dark:border-[#3b3557] dark:from-[#1e1a30] dark:via-[#17142a] dark:to-[#0b2e1f]">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-iris/15 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-16 h-64 w-64 rounded-full bg-lime/20 blur-3xl" />
        <div className="relative">
          <p className="text-[0.8rem] font-extrabold tracking-[0.18em] text-iris-d uppercase dark:text-[#bdb4f2]">
            {L("Latest local run 27 December 2026 · older runs below, labelled", "সর্বশেষ local run 27 December 2026 · পুরোনো run নিচে, চিহ্নিত")}
          </p>
          <h1 className="mt-2 max-w-[18ch] text-[clamp(2.2rem,5.5vw,3.6rem)] leading-[1.08] font-extrabold tracking-[-0.03em]">
            {L("Benchmarks — measured, not promised", "Benchmark — মাপা, প্রতিশ্রুতি নয়")}
          </h1>
          <p className="mt-4 max-w-[82ch] text-[1.08rem] leading-[1.75] text-muted">
            {L(
              "Compiled Sydra is fast. Interpreted Sydra is not — yet. On 26 December 2026 we ran the same programs, with identical verified output, in Sydra (interpreted and compiled to a native executable), Python 3.12.3 and Node.js 24.22.1. Compiled Sydra beat Python in 7 of 8 sectors and Node.js in 5 of 8. Interpreted Sydra beat Python in only 3 of 8 and is far slower at recursion, lists and objects. Both halves are on this page.",
              "Compiled Sydra দ্রুত। Interpreted Sydra এখনো নয়। 26 December 2026-এ একই program, identical verified output সহ, Sydra (interpreted ও native executable-এ compiled), Python 3.12.3 আর Node.js 24.22.1-এ চালানো হয়েছে। Compiled Sydra Python-কে 8 sector-এর 7টিতে আর Node.js-কে 5টিতে হারিয়েছে। Interpreted Sydra Python-কে মাত্র 3টিতে হারিয়েছে, recursion/list/object-এ অনেক ধীর। দুই দিকই এই page-এ আছে।",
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


      {/* Latest local run — interactive */}
      <section className="mt-10 overflow-hidden rounded-3xl border border-[#ddd6fe] bg-gradient-to-br from-[#1e1a30] via-[#241d42] to-[#0b2e1f] p-6 text-white shadow-[0_18px_44px_rgba(30,20,70,.35)] max-[700px]:p-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[0.78rem] font-extrabold tracking-[0.18em] text-[#a7f3d0] uppercase">{L("Latest · 27 Dec 2026 · local build, not in v0.1.0 download", "সর্বশেষ · 27 Dec 2026 · local build, v0.1.0 download-এ নেই")}</p>
            <h2 className="mt-2 text-[1.9rem] font-extrabold tracking-[-0.02em]">{L("Sydra vs Rust, Go, Dart — measured now", "Sydra বনাম Rust, Go, Dart — এখন মাপা")}</h2>
            <p className="mt-2 max-w-[78ch] leading-[1.75] text-[#d8d2f5]">{L("Assistant Linux VM, shared CPU, startup included, identical output in 8/8 sectors, interleaved median of 21. One small suite on one shared machine — not a general “faster than Rust” claim. Windows on Sajid's laptop is unmeasured and is the real test.", "Assistant Linux VM, shared CPU, startup সহ, 8/8 sector-এ identical output, interleaved median of 21। একটা ছোট suite, একটা shared machine — সাধারণ “Rust-এর চেয়ে fast” দাবি নয়। Sajid-এর Windows laptop এখনো মাপা হয়নি, সেটাই আসল পরীক্ষা।")}</p>
          </div>
          <div className="flex rounded-full border border-white/25 bg-white/10 p-1" role="tablist" aria-label="Benchmark view">
            {(["direct", "geo"] as const).map((m) => (
              <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`rounded-full px-4 py-2 text-[0.9rem] font-extrabold transition ${mode === m ? "bg-[#a3e635] text-[#1a2e05]" : "text-white hover:bg-white/15"}`}>
                {m === "direct" ? L("Direct vs Rust", "Direct বনাম Rust") : L("All rivals", "সব প্রতিদ্বন্দ্বী")}
              </button>
            ))}
          </div>
        </div>
        {mode === "direct" ? (
          <div className="mt-6 space-y-3">
            {LATEST.map((r) => {
              const max = Math.max(r.direct, r.rust);
              const win = r.direct < r.rust;
              return (
                <div key={r.sector} className="rounded-2xl bg-white/[0.07] p-4">
                  <div className="flex flex-wrap justify-between gap-2">
                    <b>{r.sector}</b>
                    <span className={`font-mono text-[0.88rem] font-extrabold ${win ? "text-[#a7f3d0]" : "text-[#fcd34d]"}`}>{win ? L("Sydra ahead", "Sydra এগিয়ে") : L("Rust wins — honest loss", "Rust জেতে — সৎ হার")} · {r.direct.toFixed(3)} vs {r.rust.toFixed(3)} ms</span>
                  </div>
                  {[["Sydra direct", r.direct, "from-[#a3e635] to-[#22c55e]"], ["Rust -O", r.rust, "from-[#fb923c] to-[#ea580c]"]].map(([label, v, grad]) => (
                    <div key={label as string} className="mt-2 grid grid-cols-[110px_minmax(0,1fr)_84px] items-center gap-3 max-[700px]:grid-cols-[86px_minmax(0,1fr)_70px]">
                      <span className="text-[0.85rem] text-[#d8d2f5]">{label}</span>
                      <span className="h-3.5 overflow-hidden rounded-full bg-white/15"><motion.span className={`block h-full rounded-full bg-gradient-to-r ${grad}`} initial={{ width: "2%" }} whileInView={{ width: `${((v as number) / max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.8 }} /></span>
                      <span className="text-right font-mono text-[0.85rem]">{(v as number).toFixed(3)}</span>
                    </div>
                  ))}
                </div>
              );
            })}
            <p className="text-[0.9rem] text-[#d8d2f5]">{L("Shorter bar = faster. Default (full compiler) Sydra was ahead of Rust in 8/8 this run, geomean 0.822×; direct Sydra→LLVM IR 7/8, geomean 0.837×.", "ছোট bar = দ্রুত। Default (full compiler) Sydra এই run-এ Rust-এর 8/8 এগিয়ে, geomean 0.822×; direct Sydra→LLVM IR 7/8, geomean 0.837×।")}</p>
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto rounded-2xl bg-white/[0.07]">
            <table className="w-full min-w-[680px] border-collapse text-left text-[0.95rem]">
              <thead><tr className="border-b border-white/20"><th className="px-5 py-3.5">{L("Rival", "প্রতিদ্বন্দ্বী")}</th><th className="px-4 py-3.5">{L("Geomean time", "Geomean সময়")}</th><th className="px-4 py-3.5">{L("Sectors ahead", "এগিয়ে sector")}</th><th className="px-5 py-3.5">{L("Honest note", "সৎ নোট")}</th></tr></thead>
              <tbody>{LATEST_GEO.map((r) => (<tr key={r.rival} className="border-b border-white/10 last:border-0"><td className="px-5 py-3 font-bold">{r.rival}</td><td className="px-4 py-3 font-mono font-extrabold text-[#a7f3d0]">{r.geo}</td><td className="px-4 py-3 font-mono">{r.wins}</td><td className="px-5 py-3 text-[#d8d2f5]">{bn ? r.noteBn : r.noteEn}</td></tr>))}</tbody>
            </table>
          </div>
        )}
      </section>

      {/* Scoreboard cards — stars derived from measured ratios, formula below */}
      <h2 className="mt-12 text-[1.9rem] font-bold tracking-[-0.02em]">{L("Scoreboard — stars from real ratios", "Scoreboard — আসল ratio থেকে star")}</h2>
      <p className="mt-3 max-w-[82ch] leading-[1.8]">
        {L("Every star on this page is computed, not chosen: stars = clamp(2.5 + log2(ratio), 0.5, 5), rounded to the nearest half star, where ratio = rival time ÷ Sydra time. Dead even is 2.5 stars; twice as fast is 3.5; four times is 4.5; losing drops below 2.5. The interpreted card is low because interpreted Sydra really is slow — that is the point of showing it.",
           "এই page-এর প্রতিটি star হিসাব করা, বেছে দেওয়া নয়: stars = clamp(2.5 + log2(ratio), 0.5, 5), কাছের অর্ধ-star-এ round করা, যেখানে ratio = প্রতিদ্বন্দ্বীর সময় ÷ Sydra-র সময়। সমান সমান হলে 2.5 star; দ্বিগুণ দ্রুত হলে 3.5; চারগুণ হলে 4.5; হারলে 2.5-এর নিচে। Interpreted card-টা কম, কারণ interpreted Sydra সত্যিই ধীর — সেটা দেখানোই উদ্দেশ্য।")}
      </p>
      <div className="mt-5 grid grid-cols-3 gap-5 max-[900px]:grid-cols-1">
        {([
          { title: L("Sydra compiled vs Python", "Sydra compiled বনাম Python"), a: "sydraCompiled" as Runner, b: "python" as Runner, grad: "from-[#7c3aed] to-iris" },
          { title: L("Sydra compiled vs Node.js", "Sydra compiled বনাম Node.js"), a: "sydraCompiled" as Runner, b: "node" as Runner, grad: "from-[#0ea5e9] to-[#22c55e]" },
          { title: L("Sydra interpreted vs Python", "Sydra interpreted বনাম Python"), a: "sydraInterpreted" as Runner, b: "python" as Runner, grad: "from-[#f59e0b] to-[#ef4444]" },
        ]).map((card, i) => {
          const ratios = SECTORS.map((sec) => sec.times[card.b] / sec.times[card.a]);
          const wins = ratios.filter((r) => r > 1).length;
          const avgStars = ratios.reduce((sum, r) => sum + starsFor(r), 0) / ratios.length;
          const geo = Math.exp(ratios.reduce((sum, r) => sum + Math.log(r), 0) / ratios.length);
          return (
            <motion.section
              key={card.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              className="overflow-hidden rounded-3xl border border-line bg-card shadow-[0_14px_36px_rgba(76,29,149,.09)]"
            >
              <div className={`bg-gradient-to-r ${card.grad} px-5 py-4 text-white`}>
                <h3 className="text-[1.05rem] font-extrabold">{card.title}</h3>
                <div className="mt-1 text-[1.6rem] leading-none tracking-[0.08em]" aria-label={`${avgStars.toFixed(1)} of 5 stars`}>
                  {starText(Math.pow(2, avgStars - 2.5))}<span className="ml-2 align-middle text-[0.95rem] font-bold tracking-normal">{avgStars.toFixed(1)} / 5</span>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 px-5 py-4 text-center">
                <div><div className="text-[1.35rem] font-extrabold">{wins} / {SECTORS.length}</div><div className="text-[0.8rem] text-muted">{L("sectors won", "sector জয়")}</div></div>
                <div><div className="text-[1.35rem] font-extrabold">{geo >= 1 ? `${geo.toFixed(2)}×` : `${(1 / geo).toFixed(1)}×`}</div><div className="text-[0.8rem] text-muted">{geo >= 1 ? L("geo-mean faster", "geo-mean দ্রুত") : L("geo-mean slower", "geo-mean ধীর")}</div></div>
                <div><div className="text-[1.35rem] font-extrabold">{Math.max(...ratios).toFixed(0)}×</div><div className="text-[0.8rem] text-muted">{L("best sector", "সেরা sector")}</div></div>
              </div>
            </motion.section>
          );
        })}
      </div>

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
              <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-3 text-[0.92rem]">
                <span className="text-[1.05rem] tracking-[0.06em] text-[#f59e0b]" aria-label={`${starsFor(m)} of 5 stars`}>{starText(m)}</span>
                {m >= 1 ? (
                  <span><b className="text-[#047857] dark:text-[#6ee7b7]">{m.toFixed(m >= 10 ? 0 : 1)}×</b> {L("faster than Python (compiled)", "Python-এর চেয়ে দ্রুত (compiled)")}</span>
                ) : (
                  <span><b className="text-[#b45309] dark:text-[#fbbf24]">{(1 / m).toFixed(1)}×</b> {L("slower than Python here (compiled) — Python wins this one", "এখানে Python-এর চেয়ে ধীর (compiled) — এটা Python-এর জয়")}</span>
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


      {/* Win / loss summary */}
      <h2 className="mt-14 text-[1.9rem] font-bold tracking-[-0.02em]">{L("Win / loss summary (26 December sectors)", "জয় / হার সারসংক্ষেপ (26 December sector)")}</h2>
      <div className="mt-5 overflow-x-auto rounded-3xl border border-line bg-card shadow-[0_14px_36px_rgba(76,29,149,.07)]">
        <table className="w-full min-w-[640px] border-collapse text-left text-[0.95rem]">
          <thead>
            <tr className="border-b border-line bg-[#f5f3ff] dark:bg-[#1e1a30]">
              <th className="px-5 py-3.5 font-extrabold">{L("Match", "ম্যাচ")}</th>
              <th className="px-4 py-3.5 font-extrabold">{L("Won", "জিতেছে")}</th>
              <th className="px-4 py-3.5 font-extrabold">{L("Lost", "হেরেছে")}</th>
              <th className="px-5 py-3.5 font-extrabold">{L("Sectors lost", "যে sector-এ হার")}</th>
            </tr>
          </thead>
          <tbody>
            {([
              ["Sydra compiled vs Python", "sydraCompiled", "python"],
              ["Sydra compiled vs Node.js", "sydraCompiled", "node"],
              ["Sydra interpreted vs Python", "sydraInterpreted", "python"],
              ["Sydra interpreted vs Node.js", "sydraInterpreted", "node"],
            ] as [string, Runner, Runner][]).map(([label, a, b], i) => {
              const lost = SECTORS.filter((s) => s.times[a] > s.times[b]);
              return (
                <tr key={label} className={`${i % 2 ? "bg-[#faf9ff] dark:bg-[#17142a]" : ""} border-b border-line/60 last:border-0`}>
                  <td className="px-5 py-3 font-bold whitespace-nowrap">{label}</td>
                  <td className="px-4 py-3 font-mono font-extrabold text-[#047857] dark:text-[#6ee7b7]">{SECTORS.length - lost.length} / {SECTORS.length}</td>
                  <td className="px-4 py-3 font-mono font-bold text-[#b45309] dark:text-[#fbbf24]">{lost.length} / {SECTORS.length}</td>
                  <td className="px-5 py-3 text-muted">{lost.length ? lost.map((s) => (bn ? s.labelBn : s.labelEn)).join(", ") : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Full accounting with stars */}
      <h2 className="mt-14 text-[1.9rem] font-bold tracking-[-0.02em]">{L("Full accounting — every sector, with stars", "পুরো হিসাব — প্রতিটি sector, star সহ")}</h2>
      <p className="mt-3 max-w-[82ch] leading-[1.8]">
        {L("Where Sydra is good, the stars say so; where it is not — dictionary ops compiled, and almost everything interpreted — the stars say that too. Same formula as the scoreboard: stars = clamp(2.5 + log2(ratio), 0.5, 5).",
           "Sydra যেখানে ভালো, star সেটাই বলে; যেখানে নয় — compiled dictionary ops, আর interpreted-এ প্রায় সবকিছু — star সেটাও বলে। Scoreboard-এর একই formula: stars = clamp(2.5 + log2(ratio), 0.5, 5)।")}
      </p>
      <div className="mt-5 overflow-x-auto rounded-3xl border border-line bg-card shadow-[0_14px_36px_rgba(76,29,149,.07)]">
        <table className="w-full min-w-[820px] border-collapse text-left text-[0.95rem]">
          <thead>
            <tr className="border-b border-line bg-[#f5f3ff] dark:bg-[#1e1a30]">
              <th className="px-5 py-3.5 font-extrabold">{L("Sector", "Sector")}</th>
              <th className="px-4 py-3.5 font-extrabold">{L("Compiled vs Python", "Compiled বনাম Python")}</th>
              <th className="px-4 py-3.5 font-extrabold">{L("Compiled vs Node.js", "Compiled বনাম Node.js")}</th>
              <th className="px-5 py-3.5 font-extrabold">{L("Interpreted vs Python", "Interpreted বনাম Python")}</th>
            </tr>
          </thead>
          <tbody>
            {SECTORS.map((sec, i) => {
              const cells = [
                sec.times.python / sec.times.sydraCompiled,
                sec.times.node / sec.times.sydraCompiled,
                sec.times.python / sec.times.sydraInterpreted,
              ];
              return (
                <tr key={sec.labelEn} className={`${i % 2 ? "bg-[#faf9ff] dark:bg-[#17142a]" : ""} border-b border-line/60 last:border-0`}>
                  <td className="px-5 py-3 font-bold whitespace-nowrap"><span aria-hidden className="mr-2">{sec.icon}</span>{bn ? sec.labelBn : sec.labelEn}</td>
                  {cells.map((r, j) => (
                    <td key={j} className="px-4 py-3 whitespace-nowrap">
                      <span className="tracking-[0.04em] text-[#f59e0b]">{starText(r)}</span>{" "}
                      <span className={`font-mono text-[0.88rem] font-bold ${r >= 1 ? "text-[#047857] dark:text-[#6ee7b7]" : "text-[#b45309] dark:text-[#fbbf24]"}`}>{ratioText(r)}</span>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Compiled vs interpreted honesty table */}
      <h2 className="mt-14 text-[1.9rem] font-bold tracking-[-0.02em]">{L("Compiled vs interpreted — the honest table", "Compiled বনাম interpreted — সৎ table")}</h2>
      <p className="mt-3 max-w-[82ch] leading-[1.8]">
        {L("Same Sydra program, two ways to run it. Interpreted starts instantly and runs everything (async, spawn, Channel, Ok/Err); compiled is the fast native file. The gap below is exactly why we say: learn interpreted, ship compiled.",
           "একই Sydra program, চালানোর দুই উপায়। Interpreted সঙ্গে সঙ্গে শুরু হয়, সব চলে (async, spawn, Channel, Ok/Err); compiled হলো দ্রুত native file। নিচের ফারাকটাই কারণ আমরা বলি: শিখুন interpreted-এ, ship করুন compiled।")}
      </p>
      <div className="mt-5 overflow-x-auto rounded-3xl border border-line bg-card shadow-[0_14px_36px_rgba(76,29,149,.07)]">
        <table className="w-full min-w-[640px] border-collapse text-left text-[0.95rem]">
          <thead>
            <tr className="border-b border-line bg-[#f5f3ff] dark:bg-[#1e1a30]">
              <th className="px-5 py-3.5 font-extrabold">{L("Sector", "Sector")}</th>
              <th className="px-4 py-3.5 font-extrabold">Sydra interpreted</th>
              <th className="px-4 py-3.5 font-extrabold">Sydra compiled</th>
              <th className="px-5 py-3.5 font-extrabold">{L("Compiled is", "Compiled")}</th>
            </tr>
          </thead>
          <tbody>
            {SECTORS.map((s, i) => (
              <tr key={s.labelEn} className={`${i % 2 ? "bg-[#faf9ff] dark:bg-[#17142a]" : ""} border-b border-line/60 last:border-0`}>
                <td className="px-5 py-3 font-bold whitespace-nowrap"><span aria-hidden className="mr-2">{s.icon}</span>{bn ? s.labelBn : s.labelEn}</td>
                <td className="px-4 py-3 font-mono text-muted">{fmt(s.times.sydraInterpreted)}</td>
                <td className="px-4 py-3 font-mono font-extrabold text-[#047857] dark:text-[#6ee7b7]">{fmt(s.times.sydraCompiled)}</td>
                <td className="px-5 py-3 font-mono font-bold">{(s.times.sydraInterpreted / s.times.sydraCompiled).toFixed(1)}× {L("faster", "দ্রুত")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Native core step 2026-12-27 */}
      <h2 className="mt-14 text-[1.9rem] font-bold tracking-[-0.02em]">{L("Native core step — 27 December 2026 (local build)", "Native core ধাপ — 27 December 2026 (local build)")}</h2>
      <p className="mt-3 max-w-[82ch] leading-[1.8]">
        {L("One change — compiled values shrank from 56 to 16 bytes, compiler flag -O2 to -O3 — measured the same day on the same Linux VM, median of 7, outputs identical. This build is local, not yet in the downloadable release. After the step, compiled Sydra beat Node.js in 7 of 7 sectors and Python in 6 of 7; dictionary ops still lose to Python. Rust and Go were not measured in this run — see the marked table below, no invented numbers.",
           "একটি বদল — compiled value 56 থেকে 16 byte, compiler flag -O2 থেকে -O3 — একই দিনে একই Linux VM-এ মাপা, median of 7, output identical। এই build local, downloadable release-এ এখনো নয়। ধাপের পর compiled Sydra Node.js-কে 7-এর 7 sector-এ আর Python-কে 6টিতে হারিয়েছে; dictionary ops-এ এখনো Python এগিয়ে। এই run-এ Rust/Go মাপা হয়নি — নিচের চিহ্নিত table দেখুন, বানানো সংখ্যা নেই।")}
      </p>
      <div className="mt-5 overflow-x-auto rounded-3xl border border-line bg-card shadow-[0_14px_36px_rgba(76,29,149,.07)]">
        <table className="w-full min-w-[720px] border-collapse text-left text-[0.95rem]">
          <thead>
            <tr className="border-b border-line bg-[#f5f3ff] dark:bg-[#1e1a30]">
              <th className="px-5 py-3.5 font-extrabold">{L("Sector", "Sector")}</th>
              <th className="px-4 py-3.5 font-extrabold">{L("Sydra before", "Sydra আগে")}</th>
              <th className="px-4 py-3.5 font-extrabold">{L("Sydra after", "Sydra পরে")}</th>
              <th className="px-4 py-3.5 font-extrabold">Python</th>
              <th className="px-4 py-3.5 font-extrabold">Node.js</th>
              <th className="px-5 py-3.5 font-extrabold">{L("Speed-up", "Speed-up")}</th>
            </tr>
          </thead>
          <tbody>
            {NATIVE_2026_12_27.map((r, i) => (
              <tr key={r.sector} className={`${i % 2 ? "bg-[#faf9ff] dark:bg-[#17142a]" : ""} border-b border-line/60 last:border-0`}>
                <td className="px-5 py-3 font-bold whitespace-nowrap">{r.sector}</td>
                <td className="px-4 py-3 font-mono text-muted">{fmt(r.before)}</td>
                <td className="px-4 py-3 font-mono font-extrabold text-[#047857] dark:text-[#6ee7b7]">{fmt(r.after)}</td>
                <td className={`px-4 py-3 font-mono ${r.python < r.after ? "font-extrabold text-[#b45309] dark:text-[#fbbf24]" : "text-muted"}`}>{fmt(r.python)}{r.python < r.after ? " 🏆" : ""}</td>
                <td className="px-4 py-3 font-mono text-muted">{fmt(r.node)}</td>
                <td className="px-5 py-3 font-mono font-bold">{(r.before / r.after).toFixed(1)}×</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-5 overflow-x-auto rounded-3xl border border-line bg-card shadow-[0_14px_36px_rgba(76,29,149,.07)]">
        <table className="w-full min-w-[560px] border-collapse text-left text-[0.95rem]">
          <thead>
            <tr className="border-b border-line bg-[#f5f3ff] dark:bg-[#1e1a30]">
              <th className="px-5 py-3.5 font-extrabold">{L("Combined bench: fib(28) + loop 5M + list 1M", "Combined bench: fib(28) + loop 5M + list 1M")}</th>
              <th className="px-5 py-3.5 font-extrabold">{L("Median", "Median")}</th>
            </tr>
          </thead>
          <tbody>
            {COMBINED_2026_12_27.map((r, i) => (
              <tr key={r.program} className={`${i % 2 ? "bg-[#faf9ff] dark:bg-[#17142a]" : ""} border-b border-line/60 last:border-0`}>
                <td className="px-5 py-3 font-bold">{r.program}</td>
                <td className="px-5 py-3 font-mono">{fmt(r.median)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[0.92rem] text-muted">
        {L("Honest reading: after the step Sydra compiled (0.071 s) beat Python (0.526 s) and Node (0.118 s) on this combined bench, but hand-written C (0.006 s) is still about 10× faster — Sydra values are dynamically typed and checked at run time, C/Rust values are not. “Faster than Rust” is not true today and is not claimed.",
           "সৎ পাঠ: ধাপের পর এই combined bench-এ Sydra compiled (0.071 s) Python (0.526 s) ও Node (0.118 s)-কে হারিয়েছে, কিন্তু হাতে লেখা C (0.006 s) এখনো প্রায় 10× দ্রুত — Sydra-র value dynamically typed, run time-এ check হয়, C/Rust-এর হয় না। “Rust-এর চেয়ে দ্রুত” আজ সত্য নয়, দাবিও করা হয় না।")}
      </p>

      {/* Rust / Go — measuring, no invented numbers */}
      <h2 className="mt-14 text-[1.9rem] font-bold tracking-[-0.02em]">{L("Older native table — Rust/Go since measured above", "পুরোনো native table — Rust/Go এখন উপরে মাপা")}</h2>
      <div className="mt-5 overflow-x-auto rounded-3xl border-2 border-dashed border-[#f59e0b] bg-[#fffbeb] shadow-[0_14px_36px_rgba(76,29,149,.07)] dark:bg-[#2a1f08]">
        <table className="w-full min-w-[720px] border-collapse text-left text-[0.95rem]">
          <thead>
            <tr className="border-b border-line">
              <th className="px-5 py-3.5 font-extrabold">{L("Sector", "Sector")}</th>
              <th className="px-4 py-3.5 font-extrabold">Sydra compiled</th>
              <th className="px-4 py-3.5 font-extrabold">Rust</th>
              <th className="px-4 py-3.5 font-extrabold">Go</th>
              <th className="px-5 py-3.5 font-extrabold">{L("Verdict", "রায়")}</th>
            </tr>
          </thead>
          <tbody>
            {NATIVE_2026_12_27.map((r) => (
              <tr key={r.sector} className="border-b border-line/60 last:border-0">
                <td className="px-5 py-3 font-bold whitespace-nowrap">{r.sector}</td>
                <td className="px-4 py-3 font-mono">{fmt(r.after)}</td>
                <td className="px-4 py-3 font-mono text-muted">{L("see latest above", "উপরে সর্বশেষ দেখুন")}</td>
                <td className="px-4 py-3 font-mono text-muted">{L("see latest above", "উপরে সর্বশেষ দেখুন")}</td>
                <td className="px-5 py-3 text-muted">{L("superseded by latest run", "সর্বশেষ run দিয়ে বদলানো")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[0.92rem] text-muted">
        {L("Sydra column: 27 December local build above. Rust/Go columns fill in only with real measured numbers from the same machine and method — until then they stay empty on purpose.",
           "Sydra column: উপরের 27 December local build। Rust/Go column শুধু একই machine ও method-এ সত্যিকারের মাপা সংখ্যা দিয়েই ভরবে — ততক্ষণ ইচ্ছে করেই খালি।")}
      </p>

      {/* 12-category suite */}
      <h2 className="mt-14 text-[1.9rem] font-bold tracking-[-0.02em]">{L("12 categories vs Python — 13 December 2026", "12 category বনাম Python — 13 December 2026")}</h2>
      <p className="mt-3 max-w-[82ch] leading-[1.8]">
        {L("An earlier, larger suite: compiled Sydra vs Python, same algorithm, median of 3, outputs verified. Sydra won 12 of 12; geometric-mean ratio 5.82×. Different day and program sizes from the sector table above — read each table on its own method.",
           "আগের বড় suite: compiled Sydra বনাম Python, একই algorithm, median of 3, output যাচাই করা। Sydra 12-এর 12টিতেই জিতেছে; geometric-mean ratio 5.82×। উপরের sector table থেকে দিন ও program size আলাদা — প্রতিটি table নিজের method-এ পড়ুন।")}
      </p>
      <div className="mt-6 grid grid-cols-4 gap-3 max-[900px]:grid-cols-2">
        {[
          { big: "12 / 12", label: L("categories won vs Python", "category-তে Python-এর বিরুদ্ধে জয়") },
          { big: "5.82×", label: L("geometric-mean ratio", "geometric-mean ratio") },
          { big: "3.61 s", label: L("Sydra total median time", "Sydra-র মোট median সময়") },
          { big: "16.42 s", label: L("Python total median time", "Python-এর মোট median সময়") },
        ].map((st, i) => (
          <motion.div key={st.big} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.45, delay: i * 0.08 }} className="rounded-2xl border border-line bg-card p-4 shadow-[0_10px_30px_rgba(76,29,149,.08)]">
            <div className="bg-gradient-to-r from-iris-d to-iris bg-clip-text text-[1.9rem] leading-none font-extrabold text-transparent dark:from-[#bdb4f2] dark:to-iris">{st.big}</div>
            <div className="mt-2 text-[0.88rem] leading-snug text-muted">{st.label}</div>
          </motion.div>
        ))}
      </div>
      {/* Head-to-head category chart, sorted by ratio; bar = log scale */}
      <section className="mt-6 rounded-3xl border border-line bg-card p-6 shadow-[0_14px_36px_rgba(76,29,149,.07)] max-[700px]:p-4">
        <h3 className="text-[1.15rem] font-extrabold">{L("Python head-to-head — how many times faster, per category", "Python মুখোমুখি — প্রতি category-তে কত গুণ দ্রুত")}</h3>
        <p className="mt-1 text-[0.9rem] text-muted">{L("Longer bar = Sydra faster by more (log scale, sorted). Stars use the same formula as above.", "লম্বা bar = Sydra তত বেশি দ্রুত (log scale, সাজানো)। Star উপরের একই formula-তে।")}</p>
        <div className="mt-5 space-y-3">
          {[...TWELVE_2026_12_13].sort((x, y) => y.ratio - x.ratio).map((r) => (
            <div key={r.category} className="grid grid-cols-[170px_minmax(0,1fr)_150px] items-center gap-3 max-[700px]:grid-cols-[118px_minmax(0,1fr)_104px]">
              <span className="text-[0.92rem] font-bold">{r.category}</span>
              <span className="h-5 overflow-hidden rounded-full bg-line/60">
                <motion.span
                  className="block h-full rounded-full bg-gradient-to-r from-[#7c3aed] via-iris to-[#22c55e] shadow-[0_0_12px_rgba(124,58,237,.35)]"
                  initial={{ width: "2%" }}
                  whileInView={{ width: `${Math.max(4, (Math.log10(r.ratio) / Math.log10(64.23)) * 100)}%` }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                />
              </span>
              <span className="text-right whitespace-nowrap">
                <span className="tracking-[0.03em] text-[#f59e0b]">{starText(r.ratio)}</span>{" "}
                <b className="font-mono text-[0.92rem] text-[#047857] dark:text-[#6ee7b7]">{r.ratio.toFixed(2)}×</b>
              </span>
            </div>
          ))}
        </div>
        <p className="mt-4 border-t border-line pt-3 text-[0.9rem] text-muted">
          {L("Weakest here is still a win: dict ops 1.56×. On the newer 26 December sector run, dictionary lookups lose to Python — both results stay on this page.",
             "এখানে সবচেয়ে দুর্বলটাও জয়: dict ops 1.56×। নতুন 26 December sector run-এ dictionary lookup Python-এর কাছে হারে — দুই ফলই এই page-এ আছে।")}
        </p>
      </section>
      <div className="mt-5 overflow-x-auto rounded-3xl border border-line bg-card shadow-[0_14px_36px_rgba(76,29,149,.07)]">
        <table className="w-full min-w-[640px] border-collapse text-left text-[0.95rem]">
          <thead>
            <tr className="border-b border-line bg-[#f5f3ff] dark:bg-[#1e1a30]">
              <th className="px-5 py-3.5 font-extrabold">{L("Category", "Category")}</th>
              <th className="px-4 py-3.5 font-extrabold">Sydra compiled</th>
              <th className="px-4 py-3.5 font-extrabold">Python</th>
              <th className="px-5 py-3.5 font-extrabold">{L("Sydra faster by", "Sydra দ্রুত")}</th>
            </tr>
          </thead>
          <tbody>
            {TWELVE_2026_12_13.map((r, i) => (
              <tr key={r.category} className={`${i % 2 ? "bg-[#faf9ff] dark:bg-[#17142a]" : ""} border-b border-line/60 last:border-0`}>
                <td className="px-5 py-3 font-bold whitespace-nowrap">{r.category}</td>
                <td className="px-4 py-3 font-mono font-extrabold text-[#047857] dark:text-[#6ee7b7]">{fmt(r.sydra)}</td>
                <td className="px-4 py-3 font-mono text-muted">{fmt(r.python)}</td>
                <td className="px-5 py-3 font-mono font-bold">{r.ratio.toFixed(2)}×</td>
              </tr>
            ))}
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
            <li>{L("Familiar powers from Python, JavaScript, Dart, Rust and Go in one language, with null safety and optional packages (sydra add sydrapandas) instead of a heavy core.", "Python, JavaScript, Dart, Rust ও Go-এর পরিচিত শক্তি এক language-এ, null safety সহ, ভারী core-এর বদলে optional package (sydra add sydrapandas)।")}</li>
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
          "sydra compile builds a native executable through LLVM (direct Sydra→LLVM IR for the covered subset; generated C for the rest) — no interpreter loop at run time. Strings are ropes, so appending does not copy the whole string; dictionaries are an open-addressing hash table. That is the whole trick, and its limit is visible above: where Node's JIT or Python's C-implemented dict is better, they win.",
          "sydra compile LLVM দিয়ে native executable বানায় (covered subset-এ direct Sydra→LLVM IR; বাকিতে generated C) — run time-এ interpreter loop নেই। String হলো rope, তাই append-এ পুরো string copy হয় না; dictionary open-addressing hash table। এটাই কৌশল, আর সীমাটাও উপরে দেখা যাচ্ছে: যেখানে Node-এর JIT বা Python-এর C dict ভালো, সেখানেই তারা জেতে।",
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
            "Machine: AMD EPYC 9D25, Linux x86_64 (shared-CPU VM). Python 3.12.3, Node.js v24.22.1, gcc 13.3.0, Sydra 0.1.0. Same algorithm in every language; outputs verified identical; 1 warmup + 5 measured runs; median wall time including process startup. Sources and raw runs live in the repository under benchmarks/sectors/. The 27 December native table (median of 7, local build) and the 13 December 12-category table (median of 3) each state their own date and method above; Rust/Go numbers will be added only when measured on this machine with this method.",
            "Machine: AMD EPYC 9D25, Linux x86_64 (shared-CPU VM)। Python 3.12.3, Node.js v24.22.1, gcc 13.3.0, Sydra 0.1.0। প্রতিটি language-এ একই algorithm; output identical যাচাই করা; 1 warmup + 5 measured run; process startup সহ median wall time। Source ও raw run repository-র benchmarks/sectors/-এ আছে। 27 December native table (median of 7, local build) আর 13 December 12-category table (median of 3) প্রতিটির নিজের তারিখ ও method উপরে বলা আছে; Rust/Go সংখ্যা এই machine-এ এই method-এ মাপা হলেই যোগ হবে।",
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
