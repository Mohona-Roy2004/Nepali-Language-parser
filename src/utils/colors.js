export const NODE_COLORS = {
  S:    { bg: "#6C3FC5", text: "#fff" },
  NP:   { bg: "#2E86AB", text: "#fff" },
  VP:   { bg: "#E84855", text: "#fff" },
  PP:   { bg: "#F4A261", text: "#1a1a2e" },
  AdvP: { bg: "#2EC4B6", text: "#1a1a2e" },
  N:    { bg: "#457B9D", text: "#fff" },
  V:    { bg: "#E63946", text: "#fff" },
  PRON: { bg: "#8338EC", text: "#fff" },
  DET:  { bg: "#FB8500", text: "#1a1a2e" },
  ADJ:  { bg: "#06D6A0", text: "#1a1a2e" },
  ADV:  { bg: "#118AB2", text: "#fff" },
  POST: { bg: "#FFD166", text: "#1a1a2e" },
  AUX:  { bg: "#EF476F", text: "#fff" },
  COP:  { bg: "#B5179E", text: "#fff" },
  NEG:  { bg: "#D62828", text: "#fff" },
  CONJ: { bg: "#F77F00", text: "#1a1a2e" },
  PART: { bg: "#80B918", text: "#1a1a2e" },
  NUM:  { bg: "#3A86FF", text: "#fff" },
  LEAF: { bg: "#1a1a2e", text: "#e2e8f0" },
};

export function getColor(label) {
  if (NODE_COLORS[label]) return NODE_COLORS[label];
  if (label && label.startsWith("_V"))  return { bg: "#94a3b8", text: "#1a1a2e" };
  return { bg: "#4a5568", text: "#fff" };
}
