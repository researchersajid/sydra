"use client";
import { useEffect, useRef, useState } from "react";
import { chrome, useLang } from "@/lib/i18n";

type Choice = "light" | "dark" | "system";

// Theme switcher: one small icon button in the nav; clicking it opens a
// small menu with Light (default) / Dark / System. Choice persists in
// localStorage; the inline script in layout.tsx applies it before first
// paint, so there is no flash of the wrong theme.
export function applyTheme(choice: Choice) {
  const resolved =
    choice === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
      : choice;
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themeChoice = choice;
  document.documentElement.style.colorScheme = resolved;
}

const ICONS: Record<Choice, string> = { light: "☀", dark: "🌙", system: "◐" };


export default function ThemeSwitcher() {
  const t = chrome[useLang().lang];
  const LABELS: Record<Choice, string> = { light: t.light, dark: t.dark, system: t.system };
  const [choice, setChoice] = useState<Choice>("light");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const saved = (localStorage.getItem("sydra-theme") as Choice | null) ?? "light";
    setChoice(saved);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if ((localStorage.getItem("sydra-theme") ?? "light") === "system") applyTheme("system");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function pick(c: Choice) {
    setChoice(c);
    localStorage.setItem("sydra-theme", c);
    applyTheme(c);
    setOpen(false);
  }

  return (
    <span className="relative ml-4 inline-flex max-[700px]:ml-2 dark:text-mist" ref={ref}>
      <button
        className="inline-flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-full border border-line bg-transparent text-[1.05rem] leading-none text-inherit transition hover:scale-[1.08] hover:border-iris dark:border-[#37324f]"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t.theme}: ${LABELS[choice]}`}
        title={`${t.theme}: ${LABELS[choice]}`}
      >
        {ICONS[choice]}
      </button>
      {open && (
        <span className="absolute top-[calc(100%+8px)] right-0 z-[60] flex min-w-[150px] flex-col gap-0.5 rounded-[14px] border border-line bg-card p-1.5 shadow-[0_16px_40px_rgba(20,16,40,.18)] dark:border-[#37324f] dark:bg-obsidian2 dark:text-[#e8e4f8]" role="menu" aria-label={t.theme}>
          {(Object.keys(LABELS) as Choice[]).map((c) => (
            <button
              key={c}
              role="menuitemradio"
              aria-checked={choice === c}
              className={`flex cursor-pointer items-center gap-2 rounded-[9px] border-0 px-3 py-[9px] text-left text-[0.92rem] font-semibold ${choice === c ? "bg-iris text-white" : "bg-transparent text-inherit hover:bg-iris/10"}`}
              onClick={() => pick(c)}
            >
              <span aria-hidden="true">{ICONS[c]}</span> {LABELS[c]}
              {choice === c && <span className="ml-auto" aria-hidden="true">✓</span>}
            </button>
          ))}
        </span>
      )}
    </span>
  );
}
