/**
 * Compute evaluation metrics for the Nepali parser.
 *
 * Each test sentence has a boolean label (true = should parse, false = should NOT parse).
 * The parser returns success/failure.
 *
 * TP : label=true  AND parser=success
 * TN : label=false AND parser=failure
 * FP : label=false AND parser=success  (over-generates)
 * FN : label=true  AND parser=failure  (under-generates)
 */

import { parse } from "../parser/cykParser.js";
import { TEST_SENTENCES } from "../data/grammarRules.js";

export function runEvaluation(sentences = TEST_SENTENCES) {
  const results = sentences.map((s) => {
    const { success } = parse(s.text);
    let outcome;
    if (s.label && success)       outcome = "TP";
    else if (!s.label && !success) outcome = "TN";
    else if (!s.label && success)  outcome = "FP";
    else                           outcome = "FN";
    return { ...s, parsed: success, outcome };
  });

  const TP = results.filter((r) => r.outcome === "TP").length;
  const TN = results.filter((r) => r.outcome === "TN").length;
  const FP = results.filter((r) => r.outcome === "FP").length;
  const FN = results.filter((r) => r.outcome === "FN").length;

  const total = results.length;
  const accuracy  = (TP + TN) / total;
  const precision = TP + FP > 0 ? TP / (TP + FP) : 0;
  const recall    = TP + FN > 0 ? TP / (TP + FN) : 0;
  const f1        = precision + recall > 0
    ? 2 * precision * recall / (precision + recall)
    : 0;
  const specificity = TN + FP > 0 ? TN / (TN + FP) : 0;

  return {
    results,
    metrics: { TP, TN, FP, FN, total, accuracy, precision, recall, f1, specificity },
  };
}

export function pct(v) {
  return (v * 100).toFixed(1) + "%";
}
