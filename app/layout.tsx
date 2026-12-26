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
            <Link href="/" className="py-1 text-2xl font-black max-[700px]:text-xl tracking-[-0.02em] text-ink no-underline dark:text-[#f4f1ff]">Sydra<span className="text-lime">.</span></Link>
            <div className="flex flex-wrap items-center gap-1">
              <Link href="/" className="ml-4 py-2 font-semibold text-[#4a4364] no-underline hover:text-iris-d max-[700px]:ml-2 max-[700px]:text-[0.88rem] dark:text-mist dark:hover:text-white">Home</Link>
              <Link href="/tutorial" className="ml-4 py-2 font-semibold text-[#4a4364] no-underline hover:text-iris-d max-[700px]:ml-2 max-[700px]:text-[0.88rem] dark:text-mist dark:hover:text-white">Tutorial</Link>
              <Link href="/playground" className="ml-4 py-2 font-semibold text-[#4a4364] no-underline hover:text-iris-d max-[700px]:ml-2 max-[700px]:text-[0.88rem] dark:text-mist dark:hover:text-white">Playground</Link>
              <Link href="/docs" className="ml-4 py-2 font-semibold text-[#4a4364] no-underline hover:text-iris-d max-[700px]:ml-2 max-[700px]:text-[0.88rem] dark:text-mist dark:hover:text-white">Docs</Link>
              <Link href="/releases" className="ml-4 py-2 font-semibold text-[#4a4364] no-underline hover:text-iris-d max-[700px]:ml-2 max-[700px]:text-[0.88rem] dark:text-mist dark:hover:text-white">Releases</Link>
              <ThemeSwitcher />
              <a className="ml-4 rounded-lg bg-iris px-[18px] py-2.5 font-semibold text-white no-underline hover:bg-iris-d max-[700px]:ml-2 max-[700px]:px-3 max-[700px]:text-[0.88rem]" href="/sydra-source.zip" download>Download</a>
            </div>
          </div>
        </nav>
        {children}
        <footer className="mt-20 border-t border-line py-10 text-center text-muted dark:border-[#2e2a45]">
          <div className={`${wrap} flex flex-col items-center`}>
            <Link href="/" aria-label="Sydra home" className="text-2xl font-black tracking-[-0.02em] text-ink no-underline dark:text-[#f4f1ff]">Sydra<span className="text-lime">.</span></Link>
            <nav aria-label="Footer" className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 max-[700px]:gap-x-4 [&>a]:py-2 font-semibold">
              <Link href="/" className="text-[#4a4364] no-underline transition-colors hover:text-iris-d dark:text-mist dark:hover:text-white">Home</Link>
              <Link href="/tutorial" className="text-[#4a4364] no-underline transition-colors hover:text-iris-d dark:text-mist dark:hover:text-white">Tutorial</Link>
              <Link href="/playground" className="text-[#4a4364] no-underline transition-colors hover:text-iris-d dark:text-mist dark:hover:text-white">Playground</Link>
              <Link href="/docs" className="text-[#4a4364] no-underline transition-colors hover:text-iris-d dark:text-mist dark:hover:text-white">Docs</Link>
              <Link href="/releases" className="text-[#4a4364] no-underline transition-colors hover:text-iris-d dark:text-mist dark:hover:text-white">Releases</Link>
              <Link href="/download" className="text-[#4a4364] no-underline transition-colors hover:text-iris-d dark:text-mist dark:hover:text-white">Download</Link>
              <a href="https://github.com/researchersajid/sydra" rel="noopener noreferrer" className="text-[#4a4364] no-underline transition-colors hover:text-iris-d dark:text-mist dark:hover:text-white">GitHub</a>
            </nav>
            <p className="mt-4 text-sm">Created by Md. Sajedur Rahman · v0.1.0 · MIT</p>
            <p className="mt-1 text-sm">© 2026 Md. Sajedur Rahman</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
