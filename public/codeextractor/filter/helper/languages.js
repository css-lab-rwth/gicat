/**
 * Per-language syntax the scanner needs: comment and string markers, and how
 * blocks are bounded. Adding a language means adding an entry here.
 *
 * nesting: "brace" (symbols), "keyword" (words), "indent" (layout),
 * "sequence" (runs to the next header) or "none" (no blocks).
 */
const DOUBLE = { open: '"', close: '"', escape: "\\", multiline: false };
const SINGLE = { open: "'", close: "'", escape: "\\", multiline: false };
const TRIPLE = { open: '"""', close: '"""', escape: "\\", multiline: true };
const TRIPLE_SINGLE = {
  open: "'''",
  close: "'''",
  escape: "\\",
  multiline: true,
};
// Fortran has no escape character inside a literal.
const FORTRAN = [
  { open: '"', close: '"', escape: "", multiline: false },
  { open: "'", close: "'", escape: "", multiline: false },
];

// Only declaration keywords are listed, so END DO / END IF are ignored.
const FORTRAN_NESTING = {
  nesting: "keyword",
  closer: "end",
  keywords: [
    "subroutine",
    "function",
    "module",
    "program",
    "interface",
    "type",
  ],
  // "module procedure f" sits inside an interface and declares nothing.
  except: ["procedure"],
};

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

const JAVASCRIPT = { ...C_LIKE, strings: [BACKTICK, DOUBLE, SINGLE] };
// R quotes run over lines, and it has no block comment at all.
const R = {
  nesting: "brace",
  line: ["#"],
  block: [],
  strings: [
    { ...DOUBLE, multiline: true },
    { ...SINGLE, multiline: true },
  ],
};
// Free form, where a comment is "!" wherever it appears on the line.
const FORTRAN_FREE = {
  ...FORTRAN_NESTING,
  line: ["!"],
  block: [],
  strings: FORTRAN,
};
// Fixed form: C or * in column 1 is a comment, so not a normal line marker.
const FORTRAN_FIXED = { ...FORTRAN_FREE, firstColumn: ["C", "c", "*"] };

const LANGUAGES = {
  // Notebooks are unpacked to their code cells first, so the scanner sees
  // ordinary Python by the time it runs.
  ".py": PYTHON,
  ".pyw": PYTHON,
  ".ipynb": PYTHON,
  // Cython uses Python syntax for everything the scanner reads.
  ".pyx": PYTHON,
  ".pxd": PYTHON,
  ".c": C_LIKE,
  ".cpp": C_LIKE,
  ".cs": C_LIKE,
  ".h": C_LIKE,
  ".hpp": C_LIKE,
  ".hh": C_LIKE,
  ".hxx": C_LIKE,
  ".cc": C_LIKE,
  ".cxx": C_LIKE,
  ".js": JAVASCRIPT,
  ".jsx": JAVASCRIPT,
  ".mjs": JAVASCRIPT,
  ".cjs": JAVASCRIPT,
  ".java": { ...C_LIKE, strings: [TRIPLE, DOUBLE, SINGLE] },
  ".ts": JAVASCRIPT,
  ".tsx": JAVASCRIPT,
  ".scala": { ...C_LIKE, strings: [TRIPLE, DOUBLE, SINGLE] },
  // Matched case-sensitively, and both spellings occur.
  ".R": R,
  ".r": R,
  // Free form: .f90 and the standards after it.
  ".f90": FORTRAN_FREE,
  ".f95": FORTRAN_FREE,
  ".f03": FORTRAN_FREE,
  ".f08": FORTRAN_FREE,
  // Fixed form: .f and the extensions that predate free form.
  ".f": FORTRAN_FIXED,
  ".for": FORTRAN_FIXED,
  ".ftn": FORTRAN_FIXED,
  ".lean": {
    nesting: "none",
    line: ["--"],
    block: [{ open: "/-", close: "-/" }],
    strings: [DOUBLE],
  },
  ".ml": ML_LIKE,
  ".mli": ML_LIKE, // OCaml interface
  ".sml": ML_LIKE,
  ".sig": ML_LIKE,
};

module.exports = { LANGUAGES };
