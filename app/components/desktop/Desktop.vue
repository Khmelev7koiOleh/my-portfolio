<script setup lang="ts">
import { ref } from "vue";
import type { DesktopItem } from "~/types/desktop.ts";
import HeaderMenuBar from "./HeaderMenuBar.vue";
import FooterMenuBar from "./FooterMenuBar.vue";
import CvApp from "../applications/CvApp.vue";
import ProjectsApp from "../applications/ProjectsApp.vue";
import AboutApp from "../applications/AboutApp.vue";
import ContactApp from "../applications/ContactApp.vue";
import Chess from "../Chess.vue";

import { TheChessboard } from "vue3-chessboard";
import "vue3-chessboard/style.css";
import WeatherWidget from "../widgets/WeatherWidget.vue";

import { useBreakpoints } from "@vueuse/core";

const breakpoints = useBreakpoints({ mobile: 768 }, { ssrWidth: 1024 });

const isMobile = breakpoints.smaller("mobile");
const {
  formattedDate,
  date,
  currentTime,
  currentDay,
  currentWeek,
  currentMonth,
} = useDate();
const getTime = computed(() => {
  return currentTime.value;
});
const items = ref<DesktopItem[]>([
  {
    id: "projects",
    name: "Projects",
    type: "folder",
    position: { x: 32, y: 35 },
  },
  {
    id: "cv",
    name: "Lebenslauf.pdf",
    type: "file",
    position: { x: 32, y: 150 },
  },
  {
    id: "about",
    name: "About Me",
    type: "user",
    position: { x: 32, y: 265 },
  },
  {
    id: "contact",
    name: "Contact",
    type: "mail",
    position: { x: 32, y: 380 },
  },

  {
    id: "chess",
    name: "Chess",
    type: "chess",
    position: { x: 152, y: 35 },
  },
]);
const workspaceRef = ref<HTMLElement | null>(null);
const selectedId = ref<string | null>(null);
const activeItem = ref<string | null>(null);

const applications = {
  cv: CvApp,
  projects: ProjectsApp,
  about: AboutApp,
  contact: ContactApp,
  chess: Chess,
};
type AppId = keyof typeof applications;
const activeWindow = ref<AppId | null>(null);
const maximizeWindow = ref(false);
const activeComponent = computed(() => {
  if (activeWindow.value == null) return;
  else return applications[activeWindow.value];
});
function selectItem(id: string) {
  selectedId.value = id;
}

function isAppId(id: string): id is AppId {
  return Object.prototype.hasOwnProperty.call(applications, id);
}

function openItem(id: string) {
  if (!isAppId(id)) return;

  if (activeWindow.value === id) {
    activeWindow.value = null;
  } else {
    activeWindow.value = id;
  }

  maximizeWindow.value = false;
}
function moveItem(id: string, x: number, y: number) {
  const item = items.value.find((item) => item.id === id);

  if (!item) return;

  item.position = { x, y };
}
</script>

<template>
  <main class="desktop">
    <HeaderMenuBar v-if="!isMobile" />

    <div v-if="isMobile" class="desktop__time">{{ currentTime }}</div>
    <WeatherWidget city="Minden" class="desktop__widgets" />
    <section
      ref="workspaceRef"
      class="desktop__workspace"
      @click.self="selectedId = null"
    >
      <div class="desktop__icons">
        <DesktopIcon
          v-for="item in items"
          :key="item.id"
          :item="item"
          :selected="selectedId === item.id"
          :workspace-ref="workspaceRef"
          :is-mobile="isMobile"
          @select="selectItem"
          @open="openItem"
          @move="moveItem"
        />
      </div>
      <!-- <div class="chess-app">
        <Chess />
      </div> -->

      <!-- <div class="chess-app" data-no-drag>
        <ClientOnly>
          <TheChessboard />
        </ClientOnly>
      </div> -->

      <DesktopWindow
        v-if="activeWindow"
        :title="activeWindow"
        @close="((activeWindow = null), (maximizeWindow = false))"
        @maximize="maximizeWindow = !maximizeWindow"
      >
        <component
          class="desktop__component"
          v-if="activeComponent"
          :is="activeComponent"
          :maximized="maximizeWindow"
        />
      </DesktopWindow>
    </section>

    <FooterMenuBar />
    <Dock />
  </main>
</template>

<style scoped lang="scss">
.chess-app {
  width: 100%;
  height: 100%;
  padding: 20px;
  overflow: auto;
  z-index: 10000;
}
.desktop {
  position: relative;
  display: flex;
  flex-direction: column;

  width: 100%;
  height: 100dvh;
  overflow: hidden;

  background-image: url("/background.jpeg");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;

  &__time {
    display: flex;
    justify-content: center;
    color: white;
    font-family: "Courier New", Courier, monospace;
    font-size: 50px;
    margin-top: 10px;
  }
  &__icons {
    position: static;
  }

  @media (max-width: 767px) {
    &__icons {
      width: 100%;

      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px 8px;

      padding: 10px 10px;
    }
  }

  &__workspace {
    position: relative;
    flex: 1;
    min-height: 0;
  }
  &__widgets {
    @media (min-width: 767px) {
      position: absolute;
      top: 80px;
      right: 24px;
    }
    width: 280px;
    display: flex;
    flex-direction: column;
    gap: 16px;

    z-index: 2;

    @media (max-width: 767px) {
      display: flex;
      justify-self: start;
      align-self: center;
      margin-block: 10px;
    }
  }
}
</style>
