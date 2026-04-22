import { useState } from "react";
import { runEvaluation, pct } from "../utils/metrics.js";

const OUTCOME_STYLE = {
  TP: { bg: "rgba(6,214,160,0.12)",  color: "#06D6A0", label: "TP" },
  TN: { bg: "rgba(58,134,255,0.12)", color: "#3A86FF", label: "TN" },
  FP: { bg: "rgba(247,127,0,0.12)",  color: "#F77F00", label: "FP" },
  FN: { bg: "rgba(232,72,85,0.12)",  color: "#E84855", label: "FN" },
};

function MetricCard({ label, value, sub, highlight }) {
  return (
    <div style={{
      padding: "18px 22px", borderRadius: 14,
      background: highlight ? "rgba(108,63,197,0.15)" : "#0d0d1a",
      border: `1px solid ${highlight ? "#6C3FC5" : "#1e1e3a"}`,
      display: "flex", flexDirection: "column", gap: 4,
    }}>
      <div style={{ fontSize: 11, color: "#64748b", letterSpacing: 1, textTransform: "uppercase" }}>{label}</div>
      <div style={{ fontSize: 30, fontWeight: 800, color: highlight ? "#c4b5fd" : "#e2e8f0", letterSpacing: -1 }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: 12, color: "#475569" }}>{sub}</div>}
    </div>
  );
}

function ConfusionMatrix({ m }) {
  const cells = [
    { label: "TP", value: m.TP, desc: "Correctly parsed",      r: 0, c: 0, color: "#06D6A0" },
    { label: "FN", value: m.FN, desc: "Should parse, didn't",  r: 0, c: 1, color: "#E84855" },
    { label: "FP", value: m.FP, desc: "Shouldn't parse, did",  r: 1, c: 0, color: "#F77F00" },
    { label: "TN", value: m.TN, desc: "Correctly rejected",    r: 1, c: 1, color: "#3A86FF" },
  ];
  return (
    <div>
      <div style={{ fontSize: 11, color: "#64748b", marginBottom: 12, letterSpacing: 1, textTransform: "uppercase" }}>
        Confusion Matrix
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, maxWidth: 360 }}>
        {["Predicted +", "Predicted −"].map((h, i) => (
          <div key={i} style={{ fontSize: 11, color: "#475569", textAlign: "center", padding: "4px 0" }}>{h}</div>
        ))}
        {cells.map((cell) => (
          <div key={cell.label} style={{
            padding: "18px 12px", borderRadius: 12, textAlign: "center",
            background: `rgba(${hexToRgb(cell.color)},0.1)`,
            border: `1px solid rgba(${hexToRgb(cell.color)},0.3)`,
          }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: cell.color }}>{cell.value}</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: cell.color }}>{cell.label}</div>
            <div style={{ fontSize: 10, color: "#64748b", marginTop: 4 }}>{cell.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `${r},${g},${b}`;
}

export default function EvalTab() {
  const [data, setData] = useState(null);
  const [running, setRunning] = useState(false);

  function run() {
    setRunning(true);
    setTimeout(() => {
      setData(runEvaluation());
      setRunning(false);
    }, 120);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <button
          onClick={run}
          disabled={running}
          style={{
            padding: "12px 32px", borderRadius: 10, border: "none",
            background: running ? "#1e1e3a" : "linear-gradient(135deg,#6C3FC5,#3A86FF)",
            color: running ? "#475569" : "#fff", fontWeight: 700, fontSize: 15,
            cursor: running ? "not-allowed" : "pointer",
          }}
        >
          {running ? "Evaluating…" : "▶  Run Evaluation"}
        </button>
        {data && (
          <span style={{ color: "#475569", fontSize: 13 }}>
            {data.metrics.total} test sentences evaluated
          </span>
        )}
      </div>

      {data && (() => {
        const m = data.metrics;
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {/* Key metrics */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))", gap: 12 }}>
              <MetricCard label="Accuracy"    value={pct(m.accuracy)}    sub={`${m.TP+m.TN}/${m.total} correct`} highlight />
              <MetricCard label="Precision"   value={pct(m.precision)}   sub="TP/(TP+FP)" />
              <MetricCard label="Recall"      value={pct(m.recall)}      sub="TP/(TP+FN)" />
              <MetricCard label="F₁ Score"    value={pct(m.f1)}          sub="Harmonic mean" />
              <MetricCard label="Specificity" value={pct(m.specificity)} sub="TN/(TN+FP)" />
            </div>

            {/* Confusion matrix */}
            <ConfusionMatrix m={m} />

            {/* Per-sentence results */}
            <div>
              <div style={{ fontSize: 11, color: "#64748b", marginBottom: 12, letterSpacing: 1, textTransform: "uppercase" }}>
                Per-sentence Results
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 380, overflowY: "auto" }}>
                {data.results.map((r, i) => {
                  const st = OUTCOME_STYLE[r.outcome];
                  return (
                    <div key={i} style={{
                      display: "grid", gridTemplateColumns: "42px 1fr auto auto",
                      alignItems: "center", gap: 12,
                      padding: "10px 14px", borderRadius: 10,
                      background: st.bg, border: `1px solid rgba(255,255,255,0.04)`,
                    }}>
                      <span style={{
                        fontWeight: 800, fontSize: 12, color: st.color,
                        background: `rgba(0,0,0,0.25)`, borderRadius: 6,
                        padding: "2px 6px", textAlign: "center",
                      }}>{st.label}</span>
                      <span style={{ color: "#e2e8f0", fontSize: 14, fontFamily: "'Noto Sans Devanagari', sans-serif" }}>
                        {r.text}
                      </span>
                      <span style={{ color: "#64748b", fontSize: 11, whiteSpace: "nowrap" }}>
                        {r.desc}
                      </span>
                      <span style={{ fontSize: 11, color: r.parsed ? "#06D6A0" : "#E84855" }}>
                        {r.parsed ? "parsed" : "failed"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
