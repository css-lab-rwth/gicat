/**
 * Runs a language description over real files and reports what it masked.
 * Sample lines are returned with what survived, since a marker that matches
 * too much only shows up there. Comments and strings are counted separately.
 */
const { scanWith } = require("./scanStructure");

const SAMPLE_SIZE = 5;

/**
 * Counts lines that `after` masked more than `before`, and samples them. The
 * sample quotes the original source line, not the partly masked one.
 * @param {string} name The file's name, carried into each sample.
 * @param {Array<string>} source The file, split on newlines, for display.
 * @param {Array<string>} before A mask of it, split the same way.
 * @param {Array<string>} after A mask that blanked more than before did.
 * @param {Array<Object>} samples Collected as { name, line, text, left }, at
 *   most SAMPLE_SIZE of them. Modified in place.
 * @returns {number} How many lines differ, whether or not they were sampled.
 */
const changedLines = function (name, source, before, after, samples) {
  let count = 0;

  for (let i = 0; i < before.length; i++) {
    if (!before[i].trim() || after[i] === before[i]) continue;
    count++;
    if (samples.length < SAMPLE_SIZE) {
      samples.push({
        name: name,
        line: i + 1,
        text: source[i].replace(/\s+$/, ""),
        left: after[i].replace(/\s+$/, ""),
      });
    }
  }

  return count;
};

/**
 * Runs a language description over some files.
 * @param {Array<Object>} files Entries of { name, source }.
 * @param {Object} language A language description, shaped as languages.js.
 * @returns {Object} files and lines, how much was read; commented and quoted,
 *   how many lines lost text to a comment and to a string; comments and texts,
 *   up to five of each as { name, line, text, left }; opened and closed, how
 *   many blocks were found and how many closed. Few closed usually means the
 *   closer is wrong.
 */
const checkLanguage = function (files, language) {
  let report = {
    files: 0,
    lines: 0,
    commented: 0,
    quoted: 0,
    comments: [],
    texts: [],
    opened: 0,
    closed: 0,
  };

  // Same description minus comment markers, so this pass masks strings only.
  // firstColumn must be cleared too or Fortran comments count as strings.
  let withoutComments = Object.assign({}, language, {
    line: [],
    block: [],
    firstColumn: [],
  });

  for (let file of files || []) {
    let scan = scanWith(file.source, language);
    let source = file.source.split("\n");
    let masked = scan.masked.split("\n");
    let quoted = scanWith(file.source, withoutComments).masked.split("\n");

    report.files++;
    report.lines += source.length;
    report.quoted += changedLines(
      file.name,
      source,
      source,
      quoted,
      report.texts
    );
    report.commented += changedLines(
      file.name,
      source,
      quoted,
      masked,
      report.comments
    );

    for (let block of scan.blocks) {
      report.opened++;
      if (block.closed) report.closed++;
    }
  }

  return report;
};

module.exports = { checkLanguage };
