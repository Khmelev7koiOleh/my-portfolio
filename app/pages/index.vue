<script setup lang="ts">
import LockScreen from "~/components/lockscreen/LockScreen.vue";

import { storeToRefs } from "pinia";

import { useUnlockStore } from "~/stores/unclock";
const unlockStore = useUnlockStore();
const { unlock } = storeToRefs(unlockStore);
</script>
<template>
  <div>
    <LockScreen v-if="!unlock" />
    <Desktop v-if="unlock" />
  </div>
</template>
