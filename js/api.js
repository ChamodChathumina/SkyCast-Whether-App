
const API_KEY = "42d5199ab60c423eb10181456260512";
const BASE_URL = "https://api.weatherapi.com/v1";
// Reusable API Request
async function fetchWeather(endpoint, city, extraParams = {}) {
    const params = new URLSearchParams({
        key: API_KEY,
        q: city,
        aqi: "no",
        ...extraParams
    });
    const response = await fetch(`${BASE_URL}/${endpoint}?${params}`);
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error?.message || "Unable to retrieve weather data.");
    }
    return data;
}
// Get Current Weather
async function getCurrentWeather(city) {
    return fetchWeather("current.json", city);
}
// Get Weather Forecast
async function getWeatherForecast(city) {
    return fetchWeather("forecast.json", city, {
        days: "3",
        alerts: "no"
    });
}
