import Link from "next/link";
import { DemoCard } from "@/components/DemoCard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { jsQuestions } from "@/data/questions/js";
import { reactQuestions } from "@/data/questions/react";
import { typescriptQuestions } from "@/data/questions/typescript";
import { htmlQuestions } from "@/data/questions/html";
import { cssQuestions } from "@/data/questions/css";
import { browserQuestions } from "@/data/questions/browser";
import { nodeQuestions } from "@/data/questions/node";
import { dockerQuestions } from "@/data/questions/docker";

const mono: React.CSSProperties = { fontFamily: "var(--font-mono), monospace" };
const serif: React.CSSProperties = { fontFamily: "var(--font-spectral), serif" };
const display: React.CSSProperties = { fontFamily: "var(--font-cormorant), serif" };

const pageStyle: React.CSSProperties = {
  minHeight: "100vh",
  background: "var(--bg)",
  backgroundImage:
    "radial-gradient(1200px 680px at 50% -10%, var(--page-radial-1), transparent 60%), radial-gradient(900px 560px at 100% 112%, var(--page-radial-2), transparent 62%), repeating-linear-gradient(0deg, var(--grid-line) 0 1px, transparent 1px 4px)",
  color: "var(--text)",
  ...serif,
  paddingBottom: 64,
};

export default function Home() {
  const jsTotal = jsQuestions.length;
  const reactTotal = reactQuestions.length;
  const tsTotal = typescriptQuestions.length;
  const htmlTotal = htmlQuestions.length;
  const cssTotal = cssQuestions.length;
  const browserTotal = browserQuestions.length;
  const nodeTotal = nodeQuestions.length;
  const dockerTotal = dockerQuestions.length;

  return (
    <div style={pageStyle}>
      <div style={{ maxWidth: 1140, margin: "0 auto", padding: "0 28px" }}>

        {/* top bar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "26px 6px 0", animation: "fadeIn .6s ease both" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 11, ...mono, fontSize: 11, letterSpacing: "0.22em", textTransform: "uppercase", color: "var(--fg)" }}>
            <span style={{ width: 8, height: 8, background: "var(--fg)", display: "inline-block" }} />
            The Dossier
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <ThemeToggle />
            <div style={{ ...mono, fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-4)" }}>
              Confidential · Eyes Only
            </div>
          </div>
        </div>

        {/* tab strip */}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 5, padding: "24px 6px 0" }}>
          <Link href="/file/js" style={{
            textDecoration: "none",
            padding: "10px 20px 9px",
            background: "var(--surface)", border: "1px solid var(--border)", borderBottom: "none",
            borderRadius: "7px 7px 0 0", ...mono, fontSize: 10.5, letterSpacing: "0.14em",
            textTransform: "uppercase", color: "var(--fg)",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <span style={{ width: 6, height: 6, background: "var(--fg)", display: "inline-block" }} />
            JS File
          </Link>
          <Link href="/file/react" style={{
            textDecoration: "none",
            padding: "10px 20px 9px",
            background: "var(--surface-tab)", border: "1px solid var(--border-med)", borderBottom: "none",
            borderRadius: "7px 7px 0 0", ...mono, fontSize: 10.5, letterSpacing: "0.14em",
            textTransform: "uppercase", color: "var(--text-3)",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <span style={{ width: 6, height: 6, border: "1px solid var(--text-3)", borderRadius: "50%", display: "inline-block" }} />
            React File
          </Link>
          <Link href="/file/typescript" style={{
            textDecoration: "none",
            padding: "10px 20px 9px",
            background: "var(--surface-tab)", border: "1px solid var(--border-med)", borderBottom: "none",
            borderRadius: "7px 7px 0 0", ...mono, fontSize: 10.5, letterSpacing: "0.14em",
            textTransform: "uppercase", color: "var(--text-3)",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <span style={{ width: 6, height: 6, border: "1px solid var(--text-3)", display: "inline-block" }} />
            TS File
          </Link>
          <Link href="/file/html" style={{
            textDecoration: "none",
            padding: "10px 20px 9px",
            background: "var(--surface-tab)", border: "1px solid var(--border-med)", borderBottom: "none",
            borderRadius: "7px 7px 0 0", ...mono, fontSize: 10.5, letterSpacing: "0.14em",
            textTransform: "uppercase", color: "var(--text-3)",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <span style={{ width: 6, height: 6, border: "1px solid var(--text-3)", borderRadius: "50%", display: "inline-block" }} />
            HTML File
          </Link>
          <Link href="/file/css" style={{
            textDecoration: "none",
            padding: "10px 20px 9px",
            background: "var(--surface-tab)", border: "1px solid var(--border-med)", borderBottom: "none",
            borderRadius: "7px 7px 0 0", ...mono, fontSize: 10.5, letterSpacing: "0.14em",
            textTransform: "uppercase", color: "var(--text-3)",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <span style={{ width: 6, height: 6, border: "1px solid var(--text-3)", borderRadius: "50%", display: "inline-block", transform: "rotate(45deg)" }} />
            CSS File
          </Link>
          <Link href="/file/browser" style={{
            textDecoration: "none",
            padding: "10px 20px 9px",
            background: "var(--surface-tab)", border: "1px solid var(--border-med)", borderBottom: "none",
            borderRadius: "7px 7px 0 0", ...mono, fontSize: 10.5, letterSpacing: "0.14em",
            textTransform: "uppercase", color: "var(--text-3)",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <span style={{ width: 6, height: 6, border: "1px solid var(--text-3)", borderRadius: "2px", display: "inline-block" }} />
            Browser File
          </Link>
          <Link href="/file/node" style={{
            textDecoration: "none",
            padding: "10px 20px 9px",
            background: "var(--surface-tab)", border: "1px solid var(--border-med)", borderBottom: "none",
            borderRadius: "7px 7px 0 0", ...mono, fontSize: 10.5, letterSpacing: "0.14em",
            textTransform: "uppercase", color: "var(--text-3)",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <span style={{ width: 6, height: 6, border: "1px solid var(--text-3)", borderRadius: "1px", display: "inline-block" }} />
            Node File
          </Link>
          <Link href="/file/docker" style={{
            textDecoration: "none",
            padding: "10px 20px 9px",
            background: "var(--surface-tab)", border: "1px solid var(--border-med)", borderBottom: "none",
            borderRadius: "7px 7px 0 0", ...mono, fontSize: 10.5, letterSpacing: "0.14em",
            textTransform: "uppercase", color: "var(--text-3)",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <span style={{ width: 6, height: 6, border: "1px solid var(--text-3)", borderRadius: "50%", display: "inline-block", borderStyle: "dashed" }} />
            Docker File
          </Link>
          <div style={{
            padding: "10px 18px 9px",
            background: "transparent", border: "1px dashed var(--border-xl)", borderBottom: "none",
            borderRadius: "7px 7px 0 0", ...mono, fontSize: 10.5, letterSpacing: "0.14em",
            textTransform: "uppercase", color: "var(--text-4)",
          }}>
            + Add Topic
          </div>
        </div>

        {/* hero card */}
        <div style={{
          position: "relative", background: "var(--surface)",
          border: "1px solid var(--border)", borderRadius: "0 10px 10px 10px",
          boxShadow: `0 34px 70px -38px var(--shadow-heavy)`, overflow: "hidden",
          animation: "riseIn .7s cubic-bezier(.2,.7,.2,1) both",
        }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "repeating-linear-gradient(90deg, var(--fg) 0 18px, transparent 18px 30px)", opacity: 0.85 }} />
          <div style={{ padding: "64px 60px 66px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.08fr 0.92fr", gap: 54, alignItems: "center" }}>

              {/* left: copy */}
              <div>
                <div style={{ ...mono, fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--text-3)", display: "flex", alignItems: "center", gap: 10, marginBottom: 26, animation: "fadeUp .6s ease .05s both" }}>
                  <span style={{ width: 7, height: 7, background: "var(--fg)", borderRadius: "50%", display: "inline-block" }} />
                  Viva Prep <span style={{ color: "var(--border-line)" }}>/</span> File No. 002
                </div>
                <h1 style={{ animation: "fadeUp .7s ease .12s both", ...display, fontWeight: 600, fontSize: 88, lineHeight: 0.96, letterSpacing: "-0.008em", margin: "0 0 24px", color: "var(--fg)" }}>
                  The <em style={{ fontStyle: "italic", fontWeight: 700 }}>Dossier</em>.
                </h1>
                <p style={{ animation: "fadeUp .7s ease .2s both", ...serif, fontSize: 17, lineHeight: 1.72, color: "var(--text-2)", maxWidth: 444, margin: "0 0 34px" }}>
                  Every question you&apos;ll be asked, filed and ready. No fluff, no padding — open a file, declassify the answer, and find out if you actually knew it.
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: 24, animation: "fadeUp .7s ease .28s both" }}>
                  <Link href="/file/js" style={{
                    textDecoration: "none",
                    display: "inline-flex", alignItems: "center", gap: 10,
                    padding: "15px 26px", background: "var(--fg)", color: "var(--bg)",
                    ...mono, fontWeight: 500, fontSize: 12, letterSpacing: "0.1em",
                    textTransform: "uppercase", borderRadius: 3,
                    transition: "transform .18s cubic-bezier(.2,.7,.2,1), box-shadow .22s",
                  }}>
                    Open a file →
                  </Link>
                  <Link href="/file/js" style={{
                    textDecoration: "none",
                    ...serif, fontSize: 14, color: "var(--text-2)",
                    borderBottom: "1px solid var(--border-active)", paddingBottom: 2,
                    transition: "color .2s",
                  }}>
                    See how it works
                  </Link>
                </div>
              </div>

              {/* right: demo card */}
              <div style={{ animation: "fadeUp .8s cubic-bezier(.2,.7,.2,1) .22s both" }}>
                <DemoCard />
              </div>

            </div>
          </div>
        </div>

        {/* active files */}
        <div style={{ padding: "66px 6px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "1px solid var(--border-heavy)", paddingBottom: 18, marginBottom: 32 }}>
            <div>
              <div style={{ ...mono, fontSize: 10.5, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 8 }}>Active Files</div>
              <h2 style={{ ...display, fontWeight: 600, fontSize: 36, margin: 0, color: "var(--fg)" }}>Eight files open</h2>
            </div>
            <div style={{ ...mono, fontSize: 11, color: "var(--text-4)" }}>more filed under &ldquo;+ Add Topic&rdquo; later</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
            <FileCard
              href="/file/js"
              track="js"
              label="The JS File"
              fileNo="01"
              description="Closures, scope, this, prototypes, event loop, async patterns, coercion — the fundamentals every follow-up question stands on."
              total={jsTotal}
              animDelay=".1s"
            />
            <FileCard
              href="/file/react"
              track="react"
              label="The React File"
              fileNo="02"
              description="Hooks, reconciliation, render behavior, state patterns, performance — the questions that expose surface-level React knowledge fast."
              total={reactTotal}
              animDelay=".18s"
            />
            <FileCard
              href="/file/typescript"
              track="typescript"
              label="The TypeScript File"
              fileNo="03"
              description="Type system, generics, narrowing, utility types, mapped and conditional types — the layer that separates JS devs from TS devs in every interview."
              total={tsTotal}
              animDelay=".26s"
            />
            <FileCard
              href="/file/html"
              track="html"
              label="The HTML File"
              fileNo="04"
              description="Semantic markup, accessibility, forms, browser rendering, CORS, storage, performance — the foundational layer most candidates assume and never study."
              total={htmlTotal}
              animDelay=".34s"
            />
            <FileCard
              href="/file/css"
              track="css"
              label="The CSS File"
              fileNo="05"
              description="Box model, specificity, flexbox, grid, positioning, stacking contexts, animations, and modern CSS — the visual layer most devs know just well enough to struggle."
              total={cssTotal}
              animDelay=".42s"
            />
            <FileCard
              href="/file/browser"
              track="browser"
              label="The Browser File"
              fileNo="06"
              description="Event loop, HTTP, rendering pipeline, security, service workers, Web APIs, performance metrics — the runtime layer that ties everything together in a real interview."
              total={browserTotal}
              animDelay=".50s"
            />
            <FileCard
              href="/file/node"
              track="node"
              label="The Node.js File"
              fileNo="07"
              description="Event loop internals, streams, modules, cluster, Worker Threads, JWT auth, connection pooling, graceful shutdown — the server-side layer every backend role digs into."
              total={nodeTotal}
              animDelay=".58s"
            />
            <FileCard
              href="/file/docker"
              track="docker"
              label="The Docker File"
              fileNo="19"
              description="Images, containers, Dockerfile, volumes, networking, Compose, multi-stage builds, security, CI caching — containerization from first principles to production-ready."
              total={dockerTotal}
              animDelay=".66s"
            />
          </div>
        </div>

        {/* study modes */}
        <div style={{ padding: "62px 6px 0" }}>
          <div style={{ borderBottom: "1px solid var(--border-heavy)", paddingBottom: 18, marginBottom: 32 }}>
            <div style={{ ...mono, fontSize: 10.5, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-4)", marginBottom: 8 }}>Per File</div>
            <h2 style={{ ...display, fontWeight: 600, fontSize: 36, margin: 0, color: "var(--fg)" }}>Three ways to study each file</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18 }}>
            <ExhibitCard
              label="Exhibit A"
              num="01"
              icon="▤"
              title="Q&A Bank"
              description="The full case file. Browse every question with its complete written answer, organized and searchable — your reference copy."
              animDelay=".08s"
              href="/file/js"
            />
            <ExhibitCard
              label="Exhibit B"
              num="02"
              icon="▭"
              title="Flashcards"
              description="One redacted card at a time. You answer out loud first, then declassify to check yourself — built for quick, repeatable drilling."
              animDelay=".16s"
              comingSoon
            />
            <ExhibitCard
              label="Exhibit C"
              num="03"
              icon="●"
              title="Mock Interview"
              description="A timed, no-notes interrogation. Questions arrive one by one with no answer key in sight until the session closes."
              animDelay=".24s"
              comingSoon
            />
          </div>
        </div>

        {/* footer */}
        <div style={{ marginTop: 56, padding: "34px 6px 0", borderTop: "1px solid var(--border-heavy)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ ...mono, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-4)" }}>
            Status: <b style={{ color: "var(--fg)", fontWeight: 500 }}>case active</b>
          </div>
          <div style={{ ...mono, fontSize: 11, color: "var(--text-4)" }}>the dossier — interview prep</div>
        </div>

      </div>
    </div>
  );
}

function FileCard({
  href, track, label, fileNo, description, total, animDelay,
}: {
  href: string; track: "js" | "react" | "typescript" | "html" | "css" | "browser" | "node" | "docker"; label: string; fileNo: string;
  description: string; total: number; animDelay: string;
}) {
  const isJs = track === "js";
  const isTs = track === "typescript";
  const isHtml = track === "html";
  const isCss = track === "css";
  const isBrowser = track === "browser";
  const isNode = track === "node";
  const isDocker = track === "docker";

  return (
    <Link href={href} style={{
      textDecoration: "none",
      display: "block",
      background: "var(--surface-sub)", border: "1px solid var(--border)", borderRadius: 6,
      padding: 30, cursor: "pointer",
      transition: "border-color .22s, transform .22s cubic-bezier(.2,.7,.2,1), box-shadow .25s",
      animation: `fadeUp .6s ease ${animDelay} both`,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, ...mono, fontSize: 10.5, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-2)" }}>
          {isJs
            ? <span style={{ width: 7, height: 7, background: "var(--fg)", display: "inline-block" }} />
            : isTs
            ? <span style={{ width: 7, height: 7, background: "var(--fg)", display: "inline-block", transform: "rotate(45deg)" }} />
            : isHtml
            ? <span style={{ width: 7, height: 7, border: "1.5px solid var(--text-2)", display: "inline-block" }} />
            : isCss
            ? <span style={{ width: 7, height: 7, border: "1.5px solid var(--text-2)", display: "inline-block", transform: "rotate(45deg) scale(0.85)" }} />
            : isBrowser
            ? <span style={{ width: 7, height: 7, border: "1.5px solid var(--text-2)", borderRadius: "2px", display: "inline-block" }} />
            : isNode
            ? <span style={{ width: 7, height: 7, border: "1.5px solid var(--text-2)", display: "inline-block", clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" }} />
            : isDocker
            ? <span style={{ width: 7, height: 7, border: "1.5px solid var(--text-2)", borderRadius: "50%", borderStyle: "dashed", display: "inline-block" }} />
            : <span style={{ width: 7, height: 7, border: "1.5px solid var(--text-2)", borderRadius: "50%", display: "inline-block" }} />
          }
          {isJs ? "JavaScript" : isTs ? "TypeScript" : isHtml ? "HTML" : isCss ? "CSS" : isBrowser ? "Browser & Web" : isNode ? "Node.js" : isDocker ? "Docker" : "React"}
        </div>
        <div style={{ ...mono, fontSize: 10.5, color: "var(--text-4)" }}>File {fileNo}</div>
      </div>
      <h3 style={{ ...display, fontWeight: 600, fontSize: 28, margin: "0 0 10px", color: "var(--fg)" }}>{label}</h3>
      <p style={{ ...serif, fontSize: 14.5, lineHeight: 1.65, color: "var(--text-2)", margin: "0 0 22px" }}>{description}</p>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
        <div style={{ flex: 1, height: 5, background: "var(--border-sub)", borderRadius: 3, overflow: "hidden" }}>
          <div style={{ height: "100%", width: "0%", background: "var(--fg)", borderRadius: 3 }} />
        </div>
        <div style={{ ...mono, fontSize: 10.5, color: "var(--text-4)", whiteSpace: "nowrap" }}>0 / {total} declassified</div>
      </div>
      <div style={{ display: "flex", gap: 20, marginTop: 18, ...mono, fontSize: 11, color: "var(--text-4)" }}>
        <span><b style={{ color: "var(--text)", fontWeight: 500 }}>{total}</b> entries</span>
        <span><b style={{ color: "var(--text)", fontWeight: 500 }}>3</b> exhibits</span>
      </div>
    </Link>
  );
}

function ExhibitCard({
  label, num, icon, title, description, animDelay, href, comingSoon,
}: {
  label: string; num: string; icon: string; title: string;
  description: string; animDelay: string; href?: string; comingSoon?: boolean;
}) {
  const inner = (
    <div style={{
      background: "var(--surface-inset)", border: "1px solid var(--border-light)", borderRadius: 6, padding: 28,
      transition: "transform .22s cubic-bezier(.2,.7,.2,1), border-color .22s, background .22s",
      animation: `fadeUp .6s ease ${animDelay} both`,
      opacity: comingSoon ? 0.65 : 1,
      cursor: comingSoon ? "default" : "pointer",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ ...mono, fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--text-4)" }}>{label}</div>
        <div style={{ ...mono, fontSize: 18, color: "var(--border-line)", fontWeight: 500 }}>{num}</div>
      </div>
      <div style={{ width: 38, height: 38, borderRadius: 8, background: "var(--fg)", color: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, marginBottom: 16 }}>
        {icon}
      </div>
      <h4 style={{ ...display, fontWeight: 600, fontSize: 21, margin: "0 0 8px", color: "var(--fg)" }}>
        {title}
        {comingSoon && <span style={{ ...mono, fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-4)", marginLeft: 8, verticalAlign: "middle" }}>soon</span>}
      </h4>
      <p style={{ ...serif, fontSize: 13.5, lineHeight: 1.62, color: "var(--text-2)", margin: 0 }}>{description}</p>
    </div>
  );

  if (href && !comingSoon) {
    return <Link href={href} style={{ textDecoration: "none" }}>{inner}</Link>;
  }
  return inner;
}
