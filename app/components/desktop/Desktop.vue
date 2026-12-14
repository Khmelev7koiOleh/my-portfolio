<script setup lang="ts">
import { ref } from "vue";
import type { DesktopItem } from "~/types/desktop.ts";
import HeaderMenuBar from "./HeaderMenuBar.vue";
import FooterMenuBar from "./FooterMenuBar.vue";
import CvApp from "../applications/CvApp.vue";
import ProjectsApp from "../applications/ProjectsApp.vue";
import PhotoApp from "../applications/PhotoApp.vue";
import ContactApp from "../applications/ContactApp.vue";
import TrashApp from "../applications/TrashApp.vue";
import Chess from "../Chess.vue";

import { TheChessboard } from "vue3-chessboard";
import "vue3-chessboard/style.css";
import WeatherWidget from "../widgets/WeatherWidget.vue";

import { useBreakpoints } from "@vueuse/core";

const breakpoints = useBreakpoints({ mobile: 768 }, { ssrWidth: 1024 });

const isMobile = breakpoints.smaller("mobile");

import { storeToRefs } from "pinia";
import { useDesktopItemsStore } from "~/stores/desktopItems";
import { applications } from "~/config/applications";
const itemsStore = useDesktopItemsStore();

const {
  visibleItems,
  deletedItems,
  trashCount,
  maximizeWindow,
  activeWindow,
  selectedId,
  workspaceRef,
} = storeToRefs(itemsStore);

const { moveItem, moveToTrash, editName, restoreItem, openItem, appId } =
  itemsStore;
const {
  formattedDate,
  date,
  currentTime,
  currentDay,
  currentWeekday,
  currentMonth,
} = useDate();

const activeComponent = computed(() => {
  if (activeWindow.value == null) return;
  else return applications[activeWindow.value];
});
function selectItem(id: string) {
  selectedId.value = id;
}

const closeWindow = () => {
  activeWindow.value = null;
  maximizeWindow.value = false;
};
function deleteItem(id: string) {
  itemsStore.moveToTrash(id);

  if (activeWindow.value === id) {
    closeWindow();
  }

  if (selectedId.value === id) {
    selectedId.value = null;
  }
}

const mounted = ref(false);
onMounted(() => {
  setTimeout(() => {
    mounted.value = true;
  }, 1);
});
</script>

<template>
  <main class="desktop" :class="mounted ? 'desktop--mounted' : ''">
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
          v-for="item in visibleItems"
          :key="item.id"
          :item="item"
          :selected="selectedId === item.id"
          :workspace-ref="workspaceRef"
          :is-mobile="isMobile"
          @select="selectItem"
          @open="openItem"
          @move="moveItem"
          @move-to-trash="deleteItem"
          @rename="editName"
        />
      </div>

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
          :maximized="isMobile ? maximizeWindow : false"
        />
      </DesktopWindow>
      <FooterMenuBar class="footer" />
    </section>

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
  opacity: 0.1;
  transition: opacity 1s ease-in;
  &--mounted {
    opacity: 1;
  }

  &__time {
    display: flex;
    justify-content: center;
    color: white;
    font-family: "Courier New", Courier, monospace;
    font-size: 70px;

    @media (max-width: 767px) {
      margin-block: 20px;
    }
  }
  &__icons {
    position: static;
  }

  @media (max-width: 767px) {
    &__icons {
      width: 100%;

      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));

      gap: 10px 8px;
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

.footer {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
}
</style>
