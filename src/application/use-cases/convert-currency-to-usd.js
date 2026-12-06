export const createConvertCurrencyToUsd = ({ currency }) => ({
  execute: async ({ amount, sourceCurrency }) => {
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, error: "INVALID_AMOUNT" };
    }
    if (!/^[a-z]{3}$/i.test(sourceCurrency || "")) {
      return { ok: false, error: "INVALID_CURRENCY_FORMAT" };
    }

    try {
      const conversion = await currency.convertToUsd({
        amount,
        currency: sourceCurrency.toUpperCase(),
      });
      return {
        ok: true,
        amount,
        sourceCurrency: sourceCurrency.toUpperCase(),
        ...conversion,
      };
    } catch (error) {
      return {
        ok: false,
        error: error.code === "INVALID_CURRENCY" ? "INVALID_CURRENCY" : "RATE_UNAVAILABLE",
      };
    }
  },
});
