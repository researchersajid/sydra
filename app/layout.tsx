import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import { wrap } from "@/lib/ui";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sydra — The language you already almost know.",
  description:
    "Sydra is a small programming language: Python's ease, JavaScript's flow, Dart's structure — one coherent syntax. Install free, learn with the chapter tutorial, run code in the browser playground. By Md. Sajedur Rahman.",
  keywords: ["Sydra", "programming language", "tutorial", "playground", "Python", "JavaScript", "Dart", "compiler", "REPL", "open source", ".syd"],
  authors: [{ name: "Md. Sajedur Rahman" }],
  openGraph: {
    title: "Sydra — The language you already almost know.",
    description: "Python's ease, JavaScript's flow, Dart's structure — one coherent syntax, from first script to real app. Free download. By Md. Sajedur Rahman.",
    type: "website",
  },
  twitter: { card: "summary" },
};

// Runs before first paint: default theme is LIGHT; a saved choice
// (light/dark/system) is applied immediately so there is no flash.
const themeScript = `(function(){try{var c=localStorage.getItem('sydra-theme')||'light';var r=c==='system'?(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):c;document.documentElement.dataset.theme=r;document.documentElement.dataset.themeChoice=c;document.documentElement.style.colorScheme=r;}catch(e){document.documentElement.dataset.theme='light';}})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeScript }} />
        <nav className="sticky top-0 z-50 border-b border-line bg-[rgba(255,253,247,.92)] shadow-[0_6px_24px_rgba(33,29,46,.06)] backdrop-blur-[6px] dark:border-[#2e2a45] dark:bg-[rgba(18,16,28,.94)] dark:shadow-none">
          <div className={`${wrap} flex flex-wrap items-center justify-between gap-2 py-3`}>
            <Link href="/" className="text-2xl font-black tracking-[-0.02em] text-ink no-underline dark:text-[#f4f1ff]">Sydra<span className="text-lime">.</span></Link>
            <div className="flex flex-wrap items-center gap-1">
              <Link href="/" className="ml-4 font-semibold text-[#4a4364] no-underline hover:text-iris-d max-[700px]:ml-2.5 dark:text-mist dark:hover:text-white">Home</Link>
              <Link href="/tutorial" className="ml-4 font-semibold text-[#4a4364] no-underline hover:text-iris-d max-[700px]:ml-2.5 dark:text-mist dark:hover:text-white">Tutorial</Link>
              <Link href="/playground" className="ml-4 font-semibold text-[#4a4364] no-underline hover:text-iris-d max-[700px]:ml-2.5 dark:text-mist dark:hover:text-white">Playground</Link>
              <Link href="/docs" className="ml-4 font-semibold text-[#4a4364] no-underline hover:text-iris-d max-[700px]:ml-2.5 dark:text-mist dark:hover:text-white">Docs</Link>
              <Link href="/releases" className="ml-4 font-semibold text-[#4a4364] no-underline hover:text-iris-d max-[700px]:ml-2.5 dark:text-mist dark:hover:text-white">Releases</Link>
              <ThemeSwitcher />
              <a className="ml-4 rounded-lg bg-iris px-[18px] py-2 font-semibold text-white no-underline hover:bg-iris-d max-[700px]:ml-2.5" href="/sydra-source.zip" download>Download</a>
            </div>
          </div>
        </nav>
        {children}
        <footer className="relative mt-20 overflow-hidden border-t border-line bg-gradient-to-b from-transparent via-[rgba(109,40,217,.045)] to-[rgba(163,230,53,.07)] py-14 text-center text-muted dark:border-[#2e2a45] dark:via-[rgba(109,40,217,.12)] dark:to-[rgba(163,230,53,.05)]">
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-40 w-[560px] max-w-[90vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(109,40,217,.18),transparent)] blur-2xl dark:bg-[radial-gradient(closest-side,rgba(139,92,246,.28),transparent)]" />
          <div className={`${wrap} relative flex flex-col items-center`}>
            <Link href="/" aria-label="Sydra home" className="group flex items-center gap-3 no-underline">
              <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#7c3aed] to-[#5b21b6] text-2xl font-black text-white shadow-[0_10px_28px_rgba(109,40,217,.38)] transition-transform duration-300 group-hover:-translate-y-0.5">
                S<span className="absolute bottom-1.5 right-1.5 h-2 w-2 rounded-full bg-lime" />
              </span>
              <span className="text-3xl font-black tracking-[-0.02em] text-ink dark:text-[#f4f1ff]">Sydra<span className="text-lime">.</span></span>
            </Link>
            <p className="mt-4 max-w-md text-balance leading-relaxed">
              The language you already almost know — Python&rsquo;s ease, JavaScript&rsquo;s flow, Dart&rsquo;s structure, in one small language.
            </p>
            <nav aria-label="Footer" className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 font-semibold">
              <Link href="/" className="text-[#4a4364] no-underline transition-colors hover:text-iris-d dark:text-mist dark:hover:text-white">Home</Link>
              <Link href="/tutorial" className="text-[#4a4364] no-underline transition-colors hover:text-iris-d dark:text-mist dark:hover:text-white">Tutorial</Link>
              <Link href="/playground" className="text-[#4a4364] no-underline transition-colors hover:text-iris-d dark:text-mist dark:hover:text-white">Playground</Link>
              <Link href="/docs" className="text-[#4a4364] no-underline transition-colors hover:text-iris-d dark:text-mist dark:hover:text-white">Docs</Link>
              <Link href="/releases" className="text-[#4a4364] no-underline transition-colors hover:text-iris-d dark:text-mist dark:hover:text-white">Releases</Link>
              <Link href="/download" className="text-[#4a4364] no-underline transition-colors hover:text-iris-d dark:text-mist dark:hover:text-white">Download</Link>
              <a href="https://github.com/researchersajid/sydra" rel="noopener noreferrer" className="text-[#4a4364] no-underline transition-colors hover:text-iris-d dark:text-mist dark:hover:text-white">GitHub</a>
            </nav>
            <div aria-hidden="true" className="mt-8 flex items-center gap-2">
              <span className="h-1 w-10 rounded-full bg-[#f59e0b]" />
              <span className="h-1 w-10 rounded-full bg-iris" />
              <span className="h-1 w-10 rounded-full bg-[#38bdf8]" />
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />
            </div>
            <p className="mt-6 text-sm">
              Created by <strong className="text-ink dark:text-[#f4f1ff]">Md. Sajedur Rahman</strong>
              <span className="mx-2 opacity-50">·</span>
              <span className="rounded-full border border-line bg-white/60 px-2.5 py-0.5 font-mono text-xs font-semibold text-iris-d dark:border-[#2e2a45] dark:bg-white/5 dark:text-[#bdb4f2]">v0.1.0</span>
              <span className="mx-2 opacity-50">·</span>
              MIT licensed
            </p>
            <p className="mt-2 text-sm opacity-80">© 2026 Md. Sajedur Rahman. Made to be learned, built to grow.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
