/**
 * Checks, before drawing, which file types the loaded filters can read.
 *
 * For each file type: is it read by a loaded filter, and is its language
 * described? The app cannot see the filter collection, so it never claims a
 * package exists for a type.
 */

const { LANGUAGES } = require("./languages");

const NOTEBOOK_EXTENSION = ".ipynb";

/**
 * Counts the files of each extension in a graph.
 * @param {Object} graph The current graph object.
 * @returns {Object} Extension to number of files.
 */
const countExtensions = function (graph) {
  let counts = {};
  for (let node of graph.nodes) {
    if (!node.meta.file || !node.meta.extension) continue;
    counts[node.meta.extension] = (counts[node.meta.extension] || 0) + 1;
  }
  return counts;
};

/**
 * Decides which warning, if any, the user should see before the graph is drawn.
 * @param {Object} graph The current graph object, after getGraph().
 * @param {Array<Object>} nodeFilters The node filters currently loaded.
 * @param {Object} [declared] Languages the loaded packages described, keyed by
 *   extension, for file types GICAT does not ship a description of.
 * @returns {Object} An object with:
 *   level    "ok", "partial", "noneLoaded" or "noneApply";
 *   present  every file type a loaded filter reads, as { extension, count },
 *            most files first;
 *   other    the same for file types no loaded filter reads;
 *   loaded   the extensions the loaded filters apply to;
 *   unloaded the same as other, kept under its old name;
 *   undescribed the extensions a loaded filter reads that no language
 *            describes (results degraded, not missing).
 */
const checkCoverage = function (graph, nodeFilters, declared) {
  let counts = countExtensions(graph);
  let described = Object.keys(declared || {});

  let loaded = [];
  for (let filter of nodeFilters || []) {
    if (filter.extension && loaded.indexOf(filter.extension) < 0) {
      loaded.push(filter.extension);
    }
  }

  // Notebooks have no package of their own; any loaded filter reads them.
  let isRead = (extension) =>
    loaded.indexOf(extension) >= 0 ||
    (extension === NOTEBOOK_EXTENSION && loaded.length > 0);

  // Only source types count as uncovered; .txt, .pkl etc. never get a filter.
  let analysable = (extension) =>
    !!LANGUAGES[extension] || described.indexOf(extension) >= 0;

  let present = [];
  let other = [];
  for (let extension of Object.keys(counts)) {
    let entry = { extension, count: counts[extension] };
    if (isRead(extension)) present.push(entry);
    else if (analysable(extension)) other.push(entry);
  }
  present.sort((a, b) => b.count - a.count);
  other.sort((a, b) => b.count - a.count);

  // Read but undescribed: matches still appear, but comments are not masked
  // and nothing nests.
  let undescribed = present
    .map((e) => e.extension)
    .filter(
      (extension) =>
        extension !== NOTEBOOK_EXTENSION &&
        !LANGUAGES[extension] &&
        described.indexOf(extension) < 0
    );

  let level;
  if (!loaded.length) {
    level = "noneLoaded";
  } else if (!present.length) {
    level = "noneApply";
  } else if (other.length) {
    level = "partial";
  } else {
    level = "ok";
  }

  return { level, present, other, loaded, unloaded: other, undescribed };
};

module.exports = { checkCoverage };
