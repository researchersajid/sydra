import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary, codeBlock, page } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Download Sydra — free, open source",
  description: "Download Sydra: Linux standalone executable (no Python needed) or the 145 KB source zip with engine, REPL, examples and packages. By Md. Sajedur Rahman.",
};

export default function Page() {
  return (
    <main className={page}>
      <h1 className="my-[0.4em] text-[2.4rem] leading-[1.08] font-extrabold tracking-[-0.03em]">Download Sydra</h1>
      <p className="text-muted">Free and open source (MIT). Install it properly and use everything — interpreter, REPL, compiler, SydraPandas/NumPy/JSON.</p>
      <div className="my-[30px] grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-5 max-[700px]:grid-cols-1">
        <div className="card rounded-[18px] p-[26px]">
          <h3 className="relative z-[1] mt-0 mb-2 text-[1.16rem] font-bold tracking-[-0.01em]">🐧 Linux executable</h3>
          <p className="relative z-[1] text-muted [&+p]:mt-3">Standalone <code>sydra</code> binary, 8.9 MB. No Python needed. 64-bit Linux, glibc 2.39+.</p>
          <p className="relative z-[1] text-muted [&+p]:mt-3"><strong>One line (Linux &amp; macOS):</strong> copy, paste in a terminal, press Enter — it downloads and installs automatically. macOS uses the source install (Python 3 required):</p>
          <pre className={codeBlock}><code>curl -fsSL https://sydra-lang.vercel.app/install.sh | sh</code></pre>
          <p className="relative z-[1] text-muted [&+p]:mt-3">Then open a new terminal and check <code>sydra --version</code>. Or download the file yourself:</p>
          <a className={`${btnPrimary} relative z-[1]`} href="/sydra-linux-x86_64.tar.gz" download>⬇ sydra-linux-x86_64.tar.gz</a>
        </div>
        <div className="card rounded-[18px] p-[26px]">
          <h3 className="relative z-[1] mt-0 mb-2 text-[1.16rem] font-bold tracking-[-0.01em]">📦 Source code</h3>
          <p className="relative z-[1] text-muted [&+p]:mt-3">145 KB zip: engine, REPL, examples, packages, the full Bengali book, Windows build scripts. Running from source needs Python 3.</p>
          <a className={`${btnPrimary} relative z-[1]`} href="/sydra-source.zip" download>⬇ sydra-source.zip</a>
        </div>
        <div className="card rounded-[18px] p-[26px]">
          <h3 className="relative z-[1] mt-0 mb-2 text-[1.16rem] font-bold tracking-[-0.01em]">🪟 Windows</h3>
          <p className="relative z-[1] text-muted [&+p]:mt-3">Honest status: <code>SydraSetup.exe</code> is produced by one script (<code>windows/build_windows.bat</code> in the source zip) on a Windows PC, because a Windows .exe cannot be built on Linux. Until then, unzip the source and run <code>sydra.bat run examples\hello.syd</code>.</p>
        </div>
      </div>
      <p className="relative z-[1] text-muted [&+p]:mt-3">Step-by-step install commands for every OS are on the <Link href="/#install">homepage install section</Link>. Want to look before installing? Open the <Link href="/playground">playground</Link> or read the <Link href="/tutorial">tutorial</Link>.</p>
    </main>
  );
}
