<script setup lang="ts">
import { ref, computed, watch, nextTick, useTemplateRef } from "vue";
import { useDraggable } from "@vueuse/core";
import {
  Folder,
  FileText,
  UserRound,
  Mail,
  ChessKnight,
  Trash2,
  ExternalLink,
  Edit3,
} from "lucide-vue-next";

import type { DesktopItem } from "~/types/desktop";
import { useDesktopItemsStore } from "~/stores/desktopItems";

const itemsStore = useDesktopItemsStore();

const { visibleItems, deletedItems, trashCount, trashHovered } =
  storeToRefs(itemsStore);

const { moveItem, moveToTrash, editName, restoreItem, setTrashHovered } =
  itemsStore;

const props = defineProps<{
  item: DesktopItem;
  selected: boolean;
  workspaceRef: HTMLElement | null;
  isMobile: boolean;
  unPositioned?: boolean;
}>();

const emit = defineEmits<{
  select: [id: string];
  open: [id: string];
  move: [id: string, x: number, y: number];
  "move-to-trash": [id: string];
  rename: [id: string, newName: string];
}>();

//trash bin
const isOverTrash = ref(false);
function checkTrashCollision(event: PointerEvent): boolean {
  const trash = document.querySelector<HTMLElement>("[data-trash-dropzone]");

  if (!trash) return false;

  const rect = trash.getBoundingClientRect();

  return (
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom
  );
}
//input
const isRenaming = ref(false);
const editedName = ref(props.item.name);
const inputRef = useTemplateRef<HTMLInputElement>("renameInput");

function startRename() {
  editedName.value = props.item.name;
  isRenaming.value = true;
}

watch(isRenaming, async (editing) => {
  if (!editing) return;

  await nextTick();

  const input = inputRef.value;
  if (!input) return;

  input.focus();

  // Select filename without extension
  const name = editedName.value;
  const lastDot = name.lastIndexOf(".");

  if (lastDot > 0) {
    input.setSelectionRange(0, lastDot);
  } else {
    input.select();
  }
});

function saveRename() {
  if (!isRenaming.value) return;

  const newName = editedName.value.trim();

  if (newName && newName !== props.item.name) {
    emit("rename", props.item.id, newName);
  }

  isRenaming.value = false;
  console.log(props.item.name);
}

function cancelRename() {
  editedName.value = props.item.name;
  isRenaming.value = false;
}

//icon
const iconRef = ref<HTMLElement | null>(null);
const onMenuOpen = ref(false);
const icons = {
  folder: "/icons/folder.png",
  file: "/icons/cv.pdf.png",
  user: "/icons/gallery.png",
  mail: Mail,
  chess: "/icons/chess.png",
};

const iconComponent = computed(() => icons[props.item.type]);

const isImage = computed(() => typeof iconComponent.value === "string");
let dragStart = { x: 0, y: 0 };
let moved = false;
const { x, y, style, isDragging } = useDraggable(iconRef, {
  initialValue: props.item.position,
  containerElement: () => props.workspaceRef,
  disabled: computed(() => props.isMobile),
  preventDefault: true,

  onStart(position) {
    dragStart = { ...position };
    moved = false;
    emit("select", props.item.id);
  },

  onMove(position, event) {
    itemsStore.setTrashHovered(checkTrashCollision(event));
  },

  onEnd(position, event) {
    const overTrash = checkTrashCollision(event);

    itemsStore.setTrashHovered(false);

    if (overTrash) {
      emit("move-to-trash", props.item.id);
      return;
    }

    emit("move", props.item.id, position.x, position.y);
  },
});

function handleOpen() {
  if (moved || isDragging.value) return;

  emit("open", props.item.id);
}
function handleClick() {
  if (longPressTriggered.value) {
    longPressTriggered.value = false;
    return;
  }

  if (onMenuOpen.value || isRenaming.value) return;

  if (props.isMobile) {
    emit("open", props.item.id);
  } else {
    emit("select", props.item.id);
  }
}

function handleDoubleClick() {
  if (!props.isMobile) {
    handleOpen();
  }
}

const longPressTriggered = ref(false);

function handleContextMenu(event: MouseEvent | PointerEvent) {
  event.preventDefault();

  emit("select", props.item.id);
  onMenuOpen.value = true;
}

onLongPress(
  iconRef,
  (event) => {
    if (!props.isMobile || isDragging.value || isRenaming.value) return;

    longPressTriggered.value = true;
    handleContextMenu(event);
  },
  {
    delay: 500,
    distanceThreshold: 10,
  },
);

watch(
  () => props.selected,
  (newValue) => {
    if (!newValue) {
      onMenuOpen.value = false;
    }
  },
);
</script>

<template>
  <button
    ref="iconRef"
    type="button"
    class="desktop-icon"
    :class="{
      'desktop-icon--selected': selected,
      'desktop-icon--dragging': isDragging,
      'desktop-icon--unpositioned': unPositioned,
    }"
    :aria-label="item.name"
    :style="isMobile || unPositioned ? undefined : style"
    @click="handleClick"
    @dblclick="handleDoubleClick"
    @contextmenu="handleContextMenu($event)"
  >
    <span class="desktop-icon__image">
      <img
        v-if="isImage"
        :src="iconComponent as string"
        :alt="item.name"
        class="desktop-icon__custom-image"
        draggable="false"
        width="60"
      />

      <component :is="iconComponent" v-else :size="48" :stroke-width="1.5" />
    </span>

    <span class="desktop-icon__name">
      <input
        v-if="isRenaming"
        ref="renameInput"
        v-model="editedName"
        type="text"
        class="desktop-icon__input"
        @keydown.enter.prevent="saveRename"
        @keydown.esc.prevent="cancelRename"
        @blur="saveRename"
        @dblclick.stop
        @pointerdown.stop
      />

      <span v-else>
        {{ item.name }}
      </span>
    </span>

    <div v-if="onMenuOpen" class="desktop-icon__menu">
      <ul class="desktop-icon__menu-list">
        <li class="desktop-icon__menu-item" @click="emit('open', item.id)">
          <component :is="ExternalLink" :size="16"></component>
          <span> Open</span>
        </li>
        <li
          class="desktop-icon__menu-item"
          @click="emit('move-to-trash', item.id)"
        >
          <component :is="Trash2" :size="16"></component>
          <span>To Trash</span>
        </li>
        <li class="desktop-icon__menu-item" @click="startRename">
          <component :is="Edit3" :size="14"></component>
          <span> Rename</span>
        </li>
      </ul>
    </div>
  </button>
</template>

<style scoped lang="scss">
.desktop-icon {
  position: absolute;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;

  width: 80px;
  padding: 8px 4px;

  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: white;

  @media (max-width: 767px) {
    position: relative;
    width: 100%;
    min-width: 0;
    height: auto;
  }

  cursor: pointer;
  user-select: none;
  touch-action: none;
  text-shadow: 0 1px 4px rgb(0 0 0 / 50%);

  &__image {
    display: grid;
    place-items: center;
    width: 64px;
    height: 58px;
    color: #9dd8ff;
  }
  &__custom-image {
    width: 60px;
    height: 60px;
    object-fit: contain;
  }
  &__name {
    max-width: 100%;
    // padding: 3px 6px;
    border-radius: 4px;

    font-size: 12px;
    text-align: center;
    overflow-wrap: anywhere;
  }

  &__input {
    width: 100%;

    border-radius: 4px;
    background-color: rgb(36, 36, 36);
    border: none;

    color: white;
    font-size: 12px;
    text-align: center;

    &:focus {
      outline: none;
      background-color: rgb(36, 36, 36);
    }
  }
  &__menu {
    position: absolute;
    top: -100%;
    left: 0%;

    @media (min-width: 767px) {
      top: -40%;
      left: 90%;
    }
    width: 150px;
    margin-top: 4px;
    background-color: rgba(5, 4, 4, 0.413);
    border-radius: 4px;
    box-shadow: 0 2px 8px rgb(0 0 0 / 20%);
    backdrop-filter: blur(5px);
    z-index: 10;
  }
  &__menu-list {
    width: 100%;
    list-style: none;
    margin: 0;
    padding-inline: 5px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
  &__menu-item {
    padding: 8px 0px;
    width: 100%;
    display: flex;
    gap: 8px;
    font-size: 14px;
    color: #fff;

    cursor: pointer;
    transition: background 0.2s ease-in-out;
    &:hover {
      background: rgb(255 255 255 / 10%);
    }
    position: relative;

    &:not(:first-child) {
      &::before {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 1px;
        background: rgb(255 255 255 / 20%);
        display: block;
      }
    }
  }
  &--selected {
    background: rgb(255 255 255 / 14%);
    border-color: rgb(255 255 255 / 25%);

    .desktop-icon__name {
      background: #2563eb;
    }
  }

  &--dragging {
    z-index: 10;
    cursor: grabbing;
    opacity: 0.85;
  }
  &--unpositioned {
    position: static;
    width: 100%;
    min-width: 0;
    height: auto;
  }
  &:focus-visible {
    outline: 2px solid white;
    outline-offset: 2px;
  }
}
</style>
