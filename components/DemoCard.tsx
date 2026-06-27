"use client";

import { useState } from "react";

const mono: React.CSSProperties = { fontFamily: "var(--font-mono), monospace" };
const serif: React.CSSProperties = { fontFamily: "var(--font-spectral), serif" };

export function DemoCard() {
  const [revealed, setRevealed] = useState(false);

  return (
    <div
      style={{
        position: "relative",
        background: "var(--surface-sub)",
        border: "1px solid var(--border-heavy)",
        borderRadius: 5,
        padding: "26px 26px 28px",
        boxShadow: "0 30px 58px -26px var(--shadow-card)",
        transform: revealed ? "rotate(0deg) translateY(-3px)" : "rotate(1.4deg)",
        transition: "transform .4s cubic-bezier(.2,.7,.2,1), box-shadow .4s",
      }}
    >
      {/* folded corner */}
      <div style={{
        position: "absolute", top: 0, right: 0, width: 0, height: 0,
        borderStyle: "solid", borderWidth: "0 26px 26px 0",
        borderColor: "transparent var(--bg) transparent transparent",
      }} />

      {/* declassified stamp */}
      <div style={{
        position: "absolute", top: -18, right: 12, width: 78, height: 78,
        borderRadius: "50%", border: "2.5px solid var(--fg)",
        display: "flex", alignItems: "center", justifyContent: "center",
        opacity: revealed ? 1 : 0,
        transform: revealed ? "rotate(-12deg) scale(1)" : "rotate(-12deg) scale(1.45)",
        transition: "opacity .4s ease, transform .5s cubic-bezier(.34,1.56,.64,1)",
        background: "var(--surface-sub-60)",
        boxShadow: "inset 0 0 0 1px var(--border-line)",
      }}>
        <div style={{
          border: "1px solid var(--fg)", borderRadius: "50%", width: 63, height: 63,
          display: "flex", alignItems: "center", justifyContent: "center",
          textAlign: "center", ...mono,
          fontSize: 8, letterSpacing: "0.13em", lineHeight: 1.35,
          textTransform: "uppercase", fontWeight: 500, color: "var(--fg)",
        }}>
          De&shy;classi&shy;fied
        </div>
      </div>

      {/* meta row */}
      <div style={{
        display: "flex", justifyContent: "space-between", marginBottom: 18,
        ...mono, fontSize: 9.5, letterSpacing: "0.14em",
        textTransform: "uppercase", color: "var(--text-4)",
      }}>
        <span>JS File · Entry 014</span>
        <span style={{ color: revealed ? "var(--fg)" : "var(--text-4)", fontWeight: revealed ? 500 : 400 }}>
          {revealed ? "Declassified" : "Unverified"}
        </span>
      </div>

      {/* question */}
      <div style={{ ...mono, fontSize: 9.5, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 9 }}>
        Question
      </div>
      <div style={{
        fontFamily: "var(--font-cormorant), serif", fontSize: 26, fontWeight: 600,
        lineHeight: 1.24, color: "var(--fg)", marginBottom: 20,
      }}>
        What exactly does a closure capture — the variable, or its value?
      </div>

      {/* answer with redaction overlay */}
      <div style={{ ...mono, fontSize: 9.5, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 9 }}>
        Answer
      </div>
      <div
        onClick={() => setRevealed(r => !r)}
        style={{ position: "relative", borderRadius: 3, overflow: "hidden", cursor: "pointer", userSelect: "none", background: "var(--surface-answer)", minHeight: 96 }}
      >
        <div style={{ padding: 14, ...serif, fontSize: 14.5, lineHeight: 1.62, color: "var(--text-2)" }}>
          The variable itself, by reference — not a snapshot of its value. The closure keeps the surrounding scope alive, so if the variable changes later, the function sees the new value.
        </div>
        <div style={{
          position: "absolute", inset: 0,
          background: "var(--classified-bg)",
          backgroundImage: "repeating-linear-gradient(45deg, rgba(255,255,255,0.04) 0 6px, transparent 6px 12px)",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
          transform: revealed ? "translateY(-105%)" : "translateY(0)",
          transition: "transform .58s cubic-bezier(.65,0,.35,1)",
        }}>
          <span style={{ width: 9, height: 9, border: "1.5px solid var(--text-3)", borderRadius: 2, display: "inline-block" }} />
          <span style={{ ...mono, fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--text-3)" }}>
            Classified — click to reveal
          </span>
        </div>
      </div>
    </div>
  );
}
