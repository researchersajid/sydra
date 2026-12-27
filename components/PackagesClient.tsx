"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { codeBlock, outBlock, page } from "@/lib/ui";
import { frameworks, libraryPackages, type EcosystemItem } from "@/lib/data";

// pub.dev-style package index for Sydra. Data mirrors the live registry
// (public/registry/index.json); examples below were run with the real
// engine and their outputs verified. Three install methods: `sydra add`
// (recommended), or short `pip install sydrapandas` / `uv add
// sydrapandas` from PyPI (published 2026-12-26, v0.1.0).

type Pkg = {
  name: string;
  display: string;
  version: string;
  tags: string[];
  descEn: string;
  descBn: string;
  install: string;
  importLine: string;
  example: string;
  output: string;
};

const PACKAGES: Pkg[] = [
  {
    name: "sydrapandas",
    display: "SydraPandas",
    version: "0.1.0",
    tags: ["data", "dataframe", "csv", "pandas"],
    descEn: "pandas-style DataFrame/Series in pure Sydra — read_csv, filtering, groupby, sort_values, describe, merge, concat.",
    descBn: "Pure Sydra-তে pandas-style DataFrame/Series — read_csv, filtering, groupby, sort_values, describe, merge, concat।",
    install: "sydra add sydrapandas",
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
    version: "0.1.0",
    tags: ["arrays", "math", "statistics", "numpy"],
    descEn: "NumPy-style arrays and statistics in pure Sydra — array, arange, linspace, dot, mean, std, shape.",
    descBn: "Pure Sydra-তে NumPy-style array ও statistics — array, arange, linspace, dot, mean, std, shape।",
    install: "sydra add sydranumpy",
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
    version: "0.1.0",
    tags: ["json", "parse", "stringify"],
    descEn: "JSON parse/stringify in pure Sydra (import sydrajson; plain `import json` stays the built-in library).",
    descBn: "Pure Sydra-তে JSON parse/stringify (import sydrajson; শুধু `import json` built-in library-ই থাকে)।",
    install: "sydra add sydrajson",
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

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PACKAGES;
    return PACKAGES.filter((p) =>
      [p.name, p.display, p.descEn, ...p.tags].join(" ").toLowerCase().includes(q),
    );
  }, [query]);
  const shownDev = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return libraryPackages;
    return libraryPackages.filter((p) =>
      [p.id, p.name, p.descEn, "package library"].join(" ").toLowerCase().includes(q),
    );
  }, [query]);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setTimeout(() => setCopied(null), 1600);
    } catch { /* clipboard unavailable: user can select the text */ }
  }

  const copyBtn = (text: string) => (
    <button
      type="button"
      onClick={() => copy(text)}
      className="shrink-0 cursor-pointer rounded-lg border border-line bg-card px-3 py-1.5 text-[0.85rem] font-bold text-iris-d transition hover:border-iris hover:bg-iris hover:text-white dark:text-[#bdb4f2]"
    >
      {copied === text ? L("Copied ✓", "কপি হয়েছে ✓") : L("Copy", "কপি")}
    </button>
  );

  const ecoCard = (fw: EcosystemItem) => (
    <article key={fw.id} className="card icard flex flex-col rounded-[22px] p-6 max-[700px]:p-5">
      <div className="relative z-[1] flex flex-wrap items-center gap-3">
        <span className="cardicon flex-none" aria-hidden="true">{fw.icon}</span>
        <h3 className="m-0 text-[1.35rem] leading-tight font-extrabold tracking-[-0.02em]">{fw.name}<span className="text-lime">.</span></h3>
      </div>
      <p className="relative z-[1] mt-3">
        <span className={`rounded-full px-2.5 py-0.5 font-mono text-[0.78rem] font-bold ${fw.kind === "framework" ? "bg-[#4c1d95] text-white" : "bg-[#365314] text-[#bef264]"}`}>
          {fw.kind === "framework" ? L("Framework", "Framework") : L("Package / library", "Package / library")} · v{fw.version} · {L("in development", "তৈরি হচ্ছে")}
        </span>
      </p>
      <p className="relative z-[1] mt-3 leading-[1.7] text-muted">{bn ? fw.descBn : fw.descEn}</p>
      <ul className="relative z-[1] mt-3 mb-0 list-none space-y-1.5 p-0">
        {(bn ? fw.pointsBn : fw.pointsEn).map((pt) => (
          <li key={pt} className="flex gap-2 text-[0.93rem] font-medium"><span className="font-black text-[var(--accent)]" aria-hidden="true">✓</span>{pt}</li>
        ))}
      </ul>
      <p className="relative z-[1] mt-4 mb-1.5 text-[0.82rem] font-extrabold tracking-[0.1em] text-muted uppercase">
        {L("Import (next release)", "Import (পরের release-এ)")}
      </p>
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
          "Packages are libraries you import for one job — like pub.dev for Dart. Three are published today (install with sydra add, pip or uv); seven more packages and two real frameworks are in development below, clearly labelled. A framework is different: it gives your app its structure — SydraWeb for web/API, SydraCLI for command tools. sydra add downloads are SHA-256 verified and install to ~/.sydra/packages/; pip/uv install the same pure-Sydra source into site-packages.",
          "Package হলো এক কাজের জন্য import করা library — Dart-এর pub.dev-এর মতো। আজ তিনটি published (sydra add, pip বা uv দিয়ে install); আরও সাতটি package আর দুটি আসল framework নিচে তৈরি হচ্ছে বলে স্পষ্ট চিহ্নিত। Framework আলাদা: app-কে কাঠামো দেয় — web/API-র জন্য SydraWeb, command tool-এর জন্য SydraCLI। sydra add-এর download SHA-256 verified, install হয় ~/.sydra/packages/-এ; pip/uv একই pure-Sydra source site-packages-এ install করে।",
        )}
      </p>

      <div className="mt-6 flex max-w-[720px] items-center gap-3 rounded-2xl border border-line bg-card px-5 py-3 shadow-[0_8px_30px_rgba(18,16,28,.06)] focus-within:border-iris">
        <span aria-hidden className="text-[1.2rem] text-muted">⌕</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={L("Search packages… (pandas, database, vector, csv)", "Package খুঁজুন… (pandas, database, vector, csv)")}
          aria-label={L("Search packages", "Package খুঁজুন")}
          className="w-full bg-transparent text-[1.05rem] outline-none placeholder:text-muted"
        />
        <span className="shrink-0 rounded-full bg-iris px-3 py-1 text-[0.8rem] font-bold text-white">
          {shown.length + shownDev.length} / {PACKAGES.length + libraryPackages.length}
        </span>
      </div>

      <h2 className="mt-10 text-[1.9rem] leading-tight font-extrabold tracking-[-0.02em]">
        {L("Published packages", "Published package")} <span className="text-lime">.</span>
        <span className="ml-3 align-middle font-mono text-[0.82rem] font-bold text-muted">{L("3 · install today", "৩টি · আজই install")}</span>
      </h2>
      <div className="mt-6 grid gap-6">
        {shown.map((p) => (
          <article
            key={p.name}
            className="rounded-2xl border border-line bg-card p-6 shadow-[0_10px_36px_rgba(18,16,28,.06)] transition hover:-translate-y-0.5 hover:border-iris max-[700px]:p-5"
          >
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-[1.7rem] leading-tight font-extrabold tracking-[-0.02em]">
                {p.display}<span className="text-lime">.</span>
              </h2>
              <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[0.82rem] font-bold text-muted">
                {p.name} · v{p.version}
              </span>
              {p.tags.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setQuery(t)}
                  className="cursor-pointer rounded-full bg-line px-2.5 py-0.5 text-[0.8rem] font-semibold text-muted transition hover:bg-iris hover:text-white"
                >
                  {t}
                </button>
              ))}
            </div>
            <p className="mt-2 max-w-[84ch] leading-[1.75] text-muted">{bn ? p.descBn : p.descEn}</p>

            <div className="mt-4 grid min-w-0 gap-3 lg:grid-cols-2">
              <div className="min-w-0">
                <p className="mb-1.5 text-[0.82rem] font-extrabold tracking-[0.1em] text-muted uppercase">
                  {L("Install — pick any method", "Install করুন — যেকোনো একটা")}
                </p>
                <div className="grid gap-2">
                  {[
                    { label: L("Sydra (recommended)", "Sydra (recommended)"), cmd: p.install },
                    { label: "pip", cmd: `pip install ${p.name}` },
                    { label: "uv", cmd: `uv add ${p.name}` },
                  ].map((m) => (
                    <div key={m.label} className="flex min-w-0 items-center gap-2">
                      <span className="w-[9.5rem] shrink-0 text-[0.85rem] font-bold text-muted max-[700px]:w-[6.5rem]">{m.label}</span>
                      <code className="min-w-0 max-w-full flex-1 overflow-x-auto rounded-xl bg-obsidian px-4 py-3 font-mono text-[0.95rem] whitespace-nowrap text-[#e9e5ff]">
                        {m.cmd}
                      </code>
                      {copyBtn(m.cmd)}
                    </div>
                  ))}
                </div>
                <p className="mt-1.5 text-[0.88rem] leading-relaxed break-words text-muted">
                  {L(
                    `pip/uv install ${p.name} from PyPI into site-packages; Sydra finds it there.`,
                    `pip/uv PyPI থেকে ${p.name} site-packages-এ install করে; Sydra সেখান থেকে খুঁজে পায়।`,
                  )}
                </p>
              </div>
              <div className="min-w-0">
                <p className="mb-1.5 text-[0.82rem] font-extrabold tracking-[0.1em] text-muted uppercase">
                  {L("Then import it", "তারপর import করুন")}
                </p>
                <div className="flex items-center gap-2">
                  <code className="min-w-0 flex-1 overflow-x-auto rounded-xl bg-obsidian px-4 py-3 font-mono text-[0.95rem] whitespace-nowrap text-[#e9e5ff]">
                    {p.importLine}
                  </code>
                  {copyBtn(p.importLine)}
                </div>
                <p className="mt-1.5 text-[0.88rem] leading-relaxed break-words text-muted">
                  {L(
                    "Not installed yet? Sydra says so clearly and shows the exact add command.",
                    "Install করা না থাকলে Sydra স্পষ্টভাবে জানিয়ে exact add command দেখিয়ে দেবে।",
                  )}
                </p>
              </div>
            </div>

            <div className="mt-4 grid min-w-0 gap-3 lg:grid-cols-2">
              <div className="min-w-0">
                <p className="mb-1.5 text-[0.82rem] font-extrabold tracking-[0.1em] text-muted uppercase">
                  {L("Example", "উদাহরণ")}
                </p>
                <pre className={`${codeBlock} min-w-0 flex-1`}><code>{p.example}</code></pre>
              </div>
              <div className="flex min-w-0 flex-col">
                <p className="mb-1.5 text-[0.82rem] font-extrabold tracking-[0.1em] text-muted uppercase">
                  {L("Output (verified)", "Output (verified)")}
                </p>
                <pre className={`${outBlock} min-w-0 flex-1`}><code>{p.output}</code></pre>
              </div>
            </div>
          </article>
        ))}
        {shown.length === 0 && shownDev.length === 0 && (
          <p className="rounded-2xl border border-line bg-card p-6 text-muted">
            {L(
              "No package matches that search yet. Try “pandas”, “database”, “vector” or “csv”.",
              "ওই search-এ এখনো কোনো package মেলেনি। “pandas”, “database”, “vector” বা “csv” চেষ্টা করুন।",
            )}
          </p>
        )}
      </div>

      <section className="mt-14" id="packages-in-development">
        <h2 className="text-[1.9rem] leading-tight font-extrabold tracking-[-0.02em]">
          {L("Packages in development", "তৈরি হচ্ছে এমন package")} <span className="text-lime">.</span>
          <span className="ml-3 align-middle font-mono text-[0.82rem] font-bold text-muted">{L("7 libraries · next release", "৭টি library · পরের release")}</span>
        </h2>
        <p className="mt-2 max-w-[84ch] leading-[1.75] text-muted">
          {L(
            "Libraries you will import for one job each — database, validation, cache, vector search with chunking, job queue, CSV and structured logs. Pure Sydra, interpreted and compiled. Honest status: built and tested locally for the next release; not in today's 0.1.0 download, registry or PyPI yet, so there is no install command for them today. Examples and outputs are real, run on the current development engine.",
            "প্রতিটি এক কাজের জন্য import করা library — database, validation, cache, chunking সহ vector search, job queue, CSV আর সাজানো log। Pure Sydra, interpreted ও compiled। সৎ অবস্থা: পরের release-এর জন্য local-এ তৈরি ও test করা; আজকের 0.1.0 download, registry বা PyPI-তে এখনো নেই, তাই আজ install command নেই। উদাহরণ ও output আসল, বর্তমান development engine-এ চালানো।",
          )}
        </p>
        {shownDev.length > 0 ? (
          <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {shownDev.map(ecoCard)}
          </div>
        ) : (
          <p className="mt-6 rounded-2xl border border-line bg-card p-6 text-muted">
            {L("No in-development package matches that search.", "ওই search-এ তৈরি হওয়া কোনো package মেলেনি।")}
          </p>
        )}
      </section>

      <section className="mt-14" id="frameworks">
        <h2 className="text-[1.9rem] leading-tight font-extrabold tracking-[-0.02em]">
          {L("Frameworks in development", "তৈরি হচ্ছে এমন framework")} <span className="text-lime">.</span>
          <span className="ml-3 align-middle font-mono text-[0.82rem] font-bold text-muted">{L("2 · app structure", "২টি · app-এর কাঠামো")}</span>
        </h2>
        <p className="mt-2 max-w-[84ch] leading-[1.75] text-muted">
          {L(
            "Only these two are frameworks, because they give your app its structure and call your code: SydraWeb routes website/API requests to your handlers, and SydraCLI parses commands and options for your tool. Everything above is a package/library you import and call yourself. Same honest status: in development for the next release, no install command today.",
            "শুধু এই দুটিই framework, কারণ এরা app-কে কাঠামো দেয় আর আপনার code-কে ডাকে: SydraWeb website/API request আপনার handler-এ পাঠায়, SydraCLI আপনার tool-এর command ও option parse করে। উপরের সবই package/library — আপনি import করে নিজে ডাকেন। একই সৎ অবস্থা: পরের release-এর জন্য তৈরি হচ্ছে, আজ install command নেই।",
          )}
        </p>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {frameworks.map(ecoCard)}
        </div>
      </section>

      <section className="mt-12 rounded-2xl border border-line bg-card p-6 max-[700px]:p-5">
        <h2 className="text-[1.7rem] leading-tight font-extrabold tracking-[-0.02em]">
          {L("Built-in libraries — no install needed", "Built-in library — install লাগবে না")}
        </h2>
        <p className="mt-2 max-w-[84ch] leading-[1.75] text-muted">
          {L(
            "These ship with Sydra itself. Import them directly, on any device, with nothing to download — for example ",
            "এগুলো Sydra-র সাথেই আসে। যেকোনো device-এ সরাসরি import করুন, download ছাড়াই — যেমন ",
          )}
          <code>import math;</code>
          {L(" then ", " তারপর ")}<code>math.sqrt(144)</code>.
        </p>
        <p className="mt-4 flex flex-wrap gap-2">
          {BUILTINS.map((b) => (
            <code key={b} className="rounded-full border border-line px-3.5 py-1.5 font-mono text-[0.92rem] font-bold">
              {b}
            </code>
          ))}
        </p>
      </section>

      <section className="mt-6 rounded-2xl border border-line bg-card p-6 max-[700px]:p-5">
        <h2 className="text-[1.7rem] leading-tight font-extrabold tracking-[-0.02em]">
          {L("How it works — honestly", "কীভাবে কাজ করে — সত্যি কথা")}
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-6 leading-[1.75] text-muted">
          <li>
            <code>sydra add sydrapandas</code>
            {L(
              " downloads SydraPandas from this site's registry, verifies its SHA-256, and installs it to ~/.sydra/packages/. After that, ",
              " এই site-এর registry থেকে SydraPandas download করে, SHA-256 verify করে ~/.sydra/packages/-এ install করে। তারপর ",
            )}
            <code>import sydrapandas as pd;</code>
            {L(" works in any editor.", " যেকোনো editor-এ কাজ করে।")}
          </li>
          <li>
            {L(
              "If a package is not on your device, the warning says so and lists every install method (sydra add / pip / uv) — it never silently uses a Python library of the same name.",
              "Package device-এ না থাকলে warning স্পষ্টভাবে জানিয়ে সব install method (sydra add / pip / uv) দেখিয়ে দেয় — একই নামের Python library চুপচাপ ব্যবহার করে না।",
            )}
          </li>
          <li>
            <code>sydra pkg list</code> · <code>sydra pkg installed</code> · <code>sydra pkg remove sydrapandas</code>
          </li>
          <li>
            {L(
              "Try packages right now in the ",
              "এখনই package চেষ্টা করুন ",
            )}
            <Link href="/playground" className="font-bold text-iris-d underline dark:text-[#bdb4f2]">
              {L("Playground", "Playground-এ")}
            </Link>
            {L(" — all three are bundled there.", " — তিনটাই সেখানে bundled আছে।")}
          </li>
          <li>
            {L(
              "Honest limits: 3 packages published today, 7 packages and 2 frameworks in development — all by Sydra's creator. No publishing by others and no version pinning yet — the registry is young and growing.",
              "সত্যি সীমা: আজ ৩টা package published, ৭টা package ও ২টা framework তৈরি হচ্ছে — সবই Sydra-র creator-এর। অন্য কারো publish করা বা version pinning এখনো নেই — registry নতুন, বাড়ছে।",
            )}
          </li>
        </ul>
      </section>
    </main>
  );
}
