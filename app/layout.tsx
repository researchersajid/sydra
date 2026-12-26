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
              <ThemeSwitcher />
              <a className="ml-4 rounded-lg bg-iris px-[18px] py-2 font-semibold text-white no-underline hover:bg-iris-d max-[700px]:ml-2.5" href="/sydra-source.zip" download>Download</a>
            </div>
          </div>
        </nav>
        {children}
        <footer className="mt-14 border-t border-line py-9 text-muted">
          <div className={wrap}>
            <p>Sydra is created by <strong>Md. Sajedur Rahman</strong> (2026), MIT licensed.{" "}
              <a className="text-iris-d dark:text-[#bdb4f2]" href="https://github.com/researchersajid/sydra" rel="noopener noreferrer">github.com/researchersajid/sydra</a></p>
          </div>
        </footer>
      </body>
    </html>
  );
}
