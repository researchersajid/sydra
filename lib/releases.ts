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

export const currentVersion = "0.1.0";

export const releases: Release[] = [
  {
    version: "0.1.1",
    date: "in progress",
    title: "Windows installer + package manager",
    status: "in-progress",
    summary:
      "Being built now. These items move into the 0.1.1 release notes only when each one is verified working — nothing here is downloadable yet.",
    changes: [
      "Windows: SydraSetup.exe installer with the Sydra logo, automatic PATH entry, Start-menu shortcut and uninstaller (built on GitHub's Windows machine).",
      "Windows one-line install in PowerShell: irm https://sydra-lang.vercel.app/install.ps1 | iex",
      "Package manager, uv-style: `sydra add sydrapandas` downloads SydraPandas from the online registry (checksum-verified), then `import sydrapandas as pd;` works.",
      "Built-in libraries (math, random, time, json, statistics, datetime) documented separately from installable packages.",
      "Multiple inheritance: `class Duck extends Flyer, Swimmer` with C3 method order and cooperative super, interpreted and compiled.",
      "True async/await in interpreted mode: async calls start concurrent tasks, `await` waits, `delay(ms)`/`waitAll([...])` built in; compiled mode rejects async clearly.",
      "Downloads rebuilt from the current engine so every device gets the same Sydra: source zip (258 KB, checksum-verified one-line install) with async + multiple-inheritance examples and the full English and Bengali books.",
    ],
    downloads: [
      { label: "GitHub releases", href: `${repo}/releases`, note: "0.1.1 will appear here when it ships" },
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
