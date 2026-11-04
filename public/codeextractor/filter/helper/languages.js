/**
 * Per-language syntax the scanner needs: how comments and strings are written,
 * and whether blocks are opened by indentation ("indent"), by braces ("brace")
 * or not recovered at all ("none"). Supporting another language is an entry
 * here; no other file changes.
 */
const DOUBLE = { open: '"', close: '"', escape: "\\", multiline: false };
const SINGLE = { open: "'", close: "'", escape: "\\", multiline: false };
const TRIPLE = { open: '"""', close: '"""', escape: "\\", multiline: true };
const TRIPLE_SINGLE = { open: "'''", close: "'''", escape: "\\", multiline: true };
// Fortran has no escape character inside a literal.
const FORTRAN = [
  { open: '"', close: '"', escape: "", multiline: false },
  { open: "'", close: "'", escape: "", multiline: false },
];

const PYTHON = {
  nesting: "indent",
  line: ["#"],
  block: [],
  strings: [TRIPLE, TRIPLE_SINGLE, DOUBLE, SINGLE],
};
const C_LIKE = {
  nesting: "brace",
  line: ["//"],
  block: [{ open: "/*", close: "*/" }],
  strings: [DOUBLE, SINGLE],
};
const ML_LIKE = {
  nesting: "none",
  line: [],
  block: [{ open: "(*", close: "*)" }],
  strings: [DOUBLE],
};
// A template literal runs over lines and carries its own quotes inside, so it
// has to be masked as one piece or a brace within it breaks the block count.
const BACKTICK = { open: "`", close: "`", escape: "\\", multiline: true };

const LANGUAGES = {
  // Notebooks are unpacked to their code cells first, so the scanner sees
  // ordinary Python by the time it runs.
  ".py": PYTHON,
  ".ipynb": PYTHON,
  ".c": C_LIKE,
  ".cpp": C_LIKE,
  ".cs": C_LIKE,
  ".java": { ...C_LIKE, strings: [TRIPLE, DOUBLE, SINGLE] },
  ".ts": { ...C_LIKE, strings: [BACKTICK, DOUBLE, SINGLE] },
  ".tsx": { ...C_LIKE, strings: [BACKTICK, DOUBLE, SINGLE] },
  ".scala": { ...C_LIKE, strings: [TRIPLE, DOUBLE, SINGLE] },
  ".R": {
    nesting: "brace",
    line: ["#"],
    block: [],
    strings: [{ ...DOUBLE, multiline: true }, { ...SINGLE, multiline: true }],
  },
  ".f90": { nesting: "none", line: ["!"], block: [], strings: FORTRAN },
  // Fixed form also comments out a line starting with C or * in column one.
  ".f": {
    nesting: "none",
    line: ["!"],
    block: [],
    strings: FORTRAN,
    fixedFormComment: true,
  },
  ".lean": {
    nesting: "none",
    line: ["--"],
    block: [{ open: "/-", close: "-/" }],
    strings: [DOUBLE],
  },
  ".ml": ML_LIKE,
  ".sml": ML_LIKE,
  ".sig": ML_LIKE,
};

module.exports = { LANGUAGES };
