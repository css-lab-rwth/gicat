<template>
  <head>
    <!--<meta
      http-equiv="Content-Security-Policy"
      content="default-src 'self'; img-src 'self' data:; media-src local-video:"
    />-->
  </head>
  <v-app>
    <v-app-bar elevation="4">
      <v-toolbar>
        <v-toolbar-items class="mx-auto">
          <a
            href="https://www.css-lab.rwth-aachen.de/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              alt="TST logo"
              src="../src/assets/rwth_tst_bild_rgb.png"
              id="tst"
            />
          </a>
          <router-link to="/">
            <v-btn prepend-icon="$home"></v-btn>
          </router-link>
          <router-link to="/options">
            <v-btn>Settings</v-btn>
          </router-link>
          <router-link to="/extractor">
            <v-btn>Extractor</v-btn>
          </router-link>
          <router-link to="/filters">
            <v-btn>Filter</v-btn>
          </router-link>
          <router-link to="/license">
            <v-btn>License</v-btn>
          </router-link>
          <router-link to="/guide">
            <v-btn>Guide</v-btn>
          </router-link>
          <router-link to="/generator">
            <v-btn>Generator</v-btn>
          </router-link>
        </v-toolbar-items>
      </v-toolbar>
    </v-app-bar>
    <RouterView />
  </v-app>
</template>

<script>
export default {
  name: "GICAT",
  data() {
    return {
      appTitle: "GICAT",
      navBarItems: [
        { title: "", path: "/", icon: "$home" },
        { title: "Settings", path: "/options" },
        { title: "Extractor", path: "/extractor" },
        { title: "Filter", path: "/filters" },
        { title: "License", path: "/license" },
        { title: "Guide", path: "/guide" },
        { title: "Generator", path: "/generator" },
      ],
    };
  },
};
</script>

<style lang="scss">
#tst {
  float: left;
  display: block;
  margin-top: 8px;
}

#app {
  text-align: center;
  font-family: Arial, sans-serif;
}

button {
  top: 30%;
}

/* Scroll the nav on narrow windows so no page is cut off. */
.v-toolbar-items {
  overflow-x: auto;
  overflow-y: hidden;
  max-width: 100%;
}

h1,
h2,
h3 {
  letter-spacing: 1.5px;
  font-weight: lighter;
  text-align: center;
  color: #073b44;
}

/* Dialogs are rendered outside #app, so they do not inherit its font and fall
   back to Vuetify's. Give them the same face and the same heading treatment
   the pages use. */
.v-overlay-container {
  font-family: Arial, sans-serif;
}

.v-overlay-container .v-card-title {
  letter-spacing: 1.5px;
  font-weight: lighter;
  color: #073b44;
}

/* The global "button { top: 30% }" above shifts every positioned button down.
   Pages undo it one by one; dialogs need the same. */
.v-overlay-container .v-btn {
  top: 0;
}
</style>
