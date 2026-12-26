"use client";

// In-page PDF viewer for The Complete Book, built on Mozilla PDF.js
// (pdfjs-dist). Replaces the old <iframe src="/sydra-book.pdf"> embed:
// native PDF-plugin framing is unreliable across browsers (it showed
// "refused to connect" in verification and is poor on mobile), while
// PDF.js renders pages to <canvas> everywhere the site itself runs.
//
// Pages render lazily as they scroll near the viewport, so the viewer
// stays light whether the book is 16 pages or 90. Zoom re-renders at
// the new scale. Download / open-full-screen stay available as fallback.

import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";

// Pinned to the installed pdfjs-dist version (package.json). Only the
// font/cmap/wasm data files come from the CDN (connect-src already
// allows cdn.jsdelivr.net); the library and worker are bundled locally.
const PDFJS_DATA = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/";

type Status = "loading" | "ready" | "error";

export default function BookPdfViewer({ src = "/sydra-book.pdf" }: { src?: string }) {
  const [status, setStatus] = useState<Status>("loading");
  const [numPages, setNumPages] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pageSizes, setPageSizes] = useState<{ w: number; h: number }[]>([]);
  const docRef = useRef<PDFDocumentProxy | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const renderedRef = useRef<Set<string>>(new Set());
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  // Load the document once.
  useEffect(() => {
    let cancelled = false;
    let destroy: (() => Promise<void>) | undefined;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        // Bundled module worker (same origin, worker-src 'self' blob:).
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
    return () => {
      cancelled = true;
      docRef.current = null;
      void destroy?.();
    };
  }, [src]);

  const renderPage = useCallback(async (index: number) => {
    const doc = docRef.current;
    const canvas = canvasRefs.current[index];
    const container = scrollRef.current;
    if (!doc || !canvas || !container) return;
    const z = zoomRef.current;
    const key = `${index}@${z}`;
    if (renderedRef.current.has(key)) return;
    renderedRef.current.add(key);
    try {
      const page = await doc.getPage(index + 1);
      const base = page.getViewport({ scale: 1 });
      // Fit page width to the scroll container, then apply user zoom.
      const fit = Math.max(280, container.clientWidth - 32) / base.width;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: fit * z * dpr });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = `${Math.floor(viewport.width / dpr)}px`;
      canvas.style.height = `${Math.floor(viewport.height / dpr)}px`;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    } catch {
      renderedRef.current.delete(key);
    }
  }, []);

  // Render pages as they approach the viewport; re-render on zoom.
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

  const btn =
    "rounded-md border border-line bg-card px-3 py-1 font-bold hover:border-iris disabled:opacity-40";

  return (
    <div className="overflow-hidden rounded-b-2xl border border-t-0 border-line bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-2 text-[0.95rem]">
        <p className="text-muted" aria-live="polite">
          {status === "loading" && "Loading the book…"}
          {status === "ready" && `${numPages} pages — scroll to read`}
          {status === "error" && "The in-page viewer could not load the PDF."}
        </p>
        <p className="flex items-center gap-2">
          <button type="button" className={btn} aria-label="Zoom out"
            disabled={status !== "ready" || zoom <= 0.6}
            onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(2)))}>−</button>
          <span className="min-w-[3.5rem] text-center font-bold">{Math.round(zoom * 100)}%</span>
          <button type="button" className={btn} aria-label="Zoom in"
            disabled={status !== "ready" || zoom >= 2.5}
            onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.2).toFixed(2)))}>+</button>
        </p>
      </div>

      <div
        ref={scrollRef}
        className="h-[82vh] min-h-[540px] overflow-auto bg-[color-mix(in_srgb,var(--color-card)_60%,transparent)] px-4 py-4 max-[700px]:h-[72vh] max-[700px]:min-h-[440px]"
      >
        {status === "loading" && (
          <p className="py-16 text-center text-muted">Loading the book…</p>
        )}
        {status === "error" && (
          <div className="py-16 text-center">
            <p className="mb-4 text-muted">
              No problem — open it full screen or download and save it instead.
            </p>
            <p className="flex flex-wrap justify-center gap-3">
              <a href={src} target="_blank" rel="noreferrer"
                className="rounded-lg bg-iris px-5 py-2.5 font-bold text-white no-underline hover:bg-iris-d">
                Open full screen
              </a>
              <a href={src} download="Sydra-The-Complete-Book.pdf"
                className="rounded-lg border border-iris px-5 py-2.5 font-bold text-iris-d no-underline hover:bg-iris hover:text-white dark:text-[#bdb4f2]">
                ⬇ Download / save PDF
              </a>
            </p>
          </div>
        )}
        {status === "ready" &&
          pageSizes.map((size, i) => (
            <div key={i} data-page={i} className="mb-4 flex justify-center">
              <canvas
                ref={(el) => { canvasRefs.current[i] = el; }}
                aria-label={`Book page ${i + 1} of ${numPages}`}
                className="max-w-none rounded-sm bg-white shadow-md"
                style={{ aspectRatio: `${size.w} / ${size.h}`, width: "min(100%, 820px)" }}
              />
            </div>
          ))}
      </div>
    </div>
  );
}
