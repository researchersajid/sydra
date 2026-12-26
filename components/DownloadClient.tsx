"use client";
import Link from "next/link";
import { btnPrimary, codeBlock } from "@/lib/ui";
import { needsSource, useVisitorSystem, WINDOWS_EXE, type VisitorOS } from "@/lib/os";

type Card = {
  id: string;
  serves: VisitorOS[];
  title: string;
  body: React.ReactNode;
};

const cards: Card[] = [
  {
    id: "linux",
    serves: ["linux", "macos"],
    title: "🐧 Linux / macOS",
    body: (
      <>
        <p className="relative z-[1] text-muted [&+p]:mt-3">Linux: standalone <code>sydra</code> binary, 8.9 MB, no Python needed (64-bit, glibc 2.39+). macOS: source install, Python 3 required.</p>
        <p className="relative z-[1] text-muted [&+p]:mt-3"><strong>One line:</strong> copy, paste in a terminal, press Enter — it downloads and installs automatically:</p>
        <pre className={codeBlock}><code>curl -fsSL https://sydra-lang.vercel.app/install.sh | sh</code></pre>
        <p className="relative z-[1] text-muted [&+p]:mt-3">Then open a new terminal and check <code>sydra --version</code>. Or download the Linux file yourself:</p>
        <a className={`${btnPrimary} relative z-[1]`} href="/sydra-linux-x86_64.tar.gz" download>⬇ sydra-linux-x86_64.tar.gz</a>
      </>
    ),
  },
  {
    id: "windows",
    serves: ["windows"],
    title: "🪟 Windows installer",
    body: (
      <>
        <p className="relative z-[1] text-muted [&+p]:mt-3"><strong>One line (PowerShell):</strong> copy, paste, press Enter — downloads <code>SydraSetup.exe</code>, runs the installer, adds <code>sydra</code> to PATH. No Python needed:</p>
        <pre className={codeBlock}><code>irm https://sydra-lang.vercel.app/install.ps1 | iex</code></pre>
        <p className="relative z-[1] text-muted [&+p]:mt-3">Then open a new terminal and check <code>sydra --version</code>. Or download the installer directly:</p>
        <a className={`${btnPrimary} relative z-[1]`} href={WINDOWS_EXE}>⬇ SydraSetup.exe</a>
        <p className="relative z-[1] text-muted [&+p]:mt-3">Honest status: built on a Windows machine by GitHub Actions (a .exe cannot be built on Linux); the command and download work once the first release is published. Until then, unzip the source zip and run <code>{"sydra.bat run examples\\hello.syd"}</code>.</p>
      </>
    ),
  },
  {
    id: "source",
    serves: ["other", "mobile"],
    title: "📦 Source code",
    body: (
      <>
        <p className="relative z-[1] text-muted [&+p]:mt-3">147 KB zip: engine, REPL, examples, packages, the full Bengali book, Windows build scripts. Running from source needs Python 3.</p>
        <a className={`${btnPrimary} relative z-[1]`} href="/sydra-source.zip" download>⬇ sydra-source.zip</a>
      </>
    ),
  },
];

export default function DownloadClient() {
  const sys = useVisitorSystem();
  const os = sys?.os ?? null;
  const sourceOnly = needsSource(sys);
  // Detected system first; default order until known (no blank flash).
  const ordered = os
    ? [...cards].sort((a, b) =>
        Number(sourceOnly ? b.id === "source" : b.serves.includes(os)) -
        Number(sourceOnly ? a.id === "source" : a.serves.includes(os)))
    : cards;
  return (
    <>
    {sys && (
      <p className="mt-4 inline-block rounded-full border border-[#d9d0f2] bg-white/65 px-4 py-1.5 font-mono text-[0.85rem] font-bold text-[#4a4364] dark:border-ghostline dark:bg-transparent dark:text-mist">
        Detected: {sys.label}
        {sourceOnly && " — no native build for this architecture yet, the source zip below is the honest option (Python 3 required)."}
      </p>
    )}
    {os === "mobile" && (
      <div className="mt-5 rounded-2xl border border-[#d9d0f2] bg-white/70 px-5 py-4 shadow-[0_10px_30px_rgba(124,108,240,.16)] dark:border-ghostline dark:bg-white/5">
        <p className="m-0 font-bold">📱 You&apos;re on a phone or tablet</p>
        <p className="mt-1.5 mb-3 text-muted">Sydra installs on a computer (Windows, Linux or Mac), so there is nothing to download here. Try it right now in the browser — and when you are at a computer, this page will show your system first.</p>
        <Link className={`${btnPrimary} relative z-[1]`} href="/playground">▶ Open the Playground</Link>
      </div>
    )}
    <div className="my-[30px] grid grid-cols-3 gap-5 max-[1150px]:grid-cols-2 max-[700px]:grid-cols-1 max-[700px]:gap-4">
      {ordered.map((card) => {
        const mine = os !== null && (sourceOnly ? card.id === "source" : card.serves.includes(os));
        return (
          <div key={card.id}
            className={`card rounded-2xl p-7 max-[700px]:p-5${mine ? " border-iris shadow-[0_2px_4px_rgba(33,29,46,.06),0_18px_40px_rgba(124,108,240,.22)]" : ""}`}>
            {mine && (
              <span className="relative z-[1] mb-3 inline-block rounded-full bg-iris px-3 py-1 text-[0.78rem] font-bold tracking-[0.08em] text-white uppercase">
                ✓ For your system
              </span>
            )}
            <h3 className="relative z-[1] mt-0 mb-2 text-[1.16rem] font-bold tracking-[-0.01em]">{card.title}</h3>
            {card.body}
          </div>
        );
      })}
    </div>
    </>
  );
}
