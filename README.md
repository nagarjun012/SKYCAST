# SKYCAST — Live Weather Dashboard

A modern, responsive **Live Weather Dashboard** built with **HTML5, CSS3, and Vanilla JavaScript**, powered by the free, keyless **Open-Meteo Geocoding and Forecast APIs**.

Developed as **Project 04 (Intermediate Fullstack Web Development)**, SKYCAST demonstrates asynchronous JavaScript (`fetch` + `async/await`), JSON parsing, dynamic DOM manipulation with `textContent`, input validation, complete application state management, `localStorage` persistence, and responsive glassmorphism UI design.

---

## Features

- **Worldwide City Search** — Search any city globally with form submission, Enter key support, input trimming, and a one-click clear button.
- **Quick City Examples** — Subtle shortcut pills (`Chennai`, `Mumbai`, `London`, `New York`, `Tokyo`) to test live data instantly.
- **Real-Time Current Weather** — Displays city, region/country, current temperature (`°C`), WMO weather description, day/night SVG icon, current date, local time in the city's timezone, and geographic coordinates.
- **Atmospheric Details** — Shows relative humidity, wind speed (10 m height), apparent ("feels like") temperature, and current precipitation sourced directly from the API.
- **Five-Day Weather Forecast** — Five individual forecast cards displaying day name, formatted date, custom SVG icon, weather description, minimum/maximum temperatures, proportional cool-to-warm temperature range bar, and precipitation probability.
- **Adaptive Glassmorphism UI** — Deep navy frosted-glass cards with subtle atmospheric background glows that shift gently for clear, night, cloudy, rain, snow, fog, and storm conditions.
- **Complete State Handling** — Clear visual and accessible (ARIA live) feedback for empty input, loading (with disabled button and spinner), success, city not found, network errors, and API failures.
- **Last City Persistence** — Saves the last successfully searched city name in `localStorage` and automatically fetches fresh live weather data on reload (never caches stale weather readings).
- **Accessible & Responsive** — Semantic HTML5, accessible form labels, keyboard navigation, visible focus states, reduced-motion support, and zero horizontal overflow from `320px` mobile screens to large desktops.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Structure | HTML5 (Semantic & ARIA-accessible) |
| Styling | CSS3 (Custom Properties, Grid, Flexbox, Glassmorphism) |
| Logic | Vanilla JavaScript (ES6+, `async/await`, Fetch API) |
| Icons | Custom lightweight SVG weather icons (`assets/icons/`) |
| Persistence | Browser `localStorage` |
| Data Source | Open-Meteo Geocoding API & Weather Forecast API (No API key required) |

No external frameworks, JS libraries, databases, or backend servers are required.

---

## API Information

All API endpoints and parameters are centralized inside `API_CONFIG` in [`js/script.js`](js/script.js).

### 1. Open-Meteo Geocoding API

- **Endpoint:** `https://geocoding-api.open-meteo.com/v1/search`
- **Function:** `findCity(name)`
- **Usage:** Encodes the trimmed user query with `encodeURIComponent()` and fetches the top matching city (`count=1&language=en&format=json`), returning `{ name, country, admin1, lat, lon }`.

### 2. Open-Meteo Weather Forecast API

- **Endpoint:** `https://api.open-meteo.com/v1/forecast`
- **Function:** `getWeather(lat, lon)`
- **Parameters:**
  - `current=temperature_2m,weather_code,relative_humidity_2m,apparent_temperature,is_day,precipitation,wind_speed_10m`
  - `daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max`
  - `forecast_days=5`
  - `timezone=auto`

### WMO Weather Code Mapping

The `WEATHER_CODES` dictionary maps Open-Meteo's official WMO interpretation codes to emoji-free descriptions and custom SVG icons, covering: clear sky (`0`), mainly clear (`1`), partly cloudy (`2`), overcast (`3`), fog (`45`), depositing rime fog (`48`), drizzle (`51–55`), freezing drizzle (`56–57`), rain (`61–65`), freezing rain (`66–67`), snowfall (`71–75`), snow grains (`77`), rain showers (`80–82`), snow showers (`85–86`), thunderstorms (`95`), and thunderstorms with hail (`96, 99`).

---

## Error Handling Strategy

SKYCAST uses a custom `WeatherError` class and centralized status feedback (`showStatus()`) so technical stack traces are never exposed to users:

| Scenario | User-Facing Message | Behavior |
| --- | --- | --- |
| Empty or whitespace input | `"Please enter a city name."` | Warning banner; focuses search input without calling any API. |
| Loading in progress | `"Fetching live weather information..."` | Shows spinner, disables search button and quick chips, blocks duplicate requests. |
| City not found | `"City not found. Please check the spelling and try again."` | Error alert; clears outdated weather results so stale data is not shown. |
| Network failure / offline | `"Unable to connect to the weather service. Please try again."` | Error alert; clears outdated results and keeps UI interactive. |
| Non-OK HTTP / invalid JSON | Friendly service-unavailable message | Checks `response.ok` and validates required `current`/`daily` fields before rendering. |
| Corrupted / unavailable `localStorage` | Handled silently | Removes invalid entry inside `try/catch` and opens cleanly to the welcome state. |

All user-provided and API-sourced text is rendered with `textContent` / `createTextNode` instead of unsafe `innerHTML`.

---

## Project Structure

```text
skycast-weather-dashboard/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   └── icons/
│       ├── logo.svg
│       ├── clear-day.svg
│       ├── clear-night.svg
│       ├── partly-cloudy-day.svg
│       ├── partly-cloudy-night.svg
│       ├── cloudy.svg
│       ├── fog.svg
│       ├── drizzle.svg
│       ├── freezing-drizzle.svg
│       ├── rain.svg
│       ├── freezing-rain.svg
│       ├── snow.svg
│       ├── rain-showers.svg
│       ├── snow-showers.svg
│       ├── thunderstorm.svg
│       └── thunderstorm-hail.svg
└── README.md
```

---

## How to Run Locally

1. Clone or download the `skycast-weather-dashboard` folder.
2. Open the folder in **Visual Studio Code**.
3. Start it using **Live Server** (right-click `index.html` → **Open with Live Server**), **or** run any lightweight static server:
   - Python: `python -m http.server 8000`
   - Node: `npx serve .`
4. Open the displayed local URL (e.g., `http://127.0.0.1:5500`) in your browser.

---

## How to Deploy with GitHub Pages

All file and asset paths in `index.html`, `css/style.css`, and `js/script.js` are relative, and no backend server or API key is required.

1. Push the contents of `skycast-weather-dashboard/` to [`https://github.com/nagarjun012/SKYCAST`](https://github.com/nagarjun012/SKYCAST) so `index.html` sits at the repository root:
   ```bash
   cd skycast-weather-dashboard
   git init
   git add .
   git commit -m "Initial commit: SKYCAST Live Weather Dashboard"
   git branch -M main
   git remote add origin https://github.com/nagarjun012/SKYCAST.git
   git push -u origin main
   ```
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. Once GitHub Pages finishes building (usually 1–2 minutes), your live site will be available at:
   `https://nagarjun012.github.io/SKYCAST/`

---

## Credits

- Weather & geocoding data powered by [Open-Meteo](https://open-meteo.com/).
- Typography: Plus Jakarta Sans & Inter (with system font fallbacks).
- © 2026 SKYCAST.
