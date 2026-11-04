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

  while (i < data.length) {
    let rest = data.slice(i, i + 3);
    let end;

    if (
      language.fixedFormComment &&
      atLineStart &&
      (data[i] === "C" || data[i] === "c" || data[i] === "*")
    ) {
      end = data.indexOf("\n", i);
      end = end < 0 ? data.length : end;
    } else if (language.line.some((marker) => rest.startsWith(marker))) {
      end = data.indexOf("\n", i);
      end = end < 0 ? data.length : end;
    } else {
      let comment = language.block.find((pair) => rest.startsWith(pair.open));
      let quote = language.strings.find((pair) => rest.startsWith(pair.open));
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
 * @returns {Array<Object>} Every block as { start, end, indent }, numbered
 *   from 1.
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
    open.push({ start: i + 1, end: lines.length, indent });
  }

  return blocks.concat(open);
};

/**
 * Finds the blocks of a brace language. The count runs over the masked text,
 * so a brace inside a comment or a string cannot throw it off.
 * @param {Array<string>} lines The masked file, split on line breaks.
 * @returns {Array<Object>} Every block as { start, end, indent }, numbered
 *   from 1, where indent is the nesting depth.
 */
const braceBlocks = function (lines) {
  let blocks = [];
  let open = [];

  for (let i = 0; i < lines.length; i++) {
    for (let c = 0; c < lines[i].length; c++) {
      if (lines[i][c] === "{") {
        open.push({ start: i + 1, end: lines.length, indent: open.length });
      } else if (lines[i][c] === "}" && open.length) {
        let done = open.pop();
        done.end = i + 1;
        blocks.push(done);
      }
    }
  }

  return blocks.concat(open);
};

/**
 * Scans a source file for the structure the filters cannot see.
 * @param {string} data Code File.
 * @param {string} extension The file's extension, e.g. ".py".
 * @returns {Object} source, the file as it was read; masked, the same with
 *   comments and strings blanked out, keeping its length and line breaks;
 *   blocks, every block as { start, end, indent } numbered from 1 and
 *   innermost last; and known, false for an extension languages.js does not
 *   list, whose source is returned untouched.
 */
const scanStructure = function (data, extension) {
  let language = LANGUAGES[extension];
  if (!language) return { source: data, masked: data, blocks: [], known: false };

  let masked = maskSource(data, language);
  let lines = masked.split("\n");
  let blocks = [];
  if (language.nesting === "indent") blocks = indentBlocks(lines);
  else if (language.nesting === "brace") blocks = braceBlocks(lines);
  blocks.sort((a, b) => a.start - b.start || b.end - a.end);

  return { source: data, masked, blocks, known: true };
};

module.exports = { scanStructure };
