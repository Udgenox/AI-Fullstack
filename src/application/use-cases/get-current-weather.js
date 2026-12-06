export const createGetCurrentWeather = ({ weather }) => ({
  execute: async ({ city }) => {
    if (!city?.trim()) return { ok: false, error: "CITY_REQUIRED" };

    try {
      const currentWeather = await weather.getCurrentWeather(city.trim());
      return { ok: true, weather: currentWeather };
    } catch (error) {
      return {
        ok: false,
        error: error.code === "CITY_NOT_FOUND" ? "CITY_NOT_FOUND" : "WEATHER_UNAVAILABLE",
      };
    }
  },
});
