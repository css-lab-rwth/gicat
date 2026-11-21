/**
 * Reads a source file once and reports what a regular expression cannot see:
 * where the real code is, and what contains what. Quotes, escapes and nesting
 * are read a character at a time rather than guessed at with a pattern.
 */
const { LANGUAGES } = require("./languages");

/**
 * Replaces a region with spaces, keeping its line breaks so line numbers hold.
 * @param {Array<string>} out The file as single characters, modified in place.
 * @param {number} from First index to blank out.
 * @param {number} to First index after the region.
 * @returns After the region was blanked out.
 */
const blank = function (out, from, to) {
  for (let i = from; i < to; i++) {
    if (out[i] !== "\n") out[i] = " ";
  }
};

/**
 * Blanks out every comment and string literal.
 *
 * Unlike an "exclude" pattern this follows the syntax, so an escaped quote does
 * not end its string and a comment marker inside a string is not a comment.
 * @param {string} data Code File.
 * @param {Object} language An entry from languages.js.
 * @returns {string} The data with comments and strings blanked out.
 */
const maskSource = function (data, language) {
  let out = data.split("");
  let i = 0;
  let atLineStart = true;
  // Longest marker first, so "$$" or """ is not read as "$" or ".
  let lineMarkers = [...(language.line || [])].sort(
    (a, b) => b.length - a.length
  );
  let blockMarkers = [...(language.block || [])].sort(
    (a, b) => b.open.length - a.open.length
  );
  let quoteMarkers = [...(language.strings || [])].sort(
    (a, b) => b.open.length - a.open.length
  );
  let columnMarkers = language.firstColumn || [];

  while (i < data.length) {
    let end;
    let lineMarker = lineMarkers.find((marker) => data.startsWith(marker, i));
    let comment = blockMarkers.find((pair) => data.startsWith(pair.open, i));
    let quote = quoteMarkers.find((pair) => data.startsWith(pair.open, i));
    // If a line and a block marker both match, take the longer.
    if (comment && lineMarker) {
      if (lineMarker.length > comment.open.length) comment = undefined;
      else lineMarker = undefined;
    }

    // Fixed-form Fortran: C in column 1 is a comment, elsewhere a variable.
    if (
      atLineStart &&
      columnMarkers.some((marker) => data.startsWith(marker, i))
    ) {
      end = data.indexOf("\n", i);
      end = end < 0 ? data.length : end;
    } else if (lineMarker) {
      end = data.indexOf("\n", i);
      end = end < 0 ? data.length : end;
    } else {
      if (comment) {
        end = data.indexOf(comment.close, i + comment.open.length);
        end = end < 0 ? data.length : end + comment.close.length;
      } else if (quote) {
        end = i + quote.open.length;
        while (end < data.length) {
          if (quote.escape && data[end] === quote.escape) {
            end += 2;
          } else if (!quote.multiline && data[end] === "\n") {
            break;
          } else if (data.startsWith(quote.close, end)) {
            end += quote.close.length;
            break;
          } else {
            end++;
          }
        }
        end = Math.min(end, data.length);
      } else {
        atLineStart = data[i] === "\n";
        i++;
        continue;
      }
    }

    blank(out, i, end);
    atLineStart = data[i] === "\n";
    i = end;
  }

  return out.join("");
};

/**
 * Finds the blocks of an indentation-based language, where a line indented
 * further than the one above it opens a block.
 * @param {Array<string>} lines The masked file, split on line breaks.
 * @returns {Array<Object>} Every block as { start, end, indent, closed },
 *   numbered from 1. closed is always true: the end of file ends a block.
 */
const indentBlocks = function (lines) {
  let blocks = [];
  let open = [];

  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    let indent = lines[i].search(/\S/);
    while (open.length && indent <= open[open.length - 1].indent) {
      let done = open.pop();
      done.end = i;
      blocks.push(done);
    }
    open.push({ start: i + 1, end: lines.length, indent, closed: true });
  }

  return blocks.concat(open);
};

/**
 * Finds blocks bounded by a pair of symbols (blockOpen / blockClose, not
 * necessarily braces). Runs on masked text, so symbols in comments or strings
 * are ignored.
 * @param {Array<string>} lines The masked file, split on line breaks.
 * @param {Object} language An entry from languages.js, read for blockOpen and
 *   blockClose.
 * @returns {Array<Object>} Every block as { start, end, indent, closed },
 *   numbered from 1, where indent is the nesting depth and closed is false
 *   for an opener the file never closes.
 */
const symbolBlocks = function (lines, language) {
  let blocks = [];
  let open = [];
  let opener = language.blockOpen || "{";
  let closer = language.blockClose || "}";

  for (let i = 0; i < lines.length; i++) {
    for (let c = 0; c < lines[i].length; c++) {
      if (lines[i].startsWith(opener, c)) {
        open.push({
          start: i + 1,
          end: lines.length,
          indent: open.length,
          closed: false,
        });
        c += opener.length - 1;
      } else if (lines[i].startsWith(closer, c) && open.length) {
        let done = open.pop();
        done.end = i + 1;
        done.closed = true;
        blocks.push(done);
        c += closer.length - 1;
      }
    }
  }

  return blocks.concat(open);
};

/**
 * Finds blocks bounded by words, e.g. SUBROUTINE ... END SUBROUTINE.
 *
 * Only the listed keywords are tracked, so constructs like a one-line
 * "IF (x) y = 1" cannot unbalance the stack. A keyword opens a block only when
 * a name follows it ("TYPE grid", not "TYPE :: grid").
 * @param {Array<string>} lines The masked file, split on line breaks.
 * @param {Object} language An entry from languages.js, read for keywords and
 *   closer.
 * @returns {Array<Object>} Every block as { start, end, indent, closed },
 *   numbered from 1, where indent is the nesting depth and closed is false
 *   for a keyword whose closer never arrived.
 */
const keywordBlocks = function (lines, language) {
  let blocks = [];
  let open = [];
  let keywords = language.keywords || [];
  let closer = language.closer || "end";
  // Test the closer first: "END SUBROUTINE" also contains "SUBROUTINE".
  let closes = new RegExp("^" + closer + "\\s*(\\w*)", "i");
  // e.g. "module procedure f" opens nothing; "module foo" does.
  let except = language.except || [];
  let notDeclaration = except.length
    ? "(?!(?:" + except.join("|") + ")\\b)"
    : "";
  let opens = new RegExp(
    "^(?:\\w+\\s+)*?(" + keywords.join("|") + ")\\s+" + notDeclaration + "\\w",
    "i"
  );

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();
    if (!line) continue;

    let end = line.match(closes);
    if (end) {
      let named = end[1].toLowerCase();
      let at = -1;
      if (named) {
        for (let k = open.length - 1; k >= 0; k--) {
          if (open[k].keyword === named) {
            at = k;
            break;
          }
        }
      } else if (open.length === 1) {
        // A bare END doesn't say what it closes; only close it when exactly
        // one block is open.
        at = 0;
      }
      if (at >= 0) {
        let done = open.splice(at, 1)[0];
        done.end = i + 1;
        done.closed = true;
        blocks.push(done);
      }
      continue;
    }

    let start = line.match(opens);
    if (start) {
      open.push({
        start: i + 1,
        end: lines.length,
        indent: open.length,
        closed: false,
        keyword: start[1].toLowerCase(),
      });
    }
  }

  return blocks.concat(open);
};

/**
 * Finds blocks that have no end marker: each runs until the next header
 * (assembly labels, COBOL divisions, INI sections). Always flat.
 * @param {Array<string>} lines The masked file, split on line breaks.
 * @param {Object} language An entry from languages.js, read for headStart and
 *   headEnd: what a line that begins a declaration starts and ends with.
 * @returns {Array<Object>} Every block as { start, end, indent, closed },
 *   numbered from 1. closed is always true.
 */
const sequenceBlocks = function (lines, language) {
  let blocks = [];
  let open = null;
  let headStart = language.headStart || "";
  let headEnd = language.headEnd || "";
  // Without a head pattern every line would match.
  if (!headStart && !headEnd) return blocks;

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();
    if (!line || !line.startsWith(headStart) || !line.endsWith(headEnd)) {
      continue;
    }
    if (open) {
      // The line before this header is the last line of the block above it.
      open.end = i;
      blocks.push(open);
    }
    open = { start: i + 1, end: lines.length, indent: 0, closed: true };
  }
  if (open) blocks.push(open);

  return blocks;
};

/**
 * Scans a source file for the structure the filters cannot see.
 * @param {string} data Code File.
 * @param {string} extension The file's extension, e.g. ".py".
 * @param {Object} [declared] Languages the loaded packages described, keyed by
 *   extension. Used only for extensions GICAT ships no description of.
 * @returns {Object} source, the file as it was read; masked, the same with
 *   comments and strings blanked out, keeping its length and line breaks;
 *   blocks, every block as { start, end, indent, closed } numbered from 1 and
 *   innermost last; and known, false for an extension languages.js does not
 *   list, whose source is returned untouched.
 */
const scanStructure = function (data, extension, declared) {
  // Built-in descriptions win; packages may only add unknown types. `declared`
  // is passed per call so it stops applying when the package is unloaded.
  let language = LANGUAGES[extension] || (declared && declared[extension]);
  if (!language)
    return { source: data, masked: data, blocks: [], known: false };
  return scanWith(data, language);
};

/**
 * Same scan with the language passed in, e.g. a draft from the Generator.
 * @param {string} data Code File.
 * @param {Object} language A language description, shaped as languages.js.
 * @returns {Object} The same result scanStructure() returns.
 */
const scanWith = function (data, language) {
  let masked = maskSource(data, language);
  let lines = masked.split("\n");
  let blocks = [];
  if (language.nesting === "indent") blocks = indentBlocks(lines);
  else if (language.nesting === "brace") blocks = symbolBlocks(lines, language);
  else if (language.nesting === "keyword") {
    blocks = keywordBlocks(lines, language);
  } else if (language.nesting === "sequence") {
    blocks = sequenceBlocks(lines, language);
  }
  blocks.sort((a, b) => a.start - b.start || b.end - a.end);

  return { source: data, masked, blocks, known: true };
};

module.exports = { scanStructure, scanWith };
