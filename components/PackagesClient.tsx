"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { codeBlock, outBlock, page } from "@/lib/ui";
import { frameworks, libraryPackages } from "@/lib/data";

// pub.dev-style package index for Sydra. All 12 items (10 packages +
// 2 frameworks) are published on PyPI (verified live 2026-12-27):
// sydrapandas/sydranumpy/sydrajson/sydraweb v0.2.0, the rest v0.1.0.
// One consistent card style for every item. Examples were run with the
// real engine and their outputs verified.

type Pkg = {
  name: string;
  display: string;
  version: string;
  tags: string[];
  descEn: string;
  descBn: string;
  icon: string;
  pointsEn: string[]; pointsBn: string[];
  limitEn: string; limitBn: string;
  importLine: string;
  example: string;
  output: string;
};

const PACKAGES: Pkg[] = [
  {
    name: "sydrapandas",
    display: "SydraPandas",
    version: "0.2.0",
    tags: ["data", "dataframe", "csv", "pandas"],
    descEn: "pandas-style DataFrame/Series in pure Sydra — read_csv, filtering, groupby, sort_values, describe, merge, concat.",
    descBn: "Pure Sydra-তে pandas-style DataFrame/Series — read_csv, filtering, groupby, sort_values, describe, merge, concat।",
    icon: "▦",
    pointsEn: ["DataFrame/Series, read_csv, filtering","groupby, sort_values, describe","merge and concat"], pointsBn: ["DataFrame/Series, read_csv, filtering","groupby, sort_values, describe","merge আর concat"],
    limitEn: "Honest limit: pure Sydra — smaller and slower than real pandas on huge data.", limitBn: "সৎ সীমা: pure Sydra — বিশাল data-তে আসল pandas-এর চেয়ে ছোট ও ধীর।",
    importLine: "import sydrapandas as pd;",
    example: `import sydrapandas as pd;
var df = pd.DataFrame({"name": ["Rahim", "Karim", "Fatema"], "score": [92, 64, 88]});
print(df[df["score"] > 80].show());
print("mean score:", df["score"].mean());`,
    output: `   name    score
0  Rahim      92
1  Fatema     88
mean score: 81.3333333333333`,
  },
  {
    name: "sydranumpy",
    display: "SydraNumPy",
    version: "0.2.0",
    tags: ["arrays", "math", "statistics", "numpy"],
    descEn: "NumPy-style arrays and statistics in pure Sydra — array, arange, linspace, dot, mean, std, shape.",
    descBn: "Pure Sydra-তে NumPy-style array ও statistics — array, arange, linspace, dot, mean, std, shape।",
    icon: "⬢",
    pointsEn: ["array, arange, linspace","dot, mean, std, shape","Pure Sydra, no native code"], pointsBn: ["array, arange, linspace","dot, mean, std, shape","Pure Sydra, native code নেই"],
    limitEn: "Honest limit: no BLAS/native speed of real NumPy on huge arrays.", limitBn: "সৎ সীমা: বিশাল array-তে আসল NumPy-র BLAS/native গতি নেই।",
    importLine: "import sydranumpy as np;",
    example: `import sydranumpy as np;
var a = np.array([1, 2, 3]);
print((a * 2 + 1).toList());
print(a.mean());
var m = np.array([[1, 2], [3, 4]]);
print(m.dot(m).toList());`,
    output: `[3, 5, 7]
2
[[7, 10], [15, 22]]`,
  },
  {
    name: "sydrajson",
    display: "SydraJSON",
    version: "0.2.0",
    tags: ["json", "parse", "stringify"],
    descEn: "JSON parse/stringify in pure Sydra (import sydrajson; plain `import json` stays the built-in library).",
    descBn: "Pure Sydra-তে JSON parse/stringify (import sydrajson; শুধু `import json` built-in library-ই থাকে)।",
    icon: "{}",
    pointsEn: ["parse and stringify","Unicode-safe round-trip","Plain import json stays built-in"], pointsBn: ["parse আর stringify","Unicode-safe round-trip","শুধু import json built-in-ই থাকে"],
    limitEn: "Honest limit: JSON only — no JSON5/comments/trailing commas.", limitBn: "সৎ সীমা: শুধু JSON — JSON5/comment/trailing comma নেই।",
    importLine: "import sydrajson;",
    example: `import sydrajson;
var text = sydrajson.stringify({"name": "Sajid", "scores": [9, 8], "ok": true});
print(text);
var data = sydrajson.parse(text);
print(data["name"]);
print(data["scores"][1]);`,
    output: `{"name":"Sajid","scores":[9,8],"ok":true}
Sajid
8`,
  },
];

const BUILTINS = [
  "math", "random", "time", "json", "statistics", "datetime",
  "collections", "itertools", "string", "decimal", "fractions",
];

export default function PackagesClient() {
  const bn = useLang().lang === "bn";
  const L = (en: string, bnText: string) => (bn ? bnText : en);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  type Card = {
    id: string; name: string; version: string; icon: string;
    kind: "framework" | "package"; importLine: string;
    descEn: string; descBn: string; pointsEn: string[]; pointsBn: string[];
    limitEn: string; limitBn: string; code: string; out: string; tags: string[];
  };
  const allPackages: Card[] = [
    ...PACKAGES.map((p): Card => ({ id: p.name, name: p.display, version: p.version, icon: p.icon, kind: "package", importLine: p.importLine, descEn: p.descEn, descBn: p.descBn, pointsEn: p.pointsEn, pointsBn: p.pointsBn, limitEn: p.limitEn, limitBn: p.limitBn, code: p.example, out: p.output, tags: p.tags })),
    ...libraryPackages.map((p): Card => ({ ...p, tags: [] })),
  ];
  const allFrameworks: Card[] = frameworks.map((p): Card => ({ ...p, tags: [] }));
  const match = (c: Card) => {
    const q = query.trim().toLowerCase();
    return !q || [c.id, c.name, c.descEn, c.kind, ...c.tags].join(" ").toLowerCase().includes(q);
  };
  const shownPkgs = allPackages.filter(match);
  const shownFw = allFrameworks.filter(match);

  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); setCopied(text); setTimeout(() => setCopied(null), 1600); } catch { /* select manually */ }
  }
  const copyBtn = (text: string) => (
    <button type="button" onClick={() => copy(text)} className="shrink-0 cursor-pointer rounded-lg border border-line bg-card px-3 py-1.5 text-[0.85rem] font-bold text-iris-d transition hover:border-iris hover:bg-iris hover:text-white dark:text-[#bdb4f2]">
      {copied === text ? L("Copied ✓", "কপি হয়েছে ✓") : L("Copy", "কপি")}
    </button>
  );

  // One consistent card for every package and framework.
  const card = (fw: Card) => (
    <article key={fw.id} className="card icard flex flex-col rounded-[22px] p-6 max-[700px]:p-5">
      <div className="relative z-[1] flex flex-wrap items-center gap-3">
        <span className="cardicon flex-none" aria-hidden="true">{fw.icon}</span>
        <h3 className="m-0 text-[1.35rem] leading-tight font-extrabold tracking-[-0.02em]">{fw.name}<span className="text-lime">.</span></h3>
      </div>
      <p className="relative z-[1] mt-3">
        <span className={`rounded-full px-2.5 py-0.5 font-mono text-[0.78rem] font-bold ${fw.kind === "framework" ? "bg-[#4c1d95] text-white" : "bg-[#365314] text-[#bef264]"}`}>
          {fw.kind === "framework" ? "Framework" : L("Package / library", "Package / library")} · v{fw.version} · {L("published on PyPI", "PyPI-তে published")}
        </span>
      </p>
      <p className="relative z-[1] mt-3 leading-[1.7] text-muted">{bn ? fw.descBn : fw.descEn}</p>
      <ul className="relative z-[1] mt-3 mb-0 list-none space-y-1.5 p-0">
        {(bn ? fw.pointsBn : fw.pointsEn).map((pt) => (
          <li key={pt} className="flex gap-2 text-[0.93rem] font-medium"><span className="font-black text-[var(--accent)]" aria-hidden="true">✓</span>{pt}</li>
        ))}
      </ul>
      <p className="relative z-[1] mt-4 mb-1.5 text-[0.82rem] font-extrabold tracking-[0.1em] text-muted uppercase">{L("Install", "Install করুন")}</p>
      <div className="relative z-[1] flex items-center gap-2">
        <code className="min-w-0 flex-1 overflow-x-auto rounded-xl bg-obsidian px-4 py-3 font-mono text-[0.92rem] whitespace-nowrap text-[#e9e5ff]">pip install {fw.id}</code>
        {copyBtn(`pip install ${fw.id}`)}
      </div>
      <p className="relative z-[1] mt-1.5 text-[0.88rem] text-muted">
        {L("or", "অথবা")} <code>uv add {fw.id}</code> · <a className="font-bold text-iris-d underline dark:text-[#bdb4f2]" href={`https://pypi.org/project/${fw.id}/`} target="_blank" rel="noreferrer">PyPI</a>
      </p>
      <p className="relative z-[1] mt-3 mb-1.5 text-[0.82rem] font-extrabold tracking-[0.1em] text-muted uppercase">{L("Then import it", "তারপর import করুন")}</p>
      <code className="relative z-[1] block overflow-x-auto rounded-xl bg-obsidian px-4 py-3 font-mono text-[0.92rem] whitespace-nowrap text-[#e9e5ff]">{fw.importLine}</code>
      <details className="relative z-[1] mt-4">
        <summary className="cursor-pointer font-bold text-iris-d dark:text-[#bdb4f2]">{L("Example + verified output", "উদাহরণ + verified output")}</summary>
        <pre className={`${codeBlock} mt-3`}><code>{fw.code}</code></pre>
        <pre className={`${outBlock} mt-3`}><code>{fw.out}</code></pre>
      </details>
      <p className="relative z-[1] mt-3 mb-0 text-[0.9rem] leading-relaxed text-muted">{bn ? fw.limitBn : fw.limitEn}</p>
    </article>
  );

  return (
    <main className={page}>
      <h1 className="my-[0.4em] text-[clamp(2.3rem,6vw,3.8rem)] leading-[1.08] font-extrabold tracking-[-0.03em]">
        {L("Packages", "প্যাকেজ")} <span className="text-lime">.</span>
      </h1>
      <p className="max-w-[78ch] text-[1.1rem] leading-[1.75] text-muted">
        {L(
          "Ten packages and two frameworks — all published on PyPI, install today with pip or uv. A package is a library you import for one job; a framework gives your app its structure — SydraWeb for web/API, SydraCLI for command tools. Every card below has its own logo identity, install command, import line and a verified example.",
          "দশটি package আর দুটি framework — সবই PyPI-তে published, আজই pip বা uv দিয়ে install করুন। Package হলো এক কাজের জন্য import করা library; framework app-কে কাঠামো দেয় — web/API-র জন্য SydraWeb, command tool-এর জন্য SydraCLI। নিচের প্রতিটি card-এ নিজস্ব logo পরিচয়, install command, import line আর verified উদাহরণ আছে।",
        )}
      </p>
      <div className="mt-6 flex max-w-[720px] items-center gap-3 rounded-2xl border border-line bg-card px-5 py-3 shadow-[0_8px_30px_rgba(18,16,28,.06)] focus-within:border-iris">
        <span aria-hidden className="text-[1.2rem] text-muted">⌕</span>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={L("Search packages… (pandas, database, vector, csv)", "Package খুঁজুন… (pandas, database, vector, csv)")} aria-label={L("Search packages", "Package খুঁজুন")} className="w-full bg-transparent text-[1.05rem] outline-none placeholder:text-muted" />
        <span className="shrink-0 rounded-full bg-iris px-3 py-1 text-[0.8rem] font-bold text-white">{shownPkgs.length + shownFw.length} / 12</span>
      </div>

      <section className="mt-10" id="packages">
        <h2 className="text-[1.9rem] leading-tight font-extrabold tracking-[-0.02em]">
          {L("Packages", "Package")} <span className="text-lime">.</span>
          <span className="ml-3 align-middle font-mono text-[0.82rem] font-bold text-muted">{L("10 · published on PyPI", "১০টি · PyPI-তে published")}</span>
        </h2>
        {shownPkgs.length > 0 ? (
          <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">{shownPkgs.map(card)}</div>
        ) : (
          <p className="mt-6 rounded-2xl border border-line bg-card p-6 text-muted">{L("No package matches that search.", "ওই search-এ কোনো package মেলেনি।")}</p>
        )}
      </section>

      <section className="mt-14" id="frameworks">
        <h2 className="text-[1.9rem] leading-tight font-extrabold tracking-[-0.02em]">
          {L("Frameworks", "Framework")} <span className="text-lime">.</span>
          <span className="ml-3 align-middle font-mono text-[0.82rem] font-bold text-muted">{L("2 · app structure · published on PyPI", "২টি · app-এর কাঠামো · PyPI-তে published")}</span>
        </h2>
        <p className="mt-2 max-w-[84ch] leading-[1.75] text-muted">
          {L(
            "Only these two are frameworks, because they give your app its structure and call your code: SydraWeb routes website/API requests to your handlers, and SydraCLI parses commands and options for your tool. Everything above is a package/library you import and call yourself.",
            "শুধু এই দুটিই framework, কারণ এরা app-কে কাঠামো দেয় আর আপনার code-কে ডাকে: SydraWeb website/API request আপনার handler-এ পাঠায়, SydraCLI আপনার tool-এর command ও option parse করে। উপরের সবই package/library — আপনি import করে নিজে ডাকেন।",
          )}
        </p>
        {shownFw.length > 0 ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">{shownFw.map(card)}</div>
        ) : (
          <p className="mt-6 rounded-2xl border border-line bg-card p-6 text-muted">{L("No framework matches that search.", "ওই search-এ কোনো framework মেলেনি।")}</p>
        )}
      </section>

      <section className="mt-12 rounded-2xl border border-line bg-card p-6 max-[700px]:p-5">
        <h2 className="text-[1.7rem] leading-tight font-extrabold tracking-[-0.02em]">{L("Built-in libraries — no install needed", "Built-in library — install লাগবে না")}</h2>
        <p className="mt-2 max-w-[84ch] leading-[1.75] text-muted">
          {L("These ship with Sydra itself. Import them directly, on any device, with nothing to download — for example ", "এগুলো Sydra-র সাথেই আসে। যেকোনো device-এ সরাসরি import করুন, download ছাড়াই — যেমন ")}
          <code>import math;</code>{L(" then ", " তারপর ")}<code>math.sqrt(144)</code>.
        </p>
        <p className="mt-4 flex flex-wrap gap-2">
          {BUILTINS.map((b) => (<code key={b} className="rounded-full border border-line px-3.5 py-1.5 font-mono text-[0.92rem] font-bold">{b}</code>))}
        </p>
      </section>

      <section className="mt-6 rounded-2xl border border-line bg-card p-6 max-[700px]:p-5">
        <h2 className="text-[1.7rem] leading-tight font-extrabold tracking-[-0.02em]">{L("How it works — honestly", "কীভাবে কাজ করে — সত্যি কথা")}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-6 leading-[1.75] text-muted">
          <li>{L("All 12 are on PyPI under ", "সব ১২টাই PyPI-তে আছে ")}<a className="font-bold text-iris-d underline dark:text-[#bdb4f2]" href="https://pypi.org/user/researchersajid/" target="_blank" rel="noreferrer">pypi.org/user/researchersajid</a>{L(" — pip/uv install the pure-Sydra source into site-packages and Sydra finds it there.", " — pip/uv pure-Sydra source site-packages-এ install করে, Sydra সেখান থেকে খুঁজে পায়।")}</li>
          <li>{L("Versions: SydraPandas, SydraNumPy, SydraJSON and SydraWeb are v0.2.0; the other eight are v0.1.0.", "Version: SydraPandas, SydraNumPy, SydraJSON আর SydraWeb v0.2.0; বাকি আটটি v0.1.0।")}</li>
          <li>{L("Try packages right now in the ", "এখনই package চেষ্টা করুন ")}<Link href="/playground" className="font-bold text-iris-d underline dark:text-[#bdb4f2]">Playground</Link>{L(".", "।")}</li>
          <li>{L("Honest limits: all by Sydra's creator; no publishing by others and no version pinning in Sydra's own registry yet.", "সত্যি সীমা: সবই Sydra-র creator-এর; অন্য কারো publish করা বা Sydra-র নিজের registry-তে version pinning এখনো নেই।")}</li>
        </ul>
      </section>
    </main>
  );
}
