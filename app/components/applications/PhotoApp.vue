<script setup lang="ts">
import { ref } from "vue";
import { Icon } from "@iconify/vue";
const photoItems = ref([
  { id: "1", link: "/photo/1.jpg" },
  { id: "2", link: "/photo/2.jpg" },
  { id: "3", link: "/photo/3.jpg" },
  { id: "4", link: "/photo/4.jpg" },
  { id: "5", link: "/photo/5.jpg" },
  { id: "6", link: "/photo/6.jpg" },
  { id: "7", link: "/photo/7.jpg" },
  { id: "8", link: "/photo/8.jpg" },
]);
const scaledItem = ref("");
const check = ref(false);

const scalePhoto = (id: string) => {
  scaledItem.value = id;
  console.log(scaledItem.value);
};
</script>

<template>
  <div class="wrapper">
    <!-- <div @click="check = !check" class="pointer">{{ check }}</div> -->
    <div class="title">
      <h2 class="title__title">Library</h2>
      <span class="title__items">{{ photoItems.length }} items</span>
    </div>
    <div class="photo">
      <div
        data-no-drag
        @click="scalePhoto(item.link)"
        v-for="item in photoItems"
        :key="item.id"
        class="photo__item"
      >
        <img :src="item.link" alt="" class="photo__img" />
        <!-- <span>{{ item.id }}</span> -->
      </div>
    </div>
    <div v-if="scaledItem" class="scaled-img">
      <button class="scaled-img__close" @click="scaledItem = ''">
        <Icon icon="lucide:x" color="#ffff" width="40" height="40" />
      </button>

      <img :src="scaledItem" alt="" class="scaled-img__image" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.pointer {
  cursor: pointer;
}
.wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 10px;
}
.title {
  display: flex;
  flex-direction: column;

  gap: 10px;
  &__title {
    font-family:
      "Lucida Sans", "Lucida Sans Regular", "Lucida Grande",
      "Lucida Sans Unicode", Geneva, Verdana, sans-serif;
    font-weight: 600;
    font-size: 25px;
    line-height: 100%;
    margin: 0;
  }
  &__items {
    font-family:
      "Lucida Sans", "Lucida Sans Regular", "Lucida Grande",
      "Lucida Sans Unicode", Geneva, Verdana, sans-serif;
    color: gray;
    font-weight: 400;
    font-size: 14px;
  }
}
.photo {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  flex-wrap: wrap;
  justify-items: center;
  align-items: center;

  gap: 20px;
  width: 100%;

  &__item {
    display: flex;
    flex-direction: column;
    cursor: pointer;
    gap: 20px;
    // display: grid;
    // grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    // gap: 20px;
    // width: 100%;

    // &--scaled {
    //   position: sticky;
    //   width: 90vw;
    //   height: 90vh;
    //   z-index: 1000;
    // }
  }
  &__img {
    max-width: 100%;
    aspect-ratio: 1/1;
    object-fit: cover;
    overflow: hidden;
  }
}
.scaled-img {
  position: fixed;
  inset: 0;
  z-index: 10;

  display: flex;
  align-items: center;
  justify-content: center;

  width: 100%;
  height: 100dvh;
  padding: 40px;

  background: rgba(0, 0, 0, 0.8);

  &__image {
    display: block;

    max-width: 100%;
    max-height: 100%;

    width: auto;
    height: auto;

    object-fit: contain;
  }

  &__close {
    button {
      background-color: black;
      border-radius: 20%;
    }
    position: absolute;
    top: 20px;
    right: 20px;
    z-index: 1;
    cursor: pointer;
  }
}
</style>
