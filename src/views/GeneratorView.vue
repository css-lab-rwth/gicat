<template>
  <v-main>
    <div id="section">
      <!-- Always rendered so the layout does not shift when a package loads. -->
      <v-card
        width="40%"
        color="#c7ddf2"
        density="comfortable"
        elevation="2"
        location="sticky right"
        class="text-center packageExplorerCard"
        position="fixed"
      >
        <!-- Groups start open so the filters and edit buttons are visible. -->
        <v-list id="packageExplorer" v-model:opened="explorerOpen">
          <v-list-item
            value="explorer"
            title="Package Explorer"
            color="#00549f"
          ></v-list-item>
          <v-list-item
            v-if="main.getJson == null"
            class="subItem"
            subtitle="No package yet. Import one, or press Generate package to
                      build one here."
          ></v-list-item>
          <v-list-group v-if="main.getJson != null" value="package">
            <template v-slot:activator="{ props }">
              <v-list-item
                v-bind="props"
                :title="main.getPackageName"
                prepend-icon="$package"
                class="listItem"
                elevation="2"
              ></v-list-item>
            </template>
            <v-list-item
              v-if="main.getAuthors"
              title="Author:"
              :subtitle="main.getAuthors"
              class="subItem"
            ></v-list-item>
            <v-list-item
              v-if="main.getDesc"
              title="Description:"
              :subtitle="main.getDesc"
              lines="three"
              class="subItem"
            ></v-list-item>
            <v-list-item title="Node filter list"></v-list-item>
            <v-list-group
              v-for="filter in main.getJson['nodeFilterList']"
              :key="filter.name"
              :value="'node-' + filter.name"
            >
              <template v-slot:activator="{ props }">
                <v-list-item
                  v-bind="props"
                  :title="filter.name"
                  class="listItem"
                  elevation="2"
                ></v-list-item>
              </template>
              <v-list-item
                title="Regex:"
                :subtitle="filter.regex"
                class="subItem"
              ></v-list-item>
              <!--<v-list-item
                v-if="filter.exclude != ''"
                title="Exclude:"
                :subtitle="filter.exclude"
                class="subItem"
              ></v-list-item>-->
              <v-list-item
                v-if="filter.label"
                title="Node label:"
                :subtitle="filter.label"
                class="subItem"
              ></v-list-item>
              <v-list-item
                v-if="filter.labelAttribute"
                title="Node label attribute:"
                :subtitle="filter.labelAttribute"
                class="subItem"
              ></v-list-item>
              <v-btn
                prepend-icon="$edit"
                :disabled="main.getInEditMode"
                @click="nodeEditMode(filter.name)"
                >edit</v-btn
              >
            </v-list-group>
            <v-list-item title="Edge filter list"></v-list-item>
            <v-list-group
              v-for="edge in main.getJson['edgeFilterList']"
              :key="edge.name"
              :value="'edge-' + edge.name"
            >
              <template v-slot:activator="{ props }">
                <v-list-item
                  v-bind="props"
                  :title="edge.name"
                  class="listItem"
                  elevation="2"
                ></v-list-item>
              </template>
              <v-list-item
                title="Edge label:"
                :subtitle="edge.label"
                class="subItem"
              ></v-list-item>
              <v-list-item
                title="Source:"
                :subtitle="edge.from.attribute"
                class="subItem"
              ></v-list-item>
              <v-list-item
                title="Target:"
                :subtitle="edge.to.attribute"
                class="subItem"
              ></v-list-item>
              <v-btn
                prepend-icon="$edit"
                :disabled="main.getInEditMode"
                @click="edgeEditMode(edge.name)"
                >edit</v-btn
              >
            </v-list-group>
          </v-list-group>
        </v-list>
      </v-card>
      <br />
      <v-form>
        <v-container>
          <h1>Package Information</h1>
          <br />
          <v-row>
            <v-col cols="12" md="4">
              <v-text-field
                v-model="packageName"
                label="Package name"
                hide-details
              ></v-text-field>
              <!--<v-tooltip activator="parent" location="packageName"
                >This is a tooltip</v-tooltip
              >-->
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field
                v-model="authors"
                label="Author"
                hide-details
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="12" md="4">
              <v-text-field
                v-model="description"
                label="Description"
                hide-details
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="12" md="4">
              <v-btn @click="generatePackage" prepend-icon="$packagePlus">
                Generate package
              </v-btn>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="12" md="4">
              <v-file-input
                label="Filter import..."
                variant="underlined"
                density="compact"
                :rules="rules"
                accept=".json"
                v-model="importedFilter"
              ></v-file-input>
            </v-col>
          </v-row>
          <v-row>
            <!-- Clear all sits apart from Import/Export: it destroys work. -->
            <v-col cols="12" md="8" class="packageActions">
              <v-btn
                class="filterAction"
                @click="importFilter"
                prepend-icon="$fileExport"
                :disabled="importedFilter == null"
              >
                Import
              </v-btn>
              <v-btn
                class="filterAction"
                @click="exportFilter"
                prepend-icon="$fileExport"
                :disabled="main.getJson == null"
              >
                Export
              </v-btn>
              <v-spacer></v-spacer>
              <!-- Nothing is saved to disk; unexported work is lost on clear. -->
              <v-btn
                class="filterAction"
                @click="clearAllDialog = true"
                prepend-icon="$undo"
              >
                Clear all
              </v-btn>
              <v-dialog v-model="clearAllDialog" max-width="560px" persistent>
                <v-card rounded="lg">
                  <v-card-title class="text-h5 pt-4 pb-2">
                    Clear all
                  </v-card-title>
                  <v-card-text>
                    This empties the package, its filters and everything typed
                    on this page.
                    <template v-if="main.getJson != null">
                      <br /><br />
                      This package has not been exported, and nothing here is
                      kept on disk, so clearing it cannot be undone.
                    </template>
                  </v-card-text>
                  <!-- Default variant and size, to match the page buttons. -->
                  <v-card-actions class="px-6 pb-5 flex-wrap ga-2">
                    <v-spacer></v-spacer>
                    <v-btn color="grey-darken-1" @click="clearAllDialog = false"
                      >Cancel</v-btn
                    >
                    <v-btn color="#00549f" @click="clearAll">Clear all</v-btn>
                  </v-card-actions>
                </v-card>
              </v-dialog>
            </v-col>
          </v-row>
        </v-container>
      </v-form>
      <br />
      <v-container>
        <h1>Node Filter</h1>
        <br />
        <v-row>
          <v-col cols="12" md="8">
            <v-text-field
              v-model="codeInput"
              label="Code snippet"
              hide-details
            ></v-text-field>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="12" md="4">
            <v-select
              v-model="generatorSelection"
              label="Select..."
              :items="[
                'Mandatory characters',
                'Arbitrary characters of the alphabet',
                'Mandatory special character',
                'Any character (except line breaks)',
                'Force whitespace',
                'Exclude',
              ]"
            ></v-select>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="12" md="4">
            <v-checkbox
              label="Assign capture group"
              v-model="captureGroup"
            ></v-checkbox>
          </v-col>
          <v-col cols="12" md="4">
            <v-text-field
              v-model="quantifier"
              label="Quantifier"
              hide-details
            ></v-text-field>
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <v-btn @click="generateRegex">Submit</v-btn>
          </v-col>
        </v-row>
        <br /><br />
        <v-row>
          <v-col cols="12" md="8">
            <v-text-field
              v-model="generatedRegex"
              label="(Generated) Regex"
              hide-details
            ></v-text-field>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="12" md="4">
            <v-btn @click="resetRegex" prepend-icon="$arrowDownLeft">
              Reset
            </v-btn>
          </v-col>
        </v-row>
        <br />
        <br />
        <v-row>
          <v-col cols="12" md="4">
            <v-text-field
              v-model="fileExtension"
              label="File extension"
              hide-details
            ></v-text-field>
          </v-col>
          <v-col cols="12" md="4">
            <v-text-field
              v-model="regexName"
              label="Filter name"
              hide-details
            ></v-text-field>
          </v-col>
        </v-row>
        <!--
        <v-row>
          <v-col cols="12" md="8">
            <v-text-field
              v-model="excludes"
              label="Exclude Regex"
              hide-details
            ></v-text-field>
          </v-col>
        </v-row>
      -->
        <br /><br />
        <v-row>
          <v-col cols="12" md="4">
            <v-text-field
              v-model="nodeLabel"
              label="Node label"
              hide-details
            ></v-text-field>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="12" md="4">
            <v-text-field
              v-model="nodeAttributes"
              label="Capture group name"
              hide-details
            ></v-text-field>
          </v-col>
          <v-col cols="12" md="4">
            <v-text-field
              v-model="nodeCaptureGroups"
              label="Set capture groups"
              hide-details
            ></v-text-field>
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <v-btn
              @click="addNodeAttributes"
              prepend-icon="$plus"
              :disabled="main.getJson == null"
              >Add
            </v-btn>
            <v-dialog
              v-model="addNodeAttributesDialog"
              max-width="560px"
              persistent
            >
              <v-card rounded="lg">
                <v-card-title class="text-h5 pt-4 pb-2">
                  Capture group added
                </v-card-title>
                <v-card-text> Your capture group was generated. </v-card-text>
                <v-card-actions class="px-6 pb-5 flex-wrap ga-2">
                  <v-spacer></v-spacer>
                  <v-btn
                    color="#00549f"
                    @click="addNodeAttributesDialog = false"
                    >Close</v-btn
                  >
                </v-card-actions>
              </v-card>
            </v-dialog>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="12" md="4">
            <v-color-picker
              width="100%"
              show-swatches
              :swatches="swatches"
              swatches-max-height="400px"
              v-model="nodeColor"
            ></v-color-picker>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="12" md="4">
            <v-select
              v-model="labelAttributeSelection"
              label="Label attribute"
              :items="labelSelection"
            ></v-select>
          </v-col>
        </v-row>
        <v-row>
          <v-col
            cols="12"
            md="8"
            class="d-flex justify-space-between flex-wrap ga-2"
          >
            <v-btn
              class="filterAction"
              prepend-icon="$plus"
              @click="addNodeFilter"
              :disabled="main.getJson == null"
              >{{ main.getEditModeScope ? "save" : "Add filter" }}
            </v-btn>
            <v-btn
              class="filterAction"
              prepend-icon="$undo"
              @click="clearNodeFilter"
            >
              Clear all
            </v-btn>
            <v-dialog
              v-model="addNodeFilterDialog"
              max-width="560px"
              persistent
            >
              <v-card rounded="lg">
                <v-card-title class="text-h5 pt-4 pb-2">
                  Node filter added
                </v-card-title>
                <v-card-text>
                  The package explorer has been updated.
                </v-card-text>
                <v-card-actions class="px-6 pb-5 flex-wrap ga-2">
                  <v-spacer></v-spacer>
                  <v-btn color="#00549f" @click="addNodeFilterDialog = false"
                    >Close</v-btn
                  >
                </v-card-actions>
              </v-card>
            </v-dialog>
          </v-col>
        </v-row>
      </v-container>
      <br /><br />
      <v-container>
        <h1>Edge Filter</h1>
        <br />
        <v-row>
          <v-col cols="12" md="4">
            <v-text-field
              v-model="edgeName"
              label="Edge filter name"
              hide-details
            ></v-text-field>
          </v-col>
          <v-col cols="12" md="4">
            <v-select
              v-model="loopSelection"
              label="Allow loops"
              :items="['True', 'False']"
            ></v-select>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="12" md="4">
            <v-select
              v-model="fromSelection"
              label="Select source"
              :items="getFromSelection"
            ></v-select>
          </v-col>
          <v-col cols="12" md="4">
            <v-select
              v-model="fromAttributeSelection"
              label="Select source attribute"
              :items="getFromAttributes"
            ></v-select>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="12" md="4">
            <v-select
              v-model="toSelection"
              label="Select target"
              :items="getFromSelection"
            ></v-select>
          </v-col>
          <v-col cols="12" md="4">
            <v-select
              v-model="toAttributeSelection"
              label="Select target attribute"
              :items="getToAttributes"
            ></v-select>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="12" md="4">
            <v-color-picker
              width="100%"
              show-swatches
              :swatches="swatches"
              swatches-max-height="400px"
              v-model="edgeColorpicker"
            ></v-color-picker>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="12" md="4">
            <v-text-field
              v-model="edgeLabel"
              label="Edge label"
              hide-details
            ></v-text-field>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="12" md="8" class="d-flex justify-space-between mt-4">
            <v-btn
              class="filterAction"
              prepend-icon="$plus"
              @click="addEdgeFilter"
              :disabled="main.getJson == null"
              >{{ main.getEdgeEditModeScope ? "save" : "Add filter" }}
            </v-btn>
            <v-btn
              class="filterAction"
              prepend-icon="$undo"
              @click="clearEdgeFilter"
            >
              Clear all
            </v-btn>
            <v-dialog
              v-model="addEdgeFilterDialog"
              max-width="560px"
              persistent
            >
              <v-card rounded="lg">
                <v-card-title class="text-h5 pt-4 pb-2">
                  Edge filter added
                </v-card-title>
                <v-card-text>
                  The package explorer has been updated.
                </v-card-text>
                <v-card-actions class="px-6 pb-5 flex-wrap ga-2">
                  <v-spacer></v-spacer>
                  <v-btn color="#00549f" @click="addEdgeFilterDialog = false"
                    >Close</v-btn
                  >
                </v-card-actions>
              </v-card>
            </v-dialog>
          </v-col>
        </v-row>
      </v-container>
      <!--
        Advanced Options: a language description for file types GICAT does not
        know. Last on the page because its check needs the filters above.
      -->
      <v-container>
        <v-row>
          <v-col cols="12" md="8">
            <v-expansion-panels v-model="advancedPanel">
              <v-expansion-panel>
                <v-expansion-panel-title>
                  <h1 class="advancedTitle">Advanced Options</h1>
                </v-expansion-panel-title>
                <v-expansion-panel-text>
                  <p class="advancedHelp">
                    For a file type GICAT does not cover yet. Section 6.9 in
                    <b>Guide</b> works through it.
                  </p>
                  <br />
                  <v-row>
                    <v-col cols="12" md="4">
                      <v-text-field
                        v-model="languageDraft.extension"
                        label="File extension (e.g. .c)"
                        hide-details
                      ></v-text-field>
                    </v-col>
                  </v-row>

                  <br />
                  <h2 class="advancedSection">Comments</h2>
                  <p class="advancedHelp">
                    Every kind the language has. A marker left out is read as
                    code.
                  </p>
                  <v-row
                    align="center"
                    v-for="(marker, i) in languageDraft.line"
                    :key="'line' + i"
                  >
                    <v-col cols="12" md="4">
                      <v-text-field
                        v-model="languageDraft.line[i]"
                        label="To the end of the line (e.g. // in C)"
                        hide-details
                      ></v-text-field>
                    </v-col>
                    <v-col cols="auto" class="ms-auto">
                      <v-btn
                        class="filterAction"
                        @click="removeRow(languageDraft.line, i)"
                        prepend-icon="$minus"
                        :disabled="languageDraft.line.length < 2"
                      >
                        Remove
                      </v-btn>
                    </v-col>
                  </v-row>
                  <v-row>
                    <!-- auto: the column fits the button's label. -->
                    <v-col cols="auto">
                      <v-btn
                        class="filterAction"
                        @click="languageDraft.line.push('')"
                        prepend-icon="$plus"
                      >
                        Another line comment
                      </v-btn>
                    </v-col>
                  </v-row>

                  <v-row
                    align="center"
                    v-for="(pair, i) in languageDraft.block"
                    :key="'block' + i"
                  >
                    <v-col cols="12" md="4">
                      <v-text-field
                        v-model="pair.open"
                        label="Opens a multi-line comment (/*)"
                        hide-details
                      ></v-text-field>
                    </v-col>
                    <v-col cols="12" md="4">
                      <v-text-field
                        v-model="pair.close"
                        label="Closes it (e.g. */)"
                        hide-details
                      ></v-text-field>
                    </v-col>
                    <v-col cols="auto" class="ms-auto">
                      <v-btn
                        class="filterAction"
                        @click="removeRow(languageDraft.block, i)"
                        prepend-icon="$minus"
                        :disabled="languageDraft.block.length < 2"
                      >
                        Remove
                      </v-btn>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col cols="auto">
                      <v-btn
                        class="filterAction"
                        @click="addBlockComment"
                        prepend-icon="$plus"
                      >
                        Another multi-line comment
                      </v-btn>
                    </v-col>
                  </v-row>

                  <!-- Column-1 markers, for fixed-form Fortran. -->
                  <v-row>
                    <v-col cols="12">
                      <p class="advancedHelp">
                        Usually empty. Only for old fixed-form Fortran, where a
                        <b>C</b> in column 1 is a comment but a
                        <b>C</b> anywhere else is a variable.
                      </p>
                    </v-col>
                  </v-row>
                  <v-row
                    align="center"
                    v-for="(marker, i) in languageDraft.firstColumn"
                    :key="'column' + i"
                  >
                    <v-col cols="12" md="4">
                      <v-text-field
                        v-model="languageDraft.firstColumn[i]"
                        label="First character only (Fortran's C)"
                        hide-details
                      ></v-text-field>
                    </v-col>
                    <v-col cols="auto" class="ms-auto">
                      <v-btn
                        class="filterAction"
                        @click="removeRow(languageDraft.firstColumn, i)"
                        prepend-icon="$minus"
                        :disabled="languageDraft.firstColumn.length < 2"
                      >
                        Remove
                      </v-btn>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col cols="auto">
                      <v-btn
                        class="filterAction"
                        @click="languageDraft.firstColumn.push('')"
                        prepend-icon="$plus"
                      >
                        Another first-character marker
                      </v-btn>
                    </v-col>
                  </v-row>

                  <br />
                  <h2 class="advancedSection">Text</h2>
                  <p class="advancedHelp">
                    One row per kind of quote; C needs two. The escape is a
                    single character.
                  </p>
                  <v-row
                    align="center"
                    v-for="(pair, i) in languageDraft.strings"
                    :key="'string' + i"
                  >
                    <v-col cols="4">
                      <v-text-field
                        v-model="pair.open"
                        label='Opens (e.g. ")'
                        hide-details
                      ></v-text-field>
                    </v-col>
                    <v-col cols="4">
                      <v-text-field
                        v-model="pair.close"
                        label="Closes"
                        hide-details
                      ></v-text-field>
                    </v-col>
                    <v-col cols="4">
                      <v-text-field
                        v-model="pair.escape"
                        label="Escape (e.g. \)"
                        hide-details
                      ></v-text-field>
                    </v-col>
                    <v-col cols="auto">
                      <v-checkbox
                        v-model="pair.multiline"
                        label="May span lines"
                        hide-details
                      ></v-checkbox>
                    </v-col>
                    <v-col cols="auto" class="ms-auto">
                      <v-btn
                        class="filterAction"
                        @click="removeRow(languageDraft.strings, i)"
                        prepend-icon="$minus"
                        :disabled="languageDraft.strings.length < 2"
                      >
                        Remove
                      </v-btn>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col cols="auto">
                      <v-btn
                        class="filterAction"
                        @click="addStringKind"
                        prepend-icon="$plus"
                      >
                        Another kind of text
                      </v-btn>
                    </v-col>
                  </v-row>

                  <br />
                  <h2 class="advancedSection">Nesting</h2>
                  <p class="advancedHelp">
                    How the language marks where a routine ends. Without it,
                    every declaration stays at the top level.
                  </p>
                  <v-row>
                    <v-col cols="12" md="8">
                      <v-radio-group
                        v-model="languageDraft.nesting"
                        hide-details
                      >
                        <v-radio
                          label="A pair of symbols, as C does with { and }"
                          value="brace"
                        ></v-radio>
                        <v-radio
                          label="Indentation, as Python does"
                          value="indent"
                        ></v-radio>
                        <v-radio
                          label="A word, as Fortran does with END SUBROUTINE"
                          value="keyword"
                        ></v-radio>
                        <v-radio
                          label="Nothing — each one runs until the next begins, as
                             an assembly label does"
                          value="sequence"
                        ></v-radio>
                      </v-radio-group>
                    </v-col>
                  </v-row>
                  <v-row v-if="languageDraft.nesting === 'brace'">
                    <v-col cols="12" md="4">
                      <v-text-field
                        v-model="languageDraft.blockOpen"
                        label="Opens a block (e.g. {)"
                        hide-details
                      ></v-text-field>
                    </v-col>
                    <v-col cols="12" md="4">
                      <v-text-field
                        v-model="languageDraft.blockClose"
                        label="Closes a block (e.g. })"
                        hide-details
                      ></v-text-field>
                    </v-col>
                  </v-row>
                  <v-row v-if="languageDraft.nesting === 'keyword'">
                    <v-col cols="12" md="4">
                      <v-text-field
                        v-model="languageDraft.closer"
                        label="The closing word (e.g. end)"
                        hide-details
                      ></v-text-field>
                    </v-col>
                    <v-col cols="12" md="4">
                      <v-text-field
                        v-model="languageDraft.keywords"
                        label="Words that open one, separated by spaces"
                        hide-details
                      ></v-text-field>
                    </v-col>
                    <v-col cols="12" md="4">
                      <v-text-field
                        v-model="languageDraft.except"
                        label="Words that cancel one, separated by spaces"
                        hide-details
                      ></v-text-field>
                    </v-col>
                  </v-row>
                  <!-- Sequence mode: describe the header line; one field is enough. -->
                  <template v-if="languageDraft.nesting === 'sequence'">
                    <v-row>
                      <v-col cols="12" md="8">
                        <p class="advancedHelp">
                          The line that begins a declaration. Fill in one field
                          or both.
                        </p>
                      </v-col>
                    </v-row>
                    <v-row>
                      <v-col cols="12" md="4">
                        <v-text-field
                          v-model="languageDraft.headStart"
                          label="That line begins with (e.g. [)"
                          hide-details
                        ></v-text-field>
                      </v-col>
                      <v-col cols="12" md="4">
                        <v-text-field
                          v-model="languageDraft.headEnd"
                          label="and ends with (e.g. :)"
                          hide-details
                        ></v-text-field>
                      </v-col>
                    </v-row>
                  </template>

                  <br />
                  <h2 class="advancedSection">Check against your files</h2>
                  <p class="advancedHelp">
                    Reads your files without changing them and reports what the
                    description did. Under each line is what survived.
                  </p>
                  <v-row align="center">
                    <v-col cols="12" sm>
                      <v-file-input
                        label="Choose files to check..."
                        variant="underlined"
                        density="compact"
                        multiple
                        hide-details
                        v-model="languageFiles"
                      ></v-file-input>
                    </v-col>
                    <v-col cols="auto" class="ms-auto">
                      <v-btn
                        class="filterAction"
                        @click="checkLanguageFiles"
                        prepend-icon="$fileSearch"
                        :disabled="!languageFiles || languageFiles.length === 0"
                      >
                        Check
                      </v-btn>
                    </v-col>
                  </v-row>
                  <v-row v-if="languageReport">
                    <v-col cols="12" md="8">
                      <v-card variant="outlined">
                        <v-card-text>
                          <p>
                            Read {{ languageReport.lines }} lines in
                            {{ languageReport.files }}
                            {{ languageReport.files === 1 ? "file" : "files" }}.
                          </p>
                          <p>
                            Read a comment on {{ languageReport.commented }}
                            {{
                              languageReport.commented === 1 ? "line" : "lines"
                            }}, and text on {{ languageReport.quoted }}.
                          </p>
                          <p>
                            Found {{ languageReport.opened }}
                            {{
                              languageReport.opened === 1 ? "block" : "blocks"
                            }}, {{ languageReport.closed }} of which the files
                            closed.
                          </p>
                          <p
                            v-if="languageReport.commented === 0"
                            class="advancedWarn"
                          >
                            Nothing was read as a comment. That is right only if
                            these files have none; otherwise the marker above
                            does not match them.
                          </p>
                          <p
                            v-if="languageReport.opened === 0"
                            class="advancedWarn"
                          >
                            No blocks were found, so every declaration will be
                            treated as top level.
                          </p>
                          <p
                            v-else-if="
                              languageReport.closed < languageReport.opened
                            "
                            class="advancedWarn"
                          >
                            {{ languageReport.opened - languageReport.closed }}
                            never closed. Each of those takes the rest of its
                            file as its contents, so check the closing symbol or
                            word.
                          </p>
                          <!-- Each line with what survived masking below it. -->
                          <template v-if="languageReport.comments.length">
                            <br />
                            <p>Read as comments:</p>
                            <template
                              v-for="(c, i) in languageReport.comments"
                              :key="'comment' + i"
                            >
                              <p class="advancedSample">
                                {{ c.name }}:{{ c.line }} &nbsp; {{ c.text }}
                              </p>
                              <p class="advancedSample advancedLeft">
                                left &nbsp; {{ c.left }}
                              </p>
                            </template>
                          </template>
                          <template v-if="languageReport.texts.length">
                            <br />
                            <p>Read as text:</p>
                            <template
                              v-for="(t, i) in languageReport.texts"
                              :key="'text' + i"
                            >
                              <p class="advancedSample">
                                {{ t.name }}:{{ t.line }} &nbsp; {{ t.text }}
                              </p>
                              <p class="advancedSample advancedLeft">
                                left &nbsp; {{ t.left }}
                              </p>
                            </template>
                          </template>
                        </v-card-text>
                      </v-card>
                    </v-col>
                  </v-row>

                  <br />
                  <!-- Mismatches between the description and the filters. -->
                  <v-row v-if="languageAgreement">
                    <v-col cols="12" md="8">
                      <p
                        v-for="(c, i) in languageAgreement.caseMismatch"
                        :key="'case' + i"
                        class="advancedWarn"
                      >
                        <b>{{ c.used }}</b> and <b>{{ c.known }}</b> differ only
                        in case, and are two different file types here. One of
                        them is described and the other is not.
                      </p>
                      <p
                        v-for="(e, i) in languageAgreement.undescribed"
                        :key="'undesc' + i"
                        class="advancedWarn"
                      >
                        Filters in this package read <b>{{ e }}</b
                        >, which is not covered yet. They will still match, but
                        no comment will be masked and no block recovered, so
                        declarations written inside comments are reported and
                        real ones are left at top level.
                      </p>
                      <p
                        v-for="(e, i) in languageAgreement.unused"
                        :key="'unused' + i"
                        class="advancedWarn"
                      >
                        <b>{{ e }}</b> is described here, but no filter in this
                        package reads <b>{{ e }}</b
                        >. The description will never apply.
                      </p>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col
                      cols="12"
                      class="d-flex justify-space-between flex-wrap ga-2"
                    >
                      <v-btn
                        class="filterAction"
                        @click="saveLanguage"
                        prepend-icon="$plus"
                        :disabled="!languageDraft.extension"
                      >
                        Add to package
                      </v-btn>
                      <v-btn
                        class="filterAction"
                        @click="clearLanguage"
                        prepend-icon="$undo"
                        :disabled="main.getLanguage == null"
                      >
                        Remove from package
                      </v-btn>
                    </v-col>
                  </v-row>
                  <v-row v-if="main.getLanguage">
                    <v-col cols="12" md="8">
                      <p class="advancedHelp">
                        <b>{{ main.getLanguage.extension }}</b> is in this
                        package and will be exported with it.
                      </p>
                    </v-col>
                  </v-row>
                </v-expansion-panel-text>
              </v-expansion-panel>
            </v-expansion-panels>
          </v-col>
        </v-row>
      </v-container>
      <br />
    </div>
    <br />
  </v-main>
</template>
<script>
import { useMainStore } from "../store/piniaStore";
// The code extractor, put on window by the preload script. Used here only to
// try a language description against real files before it is saved.
const ce = window.ce;

/**
 * An empty Advanced Options form. The literal is a fallback for when window.ce
 * is missing, so data() cannot throw.
 * @returns {Object} A draft with one blank row of each repeatable kind.
 */
const emptyLanguageDraft = () =>
  ce && ce.emptyDraft
    ? ce.emptyDraft()
    : {
        extension: "",
        line: [""],
        firstColumn: [""],
        block: [{ open: "", close: "" }],
        strings: [{ open: "", close: "", escape: "", multiline: false }],
        nesting: "indent",
        blockOpen: "",
        blockClose: "",
        closer: "",
        keywords: "",
        except: "",
        headStart: "",
        headEnd: "",
      };
export default {
  setup() {
    const main = useMainStore();
    return {
      main,
    };
  },
  name: "GeneratorView",
  components: {},
  data() {
    return {
      swatches: [
        ["#FF0000", "#AA0000", "#550000"],
        ["#FFFF00", "#AAAA00", "#555500"],
        ["#00FF00", "#00AA00", "#005500"],
        ["#0000FF", "#0000AA", "#000055"],
      ],
      importedFilter: null,
      attributes: {},
      quantifier: "",
      selected: "",
      generatorSelection: "",
      snippetSelection: "",
      captureGroup: "",
      addNodeAttributesDialog: false,
      addNodeFilterDialog: false,
      addEdgeFilterDialog: false,
      rules: [],
      // Undefined keeps Advanced Options closed.
      advancedPanel: undefined,
      // Which package explorer groups are unfolded. Filled by the watcher on
      // the package, and then left to the user.
      explorerOpen: [],
      // Draft form state, kept out of the store until saveLanguage().
      // keywords and except are space separated strings.
      languageDraft: emptyLanguageDraft(),
      languageFiles: null,
      languageReport: null,
      clearAllDialog: false,
    };
  },

  computed: {
    // store
    inEditMode: {
      get() {
        return this.main.getInEditMode;
      },
      set(payload) {
        this.main.setInEditMode(payload);
      },
    },
    editModeScope: {
      get() {
        return this.main.getEditModeScope;
      },
      set(payload) {
        this.main.setEditModeScope(payload);
      },
    },
    edgeColorpicker: {
      get() {
        return this.main.getEdgeColorPicker;
      },
      set(payload) {
        this.main.setEdgeColorPicker(payload);
      },
    },
    labelAttributeSelection: {
      get() {
        return this.main.getLabelAttributeSelection;
      },
      set(payload) {
        this.main.setLabelAttributeSelection(payload);
      },
    },
    labelAttribute: {
      get() {
        return this.main.getLabelAttribute;
      },
      set(payload) {
        this.main.setLabelAttribute(payload);
      },
    },
    toAttributeSelection: {
      get() {
        return this.main.getToAttributeSelection;
      },
      set(payload) {
        this.main.setToAttributeSelection(payload);
      },
    },
    toSelection: {
      get() {
        return this.main.getToSelection;
      },
      set(payload) {
        this.main.setToSelection(payload);
      },
    },
    fromAttributeSelection: {
      get() {
        return this.main.getFromAttributeSelection;
      },
      set(payload) {
        this.main.setFromAttributeSelection(payload);
      },
    },
    fromSelection: {
      get() {
        return this.main.getFromSelection;
      },
      set(payload) {
        this.main.setFromSelection(payload);
      },
    },
    edgeName: {
      get() {
        return this.main.getEdgeName;
      },
      set(payload) {
        this.main.setEdgeName(payload);
      },
    },
    edgeLabel: {
      get() {
        return this.main.getEdgeLabel;
      },
      set(payload) {
        this.main.setEdgeLabel(payload);
      },
    },
    loopSelection: {
      get() {
        return this.main.getLoopSelection;
      },
      set(payload) {
        this.main.setLoopSelection(payload);
      },
    },
    temp: {
      get() {
        return this.main.getTemp;
      },
      set(payload) {
        this.main.setTemp(payload);
      },
    },
    nodeColor: {
      get() {
        return this.main.getNodeColor;
      },
      set(payload) {
        this.main.setNodeColor(payload);
      },
    },
    nodeCaptureGroups: {
      get() {
        return this.main.getNodeCaptureGroups;
      },
      set(payload) {
        this.main.setNodeCaptureGroups(payload);
      },
    },
    nodeAttributes: {
      get() {
        return this.main.getNodeAttributes;
      },
      set(payload) {
        this.main.setNodeAttributes(payload);
      },
    },
    nodeLabel: {
      get() {
        return this.main.getNodeLabel;
      },
      set(payload) {
        this.main.setNodeLabel(payload);
      },
    },
    fileExtension: {
      get() {
        return this.main.getFileExtension;
      },
      set(payload) {
        this.main.setFileExtension(payload);
      },
    },
    /*excludes: {
      get() {
        return this.main.getExcludes;
      },
      set(payload) {
        this.main.setExcludes(payload);
      },
    },*/
    regexName: {
      get() {
        return this.main.getRegexName;
      },
      set(payload) {
        this.main.setRegexName(payload);
      },
    },
    generatedRegex: {
      get() {
        return this.main.getGeneratedRegex;
      },
      set(payload) {
        this.main.setGeneratedRegex(payload);
      },
    },
    codeInput: {
      get() {
        return this.main.getCodeInput;
      },
      set(payload) {
        this.main.setCodeInput(payload);
      },
    },
    packageName: {
      get() {
        return this.main.getPackageName;
      },
      set(payload) {
        this.main.setPackageName(payload);
      },
    },
    authors: {
      get() {
        return this.main.getAuthors;
      },
      set(payload) {
        this.main.setAuthors(payload);
      },
    },
    description: {
      get() {
        return this.main.getDesc;
      },
      set(payload) {
        this.main.setDesc(payload);
      },
    },

    /**
     * Generates a list of label attributes from the current attributes in the store.
     * This list is used to populate the label attribute selection dropdown.
     * @return {Array} An array of label attribute names.
     */
    labelSelection() {
      const opt = [];
      if (
        this.main.getJson != null &&
        Object.keys(this.main.getAttributes).length > 0
      ) {
        for (let e in this.main.getAttributes) {
          opt.push(e);
        }
        return opt;
      }
      return opt;
    },

    /**
     * Generates a list of node filter names from the current node filters in the store.
     * @return {Array} An array of node filter names.
     */
    getFromSelection() {
      const opt = [];
      let i = 0;
      if (
        this.main.getJson != null &&
        Object.keys(this.main.getJson["nodeFilterList"]).length > 0
      ) {
        while (i < Object.keys(this.main.getJson["nodeFilterList"]).length) {
          opt.push(this.main.getJson["nodeFilterList"][i].name);
          i++;
        }
      }
      return opt;
    },
    getFromAttributes() {
      const opt = [];
      let i = 0;
      if (
        this.main.getJson != null &&
        Object.keys(this.main.getJson["nodeFilterList"]).length > 0
      ) {
        while (i < Object.keys(this.main.getJson["nodeFilterList"]).length) {
          for (const [key] of Object.entries(
            this.main.getJson["nodeFilterList"][i].attributes
          )) {
            if (
              this.main.getJson["nodeFilterList"][i].name ===
              this.main.fromSelection
            ) {
              opt.push(key);
            }
          }
          i++;
        }
      }
      //console.log(opt)
      return opt;
    },
    getToAttributes() {
      const opt = [];
      let i = 0;
      if (
        this.main.getJson != null &&
        Object.keys(this.main.getJson["nodeFilterList"]).length > 0
      ) {
        while (i < Object.keys(this.main.getJson["nodeFilterList"]).length) {
          for (const [key] of Object.entries(
            this.main.getJson["nodeFilterList"][i].attributes
          )) {
            if (
              this.main.getJson["nodeFilterList"][i].name ===
              this.main.toSelection
            ) {
              opt.push(key);
            }
          }
          i++;
        }
      }
      //console.log(opt);
      return opt;
    },
    /**
     * checkPackage() for the current description and filters.
     * @returns {Object} The checkPackage() result, or null when there is
     *   nothing to compare yet.
     */
    languageAgreement() {
      if (!ce || !ce.checkPackage) return null;
      let declared = {};
      let language = this.buildLanguage();
      if (language.extension) declared[language.extension] = language;
      let filters = this.main.getNodeFilterList || [];
      if (!filters.length && !language.extension) return null;
      return ce.checkPackage(filters, declared);
    },
  },
  props: {},
  watch: {
    /**
     * Opens every explorer group when a different package arrives. Groups the
     * user folds afterwards stay folded.
     * @param {Object} json The package now in the explorer, or null.
     */
    "main.getJson": {
      immediate: true,
      handler(json) {
        if (!json) {
          this.explorerOpen = [];
          return;
        }
        let open = ["package"];
        for (let filter of json.nodeFilterList || []) {
          open.push("node-" + filter.name);
        }
        for (let edge of json.edgeFilterList || []) {
          open.push("edge-" + edge.name);
        }
        this.explorerOpen = open;
      },
    },
  },
  methods: {
    nodeEditMode(filterName) {
      //console.log(filterName);
      for (let i = 0; i < this.main.getJson.nodeFilterList.length; i++) {
        if (this.main.getJson.nodeFilterList[i].name === filterName) {
          //console.log(this.main.getJson.nodeFilterList[i]);
          this.main.setEditModeScope(this.main.getJson.nodeFilterList[i].id);
          this.generatedRegex = this.main.getJson.nodeFilterList[
            i
          ].regex.substr(
            1,
            this.main.getJson.nodeFilterList[i].regex.length - 4
          );
          this.fileExtension = this.main.getJson.nodeFilterList[i].extension;
          this.regexName = this.main.getJson.nodeFilterList[i].name;
          this.nodeLabel = this.main.getJson.nodeFilterList[i].label;
          /*this.excludes = this.main.getJson.nodeFilterList[i].exclude[0].substr(
            1,
            this.main.getJson.nodeFilterList[i].exclude[0].length - 4
          );*/
          this.labelAttributeSelection =
            this.main.getJson.nodeFilterList[i].labelAttribute; //???
          this.nodeColor = this.main.getJson.nodeFilterList[i].style.color;
          this.main.setAttributes(
            this.main.getJson.nodeFilterList[i].attributes
          );
        }
      }
    },
    edgeEditMode(edgeFilterName) {
      for (let i = 0; i < this.main.getJson.edgeFilterList.length; i++) {
        if (this.main.getJson.edgeFilterList[i].name === edgeFilterName) {
          this.main.setEdgeEditModeScope(
            this.main.getJson.edgeFilterList[i].id
          );
          this.edgeName = this.main.getJson.edgeFilterList[i].name;
          this.fromAttributeSelection =
            this.main.getJson.edgeFilterList[i].from.attribute;
          this.toAttributeSelection =
            this.main.getJson.edgeFilterList[i].to.attribute;
          // An end set to "file" is not a node filter, so the lists below don't
          // contain it. Clearing keeps an earlier edit's value from replacing it.
          this.fromSelection = "";
          this.toSelection = "";
          for (let j = 0; j < this.main.getJson.nodeFilterList.length; j++) {
            if (
              this.main.getJson.nodeFilterList[j].id ===
              this.main.getJson.edgeFilterList[i].from.nodeFilterID
            ) {
              this.fromSelection = this.main.getJson.nodeFilterList[j].name;
            }
          }
          for (let k = 0; k < this.main.getJson.nodeFilterList.length; k++) {
            if (
              this.main.getJson.nodeFilterList[k].id ===
              this.main.getJson.edgeFilterList[i].to.nodeFilterID
            ) {
              this.toSelection = this.main.getJson.nodeFilterList[k].name;
            }
          }
          // Inside the name check, so the matched filter's own style loads.
          this.edgeColorpicker =
            this.main.getJson.edgeFilterList[i].style.color;
          this.edgeLabel = this.main.getJson.edgeFilterList[i].label;
        }
      }
    },
    addNodeAttributes() {
      if (Object.keys(this.main.getAttributes).length === 0) {
        this.main.setAttributes({
          [this.main.getNodeAttributes]: this.main.getNodeCaptureGroups
            .split(",")
            .map((e) => e.trim())
            .map((e) => Number(e)),
        });
      } else {
        this.main.setAttributesByElement(
          this.main.getNodeAttributes,
          this.main.getNodeCaptureGroups
            .split(",")
            .map((e) => e.trim())
            .map((e) => Number(e))
        );
      }
      //console.log("Node attributes: " + this.main.getNodeAttributes);
      this.main.setTemp(this.main.getNodeLabel);
      this.addNodeAttributesDialog = true;
      this.main.setNodeAttributes("");
      this.main.setNodeCaptureGroups("");
    },
    resetRegex() {
      this.main.setGeneratedRegex("");
    },
    // Clears every node filter field (Reset only clears the regex) and leaves
    // edit mode.
    clearNodeFilter() {
      this.codeInput = "";
      this.generatedRegex = "";
      this.fileExtension = "";
      this.regexName = "";
      this.nodeLabel = "";
      this.nodeAttributes = "";
      this.nodeCaptureGroups = "";
      this.labelAttributeSelection = "";
      this.nodeColor = "#8ebae5";
      this.quantifier = "";
      this.selected = "";
      this.generatorSelection = "";
      this.snippetSelection = "";
      this.captureGroup = "";
      this.main.setAttributes({});
      this.main.setEditModeScope("");
      this.main.setInEditMode(false);
    },
    // Same idea for the edge filter form.
    clearEdgeFilter() {
      this.edgeName = "";
      this.edgeLabel = "";
      this.loopSelection = "";
      this.fromSelection = "";
      this.fromAttributeSelection = "";
      this.toSelection = "";
      this.toAttributeSelection = "";
      this.edgeColorpicker = "#8ebae5";
      this.main.setEdgeEditModeScope("");
      this.main.setInEditMode(false);
    },
    addNodeFilter() {
      if (!this.main.getEditModeScope) {
        this.main.setGeneratedRegex("/" + this.main.getGeneratedRegex + "/gm"),
          this.main.getJson["nodeFilterList"].push({
            name: this.main.getRegexName,
            regex: this.main.getGeneratedRegex,
            id: (
              this.main.getJson.packageName + this.main.getRegexName
            ).replace(/\s/g, ""),
            spec: "node",
            //exclude: [this.main.getExcludes],
            extension: this.main.getFileExtension,
            attributes: this.main.getAttributes,
            style: { color: this.main.getNodeColor },
            failures: [""],
            label: this.main.getNodeLabel,
            labelAttribute: this.main.getLabelAttributeSelection,
          }),
          this.main.setAttributes({});
        this.main.setTemp(this.main.getRegexName);
        this.addNodeFilterDialog = true;
        this.main.setRegexName("");
        this.main.setGeneratedRegex("");
        //this.main.setExcludes("");
        this.main.setFileExtension("");
        this.main.setLabelAttributeSelection("");
        this.main.setNodeLabel("");
        this.main.setRegexName("");
        this.main.setNodeLabel("");
        this.main.setNodeAttributes("");
        this.main.setNodeCaptureGroups("");
        this.main.setNodeColor("#8ebae5");
      } else {
        for (let i = 0; i < this.main.getJson.nodeFilterList.length; i++) {
          if (
            this.main.getJson.nodeFilterList[i].id ===
            this.main.getEditModeScope
          ) {
            let tempFilter = this.main.getJson.nodeFilterList;
            tempFilter[i].name = this.regexName;
            tempFilter[i].regex = "/" + this.generatedRegex + "/gm";
            //tempFilter[i].exclude = ["/" + this.excludes + "/gm"];
            tempFilter[i].extension = this.fileExtension;
            tempFilter[i].style.color = this.nodeColor;
            tempFilter[i].label = this.nodeLabel;
            tempFilter[i].labelAttribute = this.labelAttributeSelection;

            this.main.setAttributes({});
            this.main.setTemp(this.main.getRegexName);
            this.addNodeFilterDialog = true;
            this.main.setRegexName("");
            this.main.setGeneratedRegex("");
            //this.main.setExcludes("");
            this.main.setFileExtension("");
            this.main.setLabelAttributeSelection("");
            this.main.setNodeLabel("");
            this.main.setRegexName("");
            this.main.setNodeLabel("");
            this.main.setNodeAttributes("");
            this.main.setNodeCaptureGroups("");
            this.main.setNodeColor("#8ebae5");
            this.main.setNodeFilterList(tempFilter);
          }
        }
      }
      this.main.setEditModeScope("");
      this.main.setInEditMode(false);
    },
    addEdgeFilter() {
      if (!this.main.getEdgeEditModeScope) {
        this.main.getJson["edgeFilterList"].push({
          "allow-loop": this.main.getLoopSelection,
          mode: "",
          label: this.main.getEdgeLabel,
          spec: "edge",
          id: (this.main.getJson.packageName + this.main.getEdgeName).replace(
            /\s/g,
            ""
          ),
          name: this.main.getEdgeName,
          from: {
            nodeFilterID: (
              this.main.getJson.packageName + this.main.getFromSelection
            ).replace(/\s/g, ""),
            attribute: this.main.getFromAttributeSelection,
          },
          to: {
            nodeFilterID: (
              this.main.getJson.packageName + this.main.getToSelection
            ).replace(/\s/g, ""),
            attribute: this.main.getToAttributeSelection,
          },
          style: {
            color: this.main.getEdgeColorPicker,
          },
        });
        this.main.setEdgeName("");
        this.main.setLoopSelection("");
        this.main.setEdgeColorPicker("#8ebae5");
        this.main.setEdgeLabel("");
        this.addEdgeFilterDialog = true;
      } else {
        for (let i = 0; i < this.main.getJson.edgeFilterList.length; i++) {
          if (
            this.main.getJson.edgeFilterList[i].id ===
            this.main.getEdgeEditModeScope
          ) {
            let tempFilter = this.main.getJson.edgeFilterList;
            tempFilter[i].label = this.edgeLabel;
            tempFilter[i].name = this.edgeName;
            tempFilter[i].from.attribute = this.fromAttributeSelection;
            tempFilter[i].to.attribute = this.toAttributeSelection;
            tempFilter[i].style.color = this.edgeColorpicker;

            for (let j = 0; j < this.main.getJson.nodeFilterList.length; j++) {
              if (
                this.fromSelection === this.main.getJson.nodeFilterList[j].name
              ) {
                tempFilter[i].from.nodeFilterID =
                  this.main.getJson.nodeFilterList[j].id;
              }
              if (
                this.toSelection === this.main.getJson.nodeFilterList[j].name
              ) {
                tempFilter[i].to.nodeFilterID =
                  this.main.getJson.nodeFilterList[j].id;
              }
            }
            this.addEdgeFilterDialog = true;
            this.main.setEdgeEditModeScope("");
          }
        }
      }
    },
    generateRegex() {
      let snippetSelection = window.getSelection();
      if (
        this.generatorSelection == "Mandatory characters" &&
        this.captureGroup
      ) {
        this.main.setGeneratedRegex(
          this.main.getGeneratedRegex +
            "(" +
            snippetSelection +
            ")" +
            this.quantifier
        );
      } else if (
        this.generatorSelection == "Mandatory characters" &&
        !this.captureGroup
      ) {
        this.main.setGeneratedRegex(
          this.main.getGeneratedRegex + snippetSelection + this.quantifier
        );
      } else if (
        this.generatorSelection == "Arbitrary characters of the alphabet" &&
        this.captureGroup
      ) {
        this.main.setGeneratedRegex(
          this.main.getGeneratedRegex + "([A-Za-z]" + this.quantifier + ")"
        );
      } else if (
        this.generatorSelection == "Arbitrary characters of the alphabet" &&
        !this.captureGroup
      ) {
        this.main.setGeneratedRegex(
          this.main.getGeneratedRegex + "[A-Za-z]" + this.quantifier
        );
      } else if (this.generatorSelection == "Force whitespace") {
        this.main.setGeneratedRegex(
          this.main.getGeneratedRegex + "\\s" + this.quantifier
        );
      } else if (this.generatorSelection == "Mandatory special character") {
        this.main.setGeneratedRegex(
          this.main.getGeneratedRegex + "\\" + snippetSelection
        );
      } else if (
        this.generatorSelection == "Any character (except line breaks)" &&
        !this.captureGroup
      ) {
        this.main.setGeneratedRegex(
          this.main.getGeneratedRegex + "." + this.quantifier
        );
      } else if (
        this.generatorSelection == "Any character (except line breaks)" &&
        this.captureGroup
      ) {
        this.main.setGeneratedRegex(
          this.main.getGeneratedRegex + "(." + this.quantifier + ")"
        );
      } else if (this.generatorSelection == "Exclude") {
        this.main.setGeneratedRegex(
          this.main.getGeneratedRegex +
            "[^" +
            snippetSelection +
            "]" +
            this.quantifier
        );
      }
      this.quantifier = "";
      this.main.setCaptureGroup = false;
      this.selected = "";
      this.generatorSelection = "";
    },
    generatePackage() {
      const date = new Date();
      this.main.setDate(date);
      this.main.setJson(this.main.getFilterPackage);
    },
    /**
     * Resets the page without restarting: the store via $reset(), plus this
     * page's own fields, which are not in the store.
     */
    clearAll() {
      this.main.$reset();
      this.importedFilter = null;
      this.attributes = {};
      this.quantifier = "";
      this.selected = "";
      this.generatorSelection = "";
      this.snippetSelection = "";
      this.captureGroup = "";
      this.languageDraft = emptyLanguageDraft();
      this.languageFiles = null;
      this.languageReport = null;
      this.explorerOpen = [];
      this.advancedPanel = undefined;
      this.clearAllDialog = false;
    },
    /**
     * Removes one repeatable row. The last row is always kept.
     */
    removeRow(list, index) {
      if (list.length > 1) list.splice(index, 1);
    },
    addBlockComment() {
      this.languageDraft.block.push({ open: "", close: "" });
    },
    addStringKind() {
      this.languageDraft.strings.push({
        open: "",
        close: "",
        escape: "",
        multiline: false,
      });
    },
    /**
     * Converts the form into a languages.js entry (see languageForm.js).
     */
    buildLanguage() {
      return ce.draftToLanguage(this.languageDraft);
    },
    /**
     * Runs the description over the chosen files and shows the report.
     * Read-only.
     */
    checkLanguageFiles() {
      const files = Array.isArray(this.languageFiles)
        ? this.languageFiles
        : [this.languageFiles];
      const chosen = files.filter((file) => file);
      if (!chosen.length) return;

      Promise.all(
        chosen.map((file) =>
          file.text().then((source) => ({ name: file.name, source }))
        )
      ).then((read) => {
        this.languageReport = ce.checkLanguage(read, this.buildLanguage());
      });
    },
    saveLanguage() {
      this.main.setLanguage(this.buildLanguage());
    },
    clearLanguage() {
      this.main.setLanguage(null);
    },
    /**
     * Fills the form from an imported package, so re-exporting keeps it.
     * @param {Object} language The language entry of an imported package, or
     *   undefined for the usual package that has none.
     */
    loadLanguage(language) {
      if (!language) {
        this.main.setLanguage(null);
        return;
      }

      this.languageDraft = ce.languageToDraft(language);
      this.languageReport = null;
      this.main.setLanguage(language);
      // Opened, because a package that carries one is a package whose filters
      // depend on it being right.
      this.advancedPanel = 0;
    },
    importFilter() {
      // v-file-input can hand back a single File or an array of files.
      const file = Array.isArray(this.importedFilter)
        ? this.importedFilter[0]
        : this.importedFilter;
      if (!file) return;

      file.text().then((value) => {
        let parsedInput;
        try {
          parsedInput = JSON.parse(value);
        } catch (e) {
          console.error("The imported filter file could not be parsed.", e);
          return;
        }

        const packageName = parsedInput.packageName || "";
        const authors = parsedInput.authors || "";
        const desc = parsedInput.desc || "";
        const date = parsedInput.date || new Date();
        const nodeFilterList = Array.isArray(parsedInput.nodeFilterList)
          ? parsedInput.nodeFilterList
          : [];
        const edgeFilterList = Array.isArray(parsedInput.edgeFilterList)
          ? parsedInput.edgeFilterList
          : [];

        this.main.setPackageName(packageName);
        this.main.setAuthors(authors);
        this.main.setDesc(desc);
        this.main.setNodeFilterList(nodeFilterList);
        this.main.setEdgeFilterList(edgeFilterList);
        this.main.setDate(date);
        this.main.setInEditMode(false);
        this.main.setEditModeScope("");
        this.main.setEdgeEditModeScope("");
        this.loadLanguage(parsedInput.language);

        // A new object, so the explorer's filter lists re-render on import.
        this.main.setJson({
          packageName,
          authors,
          desc,
          date,
          nodeFilterList,
          edgeFilterList,
        });
      });
    },
    exportFilter() {
      const exportJson = JSON.parse(JSON.stringify(this.main.getJson || {}));

      // Only added when set, so ordinary packages have no empty key.
      const language = this.main.getLanguage;
      if (language) exportJson.language = language;
      else delete exportJson.language;

      if (!exportJson.meta) {
        exportJson.meta = {
          metaInfo:
            "This filter was generated with the GICAT Tool at the CSS-Lab at RWTH Aachen University. \n (https://www.css-lab.rwth-aachen.de/tools/overview)",
        };
      }
      let fileString = JSON.stringify(exportJson, null, "\t");
      let fileUri =
        "data:application/json;charset=utf-8," + encodeURIComponent(fileString);
      let exportFileDefaultName = "filter.json";
      let linkElement = document.createElement("a");
      linkElement.setAttribute("href", fileUri);
      linkElement.setAttribute("download", exportFileDefaultName);
      linkElement.click();
    },
  },
};
</script>
<style scoped lang="scss">
@use "../styles/settings.scss";
.subItem {
  text-align: left;
}

// Section headings sit above left-aligned form fields, so centring them (the
// app-wide default) left them floating away from the content they head.
h1 {
  text-align: left;
}

// Shared width so action buttons line up as a group.
.filterAction {
  min-width: 160px;
}

// Left-aligned with an even gap.
.packageActions {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

// Leaves room for the explorer, which is fixed at 40%.
#section {
  height: 100%;
  width: 58%;
  text-align: left;
  margin-left: 5px;
}

// Narrow windows: stack the explorer above the form. !important overrides the
// card's inline width and position.
@media (max-width: 1100px) {
  #section {
    width: auto;
    margin-right: 5px;
  }

  .packageExplorerCard {
    position: static !important;
    width: 100% !important;
    margin-bottom: 16px;
  }
}

#packageExplorer {
  // Fill the panel down to the bottom of the window instead of a fixed 400px,
  // and scroll vertically only — the horizontal bar just clipped the labels.
  overflow-x: hidden;
  overflow-y: auto;
  max-height: calc(100vh - 96px);
}

li {
  font-size: 12px;
  display: block;
  text-align: left;
  list-style-position: inside;
  margin-left: 2px;
}

.listItem {
  // Fixed size to match Vuetify's list titles; no background fill.
  font-size: 16px;
}

// Undo App.vue's global "button { top: 30% }"; the panel header is a button.
:deep(.v-expansion-panel-title) {
  top: 0;
}

// Same for the buttons inside the panel.
:deep(.v-expansion-panel-text .v-btn) {
  top: 0;
  // Long labels wrap inside the button on narrow windows instead of spilling out.
  max-width: 100%;
  height: auto;
  min-height: 36px;
  padding-block: 6px;
}

:deep(.v-expansion-panel-text .v-btn__content) {
  white-space: normal;
}

// The panel title has its own padding, so drop the h1 margin.
.advancedTitle {
  margin: 0;
  font-size: 2em;
}

.advancedSection {
  text-align: left;
  font-size: 1.2em;
}

// Panel help text. No max-width: the columns bound it.
.advancedHelp {
  text-align: left;
  font-size: 14px;
}

.advancedWarn {
  text-align: left;
  font-size: 14px;
  color: rgb(176, 0, 32);
}

// Lines quoted out of the user's own files, shown so they can be read as
// prose or as code. Monospaced because indentation is part of the evidence.
.advancedSample {
  text-align: left;
  font-family: monospace;
  font-size: 13px;
  white-space: pre-wrap;
}

// What survived masking, shown greyed under its source line.
.advancedLeft {
  color: rgb(110, 110, 110);
  margin-bottom: 6px;
}
</style>
