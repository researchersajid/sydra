"use client";

// In-page PDF viewer for The Complete Book, built on Mozilla PDF.js
// (pdfjs-dist). Native PDF-plugin framing is unreliable across browsers,
// so PDF.js renders pages to <canvas> with a real text layer on top:
// text is selectable/copyable, selections can be highlighted (saved in
// localStorage), and there is page navigation + full-text search —
// the reader/marking tools a native PDF reader gives you.
//
// Pages render lazily as they scroll near the viewport (104 pages stay
// light). Zoom re-renders canvas + text layer at the new scale.
// Download / open-full-screen stay available as fallback.

import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, TextLayer as TextLayerType } from "pdfjs-dist";
import { pick, useLang } from "@/lib/i18n";

const PDFJS_DATA = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/";
const HL_KEY = "sydra-book-highlights-v1";

type Status = "loading" | "ready" | "error";
type Rect = { x: number; y: number; w: number; h: number }; // fractions of page
type Highlight = { id: string; page: number; text: string; color: string; rects: Rect[] };

const COLORS = [
  { name: "yellow", bg: "rgba(250, 204, 21, 0.45)" },
  { name: "green", bg: "rgba(74, 222, 128, 0.45)" },
  { name: "pink", bg: "rgba(244, 114, 182, 0.40)" },
];

export default function BookPdfViewer({ src = "/sydra-book.pdf" }: { src?: string }) {
  const { lang } = useLang();
  const L = (en: string, bn: string) => pick(lang, en, bn);
  const [status, setStatus] = useState<Status>("loading");
  const [numPages, setNumPages] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pageSizes, setPageSizes] = useState<{ w: number; h: number }[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [goto, setGoto] = useState("");
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [showMarks, setShowMarks] = useState(false);
  const [pending, setPending] = useState<{ page: number; text: string; rects: Rect[]; x: number; y: number } | null>(null);
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<number[]>([]); // page numbers, one per occurrence
  const [matchIdx, setMatchIdx] = useState(-1);
  const [searching, setSearching] = useState(false);
  const [flashPage, setFlashPage] = useState(-1);

  const docRef = useRef<PDFDocumentProxy | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const textLayers = useRef<(TextLayerType | null)[]>([]);
  const renderedRef = useRef<Set<string>>(new Set());
  const pageTextRef = useRef<string[] | null>(null);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  // Saved highlights.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(HL_KEY);
      if (raw) setHighlights(JSON.parse(raw) as Highlight[]);
    } catch { /* private mode / corrupt */ }
  }, []);
  const saveHighlights = (next: Highlight[]) => {
    setHighlights(next);
    try { localStorage.setItem(HL_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };

  // Load the document once.
  useEffect(() => {
    let cancelled = false;
    let destroy: (() => Promise<void>) | undefined;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerPort = new Worker(
          new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url),
          { type: "module" },
        );
        const task = pdfjs.getDocument({
          url: src,
          standardFontDataUrl: `${PDFJS_DATA}standard_fonts/`,
          cMapUrl: `${PDFJS_DATA}cmaps/`,
          wasmUrl: `${PDFJS_DATA}wasm/`,
          iccUrl: `${PDFJS_DATA}iccs/`,
        });
        destroy = () => task.destroy();
        const doc = await task.promise;
        if (cancelled) return;
        docRef.current = doc;
        const sizes: { w: number; h: number }[] = [];
        for (let n = 1; n <= doc.numPages; n++) {
          const page = await doc.getPage(n);
          const vp = page.getViewport({ scale: 1 });
          sizes.push({ w: vp.width, h: vp.height });
        }
        if (cancelled) return;
        setPageSizes(sizes);
        setNumPages(doc.numPages);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();
    return () => { cancelled = true; docRef.current = null; void destroy?.(); };
  }, [src]);

  const renderPage = useCallback(async (index: number) => {
    const doc = docRef.current;
    const canvas = canvasRefs.current[index];
    const container = scrollRef.current;
    const textDiv = textRefs.current[index];
    if (!doc || !canvas || !container) return;
    const z = zoomRef.current;
    const key = `${index}@${z}`;
    if (renderedRef.current.has(key)) return;
    renderedRef.current.add(key);
    try {
      const pdfjs = await import("pdfjs-dist");
      const page = await doc.getPage(index + 1);
      const base = page.getViewport({ scale: 1 });
      const fit = Math.min(820, Math.max(280, container.clientWidth - 32)) / base.width;
      const cssScale = fit * z;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: cssScale * dpr });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
      // Text layer, aligned to the canvas CSS box.
      if (textDiv) {
        textLayers.current[index]?.cancel();
        textDiv.replaceChildren();
        textDiv.style.setProperty("--total-scale-factor", String(cssScale));
        const layer = new pdfjs.TextLayer({
          textContentSource: page.streamTextContent(),
          container: textDiv,
          viewport: page.getViewport({ scale: cssScale }),
        });
        textLayers.current[index] = layer;
        await layer.render();
      }
    } catch {
      renderedRef.current.delete(key);
    }
  }, []);

  useEffect(() => {
    if (status !== "ready") return;
    renderedRef.current.clear();
    const container = scrollRef.current;
    if (!container) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) void renderPage(Number((e.target as HTMLElement).dataset.page));
        }
      },
      { root: container, rootMargin: "600px 0px" },
    );
    container.querySelectorAll("[data-page]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [status, zoom, pageSizes, renderPage]);

  const jumpToPage = useCallback((pageNum: number, flash = false) => {
    const el = pageRefs.current[pageNum - 1];
    const container = scrollRef.current;
    if (!el || !container) return;
    container.scrollTo({ top: el.offsetTop - 16, behavior: "smooth" });
    setCurrentPage(pageNum);
    if (flash) {
      setFlashPage(pageNum - 1);
      window.setTimeout(() => setFlashPage(-1), 1600);
    }
  }, []);

  // Current page from scroll position.
  const onScroll = useCallback(() => {
    const container = scrollRef.current;
    if (!container) return;
    const mid = container.scrollTop + container.clientHeight / 3;
    let current = 1;
    for (let i = 0; i < pageRefs.current.length; i++) {
      const el = pageRefs.current[i];
      if (el && el.offsetTop <= mid) current = i + 1;
      else break;
    }
    setCurrentPage(current);
  }, []);

  // Selection -> floating Highlight bar.
  const onMouseUp = useCallback(() => {
    window.setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) { setPending(null); return; }
      const range = sel.getRangeAt(0);
      const text = sel.toString().trim();
      if (!text) { setPending(null); return; }
      let node: Node | null = range.commonAncestorContainer;
      let pageEl: HTMLElement | null = null;
      while (node) {
        if (node instanceof HTMLElement && node.dataset.page !== undefined) { pageEl = node; break; }
        node = node.parentNode;
      }
      if (!pageEl) { setPending(null); return; }
      const pageIndex = Number(pageEl.dataset.page);
      const inner = pageEl.querySelector<HTMLElement>("[data-page-inner]");
      if (!inner) return;
      const box = inner.getBoundingClientRect();
      const rects: Rect[] = Array.from(range.getClientRects())
        .filter((r) => r.width > 1 && r.height > 1)
        .map((r) => ({
          x: (r.left - box.left) / box.width,
          y: (r.top - box.top) / box.height,
          w: r.width / box.width,
          h: r.height / box.height,
        }))
        .filter((r) => r.x >= -0.02 && r.y >= -0.02 && r.x + r.w <= 1.02 && r.y + r.h <= 1.02);
      if (!rects.length) { setPending(null); return; }
      const first = range.getBoundingClientRect();
      setPending({ page: pageIndex + 1, text: text.slice(0, 300), rects, x: first.left + first.width / 2, y: first.top });
    }, 10);
  }, []);

  const addHighlight = (color: string) => {
    if (!pending) return;
    saveHighlights([...highlights, {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      page: pending.page, text: pending.text, color, rects: pending.rects,
    }]);
    setPending(null);
    window.getSelection()?.removeAllRanges();
  };

  const runSearch = async () => {
    const q = query.trim().toLowerCase();
    const doc = docRef.current;
    if (!q || !doc) { setMatches([]); setMatchIdx(-1); return; }
    setSearching(true);
    try {
      if (!pageTextRef.current) {
        const texts: string[] = [];
        for (let n = 1; n <= doc.numPages; n++) {
          const page = await doc.getPage(n);
          const tc = await page.getTextContent();
          texts.push(tc.items.map((it) => ("str" in it ? it.str : "")).join(" ").toLowerCase());
        }
        pageTextRef.current = texts;
      }
      const found: number[] = [];
      pageTextRef.current.forEach((t, i) => {
        let at = t.indexOf(q);
        while (at !== -1) { found.push(i + 1); at = t.indexOf(q, at + q.length); }
      });
      setMatches(found);
      setMatchIdx(found.length ? 0 : -1);
      if (found.length) jumpToPage(found[0], true);
    } finally { setSearching(false); }
  };

  const stepMatch = (dir: 1 | -1) => {
    if (!matches.length) return;
    const next = (matchIdx + dir + matches.length) % matches.length;
    setMatchIdx(next);
    jumpToPage(matches[next], true);
  };

  const btn = "rounded-md border border-line bg-card px-3 py-1 font-bold hover:border-iris disabled:opacity-40";
  const input = "rounded-md border border-line bg-card px-2 py-1 text-[0.95rem]";

  return (
    <div className="overflow-hidden rounded-b-2xl border border-t-0 border-line bg-card">
      <style>{`
        .sydra-text-layer{position:absolute;inset:0;overflow:clip;line-height:1;letter-spacing:normal;word-spacing:normal;-webkit-text-size-adjust:none;text-size-adjust:none;transform-origin:0 0;z-index:2}
        .sydra-text-layer :is(span,br){color:transparent;position:absolute;white-space:pre;cursor:text;transform-origin:0% 0%;-webkit-user-select:text;user-select:text}
        .sydra-text-layer{--min-font-size:1;--text-scale-factor:calc(var(--total-scale-factor,1)*var(--min-font-size));--min-font-size-inv:calc(1/var(--min-font-size))}
        .sydra-text-layer>:not(.markedContent),.sydra-text-layer .markedContent span:not(.markedContent){z-index:1;--font-height:0;font-size:calc(var(--text-scale-factor)*var(--font-height));--scale-x:1;--rotate:0deg;transform:rotate(var(--rotate)) scaleX(var(--scale-x)) scale(var(--min-font-size-inv))}
        .sydra-text-layer .markedContent{display:contents}
        .sydra-text-layer ::selection{background:rgba(0,100,255,.28);color:transparent}
        .sydra-text-layer .endOfContent{display:block;position:absolute;inset:100% 0 0;z-index:0;cursor:default;-webkit-user-select:none;user-select:none}
        .sydra-text-layer.selecting .endOfContent{top:0}
      `}</style>

      {/* Toolbar: page nav, search, marks, zoom */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-5 py-2 text-[0.95rem]">
        <p className="text-muted" aria-live="polite">
          {status === "loading" && L("Loading the book…", "বই লোড হচ্ছে…")}
          {status === "ready" && `${numPages} ${L("pages", "পেজ")}`}
          {status === "error" && L("The in-page viewer could not load the PDF.", "PDF লোড হয়নি।")}
        </p>
        {status === "ready" && (
          <>
            <p className="flex items-center gap-1.5">
              <button type="button" className={btn} aria-label={L("Previous page", "আগের পেজ")}
                disabled={currentPage <= 1} onClick={() => jumpToPage(currentPage - 1)}>‹</button>
              <input className={`${input} w-16 text-center`} inputMode="numeric" aria-label={L("Go to page", "পেজে যান")}
                placeholder={String(currentPage)} value={goto}
                onChange={(e) => setGoto(e.target.value.replace(/[^0-9]/g, ""))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const n = Math.min(numPages, Math.max(1, Number(goto) || currentPage));
                    jumpToPage(n, true); setGoto("");
                  }
                }} />
              <span className="text-muted">/ {numPages}</span>
              <button type="button" className={btn} aria-label={L("Next page", "পরের পেজ")}
                disabled={currentPage >= numPages} onClick={() => jumpToPage(currentPage + 1)}>›</button>
            </p>
            <p className="flex items-center gap-1.5">
              <input className={`${input} w-36 max-[700px]:w-28`} type="search" aria-label={L("Search in book", "বইয়ে খুঁজুন")}
                placeholder={L("Search…", "খুঁজুন…")} value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") void runSearch(); }} />
              <button type="button" className={btn} disabled={searching} onClick={() => void runSearch()}>
                {searching ? "…" : L("Find", "খুঁজুন")}
              </button>
              {matches.length > 0 && (
                <>
                  <span className="text-muted">{matchIdx + 1}/{matches.length}</span>
                  <button type="button" className={btn} aria-label={L("Previous match", "আগের ফল")} onClick={() => stepMatch(-1)}>↑</button>
                  <button type="button" className={btn} aria-label={L("Next match", "পরের ফল")} onClick={() => stepMatch(1)}>↓</button>
                </>
              )}
              {query && !searching && matches.length === 0 && matchIdx === -1 && (
                <span className="text-muted">{L("no matches", "পাওয়া যায়নি")}</span>
              )}
            </p>
            <button type="button" className={btn} aria-expanded={showMarks} onClick={() => setShowMarks((s) => !s)}>
              🖍 {L("Marks", "মার্ক")} ({highlights.length})
            </button>
          </>
        )}
        <p className="ml-auto flex items-center gap-2">
          <button type="button" className={btn} aria-label={L("Zoom out", "ছোট করুন")}
            disabled={status !== "ready" || zoom <= 0.6}
            onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(2)))}>−</button>
          <span className="min-w-[3.5rem] text-center font-bold">{Math.round(zoom * 100)}%</span>
          <button type="button" className={btn} aria-label={L("Zoom in", "বড় করুন")}
            disabled={status !== "ready" || zoom >= 2.5}
            onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.2).toFixed(2)))}>+</button>
        </p>
      </div>

      {showMarks && (
        <div className="max-h-56 overflow-auto border-b border-line px-5 py-3 text-[0.95rem]">
          {highlights.length === 0 ? (
            <p className="text-muted">{L("Select any text in the book, then tap Highlight to mark it. Marks are saved on this device.", "বইয়ের যেকোনো লেখা select করে Highlight চাপুন। মার্ক এই device-এ save থাকে।")}</p>
          ) : (
            <>
              <ul className="grid gap-2">
                {[...highlights].sort((a, b) => a.page - b.page).map((h) => (
                  <li key={h.id} className="flex items-start gap-2">
                    <span className="mt-1 inline-block h-3.5 w-3.5 shrink-0 rounded-sm" style={{ background: h.color }} />
                    <button type="button" className="flex-1 text-left hover:underline" onClick={() => jumpToPage(h.page, true)}>
                      <b>{L("Page", "পেজ")} {h.page}</b> — {h.text.slice(0, 120)}{h.text.length > 120 ? "…" : ""}
                    </button>
                    <button type="button" className={btn} aria-label={L("Delete mark", "মার্ক মুছুন")}
                      onClick={() => saveHighlights(highlights.filter((x) => x.id !== h.id))}>✕</button>
                  </li>
                ))}
              </ul>
              <button type="button" className={`${btn} mt-3`} onClick={() => saveHighlights([])}>
                {L("Clear all marks", "সব মার্ক মুছুন")}
              </button>
            </>
          )}
        </div>
      )}

      <div
        ref={scrollRef}
        onScroll={onScroll}
        onMouseUp={onMouseUp}
        onTouchEnd={onMouseUp}
        className="relative h-[82vh] min-h-[540px] overflow-auto bg-[color-mix(in_srgb,var(--color-card)_60%,transparent)] px-4 py-4 max-[700px]:h-[72vh] max-[700px]:min-h-[440px]"
      >
        {status === "loading" && <p className="py-16 text-center text-muted">{L("Loading the book…", "বই লোড হচ্ছে…")}</p>}
        {status === "error" && (
          <div className="py-16 text-center">
            <p className="mb-4 text-muted">{L("No problem — open it full screen or download and save it instead.", "সমস্যা নেই — full screen-এ খুলুন বা download করুন।")}</p>
            <p className="flex flex-wrap justify-center gap-3">
              <a href={src} target="_blank" rel="noreferrer" className="rounded-lg bg-iris px-5 py-2.5 font-bold text-white no-underline hover:bg-iris-d">{L("Open full screen", "Full screen খুলুন")}</a>
              <a href={src} download="Sydra-The-Complete-Book.pdf" className="rounded-lg border border-iris px-5 py-2.5 font-bold text-iris-d no-underline hover:bg-iris hover:text-white dark:text-[#bdb4f2]">⬇ {L("Download / save PDF", "PDF download করুন")}</a>
            </p>
          </div>
        )}
        {status === "ready" &&
          pageSizes.map((size, i) => (
            <div key={i} data-page={i} ref={(el) => { pageRefs.current[i] = el; }} className="mb-4 flex justify-center [justify-content:safe_center]">
              <div
                data-page-inner
                className={`relative bg-white shadow-md ${flashPage === i ? "outline-4 outline-iris" : ""}`}
                style={{ width: `calc(min(100%, 820px) * ${zoom})`, maxWidth: "none", flexShrink: 0, aspectRatio: `${size.w} / ${size.h}` }}
              >
                <canvas
                  ref={(el) => { canvasRefs.current[i] = el; }}
                  aria-label={`${L("Book page", "বইয়ের পেজ")} ${i + 1} / ${numPages}`}
                  className="block max-w-none rounded-sm"
                  style={{ width: "100%", height: "100%" }}
                />
                {highlights.filter((h) => h.page === i + 1).flatMap((h) =>
                  h.rects.map((r, j) => (
                    <span key={`${h.id}-${j}`} aria-hidden="true" className="pointer-events-none absolute z-[1] rounded-[2px]"
                      style={{ left: `${r.x * 100}%`, top: `${r.y * 100}%`, width: `${r.w * 100}%`, height: `${r.h * 100}%`, background: h.color, mixBlendMode: "multiply" }} />
                  )),
                )}
                <div ref={(el) => { textRefs.current[i] = el; }} className="sydra-text-layer" />
              </div>
            </div>
          ))}
      </div>

      {pending && (
        <div
          className="fixed z-50 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-line bg-card px-2 py-1.5 shadow-lg"
          style={{ left: pending.x, top: Math.max(8, pending.y - 48) }}
          role="toolbar" aria-label={L("Highlight selection", "Highlight করুন")}
        >
          <span className="px-1 text-[0.9rem] font-bold">🖍 {L("Highlight", "মার্ক")}</span>
          {COLORS.map((c) => (
            <button key={c.name} type="button" aria-label={`${L("Highlight", "মার্ক")} ${c.name}`}
              className="h-6 w-6 rounded-full border border-black/20" style={{ background: c.bg }}
              onClick={() => addHighlight(c.bg)} />
          ))}
          <button type="button" className="px-1 font-bold" aria-label={L("Cancel", "বাতিল")} onClick={() => setPending(null)}>✕</button>
        </div>
      )}
    </div>
  );
}
