/**
 * Works out, before a graph is drawn, whether the loaded filters can tell the
 * user anything about the project they picked.
 *
 * Three questions are asked of three sets of file extensions: the ones present
 * in the project, the ones the filter collection covers at all, and the ones
 * the loaded filters apply to. No language is ever named or guessed at.
 */

/**
 * Extensions the companion filter collection has a package for. Generated from
 * the collection; update it when the collection gains a language.
 * @see {@link https://github.com/css-lab-rwth/gicat-filter-collection}
 */
const COVERED_EXTENSIONS = [
  ".R",
  ".c",
  ".cpp",
  ".cs",
  ".f",
  ".f90",
  ".java",
  ".lean",
  ".ml",
  ".py",
  ".scala",
  ".sig",
  ".sml",
  ".ts",
];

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
 *
 * "notCovered" is tested first: when nothing in the collection applies to this
 * project, telling the user to load a different package would not help them.
 * @param {Object} graph The current graph object, after getGraph().
 * @param {Array<Object>} nodeFilters The node filters currently loaded.
 * @returns {Object} An object with:
 *   level    "ok", "partial", "noneLoaded", "noneApply" or "notCovered";
 *   present  every extension in the project that the collection covers, as
 *            { extension, count }, most files first;
 *   other    the same for extensions nothing covers;
 *   loaded   the extensions the loaded filters apply to;
 *   unloaded the covered extensions no loaded filter reads.
 */
const checkCoverage = function (graph, nodeFilters) {
  let counts = countExtensions(graph);
  let covered = [];
  let other = [];
  for (let extension of Object.keys(counts)) {
    let entry = { extension, count: counts[extension] };
    // A notebook is read with whichever language filter asked for it, so it
    // counts as covered whenever anything is.
    if (
      COVERED_EXTENSIONS.indexOf(extension) >= 0 ||
      extension === NOTEBOOK_EXTENSION
    ) {
      covered.push(entry);
    } else {
      other.push(entry);
    }
  }
  covered.sort((a, b) => b.count - a.count);
  other.sort((a, b) => b.count - a.count);

  let loaded = [];
  for (let filter of nodeFilters || []) {
    if (filter.extension && loaded.indexOf(filter.extension) < 0) {
      loaded.push(filter.extension);
    }
  }

  // File types in the project that a package exists for but no loaded filter
  // will read. A notebook is left out: it is read by whichever language
  // filter claimed it rather than by a package of its own.
  let unloaded = covered.filter(
    (e) =>
      e.extension !== NOTEBOOK_EXTENSION && loaded.indexOf(e.extension) < 0
  );

  let level;
  if (!covered.length) {
    level = "notCovered";
  } else if (!loaded.length) {
    level = "noneLoaded";
  } else if (!covered.some((e) => loaded.indexOf(e.extension) >= 0)) {
    level = "noneApply";
  } else if (unloaded.length) {
    // Something matched, so the graph will have contents, but only for part
    // of the project. Saying nothing here reads as full coverage.
    level = "partial";
  } else {
    level = "ok";
  }

  return { level, present: covered, other, loaded, unloaded };
};

module.exports = { checkCoverage };
