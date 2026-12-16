<script setup lang="ts">
defineProps<{
  maximized: boolean;
}>();
import { useBreakpoints } from "@vueuse/core";

const breakpoints = useBreakpoints({ mobile: 768 }, { ssrWidth: 1024 });

const isMobile = breakpoints.smaller("mobile");
import { useDesktopItemsStore } from "~/stores/desktopItems";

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
const {
  moveItem,
  moveToTrash,
  editName,
  restoreAll,
  restoreItem,
  openItem,
  appId,
  emptyTrash,
} = itemsStore;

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
const check = ref(false);
</script>

<template>
  <div data-no-drag @click="check = !check">{{ check }}</div>
  <div class="wrapper">
    <div class="trash-app" data-no-drag>
      <button
        :disabled="deletedItems.length === 0"
        @click="emptyTrash"
        v-if="deletedItems.length > 0"
      >
        Empty
      </button>
      <button @click="restoreAll" v-if="deletedItems.length > 0">
        Restore All
      </button>
      <p v-if="deletedItems.length === 0" class="trash-app__message">
        Trash is empty
      </p>
    </div>
    <div class="trash-items" data-no-drag>
      <DesktopIcon
        v-for="item in deletedItems"
        :key="item.id"
        :item="item"
        :selected="selectedId === item.id"
        :workspace-ref="workspaceRef"
        :is-mobile="isMobile"
        :unPositioned="true"
        @select="selectItem"
        @open="openItem"
        @move="moveItem"
        @move-to-trash="deleteItem"
        @rename="editName"
      />
    </div>

    <!-- <div
      class="projects"
      data-no-drag
      v-for="item in deletedItems"
      :key="item.id"
    >
      {{ item }}
    </div> -->
  </div>
</template>

<style scoped lang="scss">
h3,
p {
  margin: 0;
  font-weight: normal;
  // font-weight: normal;
}
a {
  text-decoration: none;
  color: #000;
}
.wrapper {
  height: 100%;
  width: 100%;

  display: flex;
  flex-direction: column;

  gap: 15px;
}
.trash-items {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  flex-wrap: wrap;
  border-radius: 12px;
  overflow: hidden;

  color: #1f2937;
}
.trash-app {
  display: flex;
  justify-content: end;
  gap: 10px;
  padding: 10px;

  overflow: hidden;
  color: #1f2937;
  &__message {
    width: 100%;
    text-align: center;
    font-family: "Courier New", Courier, monospace;
  }
  // position: relative;
  // &::after {
  //   content: "";
  //   position: absolute;
  //   width: 100%;
  //   height: 1px;
  //   left: 0;
  //   bottom: 0;
  //   background-color: #000;
  // }

  button {
    background: #414347;
    color: #f5f5f7;
    padding: 5px 10px;
    border-radius: 5px;
    border: none;
    font-size: 12px;
    cursor: pointer;

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
}
</style>
