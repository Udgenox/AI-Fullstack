const adviceUrl = "https://api.adviceslip.com/advice";

export const createAdviceSlipApi = () => ({
  getRandomAdvice: async () => {
    const response = await fetch(adviceUrl, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Advice Slip request failed");

    const result = await response.json();
    const advice = result.slip?.advice?.trim();
    if (!advice) throw new Error("Advice Slip returned no advice");

    return { text: advice };
  },
});
