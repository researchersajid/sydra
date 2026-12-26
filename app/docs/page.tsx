import type { Metadata } from "next";
import Link from "next/link";
import { chapters } from "@/lib/data";

export const metadata: Metadata = {
  title: "Sydra Documentation — install and language reference",
  description: "Full English documentation for the Sydra programming language: install on Windows/Linux/macOS, variables, null safety, functions, classes, error handling, packages, REPL, compiler, safe mode and honest limits.",
};

export default function Page() {
  return (
    <main className="page wide docs">
      <h1>Documentation</h1>
      <p className="muted" style={{ fontSize: "1.1rem" }}>
        The full English reference for Sydra. Everything below runs exactly as shown — open any
        example in the <Link href="/playground">playground</Link> to try it. Prefer learning step by
        step? Start with the <Link href="/tutorial">tutorial</Link>.
      </p>
      <div className="layout3">
        <aside className="side docside">
          <p className="sidehead">Documentation</p>
          <a href="#install">Install</a>
          <a href="#first">First program</a>
          {chapters.map((c) => <a key={c.id} href={`#ref-${c.id}`}>{c.title}</a>)}
          <a href="#repl-compiler">REPL &amp; compiler</a>
          <a href="#packages">Packages</a>
          <a href="#safe">Safe mode</a>
          <a href="#limits">Honest limits</a>
          <p className="sidehead">More</p>
          <Link href="/tutorial">Tutorial</Link>
          <Link href="/playground">Playground</Link>
          <a href="/SYDRA_BOOK.md">Book (Bengali, optional)</a>
        </aside>
        <div className="maincol">
          <h2 id="install">Install</h2>
          <p><strong>Linux / macOS — one line:</strong> copy this, paste it in a terminal and press Enter. It downloads Sydra automatically, verifies the checksum and installs it; no file to download by hand. Linux gets the standalone executable (no Python); macOS gets the source install (Python 3 required, untested on a real Mac). Then <code>sydra</code> works from any terminal, like Python.</p>
          <pre className="plain"><code>{`curl -fsSL https://sydra-lang.vercel.app/install.sh | sh

# open a NEW terminal, then verify:
sydra --version         # prints: Sydra 0.1.0
sydra repl`}</code></pre>
          <p>Prefer downloading the file yourself? Then extract and install:</p>
          <pre className="plain"><code>{`tar -xzf sydra-linux-x86_64.tar.gz
cd sydra-linux-x86_64
./install.sh            # installs to ~/.local/bin (--system for /usr/local/bin)

# open a NEW terminal, then verify:
sydra --version         # prints: Sydra 0.1.0
sydra run examples/hello.syd
sydra repl`}</code></pre>
          <p><a className="btn primary" href="/sydra-linux-x86_64.tar.gz" download>⬇ Linux executable (8.9 MB)</a></p>
          <p><strong>Windows:</strong> run <code>SydraSetup.exe</code> (adds <code>sydra</code> to PATH), open a <strong>new</strong> CMD or PowerShell, and verify:</p>
          <pre className="plain"><code>{`sydra --version         # prints: Sydra 0.1.0
sydra repl
sydra run examples\\hello.syd`}</code></pre>
          <p><strong>macOS / from source (Python 3 required):</strong> download the source zip, unzip, install.</p>
          <pre className="plain"><code>{`unzip sydra-source.zip && cd sydra
./install.sh
sydra --version         # in a new terminal: Sydra 0.1.0
sydra run examples/hello.syd`}</code></pre>
          <p><a className="btn primary" href="/sydra-source.zip" download>⬇ Source code .zip (145 KB)</a></p>
          <p className="muted">Honest Windows status: <code>SydraSetup.exe</code> / <code>sydra.exe</code> (no Python needed) are produced by one script, <code>windows/build_windows.bat</code> in the source zip, run on a Windows PC — a Windows .exe cannot be built on Linux. Until that build is attached, the source route above is the Windows install.</p>

          <h2 id="first">First program</h2>
          <pre className="plain"><code>{`String name = "Ayesha";
var city = "Dhaka";
print("Hello, \${name} from \${city}!");
print(add(10, 32));

int add(int a, int b) {
    return a + b;
}`}</code></pre>
          <p className="muted">Output:</p>
          <pre className="plain outp"><code>{`Hello, Ayesha from Dhaka!
42`}</code></pre>
          <p>No <code>main()</code> is required — code runs top to bottom, like Python. Files end in <code>.syd</code>.</p>

          <h2>Language reference</h2>
          <p>Sydra combines the familiar parts of Python, JavaScript and Dart. Typed or untyped variables, null safety, classes with single inheritance, <code>implements</code>, getters/setters, <code>static</code>, enums, <code>try</code>/<code>catch</code>/<code>finally</code> (Python-style <code>except</code> also works), list comprehensions, slicing, spread, destructuring and template strings.</p>
          {chapters.map((c) => (
            <section key={c.id}>
              <h2 id={`ref-${c.id}`}>{c.title}</h2>
              <p>{c.body}</p>
              <pre className="plain"><code>{c.code}</code></pre>
              <p className="muted">Output:</p>
              <pre className="plain outp"><code>{c.out}</code></pre>
              <p><Link className="try" href={`/playground?code=${encodeURIComponent(c.code)}`}>▶ Try it yourself in the playground</Link></p>
            </section>
          ))}

          <h2 id="repl-compiler">REPL &amp; compiler</h2>
          <p>The interactive REPL lets you try code line by line. The compiler turns a <code>.syd</code> program into a standalone native executable (via C) that needs no Python at run time; building needs a C compiler on the build machine.</p>
          <pre className="plain"><code>{`./sydra repl
./sydra compile app.syd -o app
./app
# from source instead:
python3 sydra.py repl
python3 sydra.py compile examples/hello.syd -o hello`}</code></pre>

          <h2 id="packages">Packages</h2>
          <p>SydraNumPy, SydraPandas and SydraJSON are bundled in the download and written in Sydra itself. The core stays deliberately small and light for modest hardware and edge devices; heavier tools live in optional packages.</p>
          <pre className="plain"><code>{`import sydrapandas as pd;
var df = pd.read_csv("examples/students.csv");
print(df[df["score"] > 80].show());
print(df.groupby("city").mean().show());`}</code></pre>
          <p className="muted">There is no package registry (pip/npm equivalent) yet — see honest limits.</p>

          <h2 id="safe">Safe mode</h2>
          <pre className="plain"><code>python3 sydra.py --safe program.syd</code></pre>
          <p>Safe mode is defence-in-depth for semi-trusted code: only pure-computation imports are allowed (such as <code>math</code>, <code>random</code>, <code>json</code>), private/dunder attribute access is blocked, and file access is confined to the current directory tree. Normal interpreted mode is <strong>not</strong> a sandbox — run only code you trust, exactly as with Python. The browser <Link href="/playground">playground</Link> always runs in safe mode.</p>

          <h2 id="limits">Honest limits</h2>
          <ul>
            <li>Interpreted Sydra is not faster than Python today (slower on the author&apos;s machine). Compiled programs are native, with no benchmark crown claimed.</li>
            <li>Multiple inheritance does not work yet; single, multilevel and hierarchical inheritance do.</li>
            <li><code>async</code>/<code>await</code> syntax exists but runs synchronously; no real event loop yet.</li>
            <li>macOS is untested on a real Mac. Windows and Linux are tested.</li>
            <li>No package registry (pip/npm equivalent) and no debugger yet.</li>
            <li>The standard library is small compared with Python&apos;s.</li>
          </ul>
          <p className="muted">Optional extra: a 25-chapter book in Bengali ships in the download and is <a href="/SYDRA_BOOK.md">available here (Bengali)</a>. This English documentation is the main reference.</p>
        </div>
        <aside className="rail">
          <div className="railcard">
            <p className="sidehead">On this page</p>
            <a href="#install">Install</a>
            <a href="#first">First program</a>
            <a href="#repl-compiler">REPL &amp; compiler</a>
            <a href="#packages">Packages</a>
            <a href="#safe">Safe mode</a>
            <a href="#limits">Honest limits</a>
          </div>
          <div className="railcard">
            <p className="sidehead">Quick start</p>
            <Link href="/playground">▶ Open the playground</Link>
            <a href="/sydra-source.zip" download>⬇ Download Sydra (145 KB)</a>
            <Link href="/tutorial">Step-by-step tutorial</Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
