"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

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

export default function PlaygroundClient() {
  const params = useSearchParams();
  const [code, setCode] = useState(() => params.get("code") ?? DEFAULT_CODE);
  const [output, setOutput] = useState("Output will appear here.");
  const [status, setStatus] = useState("First run downloads the Python runtime (a few MB, one time). The rest of this site stays light.");
  const [running, setRunning] = useState(false);
  const pyodideRef = useRef<Pyodide | null>(null);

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

  return (
    <main className="page wide">
      <h1>Sydra Playground</h1>
      <p className="lead" style={{ margin: "0 0 20px", color: "var(--muted)" }}>
        Write Sydra code and run it right here. This runs the <strong>real Sydra engine</strong> in your
        browser — the same <code>sydra.py</code> from the download, in safe mode.
      </p>
      <div className="pggrid">
        <div className="pgpane">
          <p className="pglbl">main.syd — your code</p>
          <textarea className="editor" spellCheck={false} value={code} onChange={(e) => setCode(e.target.value)} aria-label="Sydra code editor" />
        </div>
        <div className="pgpane">
          <p className="pglbl">Output</p>
          <pre className="plain outp pgout">{output}</pre>
        </div>
      </div>
      <p className="pgbar">
        <button className="btn primary" onClick={run} disabled={running} aria-busy={running}>{running ? "⏳ Loading / Running…" : "▶ Run"}</button>
        <button className="btn ghost" onClick={() => setOutput("Output will appear here.")}>Clear output</button>
        <span className="muted">{status}</span>
      </p>
      <section><h2>What works here</h2>
        <p>Variables, types, null safety, loops, functions, lists, dictionaries, classes, try/catch, templates — the full interpreted language, in safe mode (only pure-computation imports like <code>math</code> and <code>json</code>; no file or network access). Compiling to a native executable and packages like SydraPandas need the <a href="/sydra-source.zip" download>download</a>. Long-running loops will freeze the tab — keep programs small.</p>
        <p className="muted">New here? Start with the <Link href="/tutorial">tutorial</Link>.</p>
      </section>
    </main>
  );
}
