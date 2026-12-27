import type { Metadata } from "next";
import Link from "next/link";
import { chapters, frameworks, libraryPackages } from "@/lib/data";
import TutorialClient from "@/components/TutorialClient";
import { page } from "@/lib/ui";
export const metadata: Metadata = {
  title: "Sydra Tutorial — native style first, chapter by chapter",
  description: "Learn Sydra chapter by chapter: native style first, plain classes, five familiar language styles, packages, two frameworks and seven new packages in development, with verified runnable examples.",
};
export default function Page() {
  return (
    <main className={page}>
      <h1 className="my-[0.4em] text-[2.4rem] max-[700px]:text-[1.9rem] leading-[1.08] font-extrabold tracking-[-0.03em]">Sydra Tutorial</h1>
      <p className="mb-[26px] max-w-[78ch] text-[1.15rem] text-muted">
        Chapter by chapter, with examples that run exactly as shown. Runnable examples open in the playground so you can change them and run them yourself.
      </p>

      <section className="tut-stage" aria-label="What this tutorial teaches">
        <div className="tut-stage-copy">
          <p className="m-0 font-mono text-[0.8rem] font-bold tracking-[0.18em] text-[#bdb4f2] uppercase">
            Native style first · five powers beside it
          </p>
          <h2>The language you already almost know — taught the simple way.</h2>
          <p className="tut-lead">
            Sydra&apos;s own native style is the default: short human words and a plain
            class with no extra ceremony. Python, JavaScript, Dart, Rust and Go
            styles run beside it, so you start from what you know.
          </p>
          <ul className="tut-powers">
            <li><b>Python</b><span>ease</span></li>
            <li><b>JavaScript</b><span>flow</span></li>
            <li><b>Dart</b><span>structure</span></li>
            <li><b>Rust</b><span>safety</span></li>
            <li><b>Go</b><span>teamwork</span></li>
          </ul>
          <div className="inside-actions">
            <a className="inside-btn inside-btn-primary" href="#intro">Start Chapter 1</a>
            <Link className="inside-btn inside-btn-secondary" href="/playground">▶ Open the Playground</Link>
            <a className="inside-btn inside-btn-secondary" href="#frameworks">Frameworks &amp; packages</a>
          </div>
        </div>
        <div className="tut-stage-side">
          <div className="tut-code" aria-label="Plain class example">
            <div className="fw-window-head">
              <i className="bg-[#ff5f57]" /><i className="bg-[#febc2e]" /><i className="bg-[#28c840]" />
              <span className="ml-1 font-bold text-[#e9e5ff]">student.syd</span>
              <span className="ml-auto text-lime">plain class · no data word</span>
            </div>
            <pre className="fw-code"><code>{`class Student { name; age; }

var s = Student("Rahim", 20);
print(s.name, s.age);
print(s == Student("Rahim", 20));`}</code></pre>
            <div className="fw-out"><span className="fw-out-label">OUTPUT</span><pre>{`Rahim 20
true`}</pre></div>
          </div>
          <p className="tut-fw-label">
            <b>In development for the next release</b> — not in today&apos;s
            public v0.1.0 download yet. Frameworks give an app its structure;
            packages are libraries you import for one job.
          </p>
          <p className="tut-fw-group">Frameworks · app structure</p>
          <ul className="tut-fw">
            {frameworks.map((f) => (
              <li key={f.id}><a href="#frameworks">{f.name}</a></li>
            ))}
          </ul>
          <p className="tut-fw-group">Packages · import for one job</p>
          <ul className="tut-fw">
            {libraryPackages.map((f) => (
              <li key={f.id}><a href="#frameworks">{f.name}</a></li>
            ))}
          </ul>
        </div>
      </section>

      <TutorialClient chapters={chapters} />
    </main>
  );
}
