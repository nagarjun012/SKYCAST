/**
 * SKYCAST — Live Weather Dashboard
 * Powered by Open-Meteo Geocoding & Forecast APIs (no API key required)
 */

"use strict";

/* ==========================================================================
   Centralized API & Application Configuration
   ========================================================================== */

const API_CONFIG = {
  GEOCODING_URL: "https://geocoding-api.open-meteo.com/v1/search",
  FORECAST_URL: "https://api.open-meteo.com/v1/forecast",
  CURRENT_PARAMS:
    "temperature_2m,weather_code,relative_humidity_2m,apparent_temperature,is_day,precipitation,wind_speed_10m",
  DAILY_PARAMS:
    "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
  FORECAST_DAYS: 5,
  TIMEZONE: "auto",
  STORAGE_KEY: "skycast_last_city",
  ICON_BASE_PATH: "assets/icons/",
};

const MESSAGES = {
  EMPTY_INPUT: "Please enter a city name.",
  LOADING: "Fetching live weather information...",
  CITY_NOT_FOUND: "City not found. Please check the spelling and try again.",
  NETWORK_ERROR: "Unable to connect to the weather service. Please try again.",
  GEOCODING_API_ERROR:
    "The location search service is temporarily unavailable. Please try again.",
  WEATHER_API_ERROR:
    "The weather forecast service is temporarily unavailable. Please try again.",
  INVALID_DATA:
    "Received incomplete weather data from the service. Please try again.",
};

/* ==========================================================================
   Official WMO Weather Interpretation Code Mapping (Emoji-Free)
   ========================================================================== */

const WEATHER_CODES = {
  0: {
    label: "Clear sky",
    iconDay: "clear-day.svg",
    iconNight: "clear-night.svg",
    theme: "theme-clear",
  },
  1: {
    label: "Mainly clear",
    iconDay: "clear-day.svg",
    iconNight: "clear-night.svg",
    theme: "theme-clear",
  },
  2: {
    label: "Partly cloudy",
    iconDay: "partly-cloudy-day.svg",
    iconNight: "partly-cloudy-night.svg",
    theme: "theme-cloudy",
  },
  3: {
    label: "Overcast",
    iconDay: "cloudy.svg",
    iconNight: "cloudy.svg",
    theme: "theme-cloudy",
  },
  45: {
    label: "Fog",
    iconDay: "fog.svg",
    iconNight: "fog.svg",
    theme: "theme-fog",
  },
  48: {
    label: "Depositing rime fog",
    iconDay: "fog.svg",
    iconNight: "fog.svg",
    theme: "theme-fog",
  },
  51: {
    label: "Light drizzle",
    iconDay: "drizzle.svg",
    iconNight: "drizzle.svg",
    theme: "theme-rain",
  },
  53: {
    label: "Moderate drizzle",
    iconDay: "drizzle.svg",
    iconNight: "drizzle.svg",
    theme: "theme-rain",
  },
  55: {
    label: "Dense drizzle",
    iconDay: "drizzle.svg",
    iconNight: "drizzle.svg",
    theme: "theme-rain",
  },
  56: {
    label: "Light freezing drizzle",
    iconDay: "freezing-drizzle.svg",
    iconNight: "freezing-drizzle.svg",
    theme: "theme-snow",
  },
  57: {
    label: "Dense freezing drizzle",
    iconDay: "freezing-drizzle.svg",
    iconNight: "freezing-drizzle.svg",
    theme: "theme-snow",
  },
  61: {
    label: "Slight rain",
    iconDay: "rain.svg",
    iconNight: "rain.svg",
    theme: "theme-rain",
  },
  63: {
    label: "Moderate rain",
    iconDay: "rain.svg",
    iconNight: "rain.svg",
    theme: "theme-rain",
  },
  65: {
    label: "Heavy rain",
    iconDay: "rain.svg",
    iconNight: "rain.svg",
    theme: "theme-rain",
  },
  66: {
    label: "Light freezing rain",
    iconDay: "freezing-rain.svg",
    iconNight: "freezing-rain.svg",
    theme: "theme-snow",
  },
  67: {
    label: "Heavy freezing rain",
    iconDay: "freezing-rain.svg",
    iconNight: "freezing-rain.svg",
    theme: "theme-snow",
  },
  71: {
    label: "Slight snowfall",
    iconDay: "snow.svg",
    iconNight: "snow.svg",
    theme: "theme-snow",
  },
  73: {
    label: "Moderate snowfall",
    iconDay: "snow.svg",
    iconNight: "snow.svg",
    theme: "theme-snow",
  },
  75: {
    label: "Heavy snowfall",
    iconDay: "snow.svg",
    iconNight: "snow.svg",
    theme: "theme-snow",
  },
  77: {
    label: "Snow grains",
    iconDay: "snow.svg",
    iconNight: "snow.svg",
    theme: "theme-snow",
  },
  80: {
    label: "Slight rain showers",
    iconDay: "rain-showers.svg",
    iconNight: "rain-showers.svg",
    theme: "theme-rain",
  },
  81: {
    label: "Moderate rain showers",
    iconDay: "rain-showers.svg",
    iconNight: "rain-showers.svg",
    theme: "theme-rain",
  },
  82: {
    label: "Violent rain showers",
    iconDay: "rain-showers.svg",
    iconNight: "rain-showers.svg",
    theme: "theme-rain",
  },
  85: {
    label: "Slight snow showers",
    iconDay: "snow-showers.svg",
    iconNight: "snow-showers.svg",
    theme: "theme-snow",
  },
  86: {
    label: "Heavy snow showers",
    iconDay: "snow-showers.svg",
    iconNight: "snow-showers.svg",
    theme: "theme-snow",
  },
  95: {
    label: "Thunderstorm",
    iconDay: "thunderstorm.svg",
    iconNight: "thunderstorm.svg",
    theme: "theme-storm",
  },
  96: {
    label: "Thunderstorm with slight hail",
    iconDay: "thunderstorm-hail.svg",
    iconNight: "thunderstorm-hail.svg",
    theme: "theme-storm",
  },
  99: {
    label: "Thunderstorm with heavy hail",
    iconDay: "thunderstorm-hail.svg",
    iconNight: "thunderstorm-hail.svg",
    theme: "theme-storm",
  },
};

const DEFAULT_WEATHER = {
  label: "Conditions unavailable",
  iconDay: "cloudy.svg",
  iconNight: "cloudy.svg",
  theme: "theme-default",
};

/* ==========================================================================
   Custom Error Type (Keeps Technical Details Out of UI)
   ========================================================================== */

class WeatherError extends Error {
  constructor(message, code = "API") {
    super(message);
    this.name = "WeatherError";
    this.code = code;
  }
}

/* ==========================================================================
   Application State & Cached DOM References
   ========================================================================== */

let isLoading = false;

const dom = {
  form: null,
  input: null,
  clearBtn: null,
  searchBtn: null,
  btnLabel: null,
  status: null,
  headerDate: null,
  welcomeState: null,
  weatherResults: null,
  currentCard: null,
  metricsGrid: null,
  forecastSubtitle: null,
  forecastGrid: null,
  footerYear: null,
  quickChips: null,
};

function cacheDomElements() {
  dom.form = document.getElementById("search-form");
  dom.input = document.getElementById("city-input");
  dom.clearBtn = document.getElementById("clear-btn");
  dom.searchBtn = document.getElementById("search-btn");
  dom.btnLabel = dom.searchBtn.querySelector(".btn-label");
  dom.status = document.getElementById("status-message");
  dom.headerDate = document.getElementById("header-date");
  dom.welcomeState = document.getElementById("welcome-state");
  dom.weatherResults = document.getElementById("weather-results");
  dom.currentCard = document.getElementById("current-weather-card");
  dom.metricsGrid = document.getElementById("weather-metrics");
  dom.forecastSubtitle = document.getElementById("forecast-subtitle");
  dom.forecastGrid = document.getElementById("forecast-grid");
  dom.footerYear = document.getElementById("footer-year");
  dom.quickChips = Array.from(document.querySelectorAll(".quick-chip"));
}

/* ==========================================================================
   SVG & DOM Helpers (Safe, Zero innerHTML for Dynamic Text)
   ========================================================================== */

function createElement(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined && text !== null) el.textContent = String(text);
  return el;
}

function createSvgIcon(paths, className = "") {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.9");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  if (className) svg.setAttribute("class", className);

  paths.forEach((def) => {
    const node = document.createElementNS(svgNS, def.tag);
    Object.entries(def.attrs).forEach(([key, value]) => {
      node.setAttribute(key, value);
    });
    svg.appendChild(node);
  });

  return svg;
}

const UI_ICONS = {
  pin: [
    {
      tag: "path",
      attrs: { d: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" },
    },
    { tag: "circle", attrs: { cx: "12", cy: "10", r: "3" } },
  ],
  clock: [
    { tag: "circle", attrs: { cx: "12", cy: "12", r: "10" } },
    { tag: "polyline", attrs: { points: "12 6 12 12 16 14" } },
  ],
  humidity: [
    {
      tag: "path",
      attrs: { d: "M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" },
    },
  ],
  wind: [
    {
      tag: "path",
      attrs: { d: "M9.59 4.59A2 2 0 1 1 11 8H2" },
    },
    {
      tag: "path",
      attrs: { d: "M12.59 19.41A2 2 0 1 0 14 16H2" },
    },
    {
      tag: "path",
      attrs: { d: "M17.73 7.73A2.5 2.5 0 1 1 19.5 12H2" },
    },
  ],
  thermometer: [
    {
      tag: "path",
      attrs: { d: "M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" },
    },
  ],
  precipitation: [
    {
      tag: "path",
      attrs: {
        d: "M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25",
      },
    },
    { tag: "line", attrs: { x1: "8", y1: "19", x2: "8", y2: "21" } },
    { tag: "line", attrs: { x1: "12", y1: "21", x2: "12", y2: "23" } },
    { tag: "line", attrs: { x1: "16", y1: "19", x2: "16", y2: "21" } },
  ],
  droplet: [
    {
      tag: "path",
      attrs: { d: "M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" },
    },
  ],
  check: [
    { tag: "path", attrs: { d: "M22 11.08V12a10 10 0 1 1-5.93-9.14" } },
    { tag: "polyline", attrs: { points: "22 4 12 14.01 9 11.01" } },
  ],
  alert: [
    { tag: "circle", attrs: { cx: "12", cy: "12", r: "10" } },
    { tag: "line", attrs: { x1: "12", y1: "8", x2: "12", y2: "12" } },
    { tag: "line", attrs: { x1: "12", y1: "16", x2: "12.01", y2: "16" } },
  ],
};

/* ==========================================================================
   Date, Time & Formatting Helpers
   ========================================================================== */

/**
 * Parses a YYYY-MM-DD string as a local calendar date to prevent UTC day shifts.
 */
function parseIsoDateLocal(dateStr) {
  const parts = String(dateStr).split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return null;
  }
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function formatLocationDate(timezone) {
  const now = new Date();
  const options = {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  };
  if (timezone) {
    try {
      return now.toLocaleDateString("en-US", { ...options, timeZone: timezone });
    } catch (_err) {
      // Fallback to viewer locale timezone if API timezone is unrecognized
    }
  }
  return now.toLocaleDateString("en-US", options);
}

function formatLocationTime(timezone) {
  if (!timezone) return null;
  try {
    return new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: timezone,
    });
  } catch (_err) {
    return null;
  }
}

function formatNumber(value, decimals = 1) {
  if (!Number.isFinite(value)) return "--";
  const rounded = Number(value.toFixed(decimals));
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(decimals);
}

function formatCoordinates(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return "";
  const latLabel = `${Math.abs(lat).toFixed(2)}\u00B0 ${lat >= 0 ? "N" : "S"}`;
  const lonLabel = `${Math.abs(lon).toFixed(2)}\u00B0 ${lon >= 0 ? "E" : "W"}`;
  return `${latLabel}, ${lonLabel}`;
}

/* ==========================================================================
   Weather Code Lookup
   ========================================================================== */

/**
 * Returns weather description, SVG icon path, and subtle background theme
 * for an Open-Meteo WMO weather interpretation code.
 */
function getWeatherDescription(code, isDay = true) {
  const entry = WEATHER_CODES[code] || DEFAULT_WEATHER;
  const iconFile = isDay ? entry.iconDay : entry.iconNight;
  return {
    label: entry.label,
    icon: `${API_CONFIG.ICON_BASE_PATH}${iconFile}`,
    theme: entry.theme,
  };
}

/* ==========================================================================
   localStorage Helpers (Stores Only Last City Identity, Never Cached Weather)
   ========================================================================== */

function saveLastCity(city) {
  if (!city || typeof city.name !== "string" || !city.name.trim()) return;
  try {
    const payload = {
      name: city.name.trim(),
      country: typeof city.country === "string" ? city.country.trim() : "",
    };
    window.localStorage.setItem(API_CONFIG.STORAGE_KEY, JSON.stringify(payload));
  } catch (_err) {
    // Ignore storage quota or privacy-mode errors safely
  }
}

function loadLastCity() {
  try {
    const raw = window.localStorage.getItem(API_CONFIG.STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof parsed.name === "string" &&
      parsed.name.trim().length > 0
    ) {
      return parsed.name.trim();
    }
    // Remove corrupted or unexpected entry
    window.localStorage.removeItem(API_CONFIG.STORAGE_KEY);
    return null;
  } catch (_err) {
    try {
      window.localStorage.removeItem(API_CONFIG.STORAGE_KEY);
    } catch (_nestedErr) {
      // Storage completely unavailable
    }
    return null;
  }
}

/* ==========================================================================
   API Integration Layer
   ========================================================================== */

/**
 * Looks up a city by name via the Open-Meteo Geocoding API.
 * Returns { name, country, lat, lon, admin1 }.
 */
async function findCity(name) {
  const trimmed = typeof name === "string" ? name.trim() : "";
  if (!trimmed) {
    throw new WeatherError(MESSAGES.EMPTY_INPUT, "VALIDATION");
  }

  const url =
    `${API_CONFIG.GEOCODING_URL}?name=${encodeURIComponent(trimmed)}` +
    "&count=1&language=en&format=json";

  let response;
  try {
    response = await fetch(url);
  } catch (_err) {
    throw new WeatherError(MESSAGES.NETWORK_ERROR, "NETWORK");
  }

  if (!response.ok) {
    throw new WeatherError(MESSAGES.GEOCODING_API_ERROR, "API");
  }

  let data;
  try {
    data = await response.json();
  } catch (_err) {
    throw new WeatherError(MESSAGES.INVALID_DATA, "API");
  }

  if (
    !data ||
    !Array.isArray(data.results) ||
    data.results.length === 0
  ) {
    throw new WeatherError(MESSAGES.CITY_NOT_FOUND, "NOT_FOUND");
  }

  const match = data.results[0];
  if (
    !match ||
    typeof match.name !== "string" ||
    !Number.isFinite(match.latitude) ||
    !Number.isFinite(match.longitude)
  ) {
    throw new WeatherError(MESSAGES.INVALID_DATA, "API");
  }

  return {
    name: match.name,
    country: match.country || match.country_code || "",
    admin1: match.admin1 || "",
    lat: match.latitude,
    lon: match.longitude,
  };
}

/**
 * Fetches current conditions and 5-day daily forecast from Open-Meteo.
 */
async function getWeather(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new WeatherError(MESSAGES.INVALID_DATA, "API");
  }

  const url =
    `${API_CONFIG.FORECAST_URL}?latitude=${encodeURIComponent(lat)}` +
    `&longitude=${encodeURIComponent(lon)}` +
    `&current=${API_CONFIG.CURRENT_PARAMS}` +
    `&daily=${API_CONFIG.DAILY_PARAMS}` +
    `&forecast_days=${API_CONFIG.FORECAST_DAYS}` +
    `&timezone=${encodeURIComponent(API_CONFIG.TIMEZONE)}`;

  let response;
  try {
    response = await fetch(url);
  } catch (_err) {
    throw new WeatherError(MESSAGES.NETWORK_ERROR, "NETWORK");
  }

  if (!response.ok) {
    throw new WeatherError(MESSAGES.WEATHER_API_ERROR, "API");
  }

  let data;
  try {
    data = await response.json();
  } catch (_err) {
    throw new WeatherError(MESSAGES.INVALID_DATA, "API");
  }

  const hasCurrent =
    data &&
    data.current &&
    Number.isFinite(data.current.temperature_2m) &&
    Number.isFinite(data.current.weather_code);

  const hasDaily =
    data &&
    data.daily &&
    Array.isArray(data.daily.time) &&
    data.daily.time.length >= API_CONFIG.FORECAST_DAYS &&
    Array.isArray(data.daily.weather_code) &&
    Array.isArray(data.daily.temperature_2m_max) &&
    Array.isArray(data.daily.temperature_2m_min);

  if (!hasCurrent || !hasDaily) {
    throw new WeatherError(MESSAGES.INVALID_DATA, "API");
  }

  return {
    timezone: typeof data.timezone === "string" ? data.timezone : "",
    timezoneAbbreviation:
      typeof data.timezone_abbreviation === "string"
        ? data.timezone_abbreviation
        : "",
    currentUnits: data.current_units || {},
    dailyUnits: data.daily_units || {},
    current: {
      temperature_2m: data.current.temperature_2m,
      weather_code: data.current.weather_code,
      relative_humidity_2m: data.current.relative_humidity_2m,
      apparent_temperature: data.current.apparent_temperature,
      is_day: data.current.is_day,
      precipitation: data.current.precipitation,
      wind_speed_10m: data.current.wind_speed_10m,
      time: data.current.time || "",
    },
    daily: {
      time: data.daily.time.slice(0, API_CONFIG.FORECAST_DAYS),
      weather_code: data.daily.weather_code.slice(0, API_CONFIG.FORECAST_DAYS),
      temperature_2m_max: data.daily.temperature_2m_max.slice(
        0,
        API_CONFIG.FORECAST_DAYS
      ),
      temperature_2m_min: data.daily.temperature_2m_min.slice(
        0,
        API_CONFIG.FORECAST_DAYS
      ),
      precipitation_probability_max: Array.isArray(
        data.daily.precipitation_probability_max
      )
        ? data.daily.precipitation_probability_max.slice(
            0,
            API_CONFIG.FORECAST_DAYS
          )
        : [],
    },
  };
}

/* ==========================================================================
   UI State & Feedback Helpers
   ========================================================================== */

/**
 * Displays a styled, accessible status message.
 * @param {string} message - Friendly text to show.
 * @param {"info"|"loading"|"success"|"warning"|"error"} [type="info"]
 */
function showStatus(message, type = "info") {
  dom.status.replaceChildren();

  if (!message) {
    dom.status.hidden = true;
    dom.status.className = "status-banner";
    return;
  }

  dom.status.className = `status-banner status-banner--${type}`;
  dom.status.setAttribute("role", type === "error" ? "alert" : "status");
  dom.status.setAttribute(
    "aria-live",
    type === "error" ? "assertive" : "polite"
  );

  const iconHolder = createElement("span", "status-icon");
  if (type === "loading") {
    iconHolder.appendChild(createElement("span", "status-spinner"));
  } else if (type === "success") {
    iconHolder.appendChild(createSvgIcon(UI_ICONS.check));
  } else {
    iconHolder.appendChild(createSvgIcon(UI_ICONS.alert));
  }

  const textNode = createElement("span", "status-text", message);
  dom.status.appendChild(iconHolder);
  dom.status.appendChild(textNode);
  dom.status.hidden = false;
}

function setLoadingState(loading) {
  isLoading = loading;
  dom.searchBtn.disabled = loading;
  dom.searchBtn.classList.toggle("is-loading", loading);
  dom.searchBtn.setAttribute("aria-busy", String(loading));
  dom.btnLabel.textContent = loading ? "Searching..." : "Search";
  dom.quickChips.forEach((chip) => {
    chip.disabled = loading;
  });
}

function clearWeatherDisplay() {
  dom.currentCard.replaceChildren();
  dom.metricsGrid.replaceChildren();
  dom.forecastGrid.replaceChildren();
  dom.forecastSubtitle.textContent = "";
  dom.weatherResults.hidden = true;
  document.body.className = "theme-default";
}

function updateClearButtonVisibility() {
  dom.clearBtn.hidden = dom.input.value.length === 0;
}

function applyAtmosphericTheme(themeClass, isDay) {
  document.body.className = themeClass || "theme-default";
  if (!isDay) {
    document.body.classList.add("is-night");
  }
}

/* ==========================================================================
   Rendering Functions (Dynamic DOM Creation with textContent)
   ========================================================================== */

function buildMetricCard({ label, value, hint, iconPaths }) {
  const card = createElement("article", "metric-card");

  const header = createElement("div", "metric-header");
  const labelEl = createElement("span", "metric-label", label);
  const iconBox = createElement("span", "metric-icon");
  iconBox.appendChild(createSvgIcon(iconPaths));
  header.append(labelEl, iconBox);

  const body = createElement("div", "metric-body");
  const valueEl = createElement("p", "metric-value", value);
  const hintEl = createElement("p", "metric-hint", hint);
  body.append(valueEl, hintEl);

  card.append(header, body);
  return card;
}

/**
 * Renders the current weather card and 4 atmospheric detail cards.
 */
function renderCurrentWeather(weather, city) {
  const { current, currentUnits, timezone, timezoneAbbreviation } = weather;
  const isDay = current.is_day !== 0;
  const weatherInfo = getWeatherDescription(current.weather_code, isDay);

  applyAtmosphericTheme(weatherInfo.theme, isDay);

  dom.currentCard.replaceChildren();

  // Top row: city/country on left, local date/time on right
  const topRow = createElement("div", "current-top");

  const locationBlock = createElement("div", "location-block");
  const titleRow = createElement("div", "location-title-row");
  titleRow.appendChild(createSvgIcon(UI_ICONS.pin, "location-pin"));
  titleRow.appendChild(createElement("h2", "current-city", city.name));
  locationBlock.appendChild(titleRow);

  const regionParts = [];
  if (city.admin1 && city.admin1.toLowerCase() !== city.name.toLowerCase()) {
    regionParts.push(city.admin1);
  }
  if (city.country) {
    regionParts.push(city.country);
  }
  if (regionParts.length > 0) {
    locationBlock.appendChild(
      createElement("p", "current-country", regionParts.join(", "))
    );
  }

  const dateTimeBlock = createElement("div", "current-datetime");
  dateTimeBlock.appendChild(
    createElement("p", "current-date", formatLocationDate(timezone))
  );

  const localTime = formatLocationTime(timezone);
  if (localTime) {
    const timeEl = createElement("p", "current-time");
    timeEl.appendChild(createSvgIcon(UI_ICONS.clock));
    const timeLabel = timezoneAbbreviation
      ? `Local time: ${localTime} (${timezoneAbbreviation})`
      : `Local time: ${localTime}`;
    timeEl.appendChild(document.createTextNode(timeLabel));
    dateTimeBlock.appendChild(timeEl);
  }

  dateTimeBlock.appendChild(
    createElement("span", "period-badge", isDay ? "Daytime" : "Nighttime")
  );

  topRow.append(locationBlock, dateTimeBlock);

  // Hero row: icon + temperature + condition
  const heroRow = createElement("div", "current-hero");

  const tempGroup = createElement("div", "temp-display-group");
  const iconImg = createElement("img", "current-weather-icon");
  iconImg.src = weatherInfo.icon;
  iconImg.alt = weatherInfo.label;
  iconImg.width = 96;
  iconImg.height = 96;

  const tempWrap = createElement("div", "temp-value-wrap");
  tempWrap.appendChild(
    createElement("span", "current-temp", formatNumber(current.temperature_2m, 1))
  );
  tempWrap.appendChild(createElement("span", "current-temp-unit", "\u00B0C"));
  tempGroup.append(iconImg, tempWrap);

  const conditionBlock = createElement("div", "condition-block");
  conditionBlock.appendChild(
    createElement("p", "current-condition", weatherInfo.label)
  );
  conditionBlock.appendChild(
    createElement("p", "current-coords", formatCoordinates(city.lat, city.lon))
  );

  heroRow.append(tempGroup, conditionBlock);
  dom.currentCard.append(topRow, heroRow);

  // Additional weather information cards (all sourced directly from API)
  dom.metricsGrid.replaceChildren();

  const humidityUnit = currentUnits.relative_humidity_2m || "%";
  const windUnit = currentUnits.wind_speed_10m || "km/h";
  const precipUnit = currentUnits.precipitation || "mm";

  const metrics = [
    {
      label: "Humidity",
      value: Number.isFinite(current.relative_humidity_2m)
        ? `${Math.round(current.relative_humidity_2m)}${humidityUnit}`
        : "--",
      hint: "Relative humidity",
      iconPaths: UI_ICONS.humidity,
    },
    {
      label: "Wind Speed",
      value: Number.isFinite(current.wind_speed_10m)
        ? `${formatNumber(current.wind_speed_10m, 1)} ${windUnit}`
        : "--",
      hint: "At 10 m height",
      iconPaths: UI_ICONS.wind,
    },
    {
      label: "Feels Like",
      value: Number.isFinite(current.apparent_temperature)
        ? `${formatNumber(current.apparent_temperature, 1)}\u00B0C`
        : "--",
      hint: "Apparent temperature",
      iconPaths: UI_ICONS.thermometer,
    },
    {
      label: "Precipitation",
      value: Number.isFinite(current.precipitation)
        ? `${formatNumber(current.precipitation, 1)} ${precipUnit}`
        : "--",
      hint: "Current rainfall / snow",
      iconPaths: UI_ICONS.precipitation,
    },
  ];

  metrics.forEach((metric) => {
    dom.metricsGrid.appendChild(buildMetricCard(metric));
  });
}

/**
 * Renders the five individual daily forecast cards.
 */
function renderForecast(weather) {
  const { daily, timezone } = weather;
  dom.forecastGrid.replaceChildren();

  dom.forecastSubtitle.textContent = timezone
    ? `Daily high & low outlook \u00B7 ${timezone.replace(/_/g, " ")}`
    : "Daily high & low outlook";

  const validMaxes = daily.temperature_2m_max.filter(Number.isFinite);
  const validMins = daily.temperature_2m_min.filter(Number.isFinite);
  const weekMax = validMaxes.length ? Math.max(...validMaxes) : 1;
  const weekMin = validMins.length ? Math.min(...validMins) : 0;
  const weekSpan = Math.max(weekMax - weekMin, 1);

  daily.time.forEach((dateStr, index) => {
    const parsedDate = parseIsoDateLocal(dateStr);
    const dayName = parsedDate
      ? parsedDate.toLocaleDateString("en-US", { weekday: "long" })
      : `Day ${index + 1}`;
    const formattedDate = parsedDate
      ? parsedDate.toLocaleDateString("en-US", {
          day: "numeric",
          month: "short",
        })
      : dateStr;

    const code = daily.weather_code[index];
    const maxTemp = daily.temperature_2m_max[index];
    const minTemp = daily.temperature_2m_min[index];
    const rainProb = daily.precipitation_probability_max[index];
    const weatherInfo = getWeatherDescription(code, true);

    const card = createElement(
      "article",
      `forecast-card${index === 0 ? " is-today" : ""}`
    );

    // Day name & formatted date
    const dayGroup = createElement("div", "forecast-day-group");
    const dayEl = createElement("h3", "forecast-day");
    if (index === 0) {
      dayEl.appendChild(createElement("span", "today-dot"));
      dayEl.appendChild(document.createTextNode("Today"));
    } else {
      dayEl.textContent = dayName;
    }
    const dateEl = createElement(
      "p",
      "forecast-date",
      index === 0 ? `${dayName.slice(0, 3)}, ${formattedDate}` : formattedDate
    );
    dayGroup.append(dayEl, dateEl);

    // Weather icon
    const iconImg = createElement("img", "forecast-icon");
    iconImg.src = weatherInfo.icon;
    iconImg.alt = weatherInfo.label;
    iconImg.width = 58;
    iconImg.height = 58;

    // Weather condition label
    const conditionEl = createElement(
      "p",
      "forecast-condition",
      weatherInfo.label
    );

    // Min/max temperatures + proportional range bar (cool left -> warm right)
    const tempsWrap = createElement("div", "forecast-temps");
    const tempRow = createElement("div", "forecast-temp-row");
    const minEl = createElement(
      "span",
      "temp-min",
      Number.isFinite(minTemp) ? `${formatNumber(minTemp, 1)}\u00B0` : "--"
    );
    minEl.setAttribute("aria-label", `Minimum temperature ${formatNumber(minTemp, 1)} degrees Celsius`);
    const maxEl = createElement(
      "span",
      "temp-max",
      Number.isFinite(maxTemp) ? `${formatNumber(maxTemp, 1)}\u00B0` : "--"
    );
    maxEl.setAttribute("aria-label", `Maximum temperature ${formatNumber(maxTemp, 1)} degrees Celsius`);
    tempRow.append(minEl, maxEl);

    const track = createElement("div", "temp-range-track");
    track.setAttribute("aria-hidden", "true");
    const fill = createElement("div", "temp-range-fill");
    if (Number.isFinite(minTemp) && Number.isFinite(maxTemp)) {
      const leftPct = Math.max(0, Math.min(100, ((minTemp - weekMin) / weekSpan) * 100));
      const widthPct = Math.max(12, Math.min(100 - leftPct, ((maxTemp - minTemp) / weekSpan) * 100));
      fill.style.left = `${leftPct}%`;
      fill.style.width = `${widthPct}%`;
    }
    track.appendChild(fill);
    tempsWrap.append(tempRow, track);

    // Max precipitation probability for the day
    const rainRow = createElement("p", "forecast-rain");
    rainRow.appendChild(createSvgIcon(UI_ICONS.droplet));
    const rainText = Number.isFinite(rainProb)
      ? `${Math.round(rainProb)}% rain`
      : "--";
    rainRow.appendChild(document.createTextNode(rainText));

    card.append(dayGroup, iconImg, conditionEl, tempsWrap, rainRow);
    dom.forecastGrid.appendChild(card);
  });
}

/* ==========================================================================
   Search Orchestration
   ========================================================================== */

/**
 * Handles form submission or programmatic search (e.g., quick chip or saved city).
 */
async function handleSearch(event) {
  if (event && typeof event.preventDefault === "function") {
    event.preventDefault();
  }

  // Prevent duplicate submissions while a request is already in flight
  if (isLoading) return;

  const query = dom.input.value.trim();
  if (!query) {
    showStatus(MESSAGES.EMPTY_INPUT, "warning");
    dom.input.focus();
    return;
  }

  setLoadingState(true);
  dom.welcomeState.hidden = true;
  showStatus(MESSAGES.LOADING, "loading");

  try {
    const city = await findCity(query);
    const weather = await getWeather(city.lat, city.lon);

    renderCurrentWeather(weather, city);
    renderForecast(weather);
    dom.weatherResults.hidden = false;

    // Persist only the city name/country so future visits fetch fresh live data
    saveLastCity(city);

    const locationLabel = city.country ? `${city.name}, ${city.country}` : city.name;
    showStatus(`Showing live weather for ${locationLabel}.`, "success");
  } catch (error) {
    // Avoid displaying stale weather data from a previous successful search
    clearWeatherDisplay();
    dom.welcomeState.hidden = true;

    if (error instanceof WeatherError) {
      showStatus(error.message, error.code === "VALIDATION" ? "warning" : "error");
    } else {
      showStatus(MESSAGES.NETWORK_ERROR, "error");
    }
  } finally {
    setLoadingState(false);
  }
}

/* ==========================================================================
   Dashboard Initialization
   ========================================================================== */

function initializeHeaderDate() {
  const now = new Date();
  dom.headerDate.textContent = now.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  dom.headerDate.setAttribute("datetime", now.toISOString().split("T")[0]);
  dom.footerYear.textContent = String(now.getFullYear());
}

function initializeDashboard() {
  cacheDomElements();
  initializeHeaderDate();

  dom.form.addEventListener("submit", handleSearch);

  dom.input.addEventListener("input", () => {
    updateClearButtonVisibility();
  });

  dom.clearBtn.addEventListener("click", () => {
    dom.input.value = "";
    updateClearButtonVisibility();
    dom.input.focus();
  });

  dom.quickChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      if (isLoading) return;
      const cityName = chip.getAttribute("data-city");
      if (!cityName) return;
      dom.input.value = cityName;
      updateClearButtonVisibility();
      handleSearch();
    });
  });

  // Restore last successfully searched city and fetch fresh live weather data
  const savedCity = loadLastCity();
  if (savedCity) {
    dom.input.value = savedCity;
    updateClearButtonVisibility();
    handleSearch();
  }
}

document.addEventListener("DOMContentLoaded", initializeDashboard);
