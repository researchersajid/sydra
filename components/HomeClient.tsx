"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { btnGhost, btnGhostHero, btnPrimary, chip, chipOn, codeBlock, wrap } from "@/lib/ui";
import { frameworks, heroDemos, styleDemos } from "@/lib/data";
import { downloadFor, useVisitorSystem } from "@/lib/os";
import { chrome, useLang } from "@/lib/i18n";

const chips: [string, string, string][] = [
  ["students", "Who passed?", "কে পাস করল?"],
  ["cart", "Shop total", "দোকানের হিসাব"],
  ["typed", "Typed + null-safe", "Typed + null-safe"],
];
// Language logos as inline SVG (brand colours) — no CDN, so they can never
// render as broken images. Sydra uses its own S mark.
const tabs: [string, string, string][] = [
  ["native", "Sydra native", "Sydra native"],
  ["python", "Python", "Python"],
  ["js", "JavaScript", "JavaScript"],
  ["dart", "Dart", "Dart"],
  ["rust", "Rust", "Rust"],
  ["go", "Go", "Go"],
];

function LangIcon({ k }: { k: string }) {
  const common = {
    className: "styletab-icon",
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    "aria-hidden": true,
    focusable: false,
  } as const;
  if (k === "python") return (
    <svg {...common}><path fill="#3776AB" d="M12 2.5c-3 0-5 1.3-5 3.7v2.6h5v1H6.4C4.5 9.8 3 11.5 3 14c0 2.5 1.2 4.2 3.1 4.2h1.6v-3c0-2.3 1.9-4.1 4.2-4.1h4.2c1.9 0 3.4-1.5 3.4-3.4V6.2c0-2.4-2-3.7-5-3.7H12Zm-2.6 2.2a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z"/><path fill="#FFD43B" d="M12 21.5c3 0 5-1.3 5-3.7v-2.6h-5v-1h5.6c1.9 0 3.4-1.7 3.4-4.2 0-2.5-1.2-4.2-3.1-4.2h-1.6v3c0 2.3-1.9 4.1-4.2 4.1H7.9c-1.9 0-3.4 1.5-3.4 3.4v1.5c0 2.4 2 3.7 5 3.7H12Zm2.6-2.2a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Z"/></svg>
  );
  if (k === "js") return (
    <svg {...common}><rect width="24" height="24" fill="#F7DF1E"/><text x="22.4" y="22.2" textAnchor="end" fontFamily="Arial, Helvetica, sans-serif" fontSize="11" fontWeight="700" fill="#000">JS</text></svg>
  );
  if (k === "dart") return (
    <svg {...common}><path fill="#02569B" d="M2.8 2.8h7.1l11.3 11.3-7.1 7.1H2.8z"/><path fill="#0175C2" d="M2.8 2.8 14.1 14.1l-4.2 4.2H2.8z"/><path fill="#13B9FD" d="m9.9 9.9 4.2 4.2-7.1 7.1H2.8z"/><path fill="#fff" d="m6.3 6.3 4.3 4.3-4.3 4.3z" opacity=".92"/></svg>
  );
  if (k === "rust") return (
    <svg {...common}><g fill="#000" stroke="#DEA584" strokeWidth=".7"><circle cx="12" cy="12" r="6.4"/><path d="M11 1.8h2l.7 3.1h-3.4zM11 19.1h2l.7 3.1h-3.4zM1.8 11h3.1v2H1.8zM19.1 11h3.1v2h-3.1zM4.6 5.9l1.4-1.4 2.2 2.2-1.4 1.4zM15.8 15.8l1.4-1.4 2.2 2.2-1.4 1.4zM19.4 5.9 18 4.5l-2.2 2.2 1.4 1.4zM8.2 15.8l-1.4-1.4-2.2 2.2L6 18z"/></g><text x="12" y="16" textAnchor="middle" fontFamily="Georgia, serif" fontSize="10" fontWeight="700" fill="#fff">R</text></svg>
  );
  if (k === "go") return (
    <svg {...common} viewBox="0 0 32 24"><g stroke="#00ADD8" strokeWidth="1.7" strokeLinecap="round"><path d="M1 8h7M3.5 12h7M1 16h7"/></g><text x="31" y="17.5" textAnchor="end" fontFamily="Arial, Helvetica, sans-serif" fontSize="15" fontStyle="italic" fontWeight="700" letterSpacing="-1.5" fill="#00ADD8">Go</text></svg>
  );
  return (
    <svg {...common}><rect width="24" height="24" rx="5.5" fill="#6d28d9"/><text x="11.5" y="17" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize="14" fontWeight="700" fill="#fff">S</text><circle cx="18.6" cy="5.4" r="2" fill="#a3e635"/></svg>
  );
}



// Original stroke icons for the Why-download mosaic (no emoji faces).
function WhyIcon({ k }: { k: string }) {
  const c = { width: 26, height: 26, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
  if (k === "null") return <svg {...c}><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>;
  if (k === "data") return <svg {...c}><ellipse cx="12" cy="5.5" rx="7" ry="2.8"/><path d="M5 5.5v6c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8v-6"/><path d="M5 11.5v6c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8v-6"/></svg>;
  if (k === "ship") return <svg {...c}><path d="M5 15c-1.5 1.2-2 4-2 6 2 0 4.8-.5 6-2"/><path d="M14 4c3-1.6 6-1.7 7-1.7 0 1-.1 4-1.7 7L13 15.6a2.1 2.1 0 0 1-3-3z"/><circle cx="15" cy="9" r="1.8"/></svg>;
  if (k === "light") return <svg {...c}><path d="M20 4c-6 0-12 3-14.5 9.5C4.4 16.6 4 20 4 20s3.4-.4 6.5-1.5C17 16 20 10 20 4z"/><path d="M4 20C7 14 11 10 17 7"/></svg>;
  if (k === "learn") return <svg {...c}><circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z"/></svg>;
  return <svg {...c}><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="3.2"/></svg>;
}

// Stroke icons for the framework showcase (no emoji).
function FwIcon({ k }: { k: string }) {
  const c = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
  if (k === "sydraweb") return <svg {...c}><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/></svg>;
  if (k === "sydracli") return <svg {...c}><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M7 9.5l3 2.5-3 2.5M12.5 15H17"/></svg>;
  if (k === "sydravalidate") return <svg {...c}><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="M8.8 12.2l2.2 2.2 4.2-4.4"/></svg>;
  if (k === "sydracache") return <svg {...c}><path d="M13 2.5 4.5 13.5H11L9.8 21.5 18.5 10H12z"/></svg>;
  return <svg {...c}><ellipse cx="12" cy="5.5" rx="7" ry="2.8"/><path d="M5 5.5v6c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8v-6"/><path d="M5 11.5v6c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8v-6"/></svg>;
}
const fwAccents: Record<string, [string, string]> = {
  sydradb: ["#7c3aed", "#38bdf8"], sydraweb: ["#0284c7", "#2dd4bf"],
  sydracli: ["#d97706", "#e11d63"], sydravalidate: ["#65a30d", "#14b8a6"],
  sydracache: ["#db2777", "#f59e0b"],
};
const fwRoles: Record<string, [string, string]> = {
  sydradb: ["Store & search data", "তথ্য রাখা ও খোঁজা"],
  sydraweb: ["Websites & APIs", "Website ও API"],
  sydracli: ["Command-line tools", "Command tool"],
  sydravalidate: ["Check form/API data", "Form/API data যাচাই"],
  sydracache: ["Fast memory", "দ্রুত memory"],
};

type CardDetail = { more: string; points: string[]; link: string; linkLabel: string };
const cardDetails: Record<string, CardDetail> = {
  memorise: { more: "Sydra has its own native style — short human words, a plain class, match — taught first, and it is the default. Coming from Python, JavaScript, Dart, Rust or Go, your familiar style works too: comprehensions, braces and arrows, typed declarations, Ok/Err visible errors, spawn/Channel teamwork. One coherent language underneath, whichever way you write it.", points: ["Sydra native style first — the default identity", "Python · JavaScript · Dart · Rust · Go styles all run", "Typed or untyped, decided variable by variable", "Readable from day one — no new ceremony to learn"], link: "/tutorial", linkLabel: "Start the tutorial" },
  null: { more: "A String? can honestly be empty, and Sydra makes you handle that case with ?. and ?? instead of crashing at runtime. The compiler mindset of Dart, kept friendly: safe access, clear defaults, no surprise null errors in front of your users.", points: ["String? declares a value that may be empty", "?. safe access and ?? defaults built in", "Fewer runtime crashes, clearer code"], link: "/docs", linkLabel: "Read the language reference" },
  data: { more: "SydraPandas filters and groups tables, SydraNumPy does array maths, SydraJSON reads and writes data — all shipped in the download and importable with sydra add. Built-in libraries like math, random and statistics need no install at all.", points: ["sydra add sydrapandas — then import sydrapandas as pd", "Built-ins: math, random, time, json, statistics", "Data work in a few readable lines"], link: "/docs", linkLabel: "See libraries in Docs" },
  ship: { more: "While learning, run instantly with the interpreter and REPL. When you are ready to share, compile the same .syd file to a native executable that runs on its own — no Python installation needed on the other machine.", points: ["Instant interpreted runs + interactive REPL", "sydra compile app.syd makes a native program", "Windows installer adds Sydra to your PATH"], link: "/download", linkLabel: "Download Sydra" },
  light: { more: "The core stays small on purpose, so Sydra runs well on modest laptops and edge devices. Heavier tools live in optional packages you add only when needed — your programs stay light and fast to start.", points: ["258 KB source download, small core", "Optional packages instead of a heavy core", "Friendly to modest and edge hardware"], link: "/releases", linkLabel: "See release notes" },
  learn: { more: "Nineteen tutorial chapters walk from your first program to classes, data and packages — every chapter has a Try it yourself button that opens the code in the playground, where autocomplete helps you write Sydra while you learn.", points: ["19 chapters, step by step", "Try-it buttons open real code in the playground", "Autocomplete and syntax colours while you type"], link: "/playground", linkLabel: "Open the playground" },
};

const cardDetailsBn: Record<string, CardDetail> = {
  memorise: { more: "Sydra-র নিজের native style আছে — ছোট human word, plain class, match — সেটাই প্রথমে শেখানো হয়, সেটাই default। Python, JavaScript, Dart, Rust বা Go থেকে এলেও আপনার চেনা style চলবে: comprehension, braces ও arrow, typed declaration, Ok/Err দিয়ে চোখে-দেখা error, spawn/Channel teamwork। যেভাবেই লিখুন, ভেতরে ভাষাটা একটাই।", points: ["Sydra native style প্রথমে — default পরিচয়", "Python · JavaScript · Dart · Rust · Go — সব style চলে", "Typed বা untyped — variable অনুযায়ী আপনার পছন্দ", "প্রথম দিন থেকেই পড়া যায়, নতুন নিয়ম মুখস্থ নয়"], link: "/tutorial", linkLabel: "টিউটোরিয়াল শুরু করুন" },
  null: { more: "String? সত্যিকার অর্থেই খালি থাকতে পারে, আর Sydra ?. ও ?? দিয়ে সেই case সামলাতে বাধ্য করে — runtime-এ crash নয়। Dart-এর compiler-মনোভাব, বন্ধুসুলভভাবে: নিরাপদ access, পরিষ্কার default, ব্যবহারকারীর সামনে হঠাৎ null error নয়।", points: ["String? মানে মান খালি থাকতে পারে", "?. নিরাপদ access ও ?? default বিল্ট-ইন", "কম runtime crash, পরিষ্কার code"], link: "/docs", linkLabel: "ভাষার reference পড়ুন" },
  data: { more: "SydraPandas table filter ও group করে, SydraNumPy array-র হিসাব করে, SydraJSON data পড়ে ও লেখে — সবই download-এর সঙ্গে আসে, sydra add দিয়ে import করা যায়। math, random, statistics-এর মতো বিল্ট-ইন library-র জন্য install-ই লাগে না।", points: ["sydra add sydrapandas — তারপর import sydrapandas as pd", "বিল্ট-ইন: math, random, time, json, statistics", "কয়েক লাইনেই data-র কাজ"], link: "/docs", linkLabel: "Docs-এ library দেখুন" },
  ship: { more: "শেখার সময় interpreter ও REPL দিয়ে সঙ্গে সঙ্গে চালান। শেয়ার করার সময় হলে একই .syd file compile করে native executable বানান — অন্য machine-এ Python install থাকা লাগবে না।", points: ["সঙ্গে সঙ্গে interpreted run + interactive REPL", "sydra compile app.syd — native program তৈরি", "Windows installer PATH-এ Sydra যোগ করে"], link: "/download", linkLabel: "Sydra ডাউনলোড করুন" },
  light: { more: "Core ইচ্ছে করেই ছোট রাখা, তাই সাধারণ laptop ও edge device-এও Sydra ভালো চলে। ভারী tool থাকে optional package-এ — দরকার হলেই যোগ করবেন, program হালকা ও দ্রুত শুরু হয়।", points: ["258 KB source download, ছোট core", "ভারী core-এর বদলে optional package", "সাধারণ ও edge hardware-এর জন্য বন্ধুসুলভ"], link: "/releases", linkLabel: "Release notes দেখুন" },
  learn: { more: "উনিশটি tutorial chapter প্রথম program থেকে class, data ও package পর্যন্ত নিয়ে যায় — প্রতিটি chapter-এ Try it yourself button code-টা playground-এ খোলে, যেখানে autocomplete শেখার সময়ই Sydra লিখতে সাহায্য করে।", points: ["19টি chapter, ধাপে ধাপে", "Try-it button আসল code playground-এ খোলে", "লেখার সময় autocomplete ও syntax রং"], link: "/playground", linkLabel: "প্লেগ্রাউন্ড খুলুন" },
};

export function CopyButton({ text }: { text: string }) {
  const t = chrome[useLang().lang];
  const [copied, setCopied] = useState(false);
  const label = copied ? t.copied : t.copy;
  return (
    <button className="cursor-pointer rounded-[7px] border-0 bg-iris px-3.5 py-[7px] font-bold text-white hover:bg-iris-d"
      onClick={async () => {
        try { await navigator.clipboard.writeText(text); } catch { /* clipboard unavailable */ }
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >{label}</button>
  );
}
export function Cmd({ text }: { text: string }) {
  return <div className="my-2.5 flex items-center gap-2.5 rounded-xl border border-white/12 bg-white/6 py-2.5 pr-2 pl-4 max-[700px]:pl-3"><span className="font-mono text-lime" aria-hidden="true">$</span><code className="min-w-0 flex-1 overflow-x-auto font-mono text-[1rem] whitespace-nowrap max-[700px]:text-[0.88rem] text-[#e9e5ff]">{text}</code><CopyButton text={text} /></div>;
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
  const { lang } = useLang();
  const bn = lang === "bn";
  const L = (en: string, bnText: string) => (bn ? bnText : en);
  const [heroKey, setHeroKey] = useState("students");
  const [mergeKey, setMergeKey] = useState("python");
  const [styleKey, setStyleKey] = useState("native");
  const [openCard, setOpenCard] = useState<string | null>("memorise");
  const reduceMotion = useReducedMotion();
  const [openFw, setOpenFw] = useState<string>("sydradb");
  const [installTab, setInstallTab] = useState("linux");
  const [typed, setTyped] = useState(styleDemos.native.code);
  const [styleOut, setStyleOut] = useState(styleDemos.native.out);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const sys = useVisitorSystem();
  const os = sys?.os ?? null;
  const dl = downloadFor(sys, lang);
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


  const cardTextBn: Record<string, { title: string; body: React.ReactNode }> = {
    memorise: { title: "নতুন কিছু মুখস্থ নয়", body: <>Python, JavaScript, Dart, Rust বা Go — যেকোনো একটা জানলেই আজই Sydra পড়তে পারবেন। Typed বা untyped — প্রতিটি variable-এ আপনার পছন্দ।</> },
    null: { title: "বিল্ট-ইন null safety", body: <><code>String? nickname;</code> — Dart-এর compiler-মনোভাব, Python-এর সহজতা না হারিয়ে।</> },
    data: { title: "Data-র কাজ সঙ্গেই আছে", body: <>SydraPandas, SydraNumPy ও SydraJSON download-এর সঙ্গেই আসে। কয়েক লাইনে data filter, group ও analyse করুন।</> },
    ship: { title: "Executable হিসেবে ship হয়", body: <>শেখার সময় সঙ্গে সঙ্গে interpret করুন, অথবা <code>.syd</code> compile করে native program বানান — Python install লাগবে না।</> },
    light: { title: "হালকা core, edge-বান্ধব", body: <>Core ছোট, তাই সাধারণ hardware ও edge device-এ ভালো চলে। ভারী tool optional package-এ থাকে, পথে বাধা হয় না।</> },
    learn: { title: "চালিয়েই শিখুন", body: <>প্রতিটি <Link href="/tutorial">tutorial chapter</Link>-এ “নিজে চেষ্টা করুন” button code-টা <Link href="/playground">playground</Link>-এ খোলে।</> },
  };
  const hero = heroDemos[heroKey];
  return (
    <>
      <div className="hero-bg px-0 pt-[72px] pb-14 text-ink dark:text-[#f4f1ff] max-[1020px]:pt-[52px] max-[1020px]:pb-12"><div className={`${wrap} relative z-[1]`}>
        <div className="grid grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] items-center gap-[clamp(36px,5vw,72px)] max-[1020px]:grid-cols-[minmax(0,1fr)] max-[1020px]:gap-10">
          <div className="min-w-0">
            <motion.span {...rise(0)} className="inline-block rounded-full border border-[#d8e6b0] bg-lime/15 px-3.5 py-1.5 font-mono text-[0.82rem] max-[700px]:text-[0.7rem] max-[700px]:tracking-[0.08em] font-bold tracking-[0.14em] text-[#4c7a06] uppercase dark:border-[#37324f] dark:bg-transparent dark:text-lime">{L("Free · Open source · No Python needed on Linux", "ফ্রি · ওপেন সোর্স · Linux-এ Python লাগবে না")}</motion.span>
            <motion.h1 {...rise(0.08)} className="mt-[0.35em] mb-[0.3em] text-[clamp(2.9rem,5.2vw,4.7rem)] leading-[1.08] font-extrabold tracking-[-0.03em] max-[1020px]:text-[clamp(2.35rem,10vw,3.6rem)]">{bn ? <>যে ভাষাটা আপনি<br /><span className="text-iris">প্রায় জানেনই।</span></> : <>The language you<br /><span className="text-iris">already almost know.</span></>}</motion.h1>
            <motion.p {...rise(0.16)} className="mb-[30px] max-w-[34rem] text-[1.28rem] text-[#554e70] max-[700px]:text-[1.12rem] dark:text-[#b9b2d4]">{L("Python's ease, JavaScript's flow, Dart's structure, Rust's safety, Go's teamwork — five powers, one short human-level language.", "Python-এর সহজতা, JavaScript-এর flow, Dart-এর structure, Rust-এর safety, Go-এর teamwork — পাঁচ শক্তি, একটাই ছোট human-level ভাষা।")}</motion.p>
            <motion.div {...rise(0.24)} className="-ml-1 flex flex-wrap gap-1.5 max-[700px]:[&>*]:flex-1 max-[700px]:[&>*]:text-center">
              <a className={btnPrimary} href={dl.href} {...(dl.download ? { download: true } : {})}>{dl.label}</a>
              <Link className={btnGhostHero} href="/playground">{L("▶ Try in Browser", "▶ ব্রাউজারে চালিয়ে দেখুন")}</Link>
              <Link className={btnGhostHero} href="/tutorial">{L("Get Started", "শুরু করুন")}</Link>
            </motion.div>
            <motion.div {...rise(0.32)} className="mt-[38px] flex flex-wrap gap-x-[38px] gap-y-[18px] text-[0.95rem] text-muted max-[700px]:grid max-[700px]:grid-cols-2 dark:text-fog [&_b]:block [&_b]:text-[1.15rem] [&_b]:text-ink dark:[&_b]:text-white">
              <div><b>258 KB</b>{L("source download", "source download")}</div>
              <div><b>{L("5 powers", "৫ শক্তি")}</b>Python · JS · Dart · Rust · Go</div>
              <div><b>{L("41 chapters", "৪১ chapter")}</b>{L("complete book · 136 pages", "সম্পূর্ণ বই · ১৩৬ পেজ")}</div>
              <div><b>{L("2 ways to run", "২ভাবে চালানো যায়")}</b>{L("interpret or compile", "interpret বা compile")}</div>
            </motion.div>
          </div>
          <motion.div {...rise(0.2)} className="demo-glow relative -mt-10 min-w-0 max-[1020px]:mt-0 max-[1020px]:max-w-[680px]">
            <div className="relative overflow-hidden rounded-[14px] border border-[#37324f] bg-obsidian2 text-left shadow-[0_42px_80px_rgba(20,14,48,.35),0_8px_24px_rgba(20,14,48,.22)] transition-transform duration-300 rotate-[1.1deg] hover:rotate-0 max-[1020px]:rotate-0 motion-reduce:rotate-0 motion-reduce:transition-none">
              <div className="flex items-center gap-3.5 bg-night px-4 py-[11px] font-mono text-[0.85rem] text-fog">
                <span className="inline-flex gap-2" aria-hidden="true"><i className="block h-3 w-3 rounded-full bg-[#ff5f57]" /><i className="block h-3 w-3 rounded-full bg-[#febc2e]" /><i className="block h-3 w-3 rounded-full bg-[#28c840]" /></span>
                <span className="font-bold text-[#e9e5ff]">main.syd</span>
                <span className="ml-auto text-[0.78rem] opacity-85 max-[700px]:hidden">{L("real code · real output", "আসল code · আসল output")}</span>
              </div>
              <AnimatePresence mode="wait" initial={false}><motion.pre key={heroKey} initial={{opacity:0.85}} animate={{opacity:1}} exit={{opacity:0.85}} transition={{duration:0.18}} className="m-0 overflow-x-auto bg-transparent px-6 py-[22px] font-mono text-base leading-[1.6] text-[#e9e5ff] max-[700px]:px-4 max-[700px]:py-4 max-[700px]:text-[0.84rem]"><code>{hero.code}</code></motion.pre></AnimatePresence>
              <div className="overflow-x-auto border-t border-[#37324f] bg-night px-5 py-4 font-mono text-[0.95rem] whitespace-pre text-[#e9e5ff] max-[700px]:px-4 max-[700px]:py-3"><span className="mb-1.5 block text-[0.75rem] font-bold tracking-[0.12em] text-lime uppercase">▶ {L("output", "output")}</span>{hero.out}</div>
            </div>
            <div className="relative mt-4 flex flex-wrap gap-2">
              {chips.map(([k, label, labelBn]) => (
                <button key={k} className={`${chip} ${heroKey === k ? chipOn : ""}`} onClick={() => setHeroKey(k)}>{bn ? labelBn : label}</button>
              ))}
            </div>
            <p className="relative mt-3.5 text-muted dark:text-fog">{L("A few lines, a clear result — that is the point.", "কয়েক লাইন, পরিষ্কার ফলাফল — এটাই আসল কথা।")}{" "}
              <Link className="text-[#4c7a06] dark:text-lime" href={`/playground?code=${encodeURIComponent(hero.code)}`}><strong>{L("Run and edit it yourself →", "নিজে চালিয়ে ও বদলে দেখুন →")}</strong></Link></p>
          </motion.div>
        </div>

      {/* Circles spread in an arc around Sydra; power flows as a seamless
          continuous linear current of light (gradient sweep inside each
          beam, no dots or balls) into the growing Sydra orb. */}
      <div className="relative mx-auto mt-16 h-[320px] max-w-[1020px] max-[700px]:mt-12 max-[700px]:h-[280px]"
        aria-label={L("Python, JavaScript, Dart, Rust and Go merge into Sydra", "Python, JavaScript, Dart, Rust ও Go মিলে Sydra")}>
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
            {/* Seamless current: repeating gradient sweeps inside each beam.
                Translating by exactly one gradient period = no visible seam,
                start or end - light just keeps flowing into Sydra. */}
            <linearGradient id="flow-python" gradientUnits="userSpaceOnUse" x1="130" y1="51" x2="500" y2="186" spreadMethod="repeat">
              <stop offset="0" stopColor="#f59e0b" stopOpacity="0" />
              <stop offset="0.3" stopColor="#fbbf24" stopOpacity="0.65" />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="0.7" stopColor="#fbbf24" stopOpacity="0.65" />
              <stop offset="1" stopColor="#f59e0b" stopOpacity="0" />
              <animateTransform attributeName="gradientTransform" type="translate" values="-370 -135;0 0" dur="2.6s" repeatCount="indefinite" />
            </linearGradient>
            <linearGradient id="flow-js" gradientUnits="userSpaceOnUse" x1="130" y1="269" x2="500" y2="186" spreadMethod="repeat">
              <stop offset="0" stopColor="#8b5cf6" stopOpacity="0" />
              <stop offset="0.3" stopColor="#a78bfa" stopOpacity="0.65" />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="0.7" stopColor="#a78bfa" stopOpacity="0.65" />
              <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
              <animateTransform attributeName="gradientTransform" type="translate" values="-370 83;0 0" dur="2.6s" begin="-0.9s" repeatCount="indefinite" />
            </linearGradient>
            <linearGradient id="flow-dart" gradientUnits="userSpaceOnUse" x1="870" y1="51" x2="500" y2="186" spreadMethod="repeat">
              <stop offset="0" stopColor="#0ea5e9" stopOpacity="0" />
              <stop offset="0.3" stopColor="#38bdf8" stopOpacity="0.65" />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="0.7" stopColor="#38bdf8" stopOpacity="0.65" />
              <stop offset="1" stopColor="#0ea5e9" stopOpacity="0" />
              <animateTransform attributeName="gradientTransform" type="translate" values="370 -135;0 0" dur="2.6s" begin="-1.7s" repeatCount="indefinite" />
            </linearGradient>
            <linearGradient id="beam-rust" gradientUnits="userSpaceOnUse" x1="870" y1="269" x2="500" y2="186">
              <stop offset="0" stopColor="#c2410c" /><stop offset="0.55" stopColor="#9a3412" /><stop offset="0.85" stopColor="#f97316" /><stop offset="1" stopColor="#7c2d12" />
            </linearGradient>
            <linearGradient id="beam-go" gradientUnits="userSpaceOnUse" x1="630" y1="35" x2="500" y2="186">
              <stop offset="0" stopColor="#0d9488" /><stop offset="0.55" stopColor="#0f766e" /><stop offset="0.85" stopColor="#2dd4bf" /><stop offset="1" stopColor="#134e4a" />
            </linearGradient>
            <linearGradient id="flow-rust" gradientUnits="userSpaceOnUse" x1="870" y1="269" x2="500" y2="186" spreadMethod="repeat">
              <stop offset="0" stopColor="#f97316" stopOpacity="0" /><stop offset="0.3" stopColor="#fdba74" stopOpacity="0.65" /><stop offset="0.5" stopColor="#ffffff" stopOpacity="1" /><stop offset="0.7" stopColor="#fdba74" stopOpacity="0.65" /><stop offset="1" stopColor="#f97316" stopOpacity="0" />
              <animateTransform attributeName="gradientTransform" type="translate" values="370 83;0 0" dur="2.6s" begin="-0.4s" repeatCount="indefinite" />
            </linearGradient>
            <linearGradient id="flow-go" gradientUnits="userSpaceOnUse" x1="630" y1="35" x2="500" y2="186" spreadMethod="repeat">
              <stop offset="0" stopColor="#2dd4bf" stopOpacity="0" /><stop offset="0.3" stopColor="#5eead4" stopOpacity="0.65" /><stop offset="0.5" stopColor="#ffffff" stopOpacity="1" /><stop offset="0.7" stopColor="#5eead4" stopOpacity="0.65" /><stop offset="1" stopColor="#2dd4bf" stopOpacity="0" />
              <animateTransform attributeName="gradientTransform" type="translate" values="130 -151;0 0" dur="2.6s" begin="-1.3s" repeatCount="indefinite" />
            </linearGradient>
          </defs>
          <circle className="sydra-halo" cx="500" cy="186" r="96" fill="url(#sydra-halo)" />
          <g className={`beam ${mergeKey === "python" ? "on" : ""}`}>
            <path className="beam-under" stroke="#92400e" d="M130 51 C300 51 380 186 500 186" />
            <path className="beam-glow" stroke="#fbbf24" d="M130 51 C300 51 380 186 500 186" />
            <path className="beam-body" stroke="url(#beam-python)" d="M130 51 C300 51 380 186 500 186" />
            <path className="beam-core" stroke="#fff7cc" d="M130 51 C300 51 380 186 500 186" />
            <path className="beam-flow-glow" stroke="url(#flow-python)" d="M130 51 C300 51 380 186 500 186" />
            <path className="beam-flow" stroke="url(#flow-python)" d="M130 51 C300 51 380 186 500 186" />
            <text className="beam-label" x="300" y="42" textAnchor="middle">{L("ease →", "সহজতা →")}</text>
          </g>
          <g className={`beam ${mergeKey === "js" ? "on" : ""}`}>
            <path className="beam-under" stroke="#4c1d95" d="M130 269 C300 269 380 186 500 186" />
            <path className="beam-glow" stroke="#a78bfa" d="M130 269 C300 269 380 186 500 186" />
            <path className="beam-body" stroke="url(#beam-js)" d="M130 269 C300 269 380 186 500 186" />
            <path className="beam-core" stroke="#ede9fe" d="M130 269 C300 269 380 186 500 186" />
            <path className="beam-flow-glow" stroke="url(#flow-js)" d="M130 269 C300 269 380 186 500 186" />
            <path className="beam-flow" stroke="url(#flow-js)" d="M130 269 C300 269 380 186 500 186" />
            <text className="beam-label" x="300" y="278" textAnchor="middle">{L("flow →", "flow →")}</text>
          </g>
          <g className={`beam ${mergeKey === "dart" ? "on" : ""}`}>
            <path className="beam-under" stroke="#0c4a6e" d="M870 51 C700 51 620 186 500 186" />
            <path className="beam-glow" stroke="#38bdf8" d="M870 51 C700 51 620 186 500 186" />
            <path className="beam-body" stroke="url(#beam-dart)" d="M870 51 C700 51 620 186 500 186" />
            <path className="beam-core" stroke="#e0f2fe" d="M870 51 C700 51 620 186 500 186" />
            <path className="beam-flow-glow" stroke="url(#flow-dart)" d="M870 51 C700 51 620 186 500 186" />
            <path className="beam-flow" stroke="url(#flow-dart)" d="M870 51 C700 51 620 186 500 186" />
            <text className="beam-label" x="768" y="42" textAnchor="middle">{L("← structure", "← structure")}</text>
          </g>
          <g className={`beam ${mergeKey === "rust" ? "on" : ""}`}>
            <path className="beam-under" stroke="#7c2d12" d="M870 269 C700 269 620 186 500 186" />
            <path className="beam-glow" stroke="#fdba74" d="M870 269 C700 269 620 186 500 186" />
            <path className="beam-body" stroke="url(#beam-rust)" d="M870 269 C700 269 620 186 500 186" />
            <path className="beam-core" stroke="#ffedd5" d="M870 269 C700 269 620 186 500 186" />
            <path className="beam-flow-glow" stroke="url(#flow-rust)" d="M870 269 C700 269 620 186 500 186" />
            <path className="beam-flow" stroke="url(#flow-rust)" d="M870 269 C700 269 620 186 500 186" />
            <text className="beam-label" x="700" y="278" textAnchor="middle">{L("← safety", "← safety")}</text>
          </g>
          <g className={`beam ${mergeKey === "go" ? "on" : ""}`}>
            <path className="beam-under" stroke="#134e4a" d="M630 35 C565 35 525 110 500 186" />
            <path className="beam-glow" stroke="#5eead4" d="M630 35 C565 35 525 110 500 186" />
            <path className="beam-body" stroke="url(#beam-go)" d="M630 35 C565 35 525 110 500 186" />
            <path className="beam-core" stroke="#f0fdfa" d="M630 35 C565 35 525 110 500 186" />
            <path className="beam-flow-glow" stroke="url(#flow-go)" d="M630 35 C565 35 525 110 500 186" />
            <path className="beam-flow" stroke="url(#flow-go)" d="M630 35 C565 35 525 110 500 186" />
            <text className="beam-label" x="592" y="92" textAnchor="middle">{L("teamwork ↙", "teamwork ↙")}</text>
          </g>
        </svg>
        {([["python", "Py", "Python", "left-[13%] top-[16%]", "text-[#211d2e]"],
           ["js", "JS", "JavaScript", "left-[13%] top-[84%]", "text-[#2a1e5c]"],
           ["dart", "Dart", "Dart", "left-[87%] top-[16%]", "text-[#07304a]"],
           ["rust", "Rust", "Rust", "left-[87%] top-[84%]", "text-[#431407]"],
           ["go", "Go", "Go", "left-[63%] top-[11%]", "text-[#042f2e]"]] as const).map(([k, badge, name, pos, fg]) => (
          <div key={k} className={`absolute ${pos} -translate-x-1/2 -translate-y-1/2`}>
            <button type="button"
              className={`orb ${k} flex h-16 w-16 cursor-pointer flex-col items-center justify-center rounded-full border-2 font-sans transition duration-200 hover:scale-110 focus-visible:scale-110 max-[700px]:h-[54px] max-[700px]:w-[54px] ${fg} ${mergeKey === k ? "scale-110 border-white shadow-[0_0_0_3px_#7c6cf0,0_14px_28px_rgba(33,29,46,.25)]" : "border-white/70 shadow-[0_10px_24px_rgba(33,29,46,.22)]"}`}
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
        {mergeKey === "python" && L("Python's ease — readable, friendly, quick to write.", "Python-এর সহজতা — পড়া যায়, বন্ধুসুলভ, দ্রুত লেখা যায়।")}
        {mergeKey === "js" && L("JavaScript's flow — templates, arrows, familiar braces.", "JavaScript-এর flow — template, arrow, চেনা braces।")}
        {mergeKey === "dart" && L("Dart's structure — typed classes and null safety.", "Dart-এর structure — typed class ও null safety।")}
        {mergeKey === "rust" && L("Rust's safety — Ok/Err and Some/None: errors you can see and handle.", "Rust-এর safety — Ok/Err ও Some/None: ভুল চোখে দেখা যায়, সামলানো যায়।")}
        {mergeKey === "go" && L("Go's teamwork — spawn starts jobs together, Channel passes values like a pipe.", "Go-এর teamwork — spawn একসাথে কাজ শুরু করে, Channel pipe-এর মতো খবর পাঠায়।")}
        {" "}<strong>{L("One language: Sydra.", "একটাই ভাষা: Sydra.")}</strong>
      </p>
      </div></div>

      <main className={wrap}>
        <motion.section {...inView} className="my-16 max-[700px]:my-11"><h2 className="text-[2.1rem] leading-tight font-bold max-[700px]:text-[1.65rem] tracking-[-0.02em]">{L("Familiar from line one", "প্রথম লাইন থেকেই চেনা")}</h2>
          <p className="text-muted">{L("Sydra native is the default — short human words. Python, JavaScript, Dart, Rust and Go styles feel familiar too; same language underneath.", "Sydra native-ই default — ছোট human word। Python, JavaScript, Dart, Rust ও Go style-ও চেনা লাগবে; ভেতরে ভাষাটা একই।")}</p>
          <div className="demo-glow relative mx-auto mt-8 max-w-[1020px]">
            <div className="relative overflow-hidden rounded-[14px] border border-[#37324f] bg-obsidian2 text-left shadow-[0_42px_80px_rgba(20,14,48,.35),0_8px_24px_rgba(20,14,48,.22)]">
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 bg-night px-4 py-[11px] font-mono text-[0.85rem] text-fog">
                <span className="inline-flex gap-2" aria-hidden="true"><i className="block h-3 w-3 rounded-full bg-[#ff5f57]" /><i className="block h-3 w-3 rounded-full bg-[#febc2e]" /><i className="block h-3 w-3 rounded-full bg-[#28c840]" /></span>
                <span className="font-bold text-[#e9e5ff]">{styleKey}.syd</span>
                <span className="text-[0.78rem] opacity-85 max-[700px]:hidden">{L("real code · real output", "আসল code · আসল output")}</span>
                <div className="ml-auto flex flex-wrap justify-end gap-1.5 pr-1 max-[700px]:ml-0 max-[700px]:justify-start" role="tablist" aria-label={L("Code style", "Code স্টাইল")}>
                  {tabs.map(([k, label, labelBn]) => (
                    <button key={k} role="tab" aria-selected={styleKey === k} onClick={() => showStyle(k)}
                      className={`styletab cursor-pointer rounded-full border-0 px-3.5 py-1.5 font-sans text-[0.85rem] font-bold transition ${styleKey === k ? "on bg-iris text-white" : "bg-transparent text-fog hover:text-white"}`}>
                      <LangIcon k={k} />
                      {bn ? labelBn : label}
                    </button>
                  ))}
                </div>
              </div>
              <pre className="m-0 min-h-[280px] overflow-x-auto bg-transparent px-6 py-[22px] font-mono text-[0.95rem] leading-[1.6] text-[#e9e5ff] max-[700px]:min-h-0 max-[700px]:px-4 max-[700px]:py-4 max-[700px]:text-[0.82rem]"><code>{typed}</code></pre>
              <div className="overflow-x-auto border-t border-[#37324f] bg-night px-5 py-4 font-mono text-[0.95rem] whitespace-pre text-[#e9e5ff] max-[700px]:px-4 max-[700px]:py-3"><span className="mb-1.5 block text-[0.75rem] font-bold tracking-[0.12em] text-lime uppercase">▶ {L("output", "output")}</span>{styleOut}</div>
            </div>
          </div>
          <p className="text-muted" style={{ textAlign: "center" }}>{L("Real Sydra code, real output —", "আসল Sydra code, আসল output —")}{" "}
            <Link href={`/playground?code=${encodeURIComponent(styleDemos[styleKey].code)}`}><strong>{L("run and edit it yourself →", "নিজে চালিয়ে ও বদলে দেখুন →")}</strong></Link></p>
        </motion.section>

        <motion.section {...inView} className="my-16 max-[700px]:my-11">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 font-mono text-[0.78rem] font-bold tracking-[0.18em] text-[#4c7a06] uppercase dark:text-lime">{L("Six reasons · one language", "ছয়টি কারণ · একটাই ভাষা")}</p>
              <h2 className="m-0 text-[2.35rem] leading-[1.05] font-extrabold tracking-[-0.03em] max-[700px]:text-[1.8rem]">{L("Why would you download it?", "কেন ডাউনলোড করবেন?")}</h2>
              <p className="mt-3 max-w-[62ch] text-muted">{L("Not six boxes to read — six doors to open. Tap any card: the real code and its real output are inside.", "পড়ার ছয়টা বাক্স নয় — খোলার ছয়টা দরজা। যেকোনো card-এ tap করুন: ভেতরে আসল code আর আসল output।")}</p>
            </div>
            <div className="flex items-center gap-1.5 pb-1" aria-hidden="true">
              {["memorise","null","data","ship","light","learn"].map((id, i) => (
                <span key={id} className={`why-dot ${openCard === id ? "on" : ""}`}>{i + 1}</span>
              ))}
            </div>
          </div>

          <div className="why-stage"
            onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--sx", `${e.clientX - r.left}px`); e.currentTarget.style.setProperty("--sy", `${e.clientY - r.top}px`); }}>
            <span className="why-aurora a1" aria-hidden="true" /><span className="why-aurora a2" aria-hidden="true" /><span className="why-aurora a3" aria-hidden="true" />
            <div className="relative z-[1] grid grid-cols-12 items-start gap-5 max-[1150px]:grid-cols-2 max-[700px]:grid-cols-1 max-[700px]:gap-4">
            {([
              ["memorise","Nothing new to memorise",<>Already know Python, JavaScript, Dart, Rust or Go? You can read Sydra today. Typed or untyped, your choice per variable.</>,
               'int age = 26;\nvar city = "Dhaka";\nscore = 95;\nprint("${city}: ${score}");',"Dhaka: 95","min-[1151px]:col-span-7 max-[1150px]:col-span-2 max-[700px]:col-span-1","#7c3aed","#38bdf8"],
              ["null","Null safety built in",<><code>String? nickname;</code> — the compiler mindset of Dart, without giving up Python&apos;s ease.</>,
               'String? nickname;\nprint(nickname ?? "no nickname");',"no nickname","min-[1151px]:col-span-5 min-[1151px]:mt-12 max-[1150px]:col-span-1","#65a30d","#14b8a6"],
              ["data","Data work included",<>SydraPandas, SydraNumPy and SydraJSON ship in the download. Filter, group and analyse data in a few lines.</>,
               'var scores = [80, 95, 60, 70];\nvar passed = [s for s in scores if s >= 70];\nprint(passed);',"[80, 95, 70]","min-[1151px]:col-span-5 max-[1150px]:col-span-1","#0284c7","#7c6cf0"],
              ["ship","Ships as an executable",<>Interpret instantly while learning, or compile <code>.syd</code> to a native program that needs no Python installed.</>,
               "sydra compile app.syd\n./app",L("a standalone program, no Python needed", "standalone program, Python লাগবে না"),"min-[1151px]:col-span-7 min-[1151px]:mt-12 max-[1150px]:col-span-1","#d97706","#e11d63"],
              ["light","Light core, edge-friendly",<>The core stays small for modest hardware and edge devices. Heavier tools live in optional packages, not in your way.</>,
               "258 KB  source download\n8.9 MB  Linux executable",L("small enough for modest hardware", "সাধারণ hardware-এর জন্যও যথেষ্ট ছোট"),"min-[1151px]:col-span-7 max-[1150px]:col-span-1","#0f766e","#84cc16"],
              ["learn","Learn by running",<>Every <Link href="/tutorial">tutorial chapter</Link> has a “Try it yourself” button that opens the code in the <Link href="/playground">playground</Link>.</>,
               'print("Hello, Sydra!")',"Hello, Sydra!","min-[1151px]:col-span-5 min-[1151px]:mt-12 max-[1150px]:col-span-1","#db2777","#f59e0b"],
            ] as const).map(([id, title, body, code, out, span, accent, accent2], idx) => {
              const open = openCard === id;
              const detail = (bn ? cardDetailsBn : cardDetails)[id];
              return (
              <motion.article key={id} layout={!reduceMotion}
                className={`why-card ${span} ${open ? "open" : ""}`}
                style={{ "--accent": accent, "--accent2": accent2 } as React.CSSProperties}
                onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; e.currentTarget.style.setProperty("--mx", `${x * 100}%`); e.currentTarget.style.setProperty("--my", `${y * 100}%`); e.currentTarget.style.setProperty("--rx", `${(0.5 - y) * 5}deg`); e.currentTarget.style.setProperty("--ry", `${(x - 0.5) * 7}deg`); }}
                onMouseLeave={(e) => { e.currentTarget.style.setProperty("--rx", "0deg"); e.currentTarget.style.setProperty("--ry", "0deg"); }}
                initial={reduceMotion ? false : { opacity: 0, y: 46, x: idx % 2 ? 34 : -34, rotate: idx % 2 ? 1.4 : -1.4, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, x: 0, rotate: 0, scale: 1 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ type: "spring", stiffness: 150, damping: 19, delay: idx * 0.08 }}>
                <span className="why-num" aria-hidden="true">0{idx + 1}</span>
                <button type="button" className="relative z-[2] block w-full cursor-pointer border-0 bg-transparent p-0 text-left text-inherit focus-visible:rounded-2xl focus-visible:outline-3 focus-visible:outline-iris/70 focus-visible:outline-offset-4"
                  aria-expanded={open} aria-controls={`card-${id}`} onClick={() => setOpenCard(open ? null : id)}>
                  <span className="flex items-start gap-4">
                    <span className="why-icon"><WhyIcon k={id} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[1.28rem] leading-tight font-extrabold tracking-[-0.02em] max-[700px]:text-[1.15rem]">{bn ? cardTextBn[id].title : title}</span>
                      <span className="mt-2 block text-[0.97rem] leading-relaxed text-muted [&_a]:font-bold [&_a]:text-iris-d dark:[&_a]:text-[#bdb4f2]">{bn ? cardTextBn[id].body : body}</span>
                    </span>
                    <span className="why-chev" aria-hidden="true">{open ? "−" : "+"}</span>
                  </span>

                  <span className="why-face" aria-hidden="true">
                    {id === "memorise" && <span className="flex flex-wrap items-center gap-2.5">
                      {["python","js","dart","rust","go"].map((k) => <span key={k} className="why-logo"><LangIcon k={k} /></span>)}
                      <span className="why-arrow">→</span><span className="why-logo sydra"><LangIcon k="native" /></span>
                      <span className="why-chip">{L("Sydra native is the default", "Sydra native-ই default")}</span>
                    </span>}
                    {id === "null" && <span className="flex flex-wrap items-center gap-2 font-mono text-[0.86rem]">
                      <span className="why-chip mono">String? nickname</span><span className="why-arrow">→</span>
                      <span className="why-chip mono">??</span><span className="why-arrow">→</span>
                      <span className="why-chip mono good">“no nickname”</span>
                    </span>}
                    {id === "data" && <span className="flex items-end gap-3">
                      <span className="flex h-16 items-end gap-1.5">{[80,95,60,70].map((v) => <i key={v} className={`why-bar ${v >= 70 ? "pass" : ""}`} style={{ height: `${v * 0.62}px` }} />)}</span>
                      <span className="pb-1 text-[0.9rem] font-bold">{L("scores ≥ 70 pass", "70+ score পাস")}<small className="block font-mono font-medium text-muted">[80, 95, 70]</small></span>
                    </span>}
                    {id === "ship" && <span className="flex flex-wrap items-center gap-2 font-mono text-[0.86rem]">
                      <span className="why-chip mono">$ sydra compile app.syd</span><span className="why-arrow">→</span>
                      <span className="why-chip mono good">./app</span>
                    </span>}
                    {id === "light" && <span className="flex flex-wrap items-baseline gap-x-7 gap-y-2">
                      <span><b className="why-stat">258 KB</b><small className="block font-semibold text-muted">{L("source download", "source download")}</small></span>
                      <span><b className="why-stat">8.9 MB</b><small className="block font-semibold text-muted">{L("Linux executable", "Linux executable")}</small></span>
                    </span>}
                    {id === "learn" && <span className="block">
                      <span className="flex gap-1">{Array.from({ length: 19 }).map((_, i) => <i key={i} className={`why-seg ${i < 7 ? "done" : ""}`} />)}</span>
                      <small className="mt-2 block font-bold text-muted">{L("19 chapters · press Run in every one", "19টি chapter · প্রতিটিতে Run চাপুন")}</small>
                    </span>}
                  </span>
                  <span className="why-open-label">{open ? L("Close", "বন্ধ করুন") : L("Open the proof", "প্রমাণ খুলুন")} <span aria-hidden="true">{open ? "↑" : "↓"}</span></span>
                </button>

                <AnimatePresence initial={false}>
                {open && (
                  <motion.div key="detail" id={`card-${id}`} className="relative z-[2] overflow-hidden"
                    initial={reduceMotion ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                    exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 240, damping: 30 }}>
                    <div className="why-detail">
                      <p className="m-0 text-[0.96rem] leading-relaxed text-muted">{detail.more}</p>
                      <ul className="mt-4 mb-0 grid list-none gap-2 p-0 sm:grid-cols-2">
                        {detail.points.map((pt) => (
                          <li key={pt} className="flex gap-2 text-[0.92rem] font-medium"><span className="font-black text-[var(--accent)]" aria-hidden="true">✓</span>{pt}</li>
                        ))}
                      </ul>
                      <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-obsidian shadow-[0_18px_40px_rgba(20,14,48,.28)]">
                        <div className="flex items-center gap-2 bg-night px-4 py-2.5 font-mono text-[0.76rem] text-fog">
                          <i className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" /><i className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" /><i className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                          <span className="ml-1 font-bold text-[#e9e5ff]">{id}.syd</span>
                          <span className="ml-auto text-lime">{L("real code · real output", "আসল code · আসল output")}</span>
                        </div>
                        <pre className="m-0 overflow-x-auto px-4 py-3.5 font-mono text-[0.86rem] leading-[1.55] text-[#e9e5ff]"><code>{code}</code></pre>
                        <p className="m-0 border-t border-white/10 bg-night px-4 py-3 font-mono text-[0.86rem] text-[#e9e5ff]"><b className="text-lime">▶</b> {out}</p>
                      </div>
                      <Link href={detail.link} className="mt-4 inline-flex items-center gap-1.5 font-extrabold text-iris-d no-underline hover:underline dark:text-[#bdb4f2]">{detail.linkLabel} <span aria-hidden="true">→</span></Link>
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>
              </motion.article>
              );
            })}
            </div>
          </div>
        </motion.section>

        <motion.section {...inView} className="my-16 max-[700px]:my-11" id="frameworks">
          <p className="m-0 font-mono text-[0.8rem] font-bold tracking-[0.18em] text-iris-d uppercase dark:text-[#bdb4f2]">{L("One language · five building blocks", "এক ভাষা · পাঁচটি building block")}</p>
          <h2 className="mt-2 text-[2.1rem] leading-tight font-bold max-[700px]:text-[1.65rem] tracking-[-0.02em]">{L("Frameworks for real apps", "আসল app-এর জন্য framework")}</h2>
          <p className="max-w-[84ch] text-muted">{L("Pick one on the left — the real code and its real output appear on the right. Written in pure Sydra, running interpreted and compiled. Honest status: in development for the next release, not in today's 0.1.0 download yet.", "বাম থেকে একটা বাছুন — ডানে আসল code আর আসল output দেখা যাবে। Pure Sydra-তে লেখা, interpreted ও compiled দুইভাবেই চলে। সৎ অবস্থা: পরের release-এর জন্য তৈরি হচ্ছে, আজকের 0.1.0 download-এ এখনো নেই।")}</p>
          {(() => {
            const fw = frameworks.find((f) => f.id === openFw) ?? frameworks[0];
            const [accent, accent2] = fwAccents[fw.id];
            return (
          <div className="fw-stage" style={{ "--accent": accent, "--accent2": accent2 } as React.CSSProperties}>
            <div className="fw-glow" aria-hidden="true" />
            <div className="fw-rail" role="tablist" aria-label={L("Frameworks", "Framework সমূহ")}>
              {frameworks.map((f, idx) => {
                const on = f.id === fw.id;
                const [a] = fwAccents[f.id];
                return (
                <button key={f.id} type="button" role="tab" id={`fwtab-${f.id}`} aria-selected={on} aria-controls="fw-panel"
                  className={`fw-item${on ? " on" : ""}`} style={{ "--accent": a } as React.CSSProperties}
                  onClick={() => setOpenFw(f.id)} onMouseEnter={() => { if (window.matchMedia("(hover:hover)").matches) setOpenFw(f.id); }}
                  onKeyDown={(e) => {
                    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                    e.preventDefault();
                    const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
                    const next = frameworks[(idx + dir + frameworks.length) % frameworks.length];
                    setOpenFw(next.id);
                    document.getElementById(`fwtab-${next.id}`)?.focus();
                  }}>
                  {on && <motion.span layoutId="fw-pill" className="fw-pill" transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }} aria-hidden="true" />}
                  <span className="fw-item-icon" aria-hidden="true"><FwIcon k={f.id} /></span>
                  <span className="fw-item-text">
                    <span className="fw-item-name">{f.name} <em>v{f.version}</em></span>
                    <span className="fw-item-role">{bn ? fwRoles[f.id][1] : fwRoles[f.id][0]}</span>
                  </span>
                  <span className="fw-item-arrow" aria-hidden="true">→</span>
                </button>
                );
              })}
              <p className="fw-rail-note">{L("All five: pure Sydra · interpreted + compiled · in development", "পাঁচটিই: pure Sydra · interpreted + compiled · তৈরি হচ্ছে")}</p>
            </div>
            <div className="fw-panel" role="tabpanel" id="fw-panel" aria-labelledby={`fwtab-${fw.id}`}>
              <AnimatePresence mode="wait" initial={false}>
              <motion.div key={fw.id}
                initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.992 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.996 }}
                transition={{ duration: 0.28, ease: [0.22, 0.9, 0.28, 1] }}>
                <div className="flex flex-wrap items-start gap-4">
                  <span className="fw-panel-icon" aria-hidden="true"><FwIcon k={fw.id} /></span>
                  <div className="min-w-0 flex-1">
                    <h3 className="m-0 text-[1.55rem] leading-tight font-bold tracking-[-0.02em]">{fw.name}
                      <span className="fw-badge">v{fw.version} · {L("in development", "তৈরি হচ্ছে")}</span></h3>
                    <p className="mt-1.5 mb-0 max-w-[62ch] leading-relaxed text-muted">{bn ? fw.descBn : fw.descEn}</p>
                  </div>
                  <code className="fw-import">{fw.importLine}</code>
                </div>
                <ul className="mt-5 mb-0 grid list-none gap-2 p-0 sm:grid-cols-3">
                  {(bn ? fw.pointsBn : fw.pointsEn).map((pt, i) => (
                    <motion.li key={pt} className="fw-point"
                      initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.06 + i * 0.06, duration: 0.3 }}>
                      <span aria-hidden="true">✓</span>{pt}
                    </motion.li>
                  ))}
                </ul>
                <div className="fw-window">
                  <div className="fw-window-head">
                    <i className="bg-[#ff5f57]" /><i className="bg-[#febc2e]" /><i className="bg-[#28c840]" />
                    <span className="ml-1 font-bold text-[#e9e5ff]">{fw.id}.syd</span>
                    <span className="ml-auto text-lime">{L("real code · real output", "আসল code · আসল output")}</span>
                  </div>
                  <pre className="fw-code"><code>{fw.code}</code></pre>
                  <div className="fw-out"><span className="fw-out-label">{L("OUTPUT", "OUTPUT")}</span><pre>{fw.out}</pre></div>
                </div>
                <p className="fw-limit">{bn ? fw.limitBn : fw.limitEn}</p>
              </motion.div>
              </AnimatePresence>
            </div>
          </div>
            );
          })()}
          <p className="text-muted">{L("More detail on the", "আরও বিস্তারিত")} <Link href="/packages"><strong>{L("Packages page →", "Packages page-এ →")}</strong></Link></p>
        </motion.section>

        <motion.section {...inView} className="my-16 max-[700px]:my-11" id="install"><h2 className="text-[2.1rem] leading-tight font-bold max-[700px]:text-[1.65rem] tracking-[-0.02em]">{L("Install Sydra properly", "Sydra ঠিকমতো ইনস্টল করুন")}</h2>
          <p className="max-w-[80ch] text-muted">{L("Linux: the standalone executable, no Python setup. Everyone else: the 258 KB source zip (engine, REPL, examples, SydraPandas/NumPy/JSON, Windows build scripts; running from source needs Python 3). Compiled programs need no Python at all.", "Linux: standalone executable, Python setup লাগবে না। বাকি সবার জন্য 258 KB source zip (engine, REPL, examples, SydraPandas/NumPy/JSON, Windows build scripts; source থেকে চালাতে Python 3 লাগবে)। Compiled program-এর জন্য Python একদমই লাগে না।")}</p>
          {os === "mobile" && (
            <div className="mb-6 max-w-3xl rounded-2xl border border-[#d9d0f2] bg-white/70 px-5 py-4 shadow-[0_10px_30px_rgba(124,108,240,.16)] dark:border-ghostline dark:bg-white/5">
              <p className="m-0 font-bold">{L("📱 You're on a phone or tablet", "📱 আপনি phone বা tablet-এ আছেন")}</p>
              <p className="mt-1.5 mb-3 text-muted">{L("Sydra installs on a computer (Windows, Linux or Mac) — no download needed here. Try it right now in the browser, then install it on your computer later.", "Sydra computer-এ (Windows, Linux বা Mac) ইনস্টল হয় — এখানে download লাগবে না। এখনই browser-এ চালিয়ে দেখুন, পরে computer-এ ইনস্টল করুন।")}</p>
              <Link className={btnPrimary} href="/playground">{L("▶ Open the Playground", "▶ প্লেগ্রাউন্ড খুলুন")}</Link>
            </div>
          )}
          <p>
            <a className={btnPrimary} href="/sydra-linux-x86_64.tar.gz" download>{L("⬇ Linux executable (8.9 MB, no Python needed)", "⬇ Linux executable (8.9 MB, Python লাগবে না)")}</a>
            <a className={btnGhost} href="/sydra-source.zip" download>{L("⬇ Source code .zip (258 KB)", "⬇ Source code .zip (258 KB)")}</a>
          </p>
          <div className="mt-9 w-full max-w-5xl overflow-hidden rounded-3xl border border-[#453e6e] bg-obsidian shadow-[0_36px_80px_rgba(20,14,48,.38),0_0_44px_rgba(124,108,240,.22)]">
            <div className="flex flex-wrap items-center gap-3.5 bg-night px-6 py-4 max-[700px]:px-4 max-[700px]:py-3">
              <span className="inline-flex gap-2" aria-hidden="true"><i className="block h-3 w-3 rounded-full bg-[#ff5f57]" /><i className="block h-3 w-3 rounded-full bg-[#febc2e]" /><i className="block h-3 w-3 rounded-full bg-[#28c840]" /></span>
              <span className="font-mono text-[0.85rem] font-bold text-[#e9e5ff]">{installTab === "windows" ? "PowerShell" : "Terminal"}</span>
              <div className="ml-auto flex flex-wrap justify-end gap-1.5 pr-1 max-[700px]:ml-0 max-[700px]:justify-start" role="tablist" aria-label={L("Operating system", "Operating system")}>
                {([["linux", "🐧 Linux / macOS"], ["windows", "🪟 Windows"], ["source", bn ? "📦 সোর্স" : "📦 Source"]] as const).map(([k, label]) => (
                  <button key={k} role="tab" aria-selected={installTab === k} onClick={() => { installTouched.current = true; setInstallTab(k); }}
                    className={`cursor-pointer rounded-full border-0 px-3.5 py-1.5 text-[0.85rem] font-bold transition ${installTab === k ? "bg-iris text-white" : "bg-transparent text-fog hover:text-white"}`}>{label}</button>
                ))}
              </div>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={installTab} initial={{ opacity: 0.85, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0.85, y: -6 }}
                transition={{ duration: 0.2 }} className="px-7 py-6 text-[1.03rem] leading-[1.7] text-[#cfc9e8] [&_code]:text-lime max-[700px]:px-4 max-[700px]:py-4 max-[700px]:text-[0.97rem]">
                {installTab === "linux" && <>
                  <p className="mt-0">{bn ? <><strong className="text-white">এক লাইন</strong> — copy করে terminal-এ paste করুন, Enter চাপুন। নিজে নিজে download হবে, checksum যাচাই হবে, ইনস্টল হবে। Linux পাবে standalone executable (Python ছাড়া); macOS পাবে source install (Python 3 লাগবে, আসল Mac-এ পরীক্ষা হয়নি)।</> : <><strong className="text-white">One line</strong> — copy, paste in a terminal, press Enter. Downloads automatically, verifies the checksum, installs. Linux gets the standalone executable (no Python); macOS gets the source install (Python 3 required, untested on a real Mac).</>}</p>
                  <Cmd text="curl -fsSL https://sydra-lang.vercel.app/install.sh | sh" />
                  <p>{bn ? <>তারপর <strong className="text-white">নতুন</strong> terminal খুলে Python-এর মতো যাচাই করুন:</> : <>Then open a <strong className="text-white">new</strong> terminal and verify, like Python:</>}</p>
                  <Cmd text="sydra --version" />
                  <Cmd text="sydra run examples/hello.syd" />
                  <Cmd text="sydra repl" />
                  <p className="mb-0 text-[0.92rem] text-fog">{bn ? <>নিজে file নিতে চান? <code>tar -xzf sydra-linux-x86_64.tar.gz &amp;&amp; cd sydra-linux-x86_64 &amp;&amp; ./install.sh</code> — <code>~/.local/bin</code>-এ ইনস্টল হবে (<code>/usr/local/bin</code>-এর জন্য <code>--system</code>)। 64-bit Linux, glibc 2.39+।</> : <>Prefer the file yourself? <code>tar -xzf sydra-linux-x86_64.tar.gz &amp;&amp; cd sydra-linux-x86_64 &amp;&amp; ./install.sh</code> — installs to <code>~/.local/bin</code> (<code>--system</code> for <code>/usr/local/bin</code>). 64-bit Linux, glibc 2.39+.</>}</p>
                </>}
                {installTab === "windows" && <>
                  <p className="mt-0">{bn ? <><strong className="text-white">এক লাইন</strong> — PowerShell-এ paste করে Enter চাপুন। <code>SydraSetup.exe</code> download হয়ে installer চলবে, <code>sydra</code> নিজে নিজে PATH-এ যোগ হবে। Python লাগবে না:</> : <><strong className="text-white">One line</strong> — paste in PowerShell, press Enter. It downloads <code>SydraSetup.exe</code> and runs the installer, which adds <code>sydra</code> to PATH automatically. No Python needed:</>}</p>
                  <Cmd text="irm https://sydra-lang.vercel.app/install.ps1 | iex" />
                  <p>{bn ? <>অথবা নিজে installer download করুন: <a className="font-bold text-lime underline" href="https://github.com/researchersajid/sydra/releases/latest/download/SydraSetup.exe">⬇ SydraSetup.exe</a> — তারপর <strong className="text-white">নতুন</strong> CMD বা PowerShell খুলে যাচাই করুন:</> : <>Or download the installer yourself: <a className="font-bold text-lime underline" href="https://github.com/researchersajid/sydra/releases/latest/download/SydraSetup.exe">⬇ SydraSetup.exe</a> — then open a <strong className="text-white">new</strong> CMD or PowerShell and verify:</>}</p>
                  <Cmd text="sydra --version" />
                  <Cmd text="sydra repl" />
                  <p className="mb-0 text-[0.92rem] text-fog">{bn ? <>সৎ অবস্থা: Windows installer unsigned, তাই প্রথমবার SmartScreen “unknown publisher” দেখাতে পারে। Source থেকে চালাতে চাইলে <code>sydra-source.zip</code> unzip করে <code>{"sydra.bat run examples\\hello.syd"}</code> চালান (Python 3 লাগবে)।</> : <>Honest status: the Windows installer is unsigned, so SmartScreen may show “unknown publisher” the first time. Prefer source? Unzip <code>sydra-source.zip</code> and run <code>{"sydra.bat run examples\\hello.syd"}</code> (Python 3 required from source).</>}</p>
                </>}
                {installTab === "source" && <>
                  <p className="mt-0">{bn ? <>Plain text, 38টি file, 258 KB zip। Source থেকে চালাতে <strong className="text-white">Python 3</strong> লাগবে:</> : <>Plain text, 38 files in a 258 KB zip. Needs <strong className="text-white">Python 3</strong> to run from source:</>}</p>
                  <Cmd text="unzip sydra-source.zip && cd sydra" />
                  <Cmd text="./install.sh" />
                  <Cmd text="sydra --version" />
                  <Cmd text="sydra run examples/hello.syd" />
                  <p className="mb-0 text-[0.92rem] text-fog">{bn ? <>REPL-এ লাইন ধরে ধরে code চেষ্টা করা যায়। <code>sydra compile app.syd</code> দিয়ে standalone executable বানান (Windows: <code>sydra.bat compile app.syd</code>) — ফলাফলের জন্য Python লাগবে না।</> : <>The REPL tries code line by line. Compile a standalone executable with <code>sydra compile app.syd</code> (Windows: <code>sydra.bat compile app.syd</code>) — the result needs no Python.</>}</p>
                </>}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.section>

        <motion.section {...inView} className="my-16 max-[700px]:my-11"><h2 className="text-[2.1rem] leading-tight font-bold max-[700px]:text-[1.65rem] tracking-[-0.02em]">{L("Honest limits", "সৎ সীমাবদ্ধতা")}</h2>
          <p>{bn ? <>Sydra এখনো নতুন, এই page বাড়িয়ে বলবে না: আজকের 0.1.0 download-এ interpreted Sydra Python-এর চেয়ে দ্রুত নয়, compiled mode-এ <code>async</code> এখনো নেই (interpreted-এ সত্যিকারের concurrent), আসল Mac-এ macOS পরীক্ষা হয়নি, package registry নতুন (এখন পর্যন্ত তিনটি package — <code>sydra add sydrapandas</code> চেষ্টা করুন — version pinning বা অন্যের publish এখনো নেই), আর debugger এখনো নেই। পুরো তালিকা <Link href="/docs#limits">documentation</Link>-এ।</> : <>Sydra is young, and this page will not oversell it: in today’s 0.1.0 download, interpreted Sydra is not faster than Python, and <code>async</code> is interpreted-only for now (truly concurrent there; compiled mode rejects it clearly), macOS is untested on a real Mac, the package registry is young (three packages so far — try <code>sydra add sydrapandas</code> — no version pinning or publishing by others yet), and there is no debugger yet. Full list in the <Link href="/docs#limits">documentation</Link>.</>}</p></motion.section>

        <motion.section {...inView} className="my-10 -mx-[clamp(16px,4vw,48px)] max-[700px]:my-8 rounded-3xl border border-line bg-card px-[clamp(20px,4vw,48px)] py-8 text-center text-ink shadow-[0_1px_2px_rgba(33,29,46,.05),0_16px_40px_rgba(33,29,46,.07)] max-[700px]:px-5 max-[700px]:py-7 dark:shadow-[0_1px_2px_rgba(0,0,0,.3),0_18px_44px_rgba(0,0,0,.35)]"><h2 className="text-[1.8rem] leading-tight font-bold max-[700px]:text-[1.5rem] tracking-[-0.02em]">{L("Curious what is inside?", "ভেতরে কী আছে জানতে চান?")}</h2>
          <p className="mx-auto mt-2 max-w-2xl text-[1rem] leading-relaxed text-muted">{L("Install it in a minute, or open the playground, change a number, press Run. That is the fastest way to judge a language.", "এক মিনিটে ইনস্টল করুন, অথবা playground খুলে একটা সংখ্যা বদলে Run চাপুন। ভাষা বিচারের সবচেয়ে দ্রুত উপায় এটাই।")}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 max-[700px]:flex-col max-[700px]:items-stretch">
            <a className={btnPrimary} href={dl.href} {...(dl.download ? { download: true } : {})}>{dl.label}</a>
            <Link className={btnGhost} href="/playground">{L("▶ Open the Playground", "▶ প্লেগ্রাউন্ড খুলুন")}</Link>
            <Link className={btnGhost} href="/tutorial">{L("Read the Tutorial", "টিউটোরিয়াল পড়ুন")}</Link>
          </div>
        </motion.section>
      </main>
    </>
  );
}
