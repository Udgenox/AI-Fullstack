const jokeApiUrl = "https://v2.jokeapi.dev/joke";

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;

export const createJokeApi = () => ({
  getRandomJoke: async (category = "Any") => {
    const normalizedCategory = category === "Any"
      ? "Any"
      : `${category[0].toUpperCase()}${category.slice(1).toLowerCase()}`;
    const url = new URL(`${jokeApiUrl}/${encodeURIComponent(normalizedCategory)}`);
    url.search = "safe-mode";

    const response = await fetch(url, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error("JokeAPI returned invalid JSON");
    }

    if (result?.error === true) {
      if (category !== "Any" && result.internalError === false && result.code === 106) {
        const error = new Error("No safe jokes found for category");
        error.code = "CATEGORY_NOT_FOUND";
        throw error;
      }
      throw new Error("JokeAPI request failed");
    }
    if (!response.ok) throw new Error("JokeAPI request failed");

    if (result?.type === "single" && isNonEmptyString(result.joke)) {
      return { type: "single", joke: result.joke };
    }
    if (result?.type === "twopart" && isNonEmptyString(result.setup) && isNonEmptyString(result.delivery)) {
      return { type: "twopart", setup: result.setup, delivery: result.delivery };
    }

    throw new Error("JokeAPI returned an unexpected response");
  },
});
