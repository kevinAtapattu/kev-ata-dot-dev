"use client";

function toggle() {
  const root = document.documentElement;
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = theme;
  try {
    localStorage.theme = theme;
  } catch {
    // Storage is blocked. The choice still holds until the page reloads.
  }
}

/** CSS picks the icon, so the server and browser render the same markup. */
export default function ThemeToggle() {
  return (
    <button type="button" className="theme" aria-label="Switch between day and night mode" onClick={toggle}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path className="theme__moon" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
        <g className="theme__sun">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
        </g>
      </svg>
    </button>
  );
}
