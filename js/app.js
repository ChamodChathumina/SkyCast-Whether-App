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
                <span>${item.title}</span>
                <i class="bi ${item.icon}"></i>
            </div>
            <h2>${item.value}</h2>
            <p>${item.description}</p>
        </div>
    `).join("");
}
// Render Other Cities
function renderCities() {
    const container = document.getElementById("citiesContainer");
    container.innerHTML = citiesData.map((item, index) => `
        <div class="glass-card city-card" data-index="${index}">
            <div class="city-info">
                <small>${item.country}</small>
                <h5>${item.city}</h5>
                <p>${item.condition || "Loading..."}</p>
            </div>
            <i class="bi ${item.icon || "bi-cloud"}"></i>
            <h3>${item.temp || "--"}</h3>
        </div>
    `).join("");
    container.querySelectorAll(".city-card").forEach(card => {
        card.addEventListener("click", () => {
            if (document.getElementById("searchBtn").disabled) return;
            const city = citiesData[Number(card.dataset.index)].city;
            loadWeather(city);
        });
    });
}
// Render Weather Forecast
function renderForecast(data) {
    const container = document.getElementById("forecastContainer");
    container.innerHTML = data.map(item => `
        <div class="forecast-row">
            <span class="forecast-time">${item.time}</span>
            <i class="bi ${item.icon} forecast-icon"></i>
            <span class="rain-chance">
                <i class="bi bi-droplet"></i>
                ${item.rain}
            </span>
            <span class="forecast-temp">${item.temp}</span>
        </div>
    `).join("");
}
// Update Current Weather
function updateCurrentWeather(data) {
    const current = data.current;
    document.getElementById("cityName").textContent =
        `${data.location.name}, ${data.location.country}`;
    document.getElementById("temperature").textContent =
        `${Math.round(current.temp_c)}°C`;
    document.getElementById("weatherCondition").textContent =
        current.condition.text;
    document.getElementById("feelsLike").textContent =
        `${Math.round(current.feelslike_c)}°C`;
    document.getElementById("currentDate").textContent =
        new Date(data.location.localtime.split(" ")[0] + "T12:00:00").toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric"
        });
    const weatherIcon = document.querySelector(".weather-icon");
    weatherIcon.className = `bi ${getWeatherIcon(current.condition.code, current.is_day)} weather-icon`;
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
    const astro = data.forecast.forecastday[0].astro;
    overviewData[0].value = `${current.humidity}%`;
    overviewData[1].value = `${current.wind_kph} km/h`;
    overviewData[1].description = `Direction: ${current.wind_dir}`;
    overviewData[2].value = current.uv;
    overviewData[2].description = getUVLevel(current.uv);
    overviewData[3].value = `${current.vis_km} km`;
    overviewData[4].value = `${current.pressure_mb} hPa`;
    overviewData[5].value = astro.sunrise;
    overviewData[5].description = `Sunset ${astro.sunset}`;
    renderOverview();
}
// Update Hourly Forecast
function updateHourlyForecast(data) {
    const hours = data.forecast.forecastday.flatMap(day => day.hour);
    const currentTime = data.location.localtime_epoch;
    const upcomingHours = hours.filter(hour => hour.time_epoch > currentTime).slice(0, 5);
    hourlyData = upcomingHours.map(hour => ({
        time: new Date(hour.time_epoch * 1000).toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            timeZone: data.location.tz_id
        }),
        icon: getWeatherIcon(hour.condition.code, hour.is_day),
        temp: `${Math.round(hour.temp_c)}°C`,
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
        temp: `${Math.round(item.day.avgtemp_c)}°C`,
        rain: `${item.day.daily_chance_of_rain}%`
    }));
}
// Load Other Cities Weather
async function loadOtherCities() {
    await Promise.all(citiesData.map(async item => {
        try {
            const data = await getCurrentWeather(item.city);
            item.temp = `${Math.round(data.current.temp_c)}°C`;
            item.condition = data.current.condition.text;
            item.icon = getWeatherIcon(data.current.condition.code, data.current.is_day);
        } catch (error) {
            item.temp = "--";
            item.condition = "Unavailable";
            console.error(item.city, error.message);
        }
    }));
    renderCities();
}
// Load Weather From API
async function loadWeather(city) {
    const searchBtn = document.getElementById("searchBtn");
    try {
        searchBtn.disabled = true;
        const data = await getWeatherForecast(city);
        updateCurrentWeather(data);
        updateOverview(data);
        updateHourlyForecast(data);
        updateDailyForecast(data);
        renderForecast(activeForecast === "hourly" ? hourlyData : dailyData);
        console.log("Weather Data:", data);
    } catch (error) {
        alert(error.message);
        console.error("Weather Error:", error.message);
    } finally {
        searchBtn.disabled = false;
    }
}
// Initialize Dashboard
document.addEventListener("DOMContentLoaded", () => {
    renderOverview();
    renderCities();
    const hourlyBtn = document.getElementById("hourlyBtn");
    const dailyBtn = document.getElementById("dailyBtn");
    const cityInput = document.getElementById("cityInput");
    const searchBtn = document.getElementById("searchBtn");
    // Hourly Forecast Button
    hourlyBtn.addEventListener("click", () => {
        activeForecast = "hourly";
        renderForecast(hourlyData);
        hourlyBtn.classList.add("active");
        dailyBtn.classList.remove("active");
    });
    // Daily Forecast Button
    dailyBtn.addEventListener("click", () => {
        activeForecast = "daily";
        renderForecast(dailyData);
        dailyBtn.classList.add("active");
        hourlyBtn.classList.remove("active");
    });
    // Search City
    function searchCity() {
        if (searchBtn.disabled) return;
        const city = cityInput.value.trim();
        if (city === "") {
            alert("Please enter a city name.");
            return;
        }
        loadWeather(city);
    }
    searchBtn.addEventListener("click", searchCity);
    cityInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            searchCity();
        }
    });
    // Load Default Weather
    loadWeather("Galle");
    loadOtherCities();
});