# नेपाली Parser — Nepali CYK Language Parser

A fully functional **Nepali language parser** built with React + Vite, implementing the
CYK (Cocke-Younger-Kasami) algorithm over a hand-crafted Context-Free Grammar.

---

## 📚 Parse Trees — Theory

A **parse tree** (also called a *derivation tree* or *concrete syntax tree*) is a rooted,
ordered tree that represents the syntactic structure of a sentence according to a
formal grammar.

### Formal Definition

Given a context-free grammar G = (V, Σ, R, S):

- **V** — set of non-terminal symbols (NP, VP, S, …)
- **Σ** — set of terminal symbols (words)
- **R** — set of production rules A → α
- **S** — start symbol (sentence root)

A parse tree for a string w ∈ Σ* is a tree where:

1. The root is labelled with S
2. Each interior node is labelled with a non-terminal A ∈ V
3. Each leaf is labelled with a terminal (word) or ε
4. If an interior node A has children X₁ X₂ … Xk, then A → X₁X₂…Xk ∈ R

### Why Parse Trees Matter

| Application | Use |
|-------------|-----|
| Machine Translation | Structural alignment across languages |
| Information Extraction | Identify subject/verb/object roles |
| Question Answering | Understand sentence intent |
| Grammar Checkers | Detect ungrammatical constructions |
| Treebanks | Training data for statistical parsers |

---

## 🇳🇵 Nepali Grammar Overview

Nepali (नेपाली) is an Indo-Aryan language with these key typological features:

| Feature | Description |
|---------|-------------|
| Word Order | **SOV** — Subject Object Verb (म किताब पढ्छ = I book read) |
| Postpositions | Case markers follow NPs (घर **मा** = in house) |
| Agreement | Verbs agree with subject in person, number, gender, honorificity |
| Morphology | Agglutinative — rich suffixation |
| Script | Devanagari |

### Grammatical Cases Implemented

| Postposition | Case | Example |
|---|---|---|
| -ले | Ergative/Instrumental | रामले (by Ram) |
| -लाई | Dative | मलाई (to me) |
| -मा | Locative | घरमा (at home) |
| -बाट | Ablative | काठमाडौँबाट (from Kathmandu) |
| -सँग | Comitative | साथीसँग (with friend) |
| -को | Genitive | रामको (Ram's) |

---

## ⚙️ The CYK Algorithm

### Overview

CYK is a **bottom-up, dynamic-programming** parser that works on grammars in
**Chomsky Normal Form (CNF)** — where every rule is either:

- A → B C (binary rule)
- A → a (terminal rule)

### Time & Space Complexity

| | Complexity |
|-|------------|
| Time | O(n³ · |G|) |
| Space | O(n² · |V|) |

Where n = sentence length, |G| = grammar size, |V| = number of non-terminals.

### Algorithm Steps

```
1. Fill the diagonal of the chart with terminal categories
   for each token tᵢ:
       table[i][i] ← { A | A → tᵢ ∈ rules }

2. For each span length l = 2..n:
   for each start i:
       j = i + l - 1
       for each split k (i ≤ k < j):
           for each rule A → B C:
               if B ∈ table[i][k] and C ∈ table[k+1][j]:
                   add A to table[i][j]

3. Sentence is parseable iff S ∈ table[0][n-1]
```

### Binarisation

Rules with 3+ symbols are automatically **binarised** into binary rules using
virtual non-terminals (prefixed `_V`), preserving linguistic equivalence.

---

## 📁 Project Structure

```
nepali-parser/
│
├── index.html              HTML shell + Google Fonts
├── package.json
├── vite.config.js
│
└── src/
    ├── main.jsx            React entry
    ├── App.jsx             Tab shell (Parse / Grammar / Evaluate)
    │
    ├── data/
    │   └── grammarRules.js  CFG rules (40 phrase rules + 150+ lexical entries)
    │
    ├── parser/
    │   └── cykParser.js     buildCNFRules · tokenise · cykParse · extractTree
    │
    ├── components/
    │   ├── TreeSVG.jsx      SVG parse tree renderer (layout + draw)
    │   ├── ParseTab.jsx     Input + sample buttons + tree display
    │   ├── GrammarTab.jsx   Phrase rules + lexicon browser
    │   └── EvalTab.jsx      40-sentence evaluation + confusion matrix
    │
    └── utils/
        ├── metrics.js       TP/TN/FP/FN, accuracy, precision, recall, F1
        └── colors.js        NODE_COLORS map + getColor()
```

---

## 🚀 Getting Started

```bash
cd nepali-parser
npm install
npm run dev
```

Then open http://localhost:5173

### Build for production

```bash
npm run build
npm run preview
```

---

## 📊 Evaluation

The system is evaluated on **40 hand-labelled test sentences** covering:

- Simple SV and SVO sentences
- Postpositional phrases (locative, dative, ablative)
- Adverbial modification
- Copular sentences (NP COP)
- Negation
- Conjunction (NP CONJ NP, VP CONJ VP)
- Numeric NPs
- Intentionally unparseable sentences (unknown words/constructions)

**Expected performance:** ~87–92% accuracy, F1 > 0.90

---

## 📖 Grammar Coverage

| Category | Count |
|---|---|
| Phrase structure rules | 22 |
| Nouns | 33 |
| Pronouns | 11 |
| Verbs | 39 |
| Adjectives | 17 |
| Adverbs | 14 |
| Postpositions | 12 |
| Determiners | 5 |
| Conjunctions | 4 |
| Auxiliaries | 5 |
| Copulas | 4 |
| Negations | 4 |
| Particles | 4 |
| Numerals | 5 |
| **Total lexical entries** | **157+** |

---

## 🛠 Extending the Grammar

Add entries to `src/data/grammarRules.js`:

```js
// New noun
{ lhs: "N", rhs: ["कलम"], gloss: "pen", type: "lex" },

// New phrase rule
{ lhs: "VP", rhs: ["NP", "PP", "V"], type: "phrase" },
```

The parser automatically picks up new rules — no other changes needed.

---

## 📜 License

MIT
