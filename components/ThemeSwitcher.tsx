"use client";
import { useEffect, useRef, useState } from "react";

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
const LABELS: Record<Choice, string> = { light: "Light", dark: "Dark", system: "System" };

export default function ThemeSwitcher() {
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
    <span className="themeswitch" ref={ref}>
      <button
        className="themeicon"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Theme: ${LABELS[choice]}. Change theme`}
        title={`Theme: ${LABELS[choice]}`}
      >
        {ICONS[choice]}
      </button>
      {open && (
        <span className="thememenu" role="menu" aria-label="Theme">
          {(Object.keys(LABELS) as Choice[]).map((c) => (
            <button
              key={c}
              role="menuitemradio"
              aria-checked={choice === c}
              className={choice === c ? "on" : ""}
              onClick={() => pick(c)}
            >
              <span aria-hidden="true">{ICONS[c]}</span> {LABELS[c]}
              {choice === c && <span className="themecheck" aria-hidden="true">✓</span>}
            </button>
          ))}
        </span>
      )}
    </span>
  );
}
