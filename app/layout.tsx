import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import BackToTop from "@/components/BackToTop";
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
        <footer className="mt-10 border-t border-line py-5 text-center text-muted dark:border-[#2e2a45]">
          <div className={`${wrap} flex flex-col items-center gap-1`}>
            <Link href="/" aria-label="Sydra home" className="text-xl font-black tracking-[-0.02em] text-ink no-underline dark:text-[#f4f1ff]">Sydra<span className="text-lime">.</span></Link>
            <p className="text-sm font-medium text-[#4a4364] dark:text-mist">Created by Md. Sajedur Rahman</p>
            <p className="text-sm">v0.1.0 · MIT · © 2026 Md. Sajedur Rahman</p>
            <div className="mt-1 flex items-center gap-2">
              <a href="https://github.com/researchersajid" target="_blank" rel="noopener noreferrer" aria-label="Md. Sajedur Rahman on GitHub" title="GitHub" className="grid h-9 w-9 place-items-center rounded-full border border-line text-[#4a4364] shadow-[0_0_14px_rgba(124,108,240,.45)] transition hover:-translate-y-0.5 hover:border-iris hover:text-iris-d hover:shadow-[0_0_24px_rgba(124,108,240,.75)] dark:border-[#2e2a45] dark:text-mist dark:hover:text-white [&_svg]:drop-shadow-[0_0_5px_rgba(124,108,240,.65)]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 1.28.41.36.78 1.06.78 2.15v3.18c0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>
              </a>
              <a href="https://www.linkedin.com/in/researchersajid" target="_blank" rel="noopener noreferrer" aria-label="Md. Sajedur Rahman on LinkedIn" title="LinkedIn" className="grid h-9 w-9 place-items-center rounded-full border border-line text-[#4a4364] shadow-[0_0_14px_rgba(56,189,248,.45)] transition hover:-translate-y-0.5 hover:border-sky-400 hover:text-sky-600 hover:shadow-[0_0_24px_rgba(56,189,248,.75)] dark:border-[#2e2a45] dark:text-mist dark:hover:text-white [&_svg]:drop-shadow-[0_0_5px_rgba(56,189,248,.65)]">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.72C24 .77 23.2 0 22.22 0Z"/></svg>
              </a>
              <a href="https://researchersajid.vercel.app/" target="_blank" rel="noopener noreferrer" aria-label="Md. Sajedur Rahman portfolio" title="Portfolio" className="grid h-9 w-9 place-items-center rounded-full border border-line text-[#4a4364] shadow-[0_0_14px_rgba(163,230,53,.5)] transition hover:-translate-y-0.5 hover:border-lime-400 hover:shadow-[0_0_24px_rgba(163,230,53,.8)] dark:border-[#2e2a45] dark:text-mist [&_svg]:drop-shadow-[0_0_5px_rgba(124,108,240,.65)]">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><defs><linearGradient id="portfolio-globe" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse"><stop stopColor="#7c6cf0"/><stop offset="0.55" stopColor="#38bdf8"/><stop offset="1" stopColor="#a3e635"/></linearGradient></defs><circle cx="12" cy="12" r="9.2" fill="url(#portfolio-globe)" fillOpacity="0.14" stroke="url(#portfolio-globe)" strokeWidth="1.7"/><path d="M2.8 12h18.4" stroke="url(#portfolio-globe)" strokeWidth="1.4"/><path d="M4.6 7.4c2.2 1.1 4.7 1.7 7.4 1.7s5.2-.6 7.4-1.7M4.6 16.6c2.2-1.1 4.7-1.7 7.4-1.7s5.2.6 7.4 1.7" stroke="url(#portfolio-globe)" strokeWidth="1.2" opacity="0.75"/><path d="M12 2.8c2.5 2.5 3.8 5.7 3.8 9.2s-1.3 6.7-3.8 9.2c-2.5-2.5-3.8-5.7-3.8-9.2S9.5 5.3 12 2.8Z" stroke="url(#portfolio-globe)" strokeWidth="1.4"/><circle cx="18.6" cy="5.4" r="1.7" fill="#a3e635" stroke="white" strokeWidth="0.8"/></svg>
              </a>
            </div>
          </div>
        </footer>
        <BackToTop />
      </body>
    </html>
  );
}
