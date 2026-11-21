/**
 * Checks that a package's filters and its language description cover the same
 * file types. A mismatch produces no error, only a worse graph, so it is
 * reported here.
 */
const { LANGUAGES } = require("./languages");

/**
 * The file extensions a set of node filters targets, each once.
 * @param {Array<Object>} nodeFilters Node filters, loaded or being built.
 * @returns {Array<string>} The extensions, in the order first seen.
 */
const targeted = function (nodeFilters) {
  let extensions = [];
  for (let filter of nodeFilters || []) {
    if (filter.extension && extensions.indexOf(filter.extension) < 0) {
      extensions.push(filter.extension);
    }
  }
  return extensions;
};

/**
 * Finds a known extension that differs only in case (".C" vs ".c"); the
 * scanner treats those as different types.
 * @param {string} extension The extension to place.
 * @param {Array<string>} known Every extension something describes.
 * @returns {string} The known extension it matches but for case, or "".
 */
const sameButForCase = function (extension, known) {
  let lower = extension.toLowerCase();
  for (let candidate of known) {
    if (candidate !== extension && candidate.toLowerCase() === lower) {
      return candidate;
    }
  }
  return "";
};

/**
 * Reports what a package says about itself that does not add up.
 * @param {Array<Object>} nodeFilters The package's node filters.
 * @param {Object} [declared] Languages the package describes, keyed by
 *   extension.
 * @returns {Object} undescribed, extensions the filters target that nothing
 *   describes; unused, extensions described that no filter targets; and
 *   caseMismatch, entries of { used, known } where an extension differs from a
 *   described one only in case.
 */
const checkPackage = function (nodeFilters, declared) {
  let described = Object.keys(declared || {});
  let known = Object.keys(LANGUAGES).concat(described);
  let used = targeted(nodeFilters);

  let undescribed = used.filter((extension) => known.indexOf(extension) < 0);
  let unused = described.filter((extension) => used.indexOf(extension) < 0);

  let caseMismatch = [];
  for (let extension of undescribed.concat(unused)) {
    let match = sameButForCase(extension, known);
    if (match) caseMismatch.push({ used: extension, known: match });
  }

  return { undescribed, unused, caseMismatch };
};

module.exports = { checkPackage };
