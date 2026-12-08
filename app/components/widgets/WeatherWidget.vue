<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import {
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  MapPin,
  Droplets,
  Wind,
  RefreshCw,
} from "lucide-vue-next";

const props = withDefaults(
  defineProps<{
    city?: string;
  }>(),
  {
    city: "Minden",
  },
);

interface Location {
  name: string;
  latitude: number;
  longitude: number;
}

interface GeocodingResponse {
  results?: Location[];
}

interface CurrentWeather {
  temperature_2m: number;
  apparent_temperature: number;
  relative_humidity_2m: number;
  wind_speed_10m: number;
  weather_code: number;
  is_day: number;
}

interface WeatherResponse {
  current: CurrentWeather;
}

const weather = ref<CurrentWeather | null>(null);
const locationName = ref(props.city);
const loading = ref(true);
const error = ref<string | null>(null);

let refreshInterval: ReturnType<typeof setInterval> | null = null;

async function fetchWeather() {
  try {
    loading.value = true;
    error.value = null;

    const locationData = await $fetch<GeocodingResponse>(
      "https://geocoding-api.open-meteo.com/v1/search",
      {
        query: {
          name: props.city,
          count: 10,
          countryCode: "DE",
          language: "en",
        },
      },
    );

    const location = locationData.results?.[0];

    if (!location) {
      throw new Error("City not found");
    }

    locationName.value = location.name;

    // 2. Fetch current weather
    const weatherData = await $fetch<WeatherResponse>(
      "https://api.open-meteo.com/v1/forecast",
      {
        query: {
          latitude: location.latitude,
          longitude: location.longitude,
          current:
            "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day",
          timezone: "auto",
        },
      },
    );

    weather.value = weatherData.current;
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Failed to load weather";
  } finally {
    loading.value = false;
  }
}

const condition = computed(() => {
  const code = weather.value?.weather_code ?? -1;
  const isDay = weather.value?.is_day === 1;

  if (code === 0) {
    return {
      label: "Clear sky",
      icon: isDay ? Sun : Moon,
    };
  }

  if ([1, 2].includes(code)) {
    return {
      label: "Partly cloudy",
      icon: isDay ? CloudSun : CloudMoon,
    };
  }

  if (code === 3) {
    return { label: "Overcast", icon: Cloud };
  }

  if ([45, 48].includes(code)) {
    return { label: "Foggy", icon: CloudFog };
  }

  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { label: "Rainy", icon: CloudRain };
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return { label: "Snowy", icon: CloudSnow };
  }

  if ([95, 96, 99].includes(code)) {
    return { label: "Thunderstorm", icon: CloudLightning };
  }

  return { label: "Unknown", icon: Cloud };
});

onMounted(() => {
  fetchWeather();

  refreshInterval = setInterval(fetchWeather, 15 * 60 * 1000);
});

onUnmounted(() => {
  if (refreshInterval) clearInterval(refreshInterval);
});
</script>

<template>
  <div class="weather-widget" data-no-drag>
    <div class="weather-widget__header">
      <div class="weather-widget__location">
        <MapPin :size="16" />
        <span>{{ locationName }}</span>
      </div>

      <button
        class="weather-widget__refresh"
        aria-label="Refresh weather"
        :disabled="loading"
        @click="fetchWeather"
      >
        <RefreshCw :size="16" :class="{ spinning: loading }" />
      </button>
    </div>

    <div v-if="loading && !weather" class="weather-widget__message">
      Loading weather...
    </div>

    <div v-else-if="error && !weather" class="weather-widget__message">
      {{ error }}
    </div>

    <template v-else-if="weather">
      <div class="weather-widget__main">
        <div>
          <h2>{{ Math.round(weather.temperature_2m) }}°</h2>
          <p>{{ condition.label }}</p>
        </div>

        <component
          :is="condition.icon"
          :size="60"
          :stroke-width="1.3"
          class="weather-widget__condition-icon"
        />
      </div>

      <div class="weather-widget__details">
        <div>
          <Droplets :size="16" />
          <span>{{ weather.relative_humidity_2m }}%</span>
        </div>

        <div>
          <Wind :size="16" />
          <span>{{ weather.wind_speed_10m }} km/h</span>
        </div>
      </div>

      <p class="weather-widget__feels">
        Feels like {{ Math.round(weather.apparent_temperature) }}°C
      </p>

      <p v-if="error" class="weather-widget__error">
        Update failed. Showing previous data.
      </p>
    </template>
  </div>
</template>

<style scoped lang="scss">
.weather-widget {
  width: 280px;
  padding: 18px;
  border-radius: 18px;
  border: 1px solid rgb(255 255 255 / 20%);

  background: rgb(24 43 69 / 65%);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);

  color: white;
  box-shadow: 0 8px 32px rgb(0 0 0 / 15%);

  &__header,
  &__location,
  &__main,
  &__details,
  &__details > div {
    display: flex;
    align-items: center;
  }

  &__header {
    justify-content: space-between;
  }

  &__location {
    gap: 6px;
    font-size: 14px;
    font-weight: 500;
  }

  &__refresh {
    display: grid;
    place-items: center;

    padding: 5px;
    border: 0;
    background: transparent;
    color: white;
    cursor: pointer;

    &:disabled {
      opacity: 0.5;
      cursor: default;
    }
  }

  &__main {
    justify-content: space-between;
    margin-top: 12px;

    h2 {
      margin: 0;
      font-size: 50px;
      font-weight: 400;
      line-height: 1.1;
    }

    p {
      margin-top: 6px;
      font-size: 13px;
      opacity: 0.8;
    }
  }

  &__condition-icon {
    color: #ffe3a3;
  }

  &__details {
    justify-content: space-between;
    gap: 10px;
    margin-top: 20px;
    padding-top: 12px;
    border-top: 1px solid rgb(255 255 255 / 20%);

    > div {
      gap: 7px;
      font-size: 12px;
    }
  }

  &__feels {
    margin-top: 12px;
    font-size: 12px;
    opacity: 0.7;
  }

  &__message {
    padding: 25px 0;
    font-size: 13px;
    text-align: center;
  }

  &__error {
    margin-top: 8px;
    font-size: 11px;
    color: #ffd6a5;
  }
}

.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
