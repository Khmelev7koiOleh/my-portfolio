import { defineStore } from "pinia";
import { ref, computed } from "vue";

export const useBinStore = defineStore("bin", () => {
  const bin = ref([]);

  return {
    bin,
  };
});
