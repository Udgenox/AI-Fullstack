export const createGetRandomAdvice = ({ advice }) => ({
  execute: async () => {
    try {
      const result = await advice.getRandomAdvice();
      return { ok: true, advice: result.text };
    } catch {
      return { ok: false, error: "ADVICE_UNAVAILABLE" };
    }
  },
});
