"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { btnGhost, btnPrimary, chip, chipOn, page } from "@/lib/ui";
import { useLang } from "@/lib/i18n";
import {
  applyCompletion, enterInsert, getCompletions, indentLines, tokenize, wordBefore,
  type Completion,
} from "@/lib/editor";

// The Playground runs the REAL current Sydra engine (sydra.py served from
// /sydra.py, synced with the latest local/next-release engine) inside
// Pyodide, in Sydra safe mode, entirely in the visitor's browser.
// No user code ever reaches the server.
type Pyodide = {
  FS: { writeFile: (path: string, data: string) => void; mkdir: (path: string) => void };
  globals: { set: (name: string, value: string) => void };
  runPython: (code: string) => string;
};
declare global {
  interface Window { loadPyodide?: () => Promise<Pyodide> }
}

const DEFAULT_CODE = `String name = "Ayesha";
var city = "Dhaka";
print("Hello, \${name} from \${city}!");

int add(int a, int b) {
    return a + b;
}
print(add(10, 32));   // 42`;

const EXAMPLES: { label: string; code: string }[] = [
  { label: "Hello", code: DEFAULT_CODE },
  {
    label: "Loops & lists",
    code: `var scores = [80, 95, 60, 70];
for (var s in scores) {
    if (s >= 70) {
        print("passed: \${s}");
    }
}
print("average: \${sum(scores) / scores.len}");`,
  },
  {
    label: "Native class + match",
    code: `// Plain class is enough — constructor, equality
// and readable print come automatically.
class Student { name; int score = 0; }

fn grade(score) {
    match score {
        case 90..100 => return "A";
        case 80..89 => return "B";
        case _ => return "keep learning";
    }
}
var s = Student("Rahim", 92);
print(s);
print(s == Student("Rahim", 92));
print(grade(s.score));`,
  },
  {
    label: "Vector + chunking 📦",
    code: `import sydravector as vec;
var db = vec.create();
vec.add(db, "mango", [1.0, 0.0], {"kind": "fruit"}, "Mango is sweet");
vec.add(db, "rice", [0.0, 1.0], {"kind": "grain"}, "Rice is staple");
var hits = vec.search(db, [0.9, 0.1], 1);
print(hits[0]["id"], hits[0]["text"]);
print(vec.split("abcdefghij", 4, 1));`,
  },
  {
    label: "SydraDB 📦",
    code: `import sydradb as db;
var store = db.createDb("shop");
db.insert(store, "users", {"name": "Sajid", "city": "Dinajpur"});
db.insert(store, "users", {"name": "Rahman", "city": "Dhaka"});
print(db.where(store, "users", "city", "Dhaka"));
print(db.groupCount(store, "users", "city"));`,
  },
  {
    label: "SydraPandas 📦",
    code: `import sydrapandas as pd;
var df = pd.DataFrame({"name": ["Rahim", "Karim", "Fatema"], "score": [92, 64, 88]});
print(df[df["score"] > 80].show());
print("mean score:", df["score"].mean());`,
  },
];

const BUNDLED = [
  "sydrapandas", "sydranumpy", "sydrajson", "sydraml", "sydraui",
  "sydragame", "sydratest", "sydradate", "sydracrypto", "sydraregex",
  "sydrahttp", "sydraweb", "sydracli", "sydradb", "sydracache",
  "sydravalidate", "sydralog", "sydravector", "sydracsv", "sydraqueue",
  "sydraratelimit",
];

const RUNNER = `
import io, contextlib, sydra
buf = io.StringIO()
try:
    env = sydra.Env()
    with contextlib.redirect_stdout(buf):
        sydra.run(sydra.parse_program(user_code), env)
        if "main" in env.vars and isinstance(env.vars["main"], tuple):
            sydra.call_function(env.vars["main"], [])
    result = buf.getvalue() or "(no output)"
except BaseException as e:
    result = buf.getvalue() + "Sydra error: " + str(e)
result`;

type FileTab = { id: string; name: string; code: string };
const TABS_KEY = "sydra-playground-tabs-v1";
let tabSeq = 0;
function newTabId() { tabSeq += 1; return `tab-${Date.now()}-${tabSeq}`; }
function uniqueName(base: string, tabs: FileTab[], exceptId?: string) {
  const taken = new Set(tabs.filter((t) => t.id !== exceptId).map((t) => t.name.toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  const stem = base.replace(/\.syd$/i, "");
  for (let i = 2; ; i++) { const n = `${stem}${i}.syd`; if (!taken.has(n.toLowerCase())) return n; }
}

const PAIRS: Record<string, string> = { "(": ")", "{": "}", "[": "]", '"': '"', "'": "'", "`": "`" };
const CLOSERS = new Set([")", "}", "]", '"', "'", "`"]);

export default function PlaygroundClient() {
  const bn = useLang().lang === "bn";
  const L = (en: string, bnText: string) => (bn ? bnText : en);
  const params = useSearchParams();
  const [tabs, setTabs] = useState<FileTab[]>(() => [
    { id: "main", name: "main.syd", code: params.get("code") ?? DEFAULT_CODE },
  ]);
  const [activeId, setActiveId] = useState("main");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState("");
  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0];
  const code = activeTab.code;
  const setCode = (next: string) =>
    setTabs((ts) => ts.map((t) => (t.id === activeTab.id ? { ...t, code: next } : t)));
  const tabScrollRef = useRef<HTMLDivElement | null>(null);
  const caretByTab = useRef<Record<string, number>>({});
  const restoredRef = useRef(false);

  // Restore saved files (unless a ?code= link brought its own program).
  useEffect(() => {
    if (!params.get("code")) {
      try {
        const raw = localStorage.getItem(TABS_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as { tabs?: FileTab[]; activeId?: string };
          const valid = (saved.tabs ?? []).filter(
            (t) => t && typeof t.id === "string" && typeof t.name === "string" && typeof t.code === "string",
          );
          if (valid.length > 0) {
            setTabs(valid);
            setActiveId(valid.some((t) => t.id === saved.activeId) ? saved.activeId! : valid[0].id);
          }
        }
      } catch { /* corrupted storage: keep the default file */ }
    }
    restoredRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!restoredRef.current) return;
    try { localStorage.setItem(TABS_KEY, JSON.stringify({ tabs, activeId })); } catch { /* storage full/blocked */ }
  }, [tabs, activeId]);

  useEffect(() => {
    tabScrollRef.current
      ?.querySelector('[data-active-tab="true"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeId, tabs.length]);

  function switchTab(id: string) {
    if (id === activeId) return;
    caretByTab.current[activeId] = caret;
    setActiveId(id);
    setSuggest([]);
    const c = caretByTab.current[id] ?? 0;
    setCaret(c);
    pendingSel.current = { start: c, end: c };
    setScroll({ top: 0, left: 0 });
    requestAnimationFrame(() => { if (taRef.current) { taRef.current.scrollTop = 0; taRef.current.scrollLeft = 0; } });
  }

  function addTab() {
    const name = uniqueName("untitled.syd", tabs);
    const tab: FileTab = {
      id: newTabId(), name,
      code: `// ${name}\nprint("Hello from ${name.replace(/\.syd$/i, "")}!");`,
    };
    caretByTab.current[activeId] = caret;
    setTabs((ts) => [...ts, tab]);
    setActiveId(tab.id);
    setCaret(0);
    setSuggest([]);
    setStatus(bn ? `নতুন file ${name} — নাম বদলাতে tab-এ double-click করুন।` : `New file ${name} — double-click its tab to rename it.`);
  }

  function closeTab(id: string) {
    const idx = tabs.findIndex((t) => t.id === id);
    if (idx < 0) return;
    if (tabs.length === 1) {
      const fresh: FileTab = { id: "main", name: "main.syd", code: DEFAULT_CODE };
      setTabs([fresh]); setActiveId("main"); setCaret(0); setSuggest([]);
      return;
    }
    const next = tabs.filter((t) => t.id !== id);
    setTabs(next);
    if (id === activeId) {
      const target = next[Math.min(idx, next.length - 1)];
      setActiveId(target.id);
      setCaret(caretByTab.current[target.id] ?? 0);
      setSuggest([]);
    }
  }

  function startRename(tab: FileTab) {
    setRenamingId(tab.id);
    setRenameText(tab.name.replace(/\.syd$/i, ""));
  }

  function commitRename() {
    if (!renamingId) return;
    const clean = renameText.trim().replace(/[\\/:*?"<>|]/g, "-").replace(/\.syd$/i, "") || "untitled";
    const name = uniqueName(`${clean}.syd`, tabs, renamingId);
    setTabs((ts) => ts.map((t) => (t.id === renamingId ? { ...t, name } : t)));
    setRenamingId(null);
  }
  const [output, setOutput] = useState("Output will appear here.");
  const shownOutput = output === "Output will appear here." ? L(output, "Output এখানে দেখা যাবে।") : output === "Running…" ? L(output, "চলছে…") : output;
  const [status, setStatus] = useState("First run downloads the Python runtime (a few MB, one time). The rest of this site stays light.");
  const shownStatus = status.startsWith("First run downloads") ? L(status, "প্রথমবার Python runtime download হবে (কয়েক MB, একবারই)। বাকি site হালকাই থাকে।") : status;
  const [running, setRunning] = useState(false);
  const pyodideRef = useRef<Pyodide | null>(null);

  // ---- editor state ----
  const taRef = useRef<HTMLTextAreaElement | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);
  const pendingSel = useRef<{ start: number; end: number } | null>(null);
  const [caret, setCaret] = useState(0);
  const [scroll, setScroll] = useState({ top: 0, left: 0 });
  const [suggest, setSuggest] = useState<Completion[]>([]);
  const [suggestIdx, setSuggestIdx] = useState(0);
  const [focused, setFocused] = useState(false);

  const tokens = useMemo(() => tokenize(code), [code]);
  const lineCount = useMemo(() => code.split("\n").length, [code]);
  const caretLine = useMemo(() => code.slice(0, caret).split("\n").length, [code, caret]);
  const caretCol = caret - (code.lastIndexOf("\n", caret - 1) + 1) + 1;

  useLayoutEffect(() => {
    if (pendingSel.current && taRef.current) {
      taRef.current.selectionStart = pendingSel.current.start;
      taRef.current.selectionEnd = pendingSel.current.end;
      pendingSel.current = null;
    }
  }, [code]);

  useEffect(() => { setSuggestIdx(0); }, [suggest]);

  function edit(next: string, selStart: number, selEnd = selStart) {
    pendingSel.current = { start: selStart, end: selEnd };
    setCode(next);
    setCaret(selStart);
  }

  function refreshSuggest(nextCode: string, nextCaret: number, force = false) {
    setSuggest(getCompletions(nextCode, nextCaret, force));
  }

  function accept(item: Completion) {
    const ta = taRef.current;
    if (!ta) return;
    const r = applyCompletion(code, ta.selectionStart, item);
    edit(r.code, r.caret);
    setSuggest([]);
    ta.focus();
  }

  function onScroll() {
    const ta = taRef.current;
    if (!ta) return;
    setScroll({ top: ta.scrollTop, left: ta.scrollLeft });
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
  }

  function onChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const v = e.target.value;
    const c = e.target.selectionStart;
    setCode(v);
    setCaret(c);
    refreshSuggest(v, c);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    const ta = e.currentTarget;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const open = suggest.length > 0;

    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      void run();
      return;
    }
    if (e.ctrlKey && e.key === " ") {
      e.preventDefault();
      refreshSuggest(code, start, true);
      return;
    }
    if (open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      setSuggestIdx((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + suggest.length) % suggest.length);
      return;
    }
    if (open && e.key === "Escape") {
      e.preventDefault();
      setSuggest([]);
      return;
    }
    if (open && (e.key === "Tab" || e.key === "Enter") && start === end) {
      e.preventDefault();
      accept(suggest[suggestIdx]);
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      if (e.shiftKey || code.slice(start, end).includes("\n")) {
        const r = indentLines(code, start, end, e.shiftKey);
        edit(r.code, r.start, r.end);
      } else {
        edit(code.slice(0, start) + "    " + code.slice(end), start + 4);
      }
      setSuggest([]);
      return;
    }
    if (e.key === "Enter" && start === end) {
      e.preventDefault();
      const { insert, caretOffset } = enterInsert(code, start);
      edit(code.slice(0, start) + insert + code.slice(end), start + caretOffset);
      setSuggest([]);
      return;
    }
    // Auto-close brackets/quotes; type over an existing closer.
    if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.length === 1) {
      if (CLOSERS.has(e.key) && code[start] === e.key && start === end) {
        e.preventDefault();
        pendingSel.current = { start: start + 1, end: start + 1 };
        setCaret(start + 1);
        ta.selectionStart = ta.selectionEnd = start + 1;
        return;
      }
      const close = PAIRS[e.key];
      if (close) {
        // Don't auto-close a quote right after a word char (apostrophes).
        if ((e.key === "'" || e.key === '"') && /[A-Za-z0-9_]/.test(code[start - 1] ?? "")) return;
        e.preventDefault();
        const inner = code.slice(start, end);
        edit(code.slice(0, start) + e.key + inner + close + code.slice(end), start + 1, start + 1 + inner.length);
        return;
      }
    }
    if (e.key === "Backspace" && start === end && start > 0) {
      const prev = code[start - 1];
      if (PAIRS[prev] && code[start] === PAIRS[prev]) {
        e.preventDefault();
        edit(code.slice(0, start - 1) + code.slice(start + 1), start - 1);
      }
    }
  }

  async function loadEngine(): Promise<Pyodide> {
    // Clear, step-by-step loading state: first load downloads a few MB and
    // can take a while on a phone connection — the user must see progress,
    // not a frozen button. Two CDNs are tried before giving up.
    const cdns = [
      "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js",
      "https://unpkg.com/pyodide@0.26.4/pyodide.js",
    ];
    let loaded = false;
    for (const src of cdns) {
      setStatus(L("Loading Python runtime (first run only, a few MB — on mobile data this can take up to a minute)…", "Python runtime load হচ্ছে (শুধু প্রথমবার, কয়েক MB — mobile data-তে এক মিনিট পর্যন্ত লাগতে পারে)…"));
      try {
        await new Promise<void>((resolve, reject) => {
          const s = document.createElement("script");
          s.src = src;
          const timer = setTimeout(() => reject(new Error("timed out after 45 seconds")), 45000);
          s.onload = () => { clearTimeout(timer); resolve(); };
          s.onerror = () => { clearTimeout(timer); reject(new Error("script failed to load")); };
          document.head.appendChild(s);
        });
        loaded = true;
        break;
      } catch {
        setStatus(L("That download source failed — trying the backup source…", "ওই download source কাজ করেনি — backup source চেষ্টা হচ্ছে…"));
      }
    }
    if (!loaded) throw new Error("could not download the Python runtime from either CDN. Check your internet connection and press Run again.");
    if (!window.loadPyodide) throw new Error("runtime unavailable");
    const pyodide = await window.loadPyodide();
    setStatus(L("Runtime downloaded. Loading Sydra engine…", "Runtime download হয়েছে। Sydra engine load হচ্ছে…"));
    const engineRes = await fetch("/sydra.py");
    if (!engineRes.ok) throw new Error(`could not load the Sydra engine (HTTP ${engineRes.status}). Press Run again.`);
    const src = await engineRes.text();
    pyodide.FS.writeFile("sydra.py", src);
    // Bundle the pure-Sydra packages so `import sydrapandas as pd;` works here
    // exactly as on a computer after `sydra add sydrapandas`. Safe mode only
    // loads these bundled packages, never user-local files.
    try { pyodide.FS.mkdir("packages"); } catch { /* already exists */ }
    for (const name of BUNDLED) {
      const res = await fetch(`/playground-packages/${name}.syd`);
      // Never write a 404 HTML page as a .syd file: the parser then fails on
      // characters inside the error page (e.g. an em dash) instead of naming
      // the real problem. Skip a missing package and say so plainly.
      if (!res.ok) { console.warn(`Playground package ${name} unavailable (HTTP ${res.status}); skipping.`); continue; }
      const pkg = await res.text();
      try { pyodide.FS.mkdir(`packages/${name}`); } catch { /* already exists */ }
      pyodide.FS.writeFile(`packages/${name}/${name}.syd`, pkg);
    }
    pyodide.runPython("import sys; sys.path.insert(0, '.'); import sydra; sydra.SAFE_MODE = True");
    setStatus(L("Engine ready.", "Engine প্রস্তুত।"));
    return pyodide;
  }

  async function run() {
    setRunning(true);
    setOutput("Running…");
    setStatus(pyodideRef.current ? L("Running…", "চলছে…") : L("Starting — first run loads the engine, please wait…", "শুরু হচ্ছে — প্রথমবার engine load হয়, একটু অপেক্ষা করুন…"));
    try {
      if (!pyodideRef.current) pyodideRef.current = await loadEngine();
      setStatus(L("Running…", "চলছে…"));
      pyodideRef.current.globals.set("user_code", code);
      setOutput(pyodideRef.current.runPython(RUNNER));
      setStatus(bn ? `হয়ে গেছে — ${activeTab.name} চলেছে।` : `Done — ran ${activeTab.name}.`);
    } catch (e) {
      setOutput(`⚠ The playground could not start.\n\nReason: ${e instanceof Error ? e.message : String(e)}\n\nWhat to try: check your internet connection, then press Run again. The first load downloads a few MB; after that it is cached and fast.`);
      setStatus(L("Load failed.", "Load হয়নি।"));
    }
    setRunning(false);
  }

  const word = wordBefore(code, caret).word;

  return (
    <main className={page}>
      <h1 className="my-[0.4em] text-[2.4rem] max-[700px]:text-[1.9rem] leading-[1.08] font-extrabold tracking-[-0.03em]">{L("Sydra Playground", "Sydra প্লেগ্রাউন্ড")}</h1>
      <p className="mb-5 max-w-[840px] text-[1.2rem] text-muted">
        {bn ? <>Sydra code লিখে এখানেই চালান। এটি আপনার browser-এ <strong>সর্বশেষ Sydra engine</strong> চালায়
        — plain class, match আর bundled package সহ, safe mode-এ।</> : <>Write Sydra code and run it right here. This runs the <strong>latest Sydra engine</strong> in your
        browser — plain class, match and bundled packages included, in safe mode.</>}
      </p>
      <div className="mb-3.5 flex flex-wrap gap-2" role="group" aria-label={L("Examples", "উদাহরণ")}>
        {EXAMPLES.map((ex) => (
          <button key={ex.label} type="button" className={`${chip} ${code === ex.code ? chipOn : ""}`}
            onClick={() => { edit(ex.code, 0); setSuggest([]); }}>
            {ex.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] items-stretch gap-5 max-[900px]:grid-cols-[minmax(0,1fr)]">
        <div className="ide flex min-w-0 flex-col overflow-hidden rounded-[14px] border border-line shadow-[0_18px_44px_rgba(33,29,46,.14)] dark:border-[#37324f] dark:shadow-[0_18px_44px_rgba(0,0,0,.45)]">
          <div className="flex items-center gap-3 border-b border-line bg-[var(--ide-head)] px-3.5 py-2 dark:border-[#2e2a45]">
            <span className="inline-flex gap-1.5" aria-hidden="true"><i className="h-[11px] w-[11px] rounded-full bg-[#f87171]" /><i className="h-[11px] w-[11px] rounded-full bg-[#fbbf24]" /><i className="h-[11px] w-[11px] rounded-full bg-[#a3e635]" /></span>
            <div ref={tabScrollRef} role="tablist" aria-label={L("Open files", "খোলা file")}
              className="flex min-w-0 flex-1 items-end gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {tabs.map((tab) => {
                const active = tab.id === activeId;
                return (
                  <div key={tab.id} data-active-tab={active} role="tab" aria-selected={active}
                    title={bn ? `${tab.name} — নাম বদলাতে double-click করুন` : `${tab.name} — double-click to rename`}
                    className={`group flex min-w-[84px] max-w-[190px] flex-[0_1_auto] cursor-pointer items-center gap-1.5 rounded-t-lg border border-b-0 px-3 py-[6px] font-mono text-[0.86rem] whitespace-nowrap select-none max-[700px]:min-w-[72px] ${active ? "border-[#c9bfff] bg-[var(--ide-bg)] font-bold text-[var(--ide-text)] shadow-[inset_0_3px_0_#7c6cf0,0_-2px_10px_rgba(124,108,240,.25)] dark:border-[#4c3f8f]" : "border-[#d9cdae] bg-[#e8dec6] font-semibold text-[#574e6e] shadow-[inset_0_1px_0_rgba(255,255,255,.7)] hover:bg-[#f1e8d2] hover:text-[#2a2438] dark:border-[#3a3358] dark:bg-[#262040] dark:text-[#c6bde6] dark:shadow-[inset_0_1px_0_rgba(255,255,255,.08)] dark:hover:bg-[#2f2750] dark:hover:text-white"}`}
                    onClick={() => switchTab(tab.id)}
                    onDoubleClick={() => startRename(tab)}>
                    {renamingId === tab.id ? (
                      <input autoFocus value={renameText} aria-label={L("Rename file", "File-এর নাম বদলান")}
                        className="w-[110px] min-w-0 rounded bg-[var(--ide-head)] px-1 py-0 font-mono text-[0.86rem] text-[var(--ide-text)] outline-2 outline-iris"
                        onChange={(e) => setRenameText(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        onBlur={commitRename}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") commitRename();
                          if (e.key === "Escape") setRenamingId(null);
                        }} />
                    ) : (
                      <span className="min-w-0 overflow-hidden text-ellipsis">{tab.name}</span>
                    )}
                    <button type="button" aria-label={bn ? `${tab.name} বন্ধ করুন` : `Close ${tab.name}`} title={bn ? `${tab.name} বন্ধ করুন` : `Close ${tab.name}`}
                      className={`flex h-[18px] w-[18px] flex-none items-center justify-center rounded text-[0.8rem] leading-none hover:bg-red-400/25 hover:text-red-500 max-[700px]:h-[22px] max-[700px]:w-[22px] ${active ? "opacity-80" : "opacity-50 group-hover:opacity-90"}`}
                      onClick={(e) => { e.stopPropagation(); closeTab(tab.id); }}>
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
            <button type="button" onClick={addTab} aria-label={L("New file", "নতুন file")} title={L("New file", "নতুন file")}
              className="flex h-[30px] w-[30px] flex-none items-center justify-center rounded-lg text-[1.15rem] leading-none font-bold text-[var(--ide-dim)] transition hover:bg-iris hover:text-white hover:shadow-[0_0_14px_rgba(124,108,240,.65)] max-[700px]:h-[36px] max-[700px]:w-[36px]">
              +
            </button>
            <span className="overflow-hidden font-mono text-[0.8rem] whitespace-nowrap text-ellipsis text-[var(--ide-dim)] max-[1100px]:hidden">{L("Ctrl+Space suggestions · Ctrl+Enter run", "Ctrl+Space suggestion · Ctrl+Enter run")}</span>
          </div>
          <div className="flex min-h-[340px] flex-1 bg-[var(--ide-bg)] max-[900px]:min-h-[260px]">
            <div className="w-[52px] flex-none overflow-hidden bg-[var(--ide-gutter)] py-3.5 pr-2.5 text-right font-mono text-[0.95rem] leading-[1.55] text-[var(--ide-dim)] select-none max-[700px]:w-11 max-[700px]:text-base" ref={gutterRef} aria-hidden="true">
              {Array.from({ length: lineCount }, (_, i) => (
                <span key={i} className={`block ${i + 1 === caretLine ? "font-extrabold text-iris" : ""}`}>{i + 1}</span>
              ))}
            </div>
            <div className="relative min-w-0 flex-1">
              <div className="pointer-events-none absolute right-0 left-0 h-[1.55em] bg-[var(--ide-cur)] text-[0.95rem] max-[700px]:text-base" aria-hidden="true"
                style={{ top: `calc(14px + ${(caretLine - 1)} * 1.55em - ${scroll.top}px)` }} />
              <pre className="hl" ref={preRef} aria-hidden="true">
                <code>
                  {tokens.map((t, i) => (
                    <span key={i} className={`tok-${t.cls}`}>{t.text}</span>
                  ))}
                  {"\n"}
                </code>
              </pre>
              <textarea
                className="editor2" ref={taRef} spellCheck={false} value={code}
                onChange={onChange} onKeyDown={onKeyDown} onScroll={onScroll}
                onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
                onFocus={() => setFocused(true)}
                onBlur={() => { setFocused(false); setTimeout(() => setSuggest([]), 150); }}
                aria-label={L("Sydra code editor", "Sydra code editor")} autoCapitalize="off" autoCorrect="off"
              />
              {focused && suggest.length > 0 && (
                <ul className="absolute z-20 m-0 mt-1 max-w-[min(340px,92%)] min-w-[252px] list-none rounded-xl border border-line bg-card p-1.5 shadow-[0_18px_44px_rgba(33,29,46,.28)] max-[700px]:min-w-[220px] dark:border-[#37324f] dark:bg-[#1e1a30] dark:shadow-[0_18px_44px_rgba(0,0,0,.55)]" role="listbox" aria-label={L("Suggestions", "Suggestion")}
                  style={{
                    top: `calc(14px + ${caretLine} * 1.55em - ${scroll.top}px)`,
                    left: `min(calc(16px + ${Math.max(0, caretCol - 1 - word.length)}ch - ${scroll.left}px), calc(100% - 264px))`,
                  }}>
                  {suggest.map((s, i) => (
                    <li key={`${s.kind}-${s.label}`} role="option" aria-selected={i === suggestIdx}
                      className={`flex min-h-[42px] cursor-pointer items-center gap-[9px] rounded-lg px-2.5 py-[9px] ${i === suggestIdx ? "bg-iris text-white" : ""}`}
                      onMouseDown={(e) => { e.preventDefault(); accept(s); }}
                      onMouseEnter={() => setSuggestIdx(i)}>
                      <span className={`sk-${s.kind.replace(" ", "-")} flex-none rounded-full px-[7px] py-[3px] text-[0.66rem] font-extrabold tracking-[0.06em] uppercase ${i === suggestIdx ? "bg-white/25 text-white" : ""}`}>{s.kind}</span>
                      <span className="font-mono text-[0.92rem] font-bold">{s.label}</span>
                      <span className={`ml-auto overflow-hidden text-[0.8rem] whitespace-nowrap text-ellipsis max-[700px]:hidden ${i === suggestIdx ? "text-[#e9e5ff]" : "text-muted"}`}>{s.detail}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-[18px] border-t border-line bg-[var(--ide-head)] px-3.5 py-[7px] font-mono text-[0.8rem] text-[var(--ide-dim)] dark:border-[#2e2a45]">
            <span>Sydra latest engine · safe mode</span>
            <span className="max-w-[160px] overflow-hidden text-ellipsis whitespace-nowrap">{activeTab.name}</span>
            <span>Ln {caretLine}, Col {caretCol}</span>
            <span>{L("Spaces: 4", "Spaces: 4")}</span>
            <span className="ml-auto font-bold text-[#4c7a06] dark:text-lime">{L("safe mode", "safe mode")}</span>
          </div>
        </div>
        <div className="ide flex min-w-0 flex-col overflow-hidden rounded-[14px] border border-line shadow-[0_18px_44px_rgba(33,29,46,.14)] dark:border-[#37324f] dark:shadow-[0_18px_44px_rgba(0,0,0,.45)]">
          <div className="flex items-center gap-3 border-b border-line bg-[var(--ide-head)] px-3.5 py-2 dark:border-[#2e2a45]">
            <span className="inline-flex gap-1.5" aria-hidden="true"><i className="h-[11px] w-[11px] rounded-full bg-[#f87171]" /><i className="h-[11px] w-[11px] rounded-full bg-[#fbbf24]" /><i className="h-[11px] w-[11px] rounded-full bg-[#a3e635]" /></span>
            <span className="rounded-t-lg bg-[var(--ide-bg)] px-3.5 py-[5px] font-mono text-[0.86rem] font-bold text-[var(--ide-text)] shadow-[inset_0_2px_0_#7c6cf0]">{L("Output", "Output")}</span>
            <span className="ml-auto overflow-hidden font-mono text-[0.8rem] whitespace-nowrap text-ellipsis text-[var(--ide-dim)] max-[700px]:hidden">{running ? L("running…", "চলছে…") : status.startsWith("Done") || status.startsWith("হয়ে") ? L("done", "হয়ে গেছে") : L("ready", "প্রস্তুত")}</span>
          </div>
          <pre className="m-0 min-h-[340px] flex-1 overflow-auto bg-[#0b2e1f] px-[18px] py-4 font-mono text-[0.95rem] leading-[1.6] break-words whitespace-pre-wrap text-[#b7f4d2] max-[900px]:min-h-[260px]">{shownOutput}</pre>
          <div className="flex flex-wrap gap-[18px] border-t border-line bg-[var(--ide-head)] px-3.5 py-[7px] font-mono text-[0.8rem] text-[var(--ide-dim)] dark:border-[#2e2a45]">
            <span>{shownStatus}</span>
          </div>
        </div>
      </div>
      <p className="mt-4 mb-2 flex flex-wrap items-center gap-2.5">
        <button className={btnPrimary} onClick={run} disabled={running} aria-busy={running}>{running ? L("⏳ Loading / Running…", "⏳ Load হচ্ছে / চলছে…") : bn ? `▶ ${activeTab.name} চালান` : `▶ Run ${activeTab.name}`}</button>
        <button className={btnGhost} onClick={() => setOutput("Output will appear here.")}>{L("Clear output", "Output মুছুন")}</button>
        <span className="text-muted">{shownStatus}</span>
      </p>
      <section className="my-16"><h2 className="text-[2.1rem] leading-tight font-bold max-[700px]:text-[1.65rem] tracking-[-0.02em]">{L("What works here", "এখানে কী কী কাজ করে")}</h2>
        {bn ? <><p>Variable, type, null safety, loop, function, list, dictionary, plain class, match, Ok/Err, try/catch, template — পুরো interpreted ভাষাটাই, safe mode-এ (শুধু <code>math</code> ও <code>json</code>-এর মতো হিসাবের import; file বা network access নেই)। সব bundled package এখানে কাজ করে — <code>import sydravector as vec;</code>, <code>import sydradb as db;</code>, <code>import sydrapandas as pd;</code> চেষ্টা করুন (মোট 21টি; নিজের computer-এ <code>sydra add sydrapandas</code> দিয়ে install করুন — <Link href="/packages">Packages</Link> দেখুন)। Native executable compile করতে <a href="/sydra-source.zip" download>download</a> লাগবে। লম্বা loop tab আটকে দেবে — program ছোট রাখুন।</p>
        <p className="text-muted">নতুন এসেছেন? <Link href="/tutorial">tutorial</Link> দিয়ে শুরু করুন।</p></> : <><p>Variables, types, null safety, loops, functions, lists, dictionaries, plain classes, match, Ok/Err, try/catch, templates — the full interpreted language, in safe mode (only pure-computation imports like <code>math</code> and <code>json</code>; no file or network access). All bundled packages work here too — try <code>import sydravector as vec;</code>, <code>import sydradb as db;</code> or <code>import sydrapandas as pd;</code> (21 in total; on your computer install them with <code>sydra add sydrapandas</code> — see <Link href="/packages">Packages</Link>). Compiling to a native executable needs the <a href="/sydra-source.zip" download>download</a>. Long-running loops will freeze the tab — keep programs small.</p>
        <p className="text-muted">New here? Start with the <Link href="/tutorial">tutorial</Link>.</p></>}
      </section>
    </main>
  );
}
