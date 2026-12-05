// Weather Overview Data
const overviewData = [
    { title: "Humidity", icon: "bi-droplet-half", value: "78%", description: "High humidity" },
    { title: "Wind Speed", icon: "bi-wind", value: "12 km/h", description: "North East" },
    { title: "UV Index", icon: "bi-sun", value: "4", description: "Moderate" },
    { title: "Visibility", icon: "bi-eye", value: "10 km", description: "Clear visibility" },
    { title: "Air Pressure", icon: "bi-speedometer2", value: "1012 hPa", description: "Normal" },
    { title: "Sunrise", icon: "bi-sunrise", value: "6:05 AM", description: "Sunset 6:12 PM" }
];
// Other Cities Data
const citiesData = [
    { country: "United Kingdom", city: "London", temp: "8°C", condition: "Rainy", icon: "bi-cloud-rain-fill" },
    { country: "Japan", city: "Tokyo", temp: "12°C", condition: "Cloudy", icon: "bi-cloud-fill" },
    { country: "United Arab Emirates", city: "Dubai", temp: "30°C", condition: "Sunny", icon: "bi-sun-fill" },
    { country: "France", city: "Paris", temp: "9°C", condition: "Rainy", icon: "bi-cloud-rain-fill" },
    { country: "Sri Lanka", city: "Kandy", temp: "24°C", condition: "Partly Cloudy", icon: "bi-cloud-sun-fill" }
];
// Hourly Forecast Data
const hourlyData = [
    { time: "Now", icon: "bi-cloud-sun-fill", temp: "29°C", rain: "10%" },
    { time: "10 AM", icon: "bi-sun-fill", temp: "30°C", rain: "5%" },
    { time: "11 AM", icon: "bi-sun-fill", temp: "31°C", rain: "5%" },
    { time: "12 PM", icon: "bi-cloud-sun-fill", temp: "32°C", rain: "15%" },
    { time: "1 PM", icon: "bi-cloud-rain-fill", temp: "28°C", rain: "65%" }
];
// Daily Forecast Data
const dailyData = [
    { time: "Today", icon: "bi-cloud-sun-fill", temp: "29°C", rain: "10%" },
    { time: "Tomorrow", icon: "bi-cloud-rain-fill", temp: "28°C", rain: "80%" },
    { time: "Monday", icon: "bi-sun-fill", temp: "31°C", rain: "5%" },
    { time: "Tuesday", icon: "bi-cloud-fill", temp: "28°C", rain: "20%" },
    { time: "Wednesday", icon: "bi-cloud-rain-fill", temp: "27°C", rain: "70%" }
];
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
    container.innerHTML = citiesData.map(item => `
        <div class="glass-card city-card">
            <div class="city-info">
                <small>${item.country}</small>
                <h5>${item.city}</h5>
                <p>${item.condition}</p>
            </div>
            <i class="bi ${item.icon}"></i>
            <h3>${item.temp}</h3>
        </div>
    `).join("");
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
    document.getElementById("cityName").textContent =
        `${data.location.name}, ${data.location.country}`;
    document.getElementById("temperature").textContent =
        `${Math.round(data.current.temp_c)}°C`;
    document.getElementById("weatherCondition").textContent =
        data.current.condition.text;
    document.getElementById("feelsLike").textContent =
        `${Math.round(data.current.feelslike_c)}°C`;
    document.getElementById("currentDate").textContent =
        new Date(data.location.localtime.replace(" ", "T")).toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric"
        });
}
// Load Weather From API
async function loadWeather(city) {
    try {
        const data = await getCurrentWeather(city);
        updateCurrentWeather(data);
        console.log("Weather Data:", data);
    } catch (error) {
        console.error("Weather Error:", error.message);
    }
}
// Initialize Dashboard
document.addEventListener("DOMContentLoaded", () => {
    renderOverview();
    renderCities();
    renderForecast(hourlyData);
    const hourlyBtn = document.getElementById("hourlyBtn");
    const dailyBtn = document.getElementById("dailyBtn");
    // Hourly Forecast Button
    hourlyBtn.addEventListener("click", () => {
        renderForecast(hourlyData);
        hourlyBtn.classList.add("active");
        dailyBtn.classList.remove("active");
    });
    // Daily Forecast Button
    dailyBtn.addEventListener("click", () => {
        renderForecast(dailyData);
        dailyBtn.classList.add("active");
        hourlyBtn.classList.remove("active");
    });
    // Load Default City Weather
    loadWeather("Galle");
});