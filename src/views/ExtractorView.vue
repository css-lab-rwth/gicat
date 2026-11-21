<template>
  <v-main>
    <div class="extractor">
      <div>
        <br />
        <v-btn @click="openDir()" prepend-icon="$folderArrowUp"
          >Open Repository
        </v-btn>
        <br />
        <br />
        <div>Current path:</div>
        <div>{{ getRepoPath }}</div>
        <br />
        <v-btn
          id="startVisButton"
          prepend-icon="$folderArrowDown"
          @click="startVisualization()"
          :disabled="!isRepoPathEmpty"
          >Start Visualization
        </v-btn>
      </div>
    </div>

    <!-- One dialog for everything worth saying before the graph is drawn -->
    <v-dialog v-model="showWarningDialog" max-width="560px" persistent>
      <v-card rounded="lg">
        <v-card-title class="text-h5 pt-4 pb-2">{{
          warningTitle
        }}</v-card-title>

        <v-card-text>
          <!-- Nothing loaded at all -->
          <div v-if="coverage.level === 'noneLoaded'">
            GICAT will draw the folders and files, but nothing inside them.
            <br /><br />
            This project contains <strong>{{ otherExtensions }}</strong
            >. Load the filters you want on the <strong>Filter</strong> page.
            You can look for them in the
            <a
              href="https://github.com/css-lab-rwth/gicat-filter-collection"
              target="_blank"
              style="color: #00549f"
              >GICAT filter collection</a
            >, or build your own on the <strong>Generator</strong> page starting
            from a line of your own code. See section <strong>5.2</strong> in
            the <strong>Guide</strong>.
          </div>

          <!-- Something is loaded, but it applies to nothing here -->
          <div v-else-if="coverage.level === 'noneApply'">
            The filters you have loaded apply to
            <strong>{{ loadedExtensions }}</strong
            >, which this project does not contain. <br /><br />
            It contains <strong>{{ otherExtensions }}</strong
            >. You can look for a filter for them in the
            <a
              href="https://github.com/css-lab-rwth/gicat-filter-collection"
              target="_blank"
              style="color: #00549f"
              >GICAT filter collection</a
            >, or build one on the <strong>Generator</strong> page. See section
            <strong>5.2</strong> in the <strong>Guide</strong>.
          </div>

          <!-- Part of the project is covered, the rest is not -->
          <div v-else-if="coverage.level === 'partial'">
            You have loaded filters for <strong>{{ loadedExtensions }}</strong
            >. This project also contains
            <strong>{{ unloadedExtensions }}</strong
            >, and nothing is loaded for those. <br /><br />
            They will appear as files with nothing inside. You can find filters
            for them in the
            <a
              href="https://github.com/css-lab-rwth/gicat-filter-collection"
              target="_blank"
              style="color: #00549f"
              >GICAT filter collection</a
            >
            or refer to section <strong>5.2</strong> in the
            <strong>Guide</strong>. If you only want to look at the
            <strong>{{ loadedExtensions }}</strong
            >, continue.
          </div>

          <!-- A filter reads a file type with no language description. -->
          <div
            :class="{ 'mt-4': coverage.level !== 'ok' }"
            v-if="coverage.undescribed && coverage.undescribed.length"
          >
            <strong v-if="coverage.level !== 'ok'">Also:</strong>
            Your filters read <strong>{{ undescribedExtensions }}</strong
            >, which GICAT has no description of. They will still match, but
            comments are read as code and nothing is nested: a declaration
            written inside a comment is reported as real, and every declaration
            is left at the top level. <br /><br />
            You can describe the file type under
            <strong>Advanced Options</strong> on the
            <strong>Generator</strong> page, and it will be saved into your
            filter package.
          </div>

          <!-- Size, shown on its own or alongside one of the above -->
          <div
            :class="{
              'mt-4':
                coverage.level !== 'ok' ||
                (coverage.undescribed && coverage.undescribed.length),
            }"
            v-if="oversized"
          >
            <strong v-if="coverage.level !== 'ok'">Also:</strong>
            This directory generated
            <strong>{{ warningNodeCount.toLocaleString() }}</strong>
            nodes, counting every folder and every file inside it. That is above
            the 2,000 nodes we recommend for smooth performance, so drawing this
            graph may make the application slower.
          </div>

          <!-- Only the size warning has anything worth hiding behind a link.
               The coverage messages say what they need to in two lines. -->
          <template v-if="oversized">
            <br />

            <a
              href="#"
              @click.prevent="showMoreInfo = !showMoreInfo"
              style="text-decoration: none; color: #00549f; font-weight: 500"
            >
              {{ showMoreInfo ? "Hide info ▲" : "More info ▼" }}
            </a>

            <v-expand-transition>
              <div
                v-if="showMoreInfo"
                class="mt-3 text-body-2 text-grey-darken-1"
              >
                The directory you have selected is relatively large. Please make
                sure that your machine has enough resources to display a large
                graph or the performance of the software will be significantly
                reduced. Otherwise, you can go deeper into the directory tree to
                first analyze parts of the code and further reduce the number of
                nodes generated in this way.
              </div>
            </v-expand-transition>
          </template>
        </v-card-text>

        <!-- No variant or size here: the buttons take the application's own
             defaults, so they match the ones on the page behind the dialog. -->
        <v-card-actions class="px-6 pb-5 flex-wrap ga-2">
          <v-spacer></v-spacer>
          <v-btn color="grey-darken-1" @click="cancelVisualization"
            >Cancel</v-btn
          >
          <!-- Undescribed types are fixed on the Generator; the rest on Filter. -->
          <v-btn
            v-if="coverage.undescribed && coverage.undescribed.length"
            color="#00549f"
            @click="goTo('generator')"
            >Open Generator</v-btn
          >
          <v-btn
            v-else-if="coverage.level !== 'ok'"
            color="#00549f"
            @click="goTo('filters')"
            >Go to Filter page</v-btn
          >
          <v-btn color="#00549f" @click="confirmVisualization"
            >Continue anyway</v-btn
          >
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-main>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
const ce = window.ce;
const { dialog } = require("@electron/remote");

export default {
  name: "ExtractorView",
  data() {
    return {
      showWarningDialog: false, // Controls the popup visibility
      showMoreInfo: false, // Controls the dropdown text
      tempGraph: null, // Temporarily holds the graph while waiting for user input
      oversized: false, // Node count is above the comfortable limit
      coverage: {
        level: "ok",
        present: [],
        other: [],
        loaded: [],
        unloaded: [],
      },
    };
  },

  computed: {
    ...mapGetters([
      "getRepoPath",
      "getNodeFilters",
      "getEdgeFilters",
      "getDeclaredLanguages",
    ]),

    isRepoPathEmpty() {
      return this.getRepoPath != "";
    },

    // node count shown in the large-graph warning dialog
    warningNodeCount() {
      return this.tempGraph ? this.tempGraph.nodes.length : 0;
    },

    /** Heading for whichever condition sent the dialog up. */
    warningTitle() {
      if (this.coverage.level === "noneLoaded") return "No filter is loaded";
      if (this.coverage.level === "partial") {
        return "Part of this project has no filter";
      }
      if (this.coverage.level === "noneApply") {
        return "The loaded filters do not apply to this project";
      }
      if (this.coverage.undescribed && this.coverage.undescribed.length) {
        return "A file type here has no description";
      }
      return "Large Directory Warning";
    },

    /** The project's file types, as "142 .py files and 87 .java files". */
    presentExtensions() {
      return this.fileCounts(this.coverage.present);
    },

    /** The same for file types nothing covers. */
    otherExtensions() {
      return this.fileCounts(this.coverage.other.slice(0, 4));
    },

    /** The file types the loaded filters apply to; these carry no counts. */
    loadedExtensions() {
      return this.phrase(this.coverage.loaded) + " files";
    },

    /** The project's file types that no loaded filter reads. */
    unloadedExtensions() {
      return this.fileCounts(this.coverage.unloaded || []);
    },

    /** Undescribed file types read by a filter, with their file counts. */
    undescribedExtensions() {
      let names = this.coverage.undescribed || [];
      let present = this.coverage.present || [];
      return this.fileCounts(
        names.map(
          (extension) =>
            present.find((e) => e.extension === extension) || {
              extension,
              count: 0,
            }
        )
      );
    },
  },
  methods: {
    ...mapActions(["setRepoPath", "setGraph"]),

    async openDir() {
      let repoPath = await dialog.showOpenDialog({
        properties: ["openDirectory"],
      });

      if (!repoPath.canceled && repoPath.filePaths[0]) {
        this.setRepoPath(repoPath.filePaths[0]);
      } else {
        this.setRepoPath("");
      }
    },

    /**
     * Joins a list for reading: "a", "a and b", "a, b and c".
     * @param {Array<string>} items The items to join.
     * @returns {string} The joined text.
     */
    phrase(items) {
      if (!items.length) return "";
      if (items.length === 1) return items[0];
      return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
    },

    /**
     * Names each file type together with how many files of it there are, so
     * the number cannot be read as anything else: "6,673 .py files, 542 .c
     * files and 1 .R file".
     * @param {Array<Object>} items Entries of { extension, count }.
     * @returns {string} The joined text.
     */
    fileCounts(items) {
      return this.phrase(
        items.map(
          (e) =>
            e.count.toLocaleString() +
            " " +
            e.extension +
            (e.count === 1 ? " file" : " files")
        )
      );
    },

    /** Leaves the dialog for the page that can fix what it reported. */
    goTo(name) {
      this.showWarningDialog = false;
      this.tempGraph = null;
      this.$router.push({ name });
    },

    // --- PHASE 1: GENERATE GRAPH & CHECK SIZE ---
    async startVisualization() {
      if (this.getRepoPath != "") {
        try {
          let graph = await ce.getGraph(this.getRepoPath);

          // Both checks happen here because the folder has been read but no
          // filter has run yet, so the warning can say what is in the project
          // while there is still something the user can do about it.
          this.oversized = graph.nodes.length > 2000;
          this.coverage = ce.checkCoverage(
            graph,
            this.getNodeFilters,
            this.getDeclaredLanguages
          );

          // Undescribed types warrant the dialog even when fully covered.
          if (
            this.oversized ||
            this.coverage.level !== "ok" ||
            (this.coverage.undescribed && this.coverage.undescribed.length)
          ) {
            // One dialog carries both points rather than two in a row.
            this.tempGraph = graph;
            this.showMoreInfo = false; // Reset dropdown state
            this.showWarningDialog = true;
            return; // Stop here and wait for user to click Continue or Cancel
          }

          await this.processAndNavigate(graph);
        } catch (err) {
          console.error("Extraction failed:", err);
        }
      } else {
        dialog.showMessageBox({
          title: "No valid entry",
          message: "You have to have at least a repo.",
        });
      }
    },

    // --- PHASE 2: HANDLE DIALOG BUTTON CLICKS ---
    cancelVisualization() {
      this.showWarningDialog = false;
      this.tempGraph = null; // Dump the graph from memory
    },

    async confirmVisualization() {
      this.showWarningDialog = false;
      if (this.tempGraph) {
        await this.processAndNavigate(this.tempGraph);
        this.tempGraph = null; // Clean up memory
      }
    },

    // --- PHASE 3: APPLY FILTERS AND ROUTE ---
    async processAndNavigate(graph) {
      let nodeFilters = this.getNodeFilters;
      let edgeFilters = this.getEdgeFilters;

      for (const filter of nodeFilters) {
        await ce.filterNode(graph, filter, this.getDeclaredLanguages);
      }
      // Every node filter has run, so the declarations that hold other
      // declarations now exist and each node can be moved onto its own.
      ce.attachParents(graph);
      for (const filter of edgeFilters) {
        await ce.filterEdge(graph, filter);
      }

      await this.setGraph(graph);
      this.$router.push({ path: "extractor/networkNew/" });
    },
  },
};
</script>
