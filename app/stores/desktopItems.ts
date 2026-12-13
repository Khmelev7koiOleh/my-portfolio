import { defineStore } from "pinia";
import { computed, ref } from "vue";
import type { DesktopItem } from "~/types/desktop";
import { applications } from "~/config/applications";
import type { AppId } from "~/config/applications";

const initialItems: DesktopItem[] = [
  {
    id: "projects",
    name: "Projects",
    type: "folder",
    position: { x: 32, y: 35 },
    deleted: false,
  },
  {
    id: "cv",
    name: "Lebenslauf.pdf",
    type: "file",
    position: { x: 32, y: 150 },
    deleted: false,
  },
  {
    id: "Photo",
    name: "Photo",
    type: "user",
    position: { x: 32, y: 265 },
    deleted: false,
  },
  {
    id: "chess",
    name: "Chess",
    type: "chess",
    position: { x: 152, y: 35 },
    deleted: false,
  },
];

// const trashInitialItems: DesktopItem[] = [];

export const useDesktopItemsStore = defineStore("desktopItems", () => {
  const items = ref<DesktopItem[]>(structuredClone(initialItems));

  const visibleItems = computed(() =>
    items.value.filter((item) => !item.deleted),
  );

  const deletedItems = computed(() =>
    items.value.filter((item) => item.deleted),
  );

  const trashCount = computed(() => deletedItems.value.length);

  const isTrashEmpty = computed(() => trashCount.value === 0);
  const trashHovered = ref(false);
  const maximizeWindow = ref(false);
  const selectedId = ref<string | null>(null);
  const workspaceRef = ref<HTMLElement | null>(null);

  function isAppId(id: string): id is AppId {
    return Object.prototype.hasOwnProperty.call(applications, id);
  }

  const activeWindow = ref<AppId | null>(null);
  function openItem(id: string) {
    console.log("openItem", id);
    if (!isAppId(id)) return;

    if (activeWindow.value === id) {
      activeWindow.value = null;
    } else {
      activeWindow.value = id;
    }

    maximizeWindow.value = false;
  }
  function setTrashHovered(value: boolean) {
    trashHovered.value = value;
  }
  function emptyTrash() {
    items.value = items.value.filter((item) => !item.deleted);
  }

  function moveToTrash(id: string) {
    const item = items.value.find((item) => item.id === id);

    if (!item || item.deleted) return;

    item.deleted = true;
  }

  function editName(id: string, newName: string) {
    const item = items.value.find((item) => item.id === id);

    if (!item || item.deleted) return;

    item.name = newName;
  }

  function restoreItem(id: string) {
    const item = items.value.find((item) => item.id === id);

    if (!item || !item.deleted) return;

    item.deleted = false;
  }

  function moveItem(id: string, x: number, y: number) {
    const item = items.value.find((item) => item.id === id);

    if (!item || item.deleted) return;

    item.position = { x, y };
  }

  function restoreAll() {
    items.value.forEach((item) => {
      item.deleted = false;
    });
  }

  return {
    items,
    visibleItems,
    deletedItems,
    trashCount,
    isTrashEmpty,
    maximizeWindow,
    activeWindow,
    applications,
    selectedId,
    workspaceRef,
    trashHovered,
    appId: isAppId,
    moveToTrash,
    restoreItem,
    moveItem,
    editName,
    restoreAll,
    emptyTrash,
    openItem,

    setTrashHovered,
  };
});
