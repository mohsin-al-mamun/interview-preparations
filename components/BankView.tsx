"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import type { Question } from "@/data/questions/types";
import { ThemeToggle } from "@/components/ThemeToggle";

type Track = "js" | "react" | "typescript" | "html" | "css" | "browser" | "node" | "docker";
type Tier = "surface" | "midground" | "bedrock";
type Status = "all" | "declassified" | "unverified";

const mono: React.CSSProperties = { fontFamily: "var(--font-mono), monospace" };
const serif: React.CSSProperties = { fontFamily: "var(--font-spectral), serif" };
const display: React.CSSProperties = { fontFamily: "var(--font-cormorant), serif" };

// ── Answer renderer ──────────────────────────────────────────────────────────

function AnswerText({ text }: { text: string }) {
  const codeStyle: React.CSSProperties = {
    ...mono, fontSize: "0.85em", background: "var(--code-bg)",
    color: "var(--fg)", padding: "1px 5px", borderRadius: 3,
  };
  const preStyle: React.CSSProperties = {
    background: "var(--pre-bg)", borderRadius: 4,
    padding: "12px 16px", overflowX: "auto", margin: "12px 0",
    ...mono, fontSize: 13, lineHeight: 1.6, color: "var(--text)",
  };

  const blockParts = text.split(/(```[\s\S]*?```)/g);

  return (
    <>
      {blockParts.map((part, i) => {
        if (part.startsWith("```")) {
          const code = part.replace(/^```\w*\n?/, "").replace(/\n?```$/, "");
          return <pre key={i} style={preStyle}><code>{code}</code></pre>;
        }
        const inlineParts = part.split(/(`[^`]+`)/g);
        return (
          <span key={i}>
            {inlineParts.map((p, j) =>
              p.startsWith("`") && p.endsWith("`") && p.length > 2
                ? <code key={j} style={codeStyle}>{p.slice(1, -1)}</code>
                : p
            )}
          </span>
        );
      })}
    </>
  );
}

// ── Tier dot ─────────────────────────────────────────────────────────────────

function TierDot({ tier, size = 9 }: { tier: Tier; size?: number }) {
  if (tier === "surface") return (
    <span style={{ width: size, height: size, flexShrink: 0, border: "1.5px solid var(--text-2)", borderRadius: "50%", display: "inline-block" }} />
  );
  if (tier === "midground") return (
    <span style={{ width: size, height: size, flexShrink: 0, border: "1.5px solid var(--text-2)", borderRadius: "50%", background: "linear-gradient(90deg, var(--text-2) 50%, transparent 50%)", display: "inline-block" }} />
  );
  return (
    <span style={{ width: size, height: size, flexShrink: 0, background: "var(--text-2)", display: "inline-block" }} />
  );
}

// ── Single question row ───────────────────────────────────────────────────────

function QuestionRow({
  q, isDeclassified, isOpen, onToggleOpen, onToggleDeclassified,
}: {
  q: Question;
  isDeclassified: boolean;
  isOpen: boolean;
  onToggleOpen: () => void;
  onToggleDeclassified: () => void;
}) {
  const shortId = q.id.replace(/^(JS|R)/, (m) => m === "R" ? "R·" : "JS·");

  return (
    <div style={{
      border: "1px solid var(--border-med)", borderRadius: 3, background: "var(--surface-sub)",
      marginBottom: 8, overflow: "hidden",
      transition: "border-color .18s, box-shadow .2s",
    }}>
      {/* header row */}
      <div
        onClick={onToggleOpen}
        style={{
          display: "flex", alignItems: "center", gap: 14, padding: "15px 18px",
          cursor: "pointer", transition: "background .15s",
        }}
      >
        <TierDot tier={q.tier} />
        <span style={{ ...mono, fontSize: 10, color: "var(--text-4)", flexShrink: 0, width: 52, letterSpacing: "0.04em" }}>
          {shortId}
        </span>
        <span style={{ flex: 1, ...serif, fontWeight: 500, fontSize: 15, color: "var(--text)" }}>
          <AnswerText text={q.question} />
        </span>

        {/* status badge — click to toggle */}
        <span
          onClick={(e) => { e.stopPropagation(); onToggleDeclassified(); }}
          title={isDeclassified ? "Mark as unverified" : "Mark as declassified"}
          style={{
            flexShrink: 0, display: "flex", alignItems: "center", gap: 7,
            ...mono, fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase",
            color: isDeclassified ? "var(--fg)" : "var(--text-4)", fontWeight: isDeclassified ? 500 : 400,
            cursor: "pointer", padding: "4px 8px", borderRadius: 2,
            transition: "background .15s",
            userSelect: "none",
          }}
        >
          {isDeclassified
            ? <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--fg)", display: "inline-block" }} />
            : <span style={{ width: 7, height: 7, borderRadius: "50%", border: "1.5px solid var(--text-4)", display: "inline-block" }} />
          }
          {isDeclassified ? "Declassified" : "Unverified"}
        </span>

        {/* chevron */}
        <span style={{
          flexShrink: 0, color: "var(--text-4)", fontSize: 11, width: 14, textAlign: "center",
          transform: isOpen ? "rotate(90deg)" : "rotate(0deg)",
          transition: "transform .25s", display: "inline-block",
        }}>
          ▸
        </span>
      </div>

      {/* expanded answer */}
      {isOpen && (
        <div style={{ padding: "6px 22px 24px 46px", borderTop: "1px solid var(--border-sub)", animation: "fadeIn .3s ease both" }}>

          {/* quick answer callout */}
          {q.quickAnswer && (
            <div style={{ margin: "16px 0 0", padding: "11px 16px", background: "var(--code-bg)", borderLeft: "3px solid var(--fg)", borderRadius: "0 3px 3px 0" }}>
              <div style={{ ...mono, fontSize: 9, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 5 }}>Quick Answer</div>
              <div style={{ ...serif, fontSize: 13.5, lineHeight: 1.6, color: "var(--fg)", fontWeight: 500 }}>
                <AnswerText text={q.quickAnswer} />
              </div>
            </div>
          )}

          {/* full answer */}
          <div style={{ ...mono, fontSize: 9.5, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--text-4)", margin: "18px 0 10px" }}>
            Answer
          </div>
          <div style={{ ...serif, fontSize: 14.5, lineHeight: 1.72, color: "var(--text-2)" }}>
            <AnswerText text={q.answer} />
          </div>

          {/* example */}
          {q.example && (
            <>
              <div style={{ ...mono, fontSize: 9.5, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--text-4)", margin: "18px 0 8px" }}>
                Example
              </div>
              <pre style={{ background: "var(--pre-bg)", borderRadius: 4, padding: "12px 16px", overflowX: "auto", margin: 0, fontFamily: "var(--font-mono), monospace", fontSize: 12.5, lineHeight: 1.65, color: "var(--text)" }}>
                <code>{q.example}</code>
              </pre>
            </>
          )}

          {/* output */}
          {q.output && (
            <>
              <div style={{ ...mono, fontSize: 9.5, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--text-4)", margin: "14px 0 8px" }}>
                Output
              </div>
              <pre style={{ background: "var(--pre-bg)", borderRadius: 4, padding: "12px 16px", overflowX: "auto", margin: 0, fontFamily: "var(--font-mono), monospace", fontSize: 12.5, lineHeight: 1.65, color: "var(--text-2)" }}>
                <code>{q.output}</code>
              </pre>
            </>
          )}

          {/* explanation */}
          {q.explanation && (
            <>
              <div style={{ ...mono, fontSize: 9.5, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--text-4)", margin: "18px 0 8px" }}>
                Why it works
              </div>
              <div style={{ ...serif, fontSize: 14, lineHeight: 1.72, color: "var(--text-2)" }}>
                <AnswerText text={q.explanation} />
              </div>
            </>
          )}

          {/* pitfall */}
          {q.pitfall && (
            <div style={{ margin: "16px 0 0", padding: "11px 16px", background: "var(--pre-bg)", borderLeft: "3px solid var(--text-3)", borderRadius: "0 3px 3px 0" }}>
              <div style={{ ...mono, fontSize: 9, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--text-3)", marginBottom: 5 }}>⚠ Pitfall</div>
              <div style={{ ...serif, fontSize: 13.5, lineHeight: 1.6, color: "var(--text-2)" }}>
                <AnswerText text={q.pitfall} />
              </div>
            </div>
          )}

          {/* interviewer expectations */}
          {q.interviewerExpectation && (
            <>
              <div style={{ ...mono, fontSize: 9.5, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--text-4)", margin: "18px 0 10px" }}>
                Interviewer Expects
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {(["junior", "mid", "senior"] as const).map(level => (
                  q.interviewerExpectation![level] ? (
                    <div key={level} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                      <span style={{ ...mono, fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-4)", flexShrink: 0, paddingTop: 2, width: 40 }}>{level}</span>
                      <span style={{ ...serif, fontSize: 13.5, lineHeight: 1.6, color: "var(--text-2)" }}>
                        <AnswerText text={q.interviewerExpectation![level]!} />
                      </span>
                    </div>
                  ) : null
                ))}
              </div>
            </>
          )}

          {/* metadata row */}
          {(q.estimatedTime || q.interviewFrequency) && (
            <div style={{ display: "flex", gap: 20, marginTop: 16, alignItems: "center" }}>
              {q.estimatedTime && (
                <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
                  <span style={{ ...mono, fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-4)" }}>Time</span>
                  <span style={{ ...mono, fontSize: 11, color: "var(--text-3)" }}>{q.estimatedTime}</span>
                </div>
              )}
              {q.interviewFrequency && (
                <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
                  <span style={{ ...mono, fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-4)" }}>Frequency</span>
                  <span style={{ ...mono, fontSize: 11, color: "var(--text-3)" }}>{q.interviewFrequency}</span>
                </div>
              )}
            </div>
          )}

          {/* tags */}
          {q.tags && q.tags.length > 0 && (
            <div style={{ display: "flex", gap: 7, marginTop: 16, flexWrap: "wrap" }}>
              {q.tags.map(tag => (
                <span key={tag} style={{
                  ...mono, fontSize: 9.5, letterSpacing: "0.08em", textTransform: "uppercase",
                  color: "var(--text-3)", border: "1px solid var(--border)", borderRadius: 2, padding: "3px 9px",
                }}>
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* follow-up */}
          {q.followUp && q.followUp.length > 0 && (
            <div style={{ marginTop: 12, ...mono, fontSize: 9.5, color: "var(--text-4)" }}>
              <span style={{ letterSpacing: "0.1em", textTransform: "uppercase" }}>Follow-up: </span>
              {q.followUp.join(" · ")}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Filter pill / chip helpers ────────────────────────────────────────────────

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <div
      onClick={onClick}
      style={{
        display: "inline-flex", alignItems: "center", gap: 9,
        padding: "8px 14px",
        border: `1px solid ${active ? "var(--border-active)" : "var(--border)"}`,
        background: active ? "var(--surface-active)" : "transparent",
        borderRadius: 2,
        ...mono, fontSize: 10.5, letterSpacing: "0.12em", textTransform: "uppercase",
        color: active ? "var(--text)" : "var(--text-4)",
        cursor: "pointer", transition: "all .16s", userSelect: "none",
      }}
    >
      {children}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <div
      onClick={onClick}
      style={{
        ...mono, fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase",
        color: active ? "var(--text)" : "var(--text-4)",
        border: `1px solid ${active ? "var(--border-active)" : "var(--border)"}`,
        background: active ? "var(--surface-active)" : "transparent",
        borderRadius: 2, padding: "7px 13px", cursor: "pointer",
        transition: "all .16s", userSelect: "none",
      }}
    >
      {children}
    </div>
  );
}

// ── Main BankView ─────────────────────────────────────────────────────────────

export function BankView({ track, questions, label, fileNo }: {
  track: Track;
  questions: Question[];
  label: string;
  fileNo: string;
}) {
  const [declassified, setDeclassified] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [tierOn, setTierOn] = useState<Record<Tier, boolean>>({ surface: true, midground: true, bedrock: true });
  const [status, setStatus] = useState<Status>("all");
  const [query, setQuery] = useState("");

  const storageKey = `dossier-dc-${track}`;

  // hydrate from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setDeclassified(new Set(JSON.parse(raw) as string[]));
    } catch { /* ignore */ }
  }, [storageKey]);

  const toggleDeclassified = useCallback((id: string) => {
    setDeclassified(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      try { localStorage.setItem(storageKey, JSON.stringify([...next])); } catch { /* ignore */ }
      return next;
    });
  }, [storageKey]);

  const toggleOpen = useCallback((id: string) => {
    setOpen(prev => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const toggleTier = useCallback((t: Tier) => {
    setTierOn(prev => ({ ...prev, [t]: !prev[t] }));
  }, []);

  // ordered unique topics
  const topics = useMemo(() => [...new Set(questions.map(q => q.topic))], [questions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return questions.filter(entry => {
      if (!tierOn[entry.tier]) return false;
      const dc = declassified.has(entry.id);
      if (status === "declassified" && !dc) return false;
      if (status === "unverified" && dc) return false;
      if (q && !entry.question.toLowerCase().includes(q) && !entry.topic.toLowerCase().includes(q) && !(entry.tags ?? []).some(t => t.includes(q))) return false;
      return true;
    });
  }, [questions, tierOn, status, query, declassified]);

  const grouped = useMemo(() =>
    topics
      .map(topic => ({ topic, entries: filtered.filter(q => q.topic === topic) }))
      .filter(g => g.entries.length > 0),
    [topics, filtered]
  );

  const dcCount = declassified.size;
  const total = questions.length;
  const pct = total > 0 ? (dcCount / total) * 100 : 0;

  const pageStyle: React.CSSProperties = {
    minHeight: "100vh",
    background: "var(--bg)",
    backgroundImage:
      "radial-gradient(1200px 680px at 50% -10%, var(--page-radial-1), transparent 60%), repeating-linear-gradient(0deg, var(--grid-line) 0 1px, transparent 1px 4px)",
    color: "var(--text)",
    ...serif,
    paddingBottom: 64,
  };

  return (
    <div style={pageStyle}>
      <div style={{ maxWidth: 1140, margin: "0 auto", padding: "0 28px" }}>

        {/* header card */}
        <div style={{ marginTop: 30, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, boxShadow: `0 34px 70px -40px var(--shadow-bank)`, overflow: "hidden", animation: "riseIn .6s cubic-bezier(.2,.7,.2,1) both" }}>
          <div style={{ height: 4, background: "repeating-linear-gradient(90deg, var(--fg) 0 18px, transparent 18px 30px)", opacity: 0.85 }} />
          <div style={{ padding: "32px 48px 30px" }}>
            {/* breadcrumb */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div style={{ ...mono, fontSize: 10.5, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-4)" }}>
                <Link href="/" style={{ textDecoration: "none", color: "var(--text-2)", borderBottom: "1px solid transparent", transition: "color .18s" }}>
                  ← All Files
                </Link>
                {" "}&nbsp;/&nbsp; {label} &nbsp;/&nbsp; Q&amp;A Bank
              </div>
              <ThemeToggle />
            </div>

            {/* title row */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 18, marginBottom: 24 }}>
              <div>
                <h1 style={{ ...display, fontWeight: 600, fontSize: 46, margin: "0 0 6px", color: "var(--fg)" }}>{label}</h1>
                <div style={{ ...mono, fontSize: 11, color: "var(--text-4)" }}>
                  File {fileNo} · <b style={{ color: "var(--fg)", fontWeight: 500 }}>{total}</b> entries
                </div>
              </div>
              {/* mode switcher */}
              <div style={{ display: "flex", gap: 8 }}>
                {([
                  { label: "▤ Q&A Bank", href: `/file/${track}` },
                  { label: "▭ Flashcards", href: `/file/${track}/flashcard` },
                  { label: "● Mock Interview", href: `/file/${track}/mock` },
                ] as const).map(({ label: mLabel, href }, i) => (
                  <Link key={mLabel} href={href} style={{
                    textDecoration: "none",
                    padding: "9px 16px",
                    background: i === 0 ? "var(--fg)" : "transparent",
                    color: i === 0 ? "var(--bg)" : "var(--text-2)",
                    border: `1px solid ${i === 0 ? "var(--fg)" : "var(--border-heavy)"}`,
                    borderRadius: 2,
                    ...mono, fontSize: 10.5, letterSpacing: "0.08em", textTransform: "uppercase",
                    display: "flex", alignItems: "center", gap: 7,
                  }}>
                    {mLabel}
                  </Link>
                ))}
              </div>
            </div>

            {/* progress row */}
            <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 9 }}>
                <span style={{ ...display, fontWeight: 600, fontSize: 32, color: "var(--fg)" }}>{dcCount}</span>
                <span style={{ ...mono, fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-4)" }}>declassified</span>
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 9 }}>
                <span style={{ ...display, fontWeight: 600, fontSize: 32, color: "var(--fg)" }}>{total}</span>
                <span style={{ ...mono, fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-4)" }}>total</span>
              </div>
              <div style={{ flex: 1, maxWidth: 240, height: 5, background: "var(--border-sub)", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${pct}%`, background: "var(--fg)", borderRadius: 3, transition: "width .4s ease" }} />
              </div>
            </div>
          </div>
        </div>

        {/* filter bar + question list */}
        <div style={{ padding: "0 6px" }}>
          {/* filters */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", padding: "18px 0", borderTop: "1px solid var(--border-med)", borderBottom: "1px solid var(--border-med)", marginTop: 26 }}>
            {/* tier pills */}
            <div style={{ display: "flex", gap: 6 }}>
              {(["surface", "midground", "bedrock"] as Tier[]).map(t => (
                <Pill key={t} active={tierOn[t]} onClick={() => toggleTier(t)}>
                  <TierDot tier={t} size={9} />
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Pill>
              ))}
            </div>
            {/* status chips */}
            <div style={{ display: "flex", gap: 6 }}>
              {(["all", "declassified", "unverified"] as Status[]).map(s => (
                <Chip key={s} active={status === s} onClick={() => setStatus(s)}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </Chip>
              ))}
            </div>
            <div style={{ flex: 1 }} />
            {/* search */}
            <div style={{
              display: "flex", alignItems: "center", gap: 9,
              border: "1px solid var(--border-heavy)", borderRadius: 3,
              padding: "8px 13px", minWidth: 230, background: "var(--surface-sub)",
            }}>
              <span style={{ color: "var(--text-4)", fontSize: 13 }}>⌕</span>
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search the file…"
                style={{
                  background: "none", border: "none", outline: "none", width: "100%",
                  ...mono, fontSize: 12, color: "var(--text)",
                }}
              />
            </div>
          </div>

          {/* grouped questions */}
          <div style={{ padding: "24px 0 56px" }}>
            {grouped.length === 0 && (
              <div style={{ padding: "48px 0", textAlign: "center", ...mono, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-4)" }}>
                No entries match the current filters
              </div>
            )}
            {grouped.map(({ topic, entries }) => (
              <div key={topic} style={{ marginBottom: 6 }}>
                {/* topic header */}
                <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 4px 12px" }}>
                  <span style={{ ...mono, fontSize: 10.5, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--text-3)" }}>{topic}</span>
                  <span style={{ flex: 1, height: 1, background: "var(--border-line)" }} />
                  <span style={{ ...mono, fontSize: 10, color: "var(--text-4)" }}>
                    {entries.length} {entries.length === 1 ? "entry" : "entries"}
                  </span>
                </div>
                {/* entries */}
                {entries.map(q => (
                  <QuestionRow
                    key={q.id}
                    q={q}
                    isDeclassified={declassified.has(q.id)}
                    isOpen={!!open[q.id]}
                    onToggleOpen={() => toggleOpen(q.id)}
                    onToggleDeclassified={() => toggleDeclassified(q.id)}
                  />
                ))}
              </div>
            ))}
          </div>

          {/* footer */}
          <div style={{ padding: "30px 0 10px", borderTop: "1px solid var(--border-heavy)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ ...mono, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-4)" }}>
              Showing {filtered.length} of {total} entries
            </div>
            <div style={{ ...mono, fontSize: 11, color: "var(--text-4)" }}>
              the dossier — {track} file
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
