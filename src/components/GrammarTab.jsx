import { GRAMMAR_RULES } from "../data/grammarRules.js";
import { getColor } from "../utils/colors.js";

const phraseRules = GRAMMAR_RULES.filter((r) => r.type === "phrase");
const lexRules    = GRAMMAR_RULES.filter((r) => r.type === "lex");

// Group lexicon by POS tag
const lexGroups = {};
lexRules.forEach((r) => {
  if (!lexGroups[r.lhs]) lexGroups[r.lhs] = [];
  lexGroups[r.lhs].push({ form: r.rhs[0], gloss: r.gloss });
});

const POS_ORDER = ["N","PRON","V","AUX","COP","ADJ","ADV","DET","POST","CONJ","PART","NEG","NUM"];

function Tag({ label }) {
  const { bg, text } = getColor(label);
  return (
    <span style={{
      display: "inline-block", padding: "2px 10px", borderRadius: 12,
      background: bg, color: text, fontWeight: 700, fontSize: 11,
      letterSpacing: 0.5,
    }}>
      {label}
    </span>
  );
}

function Arrow() {
  return <span style={{ color: "#475569", margin: "0 6px" }}>→</span>;
}

export default function GrammarTab() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      {/* Phrase structure rules */}
      <section>
        <h3 style={{ margin: "0 0 16px", color: "#c4b5fd", fontSize: 14, letterSpacing: 1, textTransform: "uppercase" }}>
          Phrase Structure Rules ({phraseRules.length})
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 8 }}>
          {phraseRules.map((r, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", flexWrap: "wrap", gap: 6,
              padding: "10px 14px", borderRadius: 10,
              background: "#0d0d1a", border: "1px solid #1e1e3a",
            }}>
              <Tag label={r.lhs} />
              <Arrow />
              {r.rhs.map((sym, j) => <Tag key={j} label={sym} />)}
            </div>
          ))}
        </div>
      </section>

      {/* Lexicon */}
      <section>
        <h3 style={{ margin: "0 0 16px", color: "#c4b5fd", fontSize: 14, letterSpacing: 1, textTransform: "uppercase" }}>
          Lexicon ({lexRules.length} entries)
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {POS_ORDER.filter((pos) => lexGroups[pos]).map((pos) => (
            <div key={pos}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <Tag label={pos} />
                <span style={{ color: "#475569", fontSize: 12 }}>{lexGroups[pos].length} entries</span>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {lexGroups[pos].map((entry, i) => (
                  <div key={i} title={entry.gloss} style={{
                    padding: "5px 12px", borderRadius: 8,
                    background: "#13132b", border: "1px solid #2d2d4e",
                    fontSize: 13, color: "#e2e8f0",
                    fontFamily: "'Noto Sans Devanagari', sans-serif",
                    cursor: "default",
                  }}>
                    {entry.form}
                    <span style={{ fontSize: 10, color: "#64748b", marginLeft: 6, fontFamily: "sans-serif" }}>
                      {entry.gloss}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
