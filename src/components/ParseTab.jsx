import { useState } from "react";
import { parse } from "../parser/cykParser.js";
import TreeSVG from "./TreeSVG.jsx";

const SAMPLES = [
  { text: "रामले भात खायो।",  desc: "Ram ate rice (ergative)" },
  { text: "म घर जान्छ",       desc: "I go home" },
  { text: "सीता पढ्छ",        desc: "Sita reads" },
  { text: "राम पानी पिउँछ",   desc: "Ram drinks water" },
  { text: "यो राम्रो घर हो",  desc: "This is a good house" },
  { text: "हामी खाना खान्छ",  desc: "We eat food" },
  { text: "आमाले चिया पियो।", desc: "Mother drank tea" },
  { text: "केटाले किताब पढ्यो।", desc: "The boy read a book" },
];

export default function ParseTab() {
  const [input, setInput]     = useState("");
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);

  function runParse(text) {
    const t = text.trim();
    if (!t) return;
    setLoading(true);
    setTimeout(() => {
      setResult(parse(t));
      setLoading(false);
    }, 80);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Input row */}
      <div style={{ display: "flex", gap: 10 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && runParse(input)}
          placeholder="नेपाली वाक्य टाइप गर्नुस्... (e.g. म घर जान्छ)"
          style={{
            flex: 1, padding: "12px 16px", borderRadius: 10,
            border: "2px solid #2d2d4e", background: "#0d0d1a",
            color: "#e2e8f0", fontSize: 16,
            fontFamily: "'Noto Sans Devanagari', sans-serif",
            outline: "none",
          }}
        />
        <button
          onClick={() => runParse(input)}
          style={{
            padding: "12px 24px", borderRadius: 10, border: "none",
            background: "linear-gradient(135deg,#6C3FC5,#3A86FF)",
            color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer",
            letterSpacing: 0.5,
          }}
        >
          {loading ? "…" : "Parse →"}
        </button>
      </div>

      {/* Sample buttons */}
      <div>
        <div style={{ fontSize: 11, color: "#64748b", marginBottom: 8, letterSpacing: 1, textTransform: "uppercase" }}>
          Sample sentences
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {SAMPLES.map((s, i) => (
            <button
              key={i}
              onClick={() => { setInput(s.text); runParse(s.text); }}
              style={{
                padding: "6px 14px", borderRadius: 20, border: "1px solid #2d2d4e",
                background: "#13132b", color: "#94a3b8", fontSize: 13, cursor: "pointer",
                fontFamily: "'Noto Sans Devanagari', sans-serif",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => { e.target.style.borderColor = "#6C3FC5"; e.target.style.color = "#e2e8f0"; }}
              onMouseLeave={(e) => { e.target.style.borderColor = "#2d2d4e"; e.target.style.color = "#94a3b8"; }}
            >
              {s.text}
            </button>
          ))}
        </div>
      </div>

      {/* Result */}
      {result && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Status badge */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{
              padding: "6px 18px", borderRadius: 20, fontWeight: 700, fontSize: 13,
              background: result.success ? "rgba(6,214,160,0.15)" : "rgba(232,72,85,0.15)",
              color: result.success ? "#06D6A0" : "#E84855",
              border: `1px solid ${result.success ? "#06D6A0" : "#E84855"}`,
            }}>
              {result.success ? "✓ Parse Successful" : "✗ Parse Failed"}
            </span>
            <span style={{ color: "#64748b", fontSize: 13 }}>
              {result.tokens.length} token{result.tokens.length !== 1 ? "s" : ""}
            </span>
          </div>

          {/* Tokens */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: 11, color: "#475569", letterSpacing: 1, textTransform: "uppercase", marginRight: 4 }}>Tokens:</span>
            {result.tokens.map((t, i) => {
              // Detect if this token was split from agglutination (it's a postposition that wasn't in original whitespace-split)
              const isPost = ["मा","बाट","को","लाई","सँग","तिर","माथि","तल","अगाडि","पछाडि","लागि","ले","सँगै"].includes(t);
              return (
                <span key={i} style={{
                  padding: "4px 12px", borderRadius: 8,
                  background: isPost ? "rgba(255,209,102,0.12)" : "#1a1a35",
                  border: `1px solid ${isPost ? "rgba(255,209,102,0.4)" : "#2d2d4e"}`,
                  color: isPost ? "#FFD166" : "#c4b5fd", fontSize: 14,
                  fontFamily: "'Noto Sans Devanagari', sans-serif",
                  title: isPost ? "postposition (split from agglutinated form)" : undefined,
                }}>
                  {t}
                </span>
              );
            })}
          </div>

          {/* Tree */}
          {result.success && result.tree ? (
            <div style={{
              background: "#0a0a18", borderRadius: 14, padding: 20,
              border: "1px solid #1e1e3a", overflowX: "auto",
            }}>
              <div style={{ fontSize: 11, color: "#475569", marginBottom: 12, letterSpacing: 1, textTransform: "uppercase" }}>
                Parse Tree
              </div>
              <TreeSVG tree={result.tree} />
            </div>
          ) : !result.success ? (
            <div style={{
              background: "rgba(232,72,85,0.05)", borderRadius: 14, padding: 20,
              border: "1px solid rgba(232,72,85,0.2)", color: "#94a3b8", fontSize: 14,
            }}>
              <div style={{ marginBottom: 8, color: "#E84855", fontWeight: 600 }}>Unable to parse</div>
              <div>Possible reasons:</div>
              <ul style={{ marginTop: 8, paddingLeft: 20, lineHeight: 2 }}>
                <li>One or more words are not in the lexicon</li>
                <li>The sentence structure does not match known grammar rules</li>
                <li>Check the Grammar tab for supported words and patterns</li>
              </ul>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
