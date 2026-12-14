<script setup lang="ts">
import { onMounted, ref } from "vue";
import { storeToRefs } from "pinia";
import { useDesktopItemsStore } from "~/stores/desktopItems";

import { Space } from "lucide-vue-next";
const {
  formattedDate,
  date,
  currentTime,
  currentDay,
  currentWeekday,
  currentMonth,
} = useDate();

import { useUnlockStore } from "~/stores/unclock";
const unlockStore = useUnlockStore();
const { unlock } = storeToRefs(unlockStore);

const { unlockDesktop } = unlockStore;
const mounted = ref(false);
onMounted(() => {
  mounted.value = true;
});
</script>
<template>
  <div
    class="lockscreen"
    :class="mounted ? 'lockscreen--mounted' : ''"
    @click="unlockDesktop()"
  >
    <div class="lockscreen__time time">
      <div class="time__sub">
        <time class="desktop__time">{{ currentWeekday }}</time>
        <time class="desktop__time">{{ currentMonth }}</time>
        <time class="desktop__time">{{ currentDay }}</time>
      </div>

      <time class="desktop__time time__main">{{ currentTime }}</time>
    </div>
    <div class="hint">Click to unlock</div>
  </div>
</template>

<style scoped lang="scss">
.lockscreen {
  width: 100%;
  height: 100dvh;
  overflow: hidden;
  opacity: 0;
  transition: opacity 1s ease;
  background-image: url("../icons/lockscreen.png");

  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;

  &--mounted {
    opacity: 1;
  }
}
.time {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 10%;
  @media (min-width: 767px) {
    padding: 4%;
  }
  color: rgba(186, 247, 247, 0.686);
  font-family:
    "Trebuchet MS", "Lucida Sans Unicode", "Lucida Grande", "Lucida Sans",
    Arial, sans-serif;
  &__main {
    font-size: 100px;
    @media (min-width: 767px) {
      font-size: 120px;
    }
    font-weight: 600;
  }
  &__sub {
    display: flex;
    gap: 10px;
    font-size: 20px;
    @media (min-width: 767px) {
      font-size: 25px;
    }
    font-weight: 600;
  }
}

.hint {
  position: absolute;
  bottom: 70px;
  left: 50%;
  transform: translate(-50%, 50%);
  color: rgba(186, 247, 247, 0.686);

  font-family:
    "Trebuchet MS", "Lucida Sans Unicode", "Lucida Grande", "Lucida Sans",
    Arial, sans-serif;
  animation: pulse 2s ease-out infinite;
  @keyframes pulse {
    0% {
      font-size: 20px;
    }
    50% {
      font-size: 25px;
    }
    100% {
      font-size: 20px;
    }
  }
}
</style>
