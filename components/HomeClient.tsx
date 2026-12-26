"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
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
    <button
      onClick={async () => {
        try { await navigator.clipboard.writeText(text); } catch { /* clipboard unavailable */ }
        setLabel("Copied ✓");
        setTimeout(() => setLabel("Copy"), 1500);
      }}
    >{label}</button>
  );
}
export function Cmd({ text }: { text: string }) {
  return <div className="cmd"><code>{text}</code><CopyButton text={text} /></div>;
}

export default function HomeClient() {
  const [heroKey, setHeroKey] = useState("students");
  const [mergeKey, setMergeKey] = useState("python");
  const [styleKey, setStyleKey] = useState("python");
  const [openCard, setOpenCard] = useState<string | null>(null);
  const [typed, setTyped] = useState(styleDemos.python.code);
  const [styleOut, setStyleOut] = useState(styleDemos.python.out);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.12 },
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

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
      <div className="hero"><div className="wrap">
        <div className="hero-grid">
          <div className="hero-copy">
            <span className="eyebrow fade">Free · Open source · No Python needed on Linux</span>
            <h1 className="fade d1">The language you<br /><span className="accent">already almost know.</span></h1>
            <p className="lead fade d2">Python&apos;s ease, JavaScript&apos;s flow, Dart&apos;s structure — one coherent syntax, from first script to real app.</p>
            <div className="hero-btns fade d3">
              <a className="btn primary" href="/sydra-source.zip" download>⬇ Download &amp; Install</a>
              <Link className="btn ghost" href="/playground">▶ Try in Browser</Link>
              <Link className="btn ghost" href="/tutorial">Get Started</Link>
            </div>
            <div className="stats fade d3">
              <div><b>145 KB</b>source download</div>
              <div><b>3 styles</b>Python · JS · Dart</div>
              <div><b>14 chapters</b>step-by-step tutorial</div>
              <div><b>2 ways to run</b>interpret or compile</div>
            </div>
          </div>
          <div className="hero-demo fade d3">
            <div className="demo macwin">
              <div className="bar">
                <span className="dots" aria-hidden="true"><i className="r" /><i className="y" /><i className="g" /></span>
                <span className="fname">main.syd</span>
                <span className="real">real code · real output</span>
              </div>
              <pre><code>{hero.code}</code></pre>
              <div className="out"><span className="lbl">▶ output</span>{hero.out}</div>
            </div>
            <div className="chips">
              {chips.map(([k, label]) => (
                <button key={k} className={heroKey === k ? "on" : ""} onClick={() => setHeroKey(k)}>{label}</button>
              ))}
            </div>
            <p className="runline">A few lines, a clear result — that is the point.{" "}
              <Link href={`/playground?code=${encodeURIComponent(hero.code)}`}><strong>Run and edit it yourself →</strong></Link></p>
          </div>
        </div>

      <div className="merge3" aria-label="Python, JavaScript and Dart merge into Sydra">
        <div className="merge-src">
          {([["python", "Py", "Python"], ["js", "JS", "JavaScript"], ["dart", "Dart", "Dart"]] as const).map(([k, badge, name]) => (
            <button key={k} type="button" className={`orb ${k}${mergeKey === k ? " on" : ""}`}
              onMouseEnter={() => setMergeKey(k)} onFocus={() => setMergeKey(k)} onClick={() => setMergeKey(k)}
              aria-pressed={mergeKey === k} title={name}>
              <span>{badge}</span><small>{name}</small>
            </button>
          ))}
        </div>
        <svg className="merge-lines" viewBox="0 0 220 150" aria-hidden="true" preserveAspectRatio="none">
          <path id="flow-python" className={`flow python${mergeKey === "python" ? " on" : ""}`} d="M0 22 C90 22 130 75 220 75" />
          <path id="flow-js" className={`flow js${mergeKey === "js" ? " on" : ""}`} d="M0 75 L220 75" />
          <path id="flow-dart" className={`flow dart${mergeKey === "dart" ? " on" : ""}`} d="M0 128 C90 128 130 75 220 75" />
          {/* Energy particles: power travelling from each language into
              Sydra. Two waves per 4s loop, staggered per language; the
              Sydra orb's grow animation (same 4s cycle in globals.css)
              swells as each wave arrives, then settles and repeats. */}
          {([["python", "#f5d13d", 0], ["js", "#a78bfa", 0.35], ["dart", "#38bdf8", 0.7]] as const).flatMap(([k, fill, delay]) =>
            [0, 2].map((wave) => {
              // One 4s cycle for everything: travel takes the first 1.6s
              // (40%), then the particle waits invisible. Negative begin
              // phase-shifts each wave inside the shared loop.
              const begin = `${-((4 - (delay + wave)) % 4)}s`;
              return (
              <circle key={`${k}-${wave}`} className={`particle ${k}${mergeKey === k ? " on" : ""}`} r="3.6" fill={fill} opacity="0">
                <animateMotion dur="4s" begin={begin} repeatCount="indefinite"
                  keyPoints="0;1;1" keyTimes="0;0.4;1" calcMode="spline" keySplines="0.45 0 0.8 0.6;0 0 1 1">
                  <mpath href={`#flow-${k}`} />
                </animateMotion>
                <animate attributeName="opacity" dur="4s" begin={begin} repeatCount="indefinite"
                  values="0;1;1;0;0" keyTimes="0;0.06;0.33;0.4;1" />
                <animate attributeName="r" dur="4s" begin={begin} repeatCount="indefinite"
                  values="2.4;3.8;5.2;5.2" keyTimes="0;0.28;0.4;1" />
              </circle>
              );
            }),
          )}
        </svg>
        <div className="orb sydra" title="Sydra">
          <span className="ripple" aria-hidden="true" />
          <span className="ripple r2" aria-hidden="true" />
          <span>S</span><small>Sydra</small>
        </div>
      </div>
      <p className="merge-cap" aria-live="polite">
        {mergeKey === "python" && "Python's ease — readable, friendly, quick to write."}
        {mergeKey === "js" && "JavaScript's flow — templates, arrows, familiar braces."}
        {mergeKey === "dart" && "Dart's structure — typed classes and null safety."}
        {" "}<strong>One language: Sydra.</strong>
      </p>
      </div></div>

      <main className="wrap">
        <section className="reveal"><h2>Familiar from line one</h2>
          <p className="muted">Write Sydra in the style you already think in — same language underneath.</p>
          <div className="stylesdemo">
            <div className="tabs" role="tablist">
              {tabs.map(([k, label]) => (
                <button key={k} className={styleKey === k ? "on" : ""} onClick={() => showStyle(k)}>{label}</button>
              ))}
            </div>
            <pre><code>{typed}</code></pre>
            <div className="out"><span className="lbl">▶ output</span>{styleOut}</div>
          </div>
          <p className="muted" style={{ textAlign: "center" }}>Real Sydra code, real output —{" "}
            <Link href={`/playground?code=${encodeURIComponent(styleDemos[styleKey].code)}`}><strong>run and edit it yourself →</strong></Link></p>
        </section>

        <section className="reveal"><h2>Why would you download it?</h2>
          <p className="muted">Tap a card — each one shows a tiny real example.</p>
          <div className="grid">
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
            <div key={id} className={`card icard${open ? " open" : ""}`}
              onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`); }}>
              <button type="button" className="cardtoggle" aria-expanded={open}
                aria-controls={`card-${id}`} onClick={() => setOpenCard(open ? null : id)}>
                <span className="cardicon" aria-hidden="true">{icon}</span>
                <h3>{title}</h3>
                <span className="cardchev" aria-hidden="true">+</span>
              </button>
              <p>{body}</p>
              {open ? (
                <div className="cardexpand" id={`card-${id}`}>
                  <pre><code>{code}</code></pre>
                  <p className="cardout"><b>▶</b> {out}</p>
                </div>
              ) : <p className="cardhint">See a tiny example →</p>}
            </div>
            );
          })}
        </div></section>

        <svg className="braid" viewBox="0 0 560 36" aria-hidden="true"><path d="M0 6 C140 6 200 18 300 18 L560 18" fill="none" stroke="#e8c832" strokeWidth="2.5" /><path d="M0 18 L560 18" fill="none" stroke="#7c6cf0" strokeWidth="2.5" /><path d="M0 30 C140 30 200 18 300 18 L560 18" fill="none" stroke="#38bdf8" strokeWidth="2.5" /></svg>

        <section className="reveal" id="install"><h2>Install Sydra properly</h2>
          <p><a className="btn primary" href="/sydra-linux-x86_64.tar.gz" download>⬇ Linux executable (8.9 MB, no Python needed)</a>
          <a className="btn ghost" href="/sydra-source.zip" download>⬇ Source code .zip (145 KB)</a></p>
          <p className="muted"><strong>Which download?</strong> Linux users: the standalone <code>sydra</code> executable — unzip, run, no Python setup. Everyone else: the source zip (plain text, 581 KB across 36 files: engine, REPL, examples, SydraPandas/NumPy/JSON packages, the full book, and the Windows build scripts). Windows: <code>SydraSetup.exe</code> / <code>sydra.exe</code> need no Python either — honest status, that build is produced by one script (<code>windows/build_windows.bat</code> in the source zip) on a Windows PC, because a Windows .exe cannot be built on Linux.</p>
          <p><strong>Requirement, honestly:</strong> the Linux executable and the Windows .exe need <strong>no Python</strong>. Running from source needs <strong>Python 3</strong>. Compiled mode turns your <code>.syd</code> program into a standalone executable that needs no Python.</p>

          <h3>Windows</h3>
          <pre className="code">{`1. Download sydra-source.zip and unzip it (right-click → Extract All)
2. Open the unzipped "sydra" folder
3. In that folder's address bar type:  cmd   and press Enter
4. Run your first program:`}</pre>
          <Cmd text={"sydra.bat run examples\\hello.syd"} />
          <p className="muted">With the <code>SydraSetup.exe</code> installer, PATH is set for you: open a <strong>new</strong> CMD or PowerShell and verify the install like Python — <code>sydra --version</code> prints <code>Sydra 0.1.0</code>. From source instead, add the unzipped folder to your PATH (Windows Settings → Environment Variables → Path → New → paste the folder path), then <code>sydra --version</code> works in any terminal.</p>

          <h3>Linux / macOS — one-line install</h3>
          <p className="muted"><strong>One line — copy, paste in a terminal, press Enter.</strong> It downloads Sydra automatically, verifies the checksum and installs it. No file to download by hand. Linux gets the standalone executable (no Python); macOS gets the source install (Python 3 required, untested on a real Mac):</p>
          <Cmd text="curl -fsSL https://sydra-lang.vercel.app/install.sh | sh" />
          <p className="muted">Prefer downloading the file yourself? Then:</p>
          <Cmd text="tar -xzf sydra-linux-x86_64.tar.gz && cd sydra-linux-x86_64" />
          <Cmd text="./install.sh" />
          <p className="muted">That installs <code>sydra</code> into <code>~/.local/bin</code> and adds it to your PATH (<code>./install.sh --system</code> for <code>/usr/local/bin</code>). Open a <strong>new</strong> terminal and verify, like Python:</p>
          <Cmd text="sydra --version" />
          <Cmd text="sydra run examples/hello.syd" />
          <Cmd text="sydra repl" />
          <p className="muted">64-bit Linux, glibc 2.39+.</p>

          <h3>Linux / macOS (from source)</h3>
          <Cmd text="unzip sydra-source.zip && cd sydra" />
          <Cmd text="./install.sh" />
          <Cmd text="sydra --version" />
          <Cmd text="sydra run examples/hello.syd" />
          <p className="muted">The REPL lets you try code interactively, line by line. To compile a standalone executable: <code>./sydra compile app.syd</code> (Windows: <code>sydra.bat compile app.syd</code>).</p>
        </section>

        <section className="reveal"><h2>Honest limits</h2>
          <p>Sydra is young, and this page will not oversell it: interpreted Sydra is not faster than Python today, multiple inheritance does not work yet, <code>async</code> runs synchronously, macOS is untested on a real Mac, and there is no package registry or debugger yet. Full list in the <Link href="/docs#limits">documentation</Link>.</p></section>

        <section className="cta reveal"><h2>Curious what is inside?</h2>
          <p className="muted">Install it in a minute, or open the playground, change a number, press Run. That is the fastest way to judge a language.</p>
          <a className="btn primary" href="/sydra-source.zip" download>⬇ Download &amp; Install</a>
          <Link className="btn ghost" href="/playground">▶ Open the Playground</Link>
          <Link className="btn ghost" href="/tutorial">Read the Tutorial</Link>
        </section>
      </main>
    </>
  );
}
