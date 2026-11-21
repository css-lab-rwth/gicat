/**
 * Converts a language description between the Advanced Options form and the
 * shape the scanner reads. Kept out of the .vue file so it can be tested.
 */

/**
 * Trims a value that should be a string. Hand-written packages can hold null,
 * numbers or nothing here.
 * @param {*} value Whatever the file held.
 * @returns {string} The trimmed text, or "" if it was not text at all.
 */
const text = function (value) {
  return typeof value === "string" ? value.trim() : "";
};

/**
 * Splits a space separated box into words, dropping the gaps.
 * @param {*} value The box's contents.
 * @returns {Array<string>} One entry per word, blanks removed.
 */
const words = function (value) {
  return text(value)
    .split(/\s+/)
    .filter((word) => word);
};

/**
 * An empty form, with one blank row of each repeatable kind.
 * @returns {Object} A draft nothing has been typed into.
 */
const emptyDraft = function () {
  return {
    extension: "",
    line: [""],
    firstColumn: [""],
    block: [{ open: "", close: "" }],
    strings: [{ open: "", close: "", escape: "", multiline: false }],
    // Nothing pre-selected: a default the user never chose invents blocks.
    nesting: "",
    blockOpen: "",
    blockClose: "",
    closer: "",
    keywords: "",
    except: "",
    headStart: "",
    headEnd: "",
  };
};

/**
 * Turns the form into the entry the scanner reads, as languages.js writes one.
 * Blank rows are dropped, since an empty marker would match everywhere, and
 * only the fields of the chosen nesting mode are kept.
 * @param {Object} draft The Advanced Options form.
 * @returns {Object} A language entry, shaped as helper/languages.js.
 */
const draftToLanguage = function (draft) {
  let form = draft || emptyDraft();
  let pairs = (rows) =>
    (Array.isArray(rows) ? rows : []).filter((pair) => pair);
  let language = {
    extension: text(form.extension),
    nesting: form.nesting,
    line: (Array.isArray(form.line) ? form.line : [])
      .map(text)
      .filter((m) => m),
    firstColumn: (Array.isArray(form.firstColumn) ? form.firstColumn : [])
      .map(text)
      .filter((m) => m),
    block: pairs(form.block)
      .filter((pair) => text(pair.open) && text(pair.close))
      .map((pair) => ({ open: text(pair.open), close: text(pair.close) })),
    strings: pairs(form.strings)
      .filter((pair) => text(pair.open) && text(pair.close))
      .map((pair) => ({
        open: text(pair.open),
        close: text(pair.close),
        escape: text(pair.escape),
        multiline: !!pair.multiline,
      })),
  };

  if (form.nesting === "brace") {
    language.blockOpen = text(form.blockOpen);
    language.blockClose = text(form.blockClose);
  } else if (form.nesting === "keyword") {
    language.closer = text(form.closer);
    language.keywords = words(form.keywords);
    language.except = words(form.except);
  } else if (form.nesting === "sequence") {
    // Not split into words: a head can be a phrase, e.g. COBOL's "DIVISION."
    language.headStart = text(form.headStart);
    language.headEnd = text(form.headEnd);
  }

  return language;
};

/**
 * Turns a language entry back into a form, so an imported one can be edited.
 * @param {Object} language A language entry, or nothing.
 * @returns {Object} A filled form, or an empty one when there was no entry.
 */
const languageToDraft = function (language) {
  if (!language) return emptyDraft();

  // Drop rows of the wrong shape; each row is bound to an input and would
  // fail to render. `blank` gives the expected shape.
  let list = function (rows, blank) {
    let kept = (Array.isArray(rows) ? rows : [])
      .map((row) =>
        typeof blank === "string"
          ? text(row)
          : row && typeof row === "object"
          ? Object.assign({}, blank, row)
          : null
      )
      .filter((row) => row !== null && row !== "");
    return kept.length ? kept : [blank];
  };

  // Accept a word list as an array or as one space separated string.
  let box = (value) =>
    Array.isArray(value)
      ? value
          .map(text)
          .filter((w) => w)
          .join(" ")
      : text(value);

  return {
    extension: text(language.extension),
    line: list(language.line, ""),
    firstColumn: list(language.firstColumn, ""),
    block: list(language.block, { open: "", close: "" }),
    strings: list(language.strings, {
      open: "",
      close: "",
      escape: "",
      multiline: false,
    }),
    nesting: language.nesting || "",
    blockOpen: text(language.blockOpen),
    blockClose: text(language.blockClose),
    closer: text(language.closer),
    keywords: box(language.keywords),
    except: box(language.except),
    headStart: text(language.headStart),
    headEnd: text(language.headEnd),
  };
};

module.exports = { emptyDraft, draftToLanguage, languageToDraft };
