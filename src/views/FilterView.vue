<template>
  <v-main>
    <div class="filters">
      <h1>This is the filter page</h1>
      <div>
        <br />
        <!-- Said here rather than in the warning dialogs, which only need to
             say what to do next. -->
        <div>
          You can select more than one package. Each package you select adds its
          filters to the ones already loaded; it does not replace them.
        </div>
        <br />
        <v-btn @click="selectFilterPackage()" prepend-icon="$fileSearch">
          Select Filter Package
        </v-btn>
        <br /><br />
        <v-btn @click="resetFiltersButton()" prepend-icon="$arrowDownLeft">
          Reset Filters
        </v-btn>
      </div>
      <br />
      <div>
        <div>Current filters:</div>
        <ul>
          <li v-for="filter in getFilters" v-bind:key="filter.id">
            {{ filter.name }}
          </li>
        </ul>
      </div>
    </div>
  </v-main>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
const { dialog } = require("@electron/remote");
const ce = window.ce;

export default {
  data() {
    return {};
  },
  name: "FilterView",
  components: {},
  computed: {
    // store
    ...mapGetters([
      "getRepoPath",
      "getNodes",
      "getEdges",
      "getGraph",
      "getNodeFilters",
      "getEdgeFilters",
      "getFilters",
    ]),
  },
  methods: {
    // store
    ...mapActions([
      "setRepoPath",
      "setNodes",
      "setEdges",
      "setGraph",
      "addNodeFilter",
      "addEdgeFilter",
      "addDeclaredLanguage",
      "resetFilters",
    ]),

    /**
     * Opens a dialog to select a filter package file and loads it.
     * @returns {Promise<void>}
     */
    async selectFilterPackage() {
      let dialogReturn = await dialog.showOpenDialog({
        properties: ["openFile"],
      });
      let path = dialogReturn.filePaths[0];
      if (path && path != "") {
        this.loadFilterPackage(path);
      }
    },

    /**
     * Resets all applied filters by calling the resetFilters action.
     * @return {void}
     */
    resetFiltersButton() {
      this.resetFilters();
    },

    /**
     *  Loads a filter package from the specified path and adds its node and edge filters to the store.
     * @param filterPackagePath {string} - The file path of the filter package to load.
     * @returns {Promise<void>}
     */
    async loadFilterPackage(filterPackagePath) {
      if (!filterPackagePath) {
        console.warn("No path assigned");
        return;
      }
      const filterPackage = await ce.loadJSON(filterPackagePath);
      // Keep the package's language description for file types GICAT lacks.
      if (filterPackage.language) {
        await this.addDeclaredLanguage(filterPackage.language);
      }
      for (const nodeFilter of filterPackage.nodeFilterList) {
        await this.addNodeFilter(nodeFilter);
      }
      for (const edgeFilter of filterPackage.edgeFilterList) {
        await this.addEdgeFilter(edgeFilter);
      }
    },
  },
};
</script>

<style scoped>
/* Keep lines readable on wide windows. */
.filters {
  max-width: 70ch;
  margin: 0 auto;
  padding: 0 16px;
}

/* The list is centred, so bullets would sit far from their names. */
.filters ul {
  list-style: none;
  padding: 0;
}
</style>
