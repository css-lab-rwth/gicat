/* eslint-disable prettier/prettier */
/* eslint-disable no-undef */

// "file" in place of a node filter id means the project's own files, compared by
// file name. It lets an include point at the header it names.
const FILES = "file";

/**
 * The nodes one end of an edge filter can start or end at.
 * @param {Object} graph The generated graph.
 * @param {Object} end The filter's "from" or "to": { nodeFilterID, attribute }.
 * @returns {Array<Object>} The nodes of that filter that have the attribute, or
 *   every file node when the end is "file".
 */
const eligible = function (graph, end) {
  if (end.nodeFilterID === FILES) return graph.nodes.filter((el) => el.meta.file);
  return graph.nodes.filter(
    (el) => el.meta.filterID === end.nodeFilterID && el.meta.matches[end.attribute]
  );
};

/**
 * The value an edge filter compares on a node.
 * @param {Object} node A graph node.
 * @param {Object} end The filter's "from" or "to".
 * @param {boolean} qualified Compare dotted paths such as KMeans.fit.
 * @returns {string} The file name for a file node, else the attribute value.
 */
const valueOf = function (node, end, qualified) {
  if (end.nodeFilterID === FILES) return node.label;
  return qualified ? node.meta.qualifiedName : node.meta.matches[end.attribute];
};

/**
 * This function creates edges between nodes based on the given edge filter.
 * It first determines all eligible source and target nodes based on the filter criteria.
 * Then it calls the createEdges function to generate the edges between these nodes.
 * @param {ObjectConstructor} graph The generated graph
 * @param {JSON} filter A generated filter file.
 * @returns After edges were created.
 */
exports.filterEdge = async function (graph, filter) {
  /*
  Only nodes which have the given filter metadata are considered for edge creation:
    1. they need to have the specific filter tag
    2. they need to have the attribute the edge filter is looking for (depending on from/to)
  */
  let eligibleNodesFrom = eligible(graph, filter.from);
  let eligibleNodesTo = eligible(graph, filter.to);
  try {
    await createEdges(graph, eligibleNodesFrom, eligibleNodesTo, filter);
  } catch (e) {
    console.warn(e);
    throw (
      "An error has occurred while creating the edges of filter " + filter.id
    );
  }
  return;
};

/**
 * Decides whether two attribute values should be linked.
 *
 * The default is strict equality. A source value may still list several targets
 * (multiple inheritance, "Base, Mixin"), so it is split on commas first. Purely
 * substring matching was the previous behaviour and is still available per
 * filter via "mode": "contains" — it links "BaseEstimator" to "Base", which is
 * usually a false positive.
 *
 * Some languages ignore letter case: Fortran accepts CALL SOLVE and
 * SUBROUTINE Solve as the same routine, and the captured text keeps whatever
 * casing the source happened to use. Filters for those languages set
 * "caseInsensitive": true so the two still match.
 * @param {string} fromValue Attribute value of the source node.
 * @param {string} toValue Attribute value of the target node.
 * @param {string} mode Either "contains" or "strict" (the default).
 * @param {boolean} caseInsensitive Compare the values ignoring letter case.
 * @returns {boolean} True if an edge should be created.
 */
const matchesAttribute = function (fromValue, toValue, mode, caseInsensitive) {
  if (typeof fromValue !== "string" || typeof toValue !== "string") {
    return false;
  }
  const normalise = (value) => (caseInsensitive ? value.toLowerCase() : value);
  const from = normalise(fromValue);
  const to = normalise(toValue);
  if (mode === "contains") {
    return from.includes(to) || to.includes(from);
  }
  return from
    .split(",")
    .map((part) => part.trim())
    .includes(to.trim());
};

/**
 * Helper function to create the actual edges for edge filters from the eligible nodes which are being determined through the filterEdge function.
 * For every eligible source node it checks for each eligible target node if an edge should be created.
 * @param {ObjectConstructor} graph The graph data of the current graph with all its nodes and edges.
 * @param {Array} eligibleNodesFrom A list of eligible source nodes determined by the filterEdge function.
 * @param {Array} eligibleNodesTo A list of eligible target nodes determined by the filterEdge function.
 * @param {ObjectConstructor} filter The edge filter for which the edges should be created.
 */
const createEdges = async function (
  graph,
  eligibleNodesFrom,
  eligibleNodesTo,
  filter
) {
  const mode = filter.mode === "contains" ? "contains" : "strict";
  const caseInsensitive = filter.caseInsensitive === true;
  // Both default to off, so a package written before these existed behaves
  // exactly as it did. "qualified" compares KMeans.fit rather than fit, and
  // "scope" refuses to link declarations that live in different files.
  const qualified = filter.qualified === true;
  const sameFileOnly = filter.scope === "file";
  // Without this a node whose attribute matches its own draws an edge to
  // itself. The filter files carry the key; it was never read until now.
  const allowLoop = filter["allow-loop"] === true;
  for (nodeFrom of eligibleNodesFrom) {
    for (nodeTo of eligibleNodesTo) {
      if (!allowLoop && nodeFrom.id === nodeTo.id) continue;
      if (sameFileOnly && nodeFrom.group !== nodeTo.group) continue;
      if (
        matchesAttribute(
          valueOf(nodeFrom, filter.from, qualified),
          valueOf(nodeTo, filter.to, qualified),
          mode,
          caseInsensitive
        )
      ) {
        graph.edges.push({
          from: nodeFrom.id,
          to: nodeTo.id,
          label: filter.label,
          meta: {
            filter: filter.id,
            color: filter.style.color,
          },
          arrows: "to",
        });
      }
    }
  }
};
