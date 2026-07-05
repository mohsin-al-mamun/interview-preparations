"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import type { Question } from "@/data/questions/types";
import { ThemeToggle } from "@/components/ThemeToggle";

type Track = "js" | "react" | "typescript" | "html" | "css" | "browser" | "node" | "docker";
type Tier = "surface" | "midground" | "bedrock";

const mono: React.CSSProperties = { fontFamily: "var(--font-mono), monospace" };
const serif: React.CSSProperties = { fontFamily: "var(--font-spectral), serif" };
const display: React.CSSProperties = { fontFamily: "var(--font-cormorant), serif" };

function AnswerText({ text }: { text: string }) {
  const parts = text.split(/(```[\s\S]*?```|`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("```")) {
          const code = p.replace(/^```\w*\n?/, "").replace(/\n?```$/, "");
          return (
            <pre key={i} style={{ background: "var(--pre-bg)", borderRadius: 4, padding: "12px 16px", overflowX: "auto", margin: "12px 0", ...mono, fontSize: 13, lineHeight: 1.6, color: "var(--text)" }}>
              <code>{code}</code>
            </pre>
          );
        }
        if (p.startsWith("`") && p.endsWith("`") && p.length > 2) {
          return <code key={i} style={{ ...mono, fontSize: "0.88em", background: "var(--code-bg)", color: "var(--fg)", padding: "1px 5px", borderRadius: 3 }}>{p.slice(1, -1)}</code>;
        }
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

function TierDot({ tier }: { tier: Tier }) {
  const s: React.CSSProperties = { width: 8, height: 8, flexShrink: 0, display: "inline-block" };
  if (tier === "surface") return <span style={{ ...s, border: "1.5px solid var(--text-2)", borderRadius: "50%" }} />;
  if (tier === "midground") return <span style={{ ...s, border: "1.5px solid var(--text-2)", borderRadius: "50%", background: "linear-gradient(90deg, var(--text-2) 50%, transparent 50%)" }} />;
  return <span style={{ ...s, background: "var(--text-2)" }} />;
}

export function FlashcardView({ track, questions, label, fileNo }: {
  track: Track;
  questions: Question[];
  label: string;
  fileNo: string;
}) {
  const [tierOn, setTierOn] = useState<Record<Tier, boolean>>({ surface: true, midground: true, bedrock: true });
  const [shuffled, setShuffled] = useState(false);
  const [deck, setDeck] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [declassified, setDeclassified] = useState<Set<string>>(new Set());
  const [slideDir, setSlideDir] = useState<"left" | "right" | null>(null);
  const [cardKey, setCardKey] = useState(0);

  const storageKey = `dossier-dc-${track}`;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setDeclassified(new Set(JSON.parse(raw) as string[]));
    } catch { /* ignore */ }
  }, [storageKey]);

  const filtered = useMemo(
    () => questions.filter(q => tierOn[q.tier]),
    [questions, tierOn]
  );

  useEffect(() => {
    const list = shuffled
      ? [...filtered].sort(() => Math.random() - 0.5)
      : filtered;
    setDeck(list);
    setIndex(0);
    setRevealed(false);
    setCardKey(k => k + 1);
  }, [filtered, shuffled]);

  const current = deck[index] ?? null;

  const go = useCallback((dir: 1 | -1) => {
    setSlideDir(dir === 1 ? "left" : "right");
    setRevealed(false);
    setTimeout(() => {
      setIndex(i => Math.max(0, Math.min(deck.length - 1, i + dir)));
      setSlideDir(null);
      setCardKey(k => k + 1);
    }, 180);
  }, [deck.length]);

  const toggleDeclassified = useCallback(() => {
    if (!current) return;
    setDeclassified(prev => {
      const next = new Set(prev);
      if (next.has(current.id)) next.delete(current.id); else next.add(current.id);
      try { localStorage.setItem(storageKey, JSON.stringify([...next])); } catch { /* ignore */ }
      return next;
    });
  }, [current, storageKey]);

  // keyboard navigation
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight" || e.key === "l") { if (index < deck.length - 1) go(1); }
      else if (e.key === "ArrowLeft" || e.key === "h") { if (index > 0) go(-1); }
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); setRevealed(r => !r); }
      else if (e.key === "d" || e.key === "D") toggleDeclassified();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, deck.length, go, toggleDeclassified]);

  const dcCount = declassified.size;
  const pct = questions.length > 0 ? (dcCount / questions.length) * 100 : 0;
  const isDc = current ? declassified.has(current.id) : false;
  const shortId = current?.id.replace(/^(JS|R)/, m => m === "R" ? "R·" : "JS·") ?? "";

  const cardSlide: React.CSSProperties = slideDir
    ? { transform: `translateX(${slideDir === "left" ? "-60px" : "60px"})`, opacity: 0, transition: "transform .18s ease, opacity .18s ease" }
    : { transform: "translateX(0)", opacity: 1, transition: "transform .22s cubic-bezier(.2,.7,.2,1), opacity .22s ease" };

  return (
    <div style={{
      minHeight: "100vh", background: "var(--bg)", color: "var(--text)", ...serif,
      backgroundImage: "repeating-linear-gradient(0deg, var(--grid-line) 0 1px, transparent 1px 4px)",
    }}>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 28px 64px" }}>

        {/* top bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "26px 0 0" }}>
          <div style={{ ...mono, fontSize: 10.5, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-4)" }}>
            <Link href="/" style={{ textDecoration: "none", color: "var(--text-2)" }}>← All Files</Link>
            {" "}/&nbsp;
            <Link href={`/file/${track}`} style={{ textDecoration: "none", color: "var(--text-2)" }}>{label}</Link>
            {" "}/&nbsp; Flashcards
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <ThemeToggle />
          </div>
        </div>

        {/* mode tabs */}
        <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
          {([
            { label: "▤ Q&A Bank", href: `/file/${track}` },
            { label: "▭ Flashcards", href: `/file/${track}/flashcard` },
            { label: "● Mock Interview", href: `/file/${track}/mock` },
          ] as const).map(({ label: mLabel, href }, i) => (
            <Link key={mLabel} href={href} style={{
              textDecoration: "none", padding: "9px 16px",
              background: i === 1 ? "var(--fg)" : "transparent",
              color: i === 1 ? "var(--bg)" : "var(--text-2)",
              border: `1px solid ${i === 1 ? "var(--fg)" : "var(--border-heavy)"}`,
              borderRadius: 2, ...mono, fontSize: 10.5, letterSpacing: "0.08em",
              textTransform: "uppercase", display: "inline-flex", alignItems: "center", gap: 7,
            }}>
              {mLabel}
            </Link>
          ))}
        </div>

        {/* progress bar */}
        <div style={{ marginTop: 28, display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ flex: 1, height: 3, background: "var(--border-sub)", borderRadius: 2, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${pct}%`, background: "var(--fg)", borderRadius: 2, transition: "width .4s ease" }} />
          </div>
          <div style={{ ...mono, fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-4)", whiteSpace: "nowrap" }}>
            {dcCount} / {questions.length} declassified
          </div>
        </div>

        {/* filter + shuffle row */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
          {(["surface", "midground", "bedrock"] as Tier[]).map(t => (
            <button key={t} onClick={() => { setTierOn(prev => ({ ...prev, [t]: !prev[t] })); }} style={{
              display: "inline-flex", alignItems: "center", gap: 8, padding: "7px 13px",
              background: tierOn[t] ? "var(--surface-active)" : "transparent",
              border: `1px solid ${tierOn[t] ? "var(--border-active)" : "var(--border)"}`,
              borderRadius: 2, cursor: "pointer",
              ...mono, fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase",
              color: tierOn[t] ? "var(--text)" : "var(--text-4)",
            }}>
              <TierDot tier={t} />
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
          <div style={{ flex: 1 }} />
          <button onClick={() => setShuffled(s => !s)} style={{
            padding: "7px 14px", background: shuffled ? "var(--surface-active)" : "transparent",
            border: `1px solid ${shuffled ? "var(--border-active)" : "var(--border)"}`,
            borderRadius: 2, cursor: "pointer",
            ...mono, fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase",
            color: shuffled ? "var(--text)" : "var(--text-4)",
          }}>
            ⇄ Shuffle
          </button>
          <div style={{ ...mono, fontSize: 10.5, color: "var(--text-4)" }}>
            {deck.length} cards in deck
          </div>
        </div>

        {/* card */}
        {deck.length === 0 ? (
          <div style={{ marginTop: 80, textAlign: "center", ...mono, fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-4)" }}>
            No cards match current filter
          </div>
        ) : (
          <>
            <div key={cardKey} style={{ marginTop: 36, ...cardSlide }}>
              <div style={{
                background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8,
                boxShadow: "0 28px 56px -30px var(--shadow-heavy)", overflow: "hidden",
                animation: "riseIn .4s cubic-bezier(.2,.7,.2,1) both",
              }}>
                {/* card header */}
                <div style={{ height: 3, background: "repeating-linear-gradient(90deg, var(--fg) 0 12px, transparent 12px 20px)", opacity: 0.7 }} />
                <div style={{ padding: "30px 38px 36px" }}>
                  {/* meta */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, ...mono, fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-4)" }}>
                      <TierDot tier={current!.tier} />
                      <span>{shortId}</span>
                      <span style={{ color: "var(--border-line)" }}>·</span>
                      <span>{current!.topic}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <button
                        onClick={toggleDeclassified}
                        style={{
                          display: "inline-flex", alignItems: "center", gap: 7,
                          padding: "5px 11px",
                          background: isDc ? "var(--surface-active)" : "transparent",
                          border: `1px solid ${isDc ? "var(--border-active)" : "var(--border)"}`,
                          borderRadius: 2, cursor: "pointer",
                          ...mono, fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase",
                          color: isDc ? "var(--fg)" : "var(--text-4)",
                        }}
                      >
                        {isDc
                          ? <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--fg)", display: "inline-block" }} />
                          : <span style={{ width: 6, height: 6, borderRadius: "50%", border: "1.5px solid var(--text-4)", display: "inline-block" }} />
                        }
                        {isDc ? "Declassified" : "Unverified"}
                        <span style={{ color: "var(--text-4)", fontWeight: 400 }}>(D)</span>
                      </button>
                      <span style={{ ...mono, fontSize: 10, color: "var(--text-4)" }}>
                        {index + 1} / {deck.length}
                      </span>
                    </div>
                  </div>

                  {/* question */}
                  <div style={{ ...mono, fontSize: 9.5, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 12 }}>
                    Question
                  </div>
                  <div style={{ ...display, fontSize: 38, fontWeight: 600, lineHeight: 1.2, color: "var(--fg)", marginBottom: 36, letterSpacing: "-0.005em" }}>
                    <AnswerText text={current!.question} />
                  </div>

                  {/* answer area */}
                  <div style={{ ...mono, fontSize: 9.5, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 12 }}>
                    Answer
                  </div>
                  <div
                    onClick={() => setRevealed(r => !r)}
                    style={{ position: "relative", borderRadius: 4, overflow: "hidden", cursor: "pointer", minHeight: 80 }}
                  >
                    <div style={{ padding: "18px 20px", background: "var(--surface-answer)", ...serif, fontSize: 15.5, lineHeight: 1.7, color: "var(--text-2)" }}>
                      <AnswerText text={current!.answer} />
                      {current!.quickAnswer && (
                        <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--border-sub)", ...mono, fontSize: 12, color: "var(--text-3)" }}>
                          <span style={{ fontSize: 9.5, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-4)" }}>Quick answer: </span>
                          {current!.quickAnswer}
                        </div>
                      )}
                    </div>
                    <div style={{
                      position: "absolute", inset: 0,
                      background: "var(--classified-bg)",
                      backgroundImage: "repeating-linear-gradient(45deg, rgba(255,255,255,0.035) 0 6px, transparent 6px 12px)",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 14, flexDirection: "column",
                      transform: revealed ? "translateY(-105%)" : "translateY(0)",
                      transition: "transform .5s cubic-bezier(.65,0,.35,1)",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ width: 9, height: 9, border: "1.5px solid var(--text-3)", borderRadius: 2, display: "inline-block" }} />
                        <span style={{ ...mono, fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--text-3)" }}>
                          Classified — click to reveal
                        </span>
                      </div>
                      <div style={{ ...mono, fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-4)" }}>
                        or press Space
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* navigation */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 24 }}>
              <button
                onClick={() => go(-1)}
                disabled={index === 0}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 9, padding: "12px 22px",
                  background: "var(--surface)", border: "1px solid var(--border)",
                  borderRadius: 3, cursor: index === 0 ? "default" : "pointer",
                  opacity: index === 0 ? 0.3 : 1,
                  ...mono, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-2)",
                }}
              >
                ← Prev
              </button>

              {/* keyboard hint */}
              <div style={{ ...mono, fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-4)", display: "flex", gap: 16 }}>
                {[["←/→", "navigate"], ["Space", "reveal"], ["D", "declassify"]].map(([k, v]) => (
                  <span key={k}><span style={{ color: "var(--text-3)" }}>{k}</span> {v}</span>
                ))}
              </div>

              <button
                onClick={() => go(1)}
                disabled={index === deck.length - 1}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 9, padding: "12px 22px",
                  background: index === deck.length - 1 ? "var(--surface)" : "var(--fg)",
                  border: `1px solid ${index === deck.length - 1 ? "var(--border)" : "var(--fg)"}`,
                  borderRadius: 3, cursor: index === deck.length - 1 ? "default" : "pointer",
                  opacity: index === deck.length - 1 ? 0.3 : 1,
                  ...mono, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase",
                  color: index === deck.length - 1 ? "var(--text-2)" : "var(--bg)",
                }}
              >
                Next →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
