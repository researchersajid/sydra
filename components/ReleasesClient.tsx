"use client";
import Link from "next/link";
import { page, btnPrimary, btnGhost } from "@/lib/ui";
import { releases, siteUpdates, currentVersion, releaseTagUrl } from "@/lib/releases";
import { useLang } from "@/lib/i18n";

// Headings/labels follow the EN/বাংলা switch; the release notes
// themselves (lib/releases.ts) stay English for now.
export default function ReleasesClient() {
  const bn = useLang().lang === "bn";
  const L = (en: string, bnText: string) => (bn ? bnText : en);
  const current = releases.find((r) => r.version === currentVersion);
  return (
    <main className={page}>
      {/* Current version hero */}
      <section className="relative overflow-hidden rounded-3xl border border-line bg-card px-[clamp(20px,4vw,48px)] py-10 shadow-[0_18px_50px_rgba(95,79,224,0.12)]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(520px_260px_at_12%_-20%,rgba(124,108,240,0.28),transparent_65%),radial-gradient(420px_220px_at_92%_0%,rgba(184,230,46,0.20),transparent_60%)]"
        />
        <div className="relative">
          <p className="m-0 text-[0.8rem] font-extrabold tracking-[0.14em] text-iris-d uppercase dark:text-[#bdb4f2]">
            {L("Current version", "বর্তমান version")}
          </p>
          <h1 className="my-2 text-[clamp(2.6rem,7vw,4.2rem)] leading-none font-extrabold tracking-[-0.03em]">
            Sydra {currentVersion}
            <span className="text-lime">.</span>
          </h1>
          {current && <p className="max-w-[68ch] text-muted">{current.summary}</p>}
          <p className="text-muted">
            {L("Check yours in any terminal:", "যেকোনো terminal-এ আপনারটা দেখুন:")}{" "}
            <code className="rounded-md bg-obsidian px-2 py-1 font-mono text-[0.92rem] text-[#e9e5ff]">
              sydra --version
            </code>
          </p>
          <div className="-ml-1">
            <Link href="/download" className={btnPrimary}>
              {L("Download Sydra", "Sydra ডাউনলোড করুন")} {currentVersion}
            </Link>
            <a href={releaseTagUrl(currentVersion)} rel="noopener noreferrer" className={btnGhost}>
              {L("GitHub release", "GitHub release")}
            </a>
          </div>
        </div>
      </section>

      {/* How versioning works */}
      <section className="mt-8 rounded-2xl border border-line bg-card p-6 max-[700px]:p-5">
        <h2 className="mt-0 text-[1.35rem] font-bold tracking-[-0.02em]">{L("How releases work", "Release কীভাবে কাজ করে")}</h2>
        <ul className="m-0 list-disc space-y-1.5 pl-5 text-muted">
          <li>
            {bn ? <>Version বাড়ে <strong className="text-ink">0.1.0 → 0.1.1 → 0.1.2</strong> এভাবে — ছোট
            fix ও যোগে শেষ সংখ্যা, নতুন feature-এ মাঝের সংখ্যা বাড়ে।</> : <>Versions grow like <strong className="text-ink">0.1.0 → 0.1.1 → 0.1.2</strong> — small
            fixes and additions bump the last number, new features the middle one.</>}
          </li>
          <li>{L("Every update gets written release notes on this page, on the day it ships.", "প্রতিটি update-এর লিখিত release notes এই page-এই থাকে, যেদিন তা প্রকাশ হয় সেদিনই।")}</li>
          <li>
            {bn ? <>আগের version <strong className="text-ink">কখনো মোছা হয় না</strong>। সেগুলো নিচের
            timeline-এ থাকে এবং GitHub release থেকে download করা যায়, তাই record কখনো হারায় না।</> : <>Previous versions are <strong className="text-ink">never deleted</strong>. They stay in
            the timeline below and remain downloadable from their GitHub release, so records are
            never lost.</>}
          </li>
          <li>
            {bn ? <>যে কাজ এখনো তৈরি হচ্ছে তা <em>in progress</em> হিসেবে চিহ্নিত থাকে এবং যাচাই না হওয়া পর্যন্ত
            download করা যায় না — notes কখনো release-এ যা আছে তার বেশি দাবি করে না।</> : <>Work still being built is marked <em>in progress</em> and is not downloadable until it
            is verified — notes never claim more than the release contains.</>}
          </li>
        </ul>
      </section>

      {/* Release timeline */}
      <h2 className="mt-12 text-[2.1rem] leading-tight font-bold max-[700px]:text-[1.65rem] tracking-[-0.02em]">{L("Release timeline", "Release timeline")}</h2>
      <div className="relative mt-6 ml-2 border-l-2 max-[700px]:ml-1 border-line pl-[clamp(18px,3vw,36px)]">
        {releases.map((r) => (
          <article key={r.version} className="relative pb-10 last:pb-2">
            <span
              aria-hidden
              className={`absolute top-2 -left-[calc(clamp(18px,3vw,36px)+7px)] h-3 w-3 rounded-full ring-4 ring-paper ${
                r.status === "released" ? "bg-iris" : "bg-lime"
              }`}
            />
            <div className="rounded-2xl border border-line bg-card p-6 max-[700px]:p-5 shadow-[0_10px_34px_rgba(33,29,46,0.06)]">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 className="m-0 text-[1.6rem] font-extrabold tracking-[-0.02em]">
                  v{r.version}
                </h3>
                <span className="font-semibold text-iris-d dark:text-[#bdb4f2]">{r.title}</span>
                {r.status === "released" ? (
                  <span className="rounded-full bg-iris px-2.5 py-0.5 text-[0.78rem] font-bold text-white">
                    {r.version === currentVersion ? L("current", "বর্তমান") : L("previous", "আগের")}
                  </span>
                ) : (
                  <span className="rounded-full bg-lime px-2.5 py-0.5 text-[0.78rem] font-bold text-[#2c3a05]">
                    {L("in progress", "চলমান")}
                  </span>
                )}
                <span className="text-[0.92rem] text-muted">{r.date}</span>
              </div>
              <p className="max-w-[78ch] text-muted">{r.summary}</p>
              <h4 className="mt-4 mb-2 text-[0.82rem] font-extrabold tracking-[0.12em] text-muted uppercase">
                {L("What changed", "কী বদলেছে")}
              </h4>
              <ul className="m-0 list-disc space-y-1.5 pl-5">
                {r.changes.map((c) => (
                  <li key={c} className="max-w-[82ch]">
                    {c}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-2">
                {r.downloads.map((d) => (
                  <a
                    key={d.label}
                    href={d.href}
                    {...(d.href.startsWith("/") ? { download: true } : { rel: "noopener noreferrer" })}
                    className="rounded-[10px] border-2 border-iris px-4 py-2 font-bold text-iris-d no-underline transition duration-150 hover:-translate-y-0.5 hover:bg-iris hover:text-white dark:text-[#bdb4f2] dark:hover:text-white"
                  >
                    ⬇ {d.label}
                    {d.note && <span className="block text-[0.8rem] font-semibold opacity-75">{d.note}</span>}
                  </a>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Website changelog */}
      <h2 className="mt-12 text-[2.1rem] leading-tight font-bold max-[700px]:text-[1.65rem] tracking-[-0.02em]">{L("Website updates", "Website update")}</h2>
      <p className="max-w-[78ch] text-muted">
        {L("Changes to this website only, kept separate from the language version so version numbers stay honest.", "শুধু এই website-এর পরিবর্তন, ভাষার version থেকে আলাদা রাখা — যাতে version সংখ্যা সৎ থাকে।")}
      </p>
      {siteUpdates.map((u) => (
        <section key={u.date} className="mt-4 rounded-2xl border border-line bg-card p-6 max-[700px]:p-5">
          <h3 className="m-0 text-[1.15rem] font-bold">{u.date}</h3>
          <ul className="mb-0 list-disc space-y-1.5 pl-5">
            {u.changes.map((c) => (
              <li key={c} className="max-w-[82ch]">
                {c}
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="mt-10 text-muted">
        {L("Full history also lives in", "পুরো ইতিহাস আরও আছে")}{" "}
        <a
          className="text-iris-d dark:text-[#bdb4f2]"
          href="https://github.com/researchersajid/sydra/blob/main/CHANGELOG.md"
          rel="noopener noreferrer"
        >
          CHANGELOG.md on GitHub
        </a>
        {bn ? <>. নতুন এসেছেন? <Link href="/tutorial">tutorial</Link> দিয়ে শুরু করুন অথবা{" "}
        <Link href="/playground">playground</Link> চেষ্টা করুন।</> : <>. New here? Start with the <Link href="/tutorial">tutorial</Link> or try the{" "}
        <Link href="/playground">playground</Link>.</>}
      </p>
    </main>
  );
}
