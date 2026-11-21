import { createRouter, createWebHashHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import ExtractorView from "../views/ExtractorView.vue";
import FilterView from "../views/FilterView.vue";
import GuideView from "../views/GuideView.vue";
import LicenseView from "../views/LicenseView.vue";
import Generator from "../views/GeneratorView.vue";
import OptionView from "../views/OptionView.vue";
import NetworkNewView from "../views/NetworkViewNew.vue";

const routes = [
  {
    path: "/",
    name: "home",
    component: HomeView,
  },
  {
    path: "/options",
    name: "options",
    // route level code-splitting
    // this generates a separate chunk (about.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: OptionView,
  },
  {
    path: "/extractor",
    name: "extractor",
    component: ExtractorView,
  },
  {
    path: "/extractor/networkNew",
    name: "networkNew",
    component: NetworkNewView,
  },
  {
    path: "/filters",
    name: "filters",
    component: FilterView,
  },
  {
    path: "/guide",
    name: "guide",
    component: GuideView,
  },
  {
    path: "/license",
    name: "license",
    component: LicenseView,
  },
  {
    path: "/generator",
    name: "generator",
    component: Generator,
  },
];

const router = createRouter({
  history: createWebHashHistory(process.env.BASE_URL),
  routes,
});

export default router;
