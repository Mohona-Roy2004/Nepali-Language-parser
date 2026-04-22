import { getColor } from "../utils/colors.js";

const NODE_W = 72;
const NODE_H = 32;
const V_GAP  = 52;
const H_GAP  = 14;

// ── Measure subtree widths ────────────────────────────────────────────────────
function measureTree(node) {
  if (!node.children || node.children.length === 0) {
    node._w = NODE_W;
    return;
  }
  node.children.forEach(measureTree);
  const childrenTotalW = node.children.reduce((s, c) => s + c._w, 0)
    + H_GAP * (node.children.length - 1);
  node._w = Math.max(NODE_W, childrenTotalW);
}

// ── Assign x/y positions ──────────────────────────────────────────────────────
function positionTree(node, x, y) {
  node._x = x + node._w / 2;
  node._y = y;
  if (!node.children || node.children.length === 0) return;
  let cx = x;
  node.children.forEach((c) => {
    positionTree(c, cx, y + NODE_H + V_GAP);
    cx += c._w + H_GAP;
  });
}

// ── Collect all nodes and edges ───────────────────────────────────────────────
function collect(node, nodes = [], edges = []) {
  nodes.push(node);
  (node.children || []).forEach((c) => {
    edges.push({ px: node._x, py: node._y, cx: c._x, cy: c._y });
    collect(c, nodes, edges);
  });
  return { nodes, edges };
}

// ── Bounding box ─────────────────────────────────────────────────────────────
function bbox(nodes) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  nodes.forEach(({ _x, _y, _w = NODE_W }) => {
    minX = Math.min(minX, _x - _w / 2);
    minY = Math.min(minY, _y);
    maxX = Math.max(maxX, _x + _w / 2);
    maxY = Math.max(maxY, _y + NODE_H);
  });
  return { minX, minY, maxX, maxY };
}

export default function TreeSVG({ tree }) {
  if (!tree) return null;

  // Clone tree to avoid mutating the original
  const root = JSON.parse(JSON.stringify(tree));
  measureTree(root);
  positionTree(root, 0, 0);
  const { nodes, edges } = collect(root);
  const PAD = 24;
  const { minX, minY, maxX, maxY } = bbox(nodes);
  const W = maxX - minX + PAD * 2;
  const H = maxY - minY + PAD * 2;
  const ox = PAD - minX;
  const oy = PAD - minY;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      style={{ maxHeight: "70vh", fontFamily: "'Noto Sans Devanagari', sans-serif" }}
    >
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="1" dy="2" stdDeviation="2" floodOpacity="0.25" />
        </filter>
      </defs>

      {/* Edges */}
      {edges.map((e, i) => (
        <line
          key={i}
          x1={e.px + ox} y1={e.py + NODE_H + oy}
          x2={e.cx + ox} y2={e.cy + oy}
          stroke="#94a3b8" strokeWidth="1.5"
          strokeDasharray={e.dashed ? "4 3" : undefined}
        />
      ))}

      {/* Nodes */}
      {nodes.map((n, i) => {
        const { bg, text } = getColor(n.isLeaf ? "LEAF" : n.label);
        const x = n._x + ox;
        const y = n._y + oy;
        const label = n.label;
        const isVirtual = label && label.startsWith("_V");
        const fontSize = n.isLeaf ? 11 : 11;
        const rounding = n.isLeaf ? 4 : 8;

        return (
          <g key={i} filter="url(#shadow)">
            <rect
              x={x - NODE_W / 2} y={y}
              width={NODE_W} height={NODE_H}
              rx={rounding} fill={bg}
              opacity={isVirtual ? 0.5 : 1}
            />
            <text
              x={x} y={y + NODE_H / 2 + 1}
              textAnchor="middle" dominantBaseline="middle"
              fontSize={fontSize} fontWeight={n.isLeaf ? 400 : 700}
              fill={text}
              style={{ pointerEvents: "none" }}
            >
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
