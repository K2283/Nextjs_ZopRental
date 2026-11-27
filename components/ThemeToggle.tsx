
"use client";

import { useTheme } from "./ThemeProvider";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="admin-theme-toggle"
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
    >
      <span className="admin-theme-icon" aria-hidden="true">
        {isDark ? "☀" : "☾"}
      </span>

      <span className="admin-theme-label">
        {isDark ? "Light mode" : "Dark mode"}
      </span>
    </button>
  );
}
