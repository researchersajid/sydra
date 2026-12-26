// Shared Tailwind utility strings (v4 migration). One place for the
// repeated button / container / code-block recipes; everything else is
// utilities inline in markup.
export const wrap = "mx-auto max-w-[1440px] px-[clamp(16px,4vw,48px)]";
export const page = "mx-auto max-w-[1440px] px-[clamp(16px,4vw,48px)] pt-8 pb-2 max-[700px]:pt-[22px]";
export const btn =
  "m-1 inline-block cursor-pointer rounded-[10px] border-0 px-7 py-[13px] text-base font-bold no-underline transition duration-150 hover:-translate-y-0.5 max-[700px]:px-[22px] max-[700px]:py-3.5";
export const btnPrimary = `${btn} bg-iris text-white hover:bg-iris-d`;
export const btnGhost = `${btn} border-2 border-iris bg-transparent text-iris-d dark:text-[#bdb4f2]`;
export const btnGhostHero =
  `${btn} border-2 border-[#c9c0f5] bg-white/60 text-iris-d dark:border-ghostline dark:bg-transparent dark:text-mist`;
export const chip =
  "cursor-pointer rounded-full border border-[#e2e8f0] bg-white px-4 py-2 font-semibold text-[#475569] shadow-[0_1px_3px_rgba(15,23,42,.08)] transition hover:border-[#c4b5fd] hover:text-iris-d hover:shadow-[0_4px_14px_rgba(109,40,217,.14)] dark:border-[#3b3557] dark:bg-[#1e1a30] dark:text-mist dark:shadow-none dark:hover:border-iris dark:hover:text-white";
export const chipOn =
  "border-iris bg-gradient-to-b from-[#7c3aed] to-iris text-white shadow-[0_6px_18px_rgba(109,40,217,.35)] hover:border-iris hover:text-white dark:border-iris dark:bg-iris";
export const codeBlock =
  "overflow-x-auto rounded-xl bg-obsidian p-5 text-left font-mono text-[0.95rem] leading-[1.6] text-[#e9e5ff]";
export const outBlock =
  "overflow-x-auto rounded-xl bg-[#0b2e1f] p-[18px] text-left font-mono text-[0.95rem] text-[#b7f4d2]";
export const h1 = "my-[0.4em] text-[clamp(2.3rem,6vw,3.8rem)] leading-[1.08] font-extrabold tracking-[-0.03em]";
export const h2 = "text-[2.1rem] leading-tight max-[700px]:text-[1.65rem] font-bold tracking-[-0.02em]";
export const muted = "text-muted";
export const sideLink =
  "flex items-center gap-[9px] rounded-lg px-2.5 py-[7px] text-[0.95rem] font-semibold text-ink no-underline hover:bg-line";
export const sideHead =
  "mx-2.5 mt-3.5 mb-1.5 text-[0.78rem] font-extrabold tracking-[0.12em] text-muted uppercase first:mt-1";
export const railCard = "rounded-[14px] border border-line bg-card p-3.5";
export const sideBox =
  "sticky top-[76px] max-h-[calc(100vh-100px)] overflow-y-auto rounded-[14px] border border-line bg-card p-3.5";
export const layout3 =
  "grid grid-cols-[264px_minmax(0,1fr)_248px] items-start gap-9 max-[1240px]:grid-cols-[248px_minmax(0,1fr)] max-[900px]:grid-cols-[minmax(0,1fr)] max-[900px]:gap-[18px]";
