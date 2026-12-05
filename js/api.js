const API_KEY = "42d5199ab60c423eb10181456260512";
const BASE_URL = "https://api.weatherapi.com/v1";
// Get Current Weather
async function getCurrentWeather(city) {
    const url = `${BASE_URL}/current.json?key=${API_KEY}&q=${encodeURIComponent(city)}&aqi=no`;
    const response = await fetch(url);
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error?.message || "Unable to retrieve weather data.");
    }
    return data;
}
// Get Weather Forecast
async function getWeatherForecast(city) {
    const url = `${BASE_URL}/forecast.json?key=${API_KEY}&q=${encodeURIComponent(city)}&days=3&aqi=no&alerts=no`;
    const response = await fetch(url);
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error?.message || "Unable to retrieve forecast data.");
    }
    return data;
}