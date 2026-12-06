const rateUrl = "https://api.frankfurter.dev/v2/rate";

const createError = (message, code) => Object.assign(new Error(message), { code });

export const createFrankfurterApi = () => ({
  convertToUsd: async ({ amount, currency }) => {
    const response = await fetch(`${rateUrl}/${encodeURIComponent(currency)}/USD`);
    const result = await response.json();

    if (!response.ok) {
      if (response.status === 404 || response.status === 422) {
        throw createError("Unsupported currency", "INVALID_CURRENCY");
      }
      throw new Error("Exchange rate service request failed");
    }

    return {
      usdAmount: amount * result.rate,
      rate: result.rate,
      date: result.date,
    };
  },
});
