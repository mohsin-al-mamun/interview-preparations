"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import type { Question } from "@/data/questions/types";
import { ThemeToggle } from "@/components/ThemeToggle";

type Track = "js" | "react" | "typescript" | "html" | "css" | "browser" | "node" | "docker";
type Tier = "surface" | "midground" | "bedrock";
type Phase = "setup" | "running" | "done";

const mono: React.CSSProperties = { fontFamily: "var(--font-mono), monospace" };
const serif: React.CSSProperties = { fontFamily: "var(--font-spectral), serif" };
const display: React.CSSProperties = { fontFamily: "var(--font-cormorant), serif" };

const COUNT_OPTIONS = [5, 10, 20, 40] as const;

function AnswerText({ text }: { text: string }) {
  const parts = text.split(/(```[\s\S]*?```|`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("```")) {
          const code = p.replace(/^```\w*\n?/, "").replace(/\n?```$/, "");
          return (
            <pre key={i} style={{ background: "var(--pre-bg)", borderRadius: 4, padding: "12px 16px", overflowX: "auto", margin: "10px 0", ...mono, fontSize: 13, lineHeight: 1.6, color: "var(--text)" }}>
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

function fmt(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export function MockView({ track, questions, label, fileNo }: {
  track: Track;
  questions: Question[];
  label: string;
  fileNo: string;
}) {
  const [phase, setPhase] = useState<Phase>("setup");
  const [tierOn, setTierOn] = useState<Record<Tier, boolean>>({ surface: true, midground: true, bedrock: true });
  const [count, setCount] = useState<number>(10);
  const [session, setSession] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [grades, setGrades] = useState<Map<string, boolean>>(new Map()); // true = got it
  const [elapsed, setElapsed] = useState(0);
  const [notes, setNotes] = useState("");
  const [declassified, setDeclassified] = useState<Set<string>>(new Set());

  const storageKey = `dossier-dc-${track}`;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setDeclassified(new Set(JSON.parse(raw) as string[]));
    } catch { /* ignore */ }
  }, [storageKey]);

  // timer
  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  const pool = useMemo(
    () => questions.filter(q => tierOn[q.tier]),
    [questions, tierOn]
  );

  function startSession() {
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
    setSession(shuffled);
    setIndex(0);
    setRevealed(false);
    setGrades(new Map());
    setElapsed(0);
    setNotes("");
    setPhase("running");
  }

  const current = session[index] ?? null;

  function grade(got: boolean) {
    if (!current) return;
    setGrades(prev => {
      const next = new Map(prev);
      next.set(current.id, got);
      return next;
    });
    // advance
    const next = index + 1;
    if (next >= session.length) {
      // persist got-it ones as declassified
      setDeclassified(prev => {
        const updated = new Set(prev);
        grades.forEach((v, id) => { if (v) updated.add(id); });
        if (got) updated.add(current.id);
        try { localStorage.setItem(storageKey, JSON.stringify([...updated])); } catch { /* ignore */ }
        return updated;
      });
      setPhase("done");
    } else {
      setIndex(next);
      setRevealed(false);
      setNotes("");
    }
  }

  // keyboard during running
  useEffect(() => {
    if (phase !== "running") return;
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLTextAreaElement) return;
      if ((e.key === " " || e.key === "Enter") && !revealed) { e.preventDefault(); setRevealed(true); }
      else if (e.key === "y" || e.key === "Y") { if (revealed) grade(true); }
      else if (e.key === "n" || e.key === "N") { if (revealed) grade(false); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, revealed, grade]);

  const shortId = current?.id.replace(/^(JS|R)/, m => m === "R" ? "R·" : "JS·") ?? "";
  const gotCount = [...grades.values()].filter(Boolean).length;

  const pageBase: React.CSSProperties = {
    minHeight: "100vh", background: "var(--bg)", color: "var(--text)", ...serif,
    backgroundImage: "repeating-linear-gradient(0deg, var(--grid-line) 0 1px, transparent 1px 4px)",
  };

  // ── SETUP PHASE ───────────────────────────────────────────────────────────
  if (phase === "setup") return (
    <div style={pageBase}>
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "0 28px 80px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "26px 0 0" }}>
          <div style={{ ...mono, fontSize: 10.5, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-4)" }}>
            <Link href="/" style={{ textDecoration: "none", color: "var(--text-2)" }}>← All Files</Link>
            {" "}/&nbsp;
            <Link href={`/file/${track}`} style={{ textDecoration: "none", color: "var(--text-2)" }}>{label}</Link>
            {" "}/&nbsp; Mock Interview
          </div>
          <ThemeToggle />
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
              background: i === 2 ? "var(--fg)" : "transparent",
              color: i === 2 ? "var(--bg)" : "var(--text-2)",
              border: `1px solid ${i === 2 ? "var(--fg)" : "var(--border-heavy)"}`,
              borderRadius: 2, ...mono, fontSize: 10.5, letterSpacing: "0.08em",
              textTransform: "uppercase", display: "inline-flex", alignItems: "center", gap: 7,
            }}>
              {mLabel}
            </Link>
          ))}
        </div>

        <div style={{ marginTop: 56, animation: "riseIn .5s cubic-bezier(.2,.7,.2,1) both" }}>
          <div style={{ ...mono, fontSize: 10.5, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 12 }}>
            Interrogation Room
          </div>
          <h1 style={{ ...display, fontWeight: 600, fontSize: 54, margin: "0 0 10px", color: "var(--fg)", lineHeight: 1.05 }}>
            Mock Interview
          </h1>
          <p style={{ ...serif, fontSize: 15.5, lineHeight: 1.7, color: "var(--text-2)", marginBottom: 44, maxWidth: 500 }}>
            Questions arrive one at a time. No answer visible until you ask for it. Grade yourself honestly — results update your declassified count.
          </p>

          <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: "36px 40px", boxShadow: "0 24px 50px -28px var(--shadow-heavy)" }}>

            {/* tier filter */}
            <div style={{ marginBottom: 32 }}>
              <div style={{ ...mono, fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 14 }}>
                Include tiers
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {(["surface", "midground", "bedrock"] as Tier[]).map(t => (
                  <button key={t} onClick={() => setTierOn(prev => ({ ...prev, [t]: !prev[t] }))} style={{
                    display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 16px",
                    background: tierOn[t] ? "var(--surface-active)" : "transparent",
                    border: `1px solid ${tierOn[t] ? "var(--border-active)" : "var(--border)"}`,
                    borderRadius: 3, cursor: "pointer",
                    ...mono, fontSize: 10.5, letterSpacing: "0.1em", textTransform: "uppercase",
                    color: tierOn[t] ? "var(--text)" : "var(--text-4)",
                  }}>
                    <TierDot tier={t} />
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
              <div style={{ ...mono, fontSize: 10, color: "var(--text-4)", marginTop: 10 }}>
                {pool.length} questions available
              </div>
            </div>

            {/* question count */}
            <div style={{ marginBottom: 36 }}>
              <div style={{ ...mono, fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 14 }}>
                Number of questions
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {COUNT_OPTIONS.map(n => (
                  <button key={n} onClick={() => setCount(Math.min(n, pool.length))} style={{
                    padding: "10px 20px",
                    background: count === n || (count > (COUNT_OPTIONS[COUNT_OPTIONS.indexOf(n) - 1] ?? 0) && count <= n && !COUNT_OPTIONS.includes(count as typeof COUNT_OPTIONS[number])) ? "var(--surface-active)" : "transparent",
                    border: `1px solid ${count === n ? "var(--border-active)" : "var(--border)"}`,
                    borderRadius: 3, cursor: "pointer",
                    ...mono, fontSize: 11, letterSpacing: "0.1em",
                    color: count === n ? "var(--text)" : "var(--text-4)",
                    opacity: n > pool.length ? 0.3 : 1,
                  }}>
                    {n}
                  </button>
                ))}
                <button onClick={() => setCount(pool.length)} style={{
                  padding: "10px 20px",
                  background: count === pool.length && !COUNT_OPTIONS.includes(count as typeof COUNT_OPTIONS[number]) ? "var(--surface-active)" : "transparent",
                  border: `1px solid ${count === pool.length && !COUNT_OPTIONS.includes(count as typeof COUNT_OPTIONS[number]) ? "var(--border-active)" : "var(--border)"}`,
                  borderRadius: 3, cursor: "pointer",
                  ...mono, fontSize: 11, letterSpacing: "0.1em", color: "var(--text-4)",
                }}>
                  All ({pool.length})
                </button>
              </div>
            </div>

            {/* start */}
            <button
              onClick={startSession}
              disabled={pool.length === 0}
              style={{
                padding: "16px 32px", background: "var(--fg)", color: "var(--bg)",
                border: "none", borderRadius: 3, cursor: pool.length === 0 ? "not-allowed" : "pointer",
                ...mono, fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase",
                opacity: pool.length === 0 ? 0.4 : 1,
                display: "flex", alignItems: "center", gap: 10,
              }}
            >
              Begin Session — {Math.min(count, pool.length)} Questions →
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // ── RUNNING PHASE ─────────────────────────────────────────────────────────
  if (phase === "running" && current) return (
    <div style={pageBase}>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 28px 80px" }}>

        {/* top bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "26px 0 20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ ...mono, fontSize: 11, letterSpacing: "0.12em", color: "var(--text-4)", textTransform: "uppercase" }}>
              Mock Interview · {label}
            </div>
            <div style={{ ...mono, fontSize: 11, color: "var(--fg)", letterSpacing: "0.06em" }}>
              ⏱ {fmt(elapsed)}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ ...mono, fontSize: 10.5, color: "var(--text-4)" }}>
              {index + 1} / {session.length}
            </div>
            <ThemeToggle />
          </div>
        </div>

        {/* progress dots */}
        <div style={{ display: "flex", gap: 4, marginBottom: 30, flexWrap: "wrap" }}>
          {session.map((q, i) => {
            const g = grades.get(q.id);
            let bg = "var(--border-sub)";
            if (i < index) bg = g === true ? "var(--fg)" : "var(--text-4)";
            if (i === index) bg = "var(--fg)";
            return (
              <div key={q.id} style={{
                width: 22, height: 4, borderRadius: 2, background: bg,
                opacity: i === index ? 1 : i < index ? 0.8 : 0.35,
                transition: "background .3s",
              }} />
            );
          })}
        </div>

        {/* question card */}
        <div key={`q-${index}`} style={{
          background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8,
          boxShadow: "0 28px 56px -30px var(--shadow-heavy)", overflow: "hidden",
          animation: "riseIn .35s cubic-bezier(.2,.7,.2,1) both",
        }}>
          <div style={{ height: 3, background: "repeating-linear-gradient(90deg, var(--fg) 0 12px, transparent 12px 20px)", opacity: 0.7 }} />
          <div style={{ padding: "32px 40px 36px" }}>

            {/* meta */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, ...mono, fontSize: 9.5, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 24 }}>
              <TierDot tier={current.tier} />
              <span>{shortId}</span>
              <span style={{ color: "var(--border-line)" }}>·</span>
              <span>{current.topic}</span>
            </div>

            {/* question */}
            <div style={{ ...mono, fontSize: 9.5, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 12 }}>
              Question
            </div>
            <div style={{ ...display, fontSize: 36, fontWeight: 600, lineHeight: 1.22, color: "var(--fg)", marginBottom: 30 }}>
              <AnswerText text={current.question} />
            </div>

            {/* notes area */}
            <div style={{ ...mono, fontSize: 9.5, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 10 }}>
              Your notes (optional)
            </div>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Jot down your answer before revealing..."
              rows={3}
              style={{
                width: "100%", background: "var(--surface-inset)",
                border: "1px solid var(--border)", borderRadius: 4,
                padding: "12px 14px", resize: "vertical",
                ...mono, fontSize: 13, color: "var(--text)", lineHeight: 1.6,
                outline: "none", boxSizing: "border-box",
              }}
            />

            {/* reveal button or answer */}
            {!revealed ? (
              <button
                onClick={() => setRevealed(true)}
                style={{
                  marginTop: 20, padding: "14px 28px",
                  background: "var(--fg)", color: "var(--bg)",
                  border: "none", borderRadius: 3, cursor: "pointer",
                  ...mono, fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase",
                  display: "flex", alignItems: "center", gap: 10,
                }}
              >
                Reveal Answer
                <span style={{ ...mono, fontSize: 9.5, opacity: 0.6 }}>(Space)</span>
              </button>
            ) : (
              <div style={{ marginTop: 20, animation: "fadeIn .4s ease both" }}>
                <div style={{ ...mono, fontSize: 9.5, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 12 }}>
                  Answer
                </div>
                <div style={{ background: "var(--surface-answer)", borderRadius: 4, padding: "18px 20px", ...serif, fontSize: 15, lineHeight: 1.72, color: "var(--text-2)", marginBottom: 20 }}>
                  <AnswerText text={current.answer} />
                  {current.quickAnswer && (
                    <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--border-sub)", ...mono, fontSize: 12, color: "var(--text-3)" }}>
                      <span style={{ fontSize: 9.5, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-4)" }}>Quick answer: </span>
                      {current.quickAnswer}
                    </div>
                  )}
                </div>

                {/* self-grade */}
                <div style={{ ...mono, fontSize: 9.5, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 12 }}>
                  Honestly — did you know it?
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button onClick={() => grade(true)} style={{
                    flex: 1, padding: "14px 0",
                    background: "var(--fg)", color: "var(--bg)",
                    border: "1px solid var(--fg)", borderRadius: 3, cursor: "pointer",
                    ...mono, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                  }}>
                    ✓ Got it
                    <span style={{ opacity: 0.5, fontSize: 9.5 }}>(Y)</span>
                  </button>
                  <button onClick={() => grade(false)} style={{
                    flex: 1, padding: "14px 0",
                    background: "transparent", color: "var(--text-2)",
                    border: "1px solid var(--border-heavy)", borderRadius: 3, cursor: "pointer",
                    ...mono, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                  }}>
                    ✗ Missed it
                    <span style={{ opacity: 0.5, fontSize: 9.5 }}>(N)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* keyboard hints */}
        <div style={{ marginTop: 16, ...mono, fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-4)", display: "flex", gap: 20 }}>
          <span><span style={{ color: "var(--text-3)" }}>Space</span> reveal</span>
          <span><span style={{ color: "var(--text-3)" }}>Y/N</span> grade after reveal</span>
        </div>
      </div>
    </div>
  );

  // ── DONE PHASE ────────────────────────────────────────────────────────────
  const total = session.length;
  const pct = total > 0 ? Math.round((gotCount / total) * 100) : 0;

  return (
    <div style={pageBase}>
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "0 28px 80px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "26px 0 0" }}>
          <div style={{ ...mono, fontSize: 10.5, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-4)" }}>
            <Link href={`/file/${track}`} style={{ textDecoration: "none", color: "var(--text-2)" }}>← Back to {label}</Link>
          </div>
          <ThemeToggle />
        </div>

        <div style={{ marginTop: 56, animation: "riseIn .5s cubic-bezier(.2,.7,.2,1) both" }}>
          <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden", boxShadow: "0 24px 50px -28px var(--shadow-heavy)" }}>
            <div style={{ height: 3, background: "repeating-linear-gradient(90deg, var(--fg) 0 12px, transparent 12px 20px)", opacity: 0.85 }} />
            <div style={{ padding: "44px 48px" }}>
              <div style={{ ...mono, fontSize: 10.5, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 12 }}>
                Session complete · {fmt(elapsed)}
              </div>
              <h2 style={{ ...display, fontWeight: 600, fontSize: 60, margin: "0 0 6px", color: "var(--fg)", lineHeight: 1 }}>
                {pct}%
              </h2>
              <div style={{ ...mono, fontSize: 11, color: "var(--text-3)", marginBottom: 36 }}>
                {gotCount} correct out of {total} questions
              </div>

              {/* score bar */}
              <div style={{ height: 8, background: "var(--border-sub)", borderRadius: 4, overflow: "hidden", marginBottom: 36 }}>
                <div style={{ height: "100%", width: `${pct}%`, background: "var(--fg)", borderRadius: 4, transition: "width 1s cubic-bezier(.2,.7,.2,1)" }} />
              </div>

              {/* per-question results */}
              <div style={{ ...mono, fontSize: 9.5, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 14 }}>
                Results
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 36 }}>
                {session.map((q, i) => {
                  const got = grades.get(q.id);
                  const sid = q.id.replace(/^(JS|R)/, m => m === "R" ? "R·" : "JS·");
                  return (
                    <div key={q.id} style={{
                      display: "flex", alignItems: "center", gap: 14, padding: "12px 16px",
                      background: "var(--surface-inset)", borderRadius: 3,
                      border: "1px solid var(--border-sub)",
                    }}>
                      <span style={{ ...mono, fontSize: 10, color: got ? "var(--fg)" : "var(--text-4)", fontWeight: got ? 500 : 400 }}>
                        {got ? "✓" : "✗"}
                      </span>
                      <span style={{ ...mono, fontSize: 9.5, color: "var(--text-4)", width: 46, flexShrink: 0 }}>{sid}</span>
                      <span style={{ ...serif, fontSize: 14, color: "var(--text-2)", flex: 1, lineHeight: 1.4 }}>{q.question}</span>
                    </div>
                  );
                })}
              </div>

              {/* actions */}
              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={() => { setPhase("setup"); }} style={{
                  padding: "14px 24px", background: "var(--fg)", color: "var(--bg)",
                  border: "none", borderRadius: 3, cursor: "pointer",
                  ...mono, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase",
                }}>
                  New Session →
                </button>
                <Link href={`/file/${track}`} style={{
                  padding: "14px 24px", background: "transparent", color: "var(--text-2)",
                  border: "1px solid var(--border-heavy)", borderRadius: 3,
                  ...mono, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase",
                  textDecoration: "none", display: "inline-block",
                }}>
                  Back to Q&A Bank
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
