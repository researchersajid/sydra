import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Download Sydra — free, open source",
  description: "Download Sydra: Linux standalone executable (no Python needed) or the 145 KB source zip with engine, REPL, examples and packages. By Md. Sajedur Rahman.",
};

export default function Page() {
  return (
    <main className="page wide">
      <h1>Download Sydra</h1>
      <p className="muted">Free and open source (MIT). Install it properly and use everything — interpreter, REPL, compiler, SydraPandas/NumPy/JSON.</p>
      <div className="grid">
        <div className="card">
          <h3>🐧 Linux executable</h3>
          <p>Standalone <code>sydra</code> binary, 8.9 MB. No Python needed. 64-bit Linux, glibc 2.39+.</p>
          <p><strong>One line (Linux &amp; macOS):</strong> copy, paste in a terminal, press Enter — it downloads and installs automatically. macOS uses the source install (Python 3 required):</p>
          <pre className="plain"><code>curl -fsSL https://sydra-lang.vercel.app/install.sh | sh</code></pre>
          <p>Then open a new terminal and check <code>sydra --version</code>. Or download the file yourself:</p>
          <a className="btn primary" href="/sydra-linux-x86_64.tar.gz" download>⬇ sydra-linux-x86_64.tar.gz</a>
        </div>
        <div className="card">
          <h3>📦 Source code</h3>
          <p>145 KB zip: engine, REPL, examples, packages, the full Bengali book, Windows build scripts. Running from source needs Python 3.</p>
          <a className="btn primary" href="/sydra-source.zip" download>⬇ sydra-source.zip</a>
        </div>
        <div className="card">
          <h3>🪟 Windows</h3>
          <p>Honest status: <code>SydraSetup.exe</code> is produced by one script (<code>windows/build_windows.bat</code> in the source zip) on a Windows PC, because a Windows .exe cannot be built on Linux. Until then, unzip the source and run <code>sydra.bat run examples\hello.syd</code>.</p>
        </div>
      </div>
      <p>Step-by-step install commands for every OS are on the <Link href="/#install">homepage install section</Link>. Want to look before installing? Open the <Link href="/playground">playground</Link> or read the <Link href="/tutorial">tutorial</Link>.</p>
    </main>
  );
}
