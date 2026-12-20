<template>
  <v-main>
    <div class="guide">
      <!-- Contents, pinned beside the text like an article's table of contents -->
      <nav class="toc" aria-label="Contents">
        <div class="toc-head">
          <span>Contents</span>
          <button type="button" @click="navHidden = !navHidden">
            {{ navHidden ? "show" : "hide" }}
          </button>
        </div>
        <div v-show="!navHidden">
          <div v-for="track in tracks" :key="track.title">
            <button
              type="button"
              class="toc-track"
              :class="{ current: activeTrack === track.id }"
              @click="showTrack(track.id)"
            >
              <span class="arrow" :class="{ open: activeTrack === track.id }"
                >&#9656;</span
              >
              {{ track.title }}
            </button>

            <div v-show="activeTrack === track.id">
              <!-- Quick start has no parts; its sections sit straight under it. -->
              <ul v-if="track.sections">
                <li v-for="item in track.sections" :key="item.id">
                  <a
                    :href="'#' + item.id"
                    :class="{ active: active === item.id }"
                    @click.prevent="goTo(item.id)"
                  >
                    <span class="n">{{ item.n }}</span>{{ item.title }}
                  </a>
                </li>
              </ul>

              <div v-for="part in track.parts" :key="part.title">
                <button
                  type="button"
                  class="toc-group"
                  @click="part.open = !part.open"
                >
                  <span class="arrow" :class="{ open: part.open }">&#9656;</span>
                  {{ part.title }}
                </button>
                <ul v-show="part.open">
                  <li v-for="item in part.sections" :key="item.id">
                    <a
                      :href="'#' + item.id"
                      :class="{ active: active === item.id }"
                      @click.prevent="goTo(item.id)"
                    >
                      <span class="n">{{ item.n }}</span>{{ item.title }}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <article class="content">
        <div class="crumb">
          <span>{{ currentPart }}</span>
          <span class="sep">/</span>
          <span class="here">{{ currentTitle }}</span>
          <v-btn
            id="browserButton"
            size="small"
            @click="openNewWindow()"
            >Open in browser</v-btn
          >
        </div>

        <!-- ===================== quick start ===================== -->
        <div v-show="activeTrack === 'quick'">
        <p class="lead">
          Five minutes, start to finish. Everything here is covered again in
          more detail in the full guide below.
        </p>

        <section id="q-install" v-show="active === 'q-install'">
          <h3>Get it running</h3>
          <ol class="steps">
            <li>Download the build for your platform from the releases page.</li>
            <li>
              Windows and macOS: open it. Linux: if the AppImage does not start,
              run it with <code>--no-sandbox</code>.
            </li>
          </ol>
        </section>

        <section id="q-filter" v-show="active === 'q-filter'">
          <h3>Load a filter</h3>
          <p>
            On its own GICAT draws your folders and files. A filter is what makes
            it find things <i>inside</i> the files: classes, imports,
            functions.
          </p>
          <ol class="steps">
            <li>Open the <b>Filter</b> page.</li>
            <li>Click <b>Select Filter Package</b>.</li>
            <li>
              Choose a package for your language from the
              <a
                href="https://github.com/css-lab-rwth/gicat-filter-collection"
                target="_blank"
                >filter collection</a
              >.
            </li>
          </ol>
        </section>

        <section id="q-draw" v-show="active === 'q-draw'">
          <h3>Draw a graph</h3>
          <ol class="steps">
            <li>Open the <b>Extractor</b> page.</li>
            <li>Click <b>Open Repository</b> and choose a project folder.</li>
            <li>Click <b>Start Visualization</b>.</li>
          </ol>
          <p>
            The layout settles over a few seconds. If the project is large,
            GICAT asks before drawing; pick a subfolder instead if you
            would rather start small.
          </p>
        </section>

        <section id="q-read" v-show="active === 'q-read'">
          <h3>Read what you see</h3>
          <ul>
            <li>Square-cornered boxes are folders, rounded boxes are files.</li>
            <li>
              Coloured boxes are what a filter found, in the colour that filter
              chose.
            </li>
            <li>
              Plain lines mean "is inside". Labelled lines are relations a filter
              found, such as <i>extends</i>.
            </li>
          </ul>
          <p>
            Drag the background to move, scroll to zoom, click a node to select
            it. Drag a node and it stays where you put it; Alt+click to release
            it again.
          </p>
        </section>

        <section id="q-out" v-show="active === 'q-out'">
          <h3>Get something out</h3>
          <ul>
            <li>
              <b>Double-click a file</b> to open it in your editor; set
              one first under <b>Settings</b>.
            </li>
            <li>
              <b>Download</b> saves the current view as an SVG you can put in a
              paper.
            </li>
          </ul>
          <p class="note">
            <b>Note:</b> a graph cannot be saved and reopened. Export before you
            close the window.
          </p>
        </section>

        </div>

        <!-- ===================== 1 ===================== -->
        <div v-show="activeTrack === 'full'">

        <section id="what-gicat-does" v-show="active === 'what-gicat-does'">
          <h3>1.1 What GICAT does</h3>
          <p>
            GICAT reads a folder of source code and draws it as a graph. Every
            folder and file becomes a box, and filters add further boxes for the
            things they find inside the files: classes, imports,
            subroutines and calls, joined by lines showing how they relate.
          </p>
          <p>
            Nothing is compiled and no project configuration is read, so GICAT
            works on code of any age, in any language, including code that no
            longer builds.
          </p>
        </section>

        <section id="what-it-wont-do" v-show="active === 'what-it-wont-do'">
          <h3>1.2 What it will not do</h3>
          <p>
            GICAT matches text with regular expressions. It does not parse your
            code, so it has no model of what contains what. In practice that
            means:
          </p>
          <ul>
            <li>It will not follow an import into a library.</li>
            <li>It will not tell you that a method belongs to a class.</li>
            <li>It will not type-check, compile, or run anything.</li>
            <li>It will not tell you when a filter missed something.</li>
          </ul>
          <p>
            None of this is a bug to be worked around; it is what the method can
            and cannot see. <a @click.prevent="goTo('nesting')">Part 10</a> sets out each limit in
            full, with what to do about it.
          </p>
        </section>

        <section id="what-you-need" v-show="active === 'what-you-need'">
          <h3>1.3 What you need</h3>
          <ul>
            <li>
              <b>A build of GICAT</b>: Windows, macOS or Linux. No Node,
              Python or compiler needs to be installed; the extractor ships
              inside the application.
            </li>
            <li>
              <b>A folder of source code.</b> It does not need to build or even
              be complete.
            </li>
            <li>
              <b>A filter package for your language</b> if you want more than the
              folder and file tree. See
              <a @click.prevent="goTo('ready-made')">Using the ready-made ones</a>.
            </li>
            <li>
              <b>A code editor</b>, only if you want to open files from the
              graph.
            </li>
          </ul>
        </section>

        <!-- ===================== 2 ===================== -->

        <section id="install" v-show="active === 'install'">
          <h3>2.1 Install</h3>
          <p>
            Download the build for your platform from the releases page. Windows
            and macOS need no further setup.
          </p>
          <p>
            On Linux, GICAT currently runs without the Chromium sandbox. If the
            AppImage does not start, launch it with the
            <code>--no-sandbox</code> flag:
          </p>
          <pre><code>chmod +x GICAT-{{ version }}.AppImage
./GICAT-{{ version }}.AppImage --no-sandbox</code></pre>
          <p>
            This is needed because project scanning and opening files in an
            editor use Node APIs in the window process. A fix is planned for an
            upcoming release.
          </p>
        </section>

        <section id="version" v-show="active === 'version'">
          <h3>2.2 Check your version</h3>
          <p>
            Open <b>Settings</b> from the top bar. The version you are running is
            shown there, with a link to the releases page.
          </p>
          <p>
            GICAT does not check for updates and does not contact any server, so
            a newer release will not announce itself. You are on
            <b>{{ version }}</b>.
          </p>
        </section>

        <section id="editor" v-show="active === 'editor'">
          <h3>2.3 Tell it which editor you use</h3>
          <p>
            GICAT can open any file in your own editor. Choose it once, before
            you need it.
          </p>
          <ol class="steps">
            <li>Open <b>Settings</b> from the top bar.</li>
            <li>Click <b>Find Code Editor</b>.</li>
            <li>
              Select your editor's executable. We suggest VS Code, since some
              features may not work correctly with other editors.
            </li>
          </ol>
          <p>
            <b>Result:</b> the path appears under
            <i>Current path of your code editor</i> and is remembered between
            sessions.
          </p>
          <p class="note">
            <b>Note:</b> until an editor is set, double-clicking a file node in
            the graph does nothing.
          </p>
        </section>

        <!-- ===================== 3 ===================== -->

        <section id="draw-it" v-show="active === 'draw-it'">
          <h3>3.1 Draw it</h3>
          <ol class="steps">
            <li>
              Go to <b>Filter</b> and load a filter package for your language , for Python the class inheritance package.
            </li>
            <li>Go to <b>Extractor</b> and click <b>Open Repository</b>.</li>
            <li>
              Choose the project folder. The path appears under
              <i>Current path</i>.
            </li>
            <li>Click <b>Start Visualization</b>.</li>
          </ol>
          <p>
            <b>Result:</b> the graph view opens and the layout settles over a few
            seconds. Folders and files appear as boxes; anything the filter
            matched appears in its own colour.
          </p>
          <p>
            Applying the same filter to two snapshots of one project shows how
            its structure changed. In the example below, the class
            <code>AnalysisTools</code> is absent from the later version, so
            several classes no longer carry the dependencies they once had.
          </p>
          <div class="figures-row">
            <figure>
              <img
                src="../assets/xgaltool_old.png"
                alt="GICAT view on xgaltool, June 2021"
              />
              <figcaption>
                Figure 3.1 - GICAT view on xgaltool of June 10th 2021
              </figcaption>
            </figure>
            <figure>
              <img
                src="../assets/xgaltool_new.png"
                alt="GICAT view on xgaltool, June 2023"
              />
              <figcaption>
                Figure 3.2 - GICAT view on xgaltool of June 19th 2023
              </figcaption>
            </figure>
          </div>
        </section>

        <section id="what-is-read" v-show="active === 'what-is-read'">
          <h3>3.2 What gets read, and what gets skipped</h3>
          <p>
            GICAT walks the folder you choose and everything below it. Every
            file becomes a node, not only source files, so images and data files
            appear too.
          </p>
          <p>
            Build and environment folders are skipped automatically, including
            <code>node_modules</code>, <code>.git</code>,
            <code>__pycache__</code>, <code>venv</code>, <code>dist</code>,
            <code>build</code> and <code>target</code>. This list is fixed and
            cannot be edited from the interface; to leave something else
            out, point GICAT at a subfolder instead.
          </p>
          <p>
            Files are read as UTF-8. A file saved in another encoding may be read
            incorrectly and quietly fail to match.
          </p>
          <p>
            Only the folder you select is read. Libraries your code imports are
            not followed; see <a @click.prevent="goTo('nesting')">Part 10</a>.
          </p>
        </section>

        <section id="size-warning" v-show="active === 'size-warning'">
          <h3>3.3 If it warns you before drawing</h3>
          <p>
            After reading the directory and before drawing anything, GICAT
            checks how large the graph will be, and then asks two things of
            every file type it found: does a loaded filter read it, and is the
            language it is written in described? If any answer gives cause for
            comment it asks before continuing. You can always continue; the
            directory structure is drawn either way.
          </p>
          <table>
            <thead>
              <tr>
                <th>Warning</th>
                <th>What it means</th>
                <th>What to do</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>No filter is loaded</td>
                <td>
                  Nothing is loaded, so the folders and files are drawn but
                  nothing inside them
                </td>
                <td>
                  Load one on the Filter page; see
                  <a @click.prevent="goTo('ready-made')">5.2</a>, or build one;
                  see <a @click.prevent="goTo('when-you-need-one')">Part 6</a>
                </td>
              </tr>
              <tr>
                <td>Part of this project has no filter</td>
                <td>
                  Some of the file types here are read, the rest are not
                </td>
                <td>
                  Load a package for the rest. Loading adds rather than
                  replaces, so several languages can be read at once
                </td>
              </tr>
              <tr>
                <td>The loaded filters do not apply to this project</td>
                <td>
                  What is loaded targets file types this directory does not
                  contain
                </td>
                <td>Load a package for what is actually here</td>
              </tr>
              <tr>
                <td>A file type here is not covered yet</td>
                <td>
                  A filter reads it, so declarations are found, but GICAT does
                  not yet know its comments or its nesting: text in a comment
                  is read as code and every declaration is left at the top level
                </td>
                <td>
                  Describe it under Advanced Options; see
                  <a @click.prevent="goTo('declare-language')">6.9</a>
                </td>
              </tr>
              <tr>
                <td>Large Directory Warning</td>
                <td>
                  More than 2,000 files and folders, counted before any filter
                  runs
                </td>
                <td>Continue, or choose a subdirectory instead</td>
              </tr>
            </tbody>
          </table>
          <p>
            The warnings name the file extensions found rather than the
            language, since a directory may hold several. Where both a size and
            a filter warning apply, they are shown together.
          </p>
          <p>
            <b>Tip:</b> going one level deeper into the directory tree is often a
            better reading of a large project than drawing all of it at once.
          </p>
        </section>

        <section id="reading" v-show="active === 'reading'">
          <h3>3.4 Reading the picture</h3>
          <table>
            <thead>
              <tr>
                <th>Element</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Square-cornered box</td>
                <td>A folder</td>
              </tr>
              <tr>
                <td>Rounded box</td>
                <td>A file</td>
              </tr>
              <tr>
                <td>Coloured box</td>
                <td>
                  Something a filter found inside a file; the colour is set by
                  the filter
                </td>
              </tr>
              <tr>
                <td>Plain line</td>
                <td>Containment: this file is inside that folder</td>
              </tr>
              <tr>
                <td>Labelled line with arrow</td>
                <td>
                  A relation found by an edge filter, such as <i>extends</i>
                </td>
              </tr>
            </tbody>
          </table>
          <p>
            A containment line runs from the child to the folder holding it. A
            labelled line runs from the source attribute to the target attribute
            named in the edge filter.
          </p>
          <figure>
            <img
              src="../assets/class_extension.png"
              alt="Class nodes joined by labelled extends edges"
            />
            <figcaption>
              Figure 3.3 - Classes joined by labelled <i>extends</i> edges
            </figcaption>
          </figure>
        </section>

        <!-- ===================== 4 ===================== -->

        <section id="moving" v-show="active === 'moving'">
          <h3>4.1 Moving around</h3>
          <ul>
            <li><b>Pan</b>: drag anywhere on the background.</li>
            <li><b>Zoom</b>: scroll wheel, centred on the pointer.</li>
          </ul>
          <p>
            The view frames the graph automatically when it first opens, and
            stops doing so once you move the view yourself.
          </p>
        </section>

        <section id="selecting" v-show="active === 'selecting'">
          <h3>4.2 Selecting</h3>
          <ul>
            <li>
              <b>Click a node</b>: selects it and thickens its border.
              Click again to deselect.
            </li>
            <li>
              <b>Click a line</b>: highlights that connection. Click again
              to release.
            </li>
            <li><b>Click the background</b>: clears everything.</li>
            <li>
              <b>Click a label in the side drawer</b>: highlights every
              node with that name at once.
            </li>
          </ul>
          <p>
            <b>Result:</b> selected nodes and lines keep their highlight when you
            export the view as SVG.
          </p>
        </section>

        <section id="arranging" v-show="active === 'arranging'">
          <h3>4.3 Arranging it by hand</h3>
          <p>
            You can arrange the graph by hand before exporting it as a figure.
          </p>
          <ol class="steps">
            <li><b>Drag a node</b> to move it.</li>
            <li>
              When you release it, the node <b>stays pinned</b> where you dropped
              it and no longer follows the layout.
            </li>
            <li>
              <b>Alt+click</b> the node to release the pin and let it rejoin the
              layout.
            </li>
          </ol>
          <p class="note">
            <b>Note:</b> pinning is what lets you arrange a figure without the
            layout pulling nodes back. A pinned node will not move when you
            resume the simulation or change the sliders. If a node seems stuck,
            it is pinned; Alt+click it.
          </p>
        </section>

        <section id="stopping" v-show="active === 'stopping'">
          <h3>4.4 Stopping the motion</h3>
          <p>
            The <b>Pause</b> button stops the whole layout. Nothing drifts while
            paused; you can still select, drag and zoom, and dragging a
            node will not restart the simulation. Press the button again to
            resume.
          </p>
          <p>
            <b>Use it when:</b> preparing a figure for export, or reading a dense
            area without it rearranging itself.
          </p>
        </section>

        <section id="spreading" v-show="active === 'spreading'">
          <h3>4.5 Changing how it spreads out</h3>
          <table>
            <thead>
              <tr>
                <th>Slider</th>
                <th>What it changes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><b>Node distance</b></td>
                <td>
                  How strongly all nodes push each other apart, from 1 to 20.
                  Higher values spread the graph out; lower values pack it
                  tighter
                </td>
              </tr>
              <tr>
                <td><b>Edge strength</b></td>
                <td>
                  How firmly each connection pulls its two nodes together.
                  Higher values keep connected nodes close, so related nodes
                  form tighter groups
                </td>
              </tr>
            </tbody>
          </table>
          <p>
            Changing a slider restarts the layout. Pinned nodes stay where they
            are.
          </p>
        </section>

        <section id="collapsing" v-show="active === 'collapsing'">
          <h3>4.6 Collapsing what you are not looking at</h3>
          <p>
            <b>Double-click a folder node</b> to collapse it. Everything inside
            is hidden and the folder keeps a count of what it is holding.
            Double-click again to expand it.
          </p>
          <p>
            On a large project this is the quickest way to read one area without
            the rest of the tree competing for space.
          </p>
        </section>

        <section id="back-to-code" v-show="active === 'back-to-code'">
          <h3>4.7 Getting back to the code</h3>
          <p>
            <b>Double-click a file node</b> to open it in your editor. Nodes
            created by a filter carry the line number where the match was found,
            so the editor opens at that line.
          </p>
          <p>
            An editor must be set first; see
            <a @click.prevent="goTo('editor')">Tell it which editor you use</a>.
          </p>
        </section>

        <!-- ===================== 5 ===================== -->

        <section id="what-is-filter" v-show="active === 'what-is-filter'">
          <h3>5.1 What a filter is</h3>
          <p>
            A filter is a small JSON file holding a
            <a
              href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions"
              target="_blank"
              >regular expression</a
            >, the file extension it applies to, and the parts of each match to
            keep. GICAT runs it over every matching file and turns the matches
            into nodes.
          </p>
          <p>
            There are two kinds. A <b>node filter</b> creates boxes: a class, an
            import, a subroutine. An <b>edge filter</b> draws lines between boxes
            that node filters already created. An edge appears wherever the
            source attribute and the target attribute hold the same value.
          </p>
          <p>
            A <b>package</b> is several filters shipped together, usually one
            language's worth. Filters are data, not code: adding a language means
            adding a file, and nothing is compiled.
          </p>
        </section>

        <section id="ready-made" v-show="active === 'ready-made'">
          <h3>5.2 Using the ready-made ones</h3>
          <p>
            The companion
            <a
              href="https://github.com/css-lab-rwth/gicat-filter-collection"
              target="_blank"
              >filter collection</a
            >
            holds 25 packages; 33 node filters and 4 edge filters;
            covering Python, R, Java, C, C++, C#, Fortran 77, Fortran 90, Lean,
            OCaml, Scala and SML.
          </p>
          <ol class="steps">
            <li>Open the <b>Filter</b> page.</li>
            <li>Click <b>Select Filter Package</b> and choose a package file.</li>
            <li>
              Start a visualization as usual; the filters run during extraction.
            </li>
          </ol>
          <p>
            Loading a second package <b>adds</b> to what is already loaded rather
            than replacing it, so you can combine them. Use
            <b>Reset Filters</b> on the same page to clear them before loading a
            different set.
          </p>
        </section>

        <section id="switching" v-show="active === 'switching'">
          <h3>5.3 Switching them on and off</h3>
          <p>
            The <b>Select&hellip;</b> list at the top of the graph holds every
            filter in the loaded package. Tick and untick them to show and hide
            their nodes and edges without reading the project again.
          </p>
          <div class="figures-row">
            <figure>
              <img
                src="../assets/no-edge-filter-applied.png"
                alt="Graph with only the node filter active"
              />
              <figcaption>Figure 5.1 - Node filter only</figcaption>
            </figure>
            <figure>
              <img
                src="../assets/edge-filter-applied.png"
                alt="Graph with the edge filter also active"
              />
              <figcaption>Figure 5.2 - Edge filter added</figcaption>
            </figure>
          </div>
          <p>
            <b>Result:</b> switching layers is instant, so you can move between
            the class structure and the import structure of the same code.
          </p>
        </section>

        <!-- ===================== 6 ===================== -->

        <section id="when-you-need-one" v-show="active === 'when-you-need-one'">
          <h3>6.1 When you need one</h3>
          <p>You need your own filter when:</p>
          <ul>
            <li>the collection has no package for your language;</li>
            <li>
              it has one, but you want a structure it does not cover;
              decorators, test functions, a particular call;
            </li>
            <li>
              the shipped pattern does not match how your project is written.
            </li>
          </ul>
          <p>
            The Generator builds the expression for you from a line of real code,
            so you do not have to write the regular expression by hand.
          </p>
        </section>

        <section id="start-package" v-show="active === 'start-package'">
          <h3>6.2 Start a package</h3>
          <p>
            On the <b>Generator</b> page, fill in <i>Package name</i>,
            <i>Author</i> and <i>Description</i>, then click
            <b>Generate package</b>. A package cannot be exported until it has
            been generated. Filters are added to it as you build them.
          </p>
        </section>

        <section id="build-pattern" v-show="active === 'build-pattern'">
          <h3>6.3 Build the pattern</h3>
          <p>
            Paste a representative line into <i>Code snippet</i>, then build the
            expression piece by piece: select part of the snippet, choose what it
            should match from the <b>Select&hellip;</b> list, tick
            <b>Assign capture group</b> for the parts you want to keep, add a
            <i>Quantifier</i> if needed, and click <b>Submit</b>. Repeat until
            <i>(Generated) Regex</i> describes the whole line.
          </p>
          <p>
            A quantifier sets how many times the preceding expression may occur:
          </p>
          <table>
            <thead>
              <tr>
                <th>Quantifier</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>{min,max}</code></td>
                <td>at least <i>min</i> and at most <i>max</i> occurrences</td>
              </tr>
              <tr>
                <td><code>{n}</code></td>
                <td>exactly <i>n</i> occurrences</td>
              </tr>
              <tr>
                <td><code>?</code></td>
                <td>none or one occurrence, the same as <code>{0,1}</code></td>
              </tr>
              <tr>
                <td><code>+</code></td>
                <td>at least one occurrence, the same as <code>{1,}</code></td>
              </tr>
              <tr>
                <td><code>*</code></td>
                <td>any number of occurrences, the same as <code>{0,}</code></td>
              </tr>
              <tr>
                <td>none</td>
                <td>defaults to <code>{1}</code></td>
              </tr>
            </tbody>
          </table>
          <figure>
            <video src="/regex_generation_example.mp4" controls></video>
            <figcaption>
              Figure 6.1 - Generating a Python class expression from a code
              snippet
            </figcaption>
          </figure>
        </section>

        <section id="name-captures" v-show="active === 'name-captures'">
          <h3>6.4 Name what you captured</h3>
          <p>
            A capture group holds the text matched inside round brackets, and is
            what edges are drawn between. Each group must be named in
            <i>Capture group name</i>, with its index written in
            <i>Set capture groups</i>, counting from 1 left to right. Several
            indexes may share one name, separated by commas. Click <b>Add</b>
            before moving to the next one.
          </p>
          <div class="figures-row">
            <figure>
              <img
                src="../assets/capture_1.png"
                alt="First capture group assigned"
              />
              <figcaption>
                Figure 6.2 - Assignment of the first capture group
              </figcaption>
            </figure>
            <figure>
              <img
                src="../assets/capture_2.png"
                alt="Second capture group assigned"
              />
              <figcaption>
                Figure 6.3 - Assignment of the second capture group
              </figcaption>
            </figure>
          </div>
        </section>

        <section id="finish-node-filter" v-show="active === 'finish-node-filter'">
          <h3>6.5 Finish the node filter</h3>
          <p>
            Set <i>File extension</i>, <i>Filter name</i> and <i>Node label</i>,
            choose a colour and a <i>Label attribute</i>, then click
            <b>Add filter</b>.
          </p>
          <p>
            <b>Result:</b> a node is labelled <b>node label: label attribute</b>, for example <i>Class: EmissionLineTools</i>.
          </p>
        </section>

        <section id="add-edge-filter" v-show="active === 'add-edge-filter'">
          <h3>6.6 Add an edge filter</h3>
          <p>
            A node filter on its own is enough to render a graph; an edge filter
            adds relations between the nodes. Name it, choose whether loops are
            allowed, then set <i>Select source</i> and <i>Select target</i> to
            two node filters and the matching attribute on each side. Source and
            target may be the same node filter, as when classes inherit from
            classes. Give it a label and a colour, then click <b>Add filter</b>.
          </p>
          <div class="figures-row">
            <figure>
              <img
                src="../assets/edgefilter.png"
                alt="Edge filter source and target selection"
              />
              <figcaption>Figure 6.4 - Edge filter source and target</figcaption>
            </figure>
            <figure>
              <img
                src="../assets/edge_filter_color.png"
                alt="Edge filter label and colour"
              />
              <figcaption>Figure 6.5 - Edge filter label and colour</figcaption>
            </figure>
          </div>
        </section>

        <section id="edit-clear-export" v-show="active === 'edit-clear-export'">
          <h3>6.7 Edit, clear and export</h3>
          <p>
            Each filter in the package explorer has an <b>edit</b> button that
            loads it back into the form; the button then reads <b>save</b>.
            <b>Clear all</b> empties every field in that section and leaves edit
            mode. Node and edge filters are edited independently, so loading one
            does not affect the other.
          </p>
          <p>
            <b>Export</b> writes the package to a <code>.json</code> file you can
            reuse or share, and <b>Import</b> loads one back for further editing.
          </p>
        </section>

        <section id="by-hand" v-show="active === 'by-hand'">
          <h3>6.8 Writing or fixing one by hand</h3>
          <p>
            A filter is plain JSON, so it can be written or corrected in any text
            editor. A node filter looks like this:
          </p>
          <pre><code>{{ nodeFilterExample }}</code></pre>
          <table>
            <thead>
              <tr>
                <th>Key</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>regex</code></td>
                <td>The pattern, with delimiters and flags</td>
              </tr>
              <tr>
                <td><code>extension</code></td>
                <td>Only files with this extension are read</td>
              </tr>
              <tr>
                <td><code>attributes</code></td>
                <td>
                  Names for the capture groups; the numbers are group indexes
                </td>
              </tr>
              <tr>
                <td><code>exclude</code></td>
                <td>
                  Patterns blanked out before matching: docstrings, comments
                </td>
              </tr>
              <tr>
                <td><code>labelAttribute</code></td>
                <td>Which attribute is shown on the node</td>
              </tr>
              <tr>
                <td><code>style.color</code></td>
                <td>Node colour</td>
              </tr>
            </tbody>
          </table>
          <p>
            An edge filter instead carries <code>from</code> and <code>to</code>,
            each naming a node filter and the attribute to compare:
          </p>
          <table>
            <thead>
              <tr>
                <th>Key</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>from</code> / <code>to</code></td>
                <td>
                  <code>nodeFilterID</code> plus the <code>attribute</code> to
                  match on. Set <code>nodeFilterID</code> to
                  <code>"file"</code> to link to the project's own files,
                  matched by file name: an include node then points at the
                  header it names, and double-clicking that file opens it. The
                  Generator form cannot create such an edge, so write it in the
                  JSON
                </td>
              </tr>
              <tr>
                <td><code>mode</code></td>
                <td>
                  <code>strict</code> (default) matches whole values;
                  <code>contains</code> also matches substrings
                </td>
              </tr>
              <tr>
                <td><code>caseInsensitive</code></td>
                <td>Ignore letter case, used for Fortran</td>
              </tr>
              <tr>
                <td><code>allow-loop</code></td>
                <td>Whether a node may link to itself</td>
              </tr>
            </tbody>
          </table>
          <p class="note">
            <b>Note:</b> nothing validates a package when it is loaded. A
            malformed file fails without a message in the window, so check your
            JSON if a filter seems to do nothing.
          </p>
        </section>

        <section
          id="declare-language"
          v-show="active === 'declare-language'"
        >
          <h3>6.9 Adding a language that is not covered yet</h3>
          <p>
            A filter says what a declaration looks like. It cannot say what a
            comment looks like, or what encloses what. For the languages GICAT
            already covers, those two answers are built in and there is nothing
            to fill in. For anything else they have to come from you, and
            <b>Advanced Options</b> on the generator page is where they go.
          </p>
          <p>
            You do not have to work out whether yours is one of them. Load your
            filters on the <b>Extract</b> page: before the graph is drawn it
            names any file type that no description covers.
          </p>

          <h4>What it asks</h4>
          <p>
            Two things, and neither of them repeats the pattern you already
            wrote.
          </p>
          <p>
            <b>What to ignore.</b> Every kind of comment the language has, and
            every kind of quoted text. Comments are declared so that prose is
            not read as code; text is declared so that a comment marker or a
            bracket written inside a string is not mistaken for a real one. A
            marker that only counts as one when it opens the line goes in
            <b>First character</b> instead, which is for fixed-form Fortran and
            almost nothing else. A
            marker left out is read as code, and a declaration written inside a
            comment is then matched as though it were real.
          </p>
          <p>
            <b>What contains what.</b> How the language marks where a routine
            ends. This is what lets a declaration be attached to the one that
            contains it; without it, every declaration is left at the top
            level. A language can only mark the end in one of four ways:
          </p>
          <table>
            <thead>
              <tr>
                <th>The end is marked by</th>
                <th>Choose</th>
                <th>As in</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>A symbol on the line</td>
                <td><code>brace</code></td>
                <td>C, Java</td>
              </tr>
              <tr>
                <td>A word on the line</td>
                <td><code>keyword</code></td>
                <td>
                  Fortran, where <code>subroutine</code> is closed by
                  <code>end</code>
                </td>
              </tr>
              <tr>
                <td>Indentation</td>
                <td><code>indent</code></td>
                <td>Python</td>
              </tr>
              <tr>
                <td>
                  Nothing at all, each block running until the next one begins
                </td>
                <td><code>sequence</code></td>
                <td>Assembly labels, configuration sections</td>
              </tr>
            </tbody>
          </table>

          <h4>Checking what you wrote</h4>
          <p>
            <b>Check against your files</b> reads files without changing them
            and reports what your description did to them: how many lines were
            taken as comments, how many as quoted text, how many blocks were
            opened and how many of those closed. Under each line it lists what
            survived.
          </p>
          <p>
            Read it for two things. If more disappeared from a line than the
            comment or the string itself, the marker that took it reaches too
            far. If blocks open but few of them close, the closing rule is
            wrong, and the declarations inside will be given far more than
            their own contents.
          </p>

          <h4>Where it is kept</h4>
          <p>
            <b>Add to package</b> attaches the description you have filled in;
            a line under the button then names the extension it holds, and
            <b>Remove from package</b> takes it out again. From
            there it travels inside the package: it is written
            into the exported <code>.json</code> and applies again whenever
            that package is loaded, so nothing has to be set up again on
            another machine. It applies only while that package is loaded.
          </p>
          <p class="note">
            <b>Note:</b> one package describes one file extension. Fixed-form
            Fortran cannot be recognised from the text at all, because a
            comment there is any letter in the first column; it is handled by
            extension instead.
          </p>

          <h4>What it looks like in the file</h4>
          <p>
            The description is saved as a <code>language</code> block beside
            the filters:
          </p>
          <pre><code>{{ languagePackageSkeleton }}</code></pre>
          <p>
            Below are GICAT's own descriptions of C and Python, shown as
            examples. GICAT already knows both, so you never need to write
            these; copy the shape for a language that is not covered yet. A
            <code>language</code> block for an extension GICAT already
            describes is ignored.
          </p>
          <p><b>C</b>: blocks bounded by braces, two comment styles.</p>
          <pre><code>{{ languageExampleC }}</code></pre>
          <p><b>Python</b>: blocks bounded by indentation, docstrings.</p>
          <pre><code>{{ languageExamplePython }}</code></pre>
          <table>
            <thead>
              <tr>
                <th>Key</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>extension</code></td>
                <td>The file type described, e.g. <code>.vd</code>. Must match the filters' extension exactly, including case</td>
              </tr>
              <tr>
                <td><code>nesting</code></td>
                <td>
                  <code>brace</code>, <code>keyword</code>, <code>indent</code>
                  or <code>sequence</code>; see the table above
                </td>
              </tr>
              <tr>
                <td><code>line</code></td>
                <td>Markers that comment out the rest of the line</td>
              </tr>
              <tr>
                <td><code>block</code></td>
                <td>Comment pairs that can span lines, as <code>open</code> and <code>close</code></td>
              </tr>
              <tr>
                <td><code>firstColumn</code></td>
                <td>Markers that count only as a line's first character; almost always left out</td>
              </tr>
              <tr>
                <td><code>strings</code></td>
                <td>
                  One entry per kind of quote: <code>open</code>,
                  <code>close</code>, <code>escape</code> (one character, or
                  empty) and <code>multiline</code>
                </td>
              </tr>
              <tr>
                <td><code>blockOpen</code> / <code>blockClose</code></td>
                <td>For <code>brace</code>: the symbols that open and close a block</td>
              </tr>
              <tr>
                <td><code>closer</code>, <code>keywords</code>, <code>except</code></td>
                <td>
                  For <code>keyword</code>: the word that ends a block, the
                  words that open one, and words that cancel an opener
                </td>
              </tr>
              <tr>
                <td><code>headStart</code> / <code>headEnd</code></td>
                <td>For <code>sequence</code>: how the line that begins a block starts and ends</td>
              </tr>
            </tbody>
          </table>
        </section>

        <!-- ===================== 7 ===================== -->

        <section id="jupyter" v-show="active === 'jupyter'">
          <h3>7.1 Jupyter</h3>
          <p>
            Jupyter notebooks (<code>.ipynb</code>) are supported. A notebook is
            stored as structured data rather than plain source, so GICAT reads
            its structure, keeps only the code cells, and runs the ordinary
            language filters over them. Text cells and saved output are ignored,
            so a class name printed in an output, or written in a markdown note,
            does not become a node.
          </p>
          <p>
            No special filter is needed: the Python filters apply to Python
            notebooks as they are. The language is taken from the notebook's own
            metadata, and a filter only runs on notebooks of its own language.
          </p>
          <p>
            Colab notebooks are <code>.ipynb</code> files and work the same way. R
            Markdown and Quarto are not covered yet; they are read as plain
            text, prose included.
          </p>
        </section>

        <!-- ===================== 8 ===================== -->

        <section id="side-drawer" v-show="active === 'side-drawer'">
          <h3>8.1 The side drawer</h3>
          <p>
            Open the drawer with the arrow button on the right edge. It holds
            three things:
          </p>
          <ul>
            <li>
              <b>Node frequency threshold</b>: the <i>Frequency</i> slider
              sets how many times a label must appear before it is listed. The
              list below shows the labels that occur most often; click one to
              highlight every node carrying it.
            </li>
            <li>
              <b>Frequent target nodes</b>: nodes with the most incoming
              connections. Click one to highlight it.
            </li>
            <li>
              <b>Label colours</b>: give a label its own colour so it
              stands out across the whole graph.
            </li>
          </ul>
          <div class="figures-row">
            <figure>
              <img
                src="../assets/nodeFrequencyThreshold.png"
                alt="Node frequency threshold list"
              />
              <figcaption>Figure 8.1 - Node frequency section</figcaption>
            </figure>
            <figure>
              <img
                src="../assets/frequentTargetNodes.png"
                alt="Frequent target nodes list"
              />
              <figcaption>Figure 8.2 - Frequent target nodes section</figcaption>
            </figure>
          </div>
          <figure>
            <img
              src="../assets/highlighted_nodes_by_metrics-drawer.png"
              alt="Nodes highlighted and coloured from the drawer"
            />
            <figcaption>
              Figure 8.3 - Custom colours and highlighting driven from the drawer
            </figcaption>
          </figure>
        </section>

        <section id="scaling" v-show="active === 'scaling'">
          <h3>8.2 A way of working that scales</h3>
          <p>
            A whole repository drawn at once is rarely the most useful picture.
            What tends to work:
          </p>
          <ol class="steps">
            <li>
              <b>Start narrow.</b> Point GICAT at one subfolder rather than the
              project root.
            </li>
            <li>
              <b>One filter at a time.</b> Load several, then use the
              <b>Select&hellip;</b> list to read one layer at a time rather than
              all of them together.
            </li>
            <li>
              <b>Collapse what you are not reading.</b> Double-click folders to
              fold them away.
            </li>
            <li>
              <b>Use the drawer to find the hubs</b>, then pin them and let the
              rest arrange itself around them.
            </li>
          </ol>
          <p class="note">
            <b>Note:</b> every file is read once per filter, so ten filters mean
            ten passes over the project. Fewer filters is faster as well as
            clearer.
          </p>
        </section>

        <!-- ===================== 9 ===================== -->

        <section id="export-picture" v-show="active === 'export-picture'">
          <h3>9.1 Export the picture</h3>
          <ol class="steps">
            <li>
              Arrange the view: pause the layout, drag nodes where you want them,
              highlight what matters.
            </li>
            <li>Click <b>Download</b>.</li>
          </ol>
          <p>
            <b>Result:</b> an <code>.svg</code> file of the current view. Vector
            graphics can be zoomed without loss of quality and are the standard
            in modern scientific publication; the file can be edited afterwards
            in a vector editor such as
            <a href="https://inkscape.org/" target="_blank">Inkscape</a>.
          </p>
          <p class="note">
            <b>Note:</b> the exported file carries a short metadata block naming
            the tool and the institution. Remove it if the figure is going into
            an anonymous submission.
          </p>
        </section>

        <section id="not-saved" v-show="active === 'not-saved'">
          <h3>9.2 What is not saved</h3>
          <p>
            A graph cannot be saved and reopened. Closing the window loses the
            arrangement, the pinned nodes, the highlighting and the colours you
            chose. The SVG export is the only way to keep a result.
          </p>
          <p>
            Between sessions GICAT remembers only your editor path. Loaded
            filters, the repository you chose and the graph itself are all gone
            when it closes.
          </p>
          <p>
            <b>So:</b> export before you close, and keep the filter package file, it is the only part of the work that is reproducible.
          </p>
        </section>

        <!-- ===================== 10 ===================== -->

        <section id="nesting" v-show="active === 'nesting'">
          <h3>10.1 When nesting is not recovered</h3>
          <p>
            For a file type GICAT has a description of, nesting is recovered: a
            method hangs off its class rather than off the file. Each
            declaration is given the extent of the block that opens on its
            line, and once every filter has run, each one is moved to the
            innermost declaration whose lines enclose it.
          </p>
          <p>There are three situations where it still does not happen.</p>
          <p>
            <b>The file type is not covered yet.</b> Nothing is known about
            where blocks begin and end, so every declaration keeps the file as
            its parent and they hang off it in one flat fan. This is the case
            the <b>Extract</b> page warns about, and
            <b>Advanced Options</b> is how you fix it; see
            <b>6.9</b>.
          </p>
          <p>
            <b>Nothing matched the container.</b> A declaration can only be
            moved onto another declaration that exists. If you have a filter
            for methods but none for classes, there is no class node to attach
            to and the methods stay on the file. Load or write a filter for the
            container as well.
          </p>
          <p>
            <b>The block never closes.</b> Where a block is opened in one
            branch of the C preprocessor and closed in another, the two cannot
            balance, because nothing here follows the preprocessor. That extent
            runs to the end of the file and can take later declarations with
            it. It is rare, a few blocks in tens of thousands of lines, and it
            shows up in <b>Check against your files</b> as blocks opened but
            not closed.
          </p>
          <p>
            <b>What to do:</b> where nesting is missing, read the file node as
            "things declared in this file" rather than as a hierarchy. If you
            need the hierarchy in an edge filter instead of in the picture,
            <code>qualified</code> compares the dotted path, so
            <code>KMeans.fit</code> rather than a bare <code>fit</code> that
            matches every definition of that name.
          </p>
        </section>

        <section id="split-lines" v-show="active === 'split-lines'">
          <h3>10.2 A declaration split across lines is missed</h3>
          <p>
            Because matching is line by line, a declaration whose header runs
            over two lines may not be found. A class with a long list of base
            classes is the common case:
          </p>
          <pre><code>class DataAccess(DPAccess, StellarAccess, ImageAccess,
                 InfraredAccess, RadioAccess):</code></pre>
          <p>
            The node is lost, and so is every relation that would have been drawn
            from it; here, seven inheritance edges.
          </p>
          <p>
            <b>What to do:</b> if an important class is missing from the graph,
            check whether its declaration wraps. Patterns that do not require the
            closing bracket are more forgiving.
          </p>
        </section>

        <section id="same-names" v-show="active === 'same-names'">
          <h3>10.3 Same names cannot be told apart</h3>
          <p>
            An edge is drawn when two attributes hold the same text. Nothing
            checks whether they refer to the same thing, so a common method name
            links every definition of it to every other.
          </p>
          <p>
            A constructor such as <code>__init__</code>, defined once per class
            across a whole project, produces a dense web of edges that carries no
            information.
          </p>
          <p>
            <b>What to do:</b> use edge filters on names that are meaningful in
            your project, not on names every class has.
          </p>
        </section>

        <section id="duplicates" v-show="active === 'duplicates'">
          <h3>10.4 Two identical declarations in one file collapse</h3>
          <p>
            A node is identified by its file path plus the text that was
            captured. Two declarations in one file that capture the same text
            therefore produce the same identity, and the second one is dropped.
          </p>
          <p>
            Two classes in one file that both define <code>fit</code> will show
            one node, not two. Nothing in the interface reports this.
          </p>
          <p>
            <b>What to do:</b> if a count looks low, open the file. Capturing
            something that differs between the two; the class name as well
            as the method name; keeps them apart.
          </p>
        </section>

        <section id="code-in-text" v-show="active === 'code-in-text'">
          <h3>10.5 When code inside text can still match</h3>
          <p>
            For a file type GICAT has a description of, comments and quoted
            text are blanked out before any filter runs. This is done character
            by character, following the language's own markers and its escape
            character, so a declaration written inside a comment, a string or a
            Python docstring is not found. The lines keep their numbering; only
            their contents go.
          </p>
          <p>
            <b>Where it still happens.</b> A file type with no description has
            nothing blanked out, so an example written in a comment is matched
            as though it were code. That is the degraded result the
            <b>Extract</b> page warns about; see <b>6.9</b>.
          </p>
          <p>
            A filter may also carry <code>exclude</code> patterns, which blank
            out whatever they match before the filter runs. These were the only
            mechanism before descriptions existed, and a few shipped filters
            still set them. They are patterns rather than a reading of the
            syntax, so they are the weaker tool of the two; there is no harm in
            leaving them in place.
          </p>
          <p>
            One filter deliberately opts out. A filter with
            <code>matchRaw</code> set reads the original text rather than the
            blanked copy, because what it looks for lives on lines that a
            comment marker would otherwise hide. The C include filter uses it.
          </p>
          <p>
            <b>What to do:</b> for a language GICAT knows, nothing. For one it
            does not, describe its comment and string markers under
            <b>Advanced Options</b> rather than writing
            <code>exclude</code> patterns by hand.
          </p>
        </section>

        <section id="pattern-quality" v-show="active === 'pattern-quality'">
          <h3>10.6 A filter is only as good as its pattern</h3>
          <p>
            A filter finds exactly what its expression describes and nothing
            else, and it never tells you what it missed. A pattern written around
            one project's house style will quietly under-report on another: a
            different naming convention, a tab instead of a space, a declaration
            without the optional part the pattern expects.
          </p>
          <p>
            This matters most when several people have written the code, because
            conventions vary between them within a single project.
          </p>
          <p>
            <b>What to do:</b> before trusting a graph, open one file you know
            well and check that what you expect to see is there. If something is
            missing, loosen the pattern; allow repeated whitespace, make
            optional parts optional, and add a case-insensitive flag for
            languages that need one.
          </p>
        </section>

        <section id="no-accuracy" v-show="active === 'no-accuracy'">
          <h3>10.7 There is no accuracy figure</h3>
          <p>
            No measured precision or recall is published for GICAT. There is no
            number to tell you what proportion of a codebase a given filter
            finds, and no comparison against a parser-based tool.
          </p>
          <p>
            This is not a claim that accuracy is poor; it is that it has
            not been measured, and the figure would in any case be different for
            every filter and every codebase.
          </p>
          <p>
            <b>What to do:</b> treat a graph as evidence to be checked, not as a
            complete inventory. For anything you intend to publish, verify the
            specific claim against the source.
          </p>
        </section>

        <!-- ===================== 11 ===================== -->

        <section id="troubleshooting" v-show="active === 'troubleshooting'">
          <h3>11.1 When something does not work</h3>
          <table>
            <thead>
              <tr>
                <th>Problem</th>
                <th>Cause and fix</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>A node will not move</td>
                <td>It is pinned from an earlier drag. Alt+click it.</td>
              </tr>
              <tr>
                <td>Double-clicking a file does nothing</td>
                <td>
                  No editor set. See
                  <a @click.prevent="goTo('editor')">Tell it which editor you use</a>.
                </td>
              </tr>
              <tr>
                <td>The graph shows only folders and files</td>
                <td>
                  No filter was loaded before starting. Load one on the Filter
                  page and start again.
                </td>
              </tr>
              <tr>
                <td>A filter finds nothing</td>
                <td>
                  Either no file carries its <code>extension</code>, or the
                  expression matches nothing in those files. Check the extension
                  first, then test the expression on one real line.
                </td>
              </tr>
              <tr>
                <td>A filter package will not load</td>
                <td>
                  Malformed JSON fails without a message. Check the file opens in
                  a JSON editor.
                </td>
              </tr>
              <tr>
                <td>Fewer nodes than expected</td>
                <td>
                  Declarations may be wrapping across lines, or collapsing as
                  duplicates. See <a @click.prevent="goTo('split-lines')">Part 10</a>.
                </td>
              </tr>
              <tr>
                <td>The app will not start on Linux</td>
                <td>Launch with <code>--no-sandbox</code>. See <a @click.prevent="goTo('install')">Install</a>.</td>
              </tr>
              <tr>
                <td>A very large graph is slow</td>
                <td>
                  Analyse a subfolder, or hide the filters you are not reading.
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <!-- ===================== 12 ===================== -->

        <section id="controls" v-show="active === 'controls'">
          <h3>12.1 Mouse and keyboard</h3>
          <p>
            GICAT has no keyboard shortcuts. Alt is used only as a modifier while
            clicking.
          </p>
          <table>
            <thead>
              <tr>
                <th>Action</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Drag background</td>
                <td>Pan the view</td>
              </tr>
              <tr>
                <td>Scroll wheel</td>
                <td>Zoom</td>
              </tr>
              <tr>
                <td>Click node</td>
                <td>Select or deselect</td>
              </tr>
              <tr>
                <td>Click line</td>
                <td>Highlight or release that connection</td>
              </tr>
              <tr>
                <td>Click background</td>
                <td>Clear all selection</td>
              </tr>
              <tr>
                <td>Drag node</td>
                <td>Move it, and pin it where dropped</td>
              </tr>
              <tr>
                <td><b>Alt+click node</b></td>
                <td>Release the pin</td>
              </tr>
              <tr>
                <td>Double-click file</td>
                <td>Open in your editor</td>
              </tr>
              <tr>
                <td>Double-click folder</td>
                <td>Collapse or expand it</td>
              </tr>
              <tr>
                <td>Hover</td>
                <td>Show the full name</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section id="where-things-live" v-show="active === 'where-things-live'">
          <h3>12.2 Where things live</h3>
          <table>
            <thead>
              <tr>
                <th>Thing</th>
                <th>Where</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Your code</td>
                <td>Read from the folder you choose, and nowhere else</td>
              </tr>
              <tr>
                <td>Filter packages</td>
                <td>
                  Ordinary <code>.json</code> files, wherever you keep them
                </td>
              </tr>
              <tr>
                <td>Your editor path</td>
                <td>
                  Stored by the application; the only setting kept between
                  sessions
                </td>
              </tr>
              <tr>
                <td>The graph</td>
                <td>Held in memory only, and lost when the window closes</td>
              </tr>
              <tr>
                <td>Exports</td>
                <td>Wherever your browser or system puts downloads</td>
              </tr>
            </tbody>
          </table>
          <p>
            GICAT does not send anything anywhere. It makes no network requests
            of any kind and works with the network switched off. Nothing about
            your code leaves the machine.
          </p>
        </section>

        <section id="words" v-show="active === 'words'">
          <h3>12.3 Words used here</h3>
          <table>
            <thead>
              <tr>
                <th>Term</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Node</td>
                <td>
                  A box in the graph: a folder, a file, or something a filter
                  found
                </td>
              </tr>
              <tr>
                <td>Edge</td>
                <td>A line between two nodes</td>
              </tr>
              <tr>
                <td>Node filter</td>
                <td>A rule that creates nodes from matches in a file</td>
              </tr>
              <tr>
                <td>Edge filter</td>
                <td>A rule that draws lines between existing nodes</td>
              </tr>
              <tr>
                <td>Attribute</td>
                <td>A named part of a match, taken from a capture group</td>
              </tr>
              <tr>
                <td>Capture group</td>
                <td>The bracketed part of an expression whose text is kept</td>
              </tr>
              <tr>
                <td>Package</td>
                <td>Several filters stored in one file</td>
              </tr>
              <tr>
                <td>Pinned node</td>
                <td>A node fixed in place by dragging, ignored by the layout</td>
              </tr>
              <tr>
                <td>Extraction</td>
                <td>
                  The pass that reads the folder and runs the filters over it
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <section id="faq" v-show="active === 'faq'">
          <h3>12.4 Common questions</h3>

          <h4>Does GICAT send my code anywhere?</h4>
          <p>
            No. It makes no network requests at all and works offline. Every link
            in the application opens in your browser only when you click it.
          </p>

          <h4>Do I need the project to compile?</h4>
          <p>
            No. Nothing is built or executed. Code that no longer compiles, or
            that is missing its dependencies, reads exactly the same.
          </p>

          <h4>What do I get if I load no filter?</h4>
          <p>
            The folder and file tree on its own. Filters only add nodes on top of
            it; they are never required to draw something.
          </p>

          <h4>Can I load more than one package at once?</h4>
          <p>
            Yes. Loading adds to what is already there, so you can combine
            languages or structures. <b>Reset Filters</b> clears them.
          </p>

          <h4>Can I analyse a library my project imports?</h4>
          <p>
            Not in place; imports are not followed. Point GICAT at the
            library's own folder as a separate project.
          </p>

          <h4>Can I save a graph and come back to it?</h4>
          <p>
            No. Export the view as SVG before closing; see
            <a @click.prevent="goTo('not-saved')">What is not saved</a>.
          </p>

          <h4>Why did my filter find nothing?</h4>
          <p>
            Usually the <code>extension</code> does not match any file, or the
            expression is stricter than the code it is being run against. See
            <a @click.prevent="goTo('pattern-quality')">A filter is only as good as its pattern</a
            >.
          </p>

          <h4>Which languages are supported?</h4>
          <p>
            Any language at all, since filters are just patterns. The collection
            ships ready-made packages for twelve of them; for anything else,
            write a filter.
          </p>
        </section>
        </div>

        <!-- Straight on to the next section, the way a tutorial reads. -->
        <div class="pager">
          <a v-if="previous" @click.prevent="goTo(previous.id)"
            >&#8592; {{ previous.n }} {{ previous.title }}</a
          >
          <span v-else></span>
          <a v-if="following" @click.prevent="goTo(following.id)"
            >{{ following.n }} {{ following.title }} &#8594;</a
          >
        </div>
      </article>
    </div>
  </v-main>
</template>

<script>
import pack from "../../package.json";

// Enough to download the application and get a graph on screen. Everything in
// it appears again, in full, in the guide below.
const QUICK_START = [
  { n: "", id: "q-install", title: "Get it running" },
  { n: "", id: "q-filter", title: "Load a filter" },
  { n: "", id: "q-draw", title: "Draw a graph" },
  { n: "", id: "q-read", title: "Read what you see" },
  { n: "", id: "q-out", title: "Get something out" },
];

const PARTS = [
  {
    title: "1 \u00b7 Before you start",
    sections: [
      { n: "1.1", id: "what-gicat-does", title: "What GICAT does" },
      { n: "1.2", id: "what-it-wont-do", title: "What it will not do" },
      { n: "1.3", id: "what-you-need", title: "What you need" },
    ],
  },
  {
    title: "2 \u00b7 Getting it running",
    sections: [
      { n: "2.1", id: "install", title: "Install" },
      { n: "2.2", id: "version", title: "Check your version" },
      { n: "2.3", id: "editor", title: "Tell it which editor you use" },
    ],
  },
  {
    title: "3 \u00b7 Your first graph",
    sections: [
      { n: "3.1", id: "draw-it", title: "Draw it" },
      {
        n: "3.2",
        id: "what-is-read",
        title: "What gets read, and what gets skipped",
      },
      { n: "3.3", id: "size-warning", title: "If it warns you before drawing" },
      { n: "3.4", id: "reading", title: "Reading the picture" },
    ],
  },
  {
    title: "4 \u00b7 Working with the graph",
    sections: [
      { n: "4.1", id: "moving", title: "Moving around" },
      { n: "4.2", id: "selecting", title: "Selecting" },
      { n: "4.3", id: "arranging", title: "Arranging it by hand" },
      { n: "4.4", id: "stopping", title: "Stopping the motion" },
      { n: "4.5", id: "spreading", title: "Changing how it spreads out" },
      {
        n: "4.6",
        id: "collapsing",
        title: "Collapsing what you are not looking at",
      },
      { n: "4.7", id: "back-to-code", title: "Getting back to the code" },
    ],
  },
  {
    title: "5 \u00b7 Filters",
    sections: [
      { n: "5.1", id: "what-is-filter", title: "What a filter is" },
      { n: "5.2", id: "ready-made", title: "Using the ready-made ones" },
      { n: "5.3", id: "switching", title: "Switching them on and off" },
    ],
  },
  {
    title: "6 \u00b7 Making your own filter",
    sections: [
      { n: "6.1", id: "when-you-need-one", title: "When you need one" },
      { n: "6.2", id: "start-package", title: "Start a package" },
      { n: "6.3", id: "build-pattern", title: "Build the pattern" },
      { n: "6.4", id: "name-captures", title: "Name what you captured" },
      { n: "6.5", id: "finish-node-filter", title: "Finish the node filter" },
      { n: "6.6", id: "add-edge-filter", title: "Add an edge filter" },
      { n: "6.7", id: "edit-clear-export", title: "Edit, clear and export" },
      { n: "6.8", id: "by-hand", title: "Writing or fixing one by hand" },
      {
        n: "6.9",
        id: "declare-language",
        title: "Adding a language that is not covered yet",
      },
    ],
  },
  {
    title: "7 \u00b7 Notebooks",
    sections: [{ n: "7.1", id: "jupyter", title: "Jupyter" }],
  },
  {
    title: "8 \u00b7 Finding things in a large graph",
    sections: [
      { n: "8.1", id: "side-drawer", title: "The side drawer" },
      { n: "8.2", id: "scaling", title: "A way of working that scales" },
    ],
  },
  {
    title: "9 \u00b7 Taking it away with you",
    sections: [
      { n: "9.1", id: "export-picture", title: "Export the picture" },
      { n: "9.2", id: "not-saved", title: "What is not saved" },
    ],
  },
  {
    title: "10 \u00b7 Known limits, and what to do",
    sections: [
      { n: "10.1", id: "nesting", title: "When nesting is not recovered" },
      {
        n: "10.2",
        id: "split-lines",
        title: "A declaration split across lines is missed",
      },
      { n: "10.3", id: "same-names", title: "Same names cannot be told apart" },
      {
        n: "10.4",
        id: "duplicates",
        title: "Two identical declarations in one file collapse",
      },
      {
        n: "10.5",
        id: "code-in-text",
        title: "When code inside text can still match",
      },
      {
        n: "10.6",
        id: "pattern-quality",
        title: "A filter is only as good as its pattern",
      },
      { n: "10.7", id: "no-accuracy", title: "There is no accuracy figure" },
    ],
  },
  {
    title: "11 \u00b7 When something does not work",
    sections: [
      {
        n: "11.1",
        id: "troubleshooting",
        title: "When something does not work",
      },
    ],
  },
  {
    title: "12 \u00b7 Reference",
    sections: [
      { n: "12.1", id: "controls", title: "Mouse and keyboard" },
      { n: "12.2", id: "where-things-live", title: "Where things live" },
      { n: "12.3", id: "words", title: "Words used here" },
      { n: "12.4", id: "faq", title: "Common questions" },
    ],
  },
];

// Printed verbatim in the reference section. Kept here rather than in the
// template so its backslashes and quotes are not read as Vue syntax.
const NODE_FILTER_EXAMPLE = [
  "{",
  '  "name": "Class Node Filter",',
  '  "regex": "/^\\s*class\\s+([A-Za-z_]\\w*)\\s*(?:\\(([^)]*)\\))?\\s*:/gm",',
  '  "id": "classFilterPython",',
  '  "spec": "node",',
  '  "extension": ".py",',
  '  "exclude": ["/\\"\\"\\"[\\s\\S]*?\\"\\"\\"/gm", "/#.*$/gm"],',
  '  "attributes": { "className": [1], "extends": [2] },',
  '  "style": { "color": "#6461F9" },',
  '  "label": "Class",',
  '  "labelAttribute": "className"',
  "}",
].join("\n");

// GICAT's own built-in C and Python descriptions, as reference examples for
// the "language" block. Kept in sync with helper/languages.js by hand.
const C_LANGUAGE = {
  extension: ".c",
  nesting: "brace",
  blockOpen: "{",
  blockClose: "}",
  line: ["//"],
  block: [{ open: "/*", close: "*/" }],
  strings: [
    { open: '"', close: '"', escape: "\\", multiline: false },
    { open: "'", close: "'", escape: "\\", multiline: false },
  ],
};
const PYTHON_LANGUAGE = {
  extension: ".py",
  nesting: "indent",
  line: ["#"],
  block: [],
  strings: [
    { open: '"""', close: '"""', escape: "\\", multiline: true },
    { open: "'''", close: "'''", escape: "\\", multiline: true },
    { open: '"', close: '"', escape: "\\", multiline: false },
    { open: "'", close: "'", escape: "\\", multiline: false },
  ],
};
const LANGUAGE_PACKAGE_SKELETON = [
  "{",
  '  "packageName": "My Language Package",',
  '  "language": { ... },',
  '  "nodeFilterList": [ ... ],',
  '  "edgeFilterList": [ ... ]',
  "}",
].join("\n");

export default {
  name: "GuideView",
  components: {},
  data() {
    return {
      // One track is shown at a time, so the short path is not followed by the
      // long one on the same page. Quick start is what opens first.
      activeTrack: "quick",
      tracks: [
        { id: "quick", title: "Quick start", sections: QUICK_START },
        {
          id: "full",
          title: "Full guide",
          parts: PARTS.map((part) => ({ ...part, open: true })),
        },
      ],
      active: QUICK_START[0].id,
      navHidden: false,
      version: pack.version,
      nodeFilterExample: NODE_FILTER_EXAMPLE,
      languagePackageSkeleton: LANGUAGE_PACKAGE_SKELETON,
      languageExampleC: JSON.stringify(C_LANGUAGE, null, 2),
      languageExamplePython: JSON.stringify(PYTHON_LANGUAGE, null, 2),
    };
  },
  computed: {
    /** Every section of the track on screen, in reading order. */
    ordered() {
      const track = this.tracks.find((t) => t.id === this.activeTrack);
      if (!track) return [];
      return (
        track.sections || track.parts.flatMap((part) => part.sections)
      );
    },

    /** The part holding the open section, for the breadcrumb. */
    currentPart() {
      const track = this.tracks.find((t) => t.id === this.activeTrack);
      if (!track) return "";
      if (track.sections) return track.title;
      const part = (track.parts || []).find((p) =>
        p.sections.some((s) => s.id === this.active)
      );
      return part ? part.title : track.title;
    },

    currentTitle() {
      const section = this.ordered.find((s) => s.id === this.active);
      if (!section) return "";
      return section.n ? section.n + " " + section.title : section.title;
    },

    previous() {
      const at = this.ordered.findIndex((s) => s.id === this.active);
      return at > 0 ? this.ordered[at - 1] : null;
    },

    following() {
      const at = this.ordered.findIndex((s) => s.id === this.active);
      return at >= 0 && at < this.ordered.length - 1
        ? this.ordered[at + 1]
        : null;
    },
  },
  methods: {
    /**
     * Scrolls to a section and marks its entry current.
     * @param {string} id The section's element id.
     */
    goTo(id) {
      // A link may point into the track that is not on screen, so follow it
      // there before opening the section.
      const holder = this.tracks.find((track) =>
        (track.sections || [])
          .concat((track.parts || []).flatMap((part) => part.sections))
          .some((section) => section.id === id)
      );
      if (holder && holder.id !== this.activeTrack) this.activeTrack = holder.id;
      this.active = id;
      this.revealSection();
    },

    /** Scrolls the chosen section, not the page header, to the top. */
    revealSection() {
      this.$nextTick(() => {
        const article = this.$el.querySelector(".content");
        if (article) article.scrollIntoView({ block: "start" });
        else window.scrollTo(0, 0);
      });
    },

    /**
     * Switches between the short path and the full guide.
     *
     * Only one is on the page at a time, so the observer has to be built again
     * against whichever sections are now showing; it cannot see hidden ones.
     * @param {string} id Either "quick" or "full".
     */
    showTrack(id) {
      if (this.activeTrack === id) return;
      this.activeTrack = id;
      const track = this.tracks.find((t) => t.id === id);
      const first = track.sections || track.parts[0].sections;
      this.active = first[0].id;
      this.revealSection();
    },


    openNewWindow() {
      window.open(
        "https://www.css-lab.rwth-aachen.de/tools/gicat/guide",
        "_blank",
        "noopener, noreferrer"
      );
    },
  },
  beforeRouteLeave(to, from, next) {
    // Save scroll position before leaving
    sessionStorage.setItem("guideScrollY", window.scrollY);
    next();
  },
  beforeRouteEnter(to, from, next) {
    next((vm) => {
      // Restore scroll position after entering
      const scrollY = sessionStorage.getItem("guideScrollY");
      if (scrollY !== null) {
        window.scrollTo(0, parseInt(scrollY, 10));
      }
    });
  },
};
</script>

<style scoped>
/* Fills the window like every other page; nothing is boxed to a fixed width,
   so a wide monitor gets wider text rather than wider margins. */
.guide {
  display: flex;
  align-items: flex-start;
  gap: 40px;
  padding: 0 32px 80px;
}

/* ---------- contents ---------- */
.toc {
  position: sticky;
  top: 16px;
  width: 250px;
  flex: none;
  max-height: calc(100vh - 32px);
  overflow-y: auto;
  padding-top: 24px;
  text-align: left;
}

.toc-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  border-bottom: 1px solid rgba(0, 0, 0, 0.25);
  padding-bottom: 6px;
  margin-bottom: 10px;
  font-weight: bold;
  color: #073b44;
}

.toc-head button,
.toc-track,
.toc-group {
  background: none;
  border: none;
  padding: 0;
  font-family: inherit;
  cursor: pointer;
  top: 0;
}

.toc-head button {
  font-size: 12px;
  color: #00549f;
}

.toc-track {
  display: block;
  width: 100%;
  text-align: left;
  font-size: 14px;
  font-weight: bold;
  color: rgba(0, 0, 0, 0.55);
  margin: 14px 0 6px;
}

.toc-track.current {
  color: #073b44;
}

.toc-group {
  display: block;
  width: 100%;
  text-align: left;
  font-size: 13px;
  color: #073b44;
  margin: 12px 0 4px;
  padding-left: 12px;
}

/* Parts and their sections sit in from the track holding them. */
.toc-track + div ul {
  padding-left: 24px;
}

.arrow {
  display: inline-block;
  width: 12px;
  font-size: 10px;
  transition: transform 0.15s;
}

.arrow.open {
  transform: rotate(90deg);
}

.toc ul {
  list-style: none;
  padding: 0 0 0 12px;
  margin: 0;
}

/* Set like the contents page of a book: numbers in their own column so the
   titles line up, and nothing underlined until the reader reaches for it. */
.toc a {
  display: flex;
  font-size: 13px;
  color: rgba(0, 0, 0, 0.78);
  text-decoration: none;
  padding: 3px 6px;
  line-height: 1.4;
}

.toc a:hover {
  color: #00549f;
  text-decoration: underline;
}

.toc a.active {
  color: #00549f;
  font-weight: bold;
}

.toc a .n {
  flex: none;
  width: 2.6em;
  color: rgba(0, 0, 0, 0.45);
}

.toc a.active .n {
  color: #00549f;
}

/* ---------- the guide itself ---------- */
.content {
  min-width: 0;
  flex: 1;
  padding-top: 24px;
  /* Clear the fixed app bar when scrolled into view. */
  scroll-margin-top: 80px;
}

/* Breadcrumb: which part this section belongs to, then the section. */
.crumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: rgba(0, 0, 0, 0.6);
  border-bottom: 1px solid rgba(0, 0, 0, 0.12);
  padding-bottom: 10px;
  margin-bottom: 8px;
  text-align: left;
}

.crumb .sep {
  color: rgba(0, 0, 0, 0.3);
}

.crumb .here {
  color: #073b44;
  font-weight: bold;
}

.crumb #browserButton {
  margin-left: auto;
}

/* Straight on to the next section. */
.pager {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  border-top: 1px solid rgba(0, 0, 0, 0.12);
  margin-top: 36px;
  padding-top: 14px;
}

.pager a {
  font-size: 13px;
  color: #00549f;
  cursor: pointer;
}

.pager a:hover {
  text-decoration: underline;
}

.intro {
  text-align: center;
  margin-bottom: 20px;
}

.lead {
  text-align: left;
  margin-bottom: 18px;
}

#browserButton {
  margin-bottom: 20px;
}

.partline {
  text-align: left;
  font-size: 15px;
  font-weight: bold;
  letter-spacing: 1px;
  color: #073b44;
  border-bottom: 1px solid #00549f;
  padding-bottom: 6px;
  margin: 46px 0 18px;
}

section {
  scroll-margin-top: 16px;
  margin-bottom: 26px;
}

h3 {
  font-size: 25px;
  margin: 28px 0 10px;
}

h4 {
  font-size: 17px;
  text-align: left;
  margin: 22px 0 6px;
  color: #073b44;
  letter-spacing: 1.5px;
  font-weight: lighter;
}

p,
ul,
ol.steps {
  text-align: left;
}

p {
  margin-bottom: 11px;
}

ul,
ol.steps {
  margin-bottom: 13px;
  padding-left: 22px;
}

li {
  margin-bottom: 5px;
}

a {
  color: #00549f;
}

/* The bold lead-in carries these; they need no bar or box of their own. */
.note {
  background: #f3f3f3;
  padding: 10px 14px;
}

code {
  font-family: "Courier New", Courier, monospace;
  font-size: 13.5px;
  background: #f3f3f3;
  border-radius: 3px;
  padding: 1px 5px;
}

pre {
  background: #f3f3f3;
  border: 1px solid rgba(0, 0, 0, 0.12);
  border-radius: 4px;
  padding: 13px 16px;
  overflow-x: auto;
  text-align: left;
  margin-bottom: 14px;
}

pre code {
  background: none;
  padding: 0;
  font-size: 13px;
  line-height: 1.55;
}

table {
  border-collapse: collapse;
  width: 100%;
  font-size: 14px;
  margin-bottom: 16px;
}

th,
td {
  padding: 9px 13px;
  text-align: left;
  border-bottom: 1px solid rgba(0, 0, 0, 0.12);
  vertical-align: top;
}

th {
  font-size: 12px;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: #073b44;
  font-weight: normal;
  background: #f3f3f3;
}

figure {
  margin: 30px auto;
  text-align: center;
  max-width: 820px;
}

figure img {
  width: 100%;
  height: auto;
}

video {
  width: 100%;
  box-shadow: 2px 2px 5px 5px;
  margin-top: 10px;
}

figcaption {
  font-size: 0.8em;
  font-weight: 600;
  color: #333;
  margin-top: 1.4em;
}

.figures-row {
  display: flex;
  justify-content: center;
  align-items: flex-end;
  gap: 4em;
  margin-bottom: 2em;
  margin-top: 4em;
}

.figures-row figure {
  width: 320px;
  margin: 0;
  text-align: center;
  display: flex;
  flex-direction: column;
}

.figures-row img {
  width: 100%;
  height: auto;
  max-height: 380px;
  object-fit: contain;
}

/* ---------- narrow windows ---------- */
@media (max-width: 900px) {
  .guide {
    flex-direction: column;
  }

  .toc {
    position: static;
    width: 100%;
    max-height: none;
  }

  .figures-row {
    flex-direction: column;
    align-items: center;
    gap: 2em;
  }
}
</style>
