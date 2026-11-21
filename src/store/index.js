import { createStore } from "vuex";

export default createStore({
  state: {
    // general program
    repoPath: "",
    editorPath: "",
    isVsCode: false,
    // graph
    nodes: [],
    edges: [],
    // filters
    nodeFilters: [],
    edgeFilters: [],
    // Languages declared by loaded packages, keyed by extension.
    declaredLanguages: {},
  },
  getters: {
    getDrawer: (state) => {
      return state.drawer;
    },
    // general program
    getRepoPath: (state) => {
      return state.repoPath;
    },
    getEditorPath: (state) => {
      return state.editorPath;
    },
    getIsVsCode: (state) => {
      return state.isVsCode;
    },
    // graph
    getNodes: (state) => {
      return state.nodes;
    },
    getEdges: (state) => {
      return state.edges;
    },
    getGraph: (getters) => {
      return {
        nodes: getters.getNodes,
        edges: getters.getEdges,
      };
    },
    // filters
    getNodeFilters: (state) => {
      return state.nodeFilters || [];
    },
    getEdgeFilters: (state) => {
      return state.edgeFilters || [];
    },
    getFilters: (state) => {
      return [].concat(state.nodeFilters).concat(state.edgeFilters);
    },
    getDeclaredLanguages: (state) => {
      return state.declaredLanguages || {};
    },
  },
  mutations: {
    // general program
    mutateSetRepoPath(state, payload) {
      state.repoPath = payload;
    },
    mutateSetEditorPath(state, payload) {
      state.editorPath = payload;
    },
    mutateSetIsVsCode(state, payload) {
      state.isVsCode = payload;
    },
    // graph
    mutateNodes(state, payload) {
      state.nodes = payload.nodes;
    },
    mutateEdges(state, payload) {
      state.edges = payload.edges;
    },
    // filters
    mutateAddNodeFilter(state, payload) {
      state.nodeFilters.push(payload);
    },
    mutateAddEdgeFilter(state, payload) {
      state.edgeFilters.push(payload);
    },
    mutateAddDeclaredLanguage(state, payload) {
      if (!payload || !payload.extension) return;
      state.declaredLanguages[payload.extension] = payload;
    },
    mutateResetFilters(state) {
      state.nodeFilters = [];
      state.edgeFilters = [];
      // A declared language only applies while its package is loaded.
      state.declaredLanguages = {};
    },
  },
  actions: {
    // general program
    setRepoPath({ commit }, payload) {
      commit("mutateSetRepoPath", payload);
    },
    setEditorPath({ commit }, payload) {
      commit("mutateSetEditorPath", payload);
    },
    setIsVsCode({ commit }, payload) {
      commit("mutateSetIsVsCode", payload);
    },
    // graph
    setNodes({ commit }, payload) {
      commit("mutateNodes", payload);
    },
    setEdges({ commit }, payload) {
      commit("mutateEdges", payload);
    },
    setGraph({ commit }, payload) {
      commit("mutateNodes", payload);
      commit("mutateEdges", payload);
    },
    // filters
    addNodeFilter({ commit }, payload) {
      commit("mutateAddNodeFilter", payload);
    },
    addEdgeFilter({ commit }, payload) {
      commit("mutateAddEdgeFilter", payload);
    },
    addDeclaredLanguage({ commit }, payload) {
      commit("mutateAddDeclaredLanguage", payload);
    },
    addFilter({ commit }, payload) {
      console.log(commit);
      console.log("TODO!!! check what filter type and commit");
      console.log(payload.filter);
    },
    resetFilters({ commit }) {
      commit("mutateResetFilters");
    },
  },
  modules: {},
});
