const API_KEY = "42d5199ab60c423eb10181456260512";
const BASE_URL = "https://api.weatherapi.com/v1";
async function getCurrentWeather(city) {
    const url = `${BASE_URL}/current.json?key=${API_KEY}&q=${encodeURIComponent(city)}&aqi=no`;
    const response = await fetch(url);
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error?.message || "Unable to retrieve weather data.");
    }
    return data;
}