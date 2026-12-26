import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import ThemeSwitcher from "@/components/ThemeSwitcher";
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
        <nav>
          <div className="wrap">
            <Link href="/" className="logo">Sydra<span>.</span></Link>
            <div className="navlinks">
              <Link href="/">Home</Link>
              <Link href="/tutorial">Tutorial</Link>
              <Link href="/playground">Playground</Link>
              <Link href="/docs">Docs</Link>
              <ThemeSwitcher />
              <a className="dl" href="/sydra-source.zip" download>Download</a>
            </div>
          </div>
        </nav>
        {children}
        <footer>
          <div className="wrap">
            <p>Sydra is created by <strong>Md. Sajedur Rahman</strong> (2026), MIT licensed.{" "}
              <a href="https://github.com/researchersajid/sydra" rel="noopener noreferrer">github.com/researchersajid/sydra</a></p>
          </div>
        </footer>
      </body>
    </html>
  );
}
