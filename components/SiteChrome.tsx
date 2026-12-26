"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import { chrome, useLang, type Lang } from "@/lib/i18n";
import { downloadFor, useVisitorSystem } from "@/lib/os";
import { wrap } from "@/lib/ui";

const navLink =
  "ml-4 py-2 font-semibold text-[#4a4364] no-underline hover:text-iris-d max-[700px]:ml-2 max-[700px]:text-[0.88rem] dark:text-mist dark:hover:text-white";

/** Hidden language dropdown: globe icon only in EN mode (no visible
 *  Bengali text for international visitors); options appear on click. */
export function LangSwitcher() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open ]);
  const opt = (l: Lang, label: string) => (
    <button
      key={l}
      type="button"
      role="menuitemradio"
      aria-checked={lang === l}
      onClick={() => { setLang(l); setOpen(false); }}
      className={`flex w-full cursor-pointer items-center justify-between gap-6 border-0 bg-transparent px-3.5 py-2 text-left text-[0.9rem] font-semibold transition hover:bg-[#f1eefc] dark:hover:bg-[#26223c] ${
        lang === l ? "text-iris-d dark:text-white" : "text-[#4a4364] dark:text-mist"
      }`}
    >
      <span>{label}</span>
      {lang === l && <span aria-hidden="true" className="font-black text-iris">✓</span>}
    </button>
  );
  return (
    <span ref={ref} className="relative ml-4 inline-flex max-[700px]:ml-2">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={lang === "bn" ? "ভাষা বদলান" : "Change language"}
        title={lang === "bn" ? "ভাষা" : "Language"}
        onClick={() => setOpen((v) => !v)}
        className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-line bg-transparent text-[#4a4364] transition hover:border-iris hover:text-iris-d dark:border-[#37324f] dark:text-mist dark:hover:text-white"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2" stroke="currentColor" strokeWidth="1.7"/><path d="M2.8 12h18.4" stroke="currentColor" strokeWidth="1.4"/><path d="M12 2.8c2.5 2.5 3.8 5.7 3.8 9.2s-1.3 6.7-3.8 9.2c-2.5-2.5-3.8-5.7-3.8-9.2S9.5 5.3 12 2.8Z" stroke="currentColor" strokeWidth="1.4"/></svg>
      </button>
      {open && (
        <span
          role="menu"
          aria-label={lang === "bn" ? "ভাষা" : "Language"}
          className="absolute top-[calc(100%+8px)] right-0 z-50 block min-w-[150px] overflow-hidden rounded-xl border border-line bg-white py-1.5 shadow-[0_18px_45px_rgba(20,14,48,.18)] dark:border-[#37324f] dark:bg-[#1b1830]"
        >
          {opt("en", "English")}
          {opt("bn", "বাংলা")}
        </span>
      )}
    </span>
  );
}

export function SiteHeader() {
  const { lang } = useLang();
  const t = chrome[lang];
  const dl = downloadFor(useVisitorSystem(), lang);
  return (
    <nav className="sticky top-0 z-50 border-b border-line bg-[rgba(255,253,247,.92)] backdrop-blur-[6px] dark:border-[#2e2a45] dark:bg-[rgba(18,16,28,.94)] dark:shadow-none">
      <div className={`${wrap} flex flex-wrap items-center justify-between gap-2 py-3`}>
        <Link href="/" className="py-1 text-2xl font-black max-[700px]:text-xl tracking-[-0.02em] text-ink no-underline dark:text-[#f4f1ff]">Sydra<span className="text-lime">.</span></Link>
        <div className="flex flex-wrap items-center gap-1">
          <Link href="/" className={navLink}>{t.home}</Link>
          <Link href="/tutorial" className={navLink}>{t.tutorial}</Link>
          <Link href="/playground" className={navLink}>{t.playground}</Link>
          <Link href="/docs" className={navLink}>{t.docs}</Link>
          <Link href={t.bookHref} className={navLink}>{t.book}</Link>
          <Link href="/packages" className={navLink}>{t.packages}</Link>
          <Link href="/benchmarks" className={navLink}>{t.benchmarks}</Link>
          <Link href="/releases" className={navLink}>{t.releases}</Link>
          <LangSwitcher />
          <ThemeSwitcher />
          <a className="ml-4 rounded-lg bg-iris px-[18px] py-2.5 font-semibold text-white no-underline hover:bg-iris-d max-[700px]:ml-2 max-[700px]:px-3 max-[700px]:text-[0.88rem]" href={dl.href} {...(dl.download ? { download: true } : {})} title={dl.label}>{t.download}</a>
        </div>
      </div>
    </nav>
  );
}

const iconLink =
  "grid h-9 w-9 place-items-center rounded-full border border-line text-[#4a4364] transition hover:-translate-y-0.5 hover:border-iris hover:text-iris-d dark:border-[#2e2a45] dark:text-mist dark:hover:border-iris dark:hover:text-white";

/** Standard centered footer (unchanged layout; only "Created by" translates). */
export function SiteFooter() {
  const { lang } = useLang();
  const t = chrome[lang];
  return (
    <footer className="mt-10 border-t border-line py-7 text-muted dark:border-[#2e2a45]">
      <div className={`${wrap} flex flex-col items-center gap-2 text-center`}>
        <Link href="/" aria-label="Sydra home" className="text-[1.5rem] leading-none font-black tracking-[-0.02em] text-ink no-underline dark:text-[#f4f1ff]">Sydra<span className="text-lime">.</span></Link>
        <p className="text-[0.9rem] font-medium text-[#4a4364] dark:text-mist">{t.createdBy} <span className="font-semibold text-ink dark:text-[#f4f1ff]">Md. Sajedur Rahman</span></p>
        <p className="text-[0.8rem] tracking-wide">v0.1.0 <span className="opacity-50">·</span> MIT <span className="opacity-50">·</span> © 2026 Md. Sajedur Rahman</p>
        <div className="mt-1.5 flex items-center justify-center gap-2.5">
          <a href="https://github.com/researchersajid" target="_blank" rel="noopener noreferrer" aria-label="Md. Sajedur Rahman on GitHub" title="GitHub" className={iconLink}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 1.28.41.36.78 1.06.78 2.15v3.18c0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>
          </a>
          <a href="https://www.linkedin.com/in/researchersajid" target="_blank" rel="noopener noreferrer" aria-label="Md. Sajedur Rahman on LinkedIn" title="LinkedIn" className={iconLink}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.72C24 .77 23.2 0 22.22 0Z"/></svg>
          </a>
          <a href="https://researchersajid.vercel.app/" target="_blank" rel="noopener noreferrer" aria-label="Md. Sajedur Rahman portfolio" title="Portfolio" className={iconLink}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" strokeWidth="1.7"/><path d="M2.8 12h18.4" stroke="currentColor" strokeWidth="1.4"/><path d="M4.6 7.4c2.2 1.1 4.7 1.7 7.4 1.7s5.2-.6 7.4-1.7M4.6 16.6c2.2-1.1 4.7-1.7 7.4-1.7s5.2.6 7.4 1.7" stroke="currentColor" strokeWidth="1.2" opacity="0.75"/><path d="M12 2.8c2.5 2.5 3.8 5.7 3.8 9.2s-1.3 6.7-3.8 9.2c-2.5-2.5-3.8-5.7-3.8-9.2S9.5 5.3 12 2.8Z" stroke="currentColor" strokeWidth="1.4"/></svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
