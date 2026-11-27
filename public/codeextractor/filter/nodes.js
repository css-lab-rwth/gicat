/* eslint-disable no-unused-vars */
/* eslint-disable no-undef */
let helper = require("./helper/regExHelper");
let fs = require("fs");
let util = require("util");
let readFile = util.promisify(fs.readFile);
let matchAll = require("string.prototype.matchall");
let { scanStructure } = require("./helper/scanStructure");

const NOTEBOOK_EXTENSION = ".ipynb";

/**
 * Extracts the executable source from a Jupyter/Colab notebook.
 *
 * A notebook is nested JSON, not source code, so a regular expression run over
 * the raw file also matches markdown cells and stored cell outputs. Those are
 * separated structurally here instead: only code cells are read, and their
 * outputs are never looked at. The concatenated result is ordinary source, so
 * the existing language filters apply to it unchanged.
 *
 * Note that line numbers then refer to the concatenated code rather than to a
 * position in the .ipynb file.
 * @param {string} raw Contents of the .ipynb file.
 * @param {string} expectedExtension File extension the filter targets, e.g. ".py".
 * @returns {string|null} The code cells joined together, or null when the
 * notebook is unreadable or written in another language.
 */
const ipynbToSource = function (raw, expectedExtension) {
  let notebook;
  try {
    notebook = JSON.parse(raw);
  } catch (e) {
    console.warn("Notebook could not be parsed and was skipped: " + e.message);
    return null;
  }
  // Apply a filter only to notebooks of its own language.
  let info = (notebook.metadata && notebook.metadata.language_info) || {};
  let notebookExtension = info.file_extension || ".py";
  if (expectedExtension && notebookExtension !== expectedExtension) {
    return null;
  }
  return (notebook.cells || [])
    .filter((cell) => cell.cell_type === "code")
    .map((cell) =>
      Array.isArray(cell.source) ? cell.source.join("") : cell.source || ""
    )
    .join("\n");
};

/**
 * This function extracts the RegEx from the given node filter and selects all file-nodes with a matching file extension as eligible.
 * Then runs the addNodeToGraph function to resolve the Promise and add the data to the file-node.
 * @param {Object} graph The current graph Object.
 * @param {Object} filter The node filter Object.
 * @param {Object} [declared] Languages the loaded packages described, keyed by
 *   extension, for file types GICAT does not ship with.
 * @returns After all eligible file-nodes were processed.
 */
exports.filterNode = async function (graph, filter, declared) {
  // "regex" may be one pattern or several, so that a filter can cope with a
  // project where the same declaration is written more than one way.
  let patterns = Array.isArray(filter.regex) ? filter.regex : [filter.regex];
  let filterRegExps = patterns.map((pattern) => RegExp.fromString(pattern));
  // Set all file-nodes to be modified by the specific filter (for all eligible
  // files). Notebooks are included too: their code cells are written in the
  // filter's language even though the file extension is .ipynb.
  let eligibleFiles = graph.nodes.filter(
    (el) =>
      el.meta.file &&
      (el.meta.extension === filter.extension ||
        el.meta.extension === NOTEBOOK_EXTENSION)
  );
  // For every eligible file add data to file-node
  await Promise.all(
    eligibleFiles.map(async (e) => {
      let data = await readFile(e.id, "utf-8");
      if (e.meta.extension === NOTEBOOK_EXTENSION) {
        data = ipynbToSource(data, filter.extension);
        if (data === null) return;
      }
      // Scanning is per file, not per filter: the result is kept on the graph
      // so ten filters do not mean ten passes over the same source. Notebooks
      // are skipped because their source depends on which filter asked for it.
      let scan;
      if (e.meta.extension === NOTEBOOK_EXTENSION) {
        scan = scanStructure(data, filter.extension, declared);
      } else {
        if (!graph.meta.scans) graph.meta.scans = {};
        scan = graph.meta.scans[e.id];
        if (!scan) {
          scan = scanStructure(data, e.meta.extension, declared);
          graph.meta.scans[e.id] = scan;
        }
      }
      // A declaration matched by more than one pattern collapses to one node,
      // because the identity does not depend on which pattern found it.
      for (let filterRegExp of filterRegExps) {
        addNodeToGraph(graph, filterRegExp, filter, e, scan);
      }
    })
  );
  return;
};

/**
 * Blanks out all occurrences of the Regular Expressions inside the data.
 *
 * Empty entries are skipped: the shipped filters carry an "exclude": [""]
 * placeholder, and an empty pattern would otherwise match everywhere.
 *
 * The matched text is replaced with its own line breaks rather than with
 * nothing, so every later line keeps its original number. Deleting a
 * multi-line docstring outright would shift every following line upwards and
 * the recorded line numbers — which "open in editor" jumps to — would point at
 * the wrong place.
 * @param {Array<string>} excludes Exclude RegEx strings.
 * @param {string} data Code File.
 * @returns The data with every excluded region blanked out.
 */
const replaceExcludes = function (excludes, data) {
  for (exclude of excludes) {
    if (!exclude) continue;
    let r = RegExp.fromString(exclude);
    data = data.replace(r, (match) => match.replace(/[^\n]/g, ""));
  }

  return data;
};

/**
 * Finds the last line of the block opening on a given line.
 * @param {Array<Object>} blocks Blocks from scanStructure().
 * @param {number} line The line the declaration starts on.
 * @returns {number} The block's last line, or the same line when it opens none.
 */
const blockEnd = function (blocks, line) {
  let block = blocks.find((b) => b.start === line);
  return block ? block.end : line;
};

/**
 * Finds the block a line sits inside.
 *
 * Identity is built from this, not from the containing node, because the node
 * holding a declaration may not exist yet: filters run one after another and a
 * method can be found before its class. The block is known straight away.
 * @param {Array<Object>} blocks Blocks from scanStructure().
 * @param {number} line The line the declaration starts on.
 * @returns {number} The enclosing block's first line, or 0 at the top level.
 */
const enclosingBlock = function (blocks, line) {
  let start = 0;
  for (let block of blocks) {
    if (block.start < line && line <= block.end && block.start > start) {
      start = block.start;
    }
  }
  return start;
};

/**
 * Finds which line of the file a match begins on.
 *
 * The offset used is the first non-space character of the match, not the match
 * itself. Patterns commonly open with "^\s*", and \s matches a line break, so a
 * match can start on the blank lines above the declaration it found. Reporting
 * that offset would send "open in editor" to the wrong line.
 * @param {string} data Code File.
 * @param {Object} matchData A single match produced by the filter's RegExp.
 * @returns {number} The line number, counting from 1.
 */
const lineOf = function (data, matchData) {
  let offset = matchData.index;
  let text = matchData[0];
  for (let i = 0; i < text.length && /\s/.test(text[i]); i++) {
    offset++;
  }
  let line = 1;
  for (let i = 0; i < offset; i++) {
    if (data.charCodeAt(i) === 10) line++;
  }
  return line;
};

/**
 * Adds nodes to the graph based on the matches of the RegExp in the data of the file-node.
 * @param {Object} graph The current graph object.
 * @param {RegExp} regExp A Regular Expression.
 * @param {Object} filter A valid node filter.
 * @param {Object} fileNode A node of the graph representing a file.
 * @param {Object} scan The file's scanStructure() result.
 * @returns After the nodes were added to the graph.
 */
const addNodeToGraph = function (graph, regExp, filter, fileNode, scan) {
  // Match on the masked text, so nothing inside a comment or string is found.
  // A language not covered yet comes back unmasked, and its exclude patterns
  // are the only filter. matchRaw skips masking for a regex that must see
  // string contents, e.g. (\S+) on a quoted #include name.
  let data = filter.matchRaw === true ? scan.source : scan.masked;
  if (!scan.known && filter.exclude) {
    data = replaceExcludes(filter.exclude, data);
  }
  // Matched across the whole file, so a header wrapped onto two lines is found.
  // Captured values come from the source at the same offsets, because masking
  // blanks strings inside a label; excludes delete text, so only when the
  // lengths still match.
  let fromSource = data.length === scan.source.length;
  let withIndices = new RegExp(
    regExp.source,
    regExp.flags.replace("d", "") + "d"
  );
  let matches = [];
  for (let matchData of matchAll(data, withIndices)) {
    matches.push({
      matchData,
      lineIndex: lineOf(data, matchData),
    });
  }
  // for every match
  for (match of matches) {
    // define every predefined attribute
    let attributes = {};
    for (a in filter.attributes) {
      // by trying to match the index to the attribute
      for (index of filter.attributes[a]) {
        if (match.matchData[index]) {
          let at = fromSource && match.matchData.indices[index];
          attributes[a] = at
            ? scan.source.slice(at[0], at[1])
            : match.matchData[index];
          break;
        }
      }
    }
    // Generates the String of an attribute Object entry
    let attributesToString = function (obj) {
      let arr = Object.keys(obj).reduce(function (res, v) {
        return res.concat(obj[v]);
      }, []);
      return arr.toString();
    };
    // The enclosing block is part of the identity. Without it two classes in
    // one file that both declare fit() produce the same id, and the second is
    // dropped — so one class ends up looking as though it has no methods.
    let idStringTemp =
      fileNode.id +
      "|" +
      filter.id +
      "|" +
      enclosingBlock(scan.blocks, match.lineIndex) +
      "|" +
      attributesToString(attributes);
    // Handles duplicates. Two declarations in one file that carry the same
    // attribute values collapse into a single node, so the count is recorded on
    // the graph — otherwise there is no way to report how many symbols were
    // dropped.
    if (graph.nodes.some((e) => e.id === idStringTemp)) {
      if (!graph.meta) graph.meta = {};
      if (!graph.meta.duplicates) graph.meta.duplicates = {};
      graph.meta.duplicates[filter.id] =
        (graph.meta.duplicates[filter.id] || 0) + 1;
      console.warn("duplicate node skipped: " + idStringTemp);
      continue;
    }
    // Actual generation of a node
    // If a label Attribute exists in the filter file: generate the label as expected
    let generatedLabel = filter.labelAttribute
      ? filter.label + ": " + attributes[filter.labelAttribute]
      : filter.label;
    //create new node
    let newNode = {
      id: idStringTemp,
      label: generatedLabel,
      group: fileNode.id,
      meta: {
        color: filter.style.color,
        filterID: filter.id,
        matches: attributes,
        line: match.lineIndex,
        // Last line this declaration covers, taken from the block the scanner
        // found opening on its line. attachParents() uses it to work out which
        // node holds which.
        endLine: blockEnd(scan.blocks, match.lineIndex),
      },
    };
    //create edge
    graph.nodes.push(newNode);
    let newEdge = {
      from: idStringTemp,
      to: fileNode.id,
      meta: {
        filterID: filter.id,
        color: filter.style.color,
      },
    };
    graph.edges.push(newEdge);
  }
  return;
};

/**
 * Records the dotted path of each node, e.g. "KMeans.fit".
 *
 * An edge filter compares attribute values, so a bare method name links every
 * definition of it to every other. Naming the containers it sits in makes the
 * name specific enough to compare, which is what "qualified" turns on.
 * @param {Array<Object>} nodes Every filter node of one file.
 */
const addQualifiedNames = function (nodes) {
  let byId = {};
  for (let node of nodes) byId[node.id] = node;

  for (let node of nodes) {
    let parts = [];
    let current = node;
    // Stop at a depth no real source reaches, so a cycle cannot hang this.
    for (let depth = 0; current && depth < 64; depth++) {
      let own = current.meta.matches[Object.keys(current.meta.matches)[0]];
      parts.unshift(own);
      current = byId[current.meta.parent];
    }
    node.meta.qualifiedName = parts.join(".");
  }
};

/**
 * Re-points each filter node at the declaration containing it.
 *
 * Every filter node is first attached to its file, because when it is created
 * the node that holds it may not exist yet: the filters run one after another,
 * and a method can be found before the class around it. Once they have all run
 * this pass moves each node to the innermost node whose lines enclose it, so a
 * method hangs off its class rather than off the file.
 *
 * Call it after the last node filter and before any edge filter.
 * @param {Object} graph The current graph object.
 * @returns {number} How many nodes were moved off their file. The application
 *   ignores it; the test harness reports it to measure a change to this pass.
 */
exports.attachParents = function (graph) {
  let byFile = {};
  for (let node of graph.nodes) {
    if (!node.meta.filterID) continue;
    (byFile[node.group] = byFile[node.group] || []).push(node);
  }

  let moved = 0;
  for (let file of Object.keys(byFile)) {
    let candidates = byFile[file];
    for (let node of candidates) {
      // Innermost wins, so prefer the container starting closest above.
      let parent = null;
      for (let other of candidates) {
        if (other === node) continue;
        if (other.meta.line >= node.meta.line) continue;
        if (other.meta.endLine < node.meta.line) continue;
        if (!parent || other.meta.line > parent.meta.line) parent = other;
      }
      if (!parent) continue;
      let edge = graph.edges.find(
        (e) => e.from === node.id && e.to === file && e.meta && e.meta.filterID
      );
      if (!edge) continue;
      edge.to = parent.id;
      node.meta.parent = parent.id;
      moved++;
    }
    addQualifiedNames(candidates);
  }
  return moved;
};
