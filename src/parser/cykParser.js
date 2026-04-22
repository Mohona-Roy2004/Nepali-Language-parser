/**
 * CYK (Cocke-Younger-Kasami) Parser for Nepali CFG
 *
 * Steps:
 *  1. Build a Chomsky Normal Form (CNF) lookup from the grammar rules.
 *  2. Run the standard O(n³) CYK algorithm on the tokenised input.
 *  3. Walk the back-pointer table to extract one parse tree.
 */

import { GRAMMAR_RULES } from "../data/grammarRules.js";

// ─── 1. Build CNF rule index ──────────────────────────────────────────────────

/**
 * Returns two maps:
 *   terminalMap : word  → [lhs, ...]
 *   binaryMap   : "A|B" → [lhs, ...]
 *
 * Multi-word lexical items (e.g. "माया गर्छ") are kept as compound terminals
 * and handled during tokenisation.
 */
export function buildCNFRules(rules) {
  const terminalMap = {}; // token → [lhs]
  const binaryMap = {};   // "A|B" → [lhs]

  rules.forEach(({ lhs, rhs, type }) => {
    if (type === "lex") {
      // rhs[0] is the surface form (single or multi-word token)
      const word = rhs[0];
      if (!terminalMap[word]) terminalMap[word] = [];
      terminalMap[word].push(lhs);
    } else {
      // phrase rule
      if (rhs.length === 1) {
        // Unary → treat as terminal-like (A → B means B subsumes A)
        const key = `_UNARY_${rhs[0]}`;
        if (!binaryMap[key]) binaryMap[key] = [];
        binaryMap[key].push(lhs);
      } else if (rhs.length === 2) {
        const key = `${rhs[0]}|${rhs[1]}`;
        if (!binaryMap[key]) binaryMap[key] = [];
        binaryMap[key].push(lhs);
      } else {
        // Binarise longer rules left-to-right using virtual nodes
        // e.g. A → B C D  becomes  A → B _BC  and  _BC → C D
        let prev = rhs[0];
        for (let i = 1; i < rhs.length - 1; i++) {
          const virtual = `_V${prev}_${rhs[i]}`;
          const key = `${prev}|${rhs[i]}`;
          if (!binaryMap[key]) binaryMap[key] = [];
          binaryMap[key].push(virtual);
          prev = virtual;
        }
        const finalKey = `${prev}|${rhs[rhs.length - 1]}`;
        if (!binaryMap[finalKey]) binaryMap[finalKey] = [];
        binaryMap[finalKey].push(lhs);
      }
    }
  });

  return { terminalMap, binaryMap };
}

// ─── 2. Tokeniser ─────────────────────────────────────────────────────────────

const MULTI_WORD_TOKENS = ["माया गर्छ"];

/**
 * Postposition suffixes that can be agglutinated directly onto a noun stem.
 * Order matters — longer suffixes must come first to avoid partial matches.
 */
const AGGLUTINATED_POST = [
  "सँगै", "तिर", "माथि", "तल", "अगाडि", "पछाडि", "लागि",
  "बाट", "सँग", "लाई", "मा", "को", "ले",
];

/**
 * Tokenise a Nepali sentence.
 *
 * 1. Preserve known multi-word lexical items.
 * 2. Strip trailing punctuation (।, ?, !, …).
 * 3. Split on whitespace.
 * 4. For each token, if it is NOT already in the lexicon, attempt to peel
 *    a known postposition suffix off the end and emit two tokens instead.
 */
export function tokenise(sentence, terminalMap = null) {
  let s = sentence.trim();

  // Step 1 – protect multi-word tokens
  MULTI_WORD_TOKENS.forEach((mw) => {
    s = s.replaceAll(mw, mw.replace(/ /g, "_MWSEP_"));
  });

  // Step 2 – strip trailing punctuation (Devanagari danda and common ASCII)
  s = s.replace(/[।॥?!.,;]+$/g, "").trim();

  // Step 3 – whitespace split
  const rawTokens = s.split(/\s+/).map((t) => t.replace(/_MWSEP_/g, " "));

  // Step 4 – agglutination splitting
  const result = [];
  for (const tok of rawTokens) {
    // If the token is already known, keep it as-is
    if (terminalMap && terminalMap[tok]) {
      result.push(tok);
      continue;
    }
    // Try to peel a postposition suffix
    let split = false;
    for (const post of AGGLUTINATED_POST) {
      if (tok.endsWith(post) && tok.length > post.length) {
        const stem = tok.slice(0, tok.length - post.length);
        // Only split if the stem is non-empty and looks like a real stem
        // (at least 1 Devanagari character)
        if (/[\u0900-\u097F]/.test(stem)) {
          result.push(stem, post);
          split = true;
          break;
        }
      }
    }
    if (!split) result.push(tok);
  }

  return result;
}

// ─── 3. CYK algorithm ────────────────────────────────────────────────────────

/**
 * Parse `sentence` with the Nepali grammar.
 *
 * Returns { success, table, back, tokens } where:
 *   table[i][j] = Set of non-terminals spanning tokens[i..j]
 *   back[i][j][nt] = { split, left, right } or { word } for back-tracking
 */
export function cykParse(sentence, rules = GRAMMAR_RULES) {
  const { terminalMap, binaryMap } = buildCNFRules(rules);
  const tokens = tokenise(sentence, terminalMap);
  const n = tokens.length;

  // table[i][j] = Map<nt, true>
  const table = Array.from({ length: n }, () =>
    Array.from({ length: n }, () => new Map())
  );
  // back[i][j] = Map<nt, backpointer>
  const back = Array.from({ length: n }, () =>
    Array.from({ length: n }, () => new Map())
  );

  // Fill diagonal (single tokens)
  for (let i = 0; i < n; i++) {
    const word = tokens[i];
    const cats = terminalMap[word] || [];
    cats.forEach((nt) => {
      table[i][i].set(nt, true);
      back[i][i].set(nt, { word });
    });

    // Propagate unary rules upward (one pass is enough for a non-recursive grammar)
    let changed = true;
    while (changed) {
      changed = false;
      table[i][i].forEach((_, nt) => {
        const unaryKey = `_UNARY_${nt}`;
        const parents = binaryMap[unaryKey] || [];
        parents.forEach((parent) => {
          if (!table[i][i].has(parent)) {
            table[i][i].set(parent, true);
            back[i][i].set(parent, { unary: nt, span: [i, i] });
            changed = true;
          }
        });
      });
    }
  }

  // Fill spans of length 2..n
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;

      for (let k = i; k < j; k++) {
        // Try every combination of non-terminals from [i,k] and [k+1,j]
        table[i][k].forEach((_, B) => {
          table[k + 1][j].forEach((_, C) => {
            const key = `${B}|${C}`;
            const parents = binaryMap[key] || [];
            parents.forEach((A) => {
              if (!table[i][j].has(A)) {
                table[i][j].set(A, true);
                back[i][j].set(A, { split: k, left: B, right: C });
              }
            });
          });
        });
      }

      // Propagate unary rules for this span
      let changed = true;
      while (changed) {
        changed = false;
        table[i][j].forEach((_, nt) => {
          const unaryKey = `_UNARY_${nt}`;
          const parents = binaryMap[unaryKey] || [];
          parents.forEach((parent) => {
            if (!table[i][j].has(parent)) {
              table[i][j].set(parent, true);
              back[i][j].set(parent, { unary: nt, span: [i, j] });
              changed = true;
            }
          });
        });
      }
    }
  }

  const success = table[0][n - 1].has("S");
  return { success, table, back, tokens };
}

// ─── 4. Tree extraction ───────────────────────────────────────────────────────

/**
 * Walk the back-pointer table and build a nested tree object.
 * { label, children, word?, span }
 */
export function extractTree(nt, i, j, back, tokens) {
  const node = { label: nt, span: [i, j], children: [] };
  const bp = back[i][j].get(nt);
  if (!bp) return node;

  if (bp.word !== undefined) {
    // Lexical leaf
    node.children = [{ label: tokens[i], span: [i, i], children: [], isLeaf: true }];
  } else if (bp.unary !== undefined) {
    // Unary chain
    const child = extractTree(bp.unary, bp.span[0], bp.span[1], back, tokens);
    node.children = [child];
  } else {
    // Binary split
    const { split, left, right } = bp;
    node.children = [
      extractTree(left, i, split, back, tokens),
      extractTree(right, split + 1, j, back, tokens),
    ];
  }

  return node;
}

// ─── 5. Convenience wrapper ───────────────────────────────────────────────────

export function parse(sentence) {
  const result = cykParse(sentence);
  let tree = null;
  if (result.success) {
    const n = result.tokens.length;
    tree = extractTree("S", 0, n - 1, result.back, result.tokens);
  }
  return { ...result, tree };
}
