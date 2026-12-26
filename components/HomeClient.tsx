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
        <span className="eyebrow fade">Free · Open source · No Python needed on Linux</span>
        <h1 className="fade d1">The language you<br /><span className="accent">already almost know.</span></h1>
        <p className="lead fade d2">Python&apos;s ease, JavaScript&apos;s flow, Dart&apos;s structure — one coherent syntax, from first script to real app.</p>
        <div className="fade d3">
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
        <div className="demo macwin fade d3">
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
      </div></div>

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
          <path className={`flow python${mergeKey === "python" ? " on" : ""}`} d="M0 22 C90 22 130 75 220 75" />
          <path className={`flow js${mergeKey === "js" ? " on" : ""}`} d="M0 75 L220 75" />
          <path className={`flow dart${mergeKey === "dart" ? " on" : ""}`} d="M0 128 C90 128 130 75 220 75" />
        </svg>
        <div className="orb sydra" title="Sydra"><span>S</span><small>Sydra</small></div>
      </div>
      <p className="merge-cap" aria-live="polite">
        {mergeKey === "python" && "Python's ease — readable, friendly, quick to write."}
        {mergeKey === "js" && "JavaScript's flow — templates, arrows, familiar braces."}
        {mergeKey === "dart" && "Dart's structure — typed classes and null safety."}
        {" "}<strong>One language: Sydra.</strong>
      </p>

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

        <section className="reveal"><h2>Why would you download it?</h2><div className="grid">
          <div className="card"><h3>🧠 Nothing new to memorise</h3><p>Already know Python, JavaScript or Dart? You can read Sydra today. Typed or untyped, your choice per variable.</p></div>
          <div className="card"><h3>🛡️ Null safety built in</h3><p><code>String? nickname;</code> — the compiler mindset of Dart, without giving up Python&apos;s ease.</p></div>
          <div className="card"><h3>📦 Data work included</h3><p>SydraPandas, SydraNumPy and SydraJSON ship in the download. Filter, group and analyse data in a few lines.</p></div>
          <div className="card"><h3>🚀 Ships as an executable</h3><p>Interpret instantly while learning, or compile <code>.syd</code> to a native program that needs no Python installed.</p></div>
          <div className="card"><h3>🪶 Light core, edge-friendly</h3><p>The core stays small for modest hardware and edge devices. Heavier tools live in optional packages, not in your way.</p></div>
          <div className="card"><h3>📚 Learn by running</h3><p>Every <Link href="/tutorial">tutorial chapter</Link> has a “Try it yourself” button that opens the code in the <Link href="/playground">playground</Link>.</p></div>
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
