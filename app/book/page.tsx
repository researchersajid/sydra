import type { Metadata } from "next";
import Link from "next/link";
import { readFileSync } from "fs";
import { join } from "path";
import type { ReactNode } from "react";
import { codeBlock, outBlock, page, sideBox, sideHead, sideLink } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Sydra — The Complete Book",
  description: "The complete English book for the Sydra programming language: install, syntax, classes, packages, compiler and honest limits, with verified examples. Created by Md. Sajedur Rahman.",
};

// Readable web edition of the English book (primary, international).
// Source: public/SYDRA_BOOK_EN.md, rendered as proper HTML instead
// of raw markdown. The Bengali edition is secondary at /book/bengali.

function inline(text: string, keyBase: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    const key = `${keyBase}-${k++}`;
    if (tok.startsWith("`")) {
      parts.push(<code key={key} className="rounded bg-line px-1.5 py-0.5 font-mono text-[0.92em]">{tok.slice(1, -1)}</code>);
    } else if (tok.startsWith("**")) {
      parts.push(<strong key={key}>{tok.slice(2, -2)}</strong>);
    } else if (tok.startsWith("[")) {
      const label = tok.slice(1, tok.indexOf("]"));
      const href = tok.slice(tok.indexOf("(") + 1, -1);
      parts.push(href.startsWith("#")
        ? <span key={key}>{label}</span>
        : <a key={key} href={href} className="font-semibold text-iris-d underline dark:text-[#bdb4f2]">{label}</a>);
    } else {
      parts.push(<em key={key}>{tok.slice(1, -1)}</em>);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export default function Page() {
  const md = readFileSync(join(process.cwd(), "public", "SYDRA_BOOK_EN.md"), "utf8");
  const lines = md.split("\n");
  const toc: { id: string; title: string }[] = [];
  const body: ReactNode[] = [];
  let i = 0;
  let key = 0;
  const nextKey = () => `b${key++}`;

  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      body.push(
        <pre key={nextKey()} className={`${lang === "output" ? outBlock : codeBlock} my-4`}>
          <code>{code.join("\n")}</code>
        </pre>,
      );
      continue;
    }
    if (line.startsWith("## ")) {
      const title = line.slice(3).trim();
      const id = `ch-${toc.length}`;
      toc.push({ id, title });
      body.push(
        <h2 key={nextKey()} id={id} className="mt-12 scroll-mt-24 border-b border-line pb-2 text-[1.9rem] leading-tight font-bold max-[700px]:text-[1.5rem]">
          {inline(title, nextKey())}
        </h2>,
      );
      i++;
      continue;
    }
    if (line.startsWith("### ")) {
      body.push(<h3 key={nextKey()} className="mt-8 text-[1.3rem] font-bold">{inline(line.slice(4).trim(), nextKey())}</h3>);
      i++;
      continue;
    }
    if (line.startsWith("# ")) { i++; continue; } // page header below replaces it
    if (line.trim() === "---") { body.push(<hr key={nextKey()} className="my-8 border-line" />); i++; continue; }
    if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        const cells = lines[i].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        if (!cells.every((c) => /^[-: ]*$/.test(c))) rows.push(cells);
        i++;
      }
      body.push(
        <div key={nextKey()} className="my-4 overflow-x-auto">
          <table className="w-full border-collapse text-[0.95rem]">
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri} className={ri === 0 ? "font-bold" : ""}>
                  {r.map((c, ci) => (
                    <td key={ci} className="border border-line px-3 py-2 align-top">{inline(c, `${nextKey()}-${ri}-${ci}`)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (/^[-*] /.test(line) || /^\d+\. /.test(line)) {
      const ordered = /^\d+\. /.test(line);
      const items: string[] = [];
      while (i < lines.length && (/^[-*] /.test(lines[i]) || /^\d+\. /.test(lines[i]))) {
        items.push(lines[i].replace(/^([-*]|\d+\.) /, ""));
        i++;
      }
      const List = ordered ? "ol" : "ul";
      body.push(
        <List key={nextKey()} className={`my-3 space-y-1.5 pl-6 ${ordered ? "list-decimal" : "list-disc"}`}>
          {items.map((it, ii) => <li key={ii} className="leading-[1.75]">{inline(it, `${nextKey()}-${ii}`)}</li>)}
        </List>,
      );
      continue;
    }
    if (line.startsWith("> ")) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) quote.push(lines[i++].slice(2));
      body.push(
        <blockquote key={nextKey()} className="my-4 border-l-4 border-iris bg-card px-5 py-3 leading-[1.75]">
          {inline(quote.join(" "), nextKey())}
        </blockquote>,
      );
      continue;
    }
    if (!line.trim()) { i++; continue; }
    const para: string[] = [line.trim()];
    i++;
    while (
      i < lines.length && lines[i].trim() &&
      !/^(#{1,3} |```|\||> |[-*] |\d+\. |---)/.test(lines[i])
    ) para.push(lines[i++].trim());
    body.push(<p key={nextKey()} className="my-3 max-w-[82ch] leading-[1.85]">{inline(para.join(" "), nextKey())}</p>);
  }

  return (
    <main className={page}>
      <h1 className="my-[0.4em] text-[2.4rem] leading-[1.15] font-extrabold tracking-[-0.02em] max-[700px]:text-[1.8rem]">
        Sydra — The Complete Book
      </h1>
      <p className="text-[1.1rem] text-muted">
        The language you already almost know. Created by <strong>Md. Sajedur Rahman</strong> ·
        v0.1.0 · 2026 · MIT · files end in <code>.syd</code>
      </p>
      <p className="mt-4 flex flex-wrap items-center gap-3">
        <a href="#pdf" className="rounded-lg bg-iris px-5 py-2.5 font-bold text-white no-underline hover:bg-iris-d">📖 Read the PDF here</a>
        <a href="/sydra-book.pdf" download="Sydra-The-Complete-Book.pdf" className="rounded-lg border border-iris px-5 py-2.5 font-bold text-iris-d no-underline hover:bg-iris hover:text-white dark:text-[#bdb4f2]">⬇ Download / save PDF</a>
        <Link href="/docs" className="font-bold text-iris-d underline dark:text-[#bdb4f2]">Documentation</Link>
        <Link href="/playground" className="font-bold text-iris-d underline dark:text-[#bdb4f2]">Playground</Link>
      </p>
      <section id="pdf" className="mt-8 scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl border border-line bg-card px-5 py-3">
          <p className="font-bold">Sydra — The Complete Book (PDF)</p>
          <p className="flex flex-wrap items-center gap-4 text-[0.95rem]">
            <a href="/sydra-book.pdf" target="_blank" rel="noreferrer" className="font-bold text-iris-d underline dark:text-[#bdb4f2]">Open full screen</a>
            <a href="/sydra-book.pdf" download="Sydra-The-Complete-Book.pdf" className="font-bold text-iris-d underline dark:text-[#bdb4f2]">⬇ Download / save</a>
          </p>
        </div>
        <iframe
          src="/sydra-book.pdf#view=FitH"
          title="Sydra — The Complete Book (PDF)"
          className="h-[82vh] min-h-[540px] w-full rounded-b-2xl border border-t-0 border-line bg-card max-[700px]:h-[72vh] max-[700px]:min-h-[440px]"
        />
        <p className="mt-2 text-[0.9rem] text-muted">
          Scroll inside the PDF to read it here, or download and save it. If your phone browser does not show the PDF above, use <a href="/sydra-book.pdf" target="_blank" rel="noreferrer" className="font-bold underline">Open full screen</a>.
        </p>
      </section>
      <p className="mt-3 text-[0.9rem] text-muted">
        Also available: <Link href="/book/bengali" className="underline">বাংলা সংস্করণ (Bengali edition, optional)</Link>
      </p>
      <div className="mt-6 grid grid-cols-[280px_minmax(0,1fr)] items-start gap-9 max-[900px]:grid-cols-[minmax(0,1fr)]">
        <aside className={`${sideBox} max-[900px]:static max-[900px]:max-h-none`}>
          <p className={sideHead}>Contents</p>
          {toc.map((t) => (
            <a key={t.id} href={`#${t.id}`} className={sideLink}>{t.title}</a>
          ))}
        </aside>
        <div className="min-w-0 text-[1.05rem]">{body}</div>
      </div>
    </main>
  );
}
