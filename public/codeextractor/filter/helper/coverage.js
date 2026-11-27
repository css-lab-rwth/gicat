/**
 * Checks, before drawing, which file types the loaded filters can read.
 *
 * For each file type: is it read by a loaded filter, and is its language
 * described? The app cannot see the filter collection, so it never claims a
 * package exists for a type.
 */

const { LANGUAGES } = require("./languages");

const NOTEBOOK_EXTENSION = ".ipynb";

// Data, docs, config and build output: no filter reads these, so they are not
// a coverage gap. Anything not listed is assumed to be source and reported.
// shortcut: a fixed list; an unlisted data format shows as uncovered until added here.
const NOT_SOURCE = [
  ".txt",
  ".md",
  ".rst",
  ".log",
  ".csv",
  ".tsv",
  ".json",
  ".xml",
  ".yml",
  ".yaml",
  ".toml",
  ".ini",
  ".cfg",
  ".conf",
  ".lock",
  ".gitignore",
  ".gitattributes",
  ".gitmodules",
  ".dat",
  ".pkl",
  ".pickle",
  ".npy",
  ".npz",
  ".h5",
  ".hdf5",
  ".nc",
  ".fit",
  ".fits",
  ".mat",
  ".parquet",
  ".db",
  ".sqlite",
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".svg",
  ".ico",
  ".bmp",
  ".tif",
  ".tiff",
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".zip",
  ".gz",
  ".tar",
  ".tgz",
  ".bz2",
  ".xz",
  ".7z",
  ".o",
  ".obj",
  ".a",
  ".so",
  ".dll",
  ".dylib",
  ".exe",
  ".class",
  ".jar",
  ".pyc",
  ".pyo",
  ".whl",
];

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

  let analysable = (extension) =>
    NOT_SOURCE.indexOf(extension.toLowerCase()) < 0;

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
  if (!present.length && !other.length) {
    // No source files at all, so nothing to warn about.
    level = "ok";
  } else if (!loaded.length) {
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
