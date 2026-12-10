<script setup lang="ts">
import { ref } from "vue";
import { Icon } from "@iconify/vue";
import { useBreakpoints } from "@vueuse/core";

const breakpoints = useBreakpoints({ mobile: 768 }, { ssrWidth: 1024 });

const isMobile = breakpoints.smaller("mobile");
// const date = useNow({ interval: 1000 });

// const formattedDate = computed(() => {
//   const weekday = date.value.toLocaleDateString("en-US", {
//     weekday: "short",
//   });

//   const month = date.value.toLocaleDateString("en-US", {
//     month: "short",
//   });

//   const day = date.value.getDate();

//   const time = date.value.toLocaleTimeString("en-GB", {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: false,
//   });

//   return `${weekday} ${month} ${day} ${time}`;
// });

const menuNavItems = ref([
  {
    link: "/icons/finder.png",
    bin: false,
    url: "/",
  },
  {
    link: "/icons/vscode.png",
    bin: false,
    url: "/",
  },
  {
    link: "/icons/github.png",
    bin: false,
    url: "https://github.com/Khmelev7koiOleh",
  },
  {
    link: "/icons/figma.png",
    bin: false,
    url: "/",
  },
  {
    link: "/icons/GPT.png",
    bin: false,
    url: "/",
  },
  {
    link: "/icons/trash-empty.png",
    bin: true,
  },
]);

const showOnMobile = (value: boolean) => {
  if (isMobile.value && value) {
    return false;
  } else if (!isMobile.value && value) {
    return true;
  } else {
    return true;
  }
};
</script>
<template>
  <div class="menubar">
    <nav class="menubar-nav">
      <template v-for="item in menuNavItems" :key="item.link">
        <a
          v-if="showOnMobile(item.bin)"
          :href="item?.url"
          target="_blank"
          rel="noopener noreferrer"
          class="menubar-nav__item"
          :class="{ 'menubar-nav__item--bin': item.bin && !isMobile }"
        >
          <img :src="item.link" alt="" class="menubar-nav__item__img" />
        </a>
      </template>
    </nav>
  </div>
</template>
<style scoped lang="scss">
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
a {
  text-decoration: none;
  color: inherit;
}
.menubar {
  display: flex;
  justify-content: center;
  gap: 10px;
}
.menubar-nav {
  background-color: rgba(218, 196, 167, 0.05);
  backdrop-filter: blur(5px);

  display: flex;
  gap: 15px;

  padding-block: 8px;
  padding-inline: 10px;
  margin-block: 10px;
  border-radius: 25px;
  position: relative;
}
// .menubar-nav:before {
//   position: absolute;
//   content: "";
//   backdrop-filter: blur(3px);
//   inset: 0;
//   z-index: -1;
//   border-radius: 0 0 8px 8px;
// }

// .menubar-nav__list__right {
//   margin-left: auto;
// }
.menubar-nav__item {
  display: flex;

  cursor: pointer;

  img {
    transition: transform 0.3s ease-in-out;
  }
  &:hover {
    img {
      transform: translateY(-8px);
    }
  }

  position: relative;

  &--bin {
    padding-left: 20px;

    &::before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;

      height: 100%;
      transform: translateY(0%);
      align-self: center;
      border: 0.5px solid #919191;
    }
  }
}

.menubar-nav__item__img {
  width: 60px;
  height: 60px;

  @media (max-width: 767px) {
    width: 50px;
    height: 50px;
  }
  object-fit: contain;
}
</style>
