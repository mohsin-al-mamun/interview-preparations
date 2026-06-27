"use client";
import { useEffect, useState } from "react";

const mono: React.CSSProperties = { fontFamily: "var(--font-mono), monospace" };

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.getAttribute("data-theme") === "dark");
  }, []);

  function toggle() {
    const next = dark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("dossier-theme", next); } catch { /* ignore */ }
    setDark(!dark);
  }

  return (
    <button
      onClick={toggle}
      style={{
        ...mono,
        fontSize: 10,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        color: "var(--text-4)",
        background: "none",
        border: "1px solid var(--border)",
        borderRadius: 2,
        padding: "5px 10px",
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
      }}
    >
      {dark
        ? <><span style={{ width: 6, height: 6, border: "1.5px solid currentColor", borderRadius: "50%", display: "inline-block", flexShrink: 0 }} />Light</>
        : <><span style={{ width: 6, height: 6, background: "currentColor", borderRadius: "50%", display: "inline-block", flexShrink: 0 }} />Dark</>
      }
    </button>
  );
}
