"use client";
import { useEffect, useState } from "react";

type Choice = "light" | "dark" | "system";

// Theme switcher: Light (default) / Dark / System.
// Choice persists in localStorage; the inline script in layout.tsx applies
// it before first paint, so there is no flash of the wrong theme.
export function applyTheme(choice: Choice) {
  const resolved =
    choice === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
      : choice;
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themeChoice = choice;
  document.documentElement.style.colorScheme = resolved;
}

export default function ThemeSwitcher() {
  const [choice, setChoice] = useState<Choice>("light");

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

  function pick(c: Choice) {
    setChoice(c);
    localStorage.setItem("sydra-theme", c);
    applyTheme(c);
  }

  const opts: [Choice, string][] = [["light", "☀ Light"], ["dark", "🌙 Dark"], ["system", "System"]];
  return (
    <span className="themeswitch" role="group" aria-label="Theme">
      {opts.map(([c, label]) => (
        <button key={c} className={choice === c ? "on" : ""} onClick={() => pick(c)} aria-pressed={choice === c}>
          {label}
        </button>
      ))}
    </span>
  );
}
