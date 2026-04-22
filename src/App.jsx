import { useState } from "react";
import ParseTab   from "./components/ParseTab.jsx";
import GrammarTab from "./components/GrammarTab.jsx";
import EvalTab    from "./components/EvalTab.jsx";

const TABS = [
  { id: "parse",   label: "🌳  Parse" },
  { id: "grammar", label: "📖  Grammar" },
  { id: "eval",    label: "📊  Evaluate" },
];

export default function App() {
  const [tab, setTab] = useState("parse");

  return (
    <div style={{
      minHeight: "100vh", background: "#07070f",
      color: "#e2e8f0", fontFamily: "'IBM Plex Sans', sans-serif",
    }}>
      {/* Header */}
      <header style={{
        borderBottom: "1px solid #13132b",
        padding: "0 32px",
        background: "rgba(7,7,15,0.9)",
        backdropFilter: "blur(12px)",
        position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ maxWidth: 960, margin: "0 auto", display: "flex", alignItems: "center", gap: 24, height: 64 }}>
          {/* Brand */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{
              fontSize: 18, fontWeight: 800, letterSpacing: -0.5,
              background: "linear-gradient(135deg,#6C3FC5,#3A86FF)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>
              नेपाली Parser
            </span>
            <span style={{ fontSize: 10, color: "#475569", letterSpacing: 1, marginTop: -2 }}>
              CYK · CFG · PARSE TREE
            </span>
          </div>

          <div style={{ flex: 1 }} />

          {/* Tabs */}
          <nav style={{ display: "flex", gap: 4 }}>
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                style={{
                  padding: "8px 18px", borderRadius: 8, border: "none",
                  background: tab === t.id ? "rgba(108,63,197,0.2)" : "transparent",
                  color: tab === t.id ? "#c4b5fd" : "#64748b",
                  fontWeight: tab === t.id ? 700 : 400,
                  fontSize: 13, cursor: "pointer",
                  borderBottom: tab === t.id ? "2px solid #6C3FC5" : "2px solid transparent",
                  transition: "all 0.15s",
                }}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Hero band */}
      {tab === "parse" && (
        <div style={{
          background: "linear-gradient(135deg, rgba(108,63,197,0.08) 0%, rgba(58,134,255,0.06) 100%)",
          borderBottom: "1px solid #13132b", padding: "24px 32px",
        }}>
          <div style={{ maxWidth: 960, margin: "0 auto" }}>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, letterSpacing: -0.5 }}>
              Nepali Language Parser
            </h1>
            <p style={{ margin: "8px 0 0", color: "#64748b", fontSize: 14, maxWidth: 600 }}>
              Phrase-structure grammar with CYK algorithm. Enter any Nepali sentence to generate
              an interactive parse tree. SOV word order · postpositional · agglutinative.
            </p>
          </div>
        </div>
      )}

      {/* Content */}
      <main style={{ maxWidth: 960, margin: "0 auto", padding: "32px 32px 80px" }}>
        {tab === "parse"   && <ParseTab />}
        {tab === "grammar" && <GrammarTab />}
        {tab === "eval"    && <EvalTab />}
      </main>

      {/* Footer */}
      <footer style={{
        textAlign: "center", padding: "20px", color: "#1e2d3d",
        fontSize: 12, borderTop: "1px solid #0d0d1a",
      }}>
        Nepali CYK Parser · Context-Free Grammar · Parse Tree Visualiser
      </footer>
    </div>
  );
}
