import { defineStore } from "pinia";
import { ref, computed } from "vue";

export const useUnlockStore = defineStore("unclock", () => {
  const unlock = ref(false);

  function unlockDesktop() {
    unlock.value = true;
  }

  return {
    unlock,
    unlockDesktop,
  };
});
