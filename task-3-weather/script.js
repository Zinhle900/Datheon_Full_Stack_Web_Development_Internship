const API_KEY = "fb52a47ae91f4ee4854165606261012";

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const spinner = document.getElementById("spinner");
const statusMessage = document.getElementById("statusMessage");
const currentWeatherEl = document.getElementById("currentWeather");
const forecastSectionEl = document.getElementById("forecastSection");
const forecastGridEl = document.getElementById("forecastGrid");

const cityNameEl = document.getElementById("cityName");
const conditionTextEl = document.getElementById("conditionText");
const conditionIconEl = document.getElementById("conditionIcon");
const currentTempEl = document.getElementById("currentTemp");
const humidityValEl = document.getElementById("humidityVal");
const windValEl = document.getElementById("windVal");
const pressureValEl = document.getElementById("pressureVal");

function setLoading(isLoading) {
  spinner.classList.toggle("hidden", !isLoading);
}

function showError(message) {
  statusMessage.textContent = message;
  statusMessage.classList.remove("hidden");
  currentWeatherEl.classList.add("hidden");
  forecastSectionEl.classList.add("hidden");
}

function clearError() {
  statusMessage.textContent = "";
  statusMessage.classList.add("hidden");
}

function getConditionVisual(conditionText, isDay) {
  const normalized = (conditionText || "").toLowerCase();
  if (!isDay && (normalized.includes("clear") || normalized.includes("sunny"))) {
    return { icon: "🌙", theme: "theme-night" };
  }
  if (
    normalized.includes("rain") ||
    normalized.includes("drizzle") ||
    normalized.includes("shower") ||
    normalized.includes("thunder")
  ) {
    return { icon: isDay ? "🌦️" : "🌧️", theme: "theme-rainy" };
  }
  if (
    normalized.includes("cloud") ||
    normalized.includes("overcast") ||
    normalized.includes("mist") ||
    normalized.includes("fog")
  ) {
    return { icon: isDay ? "⛅" : "☁️", theme: "theme-overcast" };
  }
  if (!isDay) {
    return { icon: "🌃", theme: "theme-night" };
  }
  return { icon: "☀️", theme: "theme-sunny" };
}

function applyBackgroundTheme(themeClass) {
  document.body.className = themeClass || "theme-default";
}

function renderCurrentWeather(location, current) {
  const isDay = current.is_day === 1;
  const visual = getConditionVisual(current.condition.text, isDay);

  applyBackgroundTheme(visual.theme);

  cityNameEl.textContent = `${location.name}, ${location.country}`;
  conditionTextEl.textContent = current.condition.text;
  conditionIconEl.textContent = visual.icon;
  currentTempEl.textContent = `${Math.round(current.temp_c)}°C`;
  humidityValEl.textContent = `${current.humidity}%`;
  windValEl.textContent = `${Math.round(current.wind_kph)} km/h`;
  pressureValEl.textContent = `${Math.round(current.pressure_mb)} hPa`;

  currentWeatherEl.classList.remove("hidden");
}

function renderForecast(forecastDays) {
  forecastGridEl.innerHTML = forecastDays
    .map((dayObj) => {
      const dateObj = new Date(`${dayObj.date}T00:00:00`);
      const dayLabel = dateObj.toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric"
      });
      const conditionText = dayObj.day.condition.text;
      const visual = getConditionVisual(conditionText, true);

      return `
        <article class="forecast-card">
          <span class="forecast-day">${dayLabel}</span>
          <span class="forecast-icon" aria-hidden="true">${visual.icon}</span>
          <strong>${Math.round(dayObj.day.avgtemp_c)}°C</strong>
          <span>${conditionText}</span>
        </article>
      `;
    })
    .join("");

  forecastSectionEl.classList.remove("hidden");
}

async function fetchWeatherTelemetry(city) {
  clearError();
  setLoading(true);

  try {
    const encodedCity = encodeURIComponent(city.trim());
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${encodedCity}&days=5&aqi=no&alerts=no`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || data.error) {
      if (data?.error?.code === 1006) {
        throw new Error("City not found. Check the spelling and try another city.");
      }
      throw new Error(data?.error?.message || "Unable to retrieve weather data right now.");
    }

    renderCurrentWeather(data.location, data.current);
    renderForecast(data.forecast?.forecastday || []);
  } catch (error) {
    showError(error.message || "Network error while loading weather telemetry.");
  } finally {
    setLoading(false);
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = cityInput.value.trim();
  if (!query) {
    showError("Please enter a city name to search.");
    return;
  }
  fetchWeatherTelemetry(query);
});