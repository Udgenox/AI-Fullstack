const randomDogImageUrl = "https://dog.ceo/api/breeds/image/random";

export const createDogCeoApi = () => ({
  getRandomDogImage: async () => {
    const response = await fetch(randomDogImageUrl, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Dog CEO request failed");

    const result = await response.json();
    if (result?.status !== "success" || typeof result.message !== "string") {
      throw new Error("Dog CEO returned an unexpected response");
    }

    let imageUrl;
    try {
      imageUrl = new URL(result.message);
    } catch {
      throw new Error("Dog CEO returned an invalid image URL");
    }
    if (imageUrl.protocol !== "https:" || imageUrl.hostname !== "images.dog.ceo") {
      throw new Error("Dog CEO returned an unexpected image host");
    }

    return { imageUrl: imageUrl.toString() };
  },
});
