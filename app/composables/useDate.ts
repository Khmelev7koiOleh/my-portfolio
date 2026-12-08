import { computed } from "vue";
import { useNow } from "@vueuse/core";

export function useDate() {
  const date = useNow({ interval: 1000 });

  const currentTime = computed(() =>
    date.value.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }),
  );

  const currentDay = computed(() => date.value.getDate());

  const currentWeekday = computed(() =>
    date.value.toLocaleDateString("en-US", {
      weekday: "short",
    }),
  );

  const currentMonth = computed(() =>
    date.value.toLocaleDateString("en-US", {
      month: "short",
    }),
  );

  const currentYear = computed(() => date.value.getFullYear());

  const formattedDate = computed(
    () =>
      `${currentWeekday.value} ${currentMonth.value} ${currentDay.value} ${currentTime.value}`,
  );

  return {
    date,
    currentTime,
    currentDay,
    currentWeekday,
    currentMonth,
    currentYear,
    formattedDate,
  };
}
