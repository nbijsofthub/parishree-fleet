"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  function selectTheme(nextTheme: Theme) {
    document.documentElement.dataset.theme = nextTheme;
    setTheme(nextTheme);

    try {
      window.localStorage.setItem("parishree-theme", nextTheme);
    } catch (error) {
      console.warn("Could not save the selected color theme.", error);
    }
  }

  return (
    <div className="theme-toggle" role="group" aria-label="Color theme">
      <button
        className="theme-toggle-option"
        type="button"
        aria-label="Use light theme"
        aria-pressed={theme === "light"}
        title="Light theme"
        onClick={() => selectTheme("light")}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
        </svg>
      </button>
      <button
        className="theme-toggle-option"
        type="button"
        aria-label="Use dark theme"
        aria-pressed={theme === "dark"}
        title="Dark theme"
        onClick={() => selectTheme("dark")}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
        </svg>
      </button>
    </div>
  );
}
