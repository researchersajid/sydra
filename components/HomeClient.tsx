"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { btnGhost, btnGhostHero, btnPrimary, chip, chipOn, codeBlock, wrap } from "@/lib/ui";
import { heroDemos, styleDemos } from "@/lib/data";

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
            <motion.span {...rise(0)} className="inline-block rounded-full border border-[#d8e6b0] bg-lime/15 px-3.5 py-1.5 font-mono text-[0.82rem] font-bold tracking-[0.14em] text-[#4c7a06] uppercase dark:border-[#37324f] dark:bg-transparent dark:text-lime">Free · Open source · No Python needed on Linux</motion.span>
            <motion.h1 {...rise(0.08)} className="mt-[0.35em] mb-[0.3em] text-[clamp(2.9rem,5.2vw,4.7rem)] leading-[1.08] font-extrabold tracking-[-0.03em] max-[1020px]:text-[clamp(2.5rem,9vw,3.6rem)]">The language you<br /><span className="text-iris">already almost know.</span></motion.h1>
            <motion.p {...rise(0.16)} className="mb-[30px] max-w-[34rem] text-[1.28rem] text-[#554e70] max-[700px]:text-[1.12rem] dark:text-[#b9b2d4]">Python&apos;s ease, JavaScript&apos;s flow, Dart&apos;s structure — one coherent syntax, from first script to real app.</motion.p>
            <motion.div {...rise(0.24)} className="-ml-1 flex flex-wrap gap-1.5 max-[700px]:[&>*]:flex-1 max-[700px]:[&>*]:text-center">
              <a className={btnPrimary} href="/sydra-source.zip" download>⬇ Download &amp; Install</a>
              <Link className={btnGhostHero} href="/playground">▶ Try in Browser</Link>
              <Link className={btnGhostHero} href="/tutorial">Get Started</Link>
            </motion.div>
            <motion.div {...rise(0.32)} className="mt-[38px] flex flex-wrap gap-x-[38px] gap-y-[18px] text-[0.95rem] text-muted max-[700px]:grid max-[700px]:grid-cols-2 dark:text-fog [&_b]:block [&_b]:text-[1.15rem] [&_b]:text-ink dark:[&_b]:text-white">
              <div><b>145 KB</b>source download</div>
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
          clustered); power flows as a CONTINUOUS smooth stream — an
          animated gradient beam along each line, no dot particles —
          into the growing Sydra orb. */}
      <div className="relative mx-auto mt-16 h-[320px] max-w-[1020px] max-[700px]:mt-12 max-[700px]:h-[280px]"
        aria-label="Python, JavaScript and Dart merge into Sydra">
        <svg className="merge-lines absolute inset-0 h-full w-full" viewBox="0 0 1000 320" aria-hidden="true" preserveAspectRatio="none">
          <defs>
            {([["python", "#f5d13d", 130, 51], ["js", "#a78bfa", 130, 269], ["dart", "#38bdf8", 870, 51]] as const).map(([k, color, x, y]) => (
              <linearGradient key={k} id={`stream-${k}`} gradientUnits="userSpaceOnUse" x1={x} y1={y} x2="500" y2="186">
                <stop offset="0" stopColor={color} stopOpacity="0" />
                <stop offset="0.35" stopColor={color} stopOpacity="0.95" />
                <stop offset="0.55" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="0.75" stopColor={color} stopOpacity="0.95" />
                <stop offset="1" stopColor={color} stopOpacity="0" />
                <animate attributeName="x1" values={`${x - (500 - x)};${x + (500 - x)}`} dur="2.4s" repeatCount="indefinite" />
                <animate attributeName="y1" values={`${y - (186 - y)};${y + (186 - y)}`} dur="2.4s" repeatCount="indefinite" />
                <animate attributeName="x2" values={`${500 - (500 - x)};${500 + (500 - x)}`} dur="2.4s" repeatCount="indefinite" />
                <animate attributeName="y2" values={`${186 - (186 - y)};${186 + (186 - y)}`} dur="2.4s" repeatCount="indefinite" />
              </linearGradient>
            ))}
          </defs>
          <path className="flow python" d="M130 51 C300 51 380 186 500 186" />
          <path className="flow js" d="M130 269 C300 269 380 186 500 186" />
          <path className="flow dart" d="M870 51 C700 51 620 186 500 186" />
          <path className={`stream${mergeKey === "python" ? " on" : ""}`} stroke="url(#stream-python)" d="M130 51 C300 51 380 186 500 186" />
          <path className={`stream${mergeKey === "js" ? " on" : ""}`} stroke="url(#stream-js)" d="M130 269 C300 269 380 186 500 186" />
          <path className={`stream${mergeKey === "dart" ? " on" : ""}`} stroke="url(#stream-dart)" d="M870 51 C700 51 620 186 500 186" />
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
      <p className="mx-auto mt-3.5 px-4 text-center text-[0.98rem] text-[#554e70] dark:text-[#b9b2d4]" aria-live="polite">
        {mergeKey === "python" && "Python's ease — readable, friendly, quick to write."}
        {mergeKey === "js" && "JavaScript's flow — templates, arrows, familiar braces."}
        {mergeKey === "dart" && "Dart's structure — typed classes and null safety."}
        {" "}<strong>One language: Sydra.</strong>
      </p>
      </div></div>

      <main className={wrap}>
        <motion.section {...inView} className="my-16"><h2 className="text-[2.1rem] font-bold tracking-[-0.02em]">Familiar from line one</h2>
          <p className="text-muted">Write Sydra in the style you already think in — same language underneath.</p>
          <div className="mx-auto mt-6 max-w-[1180px] overflow-hidden rounded-xl">
            <div className="flex bg-night" role="tablist">
              {tabs.map(([k, label]) => (
                <button key={k} className={`flex-1 cursor-pointer border-0 border-b-[3px] bg-transparent px-1.5 py-[13px] font-bold hover:text-white ${styleKey === k ? "border-lime text-white" : "border-transparent text-fog"}`} onClick={() => showStyle(k)}>{label}</button>
              ))}
            </div>
            <pre className="m-0 min-h-[280px] overflow-x-auto bg-obsidian2 px-5 py-[18px] font-mono text-[0.9rem] leading-[1.55] text-[#e9e5ff] max-[700px]:min-h-0 max-[700px]:text-[0.82rem]"><code>{typed}</code></pre>
            <div className="overflow-x-auto border-t border-[#37324f] bg-night px-5 py-4 font-mono text-[0.95rem] whitespace-pre text-[#e9e5ff]"><span className="mb-1.5 block text-[0.75rem] font-bold tracking-[0.12em] text-lime uppercase">▶ output</span>{styleOut}</div>
          </div>
          <p className="text-muted" style={{ textAlign: "center" }}>Real Sydra code, real output —{" "}
            <Link href={`/playground?code=${encodeURIComponent(styleDemos[styleKey].code)}`}><strong>run and edit it yourself →</strong></Link></p>
        </motion.section>

        <motion.section {...inView} className="my-16"><h2 className="text-[2.1rem] font-bold tracking-[-0.02em]">Why would you download it?</h2>
          <p className="text-muted">Tap a card — each one shows a tiny real example.</p>
          <div className="my-[30px] grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-5 max-[700px]:grid-cols-1">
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
             "145 KB  source download\n8.9 MB  Linux executable","small enough for modest hardware"],
            ["learn","📚","Learn by running",<>Every <Link href="/tutorial">tutorial chapter</Link> has a “Try it yourself” button that opens the code in the <Link href="/playground">playground</Link>.</>,
             'print("Hello, Sydra!")',"Hello, Sydra!"],
          ] as const).map(([id, icon, title, body, code, out]) => {
            const open = openCard === id;
            return (
            <div key={id} className={`card icard rounded-[18px] p-[26px]${open ? " open" : ""}`}
              onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`); }}>
              <button type="button" className="relative z-[1] flex w-full cursor-pointer items-center gap-3.5 border-0 bg-transparent p-0 text-left text-inherit focus-visible:rounded-xl focus-visible:outline-3 focus-visible:outline-iris/60 focus-visible:outline-offset-4" aria-expanded={open}
                aria-controls={`card-${id}`} onClick={() => setOpenCard(open ? null : id)}>
                <span className="cardicon flex-none" aria-hidden="true">{icon}</span>
                <h3 className="relative z-[1] m-0 flex-1 text-[1.16rem] font-bold tracking-[-0.01em]">{title}</h3>
                <span className="cardchev grid h-[30px] w-[30px] flex-none place-items-center rounded-full font-black transition duration-300" aria-hidden="true">+</span>
              </button>
              <p className="relative z-[1] mt-3.5 text-muted [&_a]:font-bold [&_a]:text-iris-d dark:[&_a]:text-[#bdb4f2]">{body}</p>
              <AnimatePresence initial={false}>
              {open ? (
                <motion.div key="ex" id={`card-${id}`} className="relative z-[1] mt-4 overflow-hidden"
                  initial={{ height: 0, opacity: 0.9 }} animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0.9 }} transition={{ duration: 0.3, ease: "easeOut" }}>
                  <pre className="m-0 overflow-x-auto rounded-xl bg-obsidian px-4 py-3.5 font-mono text-[0.86rem] leading-[1.55] text-[#e9e5ff]"><code>{code}</code></pre>
                  <p className="mx-0.5 mt-2 mb-0 font-mono text-[0.86rem] text-muted"><b className="text-[#4c7a06] dark:text-lime">▶</b> {out}</p>
                </motion.div>
              ) : <p className="relative z-[1] mt-3.5 text-[0.85rem] font-bold text-[var(--accent)]">See a tiny example →</p>}
              </AnimatePresence>
            </div>
            );
          })}
        </div></motion.section>


        <motion.section {...inView} className="my-16" id="install"><h2 className="text-[2.1rem] font-bold tracking-[-0.02em]">Install Sydra properly</h2>
          <p className="max-w-[80ch] text-muted">Linux: the standalone executable, no Python setup. Everyone else: the 145 KB source zip (engine, REPL, examples, SydraPandas/NumPy/JSON, Windows build scripts; running from source needs Python 3). Compiled programs need no Python at all.</p>
          <p>
            <a className={btnPrimary} href="/sydra-linux-x86_64.tar.gz" download>⬇ Linux executable (8.9 MB, no Python needed)</a>
            <a className={btnGhost} href="/sydra-source.zip" download>⬇ Source code .zip (145 KB)</a>
          </p>
          <div className="mt-8 max-w-3xl overflow-hidden rounded-2xl border border-[#37324f] bg-obsidian shadow-[0_30px_60px_rgba(20,14,48,.30)]">
            <div className="flex flex-wrap items-center gap-3 bg-night px-4 py-2.5">
              <span className="inline-flex gap-2" aria-hidden="true"><i className="block h-3 w-3 rounded-full bg-[#ff5f57]" /><i className="block h-3 w-3 rounded-full bg-[#febc2e]" /><i className="block h-3 w-3 rounded-full bg-[#28c840]" /></span>
              <span className="font-mono text-[0.85rem] font-bold text-[#e9e5ff]">{installTab === "windows" ? "PowerShell" : "Terminal"}</span>
              <div className="ml-auto flex gap-1" role="tablist" aria-label="Operating system">
                {([["linux", "🐧 Linux / macOS"], ["windows", "🪟 Windows"], ["source", "📦 Source"]] as const).map(([k, label]) => (
                  <button key={k} role="tab" aria-selected={installTab === k} onClick={() => setInstallTab(k)}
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
                  <p className="mt-0">Download <code>sydra-source.zip</code>, unzip it (right-click → Extract All), open the <code>sydra</code> folder, type <code>cmd</code> in its address bar, then:</p>
                  <Cmd text={"sydra.bat run examples\hello.syd"} />
                  <p>With the <code>SydraSetup.exe</code> installer, PATH is set for you — open a <strong className="text-white">new</strong> CMD or PowerShell and verify:</p>
                  <Cmd text="sydra --version" />
                  <p className="mb-0 text-[0.92rem] text-fog">Honest status: <code>SydraSetup.exe</code> / <code>sydra.exe</code> (no Python needed) are produced by one script, <code>windows/build_windows.bat</code> in the source zip, on a Windows PC — a Windows .exe cannot be built on Linux. From source, add the unzipped folder to PATH (Settings → Environment Variables → Path → New) and <code>sydra --version</code> works anywhere.</p>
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

        <motion.section {...inView} className="my-16"><h2 className="text-[2.1rem] font-bold tracking-[-0.02em]">Honest limits</h2>
          <p>Sydra is young, and this page will not oversell it: interpreted Sydra is not faster than Python today, multiple inheritance does not work yet, <code>async</code> runs synchronously, macOS is untested on a real Mac, and there is no package registry or debugger yet. Full list in the <Link href="/docs#limits">documentation</Link>.</p></motion.section>

        <motion.section {...inView} className="my-16 rounded-2xl bg-[linear-gradient(135deg,#241f3d,#171423)] px-6 py-11 text-center text-[#f4f1ff] shadow-[0_24px_50px_rgba(33,29,46,.18)]"><h2 className="text-[2.1rem] font-bold tracking-[-0.02em]">Curious what is inside?</h2>
          <p className="text-muted">Install it in a minute, or open the playground, change a number, press Run. That is the fastest way to judge a language.</p>
          <a className={btnPrimary} href="/sydra-source.zip" download>⬇ Download &amp; Install</a>
          <Link className={btnGhostHero} href="/playground">▶ Open the Playground</Link>
          <Link className={btnGhostHero} href="/tutorial">Read the Tutorial</Link>
        </motion.section>
      </main>
    </>
  );
}
