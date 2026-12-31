"use client";
import Link from "next/link";
import { btnPrimary, codeBlock } from "@/lib/ui";
import { needsSource, useVisitorSystem, WINDOWS_EXE, type VisitorOS } from "@/lib/os";
import { useLang } from "@/lib/i18n";

type Card = {
  id: string;
  serves: VisitorOS[];
  title: string;
  body: React.ReactNode;
};

function makeCards(bn: boolean): Card[] {
  const L = (en: string, bnText: string) => (bn ? bnText : en);
  return [
  {
    id: "linux",
    serves: ["linux", "macos"],
    title: "🐧 Linux / macOS",
    body: (
      <>
        <p className="relative z-[1] text-muted [&+p]:mt-3">{bn ? <>Linux: standalone <code>sydra</code> binary, 11.6 MB, Python লাগবে না (64-bit, glibc 2.39+)। macOS: source install, Python 3 লাগবে।</> : <>Linux: standalone <code>sydra</code> binary, 11.6 MB, no Python needed (64-bit, glibc 2.39+). macOS: source install, Python 3 required.</>}</p>
        <p className="relative z-[1] text-muted [&+p]:mt-3">{bn ? <><strong>এক লাইন:</strong> copy করে terminal-এ paste করুন, Enter চাপুন — নিজে নিজে download ও ইনস্টল হবে:</> : <><strong>One line:</strong> copy, paste in a terminal, press Enter — it downloads and installs automatically:</>}</p>
        <pre className={codeBlock}><code>curl -fsSL https://sydra-lang.vercel.app/install.sh | sh</code></pre>
        <p className="relative z-[1] text-muted [&+p]:mt-3">{bn ? <>তারপর নতুন terminal খুলে <code>sydra --version</code> দেখুন। অথবা নিজে Linux file download করুন:</> : <>Then open a new terminal and check <code>sydra --version</code>. Or download the Linux file yourself:</>}</p>
        <a className={`${btnPrimary} relative z-[1]`} href="/sydra-linux-x86_64.tar.gz" download>⬇ sydra-linux-x86_64.tar.gz</a>
      </>
    ),
  },
  {
    id: "windows",
    serves: ["windows"],
    title: L("🪟 Windows installer", "🪟 Windows installer"),
    body: (
      <>
        <p className="relative z-[1] text-muted [&+p]:mt-3">{bn ? <><strong>এক লাইন (PowerShell):</strong> copy, paste, Enter — <code>SydraSetup.exe</code> download হবে, installer চলবে, <code>sydra</code> PATH-এ যোগ হবে। Python লাগবে না:</> : <><strong>One line (PowerShell):</strong> copy, paste, press Enter — downloads <code>SydraSetup.exe</code>, runs the installer, adds <code>sydra</code> to PATH. No Python needed:</>}</p>
        <pre className={codeBlock}><code>irm https://sydra-lang.vercel.app/install.ps1 | iex</code></pre>
        <p className="relative z-[1] text-muted [&+p]:mt-3">{bn ? <>তারপর নতুন terminal খুলে <code>sydra --version</code> দেখুন। অথবা সরাসরি installer download করুন:</> : <>Then open a new terminal and check <code>sydra --version</code>. Or download the installer directly:</>}</p>
        <a className={`${btnPrimary} relative z-[1]`} href={WINDOWS_EXE}>⬇ SydraSetup.exe</a>
        <p className="relative z-[1] text-muted [&+p]:mt-3">{bn ? <>সৎ অবস্থা: v0.2.0 Windows installer নতুন engine দিয়ে আবার বানিয়ে GitHub release-এ upload করা বাকি; ততদিন এই download আগের release দিতে পারে। Source zip unzip করে <code>{"sydra.bat run examples\\hello.syd"}</code> চালান।</> : <>Honest status: the v0.2.0 Windows installer still has to be rebuilt with the current engine and uploaded to the GitHub release; until then this download may give the previous release. Unzip the source zip and run <code>{"sydra.bat run examples\\hello.syd"}</code>.</>}</p>
      </>
    ),
  },
  {
    id: "source",
    serves: ["other", "mobile"],
    title: L("📦 Source code", "📦 Source code"),
    body: (
      <>
        <p className="relative z-[1] text-muted [&+p]:mt-3">{L("1.1 MB zip: engine, REPL, examples, packages, the full English book, Windows build scripts. Running from source needs Python 3.", "1.1 MB zip: engine, REPL, examples, packages, পুরো বই, Windows build scripts। Source থেকে চালাতে Python 3 লাগবে।")}</p>
        <a className={`${btnPrimary} relative z-[1]`} href="/sydra-source.zip" download>⬇ sydra-source.zip</a>
      </>
    ),
  },
  ];
}

export default function DownloadClient() {
  const bn = useLang().lang === "bn";
  const L = (en: string, bnText: string) => (bn ? bnText : en);
  const cards = makeCards(bn);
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
        {L("Detected:", "শনাক্ত হয়েছে:")} {sys.label}
        {sourceOnly && L(" — no native build for this architecture yet, the source zip below is the honest option (Python 3 required).", " — এই architecture-এর জন্য এখনো native build নেই, নিচের source zip-ই সৎ বিকল্প (Python 3 লাগবে)।")}
      </p>
    )}
    {os === "mobile" && (
      <div className="mt-5 rounded-2xl border border-[#d9d0f2] bg-white/70 px-5 py-4 shadow-[0_10px_30px_rgba(124,108,240,.16)] dark:border-ghostline dark:bg-white/5">
        <p className="m-0 font-bold">{L("📱 You're on a phone or tablet", "📱 আপনি phone বা tablet-এ আছেন")}</p>
        <p className="mt-1.5 mb-3 text-muted">{L("Sydra installs on a computer (Windows, Linux or Mac), so there is nothing to download here. Try it right now in the browser — and when you are at a computer, this page will show your system first.", "Sydra computer-এ (Windows, Linux বা Mac) ইনস্টল হয়, তাই এখানে download করার কিছু নেই। এখনই browser-এ চালিয়ে দেখুন — computer-এ এলে এই page আপনার system-টাই আগে দেখাবে।")}</p>
        <Link className={`${btnPrimary} relative z-[1]`} href="/playground">{L("▶ Open the Playground", "▶ প্লেগ্রাউন্ড খুলুন")}</Link>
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
                {L("✓ For your system", "✓ আপনার system-এর জন্য")}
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

/** Download page heading + closing line (translated with the switch). */
export function DownloadHeading() {
  const bn = useLang().lang === "bn";
  return (
    <>
      <h1 className="my-[0.4em] text-[2.4rem] max-[700px]:text-[1.9rem] leading-[1.08] font-extrabold tracking-[-0.03em]">{bn ? "Sydra ডাউনলোড করুন" : "Download Sydra"}</h1>
      <p className="text-muted">{bn
        ? "ফ্রি ও ওপেন সোর্স (MIT)। ঠিকমতো ইনস্টল করে সব ব্যবহার করুন — interpreter, REPL, compiler, SydraPandas/NumPy/JSON। আপনার system-টাই আগে দেখানো হয়; সব বিকল্পই থাকে।"
        : "Free and open source (MIT). Install it properly and use everything — interpreter, REPL, compiler, SydraPandas/NumPy/JSON. Your system is shown first; every option stays available."}</p>
    </>
  );
}

export function DownloadFooter() {
  const bn = useLang().lang === "bn";
  return (
    <p className="relative z-[1] text-muted [&+p]:mt-3">{bn
      ? <>সব OS-এর ধাপে ধাপে install command <Link href="/#install">homepage-এর install section</Link>-এ আছে। ইনস্টলের আগে দেখতে চান? <Link href="/playground">playground</Link> খুলুন অথবা <Link href="/tutorial">tutorial</Link> পড়ুন।</>
      : <>Step-by-step install commands for every OS are on the <Link href="/#install">homepage install section</Link>. Want to look before installing? Open the <Link href="/playground">playground</Link> or read the <Link href="/tutorial">tutorial</Link>.</>}</p>
  );
}
