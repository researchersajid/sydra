"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Chapter } from "@/lib/data";
import { layout3, railCard, sideBox, sideHead, sideLink } from "@/lib/ui";

// W3Schools-style tutorial layout: chapter sidebar (drawer on mobile),
// wide main column, "on this page" rail on large screens, reading
// progress, and prev/next chapter navigation.
export default function TutorialClient({ chapters }: { chapters: Chapter[] }) {
  const [active, setActive] = useState(chapters[0]?.id ?? "");
  const [drawer, setDrawer] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-30% 0px -60% 0px" },
    );
    chapters.forEach((c) => { const el = document.getElementById(c.id); if (el) io.observe(el); });
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? Math.min(100, Math.round((h.scrollTop / max) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, [chapters]);

  const activeIdx = Math.max(0, chapters.findIndex((c) => c.id === active));

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[60] h-1 bg-transparent" aria-hidden="true"><span className="block h-full bg-lime transition-[width] duration-150" style={{ width: `${progress}%` }} /></div>
      <button className="mb-4 hidden w-full cursor-pointer rounded-xl border-0 bg-obsidian px-[18px] py-3.5 text-left font-extrabold text-[#f4f1ff] max-[900px]:block" onClick={() => setDrawer(!drawer)} aria-expanded={drawer}>
        ☰ Chapters ({activeIdx + 1}/{chapters.length})
      </button>
      <div className={layout3}>
        <aside className={`${sideBox} max-[900px]:static max-[900px]:max-h-none ${drawer ? "max-[900px]:block" : "max-[900px]:hidden"}`}>
          <p className={sideHead}>Sydra Tutorial</p>
          {chapters.map((c, i) => (
            <a key={c.id} href={`#${c.id}`} className={`${sideLink} ${c.id === active ? "bg-iris text-white hover:bg-iris" : ""}`} onClick={() => setDrawer(false)}>
              <span className={`inline-flex h-6 w-6 flex-none items-center justify-center rounded-full text-[0.8rem] font-extrabold ${c.id === active ? "bg-white/25 text-white" : "bg-line"}`}>{i + 1}</span>{c.title}
            </a>
          ))}
          <p className={sideHead}>More</p>
          <Link href="/docs" className={sideLink}>Full documentation</Link>
          <Link href="/playground" className={sideLink}>Playground</Link>
          <Link href="/book" className={`${sideLink} font-bold`}>📖 The Complete Book</Link>
          <a href="/book#pdf" className={sideLink}>📖 Book PDF — read here</a>
        </aside>

        <div className="min-w-0 [&_li]:max-w-[80ch] [&_p]:max-w-[80ch]">
          {chapters.map((c, i) => (
            <article className="mb-7 scroll-mt-20 rounded-2xl border border-line bg-card px-[clamp(20px,3vw,40px)] py-7 max-[900px]:px-[18px] max-[900px]:py-[22px]" id={c.id} key={c.id}>
              <p className="m-0 flex flex-wrap items-center gap-2.5 text-[0.8rem] font-extrabold tracking-[0.12em] text-iris-d uppercase">Chapter {i + 1} of {chapters.length}{c.status && <span className="tut-badge">{c.status}</span>}</p>
              <h2 className="mt-0.5 text-[2.1rem] leading-tight font-bold max-[700px]:text-[1.65rem] tracking-[-0.02em]">{c.title}</h2>
              <p>{c.body}</p>
              {c.note && <p className="tut-note">{c.note}</p>}
              <pre className="overflow-x-auto rounded-xl bg-obsidian p-[18px] max-[700px]:p-3.5 max-[700px]:text-[0.85rem] text-left font-mono text-[0.95rem] text-[#e9e5ff]"><code>{c.code}</code></pre>
              <p className="mt-3.5 mb-1.5 font-bold text-muted">Output:</p>
              <pre className="overflow-x-auto rounded-xl bg-[#0b2e1f] p-[18px] max-[700px]:p-3.5 max-[700px]:text-[0.85rem] text-left font-mono text-[0.95rem] text-[#b7f4d2]"><code>{c.out}</code></pre>
              {c.tryIt !== false && <p><Link className="font-bold text-iris-d dark:text-[#bdb4f2]" href={`/playground?code=${encodeURIComponent(c.code)}`}>▶ Try it yourself in the playground</Link></p>}
              <nav className="mt-[22px] flex flex-wrap justify-between gap-3 border-t border-line pt-[18px]" aria-label="Chapter navigation">
                {i > 0
                  ? <a className="rounded-[10px] border border-line bg-paper px-4 py-2.5 font-bold text-iris-d no-underline hover:border-iris dark:bg-obsidian2 dark:text-[#bdb4f2]" href={`#${chapters[i - 1].id}`}>← {chapters[i - 1].title}</a>
                  : <span />}
                {i < chapters.length - 1
                  ? <a className="rounded-[10px] border border-line bg-paper px-4 py-2.5 font-bold text-iris-d no-underline hover:border-iris dark:bg-obsidian2 dark:text-[#bdb4f2]" href={`#${chapters[i + 1].id}`}>{chapters[i + 1].title} →</a>
                  : <Link className="rounded-[10px] border border-line bg-paper px-4 py-2.5 font-bold text-iris-d no-underline hover:border-iris dark:bg-obsidian2 dark:text-[#bdb4f2]" href="/docs">Documentation →</Link>}
              </nav>
            </article>
          ))}
          <p className="text-muted">Next: <Link href="/docs">documentation</Link> for install, packages, compiler and safe mode, or <Link href="/book">The Complete Book</Link> for everything in one place.</p>
        </div>

        <aside className="sticky top-[76px] grid gap-4 max-[1240px]:hidden">
          <div className={railCard}>
            <p className={sideHead}>On this page</p>
            {chapters.map((c) => (
              <a key={c.id} href={`#${c.id}`} className={`${sideLink} text-[0.93rem] ${c.id === active ? "bg-line text-iris-d" : ""}`}>{c.title}</a>
            ))}
          </div>
          <div className={railCard}>
            <p className={sideHead}>Quick start</p>
            <Link href="/playground" className={sideLink}>▶ Open the playground</Link>
            <a href="/sydra-source.zip" download className={sideLink}>⬇ Download Sydra (258 KB)</a>
            <Link href="/docs#install" className={sideLink}>Install guide</Link>
            <Link href="/docs#limits" className={sideLink}>Honest limits</Link>
          </div>
        </aside>
      </div>
    </>
  );
}
