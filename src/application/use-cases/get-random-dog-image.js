export const createGetRandomDogImage = ({ dogs }) => ({
  execute: async () => {
    try {
      const result = await dogs.getRandomDogImage();
      return { ok: true, imageUrl: result.imageUrl };
    } catch {
      return { ok: false, error: "DOG_API_UNAVAILABLE" };
    }
  },
});
