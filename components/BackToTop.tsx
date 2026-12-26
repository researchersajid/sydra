"use client";
import { useEffect, useState } from "react";
import { chrome, useLang } from "@/lib/i18n";

export default function BackToTop() {
  const t = chrome[useLang().lang];
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <button
      type="button"
      aria-label={t.backToTop}
      title={t.backToTop}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`fixed bottom-6 right-6 z-50 grid h-12 w-12 place-items-center rounded-full bg-iris text-white shadow-[0_0_0_4px_rgba(124,92,255,.18),0_10px_28px_rgba(124,92,255,.45)] transition-all duration-300 hover:-translate-y-1 hover:bg-iris-d hover:shadow-[0_0_0_6px_rgba(124,92,255,.22),0_14px_34px_rgba(124,92,255,.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris max-[700px]:bottom-4 max-[700px]:right-4 ${visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5m0 0-6 6m6-6 6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </button>
  );
}
