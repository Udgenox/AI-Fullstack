export const createGetRandomJoke = ({ jokes }) => ({
  execute: async ({ category = "Any" } = {}) => {
    try {
      const joke = await jokes.getRandomJoke(category);
      return { ok: true, ...joke };
    } catch (error) {
      return {
        ok: false,
        error: error.code === "CATEGORY_NOT_FOUND" ? "CATEGORY_NOT_FOUND" : "JOKE_UNAVAILABLE",
      };
    }
  },
});
