"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

// EN (default, international) | বাংলা language switch.
// Choice persists in localStorage ("sydra-lang"); switching back to EN
// restores the full English site. Code examples/commands stay English.
export type Lang = "en" | "bn";

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: "en",
  setLang: () => {},
});

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("sydra-lang");
    if (saved === "bn" || saved === "en") {
      setLangState(saved);
      document.documentElement.lang = saved;
      document.documentElement.dataset.lang = saved;
    }
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem("sydra-lang", l); } catch { /* private mode */ }
    document.documentElement.lang = l;
    document.documentElement.dataset.lang = l;
  }, []);

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

/** Pick the string for the active language. */
export function pick<T>(lang: Lang, en: T, bn: T): T {
  return lang === "bn" ? bn : en;
}

// Shared chrome strings (header nav, footer, common labels).
export const chrome = {
  en: {
    home: "Home", tutorial: "Tutorial", playground: "Playground", docs: "Docs",
    book: "Book", bookHref: "/book", packages: "Packages", benchmarks: "Benchmarks", releases: "Releases", download: "Download",
    createdBy: "Created by", backToTop: "Back to top",
    theme: "Theme", light: "Light", dark: "Dark", system: "System",
    copy: "Copy", copied: "Copied ✓",
  },
  bn: {
    home: "হোম", tutorial: "টিউটোরিয়াল", playground: "প্লেগ্রাউন্ড", docs: "ডকস",
    book: "বই", bookHref: "/book/bengali", packages: "প্যাকেজ", benchmarks: "বেঞ্চমার্ক", releases: "রিলিজ", download: "ডাউনলোড",
    createdBy: "তৈরি করেছেন", backToTop: "উপরে যান",
    theme: "থিম", light: "হালকা", dark: "গাঢ়", system: "সিস্টেম",
    copy: "কপি", copied: "কপি হয়েছে ✓",
  },
} as const;
