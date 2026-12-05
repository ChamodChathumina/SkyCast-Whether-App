
// Weather Overview Data
const overviewData = [
    { title: "Humidity", icon: "bi-droplet-half", value: "--", description: "Relative humidity" },
    { title: "Wind Speed", icon: "bi-wind", value: "--", description: "Wind direction" },
    { title: "UV Index", icon: "bi-sun", value: "--", description: "UV level" },
    { title: "Visibility", icon: "bi-eye", value: "--", description: "Current visibility" },
    { title: "Air Pressure", icon: "bi-speedometer2", value: "--", description: "Atmospheric pressure" },
    { title: "Sunrise", icon: "bi-sunrise", value: "--", description: "Sunset --" }
];
// Other Cities
const citiesData = [
    { city: "London", country: "United Kingdom" },
    { city: "Tokyo", country: "Japan" },
    { city: "Dubai", country: "United Arab Emirates" },
    { city: "Paris", country: "France" },
    { city: "Kandy", country: "Sri Lanka" }
];
let hourlyData = [];
let dailyData = [];
let activeForecast = "hourly";
let temperatureUnit = "C";
let currentWeatherData = null;
let isLoading = false;
let isLocating = false;
const HISTORY_KEY = "skycastRecentSearches";
const UNIT_KEY = "skycastTemperatureUnit";
// Escape External Text
function escapeHTML(value) {
    const element = document.createElement("span");
    element.textContent = String(value ?? "");
    return element.innerHTML;
}
// Show Toast Notification
function showNotification(message, type = "info") {
    const container = document.getElementById("notificationContainer");
    const icons = {
        success: "bi-check-circle-fill",
        error: "bi-exclamation-circle-fill",
        info: "bi-info-circle-fill"
    };
    if (!Object.hasOwn(icons, type)) type = "info";
    const notification = document.createElement("div");
    notification.className = `weather-notification ${type}`;
    notification.innerHTML = `
        <i class="bi ${icons[type]} notification-icon"></i>
        <span class="notification-message"></span>
        <button class="notification-close" aria-label="Dismiss notification">
            <i class="bi bi-x-lg"></i>
        </button>
    `;
    notification.querySelector(".notification-message").textContent = message;
    const timer = setTimeout(() => {
        notification.remove();
    }, 5000);
    notification.querySelector(".notification-close").addEventListener("click", () => {
        clearTimeout(timer);
        notification.remove();
    });
    container.appendChild(notification);
    while (container.children.length > 3) {
        container.firstElementChild.remove();
    }
}
// Update Action Buttons
function updateActionButtons() {
    const searchBtn = document.getElementById("searchBtn");
    const locationBtn = document.getElementById("locationBtn");
    searchBtn.disabled = isLoading || isLocating;
    locationBtn.disabled = isLoading || isLocating;
    searchBtn.innerHTML = isLoading
        ? `<span class="loading-spinner"></span>`
        : `<i class="bi bi-arrow-right"></i>`;
    locationBtn.innerHTML = isLocating
        ? `<span class="loading-spinner"></span>`
        : `<i class="bi bi-geo-alt"></i>`;
}
// Loading State
function setLoading(loading) {
    isLoading = loading;
    const dashboard = document.getElementById("weatherDashboard");
    const indicator = document.getElementById("loadingIndicator");
    indicator.hidden = !loading;
    dashboard.classList.toggle("is-loading", loading);
    dashboard.setAttribute("aria-busy", String(loading));
    updateActionButtons();
}
// Read Saved Temperature Preference
function getSavedUnit() {
    try {
        return localStorage.getItem(UNIT_KEY) === "F" ? "F" : "C";
    } catch (error) {
        return "C";
    }
}
// Format Temperature
function formatTemperature(celsius) {
    if (!Number.isFinite(celsius)) {
        return `--°${temperatureUnit}`;
    }
    const value = temperatureUnit === "F"
        ? celsius * 9 / 5 + 32
        : celsius;
    return `${Math.round(value)}°${temperatureUnit}`;
}
// Refresh All Temperatures
function refreshTemperatures() {
    if (currentWeatherData) {
        updateCurrentWeather(currentWeatherData);
    } else {
        document.getElementById("temperature").textContent = formatTemperature(null);
        document.getElementById("feelsLike").textContent = formatTemperature(null);
    }
    if (hourlyData.length || dailyData.length) {
        renderForecast(activeForecast === "hourly" ? hourlyData : dailyData);
    }
    renderCities();
}
// Change Temperature Unit
function setTemperatureUnit(unit) {
    temperatureUnit = unit === "F" ? "F" : "C";
    try {
        localStorage.setItem(UNIT_KEY, temperatureUnit);
    } catch (error) {
        console.warn("Unable to save temperature preference.", error);
    }
    document.querySelectorAll('input[name="temperatureUnit"]').forEach(input => {
        input.checked = input.value === temperatureUnit;
    });
    refreshTemperatures();
}
// Initialize Settings Panel
function initializeSettings() {
    const panel = document.getElementById("settingsPanel");
    const settingsBtn = document.getElementById("settingsBtn");
    temperatureUnit = getSavedUnit();
    document.querySelectorAll('input[name="temperatureUnit"]').forEach(input => {
        input.checked = input.value === temperatureUnit;
        input.addEventListener("change", () => {
            if (input.checked) {
                setTemperatureUnit(input.value);
            }
        });
    });
    settingsBtn.addEventListener("click", () => {
        closeRecentSearches();
        panel.showModal();
    });
    document.getElementById("closeSettingsBtn").addEventListener("click", () => {
        panel.close();
    });
    document.getElementById("doneSettingsBtn").addEventListener("click", () => {
        panel.close();
    });
    document.getElementById("resetSettingsBtn").addEventListener("click", () => {
        setTemperatureUnit("C");
    });
    panel.addEventListener("click", event => {
        const rect = panel.getBoundingClientRect();
        if (
            event.target === panel &&
            (
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom
            )
        ) {
            panel.close();
        }
    });
    refreshTemperatures();
}
// Dynamic Weather Icons
function getWeatherIcon(code, isDay = 1) {
    if (code === 1000) {
        return isDay ? "bi-sun-fill" : "bi-moon-stars-fill";
    }
    if (code === 1003) {
        return isDay ? "bi-cloud-sun-fill" : "bi-cloud-moon-fill";
    }
    if ([1006, 1009].includes(code)) {
        return "bi-cloud-fill";
    }
    if ([1030, 1135, 1147].includes(code)) {
        return "bi-cloud-fog-fill";
    }
    if ([1087, 1273, 1276, 1279, 1282].includes(code)) {
        return "bi-cloud-lightning-rain-fill";
    }
    if ([1066, 1114, 1117, 1210, 1213, 1216, 1219, 1222, 1225, 1255, 1258].includes(code)) {
        return "bi-cloud-snow-fill";
    }
    return "bi-cloud-rain-fill";
}
// Render Weather Overview
function renderOverview() {
    const container = document.getElementById("overviewContainer");
    container.innerHTML = overviewData.map(item => `
        <div class="glass-card overview-card">
            <div class="overview-header">
                <span>${escapeHTML(item.title)}</span>
                <i class="bi ${item.icon}"></i>
            </div>
            <h2>${escapeHTML(item.value)}</h2>
            <p>${escapeHTML(item.description)}</p>
        </div>
    `).join("");
}
// Render Other Cities
function renderCities() {
    const container = document.getElementById("citiesContainer");
    container.innerHTML = citiesData.map((item, index) => `
        <div class="glass-card city-card" data-index="${index}" role="button" tabindex="0">
            <div class="city-info">
                <small>${escapeHTML(item.country)}</small>
                <h5>${escapeHTML(item.city)}</h5>
                <p>${escapeHTML(item.condition || "Loading...")}</p>
            </div>
            <i class="bi ${item.icon || "bi-cloud"}"></i>
            <h3>${formatTemperature(item.tempC)}</h3>
        </div>
    `).join("");
    container.querySelectorAll(".city-card").forEach(card => {
        function selectCity() {
            if (isLoading || isLocating) return;
            const item = citiesData[Number(card.dataset.index)];
            closeRecentSearches();
            loadWeather(`${item.city}, ${item.country}`, true);
        }
        card.addEventListener("click", selectCity);
        card.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                selectCity();
            }
        });
    });
}
// Render Weather Forecast
function renderForecast(data) {
    const container = document.getElementById("forecastContainer");
    if (data.length === 0) {
        container.textContent = isLoading && !currentWeatherData
            ? "Loading forecast..."
            : "Forecast data unavailable.";
        return;
    }
    container.innerHTML = data.map(item => `
        <div class="forecast-row">
            <span class="forecast-time">${escapeHTML(item.time)}</span>
            <i class="bi ${item.icon} forecast-icon"></i>
            <span class="rain-chance">
                <i class="bi bi-droplet"></i>
                ${escapeHTML(item.rain)}
            </span>
            <span class="forecast-temp">${formatTemperature(item.tempC)}</span>
        </div>
    `).join("");
}
// Update Current Weather
function updateCurrentWeather(data) {
    const current = data.current;
    document.getElementById("cityName").textContent =
        `${data.location.name}, ${data.location.country}`;
    document.getElementById("temperature").textContent =
        formatTemperature(current.temp_c);
    document.getElementById("weatherCondition").textContent =
        current.condition.text;
    document.getElementById("feelsLike").textContent =
        formatTemperature(current.feelslike_c);
    document.getElementById("currentDate").textContent =
        new Date(data.location.localtime.split(" ")[0] + "T12:00:00").toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric"
        });
    const weatherIcon = document.querySelector(".weather-icon");
    weatherIcon.className =
        `bi ${getWeatherIcon(current.condition.code, current.is_day)} weather-icon`;
}
// Calculate UV Index Level
function getUVLevel(uv) {
    if (uv < 3) return "Low";
    if (uv < 6) return "Moderate";
    if (uv < 8) return "High";
    if (uv < 11) return "Very High";
    return "Extreme";
}
// Update Weather Overview
function updateOverview(data) {
    const current = data.current;
    const astro = data.forecast.forecastday[0]?.astro;
    overviewData[0].value = `${current.humidity}%`;
    overviewData[1].value = `${current.wind_kph} km/h`;
    overviewData[1].description = `Direction: ${current.wind_dir}`;
    overviewData[2].value = current.uv;
    overviewData[2].description = getUVLevel(current.uv);
    overviewData[3].value = `${current.vis_km} km`;
    overviewData[4].value = `${current.pressure_mb} hPa`;
    overviewData[5].value = astro?.sunrise || "--";
    overviewData[5].description = `Sunset ${astro?.sunset || "--"}`;
    renderOverview();
}
// Update Hourly Forecast
function updateHourlyForecast(data) {
    const hours = data.forecast.forecastday.flatMap(day => day.hour);
    const currentTime = Math.floor(Date.now() / 1000);
    const upcomingHours = hours
        .filter(hour => hour.time_epoch > currentTime)
        .slice(0, 5);
    hourlyData = upcomingHours.map(hour => ({
        time: new Date(hour.time_epoch * 1000).toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            timeZone: data.location.tz_id
        }),
        icon: getWeatherIcon(hour.condition.code, hour.is_day),
        tempC: hour.temp_c,
        rain: `${hour.chance_of_rain}%`
    }));
}
// Update Daily Forecast
function updateDailyForecast(data) {
    dailyData = data.forecast.forecastday.map((item, index) => ({
        time: index === 0 ? "Today" : index === 1 ? "Tomorrow" :
            new Date(item.date + "T12:00:00").toLocaleDateString("en-US", {
                weekday: "long"
            }),
        icon: getWeatherIcon(item.day.condition.code),
        tempC: item.day.avgtemp_c,
        rain: `${item.day.daily_chance_of_rain}%`
    }));
}
// Load Other Cities Weather
async function loadOtherCities() {
    await Promise.all(citiesData.map(async item => {
        try {
            const data = await getCurrentWeather(`${item.city}, ${item.country}`);
            item.tempC = data.current.temp_c;
            item.condition = data.current.condition.text;
            item.icon = getWeatherIcon(data.current.condition.code, data.current.is_day);
        } catch (error) {
            item.tempC = null;
            item.condition = "Unavailable";
            console.error(item.city, error.message);
        }
    }));
    renderCities();
}
// Retrieve Recent Searches
function getRecentSearches() {
    try {
        const searches = JSON.parse(localStorage.getItem(HISTORY_KEY));
        return Array.isArray(searches)
            ? searches.filter(item => typeof item === "string").slice(0, 5)
            : [];
    } catch (error) {
        return [];
    }
}
// Save Recent Searches
function saveRecentSearch(city) {
    try {
        let searches = getRecentSearches();
        searches = searches.filter(item =>
            item.toLowerCase() !== city.toLowerCase()
        );
        searches.unshift(city);
        searches = searches.slice(0, 5);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(searches));
        renderRecentSearches();
    } catch (error) {
        console.warn("Unable to save search history.", error);
    }
}
// Render Recent Searches
function renderRecentSearches() {
    const container = document.getElementById("recentSearchList");
    const searches = getRecentSearches();
    container.replaceChildren();
    if (searches.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-history";
        empty.textContent = "No recent searches";
        container.appendChild(empty);
        return;
    }
    searches.forEach(city => {
        const item = document.createElement("button");
        item.className = "recent-item";
        item.innerHTML = `
            <i class="bi bi-clock-history"></i>
            <span></span>
            <i class="bi bi-arrow-up-left"></i>
        `;
        item.querySelector("span").textContent = city;
        item.addEventListener("click", () => {
            if (isLoading || isLocating) return;
            document.getElementById("cityInput").value = city;
            closeRecentSearches();
            loadWeather(city, true);
        });
        container.appendChild(item);
    });
}
// Clear Search History
function clearRecentSearches() {
    try {
        localStorage.removeItem(HISTORY_KEY);
        renderRecentSearches();
        showNotification("Search history cleared.", "success");
    } catch (error) {
        showNotification("Unable to clear search history.", "error");
    }
}
// Close Recent Searches
function closeRecentSearches() {
    document.getElementById("recentSearches").classList.remove("show");
}
// Detect Current Location
function getCurrentLocation() {
    if (isLoading || isLocating) return;
    if (!window.isSecureContext) {
        showNotification("Location detection requires HTTPS or localhost.", "error");
        return;
    }
    if (!navigator.geolocation) {
        showNotification("Geolocation is not supported by your browser.", "error");
        return;
    }
    isLocating = true;
    updateActionButtons();
    closeRecentSearches();
    showNotification("Detecting your current location...", "info");
    navigator.geolocation.getCurrentPosition(
        async position => {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            isLocating = false;
            updateActionButtons();
            const loaded = await loadWeather(`${latitude},${longitude}`);
            if (loaded) {
                showNotification("Location weather updated successfully.", "success");
            }
        },
        error => {
            if (error.code === 1) {
                showNotification("Location permission denied. Please allow location access.", "error");
            } else if (error.code === 2) {
                showNotification("Your current location is unavailable.", "error");
            } else if (error.code === 3) {
                showNotification("Location request timed out. Please try again.", "error");
            } else {
                showNotification("Unable to access your location.", "error");
            }
            isLocating = false;
            updateActionButtons();
        },
        {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 300000
        }
    );
}
// Load Weather From API
async function loadWeather(city, saveHistory = false) {
    if (isLoading || isLocating) return false;
    setLoading(true);
    try {
        const data = await getWeatherForecast(city);
        currentWeatherData = data;
        updateCurrentWeather(data);
        updateOverview(data);
        updateHourlyForecast(data);
        updateDailyForecast(data);
        renderForecast(activeForecast === "hourly" ? hourlyData : dailyData);
        if (saveHistory) {
            saveRecentSearch(`${data.location.name}, ${data.location.country}`);
            showNotification(`Weather updated for ${data.location.name}.`, "success");
        }
        return true;
    } catch (error) {
        showNotification(
            error.message || "Unable to retrieve weather data.",
            "error"
        );
        console.error("Weather Error:", error.message);
        if (!currentWeatherData) {
            document.getElementById("cityName").textContent = "Weather unavailable";
            document.getElementById("weatherCondition").textContent = "Please try again";
            document.getElementById("forecastContainer").textContent = "Forecast data unavailable.";
        }
        return false;
    } finally {
        setLoading(false);
    }
}
// Change Forecast Tab
function changeForecast(type) {
    activeForecast = type;
    const hourlyBtn = document.getElementById("hourlyBtn");
    const dailyBtn = document.getElementById("dailyBtn");
    hourlyBtn.classList.toggle("active", type === "hourly");
    dailyBtn.classList.toggle("active", type === "daily");
    hourlyBtn.setAttribute("aria-pressed", String(type === "hourly"));
    dailyBtn.setAttribute("aria-pressed", String(type === "daily"));
    renderForecast(type === "hourly" ? hourlyData : dailyData);
}
// Initialize Dashboard
document.addEventListener("DOMContentLoaded", () => {
    initializeSettings();
    renderOverview();
    renderRecentSearches();
    document.getElementById("forecastContainer").textContent = "Loading forecast...";
    const hourlyBtn = document.getElementById("hourlyBtn");
    const dailyBtn = document.getElementById("dailyBtn");
    const cityInput = document.getElementById("cityInput");
    const searchBtn = document.getElementById("searchBtn");
    const locationBtn = document.getElementById("locationBtn");
    const recentSearches = document.getElementById("recentSearches");
    const clearHistoryBtn = document.getElementById("clearHistoryBtn");
    hourlyBtn.addEventListener("click", () => {
        changeForecast("hourly");
    });
    dailyBtn.addEventListener("click", () => {
        changeForecast("daily");
    });
    // Search City
    function searchCity() {
        if (isLoading || isLocating) return;
        const city = cityInput.value.trim();
        if (city === "") {
            showNotification("Please enter a city name.", "error");
            cityInput.focus();
            return;
        }
        closeRecentSearches();
        loadWeather(city, true);
    }
    searchBtn.addEventListener("click", searchCity);
    cityInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            searchCity();
        }
        if (event.key === "Escape") {
            closeRecentSearches();
        }
    });
    // Location Button
    locationBtn.addEventListener("click", getCurrentLocation);
    // Open Recent Searches
    function openRecentSearches() {
        if (isLoading || isLocating) return;
        renderRecentSearches();
        recentSearches.classList.add("show");
    }
    cityInput.addEventListener("focus", openRecentSearches);
    cityInput.addEventListener("click", openRecentSearches);
    clearHistoryBtn.addEventListener("click", clearRecentSearches);
    // Close Dropdown When Clicking Outside
    document.addEventListener("click", event => {
        if (!event.target.closest(".search-wrapper")) {
            closeRecentSearches();
        }
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeRecentSearches();
        }
    });
    // Load Default Weather
    loadWeather("Galle");
    loadOtherCities();
});
