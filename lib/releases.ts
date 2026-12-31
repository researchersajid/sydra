// Sydra releases + changelog data (2026-12-26, Sajid's rule).
//
// Every update gets written release notes here. The site shows the
// current version; previous versions stay in the queue below forever —
// records are never deleted, and old versions stay downloadable from
// their GitHub release tag.
//
// Version scheme: 0.1.0 -> 0.1.1 -> 0.1.2 ... (patch = fixes/small
// additions, minor = new features, major = 1.0.0 when Sydra is ready).
//
// Honesty rule: an item is listed under a version only when it is
// actually in that release. Work still in progress goes in the
// "in-progress" entry, clearly marked, and moves into a numbered
// release only when it ships. Website-only changes are tracked
// separately in `siteUpdates` so the language version stays truthful.

export type ReleaseDownload = {
  label: string;
  href: string;
  note?: string;
};

export type Release = {
  version: string;
  date: string; // YYYY-MM-DD, or "in progress"
  title: string;
  status: "released" | "in-progress";
  summary: string;
  changes: string[];
  downloads: ReleaseDownload[];
};

const repo = "https://github.com/researchersajid/sydra";
export const releaseTagUrl = (version: string) => `${repo}/releases/tag/v${version}`;
export const releaseAssetUrl = (version: string, asset: string) =>
  `${repo}/releases/download/v${version}/${asset}`;

export const currentVersion = "0.2.0";

export const releases: Release[] = [
  {
    version: "0.2.0",
    date: "2026-12-29",
    title: "Five writing styles, one native binary",
    status: "released",
    summary:
      "Write Sydra in the style you already know — Python, JavaScript, Dart, Rust or Go spellings keep their familiar meaning, even mixed in one file, and compile to one native binary that runs without Python. Released as-is with honest known limitations; perfection later.",
    changes: [
      "Five familiar styles in one file (examples/one_file_five_styles.syd); native Sydra style stays the identity, alternatives sit alongside.",
      "Plain class is enough: automatic constructor, equality and readable print; data class optional. True async + spawn/Channel, Ok/Err with ? propagation, defer, human one-word helpers, adaptive --auto mode.",
      "Generators/yield, nested closures, pattern matching with guards, Go method receivers/type switch/comma-ok, Rust impl/trait, JS private #field and real Object.freeze/seal, Python chained comparisons and with-as.",
      "Two frameworks (SydraWeb, SydraCLI) + ten published packages; book, tutorial, docs and Playground synced to this engine.",
      "Honest limits: compiled dict keys are strings only (interpreted accepts int keys), string building usually loses to Rust in our 8-sector suite (ahead 7/8 overall, Windows interpreted measured 31 Dec 2026 and lost to Python (4442 ms vs 252 ms, 1M loop); compiled Windows unmeasured), building a binary still needs Python, packages are small subsets of the originals.",
    ],
    downloads: [
      { label: "Source zip", href: "/sydra-source.zip", note: "1.1 MB: engine + REPL + examples + packages + book" },
      { label: "Linux executable (.tar.gz)", href: "/sydra-linux-x86_64.tar.gz", note: "11.6 MB standalone, no Python needed to run programs" },
      { label: "GitHub release", href: `${repo}/releases/tag/v0.2.0`, note: "release upload pending — downloads above are current" },
    ],
  },
  {
    version: "0.1.0",
    date: "2026-12-26",
    title: "First public release",
    status: "released",
    summary:
      "Sydra goes public: the language, the website, the tutorial and the playground — free and open source (MIT), by Md. Sajedur Rahman.",
    changes: [
      "The language: Python's ease, JavaScript's flow and Dart's structure in one syntax — typed and untyped together, null safety, classes, template strings, comprehensions.",
      "Interpreter + interactive REPL + native compiler (.syd -> C -> standalone executable, no Python needed for compiled programs).",
      "Bundled packages: SydraPandas (data tables), SydraNumPy (arrays), SydraJSON.",
      "`sydra --version` prints the installed version, like Python — check your install from any terminal.",
      "Linux: standalone executable, no Python needed. One-line install for Linux/macOS: curl -fsSL https://sydra-lang.vercel.app/install.sh | sh (checksum-verified, adds Sydra to PATH).",
      "Source zip (about 147 KB): engine, REPL, examples, packages, install scripts.",
      "Safe mode (--safe) for running semi-trusted code: import allowlist, file access confined to the working folder.",
      "Honest limits, stated plainly: interpreted Sydra is not faster than Python today, multiple inheritance and true async are not in this release, macOS is untested on a real Mac, and there is no debugger yet.",
    ],
    downloads: [
      { label: "Source zip", href: "/sydra-source.zip", note: "engine + REPL + examples + packages" },
      { label: "Linux executable (.tar.gz)", href: "/sydra-linux-x86_64.tar.gz", note: "standalone, no Python needed" },
      { label: "GitHub release v0.1.0", href: releaseTagUrl("0.1.0"), note: "archived downloads for this version" },
    ],
  },
];

// Website changelog — site-only changes, kept separate from the
// language version so version numbers stay honest.
export type SiteUpdate = { date: string; changes: string[] };

export const siteUpdates: SiteUpdate[] = [
  {
    date: "2026-12-27",
    changes: [
      "Five powers everywhere: homepage hero, Power Flow with five streams (Python, JavaScript, Dart, Rust, Go), docs and tutorial rewritten to match.",
      "Book: 41 chapters with Coming from Rust and Coming from Go; PDF regenerated with the same marking, search and zoom tools.",
      "Tutorial: Async, Packages and Compiler chapters added, snippets verified on the real engine.",
      "Honest performance wording on docs/releases: compiled Sydra fast in published benchmarks, interpreted not faster than Python, Rust/Go not beaten — no claim without a real test.",
    ],
  },
  {
    date: "2026-12-26",
    changes: [
      "Site launched at sydra-lang.vercel.app: homepage, 14-chapter tutorial, playground, English documentation, downloads.",
      "Rebuilt with the latest stack: Next.js 16, React 19, TypeScript, Tailwind CSS 4 and Motion.",
      "Light theme by default, with dark and system options behind a small theme icon.",
      "Playground is a real IDE-style editor: syntax colours, line numbers, autocomplete with indentation help — and Run executes the real Sydra engine in your browser (safe mode).",
      "Homepage: short Mac-window code demo (less code, clear result), Python/JavaScript/Dart light streams flowing into a growing Sydra, interactive why-cards.",
      "OS- and architecture-aware download: Windows visitors see the Windows download first, Linux visitors the Linux one, with the bit/architecture labelled.",
      "Install terminal card with Linux/macOS/Windows tabs and copy buttons beside each command.",
      "This releases page: current version, written notes for every update, and previous versions kept downloadable.",
    ],
  },
];
