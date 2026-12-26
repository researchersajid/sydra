"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { btnGhost, btnPrimary, chip, chipOn, page } from "@/lib/ui";
import {
  applyCompletion, enterInsert, getCompletions, indentLines, tokenize, wordBefore,
  type Completion,
} from "@/lib/editor";

// The Playground runs the REAL Sydra engine (the same sydra.py served from
// /sydra.py) inside Pyodide, in Sydra safe mode, entirely in the visitor's
// browser. No user code ever reaches the server.
type Pyodide = {
  FS: { writeFile: (path: string, data: string) => void };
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
    label: "Class",
    code: `class Student {
    String name;
    int score;
    String grade() {
        if (score >= 80) { return "A"; }
        if (score >= 60) { return "B"; }
        return "C";
    }
}
var s = Student("Rahim", 92);
print("\${s.name}: \${s.score} (\${s.grade()})");`,
  },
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

const PAIRS: Record<string, string> = { "(": ")", "{": "}", "[": "]", '"': '"', "'": "'", "`": "`" };
const CLOSERS = new Set([")", "}", "]", '"', "'", "`"]);

export default function PlaygroundClient() {
  const params = useSearchParams();
  const [code, setCode] = useState(() => params.get("code") ?? DEFAULT_CODE);
  const [output, setOutput] = useState("Output will appear here.");
  const [status, setStatus] = useState("First run downloads the Python runtime (a few MB, one time). The rest of this site stays light.");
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
      setStatus("Loading Python runtime (first run only, a few MB — on mobile data this can take up to a minute)…");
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
        setStatus("That download source failed — trying the backup source…");
      }
    }
    if (!loaded) throw new Error("could not download the Python runtime from either CDN. Check your internet connection and press Run again.");
    if (!window.loadPyodide) throw new Error("runtime unavailable");
    const pyodide = await window.loadPyodide();
    setStatus("Runtime downloaded. Loading Sydra engine…");
    const src = await (await fetch("/sydra.py")).text();
    pyodide.FS.writeFile("sydra.py", src);
    pyodide.runPython("import sys; sys.path.insert(0, '.'); import sydra; sydra.SAFE_MODE = True");
    setStatus("Engine ready.");
    return pyodide;
  }

  async function run() {
    setRunning(true);
    setOutput("Running…");
    setStatus(pyodideRef.current ? "Running…" : "Starting — first run loads the engine, please wait…");
    try {
      if (!pyodideRef.current) pyodideRef.current = await loadEngine();
      setStatus("Running…");
      pyodideRef.current.globals.set("user_code", code);
      setOutput(pyodideRef.current.runPython(RUNNER));
      setStatus("Done.");
    } catch (e) {
      setOutput(`⚠ The playground could not start.\n\nReason: ${e instanceof Error ? e.message : String(e)}\n\nWhat to try: check your internet connection, then press Run again. The first load downloads a few MB; after that it is cached and fast.`);
      setStatus("Load failed.");
    }
    setRunning(false);
  }

  const word = wordBefore(code, caret).word;

  return (
    <main className={page}>
      <h1 className="my-[0.4em] text-[2.4rem] max-[700px]:text-[1.9rem] leading-[1.08] font-extrabold tracking-[-0.03em]">Sydra Playground</h1>
      <p className="mb-5 max-w-[840px] text-[1.2rem] text-muted">
        Write Sydra code and run it right here. This runs the <strong>real Sydra engine</strong> in your
        browser — the same <code>sydra.py</code> from the download, in safe mode.
      </p>
      <div className="mb-3.5 flex flex-wrap gap-2" role="group" aria-label="Examples">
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
            <span className="rounded-t-lg bg-[var(--ide-bg)] px-3.5 py-[5px] font-mono text-[0.86rem] font-bold text-[var(--ide-text)] shadow-[inset_0_2px_0_#7c6cf0]">main.syd</span>
            <span className="ml-auto overflow-hidden font-mono text-[0.8rem] whitespace-nowrap text-ellipsis text-[var(--ide-dim)] max-[700px]:hidden">Ctrl+Space suggestions · Ctrl+Enter run</span>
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
                aria-label="Sydra code editor" autoCapitalize="off" autoCorrect="off"
              />
              {focused && suggest.length > 0 && (
                <ul className="absolute z-20 m-0 mt-1 max-w-[min(340px,92%)] min-w-[252px] list-none rounded-xl border border-line bg-card p-1.5 shadow-[0_18px_44px_rgba(33,29,46,.28)] max-[700px]:min-w-[220px] dark:border-[#37324f] dark:bg-[#1e1a30] dark:shadow-[0_18px_44px_rgba(0,0,0,.55)]" role="listbox" aria-label="Suggestions"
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
            <span>Sydra 0.1.0</span>
            <span>Ln {caretLine}, Col {caretCol}</span>
            <span>Spaces: 4</span>
            <span className="ml-auto font-bold text-[#4c7a06] dark:text-lime">safe mode</span>
          </div>
        </div>
        <div className="ide flex min-w-0 flex-col overflow-hidden rounded-[14px] border border-line shadow-[0_18px_44px_rgba(33,29,46,.14)] dark:border-[#37324f] dark:shadow-[0_18px_44px_rgba(0,0,0,.45)]">
          <div className="flex items-center gap-3 border-b border-line bg-[var(--ide-head)] px-3.5 py-2 dark:border-[#2e2a45]">
            <span className="inline-flex gap-1.5" aria-hidden="true"><i className="h-[11px] w-[11px] rounded-full bg-[#f87171]" /><i className="h-[11px] w-[11px] rounded-full bg-[#fbbf24]" /><i className="h-[11px] w-[11px] rounded-full bg-[#a3e635]" /></span>
            <span className="rounded-t-lg bg-[var(--ide-bg)] px-3.5 py-[5px] font-mono text-[0.86rem] font-bold text-[var(--ide-text)] shadow-[inset_0_2px_0_#7c6cf0]">Output</span>
            <span className="ml-auto overflow-hidden font-mono text-[0.8rem] whitespace-nowrap text-ellipsis text-[var(--ide-dim)] max-[700px]:hidden">{running ? "running…" : status === "Done." ? "done" : "ready"}</span>
          </div>
          <pre className="m-0 min-h-[340px] flex-1 overflow-auto bg-[#0b2e1f] px-[18px] py-4 font-mono text-[0.95rem] leading-[1.6] break-words whitespace-pre-wrap text-[#b7f4d2] max-[900px]:min-h-[260px]">{output}</pre>
          <div className="flex flex-wrap gap-[18px] border-t border-line bg-[var(--ide-head)] px-3.5 py-[7px] font-mono text-[0.8rem] text-[var(--ide-dim)] dark:border-[#2e2a45]">
            <span>{status}</span>
          </div>
        </div>
      </div>
      <p className="mt-4 mb-2 flex flex-wrap items-center gap-2.5">
        <button className={btnPrimary} onClick={run} disabled={running} aria-busy={running}>{running ? "⏳ Loading / Running…" : "▶ Run"}</button>
        <button className={btnGhost} onClick={() => setOutput("Output will appear here.")}>Clear output</button>
        <span className="text-muted">{status}</span>
      </p>
      <section className="my-16"><h2 className="text-[2.1rem] leading-tight font-bold max-[700px]:text-[1.65rem] tracking-[-0.02em]">What works here</h2>
        <p>Variables, types, null safety, loops, functions, lists, dictionaries, classes, try/catch, templates — the full interpreted language, in safe mode (only pure-computation imports like <code>math</code> and <code>json</code>; no file or network access). Compiling to a native executable and packages like SydraPandas need the <a href="/sydra-source.zip" download>download</a>. Long-running loops will freeze the tab — keep programs small.</p>
        <p className="text-muted">New here? Start with the <Link href="/tutorial">tutorial</Link>.</p>
      </section>
    </main>
  );
}
