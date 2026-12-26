"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { btnGhost, btnGhostHero, btnPrimary, chip, chipOn, codeBlock, wrap } from "@/lib/ui";
import { heroDemos, styleDemos } from "@/lib/data";
import { downloadFor, useVisitorSystem } from "@/lib/os";

const chips: [string, string][] = [
  ["students", "Who passed?"],
  ["cart", "Shop total"],
  ["typed", "Typed + null-safe"],
];
const tabs: [string, string][] = [
  ["python", "🐍 Python style"],
  ["js", "⚡ JavaScript style"],
  ["dart", "🎯 Dart style"],
];


const cardDetails: Record<string, { more: string; points: string[]; link: string; linkLabel: string }> = {
  memorise: { more: "Sydra deliberately keeps the syntax you already know: Python-style comprehensions and indentation-free braces from JavaScript, Dart-style typed declarations when you want them. You choose per variable — var, a type, or nothing — and the language stays one coherent whole underneath.", points: ["Python, JavaScript and Dart styles in one language", "Typed or untyped, decided variable by variable", "Readable from day one — no new ceremony to learn"], link: "/tutorial", linkLabel: "Start the tutorial" },
  null: { more: "A String? can honestly be empty, and Sydra makes you handle that case with ?. and ?? instead of crashing at runtime. The compiler mindset of Dart, kept friendly: safe access, clear defaults, no surprise null errors in front of your users.", points: ["String? declares a value that may be empty", "?. safe access and ?? defaults built in", "Fewer runtime crashes, clearer code"], link: "/docs", linkLabel: "Read the language reference" },
  data: { more: "SydraPandas filters and groups tables, SydraNumPy does array maths, SydraJSON reads and writes data — all shipped in the download and importable with sydra add. Built-in libraries like math, random and statistics need no install at all.", points: ["sydra add pandas — then import pandas as pd", "Built-ins: math, random, time, json, statistics", "Data work in a few readable lines"], link: "/docs", linkLabel: "See libraries in Docs" },
  ship: { more: "While learning, run instantly with the interpreter and REPL. When you are ready to share, compile the same .syd file to a native executable that runs on its own — no Python installation needed on the other machine.", points: ["Instant interpreted runs + interactive REPL", "sydra compile app.syd makes a native program", "Windows installer adds Sydra to your PATH"], link: "/download", linkLabel: "Download Sydra" },
  light: { more: "The core stays small on purpose, so Sydra runs well on modest laptops and edge devices. Heavier tools live in optional packages you add only when needed — your programs stay light and fast to start.", points: ["147 KB source download, small core", "Optional packages instead of a heavy core", "Friendly to modest and edge hardware"], link: "/releases", linkLabel: "See release notes" },
  learn: { more: "Fourteen tutorial chapters walk from your first program to classes, data and packages — every chapter has a Try it yourself button that opens the code in the playground, where autocomplete helps you write Sydra while you learn.", points: ["14 chapters, step by step", "Try-it buttons open real code in the playground", "Autocomplete and syntax colours while you type"], link: "/playground", linkLabel: "Open the playground" },
};

export function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy");
  return (
    <button className="cursor-pointer rounded-[7px] border-0 bg-iris px-3.5 py-[7px] font-bold text-white hover:bg-iris-d"
      onClick={async () => {
        try { await navigator.clipboard.writeText(text); } catch { /* clipboard unavailable */ }
        setLabel("Copied ✓");
        setTimeout(() => setLabel("Copy"), 1500);
      }}
    >{label}</button>
  );
}
export function Cmd({ text }: { text: string }) {
  return <div className="my-2 flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 py-1.5 pr-1.5 pl-3"><span className="font-mono text-lime" aria-hidden="true">$</span><code className="min-w-0 flex-1 overflow-x-auto font-mono text-[0.9rem] whitespace-nowrap text-[#e9e5ff]">{text}</code><CopyButton text={text} /></div>;
}

// Entrance: content starts VISIBLE (opacity .92, small rise) — never a
// blank hero. Motion only polishes; buttons work from first paint.
const rise = (delay: number) => ({
  initial: { opacity: 0.92, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay, ease: "easeOut" as const },
});
const inView = {
  initial: { opacity: 0.95, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5, ease: "easeOut" as const },
};

export default function HomeClient() {
  const [heroKey, setHeroKey] = useState("students");
  const [mergeKey, setMergeKey] = useState("python");
  const [styleKey, setStyleKey] = useState("python");
  const [openCard, setOpenCard] = useState<string | null>(null);
  const [installTab, setInstallTab] = useState("linux");
  const [typed, setTyped] = useState(styleDemos.python.code);
  const [styleOut, setStyleOut] = useState(styleDemos.python.out);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const sys = useVisitorSystem();
  const os = sys?.os ?? null;
  const dl = downloadFor(sys);
  const installTouched = useRef(false);
  useEffect(() => {
    if (!os || installTouched.current) return;
    setInstallTab(os === "windows" ? "windows" : os === "other" || os === "mobile" ? "source" : "linux");
  }, [os]);


  function showStyle(k: string) {
    setStyleKey(k);
    const d = styleDemos[k];
    if (timer.current) clearInterval(timer.current);
    setStyleOut("");
    let i = 0;
    timer.current = setInterval(() => {
      i += 6;
      setTyped(d.code.slice(0, i));
      if (i >= d.code.length) {
        if (timer.current) clearInterval(timer.current);
        setTyped(d.code);
        setStyleOut(d.out);
      }
    }, 12);
  }

  const hero = heroDemos[heroKey];
  return (
    <>
      <div className="hero-bg px-0 pt-[72px] pb-14 text-ink dark:text-[#f4f1ff] max-[1020px]:pt-[52px] max-[1020px]:pb-12"><div className={`${wrap} relative z-[1]`}>
        <div className="grid grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] items-center gap-[clamp(36px,5vw,72px)] max-[1020px]:grid-cols-[minmax(0,1fr)] max-[1020px]:gap-10">
          <div className="min-w-0">
            <motion.span {...rise(0)} className="inline-block rounded-full border border-[#d8e6b0] bg-lime/15 px-3.5 py-1.5 font-mono text-[0.82rem] max-[700px]:text-[0.7rem] max-[700px]:tracking-[0.08em] font-bold tracking-[0.14em] text-[#4c7a06] uppercase dark:border-[#37324f] dark:bg-transparent dark:text-lime">Free · Open source · No Python needed on Linux</motion.span>
            <motion.h1 {...rise(0.08)} className="mt-[0.35em] mb-[0.3em] text-[clamp(2.9rem,5.2vw,4.7rem)] leading-[1.08] font-extrabold tracking-[-0.03em] max-[1020px]:text-[clamp(2.35rem,10vw,3.6rem)]">The language you<br /><span className="text-iris">already almost know.</span></motion.h1>
            <motion.p {...rise(0.16)} className="mb-[30px] max-w-[34rem] text-[1.28rem] text-[#554e70] max-[700px]:text-[1.12rem] dark:text-[#b9b2d4]">Python&apos;s ease, JavaScript&apos;s flow, Dart&apos;s structure — one coherent syntax, from first script to real app.</motion.p>
            <motion.div {...rise(0.24)} className="-ml-1 flex flex-wrap gap-1.5 max-[700px]:[&>*]:flex-1 max-[700px]:[&>*]:text-center">
              <a className={btnPrimary} href={dl.href} {...(dl.download ? { download: true } : {})}>{dl.label}</a>
              <Link className={btnGhostHero} href="/playground">▶ Try in Browser</Link>
              <Link className={btnGhostHero} href="/tutorial">Get Started</Link>
            </motion.div>
            <motion.div {...rise(0.32)} className="mt-[38px] flex flex-wrap gap-x-[38px] gap-y-[18px] text-[0.95rem] text-muted max-[700px]:grid max-[700px]:grid-cols-2 dark:text-fog [&_b]:block [&_b]:text-[1.15rem] [&_b]:text-ink dark:[&_b]:text-white">
              <div><b>147 KB</b>source download</div>
              <div><b>3 styles</b>Python · JS · Dart</div>
              <div><b>14 chapters</b>step-by-step tutorial</div>
              <div><b>2 ways to run</b>interpret or compile</div>
            </motion.div>
          </div>
          <motion.div {...rise(0.2)} className="demo-glow relative min-w-0 max-[1020px]:max-w-[680px]">
            <div className="relative overflow-hidden rounded-[14px] border border-[#37324f] bg-obsidian2 text-left shadow-[0_42px_80px_rgba(20,14,48,.35),0_8px_24px_rgba(20,14,48,.22)] transition-transform duration-300 rotate-[1.1deg] hover:rotate-0 max-[1020px]:rotate-0 motion-reduce:rotate-0 motion-reduce:transition-none">
              <div className="flex items-center gap-3.5 bg-night px-4 py-[11px] font-mono text-[0.85rem] text-fog">
                <span className="inline-flex gap-2" aria-hidden="true"><i className="block h-3 w-3 rounded-full bg-[#ff5f57]" /><i className="block h-3 w-3 rounded-full bg-[#febc2e]" /><i className="block h-3 w-3 rounded-full bg-[#28c840]" /></span>
                <span className="font-bold text-[#e9e5ff]">main.syd</span>
                <span className="ml-auto text-[0.78rem] opacity-85 max-[700px]:hidden">real code · real output</span>
              </div>
              <AnimatePresence mode="wait" initial={false}><motion.pre key={heroKey} initial={{opacity:0.85}} animate={{opacity:1}} exit={{opacity:0.85}} transition={{duration:0.18}} className="m-0 overflow-x-auto bg-transparent px-6 py-[22px] font-mono text-base leading-[1.6] text-[#e9e5ff] max-[700px]:px-4 max-[700px]:py-4 max-[700px]:text-[0.84rem]"><code>{hero.code}</code></motion.pre></AnimatePresence>
              <div className="overflow-x-auto border-t border-[#37324f] bg-night px-5 py-4 font-mono text-[0.95rem] whitespace-pre text-[#e9e5ff] max-[700px]:px-4 max-[700px]:py-3"><span className="mb-1.5 block text-[0.75rem] font-bold tracking-[0.12em] text-lime uppercase">▶ output</span>{hero.out}</div>
            </div>
            <div className="relative mt-4 flex flex-wrap gap-2">
              {chips.map(([k, label]) => (
                <button key={k} className={`${chip} ${heroKey === k ? chipOn : ""}`} onClick={() => setHeroKey(k)}>{label}</button>
              ))}
            </div>
            <p className="relative mt-3.5 text-muted dark:text-fog">A few lines, a clear result — that is the point.{" "}
              <Link className="text-[#4c7a06] dark:text-lime" href={`/playground?code=${encodeURIComponent(hero.code)}`}><strong>Run and edit it yourself →</strong></Link></p>
          </motion.div>
        </div>

      {/* Circles spread in an arc around Sydra (breathing room, not
          clustered); power arrives as distinct glowing light PACKETS with clear
          spacing (not a uniform linear stream), each travelling into Sydra —
          into the growing Sydra orb. */}
      <div className="relative mx-auto mt-16 h-[320px] max-w-[1020px] max-[700px]:mt-12 max-[700px]:h-[280px]"
        aria-label="Python, JavaScript and Dart merge into Sydra">
        <svg className="merge-lines absolute inset-0 h-full w-full" viewBox="0 0 1000 320" aria-hidden="true" preserveAspectRatio="none">
          <defs>
            <radialGradient id="sydra-halo">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="0.35" stopColor="#c4b5fd" stopOpacity="0.55" />
              <stop offset="0.7" stopColor="#b8e62e" stopOpacity="0.22" />
              <stop offset="1" stopColor="#7c6cf0" stopOpacity="0" />
            </radialGradient>
            <linearGradient key="python" id="beam-python" gradientUnits="userSpaceOnUse" x1="130" y1="51" x2="500" y2="186">
              <stop offset="0" stopColor="#d97706" />
              <stop offset="0.55" stopColor="#b45309" />
              <stop offset="0.85" stopColor="#f59e0b" />
              <stop offset="1" stopColor="#92400e" />
            </linearGradient>
            <linearGradient key="js" id="beam-js" gradientUnits="userSpaceOnUse" x1="130" y1="269" x2="500" y2="186">
              <stop offset="0" stopColor="#7c3aed" />
              <stop offset="0.55" stopColor="#6d28d9" />
              <stop offset="0.85" stopColor="#8b5cf6" />
              <stop offset="1" stopColor="#5b21b6" />
            </linearGradient>
            <linearGradient key="dart" id="beam-dart" gradientUnits="userSpaceOnUse" x1="870" y1="51" x2="500" y2="186">
              <stop offset="0" stopColor="#0284c7" />
              <stop offset="0.55" stopColor="#0369a1" />
              <stop offset="0.85" stopColor="#0ea5e9" />
              <stop offset="1" stopColor="#075985" />
            </linearGradient>
          </defs>
          <circle className="sydra-halo" cx="500" cy="186" r="96" fill="url(#sydra-halo)" />
          <g className={`beam ${mergeKey === "python" ? "on" : ""}`}>
            <path className="beam-under" stroke="#92400e" d="M130 51 C300 51 380 186 500 186" />
            <path className="beam-glow" stroke="#fbbf24" d="M130 51 C300 51 380 186 500 186" />
            <path className="beam-body" stroke="url(#beam-python)" d="M130 51 C300 51 380 186 500 186" />
            <path className="beam-core" stroke="#fff7cc" d="M130 51 C300 51 380 186 500 186" />
            <g className="packet" opacity="0">
              <circle r="15" fill="#f59e0b" opacity="0.35" />
              <circle r="8" fill="#f59e0b" />
              <circle r="3.6" fill="#ffffff" />
              <animateMotion dur="2.7s" begin="0.00s" repeatCount="indefinite" path="M130 51 C300 51 380 186 500 186" keyPoints="0;0.45;1" keyTimes="0;0.55;1" calcMode="spline" keySplines="0.4 0 0.6 1;0.55 0 0.85 0.4" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="2.7s" begin="0.00s" repeatCount="indefinite" />
            </g>
            <g className="packet" opacity="0">
              <circle r="15" fill="#f59e0b" opacity="0.35" />
              <circle r="8" fill="#f59e0b" />
              <circle r="3.6" fill="#ffffff" />
              <animateMotion dur="2.7s" begin="0.90s" repeatCount="indefinite" path="M130 51 C300 51 380 186 500 186" keyPoints="0;0.45;1" keyTimes="0;0.55;1" calcMode="spline" keySplines="0.4 0 0.6 1;0.55 0 0.85 0.4" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="2.7s" begin="0.90s" repeatCount="indefinite" />
            </g>
            <g className="packet" opacity="0">
              <circle r="15" fill="#f59e0b" opacity="0.35" />
              <circle r="8" fill="#f59e0b" />
              <circle r="3.6" fill="#ffffff" />
              <animateMotion dur="2.7s" begin="1.80s" repeatCount="indefinite" path="M130 51 C300 51 380 186 500 186" keyPoints="0;0.45;1" keyTimes="0;0.55;1" calcMode="spline" keySplines="0.4 0 0.6 1;0.55 0 0.85 0.4" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="2.7s" begin="1.80s" repeatCount="indefinite" />
            </g>
            <text className="beam-label" x="300" y="42" textAnchor="middle">ease →</text>
          </g>
          <g className={`beam ${mergeKey === "js" ? "on" : ""}`}>
            <path className="beam-under" stroke="#4c1d95" d="M130 269 C300 269 380 186 500 186" />
            <path className="beam-glow" stroke="#a78bfa" d="M130 269 C300 269 380 186 500 186" />
            <path className="beam-body" stroke="url(#beam-js)" d="M130 269 C300 269 380 186 500 186" />
            <path className="beam-core" stroke="#ede9fe" d="M130 269 C300 269 380 186 500 186" />
            <g className="packet" opacity="0">
              <circle r="15" fill="#8b5cf6" opacity="0.35" />
              <circle r="8" fill="#8b5cf6" />
              <circle r="3.6" fill="#ffffff" />
              <animateMotion dur="2.7s" begin="0.30s" repeatCount="indefinite" path="M130 269 C300 269 380 186 500 186" keyPoints="0;0.45;1" keyTimes="0;0.55;1" calcMode="spline" keySplines="0.4 0 0.6 1;0.55 0 0.85 0.4" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="2.7s" begin="0.30s" repeatCount="indefinite" />
            </g>
            <g className="packet" opacity="0">
              <circle r="15" fill="#8b5cf6" opacity="0.35" />
              <circle r="8" fill="#8b5cf6" />
              <circle r="3.6" fill="#ffffff" />
              <animateMotion dur="2.7s" begin="1.20s" repeatCount="indefinite" path="M130 269 C300 269 380 186 500 186" keyPoints="0;0.45;1" keyTimes="0;0.55;1" calcMode="spline" keySplines="0.4 0 0.6 1;0.55 0 0.85 0.4" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="2.7s" begin="1.20s" repeatCount="indefinite" />
            </g>
            <g className="packet" opacity="0">
              <circle r="15" fill="#8b5cf6" opacity="0.35" />
              <circle r="8" fill="#8b5cf6" />
              <circle r="3.6" fill="#ffffff" />
              <animateMotion dur="2.7s" begin="2.10s" repeatCount="indefinite" path="M130 269 C300 269 380 186 500 186" keyPoints="0;0.45;1" keyTimes="0;0.55;1" calcMode="spline" keySplines="0.4 0 0.6 1;0.55 0 0.85 0.4" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="2.7s" begin="2.10s" repeatCount="indefinite" />
            </g>
            <text className="beam-label" x="300" y="278" textAnchor="middle">flow →</text>
          </g>
          <g className={`beam ${mergeKey === "dart" ? "on" : ""}`}>
            <path className="beam-under" stroke="#0c4a6e" d="M870 51 C700 51 620 186 500 186" />
            <path className="beam-glow" stroke="#38bdf8" d="M870 51 C700 51 620 186 500 186" />
            <path className="beam-body" stroke="url(#beam-dart)" d="M870 51 C700 51 620 186 500 186" />
            <path className="beam-core" stroke="#e0f2fe" d="M870 51 C700 51 620 186 500 186" />
            <g className="packet" opacity="0">
              <circle r="15" fill="#0ea5e9" opacity="0.35" />
              <circle r="8" fill="#0ea5e9" />
              <circle r="3.6" fill="#ffffff" />
              <animateMotion dur="2.7s" begin="0.60s" repeatCount="indefinite" path="M870 51 C700 51 620 186 500 186" keyPoints="0;0.45;1" keyTimes="0;0.55;1" calcMode="spline" keySplines="0.4 0 0.6 1;0.55 0 0.85 0.4" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="2.7s" begin="0.60s" repeatCount="indefinite" />
            </g>
            <g className="packet" opacity="0">
              <circle r="15" fill="#0ea5e9" opacity="0.35" />
              <circle r="8" fill="#0ea5e9" />
              <circle r="3.6" fill="#ffffff" />
              <animateMotion dur="2.7s" begin="1.50s" repeatCount="indefinite" path="M870 51 C700 51 620 186 500 186" keyPoints="0;0.45;1" keyTimes="0;0.55;1" calcMode="spline" keySplines="0.4 0 0.6 1;0.55 0 0.85 0.4" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="2.7s" begin="1.50s" repeatCount="indefinite" />
            </g>
            <g className="packet" opacity="0">
              <circle r="15" fill="#0ea5e9" opacity="0.35" />
              <circle r="8" fill="#0ea5e9" />
              <circle r="3.6" fill="#ffffff" />
              <animateMotion dur="2.7s" begin="2.40s" repeatCount="indefinite" path="M870 51 C700 51 620 186 500 186" keyPoints="0;0.45;1" keyTimes="0;0.55;1" calcMode="spline" keySplines="0.4 0 0.6 1;0.55 0 0.85 0.4" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="2.7s" begin="2.40s" repeatCount="indefinite" />
            </g>
            <text className="beam-label" x="700" y="42" textAnchor="middle">← structure</text>
          </g>
        </svg>
        {([["python", "Py", "Python", "left-[13%] top-[16%]", "text-[#211d2e]"],
           ["js", "JS", "JavaScript", "left-[13%] top-[84%]", "text-[#2a1e5c]"],
           ["dart", "Dart", "Dart", "left-[87%] top-[16%]", "text-[#07304a]"]] as const).map(([k, badge, name, pos, fg]) => (
          <div key={k} className={`absolute ${pos} -translate-x-1/2 -translate-y-1/2`}>
            <button type="button"
              className={`orb ${k} flex h-16 w-16 cursor-pointer flex-col items-center justify-center rounded-full border-2 font-sans transition duration-200 hover:scale-110 focus-visible:scale-110 max-[700px]:h-[54px] max-[700px]:w-[54px] ${fg} ${mergeKey === k ? "scale-110 border-white shadow-[0_0_0_3px_#7c6cf0,0_14px_28px_rgba(33,29,46,.25)]" : "border-transparent"}`}
              onMouseEnter={() => setMergeKey(k)} onFocus={() => setMergeKey(k)} onClick={() => setMergeKey(k)}
              aria-pressed={mergeKey === k} title={name}>
              <span className="text-[1.02rem] leading-[1.05] font-black">{badge}</span>
              <small className="text-[0.6rem] font-bold tracking-[0.04em] opacity-75">{name}</small>
            </button>
          </div>
        ))}
        <div className="absolute top-[58%] left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="orb sydra relative flex h-[84px] w-[84px] flex-none flex-col items-center justify-center rounded-full text-white max-[700px]:h-[70px] max-[700px]:w-[70px]" title="Sydra">
            <span className="ripple" aria-hidden="true" />
            <span className="ripple r2" aria-hidden="true" />
            <span className="text-[1.7rem] leading-[1.05] font-black">S</span>
            <small className="text-[0.6rem] font-bold tracking-[0.04em] text-[#d9f99d]">Sydra</small>
          </div>
        </div>
      </div>
      <p className="mx-auto mt-3.5 w-fit max-w-full rounded-full max-[700px]:rounded-2xl bg-white/80 px-5 py-2 text-center text-[0.98rem] font-semibold text-[#37324f] shadow-[0_2px_14px_rgba(33,29,46,.10)] ring-1 ring-[#37324f]/10 dark:bg-white/10 dark:text-[#e9e5ff] dark:ring-white/15" aria-live="polite">
        {mergeKey === "python" && "Python's ease — readable, friendly, quick to write."}
        {mergeKey === "js" && "JavaScript's flow — templates, arrows, familiar braces."}
        {mergeKey === "dart" && "Dart's structure — typed classes and null safety."}
        {" "}<strong>One language: Sydra.</strong>
      </p>
      </div></div>

      <main className={wrap}>
        <motion.section {...inView} className="my-16 max-[700px]:my-11"><h2 className="text-[2.1rem] leading-tight font-bold max-[700px]:text-[1.65rem] tracking-[-0.02em]">Familiar from line one</h2>
          <p className="text-muted">Write Sydra in the style you already think in — same language underneath.</p>
          <div className="demo-glow relative mx-auto mt-8 max-w-[1020px]">
            <div className="relative overflow-hidden rounded-[14px] border border-[#37324f] bg-obsidian2 text-left shadow-[0_42px_80px_rgba(20,14,48,.35),0_8px_24px_rgba(20,14,48,.22)]">
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 bg-night px-4 py-[11px] font-mono text-[0.85rem] text-fog">
                <span className="inline-flex gap-2" aria-hidden="true"><i className="block h-3 w-3 rounded-full bg-[#ff5f57]" /><i className="block h-3 w-3 rounded-full bg-[#febc2e]" /><i className="block h-3 w-3 rounded-full bg-[#28c840]" /></span>
                <span className="font-bold text-[#e9e5ff]">{styleKey}_style.syd</span>
                <span className="text-[0.78rem] opacity-85 max-[700px]:hidden">real code · real output</span>
                <div className="ml-auto flex flex-wrap gap-1 max-[700px]:ml-0" role="tablist" aria-label="Code style">
                  {tabs.map(([k, label]) => (
                    <button key={k} role="tab" aria-selected={styleKey === k} onClick={() => showStyle(k)}
                      className={`cursor-pointer rounded-full border-0 px-3.5 py-1.5 font-sans text-[0.85rem] font-bold transition ${styleKey === k ? "bg-iris text-white" : "bg-transparent text-fog hover:text-white"}`}>{label}</button>
                  ))}
                </div>
              </div>
              <pre className="m-0 min-h-[280px] overflow-x-auto bg-transparent px-6 py-[22px] font-mono text-[0.95rem] leading-[1.6] text-[#e9e5ff] max-[700px]:min-h-0 max-[700px]:px-4 max-[700px]:py-4 max-[700px]:text-[0.82rem]"><code>{typed}</code></pre>
              <div className="overflow-x-auto border-t border-[#37324f] bg-night px-5 py-4 font-mono text-[0.95rem] whitespace-pre text-[#e9e5ff] max-[700px]:px-4 max-[700px]:py-3"><span className="mb-1.5 block text-[0.75rem] font-bold tracking-[0.12em] text-lime uppercase">▶ output</span>{styleOut}</div>
            </div>
          </div>
          <p className="text-muted" style={{ textAlign: "center" }}>Real Sydra code, real output —{" "}
            <Link href={`/playground?code=${encodeURIComponent(styleDemos[styleKey].code)}`}><strong>run and edit it yourself →</strong></Link></p>
        </motion.section>

        <motion.section {...inView} className="my-16 max-[700px]:my-11"><h2 className="text-[2.1rem] leading-tight font-bold max-[700px]:text-[1.65rem] tracking-[-0.02em]">Why would you download it?</h2>
          <p className="text-muted">Each card opens with detail and a tiny real example.</p>
          <div className="my-[30px] grid grid-cols-3 gap-5 max-[1150px]:grid-cols-2 max-[700px]:grid-cols-1 max-[700px]:gap-4">
          {([
            ["memorise","🧠","Nothing new to memorise",<>Already know Python, JavaScript or Dart? You can read Sydra today. Typed or untyped, your choice per variable.</>,
             'int age = 26;\nvar city = "Dhaka";\nscore = 95;\nprint("${city}: ${score}");',"Dhaka: 95"],
            ["null","🛡️","Null safety built in",<><code>String? nickname;</code> — the compiler mindset of Dart, without giving up Python&apos;s ease.</>,
             'String? nickname;\nprint(nickname ?? "no nickname");',"no nickname"],
            ["data","📦","Data work included",<>SydraPandas, SydraNumPy and SydraJSON ship in the download. Filter, group and analyse data in a few lines.</>,
             'var scores = [80, 95, 60, 70];\nvar passed = [s for s in scores if s >= 70];\nprint(passed);',"[80, 95, 70]"],
            ["ship","🚀","Ships as an executable",<>Interpret instantly while learning, or compile <code>.syd</code> to a native program that needs no Python installed.</>,
             "sydra compile app.syd\n./app","a standalone program, no Python needed"],
            ["light","🪶","Light core, edge-friendly",<>The core stays small for modest hardware and edge devices. Heavier tools live in optional packages, not in your way.</>,
             "147 KB  source download\n8.9 MB  Linux executable","small enough for modest hardware"],
            ["learn","📚","Learn by running",<>Every <Link href="/tutorial">tutorial chapter</Link> has a “Try it yourself” button that opens the code in the <Link href="/playground">playground</Link>.</>,
             'print("Hello, Sydra!")',"Hello, Sydra!"],
          ] as const).map(([id, icon, title, body, code, out], idx) => {
            const open = openCard === id;
            return (
            <motion.div key={id} className={`card icard rounded-2xl p-7 max-[700px]:p-5${open ? " open" : ""}`}
              initial={{ opacity: 0.92, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.45, delay: idx * 0.08, ease: "easeOut" }}>
              <button type="button" className="relative z-[1] flex w-full cursor-pointer items-center min-h-11 gap-3.5 border-0 bg-transparent p-0 text-left text-inherit focus-visible:rounded-xl focus-visible:outline-3 focus-visible:outline-iris/60 focus-visible:outline-offset-4" aria-expanded={open}
                aria-controls={`card-${id}`} onClick={() => setOpenCard(open ? null : id)}>
                <span className="cardicon flex-none" aria-hidden="true">{icon}</span>
                <h3 className="relative z-[1] m-0 flex-1 text-[1.05rem] leading-snug font-semibold tracking-[-0.01em]">{title}</h3>
                <span className="cardchev grid h-[30px] w-[30px] flex-none place-items-center rounded-full font-black transition duration-300" aria-hidden="true">+</span>
              </button>
              <p className="relative z-[1] mt-4 text-[0.95rem] leading-relaxed text-muted [&_a]:font-bold [&_a]:text-iris-d dark:[&_a]:text-[#bdb4f2]">{body}</p>
              <AnimatePresence initial={false}>
              {open ? (
                <motion.div key="ex" id={`card-${id}`} className="relative z-[1] mt-4 overflow-hidden"
                  initial={{ height: 0, opacity: 0.9 }} animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0.9 }} transition={{ type: "spring", stiffness: 260, damping: 30 }}>
                  <p className="m-0 text-[0.95rem] leading-relaxed text-muted">{cardDetails[id].more}</p>
                  <ul className="mt-3 mb-0 list-none space-y-1.5 p-0">
                    {cardDetails[id].points.map((pt) => (
                      <li key={pt} className="flex gap-2 text-[0.92rem] font-medium"><span className="font-black text-[var(--accent)]" aria-hidden="true">✓</span>{pt}</li>
                    ))}
                  </ul>
                  <pre className="mt-4 mb-0 overflow-x-auto rounded-xl bg-obsidian px-4 py-3.5 font-mono text-[0.86rem] leading-[1.55] text-[#e9e5ff]"><code>{code}</code></pre>
                  <p className="mx-0.5 mt-2 mb-0 font-mono text-[0.86rem] text-muted"><b className="text-[#4c7a06] dark:text-lime">▶</b> {out}</p>
                  <Link href={cardDetails[id].link} className="mt-3.5 inline-block font-bold text-iris-d no-underline hover:underline dark:text-[#bdb4f2]">{cardDetails[id].linkLabel} →</Link>
                </motion.div>
              ) : <p className="relative z-[1] mt-5 text-[0.88rem] font-semibold text-[var(--accent)]">See example <span aria-hidden="true">→</span></p>}
              </AnimatePresence>
            </motion.div>
            );
          })}
        </div></motion.section>


        <motion.section {...inView} className="my-16 max-[700px]:my-11" id="install"><h2 className="text-[2.1rem] leading-tight font-bold max-[700px]:text-[1.65rem] tracking-[-0.02em]">Install Sydra properly</h2>
          <p className="max-w-[80ch] text-muted">Linux: the standalone executable, no Python setup. Everyone else: the 147 KB source zip (engine, REPL, examples, SydraPandas/NumPy/JSON, Windows build scripts; running from source needs Python 3). Compiled programs need no Python at all.</p>
          {os === "mobile" && (
            <div className="mb-6 max-w-3xl rounded-2xl border border-[#d9d0f2] bg-white/70 px-5 py-4 shadow-[0_10px_30px_rgba(124,108,240,.16)] dark:border-ghostline dark:bg-white/5">
              <p className="m-0 font-bold">📱 You&apos;re on a phone or tablet</p>
              <p className="mt-1.5 mb-3 text-muted">Sydra installs on a computer (Windows, Linux or Mac) — no download needed here. Try it right now in the browser, then install it on your computer later.</p>
              <Link className={btnPrimary} href="/playground">▶ Open the Playground</Link>
            </div>
          )}
          <p>
            <a className={btnPrimary} href="/sydra-linux-x86_64.tar.gz" download>⬇ Linux executable (8.9 MB, no Python needed)</a>
            <a className={btnGhost} href="/sydra-source.zip" download>⬇ Source code .zip (147 KB)</a>
          </p>
          <div className="mt-8 max-w-3xl overflow-hidden rounded-2xl border border-[#37324f] bg-obsidian shadow-[0_30px_60px_rgba(20,14,48,.30)]">
            <div className="flex flex-wrap items-center gap-3 bg-night px-4 py-2.5">
              <span className="inline-flex gap-2" aria-hidden="true"><i className="block h-3 w-3 rounded-full bg-[#ff5f57]" /><i className="block h-3 w-3 rounded-full bg-[#febc2e]" /><i className="block h-3 w-3 rounded-full bg-[#28c840]" /></span>
              <span className="font-mono text-[0.85rem] font-bold text-[#e9e5ff]">{installTab === "windows" ? "PowerShell" : "Terminal"}</span>
              <div className="ml-auto flex flex-wrap gap-1 max-[700px]:ml-0" role="tablist" aria-label="Operating system">
                {([["linux", "🐧 Linux / macOS"], ["windows", "🪟 Windows"], ["source", "📦 Source"]] as const).map(([k, label]) => (
                  <button key={k} role="tab" aria-selected={installTab === k} onClick={() => { installTouched.current = true; setInstallTab(k); }}
                    className={`cursor-pointer rounded-full border-0 px-3.5 py-1.5 text-[0.85rem] font-bold transition ${installTab === k ? "bg-iris text-white" : "bg-transparent text-fog hover:text-white"}`}>{label}</button>
                ))}
              </div>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={installTab} initial={{ opacity: 0.85, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0.85, y: -6 }}
                transition={{ duration: 0.2 }} className="px-5 py-4 text-[#cfc9e8] [&_code]:text-lime">
                {installTab === "linux" && <>
                  <p className="mt-0"><strong className="text-white">One line</strong> — copy, paste in a terminal, press Enter. Downloads automatically, verifies the checksum, installs. Linux gets the standalone executable (no Python); macOS gets the source install (Python 3 required, untested on a real Mac).</p>
                  <Cmd text="curl -fsSL https://sydra-lang.vercel.app/install.sh | sh" />
                  <p>Then open a <strong className="text-white">new</strong> terminal and verify, like Python:</p>
                  <Cmd text="sydra --version" />
                  <Cmd text="sydra run examples/hello.syd" />
                  <Cmd text="sydra repl" />
                  <p className="mb-0 text-[0.92rem] text-fog">Prefer the file yourself? <code>tar -xzf sydra-linux-x86_64.tar.gz &amp;&amp; cd sydra-linux-x86_64 &amp;&amp; ./install.sh</code> — installs to <code>~/.local/bin</code> (<code>--system</code> for <code>/usr/local/bin</code>). 64-bit Linux, glibc 2.39+.</p>
                </>}
                {installTab === "windows" && <>
                  <p className="mt-0"><strong className="text-white">One line</strong> — paste in PowerShell, press Enter. It downloads <code>SydraSetup.exe</code> and runs the installer, which adds <code>sydra</code> to PATH automatically. No Python needed:</p>
                  <Cmd text="irm https://sydra-lang.vercel.app/install.ps1 | iex" />
                  <p>Or download the installer yourself: <a className="font-bold text-lime underline" href="https://github.com/researchersajid/sydra/releases/latest/download/SydraSetup.exe">⬇ SydraSetup.exe</a> — then open a <strong className="text-white">new</strong> CMD or PowerShell and verify:</p>
                  <Cmd text="sydra --version" />
                  <Cmd text="sydra repl" />
                  <p className="mb-0 text-[0.92rem] text-fog">Honest status: the Windows installer is built on a Windows machine by GitHub Actions (a .exe cannot be built on Linux); the one-line command and download work once the first release is published. Until then, unzip <code>sydra-source.zip</code> and run <code>{"sydra.bat run examples\\hello.syd"}</code> (Python 3 required from source).</p>
                </>}
                {installTab === "source" && <>
                  <p className="mt-0">Plain text, 581 KB across 36 files. Needs <strong className="text-white">Python 3</strong> to run from source:</p>
                  <Cmd text="unzip sydra-source.zip && cd sydra" />
                  <Cmd text="./install.sh" />
                  <Cmd text="sydra --version" />
                  <Cmd text="sydra run examples/hello.syd" />
                  <p className="mb-0 text-[0.92rem] text-fog">The REPL tries code line by line. Compile a standalone executable with <code>sydra compile app.syd</code> (Windows: <code>sydra.bat compile app.syd</code>) — the result needs no Python.</p>
                </>}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.section>

        <motion.section {...inView} className="my-16 max-[700px]:my-11"><h2 className="text-[2.1rem] leading-tight font-bold max-[700px]:text-[1.65rem] tracking-[-0.02em]">Honest limits</h2>
          <p>Sydra is young, and this page will not oversell it: interpreted Sydra is not faster than Python today, multiple inheritance does not work yet, <code>async</code> runs synchronously, macOS is untested on a real Mac, the package registry is young (three packages so far — try <code>sydra add pandas</code> — no version pinning or publishing by others yet), and there is no debugger yet. Full list in the <Link href="/docs#limits">documentation</Link>.</p></motion.section>

        <motion.section {...inView} className="my-16 max-[700px]:my-11 rounded-3xl border border-line bg-card px-6 py-12 text-center text-ink shadow-[0_1px_2px_rgba(33,29,46,.05),0_16px_40px_rgba(33,29,46,.07)] max-[700px]:px-4 max-[700px]:py-9 max-[700px]:[&>a]:block dark:shadow-[0_1px_2px_rgba(0,0,0,.3),0_18px_44px_rgba(0,0,0,.35)]"><h2 className="text-[2.1rem] leading-tight font-bold max-[700px]:text-[1.65rem] tracking-[-0.02em]">Curious what is inside?</h2>
          <p className="mx-auto max-w-xl text-muted">Install it in a minute, or open the playground, change a number, press Run. That is the fastest way to judge a language.</p>
          <a className={btnPrimary} href={dl.href} {...(dl.download ? { download: true } : {})}>{dl.label}</a>
          <Link className={btnGhost} href="/playground">▶ Open the Playground</Link>
          <Link className={btnGhost} href="/tutorial">Read the Tutorial</Link>
        </motion.section>
      </main>
    </>
  );
}
