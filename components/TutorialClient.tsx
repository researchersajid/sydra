"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Chapter } from "@/lib/data";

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
      <div className="progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
      <button className="drawerbtn" onClick={() => setDrawer(!drawer)} aria-expanded={drawer}>
        ☰ Chapters ({activeIdx + 1}/{chapters.length})
      </button>
      <div className="layout3">
        <aside className={`side${drawer ? " open" : ""}`}>
          <p className="sidehead">Sydra Tutorial</p>
          {chapters.map((c, i) => (
            <a key={c.id} href={`#${c.id}`} className={c.id === active ? "on" : ""} onClick={() => setDrawer(false)}>
              <span className="num">{i + 1}</span>{c.title}
            </a>
          ))}
          <p className="sidehead">More</p>
          <Link href="/docs">Full documentation</Link>
          <Link href="/playground">Playground</Link>
          <a href="/SYDRA_BOOK.md">Book (Bengali, optional)</a>
        </aside>

        <div className="maincol">
          {chapters.map((c, i) => (
            <article className="lesson" id={c.id} key={c.id}>
              <p className="chapmeta">Chapter {i + 1} of {chapters.length}</p>
              <h2>{c.title}</h2>
              <p>{c.body}</p>
              <pre className="plain"><code>{c.code}</code></pre>
              <p className="muted outlbl">Output:</p>
              <pre className="plain outp"><code>{c.out}</code></pre>
              <p><Link className="try" href={`/playground?code=${encodeURIComponent(c.code)}`}>▶ Try it yourself in the playground</Link></p>
              <nav className="prevnext" aria-label="Chapter navigation">
                {i > 0
                  ? <a href={`#${chapters[i - 1].id}`}>← {chapters[i - 1].title}</a>
                  : <span />}
                {i < chapters.length - 1
                  ? <a href={`#${chapters[i + 1].id}`}>{chapters[i + 1].title} →</a>
                  : <Link href="/docs">Documentation →</Link>}
              </nav>
            </article>
          ))}
          <p className="muted">Next: <Link href="/docs">documentation</Link> for install, packages, compiler and safe mode, or the optional Bengali book linked in the sidebar.</p>
        </div>

        <aside className="rail">
          <div className="railcard">
            <p className="sidehead">On this page</p>
            {chapters.map((c) => (
              <a key={c.id} href={`#${c.id}`} className={c.id === active ? "on" : ""}>{c.title}</a>
            ))}
          </div>
          <div className="railcard">
            <p className="sidehead">Quick start</p>
            <Link href="/playground">▶ Open the playground</Link>
            <a href="/sydra-source.zip" download>⬇ Download Sydra (145 KB)</a>
            <Link href="/docs#install">Install guide</Link>
            <Link href="/docs#limits">Honest limits</Link>
          </div>
        </aside>
      </div>
    </>
  );
}
