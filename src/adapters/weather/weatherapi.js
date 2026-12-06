const currentWeatherUrl = "https://api.weatherapi.com/v1/current.json";

const createError = (message, code) => Object.assign(new Error(message), { code });

export const createWeatherApi = (apiKey) => ({
  getCurrentWeather: async (city) => {
    const url = new URL(currentWeatherUrl);
    url.searchParams.set("key", apiKey);
    url.searchParams.set("q", city);
    url.searchParams.set("lang", "ru");

    const response = await fetch(url);
    const result = await response.json();
    if (!response.ok || result.error) {
      const errorCode = result.error?.code;
      if (errorCode === 1006) throw createError("City not found", "CITY_NOT_FOUND");
      throw new Error("WeatherAPI request failed");
    }

    const { location, current } = result;
    if (!location || !current) throw new Error("Current weather is unavailable");

    return {
      location: [location.name, location.country].filter(Boolean).join(", "),
      condition: current.condition?.text || "Погодные условия не определены",
      temperature: current.temp_c,
      apparentTemperature: current.feelslike_c,
      humidity: current.humidity,
      windSpeed: current.wind_kph,
      localTime: current.last_updated || location.localtime,
    };
  },
});
