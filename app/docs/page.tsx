import type { Metadata } from "next";
import Link from "next/link";
import { chapters } from "@/lib/data";
import { btnPrimary, codeBlock, layout3, outBlock, page, railCard, sideBox, sideHead, sideLink } from "@/lib/ui";

const h2 = "mt-10 scroll-mt-20 border-b border-line pb-1.5 text-[2.1rem] leading-tight font-bold max-[700px]:text-[1.65rem] tracking-[-0.02em]";

export const metadata: Metadata = {
  title: "Sydra Documentation — install and language reference",
  description: "Full English documentation for the Sydra programming language — Python ease, JavaScript flow, Dart structure, Rust visible errors, Go teamwork: install on Windows/Linux/macOS, variables, null safety, functions, classes, async, packages, REPL, compiler, safe mode and honest limits.",
};

export default function Page() {
  return (
    <main className={page}>
      <h1 className="my-[0.4em] text-[2.4rem] max-[700px]:text-[1.9rem] leading-[1.08] font-extrabold tracking-[-0.03em]">Documentation</h1>
      <p className="text-[1.1rem] text-muted">
        The full English reference for Sydra. Everything below runs exactly as shown — open any
        example in the <Link href="/playground">playground</Link> to try it. Prefer learning step by
        step? Start with the <Link href="/tutorial">tutorial</Link>.
      </p>
      <div className={layout3}>
        <aside className={`${sideBox} max-[900px]:static max-[900px]:max-h-none`}>
          <p className={sideHead}>Documentation</p>
          <a href="#install" className={sideLink}>Install</a>
          <a href="#first" className={sideLink}>First program</a>
          {chapters.map((c) => <a key={c.id} href={`#ref-${c.id}`} className={sideLink}>{c.title}</a>)}
          <a href="#repl-compiler" className={sideLink}>REPL &amp; compiler</a>
          <a href="#packages" className={sideLink}>Packages</a>
          <a href="#safe" className={sideLink}>Safe mode</a>
          <a href="#limits" className={sideLink}>Honest limits</a>
          <p className={sideHead}>More</p>
          <Link href="/tutorial" className={sideLink}>Tutorial</Link>
          <Link href="/playground" className={sideLink}>Playground</Link>
          <Link href="/book" className={`${sideLink} font-bold`}>📖 The Complete Book</Link>
          <Link href="/book#pdf" className={sideLink}>📖 Book PDF — read here</Link>
        </aside>
        <div className="min-w-0 [&_li]:max-w-[80ch] [&_p]:max-w-[80ch]">
          <h2 id="install" className={h2}>Install</h2>
          <p><strong>Linux / macOS — one line:</strong> copy this, paste it in a terminal and press Enter. It downloads Sydra automatically, verifies the checksum and installs it; no file to download by hand. Linux gets the standalone executable (no Python); macOS gets the source install (Python 3 required, untested on a real Mac). Then <code>sydra</code> works from any terminal, like Python.</p>
          <pre className={codeBlock}><code>{`curl -fsSL https://sydra-lang.vercel.app/install.sh | sh

# open a NEW terminal, then verify:
sydra --version         # prints: Sydra 0.2.0
sydra repl`}</code></pre>
          <p>Prefer downloading the file yourself? Then extract and install:</p>
          <pre className={codeBlock}><code>{`tar -xzf sydra-linux-x86_64.tar.gz
cd sydra-linux-x86_64
./install.sh            # installs to ~/.local/bin (--system for /usr/local/bin)

# open a NEW terminal, then verify:
sydra --version         # prints: Sydra 0.2.0
sydra run examples/hello.syd
sydra repl`}</code></pre>
          <p><a className={btnPrimary} href="/sydra-linux-x86_64.tar.gz" download>⬇ Linux executable (11.6 MB)</a></p>
          <p><strong>Windows — one line (PowerShell):</strong> downloads <code>SydraSetup.exe</code> and runs the installer, which adds <code>sydra</code> to PATH automatically. No Python needed. Or download <a href="https://github.com/researchersajid/sydra/releases/latest/download/SydraSetup.exe">SydraSetup.exe</a> directly.</p>
          <pre className={codeBlock}><code>irm https://sydra-lang.vercel.app/install.ps1 | iex</code></pre>
          <p>Then open a <strong>new</strong> CMD or PowerShell, and verify:</p>
          <pre className={codeBlock}><code>{`sydra --version         # prints: Sydra 0.2.0
sydra repl
sydra run examples\\hello.syd`}</code></pre>
          <p><strong>macOS / from source (Python 3 required):</strong> download the source zip, unzip, install.</p>
          <pre className={codeBlock}><code>{`unzip sydra-source.zip && cd sydra
./install.sh
sydra --version         # in a new terminal: Sydra 0.2.0
sydra run examples/hello.syd`}</code></pre>
          <p><a className={btnPrimary} href="/sydra-source.zip" download>⬇ Source code .zip (1.1 MB)</a></p>
          <p className="text-muted">Honest Windows status: <code>SydraSetup.exe</code> / <code>sydra.exe</code> v0.2.0 installer was built and verified on the author&apos;s Windows machine (Sydra 0.2.0, hello example); its public upload is pending transfer from that machine, so the PowerShell one-line install may still fetch the previous release until then. The installer is unsigned, so SmartScreen may show an &quot;unknown publisher&quot; warning.</p>

          <h2 id="first" className={h2}>First program</h2>
          <pre className={codeBlock}><code>{`name = "Ayesha"
city = "Dhaka"
say("Hello, $name from $city!")
fn add(a, b) => a + b
say(add(10, 32))`}</code></pre>
          <p className="text-muted">Output:</p>
          <pre className={outBlock}><code>{`Hello, Ayesha from Dhaka!
42`}</code></pre>
          <p>Native Sydra is the least-typing style: <code>say</code>, <code>keep</code>/<code>each</code>, <code>safe</code>, <code>read</code>/<code>write</code>, <code>json</code>, <code>serve</code> — measured fewer characters than Python on 15 common tasks (533 vs 933). No <code>main()</code> is required — code runs top to bottom, like Python. Files end in <code>.syd</code>.</p>

          <h2 className={h2}>Language reference</h2>
          <p>Sydra takes the best idea of five languages: Python ease, JavaScript flow, Dart structure, Rust visible errors (<code>Ok</code>/<code>Err</code>, <code>Some</code>/<code>None_()</code> — failure you can see and handle) and Go teamwork (<code>spawn</code> starts a job now, <code>Channel</code> is a pipe between jobs), plus human-level words like <code>reverse</code> and <code>average</code> — one word, the job is done. Typed or untyped variables, null safety, classes with multiple inheritance, <code>implements</code>, getters/setters, <code>static</code>, enums, <code>try</code>/<code>catch</code>/<code>finally</code> (Python-style <code>except</code> also works), list comprehensions, slicing, spread, destructuring and template strings.</p>
          {chapters.map((c) => (
            <section key={c.id}>
              <h2 id={`ref-${c.id}`} className={h2}>{c.title}</h2>
              <p>{c.body}</p>
              <pre className={codeBlock}><code>{c.code}</code></pre>
              <p className="text-muted">Output:</p>
              <pre className={outBlock}><code>{c.out}</code></pre>
              <p><Link className="font-bold text-iris-d dark:text-[#bdb4f2]" href={`/playground?code=${encodeURIComponent(c.code)}`}>▶ Try it yourself in the playground</Link></p>
            </section>
          ))}

          <h2 id="repl-compiler" className={h2}>REPL &amp; compiler</h2>
          <p>The interactive REPL lets you try code line by line. The compiler turns a <code>.syd</code> program into a standalone native executable (via C) that needs no Python at run time; building needs a C compiler on the build machine. Human-level words work compiled; <code>async</code>, <code>spawn</code>, <code>Channel</code> and <code>Ok</code>/<code>Err</code> are interpreted-only today and the compiler rejects them with a clear message.</p>
          <pre className={codeBlock}><code>{`./sydra repl
./sydra compile app.syd -o app
./app
# from source instead:
python3 sydra.py repl
python3 sydra.py compile examples/hello.syd -o hello`}</code></pre>

          <h2 id="packages" className={h2}>Packages</h2>
          <p>Twelve packages are published on PyPI (SydraPandas, SydraNumPy, SydraJSON, SydraWeb, SydraDB, SydraCLI, SydraValidate, SydraCache, SydraVector, SydraQueue, SydraCSV, SydraLog) and bundled in the source download, written in Sydra itself. The core stays deliberately small and light for modest hardware and edge devices; heavier tools live in optional packages.</p>
          <pre className={codeBlock}><code>{`import sydrapandas as pd;
var df = pd.read_csv("examples/students.csv");
print(df[df["score"] > 80].show());
print(df.groupby("city").mean().show());`}</code></pre>
          <p><strong>Built-in libraries — no install needed.</strong> Like Python, these import directly (also in safe mode): <code>math</code>, <code>random</code>, <code>time</code>, <code>json</code>, <code>statistics</code>, <code>datetime</code>, <code>collections</code>, <code>itertools</code>, <code>string</code>, <code>decimal</code>, <code>fractions</code>.</p>
          <pre className={codeBlock}><code>{`import math;
print(math.sqrt(144));   // 12
import statistics;
print(statistics.mean([10, 20, 30]));   // 20`}</code></pre>
          <p><strong>Packages — download with <code>sydra add</code>.</strong> Download more packages from the internet, uv-style — the registry is hosted free on this site, every download is SHA-256 verified, and packages install to <code>~/.sydra/packages/</code>:</p>
          <pre className={codeBlock}><code>{`sydra add sydrapandas        # uv-style; also: sydra add sydranumpy sydrajson
sydra pkg list          # what is available
sydra pkg installed     # what is on this machine
sydra pkg remove sydrapandas # uninstall`}</code></pre>
          <p>Then import it by its package name:</p>
          <pre className={codeBlock}><code>{`import sydrapandas as pd;
var df = pd.read_csv("students.csv");
print(df[df["score"] > 80].show());`}</code></pre>
          <p className="text-muted"><code>sydra add sydrapandas</code> installs SydraPandas, <code>sydra add sydranumpy</code> installs SydraNumPy, <code>sydra add sydrajson</code> installs SydraJSON — import them by their package names: <code>import sydrapandas as pd;</code>, <code>import sydranumpy as np;</code>, <code>import sydrajson;</code>. This ships in the source download and the standalone Linux executable.</p>

          <h2 id="safe" className={h2}>Safe mode</h2>
          <pre className={codeBlock}><code>python3 sydra.py --safe program.syd</code></pre>
          <p>Safe mode is defence-in-depth for semi-trusted code: only pure-computation imports are allowed (such as <code>math</code>, <code>random</code>, <code>json</code>), private/dunder attribute access is blocked, and file access is confined to the current directory tree. Normal interpreted mode is <strong>not</strong> a sandbox — run only code you trust, exactly as with Python. The browser <Link href="/playground">playground</Link> always runs in safe mode.</p>

          <h2 id="limits" className={h2}>Honest limits</h2>
          <ul>
            <li>Interpreted Sydra is not faster than Python today. Compiled Sydra is native and fast in our published benchmarks; Rust and Go are not beaten and no such claim is made until it is measured on a real machine, including the author&apos;s Windows machine.</li>
            <li><code>spawn</code>/<code>Channel</code> (Go teamwork) and <code>Ok</code>/<code>Err</code>/<code>Some</code>/<code>None_()</code> (Rust visible errors) run in interpreted mode today; compiled mode rejects them clearly. Human-level words (<code>reverse</code>, <code>average</code>, ...) run in both modes.</li>
            <li>Multiple inheritance works (<code>class Duck extends Flyer, Swimmer</code>, C3 method order like Python, cooperative <code>super</code>) in interpreted and compiled mode. Inherited <code>static</code> members are not yet visible through a subclass.</li>
            <li><code>async</code>/<code>await</code> is truly concurrent in interpreted mode: calling an async function starts a task, <code>await</code> waits for it, and <code>delay(ms)</code>/<code>waitAll([...])</code> are built in. Tasks overlap <em>waiting</em> (sleep, file, network), not CPU maths. Compiled mode rejects async with a clear error for now.</li>
            <li>macOS is untested on a real Mac. Windows and Linux are tested.</li>
            <li>The package registry is young: no version pinning or publishing by others yet. No debugger yet.</li>
            <li>The standard library is small compared with Python&apos;s.</li>
          </ul>
          <p className="text-muted">Read the full book: <Link href="/book"><strong>Sydra — The Complete Book</strong> on the web</Link> or <Link href="/book#pdf">read / download the PDF here</Link>.</p>
        </div>
        <aside className="sticky top-[76px] grid gap-4 max-[1240px]:hidden">
          <div className={railCard}>
            <p className={sideHead}>On this page</p>
            <a href="#install" className={sideLink}>Install</a>
            <a href="#first" className={sideLink}>First program</a>
            <a href="#repl-compiler" className={sideLink}>REPL &amp; compiler</a>
            <a href="#packages" className={sideLink}>Packages</a>
            <a href="#safe" className={sideLink}>Safe mode</a>
            <a href="#limits" className={sideLink}>Honest limits</a>
          </div>
          <div className={railCard}>
            <p className={sideHead}>Quick start</p>
            <Link href="/playground" className={sideLink}>▶ Open the playground</Link>
            <a href="/sydra-source.zip" download className={sideLink}>⬇ Download Sydra (1.1 MB)</a>
            <Link href="/tutorial" className={sideLink}>Step-by-step tutorial</Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
